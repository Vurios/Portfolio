// SARO: a billboard over the city at the foot of Mayon. The sky, the weather
// and the street below change with what the screen is about.
import { at, box, cardTitle, CH, circle, crop, CW, H, jeep, line, path, phone, rect, rng, svg, W } from "./kit.mjs";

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
const FULL = [0, 0, 1600, 1000];
const TYPE = "font-family:Archivo;font-weight:800;font-stretch:116%";
const board = (src, view, x, y, w, edge = 18) => {
  const h = (view[3] * w) / view[2];
  return box(x - edge, y - edge, w + edge * 2, h + edge * 2, `background:${NAVY};border-radius:${edge}px;border:${edge / 3}px solid #fff;box-shadow:0 18px 36px rgba(6,12,40,.42)`) + crop(src, view, x, y, w, "border-radius:4px");
};
/** What holds the board up, down to the street. */
const posts = (xs, y, ground, [c, d], k = 1) => xs.map((x) => rect(x - 17 * k, y, 34 * k, ground - y + 12, c) + rect(x + 5 * k, y, 12 * k, ground - y + 12, d)).join("");
/** A detail of the screen on a sign of its own, pinned like a report. */
const pop = (src, view, x, y, w, c = RED) =>
  crop(src, view, x, y, w, `border-radius:16px;border:9px solid #fff;box-sizing:content-box;box-shadow:0 0 0 5px ${c},0 22px 44px rgba(6,12,40,.5)`) + svg(at(x + w / 2 + 9, y + 6, 0.78, mapPin(c)));
const road = (w, y, h, c, kerb, dash, k = 1) => rect(-10, y, w + 20, h, c) + rect(-10, y, w + 20, 11 * k, kerb) + (dash ? line(`M-10 ${y + 56 * k}H${w + 10}`, dash, 7 * k, `stroke-dasharray="${56 * k} ${48 * k}"`) : "");
/**
 * sky: three colours, top to bottom. far(w, ground) draws what stands behind
 * the board; near is [what waits on its left, on its right], in the margins,
 * whole, on the street. close: the part of the screen the card shows.
 */
function scene(shot, src, sky, t, sub, { ink = WHITE, soft = "#cfd9ff", far, near, street = ["#26305c", "#4a5688", "#ffd257"], post = ["#3b4a80", "#2a3769"], pops = [], close }) {
  const wash = (g, h) => `<div style="position:absolute;inset:0;background:linear-gradient(${sky[0]} 12%,${sky[1]} 60%,${sky[2]} ${(g / h) * 100}%)"></div>`;
  const S = { x: 350, y: 212, w: 1220, h: 762.5 }, g = 1066;
  const C = { x: 126, y: 146, w: 1028, h: 536 }, cg = 724;
  return {
    shot,
    wide:
      wash(g, H) + svg(far(W, g) + road(W, g, H - g + 10, ...street) + posts([640, 1280], S.y + S.h, g, post)) + board(src, FULL, S.x, S.y, S.w) + pops.map((p) => pop(src, ...p)).join("") +
      svg(near[0](180, g + 74, 1) + near[1](1740, g + 74, 1) +
        `<text x="960" y="102" text-anchor="middle" style="${TYPE}" font-size="76" letter-spacing="-1.5" fill="${ink}">${t}</text><text x="960" y="156" text-anchor="middle" font-size="37" font-weight="500" fill="${soft}">${sub}</text>`),
    card:
      wash(cg, CH) + svg(far(CW, cg) + road(CW, cg, 90, ...street, 0.7) + posts([360, 920], C.y + C.h, cg, post, 0.7), "", CW, CH) + board(src, [...close, (close[2] * C.h) / C.w], C.x, C.y, C.w, 13) +
      cardTitle(t, `${TYPE};font-size:54px;letter-spacing:-1.2px;color:${ink}`, 26, 84),
  };
}
const stars = (seed, n, c, w) => {
  const R = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) s += circle(R() * w, 176 + R() * 480, 2 + R() * 2.6, c);
  return s;
};
const rain = (w, c) => { const R = rng(9); let s = ""; for (let i = 0; i < 90; i++) s += `M${(R() * w).toFixed(0)} ${(176 + R() * 880).toFixed(0)}l-15 46`; return line(s, c, 4); };
const night = ["#22316b", "#2b3c7e", "#1c2a5e"], day = ["#f3f6ff", "#e2eaff", "#ffd9c9", "#d5e3ff"], wet = ["#4c6579", "#567084", "#41586b"], dawn = ["#7a4a7e", "#8f5588", "#6a4176"];
const stand = (art) => (x, y, s) => at(x, y, s, art);

/** The whole town in a row, low enough to sit behind the board. */
const row = (w, g, tall, colours, lit, off, seed) => blocks(-30, w + 30, g, tall * (w / 1920 + 0.12), colours, lit, off, seed);

export const scenes = [
  scene("02-operations-hero", RAW + "02-operations-hero.png", ["#101b4a", "#24357e", "#5a4a94"], "One front door for every emergency", "SARO means one in Bikol", {
    far: (w, g) => stars(4, 60, "#dfe6ff", w) + circle(w * 0.085, 320, 46, "#fff3cf") + mayon(w * 0.9, g, w * 0.34, g * 0.62, "#1a2760", "#141f50", "#8f9bd0", "#3d4b8f") + row(w, g, 330, night, "#ffd98a", "#17245a", 3),
    near: [stand(ambulance), stand(firetruck)],
    close: [90, 0, 1420],
  }),
  scene("03-track-a-report", RAW + "06-track-report.png", ["#8fc4f5", "#bfe0fb", "#e6f4ff"], "Follow your report until it is fixed", "One code, from the first photo to resolved", {
    ink: NAVY, soft: "#2c3d7d", street: ["#5b678f", "#dfe6f7", "#ffffff"], post: ["#7d8bb5", "#66749f"],
    far: (w, g) => at(w * 0.09, 330, 0.9, cloud(WHITE)) + circle(w * 0.92, 290, 54, "#ffe08a") + at(w * 0.9, 440, 0.8, cloud(WHITE)) + mayon(w * 0.1, g, w * 0.34, g * 0.5, "#6d9a86", "#5c8876", "#e9f3ee", WHITE) + row(w, g, 230, day, "#8fb6ea", "#c3d3f2", 12),
    near: [(x, y, s) => at(x, y - 40, s * 0.9, jeep), (x, y, s) => at(x + 10, y - 60, s * 1.5, palm("#3f9a6b", "#2f7f57"))],
    pops: [[[1146, 460, 426, 172], 1010, 700, 620, "#1f8a5b"]],
    close: [694, 446, 900],
  }),
  scene("04-report-detail-and-closure", RAW + "09-report-detail-closure.png", ["#3d5569", "#5b788c", "#7d98a8"], "Every report is closed with proof", "Status, photos and a full audit trail", {
    soft: "#dbe8f0", street: ["#2f6d8f", "#8fc3da", ""], post: ["#3f5668", "#334959"],
    far: (w, g) => at(w * 0.09, 320, 1.1, cloud("#516b7f")) + at(w * 0.91, 290, 1.15, cloud("#516b7f")) + mayon(w * 0.9, g, w * 0.34, g * 0.55, "#4c6778", "#435c6c", "#a9bdc9", "") + row(w, g, 290, wet, "#ffd98a", "#3a4f61", 21) + rain(w, "#d3e6f066"),
    near: [(x, y, s) => at(x, y - 10, s * 0.95, boat), (x, y, s) => at(x, y, s, barrier, -3)],
    pops: [[[1128, 356, 446, 330], 1040, 440, 620]],
    close: [918, 338, 682],
  }),
  {
    shot: "05-mobile-app",
    ...(() => {
      const sky = (g, h) => `<div style="position:absolute;inset:0;background:linear-gradient(#0f1a48 12%,#1f3079 60%,#40489a ${(g / h) * 100}%)"></div>`;
      const far = (w, g) => stars(8, 70, "#dfe6ff", w) + circle(w * 0.915, 270, 46, "#fff3cf") + mayon(w / 2, g, w * 0.62, g * 0.62, "#1b2963", "#152154", "#8f9bd0", "#3d4b8f") + row(w, g, 260, night, "#ffd98a", "#17245a", 33);
      const label = (s, x, y, c, w, k = 1) => rect(x - w / 2, y, w, 62 * k, c, 10, 'stroke="#fff" stroke-width="5"') + `<text x="${x}" y="${y + 43 * k}" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="${34 * k}" fill="#fff">${s}</text>`;
      const [sos, report, ask] = ["03-resident-home-sos.png", "04-describe-a-hazard.png", "07-ai-assistant.png"].map((n) => RAW + n);
      const dark = { edge: "#0b1230" };
      const night3 = ["#26305c", "#4a5688", "#ffd257"];
      return {
        wide:
          sky(1066, H) + svg(far(W, 1066) + road(W, 1066, 150, ...night3)) +
          phone(sos, 432, 222, 344, 2.2, dark) + phone(report, 786, 206, 356, 2.2, dark) + phone(ask, 1152, 222, 344, 2.2, dark) +
          svg(at(180, 1140, 1, ambulance) + at(1740, 1140, 1, firetruck) + label("Emergency SOS", 604, 1020, RED, 300) + label("Report a hazard", 964, 1020, "#2f62d9", 306) + label("Ask the assistant", 1324, 1020, "#1f8a5b", 330) +
            `<text x="960" y="102" text-anchor="middle" style="${TYPE}" font-size="76" letter-spacing="-1.5" fill="#fff">Help is one tap away</text><text x="960" y="156" text-anchor="middle" font-size="37" font-weight="500" fill="#cfd9ff">The resident app, for the moment it matters</text>`),
        card:
          sky(724, CH) + svg(far(CW, 724) + road(CW, 724, 90, ...night3, 0.7), "", CW, CH) +
          phone(sos, 160, 152, 288, 2.2, dark) + phone(report, 496, 134, 288, 2.2, dark) + phone(ask, 832, 152, 288, 2.2, dark) +
          cardTitle("Help is one tap away", `${TYPE};font-size:54px;letter-spacing:-1.2px;color:#fff`, 22, 84),
      };
    })(),
  },
  scene("06-ai-report-synthesis", RAW + "10-ai-report-synthesis.png", ["#3f2f6b", "#a4628f", "#ffb38a"], "AI turns reports into next steps", "What happened, the likely cause and what to send", {
    soft: "#f4d9ee", street: ["#4a3a63", "#8f6f9c", "#ffd257"], post: ["#5c4478", "#4b3765"],
    far: (w, g) => circle(w * 0.09, g * 0.5, 84, "#ffe0a3") + mayon(w * 0.9, g, w * 0.34, g * 0.6, "#6b4279", "#5c376b", "#f3cfe0", "#c98aa8") + row(w, g, 270, dawn, "#ffe0a3", "#56356a", 41),
    near: [(x, y, s) => at(x - 10, y, s, digger), (x, y, s) => at(x, y - 44, s * 0.9, jeep)],
    pops: [[[58, 164, 1010, 286], 400, 560, 1120, "#2f62d9"]],
    close: [48, 100, 990],
  }),
];
