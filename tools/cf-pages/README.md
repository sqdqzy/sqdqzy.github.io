# Cloudflare Pages 部署指南

本目录下的两个脚本构成一套**本地命令行工具**，作用类似 `gh`：
凭据只留在你自己的电脑上，AI 助手看不到 token 明文，也不会把 token 传到命令行参数里。

| 文件 | 作用 |
|---|---|
| `cf_pages.py` | 主命令：建项目、看项目、部署、取地址 |
| `cf_oauth.py` | 登录助手：走 Cloudflare OAuth (PKCE)，把凭据写进本地文件 |

---

## 一、登录（只需做一次）

### 方式 A：OAuth 登录（推荐）

```bash
python tools/cf-pages/cf_oauth.py login
```

它会打印一条授权链接。**在你自己的浏览器里**打开它，登录 Cloudflare 并点「授权」，
浏览器会跳回 `http://localhost:8976/oauth/callback`，页面显示「登录完成」即成功。

凭据写入 `~/.config/cloudflare-pages/credentials.json`（权限 0600）。

> 作用域：`account:read user:read pages:write offline_access`。
> `offline_access` 用于拿 refresh_token —— access_token 是短期的，
> 工具会在过期前自动续期，无需重新登录。

### 方式 B：手动创建 API Token

```bash
python tools/cf-pages/cf_pages.py login     # 打印创建 token 的详细步骤与网址
```

在浏览器创建 token（权限 `Account | Cloudflare Pages | Edit`）并复制后：

```bash
python tools/cf-pages/cf_pages.py import-clipboard
```

命令直接从系统剪贴板读取 token 写入凭据文件，**不回显明文**，
写入成功后会自动清空剪贴板。

---

## 二、常用命令

```bash
python tools/cf-pages/cf_pages.py whoami        # 验证凭据 + 列出账号
python tools/cf-pages/cf_pages.py projects      # 列出 Pages 项目
python tools/cf-pages/cf_pages.py create sqdqzy-site
python tools/cf-pages/cf_pages.py deploy . --project sqdqzy-site
python tools/cf-pages/cf_pages.py url sqdqzy-site
```

### deploy 说明

- 部署由官方 `wrangler`（4.176.0）执行，负责 Pages 的资产哈希与上传；
- token 只注入到 wrangler 子进程的环境变量里，**不出现在命令行参数中**；
- 部署源目录为仓库根目录，`.assetsignore` 决定哪些文件不上传。

---

## 三、`.assetsignore`

`wrangler pages deploy` 会读取仓库根目录的 `.assetsignore`（gitignore 语法），当前排除：

- `.git`、`.workbuddy`、`.tmpchk`、`.screenshots` 等本地目录
- `tools/cf-pages`（本工具自身，不属于站点内容）
- `tools/gen-lists.py`、`tools/upload-via-gh.py`（运维脚本）

注意：`tools/` 目录里**有真正的站点内容**（时间/文本/生成/图片工具箱等），
所以只排除其中的具体脚本，不要整目录排除。

当前实际上传：982 个文件，约 28.4 MB。

---

## 四、与 GitHub Pages 版的关系

同一份代码部署在两处，首页侧边栏的「版本切换」按钮按 `location.hostname` 自动指向另一版：

| 当前站点 | 按钮文案 | 目标 |
|---|---|---|
| `sqdqzy.github.io` | 切换到 Cloudflare Pages 版 | `sqdqzy-site.pages.dev` |
| `sqdqzy-site.pages.dev` | 切换到 GitHub Pages 版 | `sqdqzy.github.io` |

所以项目名必须叫 **`sqdqzy-site`** —— Pages 的子域名由项目名决定，
改名会导致按钮指向不存在的地址。

两个版本除这一个按钮外完全相同。
