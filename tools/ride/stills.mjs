// Photographs the page's two pictures, for browsers without WebGL, and the
// card that links to the site show.
//
//   node tools/ride/stills.mjs http://127.0.0.1:5180/
//
// Give it the address the site is being served at. It writes
// assets/ride/{first,last}-{day,night}.webp and assets/profile/og.png. Needs
// Chrome (CHROME can name it) and Python with Pillow.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const url = process.argv[2] || "http://127.0.0.1:5180/";
const tmp = mkdtempSync(join(tmpdir(), "stills-"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// The still is the landscape alone: the page sets the name over it in type
const BARE = `.ride{transition:none!important}.topbar,.pass,.hero__inner>*,.last__sky>*,.last__ground,[class^=kuro],.skip-link{visibility:hidden!important}.hero__name span{font-size:0!important}.hero__inner,.last{min-height:900px!important}.last{scroll-margin-top:0!important}`;
const CARD = `.ride{transition:none!important}.topbar__actions,.pass,.hero__intro,.hero__links,[class^=kuro]{display:none!important}.topbar{justify-content:flex-start!important;gap:3.2rem!important}.hero__inner{min-height:630px!important;padding-top:7.4rem!important}.hero__text,.hero__role{max-width:none!important}.hero__role{font-size:31px!important}`;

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
  // the scene is there when its canvas says so
  while (!(await run(`document.documentElement.style.scrollBehavior="auto";document.querySelector("${at}").scrollIntoView();!!document.querySelector("${at} .ride.is-on")`))) await sleep(150);
  await sleep(2600);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  const png = join(tmp, name + ".png");
  writeFileSync(png, Buffer.from(data, "base64"));
  ws.send(JSON.stringify({ id: 0, method: "Browser.close" }));
  await sleep(200);
  chrome.kill();
  return png;
}

const jobs = ["day", "night"].flatMap((t) =>
  [["first", ".hero"], ["last", ".last"]].map(([n, at]) => ({ name: `${n}-${t}`, w: 1440, h: 900, theme: t === "day" ? "light" : "dark", at, css: BARE }))
);
jobs.push({ name: "og", w: 1200, h: 630, theme: "light", at: ".hero", css: CARD });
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
    const out = job.name === "og" ? "assets/profile/og.png" : `assets/ride/${job.name}.webp`;
    execFileSync("python", ["-I", "-c", SAVE, png, join(ROOT, out)]);
    console.log(out);
  }
};
await Promise.all([work(), work()]);
process.exit(0);
