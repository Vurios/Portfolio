// ARGUSPH: a case file lying open on the duty desk. The left page is typed: what
// this is, and a numbered list of what to look at. The screen is the print
// clipped to the right page, with the same numbers standing on it.
import { at, box, cardTitle, CH, circle, column, crop, CW, grain, H, line, path, phone, rect, shadow, svg, W } from "./kit.mjs";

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
const marker = (x, y, n, k = 1) => at(x, y, k, `<g ${shadow(6, 5, 0.4, 2)}>${path("M-41 34L-26 -46H26L41 34Z", "#ffd23a")}${path("M-41 34H41L46 48H-46Z", "#d9a800")}</g><text x="0" y="23" text-anchor="middle" font-family="Archivo" font-weight="900" font-size="62" fill="#10131c">${n}</text>`);

/* ---- the desk ---- */
const desk = (w, h) => {
  let d = "";
  for (let y = 130; y < h; y += 190) d += `M-20 ${y}C${w * 0.2} ${y - 60} ${w * 0.36} ${y + 50} ${w * 0.57} ${y - 10}S${w * 0.88} ${y + 40} ${w + 20} ${y - 30}`;
  for (const x of [0.04, 0.12, 0.9, 0.97]) d += `M${w * x} -20C${w * x + 40} ${h * 0.35} ${w * x - 50} ${h * 0.63} ${w * x + 20} ${h + 20}`;
  return `<div style="position:absolute;inset:0;background:#10244a"></div>` + svg(`<g style="opacity:.6">${line(d, "#1c3563", 9)}</g>`, "", w, h);
};
const TAN = "#ecc98d", TAN2 = "#c99a5a", TYPED = "#33240f";
/** The folder, open flat: two pages, a crease, and the tab on the right one. */
const spread = (tab) =>
  svg(
    `<g ${shadow(18, 24, 0.5)}>${rect(84, 104, 1752, 1012, TAN2, 20, 'transform="rotate(-.7 960 610)"')}</g><g ${shadow(5, 8, 0.28)}>${path("M100 126Q100 104 122 104H1390L1414 70Q1420 60 1432 60H1736Q1748 60 1754 70L1778 104H1798Q1820 104 1820 126V1074Q1820 1096 1798 1096H122Q100 1096 100 1074Z", TAN)}</g>` +
      `<defs><linearGradient id="fold"><stop offset="0" stop-color="#8a6430" stop-opacity="0"/><stop offset=".5" stop-color="#8a6430" stop-opacity=".34"/><stop offset="1" stop-color="#8a6430" stop-opacity="0"/></linearGradient></defs>${rect(616, 104, 60, 992, "url(#fold)")}${line("M646 106V1094", "#c09455", 3)}` +
      `<text x="1584" y="94" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="30" fill="#5d4220">${tab}</text>`
  );
const print = (src, view, x, y, w, edge = 14) => {
  const h = (view[3] * w) / view[2];
  return box(x - edge, y - edge, w + edge * 2, h + edge * 2, "background:#fff;box-shadow:0 12px 24px rgba(40,24,6,.42)") + crop(src, view, x, y, w);
};
const TYPE = "font-family:Archivo;font-weight:800;font-stretch:110%";
/** The typed page: the title, what it does, then the numbers and what they mark. */
const typed = (t, sub, notes) =>
  column(158, 150, 430, 640,
    `<div style="${TYPE};font-size:66px;line-height:1.02;letter-spacing:-1.5px;color:${NAVY}">${t}</div><div style="font-size:35px;line-height:1.3;font-weight:500;color:#5d4220">${sub}</div>` +
      `<div style="height:3px;background:#c09455;margin:6px 0"></div>` +
      notes.map((n, i) => `<div style="display:flex;align-items:center;gap:20px;font-size:34px;font-weight:700;line-height:1.15;color:${TYPED}"><svg width="60" height="60" viewBox="-50 -52 100 104" style="flex:none">${marker(0, 0, i + 1)}</svg><span>${n}</span></div>`).join("")
  );
/**
 * view: the part of the screen that is printed. notes: [x, y on the screen,
 * words]. thing: what lies at the foot of the typed page. close: what the
 * card shows.
 */
function scene(shot, t, sub, tab, { view = [0, 0, 1600, 1000], notes, thing, close }) {
  const src = SHOTS + shot + ".webp";
  const k = 1060 / view[2];
  const S = { x: 718, y: 624 - (view[3] * k) / 2, w: 1060 };
  const C = { x: 112, y: 192, w: 1056, h: 540 };
  return {
    shot,
    wide:
      desk(W, H) + spread(tab) + print(src, view, S.x, S.y, S.w) + typed(t, sub, notes.map((n) => n[2])) +
      svg(at(S.x + S.w / 2, S.y - 34, 1.05, clamp) + notes.map(([x, y], i) => marker(S.x + (x - view[0]) * k, S.y + (y - view[1]) * k, i + 1, 0.72)).join("") + at(...thing)) + grain(0.09),
    card:
      desk(CW, CH) +
      svg(`<g ${shadow(10, 16, 0.45)}>${path("M62 168Q62 150 80 150H868L888 124Q893 118 902 118H1116Q1125 118 1130 124L1150 150H1200Q1218 150 1218 168V754Q1218 772 1200 772H80Q62 772 62 754Z", TAN)}</g><text x="1009" y="146" text-anchor="middle" font-family="Courier Prime" font-weight="700" font-size="22" fill="#5d4220">${tab}</text>`, "", CW, CH) +
      print(src, [...close, (close[2] * C.h) / C.w], C.x, C.y, C.w, 10) + svg(at(640, C.y - 38, 0.8, clamp), "", CW, CH) + grain(0.09, 0.7, CW, CH) +
      cardTitle(t, `${TYPE};font-size:52px;letter-spacing:-1.1px;color:#fff`, 22, 82),
  };
}

export const scenes = [
  scene("02-login", "Built for the police of Polangui", "Report it, map it, warn everyone", "ARGUSPH", {
    view: [190, 82, 1220, 836], thing: [350, 936, 0.86, badge, -9], close: [212, 92, 1176],
    notes: [[1330, 572, "One safe sign-in"], [262, 470, "Six tools in one place"], [262, 806, "The station hotline"]],
  }),
  scene("03-station-overview", "The whole station at a glance", "Urgent cases first, everything else in order", "STATION OVERVIEW", {
    thing: [350, 950, 0.8, radio, 82], close: [252, 92, 1020],
    notes: [[500, 246, "Urgent cases first"], [1180, 440, "Where each case stands"], [860, 800, "Reports by barangay"]],
  }),
  scene("04-crime-map", "Every incident has a place", "A live map of Polangui, filtered in a tap", "CRIME MAP", {
    thing: [330, 930, 0.92, lens, 4], close: [262, 180, 1310],
    notes: [[800, 640, "Cases on the map"], [900, 326, "Filter by type and area"], [1330, 690, "Busiest barangays"]],
  }),
  scene("05-emergency-broadcast", "One alert reaches everyone", "Written once, sent to the right people", "BROADCAST", {
    thing: [366, 936, 0.86, whistle, -4], close: [262, 244, 940],
    notes: [[1090, 276, "Pick how serious it is"], [1130, 740, "Choose who gets it"], [1240, 300, "Start from a template"]],
  }),
  {
    shot: "06-mobile-app",
    ...(() => {
      const [home, map, chat] = ["06-mobile-home.png", "54187026-4861-4e8a-b468-af74587a243a.jpg", "eda6636b-6dd4-408c-a942-4f2f434978de.jpg"].map((n) => RAW + n);
      const o = { edge: NAVY, shade: "0 18px 30px rgba(40,24,6,.5)" };
      return {
        wide:
          desk(W, H) + spread("RESPONDER APP") + phone(home, 716, 232, 332, 2.12, o) + phone(map, 1082, 232, 332, 2.12, o) + phone(chat, 1448, 232, 332, 2.12, o) +
          typed("The whole station in a pocket", "For officers out in the field", ["File and find reports", "A live incident map", "Law Chat, for the rules"]) +
          svg([882, 1248, 1614].map((x, i) => marker(x, 1000, i + 1, 0.8)).join("") + at(350, 946, 0.86, cuffs, 8)) + grain(0.09),
        card:
          desk(CW, CH) + svg(`<g ${shadow(10, 16, 0.45)}>${rect(62, 142, 1156, 634, TAN, 18)}</g>`, "", CW, CH) +
          phone(home, 160, 180, 280, 2.12, o) + phone(map, 500, 164, 280, 2.12, o) + phone(chat, 840, 180, 280, 2.12, o) + grain(0.09, 0.7, CW, CH) +
          cardTitle("The whole station in a pocket", `${TYPE};font-size:52px;letter-spacing:-1.1px;color:#fff`, 26, 82),
      };
    })(),
  },
];
