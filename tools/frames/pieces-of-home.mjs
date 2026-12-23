// Pieces of Home: a paper shadow box. Sheets of cut paper open onto the game,
// which lies whole at the back; ornaments hang on threads down both sides and
// each chapter's machine stands on the ground in front.
import { at, box, circle, crop, cutBox, grain, H, hills, line, path, rect, rng, shadow, svg, title, twinkle, W, whole } from "./kit.mjs";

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

const rock = (c) => `<g ${small}>${path("M-100 0C-90 -44 -30 -62 8 -50C50 -58 96 -30 104 0Z", c)}</g>`;
const crater = `<g ${small}>${path("M-120 0C-110 -40 -50 -56 0 -54S110 -36 124 0Z", "#6c6f86")}</g>${path("M-52 -34Q0 -52 52 -34Q0 -22 -52 -34Z", "#4b4f6b")}`;

/** One of Dad's letters. */
const letter = `<g ${small}>${rect(-92, -60, 184, 120, "#fbf3e2", 6)}</g>${path("M-92 -54L0 22L92 -54V-60H-92Z", "#eadfc4")}${line("M-92 -56L0 20L92 -56", "#cfc0a0", 4)}${circle(0, 14, 21, "#c9493a")}${path("M0 25C-15 14 -10 3 -3 5Q0 6 0 9Q0 6 3 5C10 3 15 14 0 25Z", "#fbf3e2")}`;
const cloudlet = (c) => `<g ${small}>${path("M-104 26C-134 -8 -96 -40 -66 -28C-54 -70 16 -72 30 -34C66 -50 106 -20 88 6C106 10 104 26 88 26Z", c)}</g>`;
const jar = `<g ${small}>${rect(-46, -104, 92, 104, "#cfe0e6", 14)}${rect(-40, -124, 80, 24, "#a8683a", 6)}</g>${[[-22, -22, "#e8b04b"], [6, -18, "#c9643a"], [24, -34, "#8d97ab"], [-10, -44, "#8d97ab"], [16, -58, "#e8b04b"]].map(([x, y, c]) => circle(x, y, 13, c) + circle(x, y, 5, "#5d3325")).join("")}`;

/* ---- the box itself ---- */
const S = { x: 286, y: 194, w: 1348 };
const TALL = (S.w * 10) / 16;
const TYPE = "font-family:Fraunces;font-weight:700;font-size:86px;letter-spacing:-2.2px;font-variation-settings:'opsz' 144";
/** Something on a thread from a pin near the top, its middle at (x, y). */
const hung = ([art, y, top = 60, turn = 0], x, thread) => line(`M${x} 44V${y - top}`, thread, 4) + at(x, 40, 0.86, pin("#e0533d")) + path(`M${x} ${y - top + 4}C${x - 30} ${y - top - 26} ${x - 30} ${y - top + 16} ${x} ${y - top + 4}C${x + 30} ${y - top - 26} ${x + 30} ${y - top + 16} ${x} ${y - top + 4}Z`, thread) + at(x, y, 1, art, turn);
/**
 * c: [front sheet, middle sheet, back sheet], from the nearest to the deepest.
 * hang: what hangs on the left and on the right; mid: what floats halfway
 * down; stand: what stands on the ground. foot: the strip in the middle of it.
 */
function scene(shot, seed, c, t, sub, { ink = "#fff2dc", soft = "#f3cfae", star = "#f7c56f", hang, mid = ["", ""], stand, foot = "" }) {
  const sheet = (d, fill) => `<g ${cut}>${path(d, fill, 'fill-rule="evenodd"')}</g>`;
  const hole = (m, r, stray) => `M-60 -60H${W + 60}V${H + 60}H-60Z` + cutBox(S.x - m, S.y - m * 0.55, S.w + m * 2, TALL + m * 1.1, r, stray, seed + m);
  const R = rng(seed);
  let sky = "";
  for (let i = 0; i < 16; i++) sky += twinkle((i % 2 ? 1700 : 30) + R() * 190, 60 + R() * 900, 9 + R() * 15, star, `opacity="${(0.55 + R() * 0.45).toFixed(2)}"`);
  return {
    shot,
    html:
      `<div style="position:absolute;inset:0;background:${c[2]}"></div>` +
      svg(sheet(hole(34, 54, 7), c[1]) + sheet(hole(76, 84, 12), c[0])) +
      crop(SHOTS + shot + ".webp", whole, S.x, S.y, S.w, "border-radius:20px;box-shadow:0 0 0 7px #fff3,0 10px 22px rgba(0,0,0,.45)") +
      svg(
        sky + hung(hang[0], 122, soft) + hung(hang[1], 1798, soft) + at(122, 690, 1, mid[0]) + at(1798, 690, 1, mid[1]) +
          `<g ${cut}>${path(hills(1092, 13, 8, seed + 3), c[1])}</g>` + at(130, 1124, 1, stand[0]) + at(1790, 1124, 1, stand[1]) + `<g ${cut}>${path(hills(1138, 9, 7, seed + 5), c[0])}</g>` + rect(-10, 1172, W + 20, 40, c[0]) + foot
      ) +
      title(t, sub, TYPE, ink, soft, 0, 100) + grain(0.11),
  };
}
const address = (s) => `<g ${small}>${path("M640 1128L668 1092H1252L1280 1128L1252 1164H668Z", "#f3d9a4")}</g><text x="960" y="1143" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="46" fill="#4a2c1d">${s}</text>`;
/** A label standing in the ground, middle of the picture. */
const note = (s) => `<g ${small}>${rect(960 - s.length * 10.6 - 44, 1094, s.length * 21.2 + 88, 68, "#f3d9a4", 12)}</g><text x="960" y="1140" text-anchor="middle" font-family="Kalam" font-weight="700" font-size="42" fill="#4a2c1d">${s}</text>`;
const saturn = planet(66, "#d9a45f", path("M-66 -10Q0 -32 66 -12V10Q0 -8 -66 14Z", "#b9793f"), `<ellipse rx="112" ry="24" fill="none" stroke="#f3d9b4" stroke-width="10" transform="rotate(-14)"/>`);
const star3 = (c) => twinkle(0, 0, 58, c, small) + twinkle(58, 58, 24, c, small) + twinkle(-52, 50, 18, c, small);
const homes = (wall, roof, turn) => at(turn * -66, 4, 1.16, pine("#3f7a5a", "#336650")) + at(turn * 14, 0, 1.02, house(wall, roof)) + at(turn * 88, 8, 0.78, bush("#3f7a5a"));

export const scenes = [
  scene("01-title-screen", 11, ["#2c1c3a", "#6d3350", "#c4613f"], "Home is a very small planet", "A cozy 3D game, free to play in your browser", {
    hang: [[star3("#f7c56f"), 350], [moon(84), 340, 84]], mid: [at(0, 0, 0.96, letter, -9), cloudlet("#8c4a63")],
    stand: [homes("#e9b98a", "#a83e34", 1), homes("#c98f5f", "#2f6b62", -1)], foot: address("piecesofhome.pages.dev"),
  }),
  scene("02-dads-workbench", 23, ["#3a2219", "#74432a", "#b06a3a"], "It starts in Dad's workshop", "Bring up to three friends into the room", {
    ink: "#ffe9c4", star: "#d99a5c",
    hang: [[at(0, -46, 1.05, hammer), 360, 86], [at(0, -30, 1.05, wrench), 350, 92]], mid: [at(0, 30, 0.94, letter, 8), at(-4, 10, 0.86, saw, -76)],
    stand: [at(0, 0, 0.98, lampOn), at(0, 0, 1.12, jar)], foot: note("Room for four"),
  }),
  scene("03-dads-journey", 31, ["#28475c", "#2f6a74", "#d9a45f"], "Pick a little world", "Five stops across the Moon and Mars", {
    star: "#f7d98a", hang: [[moon(84), 340, 84], [mars(84), 340, 84]], mid: [at(0, 0, 0.94, letter, -8), at(0, 0, 0.98, stamp("#2f7d6b", at(0, 24, 0.42, lander)), 7)],
    stand: [at(0, 0, 0.92, rover), at(0, 0, 0.98, lander)], foot: note("Two on the Moon, two on Mars, one bonus"),
  }),
  scene("04-tranquility-base", 47, ["#171b33", "#39405f", "#8d8a86"], "Stand where Apollo 11 stood", "Chapter 1, Tranquility Base", {
    ink: "#f4ecd8", soft: "#c9cde4", star: "#f7d98a", hang: [[star3("#f7d98a"), 340], [earth(88), 344, 88]], mid: [at(0, 0, 0.94, letter, 7), at(-6, 16, 1.12, mirrors)],
    stand: [at(0, 0, 1.02, lander), at(0, 4, 0.88, crater) + at(-34, -28, 1.12, flag)], foot: note("July 20, 1969"),
  }),
  scene("05-opportunity-on-mars", 53, ["#5a231c", "#a4452b", "#e08a4e"], "Wake a sleeping rover", "Chapter 3, Meridiani Planum", {
    star: "#ffc98a", hang: [[moon(52), 320, 52], [at(0, 0, 1, circle(0, 0, 66, "#ffd98a", small) + circle(0, 0, 48, "#ffe9b8")), 340, 66]], mid: [at(0, 0, 0.94, letter, -8), cloudlet("#d07a4c")],
    stand: [at(0, 0, 0.94, rover), at(-34, 0, 1.02, devil) + at(44, 6, 0.66, rock("#8a3724"))], foot: note("Built for 90 days. It drove for 14 years."),
  }),
  scene("06-ingenuity-true-story", 61, ["#6b3420", "#c06a3a", "#f0b27a"], "Every fact is a true story", "Sourced from NASA, right inside the game", {
    star: "#ffd9a8", hang: [[at(0, 100, 0.86, copter), 330, 62], [star3("#ffd9a8"), 340]], mid: [at(0, 0, 0.98, stamp("#c9643a", at(-4, 26, 0.36, rover)), -7), at(0, 0, 0.94, letter, 8)],
    stand: [at(0, 4, 1.02, rock("#8f4527")) + at(52, 8, 0.6, rock("#7a3a20")), at(16, 0, 1, dish)], foot: note("Sources: NASA, JPL"),
  }),
  scene("07-dads-notebook", 71, ["#30414a", "#587269", "#d8c39a"], "Dad kept notes on everything", "Real photos, real sources, his own handwriting", {
    star: "#d8c39a", hang: [[at(0, 6, 1.7, clip), 340, 66], [at(0, 0, 1.12, stamp("#33405e", at(0, 22, 0.42, lander))), 350, 74, 5]], mid: [at(0, 0, 1.12, stamp("#c9643a", at(-4, 26, 0.36, rover)), -7), at(0, 0, 0.96, pencil, -70)],
    stand: [at(0, 0, 0.98, lampOn), at(0, -58, 0.98, letter, 7)], foot: note("Love, Dad"),
  }),
  scene("08-voyager-finale", 83, ["#141a3a", "#2b2f66", "#5a4a8f"], "Say hello to Voyager 1", "Your message takes about a day to arrive", {
    ink: "#f4ecd8", soft: "#c9cdf2", star: "#f7d98a", hang: [[saturn, 340, 66], [at(8, -10, 0.78, voyager, 8), 350, 78]], mid: [at(0, 0, 0.94, letter, -8), star3("#f7d98a")],
    stand: [at(20, 0, 1.02, dish), homes("#c98f5f", "#2f6b62", -1)], foot: note("About 24 hours at the speed of light"),
  }),
];
