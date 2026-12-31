// Photographs the scene at the foot of the page, for browsers without WebGL,
// and the card that links to the site show.
//
//   node tools/stills.mjs http://127.0.0.1:5180/
//
// Give it the address the site is being served at. It writes
// assets/scene/still-{day,night}.webp and assets/profile/og.png. Needs
// Chrome (CHROME can name it) and Python with Pillow.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const url = process.argv[2] || "http://127.0.0.1:5180/";
const tmp = mkdtempSync(join(tmpdir(), "stills-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The still is the landscape alone: the page has the words in type
const BARE = `html{scrollbar-gutter:auto!important}[class^=kuro],.foot__sky>*,.foot__ground,.to-top{visibility:hidden!important}.foot{min-height:900px!important;height:900px!important}`;
const CARD = `html{scrollbar-gutter:auto!important}[class^=kuro],.sidebar,.topbar,.tv__guide,.hero__links,.hero__status,.section,.foot{display:none!important}.main{margin:0!important;padding:0 4.5rem!important}.hero{padding-top:8.6rem!important}.hero__grid{gap:2rem!important}.hero__name{font-size:100px!important;margin:0!important}.hero__role{margin-top:2rem!important}.hero__intro{max-width:25em!important;font-size:21px!important}`;

async function shoot(port, { name, w, h, theme, at, css }) {
  const chrome = spawn(CHROME, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${join(tmp, name)}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
  let page;
  while (!page) {
    await sleep(120);
    page = await fetch(`http://127.0.0.1:${port}/json`).then((r) => r.json()).then((l) => l.find((x) => x.type === "page")).catch(() => null);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  const waiting = new Map();
  let id = 0;
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    waiting.get(d.id)?.(d.result);
    waiting.delete(d.id);
  };
  const send = (method, params = {}) => new Promise((r) => (waiting.set(++id, r), ws.send(JSON.stringify({ id, method, params }))));
  await send("Page.enable");
  await send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: false });
  await send("Page.addScriptToEvaluateOnNewDocument", {
    source: `localStorage.setItem("theme","${theme}");addEventListener("DOMContentLoaded",()=>{const s=document.createElement("style");s.textContent=${JSON.stringify(css)};document.head.append(s)})`
  });
  await send("Page.navigate", { url });
  const run = async (expression) => (await send("Runtime.evaluate", { expression, returnByValue: true })).result?.value;
  while (!(await run(`document.readyState === "complete"`))) await sleep(100);
  // the scene is there when it says so
  while (!(await run(`document.documentElement.style.scrollBehavior="auto";document.querySelector("${at}").scrollIntoView();!!document.querySelector("${at}:not([data-scene]),${at}.is-live")`))) await sleep(150);
  await sleep(5200);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  const png = join(tmp, name + ".png");
  writeFileSync(png, Buffer.from(data, "base64"));
  ws.send(JSON.stringify({ id: 0, method: "Browser.close" }));
  await sleep(200);
  chrome.kill();
  return png;
}

const jobs = ["day", "night"].map((t) => ({ name: `still-${t}`, w: 1440, h: 900, theme: t === "day" ? "light" : "dark", at: ".foot", css: BARE }));
jobs.push({ name: "og", w: 1200, h: 630, theme: "dark", at: ".hero", css: CARD });
const SAVE = `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB")
if sys.argv[2].endswith("png"): im.save(sys.argv[2], optimize=True)
else: im.resize((im.width // 2, im.height // 2), Image.NEAREST).save(sys.argv[2], "WEBP", lossless=True, method=6)
`;
// two at a time: each one is a whole browser drawing without a graphics card
const left = jobs.map((job, i) => [job, i]);
const work = async () => {
  while (left.length) {
    const [job, i] = left.shift();
    const png = await shoot(9400 + i, job);
    const out = job.name === "og" ? "assets/profile/og.png" : `assets/scene/${job.name}.webp`;
    execFileSync("python", ["-I", "-c", SAVE, png, join(ROOT, out)]);
    console.log(out);
  }
};
await Promise.all([work(), work()]);
process.exit(0);
