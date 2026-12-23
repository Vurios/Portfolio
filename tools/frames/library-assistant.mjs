// The book collection system: a catalogue card, drawn out of its drawer. The
// screen is mounted on the card under a call number, the part worth reading
// is taped on top at twice the size, and the reading room stands round it.
import { at, circle, crop, grain, H, headline, line, path, rect, rng, shadow, svg, T, W } from "./kit.mjs";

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
const lamp = `<g ${by}>${rect(-50, -16, 100, 16, "#caa062", 8)}${rect(-6, -150, 12, 138, "#caa062")}${path("M-52 -214H52L78 -140H-78Z", "#2f8f7a")}</g>${path("M-52 -214H52L58 -198H-58Z", "#57c2aa")}${path("M-70 -140H70L62 -128H-62Z", "#ffe7a8")}`;
const globe = `<g ${by}>${path("M-44 0H44L30 -18H-30Z", OAK2)}${rect(-5, -46, 10, 32, OAK2)}${line("M58 -156A86 86 0 1 1 -30 -196", OAK2, 10)}${circle(0, -116, 66, "#58a8c9")}</g>${path("M-50 -146C-20 -186 10 -150 -6 -126S-46 -96 -62 -108Z", "#7cc08a")}${path("M14 -98C40 -112 66 -110 62 -92C52 -66 30 -54 16 -58Z", "#7cc08a")}`;
const camera = `<g ${by}>${rect(-86, -116, 172, 116, "#22303a", 18)}${rect(-38, -138, 62, 30, "#22303a", 8)}${circle(0, -54, 44, "#dfe9ec")}</g>${circle(0, -54, 31, "#2a8a97")}${circle(0, -54, 17, "#17434f")}${circle(-9, -64, 7, "#fff")}${circle(62, -94, 8, RUST)}`;
const pile = (n, seed) => { const R = rng(seed); let s = ""; for (let i = 0; i < n; i++) { const w = 150 - R() * 34, x = -w / 2 + (R() - 0.5) * 18; s += rect(x, -(i + 1) * 30, w, 28, COVERS[Math.floor(R() * 10)], 5) + rect(x + w - 26, -(i + 1) * 30, 7, 28, "#ffffff77") + rect(x + 16, -(i + 1) * 30, 7, 28, "#ffffff77"); } return `<g ${by}>${s}</g>`; };
const glasses = `<g ${by} fill="none" stroke="#22303a" stroke-width="9"><circle cx="-38" cy="-30" r="28"/><circle cx="38" cy="-30" r="28"/><path d="M-10 -34Q0 -44 10 -34"/></g>`;
const bubble = `<g ${by}>${path("M-92 -170H92Q108 -170 108 -154V-66Q108 -50 92 -50H10L-26 -10V-50H-92Q-108 -50 -108 -66V-154Q-108 -170 -92 -170Z", CREAM)}</g><text y="-82" text-anchor="middle" font-family="Zilla Slab" font-weight="700" font-size="84" fill="${RUST}">?</text>`;
const bars = `<g ${by}>${[[-78, 96, 1], [-36, 148, 3], [6, 118, 5], [48, 186, 0]].map(([x, h, c]) => rect(x, -h, 34, h, COVERS[c], 4) + rect(x, -h + 14, 34, 6, "#ffffff77") + rect(x, -20, 34, 6, "#ffffff77")).join("")}</g>`;
const printer = `<g ${by}>${rect(-58, -190, 116, 96, CREAM, 3)}${rect(-92, -112, 184, 88, "#dfe9ec", 14)}${rect(-70, -52, 140, 60, "#fff", 3)}</g>${[0, 1, 2, 3].map((i) => rect(-42, -172 + i * 17, i === 3 ? 48 : 84, 7, "#b8c9cc", 3)).join("")}${circle(66, -92, 7, "#3f9a6b")}${[0, 1].map((i) => rect(-52, -36 + i * 16, 104 - i * 34, 7, "#b8c9cc", 3)).join("")}`;
const stampPad = `<g ${by}>${rect(-26, -110, 52, 50, OAK2, 20)}${path("M-14 -64H14L22 -26H-22Z", OAK)}${rect(-58, -30, 116, 30, "#22303a", 6)}</g>`;
const magnifier = `<g ${by}>${line("M30 -52L84 0", OAK2, 19)}<circle cx="-14" cy="-98" r="58" fill="#cfe9ec" stroke="#22303a" stroke-width="14"/></g>${path("M-48 -112A40 40 0 0 1 -18 -136", "none", 'stroke="#fff" stroke-width="9" stroke-linecap="round"')}`;

/* ---- the card and its drawer ---- */
const FULL = [0, 0, 1600, 1000];
const S = { x: 186, y: 196, w: 1548 };
const corner = (x, y, turn) => at(x, y, 1, `<g ${shadow(3, 3, 0.25)}>${path("M-12 -12H58L-12 58Z", OAK)}</g>`, turn);
const corners = (x, y, w, h) => corner(x, y, 0) + corner(x + w, y, 90) + corner(x + w, y + h, 180) + corner(x, y + h, 270);
const drawer = (w, y, h) => `<g style="filter:drop-shadow(0 -8px 10px rgba(30,14,2,.35))">${rect(-20, y, w + 40, h, OAK)}</g>` + rect(-20, y, w + 40, 11, "#d49a5c") + rect(-20, y + 46, w + 40, 80, OAK2);
/** A detail taped on: white border, a strip of tape at the top. */
const taped = (src, [view, x, y, w, turn = -1.2]) => {
  const h = (view[3] * w) / view[2];
  return `<div style="position:absolute;inset:0;transform:rotate(${turn}deg);transform-origin:${x + w / 2}px ${y + h / 2}px">${crop(src, view, x, y, w, "border-radius:10px;border:14px solid #fff;box-sizing:content-box;margin:-14px;box-shadow:0 26px 52px rgba(16,36,42,.55)")}${svg(path(`M${x + w / 2 - 92} ${y - 42}L${x + w / 2 + 88} ${y - 48}L${x + w / 2 + 94} ${y + 10}L${x + w / 2 - 88} ${y + 16}Z`, "#e9a23bd9"))}</div>`;
};
/** A detail under a reading glass: its middle in the screen, where the glass lies, its size. */
const glass = (src, [cx, cy, x, y, r, k]) =>
  svg(`<g ${shadow(18, 20, 0.45)}>${line(`M${x + r * 0.72} ${y + r * 0.72}L${x + r * 1.3} ${y + r * 1.3}`, OAK2, 54)}${circle(x, y, r + 20, "#22303a")}</g>`) +
  crop(src, [cx - r / k, cy - r / k, (r * 2) / k, (r * 2) / k], x - r, y - r, r * 2, "border-radius:50%;box-shadow:inset 0 0 50px rgba(20,60,70,.35)") +
  svg(line(`M${x - r * 0.8} ${y - r * 0.28}A${r * 0.86} ${r * 0.86} 0 0 1 ${x - r * 0.3} ${y - r * 0.8}`, "#ffffffb0", 13));
function scene(shot, call, t, sub, { left, right, seed, view = FULL, detail, lens, close }) {
  const src = SHOTS + shot + ".webp";
  const h = (view[3] * S.w) / view[2];
  const shelves = (w, ys, reach) => ys.map((y, i) => shelf(0, y, reach, seed + i, 0) + board(-10, y, reach + 10) + shelf(w - reach, y, reach, seed + i + 4, 0) + board(w - reach, y, reach + 10)).join("");
  const card = (x, y, w, bottom) =>
    `<g ${shadow(6, 8, 0.25)}>${path(`M${x + 24} ${bottom}V${y + 14}H${x + 180}L${x + 196} ${y - 20}H${x + 376}L${x + 392} ${y + 14}H${x + w - 24}V${bottom}Z`, "#e8d9b4")}</g><g ${shadow(10, 14, 0.35)}>${rect(x, y + 20, w, bottom, CREAM, 14)}</g>`;
  const P = { x: 82, y: 262, w: 916, h: 744 };
  return {
    shot,
    wide:
      `<div style="position:absolute;inset:0;background:${WALL}"></div>` +
      svg(
        shelves(W, [400, 690, 980], 250) + card(130, 18, 1660, H) + `${line(`M166 40V${H}`, "#e0897a", 4)}` + line("M142 176H1778", "#a9cfd8", 3) +
          `<text x="190" y="112" font-family="Zilla Slab" font-weight="700" font-size="76" letter-spacing="-1.5" fill="${INK}">${t}</text><text x="192" y="160" font-size="36" font-weight="500" fill="#4d6a70">${sub}</text>` +
          `<text x="1736" y="106" text-anchor="end" font-family="Courier Prime" font-weight="700" font-size="46" fill="${RUST}">${call}</text>`
      ) +
      crop(src, view, S.x, S.y, S.w, "box-shadow:0 5px 14px rgba(28,58,66,.4)") + svg(corners(S.x, S.y, S.w, h)) +
      (detail ? taped(src, detail) : "") + (lens ? glass(src, lens) : "") +
      svg(drawer(W, 1150, 60) + at(98, 1152, 1.06, left) + at(1822, 1152, 1.06, right)) + grain(0.09),
    tall:
      `<div style="position:absolute;inset:0;background:${WALL}"></div>` +
      svg(shelves(T, [430, 720, 1000], 200) + card(36, 6, 1008, T) + line("M48 236H1032", "#a9cfd8", 3), "", T, T) +
      crop(src, [...close, (close[2] * P.h) / P.w], P.x, P.y, P.w, "box-shadow:0 5px 14px rgba(28,58,66,.4)") +
      svg(corners(P.x, P.y, P.w, P.h) + drawer(T, 1034, 60) + at(76, 1036, 0.78, left) + at(1004, 1036, 0.78, right), "", T, T) + grain(0.09, 0.7, T, T) +
      headline(t, `left:80px;width:920px;font:700 84px/.98 'Zilla Slab';letter-spacing:-1.8px;color:${INK}`),
  };
}

export const scenes = [
  scene("02-login", "027.7", "An AI library system for Polangui", "Capstone project, Bicol University Polangui Campus", { view: [196, 52, 1208, 755], close: [262, 214, 546], left: plant, right: lamp, seed: 3 }),
  scene("03-book-collection", "025.3", "Every book, one search away", "Titles, copies, programs and years in one list", { lens: [452, 430, 640, 700, 330, 1.95], close: [286, 268, 600], left: pile(4, 5), right: globe, seed: 13 }),
  scene("04-ai-cover-scan", "006.3", "Snap a cover, skip the typing", "AI reads the book and fills in the form", { detail: [[414, 196, 762, 234], 330, 360, 1240], close: [410, 36, 770], left: camera, right: pile(6, 8), seed: 23 }),
  scene("05-library-assistant-chat", "025.5", "Ask, and the catalog answers", "Counts, holdings and directions in plain words", { detail: [[1178, 346, 388, 562], 1066, 212, 610, 1.2], close: [1136, 346, 460], left: at(16, 0, 0.9, bubble), right: plant, seed: 33 }),
  scene("06-collection-analysis", "025.2", "Enough books for every program?", "Students counted, books counted, gaps shown", { detail: [[316, 410, 504, 228], 210, 470, 920], close: [308, 344, 516], left: bars, right: magnifier, seed: 43 }),
  scene("07-narrative-report", "378", "The report writes itself", "Accreditation evidence, straight from the live collection", { detail: [[304, 652, 624, 240], 210, 720, 1120], close: [300, 464, 640], left: printer, right: at(0, 0, 1.4, stampPad), seed: 53 }),
];
