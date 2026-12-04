/**
 * 声屿 Cloudflare Worker
 * - /api/* 由 Worker 处理，其他请求交给静态资源
 * - 所有网易云能力通过 NETEASE_API_BASE 调用 NeteaseCloudMusicApi
 */

const SESSION_COOKIE = "sy_cf_session";
const SESSION_MAX_AGE = 30 * 24 * 60 * 60;
const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
  "(KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36";

const LEVELS = {
  standard: { label: "标准", br: 128000, rank: 1 },
  higher: { label: "较高", br: 192000, rank: 2 },
  exhigh: { label: "极高", br: 320000, rank: 3 },
  lossless: { label: "无损", br: 999000, rank: 4 },
  hires: { label: "Hi-Res", br: 1900000, rank: 5 }
};

const PARSE_LEVELS = [
  { key: "jymaster", label: "超清母带", expected: "母带级 · FLAC", legacyBr: 0 },
  { key: "hires", label: "Hi-Res 无损", expected: "高解析度 · FLAC", legacyBr: 999000 },
  { key: "lossless", label: "无损音质", expected: "CD 级 · FLAC", legacyBr: 999000 },
  { key: "sky", label: "空间音频", expected: "空间声场", legacyBr: 0 },
  { key: "jyeffect", label: "沉浸环绕声", expected: "环绕声场", legacyBr: 0 },
  { key: "exhigh", label: "极高音质", expected: "320 kbps · MP3", legacyBr: 320000 },
  { key: "higher", label: "较高音质", expected: "192 kbps · MP3", legacyBr: 192000 },
  { key: "standard", label: "标准音质", expected: "128 kbps · MP3", legacyBr: 128000 }
];

class HttpError extends Error {
  constructor(message, status = 502, code = "API_ERROR") {
    super(message);
    this.name = "HttpError";
    this.status = status;
    this.code = code;
  }
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders
    }
  });
}

function jsonError(error) {
  const status =
    Number.isInteger(error?.status) && error.status >= 400
      ? error.status
      : 502;
  return json(
    {
      ok: false,
      error: error?.message || "服务暂时不可用",
      code: error?.code || "API_ERROR"
    },
    status
  );
}

function ensureMethod(request, method) {
  if (request.method !== method) {
    throw new HttpError(`只支持 ${method} 请求`, 405, "METHOD_NOT_ALLOWED");
  }
}

async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

function apiBase(env) {
  const base = String(env?.NETEASE_API_BASE || "")
    .trim()
    .replace(/\/+$/, "");
  if (!base) {
    throw new HttpError(
      "未配置 NETEASE_API_BASE，请先在 Worker 环境变量中填写 NeteaseCloudMusicApi 地址",
      503,
      "API_NOT_CONFIGURED"
    );
  }
  return base;
}

async function api(env, path, params = {}, options = {}) {
  const base = apiBase(env);
  const url = new URL(`${base}${path.startsWith("/") ? path : `/${path}`}`);
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    url.searchParams.set(key, String(value));
  }

  const headers = {
    Accept: "application/json, text/plain, */*",
    "User-Agent": USER_AGENT
  };
  if (options.cookie) headers.Cookie = options.cookie;

  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    Number(options.timeout || 8000)
  );

  let response;
  try {
    response = await fetch(url, {
      method: options.method || "GET",
      headers,
      redirect: "follow",
      signal: controller.signal
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new HttpError("网易云 API 响应超时", 504, "API_TIMEOUT");
    }
    throw new HttpError(
      `无法连接 NETEASE_API_BASE：${error?.message || "网络错误"}`,
      502,
      "API_NETWORK"
    );
  } finally {
    clearTimeout(timeout);
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new HttpError(
      "NETEASE_API_BASE 返回了非 JSON 数据，请检查地址是否正确",
      502,
      "API_BAD_RESPONSE"
    );
  }

  if (!response.ok) {
    throw new HttpError(
      data?.message ||
        data?.msg ||
        `网易云 API 返回 HTTP ${response.status}`,
      502,
      "API_HTTP"
    );
  }

  const accepted = new Set([
    200,
    ...(Array.isArray(options.acceptCodes) ? options.acceptCodes : [])
  ]);
  if (data?.code && !accepted.has(Number(data.code))) {
    throw new HttpError(
      data.message || data.msg || `网易云 API 错误（${data.code}）`,
      502,
      "API_UPSTREAM"
    );
  }

  return data;
}

/* ---------------- multipart / cloud ---------------- */

async function apiMultipart(env, path, formData, cookie, timeout = 60000) {
  const base = apiBase(env);
  const url = new URL(`${base}${path.startsWith("/") ? path : `/${path}`}`);
  if (cookie) url.searchParams.set("cookie", cookie);
  const headers = {
    Accept: "application/json, text/plain, */*",
    "User-Agent": USER_AGENT
  };
  if (cookie) headers.Cookie = cookie;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  let response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers,
      body: formData,
      redirect: "follow",
      signal: controller.signal
    });
  } catch (error) {
    if (error?.name === "AbortError") {
      throw new HttpError("云盘上传超时", 504, "UPLOAD_TIMEOUT");
    }
    throw new HttpError("云盘上传连接失败", 502, "UPLOAD_NETWORK");
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new HttpError("云盘接口返回了非 JSON 数据", 502, "UPLOAD_BAD_RESPONSE");
  }
  if (!response.ok) {
    throw new HttpError(data?.message || `云盘接口 HTTP ${response.status}`, 502, "UPLOAD_HTTP");
  }
  if (data?.code && ![200, 201].includes(Number(data.code))) {
    throw new HttpError(data.message || data.msg || `云盘接口错误（${data.code}）`, 502, "UPLOAD_UPSTREAM");
  }
  return data;
}

/* ---------------- session ---------------- */

function parseCookies(header) {
  const result = {};
  if (!header) return result;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (key) result[key] = value;
  }
  return result;
}

function bytesToBinary(bytes) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return binary;
}

function encodeBase64Url(value) {
  const bytes = new TextEncoder().encode(value);
  return btoa(bytesToBinary(bytes))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function decodeBase64Url(value) {
  const padded =
    value.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (value.length % 4)) % 4);
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

function cleanNeteaseCookie(raw) {
  if (Array.isArray(raw)) raw = raw.join("; ");
  let text = String(raw || "").trim();
  if (!text) return "";

  text = text.replace(/^cookie:\s*/i, "");
  if (!/MUSIC_U=/.test(text) && /%3D|%3B/i.test(text)) {
    try {
      text = decodeURIComponent(text);
    } catch {
      /* keep */
    }
  }

  const pairs = [];
  const seen = new Set();
  const skipped = new Set([
    "path",
    "domain",
    "expires",
    "max-age",
    "samesite",
    "secure",
    "httponly",
    "priority"
  ]);

  for (const part of text.split(/;\s*/)) {
    const index = part.indexOf("=");
    if (index <= 0) continue;
    const key = part.slice(0, index).trim();
    const value = part.slice(index + 1).trim();
    if (!key || skipped.has(key.toLowerCase())) continue;
    if (!/^[!#$%&'*+\-.^_`|~0-9A-Za-z]+$/.test(key)) continue;
    if (/[\r\n]/.test(value)) continue;
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push(`${key}=${value}`);
  }

  let cookie = pairs.join("; ");
  if (new TextEncoder().encode(cookie).length > 2800) {
    const allowed = new Set([
      "MUSIC_U",
      "__csrf",
      "NMTID",
      "MUSIC_A",
      "_ntes_nuid",
      "_ntes_nnid",
      "WNMCID",
      "os",
      "appver"
    ]);
    cookie = pairs
      .filter((pair) => allowed.has(pair.slice(0, pair.indexOf("="))))
      .join("; ");
  }
  return cookie;
}

function hasMusicU(cookie) {
  return /(?:^|;\s*)MUSIC_U=/.test(cookie || "");
}

function readSession(request) {
  const cookies = parseCookies(request.headers.get("Cookie"));
  const encoded = cookies[SESSION_COOKIE];
  if (!encoded) return { cookie: "", profile: null };
  try {
    const decoded = decodeBase64Url(encoded);
    if (decoded.startsWith("{")) {
      const parsed = JSON.parse(decoded);
      return {
        cookie: String(parsed?.cookie || ""),
        profile: parsed?.profile || null
      };
    }
    return { cookie: decoded, profile: null };
  } catch {
    return { cookie: "", profile: null };
  }
}

function getSessionCookie(request) {
  return readSession(request).cookie;
}

function getSessionProfile(request) {
  return readSession(request).profile;
}

function sessionCookie(request, neteaseCookie, remember = true, profile = null) {
  const encoded = encodeBase64Url(
    profile
      ? JSON.stringify({ cookie: neteaseCookie, profile })
      : neteaseCookie
  );
  const secure = new URL(request.url).protocol === "https:";
  return [
    `${SESSION_COOKIE}=${encoded}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    ...(remember ? [`Max-Age=${SESSION_MAX_AGE}`] : []),
    ...(secure ? ["Secure"] : [])
  ].join("; ");
}

function clearSessionCookie(request) {
  const secure = new URL(request.url).protocol === "https:";
  return [
    `${SESSION_COOKIE}=`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    "Max-Age=0",
    ...(secure ? ["Secure"] : [])
  ].join("; ");
}

/* ---------------- normalizers ---------------- */

function httpsUrl(value) {
  if (!value || typeof value !== "string") return "";
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return "";
    url.protocol = "https:";
    return url.href;
  } catch {
    return "";
  }
}

function normalizeLevel(value, fallback = "exhigh") {
  return LEVELS[value] ? value : fallback;
}

function levelFromBr(bitrate) {
  const br = Number(bitrate || 0);
  if (br >= 1900000) return "hires";
  if (br >= 999000) return "lossless";
  if (br >= 320000) return "exhigh";
  if (br >= 192000) return "higher";
  if (br > 0) return "standard";
  return "";
}

function detectMaxLevel(song) {
  const privilege = song?.privilege || {};
  const direct = privilege.playMaxBrLevel || privilege.maxBrLevel;
  if (LEVELS[direct]) return direct;

  const fromBr = levelFromBr(
    privilege.playMaxbr || privilege.maxbr || song?.h?.br || 0
  );
  if (fromBr) return fromBr;

  if (song?.hrMusic || song?.hr) return "hires";
  if (song?.sqMusic || song?.sq) return "lossless";
  if (song?.hMusic || song?.h) return "exhigh";
  if (song?.mMusic || song?.m) return "higher";
  if (song?.lMusic || song?.l || song?.bMusic) return "standard";
  return "";
}

function normalizeSong(input) {
  const song = input?.song || input || {};
  const album = song.al || song.album || {};
  const artists = (song.ar || song.artists || [])
    .map((artist) => artist?.name)
    .filter(Boolean);

  return {
    id: String(song.id || ""),
    name: song.name || "未知歌曲",
    artists,
    artistText: artists.join(" / ") || "未知歌手",
    album: album.name || "",
    albumId: String(album.id || ""),
    cover: httpsUrl(album.picUrl || song.picUrl || input?.picUrl || ""),
    duration: Number(song.dt || song.duration || 0),
    fee: Number(song.fee || 0),
    maxLevel: detectMaxLevel(song),
    mvid: Number(song.mvid || song.mv || 0)
  };
}

function normalizeCloudSong(input) {
  const item = input || {};
  const simple = item.simpleSong || item.song || {};
  const song = normalizeSong(simple);
  const artists =
    song.artists.length ? song.artists : String(item.artist || "").split("/").map((v) => v.trim()).filter(Boolean);
  return {
    ...song,
    id: String(item.songId || item.id || song.id || ""),
    cloudId: String(item.songId || item.id || song.id || ""),
    name: item.songName || item.fileName || song.name,
    artists,
    artistText: artists.join(" / ") || "未知歌手",
    album:
      typeof item.album === "string"
        ? item.album
        : item.album?.name || song.album || "云盘",
    cover: httpsUrl(item.album?.picUrl || item.cover || item.picUrl || song.cover),
    duration: Number(item.duration || song.duration || 0),
    fileSize: Number(item.fileSize || item.size || 0),
    fileName: String(item.fileName || ""),
    md5: String(item.md5 || ""),
    addTime: Number(item.addTime || 0),
    cloud: true,
    matched: Boolean(item.songId && !item.noMatch)
  };
}

function normalizePlaylist(input) {  const playlist = input || {};
  const creator = playlist.creator || {};
  return {
    id: String(playlist.id || ""),
    name: playlist.name || "未命名歌单",
    cover: httpsUrl(
      playlist.coverImgUrl || playlist.picUrl || playlist.coverUrl || ""
    ),
    creator: creator.nickname || creator.name || "网易云音乐",
    creatorId: String(creator.userId || creator.id || ""),
    playCount: Number(playlist.playCount || 0),
    trackCount: Number(playlist.trackCount || 0),
    description: String(playlist.description || ""),
    specialType: Number(playlist.specialType || 0),
    updateFrequency: String(playlist.updateFrequency || ""),
    subscribed: Boolean(playlist.subscribed)
  };
}

function normalizeArtist(input) {
  const artist = input?.artist || input || {};
  return {
    id: String(artist.id || ""),
    name: artist.name || "未知歌手",
    cover: httpsUrl(
      artist.picUrl ||
        artist.img1v1Url ||
        artist.cover ||
        artist.avatar ||
        ""
    ),
    alias: Array.isArray(artist.alias) ? artist.alias : [],
    fansCount: Number(artist.fansCount || artist.followed || 0),
    briefDesc: String(artist.briefDesc || ""),
    followed: Boolean(artist.followed)
  };
}

function normalizeAlbum(input) {
  const album = input || {};
  const artist = album.artist || (album.artists || [])[0] || {};
  return {
    id: String(album.id || ""),
    name: album.name || "未知专辑",
    cover: httpsUrl(album.picUrl || album.coverImgUrl || album.blurPicUrl || ""),
    artist: artist.name || "未知歌手",
    artistId: String(artist.id || ""),
    size: Number(album.size || album.songCount || 0),
    publishTime: Number(album.publishTime || 0),
    company: String(album.company || "")
  };
}

function normalizeProfile(profile) {
  if (!profile || typeof profile !== "object") return null;
  return {
    userId: String(profile.userId || profile.id || ""),
    nickname: String(profile.nickname || profile.userName || "网易云用户"),
    avatarUrl: httpsUrl(profile.avatarUrl || profile.avatarImgUrl || ""),
    vipType: Number(profile.vipType || 0),
    signature: String(profile.signature || "")
  };
}

function normalizeAudio(item) {
  const url = httpsUrl(item?.url);
  const trialSeconds =
    item?.freeTrialInfo && Number(item.freeTrialInfo.end) > 0
      ? Number(item.freeTrialInfo.end)
      : 0;

  return {
    url,
    br: Number(item?.br || 0),
    size: Number(item?.size || 0),
    type: item?.type || "",
    sr: Number(item?.sr || 0),
    actualLevel: LEVELS[item?.level] ? item.level : "",
    trialSeconds,
    expi: Number(item?.expi || 0),
    fee: Number(item?.fee || 0)
  };
}

/* ---------------- auth helpers ---------------- */

async function loginStatus(env, cookie) {
  const payload = await api(
    env,
    "/login/status",
    { timestamp: Date.now() },
    { cookie, timeout: 5000 }
  );
  const root = payload?.data || payload || {};
  const profile = normalizeProfile(
    root.profile || root.data?.profile || null
  );
  const account = root.account || root.data?.account || null;
  return {
    loggedIn: Boolean(profile || account),
    profile
  };
}

async function requireUser(env, request) {
  const cookie = getSessionCookie(request);
  if (!cookie) {
    throw new HttpError("请先登录网易云账号", 401, "LOGIN_REQUIRED");
  }
  const storedProfile = getSessionProfile(request);
  if (storedProfile) {
    return { cookie, profile: normalizeProfile(storedProfile) };
  }
  const status = await loginStatus(env, cookie);
  if (!status.loggedIn) {
    throw new HttpError("登录已失效，请重新登录", 401, "LOGIN_EXPIRED");
  }
  return { cookie, profile: status.profile };
}

function extractLoginCookie(payload) {
  const raw =
    payload?.cookie ||
    payload?.data?.cookie ||
    payload?.data?.data?.cookie ||
    "";
  return cleanNeteaseCookie(raw);
}

function requireLoginCookie(payload) {
  const cookie = extractLoginCookie(payload);
  if (!hasMusicU(cookie)) {
    throw new HttpError(
      payload?.message ||
        payload?.msg ||
        "登录响应中没有有效的 MUSIC_U",
      401,
      "LOGIN_FAILED"
    );
  }
  return cookie;
}

function extractProfile(payload) {
  return normalizeProfile(
    payload?.profile ||
      payload?.data?.profile ||
      payload?.data?.data?.profile ||
      null
  );
}

/* ---------------- audio ---------------- */

async function getAudio(env, id, requestedLevel, cookie) {
  const requested = normalizeLevel(requestedLevel, "exhigh");
  const candidates = [];

  try {
    const payload = await api(
      env,
      "/song/url/v1",
      { id, level: requested },
      { cookie }
    );
    const item = payload?.data?.[0];
    if (item?.url) candidates.push({ ...normalizeAudio(item), requested });
  } catch {
    /* fallback below */
  }

  if (!candidates.length || candidates[0].trialSeconds > 0) {
    try {
      const payload = await api(
        env,
        "/song/url",
        { id, br: Math.min(LEVELS[requested].br, 999000) },
        { cookie }
      );
      const item = payload?.data?.[0];
      if (item?.url) candidates.push({ ...normalizeAudio(item), requested });
    } catch {
      /* ignore */
    }
  }

  if (
    requested !== "standard" &&
    (!candidates.length || candidates.every((item) => item.trialSeconds > 0))
  ) {
    try {
      const payload = await api(
        env,
        "/song/url",
        { id, br: 128000 },
        { cookie }
      );
      const item = payload?.data?.[0];
      if (item?.url) candidates.push({ ...normalizeAudio(item), requested });
    } catch {
      /* ignore */
    }
  }

  const playable = candidates.filter((item) => item.url);
  if (!playable.length) {
    return {
      audio: null,
      audioError: "当前歌曲没有可用音频，可能受版权、地区或账号权限限制"
    };
  }

  const full = playable.filter((item) => !item.trialSeconds);
  const pool = full.length ? full : playable;
  pool.sort((a, b) => b.br - a.br);
  const best = pool[0];
  const actualLevel = best.actualLevel || requested;

  return {
    audio: {
      ...best,
      actualLevel,
      actualLabel: LEVELS[actualLevel]?.label || "",
      fallback: Boolean(best.actualLevel && best.actualLevel !== requested),
      requestedLevel: requested
    },
    audioError: ""
  };
}

/* ---------------- quality parser ---------------- */

async function mapLimit(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;

  async function run() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index], index);
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, () => run())
  );
  return results;
}

async function scanQuality(env, id, level, cookie) {
  let item = null;
  let error = "";

  try {
    const payload = await api(
      env,
      "/song/url/v1",
      { id, level: level.key },
      { cookie }
    );
    item = payload?.data?.[0] || null;
  } catch (cause) {
    error = cause?.message || "接口请求失败";
  }

  if ((!item || !item.url || item.freeTrialInfo) && level.legacyBr) {
    try {
      const payload = await api(
        env,
        "/song/url",
        { id, br: level.legacyBr },
        { cookie }
      );
      item = payload?.data?.[0] || null;
      if (item?.url) error = "";
    } catch (cause) {
      if (!error) error = cause?.message || "接口请求失败";
    }
  }

  const audio = normalizeAudio(item || {});
  const url = audio.url;
  if (!url) {
    return {
      key: level.key,
      label: level.label,
      expected: level.expected,
      status: "unavailable",
      url: "",
      br: 0,
      size: 0,
      type: "",
      sr: 0,
      actualLevel: "",
      actualLabel: "",
      fallback: false,
      trialSeconds: 0,
      reason: error || "当前账号或版权未返回可用链接"
    };
  }

  const actualLevel = audio.actualLevel || level.key;
  const status = audio.trialSeconds
    ? "trial"
    : actualLevel !== level.key
      ? "fallback"
      : "available";

  return {
    key: level.key,
    label: level.label,
    expected: level.expected,
    status,
    url,
    br: audio.br,
    size: audio.size,
    type: audio.type,
    sr: audio.sr,
    actualLevel,
    actualLabel: LEVELS[actualLevel]?.label || "",
    fallback: actualLevel !== level.key,
    trialSeconds: audio.trialSeconds,
    reason:
      status === "fallback"
        ? `实际返回${LEVELS[actualLevel]?.label || actualLevel}`
        : status === "trial"
          ? `仅可试听 ${audio.trialSeconds} 秒`
          : "完整音频"
  };
}

async function parseSong(env, id, cookie) {
  const detailPayload = await api(
    env,
    "/song/detail",
    { ids: id },
    { cookie }
  );
  const rawSong = detailPayload?.songs?.[0];
  if (!rawSong) {
    throw new HttpError("没有找到这首歌曲", 404, "SONG_NOT_FOUND");
  }

  const items = await mapLimit(PARSE_LEVELS, 4, (level) =>
    scanQuality(env, id, level, cookie)
  );

  return {
    song: normalizeSong(rawSong),
    items
  };
}

/* ---------------- API handlers ---------------- */

async function handleHome(env, request) {
  ensureMethod(request, "GET");
  const cookie = getSessionCookie(request);

  const [playlistPayload, newSongPayload, chartPayload] = await Promise.all([
    api(env, "/personalized", { limit: 10 }, { cookie }),
    api(env, "/personalized/newsong", { limit: 12 }, { cookie }),
    api(env, "/toplist", {}, { cookie }).catch(() => null)
  ]);

  const playlists = (playlistPayload?.result || [])
    .map(normalizePlaylist)
    .filter((item) => item.id);
  const newSongs = (newSongPayload?.result || [])
    .map(normalizeSong)
    .filter((item) => item.id);
  const charts = (chartPayload?.list || [])
    .slice(0, 3)
    .map(normalizePlaylist)
    .filter((item) => item.id);

  return json({ ok: true, playlists, newSongs, charts });
}

async function handleSearch(env, request, url) {
  ensureMethod(request, "GET");
  const q = String(url.searchParams.get("q") || "").trim();
  const type = Number(url.searchParams.get("type") || 1);
  const limit = Math.max(
    1,
    Math.min(Number(url.searchParams.get("limit") || 30), 50)
  );
  const offset = Math.max(0, Number(url.searchParams.get("offset") || 0));
  if (!q) throw new HttpError("请输入搜索关键词", 400, "BAD_QUERY");

  const cookie = getSessionCookie(request);
  let payload;
  try {
    payload = await api(
      env,
      "/cloudsearch",
      { keywords: q, type, limit, offset, total: "true" },
      { cookie }
    );
  } catch (error) {
    if (type !== 1) throw error;
    payload = await api(
      env,
      "/search",
      { keywords: q, type, limit, offset },
      { cookie }
    );
  }

  const result = payload?.result || {};

  if (type === 1000) {
    const items = (result.playlists || [])
      .map(normalizePlaylist)
      .filter((item) => item.id);
    return json({
      ok: true,
      type,
      total: Number(result.playlistCount || items.length),
      items
    });
  }

  if (type === 100) {
    const items = (result.artists || [])
      .map(normalizeArtist)
      .filter((item) => item.id);
    return json({
      ok: true,
      type,
      total: Number(result.artistCount || items.length),
      items
    });
  }

  if (type === 10) {
    const items = (result.albums || [])
      .map(normalizeAlbum)
      .filter((item) => item.id);
    return json({
      ok: true,
      type,
      total: Number(result.albumCount || items.length),
      items
    });
  }

  const items = (result.songs || [])
    .map(normalizeSong)
    .filter((item) => item.id);
  return json({
    ok: true,
    type: 1,
    total: Number(result.songCount || items.length),
    items
  });
}

async function handleSong(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  const level = normalizeLevel(
    String(url.searchParams.get("level") || "exhigh"),
    "exhigh"
  );
  if (!/^\d{1,20}$/.test(id)) {
    throw new HttpError("歌曲 ID 无效", 400, "BAD_ID");
  }

  const cookie = getSessionCookie(request);
  const [detailPayload, audioResult] = await Promise.all([
    api(env, "/song/detail", { ids: id }, { cookie }),
    getAudio(env, id, level, cookie)
  ]);

  const song = detailPayload?.songs?.[0];
  if (!song) throw new HttpError("没有找到这首歌曲", 404, "SONG_NOT_FOUND");

  return json({
    ok: true,
    song: normalizeSong(song),
    ...audioResult
  });
}

async function handleLyric(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  if (!/^\d{1,20}$/.test(id)) {
    throw new HttpError("歌曲 ID 无效", 400, "BAD_ID");
  }
  const cookie = getSessionCookie(request);
  const payload = await api(env, "/lyric", { id }, { cookie });
  return json({
    ok: true,
    lrc: String(payload?.lrc?.lyric || ""),
    translated: String(payload?.tlyric?.lyric || ""),
    yrc: String(payload?.yrc?.lyric || ""),
    roman: String(payload?.romalrc?.lyric || "")
  });
}

async function handlePlaylist(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  if (!/^\d{1,20}$/.test(id)) {
    throw new HttpError("歌单 ID 无效", 400, "BAD_ID");
  }
  const cookie = getSessionCookie(request);

  const detailPayload = await api(
    env,
    "/playlist/detail",
    { id },
    { cookie }
  );
  const rawPlaylist = detailPayload?.playlist;
  if (!rawPlaylist) {
    throw new HttpError("没有找到这个歌单", 404, "PLAYLIST_NOT_FOUND");
  }

  let tracks = [];
  try {
    const all = await api(
      env,
      "/playlist/track/all",
      { id, limit: 500 },
      { cookie }
    );
    tracks = (all?.songs || []).map(normalizeSong);
  } catch {
    tracks = (rawPlaylist.tracks || []).map(normalizeSong);
  }

  return json({
    ok: true,
    playlist: normalizePlaylist(rawPlaylist),
    songs: tracks.filter((item) => item.id)
  });
}

async function handleParseSong(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  if (!/^\d{1,20}$/.test(id)) {
    throw new HttpError("歌曲 ID 无效", 400, "BAD_ID");
  }

  const cookie = getSessionCookie(request);
  const result = await parseSong(env, id, cookie);
  return json({ ok: true, ...result });
}

async function handleParsePlaylist(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  if (!/^\d{1,20}$/.test(id)) {
    throw new HttpError("歌单 ID 无效", 400, "BAD_ID");
  }

  const cookie = getSessionCookie(request);
  const detailPayload = await api(
    env,
    "/playlist/detail",
    { id },
    { cookie }
  );
  const rawPlaylist = detailPayload?.playlist;
  if (!rawPlaylist) {
    throw new HttpError("没有找到这个歌单", 404, "PLAYLIST_NOT_FOUND");
  }

  let tracks = [];
  try {
    const all = await api(
      env,
      "/playlist/track/all",
      { id, limit: 500 },
      { cookie }
    );
    tracks = (all?.songs || []).map(normalizeSong);
  } catch {
    tracks = (rawPlaylist.tracks || []).map(normalizeSong);
  }

  const songs = tracks.filter((item) => item.id);
  const trackCount = Number(rawPlaylist.trackCount || songs.length);

  return json({
    ok: true,
    playlist: normalizePlaylist(rawPlaylist),
    songs,
    trackCount,
    partial: songs.length < trackCount
  });
}

async function handleDownload(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  const levelKey = String(url.searchParams.get("level") || "exhigh").trim();
  const level = PARSE_LEVELS.find((item) => item.key === levelKey);
  if (!/^\d{1,20}$/.test(id)) {
    return json({ ok: false, error: "歌曲 ID 无效" }, 400);
  }
  if (!level) {
    return json({ ok: false, error: "音质参数无效" }, 400);
  }

  const cookie = getSessionCookie(request);
  const [detailPayload, quality] = await Promise.all([
    api(env, "/song/detail", { ids: id }, { cookie }),
    scanQuality(env, id, level, cookie)
  ]);

  if (!quality.url) {
    return json(
      { ok: false, error: quality.reason || "没有可用音频" },
      502
    );
  }

  const rawSong = detailPayload?.songs?.[0];
  const song = rawSong ? normalizeSong(rawSong) : { name: `song-${id}` };
  const audio = {
    ...quality,
    actualLabel: quality.actualLabel || level.label,
    type: quality.type || "mp3"
  };
  const ext = String(audio.type || "mp3").toLowerCase().replace(/[^a-z0-9]/g, "") || "mp3";
  const levelLabel = audio.actualLabel || level.label;
  const filename = `${song.name} - ${song.artistText || "未知歌手"} [${levelLabel}]`
    .replace(/[\\/:*?"<>|\r\n]/g, "_")
    .slice(0, 90);

  let upstream;
  try {
    upstream = await fetch(audio.url, {
      headers: {
        "User-Agent": USER_AGENT,
        Referer: "https://music.163.com/",
        Accept: "*/*"
      }
    });
  } catch {
    return json({ ok: false, error: "音频下载源连接失败" }, 502);
  }

  if (!upstream.ok || !upstream.body) {
    return json(
      { ok: false, error: `音频源返回 HTTP ${upstream.status}` },
      502
    );
  }

  const headers = new Headers();
  headers.set(
    "Content-Type",
    upstream.headers.get("Content-Type") || "application/octet-stream"
  );
  const contentLength = upstream.headers.get("Content-Length");
  if (contentLength) headers.set("Content-Length", contentLength);
  headers.set(
    "Content-Disposition",
    `attachment; filename="download.${ext}"; filename*=UTF-8''${encodeURIComponent(
      `${filename}.${ext}`
    )}`
  );
  headers.set("Cache-Control", "no-store");
  headers.set("X-Accel-Buffering", "no");

  return new Response(upstream.body, { status: 200, headers });
}

async function handleToplist(env, request) {
  ensureMethod(request, "GET");
  const cookie = getSessionCookie(request);
  const payload = await api(env, "/toplist", {}, { cookie });
  const items = (payload?.list || [])
    .map(normalizePlaylist)
    .filter((item) => item.id);
  return json({ ok: true, items });
}

async function handleDaily(env, request) {
  ensureMethod(request, "GET");
  const { cookie } = await requireUser(env, request);
  const payload = await api(env, "/recommend/songs", {}, { cookie });
  const songs = (
    payload?.data?.dailySongs ||
    payload?.recommend ||
    payload?.data?.recommend ||
    []
  )
    .map(normalizeSong)
    .filter((item) => item.id);
  return json({ ok: true, songs });
}

async function handleLiked(env, request) {
  ensureMethod(request, "GET");
  const { cookie, profile } = await requireUser(env, request);
  if (!profile?.userId) {
    throw new HttpError("无法读取用户 ID", 401, "NO_UID");
  }

  const playlistsPayload = await api(
    env,
    "/user/playlist",
    { uid: profile.userId, limit: 1000 },
    { cookie }
  );
  const playlists = (playlistsPayload?.playlist || []).map(normalizePlaylist);
  const liked =
    playlists.find(
      (item) =>
        item.specialType === 5 ||
        item.name.includes("喜欢的音乐") ||
        item.name.toLowerCase().includes("liked")
    ) || null;

  if (!liked) return json({ ok: true, playlist: null, songs: [] });

  let songs = [];
  try {
    const all = await api(
      env,
      "/playlist/track/all",
      { id: liked.id, limit: 1000 },
      { cookie }
    );
    songs = (all?.songs || []).map(normalizeSong);
  } catch {
    /* ignore */
  }

  return json({ ok: true, playlist: liked, songs });
}

async function handleUserPlaylists(env, request) {
  ensureMethod(request, "GET");
  const { cookie, profile } = await requireUser(env, request);
  if (!profile?.userId) {
    throw new HttpError("无法读取用户 ID", 401, "NO_UID");
  }
  const payload = await api(
    env,
    "/user/playlist",
    { uid: profile.userId, limit: 1000 },
    { cookie }
  );
  return json({
    ok: true,
    items: (payload?.playlist || [])
      .map(normalizePlaylist)
      .filter((item) => item.id)
  });
}

async function handleLike(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const id = String(body.id || "").trim();
  const like = body.like ? "true" : "false";
  if (!/^\d{1,20}$/.test(id)) {
    throw new HttpError("歌曲 ID 无效", 400, "BAD_ID");
  }
  await api(env, "/like", { id, like, timestamp: Date.now() }, { cookie });
  return json({ ok: true, id, liked: body.like === true });
}

async function handleArtist(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  if (!/^\d{1,20}$/.test(id)) {
    throw new HttpError("歌手 ID 无效", 400, "BAD_ID");
  }
  const cookie = getSessionCookie(request);

  const [detailPayload, songsPayload] = await Promise.all([
    api(env, "/artists", { id }, { cookie }),
    api(env, "/artist/top/song", { id }, { cookie })
  ]);

  return json({
    ok: true,
    artist: normalizeArtist(detailPayload?.artist || detailPayload),
    songs: (songsPayload?.songs || [])
      .map(normalizeSong)
      .filter((item) => item.id)
  });
}

async function handleAlbum(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("专辑 ID 无效", 400, "BAD_ID");
  const cookie = getSessionCookie(request);
  const payload = await api(env, "/album", { id }, { cookie });
  if (!payload?.album) throw new HttpError("没有找到这个专辑", 404, "ALBUM_NOT_FOUND");
  return json({
    ok: true,
    album: normalizeAlbum(payload.album),
    songs: (payload.songs || []).map(normalizeSong).filter((item) => item.id)
  });
}

async function handleProfile(env, request, url) {
  ensureMethod(request, "GET");
  const { cookie, profile } = await requireUser(env, request);
  const uid = String(url.searchParams.get("uid") || profile?.userId || "").trim();
  if (!uid) throw new HttpError("缺少用户 ID", 400, "BAD_UID");

  const [detailPayload, subcountPayload] = await Promise.all([
    api(env, "/user/detail", { uid }, { cookie }),
    api(env, "/user/subcount", { uid }, { cookie }).catch(() => ({}))
  ]);
  return json({
    ok: true,
    profile: normalizeProfile(detailPayload?.profile || profile),
    detail: detailPayload,
    subcount: subcountPayload || {}
  });
}

async function handlePlaylistCreate(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const name = String(body.name || "").trim();
  if (!name) throw new HttpError("请输入歌单名称", 400, "BAD_NAME");
  const payload = await api(
    env,
    "/playlist/create",
    { name, privacy: body.private ? 10 : 0 },
    { cookie }
  );
  return json({
    ok: true,
    playlist: normalizePlaylist(payload?.playlist || { name })
  });
}

async function handlePlaylistUpdate(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const id = String(body.id || "").trim();
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("歌单 ID 无效", 400, "BAD_ID");
  const params = { id };
  if (body.name !== undefined) params.name = String(body.name);
  if (body.desc !== undefined) params.desc = String(body.desc);
  if (body.tags !== undefined) params.tags = String(body.tags);
  await api(env, "/playlist/update", params, { cookie });
  return json({ ok: true });
}

async function handlePlaylistTracks(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const pid = String(body.pid || "").trim();
  const op = body.op === "del" ? "del" : "add";
  const ids = (Array.isArray(body.ids) ? body.ids : [body.id])
    .map((id) => String(id || "").trim())
    .filter((id) => /^\d{1,20}$/.test(id));
  if (!/^\d{1,20}$/.test(pid)) throw new HttpError("歌单 ID 无效", 400, "BAD_ID");
  if (!ids.length) throw new HttpError("缺少歌曲 ID", 400, "BAD_IDS");
  await api(
    env,
    "/playlist/tracks",
    { op, pid, tracks: ids.join(",") },
    { cookie }
  );
  return json({ ok: true });
}

async function handlePlaylistSubscribe(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const id = String(body.id || "").trim();
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("歌单 ID 无效", 400, "BAD_ID");
  await api(
    env,
    "/playlist/subscribe",
    { id, t: body.like ? 1 : 2 },
    { cookie }
  );
  return json({ ok: true, liked: Boolean(body.like) });
}

async function handleArtistSubscribe(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const id = String(body.id || "").trim();
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("歌手 ID 无效", 400, "BAD_ID");
  await api(
    env,
    "/artist/subscribe",
    { id, t: body.like ? 1 : 2 },
    { cookie }
  );
  return json({ ok: true, liked: Boolean(body.like) });
}

async function handleArtistSublist(env, request) {
  ensureMethod(request, "GET");
  const { cookie } = await requireUser(env, request);
  const payload = await api(env, "/artist/sublist", { limit: 100 }, { cookie });
  return json({
    ok: true,
    items: (payload?.data || []).map(normalizeArtist)
  });
}

async function handleCloudSongs(env, request, url) {
  ensureMethod(request, "GET");
  const { cookie } = await requireUser(env, request);
  const limit = Math.min(Number(url.searchParams.get("limit") || 500), 1000);
  const payload = await api(env, "/user/cloud", { limit, offset: 0 }, { cookie });
  const raw = payload?.data || payload?.songs || [];
  return json({
    ok: true,
    count: Number(payload?.count || raw.length),
    items: raw.map(normalizeCloudSong).filter((item) => item.id)
  });
}

async function handleCloudUpload(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  let form;
  try {
    form = await request.formData();
  } catch {
    throw new HttpError("上传表单无效", 400, "BAD_UPLOAD");
  }
  const file = form.get("songFile");
  if (!file || typeof file.arrayBuffer !== "function") {
    throw new HttpError("请选择音频文件", 400, "NO_FILE");
  }
  const upstream = new FormData();
  upstream.append("songFile", file, file.name || "upload.mp3");
  const payload = await apiMultipart(env, "/cloud", upstream, cookie, 120000);
  return json({ ok: true, result: payload });
}

async function handleCloudImport(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const id = String(body.id || "").trim();
  const level = String(body.level || "exhigh");
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("歌曲 ID 无效", 400, "BAD_ID");

  const detail = await api(env, "/song/detail", { ids: id }, { cookie });
  const song = normalizeSong(detail?.songs?.[0]);
  const resolved = await getAudio(env, id, level, cookie);
  if (!resolved.audio?.url) {
    throw new HttpError(resolved.audioError || "没有可用音频", 502, "NO_AUDIO");
  }

  const audioResponse = await fetch(resolved.audio.url, {
    headers: { "User-Agent": USER_AGENT, Referer: "https://music.163.com/" }
  });
  if (!audioResponse.ok) {
    throw new HttpError("音频下载失败", 502, "AUDIO_FETCH_FAILED");
  }
  const blob = await audioResponse.blob();
  const ext = String(resolved.audio.type || "mp3").toLowerCase();
  const form = new FormData();
  form.append(
    "songFile",
    blob,
    `${song.name || id} - ${song.artistText || "未知歌手"}.${ext}`
  );
  const payload = await apiMultipart(env, "/cloud", form, cookie, 120000);
  return json({ ok: true, result: payload });
}

async function handleCloudMatch(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const uid = String(body.uid || "").trim();
  const sid = String(body.sid || "").trim();
  if (!uid || !sid) throw new HttpError("缺少云盘歌曲信息", 400, "BAD_CLOUD_MATCH");
  const payload = await api(
    env,
    "/cloud/match",
    { uid, sid, md5: body.md5 || "", asid: body.asid || "" },
    { cookie }
  );
  return json({ ok: true, result: payload });
}

async function handleCloudDelete(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const id = String(body.id || "").trim();
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("云盘歌曲 ID 无效", 400, "BAD_ID");
  await api(env, "/cloud/delete", { id }, { cookie });
  return json({ ok: true });
}

async function handleMv(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("MV ID 无效", 400, "BAD_ID");
  const cookie = getSessionCookie(request);
  const [detail, source] = await Promise.all([
    api(env, "/mv/detail", { mvid: id }, { cookie }),
    api(env, "/mv/url", { id, r: 1080 }, { cookie })
  ]);
  const data = detail?.data || {};
  return json({
    ok: true,
    mv: {
      id: String(data.id || id),
      name: data.name || "MV",
      cover: httpsUrl(data.cover || ""),
      artist: data.artistName || "",
      playCount: Number(data.playCount || 0),
      duration: Number(data.duration || 0)
    },
    url: httpsUrl(source?.data?.url || "")
  });
}

function normalizeComment(item) {
  return {
    id: String(item?.commentId || item?.id || ""),
    content: String(item?.content || ""),
    time: Number(item?.time || 0),
    likedCount: Number(item?.likedCount || 0),
    user: {
      nickname: item?.user?.nickname || "网易云用户",
      avatarUrl: httpsUrl(item?.user?.avatarUrl || ""),
      userId: String(item?.user?.userId || "")
    },
    replied: item?.beReplied?.[0]?.content
      ? {
          nickname: item.beReplied[0].user?.nickname || "",
          content: String(item.beReplied[0].content || "")
        }
      : null
  };
}

async function handleComments(env, request, url) {
  ensureMethod(request, "GET");
  const id = String(url.searchParams.get("id") || "").trim();
  const type = ["music", "playlist", "mv", "album"].includes(
    String(url.searchParams.get("type") || "music")
  )
    ? String(url.searchParams.get("type") || "music")
    : "music";
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("评论目标 ID 无效", 400, "BAD_ID");
  const cookie = getSessionCookie(request);
  const limit = Math.min(Number(url.searchParams.get("limit") || 30), 100);
  const offset = Math.max(0, Number(url.searchParams.get("offset") || 0));
  const payload = await api(
    env,
    `/comment/${type}`,
    { id, limit, offset },
    { cookie }
  );
  return json({
    ok: true,
    total: Number(payload?.total || 0),
    hot: (payload?.hotComments || []).map(normalizeComment),
    items: (payload?.comments || []).map(normalizeComment)
  });
}

async function handleComment(env, request) {
  ensureMethod(request, "POST");
  const { cookie } = await requireUser(env, request);
  const body = await readBody(request);
  const id = String(body.id || "").trim();
  const content = String(body.content || "").trim();
  if (!/^\d{1,20}$/.test(id)) throw new HttpError("评论目标 ID 无效", 400, "BAD_ID");
  if (!content) throw new HttpError("评论内容不能为空", 400, "EMPTY_COMMENT");
  const payload = await api(
    env,
    "/comment",
    { t: 1, type: Number(body.type || 0), id, content },
    { cookie }
  );
  return json({ ok: true, result: payload });
}

async function handleSuggest(env, request, url) {
  ensureMethod(request, "GET");
  const q = String(url.searchParams.get("q") || "").trim();
  if (!q) return json({ ok: true, items: [] });
  const cookie = getSessionCookie(request);
  const payload = await api(
    env,
    "/search/suggest",
    { keywords: q, type: "mobile" },
    { cookie }
  );
  return json({
    ok: true,
    items: (payload?.result?.allMatch || []).slice(0, 8)
  });
}

/* ---------------- auth handlers ---------------- */

async function handleAuthConfig(env) {
  return json({
    ok: true,
    apiConfigured: Boolean(env?.NETEASE_API_BASE),
    loginEnabled: Boolean(env?.NETEASE_API_BASE)
  });
}

async function handleAuthSession(env, request) {
  ensureMethod(request, "GET");
  const cookie = getSessionCookie(request);
  const configured = Boolean(env?.NETEASE_API_BASE);

  if (!cookie || !configured) {
    return json({
      ok: true,
      loggedIn: false,
      profile: null,
      apiConfigured: configured,
      loginEnabled: configured
    });
  }

  const storedProfile = getSessionProfile(request);
  if (storedProfile) {
    return json({
      ok: true,
      loggedIn: true,
      profile: normalizeProfile(storedProfile),
      apiConfigured: true,
      loginEnabled: true
    });
  }

  try {
    const status = await loginStatus(env, cookie);
    if (!status.loggedIn) {
      return json(
        {
          ok: true,
          loggedIn: false,
          profile: null,
          apiConfigured: true,
          loginEnabled: true
        },
        200,
        { "Set-Cookie": clearSessionCookie(request) }
      );
    }
    return json({
      ok: true,
      loggedIn: true,
      profile: status.profile,
      apiConfigured: true,
      loginEnabled: true
    });
  } catch (error) {
    return json({
      ok: true,
      loggedIn: false,
      profile: null,
      error: error?.message || "登录状态读取失败",
      apiConfigured: true,
      loginEnabled: true
    });
  }
}

async function handleAuthCookie(env, request) {
  ensureMethod(request, "POST");
  const body = await readBody(request);
  const cookie = cleanNeteaseCookie(body.cookie);
  const remember = body.remember !== false;
  if (!hasMusicU(cookie)) {
    throw new HttpError(
      "Cookie 中缺少 MUSIC_U，请从网易云网页版重新复制",
      400,
      "BAD_COOKIE"
    );
  }

  const status = await loginStatus(env, cookie);
  if (!status.loggedIn) {
    throw new HttpError(
      "Cookie 已失效或不包含有效登录态",
      401,
      "COOKIE_INVALID"
    );
  }

  return json(
    { ok: true, loggedIn: true, profile: status.profile },
    200,
    { "Set-Cookie": sessionCookie(request, cookie, remember, status.profile) }
  );
}

async function handleAuthQrStart(env, request) {
  ensureMethod(request, "GET");
  const keyPayload = await api(
    env,
    "/login/qr/key",
    { noCookie: "true", timestamp: Date.now() },
    { timeout: 5000 }
  );
  const key =
    keyPayload?.data?.unikey ||
    keyPayload?.data?.data?.unikey ||
    keyPayload?.unikey;
  if (!key) throw new HttpError("二维码 key 获取失败", 502, "QR_KEY");

  const createPayload = await api(
    env,
    "/login/qr/create",
    { key, qrimg: "true", noCookie: "true", timestamp: Date.now() },
    { timeout: 5000 }
  );
  const qr = createPayload?.data || createPayload;
  return json({
    ok: true,
    key,
    qrurl: qr?.qrurl || `https://music.163.com/login?codekey=${key}`,
    qrimg: qr?.qrimg || ""
  });
}

async function handleAuthQrCheck(env, request, url) {
  ensureMethod(request, "GET");
  const key = String(url.searchParams.get("key") || "").trim();
  if (!key) throw new HttpError("缺少二维码 key", 400, "BAD_KEY");
  const remember = url.searchParams.get("remember") !== "0";

  const payload = await api(
    env,
    "/login/qr/check",
    { key, noCookie: "true", timestamp: Date.now() },
    { timeout: 5000, acceptCodes: [800, 801, 802, 803] }
  );

  const code = Number(payload?.code || 0);
  if (code !== 803) {
    return json({
      ok: true,
      status: code,
      nickname: String(payload?.nickname || ""),
      avatarUrl: httpsUrl(payload?.avatarUrl || ""),
      loggedIn: false
    });
  }

  const cookie = extractLoginCookie(payload);
  if (!hasMusicU(cookie)) {
    throw new HttpError("扫码成功，但接口没有返回登录 Cookie", 502, "NO_COOKIE");
  }

  return json(
    {
      ok: true,
      status: 803,
      loggedIn: true,
      profile: extractProfile(payload)
    },
    200,
    { "Set-Cookie": sessionCookie(request, cookie, remember, extractProfile(payload)) }
  );
}

async function handleAuthCaptcha(env, request) {
  ensureMethod(request, "POST");
  const body = await readBody(request);
  const phone = String(body.phone || "").trim();
  const ctcode = String(body.countrycode || "86").trim();
  if (!/^\d{5,15}$/.test(phone)) {
    throw new HttpError("请输入正确的手机号", 400, "BAD_PHONE");
  }
  const payload = await api(
    env,
    "/captcha/sent",
    {
      phone,
      ctcode,
      noCookie: "true",
      timestamp: Date.now()
    },
    { timeout: 6000 }
  );
  return json({
    ok: true,
    code: Number(payload?.code || 0),
    message: payload?.message || payload?.msg || "验证码已发送"
  });
}

async function handleAuthPhone(env, request) {
  ensureMethod(request, "POST");
  const body = await readBody(request);
  const phone = String(body.phone || "").trim();
  const captcha = String(body.captcha || "").trim();
  const countrycode = String(body.countrycode || "86").trim();
  const remember = body.remember !== false;

  if (!/^\d{5,15}$/.test(phone)) {
    throw new HttpError("请输入正确的手机号", 400, "BAD_PHONE");
  }
  if (!/^\d{4,8}$/.test(captcha)) {
    throw new HttpError("请输入短信验证码", 400, "BAD_CAPTCHA");
  }

  const payload = await api(
    env,
    "/login/cellphone",
    {
      phone,
      captcha,
      countrycode,
      ctcode: countrycode,
      noCookie: "true",
      timestamp: Date.now()
    },
    { timeout: 7000 }
  );

  const cookie = requireLoginCookie(payload);
  return json(
    {
      ok: true,
      loggedIn: true,
      profile: extractProfile(payload)
    },
    200,
    { "Set-Cookie": sessionCookie(request, cookie, remember, extractProfile(payload)) }
  );
}

async function handleAuthPassword(env, request) {
  ensureMethod(request, "POST");
  const body = await readBody(request);
  const account = String(body.account || "").trim();
  const password = String(body.password || "");
  const countrycode = String(body.countrycode || "86").trim();
  const remember = body.remember !== false;

  if (!account) throw new HttpError("请输入手机号或邮箱", 400, "BAD_ACCOUNT");
  if (!password) throw new HttpError("请输入密码", 400, "BAD_PASSWORD");

  const isEmail = account.includes("@");
  const payload = isEmail
    ? await api(
        env,
        "/login",
        {
          email: account,
          password,
          noCookie: "true",
          timestamp: Date.now()
        },
        { timeout: 7000 }
      )
    : await api(
        env,
        "/login/cellphone",
        {
          phone: account,
          password,
          countrycode,
          ctcode: countrycode,
          noCookie: "true",
          timestamp: Date.now()
        },
        { timeout: 7000 }
      );

  const cookie = requireLoginCookie(payload);
  return json(
    {
      ok: true,
      loggedIn: true,
      profile: extractProfile(payload)
    },
    200,
    { "Set-Cookie": sessionCookie(request, cookie, remember, extractProfile(payload)) }
  );
}

async function handleAuthLogout(env, request) {
  ensureMethod(request, "POST");
  const cookie = getSessionCookie(request);
  if (cookie && env?.NETEASE_API_BASE) {
    try {
      await api(
        env,
        "/logout",
        { timestamp: Date.now() },
        { cookie, timeout: 5000 }
      );
    } catch {
      /* local cookie still cleared */
    }
  }
  return json(
    { ok: true, loggedIn: false },
    200,
    { "Set-Cookie": clearSessionCookie(request) }
  );
}

/* ---------------- router ---------------- */

async function route(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";

  if (path === "/api/health") {
    return json({
      ok: true,
      service: "shengyu-cloudflare",
      apiConfigured: Boolean(env?.NETEASE_API_BASE),
      time: new Date().toISOString()
    });
  }

  if (path === "/api/home") return handleHome(env, request);
  if (path === "/api/search") return handleSearch(env, request, url);
  if (path === "/api/song") return handleSong(env, request, url);
  if (path === "/api/lyric") return handleLyric(env, request, url);
  if (path === "/api/playlist") return handlePlaylist(env, request, url);
  if (path === "/api/parse/song") return handleParseSong(env, request, url);
  if (path === "/api/parse/playlist")
    return handleParsePlaylist(env, request, url);
  if (path === "/api/download") return handleDownload(env, request, url);
  if (path === "/api/toplist") return handleToplist(env, request);
  if (path === "/api/daily") return handleDaily(env, request);
  if (path === "/api/liked") return handleLiked(env, request);
  if (path === "/api/user/playlists") return handleUserPlaylists(env, request);
  if (path === "/api/like") return handleLike(env, request);
  if (path === "/api/artist") return handleArtist(env, request, url);
  if (path === "/api/album") return handleAlbum(env, request, url);
  if (path === "/api/artist/subscribe")
    return handleArtistSubscribe(env, request);
  if (path === "/api/artist/sublist") return handleArtistSublist(env, request);
  if (path === "/api/playlist/create")
    return handlePlaylistCreate(env, request);
  if (path === "/api/playlist/update")
    return handlePlaylistUpdate(env, request);
  if (path === "/api/playlist/tracks")
    return handlePlaylistTracks(env, request);
  if (path === "/api/playlist/subscribe")
    return handlePlaylistSubscribe(env, request);
  if (path === "/api/user/profile") return handleProfile(env, request, url);
  if (path === "/api/cloud/songs") return handleCloudSongs(env, request, url);
  if (path === "/api/cloud/upload") return handleCloudUpload(env, request);
  if (path === "/api/cloud/import") return handleCloudImport(env, request);
  if (path === "/api/cloud/match") return handleCloudMatch(env, request);
  if (path === "/api/cloud/delete") return handleCloudDelete(env, request);
  if (path === "/api/mv") return handleMv(env, request, url);
  if (path === "/api/comments") return handleComments(env, request, url);
  if (path === "/api/comment") return handleComment(env, request);
  if (path === "/api/suggest") return handleSuggest(env, request, url);

  if (path === "/api/auth/config") return handleAuthConfig(env);
  if (path === "/api/auth/session") return handleAuthSession(env, request);
  if (path === "/api/auth/cookie") return handleAuthCookie(env, request);
  if (path === "/api/auth/qr-start") return handleAuthQrStart(env, request);
  if (path === "/api/auth/qr-check")
    return handleAuthQrCheck(env, request, url);
  if (path === "/api/auth/captcha") return handleAuthCaptcha(env, request);
  if (path === "/api/auth/login-phone") return handleAuthPhone(env, request);
  if (path === "/api/auth/login-password")
    return handleAuthPassword(env, request);
  if (path === "/api/auth/logout") return handleAuthLogout(env, request);

  throw new HttpError("接口不存在", 404, "NOT_FOUND");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith("/api/")) {
      if (!env?.ASSETS) return new Response("Not Found", { status: 404 });
      return env.ASSETS.fetch(request);
    }

    try {
      return await route(request, env);
    } catch (error) {
      return jsonError(error);
    }
  }
};
