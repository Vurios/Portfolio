// Pieces of Home: a paper shadow box. Three sheets of cut paper, one behind
// the other, open onto the game, and each chapter's machine stands in front.
import { at, circle, crop, cutBox, grain, H, headline, line, path, rect, rng, shadow, svg, T, twinkle, W } from "./kit.mjs";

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

/* ---- the box itself ---- */
const FULL = [0, 0, 1600, 1000];
/**
 * c: [front sheet, middle sheet, back sheet], from the nearest to the deepest.
 * left and right stand on the front sheet's two corners, drawn about 260
 * tall; hang is what floats in the top corners. close is the part of the
 * screen the phone's picture shows.
 */
function scene(shot, seed, c, title, sub, { left = "", right = "", hang = ["", ""], ink = "#fff2dc", soft = "#f3cfae", star = "", view = FULL, close, more = "" }) {
  const src = SHOTS + shot + ".webp";
  const sheet = (d, fill) => `<g ${cut}>${path(d, fill, 'fill-rule="evenodd"')}</g>`;
  const draw = (w, h, S, v, step, art) => {
    const hole = (m, top, bottom, rad, stray) => `M-60 -60H${w + 60}V${h + 60}H-60Z` + cutBox(S.x - m, S.y - top, S.w + m * 2, S.h + top + bottom, rad, stray, seed + m);
    // ground in the two corners, sloping away to nothing: x is its edge, reach how far in it comes
    const corner = (x, reach, y, fill) => `<g ${cut}>${path(`M${x} ${h + 60}V${y}C${x + reach * 0.3} ${y - 22 * step} ${x + reach * 0.52} ${y + 16 * step} ${x + reach * 0.7} ${y + 10 * step}S${x + reach * 0.94} ${h + 10} ${x + reach} ${h + 60}Z`, fill)}</g>`;
    const R = rng(seed);
    let sky = "";
    if (star) for (let i = 0; i < 9; i++) sky += twinkle((i % 2 ? w - 64 * step : 64 * step) + (R() - 0.5) * 90 * step, S.y + 40 + R() * S.h * 0.62, (11 + R() * 13) * step, star);
    return (
      `<div style="position:absolute;inset:0;background:${c[0]}"></div>` +
      crop(src, v, S.x, S.y, S.w) +
      svg(
        sheet(hole(-13, -13, -13, 44 * step, 6), c[2]) + sheet(hole(28 * step, 14 * step, 14 * step, 64 * step, 10 * step), c[1]) + sheet(hole(78 * step, 32 * step, 60, 92 * step, 15 * step), c[0]) +
          sky + corner(-20, w * 0.33, h - 78 * step, c[1]) + corner(w + 20, w * -0.33, h - 78 * step, c[1]) + corner(-20, w * 0.26, h - 34 * step, c[0]) + corner(w + 20, w * -0.26, h - 34 * step, c[0]) + art,
        "", w, h
      )
    );
  };
  return {
    shot,
    wide:
      draw(W, H, { x: 176, y: 194, w: 1568, h: 980 }, view, 1,
        at(118, 1172, 1.28, left) + at(1800, 1172, 1.28, right) + at(98, 176, 1, hang[0]) + at(1816, 176, 1, hang[1]) + more +
          `<text x="960" y="94" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="88" letter-spacing="-2.3" fill="${ink}" style="font-variation-settings:'opsz' 144">${title}</text><text x="960" y="151" text-anchor="middle" font-size="37" font-weight="500" fill="${soft}">${sub}</text>`) + grain(0.12),
    tall:
      draw(T, T, { x: 72, y: 240, w: 936, h: 790 }, [...close, (close[2] * 790) / 936], 0.62, at(92, 1062, 0.96, left) + at(990, 1062, 0.96, right)) +
      grain(0.12, 0.7, T, T) +
      headline(title, `font:700 92px/.98 Fraunces;font-variation-settings:'opsz' 144;letter-spacing:-2.4px;color:${ink}`),
  };
}
const address = (s, x, y) => `<g ${small}>${path(`M${x - 300} ${y}L${x - 276} ${y - 32}H${x + 276}L${x + 300} ${y}L${x + 276} ${y + 32}H${x - 276}Z`, "#f3d9a4")}</g><text x="${x}" y="${y + 14}" text-anchor="middle" font-family="Fraunces" font-weight="700" font-size="42" fill="#4a2c1d">${s}</text>`;
const GOLD = "#f7c56f", PALE = "#f7d98a", SAND = "#ffc98a";
const grove = (roof, wall) => at(-52, 0, 1.15, pine("#3f7a5a", "#336650")) + at(58, 2, 0.95, house(wall, roof)) + at(132, 6, 0.7, bush("#3f7a5a"));

export const scenes = [
  scene("01-title-screen", 11, ["#2c1c3a", "#6d3350", "#c4613f"], "Home is a very small planet", "A cozy 3D game, free to play in your browser", {
    star: GOLD, close: [420, 26, 790], left: grove("#a83e34", "#e9b98a"), right: at(-110, 0, 1, at(0, 0, 1, pine("#3f7a5a", "#336650"))) + at(0, 0, 1, house("#c98f5f", "#2f6b62")) + at(70, 4, 1.25, pine("#2f5f4b", "#264e3e")),
    hang: ["", moon(80)], more: address("piecesofhome.pages.dev", 960, 1146),
  }),
  scene("02-dads-workbench", 23, ["#3a2219", "#74432a", "#b06a3a"], "It starts in Dad's workshop", "Bring up to three friends into the room", {
    ink: "#ffe9c4", close: [330, 196, 900], left: lampOn, right: at(-46, -80, 0.78, tag("room for 4"), -8), hang: [at(0, 60, 1.1, hammer, -18), at(-4, 70, 1.05, wrench, 14)],
  }),
  scene("03-dads-journey", 31, ["#28475c", "#2f6a74", "#d9a45f"], "Pick a little world", "Five stops across the Moon and Mars", {
    star: PALE, view: [70, 56, 1460, 912], close: [104, 60, 820], left: at(0, -70, 1, mars(74)), right: at(0, -76, 1, moon(78)), hang: [moon(72), mars(76)],
  }),
  scene("04-tranquility-base", 47, ["#171b33", "#39405f", "#8d8a86"], "Stand where Apollo 11 stood", "Chapter 1, Tranquility Base", {
    ink: "#f4ecd8", soft: "#c9cde4", star: PALE, close: [470, 126, 800], left: lander, right: at(-56, 0, 0.9, crater) + at(-20, -30, 1.05, flag), hang: ["", earth(82)],
  }),
  scene("05-opportunity-on-mars", 53, ["#5a231c", "#a4452b", "#e08a4e"], "Wake a sleeping rover", "Chapter 3, Meridiani Planum", {
    star: SAND, close: [380, 216, 880], left: at(12, 0, 0.98, rover), right: at(-30, 0, 1.05, devil) + at(20, 4, 0.8, rock("#8a3724")), hang: [moon(56), ""],
  }),
  scene("06-ingenuity-true-story", 61, ["#6b3420", "#c06a3a", "#f0b27a"], "Every fact is a true story", "Sourced from NASA, right inside the game", {
    star: "#ffd9a8", close: [396, 98, 1068], left: at(24, 0, 0.84, copter), right: dish,
  }),
  scene("07-dads-notebook", 71, ["#30414a", "#587269", "#d8c39a"], "Dad kept notes on everything", "Real photos, real sources, his own handwriting", {
    view: [110, 16, 1380, 862.5], close: [170, 60, 640], left: at(0, -96, 1.1, stamp("#33405e", at(0, 22, 0.42, lander)), -9), right: at(-4, -96, 1.1, stamp("#c9643a", at(-4, 26, 0.36, rover)), 8), hang: [at(10, 90, 1.35, clip, 18), at(6, 110, 1.05, pencil, -70)],
  }),
  scene("08-voyager-finale", 83, ["#141a3a", "#2b2f66", "#5a4a8f"], "Say hello to Voyager 1", "Your message takes about a day to arrive", {
    ink: "#f4ecd8", soft: "#c9cdf2", star: PALE, close: [330, 12, 940], left: dish, right: at(0, -52, 0.8, planet(78, "#d9a45f", path("M-78 -10Q0 -34 78 -14V12Q0 -8 -78 16Z", "#b9793f"), `<ellipse rx="128" ry="26" fill="none" stroke="#f3d9b4" stroke-width="11" transform="rotate(-14)"/>`)), hang: ["", at(-14, 60, 0.8, voyager, 8)],
  }),
];
