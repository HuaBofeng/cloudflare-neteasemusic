# 声屿 · Cloudflare Workers 网易云音乐客户端

一个部署在 **Cloudflare Workers** 的网易云音乐网页客户端。界面按 [SPlayer](https://github.com/SPlayer-Dev/SPlayer) 的桌面客户端布局重做：左侧导航、推荐歌单、底部播放器、全屏歌词页、音质解析和登录弹窗。

后端不直接实现网易云加密，而是通过 `NETEASE_API_BASE` 环境变量对接已部署的 [NeteaseCloudMusicApi](https://docs-neteasecloudmusicapi.focalors.ltd/#/)。

> **声屿 = 第三方网易云播放器 + 8 档音质解析器 + Cloudflare Workers 一键部署。**  
> 同一个网页里完成：听歌、看歌词、切账号、解析母带/无损、复制直链、下载音频。

## 核心亮点

- **Cloudflare Workers 一体化**：静态页面和 `/api/*` 在同一个 Worker，不需要服务器、不需要数据库。
- **网易云解析 + 播放器结合**：播放器负责听歌，解析模块负责查看真实音质、直链和下载；两边共享登录态。
- **一键部署**：配置 3 个 GitHub Secrets 后，推送到 `main` 自动部署；本地也可以用一条命令部署。
- **完整第三方客户端体验**：搜索、歌单、每日推荐、排行榜、喜欢、最近播放、歌词、队列、播放模式、账号切换。
- **8 档音质**：母带、Hi-Res、无损、空间音频、沉浸环绕声、极高、较高、标准。

## Cloudflare 一键部署

推荐使用 GitHub Actions：

1. 把仓库推到 GitHub。
2. 在 **Settings → Secrets and variables → Actions** 添加：

   | Secret | 说明 |
   | --- | --- |
   | `CLOUDFLARE_API_TOKEN` | Cloudflare API Token |
   | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare Account ID |
   | `NETEASE_API_BASE` | NeteaseCloudMusicApi 地址 |

3. 推送到 `main`，或手动运行 **Deploy to Cloudflare Workers**。

工作流文件：[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml)。

本地一键部署：

```bash
cd netease-cloudflare
npm install
npx wrangler login
npx wrangler secret put NETEASE_API_BASE
npx wrangler deploy
```

详细步骤见 [DEPLOY.md](DEPLOY.md)，开发说明见 [DEVELOPMENT.md](DEVELOPMENT.md)，功能检查结果见 [TESTING.md](TESTING.md)。

![首页](docs/home.png)

![音质解析](docs/parse-result.png)

![歌单解析](docs/parse-playlist.png)

![全屏播放与歌词](docs/now-playing.png)

![登录窗口](docs/login.png)

![搜索结果](docs/search.png)

![移动端布局](docs/mobile.png)

## 功能

### 在线音乐

- 个性推荐首页
- 推荐歌单
- 发现音乐
- 每日推荐（需登录）
- 排行榜
- 新歌速递

### 搜索

- 单曲搜索
- 歌单搜索
- 歌手搜索
- 歌手详情 + 热门歌曲
- 歌单详情 + 全部歌曲
- 专辑搜索与专辑详情
- 最近搜索记录（本机保存，最多 8 条）

### 我的音乐

- 喜欢的音乐（需登录）
- 最近播放（本机 LocalStorage）
- 登录后读取网易云创建/收藏歌单
- 侧边栏歌单快捷入口
- 我的收藏：收藏歌单 / 关注歌手
- 个人中心：头像、统计、概览、我的歌单、收藏、账号
- 设置：主题、音质、渐入渐出、PWA
- 新建歌单、编辑歌单
- 右键添加歌曲到歌单
- 顶部账号菜单：切换账号、退出登录

### 音质解析 / 下载

- 侧边栏「音质解析」模块
- 播放器「一键解析当前歌曲」
- 歌单详情「一键解析歌单」
- 每首歌曲行内「一键解析」按钮
- 歌曲右键菜单：一键解析、复制歌曲 ID、复制歌曲链接、复制歌名
- 单曲解析：输入歌曲 ID 或链接，一次解析 8 个档位
- 歌单解析：输入歌单 ID 或链接，读取前 500 首，逐首展开音质
- 显示真实码率、格式、采样率、文件大小、试听/回落/不可用状态
- 复制音频直链
- Worker 流式转发下载，自动设置中文文件名
- 解析结果一键转存音乐云盘
- 母带 / Hi-Res / 无损 / 空间音频 / 沉浸环绕声 / 极高 / 较高 / 标准

### 音乐云盘

- 上传音频到网易云音乐云盘
- 云盘歌曲播放
- 云盘歌曲纠正
- 云盘歌曲删除
- 从解析页一键转存云盘

### 本地音乐

- 本地音频文件导入
- IndexedDB 持久化，刷新后仍保留
- 本地离线播放
- 本地歌单创建、分类与加入歌曲
- 本地歌曲名 / 歌手 / 专辑 / 封面编辑
- 不上传本地文件

### 歌词 / MV / 评论

- 逐字歌词（YRC）与逐词高亮
- 歌词滚动与翻译
- 桌面歌词（Document Picture-in-Picture 或弹窗）
- MV 弹窗播放
- 歌曲评论列表与发表评论
- 歌单评论

### 外观 / PWA

- Light / Dark / Auto 主题
- 封面主题色自适应
- 全屏播放页封面着色
- 音乐频谱显示
- 音乐渐入渐出
- PWA manifest + Service Worker

### 播放

- 在线试听
- 5 档音质：标准 / 较高 / 极高 / 无损 / Hi-Res
- 显示实际码率、格式、试听片段、回落状态
- 上一首 / 下一首
- 播放模式：列表循环 / 单曲循环 / 随机播放
- 播放队列抽屉：切歌、移除单曲、清空队列
- 睡眠定时：15 / 30 / 60 分钟
- 全屏播放页：大封面 + 同步滚动歌词
- 音量、进度、Media Session
- 喜欢/取消喜欢歌曲

### 登录

- 扫码登录
- 手机号 + 短信验证码
- 手机号/邮箱 + 密码
- Cookie 登录
- 保存登录 Cookie（30 天免登录）/ 仅本次会话
- 切换账号
- 退出登录
- 登录后自动重新解析当前歌曲，应用账号音质权限

## 架构

```text
浏览器
  │
  ├── Cloudflare Workers Static Assets
  │     index.html / assets
  │
  └── Worker /api/*
        │
        └── NETEASE_API_BASE（NeteaseCloudMusicApi）
                │
                └── music.163.com
```

- 页面和 API 在同一个 Worker 中，无跨域问题。
- 登录 Cookie 保存在本站 `HttpOnly` Cookie 中，前端无法读取。
- 请求歌曲/歌单/搜索时，Worker 从 Session Cookie 解出网易云 Cookie，作为 `Cookie` 请求头转发给 API 服务。

## 部署到 Cloudflare Workers

### 1. 准备 NeteaseCloudMusicApi

按官方文档部署一个 NeteaseCloudMusicApi 实例，得到：

```text
https://your-netease-api.vercel.app
```

### 2. 安装依赖

```bash
cd netease-cloudflare
npm install
```

### 3. 登录 Cloudflare

```bash
npx wrangler login
```

浏览器会打开 Cloudflare 授权页。

### 4. 配置 API 地址

推荐用 secret 保存：

```bash
npx wrangler secret put NETEASE_API_BASE
# 输入 https://your-netease-api.vercel.app
```

也可以在 Cloudflare Dashboard：

**Workers & Pages → shengyu-cloudflare → Settings → Variables and Secrets**

添加：

```text
NETEASE_API_BASE=https://your-netease-api.vercel.app
```

### 5. 部署

```bash
npx wrangler deploy
```

终端会输出：

```text
https://shengyu-cloudflare.<your-subdomain>.workers.dev
```

打开即可使用。

### 通过 GitHub 自动部署

Cloudflare 支持 Workers Builds：

1. 把项目推送到 GitHub。
2. Cloudflare Dashboard → Workers & Pages → Create → Connect to Git。
3. Build command：`npm install`
4. Deploy command：`npx wrangler deploy`
5. 配置 `NETEASE_API_BASE` 环境变量。
6. 保存并部署。

详细步骤见 [DEPLOY.md](DEPLOY.md)。

## 本地开发

复制环境变量模板：

```bash
cp .dev.vars.example .dev.vars
```

Windows：

```powershell
Copy-Item .dev.vars.example .dev.vars
```

编辑 `.dev.vars`：

```text
NETEASE_API_BASE=http://127.0.0.1:4000
```

启动：

```bash
npm run dev
```

默认地址：<http://localhost:8787>。

如果暂时没有 API 服务，页面可以打开，但登录、推荐、搜索等接口会提示未配置。Worker 本身不携带任何网易云密钥。

## 环境变量

| 变量 | 必填 | 说明 |
| --- | --- | --- |
| `NETEASE_API_BASE` | 是 | NeteaseCloudMusicApi 根地址，例如 `https://api.example.com` |

本地放在 `.dev.vars`，线上用 `wrangler secret` 或 Dashboard 变量。

## API

| 接口 | 说明 |
| --- | --- |
| `GET /api/health` | 存活检查 |
| `GET /api/home` | 首页推荐 + 新歌 + 榜单 |
| `GET /api/search?q=&type=1` | 搜索：1 单曲 / 1000 歌单 / 100 歌手 |
| `GET /api/song?id=&level=` | 歌曲详情 + 音质链接 |
| `GET /api/lyric?id=` | 歌词 |
| `GET /api/playlist?id=` | 歌单详情 + 歌曲 |
| `GET /api/parse/song?id=` | 单曲 8 档音质解析 |
| `GET /api/parse/playlist?id=` | 歌单歌曲列表（最多 500 首） |
| `GET /api/download?id=&level=` | 流式下载音频 |
| `GET /api/toplist` | 排行榜 |
| `GET /api/daily` | 每日推荐（登录） |
| `GET /api/liked` | 喜欢的音乐（登录） |
| `GET /api/user/playlists` | 我的歌单（登录） |
| `POST /api/like` | 喜欢/取消喜欢（登录） |
| `GET /api/artist?id=` | 歌手详情 + 热门歌曲 |
| `GET /api/album?id=` | 专辑详情 + 歌曲 |
| `GET /api/artist/sublist` | 关注歌手列表 |
| `POST /api/artist/subscribe` | 收藏/取消收藏歌手 |
| `POST /api/playlist/create` | 新建歌单 |
| `POST /api/playlist/update` | 编辑歌单 |
| `POST /api/playlist/tracks` | 添加/移除歌单歌曲 |
| `POST /api/playlist/subscribe` | 收藏/取消收藏歌单 |
| `GET /api/user/profile` | 个人中心与统计 |
| `GET /api/cloud/songs` | 云盘歌曲 |
| `POST /api/cloud/upload` | 上传云盘歌曲 |
| `POST /api/cloud/import` | 解析歌曲转存云盘 |
| `POST /api/cloud/match` | 云盘歌曲纠正 |
| `POST /api/cloud/delete` | 删除云盘歌曲 |
| `GET /api/mv?id=` | MV 详情与播放地址 |
| `GET /api/comments?id=` | 评论列表 |
| `POST /api/comment` | 发表评论 |
| `GET /api/auth/config` | 登录服务配置状态 |
| `GET /api/auth/session` | 当前用户 |
| `POST /api/auth/cookie` | Cookie 登录 |
| `GET /api/auth/qr-start` | 二维码 |
| `GET /api/auth/qr-check?key=` | 扫码状态轮询 |
| `POST /api/auth/captcha` | 发送验证码 |
| `POST /api/auth/login-phone` | 验证码登录 |
| `POST /api/auth/login-password` | 密码登录 |
| `POST /api/auth/logout` | 退出登录 |

音质参数：

- 播放器：`standard | higher | exhigh | lossless | hires`
- 解析模块：`jymaster | hires | lossless | sky | jyeffect | exhigh | higher | standard`

`/api/parse/song` 会依次请求每个档位，并返回：

- `available`：完整音频
- `fallback`：接口回落到其他音质
- `trial`：仅试听片段
- `unavailable`：未解锁或接口未返回

`/api/song` 的处理：

- 优先请求 `/song/url/v1`；
- 失败时退回 `/song/url`；
- 目标音质返回试听时，会再尝试标准音质，优先返回完整音频；
- 请求无损但接口返回 320k 时，`audio.fallback = true`；
- 没有可用链接时返回 `audio: null` 和 `audioError`。

## 登录态

登录成功后写入：

```text
sy_cf_session
```

属性：

- `HttpOnly`
- `SameSite=Lax`
- HTTPS 下 `Secure`
- 30 天有效

Cookie 内容是 Base64URL 编码的网易云 Cookie。前端 JavaScript 无法读取，只有 Worker 能解出并转发给 `NETEASE_API_BASE`。

> 这是把网易云登录态托管在自己的 Worker 上，只建议个人可信环境使用。不要公开分享带有登录态的部署地址。

## 目录结构

```text
netease-cloudflare/
├── .github/
│   └── workflows/
│       └── deploy.yml     # GitHub Actions 一键部署
├── wrangler.jsonc
├── package.json
├── .dev.vars.example
├── DEVELOPMENT.md         # 开发文档
├── DEPLOY.md              # 部署教程
├── TESTING.md             # 功能检查报告
├── CHANGELOG.md
├── src/
│   └── worker.js          # 路由、Session、登录、音质解析、下载、API 代理
├── public/
│   ├── index.html
│   ├── manifest.webmanifest
│   ├── sw.js
│   └── assets/
│       ├── app.js         # SPlayer 风格 SPA + 解析 + 云盘 + 右键菜单
│       ├── styles.css
│       └── favicon.svg
├── docs/
│   ├── home.png
│   ├── parse-result.png
│   ├── parse-playlist.png
│   ├── login.png
│   ├── now-playing.png
│   ├── search.png
│   └── mobile.png
└── README.md
```

## 已知限制

- 依赖 `NETEASE_API_BASE`；未配置时页面可打开，但数据/登录不可用。
- 未登录或非会员账号，付费/会员歌曲可能只能试听或不可用。
- 音频直链约 20 分钟失效。
- 下载通过 Worker 流式转发，会消耗 Worker 请求与流量；Cloudflare 免费套餐有每日额度，批量下载大文件请留意。
- 扫码/验证码接口受网易云风控影响，失败时请稍后重试或使用 Cookie 登录。
- Cloudflare 节点位置可能影响部分歌曲的地区版权；与 API 服务部署区域也有关。
- 本项目不绕过会员、付费或版权限制。

### 与 SPlayer 桌面版的差异

SPlayer 是 Electron 桌面应用，部分能力在浏览器中有边界：

- 桌面歌词通过 Document Picture-in-Picture 或独立窗口实现，不是系统级置顶歌词。
- 本地音乐标签和封面只编辑浏览器 IndexedDB 中的应用内信息，不会写回音频文件标签。
- 本地音乐通过文件选择器导入，不能像桌面端一样无感扫描整个目录。
- Subsonic / Navidrome 与 Last.fm Scrobble 需要额外的服务端代理和账号授权，当前版本未启用。
- 浏览器不支持 Electron 的原生窗口、系统媒体控件扩展和本地文件系统级能力。

## 参考

- UI 参考：[SPlayer](https://github.com/SPlayer-Dev/SPlayer)
- API：[NeteaseCloudMusicApi](https://docs-neteasecloudmusicapi.focalors.ltd/#/)
- 音质解析思路：[Netease_url](https://github.com/Suxiaoqinx/Netease_url)

仅用于学习 Cloudflare Workers、网页播放器与登录流程。音乐版权归原作者及权利方所有。
