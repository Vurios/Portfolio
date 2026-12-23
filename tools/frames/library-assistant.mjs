// The book collection system: a catalogue card, drawn out of its drawer. The
// screen is mounted on the card under a call number, and the reading room
// stands round it.
import { at, circle, grain, H, line, path, rect, rng, shadow, svg, W } from "./kit.mjs";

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
const S = { x: 380, y: 262, w: 1160, h: 725 };
const FRONT = 1050;
const corner = (x, y, turn) => at(x, y, 1, `<g ${shadow(3, 3, 0.25)}>${path("M-12 -12H58L-12 58Z", OAK)}</g>`, turn);
function scene(shot, call, t, sub, drawer, { left, right, seed }) {
  // two other cards behind, with their guide tabs up
  const behind = `<g ${shadow(6, 8, 0.25)}>${path(`M276 ${H}V96H420L436 62H616L632 96H1644V${H}Z`, "#e8d9b4")}</g><g ${shadow(6, 8, 0.25)}>${path(`M262 ${H}V84H1360L1376 48H1560L1576 84H1658V${H}Z`, "#f1e6c8")}</g>`;
  const pulls = [330, 960, 1590].map((x, i) => rect(x - 128, FRONT + 26, 256, 62, "#d9b463", 8, `style="filter:drop-shadow(0 4px 4px rgba(60,30,8,.45))"`) + rect(x - 116, FRONT + 35, 232, 44, CREAM, 4) + `<text x="${x}" y="${FRONT + 67}" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="30" fill="#4a2c14">${drawer[i]}</text>`).join("");
  return {
    shot,
    html:
      `<div style="position:absolute;inset:0;background:${WALL}"></div>` +
      svg(
        [[0, 470, seed], [0, 760, seed + 1]].map(([x, y, s]) => shelf(x, y, 262, s, 1) + board(x - 10, y, 272)).join("") +
          [[1658, 470, seed + 2], [1658, 760, seed + 3]].map(([x, y, s]) => shelf(x, y, 262, s, 0) + board(x, y, 272)).join("") +
          at(128, FRONT, 0.98, left) + at(1792, FRONT, 0.98, right) + behind +
          `<g ${shadow(10, 14, 0.35)}>${rect(250, 74, 1420, H, CREAM, 14)}</g>` +
          line(`M340 90V${FRONT}`, "#e0897a", 4) + [236, 1010].map((y) => line(`M262 ${y}H1658`, "#a9cfd8", 3)).join("") +
          `<text x="380" y="146" font-family="Zilla Slab" font-weight="700" font-size="74" letter-spacing="-1.4" fill="${INK}">${t}</text><text x="380" y="204" font-size="38" font-weight="500" fill="#4d6a70">${sub}</text>` +
          `<text x="1636" y="140" text-anchor="end" font-family="Courier Prime" font-weight="700" font-size="42" fill="${RUST}">${call}</text>`
      ) +
      `<img src="${SHOTS + shot}.webp" style="position:absolute;left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px;box-shadow:0 5px 14px rgba(28,58,66,.4)" alt="">` +
      svg(corner(S.x, S.y, 0) + corner(S.x + S.w, S.y, 90) + corner(S.x + S.w, S.y + S.h, 180) + corner(S.x, S.y + S.h, 270) + `<g style="filter:drop-shadow(0 -8px 10px rgba(30,14,2,.35))">${rect(-20, FRONT, W + 40, H, OAK)}</g>` + rect(-20, FRONT, W + 40, 12, "#d49a5c") + rect(-20, FRONT + 104, W + 40, 60, OAK2) + pulls) +
      grain(0.1),
  };
}

export const scenes = [
  scene("02-login", "027.7", "An AI library system for Polangui", "Capstone project, Bicol University Polangui Campus", ["A - F", "WELCOME", "S - Z"], { left: plant, right: lamp, seed: 3 }),
  scene("03-book-collection", "025.3", "Every book, one search away", "Titles, copies, programs and years in one list", ["TITLES", "AUTHORS", "TOPICS"], { left: glasses + at(0, -62, 0.9, pile(3, 5)), right: globe, seed: 13 }),
  scene("04-ai-cover-scan", "006.3", "Snap a cover, skip the typing", "AI reads the book and fills in the form", ["NEW BOOKS", "SCAN", "SAVE"], { left: camera, right: pile(6, 8), seed: 23 }),
  scene("05-library-assistant-chat", "025.5", "Ask, and the catalog answers", "Counts, holdings and directions in plain words", ["ASK", "SEARCH", "FIND"], { left: bubble, right: plant, seed: 33 }),
  scene("06-collection-analysis", "025.2", "Enough books for every program?", "Students counted, books counted, gaps shown", ["STUDENTS", "BOOKS", "GAPS"], { left: bars, right: magnifier, seed: 43 }),
  scene("07-narrative-report", "378", "The report writes itself", "Accreditation evidence, straight from the live collection", ["FACTS", "REPORT", "ACTION"], { left: printer, right: at(0, 0, 1.5, stampPad), seed: 53 }),
];
