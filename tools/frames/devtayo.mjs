// DevTayo: a shared design canvas. Each screen sits in a browser window, a
// teammate has pulled the good part out of it at twice the size, and die-cut
// stickers hold down the corners.
import { at, box, circle, crop, H, headline, jeep, line, path, rect, svg, T as SIDE, W, win } from "./kit.mjs";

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
const it = (s, size = 100) => `<tspan font-family="Instrument Serif" font-style="italic" font-weight="400" font-size="${size}" letter-spacing="-1">${s}</tspan>`;
const defs = `<defs>${DIE}</defs>`;
const wash = (w, h, c) => path(`M-20 ${h * 0.34}C${w * 0.14} ${h * 0.24} ${w * 0.17} ${h * 0.56} ${w * 0.08} ${h * 0.66}S-60 ${h * 0.8} -20 ${h * 0.86}Z`, c) + path(`M${w + 20} ${h * 0.12}C${w * 0.86} ${h * 0.1} ${w * 0.84} ${h * 0.42} ${w * 0.93} ${h * 0.54}S${w * 0.88} ${h * 0.84} ${w + 20} ${h * 0.9}Z`, c);

const S = { x: 176, y: 216, w: 1568 };
const FULL = [0, 0, 1600, 1000];
/**
 * pop: [the part of the screen, x, y, width], pulled out and selected; who:
 * whose cursor holds it, and where. corners: four stickers, from the top left
 * round to the bottom left. close: the part the phone's picture shows.
 */
function scene(shot, bg, blob, t, sub, { ink = INK, soft = "#4a5475", dot = "#28304a22", pick = CORAL, corners, pop, who, whoC = TEAL, close }) {
  const src = SHOTS + shot + ".webp";
  const base = (w, h) => `<div style="position:absolute;inset:0;background:${bg}"></div>` + dots(dot) + svg(defs + wash(w, h, blob), "", w, h);
  const out = () => {
    const [v, x, y, w] = pop;
    const h = (v[3] * w) / v[2];
    return crop(src, v, x, y, w, "border-radius:20px;box-shadow:0 26px 56px rgba(27,32,54,.46)") + svg(handles(x - 9, y - 9, w + 18, h + 18, pick) + cursor(who[1], who[2], who[0], whoC));
  };
  const P = { x: 56, y: 276, w: 968 };
  return {
    shot,
    wide:
      base(W, H) + win(src, FULL, S.x, S.y, S.w, { shade: "0 28px 46px rgba(27,32,54,.3)", url: "devtayo.pages.dev" }) + (pop ? out() : "") +
      svg(
        `<text x="960" y="98" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="700" font-size="86" letter-spacing="-4.2" fill="${ink}" style="font-variation-settings:'opsz' 96">${t}</text><text x="960" y="149" text-anchor="middle" font-size="38" font-weight="500" fill="${soft}">${sub}</text>` +
          sticker(84, 470, 1.04, -10, corners[0]) + sticker(1814, 236, 1.16, 9, corners[1]) + sticker(1812, 1070, 1.16, -8, corners[2]) + sticker(106, 1070, 1.16, 8, corners[3]) + (!pop && who ? cursor(who[1], who[2], who[0], whoC) : "")
      ),
    tall:
      base(SIDE, SIDE) + win(src, [...close, (close[2] * 764) / P.w], P.x, P.y, P.w, { shade: "0 24px 40px rgba(27,32,54,.32)", url: "devtayo.pages.dev" }) +
      svg(sticker(92, 996, 0.8, 8, corners[3]) + sticker(988, 990, 0.8, -8, corners[2]), "", SIDE, SIDE) +
      headline(t.replace(/<tspan[^>]*>(.*?)<\/tspan>/, `<i style="font:italic 400 106px/.8 'Instrument Serif';letter-spacing:-1px">$1</i>`), `top:22px;font:700 88px/.95 'Bricolage Grotesque';font-variation-settings:'opsz' 96;letter-spacing:-4.2px;color:${ink}`),
  };
}

// The three phones of the mobile picture, cut out of it at its own size
const inPhone = (left, top, w, h, x, y, W, turn = 0) => {
  const k = (W - W * 0.06) / w;
  return box(x, y, W, h * k + W * 0.06, `border-radius:${W * 0.12}px;background:#171b29;padding:${W * 0.03}px;box-shadow:0 26px 40px rgba(27,32,54,.34);transform:rotate(${turn}deg)`, `<div style="width:100%;height:100%;border-radius:${W * 0.095}px;overflow:hidden;background:url(${SHOTS}08-mobile-app.webp) ${-left * k}px ${-top * k}px/${1600 * k}px auto"></div>`);
};
const FEED = [221, 143, 318, 721], FIND = [624, 111, 344, 785], OPEN = [1052, 143, 318, 721];
const chip = (s, x, y) => rect(x - s.length * 10.6 - 26, y, s.length * 21.2 + 52, 62, INK, 31) + `<text x="${x}" y="${y + 43}" text-anchor="middle" font-weight="700" font-size="36" fill="#fff">${s}</text>`;

export const scenes = [
  scene("02-landing", "#ffcdbd", "#ffb8a3", "Find your team, then build", "DevTayo, made for Bicol University students", {
    soft: "#6b3f3a", corners: [tara, bulb, brackets, cup], who: ["designer", 1130, 830], close: [434, 240, 720],
  }),
  scene("03-community-feed", "#dcd6ff", "#cbc2ff", "See what everyone is building", "Posts, questions and projects from every campus", {
    pick: LILAC, corners: [heart, up, camera, bell], pop: [[1282, 330, 292, 314], 1206, 470, 540], who: ["maker", 1138, 940], whoC: CORAL, close: [388, 482, 652],
  }),
  scene("04-find-teammates", "#c4ead9", "#abdec8", `Say who you need, ${it("see who fits")}`, "Every match tells you why it matches", {
    pick: TEAL, corners: [lens, bulb, puzzle, lanyard], pop: [[314, 571, 296, 384], 226, 434, 540], who: ["you", 742, 900], whoC: CORAL, close: [310, 562, 552],
  }),
  scene("05-projects-leaderboard", "#ffe3a3", "#ffd47c", "Good work gets noticed", "A project of the day, and the week's top three", {
    soft: "#6b5423", corners: [trophy, medal(1, GOLD), up, medal(2, "#c9cfe0")], pop: [[624, 650, 288, 322], 1128, 490, 540], who: ["voter", 1050, 930], close: [326, 538, 584],
  }),
  scene("06-project-page", "#c5e4fa", "#a9d6f5", "A proper page for every project", "The story, the maker and a demo to try", {
    pick: SKY, corners: [jeep, mapPin, camera, heart], pop: [[1284, 86, 290, 212], 1090, 560, 640], who: ["maker", 1010, 960], whoC: CORAL, close: [316, 86, 620],
  }),
  scene("07-staff-today", "#333c50", "#3f4a63", "A calm desk for the staff", "Reports and events, longest wait first", {
    ink: "#fff", soft: "#cdd3ea", dot: "#ffffff24", corners: [guard, calendar, bell, clip], pop: [[312, 222, 690, 232], 226, 740, 1060], who: ["moderator", 1240, 1040], close: [304, 214, 640],
  }),
  {
    shot: "08-mobile-app",
    ...(() => {
      const base = (w, h) => `<div style="position:absolute;inset:0;background:#ffb49f"></div>` + dots("#28304a22") + svg(defs + `<ellipse cx="${w / 2}" cy="${h * 0.56}" rx="${w * 0.42}" ry="${h * 0.4}" fill="#ffc9b8"/>`, "", w, h);
      return {
        wide:
          base(W, H) + inPhone(...FEED, 356, 208, 392) + inPhone(...FIND, 752, 184, 418) + inPhone(...OPEN, 1174, 208, 392) +
          svg(
            `<text x="960" y="98" text-anchor="middle" font-family="Bricolage Grotesque" font-weight="700" font-size="86" letter-spacing="-4.2" fill="${INK}" style="font-variation-settings:'opsz' 96">All of it fits in a pocket</text><text x="960" y="149" text-anchor="middle" font-size="38" font-weight="500" fill="#6b3f3a">The same DevTayo, made for the phone first</text>` +
              chip("Community feed", 552, 1082) + chip("Find Teammates", 961, 1108) + chip("Opportunities", 1370, 1082) +
              sticker(170, 400, 1.3, -9, tara) + sticker(180, 900, 1.25, 7, lanyard) + sticker(1752, 400, 1.3, 8, calendar) + sticker(1744, 900, 1.25, -7, bell)
          ),
        tall:
          base(SIDE, SIDE) + inPhone(...FEED, 560, 300, 460, 3) + inPhone(...FIND, 70, 222, 510, -2) +
          svg(chip("Find Teammates", 320, 960) + chip("Community feed", 800, 900), "", SIDE, SIDE) +
          headline("All of it fits in a pocket", `top:22px;font:700 88px/.95 'Bricolage Grotesque';font-variation-settings:'opsz' 96;letter-spacing:-4.2px;color:${INK}`),
      };
    })(),
  },
];
