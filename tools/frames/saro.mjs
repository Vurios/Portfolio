// SARO: a billboard over the city at the foot of Mayon. The sky, the weather
// and the street below change with what the screen is about.
import { at, box, circle, H, jeep, line, path, phone, rect, rng, svg, W } from "./kit.mjs";

const SHOTS = "assets/images/projects/saro/";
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
const sign = (x, y, label, c, n) => {
  const w = label.length * 21 + 56;
  return at(x, y, 1, rect(-6, -40, 12, 60, "#5a6688") + rect(-w / 2, -92, w, 58, c, 9, 'stroke="#fff" stroke-width="5"') + `<text x="0" y="-51" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="35" fill="#fff">${label}</text>`);
};

/* ---- the board ---- */
const S = { x: 370, y: 238, w: 1180, h: 738 };
const GROUND = 1062;
const title = (t, sub, ink, soft) =>
  `<text x="960" y="112" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="78" letter-spacing="-1.6" fill="${ink}" style="font-stretch:118%">${t}</text><text x="960" y="172" text-anchor="middle" font-size="41" font-weight="500" fill="${soft}">${sub}</text>`;
const posts = (c, d) => [560, 1340].map((x) => rect(x, S.y + S.h, 34, GROUND - S.y - S.h + 14, c) + rect(x + 22, S.y + S.h, 12, GROUND - S.y - S.h + 14, d)).join("") + [500, 960, 1420].map((x) => line(`M${x} ${S.y + S.h + 26}V${S.y + S.h + 52}`, d, 7) + path(`M${x - 30} ${S.y + S.h + 50}H${x + 30}L${x + 18} ${S.y + S.h + 26}H${x - 18}Z`, "#ffd257")).join("");
function scene(shot, sky, t, sub, { ink = WHITE, soft = "#cfd9ff", behind, street, road = "#26305c", kerb = "#4a5688", dash = "#ffd257", front, post = ["#3b4a80", "#2a3769"], over = "" }) {
  return {
    shot,
    html:
      `<div style="position:absolute;inset:0;background:linear-gradient(${sky[0]} 12%,${sky[1]} 60%,${sky[2] || sky[1]} ${(GROUND / H) * 100}%)"></div>` +
      svg(behind + street + rect(-10, GROUND, W + 20, H - GROUND + 20, road) + rect(-10, GROUND, W + 20, 13, kerb) + (dash ? line(`M-10 1150H${W + 10}`, dash, 7, 'stroke-dasharray="56 48"') : "") + posts(...post)) +
      box(S.x - 20, S.y - 20, S.w + 40, S.h + 40, `background:${NAVY};border-radius:16px;border:6px solid #fff;box-shadow:0 22px 40px rgba(6,12,40,.45)`) +
      `<img src="${SHOTS + shot}.webp" style="position:absolute;left:${S.x}px;top:${S.y}px;width:${S.w}px;height:${S.h}px;object-fit:cover;border-radius:5px" alt="">` +
      svg(front + over + title(t, sub, ink, soft)),
  };
}
const stars = (seed, n, c) => {
  const R = rng(seed);
  let s = "";
  for (let i = 0; i < n; i++) { const left = R() > 0.5, x = left ? R() * 350 : 1570 + R() * 350; s += circle(x, 120 + R() * 480, 2 + R() * 3, c); }
  return s;
};
const rain = (() => { const R = rng(9); let s = ""; for (let i = 0; i < 70; i++) { const x = R() * W, y = 215 + R() * 800; s += `M${x.toFixed(0)} ${y.toFixed(0)}l-15 46`; } return (c) => line(s, c, 4); })();
const night = ["#22316b", "#2b3c7e", "#1c2a5e"], day = ["#f3f6ff", "#e2eaff", "#ffd9c9", "#d5e3ff"], wet = ["#4c6579", "#567084", "#41586b"], dawn = ["#7a4a7e", "#8f5588", "#6a4176"];

export const scenes = [
  scene("02-operations-hero", ["#101b4a", "#24357e", "#5a4a94"], "One front door for every emergency", "SARO means one in Bikol", {
    behind: stars(4, 46, "#dfe6ff") + circle(210, 300, 52, "#fff3cf") + mayon(1650, GROUND, 760, 600, "#1a2760", "#141f50", "#8f9bd0", "#3d4b8f"),
    street: blocks(-20, 420, GROUND, 330, night, "#ffd98a", "#17245a", 3) + blocks(1500, 1940, GROUND, 250, night, "#ffd98a", "#17245a", 5),
    front: at(196, 1130, 1.12, ambulance) + at(1700, 1130, 1.05, firetruck) + at(120, 700, 0.95, mapPin(RED)) + at(1806, 800, 0.85, mapPin("#ffb020")),
  }),
  scene("03-track-a-report", ["#8fc4f5", "#bfe0fb", "#e6f4ff"], "Follow your report until it is fixed", "One code, from the first photo to resolved", {
    ink: NAVY, soft: "#2c3d7d", road: "#5b678f", kerb: "#dfe6f7", dash: "",
    behind: circle(1756, 300, 66, "#ffe08a") + at(160, 330, 0.95, cloud(WHITE)) + at(1700, 420, 0.85, cloud(WHITE)) + mayon(230, GROUND, 720, 560, "#6d9a86", "#5c8876", "#e9f3ee", WHITE),
    street: blocks(-20, 420, GROUND, 230, day, "#8fb6ea", "#c3d3f2", 12) + blocks(1500, 1940, GROUND, 300, day, "#8fb6ea", "#c3d3f2", 14) + at(56, GROUND + 6, 1.1, palm("#3f9a6b", "#2f7f57")) + at(1862, GROUND + 6, 1.15, palm("#3f9a6b", "#2f7f57")),
    post: ["#7d8bb5", "#66749f"],
    front: line("M150 1146H1770", WHITE, 9, 'stroke-dasharray="4 26"') + sign(236, 1150, "Received", "#4a5a94") + sign(716, 1150, "Assigned", "#c77a14") + sign(1204, 1150, "In progress", "#2f62d9") + sign(1688, 1150, "Resolved", "#1f8a5b"),
  }),
  scene("04-report-detail-and-closure", ["#3d5569", "#5b788c", "#7d98a8"], "Every report is closed with proof", "Status, photos and a full audit trail", {
    soft: "#dbe8f0", road: "#2f6d8f", kerb: "#8fc3da", dash: "",
    behind: at(180, 330, 1.25, cloud("#516b7f")) + at(1720, 300, 1.3, cloud("#516b7f")) + mayon(1660, GROUND, 740, 520, "#4c6778", "#435c6c", "#a9bdc9", "") + rain("#d3e6f077"),
    street: blocks(-20, 420, GROUND, 280, wet, "#ffd98a", "#3a4f61", 21) + blocks(1500, 1940, GROUND, 300, wet, "#ffd98a", "#3a4f61", 23),
    post: ["#3f5668", "#334959"],
    front: at(212, 1112, 1.12, boat) + at(1700, 1104, 1, barrier, -3) + line("M20 1156q40 -18 80 0t80 0t80 0t80 0M470 1130q40 -18 80 0t80 0t80 0M1020 1160q40 -18 80 0t80 0t80 0M1430 1142q40 -18 80 0t80 0t80 0t80 0", "#8fc3da", 6),
  }),
  {
    shot: "05-mobile-app",
    html:
      `<div style="position:absolute;inset:0;background:linear-gradient(#0f1a48 12%,#1f3079 60%,#40489a ${(GROUND / H) * 100}%)"></div>` +
      svg(stars(8, 60, "#dfe6ff") + circle(1730, 330, 54, "#fff3cf") + mayon(960, GROUND, 1150, 820, "#1b2963", "#152154", "#8f9bd0", "#3d4b8f") + blocks(-20, 1940, GROUND, 250, night, "#ffd98a", "#17245a", 33) + rect(-10, GROUND, W + 20, 160, "#26305c") + rect(-10, GROUND, W + 20, 13, "#4a5688")) +
      phone(RAW + "03-resident-home-sos.png", 420, 262, 340, 2.2, { edge: "#0b1230" }) + phone(RAW + "04-describe-a-hazard.png", 782, 226, 356, 2.2, { edge: "#0b1230" }) + phone(RAW + "07-ai-assistant.png", 1160, 262, 340, 2.2, { edge: "#0b1230" }) +
      svg(at(190, 1132, 1.05, ambulance) + at(1716, 1132, 1.0, firetruck) + [["Emergency SOS", 590, RED, 318], ["Report a hazard", 960, "#2f62d9", 326], ["Ask the assistant", 1330, "#1f8a5b", 350]].map(([s, x, c, w]) => { return rect(x - w / 2, 1070, w, 62, c, 10, 'stroke="#fff" stroke-width="5"') + `<text x="${x}" y="1113" text-anchor="middle" font-family="Archivo" font-weight="700" font-size="35" fill="#fff">${s}</text>`; }).join("") + title("Help is one tap away", "The resident app, for the moment it matters", WHITE, "#cfd9ff")),
  },
  scene("06-ai-report-synthesis", ["#3f2f6b", "#a4628f", "#ffb38a"], "AI turns reports into next steps", "What happened, the likely cause and what to send", {
    soft: "#f4d9ee", road: "#4a3a63", kerb: "#8f6f9c",
    behind: circle(222, 800, 96, "#ffe0a3") + mayon(1660, GROUND, 760, 600, "#6b4279", "#5c376b", "#f3cfe0", "#c98aa8"),
    street: blocks(-20, 420, GROUND, 220, dawn, "#ffe0a3", "#56356a", 41) + blocks(1500, 1940, GROUND, 230, dawn, "#ffe0a3", "#56356a", 43),
    post: ["#5c4478", "#4b3765"],
    front: at(170, 1130, 1.12, digger) + at(338, 1140, 0.85, cone) + at(1610, 1142, 0.85, cone) + at(1756, 1098, 0.92, jeep),
  }),
];
