// Photographs the hero for the card that links to the site show.
//
//   node tools/stills.mjs http://127.0.0.1:5180/
//
// Give it the address the site is being served at. It writes
// assets/profile/og.png. Needs Chrome (CHROME can name it) and Python with
// Pillow.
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

const CARD = `html{scrollbar-gutter:auto!important}[class^=kuro],.sidebar,.topbar,.tv__guide,.hero__links,.hero__status,.section,.foot{display:none!important}.main{margin:0!important;padding:0 4.5rem!important}.hero{padding-top:8.6rem!important}.hero__grid{gap:2rem!important}.hero__name{font-size:100px!important;margin:0!important}.hero__role{margin-top:2rem!important}.hero__intro{max-width:25em!important;font-size:21px!important}`;

async function shoot(port, { name, w, h, theme, css }) {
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
  await sleep(5200);
  const { data } = await send("Page.captureScreenshot", { format: "png" });
  const png = join(tmp, name + ".png");
  writeFileSync(png, Buffer.from(data, "base64"));
  ws.send(JSON.stringify({ id: 0, method: "Browser.close" }));
  await sleep(200);
  chrome.kill();
  return png;
}

const png = await shoot(9400, { name: "og", w: 1200, h: 630, theme: "dark", css: CARD });
const SAVE = `
import sys
from PIL import Image
Image.open(sys.argv[1]).convert("RGB").save(sys.argv[2], optimize=True)
`;
execFileSync("python", ["-I", "-c", SAVE, png, join(ROOT, "assets/profile/og.png")]);
console.log("assets/profile/og.png");
process.exit(0);
