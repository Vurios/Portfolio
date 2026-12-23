// ARGUSPH: a case file open on the duty desk. The screen is the print clipped
// to the folder, the part that matters is blown up like an evidence photo, and
// numbered markers say what to look at.
import { at, box, circle, crop, grain, H, headline, line, path, phone, rect, shadow, svg, T, W } from "./kit.mjs";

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
/** An evidence marker, a folded yellow tent with a number, and its label. */
const note = ([x, y, label], i) => {
  const w = label.length * 18.4 + 84;
  return `<g ${shadow(6, 7, 0.4)}>${rect(x + 8, y - 31, w, 62, NAVY, 10, 'stroke="#fff" stroke-width="4"')}</g><text x="${x + 58}" y="${y + 13}" font-weight="700" font-size="36" fill="#fff">${label}</text>` +
    at(x, y - 2, 0.98, `<g ${shadow(6, 5, 0.45, 2)}>${path("M-41 34L-26 -46H26L41 34Z", "#ffd23a")}${path("M-41 34H41L46 48H-46Z", "#d9a800")}</g><text x="0" y="23" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="62" fill="#10131c">${i + 1}</text>`);
};

/* ---- the desk ---- */
const desk = (w, h) => {
  let d = "";
  for (let y = 130; y < h; y += 190) d += `M-20 ${y}C${w * 0.2} ${y - 60} ${w * 0.36} ${y + 50} ${w * 0.57} ${y - 10}S${w * 0.88} ${y + 40} ${w + 20} ${y - 30}`;
  for (const x of [0.04, 0.12, 0.9, 0.97]) d += `M${w * x} -20C${w * x + 40} ${h * 0.35} ${w * x - 50} ${h * 0.63} ${w * x + 20} ${h + 20}`;
  return `<div style="position:absolute;inset:0;background:#10244a"></div>` + svg(`<g style="opacity:.75">${line(d, "#1c3563", 9)}</g>`, "", w, h);
};
/** The open folder, w wide from x, its tab up on the right, running off the bottom. */
const folder = (tab, x, y, w, h) => {
  const e = x + w;
  return svg(
    `<g ${shadow(20, 24, 0.5)}>${path(`M${x} ${y + 24}Q${x} ${y + 6} ${x + 18} ${y + 6}H${e - 18}Q${e} ${y + 6} ${e} ${y + 24}V${h + 80}H${x}Z`, "#c99a5a", `transform="rotate(-1.1 ${x + w / 2} ${h / 2})"`)}</g>` +
      `<g ${shadow(6, 8, 0.3)}>${path(`M${e - 440} ${y + 16}L${e - 414} ${y - 22}Q${e - 408} ${y - 30} ${e - 396} ${y - 30}H${e - 86}Q${e - 74} ${y - 30} ${e - 68} ${y - 22}L${e - 42} ${y + 16}H${e - 20}Q${e} ${y + 16} ${e} ${y + 36}V${h + 60}H${x}V${y + 36}Q${x} ${y + 16} ${x + 20} ${y + 16}Z`, "#ecc98d")}</g>` +
      `<text x="${e - 241}" y="${y + 9}" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="31" fill="#5d4220">${tab}</text>`,
    "", w > 1100 ? W : T, h
  );
};
const print = (src, view, x, y, w, edge = 14) => {
  const h = (view[3] * w) / view[2];
  return box(x - edge, y - edge, w + edge * 2, h + edge * 2, "background:#fff;box-shadow:0 10px 20px rgba(40,24,6,.4)") + crop(src, view, x, y, w);
};
/** The evidence photo: a part of the print, enlarged, clipped on at a slant. */
const blowUp = (src, [view, x, y, w, turn = -1.6]) => {
  const h = (view[3] * w) / view[2];
  return `<div style="position:absolute;inset:0;transform:rotate(${turn}deg);transform-origin:${x + w / 2}px ${y + h / 2}px">${box(x - 18, y - 18, w + 36, h + 36, "background:#fff;box-shadow:0 26px 50px rgba(8,14,30,.6)")}${crop(src, view, x, y, w)}${svg(at(x + w * 0.5, y - 34, 1.05, clamp))}</div>`;
};
const FULL = [0, 0, 1600, 1000];
const S = { x: 196, y: 212, w: 1528 };
const title = (t, sub) =>
  `<text x="960" y="90" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="74" letter-spacing="-1.5" fill="#fff" style="font-stretch:120%">${t}</text><text x="960" y="141" text-anchor="middle" font-size="37" font-weight="500" fill="#e9cd86">${sub}</text>`;
/** things: what lies on the folder's four corners, from the top left round to the bottom left. */
function scene(shot, t, sub, tab, { view = FULL, blow, notes = [], things, close }) {
  const src = SHOTS + shot + ".webp";
  const P = { x: 92, y: 290, w: 896 };
  return {
    shot,
    wide:
      desk(W, H) + folder(tab, 128, 170, 1664, H) + print(src, view, S.x, S.y, S.w) + (blow ? blowUp(src, blow) : "") +
      svg(notes.map(note).join("") + at(104, 330, 1.1, things[0][0], things[0][1]) + at(1822, 330, 1.1, things[1][0], things[1][1]) + at(1812, 1050, 1.1, things[2][0], things[2][1]) + (things[3] ? at(100, 1050, 1.1, things[3][0], things[3][1]) : "") + title(t, sub)) +
      grain(0.09),
    tall:
      desk(T, T) + folder(tab, 44, 246, 992, T) + print(src, [...close, (close[2] * 744) / P.w], P.x, P.y, P.w, 12) +
      svg(at(P.x + P.w * 0.3, P.y - 30, 0.92, clamp) + at(1000, 992, 0.8, things[2][0], things[2][1]) + at(82, 986, 0.8, ...(things[3] || things[0])), "", T, T) +
      grain(0.09, 0.7, T, T) +
      headline(t, "top:24px;font:800 72px/1 Archivo;font-stretch:112%;letter-spacing:-1.5px;color:#fff"),
  };
}

export const scenes = [
  scene("02-login", "Built for the police of Polangui", "ARGUSPH: report it, map it, warn everyone", "ARGUSPH", {
    view: [190, 82, 1220, 762.5], close: [236, 104, 652],
    things: [[badge, -9], [cap, 9], [mug, 14], [radio, 8]],
    notes: [[1140, 1120, "One safe sign-in"], [430, 1028, "Six tools in one place"]],
  }),
  scene("03-station-overview", "The whole station at a glance", "Urgent cases first, everything else in order", "STATION OVERVIEW", {
    blow: [[262, 194, 700, 372], 92, 520, 1000], close: [258, 190, 690],
    things: [[radio, -7], [badge, 8], [torch, 84]],
    notes: [[330, 612, "Urgent first"], [800, 1100, "Where each case stands"]],
  }),
  scene("04-crime-map", "Every incident has a place", "A live map of Polangui, filtered in a tap", "CRIME MAP", {
    blow: [[566, 486, 380, 250], 84, 540, 860], close: [500, 452, 560],
    things: [[lens, 4], [radio, 7], [cuffs, -10]],
    notes: [[1000, 612, "Filter by type and area"], [330, 1090, "Cases on the map"]],
  }),
  scene("05-emergency-broadcast", "One alert reaches everyone", "Written once, sent to the right people", "BROADCAST", {
    blow: [[270, 256, 910, 166], 84, 850, 1290, -1], close: [262, 252, 650],
    things: [[whistle, -8], [cap, 9], [keys, -14]],
    notes: [[120, 812, "Pick how serious it is"], [940, 742, "Start from a template"]],
  }),
  {
    shot: "06-mobile-app",
    ...(() => {
      const [home, map, chat] = ["06-mobile-home.png", "54187026-4861-4e8a-b468-af74587a243a.jpg", "eda6636b-6dd4-408c-a942-4f2f434978de.jpg"].map((n) => RAW + n);
      const o = { edge: NAVY, shade: "0 18px 30px rgba(40,24,6,.5)" };
      return {
        wide:
          desk(W, H) + folder("RESPONDER APP", 128, 170, 1664, H) + phone(home, 336, 226, 396, 2.167, o) + phone(map, 752, 206, 416, 2.1, o) + phone(chat, 1190, 226, 396, 2.12, o) +
          svg([[300, 1060, "File and find reports"], [784, 1112, "Live incident map"], [1290, 1060, "Law Chat"]].map(note).join("") + at(104, 330, 1.1, badge, -8) + at(1822, 330, 1.1, radio, 8) + at(1812, 1020, 1.1, cuffs, 14) + at(118, 900, 1, torch, -82) + title("The whole station in a pocket", "For officers out in the field")) +
          grain(0.09),
        tall:
          desk(T, T) + folder("RESPONDER APP", 44, 246, 992, T) + phone(map, 548, 330, 460, 2.1, { ...o, turn: 3 }) + phone(home, 76, 276, 490, 2.167, { ...o, turn: -2 }) +
          svg([[90, 980, "Find reports"], [590, 930, "Live incident map"]].map(note).join(""), "", T, T) + grain(0.09, 0.7, T, T) +
          headline("The whole station in a pocket", "top:24px;font:800 72px/1 Archivo;font-stretch:112%;letter-spacing:-1.5px;color:#fff"),
      };
    })(),
  },
];
