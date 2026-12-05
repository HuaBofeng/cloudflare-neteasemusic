import puppeteer from "puppeteer-core";

const BASE = process.env.BASE_URL || "https://music.blueni.dpdns.org";
const browser = await puppeteer.launch({
  executablePath:
    process.env.CHROME_PATH || "C:/Program Files/Google/Chrome/Application/chrome.exe",
  headless: "new",
  args: ["--no-sandbox", "--window-size=1600,1000", "--autoplay-policy=no-user-gesture-required"]
});
const page = await browser.newPage();
await page.setViewport({ width: 1600, height: 1000 });
const errors = [];
page.on("pageerror", (error) => errors.push(`PAGEERROR ${error.message}`));
page.on("console", (message) => {
  if (message.type() === "error") errors.push(`CONSOLE ${message.text()}`);
});
page.on("dialog", (dialog) => dialog.accept());
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function go(hash, wait = 4000) {
  await page.goto(`${BASE}/#/${hash}`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await sleep(wait);
}

await go("home", 6000);
await page.waitForSelector('.song-row[data-index="0"]', { timeout: 30000 });
await page.$eval('.song-row[data-index="0"]', (element) => element.click());
await sleep(3500);
console.log("play", await page.evaluate(() => ({
  title: document.querySelector("#playerTitle")?.textContent,
  current: document.querySelector("#audio")?.currentTime,
  paused: document.querySelector("#audio")?.paused
})));

await page.reload({ waitUntil: "domcontentloaded" });
await sleep(7000);
console.log("restore", await page.evaluate(() => ({
  title: document.querySelector("#playerTitle")?.textContent,
  current: document.querySelector("#audio")?.currentTime,
  paused: document.querySelector("#audio")?.paused
})));

await go("search?q=%E5%91%A8%E6%9D%B0%E4%BC%A6&type=1", 3500);
console.log("search rows", await page.$$eval(".song-row", (els) => els.length));
await page.$eval('[data-search-type="1000"]', (element) => element.click());
await sleep(2500);
console.log("playlist cards", await page.$$eval(".playlist-card", (els) => els.length));

await go("favorites", 3500);
await page.$eval("[data-create-playlist]", (element) => element.click());
await sleep(500);
await page.type("#playlistNameInput", "声屿E2E测试歌单");
await page.type("#playlistDescInput", "自动化测试创建，完成后删除");
await page.$eval("#playlistForm button[type=submit]", (element) => element.click());
await sleep(4000);
const hash = await page.evaluate(() => location.hash);
const pid = hash.split("/").pop();
console.log("created", hash, "pid", pid);

await page.$eval("[data-playlist-edit]", (element) => element.click());
await sleep(500);
await page.$eval("#playlistNameInput", (element) => (element.value = ""));
await page.type("#playlistNameInput", "声屿E2E测试歌单-改名");
await page.type("#playlistTagsInput", "测试,自动化");
await page.$eval("#playlistForm button[type=submit]", (element) => element.click());
await sleep(2500);
console.log("renamed", await page.$eval(".detail-copy h1", (element) => element.textContent));

await go("home", 4500);
await page.$eval('.song-row[data-index="0"] .row-more', (element) => element.click());
await sleep(400);
await page.$eval('[data-context-action="add-to-playlist"]', (element) => element.click());
await sleep(2500);
const added = await page.evaluate(() => {
  const rows = [...document.querySelectorAll("[data-add-to-pid]")];
  const target = rows.find((row) => row.textContent.includes("声屿E2E测试歌单"));
  if (target) {
    target.click();
    return true;
  }
  return false;
});
console.log("add to playlist", added);
await sleep(2000);

await go(`playlist/${pid}`, 5000);
console.log("playlist songs", await page.$$eval(".song-row", (els) => els.length));
await page.$eval("[data-song-select]", (element) => element.click());
await sleep(300);
await page.$eval("[data-playlist-batch-remove]", (element) => element.click());
await sleep(2500);
console.log("songs after remove", await page.$$eval(".song-row", (els) => els.length));
await page.$eval("[data-playlist-delete]", (element) => element.click());
await sleep(3000);
console.log("after delete", await page.evaluate(() => location.hash));

await go("parse?tab=single&id=1901371647&auto=1", 7000);
console.log("parse rows", await page.$$eval(".parse-quality-row", (els) => els.length));

await go("api", 4500);
console.log("api default", await page.$eval("#apiUpstreamInput", (element) => element.value));
await page.$eval("[data-api-run]", (element) => element.click());
await sleep(3000);
console.log("api result", (await page.$eval(".api-result pre", (element) => element.textContent).catch(() => "")).slice(0, 100));

console.log("ERRORS", errors.length ? errors.slice(0, 20) : "none");
await browser.close();
