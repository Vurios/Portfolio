// The stills of the projects' live slides: slide-1..3.webp for every deck.
//
//   node tools/deck-stills.mjs            every slide
//   node tools/deck-stills.mjs saro:2     one of them
//
// Each slide is drawn in headless Chrome at 1600 x 1000 with motion turned
// off, so what is saved is its finished state. The strip's thumbnails are cut
// from these (run tools/thumbs.py after), and a card falls back to them when
// the live slide cannot be built. Needs Chrome, and Python with Pillow for
// the WebP. CHROME can name the browser.
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { promisify } from "node:util";
import vm from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const box = {};
vm.runInNewContext(readFileSync(join(ROOT, "js/images.js"), "utf8") + ";this.IMAGES = IMAGES", box);

const only = process.argv.slice(2);
const slides = Object.values(box.IMAGES.projects)
  .flatMap((p) => p.images)
  .filter((it) => it.type === "slide" && (!only.length || only.includes(`${it.deck}:${it.n}`)));

// The fonts go into the page as data, so no still is taken before they load
vm.runInNewContext(readFileSync(join(ROOT, "js/decks.js"), "utf8") + ";this.DECKS = DECKS", box);
const BODY = "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400;500;700&family=Atkinson+Hyperlegible+Next:wght@400;500;700&display=block";
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
async function embed(href) {
  const res = await fetch(href, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`fonts: ${res.status} for ${href}`);
  const sheet = await res.text();
  const latin = sheet.split("/* ").filter((b) => b.startsWith("latin */")).map((b) => "/* " + b);
  return (await Promise.all(latin.map(async (b) => {
    const url = b.match(/url\((https:[^)]+)\)/)[1];
    const file = Buffer.from(await (await fetch(url)).arrayBuffer());
    return b.replace(url, "data:font/woff2;base64," + file.toString("base64"));
  }))).join("\n");
}
const fonts = (await Promise.all([embed(BODY), embed(box.DECKS.faces)])).join("\n");

const run = promisify(execFile);
const tmp = mkdtempSync(join(tmpdir(), "decks-"));
const base = pathToFileURL(ROOT + "/").href;

async function still(it) {
  const name = `${it.deck}-${it.n}`;
  const page = join(tmp, name + ".html");
  const png = join(tmp, name + ".png");
  writeFileSync(
    page,
    `<!DOCTYPE html><meta charset="utf-8"><base href="${base}">
<style>${fonts}</style>
<link rel="stylesheet" href="css/decks.css"><style>body{margin:0;width:100vw;height:100vh;position:relative}</style>
<body><script src="js/decks.js"></script><script>
var d = DECKS.make(${JSON.stringify({ deck: it.deck, n: it.n, alt: "" })}); d.classList.add("is-on"); document.body.appendChild(d);
</script>`
  );
  await run(CHROME, ["--headless=new", `--user-data-dir=${join(tmp, name)}`, "--no-first-run", "--force-prefers-reduced-motion", "--hide-scrollbars", "--window-size=1600,1000", "--virtual-time-budget=8000", `--screenshot=${png}`, pathToFileURL(page).href]);
  await run("python", ["-I", "-c", "import sys; from PIL import Image; Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2], 'WEBP', quality=84, method=6)", png, join(ROOT, it.src)]);
  console.log(it.src);
}

// Four browsers at a time
const queue = [...slides];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await still(queue.shift()); }));
rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
