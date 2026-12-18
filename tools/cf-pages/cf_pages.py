#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
cf-pages —— Cloudflare Pages 的本地命令行工具（类似 gh CLI）

设计要点：
  * 凭据只从本机读取，工具**从不打印、也从不接收** token 明文；
  * token 的来源优先级：
      1. 环境变量 CLOUDFLARE_API_TOKEN
      2. 凭据文件 ~/.config/cloudflare-pages/credentials.json
         （Windows 上即 %USERPROFILE%\\.config\\cloudflare-pages\\credentials.json）
  * 需要 account_id 时，同样先看环境变量 CLOUDFLARE_ACCOUNT_ID，
    再从凭据文件的 "account_id" 字段读，最后自动调用 API 列出账号让你选。

用法：
  cf-pages setup                 生成凭据模板并打印存放位置（不含 token）
  cf-pages whoami                验证 token 是否有效 + 列出可用账号
  cf-pages projects              列出 Pages 项目
  cf-pages create <name>         创建 Pages 项目
  cf-pages deploy <dir>          部署静态目录（默认项目名 cf-pages-site）
  cf-pages url [project]         打印项目访问地址
  cf-pages token-check           只检查本地凭据文件是否存在（不联网、不打印内容）
  cf-pages import-clipboard      从系统剪贴板读取 token 写入凭据文件（不打印明文）
  cf-pages login                 打印创建 token 的引导步骤 + 网址

所有子命令都只输出必要信息；token 永远不会出现在输出里。
"""

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

API_ROOT = 'https://api.cloudflare.com/client/v4'
# 项目名决定 pages.dev 子域名；首页的版本互跳按钮指向 sqdqzy-site.pages.dev，
# 所以这里必须用同名项目，否则按钮会指向不存在的地址。
DEFAULT_PROJECT = 'sqdqzy-site'
DEFAULT_BRANCH = 'main'
TOKEN_URL = 'https://dash.cloudflare.com/profile/api-tokens/create'
OAUTH_TOKEN_URL = 'https://dash.cloudflare.com/oauth2/token'
OAUTH_CLIENT_ID = '54d11594-84e4-41aa-b438-e81b8fa78ee7'

# --------------------------------------------------------------------------
# 剪贴板（Windows，直接走 user32.dll，不需要 PowerShell）
# --------------------------------------------------------------------------

def read_clipboard_text():
    """读系统剪贴板里的纯文本。非 Windows 或剪贴板不可用时抛 RuntimeError。"""
    if os.name != 'nt':
        raise RuntimeError('import-clipboard 目前只支持 Windows。')

    import ctypes
    from ctypes import wintypes

    user32 = ctypes.WinDLL('user32', use_last_error=True)
    kernel32 = ctypes.WinDLL('kernel32', use_last_error=True)

    CF_UNICODETEXT = 13
    GMEM_MOVEABLE = 0x0002

    user32.OpenClipboard.argtypes = [wintypes.HWND]
    user32.OpenClipboard.restype = wintypes.BOOL
    user32.GetClipboardData.argtypes = [wintypes.UINT]
    user32.GetClipboardData.restype = wintypes.HANDLE
    user32.IsClipboardFormatAvailable.argtypes = [wintypes.UINT]
    user32.IsClipboardFormatAvailable.restype = wintypes.BOOL

    kernel32.GlobalLock.argtypes = [wintypes.HANDLE]
    kernel32.GlobalLock.restype = wintypes.LPVOID
    kernel32.GlobalUnlock.argtypes = [wintypes.HANDLE]
    kernel32.GlobalUnlock.restype = wintypes.BOOL

    if not user32.IsClipboardFormatAvailable(CF_UNICODETEXT):
        raise RuntimeError('剪贴板里没有文本内容。')

    if not user32.OpenClipboard(None):
        raise RuntimeError('打不开剪贴板（可能正被其它程序占用），请稍后再试。')

    try:
        handle = user32.GetClipboardData(CF_UNICODETEXT)
        if not handle:
            raise RuntimeError('剪贴板里没有文本内容。')
        pointer = kernel32.GlobalLock(handle)
        if not pointer:
            raise RuntimeError('读取剪贴板数据失败。')
        try:
            text = ctypes.c_wchar_p(pointer).value or ''
        finally:
            kernel32.GlobalUnlock(handle)
    finally:
        user32.CloseClipboard()

    return text.strip()


def looks_like_token(text):
    """粗略判断剪贴板内容是不是 Cloudflare API Token。

    Cloudflare 的 token 是 40 位左右的 base62 串；明显是网址或短文本就判否，
    免得把无关内容当成凭据写进文件。
    """
    if not text:
        return False
    if len(text) < 30 or len(text) > 80:
        return False
    if ' ' in text or '\n' in text or '\t' in text:
        return False
    if text.startswith('http') or '://' in text:
        return False
    allowed = set('abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789_-')
    return all(ch in allowed for ch in text)


# --------------------------------------------------------------------------
# 凭据读取
# --------------------------------------------------------------------------

def _credentials_path():
    """凭据文件路径（与 gh 的 hosts.yml 同思路：放用户目录，不进仓库）。"""
    base = os.environ.get('CLOUDFLARE_CONFIG_DIR')
    if not base:
        base = os.path.join(os.path.expanduser('~'), '.config', 'cloudflare-pages')
    return os.path.join(base, 'credentials.json')


def load_credentials():
    """返回 (api_token, account_id, source)。找不到则抛 RuntimeError。"""
    token = os.environ.get('CLOUDFLARE_API_TOKEN', '').strip()
    account = os.environ.get('CLOUDFLARE_ACCOUNT_ID', '').strip()
    source = '环境变量' if token else ''

    path = _credentials_path()
    data = {}
    if os.path.exists(path):
        try:
            with open(path, 'r', encoding='utf-8') as fh:
                data = json.load(fh)
        except (ValueError, OSError) as exc:
            raise RuntimeError('凭据文件无法解析：%s（%s）' % (path, exc))

    if not token:
        token = str(data.get('api_token', '')).strip()
        if token:
            source = '凭据文件 ' + path
    if not account:
        account = str(data.get('account_id', '')).strip()

    if not token:
        raise RuntimeError(
            '找不到 API Token。\n'
            '  请设置环境变量 CLOUDFLARE_API_TOKEN，\n'
            '  或把 token 写进 %s 的 api_token 字段。' % path
        )

    # OAuth 登录拿到的 token 是短期的，过期就用 refresh_token 静默续期
    try:
        refreshed, changed = refresh_oauth_token()
    except RuntimeError:
        raise
    if changed and refreshed:
        token = refreshed
        source += '（已自动续期）'

    return token, account, (source or '未知')


def refresh_oauth_token():
    """用 refresh_token 换一个新的 access_token，并写回凭据文件。

    OAuth 的 access_token 是短期有效的（通常几十分钟到几小时），
    refresh_token 则是长期的。命令执行前先看看要不要续期，
    这样部署中途不会因为 token 过期而失败。

    返回 (新 token, 是否发生过刷新)。没有 refresh_token 时原样返回。
    """
    path = _credentials_path()
    if not os.path.exists(path):
        return None, False
    try:
        with open(path, 'r', encoding='utf-8') as fh:
            data = json.load(fh)
    except (ValueError, OSError):
        return None, False

    refresh_token = str(data.get('refresh_token', '')).strip()
    if not refresh_token:
        return None, False

    expires_at = int(data.get('expires_at', 0) or 0)
    now = int(time.time())
    if expires_at - now > 120:
        return None, False          # 还没到过期时间，不必刷新

    try:
        result = post_form(OAUTH_TOKEN_URL, {
            'grant_type': 'refresh_token',
            'refresh_token': refresh_token,
            'client_id': OAUTH_CLIENT_ID,
        })
    except RuntimeError as exc:
        raise RuntimeError('续期 token 失败：%s' % exc)

    new_token = result.get('access_token')
    if not new_token:
        raise RuntimeError('续期响应里没有 access_token。')

    data['api_token'] = new_token
    if result.get('refresh_token'):
        data['refresh_token'] = result['refresh_token']
    if result.get('expires_in'):
        data['expires_at'] = now + int(result['expires_in'])
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write('\n')
    try:
        os.chmod(path, 0o600)
    except (OSError, AttributeError):
        pass
    return new_token, True


def post_form(url, fields, timeout=90):
    """POST 表单并解析 JSON。"""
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


def save_credentials(api_token=None, account_id=None):
    """写入/更新凭据文件。返回文件路径。"""
    path = _credentials_path()
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = {}
    if os.path.exists(path):
        try:
            with open(path, 'r', encoding='utf-8') as fh:
                data = json.load(fh)
        except (ValueError, OSError):
            data = {}
    if api_token:
        data['api_token'] = api_token
    if account_id:
        data['account_id'] = account_id
    with open(path, 'w', encoding='utf-8') as fh:
        json.dump(data, fh, indent=2, ensure_ascii=False)
        fh.write('\n')
    try:
        os.chmod(path, 0o600)          # POSIX：仅本人可读写
    except (OSError, AttributeError):
        pass
    return path


# --------------------------------------------------------------------------
# Cloudflare REST API
# --------------------------------------------------------------------------

def api(method, path, token, body=None, multipart=None, timeout=120):
    """调用 Cloudflare API。multipart 为 (field_name, filename, bytes) 列表。"""
    url = API_ROOT + path
    headers = {'Authorization': 'Bearer ' + token}

    if multipart is not None:
        boundary = '----cfpagesboundary' + os.urandom(12).hex()
        headers['Content-Type'] = 'multipart/form-data; boundary=' + boundary
        chunks = []
        for field, filename, payload in multipart:
            chunks.append(('--' + boundary + '\r\n').encode())
            chunks.append(('Content-Disposition: form-data; name="%s"; filename="%s"\r\n'
                           % (field, filename)).encode())
            chunks.append(b'Content-Type: application/octet-stream\r\n\r\n')
            chunks.append(payload)
            chunks.append(b'\r\n')
        chunks.append(('--' + boundary + '--\r\n').encode())
        data = b''.join(chunks)
    else:
        data = None
        if body is not None:
            data = json.dumps(body).encode('utf-8')
            headers['Content-Type'] = 'application/json'

    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return json.loads(resp.read().decode('utf-8'))
    except urllib.error.HTTPError as exc:
        body_text = exc.read().decode('utf-8', 'replace')[:600]
        raise RuntimeError('Cloudflare API 返回 HTTP %s\n%s' % (exc.code, body_text))
    except urllib.error.URLError as exc:
        raise RuntimeError('无法连接 Cloudflare API：%s' % exc.reason)


def find_wrangler():
    """找 wrangler 可执行文件。npm 全局 bin 常常不在 PATH 里，多试几个位置。"""
    found = shutil.which('wrangler')
    if found:
        return found
    home = os.path.expanduser('~')
    candidates = [
        os.path.join(home, 'npm-global', 'wrangler.cmd'),
        os.path.join(home, 'npm-global', 'wrangler'),
        os.path.join(home, 'AppData', 'Roaming', 'npm', 'wrangler.cmd'),
        os.path.join(home, 'AppData', 'Roaming', 'npm', 'wrangler'),
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return None


def resolve_account(token, account_id):
    """返回 account_id；没给就自动选第一个可用账号。"""
    if account_id:
        return account_id
    result = api('GET', '/accounts', token)
    accounts = result.get('result') or []
    if not accounts:
        raise RuntimeError('这个 token 下没有可用的 Cloudflare 账号。')
    if len(accounts) > 1:
        print('该 token 下有多个账号，默认使用第一个：')
        for acc in accounts:
            print('  - %s (%s)' % (acc.get('name'), acc.get('id')))
    return accounts[0]['id']


def list_accounts(token):
    return (api('GET', '/accounts', token).get('result') or [])


# --------------------------------------------------------------------------
# 子命令
# --------------------------------------------------------------------------

def cmd_setup(args):
    path = _credentials_path()
    if os.path.exists(path):
        print('凭据文件已存在：%s（未改动）' % path)
    else:
        save_credentials()
        print('已生成凭据模板：%s' % path)
    print('')
    print('请把 Cloudflare API Token 填进该文件的 "api_token" 字段，')
    print('Account ID 填进 "account_id"（可留空，工具会自动列账号）。')
    print('')
    print('创建 token 的位置：')
    print('  Cloudflare 控制台 → 我的个人资料 → API 令牌 → 创建令牌')
    print('  权限模板选 "编辑 Cloudflare Workers" 之外的自定义模板，')
    print('  至少需要：Account → Cloudflare Pages → Edit')
    print('')
    print('推荐做法（token 不经过聊天、不进 AI 上下文）：')
    print('  1) 在浏览器创建 token 后复制')
    print('  2) python tools/cf-pages/cf_pages.py import-clipboard')
    print('')
    print('也可以不改文件，直接用环境变量：')
    print('  setx CLOUDFLARE_API_TOKEN "你的token"')
    return 0


def cmd_whoami(args):
    token, account_id, source = load_credentials()
    print('凭据来源：%s' % source)
    print('token 长度：%d 字符（不显示内容）' % len(token))

    # /user/tokens/verify 只对 API Token 有效；OAuth token 会在这里失败，
    # 所以失败不算错误 —— 换成列账号来验证凭据是否可用。
    try:
        verify = api('GET', '/user/tokens/verify', token)
        if verify.get('success'):
            print('token 状态：%s' % (verify.get('result') or {}).get('status', '未知'))
        else:
            print('token 类型：OAuth（无法用 /user/tokens/verify 校验，改用账号列表验证）')
    except RuntimeError:
        print('token 类型：OAuth（改用账号列表验证）')

    accounts = list_accounts(token)
    print('可用账号：%d 个' % len(accounts))
    for acc in accounts:
        mark = '  ← 当前使用' if acc.get('id') == account_id else ''
        print('  - %s  id=%s%s' % (acc.get('name'), acc.get('id'), mark))
    if not account_id and accounts:
        print('（未配置 account_id，部署时会自动用第一个：%s）' % accounts[0]['id'])
    return 0


def cmd_login(args):
    """打印引导步骤 + 网址；不接收也不需要 token 明文。"""
    print('在浏览器里创建 Cloudflare API Token（这一步由你本人完成，工具不参与）：')
    print('')
    print('  1) 打开：%s' % TOKEN_URL)
    print('  2) 点「Create Token」→「Create Custom Token」')
    print('  3) 权限照下面填：')
    print('       Account  |  Cloudflare Pages  |  Edit')
    print('  4) 账号范围：选你的账号（Include → 你的 account）')
    print('  5) 点「Continue to summary」→「Create Token」')
    print('  6) 页面会显示一串 token，点它复制（已自动复制到剪贴板）')
    print('')
    print('复制完成后，回到终端执行：')
    print('  python tools/cf-pages/cf_pages.py import-clipboard')
    print('')
    print('该命令直接把剪贴板里的 token 写进本地凭据文件，不会打印明文，')
    print('也不会把 token 传到任何地方。')
    return 0


def cmd_import_clipboard(args):
    """从剪贴板取 token 存进凭据文件，全程不回显明文。"""
    text = read_clipboard_text()
    if not looks_like_token(text):
        raise RuntimeError(
            '剪贴板内容看起来不是 Cloudflare API Token（长度或字符不符）。\n'
            '请先在浏览器里创建 token 并复制，再运行本命令。'
        )

    path = save_credentials(api_token=text)

    # 立刻验证有效性，但只输出状态，不输出 token
    try:
        accounts = list_accounts(text)
        status = '有效，可用账号 %d 个' % len(accounts)
    except RuntimeError as exc:
        status = '校验出错：%s' % str(exc).splitlines()[0]

    print('已写入凭据文件：%s' % path)
    print('token 长度：%d 字符（不显示内容）' % len(text))
    print('token 状态：%s' % status)

    # 把剪贴板里的 token 抹掉，避免明文滞留在系统剪贴板
    try:
        clear_clipboard()
        print('已清空剪贴板中的 token。')
    except Exception:
        print('提示：剪贴板未能自动清空，建议手动清一次。')
    return 0


def clear_clipboard():
    """清空剪贴板（避免 token 明文残留）。失败时抛异常。"""
    if os.name != 'nt':
        return
    import ctypes
    from ctypes import wintypes

    user32 = ctypes.WinDLL('user32', use_last_error=True)
    user32.OpenClipboard.argtypes = [wintypes.HWND]
    user32.OpenClipboard.restype = wintypes.BOOL
    user32.EmptyClipboard.restype = wintypes.BOOL
    if user32.OpenClipboard(None):
        try:
            user32.EmptyClipboard()
        finally:
            user32.CloseClipboard()


def cmd_token_check(args):
    path = _credentials_path()
    exists = os.path.exists(path)
    print('凭据文件：%s' % path)
    print('是否存在：%s' % ('是' if exists else '否'))
    if exists:
        try:
            with open(path, 'r', encoding='utf-8') as fh:
                data = json.load(fh)
            has_token = bool(str(data.get('api_token', '')).strip())
            print('是否含 api_token：%s' % ('是' if has_token else '否'))
            print('是否含 account_id：%s' % ('是' if str(data.get('account_id', '')).strip() else '否'))
        except (ValueError, OSError) as exc:
            print('读取失败：%s' % exc)
    return 0


def cmd_projects(args):
    token, account_id, _ = load_credentials()
    account_id = resolve_account(token, account_id)
    result = api('GET', '/accounts/%s/pages/projects' % account_id, token)
    projects = result.get('result') or []
    if not projects:
        print('（该账号下还没有 Pages 项目）')
        return 0
    print('%-28s %-22s %s' % ('项目名', '生产分支', '地址'))
    for proj in projects:
        print('%-28s %-22s %s' % (
            proj.get('name', ''),
            proj.get('production_branch', '') or '-',
            proj.get('pages.dev.dev_url') if isinstance(proj.get('pages.dev'), dict) else proj.get('subdomain', ''),
        ))
    return 0


def cmd_create(args):
    token, account_id, _ = load_credentials()
    account_id = resolve_account(token, account_id)
    body = {'name': args.name, 'production_branch': args.branch}
    try:
        result = api('POST', '/accounts/%s/pages/projects' % account_id, token, body=body)
    except RuntimeError as exc:
        if 'already exists' in str(exc).lower() or '已存在' in str(exc):
            print('项目「%s」已存在，跳过创建。' % args.name)
            return 0
        raise
    info = result.get('result') or {}
    print('已创建项目：%s' % args.name)
    print('生产分支：%s' % info.get('production_branch', args.branch))
    print('访问地址：%s' % (info.get('pages.dev') or {}).get('dev_url', ''))
    return 0


def cmd_deploy(args):
    token, account_id, _ = load_credentials()
    account_id = resolve_account(token, account_id)

    site_dir = os.path.abspath(args.directory)
    if not os.path.isdir(site_dir):
        raise RuntimeError('目录不存在：%s' % site_dir)

    wrangler = find_wrangler()
    if not wrangler:
        raise RuntimeError(
            '找不到 wrangler。请先安装：\n'
            '  npm install -g wrangler\n'
            '（wrangler 负责 Pages 的资产哈希与上传，token 由本工具注入环境变量，不经过命令行）'
        )

    env = dict(os.environ)
    env['CLOUDFLARE_API_TOKEN'] = token
    env['CLOUDFLARE_ACCOUNT_ID'] = account_id
    env['CI'] = 'true'          # wrangler 在 CI 模式下不会尝试打开浏览器登录

    cmd = [wrangler, 'pages', 'deploy', site_dir,
           '--project-name', args.project,
           '--branch', args.branch,
           '--commit-dirty', 'true']
    if args.message:
        cmd += ['--commit-message', args.message]

    print('部署 %s → 项目「%s」（分支 %s）' % (site_dir, args.project, args.branch))
    print('')
    result = subprocess.run(cmd, env=env)
    if result.returncode != 0:
        raise RuntimeError('wrangler 部署失败，退出码 %d' % result.returncode)
    return 0


def cmd_url(args):
    token, account_id, _ = load_credentials()
    account_id = resolve_account(token, account_id)
    result = api('GET', '/accounts/%s/pages/projects/%s' % (account_id, args.project), token)
    info = result.get('result') or {}
    print('https://%s' % (info.get('subdomain') or (info.get('pages.dev') or {}).get('dev_url', '')))
    return 0


# --------------------------------------------------------------------------

def main():
    parser = argparse.ArgumentParser(
        prog='cf-pages',
        description='Cloudflare Pages 本地命令行工具（凭据只从本机读取，不外传）')
    sub = parser.add_subparsers(dest='command')

    p = sub.add_parser('setup', help='生成凭据模板并打印存放位置')
    p.set_defaults(func=cmd_setup)

    p = sub.add_parser('whoami', help='验证 token 并列出账号')
    p.set_defaults(func=cmd_whoami)

    p = sub.add_parser('token-check', help='检查本地凭据文件（不联网）')
    p.set_defaults(func=cmd_token_check)

    p = sub.add_parser('login', help='打印创建 token 的引导步骤与网址')
    p.set_defaults(func=cmd_login)

    p = sub.add_parser('import-clipboard', help='从剪贴板读取 token 写入凭据文件（不回显明文）')
    p.set_defaults(func=cmd_import_clipboard)

    p = sub.add_parser('projects', help='列出 Pages 项目')
    p.set_defaults(func=cmd_projects)

    p = sub.add_parser('create', help='创建 Pages 项目')
    p.add_argument('name')
    p.add_argument('--branch', default=DEFAULT_BRANCH)
    p.set_defaults(func=cmd_create)

    p = sub.add_parser('deploy', help='部署静态目录')
    p.add_argument('directory', nargs='?', default='.')
    p.add_argument('--project', default=DEFAULT_PROJECT)
    p.add_argument('--branch', default=DEFAULT_BRANCH)
    p.add_argument('--message', default='')
    p.set_defaults(func=cmd_deploy)

    p = sub.add_parser('url', help='打印项目访问地址')
    p.add_argument('project', nargs='?', default=DEFAULT_PROJECT)
    p.set_defaults(func=cmd_url)

    args = parser.parse_args()
    if not getattr(args, 'func', None):
        parser.print_help()
        return 0
    try:
        return args.func(args)
    except RuntimeError as exc:
        print('错误：%s' % exc, file=sys.stderr)
        return 1


if __name__ == '__main__':
    sys.exit(main())
