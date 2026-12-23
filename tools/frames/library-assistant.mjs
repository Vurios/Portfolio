// The book collection system: the reading room. The screen is mounted, whole,
// on a catalogue card pulled up from its drawer, call number and all; the
// shelves run down both sides, and Kuro the cat has found a place on them.
import { at, circle, crop, grain, line, path, rect, rng, shadow, svg, W, whole } from "./kit.mjs";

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

/** Kuro, loafing, asleep, or sitting up with a book; feet on y = 0. */
const ears = (x, y) => path(`M${x - 34} ${y + 6}L${x - 30} ${y - 40}L${x - 6} ${y - 22}ZM${x + 34} ${y + 6}L${x + 30} ${y - 40}L${x + 6} ${y - 22}Z`, "#171820");
const face = (x, y, open) => ears(x, y) + circle(x, y, 35, "#171820") + (open ? circle(x - 14, y - 2, 9, "#ffd23a") + circle(x + 14, y - 2, 9, "#ffd23a") + rect(x - 16, y - 9, 4, 14, "#171820", 2) + rect(x + 12, y - 9, 4, 14, "#171820", 2) : line(`M${x - 22} ${y}q8 8 16 0M${x + 6} ${y}q8 8 16 0`, "#ffd23a", 5)) + path(`M${x - 5} ${y + 9}H${x + 5}L${x} ${y + 15}Z`, "#e58b8b");
const loaf = `<g ${by}>${path("M-82 0C-96 -66 -40 -78 10 -70C70 -66 92 -44 86 0Z", "#171820")}${line("M80 -10Q112 -14 104 -44", "#171820", 17)}</g>${face(-46, -62, true)}`;
const asleep = `<g ${by}>${path("M-90 0C-96 -58 -30 -66 20 -60C74 -56 94 -34 88 0Z", "#171820")}${line("M84 -8C60 14 0 6 -30 -4", "#23252f", 17)}</g>${face(-54, -36, false)}<g font-family="Zilla Slab" font-weight="700" fill="#e9f3f2"><text x="0" y="-84" font-size="30">z</text><text x="22" y="-106" font-size="38">z</text></g>`;
const sitting = `<g ${by}>${path("M-44 0C-52 -62 -34 -98 0 -98S52 -62 44 0Z", "#171820")}${line("M40 -8Q84 -8 78 -48", "#171820", 17)}</g>${face(0, -116, true)}${path("M-16 -80L0 -70L16 -80L12 -66L0 -72L-12 -66Z", RUST)}`;
/** A pot of ivy hanging over the edge of a shelf. */
const ivy = `<g ${by}>${[[-26, 96], [0, 150], [28, 118]].map(([x, y], i) => line(`M${x * 0.5} -30Q${x * 1.5} 20 ${x} ${y}`, "#3f8f6b", 5) + [0.25, 0.5, 0.75, 1].map((k, j) => path("M0 0Q-20 -10 -16 -30Q6 -26 0 0Z", (i + j) % 2 ? "#58b183" : "#3f9a6b", `transform="translate(${(x * (0.6 + 0.6 * Math.sin(k * 3))).toFixed(0)} ${(y * k).toFixed(0)}) rotate(${j % 2 ? 60 : -30})"`)).join("")).join("")}${path("M-40 -58H40L32 0H-32Z", CREAM)}</g>${rect(-45, -66, 90, 16, "#e8d9b4", 5)}`;

/* ---- the card and its drawer ---- */
const S = { x: 286, y: 178, w: 1348 };
const TALL = (S.w * 10) / 16, FRONT = 1066;
const corner = (x, y, turn) => at(x, y, 1, `<g ${shadow(3, 3, 0.25)}>${path("M-13 -13H26L-13 26Z", OAK)}</g>`, turn);
const plank = (x, y) => rect(x, y, 256, 22, OAK) + rect(x, y + 14, 256, 9, OAK2);
/** A lamp over the room, and the light it gives. */
const pendant = (x) => line(`M${x} -20V60`, "#123a45", 6) + path(`M${x - 58} 112Q${x - 50} 58 ${x} 56Q${x + 50} 58 ${x + 58} 112Z`, "#e9a23b") + rect(x - 58, 108, 116, 9, "#fff3cf", 4) + path(`M${x - 58} 117H${x + 58}L${x + 150} 470H${x - 150}Z`, "#ffe7a8", 'opacity=".10"');
/**
 * What is on the shelves. left and right each have a top and a middle shelf,
 * and the drawer's own top: a drawing, or a number to fill a shelf with books.
 */
function scene(shot, call, t, sub, drawer, { left, right, view = whole }) {
  const row = (x, list) => [[0, 402], [1, 716]].map(([i, y]) => (typeof list[i] === "number" ? shelf(x, y, 252, list[i], 0) : list[i] ? at(x + 116, y, 0.94, list[i]) : "") + plank(x - 4, y)).join("") + at(x + 116, FRONT, 0.96, list[2]);
  const behind = `<g ${shadow(6, 8, 0.25)}>${path("M254 1200V44H372L386 14H560L574 44H1666V1200Z", "#e8d9b4")}</g><g ${shadow(6, 8, 0.25)}>${path("M246 1200V36H1360L1374 8H1556L1570 36H1674V1200Z", "#f1e6c8")}</g>`;
  const pulls = [330, 960, 1590].map((x, i) => rect(x - 140, FRONT + 30, 280, 68, "#d9b463", 8, 'style="filter:drop-shadow(0 4px 4px rgba(60,30,8,.45))"') + rect(x - 128, FRONT + 39, 256, 50, CREAM, 4) + `<text x="${x}" y="${FRONT + 75}" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="35" fill="#4a2c14">${drawer[i]}</text>`).join("");
  return {
    shot,
    html:
      `<div style="position:absolute;inset:0;background:${WALL}"></div>` +
      svg(
        pendant(118) + pendant(1802) + row(0, left) + row(1688, right) + behind + `<g ${shadow(10, 14, 0.35)}>${rect(238, 26, 1444, 1200, CREAM, 14)}</g>` +
          line("M266 40V1066", "#e0897a", 4) + [160, 1036].map((y) => line(`M246 ${y}H1674`, "#a9cfd8", 3)).join("") +
          `<text x="290" y="92" font-family="Zilla Slab" font-weight="700" font-size="70" letter-spacing="-1.4" fill="${INK}">${t}</text><text x="290" y="142" font-size="36" font-weight="500" fill="#4d6a70">${sub}</text><text x="1634" y="96" text-anchor="end" font-family="Courier Prime" font-weight="700" font-size="50" fill="${RUST}">${call}</text>`
      ) +
      crop(SHOTS + shot + ".webp", view, S.x, S.y, S.w, "box-shadow:0 5px 14px rgba(28,58,66,.4)") +
      svg(corner(S.x, S.y, 0) + corner(S.x + S.w, S.y, 90) + corner(S.x + S.w, S.y + TALL, 180) + corner(S.x, S.y + TALL, 270) + `<g style="filter:drop-shadow(0 -8px 10px rgba(30,14,2,.35))">${rect(-20, FRONT, W + 40, 200, OAK)}</g>` + rect(-20, FRONT, W + 40, 12, "#d49a5c") + [640, 1280].map((x) => rect(x - 3, FRONT + 12, 6, 200, OAK2)).join("") + pulls) +
      grain(0.09),
  };
}

const LOOKS = at(0, 0, 1.5, stampPad);
export const scenes = [
  scene("02-login", "027.7", "An AI library system for Polangui", "Capstone project, Bicol University Polangui Campus", ["A - F", "WELCOME", "S - Z"], { left: [3, ivy, plant], right: [asleep, 6, lamp], view: [104, 64, 1392, 870] }),
  scene("03-book-collection", "025.3", "Every book, one search away", "Titles, copies, programs and years in one list", ["TITLES", "AUTHORS", "TOPICS"], { left: [loaf, 13, glasses + at(0, -62, 0.9, pile(3, 5))], right: [15, 16, globe] }),
  scene("04-ai-cover-scan", "006.3", "Snap a cover, skip the typing", "AI reads the book and fills in the form", ["NEW BOOKS", "SCAN", "SAVE"], { left: [23, 24, camera], right: [25, sitting, pile(6, 8)] }),
  scene("05-library-assistant-chat", "025.5", "Ask, and the catalog answers", "Counts, holdings and directions in plain words", ["ASK", "SEARCH", "FIND"], { left: [33, sitting, bubble], right: [ivy, 36, plant] }),
  scene("06-collection-analysis", "025.2", "Enough books for every program?", "Students counted, books counted, gaps shown", ["STUDENTS", "BOOKS", "GAPS"], { left: [43, 44, bars], right: [45, loaf, magnifier] }),
  scene("07-narrative-report", "378", "The report writes itself", "Accreditation evidence, straight from the live collection", ["FACTS", "REPORT", "ACTION"], { left: [asleep, 54, printer], right: [55, ivy, LOOKS] }),
];
