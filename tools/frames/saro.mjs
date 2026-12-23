// SARO: a billboard over the city at the foot of Mayon. The sky, the weather,
// the traffic and the people on the street change with what the screen is
// about. The screen is whole, and nothing stands in front of it.
import { at, box, circle, crop, H, jeep, line, path, phone, rect, rng, svg, title, W, whole } from "./kit.mjs";

const RAW = "assets/images/_originals/projects/saro/";
const NAVY = "#14225a", RED = "#e0342b", WHITE = "#fff";

/* ---- the city ---- */
const mayon = (x, base, w, h, c, shade, snow, smoke) =>
  `${smoke ? path(`M${x - 6} ${base - h + 6}C${x - 40} ${base - h - 60} ${x + 40} ${base - h - 70} ${x + 30} ${base - h - 120}C${x + 90} ${base - h - 150} ${x + 170} ${base - h - 110} ${x + 220} ${base - h - 130}C${x + 170} ${base - h - 60} ${x + 90} ${base - h - 80} ${x + 70} ${base - h - 40}C${x + 50} ${base - h - 10} ${x + 20} ${base - h - 14} ${x + 14} ${base - h + 6}Z`, smoke) : ""}` +
  path(`M${x - w} ${base}C${x - w * 0.42} ${base - h * 0.16} ${x - w * 0.16} ${base - h * 0.62} ${x - 16} ${base - h}H${x + 16}C${x + w * 0.16} ${base - h * 0.62} ${x + w * 0.42} ${base - h * 0.16} ${x + w} ${base}Z`, c) +
  path(`M${x + 16} ${base - h}C${x + w * 0.16} ${base - h * 0.62} ${x + w * 0.42} ${base - h * 0.16} ${x + w} ${base}H${x + w * 0.12}C${x + w * 0.1} ${base - h * 0.4} ${x + 30} ${base - h * 0.7} ${x + 4} ${base - h}Z`, shade) +
  path(`M${x - 16} ${base - h}H${x + 16}C${x + 26} ${base - h * 0.93} ${x + 34} ${base - h * 0.88} ${x + 44} ${base - h * 0.83}L${x + 20} ${base - h * 0.87}L${x + 6} ${base - h * 0.78}L${x - 10} ${base - h * 0.88}L${x - 42} ${base - h * 0.83}C${x - 34} ${base - h * 0.88} ${x - 24} ${base - h * 0.94} ${x - 16} ${base - h}Z`, snow);
/** Houses and blocks in a row; lit is the window colour, off the dark ones. */
function blocks(x0, x1, base, tall, colours, lit, off, seed) {
  const R = rng(seed);
  let x = x0, s = "";
  while (x < x1) {
    const w = 74 + R() * 62, h = tall * (0.45 + R() * 0.55), c = colours[Math.floor(R() * colours.length)], kind = R();
    s += rect(x, base - h, w, h + 4, c);
    if (kind > 0.72) s += path(`M${x - 10} ${base - h}L${x + w / 2} ${base - h - 44}L${x + w + 10} ${base - h}Z`, c);
    else if (kind > 0.45) s += line(`M${x + w * 0.7} ${base - h}V${base - h - 46}`, c, 5) + circle(x + w * 0.7, base - h - 48, 5, RED);
    else if (kind > 0.25) s += rect(x + 12, base - h - 24, w * 0.4, 26, c);
    for (let wy = base - h + 18; wy < base - 34; wy += 34) for (let wx = x + 13; wx < x + w - 22; wx += 27) s += rect(wx, wy, 14, 18, R() > 0.45 ? lit : off, 2);
    x += w + 4;
  }
  return s;
}
const palm = (c, d) => line("M0 0C8 -60 2 -110 14 -160", "#7a5a3c", 13) + [[-88, 6, -30], [-70, -46, -46], [-10, -72, -40], [62, -52, -46], [84, 2, -30]].map(([x, y, k], i) => path(`M14 -160Q${14 + x * 0.5} ${-160 + y + k} ${14 + x} ${-160 + y + 26}Q${14 + x * 0.45} ${-160 + y * 0.5 + 4} 14 -160Z`, i % 2 ? c : d)).join("");
const wheel = (x, r = 19) => circle(x, 0, r, "#10131c") + circle(x, 0, r * 0.45, "#c9cfe0");
const ambulance = path("M-120 -8V-96H46V-8Z", WHITE) + path("M46 -76H84L116 -42V-8H46Z", WHITE) + path("M54 -68H80L102 -42H54Z", "#9fc4ff") + rect(-120, -44, 236, 12, RED) + rect(-52, -90, 14, 40, RED) + rect(-65, -77, 40, 14, RED) + rect(8, -112, 34, 17, "#4f7bff", 6) + rect(-28, -112, 34, 17, RED, 6) + wheel(-76) + wheel(72);
const firetruck = path("M-150 -8V-84H60V-8Z", RED) + path("M60 -100H112L132 -56V-8H60Z", RED) + path("M72 -90H106L120 -56H72Z", "#bfe0ff") + rect(-150, -34, 282, 11, "#ffd257") + line("M-146 -98H44M-146 -116H44", "#dfe3ef", 7) + [-130, -96, -62, -28, 6, 36].map((x) => line(`M${x} -98V-116`, "#dfe3ef", 6)).join("") + rect(76, -118, 28, 17, "#4f7bff", 6) + wheel(-106, 21) + wheel(-54, 21) + wheel(92, 21);
const boat = path("M-130 -34H130L96 14H-100Z", "#ff7a2f") + rect(-130, -42, 260, 14, WHITE, 7) + [-56, 14].map((x, i) => circle(x, -92, 19, i ? "#f2c7a8" : "#c98f6a") + path(`M${x - 28} -38V-56Q${x} -86 ${x + 28} -56V-38Z`, i ? NAVY : RED) + path(`M${x - 22} -96A22 22 0 0 1 ${x + 22} -96Z`, "#ffd257")).join("") + line("M74 -84L112 24", "#7a5a3c", 8);
const cone = path("M-30 0L-8 -78H8L30 0Z", "#ff7a2f") + path("M-20 -34H20L14 -56H-14Z", WHITE) + rect(-42, -6, 84, 13, "#d95f1a", 5);
const digger = rect(-86, -30, 150, 30, "#33405e", 15) + rect(-66, -82, 104, 52, "#ffb020", 8) + rect(-28, -132, 62, 54, "#ffb020", 6) + rect(-20, -124, 44, 34, "#bfe0ff", 4) + line("M36 -74L104 -142L154 -92", "#ffb020", 19) + path("M136 -96H176L164 -48H128Z", "#33405e") + [-66, -40, -14, 12, 40].map((x) => circle(x, -15, 9, "#c9cfe0")).join("");
const barrier = line("M-64 0V-60M64 0V-60", "#33405e", 9) + rect(-88, -84, 176, 34, WHITE, 5) + [-72, -28, 16, 60].map((x) => path(`M${x - 14} -50L${x + 6} -84H${x + 26}L${x + 6} -50Z`, RED)).join("");
const cloud = (c) => path("M-120 0C-150 -40 -100 -72 -70 -58C-56 -104 20 -108 34 -66C74 -84 120 -50 100 -20C116 -14 116 0 100 0Z", c);
const mapPin = (c) => path("M0 0C-34 -42 -42 -58 -42 -78A42 42 0 0 1 42 -78C42 -58 34 -42 0 0Z", c) + circle(0, -78, 17, WHITE);

/** Someone on the street, feet on y = 0, about 104 tall: skin, hair, shirt; hat and what they hold are optional. */
const who = (skin, hair, shirt, { hat = "", hold = "", up = false, legs = "#8094dd" } = {}) =>
  rect(-15, -34, 12, 34, legs, 4) + rect(3, -34, 12, 34, legs, 4) + path("M-24 -30V-58Q-24 -74 -8 -74H8Q24 -74 24 -58V-30Z", shirt) +
  line(up ? "M20 -62L38 -88" : "M20 -62L30 -44L18 -40", shirt, 11) + circle(up ? 39 : 18, up ? -91 : -40, 7, skin) + line("M-21 -62L-28 -38", shirt, 11) + circle(-28, -36, 7, skin) +
  circle(0, -90, 17, skin) + path("M-18 -88C-22 -116 22 -116 18 -88C10 -98 -6 -100 -18 -88Z", hair) + hat + hold;
const helmet = (c) => path("M-21 -92C-20 -118 20 -118 21 -92Z", c) + rect(-25, -94, 50, 7, c, 3);
const mobile = rect(12, -58, 14, 22, "#10131c", 3) + rect(14, -55, 10, 15, "#9fc4ff", 1);
const umbrella = (c) => line("M39 -92V-150", "#33405e", 5) + path("M-30 -140C-22 -196 98 -196 106 -140Q90 -152 72 -140Q56 -152 38 -140Q20 -152 4 -140Q-14 -152 -30 -140Z", c);

/* ---- the board ---- */
const S = { x: 296, y: 204, w: 1328 };
const TALL = (S.w * 10) / 16, GROUND = 1092;
const TYPE = "font-family:Archivo;font-weight:800;font-size:76px;letter-spacing:-1.6px;font-stretch:118%";
const posts = (c, d) => [540, 1346].map((x) => rect(x, S.y + TALL, 34, GROUND - S.y - TALL + 12, c) + rect(x + 22, S.y + TALL, 12, GROUND - S.y - TALL + 12, d)).join("");
/** The lamps that light a billboard, on arms over its top edge; lit at night. */
const lamps = (on, arm) => [390, 1530].map((x) => line(`M${x} 186V128Q${x} 112 ${x + (x < 960 ? 16 : -16)} 112H${x + (x < 960 ? 38 : -38)}`, arm, 8) + at(x + (x < 960 ? 60 : -60), 124, 1, (on ? circle(0, 14, 44, "#ffe7a8", 'opacity=".22"') + circle(0, 14, 27, "#ffe7a8", 'opacity=".35"') : "") + path("M-30 16Q-28 -20 0 -20T30 16Z", arm) + rect(-24, 15, 48, 8, on ? "#fff3c4" : "#dfe6f7", 4))).join("");
const sign = (x, y, s, c) => rect(x - s.length * 10.5 - 30, y - 34, s.length * 21 + 60, 62, c, 12, 'stroke="#fff" stroke-width="5"') + `<text x="${x}" y="${y + 9}" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="35" fill="#fff">${s}</text>`;
const wash = (sky) => `<div style="position:absolute;inset:0;background:linear-gradient(${sky[0]} 12%,${sky[1]} 60%,${sky[2]} ${(GROUND / H) * 100}%)"></div>`;
const road = (c, kerb, dash) => rect(-10, GROUND, W + 20, H - GROUND + 20, c) + rect(-10, GROUND, W + 20, 12, kerb) + (dash ? line(`M-10 1178H${W + 10}`, dash, 6, 'stroke-dasharray="56 48"') : "");
/**
 * sky: three colours, top to bottom. far: what stands behind the board;
 * street: who and what is out in front, all below the board or beside it.
 */
function scene(shot, src, sky, t, sub, { ink = WHITE, soft = "#cfd9ff", far, street, ground = ["#26305c", "#4a5688", "#ffd257"], post = ["#3b4a80", "#2a3769"], lit = true, view = whole }) {
  return {
    shot,
    html:
      wash(sky) + svg(far + road(...ground) + posts(...post)) +
      box(S.x - 18, S.y - 18, S.w + 36, TALL + 36, `background:${NAVY};border-radius:14px;border:6px solid #fff;box-shadow:0 20px 38px rgba(6,12,40,.45)`) +
      crop(src, view, S.x, S.y, S.w) + svg(lamps(lit, post[0]) + street) + title(t, sub, TYPE, ink, soft, 8),
  };
}
const stars = (seed, n, c) => {
  const R = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) { const left = R() > 0.5, x = left ? R() * 270 : 1650 + R() * 270; s += circle(x, 60 + R() * 560, 2 + R() * 3, c); }
  return s;
};
const rain = (c) => { const R = rng(9); let s = ""; for (let i = 0; i < 80; i++) s += `M${(R() * W).toFixed(0)} ${(120 + R() * 900).toFixed(0)}l-15 46`; return line(s, c, 4); };
const sides = (a, b, colours, lit, off, seed) => blocks(-20, 420, GROUND, a, colours, lit, off, seed) + blocks(1500, 1940, GROUND, b, colours, lit, off, seed + 2);
const night = ["#22316b", "#2b3c7e", "#1c2a5e"], day = ["#f3f6ff", "#e2eaff", "#ffd9c9", "#d5e3ff"], wet = ["#4c6579", "#567084", "#41586b"], dawn = ["#7a4a7e", "#8f5588", "#6a4176"];
const birds = (c) => line("M150 566q14 -16 28 0q14 -16 28 0M84 616q11 -13 22 0q11 -13 22 0M1762 640q13 -15 26 0q13 -15 26 0", c, 6);

export const scenes = [
  scene("02-operations-hero", RAW + "02-operations-hero.png", ["#101b4a", "#24357e", "#5a4a94"], "One front door for every emergency", "SARO means one in Bikol", {
    far: stars(4, 60, "#dfe6ff") + circle(146, 300, 62, "#fff3cf") + circle(126, 286, 12, "#efdfae") + circle(166, 322, 8, "#efdfae") + mayon(1800, GROUND, 560, 700, "#1a2760", "#141f50", "#8f9bd0", "#3d4b8f") + sides(400, 270, night, "#ffd98a", "#17245a", 3),
    street: at(140, 1172, 1.06, ambulance) + at(1768, 1172, 0.98, firetruck) + at(690, 1168, 0.98, who("#c98f6a", "#1b1330", "#ff7a3d", { hold: mobile })) + at(800, 1168, 0.98, who("#f2c7a8", "#40302c", "#58b183")) + at(1120, 1168, 0.98, who("#c98f6a", "#1b1330", RED, { hat: helmet("#ffd257"), up: true })) + at(1230, 1168, 0.98, who("#e3ab84", "#2a1f2c", "#4f7bff", { hat: helmet(WHITE) })) + at(132, 640, 0.9, mapPin(RED)) + at(1846, 760, 0.8, mapPin("#ffb020")),
  }),
  scene("03-track-a-report", RAW + "06-track-report.png", ["#8fc4f5", "#bfe0fb", "#e6f4ff"], "Follow your report until it is fixed", "One code, from the first photo to resolved", {
    ink: NAVY, soft: "#2c3d7d", ground: ["#5b678f", "#dfe6f7", ""], lit: false, post: ["#7d8bb5", "#66749f"],
    far: circle(1772, 270, 70, "#ffe08a") + circle(1772, 270, 96, "#ffe08a", 'opacity=".3"') + at(140, 250, 0.9, cloud(WHITE)) + at(1790, 440, 0.8, cloud(WHITE)) + birds("#5d7fb0") + mayon(120, GROUND, 560, 620, "#6d9a86", "#5c8876", "#e9f3ee", WHITE) + sides(230, 330, day, "#8fb6ea", "#c3d3f2", 12) + at(98, GROUND + 6, 1.02, palm("#3f9a6b", "#2f7f57")) + at(1812, GROUND + 6, 1.05, palm("#3f9a6b", "#2f7f57")),
    street: line("M170 1146H1750", WHITE, 9, 'stroke-dasharray="4 26"') + sign(270, 1148, "Received", "#4a5a94") + sign(730, 1148, "Assigned", "#c77a14") + sign(1190, 1148, "In progress", "#2f62d9") + sign(1650, 1148, "Resolved", "#1f8a5b"),
  }),
  scene("04-report-detail-and-closure", RAW + "09-report-detail-closure.png", ["#3d5569", "#5b788c", "#7d98a8"], "Every report is closed with proof", "Status, photos and a full audit trail", {
    soft: "#dbe8f0", ground: ["#2f6d8f", "#8fc3da", ""], post: ["#3f5668", "#334959"],
    far: at(130, 260, 1.05, cloud("#516b7f")) + at(1786, 230, 1.1, cloud("#516b7f")) + mayon(1800, GROUND, 560, 600, "#4c6778", "#435c6c", "#a9bdc9", "") + sides(330, 320, wet, "#ffd98a", "#3a4f61", 21) + rain("#d3e6f066"),
    street: line("M280 1176q40 -18 80 0t80 0t80 0t80 0M900 1186q40 -18 80 0t80 0t80 0M1360 1172q40 -18 80 0t80 0t80 0t80 0", "#8fc3da", 6) + at(142, 1158, 1.0, boat) + at(1790, 1150, 1.05, barrier, -3) + at(700, 1166, 0.62, boat) + at(1210, 1172, 0.8, cone) + at(1300, 1172, 0.8, cone),
  }),
  {
    shot: "05-mobile-app",
    html:
      wash(["#0f1a48", "#1f3079", "#40489a"]) +
      svg(stars(8, 70, "#dfe6ff") + circle(1780, 300, 62, "#fff3cf") + circle(1760, 286, 12, "#efdfae") + mayon(960, GROUND, 1150, 880, "#1b2963", "#152154", "#8f9bd0", "") + blocks(-20, 1940, GROUND, 300, night, "#ffd98a", "#17245a", 33) + road("#26305c", "#4a5688", "#ffd257")) +
      [["03-resident-home-sos.png", 340, 196], ["04-describe-a-hazard.png", 768, 172], ["07-ai-assistant.png", 1196, 196]].map(([n, x, y]) => phone(RAW + n, x, y, 384, 2.222, { edge: "#0b1230" })).join("") +
      svg(at(140, 1172, 1.06, ambulance) + at(1780, 1172, 0.96, firetruck) + sign(532, 1068, "Emergency SOS", RED) + sign(960, 1050, "Report a hazard", "#2f62d9") + sign(1388, 1068, "Ask the assistant", "#1f8a5b") + at(140, 640, 0.9, mapPin(RED)) + at(1790, 700, 0.9, mapPin("#ffb020"))) + title("Help is one tap away", "The resident app, for the moment it matters", TYPE, WHITE, "#cfd9ff", 8),
  },
  scene("06-ai-report-synthesis", RAW + "10-ai-report-synthesis.png", ["#3f2f6b", "#a4628f", "#ffb38a"], "AI turns reports into next steps", "What happened, the likely cause and what to send", {
    soft: "#f4d9ee", ground: ["#4a3a63", "#8f6f9c", "#ffd257"], post: ["#5c4478", "#4b3765"],
    far: circle(150, 690, 104, "#ffe0a3") + circle(150, 690, 140, "#ffe0a3", 'opacity=".25"') + at(1790, 300, 0.9, cloud("#b87aa3")) + mayon(1800, GROUND, 560, 660, "#6b4279", "#5c376b", "#f3cfe0", "#c98aa8") + sides(250, 250, dawn, "#ffe0a3", "#56356a", 41) + birds("#5a3a68"),
    street: at(116, 1174, 1.0, digger) + at(1776, 1128, 0.86, jeep) + at(330, 1176, 0.8, cone) + at(1590, 1176, 0.8, cone) + at(720, 1168, 0.98, who("#c98f6a", "#1b1330", "#ff7a3d", { hat: helmet("#ffd257") })) + at(830, 1168, 0.98, who("#e3ab84", "#2a1f2c", "#ffb020", { hat: helmet(WHITE), up: true })) + at(1140, 1168, 0.98, who("#f2c7a8", "#40302c", "#4f7bff", { hold: mobile })),
  }),
];
