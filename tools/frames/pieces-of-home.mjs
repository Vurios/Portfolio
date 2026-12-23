// Pieces of Home: a paper shadow box. Three sheets of cut paper, one behind
// the other, open onto the game, and each chapter's machine stands in front.
import { at, circle, cutBox, grain, H, hills, line, path, pic, rect, shadow, svg, twinkle, W } from "./kit.mjs";

const SHOTS = "assets/images/projects/pieces-of-home/";
const cut = shadow(9, 10, 0.42);
const small = shadow(5, 5, 0.38);

/* ---- paper props, drawn round 0,0 with their feet on y = 0 ---- */
const house = (wall, roof, lit = "#ffd98a") =>
  `<g ${small}>${rect(-62, -92, 124, 92, wall)}${path("M-82 -86L0 -158L82 -86Z", roof)}${rect(34, -160, 20, 44, roof)}</g>${rect(-14, -46, 30, 46, "#5b3024", 3)}${rect(-48, -66, 24, 26, lit, 3)}${rect(28, -66, 24, 26, lit, 3)}`;
const pine = (c, d) => `<g ${small}>${rect(-5, -22, 10, 24, "#4c2e22")}${path("M0 -128L34 -72H16L44 -26H-44L-16 -72H-34Z", c)}</g>${path("M0 -128L34 -72H16L44 -26H0Z", d)}`;
const bush = (c) => `<g ${small}>${path("M-46 0C-60 -34 -28 -50 -16 -38C-10 -66 28 -64 30 -36C52 -44 62 -14 46 0Z", c)}</g>`;
const planet = (r, base, land, ring) => {
  const id = "p" + Math.round(r) + base.slice(1);
  return `<g ${cut}><clipPath id="${id}"><circle r="${r}"/></clipPath>${circle(0, 0, r, base)}<g clip-path="url(#${id})">${land}</g>${ring || ""}</g>`;
};
const moon = (r) =>
  planet(r, "#e9e2cf", circle(-r * 0.3, -r * 0.25, r * 0.22, "#cdc4ae") + circle(r * 0.35, r * 0.1, r * 0.3, "#cdc4ae") + circle(-r * 0.2, r * 0.5, r * 0.16, "#cdc4ae") + path(`M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${r * 1.25} ${r * 1.25} 0 0 0 0 ${-r}Z`, "#d9d0ba", 'transform="translate(' + r * 0.35 + ' 0)" opacity=".6"'));
const earth = (r) =>
  planet(r, "#4d9fd6", path(`M${-r} ${-r * 0.3}C${-r * 0.4} ${-r * 0.8} ${r * 0.1} ${-r * 0.4} ${-r * 0.1} ${-r * 0.1}S${-r * 0.6} ${r * 0.4} ${-r} ${r * 0.2}Z`, "#7cc08a") + path(`M${r * 0.2} ${r}C${r * 0.1} ${r * 0.3} ${r * 0.7} ${r * 0.1} ${r} ${r * 0.2}V${r}Z`, "#7cc08a") + path(`M${-r} ${r * 0.62}Q0 ${r * 0.42} ${r} ${r * 0.66}V${r}H${-r}Z`, "#fff", 'opacity=".85"'));
const mars = (r) => planet(r, "#e98a52", path(`M${-r} ${-r * 0.2}Q0 ${-r * 0.55} ${r} ${-r * 0.1}V${r * 0.12}Q0 ${-r * 0.2} ${-r} ${r * 0.08}Z`, "#c9643a") + circle(r * 0.3, r * 0.42, r * 0.17, "#c9643a") + circle(-r * 0.38, r * 0.5, r * 0.1, "#c9643a"));
const lander = `<g ${small}>${line("M-52 -56L-96 0M52 -56L96 0", "#caa062", 9)}${rect(-112, -6, 34, 9, "#caa062", 4)}${rect(78, -6, 34, 9, "#caa062", 4)}${path("M-64 -104H64L78 -58H-78Z", "#e8b04b")}${path("M-44 -104L-58 -150L-26 -186H26L58 -150L44 -104Z", "#d8d4cc")}</g>${path("M-30 -58L0 -20L30 -58Z", "#9a7738")}${path("M-34 -164L-10 -164L-22 -136Z", "#33405e")}${path("M34 -164L10 -164L22 -136Z", "#33405e")}${rect(-12, -128, 24, 24, "#a9a59c", 3)}${line("M0 -186V-212M-16 -212H16", "#d8d4cc", 5)}`;
const flag = `<g ${small}>${line("M0 0V-132", "#d8d4cc", 6)}${path("M3 -130H84V-78H3Z", "#e9e2cf")}</g>${[0, 1, 2].map((i) => rect(3, -130 + i * 18, 81, 9, "#c9493a")).join("")}${rect(3, -130, 34, 27, "#33405e")}`;
const mirrors = `<g ${small}>${path("M-58 -20L40 -78L74 -36L-24 22Z", "#b9c8f2")}${line("M-10 6V-0M40 -22L58 0", "#8d8778", 7)}</g>${line("M-34 -34L0 8M-9 -49L25 -7M16 -64L50 -22M-41 1L57 -57", "#7d8fd0", 4)}`;
const rover = `<g ${small}>${path("M-120 -92L10 -118L132 -96L2 -66Z", "#41345e")}${rect(-70, -78, 150, 34, "#e9dcc4", 6)}${line("M56 -100V-176", "#e9dcc4", 9)}${rect(28, -204, 62, 32, "#e9dcc4", 6)}${line("M-86 -26L-40 -50L10 -28M10 -28L60 -50L100 -26", "#8b7f70", 9)}</g>${line("M-78 -101L52 -74M-34 -109L92 -84M-40 -80L88 -107", "#8f7fd0", 3)}${circle(46, -188, 8, "#33405e")}${circle(72, -188, 8, "#33405e")}${[-92, 8, 104].map((x) => circle(x, -20, 23, "#3b2c28") + circle(x, -20, 9, "#8b7f70")).join("")}`;
const copter = `<g ${small}>${rect(-128, -168, 256, 11, "#33405e", 5)}${rect(-112, -146, 224, 10, "#566285", 5)}${rect(-5, -170, 10, 60, "#33405e")}${rect(-27, -112, 54, 46, "#e9dcc4", 8)}${line("M-20 -68L-62 0M20 -68L62 0", "#33405e", 6)}</g>${rect(-16, -100, 32, 18, "#c9643a", 3)}${rect(-34, -196, 68, 16, "#41345e", 3)}`;
const voyager = `<g ${small}>${path("M-92 -40A96 96 0 0 0 40 84Z", "#f4ecd8")}${line("M-26 22L30 -34", "#cfc4ab", 8)}${circle(34, -38, 11, "#e8b04b")}${rect(-74, 30, 60, 48, "#caa062", 6, 'transform="rotate(45 -44 54)"')}${line("M-70 74L-176 150M-20 96L20 210", "#cfc4ab", 7)}${rect(-206, 140, 44, 30, "#8d8778", 5, 'transform="rotate(-36 -184 155)"')}</g>`;
const dish = `<g ${small}>${path("M-46 0L-18 -86H18L46 0Z", "#d8d4cc")}${path("M-104 -178A106 106 0 0 0 56 -64Z", "#f4ecd8")}${line("M-26 -120L42 -190", "#cfc4ab", 7)}${circle(46, -194, 12, "#ff7a5c")}</g>`;
const lampOn = `<g ${small}>${rect(-52, -14, 104, 14, "#2f7d6b", 7)}${line("M0 -14L-46 -112L40 -186", "#caa062", 11)}${path("M14 -226L96 -196L62 -118L-8 -160Z", "#2f7d6b")}</g>${circle(-46, -112, 11, "#e8b04b")}${path("M62 -118L-8 -160Q8 -108 62 -118Z", "#ffd98a")}`;
const hammer = `<g ${small}>${rect(-8, -8, 18, 176, "#a8683a", 7)}${path("M-52 -34H42L62 -8L42 6H-52Z", "#5a6478")}</g>`;
const wrench = `<g ${small}>${path("M-13 0V120A24 24 0 1 0 13 120V0A34 34 0 0 0 26 -62L10 -34H-10L-26 -62A34 34 0 0 0 -13 0Z", "#8d97ab")}</g>`;
const saw = `<g ${small}>${path("M-120 -18L70 -34V26L-120 6Z", "#b8c0cf")}${path("M64 -46H128Q150 -10 128 34H64Z", "#a8683a")}</g>${circle(100, -6, 15, "#5d3325")}`;
const pencil = `<g ${small}>${rect(-120, -13, 190, 26, "#e8b04b")}${path("M70 -13L112 0L70 13Z", "#f3d9b4")}${path("M98 -4L112 0L98 4Z", "#33302d")}${rect(-144, -13, 26, 26, "#e58b8b", 5)}${rect(-122, -13, 12, 26, "#b8c0cf")}</g>`;
const clip = line("M-14 40V-34A14 14 0 0 1 14 -34V30A9 9 0 0 1 -4 30V-24", "#c7ccd8", 6, small);
const stamp = (c, art) => {
  let e = "";
  for (let i = 0; i < 7; i++) e += circle(-54 + i * 18, -66, 6, "#000") + circle(-54 + i * 18, 66, 6, "#000");
  for (let i = 0; i < 8; i++) e += circle(-54, -63 + i * 18, 6, "#000") + circle(54, -63 + i * 18, 6, "#000");
  const id = "s" + c.slice(1);
  return `<g ${small}><mask id="${id}"><rect x="-54" y="-66" width="108" height="132" fill="#fff"/>${e}</mask><g mask="url(#${id})">${rect(-54, -66, 108, 132, "#fbf3e2")}${rect(-40, -52, 80, 104, c)}</g></g>${art}`;
};
const tag = (label) => `<g ${small}>${path("M-122 -26L-102 -46H122V46H-102L-122 26Z", "#f3d9a4")}${circle(-98, 0, 9, "#7a4a2e")}</g><text x="14" y="13" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="38" fill="#4a2c1d">${label}</text>`;
const pin = (c) => `<g ${small}>${circle(0, 0, 17, c)}</g>${circle(-5, -6, 5, "#fff", 'opacity=".6"')}`;
const devil = `<g ${small}>${path("M-70 -240C10 -262 82 -240 60 -214C40 -190 -40 -196 -34 -166C-30 -142 46 -148 34 -118C24 -92 -20 -98 -14 -70C-8 -46 20 -48 6 0C-26 -30 -40 -60 -30 -88C-52 -104 -62 -140 -40 -164C-80 -180 -104 -224 -70 -240Z", "#f4bd8c")}</g>`;

const address = (s) => `<g ${small}>${path("M640 1092L664 1066H1256L1280 1092L1256 1156H664Z", "#f3d9a4")}</g><text x="960" y="1125" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="42" fill="#4a2c1d">${s}</text>`;

/* ---- the box itself ---- */
const S = { x: 330, y: 268, w: 1260, h: 788 };
/**
 * c: [front sheet, middle sheet, back sheet], from the nearest to the deepest.
 * back, mid and front are props standing on (and hanging from) those sheets.
 */
function scene(shot, seed, c, title, sub, { back = "", mid = "", front = "", ink = "#fff2dc", soft = "#f3cfae", ground = [1030, 1095, 1150], stars = "" }) {
  const hole = (x, y, w, h, r, s) => `M-60 -60H${W + 60}V${H + 60}H-60Z` + cutBox(x, y, w, h, r, s, seed + Math.round(w));
  const sheet = (d, fill) => `<g ${cut}>${path(d, fill, 'fill-rule="evenodd"')}</g>`;
  const html =
    `<div style="position:absolute;inset:0;background:${c[0]}"></div>` +
    pic(SHOTS + shot + ".webp", S.x, S.y, S.w, S.h) +
    svg(
      sheet(hole(S.x + 12, S.y + 12, S.w - 24, S.h - 24, 40, 6), c[2]) +
        `<g ${cut}>${path(hills(ground[0], 26, 9, seed + 1, 210, 640, 1140), c[2])}${path(hills(ground[0], 26, 9, seed + 2, 1280, 1710, 1140), c[2])}</g>` +
        back +
        sheet(hole(S.x - 72, S.y - 26, S.w + 144, S.h + 50, 70, 13), c[1]) +
        mid +
        sheet(hole(S.x - 158, S.y - 54, S.w + 316, S.h + 106, 96, 18), c[0]) +
        stars +
        front +
        `<text x="960" y="122" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="92" letter-spacing="-2.4" fill="${ink}" style="font-variation-settings:'opsz' 144">${title}</text>` +
        `<text x="960" y="182" text-anchor="middle" font-size="42" font-weight="500" fill="${soft}">${sub}</text>`
    ) +
    grain(0.13);
  return { shot, html };
}
const punched = (list, c) => list.map(([x, y, r]) => twinkle(x, y, r, c)).join("");

export const scenes = [
  scene("01-title-screen", 11, ["#2c1c3a", "#6d3350", "#c4613f"], "Home is a very small planet", "A cozy 3D game, free to play in your browser", {
    stars: punched([[150, 170, 26], [262, 96, 14], [1700, 90, 24], [1800, 190, 15], [92, 330, 14], [1836, 420, 20]], "#f7c56f"),
    back: at(1520, 1042, 0.85, pine("#3f7a5a", "#336650")) + at(1448, 1056, 0.6, pine("#4f8b63", "#3f7a5a")),
    mid: at(300, 1066, 1.15, house("#e9b98a", "#a83e34")) + at(1610, 1068, 1.1, house("#c98f5f", "#2f6b62")) + at(420, 1080, 0.9, pine("#3f7a5a", "#336650")),
    front: at(168, 1120, 1.1, pine("#2f5f4b", "#264e3e")) + at(1770, 1122, 1.25, pine("#2f5f4b", "#264e3e")) + at(1676, 1136, 0.9, bush("#3f7a5a")) + at(262, 1140, 0.9, bush("#3f7a5a")) + at(1742, 300, 1, moon(76)) + address("piecesofhome.pages.dev"),
  }),
  scene("02-dads-workbench", 23, ["#3a2219", "#74432a", "#b06a3a"], "It starts in Dad's workshop", "Bring up to three friends into the room", {
    ink: "#ffe9c4",
    back: "",
    mid: at(262, 470, 0.95, hammer, -14) + at(1664, 440, 0.95, wrench, 12),
    front: at(196, 1118, 1.15, lampOn) + at(1734, 760, 0.9, saw, -78) + at(1716, 1110, 0.95, tag("room for 4"), -7) + at(140, 330, 0.8, pencil, -62),
  }),
  scene("03-dads-journey", 31, ["#28475c", "#2f6a74", "#d9a45f"], "Pick a little world", "Five stops across the Moon and Mars", {
    stars: `<g fill="none" stroke="#f7e3b4" stroke-width="5" stroke-dasharray="4 18" stroke-linecap="round"><path d="M150 420C60 620 90 860 190 1010"/><path d="M1768 330C1880 560 1850 800 1738 980"/></g>`,
    front: at(150, 330, 1, moon(82)) + at(1766, 262, 1, mars(78)) + at(190, 1030, 1, mars(66)) + at(1742, 1010, 1, moon(70)) + at(112, 640, 1, pin("#e0533d")) + at(1836, 640, 1, pin("#e8b04b")),
  }),
  scene("04-tranquility-base", 47, ["#171b33", "#39405f", "#8d8a86"], "Stand where Apollo 11 stood", "Chapter 1, Tranquility Base", {
    ink: "#f4ecd8", soft: "#c9cde4",
    stars: punched([[150, 480, 15], [104, 640, 24], [1822, 560, 26], [1770, 700, 13], [336, 88, 16], [1600, 78, 20]], "#f7d98a"),
    mid: at(288, 1078, 0.95, mirrors) + at(1640, 1072, 1.05, flag),
    front: at(1752, 270, 1, earth(84)) + at(204, 1128, 1.15, lander) + at(1700, 1134, 1, `<g ${small}>${path("M-120 0C-110 -40 -50 -56 0 -54S110 -36 124 0Z", "#6c6f86")}</g>${path("M-52 -34Q0 -52 52 -34Q0 -22 -52 -34Z", "#4b4f6b")}`),
  }),
  scene("05-opportunity-on-mars", 53, ["#5a231c", "#a4452b", "#e08a4e"], "Wake a sleeping rover", "Chapter 3, Meridiani Planum", {
    stars: punched([[210, 100, 20], [1716, 96, 22], [1806, 200, 13]], "#ffc98a"),
    mid: at(1652, 1076, 0.8, devil),
    front: at(214, 1130, 1.18, rover) + at(150, 300, 1, moon(46)) + at(1772, 1138, 1, `<g ${small}>${path("M-90 0C-86 -58 -30 -74 6 -60C44 -72 88 -40 92 0Z", "#8a3724")}</g>`),
  }),
  scene("06-ingenuity-true-story", 61, ["#6b3420", "#c06a3a", "#f0b27a"], "Every fact is a true story", "Sourced from NASA, right inside the game", {
    stars: punched([[1720, 120, 22], [220, 110, 16], [1818, 230, 13]], "#ffd9a8"),
    front: at(196, 560, 1.12, copter, -6) + line("M150 640C120 760 190 850 160 1000", "#ffd9a8", 5, 'stroke-dasharray="4 18"') + at(1748, 1130, 0.95, dish) + at(172, 1118, 0.95, `<g ${small}>${path("M-100 0C-90 -44 -30 -62 8 -50C50 -58 96 -30 104 0Z", "#8f4527")}</g>`),
  }),
  scene("07-dads-notebook", 71, ["#30414a", "#587269", "#d8c39a"], "Dad kept notes on everything", "Real photos, real sources, his own handwriting", {
    front: at(176, 420, 1.1, stamp("#33405e", at(0, 22, 0.42, lander)), -9) + at(1756, 350, 1.1, stamp("#c9643a", at(-4, 26, 0.36, rover)), 8) + at(1748, 900, 1.05, pencil, -68) + at(166, 900, 1.25, clip, 18) + at(232, 1010, 1, clip, -34) + at(150, 700, 1.0, stamp("#2f7d6b", circle(0, -4, 26, "#e9e2cf") + circle(8, 2, 7, "#cdc4ae") + circle(-9, -12, 5, "#cdc4ae")), 6),
  }),
  scene("08-voyager-finale", 83, ["#141a3a", "#2b2f66", "#5a4a8f"], "Say hello to Voyager 1", "Your message takes about a day to arrive", {
    ink: "#f4ecd8", soft: "#c9cdf2",
    stars: punched([[130, 250, 22], [236, 130, 14], [92, 520, 14], [180, 700, 20], [1830, 600, 22], [1700, 760, 14], [1660, 100, 16], [1806, 940, 14]], "#f7d98a") + `<g fill="none" stroke="#ffb27a" stroke-width="6" stroke-linecap="round" opacity=".9"><path d="M262 884A60 60 0 0 1 322 944"/><path d="M262 838A106 106 0 0 1 368 944"/></g>`,
    front: at(1736, 300, 0.92, voyager, 8) + at(186, 1128, 1.05, dish),
  }),
];
