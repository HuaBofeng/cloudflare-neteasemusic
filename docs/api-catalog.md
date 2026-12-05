# 网易云音乐 API 全量接口目录（NeteaseCloudMusicApiEnhanced）

> **站点**：<https://docs-neteasecloudmusicapi.focalors.ltd/#/>（docsify 单页应用）  
> **正文来源**：该站点 `homepage` 指向的 Markdown —— `https://cdn.jsdelivr.net/gh/NeteaseCloudMusicApiEnhanced/api-enhanced@main/public/docs/home.md`（仓库 `NeteaseCloudMusicApiEnhanced/api-enhanced`，`public/docs/home.md`，约 16.5 万字节）  
> **抓取/生成日期**：2026-12-05  
> **机器可读版本**：[`api-catalog.json`](./api-catalog.json)（同目录，字段：`category` / `name` / `method` / `path` / `params[{name,required,description,default}]` / `description`）

### 口径说明（重要）

- 原文档是 **一个 Markdown 单页**（`home.md`），接口以 `###` 小标题线性排列，**文档本身没有分类**；本目录的 `category` 是按「路径前缀 + 接口主题」归纳的，仅用于组织和检索，不代表官方分类。
- 每个 `###` 小标题下的 `**接口地址 :**` 行对应一个端点；「登录」章节用 `####`/`#####` 子标题描述多个端点（手机/邮箱/二维码/游客登录），`/cloud/upload/token`、`/cloud/upload/complete` 也来自子标题。
- 另有 3 个端点文档只给了 `**调用例子 :**` 而没有 `**接口地址 :**` 行，仍按其调用例子收录：`/login/refresh`、`/logout`、`/comment/add`。
- `required` 严格按文档的「必选参数 / 可选参数」分组记录（文档个别处标注与实际使用不一致，例如 `/song/url/v1` 的 `unblock` 被写在必选参数里）。
- 参数名与路径均逐字校验过来自原文（无杜撰）；`description` 保留文档原文措辞，仅做了去 Markdown 标记与截断。

## 统计总览

| 项目 | 数量 |
| --- | --- |
| 端点总数 | **423** |
| 分类数 | 27 |
| 参数条目总数 | 681（其中必选 340） |
| 无参数端点 | 107 |
| 说明中标注需要登录 | 186 |
| 文档未提供说明的端点 | 2（`/dj/radio/hot`、`/yunbei/task/finish`） |
| `method` 记为 POST 的端点 | 6（/avatar/upload、/playlist/cover/update、/cloud、/cloud/upload/token、/cloud/upload/complete、/voice/upload） |
| 文档中明确标注废弃 | 2（`/related/playlist`、`/top/list`） |

## 分类目录与数量

| 分类 | 数量 | 占比 |
| --- | --- | --- |
| 歌曲 | 38 | 9.0% |
| 电台 | 37 | 8.7% |
| 用户 | 32 | 7.6% |
| 歌单 | 31 | 7.3% |
| MV与视频 | 24 | 5.7% |
| 评论 | 21 | 5.0% |
| 推荐与发现 | 21 | 5.0% |
| 登录认证 | 19 | 4.5% |
| 歌手 | 17 | 4.0% |
| 听歌足迹与统计 | 17 | 4.0% |
| VIP与会员 | 17 | 4.0% |
| 工具与杂项 | 15 | 3.5% |
| 云贝 | 14 | 3.3% |
| 播客 | 12 | 2.8% |
| 搜索 | 12 | 2.8% |
| 私信与通知 | 11 | 2.6% |
| 动态与话题 | 10 | 2.4% |
| 云盘 | 10 | 2.4% |
| 云小编 | 10 | 2.4% |
| 排行榜 | 9 | 2.1% |
| 数字专辑 | 8 | 1.9% |
| 音乐人 | 8 | 1.9% |
| 曲风 | 7 | 1.7% |
| 音乐百科(UGC) | 7 | 1.7% |
| 专辑 | 7 | 1.7% |
| 助眠解压 | 6 | 1.4% |
| 设备管理 | 3 | 0.7% |

## 全局约定（摘自文档「调用前须知」）

- **两种方法**：文档示例统一用 GET，但项目同时支持 GET/POST；POST 请求的 URL 必须带时间戳（使每次 URL 不同），否则可能命中缓存。
- **缓存 2 分钟**：相同 URL 两分钟内只向网易服务器请求一次。需要实时结果时在 URL 后加 `timestamp`（或用 POST 加时间戳）。
- **301 错误**：基本等于「未登录却调用了需要登录的接口」；已登录仍 301 一般是缓存了旧结果（加时间戳 / 等 2 分钟 / 重启并重新登录）。
- **460 cheating / 海外 IP 受限**：加 `realIP=116.25.146.177` 之类的国内 IP，或 `randomCNIP=true` 使用随机国内 IP（v4.29.9+）。
- **`noCookie=true`**：让接口 headers 不携带 cookies；**`ua=...`**：自定义 User-Agent。
- **分页**：分页接口返回字段里有 `more`，为 `true` 表示有下一页。
- **图片尺寸**：图片 URL 加 `?param=宽y高`。
- **跨域**：所有请求需带 `withCredentials: true`（axios）/ `credentials: 'include'`（fetch）/ `xhrFields: { withCredentials: true }`（jQuery），否则可能因缺 cookie 导致 301。
- **登录频率**：不要频繁调用登录接口，否则可能触发风控 / 503 / IP 高频。

## 认证要求

- 文档中说明含「登录」字样的端点共 **186** 个（JSON 里可通过 `description` 是否含「登录」筛出）。
- 登录凭证是 Cookie，其中关键项为 `MUSIC_U`；登录接口的响应会返回 `cookie` 字段。
- 可手动传 cookie：GET 加 `?cookie=xxx`（先用 `encodeURIComponent()` 编码），POST 放在 body 的 `cookie` 字段。
- 登录相关端点：`/login/cellphone`（手机）、`/login`（邮箱）、`/login/qr/key` → `/login/qr/create` → `/login/qr/check`（二维码）、`/register/anonimous`（游客）、`/login/refresh`（刷新，**不支持**刷新二维码登录的 cookie）、`/logout`、`/login/status`。
- 验证码：`/captcha/sent`、`/captcha/sent/v1`、`/captcha/verify`；设备安全验证码 `/captcha/safe/sent`。

## 需要特殊处理的端点

### 1. 文件上传（`multipart/form-data`，必须 POST）

| 路径 | 表单字段 | 说明 |
| --- | --- | --- |
| `/avatar/upload` | `imgFile` | 更新头像，另有 `imgSize`/`imgX`/`imgY` 裁剪参数 |
| `/playlist/cover/update` | `imgFile` | 歌单封面上传，需 `id` 等参数 |
| `/cloud` | `songFile` | 云盘上传 mp3（后端代理模式，受 4.5MB 限制于 Vercel） |
| `/voice/upload` | `songFile`（可选 `imgFile`） | 播客上传声音 |

### 2. 云盘客户端直传（大文件 / Vercel 场景）

文档在「云盘上传」下额外记录了两个 JSON body 调用的接口（本目录中 `method` 记为 POST）：

1. `POST /cloud/upload/token`，body：`cookie`、`md5`、`fileSize`、`filename` → 返回 `needUpload`/`uploadToken`/`uploadUrl`/`resourceId`/`songId`；
2. `needUpload` 为 `true` 时，客户端直接 `PUT` 文件到 `uploadUrl`；
3. `POST /cloud/upload/complete`，body：`cookie`、`songId`、`resourceId`、`md5`、`filename`，可选 `song`/`artist`/`album`；
4. 另有 `/cloud/import`（无需上传文件即可导入云盘歌曲）与 `/cloud/match`（匹配纠正）。

### 3. 二维码登录（3 步 + 轮询）

- `/login/qr/key` 生成 key → `/login/qr/create?key=`（`qrimg=1` 额外返回 base64）→ `/login/qr/check?key=` 轮询。
- `check` 返回码：`800` 过期、`801` 等待扫码、`802` 待确认、`803` 授权成功（返回 cookies）；扫码后若返回 `502`，加 `&noCookie=true`。
- 三个接口都务必带时间戳防缓存。另有一套独立验证二维码：`/verify/getQr`、`/verify/qrcodestatus`（用于触发风控验证后解验证）。

### 4. 302 重定向端点

- `/song/url/v1/302`：只允许单个 `id`，直接 302 重定向到目标音频 URL（不返回 JSON）。

### 5. batch 批量请求

- `/batch`：GET 用 `/batch?/api/v2/banner/get={"clientType":"pc"}`，POST 传 `{ "/api/v2/banner/get": { ... } }`；参数需参考源码（eapi 原始参数）。

### 6. eapi / weapi / linuxapi / xeapi / neapi（加密算法）

- 文档只在「调用前须知」层提到加密算法：支持 `weapi`、`eapi`、`linuxapi`、`xeapi`、`neapi`；需要返回值加密时传 `e_r=1`（weapi 与 eapi 都支持）。`xeapi` 是不加密的特殊算法，用于调试加密前原始请求参数；`neapi` 走独立压缩加密通道，配置由 `/register/neapikey` 自动获取与刷新。
- **本目录中没有仅 eapi 可用的端点**：文档未对任何单一端点标注 eapi-only；eapi 是全局可选的请求算法/加密选项，多数端点默认走 weapi。

### 7. 已废弃 / 不可用

- `/related/playlist` 与 `/top/list` 在文档中被删除线标注（`~~**接口地址 :** ...~~`），JSON 中 `description` 以「【文档标注已废弃】」开头；文档建议用 `/playlist/detail`（传排行榜 id）等替代。
- `/comment/hotwall/list` 名称即注明「官方下架,暂不能用」。

### 8. WebSocket

- 文档中**没有任何 WebSocket 端点**（全文无 `websocket` 字样），“一起听”仅给出 Issue 链接与主机模式示例页面，未定义接口。

## 分类明细

### 歌曲（38）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/song/order/update` | 调整歌曲顺序 | `pid` `ids` | 2 | 登录后调用此接口,可以根据歌曲 id 顺序调整歌曲顺序 |
| 2 | GET | `/song/url` | 获取音乐 url | `id` | 2 | 使用歌单详情接口后 , 能得到的音乐的 id, 但不能得到的音乐 url, 调用此接口, 传入的音乐 id( 可多个 , 用逗号隔开 ), 可以获取对应的音乐的 url,未登录状态或者非会员返回试听片段(返回字段包含被… |
| 3 | GET | `/song/url/v1` | 获取音乐 url - 新版 | `id` `level` `unblock` | 4 | 使用注意事项同上 |
| 4 | GET | `/song/url/v1/302` | 302到音乐 url - 新版 | `id` `level` `unblock` | 3 | 只允许传入单个`id`，会使用302重定向请求到目标url |
| 5 | GET | `/check/music` | 音乐是否可用 | `id` | 2 | 调用此接口,传入歌曲 id, 可获取音乐是否可用,返回 `{ success: true, message: 'ok' }` 或者 `{ success: false, message: '亲爱的,暂无版权' }` |
| 6 | GET | `/song/url/match` | 直接获取灰色歌曲链接 | `id` | 2 | 技术部分来自于 UnblockNeteaseMusic 的支持 |
| 7 | GET | `/lyric` | 获取歌词 | `id` | 1 | 调用此接口 , 传入音乐 id 可获得对应音乐的歌词 ( 不需要登录 ) |
| 8 | GET | `/lyric/new` | 获取逐字歌词 | `id` | 1 | 此接口的 `yrc` 字段即为逐字歌词 (可能有歌曲不包含逐字歌词) |
| 9 | GET | `/song/detail` | 获取歌曲详情 | `ids` | 1 | 调用此接口 , 传入音乐 id(支持多个 id, 用 `,` 隔开), 可获得歌曲详情(dt 为歌曲时长) |
| 10 | GET | `/recommend/songs` | 获取每日推荐歌曲 | — | 1 | 调用此接口 , 可获得每日推荐歌曲 ( 需要登录 ) |
| 11 | GET | `/recommend/songs/v1` | 获取每日推荐歌曲 - v1 | — | 1 | 调用此接口 , 可获得每日推荐歌曲 ( 需要登录 ) |
| 12 | GET | `/dislike/list` | 获取不感兴趣歌曲列表 | — | 0 | 登录后调用此接口 , 可获取用户标记为不感兴趣的歌曲、歌手与播客 id 列表 |
| 13 | GET | `/recommend/songs/dislike` | 每日推荐歌曲-不感兴趣 | `id` | 1 | 日推歌曲标记为不感兴趣( 同时会返回一个新推荐歌曲, 需要登录 ) |
| 14 | GET | `/personal_fm` | 私人 FM | — | 0 | 私人 FM( 需要登录 ) |
| 15 | GET | `/like` | 喜欢音乐 | `id` | 2 | 调用此接口 , 传入音乐 id, 可喜欢该音乐 |
| 16 | GET | `/like/v1` | 喜欢音乐 - 新版 | `id` | 2 | 调用此接口 , 传入音乐 id, 可喜欢该音乐 |
| 17 | GET | `/likelist` | 喜欢音乐列表 | `uid` | 1 | 调用此接口 , 传入用户 id, 可获取已喜欢音乐 id 列表(id 数组) |
| 18 | GET | `/fm_trash` | 垃圾桶 | `id` | 1 | 调用此接口 , 传入音乐 id, 可把该音乐从私人 FM 中移除至垃圾桶 |
| 19 | GET | `/scrobble` | 听歌打卡 | `id` | 2 | 调用此接口 , 传入音乐 id, 来源 id，歌曲时间 time，更新听歌排行数据 |
| 20 | GET | `/scrobble/v1` | 听歌打卡 V2 (NCBL 加密版) | `id` | 2 | 调用此接口，使用桌面客户端 NCBL 加密日志格式上报听歌记录 |
| 21 | GET | `/song/download/url` | 获取客户端歌曲下载 url | `id` | 2 | 使用 `/song/url` 接口获取的是歌曲试听 url, 但存在部分歌曲在非 VIP 账号上可以下载无损音质而不能试听无损音质, 使用此接口可使非 VIP 账号获取这些歌曲的无损音频 |
| 22 | GET | `/song/wiki/summary` | 音乐百科 - 简要信息 | `id` | 1 | 调用此接口可以获取歌曲的音乐百科简要信息 由于此接口返回内容过于复杂, 请按需取用 |
| 23 | GET | `/song/wiki/info` | 音乐百科 | `id` | 1 | 调用此接口可以获取歌曲的音乐百科信息 |
| 24 | GET | `/song/music/detail` | 歌曲音质详情 | `id` | 1 | 调用此接口获取歌曲各个音质的文件信息，与 `获取歌曲详情` 接口相比，多出`高清臻音`、`杜比全景声`、`臻音全景声`、`超清母带`、`沉浸环绕声`等音质的信息 |
| 25 | GET | `/song/red/count` | 歌曲红心数量 | `id` | 1 | 调用此接口获取歌曲的红心用户数量 |
| 26 | GET | `/personal/fm/mode` | 私人 FM 模式选择 | `mode` | 2 | 调用此接口返回私人 FM 内容, 并可以选择模式 |
| 27 | GET | `/song/download/url/v1` | 获取客户端歌曲下载链接 - 新版 | `id` `level` | 2 | 使用 `/song/url/v1` 接口获取的是歌曲试听 url, 非 VIP 账号最高只能获取 `极高` 音质，但免费类型的歌曲(`fee == 0`)使用本接口可最高获取`Hi-Res`音质的 url。 |
| 28 | GET | `/song/like/check` | 歌曲是否喜爱 | `ids` | 1 | 登录后调用此接口, 传入歌曲 id, 可判断歌曲是否被喜爱; 若传入一个包含多个歌曲 ID 的数组, 则接口将返回一个由这些 ID 中被标记为喜爱的歌曲组成的数组 |
| 29 | GET | `/song/dynamic/cover` | 歌曲动态封面 | `id` | 1 | 登录后调用此接口, 传入歌曲 id, 获取歌曲动态封面 |
| 30 | GET | `/song/chorus` | 副歌时间 | `id` | 1 | 调用此接口, 传入歌曲 id, 获取副歌时间 |
| 31 | GET | `/song/lyrics/mark` | 歌词摘录 - 歌词摘录信息 | `id` | 1 | 登录后调用此接口, 传入歌曲 id, 获取歌词摘录信息 |
| 32 | GET | `/song/lyrics/mark/user/page` | 歌词摘录 - 我的歌词本 | — | 2 | 登录后调用此接口, 获取我的歌词本 |
| 33 | GET | `/song/lyrics/mark/add` | 歌词摘录 - 添加/修改摘录歌词 | `id` `data` | 2 | 登录后调用此接口, 传入歌曲 id, 可以添加/修改摘录歌词 |
| 34 | GET | `/song/lyrics/mark/del` | 歌词摘录 - 删除摘录歌词 | `id` | 1 | 登录后调用此接口, 传入摘录歌词 id, 删除摘录歌词 |
| 35 | GET | `/song/like` | 喜欢歌曲 - 新版 | `id` `uid` `like` | 3 | 登录后调用此接口, 传入歌曲 id 用户id和喜欢状态, 可喜欢/取消喜欢歌曲 |
| 36 | GET | `/song/creators` | 歌曲创作者信息 | `id` | 1 | 调用此接口, 传入音乐 id 可获得对应音乐的创作者信息 |
| 37 | GET | `/song/copyright/rcmd` | 灰色歌曲的其他版本推荐 | `songid` | 1 | 调用此接口, 传入灰色歌曲 id, 获取该歌曲的其他可播放版本推荐 |
| 38 | GET | `/song/simi/get` | 插播相似歌曲 | `id` | 1 | 调用此接口, 传入歌曲 id, 可获取插播相似歌曲 |

### 电台（37）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/personalized/djprogram` | 推荐电台 | — | 0 | 调用此接口 , 可获取推荐电台 |
| 2 | GET | `/program/recommend` | 推荐节目 | — | 2 | 调用此接口 , 可获取推荐电台 |
| 3 | GET | `/dj/banner` | 电台 banner | — | 0 | 调用此接口,可获取电台 banner |
| 4 | GET | `/dj/personalize/recommend` | 电台个性推荐 | — | 1 | 调用此接口,可获取电台个性推荐列表 |
| 5 | GET | `/dj/subscriber` | 电台订阅者列表 | `id` | 3 | 调用此接口,可获取电台订阅者列表 |
| 6 | GET | `/dj/hot` | 热门电台 | — | 2 | 调用此接口,可获取热门电台 |
| 7 | GET | `/dj/program/toplist` | 电台 - 节目榜 | — | 2 | 登录后调用此接口 , 可获得电台节目榜 |
| 8 | GET | `/dj/toplist/pay` | 电台 - 付费精品 | — | 1 | 调用此接口,可获取付费精品电台 |
| 9 | GET | `/dj/program/toplist/hours` | 电台 - 24 小时节目榜 | — | 1 | 调用此接口,可获取 24 小时节目榜 |
| 10 | GET | `/dj/toplist/hours` | 电台 - 24 小时主播榜 | — | 1 | 调用此接口,可获取 24 小时主播榜 |
| 11 | GET | `/dj/toplist/newcomer` | 电台 - 主播新人榜 | — | 1 | 调用此接口,可获取主播新人榜 |
| 12 | GET | `/dj/toplist/popular` | 电台 - 最热主播榜 | — | 1 | 调用此接口,可获取最热主播榜 |
| 13 | GET | `/dj/toplist` | 电台 - 新晋电台榜/热门电台榜 | — | 3 | 登录后调用此接口 , 可获得新晋电台榜/热门电台榜 |
| 14 | GET | `/dj/radio/hot` | 电台 - 类别热门电台 | — | 3 | （原文无说明） |
| 15 | GET | `/dj/recommend` | 电台 - 推荐 | — | 0 | 登录后调用此接口 , 可获得推荐电台 |
| 16 | GET | `/dj/catelist` | 电台 - 分类 | — | 0 | 登录后调用此接口 , 可获得电台类型 |
| 17 | GET | `/dj/category/list` | 电台 - 分类列表(新版) | — | 0 | 调用此接口 , 可获得新版客户端的播客分类树 , 返回一级分类及其下全部子分类 , 无需登录 |
| 18 | GET | `/dj/recommend/type` | 电台 - 分类推荐 | `type` | 1 | 登录后调用此接口 , 传入分类,可获得对应类型电台列表 |
| 19 | GET | `/dj/sub` | 电台 - 订阅 | `rid` | 1 | 登录后调用此接口 , 传入`rid`, 可订阅 dj,dj 的 `rid` 可通过搜索指定 type='1009' 获取其 id, 如`/search?keywords= 代码时间 &type=1009` |
| 20 | GET | `/dj/sublist` | 电台的订阅列表 | — | 0 | 登录后调用此接口 , 可获取订阅的电台列表 |
| 21 | GET | `/dj/paygift` | 电台 - 付费精选 | — | 2 | 可以获取付费精选的电台列表 , 传入 `limit` 和 `offset` 可以进行分页 |
| 22 | GET | `/dj/category/excludehot` | 电台 - 非热门类型 | — | 0 | 登录后调用此接口, 可获得电台非热门类型 |
| 23 | GET | `/dj/category/recommend` | 电台 - 推荐类型 | — | 0 | 登录后调用此接口, 可获得电台推荐类型 |
| 24 | GET | `/dj/today/perfered` | 电台 - 今日优选 | — | 0 | 登录后调用此接口, 可获得电台今日优选 |
| 25 | GET | `/dj/detail` | 电台 - 详情 | `rid` | 1 | 登录后调用此接口 , 传入`rid`, 可获得对应电台的详情介绍 |
| 26 | GET | `/dj/program` | 电台 - 节目 | `rid` | 4 | 登录后调用此接口 , 传入`rid`, 可查看对应电台的电台节目以及对应的 id, 需要 注意的是这个接口返回的 mp3Url 已经无效 , 都为 null, 但是通过调用 `/song/url` 这 个接口 , 传入… |
| 27 | GET | `/dj/program/detail` | 电台 - 节目详情 | `id` | 1 | 调用此接口传入电台节目 id,可获得电台节目详情 |
| 28 | GET | `/broadcast/category/region/get` | 广播电台 - 分类/地区信息 | — | 0 | 调用此接口, 获取广播电台 - 分类/地区信息 |
| 29 | GET | `/broadcast/channel/collect/list` | 广播电台 - 我的收藏 | — | 1 | 调用此接口, 获取广播电台 - 我的收藏 |
| 30 | GET | `/broadcast/channel/currentinfo` | 广播电台 - 电台信息 | `id` | 1 | 调用此接口, 传入电台 id, 获取广播电台 - 电台信息 |
| 31 | GET | `/broadcast/channel/list` | 广播电台 - 全部电台 | — | 2 | 调用此接口, 获取广播电台 - 全部电台 |
| 32 | GET | `/broadcast/sub` | 广播电台 - 收藏/取消收藏电台 | `id` `t` | 2 | 登录后调用此接口, 传入电台 id, 可收藏或取消收藏广播电台 |
| 33 | GET | `/dj/difm/all/style/channel` | DIFM电台 - 分类 | `sources` | 1 | 调用此接口, 获取DIFM电台分类 |
| 34 | GET | `/dj/difm/subscribe/channels/get` | DIFM电台 - 收藏列表 | `sources` | 1 | 调用此接口, 获取DIFM电台收藏列表 |
| 35 | GET | `/dj/difm/channel/subscribe` | DIFM电台 - 收藏频道 | `id` | 1 | 调用此接口, 可收藏DIFM频道 |
| 36 | GET | `/dj/difm/channel/unsubscribe` | DIFM电台 - 取消收藏频道 | `id` | 1 | 调用此接口, 可取消收藏DIFM频道 |
| 37 | GET | `/dj/difm/playing/tracks/list` | DIFM电台 - 播放列表 | `source` `channelId` | 3 | 调用此接口, 获取DIFM播放列表 |

### 用户（32）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/user/detail` | 获取用户详情 | `uid` | 1 | 登录后调用此接口 , 传入用户 id, 可以获取用户详情 |
| 2 | GET | `/user/account` | 获取账号信息 | — | 0 | 登录后调用此接口 ,可获取用户账号信息 |
| 3 | GET | `/user/subcount` | 获取用户信息 , 歌单，收藏，mv, dj 数量 | — | 0 | 登录后调用此接口 , 可以获取用户信息 |
| 4 | GET | `/user/level` | 获取用户等级信息 | — | 0 | 登录后调用此接口 , 可以获取用户等级信息,包含当前登录天数,听歌次数,下一等级需要的登录天数和听歌次数,当前等级进度,对应 https://music.163.com/#/user/level |
| 5 | GET | `/user/binding` | 获取用户绑定信息 | `uid` | 1 | 登录后调用此接口 , 可以获取用户绑定信息 |
| 6 | GET | `/user/replacephone` | 用户绑定手机 | `phone` `oldcaptcha` `captcha` | 4 | 登录后调用此接口 , 可以更换绑定手机 |
| 7 | GET | `/user/update` | 更新用户信息 | — | 0 | 登录后调用此接口 , 传入相关信息,可以更新用户信息 |
| 8 | POST | `/avatar/upload` | 更新头像 | `imgFile` | 4 | 登录后调用此接口,使用`'Content-Type': 'multipart/form-data'`上传图片 formData(name 为'imgFile'),可更新头像(参考: https://github.com… |
| 9 | GET | `/user/playlist` | 获取用户歌单 | `uid` | 3 | 登录后调用此接口 , 传入用户 id, 可以获取用户歌单 |
| 10 | GET | `/user/comment/history` | 获取用户历史评论 | `uid` | 3 | 登录后调用此接口 , 传入用户 id, 可以获取用户历史评论 |
| 11 | GET | `/user/dj` | 获取用户电台 | `uid` | 1 | 登录后调用此接口 , 传入用户 id, 可以获取用户电台 |
| 12 | GET | `/user/follows` | 获取用户关注列表 | `uid` | 3 | 登录后调用此接口 , 传入用户 id, 可以获取用户关注列表 |
| 13 | GET | `/user/followeds` | 获取用户粉丝列表 | `uid` | 3 | 登录后调用此接口 , 传入用户 id, 可以获取用户粉丝列表 |
| 14 | GET | `/user/event` | 获取用户动态 | `uid` | 3 | 登录后调用此接口 , 传入用户 id, 可以获取用户动态 |
| 15 | GET | `/user/event/all` | 获取当前登录用户的全部可枚举动态 | — | 0 | 登录后调用此接口，会组合 `/user/account` 与 `/user/event` 的原子能力：先从 Cookie 取得当前用户 id，再自动跟随 `lasttime` 游标读取至 `more=false`。接口… |
| 16 | GET | `/follow` | 关注/取消关注用户 | `id` `t` | 2 | 登录后调用此接口 , 传入用户 id, 和操作 t,可关注/取消关注用户 |
| 17 | GET | `/user/record` | 获取用户播放记录 | `uid` | 2 | 登录后调用此接口 , 传入用户 id, 可获取用户播放记录 |
| 18 | GET | `/user/audio` | 用户电台 | `uid` | 1 | 调用此接口, 传入用户 id 可获取用户创建的电台 |
| 19 | GET | `/get/userids` | 根据 nickname 获取 userid | `nicknames` | 1 | 使用此接口,传入用户昵称,可获取对应的用户 id,支持批量获取,多个昵称用`分号(;)`隔开 |
| 20 | GET | `/user/follow/mixed` | 当前账号关注的用户/歌手 | — | 3 | 调用此接口, 可获得当前账号关注的用户/歌手 |
| 21 | GET | `/user/mutualfollow/get` | 用户是否互相关注 | `uid` | 1 | 登录后调用此接口, 传入用户 id, 可判断用户是否互相关注 |
| 22 | GET | `/user/medal` | 用户徽章 | `uid` | 1 | 调用此接口, 传入用户 id, 获取用户徽章 |
| 23 | GET | `/user/social/status` | 用户状态 | `uid` | 1 | 登录后调用此接口, 传入用户 id, 获取用户状态 |
| 24 | GET | `/user/social/status/support` | 用户状态 - 支持设置的状态 | — | 0 | 登录后调用此接口, 获取支持设置的状态 |
| 25 | GET | `/user/social/status/rcmd` | 用户状态 - 相同状态的用户 | — | 0 | 登录后调用此接口, 获取相同状态的用户 |
| 26 | GET | `/user/social/status/edit` | 用户状态 - 编辑 | — | 0 | 登录后调用此接口, 编辑当前用户状态， 所需参数可在接口`/user/social/status/support`获取 |
| 27 | GET | `/user/playlist/create` | 用户的创建歌单列表 | `uid` | 3 | 调用此接口, 传入用户id, 获取用户的创建歌单列表 |
| 28 | GET | `/user/playlist/collect` | 用户的收藏歌单列表 | `uid` | 3 | 调用此接口, 传入用户id, 获取用户的收藏歌单列表 |
| 29 | GET | `/fans/group/user/groups` | 获取用户乐迷团列表 | — | 0 | 登录后调用此接口 , 可获取当前登录用户已加入的全部歌手乐迷团列表 |
| 30 | GET | `/fans/group/detail` | 获取乐迷团详情 | `groupId` | 2 | 调用此接口 , 可获取乐迷团详情 |
| 31 | GET | `/fans/group/user/group/detail` | 获取用户在乐迷团的详情 | `groupId` | 1 | 登录后调用此接口 , 可获取当前用户在指定乐迷团的详细成员信息及铭牌等级 |
| 32 | GET | `/fans/group/feed/recommend` | 获取乐迷团推荐笔记 | `fansGroupId` | 3 | 调用此接口 , 可获取指定乐迷团的推荐笔记 |

### 歌单（31）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/playlist/update` | 更新歌单 | — | 0 | 登录后调用此接口,可以更新用户歌单 |
| 2 | GET | `/playlist/desc/update` | 更新歌单描述 | — | 0 | 登录后调用此接口,可以单独更新用户歌单描述 |
| 3 | GET | `/playlist/name/update` | 更新歌单名 | — | 0 | 登录后调用此接口,可以单独更新用户歌单名 |
| 4 | GET | `/playlist/tags/update` | 更新歌单标签 | — | 0 | 登录后调用此接口,可以单独更新用户歌单标签 |
| 5 | POST | `/playlist/cover/update` | 歌单封面上传 | `id` `imgFile` | 5 | 登录后调用此接口,使用`'Content-Type': 'multipart/form-data'`上传图片 formData(name 为'imgFile'),可更新歌单封面(参考:https://github.co… |
| 6 | GET | `/playlist/order/update` | 调整歌单顺序 | `ids` | 1 | 登录后调用此接口,可以根据歌单 id 顺序调整歌单顺序 |
| 7 | GET | `/playmode/intelligence/list` | 心动模式/智能播放 | `id` `pid` | 3 | 登录后调用此接口 , 可获取心动模式/智能播放列表 |
| 8 | GET | `/playlist/catlist` | 歌单分类 | — | 0 | 调用此接口,可获取歌单分类,包含 category 信息 |
| 9 | GET | `/playlist/hot` | 热门歌单分类 | — | 0 | 调用此接口,可获取歌单分类,包含 category 信息 |
| 10 | GET | `/top/playlist` | 歌单 ( 网友精选碟 ) | — | 4 | 调用此接口 , 可获取网友精选碟歌单 |
| 11 | GET | `/playlist/highquality/tags` | 精品歌单标签列表 | — | 0 | 调用此接口 , 可获取精品歌单标签列表 |
| 12 | GET | `/top/playlist/highquality` | 获取精品歌单 | — | 3 | 调用此接口 , 可获取精品歌单 |
| 13 | GET | `/related/playlist` | 相关歌单 | — | 0 | 【文档标注已废弃】请替换为相关歌单推荐接口; 本接口通过 html 抓取内容, 现已无法抓取歌单 说明 : 调用此接口,传入歌单 id 可获取相关歌单(对应页面 https://music.163.com/#/play… |
| 14 | GET | `/playlist/detail` | 获取歌单详情 | `id` | 2 | 歌单能看到歌单名字, 但看不到具体歌单内容 , 调用此接口 , 传入歌单 id, 可 以获取对应歌单内的所有的音乐(未登录状态只能获取不完整的歌单,登录后是完整的)，但是返回的 trackIds 是完整的，tracks… |
| 15 | GET | `/playlist/track/all` | 获取歌单所有歌曲 | `id` | 3 | 由于网易云接口限制，歌单详情只会提供 10 首歌，通过调用此接口，传入对应的歌单`id`，即可获得对应的所有歌曲 |
| 16 | GET | `/playlist/detail/dynamic` | 歌单详情动态 | `id` | 1 | 调用后可获取歌单详情动态部分,如评论数,是否收藏,播放数 |
| 17 | GET | `/playlist/update/playcount` | 歌单更新播放量 | `id` | 1 | 调用后可更新歌单播放量 |
| 18 | GET | `/playlist/create` | 新建歌单 | `name` | 3 | 调用此接口 , 传入歌单名字可新建歌单 |
| 19 | GET | `/playlist/delete` | 删除歌单 | `id` | 1 | 调用此接口 , 传入歌单 id 可删除歌单 |
| 20 | GET | `/playlist/subscribe` | 收藏/取消收藏歌单 | `t` `id` | 2 | 调用此接口 , 传入类型和歌单 id 可收藏歌单或者取消收藏歌单 |
| 21 | GET | `/playlist/subscribers` | 歌单收藏者 | `id` | 3 | 调用此接口 , 传入歌单 id 可获取歌单的所有收藏者 |
| 22 | GET | `/playlist/tracks` | 对歌单添加或删除歌曲 | `op` `pid` `tracks` | 3 | 调用此接口 , 可以添加歌曲到歌单或者从歌单删除某首歌曲 ( 需要登录 ) 警告: 在`v4.29.7`版本后, 在网易云登陆后请求要带上`timestamp`字段, 否则会导致请求不合法 |
| 23 | GET | `/playlist/track/add` | 收藏视频到视频歌单 | `pid` `ids` | 2 | 调用此接口 , 可收藏视频到视频歌单 ( 需要登录 ) |
| 24 | GET | `/playlist/track/delete` | 删除视频歌单里的视频 | `pid` `ids` | 2 | 调用此接口 , 可删除视频歌单里的视频 ( 需要登录 ) |
| 25 | GET | `/playlist/video/recent` | 最近播放的视频 | — | 0 | 调用此接口 , 可获取最近播放的视频 ( 需要登录 ) |
| 26 | GET | `/playlist/mylike` | 获取点赞过的视频 | — | 0 | 调用此接口, 可获取获取点赞过的视频 |
| 27 | GET | `/simi/playlist` | 获取相似歌单 | `id` | 1 | 调用此接口 , 传入歌曲 id, 可获得相似歌单 |
| 28 | GET | `/playlist/privacy` | 公开隐私歌单 | `id` | 1 | 可以调用此接口将当前用户的隐私歌单公开。 |
| 29 | GET | `/playlist/import/name/task/create` | 歌单导入 - 元数据/文字/链接导入 | — | 3 | 登录后调用此接口, 支持通过元数据/文字/链接三种方式生成歌单; 三种方式不可同时调用 |
| 30 | GET | `/playlist/import/task/status` | 歌单导入 - 任务状态 | `id` | 1 | 调用此接口, 传入导入歌单任务 id, 获取任务状态 |
| 31 | GET | `/playlist/detail/rcmd/get` | 相关歌单推荐 | `id` | 1 | 调用此接口, 传入歌单 id, 获取相关歌单推荐 |

### MV与视频（24）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/video/sub` | 收藏视频 | `id` `t` | 2 | 调用此接口,可收藏视频 |
| 2 | GET | `/mv/sub` | 收藏/取消收藏 MV | `mvid` `t` | 2 | 调用此接口,可收藏/取消收藏 MV |
| 3 | GET | `/mv/sublist` | 收藏的 MV 列表 | — | 0 | 调用此接口,可获取收藏的 MV 列表 |
| 4 | GET | `/artist/mv` | 获取歌手 mv | `id` | 1 | 调用此接口 , 传入歌手 id, 可获得歌手 mv 信息 , 具体 mv 播放地址可调 用`/mv`传入此接口获得的 mvid 来拿到 , 如 : `/artist/mv?id=6452`,`/mv?mvid=5461… |
| 5 | GET | `/simi/mv` | 相似 mv | `mvid` | 1 | 调用此接口 , 传入 `mvid` 可获取相似 mv |
| 6 | GET | `/mv/all` | 全部 mv | — | 5 | 调用此接口 , 可获取全部 mv |
| 7 | GET | `/mv/first` | 最新 mv | — | 2 | 调用此接口 , 可获取最新 mv |
| 8 | GET | `/mv/exclusive/rcmd` | 网易出品 mv | — | 2 | 调用此接口 , 可获取网易出品 mv |
| 9 | GET | `/mv/detail` | 获取 mv 数据 | `mvid` | 1 | 调用此接口 , 传入 mvid ( 在搜索音乐的时候传 type=1004 获得 ) , 可获取对应 MV 数据 , 数据包含 mv 名字 , 歌手 , 发布时间 , mv 视频地址等数据 , 其中 mv 视频 网易做… |
| 10 | GET | `/mv/detail/info` | 获取 mv 点赞转发评论数数据 | `mvid` | 1 | 调用此接口 , 传入 mvid ( 在搜索音乐的时候传 type=1004 获得 ) , 可获取对应 MV 点赞转发评论数数据 |
| 11 | GET | `/mv/url` | mv 地址 | `id` | 2 | 调用此接口 , 传入 mv id,可获取 mv 播放地址 |
| 12 | GET | `/video/group/list` | 获取视频标签列表 | — | 0 | 调用此接口 , 可获取视频标签列表 |
| 13 | GET | `/video/category/list` | 获取视频分类列表 | — | 0 | 调用此接口 , 可获取视频分类列表 |
| 14 | GET | `/video/group` | 获取视频标签/分类下的视频 | `id` | 2 | 调用此接口 , 传入标签/分类`id`,可获取到相关的视频,分页参数只能传入 offset |
| 15 | GET | `/video/timeline/all` | 获取全部视频列表 | — | 1 | 调用此接口,可获取视频分类列表,分页参数只能传入 offset |
| 16 | GET | `/video/timeline/recommend` | 获取推荐视频 | — | 1 | 调用此接口, 可获取推荐视频,分页参数只能传入 offset |
| 17 | GET | `/related/allvideo` | 相关视频 | `id` | 1 | 调用此接口 , 可获取相关视频 |
| 18 | GET | `/video/detail` | 视频详情 | `id` | 1 | 调用此接口 , 可获取视频详情 |
| 19 | GET | `/video/detail/info` | 获取视频点赞转发评论数数据 | `vid` | 1 | 调用此接口 , 传入 vid ( 视频 id ) , 可获取对应视频点赞转发评论数数据 |
| 20 | GET | `/video/url` | 获取视频播放地址 | `id` | 1 | 调用此接口 , 传入视频 id,可获取视频播放地址 |
| 21 | GET | `/mlog/url` | 获取 mlog 播放地址 | `id` | 2 | 调用此接口 , 传入 mlog id, 可获取 mlog 播放地址 |
| 22 | GET | `/mlog/to/video` | 将 mlog id 转为视频 id | `id` | 1 | 调用此接口 , 传入 mlog id, 可获取 video id，然后通过`video/url` 获取播放地址 |
| 23 | GET | `/mlog/music/rcmd` | 歌曲相关视频 | `songid` | 3 | 可以调用此接口获取歌曲相关视频 (区别于 MV)， 有些歌曲没有 MV 但是有用户上传的与此歌曲相关的 Mlog。 此功能仅在 网易云音乐 APP 上存在。 请注意：此接口偶尔会在相关视频后返回不相关视频，请合理使用。 |
| 24 | GET | `/artist/video` | 获取歌手视频 | `id` | 4 | 调用此接口 , 传入歌手 id, 可获得歌手视频 |

### 评论（21）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/comment/event` | 获取动态评论 | `threadId` | 1 | 登录后调用此接口 , 可以获取动态下评论 |
| 2 | GET | `/comment/hotwall/list` | 云村热评(官方下架,暂不能用) | — | 0 | 登录后调用此接口 , 可获取云村热评 |
| 3 | GET | `/comment/music` | 歌曲评论 | `id` | 4 | 调用此接口 , 传入音乐 id 和 limit 参数 , 可获得该音乐的所有评论 ( 不需要登录 ) |
| 4 | GET | `/comment/floor` | 楼层评论 | `parentCommentId` `id` `type` | 5 | 调用此接口 , 传入资源 parentCommentId 和资源类型 type 和资源 id 参数, 可获得该资源的歌曲楼层评论 |
| 5 | GET | `/comment/album` | 专辑评论 | `id` | 4 | 调用此接口 , 传入音乐 id 和 limit 参数 , 可获得该专辑的所有评论 ( 不需要 登录 ) |
| 6 | GET | `/comment/playlist` | 歌单评论 | `id` | 4 | 调用此接口 , 传入音乐 id 和 limit 参数 , 可获得该歌单的所有评论 ( 不需要 登录 ) |
| 7 | GET | `/comment/mv` | mv 评论 | `id` | 4 | 调用此接口 , 传入音乐 id 和 limit 参数 , 可获得该 mv 的所有评论 ( 不需要 登录 ) |
| 8 | GET | `/comment/dj` | 电台节目评论 | `id` | 4 | 调用此接口 , 传入音乐 id 和 limit 参数 , 可获得该 电台节目 的所有评论 ( 不需要登录 ) |
| 9 | GET | `/comment/video` | 视频评论 | `id` | 4 | 调用此接口 , 传入音乐 id 和 limit 参数 , 可获得该 视频 的所有评论 ( 不需要登录 ) |
| 10 | GET | `/comment/info/list` | 评论统计数据 | `type` `ids` | 2 | 调用此接口 , 传入资源类型和资源 id 列表 , 可批量获取对应资源的评论统计数据 ( 不需要登录 ) |
| 11 | GET | `/comment/hot` | 热门评论 | `id` `type` | 5 | 调用此接口 , 传入 type, 资源 id 可获得对应资源热门评论 ( 不需要登录 ) |
| 12 | GET | `/comment/new` | 新版评论接口 | `id` `type` | 6 | 调用此接口 , 传入资源类型和资源 id,以及排序方式,可获取对应资源的评论 |
| 13 | GET | `/comment/like` | 给评论点赞 | `id` `cid` `t` `type` | 4 | 调用此接口 , 传入 type, 资源 id, 和评论 id cid 和 是否点赞参数 t 即可给对 应评论点赞 ( 需要登录 ) |
| 14 | GET | `/hug/comment` | 抱一抱评论 | `uid` `cid` `sid` | 3 | 调用此接口,可抱一抱评论 |
| 15 | GET | `/comment/hug/list` | 评论抱一抱列表 | `uid` `cid` `sid` | 7 | 调用此接口,可获取评论抱一抱列表 |
| 16 | GET | `/comment` | 发送/删除评论 | `t` `type` `id` `content` `commentId` | 5 | 调用此接口,可发送评论或者删除评论 |
| 17 | GET | `/starpick/comments/summary` | 云村星评馆 - 简要评论 | — | 0 | 调用此接口可以获取首页推荐的星评馆评论信息 |
| 18 | GET | `/comment/default/text` | 评论默认文案 | `threadId` | 1 | 调用此接口 , 传入评论区 threadId 可获取该评论区输入框的默认提示文案数组 |
| 19 | GET | `/comment/hotwall/square/info` | 热评墙广场信息 | — | 0 | 调用此接口 , 可获取今天热评墙广场的配置信息 |
| 20 | GET | `/comment/report` | 举报评论 | `id` `cid` `reason` | 3 | 登录后调用此接口, 传入歌曲 id 和评论 id, 举报评论 |
| 21 | GET | `/comment/add` | 发送/删除评论 | `type` `id` `content` | 4 | 调用此接口,可发送评论或者删除评论 |

### 推荐与发现（21）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/top/song` | 新歌速递 | `type` | 1 | 调用此接口 , 可获取新歌速递 |
| 2 | GET | `/homepage/block/page` | 首页-发现 | — | 2 | 调用此接口 , 可获取 APP 首页信息 |
| 3 | GET | `/homepage/dragon/ball` | 首页-发现-圆形图标入口列表 | — | 0 | 调用此接口 , 可获取 APP 首页圆形图标入口列表 |
| 4 | GET | `/banner` | banner | — | 1 | 调用此接口 , 可获取 banner( 轮播图 ) 数据 |
| 5 | GET | `/simi/song` | 获取相似音乐 | `id` | 1 | 调用此接口 , 传入歌曲 id, 可获得相似歌曲 |
| 6 | GET | `/simi/user` | 获取最近 5 个听了这首歌的用户 | `id` | 1 | 调用此接口 , 传入歌曲 id, 最近 5 个听了这首歌的用户 |
| 7 | GET | `/recommend/resource` | 获取每日推荐歌单 | — | 0 | 调用此接口 , 可获得每日推荐歌单 ( 需要登录 ) |
| 8 | GET | `/top/album` | 新碟上架 | — | 4 | 调用此接口 , 可获取新碟上架列表 , 如需具体音乐信息需要调用获取专辑列表接 口 `/album` , 然后传入 id, 如 `/album?id=32311` |
| 9 | GET | `/personalized/mv` | 推荐 mv | — | 0 | 调用此接口 , 可获取推荐 mv |
| 10 | GET | `/personalized` | 推荐歌单 | — | 1 | 调用此接口 , 可获取推荐歌单 |
| 11 | GET | `/personalized/newsong` | 推荐新音乐 | — | 1 | 调用此接口 , 可获取推荐新音乐 |
| 12 | GET | `/personalized/privatecontent` | 独家放送(入口列表) | — | 0 | 调用此接口 , 可获取独家放送 |
| 13 | GET | `/personalized/privatecontent/list` | 独家放送列表 | — | 2 | 调用此接口 , 可获取独家放送列表 |
| 14 | GET | `/aidj/content/rcmd` | 私人 DJ | — | 1 | 调用此接口可以获取私人 DJ 的推荐内容 (包括 DJ 声音和推荐歌曲) |
| 15 | GET | `/banner/v3` | 首页轮播（v3） | — | 1 | 调用此接口 , 获取 v3 版首页轮播图（v9.6.13 客户端使用版本） |
| 16 | GET | `/ad/get` | 获取广告 | — | 0 | 调用此接口, 可获取广告 |
| 17 | GET | `/ad/listening/rights/gain` | 看广告领取权益（免费听歌时长 / 云贝等） | — | 5 | 登录后调用此接口, 领取广告权益。权益类型由广告平台下发的配置决定, 不仅限于 30 分钟免费听歌时长, 还包括"看视频获得最高 2000 云贝"等拉新分段权益(`rightsGainMethod=6`)。除下方常用参… |
| 18 | GET | `/ad/listening/rights` | 获取免费听时长状态 | — | 0 | 登录后调用此接口, 获取免费听剩余时长 |
| 19 | GET | `/recommend/category/songs` | 每日指定风格歌曲推荐 | — | 0 | 调用此接口 , 可获取每日指定风格歌曲推荐 |
| 20 | GET | `/recommend/category/configs` | 获取每日指定风格歌曲推荐的风格列表 | — | 0 | 调用此接口 , 可获取每日指定风格歌曲推荐的风格列表 |
| 21 | GET | `/recommend/category/config` | 设置每日指定风格歌曲推荐的风格 | `tags` `category` | 2 | 调用此接口 , 可设置每日指定风格歌曲推荐的风格 |

### 登录认证（19）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/login/cellphone` | 手机登录 | `phone` `password` | 6 | 登录有三个接口,建议使用`encodeURIComponent`对密码编码或者使用`POST`请求,避免某些特殊字符无法解析,如`#`(`#`在 url 中会被识别为 hash,而不是 query) 不要频繁调登录接口… |
| 2 | GET | `/login` | 邮箱登录 | `email` `password` | 3 | 登录有三个接口,建议使用`encodeURIComponent`对密码编码或者使用`POST`请求,避免某些特殊字符无法解析,如`#`(`#`在 url 中会被识别为 hash,而不是 query) 不要频繁调登录接口… |
| 3 | GET | `/login/qr/key` | 二维码登录 - 二维码 key 生成接口 | — | 0 | 调用此接口可生成一个 key |
| 4 | GET | `/login/qr/create` | 二维码登录 - 二维码生成接口 | `key` | 2 | 调用此接口传入上一个接口生成的 key 可生成二维码图片的 base64 和二维码信息,可使用 base64 展示图片,或者使用二维码信息内容自行使用第三方二维码生成库渲染二维码 |
| 5 | GET | `/login/qr/check` | 二维码登录 - 二维码检测扫码状态接口 | `key` | 1 | 轮询此接口可获取二维码扫码状态,800 为二维码过期,801 为等待扫码,802 为待确认,803 为授权登录成功(803 状态码下会返回 cookies),如扫码后返回 502,则需加上 noCookie 参数,如`… |
| 6 | GET | `/register/anonimous` | 游客登录 | — | 0 | 直接调用此接口, 可获取游客 cookie,如果遇到其他接口未登录状态报 400 状态码需要验证的错误,可使用此接口获取游客 cookie 避免报错 |
| 7 | GET | `/login/refresh` | 刷新登录 | — | 0 | 调用此接口 , 可刷新登录状态,返回内容包含新的 cookie(不支持刷新二维码登录的 cookie) |
| 8 | GET | `/captcha/sent` | 发送验证码 | `phone` | 2 | 调用此接口 ,传入手机号码, 可发送验证码 |
| 9 | GET | `/captcha/sent/v1` | 新版发送验证码 | `phone` | 2 | 调用此接口 ,传入手机号码, 可发送验证码 |
| 10 | GET | `/captcha/verify` | 验证验证码 | `phone` `captcha` | 3 | 调用此接口 ,传入手机号码和验证码, 可校验验证码是否正确 |
| 11 | GET | `/register/cellphone` | 注册(修改密码) | `captcha` `phone` `password` `nickname` | 5 | 调用此接口 ,传入手机号码和验证码,密码,昵称, 可注册网易云音乐账号(同时可修改密码) |
| 12 | GET | `/cellphone/existence/check` | 检测手机号码是否已注册 | `phone` | 2 | 调用此接口 ,可检测手机号码是否已注册 |
| 13 | GET | `/activate/init/profile` | 初始化昵称 | `nickname` | 1 | 刚注册的账号(需登录),调用此接口 ,可初始化昵称 |
| 14 | GET | `/nickname/check` | 重复昵称检测 | `nickname` | 1 | 调用此接口 ,可检测昵称是否重复,并提供备用昵称 |
| 15 | GET | `/rebind` | 更换绑定手机 | `oldcaptcha` `captcha` `phone` `ctcode` | 4 | 调用此接口 ,可更换绑定手机(流程:先发送验证码到原手机号码,再发送验证码到新手机号码然后再调用此接口) |
| 16 | GET | `/logout` | 退出登录 | — | 0 | 调用此接口 , 可退出登录 |
| 17 | GET | `/login/status` | 登录状态 | — | 0 | 调用此接口,可获取登录状态 |
| 18 | GET | `/countries/code/list` | 国家编码列表 | — | 0 | 调用此接口,可获取国家编码列表 |
| 19 | GET | `/captcha/safe/sent` | 发送安全验证码 | `phone` | 1 | 登录后调用此接口, 传入手机号, 可发送安全验证码 |

### 歌手（17）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/artist/list` | 歌手分类列表 | — | 5 | 调用此接口,可获取歌手分类列表 |
| 2 | GET | `/artist/sub` | 收藏/取消收藏歌手 | `id` `t` | 2 | 调用此接口,可收藏歌手 |
| 3 | GET | `/artist/top/song` | 歌手热门 50 首歌曲 | `id` | 1 | 调用此接口,可获取歌手热门 50 首歌曲 |
| 4 | GET | `/artist/songs` | 歌手全部歌曲 | `id` | 5 | 调用此接口,可获取歌手全部歌曲 |
| 5 | GET | `/artist/sublist` | 收藏的歌手列表 | — | 2 | 调用此接口,可获取收藏的歌手列表 |
| 6 | GET | `/artists` | 获取歌手单曲 | `id` | 1 | 调用此接口 , 传入歌手 id, 可获得歌手部分信息和热门歌曲 |
| 7 | GET | `/artist/album` | 获取歌手专辑 | `id` | 3 | 调用此接口 , 传入歌手 id, 可获得歌手专辑内容 |
| 8 | GET | `/artist/desc` | 获取歌手描述 | `id` | 1 | 调用此接口 , 传入歌手 id, 可获得歌手描述 |
| 9 | GET | `/artist/detail` | 获取歌手详情 | `id` | 1 | 调用此接口 , 传入歌手 id, 可获得获取歌手详情 |
| 10 | GET | `/simi/artist` | 获取相似歌手 | `id` | 1 | 调用此接口 , 传入歌手 id, 可获得相似歌手 |
| 11 | GET | `/artist/new/song` | 关注歌手新歌 | — | 2 | 登录后调用此接口可获取关注歌手新歌 |
| 12 | GET | `/artist/new/song/playall` | 关注歌手最近新歌 - 播放全部 | — | 0 | 登录后调用此接口可获取所有关注歌手最近的 50 首新歌 |
| 13 | GET | `/artist/new/song/mv/list/v2` | 关注歌手新作品（歌曲/MV） | — | 5 | 登录后调用此接口可分页获取关注歌手的新歌曲和 MV |
| 14 | GET | `/artist/new/mv` | 关注歌手新 MV | — | 2 | 登录后调用此接口可获取关注歌手新 MV |
| 15 | GET | `/artist/fans` | 歌手粉丝 | `id` | 1 | 调用此接口 , 传入歌手 id, 可获取歌手粉丝 |
| 16 | GET | `/artist/follow/count` | 歌手粉丝数量 | `id` | 3 | 调用此接口 , 传入歌手 id, 可获取歌手粉丝数量 |
| 17 | GET | `/artist/detail/dynamic` | 歌手详情动态 | `id` | 1 | 调用后可获取歌手详情动态部分,如是否关注,视频数 |

### 听歌足迹与统计（17）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/history/recommend/songs` | 获取历史日推可用日期列表 | — | 0 | 调用此接口 , 可获得历史日推可用日期列表 |
| 2 | GET | `/history/recommend/songs/detail` | 获取历史日推详情数据 | `date` | 1 | 调用此接口 ,传入当日日期, 可获得当日历史日推数据 |
| 3 | GET | `/calendar` | 音乐日历 | — | 0 | 登录后调用此接口,传入开始和结束时间,可获取音乐日历 |
| 4 | GET | `/record/recent/song` | 最近播放-歌曲 | — | 1 | 调用此接口 , 可获得最近播放-歌曲 |
| 5 | GET | `/record/recent/video` | 最近播放-视频 | — | 1 | 调用此接口 , 可获得最近播放-视频 |
| 6 | GET | `/record/recent/voice` | 最近播放-声音 | — | 1 | 调用此接口 , 可获得最近播放-声音 |
| 7 | GET | `/record/recent/playlist` | 最近播放-歌单 | — | 1 | 调用此接口 , 可获得最近播放-歌单 |
| 8 | GET | `/record/recent/album` | 最近播放-专辑 | — | 1 | 调用此接口 , 可获得最近播放-专辑 |
| 9 | GET | `/music/first/listen/info` | 回忆坐标 | `id` | 1 | 可以获取当前歌曲的回忆坐标信息 (见手机 APP 百科页的回忆坐标功能) |
| 10 | GET | `/summary/annual` | 年度听歌报告 | `year` | 1 | 登录后调用此接口,使用此接口,可获取当前登录用户年度听歌报告，目前支持 2017-2024 年的报告 |
| 11 | GET | `/recent/listen/list` | 最近听歌列表 | — | 0 | 调用后可获取最近听歌列表 |
| 12 | GET | `/listen/data/year/report` | 听歌足迹 - 年度听歌足迹 | — | 0 | 登录后调用此接口, 获取年度听歌足迹 |
| 13 | GET | `/listen/data/today/song` | 听歌足迹 - 今日收听 | — | 0 | 登录后调用此接口, 获取今日收听 |
| 14 | GET | `/listen/data/song/play/rank` | 听歌足迹 - 歌曲播放排行 | `type` | 2 | 登录后调用此接口, 获取歌曲播放排行, 返回每首歌的播放次数 (playCount); 默认返回前 20 名 (Top20), 不足则返回全部 |
| 15 | GET | `/listen/data/total` | 听歌足迹 - 总收听时长 | — | 0 | 登录后调用此接口, 获取总收听时长; 相关接口可能需要 vip 权限 |
| 16 | GET | `/listen/data/realtime/report` | 听歌足迹 - 本周/本月收听时长 | `type` | 1 | 登录后调用此接口, 获取本周/本月收听时长 |
| 17 | GET | `/listen/data/report` | 听歌足迹 - 周/月/年收听报告 | `type` | 2 | 登录后调用此接口, 获取周/月/年收听报告 |

### VIP与会员（17）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/song/purchased` | 已购单曲 | — | 2 | 登录后调用此接口可获取已购买的单曲 |
| 2 | GET | `/vip/growthpoint` | vip 成长值 | — | 0 | 登录后调用此接口 , 可获取当前会员成长值 |
| 3 | GET | `/vip/growthpoint/details` | vip 成长值获取记录 | — | 2 | 登录后调用此接口可获取会员成长值领取记录 |
| 4 | GET | `/vip/tasks` | vip 任务 | — | 0 | 登录后调用此接口 , 可获取会员任务 |
| 5 | GET | `/vip/growthpoint/get` | 领取 vip 成长值 | `ids` | 1 | 登录后调用此接口 , 可获取已完成的会员任务的成长值奖励 |
| 6 | GET | `/vip/growthpoint/getall` | 一键领取所有 vip 成长值 | — | 0 | 登录后调用此接口 , 一键领取所有已完成的会员任务成长值奖励 |
| 7 | GET | `/vip/info` | 获取 VIP 信息 | — | 1 | 登录后调用此接口，可获取当前 VIP 信息。 |
| 8 | GET | `/vip/info/v2` | 获取 VIP 信息(app 端) | — | 1 | 登录后调用此接口，可获取当前 VIP 信息。 |
| 9 | GET | `/vip/timemachine` | 黑胶时光机 | — | 3 | 调用此接口 , 可获得黑胶时光机数据 |
| 10 | GET | `/song/downlist` | 会员下载歌曲记录 | — | 2 | 调用此接口, 可获得当前账号会员下载歌曲记录 |
| 11 | GET | `/song/monthdownlist` | 会员本月下载歌曲记录 | — | 2 | 调用此接口, 可获得当前账号会员本月下载歌曲记录 |
| 12 | GET | `/song/singledownlist` | 已购买单曲 | — | 2 | 调用此接口, 可获得当前账号已购买单曲 |
| 13 | GET | `/vip/sign` | 黑胶乐签打卡 | — | 0 | 登录后调用此接口, 进行黑胶乐签打卡 |
| 14 | GET | `/vip/sign/info` | 黑胶乐签未来打卡信息 | — | 0 | 登录后调用此接口, 获取黑胶乐签打卡信息 |
| 15 | GET | `/vip/task/v1` | 会员任务 - 新版 | — | 1 | 登录后调用此接口, 获取会员任务 |
| 16 | GET | `/vip/sign/detail` | 黑胶乐签详情 | `timestamp` | 1 | 登录后调用此接口, 传入时间戳, 获取黑胶乐签详情 |
| 17 | GET | `/vip/sign/history` | 黑胶乐签历史 | — | 0 | 登录后调用此接口, 获取黑胶乐签历史 |

### 工具与杂项（15）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/resource/like` | 资源点赞( MV,电台,视频) | `type` `t` `id` | 3 | 调用此接口 , 可对 MV,电台,视频点赞 |
| 2 | GET | `/daily_signin` | 签到 | — | 1 | 调用此接口 , 传入签到类型 ( 可不传 , 默认安卓端签到 ), 可签到 ( 需要登录 ), 其中安卓端签到可获得 3 点经验 , web/PC 端签到可获得 2 点经验 |
| 3 | GET | `/sign/happy/info` | 乐签信息 | — | 0 | 调用此接口, 可获取乐签信息 |
| 4 | GET | `/relay/play/state/submit` | 提交歌曲播放状态 | `id` | 4 | 调用此接口可提交歌曲播放状态，支持会话追踪和播放模式记录，未传入 `sessionId` 时后端会自动生成 |
| 5 | GET | `/setting` | 设置 | — | 0 | 登录后调用此接口 ,可获取用户设置 |
| 6 | GET | `/batch` | batch 批量请求接口 | — | 0 | 登录后调用此接口 ,传入接口和对应原始参数(原始参数非文档里写的参数,需参考源码),可批量请求接口 |
| 7 | GET | `/signin/progress` | 签到进度 | — | 1 | 调用此接口 , 可获得签到进度 |
| 8 | GET | `/inner/version` | 内部版本接口 | — | 0 | 调用此接口 , 可获得内部版本号(从 package.json 读取) |
| 9 | GET | `/sheet/list` | 乐谱列表 | `id` | 1 | 调用此接口可以获取歌曲的乐谱列表 |
| 10 | GET | `/sheet/preview` | 乐谱内容 | `id` | 1 | 登录后调用此接口获取乐谱的内容 |
| 11 | GET | `/verify/getQr` | 验证接口-二维码生成 | `vid` `type` `token` `evid` `sign` | 5 | 进行某些操作,如关注用户,可能会触发验证,可调用这个接口生成二维码,使用 app 扫码后可解除验证 |
| 12 | GET | `/verify/qrcodestatus` | 验证接口-二维码检测 | `qr` | 1 | 使用此接口,传入`/verify/getQr`接口返回的`qr`字符串,可检测二维码扫描状态 |
| 13 | GET | `/audio/match` | 听歌识曲 | `duration` `audioFP` | 2 | 使用此接口,上传音频文件或者麦克风采集声音可识别对应歌曲信息,具体调用例子参考 `/audio_match_demo/index.html` (项目文件: `public/audio_match_demo/index.… |
| 14 | GET | `/radio/sport/get` | 跑步漫游 | `bpm` | 1 | 调用此接口，获取跑步漫游的歌曲信息 |
| 15 | GET | `/lbs/city/code` | 多级行政区划数据 | — | 1 | 调用此接口,可获取多级行政区划数据 |

### 云贝（14）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/yunbei` | 云贝 | — | 0 | 登录后调用此接口可获取云贝签到信息(连续签到天数,第二天全部可获得的云贝) |
| 2 | GET | `/yunbei/today` | 云贝今日签到信息 | — | 0 | 登录后调用此接口可获取云贝今日签到信息(今日签到获取的云贝数) |
| 3 | GET | `/yunbei/sign` | 云贝签到 | — | 0 | 登录后调用此接口可进行云贝签到 |
| 4 | GET | `/yunbei/info` | 云贝账户信息 | — | 0 | 登录后调用此接口可获取云贝账户信息(账户云贝数) |
| 5 | GET | `/yunbei/tasks` | 云贝所有任务 | — | 0 | 登录后调用此接口可获取云贝所有任务 |
| 6 | GET | `/yunbei/tasks/todo` | 云贝 todo 任务 | — | 0 | 登录后调用此接口可获取云贝 todo 任务 |
| 7 | GET | `/yunbei/task/finish` | 云贝完成任务 | `userTaskId` | 2 | （原文无说明） |
| 8 | GET | `/yunbei/task/list/v1` | 云贝广告任务 - 今日任务状态 | — | 0 | 登录后调用此接口可查询云贝广告任务（"听歌/看视频得云贝"）今日状态。逆向自云贝任务中心 H5 页面（st.music.163.com/yunbei-listen）。返回 `times`（今日已完成次数）、`amoun… |
| 9 | GET | `/yunbei/task/recommend/song` | 云贝广告任务 - 获取推荐歌曲 | — | 2 | 登录后调用此接口可获取云贝广告任务的推荐歌曲列表。返回数组项含 `songId`、`songName`、`artistName`、`albumUrl`、`songChorusStartTime`、`likeFlag`、… |
| 10 | GET | `/yunbei/task/finish/v1` | 云贝广告任务 - 完成任务领取云贝 | — | 1 | 登录后调用此接口可完成任务并领取云贝。实测仅需传 `yunbeiAmount`（单次云贝数，客户端从 `list` 接口的 `singleAmount` 取值，当前为 150）即可成功领取，无需真实听歌/看视频。单日上… |
| 11 | GET | `/yunbei/tasks/receipt` | 云贝收入 | — | 2 | 登录后调用此接口可获取云贝收入 |
| 12 | GET | `/yunbei/tasks/expense` | 云贝支出 | — | 2 | 登录后调用此接口可获取云贝支出 |
| 13 | GET | `/yunbei/rcmd/song` | 云贝推歌 | `id` | 3 | 登录后调用此接口 , 传入歌曲 id, 可以进行云贝推歌 |
| 14 | GET | `/yunbei/rcmd/song/history` | 云贝推歌历史记录 | — | 2 | 登录后调用此接口 , 可以获得云贝推歌历史记录 |

### 播客（12）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/mlog/mycollect` | 我收藏的播客(按时间分页) | — | 3 | 登录后调用此接口 , 可获取当前用户收藏的播客(Mlog)动态列表 |
| 2 | GET | `/record/recent/dj` | 最近播放-播客 | — | 1 | 调用此接口 , 可获得最近播放-播客 |
| 3 | GET | `/voicelist/search` | 播客列表 | `keyword` | 3 | 可以获取播客列表 |
| 4 | GET | `/voicelist/list` | 播客声音列表 | `voiceListId` | 3 | 可以获取播客里的声音 |
| 5 | GET | `/voicelist/list/search` | 播客声音搜索 | — | 0 | 可以搜索播客里的声音 |
| 6 | GET | `/voice/detail` | 播客声音详情 | `id` | 1 | 获取播客里的声音详情 |
| 7 | GET | `/voicelist/trans` | 播客声音排序 | `limit` `offset` `position` `programId` `radioId` | 5 | 调整声音在列表中的顺序, 每个声音都有固定的序号, 例如将 4 的声音移动到 1 后, 原来的 1、2、3 增加为 2、3、4, 其他不变 |
| 8 | GET | `/voicelist/detail` | 播客列表详情 | `id` | 1 | 可以获取播客封面、分类、名称、简介等 |
| 9 | GET | `/voice/delete` | 播客删除 | `ids` | 1 | 可以删除播客 |
| 10 | POST | `/voice/upload` | 播客上传声音 | `songFile` `voiceListId` `categoryId` `secondCategoryId` `description` | 14 | 登录后调用此接口,使用`'Content-Type': 'multipart/form-data'`上传声音文件 formData(name 为`songFile`),可通过 formData(name 为`imgFi… |
| 11 | GET | `/voice/lyric` | 获取声音歌词 | `id` | 1 | 调用此接口可以获取声音歌词 |
| 12 | GET | `/voicelist/my/created` | 我创建的播客声音 | — | 1 | 登录后调用此接口, 获取我创建的博客声音 |

### 搜索（12）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/search` | 搜索 | `keywords` | 4 | 调用此接口 , 传入搜索关键词可以搜索该音乐 / 专辑 / 歌手 / 歌单 / 用户 , 关键词可以多个 , 以空格隔开 , 如 " 周杰伦 搁浅 "( 不需要登录 ), 可通过 `/song/url` 接口传入歌曲 … |
| 2 | GET | `/cloudsearch` | 搜索 | `keywords` | 4 | 调用此接口 , 传入搜索关键词可以搜索该音乐 / 专辑 / 歌手 / 歌单 / 用户 , 关键词可以多个 , 以空格隔开 , 如 " 周杰伦 搁浅 "( 不需要登录 ), 可通过 `/song/url` 接口传入歌曲 … |
| 3 | GET | `/search/default` | 默认搜索关键词 | — | 0 | 调用此接口 , 可获取默认搜索关键词 |
| 4 | GET | `/search/hot` | 热搜列表(简略) | — | 0 | 调用此接口,可获取热门搜索列表 |
| 5 | GET | `/search/hot/detail` | 热搜列表(详细) | — | 0 | 调用此接口,可获取热门搜索列表 |
| 6 | GET | `/search/suggest` | 搜索建议 | `keywords` | 2 | 调用此接口 , 传入搜索关键词可获得搜索建议 , 搜索结果同时包含单曲 , 歌手 , 歌单信息 |
| 7 | GET | `/search/multimatch` | 搜索多重匹配 | `keywords` | 1 | 调用此接口 , 传入搜索关键词可获得搜索结果 |
| 8 | GET | `/search/match` | 本地歌曲文件匹配网易云歌曲信息 | `title` `album` `artist` `duration` `md5` | 5 | 调用此接口可以为本地歌曲文件搜索匹配歌曲 ID、专辑封面等信息 |
| 9 | GET | `/search/suggest/mobile` | 搜索联想词（App 移动端版） | `keyword` | 1 | 调用此接口 , 传入搜索关键词可获得 App 搜索框下拉的联想结果：第 0 条为直hit歌曲卡（含完整歌曲数据 simpleSongData）, 其后为联想词列表（首条带"热搜"标签, 另有"原唱"标签卡）, 每条带 … |
| 10 | GET | `/search/song/list/page` | 新版单曲搜索（分页） | `keyword` | 4 | 调用此接口 , 使用 v9.6.13 客户端新版单曲搜索接口 , 返回 resources 数组（含歌曲信息、 royaltyInfo、 高亮词 hlWords）与 hasMore 分页标记 |
| 11 | GET | `/search/lyric` | 按歌词搜索 | `keyword` | 3 | 调用此接口 , 传入歌词片段可搜索包含该歌词的歌曲, 返回 resources 数组（含 lyric 匹配行、 highlightText 高亮文本、 歌曲详情） |
| 12 | GET | `/search/suggest/pc` | 搜索建议 - PC端 | `keyword` | 1 | 调用此接口, 传入搜索关键词, 获取搜索建议 |

### 私信与通知（11）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/pl/count` | 私信和通知接口 | — | 0 | 登录后调用此接口,可获取私信和通知数量信息 |
| 2 | GET | `/msg/private` | 通知 - 私信 | — | 2 | 登录后调用此接口 ,可获取私信 |
| 3 | GET | `/send/text` | 发送私信 | `user_ids` `msg` | 2 | 登录后调用此接口 , 传入用户 id 和要发送的信息, 可以发送私信,返回内容为历史私信,包含带歌单的私信信息(注:不能发送私信给自己) |
| 4 | GET | `/send/song` | 发送私信(带歌曲) | `user_ids` `id` `msg` | 3 | 登录后调用此接口 , 传入用户 id 和要发送的信息,音乐 id, 可以发送音乐私信,返回内容为历史私信 |
| 5 | GET | `/send/album` | 发送私信(带专辑) | `user_ids` `id` `msg` | 3 | 登录后调用此接口 , 传入用户 id 和要发送的信息,专辑 id, 可以发送专辑私信,返回内容为消息 id |
| 6 | GET | `/send/playlist` | 发送私信(带歌单) | `user_ids` `msg` | 2 | 登录后调用此接口 , 传入用户 id 和要发送的信息和歌单 id, 可以发送带歌单的私信(注:不能发送重复的歌单) |
| 7 | GET | `/msg/recentcontact` | 最近联系人 | — | 0 | 登录后调用此接口 ,可获取最接近联系人 |
| 8 | GET | `/msg/private/history` | 私信内容 | `uid` | 3 | 登录后调用此接口 , 可获取私信内容 |
| 9 | GET | `/msg/comments` | 通知 - 评论 | `uid` | 3 | 登录后调用此接口 ,可获取评论 |
| 10 | GET | `/msg/forwards` | 通知 - @我 | — | 2 | 登录后调用此接口 ,可获取@我数据 |
| 11 | GET | `/msg/notices` | 通知 - 通知 | — | 3 | 登录后调用此接口 ,可获取通知 |

### 动态与话题（10）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/event/privacy` | 修改动态可见权限 | `evId` `privacy` | 2 | 登录后调用此接口，可以修改当前账号本人发布的单条动态的可见权限。此接口只负责一次原子修改；上游没有批量修改接口。如需批量操作，可先调用 `/user/event/all` 并按 `privacySetting` 筛选，… |
| 2 | GET | `/event/forward` | 转发用户动态 | `uid` `evId` `forwards` | 3 | 登录后调用此接口 ,可以转发用户动态 |
| 3 | GET | `/event/del` | 删除用户动态 | `evId` | 1 | 登录后调用此接口 ,可以删除用户动态 |
| 4 | GET | `/share/resource` | 分享文本、歌曲、歌单、mv、电台、电台节目到动态 | `id` | 4 | 登录后调用此接口 ,可以分享文本、歌曲、歌单、mv、电台、电台节目,专辑到动态 |
| 5 | GET | `/hot/topic` | 获取热门话题 | — | 2 | 调用此接口 , 可获取热门话题 |
| 6 | GET | `/topic/detail` | 获取话题详情 | — | 0 | 调用此接口 , 可获取话题详情 |
| 7 | GET | `/topic/detail/event/hot` | 获取话题详情热门动态 | — | 0 | 调用此接口 , 可获取话题详情热门动态 |
| 8 | GET | `/event` | 获取动态列表 | `pagesize` `lasttime` | 2 | 调用此接口 , 可获取各种动态 , 对应网页版网易云，朋友界面里的各种动态消息 ，如分享的视频，音乐，照片等！ |
| 9 | GET | `/topic/sublist` | 收藏的专栏 | — | 2 | 调用此接口,可获取收藏的专栏 |
| 10 | GET | `/event/search` | 动态搜索 | `keyword` | 3 | 调用此接口 , 传入关键词可搜索用户发布的动态 |

### 云盘（10）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/user/cloud` | 云盘 | — | 2 | 登录后调用此接口 , 可获取云盘数据 , 获取的数据没有对应 url, 需要再调用一 次 `/song/url` 获取 url |
| 2 | GET | `/user/cloud/detail` | 云盘数据详情 | `id` | 1 | 登录后调用此接口 , 传入云盘歌曲 id，可获取云盘数据详情 |
| 3 | GET | `/user/cloud/del` | 云盘歌曲删除 | `id` | 1 | 登录后调用此接口 , 可删除云盘歌曲 |
| 4 | POST | `/cloud` | 云盘上传 | `songFile` | 1 | 登录后调用此接口,使用`'Content-Type': 'multipart/form-data'`上传 mp3 formData(name 为'songFile'),可上传歌曲到云盘 参考: https://gith… |
| 5 | POST | `/cloud/upload/token` | 获取上传凭证 | `cookie` `md5` `fileSize` `filename` | 4 | 客户端直传模式第 2 步：获取上传凭证。流程: 客户端计算文件 MD5 → 调用 `/cloud/upload/token` 获取上传凭证 → 如果 `needUpload` 为 true,直接 PUT 文件到 `up… |
| 6 | POST | `/cloud/upload/complete` | 完成上传导入 | `cookie` `songId` `resourceId` `md5` `filename` | 8 | 客户端直传模式第 4 步：完成上传导入。流程: 客户端计算文件 MD5 → 调用 `/cloud/upload/token` 获取上传凭证 → 如果 `needUpload` 为 true,直接 PUT 文件到 `up… |
| 7 | GET | `/cloud/match` | 云盘歌曲信息匹配纠正 | `uid` `sid` `asid` | 3 | 登录后调用此接口,可对云盘歌曲信息匹配纠正,如需取消匹配,asid 需要传 0 |
| 8 | GET | `/cloud/lyric/get` | 获取云盘歌词 | — | 2 | 调用此接口, 获取云盘歌曲的歌词，歌词来自此文件的音乐元数据`LYRICS`标签。 |
| 9 | GET | `/cloud/import` | 云盘导入歌曲 | `song` `fileType` `fileSize` `bitrate` `md5` | 8 | 登录后调用此接口,使用此接口,可云盘导入歌曲而无需上传文件 以下情况可导入成功 1.文件已经有用户上传至云盘 2.文件是网易云音乐自己的音源 |
| 10 | GET | `/song/cloud/download` | 直接获取云盘歌曲下载链接 | `id` | 1 | 调用此接口, 传入云盘歌曲 id, 可直接获取云盘歌曲下载链接 |

### 云小编（10）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/rep/ugc/user/get` | 云小编 - 获取用户详情 | — | 0 | 登录后调用此接口, 获取云小编用户详情 |
| 2 | GET | `/rep/ugc/user/sign` | 云小编 - 每日签到 | — | 0 | 登录后调用此接口, 进行云小编签到, 领取 5 积分, 签到后 `/rep/ugc/user/get` 返回 `data.signed = 1` |
| 3 | GET | `/rep/ugc/user/vip` | 云小编 - 查询会员任务状态 | — | 0 | 登录后调用此接口, 查询云小编会员任务状态, 当 `data.status = 20` 时, 可调用 `/rep/ugc/user/collect-vip` 领取会员 |
| 4 | GET | `/rep/ugc/activity/get` | 云小编 - 活动信息 | — | 0 | 登录后调用此接口, 查询云小编会员活动信息 |
| 5 | GET | `/thinktank/audit/resource/detail` | 云小编 - 获取任务 | — | 1 | > 注意: 调用前请先使用官方客户端完成云小编“情绪标签审核”入站考试 |
| 6 | GET | `/thinktank/audit/resource/update` | 云小编 - 提交任务 | `taskId` `judgement` | 3 | > 注意: 投票结果会在后台审核, 一致 +3 积分, 不一致 -2 积分 |
| 7 | GET | `/rep/ugc/activity/collect` | 云小编 - 领取任务积分 | — | 1 | 完成任务后调用此接口, 领取云小编任务积分 |
| 8 | GET | `/rep/ugc/user/collect-vip` | 云小编 - 领取一日会员 | — | 1 | 达成领取条件 (`/rep/ugc/user/vip`) 后调用此接口, 领取一日会员 |
| 9 | GET | `/middle/play/lottery/remain/chance` | 云小编 - 剩余抽奖次数 | — | 1 | 登录后调用此接口, 获取今日云小编抽奖剩余次数 |
| 10 | GET | `/middle/play/do/lottery` | 云小编 - 每日抽奖 | — | 3 | 登录后调用此接口, 消耗 200 积分进行抽奖, 每日最多抽 3 次 > 注意: 抽奖失败也消耗每日次数, 请先调用 `/rep/ugc/user/get` 查询可用积分 |

### 排行榜（9）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/top/artists` | 热门歌手 | — | 2 | 调用此接口 , 可获取热门歌手数据 |
| 2 | GET | `/top/mv` | mv 排行 | — | 3 | 调用此接口 , 可获取 mv 排行 |
| 3 | GET | `/toplist` | 所有榜单 | — | 0 | 调用此接口,可获取所有榜单 |
| 4 | GET | `/top/list` | 排行榜详情 | — | 0 | 【文档标注已废弃】请使用歌单详情接口,传入排行榜 id 获取排行榜详情数据(排行榜也是歌单的一种) 说明 : 调用此接口 , 传入榜单 id, 可获取不同排行榜数据(v3.34.0 之后不再支持 idx 参数) 必选参… |
| 5 | GET | `/toplist/detail` | 所有榜单内容摘要 | — | 0 | 调用此接口,可获取所有榜单内容摘要 |
| 6 | GET | `/toplist/artist` | 歌手榜 | — | 0 | 调用此接口 , 可获取排行榜中的歌手榜 |
| 7 | GET | `/djRadio/top` | 电台排行榜获取 | — | 4 | 调用此接口可以获取电台排行榜 |
| 8 | GET | `/chart/detail` | 指定维度音乐排行榜详情 | `chartCode` `targetId` `targetType` | 3 | 调用此接口,可获取城市榜、城市风格榜等指定维度音乐排行榜详情 |
| 9 | GET | `/chart/song/detail` | 指定维度音乐排行榜列表 | `chartCode` `targetId` `targetType` | 3 | 调用此接口,可获取城市榜、城市风格榜等指定维度音乐排行榜歌曲列表 |

### 数字专辑（8）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/album/list` | 数字专辑-新碟上架 | — | 2 | 调用此接口 ,可获取数字专辑-新碟上架 |
| 2 | GET | `/album_songsaleboard` | 数字专辑&数字单曲-榜单 | — | 4 | 调用此接口 ,可获取数字专辑&数字单曲-榜单 |
| 3 | GET | `/album/list/style` | 数字专辑-语种风格馆 | — | 3 | 调用此接口 ,可获取语种风格馆数字专辑列表 |
| 4 | GET | `/album/detail` | 数字专辑详情 | — | 0 | 调用此接口 ,传入数字专辑 id 可获取数字专辑详情(和歌单详情有差异) |
| 5 | GET | `/digitalAlbum/purchased` | 我的数字专辑 | — | 0 | 登录后调用此接口 ,可获取我的数字专辑 |
| 6 | GET | `/digitalAlbum/ordering` | 购买数字专辑 | `id` `payment` `quantity` | 3 | 登录后调用此接口 ,可获取购买数字专辑的地址,把地址生成二维码后,可扫描购买专辑 |
| 7 | GET | `/digitalAlbum/detail` | 数字专辑详情 | `id` | 1 | 调用此接口 , 传入专辑 id, 可获取数字专辑信息 |
| 8 | GET | `/digitalAlbum/sales` | 数字专辑销量 | `ids` | 1 | 调用此接口 , 传入专辑 id, 可获取数字专辑销量 |

### 音乐人（8）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/musician/data/overview` | 音乐人数据概况 | — | 0 | 音乐人登录后调用此接口 , 可获取统计数据概况 |
| 2 | GET | `/musician/play/trend` | 音乐人播放趋势 | `startTime` `endTime` | 2 | 音乐人登录后调用此接口 , 可获取歌曲播放趋势 |
| 3 | GET | `/musician/tasks` | 音乐人任务 | — | 0 | 音乐人登录后调用此接口 , 可获取音乐人任务。返回的数据中`status`字段为任务状态，0 表示任务未开始，10 表示任务正在进行中，20 表示任务完成，但未领取云豆，100 表示任务完成，并且已经领取了相应的云豆(… |
| 4 | GET | `/musician/tasks/new` | 音乐人任务(新) | — | 0 | 音乐人登录后调用此接口 , 可获取音乐人任务。返回的数据中`status`字段为任务状态，0 表示任务未开始，10 表示任务正在进行中，20 表示任务完成，但未领取云豆，100 表示任务完成，并且已经领取了相应的云豆 |
| 5 | GET | `/musician/vip/tasks` | 音乐人黑胶会员任务 | — | 0 | 音乐人登录后调用此接口 , 可获取音乐人黑胶会员任务。返回的数据中`missionStatus`字段为任务状态，100 表示任务完成。 |
| 6 | GET | `/musician/cloudbean` | 账号云豆数 | — | 0 | 音乐人登录后调用此接口 , 可获取账号云豆数 |
| 7 | GET | `/musician/cloudbean/obtain` | 领取云豆 | `id` `period` | 2 | 音乐人登录后调用此接口 , 可领取已完成的音乐人任务的云豆奖励 |
| 8 | GET | `/musician/sign` | 音乐人签到 | — | 0 | 音乐人登录后调用此接口，可以完成“登录音乐人中心”任务，然后通过`/musician/cloudbean/obtain`接口可以领取相应的云豆。 |

### 曲风（7）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/style/list` | 曲风列表 | — | 0 | 调用此接口获取曲风列表及其对应的 `tagId` |
| 2 | GET | `/style/preference` | 曲风偏好 | — | 0 | 登录后调用此接口获取我的曲风偏好 |
| 3 | GET | `/style/detail` | 曲风详情 | `tagId` | 1 | 调用此接口可以获取该曲风的描述信息 |
| 4 | GET | `/style/song` | 曲风-歌曲 | `tagId` | 4 | 调用此接口可以获取该曲风对应的歌曲 |
| 5 | GET | `/style/album` | 曲风-专辑 | `tagId` | 4 | 调用此接口可以获取该曲风对应的专辑 |
| 6 | GET | `/style/playlist` | 曲风-歌单 | `tagId` | 3 | 调用此接口可以获取该曲风对应的歌单 |
| 7 | GET | `/style/artist` | 曲风-歌手 | `tagId` | 3 | 调用此接口可以获取该曲风对应的歌手 |

### 音乐百科(UGC)（7）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/ugc/album/get` | 专辑简要百科信息 | `id` | 1 | 登录后调用此接口,使用此接口,传入专辑 id,可获取对应的专辑简要百科信息 |
| 2 | GET | `/ugc/song/get` | 歌曲简要百科信息 | `id` | 1 | 登录后调用此接口,使用此接口,传入歌曲 id,可获取对应的歌曲简要百科信息 |
| 3 | GET | `/ugc/artist/get` | 歌手简要百科信息 | `id` | 1 | 登录后调用此接口,使用此接口,传入歌手 id,可获取对应的歌手简要百科信息 |
| 4 | GET | `/ugc/mv/get` | mv 简要百科信息 | `id` | 1 | 登录后调用此接口,使用此接口,传入 mv id,可获取对应的 mv 简要百科信息 |
| 5 | GET | `/ugc/artist/search` | 搜索歌手 | `keyword` | 2 | 登录后调用此接口,使用此接口,传入歌手名关键字或者歌手 id,可获取搜索到的歌手信息 |
| 6 | GET | `/ugc/detail` | 用户贡献内容 | `type` | 5 | 登录后调用此接口,使用此接口,可获取当前登录用户贡献内容 |
| 7 | GET | `/ugc/user/devote` | 用户贡献条目、积分、云贝数量 | — | 0 | 登录后调用此接口,使用此接口,可获取当前登录用户贡献条目、积分、云贝数量 |

### 专辑（7）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/album` | 获取专辑内容 | `id` | 1 | 调用此接口 , 传入专辑 id, 可获得专辑内容 |
| 2 | GET | `/album/detail/dynamic` | 专辑动态信息 | `id` | 1 | 调用此接口 , 传入专辑 id, 可获得专辑动态信息,如是否收藏,收藏数,评论数,分享数 |
| 3 | GET | `/album/sub` | 收藏/取消收藏专辑 | `id` `t` | 2 | 调用此接口,可收藏/取消收藏专辑 |
| 4 | GET | `/album/sublist` | 获取已收藏专辑列表 | — | 2 | 调用此接口 , 可获得已收藏专辑列表 |
| 5 | GET | `/album/new` | 全部新碟 | — | 3 | 登录后调用此接口 ,可获取全部新碟 |
| 6 | GET | `/album/newest` | 最新专辑 | — | 0 | 调用此接口 ，获取云音乐首页新碟上架数据 |
| 7 | GET | `/album/privilege` | 获取专辑歌曲的音质 | `id` | 1 | 调用后可获取专辑歌曲的音质 |

### 助眠解压（6）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/sati/timescene/resources/get` | 助眠解压 - 特定时间场景下的推荐资源 | — | 0 | 调用此接口, 获取特定时间场景下的推荐资源 |
| 2 | GET | `/sati/tag/list` | 助眠解压 - 标签列表 | — | 0 | 调用此接口, 获取标签列表 |
| 3 | GET | `/sati/resource/list` | 助眠解压 - 获取标签下资源列表 | `tag` | 1 | 调用此接口, 获取标签下资源列表; 接口返回的`trackId`可以用于请求`/song/url/v1`接口，用于获取声音的下载地址 |
| 4 | GET | `/sati/resource/list/more` | 助眠解压 - 查看同类推荐 | `id` | 1 | 调用此接口, 查看同类推荐 |
| 5 | GET | `/sati/resource/sub/list` | 助眠解压 - 收藏列表 | — | 0 | 调用此接口, 获取收藏列表 |
| 6 | GET | `/sati/resource/sub` | 助眠解压 - 收藏 | `id` | 2 | 调用此接口, 收藏声音 |

### 设备管理（3）

| # | 方法 | 路径 | 名称 | 必选参数 | 参数数 | 说明 |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | GET | `/device/list` | 获取在线设备列表 | — | 0 | 登录后调用此接口, 获取在线设备列表 |
| 2 | GET | `/device/kickoff` | 强制下线设备 | `key` `deviceKey` `captcha` | 3 | 登录后调用此接口, 传入设备 id, 可强制下线设备的登录会话 |
| 3 | GET | `/deviceinfo/center/upload` | 上报设备中心设备名称 | `deviceName` `name` | 2 | 登录后调用此接口, 传入 `deviceName`, 可修改当前设备在网易云登录设备管理列表里显示的名称 |

---

## 附录：按路径排序的全部端点索引

| 路径 | 分类 | 名称 | 必选参数 |
| --- | --- | --- | --- |
| `/activate/init/profile` | 登录认证 | 初始化昵称 | `nickname` |
| `/ad/get` | 推荐与发现 | 获取广告 | — |
| `/ad/listening/rights` | 推荐与发现 | 获取免费听时长状态 | — |
| `/ad/listening/rights/gain` | 推荐与发现 | 看广告领取权益（免费听歌时长 / 云贝等） | — |
| `/aidj/content/rcmd` | 推荐与发现 | 私人 DJ | — |
| `/album` | 专辑 | 获取专辑内容 | `id` |
| `/album_songsaleboard` | 数字专辑 | 数字专辑&数字单曲-榜单 | — |
| `/album/detail` | 数字专辑 | 数字专辑详情 | — |
| `/album/detail/dynamic` | 专辑 | 专辑动态信息 | `id` |
| `/album/list` | 数字专辑 | 数字专辑-新碟上架 | — |
| `/album/list/style` | 数字专辑 | 数字专辑-语种风格馆 | — |
| `/album/new` | 专辑 | 全部新碟 | — |
| `/album/newest` | 专辑 | 最新专辑 | — |
| `/album/privilege` | 专辑 | 获取专辑歌曲的音质 | `id` |
| `/album/sub` | 专辑 | 收藏/取消收藏专辑 | `id` `t` |
| `/album/sublist` | 专辑 | 获取已收藏专辑列表 | — |
| `/artist/album` | 歌手 | 获取歌手专辑 | `id` |
| `/artist/desc` | 歌手 | 获取歌手描述 | `id` |
| `/artist/detail` | 歌手 | 获取歌手详情 | `id` |
| `/artist/detail/dynamic` | 歌手 | 歌手详情动态 | `id` |
| `/artist/fans` | 歌手 | 歌手粉丝 | `id` |
| `/artist/follow/count` | 歌手 | 歌手粉丝数量 | `id` |
| `/artist/list` | 歌手 | 歌手分类列表 | — |
| `/artist/mv` | MV与视频 | 获取歌手 mv | `id` |
| `/artist/new/mv` | 歌手 | 关注歌手新 MV | — |
| `/artist/new/song` | 歌手 | 关注歌手新歌 | — |
| `/artist/new/song/mv/list/v2` | 歌手 | 关注歌手新作品（歌曲/MV） | — |
| `/artist/new/song/playall` | 歌手 | 关注歌手最近新歌 - 播放全部 | — |
| `/artist/songs` | 歌手 | 歌手全部歌曲 | `id` |
| `/artist/sub` | 歌手 | 收藏/取消收藏歌手 | `id` `t` |
| `/artist/sublist` | 歌手 | 收藏的歌手列表 | — |
| `/artist/top/song` | 歌手 | 歌手热门 50 首歌曲 | `id` |
| `/artist/video` | MV与视频 | 获取歌手视频 | `id` |
| `/artists` | 歌手 | 获取歌手单曲 | `id` |
| `/audio/match` | 工具与杂项 | 听歌识曲 | `duration` `audioFP` |
| `/avatar/upload` | 用户 | 更新头像 | `imgFile` |
| `/banner` | 推荐与发现 | banner | — |
| `/banner/v3` | 推荐与发现 | 首页轮播（v3） | — |
| `/batch` | 工具与杂项 | batch 批量请求接口 | — |
| `/broadcast/category/region/get` | 电台 | 广播电台 - 分类/地区信息 | — |
| `/broadcast/channel/collect/list` | 电台 | 广播电台 - 我的收藏 | — |
| `/broadcast/channel/currentinfo` | 电台 | 广播电台 - 电台信息 | `id` |
| `/broadcast/channel/list` | 电台 | 广播电台 - 全部电台 | — |
| `/broadcast/sub` | 电台 | 广播电台 - 收藏/取消收藏电台 | `id` `t` |
| `/calendar` | 听歌足迹与统计 | 音乐日历 | — |
| `/captcha/safe/sent` | 登录认证 | 发送安全验证码 | `phone` |
| `/captcha/sent` | 登录认证 | 发送验证码 | `phone` |
| `/captcha/sent/v1` | 登录认证 | 新版发送验证码 | `phone` |
| `/captcha/verify` | 登录认证 | 验证验证码 | `phone` `captcha` |
| `/cellphone/existence/check` | 登录认证 | 检测手机号码是否已注册 | `phone` |
| `/chart/detail` | 排行榜 | 指定维度音乐排行榜详情 | `chartCode` `targetId` `targetType` |
| `/chart/song/detail` | 排行榜 | 指定维度音乐排行榜列表 | `chartCode` `targetId` `targetType` |
| `/check/music` | 歌曲 | 音乐是否可用 | `id` |
| `/cloud` | 云盘 | 云盘上传 | `songFile` |
| `/cloud/import` | 云盘 | 云盘导入歌曲 | `song` `fileType` `fileSize` `bitrate` `md5` |
| `/cloud/lyric/get` | 云盘 | 获取云盘歌词 | — |
| `/cloud/match` | 云盘 | 云盘歌曲信息匹配纠正 | `uid` `sid` `asid` |
| `/cloud/upload/complete` | 云盘 | 完成上传导入 | `cookie` `songId` `resourceId` `md5` `filename` |
| `/cloud/upload/token` | 云盘 | 获取上传凭证 | `cookie` `md5` `fileSize` `filename` |
| `/cloudsearch` | 搜索 | 搜索 | `keywords` |
| `/comment` | 评论 | 发送/删除评论 | `t` `type` `id` `content` `commentId` |
| `/comment/add` | 评论 | 发送/删除评论 | `type` `id` `content` |
| `/comment/album` | 评论 | 专辑评论 | `id` |
| `/comment/default/text` | 评论 | 评论默认文案 | `threadId` |
| `/comment/dj` | 评论 | 电台节目评论 | `id` |
| `/comment/event` | 评论 | 获取动态评论 | `threadId` |
| `/comment/floor` | 评论 | 楼层评论 | `parentCommentId` `id` `type` |
| `/comment/hot` | 评论 | 热门评论 | `id` `type` |
| `/comment/hotwall/list` | 评论 | 云村热评(官方下架,暂不能用) | — |
| `/comment/hotwall/square/info` | 评论 | 热评墙广场信息 | — |
| `/comment/hug/list` | 评论 | 评论抱一抱列表 | `uid` `cid` `sid` |
| `/comment/info/list` | 评论 | 评论统计数据 | `type` `ids` |
| `/comment/like` | 评论 | 给评论点赞 | `id` `cid` `t` `type` |
| `/comment/music` | 评论 | 歌曲评论 | `id` |
| `/comment/mv` | 评论 | mv 评论 | `id` |
| `/comment/new` | 评论 | 新版评论接口 | `id` `type` |
| `/comment/playlist` | 评论 | 歌单评论 | `id` |
| `/comment/report` | 评论 | 举报评论 | `id` `cid` `reason` |
| `/comment/video` | 评论 | 视频评论 | `id` |
| `/countries/code/list` | 登录认证 | 国家编码列表 | — |
| `/daily_signin` | 工具与杂项 | 签到 | — |
| `/device/kickoff` | 设备管理 | 强制下线设备 | `key` `deviceKey` `captcha` |
| `/device/list` | 设备管理 | 获取在线设备列表 | — |
| `/deviceinfo/center/upload` | 设备管理 | 上报设备中心设备名称 | `deviceName` `name` |
| `/digitalAlbum/detail` | 数字专辑 | 数字专辑详情 | `id` |
| `/digitalAlbum/ordering` | 数字专辑 | 购买数字专辑 | `id` `payment` `quantity` |
| `/digitalAlbum/purchased` | 数字专辑 | 我的数字专辑 | — |
| `/digitalAlbum/sales` | 数字专辑 | 数字专辑销量 | `ids` |
| `/dislike/list` | 歌曲 | 获取不感兴趣歌曲列表 | — |
| `/dj/banner` | 电台 | 电台 banner | — |
| `/dj/category/excludehot` | 电台 | 电台 - 非热门类型 | — |
| `/dj/category/list` | 电台 | 电台 - 分类列表(新版) | — |
| `/dj/category/recommend` | 电台 | 电台 - 推荐类型 | — |
| `/dj/catelist` | 电台 | 电台 - 分类 | — |
| `/dj/detail` | 电台 | 电台 - 详情 | `rid` |
| `/dj/difm/all/style/channel` | 电台 | DIFM电台 - 分类 | `sources` |
| `/dj/difm/channel/subscribe` | 电台 | DIFM电台 - 收藏频道 | `id` |
| `/dj/difm/channel/unsubscribe` | 电台 | DIFM电台 - 取消收藏频道 | `id` |
| `/dj/difm/playing/tracks/list` | 电台 | DIFM电台 - 播放列表 | `source` `channelId` |
| `/dj/difm/subscribe/channels/get` | 电台 | DIFM电台 - 收藏列表 | `sources` |
| `/dj/hot` | 电台 | 热门电台 | — |
| `/dj/paygift` | 电台 | 电台 - 付费精选 | — |
| `/dj/personalize/recommend` | 电台 | 电台个性推荐 | — |
| `/dj/program` | 电台 | 电台 - 节目 | `rid` |
| `/dj/program/detail` | 电台 | 电台 - 节目详情 | `id` |
| `/dj/program/toplist` | 电台 | 电台 - 节目榜 | — |
| `/dj/program/toplist/hours` | 电台 | 电台 - 24 小时节目榜 | — |
| `/dj/radio/hot` | 电台 | 电台 - 类别热门电台 | — |
| `/dj/recommend` | 电台 | 电台 - 推荐 | — |
| `/dj/recommend/type` | 电台 | 电台 - 分类推荐 | `type` |
| `/dj/sub` | 电台 | 电台 - 订阅 | `rid` |
| `/dj/sublist` | 电台 | 电台的订阅列表 | — |
| `/dj/subscriber` | 电台 | 电台订阅者列表 | `id` |
| `/dj/today/perfered` | 电台 | 电台 - 今日优选 | — |
| `/dj/toplist` | 电台 | 电台 - 新晋电台榜/热门电台榜 | — |
| `/dj/toplist/hours` | 电台 | 电台 - 24 小时主播榜 | — |
| `/dj/toplist/newcomer` | 电台 | 电台 - 主播新人榜 | — |
| `/dj/toplist/pay` | 电台 | 电台 - 付费精品 | — |
| `/dj/toplist/popular` | 电台 | 电台 - 最热主播榜 | — |
| `/djRadio/top` | 排行榜 | 电台排行榜获取 | — |
| `/event` | 动态与话题 | 获取动态列表 | `pagesize` `lasttime` |
| `/event/del` | 动态与话题 | 删除用户动态 | `evId` |
| `/event/forward` | 动态与话题 | 转发用户动态 | `uid` `evId` `forwards` |
| `/event/privacy` | 动态与话题 | 修改动态可见权限 | `evId` `privacy` |
| `/event/search` | 动态与话题 | 动态搜索 | `keyword` |
| `/fans/group/detail` | 用户 | 获取乐迷团详情 | `groupId` |
| `/fans/group/feed/recommend` | 用户 | 获取乐迷团推荐笔记 | `fansGroupId` |
| `/fans/group/user/group/detail` | 用户 | 获取用户在乐迷团的详情 | `groupId` |
| `/fans/group/user/groups` | 用户 | 获取用户乐迷团列表 | — |
| `/fm_trash` | 歌曲 | 垃圾桶 | `id` |
| `/follow` | 用户 | 关注/取消关注用户 | `id` `t` |
| `/get/userids` | 用户 | 根据 nickname 获取 userid | `nicknames` |
| `/history/recommend/songs` | 听歌足迹与统计 | 获取历史日推可用日期列表 | — |
| `/history/recommend/songs/detail` | 听歌足迹与统计 | 获取历史日推详情数据 | `date` |
| `/homepage/block/page` | 推荐与发现 | 首页-发现 | — |
| `/homepage/dragon/ball` | 推荐与发现 | 首页-发现-圆形图标入口列表 | — |
| `/hot/topic` | 动态与话题 | 获取热门话题 | — |
| `/hug/comment` | 评论 | 抱一抱评论 | `uid` `cid` `sid` |
| `/inner/version` | 工具与杂项 | 内部版本接口 | — |
| `/lbs/city/code` | 工具与杂项 | 多级行政区划数据 | — |
| `/like` | 歌曲 | 喜欢音乐 | `id` |
| `/like/v1` | 歌曲 | 喜欢音乐 - 新版 | `id` |
| `/likelist` | 歌曲 | 喜欢音乐列表 | `uid` |
| `/listen/data/realtime/report` | 听歌足迹与统计 | 听歌足迹 - 本周/本月收听时长 | `type` |
| `/listen/data/report` | 听歌足迹与统计 | 听歌足迹 - 周/月/年收听报告 | `type` |
| `/listen/data/song/play/rank` | 听歌足迹与统计 | 听歌足迹 - 歌曲播放排行 | `type` |
| `/listen/data/today/song` | 听歌足迹与统计 | 听歌足迹 - 今日收听 | — |
| `/listen/data/total` | 听歌足迹与统计 | 听歌足迹 - 总收听时长 | — |
| `/listen/data/year/report` | 听歌足迹与统计 | 听歌足迹 - 年度听歌足迹 | — |
| `/login` | 登录认证 | 邮箱登录 | `email` `password` |
| `/login/cellphone` | 登录认证 | 手机登录 | `phone` `password` |
| `/login/qr/check` | 登录认证 | 二维码登录 - 二维码检测扫码状态接口 | `key` |
| `/login/qr/create` | 登录认证 | 二维码登录 - 二维码生成接口 | `key` |
| `/login/qr/key` | 登录认证 | 二维码登录 - 二维码 key 生成接口 | — |
| `/login/refresh` | 登录认证 | 刷新登录 | — |
| `/login/status` | 登录认证 | 登录状态 | — |
| `/logout` | 登录认证 | 退出登录 | — |
| `/lyric` | 歌曲 | 获取歌词 | `id` |
| `/lyric/new` | 歌曲 | 获取逐字歌词 | `id` |
| `/middle/play/do/lottery` | 云小编 | 云小编 - 每日抽奖 | — |
| `/middle/play/lottery/remain/chance` | 云小编 | 云小编 - 剩余抽奖次数 | — |
| `/mlog/music/rcmd` | MV与视频 | 歌曲相关视频 | `songid` |
| `/mlog/mycollect` | 播客 | 我收藏的播客(按时间分页) | — |
| `/mlog/to/video` | MV与视频 | 将 mlog id 转为视频 id | `id` |
| `/mlog/url` | MV与视频 | 获取 mlog 播放地址 | `id` |
| `/msg/comments` | 私信与通知 | 通知 - 评论 | `uid` |
| `/msg/forwards` | 私信与通知 | 通知 - @我 | — |
| `/msg/notices` | 私信与通知 | 通知 - 通知 | — |
| `/msg/private` | 私信与通知 | 通知 - 私信 | — |
| `/msg/private/history` | 私信与通知 | 私信内容 | `uid` |
| `/msg/recentcontact` | 私信与通知 | 最近联系人 | — |
| `/music/first/listen/info` | 听歌足迹与统计 | 回忆坐标 | `id` |
| `/musician/cloudbean` | 音乐人 | 账号云豆数 | — |
| `/musician/cloudbean/obtain` | 音乐人 | 领取云豆 | `id` `period` |
| `/musician/data/overview` | 音乐人 | 音乐人数据概况 | — |
| `/musician/play/trend` | 音乐人 | 音乐人播放趋势 | `startTime` `endTime` |
| `/musician/sign` | 音乐人 | 音乐人签到 | — |
| `/musician/tasks` | 音乐人 | 音乐人任务 | — |
| `/musician/tasks/new` | 音乐人 | 音乐人任务(新) | — |
| `/musician/vip/tasks` | 音乐人 | 音乐人黑胶会员任务 | — |
| `/mv/all` | MV与视频 | 全部 mv | — |
| `/mv/detail` | MV与视频 | 获取 mv 数据 | `mvid` |
| `/mv/detail/info` | MV与视频 | 获取 mv 点赞转发评论数数据 | `mvid` |
| `/mv/exclusive/rcmd` | MV与视频 | 网易出品 mv | — |
| `/mv/first` | MV与视频 | 最新 mv | — |
| `/mv/sub` | MV与视频 | 收藏/取消收藏 MV | `mvid` `t` |
| `/mv/sublist` | MV与视频 | 收藏的 MV 列表 | — |
| `/mv/url` | MV与视频 | mv 地址 | `id` |
| `/nickname/check` | 登录认证 | 重复昵称检测 | `nickname` |
| `/personal_fm` | 歌曲 | 私人 FM | — |
| `/personal/fm/mode` | 歌曲 | 私人 FM 模式选择 | `mode` |
| `/personalized` | 推荐与发现 | 推荐歌单 | — |
| `/personalized/djprogram` | 电台 | 推荐电台 | — |
| `/personalized/mv` | 推荐与发现 | 推荐 mv | — |
| `/personalized/newsong` | 推荐与发现 | 推荐新音乐 | — |
| `/personalized/privatecontent` | 推荐与发现 | 独家放送(入口列表) | — |
| `/personalized/privatecontent/list` | 推荐与发现 | 独家放送列表 | — |
| `/pl/count` | 私信与通知 | 私信和通知接口 | — |
| `/playlist/catlist` | 歌单 | 歌单分类 | — |
| `/playlist/cover/update` | 歌单 | 歌单封面上传 | `id` `imgFile` |
| `/playlist/create` | 歌单 | 新建歌单 | `name` |
| `/playlist/delete` | 歌单 | 删除歌单 | `id` |
| `/playlist/desc/update` | 歌单 | 更新歌单描述 | — |
| `/playlist/detail` | 歌单 | 获取歌单详情 | `id` |
| `/playlist/detail/dynamic` | 歌单 | 歌单详情动态 | `id` |
| `/playlist/detail/rcmd/get` | 歌单 | 相关歌单推荐 | `id` |
| `/playlist/highquality/tags` | 歌单 | 精品歌单标签列表 | — |
| `/playlist/hot` | 歌单 | 热门歌单分类 | — |
| `/playlist/import/name/task/create` | 歌单 | 歌单导入 - 元数据/文字/链接导入 | — |
| `/playlist/import/task/status` | 歌单 | 歌单导入 - 任务状态 | `id` |
| `/playlist/mylike` | 歌单 | 获取点赞过的视频 | — |
| `/playlist/name/update` | 歌单 | 更新歌单名 | — |
| `/playlist/order/update` | 歌单 | 调整歌单顺序 | `ids` |
| `/playlist/privacy` | 歌单 | 公开隐私歌单 | `id` |
| `/playlist/subscribe` | 歌单 | 收藏/取消收藏歌单 | `t` `id` |
| `/playlist/subscribers` | 歌单 | 歌单收藏者 | `id` |
| `/playlist/tags/update` | 歌单 | 更新歌单标签 | — |
| `/playlist/track/add` | 歌单 | 收藏视频到视频歌单 | `pid` `ids` |
| `/playlist/track/all` | 歌单 | 获取歌单所有歌曲 | `id` |
| `/playlist/track/delete` | 歌单 | 删除视频歌单里的视频 | `pid` `ids` |
| `/playlist/tracks` | 歌单 | 对歌单添加或删除歌曲 | `op` `pid` `tracks` |
| `/playlist/update` | 歌单 | 更新歌单 | — |
| `/playlist/update/playcount` | 歌单 | 歌单更新播放量 | `id` |
| `/playlist/video/recent` | 歌单 | 最近播放的视频 | — |
| `/playmode/intelligence/list` | 歌单 | 心动模式/智能播放 | `id` `pid` |
| `/program/recommend` | 电台 | 推荐节目 | — |
| `/radio/sport/get` | 工具与杂项 | 跑步漫游 | `bpm` |
| `/rebind` | 登录认证 | 更换绑定手机 | `oldcaptcha` `captcha` `phone` `ctcode` |
| `/recent/listen/list` | 听歌足迹与统计 | 最近听歌列表 | — |
| `/recommend/category/config` | 推荐与发现 | 设置每日指定风格歌曲推荐的风格 | `tags` `category` |
| `/recommend/category/configs` | 推荐与发现 | 获取每日指定风格歌曲推荐的风格列表 | — |
| `/recommend/category/songs` | 推荐与发现 | 每日指定风格歌曲推荐 | — |
| `/recommend/resource` | 推荐与发现 | 获取每日推荐歌单 | — |
| `/recommend/songs` | 歌曲 | 获取每日推荐歌曲 | — |
| `/recommend/songs/dislike` | 歌曲 | 每日推荐歌曲-不感兴趣 | `id` |
| `/recommend/songs/v1` | 歌曲 | 获取每日推荐歌曲 - v1 | — |
| `/record/recent/album` | 听歌足迹与统计 | 最近播放-专辑 | — |
| `/record/recent/dj` | 播客 | 最近播放-播客 | — |
| `/record/recent/playlist` | 听歌足迹与统计 | 最近播放-歌单 | — |
| `/record/recent/song` | 听歌足迹与统计 | 最近播放-歌曲 | — |
| `/record/recent/video` | 听歌足迹与统计 | 最近播放-视频 | — |
| `/record/recent/voice` | 听歌足迹与统计 | 最近播放-声音 | — |
| `/register/anonimous` | 登录认证 | 游客登录 | — |
| `/register/cellphone` | 登录认证 | 注册(修改密码) | `captcha` `phone` `password` `nickname` |
| `/related/allvideo` | MV与视频 | 相关视频 | `id` |
| `/related/playlist` | 歌单 | 相关歌单 | — |
| `/relay/play/state/submit` | 工具与杂项 | 提交歌曲播放状态 | `id` |
| `/rep/ugc/activity/collect` | 云小编 | 云小编 - 领取任务积分 | — |
| `/rep/ugc/activity/get` | 云小编 | 云小编 - 活动信息 | — |
| `/rep/ugc/user/collect-vip` | 云小编 | 云小编 - 领取一日会员 | — |
| `/rep/ugc/user/get` | 云小编 | 云小编 - 获取用户详情 | — |
| `/rep/ugc/user/sign` | 云小编 | 云小编 - 每日签到 | — |
| `/rep/ugc/user/vip` | 云小编 | 云小编 - 查询会员任务状态 | — |
| `/resource/like` | 工具与杂项 | 资源点赞( MV,电台,视频) | `type` `t` `id` |
| `/sati/resource/list` | 助眠解压 | 助眠解压 - 获取标签下资源列表 | `tag` |
| `/sati/resource/list/more` | 助眠解压 | 助眠解压 - 查看同类推荐 | `id` |
| `/sati/resource/sub` | 助眠解压 | 助眠解压 - 收藏 | `id` |
| `/sati/resource/sub/list` | 助眠解压 | 助眠解压 - 收藏列表 | — |
| `/sati/tag/list` | 助眠解压 | 助眠解压 - 标签列表 | — |
| `/sati/timescene/resources/get` | 助眠解压 | 助眠解压 - 特定时间场景下的推荐资源 | — |
| `/scrobble` | 歌曲 | 听歌打卡 | `id` |
| `/scrobble/v1` | 歌曲 | 听歌打卡 V2 (NCBL 加密版) | `id` |
| `/search` | 搜索 | 搜索 | `keywords` |
| `/search/default` | 搜索 | 默认搜索关键词 | — |
| `/search/hot` | 搜索 | 热搜列表(简略) | — |
| `/search/hot/detail` | 搜索 | 热搜列表(详细) | — |
| `/search/lyric` | 搜索 | 按歌词搜索 | `keyword` |
| `/search/match` | 搜索 | 本地歌曲文件匹配网易云歌曲信息 | `title` `album` `artist` `duration` `md5` |
| `/search/multimatch` | 搜索 | 搜索多重匹配 | `keywords` |
| `/search/song/list/page` | 搜索 | 新版单曲搜索（分页） | `keyword` |
| `/search/suggest` | 搜索 | 搜索建议 | `keywords` |
| `/search/suggest/mobile` | 搜索 | 搜索联想词（App 移动端版） | `keyword` |
| `/search/suggest/pc` | 搜索 | 搜索建议 - PC端 | `keyword` |
| `/send/album` | 私信与通知 | 发送私信(带专辑) | `user_ids` `id` `msg` |
| `/send/playlist` | 私信与通知 | 发送私信(带歌单) | `user_ids` `msg` |
| `/send/song` | 私信与通知 | 发送私信(带歌曲) | `user_ids` `id` `msg` |
| `/send/text` | 私信与通知 | 发送私信 | `user_ids` `msg` |
| `/setting` | 工具与杂项 | 设置 | — |
| `/share/resource` | 动态与话题 | 分享文本、歌曲、歌单、mv、电台、电台节目到动态 | `id` |
| `/sheet/list` | 工具与杂项 | 乐谱列表 | `id` |
| `/sheet/preview` | 工具与杂项 | 乐谱内容 | `id` |
| `/sign/happy/info` | 工具与杂项 | 乐签信息 | — |
| `/signin/progress` | 工具与杂项 | 签到进度 | — |
| `/simi/artist` | 歌手 | 获取相似歌手 | `id` |
| `/simi/mv` | MV与视频 | 相似 mv | `mvid` |
| `/simi/playlist` | 歌单 | 获取相似歌单 | `id` |
| `/simi/song` | 推荐与发现 | 获取相似音乐 | `id` |
| `/simi/user` | 推荐与发现 | 获取最近 5 个听了这首歌的用户 | `id` |
| `/song/chorus` | 歌曲 | 副歌时间 | `id` |
| `/song/cloud/download` | 云盘 | 直接获取云盘歌曲下载链接 | `id` |
| `/song/copyright/rcmd` | 歌曲 | 灰色歌曲的其他版本推荐 | `songid` |
| `/song/creators` | 歌曲 | 歌曲创作者信息 | `id` |
| `/song/detail` | 歌曲 | 获取歌曲详情 | `ids` |
| `/song/downlist` | VIP与会员 | 会员下载歌曲记录 | — |
| `/song/download/url` | 歌曲 | 获取客户端歌曲下载 url | `id` |
| `/song/download/url/v1` | 歌曲 | 获取客户端歌曲下载链接 - 新版 | `id` `level` |
| `/song/dynamic/cover` | 歌曲 | 歌曲动态封面 | `id` |
| `/song/like` | 歌曲 | 喜欢歌曲 - 新版 | `id` `uid` `like` |
| `/song/like/check` | 歌曲 | 歌曲是否喜爱 | `ids` |
| `/song/lyrics/mark` | 歌曲 | 歌词摘录 - 歌词摘录信息 | `id` |
| `/song/lyrics/mark/add` | 歌曲 | 歌词摘录 - 添加/修改摘录歌词 | `id` `data` |
| `/song/lyrics/mark/del` | 歌曲 | 歌词摘录 - 删除摘录歌词 | `id` |
| `/song/lyrics/mark/user/page` | 歌曲 | 歌词摘录 - 我的歌词本 | — |
| `/song/monthdownlist` | VIP与会员 | 会员本月下载歌曲记录 | — |
| `/song/music/detail` | 歌曲 | 歌曲音质详情 | `id` |
| `/song/order/update` | 歌曲 | 调整歌曲顺序 | `pid` `ids` |
| `/song/purchased` | VIP与会员 | 已购单曲 | — |
| `/song/red/count` | 歌曲 | 歌曲红心数量 | `id` |
| `/song/simi/get` | 歌曲 | 插播相似歌曲 | `id` |
| `/song/singledownlist` | VIP与会员 | 已购买单曲 | — |
| `/song/url` | 歌曲 | 获取音乐 url | `id` |
| `/song/url/match` | 歌曲 | 直接获取灰色歌曲链接 | `id` |
| `/song/url/v1` | 歌曲 | 获取音乐 url - 新版 | `id` `level` `unblock` |
| `/song/url/v1/302` | 歌曲 | 302到音乐 url - 新版 | `id` `level` `unblock` |
| `/song/wiki/info` | 歌曲 | 音乐百科 | `id` |
| `/song/wiki/summary` | 歌曲 | 音乐百科 - 简要信息 | `id` |
| `/starpick/comments/summary` | 评论 | 云村星评馆 - 简要评论 | — |
| `/style/album` | 曲风 | 曲风-专辑 | `tagId` |
| `/style/artist` | 曲风 | 曲风-歌手 | `tagId` |
| `/style/detail` | 曲风 | 曲风详情 | `tagId` |
| `/style/list` | 曲风 | 曲风列表 | — |
| `/style/playlist` | 曲风 | 曲风-歌单 | `tagId` |
| `/style/preference` | 曲风 | 曲风偏好 | — |
| `/style/song` | 曲风 | 曲风-歌曲 | `tagId` |
| `/summary/annual` | 听歌足迹与统计 | 年度听歌报告 | `year` |
| `/thinktank/audit/resource/detail` | 云小编 | 云小编 - 获取任务 | — |
| `/thinktank/audit/resource/update` | 云小编 | 云小编 - 提交任务 | `taskId` `judgement` |
| `/top/album` | 推荐与发现 | 新碟上架 | — |
| `/top/artists` | 排行榜 | 热门歌手 | — |
| `/top/list` | 排行榜 | 排行榜详情 | — |
| `/top/mv` | 排行榜 | mv 排行 | — |
| `/top/playlist` | 歌单 | 歌单 ( 网友精选碟 ) | — |
| `/top/playlist/highquality` | 歌单 | 获取精品歌单 | — |
| `/top/song` | 推荐与发现 | 新歌速递 | `type` |
| `/topic/detail` | 动态与话题 | 获取话题详情 | — |
| `/topic/detail/event/hot` | 动态与话题 | 获取话题详情热门动态 | — |
| `/topic/sublist` | 动态与话题 | 收藏的专栏 | — |
| `/toplist` | 排行榜 | 所有榜单 | — |
| `/toplist/artist` | 排行榜 | 歌手榜 | — |
| `/toplist/detail` | 排行榜 | 所有榜单内容摘要 | — |
| `/ugc/album/get` | 音乐百科(UGC) | 专辑简要百科信息 | `id` |
| `/ugc/artist/get` | 音乐百科(UGC) | 歌手简要百科信息 | `id` |
| `/ugc/artist/search` | 音乐百科(UGC) | 搜索歌手 | `keyword` |
| `/ugc/detail` | 音乐百科(UGC) | 用户贡献内容 | `type` |
| `/ugc/mv/get` | 音乐百科(UGC) | mv 简要百科信息 | `id` |
| `/ugc/song/get` | 音乐百科(UGC) | 歌曲简要百科信息 | `id` |
| `/ugc/user/devote` | 音乐百科(UGC) | 用户贡献条目、积分、云贝数量 | — |
| `/user/account` | 用户 | 获取账号信息 | — |
| `/user/audio` | 用户 | 用户电台 | `uid` |
| `/user/binding` | 用户 | 获取用户绑定信息 | `uid` |
| `/user/cloud` | 云盘 | 云盘 | — |
| `/user/cloud/del` | 云盘 | 云盘歌曲删除 | `id` |
| `/user/cloud/detail` | 云盘 | 云盘数据详情 | `id` |
| `/user/comment/history` | 用户 | 获取用户历史评论 | `uid` |
| `/user/detail` | 用户 | 获取用户详情 | `uid` |
| `/user/dj` | 用户 | 获取用户电台 | `uid` |
| `/user/event` | 用户 | 获取用户动态 | `uid` |
| `/user/event/all` | 用户 | 获取当前登录用户的全部可枚举动态 | — |
| `/user/follow/mixed` | 用户 | 当前账号关注的用户/歌手 | — |
| `/user/followeds` | 用户 | 获取用户粉丝列表 | `uid` |
| `/user/follows` | 用户 | 获取用户关注列表 | `uid` |
| `/user/level` | 用户 | 获取用户等级信息 | — |
| `/user/medal` | 用户 | 用户徽章 | `uid` |
| `/user/mutualfollow/get` | 用户 | 用户是否互相关注 | `uid` |
| `/user/playlist` | 用户 | 获取用户歌单 | `uid` |
| `/user/playlist/collect` | 用户 | 用户的收藏歌单列表 | `uid` |
| `/user/playlist/create` | 用户 | 用户的创建歌单列表 | `uid` |
| `/user/record` | 用户 | 获取用户播放记录 | `uid` |
| `/user/replacephone` | 用户 | 用户绑定手机 | `phone` `oldcaptcha` `captcha` |
| `/user/social/status` | 用户 | 用户状态 | `uid` |
| `/user/social/status/edit` | 用户 | 用户状态 - 编辑 | — |
| `/user/social/status/rcmd` | 用户 | 用户状态 - 相同状态的用户 | — |
| `/user/social/status/support` | 用户 | 用户状态 - 支持设置的状态 | — |
| `/user/subcount` | 用户 | 获取用户信息 , 歌单，收藏，mv, dj 数量 | — |
| `/user/update` | 用户 | 更新用户信息 | — |
| `/verify/getQr` | 工具与杂项 | 验证接口-二维码生成 | `vid` `type` `token` `evid` `sign` |
| `/verify/qrcodestatus` | 工具与杂项 | 验证接口-二维码检测 | `qr` |
| `/video/category/list` | MV与视频 | 获取视频分类列表 | — |
| `/video/detail` | MV与视频 | 视频详情 | `id` |
| `/video/detail/info` | MV与视频 | 获取视频点赞转发评论数数据 | `vid` |
| `/video/group` | MV与视频 | 获取视频标签/分类下的视频 | `id` |
| `/video/group/list` | MV与视频 | 获取视频标签列表 | — |
| `/video/sub` | MV与视频 | 收藏视频 | `id` `t` |
| `/video/timeline/all` | MV与视频 | 获取全部视频列表 | — |
| `/video/timeline/recommend` | MV与视频 | 获取推荐视频 | — |
| `/video/url` | MV与视频 | 获取视频播放地址 | `id` |
| `/vip/growthpoint` | VIP与会员 | vip 成长值 | — |
| `/vip/growthpoint/details` | VIP与会员 | vip 成长值获取记录 | — |
| `/vip/growthpoint/get` | VIP与会员 | 领取 vip 成长值 | `ids` |
| `/vip/growthpoint/getall` | VIP与会员 | 一键领取所有 vip 成长值 | — |
| `/vip/info` | VIP与会员 | 获取 VIP 信息 | — |
| `/vip/info/v2` | VIP与会员 | 获取 VIP 信息(app 端) | — |
| `/vip/sign` | VIP与会员 | 黑胶乐签打卡 | — |
| `/vip/sign/detail` | VIP与会员 | 黑胶乐签详情 | `timestamp` |
| `/vip/sign/history` | VIP与会员 | 黑胶乐签历史 | — |
| `/vip/sign/info` | VIP与会员 | 黑胶乐签未来打卡信息 | — |
| `/vip/task/v1` | VIP与会员 | 会员任务 - 新版 | — |
| `/vip/tasks` | VIP与会员 | vip 任务 | — |
| `/vip/timemachine` | VIP与会员 | 黑胶时光机 | — |
| `/voice/delete` | 播客 | 播客删除 | `ids` |
| `/voice/detail` | 播客 | 播客声音详情 | `id` |
| `/voice/lyric` | 播客 | 获取声音歌词 | `id` |
| `/voice/upload` | 播客 | 播客上传声音 | `songFile` `voiceListId` `categoryId` `secondCategoryId` `description` |
| `/voicelist/detail` | 播客 | 播客列表详情 | `id` |
| `/voicelist/list` | 播客 | 播客声音列表 | `voiceListId` |
| `/voicelist/list/search` | 播客 | 播客声音搜索 | — |
| `/voicelist/my/created` | 播客 | 我创建的播客声音 | — |
| `/voicelist/search` | 播客 | 播客列表 | `keyword` |
| `/voicelist/trans` | 播客 | 播客声音排序 | `limit` `offset` `position` `programId` `radioId` |
| `/yunbei` | 云贝 | 云贝 | — |
| `/yunbei/info` | 云贝 | 云贝账户信息 | — |
| `/yunbei/rcmd/song` | 云贝 | 云贝推歌 | `id` |
| `/yunbei/rcmd/song/history` | 云贝 | 云贝推歌历史记录 | — |
| `/yunbei/sign` | 云贝 | 云贝签到 | — |
| `/yunbei/task/finish` | 云贝 | 云贝完成任务 | `userTaskId` |
| `/yunbei/task/finish/v1` | 云贝 | 云贝广告任务 - 完成任务领取云贝 | — |
| `/yunbei/task/list/v1` | 云贝 | 云贝广告任务 - 今日任务状态 | — |
| `/yunbei/task/recommend/song` | 云贝 | 云贝广告任务 - 获取推荐歌曲 | — |
| `/yunbei/tasks` | 云贝 | 云贝所有任务 | — |
| `/yunbei/tasks/expense` | 云贝 | 云贝支出 | — |
| `/yunbei/tasks/receipt` | 云贝 | 云贝收入 | — |
| `/yunbei/tasks/todo` | 云贝 | 云贝 todo 任务 | — |
| `/yunbei/today` | 云贝 | 云贝今日签到信息 | — |

---

说明：本文件与 `api-catalog.json` 均由上述文档 Markdown 自动解析生成；`params` 的 `default` 为从文档描述中提取的默认值（提取不到为 `null`）。仅收录文档中明确出现的端点，未做任何臆测补全。
