# 部署到 Cloudflare Workers

项目是「Worker API + Workers Static Assets」，不需要 Node 服务常驻，也不需要数据库。

## 前置条件

1. Cloudflare 账号
2. Node.js 20+
3. 一个已部署的 NeteaseCloudMusicApi 地址

NeteaseCloudMusicApi 可以部署在 Vercel、服务器、Docker 或自己的域名上。  
本项目只做客户端和登录态管理，不包含网易云加密算法。

## 最快部署：GitHub Actions 一键部署

1. 推送到 GitHub
2. 在仓库 **Settings → Secrets and variables → Actions** 添加：
   ```text
   CLOUDFLARE_API_TOKEN
   CLOUDFLARE_ACCOUNT_ID
   NETEASE_API_BASE
   ```
3. 推送到 `main`，或手动运行 **Deploy to Cloudflare Workers**

工作流已经内置在 `.github/workflows/deploy.yml`，无需额外配置构建脚本。

详细说明见下方 [GitHub Actions 一键部署](#github-actions-一键部署推荐)。

## 一键命令流程

```bash
cd netease-cloudflare
npm install
npx wrangler login
npx wrangler secret put NETEASE_API_BASE
npx wrangler deploy
```

`wrangler secret put` 会提示输入值，粘贴：

```text
https://your-netease-api.vercel.app
```

部署完成后终端会输出 `workers.dev` 地址。

## 通过 Dashboard 配置变量

如果不想用 secret 命令：

1. 打开 Cloudflare Dashboard
2. **Workers & Pages**
3. 选择 `shengyu-cloudflare`
4. **Settings → Variables and Secrets**
5. 添加：

```text
Name: NETEASE_API_BASE
Value: https://your-netease-api.vercel.app
```

6. 保存后重新部署。

## 本地开发

复制：

```bash
cp .dev.vars.example .dev.vars
```

Windows PowerShell：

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

访问 <http://localhost:8787>。

`.dev.vars` 已加入 `.gitignore`，不要提交。

## GitHub Actions 一键部署（推荐）

项目内置：

```text
.github/workflows/deploy.yml
```

推送到 `main` 或手动运行 workflow 即可部署。

### 1. 添加 GitHub Secrets

GitHub 仓库 → **Settings → Secrets and variables → Actions**：

| Secret | 必填 | 说明 |
| --- | --- | --- |
| `CLOUDFLARE_API_TOKEN` | 是 | Cloudflare API Token |
| `CLOUDFLARE_ACCOUNT_ID` | 是 | Cloudflare Account ID |
| `NETEASE_API_BASE` | 是 | NeteaseCloudMusicApi 公网地址 |

### 2. 推送代码

```bash
git add .
git commit -m "deploy: shengyu"
git push origin main
```

Workflow 会执行：

```text
pnpm install --frozen-lockfile
wrangler deploy
```

### 3. 手动触发

GitHub → Actions → **Deploy to Cloudflare Workers** → Run workflow。

> `NETEASE_API_BASE` 会通过 `wrangler-action` 写入 Worker Secret，不会进入仓库。

## Cloudflare Workers Builds（可选）

1. 把项目推送到 GitHub
2. Cloudflare Dashboard → Workers & Pages → Create
3. 选择 **Connect to Git**
4. 选择仓库
5. 配置：

   | 项 | 值 |
   | --- | --- |
   | Build command | `npm install` |
   | Deploy command | `npx wrangler deploy` |
   | Root directory | 项目目录（如果仓库根目录就是项目则留空） |

6. 在 Environment variables 添加 `NETEASE_API_BASE`
7. 保存并部署

> Workers Builds 的构建环境需要有 `package.json`，本项目已包含 `wrangler` devDependency。

## 自定义域名

Cloudflare Dashboard → Workers & Pages → 项目 → **Settings → Domains & Routes** → Add custom domain。

绑定后使用：

```text
https://music.your-domain.com
```

## 验证部署

### 1. 存活检查

```text
https://你的域名/api/health
```

应返回：

```json
{
  "ok": true,
  "service": "shengyu-cloudflare",
  "apiConfigured": true
}
```

### 2. 首页数据

```text
https://你的域名/api/home
```

返回 `playlists`、`newSongs`、`charts` 即正常。

### 3. 搜索

```text
https://你的域名/api/search?q=起风了
```

### 4. 歌曲解析

```text
https://你的域名/api/song?id=1330348068&level=exhigh
```

`audio.url` 有值即音频链路正常。

### 5. 音质解析

```text
https://你的域名/api/parse/song?id=1330348068
```

返回 `song` 和 8 条 `items`，状态包含 `available / fallback / trial / unavailable`。

歌单：

```text
https://你的域名/api/parse/playlist?id=3778678
```

下载响应头应包含：

```text
Content-Disposition: attachment; ...
```

### 6. 登录

网页右上角「登录」：

- 扫码页是否显示二维码
- 验证码是否能收到
- 密码错误是否返回明确提示
- Cookie 登录后侧边栏是否显示头像和歌单

## 常见问题

### Cloudflare 构建报错 `packages field missing or empty`

不要在项目根目录提交一个只有 `allowBuilds`、没有 `packages` 字段的 `pnpm-workspace.yaml`。Cloudflare 使用 pnpm 9，会把它当作 workspace 配置并报错。

本项目从 1.1.2 起已经移除了这个文件，1.2.0 继续保留该修复，可直接重新上传仓库或重新部署。

如果本地使用 pnpm 11 需要允许 `workerd` / `esbuild` 的构建脚本，请在本机执行：

```bash
pnpm approve-builds
```

不要把本地生成的 `pnpm-workspace.yaml` 提交到仓库。

### 构建报错 `Invalid package.json in package.json`

1.1.2 已移除 `packageManager` 字段，并确认 `package.json` 是有效的 UTF-8 JSON。

如果仓库里仍然是旧文件，请确认根目录 `package.json` 能被正常解析：

```bash
node -e "JSON.parse(require('fs').readFileSync('package.json','utf8')); console.log('ok')"
```

同时确认没有把 `.wrangler`、`node_modules` 或另一个损坏的 `package.json` 一起上传。

### `apiConfigured: false`

没有配置 `NETEASE_API_BASE`，或配置后没有重新部署。

### 页面 404

确认 `wrangler.jsonc` 的 `assets.directory` 是 `./public`，且 `public/index.html` 存在。

### `/api/*` 返回 HTML 而不是 JSON

检查 Worker 是否部署成功：

```bash
npx wrangler deploy --dry-run
```

确认 `wrangler.jsonc` 的 `main` 指向 `src/worker.js`。

### 登录二维码加载失败

先直接访问 API 服务：

```text
https://你的API地址/login/qr/key?noCookie=true
```

应返回 JSON。如果失败，问题在 NeteaseCloudMusicApi，不在 Worker。

### 播放成功但音质不可用

音质取决于：

- 歌曲本身是否有该音质
- 网易云账号权益
- 版权地区限制
- API 服务的出口 IP

页面会显示「回落」或「试听」，这是接口真实结果。

### 修改了 `NETEASE_API_BASE` 不生效

Cloudflare 修改变量后需要重新部署；或者本地重启 `wrangler dev`。

## 部署检查清单

- [ ] `npm install` 成功
- [ ] `npx wrangler login` 成功
- [ ] `NETEASE_API_BASE` 已配置
- [ ] `npx wrangler deploy` 成功
- [ ] `/api/health` 返回 `apiConfigured: true`
- [ ] 首页推荐正常
- [ ] 搜索正常
- [ ] 播放正常
- [ ] 单曲解析返回 8 个档位
- [ ] 歌单解析能读取歌曲
- [ ] 下载按钮能触发文件下载
- [ ] 登录弹窗可用
- [ ] 登录后侧边栏显示歌单
