#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cf-oauth —— Cloudflare OAuth (PKCE) 登录助手

为什么需要它：
  `wrangler login` 的 OAuth 回调服务器端口和超时由 wrangler 自己决定，
  在受限网络里经常「授权码等不到」。这里自己实现一遍：
    1. 在本机随机端口起一个极简 HTTP 回调服务器；
    2. 生成 PKCE 的 code_verifier / code_challenge 与 state；
    3. 打印一条授权链接 —— 由**用户**在真实浏览器里打开并登录（人机验证也在那边做）；
    4. 回调服务器收到 code 后，用 code_verifier 去换 access token；
    5. token 写入本地凭据文件，随后**清空剪贴板**（若用过剪贴板导入）。

安全设计：
  * token 明文只存在于本进程内存与本地凭据文件，**不打印、不进命令行参数**；
  * state 严格校验，防 CSRF；
  * 凭据文件权限 0600（POSIX）。

用法：
  python tools/cf-pages/cf_oauth.py login        # 走 OAuth 登录
  python tools/cf-pages/cf_oauth.py whoami       # 验证本地凭据
"""

import argparse
import base64
import hashlib
import http.server
import json
import os
import secrets
import socket
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

AUTH_URL = 'https://dash.cloudflare.com/oauth2/auth'
TOKEN_URL = 'https://dash.cloudflare.com/oauth2/token'
CLIENT_ID = '54d11594-84e4-41aa-b438-e81b8fa78ee7'
SCOPE = 'account:read user:read pages:write offline_access'
# Cloudflare 这个 OAuth client 只注册了这一个回调地址，换端口/路径会被
# 以 redirect_uri 不匹配拒掉，所以这里必须与 wrangler 保持一致。
CALLBACK_HOST = 'localhost'
CALLBACK_PORT = 8976
CALLBACK_PATH = '/oauth/callback'
WAIT_SECONDS = 3600         # 等授权码的最长时间（够用户从容登录）
TOKEN_TIMEOUT = 90          # 换 token 的超时
LAST_AUTH_LINK = ''         # 最近一次生成的授权链接（测试与脚本可读取）

OK_PAGE = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>Cloudflare 登录完成</title>
<style>
 body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;
      max-width:640px;margin:4rem auto;padding:0 1.5rem;color:#1f2933;line-height:1.7}
 h1{font-size:1.5rem;margin-bottom:.6rem}
 .card{border:1px solid #d8dee9;border-radius:12px;padding:1.2rem 1.4rem;background:#f7f9fc}
 code{background:#eef2f7;padding:.15rem .4rem;border-radius:4px}
</style></head><body>
<h1>登录完成</h1>
<div class="card">
  <p>凭据已写入本机，可以关掉这个页面了。</p>
  <p>token 未显示在任何地方，只存在本地凭据文件里。</p>
  <p>回到终端执行：<code>python tools/cf-pages/cf_pages.py whoami</code></p>
</div>
</body></html>"""

ERR_PAGE = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><title>登录失败</title>
<style>body{font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Microsoft YaHei",sans-serif;
max-width:640px;margin:4rem auto;padding:0 1.5rem;color:#1f2933;line-height:1.7}
h1{font-size:1.5rem}.card{border:1px solid #e5b3b3;border-radius:12px;padding:1.2rem 1.4rem;background:#fdf3f3}
code{background:#f0f0f0;padding:.15rem .4rem;border-radius:4px}</style></head><body>
<h1>登录失败</h1><div class="card"><p>%s</p>
<p>回到终端查看具体报错。</p></div></body></html>"""


# --------------------------------------------------------------------------
# 凭据文件
# --------------------------------------------------------------------------

def credentials_path():
    base = os.environ.get('CLOUDFLARE_CONFIG_DIR')
    if not base:
        base = os.path.join(os.expanduser('~'), '.config', 'cloudflare-pages')
    return os.path.join(base, 'credentials.json')


def save_token(token, account_id=None, expires_in=None, refresh_token=None):
    path = credentials_path()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = {}
    if os.path.exists(path):
        try:
            with open(path, 'r', encoding='utf-8') as fh:
                data = json.load(fh)
        except (ValueError, OSError):
            data = {}
    data['api_token'] = token
    if account_id:
        data['account_id'] = account_id
    if expires_in:
        data['expires_at'] = int(time.time()) + int(expires_in)
    if refresh_token:
        data['refresh_token'] = refresh_token
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write('\n')
    try:
        os.chmod(path, 0o600)
    except (OSError, AttributeError):
        pass
    return path


# --------------------------------------------------------------------------
# PKCE
# --------------------------------------------------------------------------

def make_pkce():
    verifier = base64.urlsafe_b64encode(secrets.token_bytes(48)).rstrip(b'=').decode('ascii')
    digest = hashlib.sha256(verifier.encode('ascii')).digest()
    challenge = base64.urlsafe_b64encode(digest).rstrip(b'=').decode('ascii')
    return verifier, challenge


def free_port():
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(('127.0.0.1', 0))
        return sock.getsockname()[1]


def post_form(url, fields, timeout=TOKEN_TIMEOUT):
    """POST 表单并解析 JSON。失败时把服务端返回的错误原样抛出。"""
    body = urllib.parse.urlencode(fields).encode('ascii')
    req = urllib.request.Request(
        url, data=body, method='POST',
        headers={'Content-Type': 'application/x-www-form-urlencoded',
                 'User-Agent': 'cf-pages-cli/1.0'})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode('utf-8', 'replace')[:400]
        try:
            parsed = json.loads(raw)
            msg = parsed.get('error_description') or parsed.get('error') or raw
        except ValueError:
            msg = raw
        raise RuntimeError('Cloudflare 返回 HTTP %s：%s' % (exc.code, msg))
    except urllib.error.URLError as exc:
        raise RuntimeError('连接 Cloudflare 认证服务失败：%s' % exc.reason)


# --------------------------------------------------------------------------
# 本地回调服务器
# --------------------------------------------------------------------------

class CallbackHandler(http.server.BaseHTTPRequestHandler):

    server_version = 'cf-oauth/1.0'

    def log_message(self, fmt, *args):      # 静音默认的 stderr 日志
        pass

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        params = urllib.parse.parse_qs(parsed.query)
        state = (params.get('state') or [''])[0]
        code = (params.get('code') or [''])[0]
        error = (params.get('error') or [''])[0]

        if error:
            self._reply(400, ERR_PAGE % ('授权被拒绝：%s' % error))
            self.server.result['error'] = error
            return
        if not code:
            self._reply(400, ERR_PAGE % '回调里没有授权码。')
            self.server.result['error'] = 'no_code'
            return
        if state != self.server.expected_state:
            self._reply(400, ERR_PAGE % 'state 校验不通过，已拒绝。')
            self.server.result['error'] = 'state_mismatch'
            return

        self.server.result['code'] = code
        self._reply(200, OK_PAGE)

    def _reply(self, code, body):
        data = body.encode('utf-8')
        self.send_response(code)
        self.send_header('Content-Type', 'text/html; charset=utf-8')
        self.send_header('Content-Length', str(len(data)))
        self.end_headers()
        try:
            self.wfile.write(data)
        except OSError:
            pass


class DualStackServer(http.server.HTTPServer):
    """同时接受 IPv4 与 IPv6 的本地回调服务器。

    浏览器把 localhost 解析成 ::1 还是 127.0.0.1 各不相同，
    双栈监听可以避免「浏览器跳回来了但连不上」这种玄学问题。
    """

    address_family = socket.AF_INET6
    allow_reuse_address = True     # 上一轮残留的 socket 不至于挡住下一次登录

    def server_bind(self):
        try:
            self.socket.setsockopt(socket.IPPROTO_IPV6, socket.IPV6_V6ONLY, 0)
        except OSError:
            pass
        return http.server.HTTPServer.server_bind(self)


def run_login():
    global LAST_AUTH_LINK
    verifier, challenge = make_pkce()
    state = secrets.token_urlsafe(24)
    redirect_uri = 'http://%s:%d%s' % (CALLBACK_HOST, CALLBACK_PORT, CALLBACK_PATH)

    try:
        server = DualStackServer(('::', CALLBACK_PORT), CallbackHandler)
    except OSError as exc:
        raise RuntimeError(
            '端口 %d 被占用，无法启动回调服务器（%s）。\n'
            '请先关掉占用该端口的程序，或先运行 `wrangler logout` 再试。'
            % (CALLBACK_PORT, exc))
    server.timeout = 1.0
    server.expected_state = state
    server.result = {}

    params = {
        'response_type': 'code',
        'client_id': CLIENT_ID,
        'redirect_uri': redirect_uri,
        'scope': SCOPE,
        'state': state,
        'code_challenge': challenge,
        'code_challenge_method': 'S256',
    }
    auth_link = AUTH_URL + '?' + urllib.parse.urlencode(params)
    LAST_AUTH_LINK = auth_link          # 供测试/脚本读取当前这次登录用的链接

    print('=' * 66)
    print('Cloudflare OAuth 登录（PKCE）')
    print('=' * 66)
    print('')
    print('请在**你自己的浏览器**里打开下面这条链接，登录并点「授权」：')
    print('')
    print(auth_link)
    print('')
    print('（回调会回到本机 %s:%d%s，页面会显示「登录完成」，' % (CALLBACK_HOST, CALLBACK_PORT, CALLBACK_PATH))
    print('  之后关掉浏览器标签即可。）')
    print('')
    print('等待授权码中，最长 %d 秒……' % WAIT_SECONDS)
    print('')

    # 授权链接同时落到一个临时文件，方便在管道/后台等无 TTY 场景下取用。
    # 文件名带端口，避免同一台机器上同时跑多个登录流程时互相覆盖。
    link_file = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                             'auth-url-%d.txt' % CALLBACK_PORT)
    try:
        with open(link_file, 'w', encoding='utf-8') as fh:
            fh.write(auth_link + '\n')
    except OSError:
        link_file = None
    sys.stdout.flush()

    deadline = time.time() + WAIT_SECONDS
    code = None
    try:
        # 只用主线程这一处 accept：若同时跑 serve_forever 线程，
        # 两个线程会抢同一个监听 socket，回调可能被另一侧吃掉，导致这里一直等不到 code。
        while time.time() < deadline:
            server.timeout = 0.5
            try:
                server.handle_request()
            except socket.timeout:
                pass
            if server.result.get('code'):
                code = server.result['code']
                break
            if server.result.get('error'):
                raise RuntimeError('授权失败：%s' % server.result['error'])
    finally:
        server.server_close()      # 释放端口，否则同一台机器上再跑一次会报「端口被占用」
        if link_file:
            try:
                os.remove(link_file)
            except OSError:
                pass

    if not code:
        raise RuntimeError('等待授权码超时（%d 秒）。可以重新运行本命令。' % WAIT_SECONDS)

    print('拿到授权码，正在换 token……')

    result = post_form(TOKEN_URL, {
        'grant_type': 'authorization_code',
        'code': code,
        'redirect_uri': redirect_uri,
        'client_id': CLIENT_ID,
        'code_verifier': verifier,
    })

    token = result.get('access_token')
    if not token:
        raise RuntimeError('响应里没有 access_token：%s' % json.dumps(result, ensure_ascii=False)[:300])

    path = save_token(token, expires_in=result.get('expires_in'),
                      refresh_token=result.get('refresh_token'))

    print('')
    print('登录成功。')
    print('凭据文件：%s' % path)
    print('token 长度：%d 字符（不显示内容）' % len(token))
    if result.get('refresh_token'):
        print('附带 refresh token，已一并保存（用于自动续期）。')
    return 0


def main():
    parser = argparse.ArgumentParser(prog='cf-oauth', description='Cloudflare OAuth (PKCE) 登录助手')
    sub = parser.add_subparsers(dest='command')
    sub.add_parser('login', help='走 OAuth 登录（需在真实浏览器里确认授权）')
    args = parser.parse_args()
    if args.command != 'login':
        parser.print_help()
        return 0
    try:
        return run_login()
    except RuntimeError as exc:
        print('错误：%s' % exc, file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
