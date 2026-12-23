// ARGUSPH: a case file open on the duty desk, under the desk lamp. The screen
// is the print clipped to the folder, whole; numbered evidence markers stand on
// its edge, level with what they point out, and the key under it says what.
import { at, box, circle, crop, grain, line, path, phone, rect, shadow, svg, title, whole } from "./kit.mjs";

const SHOTS = "assets/images/projects/argusph/";
const RAW = "assets/images/_originals/projects/argusph/";
const NAVY = "#0b1d3e", GOLD = "#e8bd55", RED = "#d8433b", TAN = "#ecc98d";
const lie = shadow(12, 12, 0.5, 4);
const near = shadow(5, 5, 0.4, 2);

/* ---- things on the desk, drawn round 0,0 from straight above ---- */
const badge = `<g ${lie}>${rect(-92, -118, 184, 236, "#3a2a22", 22)}</g>${rect(-82, -108, 164, 216, "#4c382d", 16)}<g ${near}>${path("M0 -84L20 -58L54 -66L56 -32L84 -14L66 14L76 46L44 56L30 86L0 72L-30 86L-44 56L-76 46L-66 14L-84 -14L-56 -32L-54 -66L-20 -58Z", GOLD)}</g>${circle(0, 0, 40, "#f6d98a")}${circle(0, 0, 31, NAVY)}${path("M6 -24L-14 6H-2L-6 26L14 -6H2Z", GOLD)}`;
const radio = `<g ${lie}>${rect(-62, -110, 124, 262, "#20242f", 20)}${rect(26, -208, 20, 110, "#20242f", 9)}${circle(-30, -114, 17, "#343a49")}</g>${rect(-46, -92, 92, 54, "#9fd8b4", 6)}<text x="0" y="-56" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="30" fill="#17352a">CH 3</text>${[0, 1, 2, 3, 4].map((i) => rect(-40, -18 + i * 16, 80, 7, "#3d4456", 3)).join("")}${[0, 1, 2].map((i) => circle(-30 + i * 30, 92, 10, i ? "#4a5268" : RED)).join("")}${rect(-76, -40, 16, 66, "#343a49", 6)}`;
const torch = `<g ${lie}>${rect(-150, -23, 220, 46, "#20242f", 12)}${path("M66 -26L112 -44H140V44H112L66 26Z", "#343a49")}</g>${rect(-130, -23, 12, 46, "#3d4456")}${rect(-106, -23, 12, 46, "#3d4456")}${rect(-82, -23, 12, 46, "#3d4456")}${rect(-10, -10, 34, 20, RED, 8)}${rect(134, -44, 9, 88, "#fff3c4", 4)}`;
const cuffs = `<g ${lie} fill="none" stroke="#b8c0cf" stroke-width="17"><circle cx="-58" cy="0" r="46"/><circle cx="64" cy="26" r="46"/></g>${line("M-14 8L20 18", "#8d97ab", 13, 'stroke-dasharray="14 6"')}${rect(-30, -24, 32, 46, "#8d97ab", 7)}${rect(8, 0, 32, 46, "#8d97ab", 7)}`;
const mug = `<g ${lie}>${path("M58 -26H92Q112 0 92 26H58", "none", 'stroke="#f1f4fb" stroke-width="17"')}${circle(0, 0, 76, "#f1f4fb")}</g>${circle(0, 0, 61, "#5a3a28")}${path("M-40 -26A48 48 0 0 1 20 -44", "none", 'stroke="#7d553c" stroke-width="9" stroke-linecap="round"')}`;
const lens = `<g ${lie}>${rect(58, -14, 150, 30, "#3a2a22", 13, 'transform="rotate(38 0 0)"')}<circle r="74" fill="#cfe6f51c" stroke="#b8c0cf" stroke-width="16"/></g>${path("M-46 -30A55 55 0 0 1 -6 -54", "none", 'stroke="#ffffffaa" stroke-width="9" stroke-linecap="round"')}`;
const pen = `<g ${near}>${rect(-120, -9, 200, 18, NAVY, 8)}${path("M80 -9L116 0L80 9Z", GOLD)}${rect(-96, -15, 74, 7, GOLD, 3)}</g>`;
const keys = `<g ${near} fill="none" stroke="#b8c0cf" stroke-width="9"><circle r="34"/></g><g ${near}>${path("M16 26L30 14L100 98L92 116L74 112L78 96L62 94L64 78Z", GOLD)}${path("M-8 32L10 32L14 128H-16V112H-6V98H-16V84H-8Z", "#c9cfe0")}</g>`;
const cap = `<g ${lie}>${path("M-128 -22C-124 -92 124 -92 128 -22C132 22 84 44 0 44S-132 22 -128 -22Z", "#1a2f5e")}${path("M-84 30C-60 86 60 86 84 30C40 50 -40 50 -84 30Z", "#10131c")}</g>${path("M-98 14C-60 38 60 38 98 14L92 34C50 52 -50 52 -92 34Z", GOLD)}${path("M0 -46L12 -26L34 -30L28 -8L42 8L18 14L0 32L-18 14L-42 8L-28 -8L-34 -30L-12 -26Z", GOLD)}`;
const whistle = `<g ${lie}>${path("M-40 -30H92V-2H40A44 44 0 1 1 -40 -30Z", "#c9cfe0")}</g>${circle(0, 14, 17, "#7d879d")}${line("M-40 -20C-110 -60 -120 60 -60 120", RED, 9)}`;
const clamp = `<g ${near}>${path("M-46 0H46L34 62H-34Z", "#20242f")}${line("M-26 4C-34 -58 -8 -58 -4 -4M26 4C34 -58 8 -58 4 -4", "#c9cfe0", 8)}</g>`;
const prints = `<g ${lie}>${rect(-84, -112, 168, 224, "#f4ecd8", 8)}</g>${rect(-84, -112, 168, 40, NAVY, 8)}${rect(-84, -86, 168, 14, NAVY)}<text y="-83" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="24" fill="#fff">PRINT 04</text><g fill="none" stroke="#33405e" stroke-width="6" stroke-linecap="round">${[14, 27, 40, 53].map((r, i) => `<path d="M${-r} ${26 + i * 3}V${10 - i}A${r} ${r * 1.12} 0 0 1 ${r} ${10 - i}V${26 + (i % 2) * 16}"/>`).join("")}<path d="M0 12V48M-27 50Q-20 66 -8 72M27 60Q22 70 14 76"/></g>`;
const pad = `<g ${lie}>${rect(-86, -114, 172, 232, "#fffdf4", 8)}</g>${rect(-86, -114, 172, 34, RED, 8)}${rect(-86, -96, 172, 16, RED)}${[-62, -31, 0, 31, 62].map((x) => circle(x, -100, 7, "#7d1f1a")).join("")}${[-48, -14, 20, 54, 88].map((y, i) => line(`M-62 ${y}H${[56, 38, 60, 22, 46][i]}`, "#b9c3d6", 7)).join("")}${line("M-60 -52L-50 -42L-34 -62M-60 -18L-50 -8L-34 -28", "#1f8a5b", 8)}`;
const siren = `<g ${lie}>${circle(0, 0, 92, "#20242f")}</g>${circle(0, 0, 76, "#c9302a")}${circle(0, 0, 58, "#ff5a4d")}${path("M-40 -30A50 50 0 0 1 10 -49", "none", 'stroke="#ffd3cc" stroke-width="11" stroke-linecap="round"')}${circle(0, 0, 20, "#ffd3cc")}`;
/** An evidence marker: a folded yellow tent with a number. */
const marker = (x, y, n, k = 1) => at(x, y, k, `<g ${shadow(7, 6, 0.45, 2)}>${path("M-41 34L-26 -46H26L41 34Z", "#ffd23a")}${path("M-41 34H41L46 48H-46Z", "#d9a800")}</g><text x="0" y="23" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="62" fill="#10131c">${n}</text>`);

/* ---- the desk ---- */
const streets = (() => {
  let d = "";
  for (const y of [250, 420, 610, 800, 980]) d += `M-20 ${y}C400 ${y - 60} 700 ${y + 50} 1100 ${y - 10}S1700 ${y + 40} 1940 ${y - 30}`;
  for (const x of [90, 230, 1700, 1840]) d += `M${x} 120C${x + 40} 420 ${x - 50} 760 ${x + 20} 1090`;
  return line(d, "#1c3563", 9) + line("M-20 1010C260 900 120 560 330 420", "#24508a", 20) + line("M1500 1100C1640 960 1780 900 1940 880", "#24508a", 20);
})();
const desk = `<div style="position:absolute;inset:0;background:#10244a"></div>` + svg(`<g style="opacity:.7">${streets}</g>`) +
  `<div style="position:absolute;inset:60px 0;background:radial-gradient(60% 62% at 50% 42%,rgba(255,214,140,.26),transparent 72%)"></div>`;
const TYPE = "font-family:Archivo;font-weight:800;font-size:76px;letter-spacing:-1.6px;font-stretch:120%";
const top = (t, sub) => title(t, sub, TYPE, "#fff", "#e9cd86", 16);
const folder = (tab) =>
  `<g ${shadow(20, 24, 0.5)}>${rect(226, 182, 1468, 966, "#c99a5a", 18, 'transform="rotate(-1.1 960 660)"')}${rect(226, 182, 1468, 962, "#dcb274", 18, 'transform="rotate(.7 960 660)"')}</g><g ${shadow(6, 8, 0.3)}>${path("M1330 184L1352 150Q1358 142 1370 142H1626Q1638 142 1644 150L1666 184H1676Q1694 184 1694 202V1128Q1694 1146 1676 1146H244Q226 1146 226 1128V202Q226 184 244 184Z", TAN)}</g><text x="1498" y="177" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="28" fill="#5d4220">${tab}</text>`;
/** The key under the print: each number and what it points out, spread evenly. */
const key = (labels) =>
  `<div style="position:absolute;left:250px;top:1062px;width:1420px;height:76px;display:flex;align-items:center;justify-content:space-evenly">${labels.map((s, i) => `<span style="display:flex;align-items:center;gap:16px;font-weight:700;font-size:38px;color:#33240f;white-space:nowrap"><svg width="56" height="58" viewBox="-50 -52 100 104" style="flex:none">${marker(0, 0, i + 1)}</svg>${s}</span>`).join("")}</div>`;
/** Three things down each side of the desk: [art, size, turn]. */
const around = (list) => list.map(([art, k, turn], i) => at(i < 3 ? 112 : 1808, [350, 660, 960][i % 3], k, art, turn)).join("");

const S = { x: 300, y: 202, w: 1320 };
/** notes: [which edge, how far down the screen (of 1000), what it says]. */
function scene(shot, tab, t, sub, { view = whole, notes, things }) {
  const k = S.w / view[2], h = view[3] * k;
  return {
    shot,
    html:
      desk + svg(folder(tab)) + box(S.x - 13, S.y - 13, S.w + 26, h + 26, "background:#fff;box-shadow:0 10px 20px rgba(40,24,6,.4)") +
      crop(SHOTS + shot + ".webp", view, S.x, S.y, S.w) +
      svg(at(400, S.y - 62, 0.9, clamp) + notes.map(([edge, y], i) => marker(edge === "L" ? S.x - 32 : S.x + S.w + 32, S.y + (y - view[1]) * k, i + 1, 0.74)).join("") + around(things)) +
      key(notes.map((n) => n[2])) + top(t, sub) + grain(0.09),
  };
}

export const scenes = [
  scene("02-login", "ARGUSPH", "Built for the police of Polangui", "Report it, map it, warn everyone", {
    view: [128, 84, 1344, 840],
    notes: [["R", 430, "One safe sign-in"], ["L", 610, "Six tools in one place"], ["L", 850, "Station hotline"]],
    things: [[badge, 1, -8], [radio, 0.92, 7], [mug, 1.02, -16], [cap, 0.82, 9], [keys, 1.06, 4], [prints, 0.94, 7]],
  }),
  scene("03-station-overview", "STATION OVERVIEW", "The whole station at a glance", "Urgent cases first, everything else in order", {
    notes: [["L", 246, "Urgent cases first"], ["R", 440, "Where each case stands"], ["L", 810, "Reports by barangay"]],
    things: [[radio, 0.92, -6], [mug, 1.02, -20], [pad, 0.94, -6], [siren, 1, 0], [badge, 0.96, 7], [torch, 0.76, 78]],
  }),
  scene("04-crime-map", "CRIME MAP", "Every incident has a place", "A live map of Polangui, filtered in a tap", {
    notes: [["L", 700, "Cases on the map"], ["R", 326, "Filter by type and area"], ["R", 700, "Busiest barangays"]],
    things: [[lens, 0.88, 6], [prints, 0.94, -7], [cuffs, 0.82, -22], [radio, 0.92, 7], [cap, 0.82, -8], [mug, 1, 12]],
  }),
  scene("05-emergency-broadcast", "BROADCAST", "One alert reaches everyone", "Written once, sent to the right people", {
    notes: [["L", 290, "Pick how serious it is"], ["L", 690, "Choose who gets it"], ["R", 330, "Start from a template"]],
    things: [[siren, 1, 0], [whistle, 0.88, -6], [radio, 0.92, -6], [cap, 0.82, 8], [pad, 0.94, 6], [keys, 1.06, -8]],
  }),
  {
    shot: "06-mobile-app",
    html:
      desk + svg(folder("RESPONDER APP")) +
      [["06-mobile-home.png", 278, 396, 2.167], ["54187026-4861-4e8a-b468-af74587a243a.jpg", 733, 419, 2.043], ["eda6636b-6dd4-408c-a942-4f2f434978de.jpg", 1211, 413, 2.076]].map(([n, x, w, ratio]) => phone(RAW + n, x, 210, w, ratio, { edge: NAVY, shade: "0 16px 26px rgba(40,24,6,.45)" })).join("") +
      svg(around([[badge, 1, -8], [torch, 0.76, -80], [cuffs, 0.82, 12], [radio, 0.92, 7], [lens, 0.88, 4], [mug, 1, 10]])) +
      key(["File and find reports", "Live incident map", "Law Chat, for the rules"]) + top("The whole station in a pocket", "For officers out in the field") + grain(0.09),
  },
];
