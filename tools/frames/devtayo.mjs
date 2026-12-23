// DevTayo: a shared design canvas. Each screen sits in a browser window that
// somebody has selected, teammates' cursors point at the good parts, and the
// margins carry die-cut stickers.
import { at, box, circle, jeep, line, path, rect, svg, win } from "./kit.mjs";

const SHOTS = "assets/images/projects/devtayo/";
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
const cursor = (x, y, name, c, dark = false) => at(x, y, 1, `<g style="filter:drop-shadow(0 5px 5px rgba(27,32,54,.3))">${path("M0 0L50 28L27 34L15 58Z", c, 'stroke="#fff" stroke-width="5" stroke-linejoin="round"')}${rect(36, 52, name.length * 17.5 + 42, 54, c, 27)}</g><text x="${57}" y="89" font-weight="700" font-size="33" fill="${dark ? INK : "#fff"}">${name}</text>`);
const handles = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="5"/>` + [[x, y], [x + w, y], [x, y + h], [x + w, y + h]].map(([a, b]) => rect(a - 11, b - 11, 22, 22, "#fff", 3, `stroke="${c}" stroke-width="5"`)).join("");
const title = (t, sub, ink, soft) =>
  `<text x="960" y="112" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="700" font-size="90" letter-spacing="-4.4" fill="${ink}" style="font-variation-settings:'opsz' 96">${t}</text><text x="960" y="170" text-anchor="middle" font-size="41" font-weight="500" fill="${soft}">${sub}</text>`;
const it = (s) => `<tspan font-family="Instrument Serif" font-style="italic" font-weight="400" font-size="104" letter-spacing="-1">${s}</tspan>`;

const S = { x: 340, y: 262, w: 1240, h: 775 };
function scene(shot, bg, blob, t, sub, { ink = INK, soft = "#4a5475", dot = "#28304a22", pick = CORAL, stickers, cursors = "", tag }) {
  const label = tag ? `<g>${rect(S.x - 21, S.y + S.h + 24, tag.length * 15 + 54, 48, pick, 8)}<text x="${S.x - 1}" y="${S.y + S.h + 58}" font-weight="700" font-size="30" fill="#fff">${tag}</text></g>` : "";
  return {
    shot,
    html:
      `<div style="position:absolute;inset:0;background:${bg}"></div>` + dots(dot) +
      svg(DIE.replace("<filter", "<defs><filter").replace("</filter>", "</filter></defs>") + blob) +
      win(SHOTS + shot + ".webp", S.x, S.y, S.w, S.h, { shade: "0 28px 46px rgba(27,32,54,.3)", url: "devtayo.pages.dev" }) +
      svg(handles(S.x - 21, S.y - 61, S.w + 42, S.h + 82, pick) + label + title(t, sub, ink, soft) + stickers + cursors),
  };
}
const wave = (d, c) => path(d, c);
const swoosh = (c1, c2) => wave("M-20 420C220 300 260 640 130 760S-60 900 -20 980Z", c1) + wave("M1940 260C1700 240 1660 480 1790 610S1700 960 1940 1010Z", c2);

// The three phones of the mobile picture, cut out of it at its own size
const inPhone = (left, top, w, h, x, y, W) => {
  const k = (W - W * 0.06) / w;
  return box(x, y, W, h * k + W * 0.06, `border-radius:${W * 0.12}px;background:#171b29;padding:${W * 0.03}px;box-shadow:0 26px 40px rgba(27,32,54,.34)`, `<div style="width:100%;height:100%;border-radius:${W * 0.095}px;overflow:hidden;background:url(${SHOTS}08-mobile-app.webp) ${-left * k}px ${-top * k}px/${1600 * k}px auto"></div>`);
};

export const scenes = [
  scene("02-landing", "#ffcdbd", swoosh("#ffb8a3", "#ffb8a3"), "Find your team, then build", "DevTayo, made for Bicol University students", {
    soft: "#6b3f3a", pick: "#28304a", tag: "Home",
    stickers: sticker(168, 330, 1.15, -10, tara) + sticker(170, 640, 0.98, 7, puzzle) + sticker(172, 960, 0.95, -8, cup) + sticker(1752, 330, 1.02, 9, bulb) + sticker(1756, 650, 0.95, -7, lanyard) + sticker(1756, 980, 1, 6, brackets),
    cursors: cursor(1130, 850, "designer", TEAL) + cursor(470, 610, "coder", LILAC),
  }),
  scene("03-community-feed", "#dcd6ff", swoosh("#cbc2ff", "#cbc2ff"), "See what everyone is building", "Posts, questions and projects from every campus", {
    pick: LILAC, tag: "Community feed",
    stickers: sticker(166, 350, 1.05, -8, heart) + sticker(168, 680, 0.98, 6, bell) + sticker(170, 990, 0.85, -6, camera) + sticker(1756, 340, 0.98, 8, up) + sticker(1754, 660, 0.96, -8, bulb) + sticker(1756, 980, 0.95, 7, tara),
    cursors: cursor(420, 800, "maker", CORAL),
  }),
  scene("04-find-teammates", "#c4ead9", swoosh("#abdec8", "#abdec8"), `Say who you need, ${it("see who fits")}`, "Every match tells you why it matches", {
    pick: TEAL, tag: "Find Teammates",
    stickers: sticker(168, 350, 1.05, -8, lens) + sticker(172, 670, 1.02, 7, lanyard) + sticker(168, 990, 0.95, -7, puzzle) + sticker(1756, 340, 0.98, 8, chair) + sticker(1758, 660, 0.9, -7, brackets) + sticker(1756, 970, 0.98, 6, bulb),
    cursors: cursor(1416, 760, "you", CORAL),
  }),
  scene("05-projects-leaderboard", "#ffe3a3", swoosh("#ffd47c", "#ffd47c"), "Good work gets noticed", "A project of the day, and the week's top three", {
    soft: "#6b5423", pick: CORAL, tag: "Projects",
    stickers: sticker(168, 350, 1.12, -7, trophy) + sticker(170, 670, 0.96, 8, medal(2, "#c9cfe0")) + sticker(168, 990, 0.95, -6, medal(3, "#e0a06a")) + sticker(1756, 350, 1.05, 7, medal(1, GOLD)) + sticker(1756, 670, 0.98, -8, up) + sticker(1756, 980, 0.95, 7, heart),
    cursors: cursor(1420, 800, "voter", TEAL),
  }),
  scene("06-project-page", "#c5e4fa", swoosh("#a9d6f5", "#a9d6f5"), "A proper page for every project", "The story, the maker and a demo to try", {
    pick: SKY, tag: "Sakay Bicol, a demo project",
    stickers: sticker(170, 360, 0.93, -5, jeep) + sticker(168, 680, 1.05, 7, mapPin) + sticker(168, 990, 0.9, -7, camera) + sticker(1756, 340, 1, 8, bulb) + sticker(1756, 660, 1.0, -6, heart) + sticker(1754, 985, 0.95, 6, up),
    cursors: cursor(1420, 790, "maker", CORAL),
  }),
  scene("07-staff-today", "#333c50", swoosh("#3f4a63", "#3f4a63"), "A calm desk for the staff", "Reports and events, longest wait first", {
    ink: "#fff", soft: "#cdd3ea", dot: "#ffffff24", pick: CORAL, tag: "Staff mode",
    stickers: sticker(168, 350, 1.02, -7, guard) + sticker(170, 670, 0.98, 6, clip) + sticker(168, 985, 0.94, -7, cup) + sticker(1756, 340, 1.02, 8, calendar) + sticker(1756, 660, 0.98, -7, bell) + sticker(1756, 980, 0.92, 6, lens),
    cursors: cursor(1390, 800, "moderator", TEAL),
  }),
  {
    shot: "08-mobile-app",
    html:
      `<div style="position:absolute;inset:0;background:#ffb49f"></div>` + dots("#28304a22") +
      svg(DIE.replace("<filter", "<defs><filter").replace("</filter>", "</filter></defs>") + path("M250 700C160 420 520 240 860 300S1560 210 1690 520S1500 1010 1100 1000S330 1010 250 700Z", "#ffc9b8") + title("All of it fits in a pocket", "The same DevTayo, made for the phone first", INK, "#6b3f3a")) +
      inPhone(221, 143, 318, 721, 420, 230, 330) + inPhone(624, 111, 344, 785, 783, 210, 354) + inPhone(1052, 143, 318, 721, 1170, 230, 330) +
      svg(
        [["Community feed", 585], ["Find Teammates", 960], ["Opportunities", 1335]].map(([s, x]) => `<text x="${x}" y="1078" text-anchor="middle" font-weight="700" font-size="40" fill="${INK}">${s}</text>`).join("") +
          sticker(196, 380, 1.1, -9, tara) + sticker(206, 720, 1, 7, lanyard) + sticker(196, 1010, 0.85, -6, brackets) + sticker(1722, 370, 1.05, 8, calendar) + sticker(1716, 700, 1, -8, puzzle) + sticker(1724, 1000, 0.92, 7, bell)
      ),
  },
];
