import fs from "node:fs";
import worker from "../src/worker.js";

const cookieFile = process.env.NCM_COOKIE_FILE || "../.ncm-cookie";
const rawCookie =
  process.env.NCM_COOKIE ||
  (fs.existsSync(cookieFile) ? fs.readFileSync(cookieFile, "utf8").trim() : "");
const cookie = rawCookie
  ? rawCookie.startsWith("MUSIC_U=")
    ? rawCookie
    : `MUSIC_U=${rawCookie}`
  : "";
const env = cookie ? { NCM_COOKIE: cookie } : {};
const sampleFile = process.env.SAMPLE_MP3 || "./sample2.mp3";
if (!cookie) {
  console.log("WARN: 未提供 NCM_COOKIE，云盘测试需要登录");
  process.exit(1);
}

async function call(path, options = {}) {
  const response = await worker.fetch(new Request(`http://localhost${path}`, options), env);
  const type = response.headers.get("content-type") || "";
  if (type.includes("application/json")) return { status: response.status, data: await response.json() };
  return {
    status: response.status,
    bytes: (await response.arrayBuffer()).byteLength,
    type,
    disposition: response.headers.get("content-disposition")
  };
}

const bytes = fs.readFileSync(sampleFile);
const form = new FormData();
form.append("songFile", new File([bytes], "声屿自动化测试音频.mp3", { type: "audio/mpeg" }));
form.append("title", "声屿自动化测试音频");
form.append("artist", "声屿测试");
form.append("album", "自动化测试");

console.log("uploading", bytes.length, "bytes");
const uploaded = await call("/api/cloud/upload", { method: "POST", body: form });
console.log("upload", uploaded.status, JSON.stringify(uploaded.data).slice(0, 500));
const songId = uploaded.data?.result?.songId;
const cleanupId = songId || uploaded.data?.result?.songId;
if (!songId) {
  console.log("no song id, trying cleanup of any matching cloud entries");
  const list = await call("/api/cloud/songs?limit=200&q=声屿自动化测试音频");
  for (const item of list.data?.items || []) {
    console.log("cleanup", item.id, item.name);
    await call("/api/cloud/delete", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id: item.id })
    });
  }
  process.exit(1);
}

const list = await call("/api/cloud/songs?limit=200&q=声屿自动化测试音频");
console.log("search", list.status, JSON.stringify(list.data).slice(0, 500));
const found = (list.data?.items || []).find((item) => item.name.includes("声屿自动化测试音频"));
console.log("found", found?.id, found?.name, found?.fileSize);

const download = await call(`/api/cloud/download?id=${encodeURIComponent(songId)}`);
console.log("download", download.status, download.bytes, download.type, download.disposition);

const removed = await call("/api/cloud/delete", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ id: songId })
});
console.log("delete", removed.status, JSON.stringify(removed.data).slice(0, 300));
