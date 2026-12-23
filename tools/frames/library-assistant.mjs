// The book collection system: a catalogue card standing in its drawer. The
// card's left side is written like a catalogue card, call number first; the
// screen is mounted on the right, with one part of it taped on larger.
import { at, cardTitle, CH, circle, column, crop, CW, grain, H, line, path, rect, rng, shadow, svg, W } from "./kit.mjs";

const SHOTS = "assets/images/projects/library-assistant/";
const WALL = "#1d5361", OAK = "#b97a42", OAK2 = "#9c6233", CREAM = "#fbf4e3", INK = "#1c3a42", RUST = "#d9692b";
const by = shadow(8, 8, 0.32);
const COVERS = ["#c4532d", "#2a8a97", "#e9a23b", "#2f5d8c", "#8a4777", "#3f8f6b", "#d9723a", "#c9607f", "#b23a48", "#5a6fb5", "#e6d3a8"];

/* ---- shelves of books down both sides ---- */
function shelf(x, y, w, seed, lean) {
  const R = rng(seed);
  let s = "", cx = x + 8;
  while (cx < x + w - 52) {
    const bw = 24 + R() * 22, bh = 120 + R() * 62, c = COVERS[Math.floor(R() * COVERS.length)];
    s += rect(cx, y - bh, bw, bh, c, 4) + rect(cx, y - bh + 16, bw, 6, "#ffffff77") + rect(cx, y - 26, bw, 6, "#ffffff77") + (R() > 0.5 ? rect(cx + bw / 2 - 3, y - bh + 40, 6, bh - 84, "#ffffff55", 3) : "");
    cx += bw + 3;
    if (lean && cx > x + w * 0.45 && R() > 0.6) break;
  }
  return s;
}
const board = (x, y, w) => rect(x, y, w, 22, OAK) + rect(x, y + 14, w, 9, OAK2);

/* ---- what stands in the reading room, feet on y = 0 ---- */
const plant = `<g ${by}>${[[-62, -150, -26], [-34, -190, -10], [4, -206, 4], [40, -182, 16], [66, -140, 30]].map(([x, y], i) => path(`M0 -70Q${x * 0.9 - 20} ${y * 0.7} ${x} ${y}Q${x * 0.6 + 26} ${y * 0.66} 0 -70Z`, i % 2 ? "#3f9a6b" : "#58b183")).join("")}${path("M-46 -78H46L34 0H-34Z", RUST)}</g>${rect(-52, -88, 104, 19, "#b9541e", 5)}`;
const globe = `<g ${by}>${path("M-44 0H44L30 -18H-30Z", OAK2)}${rect(-5, -46, 10, 32, OAK2)}${line("M58 -156A86 86 0 1 1 -30 -196", OAK2, 10)}${circle(0, -116, 66, "#58a8c9")}</g>${path("M-50 -146C-20 -186 10 -150 -6 -126S-46 -96 -62 -108Z", "#7cc08a")}${path("M14 -98C40 -112 66 -110 62 -92C52 -66 30 -54 16 -58Z", "#7cc08a")}`;
const camera = `<g ${by}>${rect(-86, -116, 172, 116, "#22303a", 18)}${rect(-38, -138, 62, 30, "#22303a", 8)}${circle(0, -54, 44, "#dfe9ec")}</g>${circle(0, -54, 31, "#2a8a97")}${circle(0, -54, 17, "#17434f")}${circle(-9, -64, 7, "#fff")}${circle(62, -94, 8, RUST)}`;
const pile = (n, seed) => { const R = rng(seed); let s = ""; for (let i = 0; i < n; i++) { const w = 150 - R() * 34, x = -w / 2 + (R() - 0.5) * 18; s += rect(x, -(i + 1) * 30, w, 28, COVERS[Math.floor(R() * 10)], 5) + rect(x + w - 26, -(i + 1) * 30, 7, 28, "#ffffff77") + rect(x + 16, -(i + 1) * 30, 7, 28, "#ffffff77"); } return `<g ${by}>${s}</g>`; };
const bars = `<g ${by}>${[[-78, 96, 1], [-36, 148, 3], [6, 118, 5], [48, 186, 0]].map(([x, h, c]) => rect(x, -h, 34, h, COVERS[c], 4) + rect(x, -h + 14, 34, 6, "#ffffff77") + rect(x, -20, 34, 6, "#ffffff77")).join("")}</g>`;
const printer = `<g ${by}>${rect(-58, -190, 116, 96, CREAM, 3)}${rect(-92, -112, 184, 88, "#dfe9ec", 14)}${rect(-70, -52, 140, 60, "#fff", 3)}</g>${[0, 1, 2, 3].map((i) => rect(-42, -172 + i * 17, i === 3 ? 48 : 84, 7, "#b8c9cc", 3)).join("")}${circle(66, -92, 7, "#3f9a6b")}${[0, 1].map((i) => rect(-52, -36 + i * 16, 104 - i * 34, 7, "#b8c9cc", 3)).join("")}`;

/* ---- the card and its drawer ---- */
const FULL = [0, 0, 1600, 1000];
const TYPE = "font-family:'Zilla Slab';font-weight:700";
const corner = (x, y, turn, k = 1) => at(x, y, k, `<g ${shadow(3, 3, 0.25)}>${path("M-12 -12H52L-12 52Z", OAK)}</g>`, turn);
const corners = (x, y, w, h, k = 1) => corner(x, y, 0, k) + corner(x + w, y, 90, k) + corner(x + w, y + h, 180, k) + corner(x, y + h, 270, k);
const drawer = (w, y, label, k = 1) => `<g style="filter:drop-shadow(0 -8px 10px rgba(30,14,2,.3))">${rect(-20, y, w + 40, 200, OAK)}</g>` + rect(-20, y, w + 40, 11 * k, "#d49a5c") + (label ? rect(w / 2 - 150, y + 26, 300, 52, "#d9b463", 8) + rect(w / 2 - 140, y + 33, 280, 38, CREAM, 4) + `<text x="${w / 2}" y="${y + 61}" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="28" fill="#4a2c14">${label}</text>` : "");
/** A detail taped on: white border, a strip of tape at the top. */
const taped = (src, [view, x, y, w, turn = -1]) => {
  const h = (view[3] * w) / view[2];
  return `<div style="position:absolute;inset:0;transform:rotate(${turn}deg);transform-origin:${x + w / 2}px ${y + h / 2}px">${crop(src, view, x, y, w, "border-radius:10px;border:13px solid #fff;box-sizing:content-box;margin:-13px;box-shadow:0 22px 46px rgba(16,36,42,.5)")}${svg(path(`M${x + w / 2 - 80} ${y - 38}L${x + w / 2 + 76} ${y - 43}L${x + w / 2 + 82} ${y + 8}L${x + w / 2 - 76} ${y + 13}Z`, "#e9a23bd9"))}</div>`;
};
/** A detail under a reading glass: its middle in the screen, where the glass lies, its size. */
const glass = (src, [cx, cy, x, y, r, k]) =>
  svg(`<g ${shadow(16, 18, 0.4)}>${line(`M${x + r * 0.72} ${y + r * 0.72}L${x + r * 1.24} ${y + r * 1.24}`, OAK2, 42)}${circle(x, y, r + 16, "#22303a")}</g>`) +
  crop(src, [cx - r / k, cy - r / k, (r * 2) / k, (r * 2) / k], x - r, y - r, r * 2, "border-radius:50%") +
  svg(line(`M${x - r * 0.8} ${y - r * 0.28}A${r * 0.86} ${r * 0.86} 0 0 1 ${x - r * 0.3} ${y - r * 0.8}`, "#ffffffb0", 11));
/** thing: what stands on the drawer, under the words. close: what the card picture shows. */
function scene(shot, call, t, sub, label, { thing, seed, view = FULL, detail, lens, close }) {
  const src = SHOTS + shot + ".webp";
  const S = { x: 716, y: 208, w: 1030 };
  const h = (view[3] * S.w) / view[2];
  const C = { x: 114, y: 170, w: 1052, h: 536 };
  const shelves = (w, ys) => ys.map((y, i) => shelf(-30, y, w + 80, seed + i, 0) + board(-10, y, w + 20)).join("");
  const F = 1100;
  return {
    shot,
    wide:
      `<div style="position:absolute;inset:0;background:${WALL}"></div>` +
      svg(shelves(W, [330, 640, 950]) + `<g ${shadow(6, 8, 0.25)}>${path(`M150 ${H}V84H1300L1318 44H1540L1558 84H1770V${H}Z`, "#e8d9b4")}</g><g ${shadow(10, 16, 0.35)}>${rect(110, 100, 1700, H, CREAM, 16)}</g>` + line(`M646 118V${H}`, "#e0897a", 4) + [200, 860].map((y) => line(`M128 ${y}H620`, "#a9cfd8", 3)).join("")) +
      `<div style="position:absolute;left:176px;top:138px;font:700 44px 'Courier Prime';color:${RUST}">${call}</div>` +
      column(176, 224, 420, 600, `<div style="${TYPE};font-size:78px;line-height:.98;letter-spacing:-1.8px;color:${INK}">${t}</div><div style="font-size:36px;line-height:1.3;font-weight:500;color:#4d6a70">${sub}</div>`) +
      crop(src, view, S.x, S.y, S.w, "box-shadow:0 5px 14px rgba(28,58,66,.4)") + svg(corners(S.x, S.y, S.w, h)) + (detail ? taped(src, detail) : "") + (lens ? glass(src, lens) : "") +
      svg(drawer(W, F, label) + at(380, F + 2, 1, thing)) + grain(0.09),
    card:
      `<div style="position:absolute;inset:0;background:${WALL}"></div>` +
      svg(shelves(CW, [260, 540]) + `<g ${shadow(8, 12, 0.32)}>${rect(60, 24, 1160, CH, CREAM, 14)}</g>` + line("M74 136H1206", "#a9cfd8", 3), "", CW, CH) +
      crop(src, [...close, (close[2] * C.h) / C.w], C.x, C.y, C.w, "box-shadow:0 5px 14px rgba(28,58,66,.4)") + svg(corners(C.x, C.y, C.w, C.h, 0.8) + drawer(CW, 742, "", 0.8), "", CW, CH) + grain(0.09, 0.7, CW, CH) +
      cardTitle(t, `${TYPE};font-size:60px;letter-spacing:-1.4px;color:${INK}`, 40, 84),
  };
}

export const scenes = [
  scene("02-login", "027.7", "An AI library system for Polangui", "Capstone project, Bicol University Polangui Campus", "WELCOME", { view: [196, 52, 1208, 866], close: [240, 74, 1112], thing: plant, seed: 3 }),
  scene("03-book-collection", "025.3", "Every book, one search away", "Titles, copies, programs and years in one list", "TITLES", { lens: [440, 430, 958, 770, 226, 1.36], close: [274, 268, 1000], thing: pile(4, 5), seed: 13 }),
  scene("04-ai-cover-scan", "006.3", "Snap a cover, skip the typing", "AI reads the book and fills in the form", "NEW BOOKS", { detail: [[414, 196, 762, 234], 800, 700, 860], close: [396, 30, 800], thing: camera, seed: 23 }),
  scene("05-library-assistant-chat", "025.5", "Ask, and the catalog answers", "Counts, holdings and directions in plain words", "ASK", { detail: [[1178, 346, 388, 562], 1240, 380, 440, 1], close: [760, 340, 830], thing: globe, seed: 33 }),
  scene("06-collection-analysis", "025.2", "Enough books for every program?", "Students counted, books counted, gaps shown", "NUMBERS", { detail: [[316, 410, 504, 228], 760, 640, 640], close: [294, 344, 1280], thing: bars, seed: 43 }),
  scene("07-narrative-report", "378", "The report writes itself", "Accreditation evidence, straight from the live collection", "REPORTS", { detail: [[304, 652, 624, 240], 770, 720, 800], close: [298, 464, 946], thing: printer, seed: 53 }),
];
