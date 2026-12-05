import fs from "node:fs";
import path from "node:path";

const MODULE_DIR = process.env.NCM_MODULE_DIR || "../ncm-ref/package/module";
const CATALOG = process.env.API_CATALOG || "./docs/api-catalog.json";
const OUT = process.env.API_MAP_OUT || "./public/api-map.json";

const files = fs.readdirSync(MODULE_DIR).filter((file) => file.endsWith(".js"));
const modules = new Map();
for (const file of files) {
  const name = file.replace(/\.js$/, "");
  const source = fs.readFileSync(path.join(MODULE_DIR, file), "utf8");
  const matches = [...source.matchAll(/request\(\s*[`'"]([^`'"]+)[`'"]/g)];
  if (!matches.length) continue;
  let upstream = matches[0][1];
  upstream = upstream
    .replace(/\$\{query\.([a-zA-Z0-9_]+)\}/g, "{$1}")
    .replace(/\$\{[^}]+\}/g, "");
  const weapi = /createOption\([^)]*['"]weapi['"]/.test(source);
  modules.set(name, { upstream, weapi });
}

const catalog = JSON.parse(fs.readFileSync(CATALOG, "utf8"));

function candidates(docPath) {
  const clean = docPath.replace(/^\//, "").replace(/[:\-]/g, "/");
  const flat = clean.replace(/\//g, "_");
  const parts = clean.split("/").filter(Boolean);
  const out = new Set([flat]);
  out.add(parts.join("_"));
  if (parts.length > 1) {
    out.add([parts[0], parts[parts.length - 1]].join("_"));
    out.add([parts[0], ...parts.slice(1)].join("_"));
  }
  if (parts[0]?.endsWith("s")) out.add([parts[0].slice(0, -1), ...parts.slice(1)].join("_"));
  if (parts[0] === "artists") out.add(["artist", ...parts.slice(1)].join("_"));
  if (parts[0] === "playlist" && parts[1] === "track") out.add("playlist_track");
  if (parts[0] === "user" && parts[1] === "account") out.add("user_account");
  return [...out];
}

const map = {};
const matched = [];
const missing = [];
for (const endpoint of catalog) {
  const docPath = endpoint.path;
  const found = candidates(docPath).find((name) => modules.has(name));
  if (found) {
    map[docPath] = modules.get(found).upstream;
    matched.push(docPath);
  } else {
    missing.push(docPath);
  }
}

// curated overrides (doc path -> real upstream path)
Object.assign(map, {
  "/search": "/api/cloudsearch/pc",
  "/search/suggest": "/api/search/suggest/web",
  "/search/hot": "/api/hotsearchlist/get",
  "/song/url/v1": "/api/song/enhance/player/url/v1",
  "/song/url": "/api/song/enhance/player/url",
  "/song/detail": "/api/v3/song/detail",
  "/lyric": "/api/song/lyric",
  "/playlist/detail": "/api/v6/playlist/detail",
  "/playlist/track/all": "/api/v6/playlist/detail",
  "/user/account": "/api/nuser/account/get",
  "/user/playlist": "/api/user/playlist",
  "/user/cloud": "/api/v1/cloud/get",
  "/user/detail": "/api/v1/user/detail/{uid}",
  "/user/subcount": "/api/subcount",
  "/recommend/songs": "/api/v1/discovery/recommend/songs",
  "/personalized": "/api/personalized/playlist",
  "/personalized/newsong": "/api/personalized/newsong",
  "/personalized/mv": "/api/personalized/mv",
  "/personalized/privatecontent": "/api/personalized/privatecontent",
  "/toplist": "/api/toplist",
  "/album": "/api/v1/album/{id}",
  "/artists": "/api/v1/artist/{id}",
  "/artist/songs": "/api/v1/artist/songs",
  "/artist/albums": "/api/artist/albums/{id}",
  "/artist/mvs": "/api/artist/mvs",
  "/mv/detail": "/api/v1/mv/detail",
  "/mv/url": "/api/song/enhance/play/mv/url",
  "/comment/music": "/api/v1/resource/comments/R_SO_4_{id}",
  "/comment/playlist": "/api/v1/resource/comments/A_PL_0_{id}",
  "/comment/album": "/api/v1/resource/comments/R_AL_3_{id}",
  "/comment/mv": "/api/v1/resource/comments/R_MV_5_{id}",
  "/like": "/api/radio/like",
  "/likelist": "/api/song/like/get",
  "/personal_fm": "/api/v1/radio/get",
  "/cloud": "/api/cloud/upload/check",
  "/cloud/match": "/api/cloud/user/song/match",
  "/cloud/delete": "/api/cloud/del",
  "/banner": "/api/v2/banner/get",
  "/album/new": "/api/album/new",
  "/playlist/catlist": "/api/playlist/catalogue",
  "/playlist/list": "/api/playlist/list"
});

fs.writeFileSync(OUT, JSON.stringify(map, null, 2));
console.log("modules", modules.size, "catalog", catalog.length, "mapped", Object.keys(map).length);
console.log("matched(module)", matched.length, "missing", missing.length);
console.log("sample missing", missing.slice(0, 20));
console.log("sample map", Object.entries(map).slice(0, 10));
