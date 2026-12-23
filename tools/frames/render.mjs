// The framed screenshots: every real screenshot in the project galleries,
// set in a scene drawn for it.
//
//   node tools/frames/render.mjs                    all of them
//   node tools/frames/render.mjs saro               one project
//   node tools/frames/render.mjs saro/03-track      one picture (a prefix does)
//
// Each project file here lists its scenes as { shot, wide, card }, drawn on a
// 1920 x 1200 page and on a 1280 x 800 one. Headless Chrome photographs both
// and the results go to assets/images/projects/<project>/framed/, as
// <shot>.webp (the viewer's) and <shot>-card.webp (the card's). Run
// tools/thumbs.py after. JOBS says how many browsers at once (3), and ONLY=card
// or ONLY=wide draws one of the two. Needs Chrome, and Python with Pillow for
// the WebP; CHROME can name the browser.
import { execFile } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { CH, CW, H, W } from "./kit.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const PROJECTS = ["pieces-of-home", "devtayo", "saro", "argusph", "library-assistant"];
const FONTS =
  "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,500..900&family=Atkinson+Hyperlegible+Next:wght@400;500;700&family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Courier+Prime:wght@400;700&family=Fraunces:opsz,wght@9..144,500..800&family=Instrument+Serif:ital@1&family=Kalam:wght@400;700&family=Zilla+Slab:wght@500;700&display=block";

// The fonts go into the page as data, so no picture is taken before they load
async function embed(href) {
  const agent = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
  const res = await fetch(href, { headers: { "User-Agent": agent } });
  if (!res.ok) throw new Error(`fonts: ${res.status}`);
  const latin = (await res.text()).split("/* ").filter((b) => b.startsWith("latin */")).map((b) => "/* " + b);
  const files = new Map();
  const get = async (url) => "data:font/woff2;base64," + Buffer.from(await (await fetch(url)).arrayBuffer()).toString("base64");
  return (
    await Promise.all(
      latin.map(async (b) => {
        const url = b.match(/url\((https:[^)]+)\)/)[1];
        if (!files.has(url)) files.set(url, get(url));
        return b.replace(url, await files.get(url));
      })
    )
  ).join("\n");
}

const want = process.argv.slice(2);
const jobs = [];
for (const project of PROJECTS) {
  if (want.length && !want.some((a) => a.split("/")[0] === project)) continue;
  const { scenes } = await import(pathToFileURL(join(ROOT, "tools/frames", project + ".mjs")).href);
  for (const s of scenes) if (!want.length || want.some((a) => `${project}/${s.shot}`.startsWith(a))) {
    if (process.env.ONLY !== "card") jobs.push({ project, name: s.shot, html: s.wide, w: W, h: H });
    if (process.env.ONLY !== "wide") jobs.push({ project, name: s.shot + "-card", html: s.card, w: CW, h: CH });
  }
}

const run = promisify(execFile);
const tmp = mkdtempSync(join(tmpdir(), "frames-"));
writeFileSync(join(tmp, "fonts.css"), await embed(FONTS));

async function shoot({ project, name: shot, html, w, h }) {
  const name = `${project}-${shot}`;
  const page = join(tmp, name + ".html");
  const png = join(tmp, name + ".png");
  writeFileSync(
    page,
    `<!DOCTYPE html><meta charset="utf-8"><link rel="stylesheet" href="fonts.css"><base href="${pathToFileURL(ROOT + "/").href}">
<style>*{box-sizing:border-box;margin:0}body{position:relative;width:${w}px;height:${h}px;overflow:hidden;font-family:"Atkinson Hyperlegible Next",sans-serif}svg{overflow:visible;display:block}</style>${html}`
  );
  await run(CHROME, ["--headless=new", `--user-data-dir=${join(tmp, name)}`, "--no-first-run", "--hide-scrollbars", "--allow-file-access-from-files", `--window-size=${w},${h}`, "--virtual-time-budget=4000", `--screenshot=${png}`, pathToFileURL(page).href]);
  const dir = join(ROOT, "assets/images/projects", project, "framed");
  mkdirSync(dir, { recursive: true });
  await run("python", ["-I", "-c", "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], 'WEBP', quality=86, method=5)", png, join(dir, shot + ".webp")]);
  console.log(`${project}/framed/${shot}.webp`);
}

const queue = [...jobs];
await Promise.all(Array.from({ length: Number(process.env.JOBS) || 3 }, async () => { while (queue.length) await shoot(queue.shift()); }));
rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
