# 声屿开发文档

声屿是一个 **Cloudflare Workers + 静态资源** 的网易云音乐第三方网页客户端。  
核心目标是把「第三方播放器」和「网易云音质解析 / 下载」放在同一个网页里，共享登录态和歌曲上下文。

## 技术栈

| 层 | 技术 |
| --- | --- |
| 部署 | Cloudflare Workers + Workers Static Assets |
| 后端 | 原生 JavaScript（Worker Web APIs） |
| 前端 | 原生 HTML / CSS / JavaScript，无框架、无构建步骤 |
| 网易云能力 | 外部 NeteaseCloudMusicApi |
| 登录态 | HttpOnly Cookie + Base64URL 编码 |
| 下载 | Worker 流式转发，`Content-Disposition: attachment` |

## 目录

```text
src/worker.js          Worker 路由、API 代理、Session、登录、解析、下载
public/index.html      页面骨架、图标、登录弹窗、播放器、右键菜单
public/assets/app.js   SPA 路由、播放器状态、解析模块、账号菜单
public/assets/styles.css
.github/workflows/deploy.yml
```

## 请求链路

```text
浏览器
  │
  ├── GET /                  → env.ASSETS.fetch()
  ├── GET /assets/*          → env.ASSETS.fetch()
  │
  └── /api/*                 → route()
        ├── 无状态接口         → NETEASE_API_BASE
        ├── 带登录态接口       → 解出 Session Cookie 中的网易云 Cookie
        └── /api/download      → 解析音频 URL → fetch → 流式返回
```

## Worker 路由

### 数据

```text
/api/health
/api/home
/api/search?q=&type=1|1000|100
/api/song?id=&level=
/api/lyric?id=
/api/playlist?id=
/api/toplist
/api/daily
/api/liked
/api/user/playlists
/api/like
/api/artist?id=
/api/suggest?keywords=
```

### 解析与下载

```text
/api/parse/song?id=
/api/parse/playlist?id=
/api/download?id=&level=
```

### 登录

```text
/api/auth/config
/api/auth/session
/api/auth/cookie
/api/auth/qr-start
/api/auth/qr-check?key=&remember=1|0
/api/auth/captcha
/api/auth/login-phone
/api/auth/login-password
/api/auth/logout
```

## Session 设计

登录成功后写入：

```text
sy_cf_session
```

- `HttpOnly`
- `SameSite=Lax`
- HTTPS 下 `Secure`
- 勾选「保存登录 Cookie」时 `Max-Age=30 天`
- 不勾选时不设置 `Max-Age`，浏览器关闭后失效

Cookie 值为 Base64URL 编码的网易云 Cookie。前端无法读取，Worker 在需要时解出并作为 `Cookie` 请求头转发给 `NETEASE_API_BASE`。

## 音质解析流程

`/api/parse/song?id=`：

1. 请求 `/song/detail`
2. 并行（并发 4）请求 8 个档位：

```text
jymaster  超清母带
hires     Hi-Res 无损
lossless  无损
sky       空间音频
jyeffect  沉浸环绕声
exhigh    极高 320k
higher    较高 192k
standard  标准 128k
```

3. 优先调用 `/song/url/v1`，失败时对兼容档位回退 `/song/url`
4. 返回状态：

| 状态 | 含义 |
| --- | --- |
| `available` | 完整音频 |
| `fallback` | 接口返回了其他音质 |
| `trial` | 仅试听片段 |
| `unavailable` | 未解锁、风控或版权不可用 |

播放器本身只使用 5 个常用档位（`standard` 到 `hires`），解析模块使用完整 8 档。

## 下载流程

`/api/download?id=&level=`：

1. 解析歌曲详情和指定音质链接
2. `fetch` 音频 CDN
3. 透传 `Content-Type`、`Content-Length`
4. 设置 `Content-Disposition` 中文文件名
5. 返回 `upstream.body` 流

下载只接受歌曲 ID 和音质参数，不接收任意 URL，避免把 Worker 变成开放代理。

## 前端结构

`public/assets/app.js` 是单文件 SPA：

### 路由

```text
#/home
#/discover
#/daily
#/toplist
#/search?q=&type=
#/playlist/:id
#/artist/:id
#/album/:id
#/liked
#/recent
#/local
#/favorites
#/cloud
#/queue
#/profile
#/settings
#/parse?tab=single|playlist&id=&auto=1
```

### 关键状态

```js
state.queue          播放队列
state.queueIndex     当前队列位置
state.current       当前歌曲
state.audioInfo     当前音频音质信息
state.playMode      loop | single | shuffle
state.theme         auto | light | dark
state.adaptiveColor 封面主题色自适应
state.fadeEnabled   渐入渐出
state.parseTab      single | playlist
state.parseTrackCache 歌单内已解析歌曲缓存
state.likedIds      喜欢歌曲 ID
state.user          当前用户
state.cloudSongs    云盘歌曲
state.commentsSong  评论目标歌曲
```

### 主题 / 云盘 / 评论

- `applyTheme()` 根据 `auto | light | dark` 写入 `documentElement.dataset.theme`
- `applyCoverColor()` 从封面取样主题色，CORS 失败时使用歌曲 ID 生成回退色
- `renderCloudPage()` 使用 `/api/cloud/*`，上传走 `FormData`
- `renderComments()` / `openComments()` 使用 `/api/comments` 与 `/api/comment`
- `openMv()` 使用 `/api/mv` 加载视频地址
- `startSpectrum()` 绘制频谱，不依赖 Web Audio，避免 CORS 静音问题

### 一键解析

- 播放器按钮 → `oneClickParseCurrent()`
- 歌曲行按钮 → `openSongParse(id)`
- 歌单详情按钮 → `openPlaylistParse(id)`
- 路由带 `auto=1` 时，解析页自动执行解析

### 右键菜单

歌曲行和歌单解析行支持自定义右键菜单：

- 一键解析
- 复制歌曲 ID
- 复制歌曲链接
- 复制歌名

菜单用固定定位，超出视口时自动向上/向左收。

## 本地开发

```bash
npm install
cp .dev.vars.example .dev.vars
# 编辑 .dev.vars
npm run dev
```

`.dev.vars`：

```text
NETEASE_API_BASE=http://127.0.0.1:4000
```

访问 <http://localhost:8787>。

推荐使用 pnpm 9：

```bash
pnpm install --frozen-lockfile
pnpm dev
```

## 构建检查

```bash
npx wrangler deploy --dry-run
```

## 部署

- 本地：`npx wrangler deploy`
- GitHub Actions：推送 `main`，由 `.github/workflows/deploy.yml` 自动部署
- 详细步骤：[DEPLOY.md](DEPLOY.md)

GitHub Secrets：

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
NETEASE_API_BASE
```

## 扩展建议

- 新增页面：在 `route()` 添加分支，并写对应 `renderXxx`
- 新增 API：在 `worker.js` 写 `handleXxx`，在 `route()` 注册
- 新增音质：修改 `PARSE_LEVELS` 和前端文案
- 新增歌曲操作：优先复用 `openSongParse`、`copyText`、`showToast`
- 新增登录方式：在登录弹窗添加 tab，并新增 `/api/auth/*`

## 安全与限制

- 不保存账号密码；密码只用于单次登录请求。
- 登录 Cookie 仅存在 HttpOnly Session，不写入 LocalStorage。
- 下载和解析受账号权益、版权地区、网易云风控影响。
- 音频直链约 20 分钟失效。
- 本项目不绕过会员、付费或版权限制，请只下载你有权使用的音频。
