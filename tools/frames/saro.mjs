// SARO: a billboard over the city at the foot of Mayon. The sky, the weather
// and the street below change with what the screen is about.
import { at, box, circle, crop, H, headline, jeep, line, path, phone, rect, rng, svg, T, W } from "./kit.mjs";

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

/* ---- the board ---- */
const S = { x: 200, y: 188, w: 1520, h: 950 };
const GROUND = 1128;
const FULL = [0, 0, 1600, 1000];
const board = (src, view, x, y, w) => {
  const h = (view[3] * w) / view[2];
  return box(x - 20, y - 20, w + 40, h + 40, `background:${NAVY};border-radius:18px;border:6px solid #fff;box-shadow:0 20px 40px rgba(6,12,40,.45)`) + crop(src, view, x, y, w, "border-radius:5px");
};
/** A detail of the screen on a sign of its own, pinned like a report. */
const pop = (src, view, x, y, w, c = RED) =>
  crop(src, view, x, y, w, `border-radius:16px;border:9px solid #fff;box-sizing:content-box;box-shadow:0 0 0 5px ${c},0 26px 50px rgba(6,12,40,.55)`) + svg(at(x + w + 4, y + 22, 0.74, mapPin(c)));
const title = (t, sub, ink, soft) =>
  `<text x="960" y="92" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="74" letter-spacing="-1.5" fill="${ink}" style="font-stretch:118%">${t}</text><text x="960" y="143" text-anchor="middle" font-size="38" font-weight="500" fill="${soft}">${sub}</text>`;
const road = (w, y, h, c, kerb, dash) => rect(-10, y, w + 20, h, c) + rect(-10, y, w + 20, 11, kerb) + (dash ? line(`M-10 ${y + 48}H${w + 10}`, dash, 7, 'stroke-dasharray="56 48"') : "");
/**
 * sky: three colours, top to bottom. far(w, ground) draws what stands behind
 * the board, near is [what stands on the left corner, on the right corner].
 */
function scene(shot, src, sky, t, sub, { ink = WHITE, soft = "#cfd9ff", far, near, street = ["#26305c", "#4a5688", "#ffd257"], view = FULL, pops = [], close }) {
  const wash = (g, h) => `<div style="position:absolute;inset:0;background:linear-gradient(${sky[0]} 12%,${sky[1]} 60%,${sky[2]} ${(g / h) * 100}%)"></div>`;
  const P = { x: 66, y: 236, w: 948, h: 744 };
  const g = 1002;
  return {
    shot,
    wide:
      wash(GROUND, H) + svg(far(W, GROUND)) + board(src, view, S.x, S.y, S.w) + pops.map((p) => pop(src, ...p)).join("") +
      svg(road(W, GROUND, H - GROUND + 10, ...street) + near[0](136, 1180, 1.12) + near[1](1788, 1180, 1.12) + title(t, sub, ink, soft)),
    tall:
      wash(g, T) + svg(far(T, g), "", T, T) + board(src, [...close, (close[2] * P.h) / P.w], P.x, P.y, P.w) +
      svg(road(T, g, 90, ...street) + near[0](150, 1056, 1.02) + near[1](930, 1056, 1.02), "", T, T) +
      headline(t, `font:800 73px/1 Archivo;font-stretch:112%;letter-spacing:-1.5px;color:${ink}`),
  };
}
const stars = (seed, n, c, w) => {
  const R = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) s += circle(R() * w, 168 + R() * 520, 2 + R() * 3, c);
  return s;
};
const rain = (w, c) => { const R = rng(9); let s = ""; for (let i = 0; i < 90; i++) s += `M${(R() * w).toFixed(0)} ${(170 + R() * 900).toFixed(0)}l-15 46`; return line(s, c, 4); };
const night = ["#22316b", "#2b3c7e", "#1c2a5e"], day = ["#f3f6ff", "#e2eaff", "#ffd9c9", "#d5e3ff"], wet = ["#4c6579", "#567084", "#41586b"], dawn = ["#7a4a7e", "#8f5588", "#6a4176"];
/** The town down both sides, taller than the board's lower half. */
const town = (w, g, tall, colours, lit, off, seed) => blocks(-30, w * 0.24, g, tall, colours, lit, off, seed) + blocks(w * 0.76, w + 30, g, tall * 0.86, colours, lit, off, seed + 2);
const stand = (art) => (x, y, s) => at(x, y, s, art);

export const scenes = [
  scene("02-operations-hero", RAW + "02-operations-hero.png", ["#101b4a", "#24357e", "#5a4a94"], "One front door for every emergency", "SARO means one in Bikol", {
    far: (w, g) => stars(4, 70, "#dfe6ff", w) + circle(w * 0.05, 330, 46, "#fff3cf") + mayon(w * 0.955, g, w * 0.36, 790, "#1a2760", "#141f50", "#8f9bd0", "#3d4b8f") + town(w, g, 520, night, "#ffd98a", "#17245a", 3),
    near: [(x, y, s) => at(s > 1.1 ? 1010 : x, y, s, ambulance), stand(firetruck)],
    pops: [[[116, 794, 560, 190], 84, 790, 880]],
    close: [96, 214, 676],
  }),
  scene("03-track-a-report", RAW + "06-track-report.png", ["#8fc4f5", "#bfe0fb", "#e6f4ff"], "Follow your report until it is fixed", "One code, from the first photo to resolved", {
    ink: NAVY, soft: "#2c3d7d", street: ["#5b678f", "#dfe6f7", "#ffffff"],
    far: (w, g) => at(w * 0.06, 300, 0.9, cloud(WHITE)) + circle(w * 0.95, 250, 54, "#ffe08a") + at(w * 0.95, 420, 0.8, cloud(WHITE)) + mayon(w * 0.05, g, w * 0.4, 640, "#6d9a86", "#5c8876", "#e9f3ee", WHITE) + town(w, g, 330, day, "#8fb6ea", "#c3d3f2", 12) + at(w * 0.035, g + 4, 1.9, palm("#3f9a6b", "#2f7f57")) + at(w * 0.965, g + 4, 2.1, palm("#3f9a6b", "#2f7f57")),
    near: [(x, y, s) => at(x + 14, y - 26, s * 0.74, jeep), stand(cone)],
    pops: [[[738, 482, 384, 420], 70, 372, 580], [[1146, 460, 426, 172], 1096, 784, 700, "#1f8a5b"]],
    close: [1146, 460, 440],
  }),
  scene("04-report-detail-and-closure", RAW + "09-report-detail-closure.png", ["#3d5569", "#5b788c", "#7d98a8"], "Every report is closed with proof", "Status, photos and a full audit trail", {
    soft: "#dbe8f0", street: ["#2f6d8f", "#8fc3da", ""],
    far: (w, g) => at(w * 0.05, 280, 1.1, cloud("#516b7f")) + at(w * 0.95, 250, 1.15, cloud("#516b7f")) + mayon(w * 0.955, g, w * 0.36, 680, "#4c6778", "#435c6c", "#a9bdc9", "") + town(w, g, 420, wet, "#ffd98a", "#3a4f61", 21) + rain(w, "#d3e6f077"),
    near: [(x, y, s) => at(x, y - 16, s * 0.95, boat) + line(`M${x - 170} ${y + 6}q30 -14 60 0t60 0t60 0t60 0t60 0`, "#8fc3da", 6), (x, y, s) => at(x, y, s, barrier, -3)],
    pops: [[[1128, 356, 446, 330], 1066, 470, 800]],
    close: [1120, 350, 462],
  }),
  {
    shot: "05-mobile-app",
    ...(() => {
      const sky = (g, h) => `<div style="position:absolute;inset:0;background:linear-gradient(#0f1a48 12%,#1f3079 60%,#40489a ${(g / h) * 100}%)"></div>`;
      const far = (w, g) => stars(8, 80, "#dfe6ff", w) + circle(w * 0.93, 250, 50, "#fff3cf") + mayon(w / 2, g, w * 0.62, 700, "#1b2963", "#152154", "#8f9bd0", "#3d4b8f") + blocks(-20, w + 20, g, 300, night, "#ffd98a", "#17245a", 33);
      const label = (s, x, y, c, w) => rect(x - w / 2, y, w, 66, c, 10, 'stroke="#fff" stroke-width="5"') + `<text x="${x}" y="${y + 46}" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="37" fill="#fff">${s}</text>`;
      const [sos, report, ask] = ["03-resident-home-sos.png", "04-describe-a-hazard.png", "07-ai-assistant.png"].map((n) => RAW + n);
      const dark = { edge: "#0b1230" };
      return {
        wide:
          sky(GROUND, H) + svg(far(W, GROUND) + road(W, GROUND, 90, "#26305c", "#4a5688", "#ffd257")) +
          phone(sos, 330, 206, 404, 2.2, dark) + phone(report, 752, 180, 418, 2.2, dark) + phone(ask, 1188, 206, 404, 2.2, dark) +
          svg(at(150, 1180, 1.2, ambulance) + at(1772, 1180, 1.14, firetruck) + label("Emergency SOS", 532, 1040, RED, 330) + label("Report a hazard", 961, 1066, "#2f62d9", 340) + label("Ask the assistant", 1390, 1040, "#1f8a5b", 366) + title("Help is one tap away", "The resident app, for the moment it matters", WHITE, "#cfd9ff")),
        tall:
          sky(1002, T) + svg(far(T, 1002) + road(T, 1002, 90, "#26305c", "#4a5688", "#ffd257"), "", T, T) +
          phone(report, 556, 300, 470, 2.2, { ...dark, turn: 3 }) + phone(sos, 64, 226, 520, 2.2, { ...dark, turn: -2 }) +
          svg(label("Emergency SOS", 300, 960, RED, 330) + label("Report a hazard", 800, 930, "#2f62d9", 340), "", T, T) +
          headline("Help is one tap away", "font:800 73px/1 Archivo;font-stretch:112%;letter-spacing:-1.5px;color:#fff"),
      };
    })(),
  },
  scene("06-ai-report-synthesis", RAW + "10-ai-report-synthesis.png", ["#3f2f6b", "#a4628f", "#ffb38a"], "AI turns reports into next steps", "What happened, the likely cause and what to send", {
    soft: "#f4d9ee", street: ["#4a3a63", "#8f6f9c", "#ffd257"],
    far: (w, g) => circle(w * 0.055, 640, 88, "#ffe0a3") + mayon(w * 0.955, g, w * 0.36, 760, "#6b4279", "#5c376b", "#f3cfe0", "#c98aa8") + town(w, g, 400, dawn, "#ffe0a3", "#56356a", 41),
    near: [(x, y, s) => at(x - 10, y, s, digger) + at(x + 180, y + 6, s * 0.7, cone), (x, y, s) => at(x, y - 50, s * 0.86, jeep)],
    pops: [[[58, 164, 1010, 286], 172, 560, 1540, "#2f62d9"]],
    close: [58, 164, 640],
  }),
];
