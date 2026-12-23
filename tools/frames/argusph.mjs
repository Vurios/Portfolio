// ARGUSPH: a case file open on the duty desk. The screen is the print clipped
// to the folder, and numbered evidence markers point out what matters in it.
import { at, box, circle, grain, H, line, path, phone, rect, shadow, svg, W } from "./kit.mjs";

const SHOTS = "assets/images/projects/argusph/";
const RAW = "assets/images/_originals/projects/argusph/";
const NAVY = "#0b1d3e", GOLD = "#e8bd55", RED = "#d8433b";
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
/** An evidence marker: a folded yellow tent with a number. */
const marker = (x, y, n) => at(x, y, 1, `<g ${shadow(7, 6, 0.45, 2)}>${path("M-41 34L-26 -46H26L41 34Z", "#ffd23a")}${path("M-41 34H41L46 48H-46Z", "#d9a800")}</g><text x="0" y="23" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="62" fill="#10131c">${n}</text>`);

/* ---- the desk ---- */
const streets = (() => {
  let d = "";
  for (const y of [250, 420, 610, 800, 980]) d += `M-20 ${y}C400 ${y - 60} 700 ${y + 50} 1100 ${y - 10}S1700 ${y + 40} 1940 ${y - 30}`;
  for (const x of [90, 230, 1700, 1840]) d += `M${x} 120C${x + 40} 420 ${x - 50} 760 ${x + 20} 1090`;
  return line(d, "#1c3563", 9) + line("M-20 1010C260 900 120 560 330 420", "#24508a", 20) + line("M1500 1100C1640 960 1780 900 1940 880", "#24508a", 20);
})();
const S = { x: 374, y: 262, w: 1172, h: 732.5 };
const title = (t, sub) =>
  `<text x="960" y="106" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="78" letter-spacing="-1.6" fill="#fff" style="font-stretch:120%">${t}</text><text x="960" y="164" text-anchor="middle" font-size="40" font-weight="500" fill="#e9cd86">${sub}</text>`;
const folder = (tab) =>
  `<g ${shadow(20, 24, 0.5)}>${path("M250 232Q250 214 268 214H1652Q1670 214 1670 232V1096Q1670 1114 1652 1114H268Q250 1114 250 1096Z", "#c99a5a", 'transform="rotate(-1.4 960 660)"')}</g><g ${shadow(6, 8, 0.3)}>${path("M1236 226L1262 190Q1268 182 1280 182H1590Q1602 182 1608 190L1634 226H1652Q1668 226 1668 244V1090Q1668 1106 1650 1106H270Q252 1106 252 1090V244Q252 226 270 226Z", "#ecc98d")}</g><text x="1435" y="218" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="29" fill="#5d4220">${tab}</text>`;
/** The key under the print: each number and what it points out, spread evenly. */
const legend = (labels) => {
  const wide = labels.map((s) => 66 + s.length * 16.6);
  const gap = (1330 - wide.reduce((a, b) => a + b, 0)) / (labels.length + 1);
  let x = 295 + gap;
  return labels.map((s, i) => {
    const out = `<g transform="translate(${x + 24} 1055) scale(.56)">${marker(0, 0, i + 1)}</g><text x="${x + 62}" y="1066" font-weight="700" font-size="33" fill="#33240f">${s}</text>`;
    x += wide[i] + gap;
    return out;
  }).join("");
};
function scene(shot, t, sub, tab, { notes = [], things, over = "" }) {
  const row = legend(notes.map((n) => n[2]));
  return {
    shot,
    html:
      `<div style="position:absolute;inset:0;background:#10244a"></div>` +
      svg(`<g style="opacity:.75">${streets}</g>` + folder(tab)) +
      box(S.x - 14, S.y - 14, S.w + 28, S.h + 28, "background:#fff;box-shadow:0 10px 20px rgba(40,24,6,.4)") +
      `<img src="${SHOTS + shot}.webp" style="position:absolute;left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px" alt="">` +
      svg(at(840, S.y - 34, 1, clamp) + row + notes.map(([x, y], i) => at(S.x + (x / 1600) * S.w, S.y + (y / 1000) * S.h, 0.74, marker(0, 0, i + 1))).join("") + things + title(t, sub) + over) +
      grain(0.1),
  };
}

export const scenes = [
  scene("02-login", "Built for the police of Polangui", "ARGUSPH: report it, map it, warn everyone", "ARGUSPH", {
    things: at(124, 400, 1.02, badge, -9) + at(134, 800, 0.98, radio, 8) + at(1796, 380, 0.9, cap, 9) + at(1790, 660, 0.92, keys, 6) + at(1800, 970, 0.98, mug, 14),
    notes: [[1450, 430, "One safe sign-in"], [150, 610, "Six tools in one place"], [150, 850, "Station hotline"]],
  }),
  scene("03-station-overview", "The whole station at a glance", "Urgent cases first, everything else in order", "STATION OVERVIEW", {
    things: at(126, 420, 1, radio, -7) + at(128, 800, 0.98, mug, -20) + at(126, 1010, 0.78, pen, -28) + at(1796, 420, 0.95, badge, 8) + at(1796, 800, 0.8, torch, 84),
    notes: [[490, 246, "Urgent cases first"], [1450, 440, "Where each case stands"], [720, 840, "Volume by barangay"]],
  }),
  scene("04-crime-map", "Every incident has a place", "A live map of Polangui, filtered in a tap", "CRIME MAP", {
    things: at(126, 380, 0.98, lens, 4) + at(122, 700, 0.9, cuffs, -24) + at(126, 980, 0.84, whistle, 10) + at(1796, 400, 0.98, radio, 7) + at(1796, 800, 0.95, cap, -10),
    notes: [[850, 700, "Cases on the map"], [935, 326, "Filter by type and area"], [1410, 760, "Busiest barangays"]],
  }),
  scene("05-emergency-broadcast", "One alert reaches everyone", "Written once, sent to the right people", "BROADCAST", {
    things: at(126, 420, 1, radio, -8) + at(128, 790, 0.92, whistle, -8) + at(126, 1000, 0.76, pen, 24) + at(1796, 390, 0.95, cap, 9) + at(1796, 670, 0.9, keys, -14) + at(1800, 970, 0.95, mug, 10),
    notes: [[1090, 276, "Pick how serious it is"], [1120, 690, "Choose who gets it"], [1592, 206, "Start from a template"]],
  }),
  {
    shot: "06-mobile-app",
    html:
      `<div style="position:absolute;inset:0;background:#10244a"></div>` +
      svg(`<g style="opacity:.75">${streets}</g>` + folder("RESPONDER APP")) +
      phone(RAW + "06-mobile-home.png", 418, 262, 336, 2.167, { edge: NAVY, shade: "0 16px 26px rgba(40,24,6,.45)" }) + phone(RAW + "54187026-4861-4e8a-b468-af74587a243a.jpg", 786, 250, 348, 2.1, { edge: NAVY, shade: "0 16px 26px rgba(40,24,6,.45)" }) + phone(RAW + "eda6636b-6dd4-408c-a942-4f2f434978de.jpg", 1166, 262, 336, 2.12, { edge: NAVY, shade: "0 16px 26px rgba(40,24,6,.45)" }) +
      svg(
        legend(["File and find reports", "Live incident map", "Law Chat"]) +
          at(126, 400, 1, badge, -8) + at(128, 790, 0.86, torch, -82) + at(1796, 400, 0.98, radio, 8) + at(1794, 780, 0.9, cuffs, 14) + at(1800, 1000, 0.8, mug, 10) + title("The whole station in a pocket", "For officers out in the field")
      ) +
      grain(0.1),
  },
];
