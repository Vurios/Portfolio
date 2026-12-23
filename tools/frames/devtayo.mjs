// DevTayo: a shared design canvas. The whole screen is a frame somebody has
// selected, a teammate has hold of its corner, die-cut stickers fill the
// margins and the tool's own bar runs along the bottom. Nothing lies on the
// screen.
import { at, circle, jeep, line, path, phone, rect, svg, title, whole, win } from "./kit.mjs";

const SHOTS = "assets/images/_originals/projects/devtayo/2x/";
const INK = "#28304a", CORAL = "#ff7f61", TEAL = "#1fa08f", GOLD = "#ffc14d", LILAC = "#8f7df0", SKY = "#4aa3e0";

const DIE = `<filter id="die" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="8"/><feGaussianBlur stdDeviation="3.2"/><feComponentTransfer result="edge"><feFuncA type="linear" slope="14" intercept="-5"/></feComponentTransfer><feFlood flood-color="#fff"/><feComposite in2="edge" operator="in" result="white"/><feDropShadow in="white" dx="0" dy="7" stdDeviation="6" flood-color="#1b2036" flood-opacity=".28" result="base"/><feMerge><feMergeNode in="base"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
const sticker = (x, y, s, turn, art) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${s})"><g filter="url(#die)">${art}</g></g>`;

/* ---- stickers, drawn round 0,0, about 200 across ---- */
const T = (x, y, size, fill, str, more = "") => `<text x="${x}" y="${y}" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="800" font-size="${size}" letter-spacing="-1.5" fill="${fill}" ${more}>${str}</text>`;
const tara = path("M0 -92L26 -60L64 -78L66 -38L108 -30L82 0L108 30L66 38L64 78L26 60L0 92L-26 60L-64 78L-66 38L-108 30L-82 0L-108 -30L-66 -38L-64 -78L-26 -60Z", CORAL) + T(0, 15, 50, "#fff", "Tara!");
const bulb = path("M0 -92C-46 -92 -70 -58 -70 -24C-70 10 -40 22 -34 52H34C40 22 70 10 70 -24C70 -58 46 -92 0 -92Z", GOLD) + rect(-32, 56, 64, 14, INK, 7) + rect(-24, 74, 48, 14, INK, 7) + line("M-13 50L-20 8C-44 -20 44 -20 20 8L13 50", INK, 7) + path("M-46 -34C-44 -56 -28 -70 -10 -72", "none", 'stroke="#fff" stroke-width="9" stroke-linecap="round"');
const brackets = rect(-98, -66, 196, 132, INK, 22) + line("M-40 -26L-68 0L-40 26M40 -26L68 0L40 26", "#8ce0d2", 13) + line("M12 -34L-12 34", CORAL, 13);
const lanyard = line("M-34 -118L0 -58L34 -118", TEAL, 17) + rect(-12, -66, 24, 22, "#c9cfe0", 5) + rect(-66, -46, 132, 164, "#fff", 14) + path("M-66 -32Q-66 -46 -52 -46H52Q66 -46 66 -32V-6H-66Z", INK) + circle(-26, 34, 23, "#f2c7a8") + path("M-50 34A24 24 0 0 1 -2 34Q-26 18 -50 34Z", "#40302c") + rect(8, 18, 44, 10, "#c9cfe0", 5) + rect(8, 36, 32, 10, "#dfe3ef", 5) + rect(-50, 74, 100, 24, CORAL, 12);
const puzzle = path("M-84 -52H-22C-34 -90 26 -90 14 -52H60V-6C98 -18 98 42 60 30V76H-84Z", LILAC) + path("M-84 -52H-22C-34 -90 26 -90 14 -52H60V-6C98 -18 98 42 60 30V76H-12V-52H-84Z", "#7766df") + circle(-48, 12, 9, "#fff") + circle(16, 12, 9, "#fff") + line("M-36 38Q-16 56 4 38", "#fff", 8);
const lens = line("M34 34L84 84", INK, 25) + circle(-10, -10, 68, INK) + circle(-10, -10, 50, "#d3f0ea") + circle(-10, -26, 16, TEAL) + path("M-40 22A30 30 0 0 1 20 22Q-10 44 -40 22Z", TEAL);
const chair = rect(-48, -88, 96, 76, SKY, 18) + rect(-56, -2, 112, 26, "#2f7fb8", 12) + line("M-42 26L-50 90M42 26L50 90", INK, 11) + T(0, -38, 30, "#fff", "open");
const trophy = path("M-54 -84H54V-30C54 12 26 30 0 30S-54 12 -54 -30Z", GOLD) + line("M-54 -66H-86C-88 -28 -72 -14 -46 -12M54 -66H86C88 -28 72 -14 46 -12", "#e59f27", 12) + rect(-9, 28, 18, 32, "#e59f27") + rect(-44, 58, 88, 26, INK, 8) + path("M0 -66L10 -42L36 -40L16 -24L22 2L0 -12L-22 2L-16 -24L-36 -40L-10 -42Z", "#fff");
const medal = (n, c) => path("M-40 -104L-8 -28L20 -40L-4 -104Z", CORAL) + path("M40 -104L8 -28L-20 -40L4 -104Z", "#d9573b") + circle(0, 22, 58, c) + circle(0, 22, 42, "#fff", 'opacity=".35"') + T(0, 45, 64, INK, n);
const up = rect(-62, -76, 124, 152, "#fff", 30) + rect(-54, -68, 108, 136, TEAL, 24) + path("M0 -44L36 -2H14V16H-14V-2H-36Z", "#fff") + T(0, 54, 34, "#fff", "128", 'letter-spacing="0"').replace("128", "+1");
const mapPin = path("M0 88C-50 26 -62 4 -62 -26A62 62 0 0 1 62 -26C62 4 50 26 0 88Z", CORAL) + circle(0, -26, 24, "#fff");
const heart = path("M-92 -62H92Q104 -62 104 -50V38Q104 50 92 50H-10L-48 88V50H-92Q-104 50 -104 38V-50Q-104 -62 -92 -62Z", LILAC) + path("M0 34C-46 2 -34 -34 -10 -30Q0 -28 0 -18Q0 -28 10 -30C34 -34 46 2 0 34Z", "#fff");
const camera = rect(-92, -50, 184, 122, INK, 20) + rect(-42, -74, 66, 32, INK, 9) + circle(0, 12, 45, "#dfe3ef") + circle(0, 12, 31, SKY) + circle(-10, 2, 9, "#fff") + circle(66, -26, 9, CORAL);
const clip = rect(-74, -84, 148, 184, "#c98a4e", 14) + rect(-60, -64, 120, 150, "#fff", 6) + rect(-32, -102, 64, 34, INK, 10) + [-32, 8, 48].map((y, i) => line(`M-46 ${y}L-36 ${y + 10}L-20 ${y - 10}`, i < 2 ? TEAL : "#c9cfe0", 8) + rect(-6, y - 6, 52, 11, "#c9cfe0", 5)).join("");
const guard = path("M0 -98L78 -68V-8C78 46 42 80 0 100C-42 80 -78 46 -78 -8V-68Z", TEAL) + path("M0 -98L78 -68V-8C78 46 42 80 0 100Z", "#188576") + line("M-34 0L-8 28L38 -28", "#fff", 17);
const cup = path("M-58 -46H46L34 88H-46Z", "#fff") + path("M-54 -8H42L36 46H-49Z", CORAL) + rect(-66, -66, 120, 24, INK, 9) + rect(-52, -84, 92, 20, INK, 8) + T(-6, 32, 30, "#fff", "kape");
const calendar = rect(-78, -72, 156, 158, "#fff", 18) + path("M-78 -54Q-78 -72 -60 -72H60Q78 -72 78 -54V-24H-78Z", CORAL) + line("M-40 -88V-58M40 -88V-58", INK, 13) + T(0, 56, 70, INK, "15");
const bell = path("M0 -84C-48 -84 -60 -46 -60 -10C-60 22 -76 34 -82 48H82C76 34 60 22 60 -10C60 -46 48 -84 0 -84Z", GOLD) + rect(-86, 44, 172, 16, "#e59f27", 8) + path("M-24 62A24 24 0 0 0 24 62Z", INK) + circle(56, -62, 25, "#e0483a") + T(56, -51, 32, "#fff", "3");

/* ---- the canvas ---- */
const dots = (c) => `<div style="position:absolute;inset:0;background:radial-gradient(circle,${c} 3.4px,transparent 4px) 0 0/44px 44px;-webkit-mask:linear-gradient(transparent 5%,#000 16% 84%,transparent 95%)"></div>`;
/** Two soft shapes down each side, one on the other. */
const blobs = (c, d) =>
  path("M-20 210C190 190 300 420 210 610S120 960 -20 1050Z", c) + path("M-20 380C120 370 190 520 140 660S70 860 -20 900Z", d) +
  path("M1940 190C1730 200 1620 400 1712 590S1790 950 1940 1040Z", c) + path("M1940 390C1810 380 1730 520 1784 660S1860 870 1940 890Z", d);
/** Pen marks between the stickers: a squiggle, a ring, a plus, a spark. */
const doodles = (c) =>
  `<g fill="none" stroke="${c}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M42 492q17 -24 34 0t34 0t34 0t34 0"/><circle cx="58" cy="806" r="17"/><path d="M204 776v36M186 794h36"/><path d="M1742 806q17 -24 34 0t34 0t34 0t34 0"/><circle cx="1870" cy="500" r="17"/><path d="M1722 474v36M1704 492h36"/></g>`;
const cursor = (x, y, name, c) => at(x, y, 1, `<g style="filter:drop-shadow(0 5px 5px rgba(27,32,54,.3))">${path("M0 0L50 28L27 34L15 58Z", c, 'stroke="#fff" stroke-width="5" stroke-linejoin="round"')}${rect(38, 48, name.length * 18.5 + 44, 56, c, 28)}</g><text x="60" y="87" font-weight="700" font-size="35" fill="#fff">${name}</text>`);
const handles = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="5"/>` + [[x, y], [x + w / 2, y], [x + w, y], [x, y + h / 2], [x + w, y + h / 2], [x, y + h], [x + w / 2, y + h], [x + w, y + h]].map(([a, b]) => rect(a - 11, b - 11, 22, 22, "#fff", 3, `stroke="${c}" stroke-width="5"`)).join("");

/** The tool's bar: select, frame, shapes, pen, note, comment. */
const tools = (y, on) => {
  const icons = [
    path("M-13 -17L17 0L3 4L-4 18Z", "currentColor"),
    line("M-10 -18V18M10 -18V18M-18 -10H18M-18 10H18", "currentColor", 5),
    rect(-18, -18, 22, 22, "none", 3, 'stroke="currentColor" stroke-width="5"') + `<circle cx="7" cy="7" r="12" fill="none" stroke="currentColor" stroke-width="5"/>`,
    line("M-16 16L-10 -4L10 -18L18 -10L4 10ZM-16 16L-2 2", "currentColor", 5),
    path("M-17 -17H17V6L6 17H-17Z", "none", 'stroke="currentColor" stroke-width="5" stroke-linejoin="round"') + line("M17 6H6V17", "currentColor", 5),
    path("M-18 -16H18V9H-2L-12 19V9H-18Z", "none", 'stroke="currentColor" stroke-width="5" stroke-linejoin="round"'),
  ];
  const x0 = 960 - (icons.length * 76) / 2;
  return `<g style="filter:drop-shadow(0 8px 14px rgba(27,32,54,.26))">${rect(x0 - 12, y, icons.length * 76 + 24, 72, "#fff", 20)}</g>` +
    icons.map((g, i) => `<g transform="translate(${x0 + 38 + i * 76} ${y + 36})" style="color:${i ? INK : "#fff"}">${i ? "" : rect(-28, -28, 56, 56, on, 14)}${g}</g>`).join("");
};
const TYPE = "font-family:'Bricolage Grotesque';font-weight:700;font-size:86px;letter-spacing:-4px;font-variation-settings:'opsz' 96";
const it = (s) => `<span style="font-family:'Instrument Serif';font-style:italic;font-weight:400;font-size:100px;letter-spacing:-1px">${s}</span>`;
const mark = (c) => (s) => `<span style="background:linear-gradient(transparent 58%,${c} 58% 90%,transparent 90%);padding:0 10px;margin:0 -10px">${s}</span>`;
const canvas = (bg, b1, b2, dot, pen) => `<div style="position:absolute;inset:0;background:${bg}"></div>` + dots(dot) + svg(`<defs>${DIE}</defs>` + blobs(b1, b2) + doodles(pen));
const side = (list) => list.map(([art, s, turn], i) => sticker(i < 3 ? 130 : 1790, [350, 648, 946][i % 3], s, turn, art)).join("");

const S = { x: 272, y: 212, w: 1376 };
/** stickers: three down the left, three down the right: [art, size, turn]. who holds the corner. */
function scene(shot, [bg, b1, b2, pen], t, sub, { ink = INK, soft = "#4a5475", dot = "#28304a1c", pick = CORAL, stickers, who, whoC = TEAL, name }) {
  const h = (S.w * 10) / 16;
  return {
    shot,
    html:
      canvas(bg, b1, b2, dot, pen) + title(t, sub, TYPE, ink, soft) +
      win(SHOTS + shot + ".webp", whole, S.x, S.y, S.w, { shade: "0 24px 44px rgba(27,32,54,.3)", url: "devtayo.pages.dev" }) +
      svg(handles(S.x - 15, S.y - 53, S.w + 30, h + 68, pick) + side(stickers) + tools(1108, pick) + cursor(S.x + S.w + 16, S.y + h + 14, who, whoC)) +
      `<div style="position:absolute;left:${S.x - 17}px;top:1115px;padding:7px 24px 9px;border-radius:10px;background:${pick};color:#fff;font-weight:700;font-size:34px;line-height:1.2">${name}</div>`,
  };
}

export const scenes = [
  scene("02-landing", ["#ffcdbd", "#ffbaa6", "#ffa994", "#e8806a"], `Find your team, then ${mark("#fff9")("build")}`, "Made for Bicol University students, from every campus", {
    soft: "#6b3f3a", pick: INK, name: "Home", who: "you", whoC: TEAL,
    stickers: [[tara, 1.08, -8], [puzzle, 1.06, 7], [cup, 1.06, -7], [bulb, 1.08, 8], [lanyard, 0.98, -6], [brackets, 1.02, 6]],
  }),
  scene("03-community-feed", ["#dcd6ff", "#cac1ff", "#b8acfb", "#8f7df0"], `See what everyone is ${mark("#fff9")("building")}`, "Posts, questions and projects from every campus", {
    pick: LILAC, name: "Community feed", who: "classmate", whoC: CORAL,
    stickers: [[heart, 1.02, -7], [bell, 1.12, 6], [camera, 1.04, -6], [up, 1.14, 7], [bulb, 1.06, -7], [tara, 1.06, 6]],
  }),
  scene("04-find-teammates", ["#c4ead9", "#abdec8", "#93d1b8", "#4fae93"], `Say who you need, ${it("see who fits")}`, "Every match tells you why it matches", {
    pick: TEAL, name: "Find Teammates", who: "teammate", whoC: CORAL,
    stickers: [[lens, 1.12, -6], [lanyard, 1, 6], [puzzle, 1.06, -7], [chair, 1.1, 7], [brackets, 1.02, -6], [bulb, 1.06, 6]],
  }),
  scene("05-projects-leaderboard", ["#ffe3a3", "#ffd47c", "#ffc75c", "#d99a24"], `Good work gets ${mark("#fff9")("noticed")}`, "A project of the day, and the top three of the week", {
    soft: "#6b5423", name: "Projects", who: "voter",
    stickers: [[trophy, 1.14, -6], [medal(2, "#c9cfe0"), 1.04, 7], [heart, 1, -5], [medal(1, GOLD), 1.08, 6], [medal(3, "#e0a06a"), 1.04, -7], [up, 1.12, 6]],
  }),
  scene("06-project-page", ["#c5e4fa", "#a9d6f5", "#8fc8ef", "#4aa3e0"], `A proper page for ${mark("#fff9")("every project")}`, "Its story, its pictures, the team and a demo to try", {
    pick: SKY, name: "Project page", who: "teammate", whoC: CORAL,
    stickers: [[jeep, 0.72, -5], [mapPin, 1.12, 6], [camera, 1.04, -6], [bulb, 1.08, 7], [heart, 1, -6], [up, 1.12, 6]],
  }),
  scene("09-join-a-group", ["#ffd3c6", "#ffbfac", "#ffad96", "#e8806a"], `An open seat, with ${mark("#fff9")("your name")} on it`, "Hackathon teams, theses and organizations looking for people", {
    soft: "#6b3f3a", name: "Join a Group", who: "you",
    stickers: [[chair, 1.14, -6], [brackets, 1.02, 6], [lanyard, 1, -6], [puzzle, 1.08, 7], [calendar, 1.08, -6], [tara, 1.06, 6]],
  }),
  scene("07-staff-today", ["#333c50", "#3f4a63", "#4a5673", "#7583a8"], `A calm desk for ${mark("#ff7f6199")("the staff")}`, "Reports and events, longest wait first", {
    ink: "#fff", soft: "#cdd3ea", dot: "#ffffff1f", name: "Staff mode", who: "moderator",
    stickers: [[guard, 1.08, -6], [clip, 1.02, 6], [cup, 1.06, -6], [calendar, 1.1, 7], [bell, 1.1, -6], [lens, 1.08, 6]],
  }),
  {
    shot: "08-mobile-app",
    html:
      canvas("#ffb49f", "#ffa58d", "#ff9478", "#28304a1c", "#d9654a") + svg(circle(960, 640, 520, "#ffc9b8")) + title(`All of it fits in ${mark("#fff9")("a pocket")}`, "The same DevTayo, made for the phone first", TYPE, INK, "#6b3f3a") +
      [["m-home", 372, 206], ["m-mates", 767, 182], ["m-opps", 1162, 206]].map(([n, x, y]) => phone(`${SHOTS}${n}.webp`, x, y, 386, 2.164, { edge: "#171b29", shade: "0 24px 42px rgba(27,32,54,.34)" })).join("") +
      svg(
        side([[tara, 1.08, -8], [lanyard, 1, 6], [bell, 1.1, -6], [calendar, 1.1, 7], [puzzle, 1.08, -7], [heart, 1, 6]]) +
          [["Feed", 565], ["Teammates", 960], ["Events", 1355]].map(([s, x]) => rect(x - s.length * 10.5 - 34, 1084, s.length * 21 + 68, 68, INK, 34) + `<text x="${x}" y="1131" text-anchor="middle" font-weight="700" font-size="40" fill="#fff">${s}</text>`).join("")
      ),
  },
];
