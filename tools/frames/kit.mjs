// The drawing kit for the framed screenshots: a seeded wobble for cut paper,
// a few shapes every scene uses, and the page each scene is drawn on.
//
// Every scene is drawn twice. The wide one is for the full-screen viewer: the
// whole screen, a title, and one detail blown up. The card one is for the
// project card, which is small: a title and a close-up of the part that
// matters, large enough to read there. In both, nothing is pushed into a
// corner or cut by the edge, and things have air around them.
export const W = 1920;
export const H = 1200;
export const CW = 1280; // the card picture
export const CH = 800;

/** A small seeded random, so a scene is the same every time it is drawn. */
export function rng(seed) {
  let a = seed >>> 0 || 1;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const f = (n) => Math.round(n * 10) / 10;

/** A smooth closed line through points (Catmull-Rom). */
export function loop(pts) {
  const n = pts.length;
  let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i - 1 + n) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + "Z";
}

/** A rounded box cut by hand: every point strays a little. */
export function cutBox(x, y, w, h, r, stray, seed) {
  const R = rng(seed);
  const pts = [];
  const j = () => (R() - 0.5) * 2 * stray;
  const side = (x1, y1, x2, y2, n) => {
    for (let i = 0; i <= n; i++) pts.push([x1 + ((x2 - x1) * i) / n + j(), y1 + ((y2 - y1) * i) / n + j()]);
  };
  const nx = Math.max(3, Math.round(w / 170));
  const ny = Math.max(2, Math.round(h / 170));
  side(x + r, y, x + w - r, y, nx);
  side(x + w, y + r, x + w, y + h - r, ny);
  side(x + w - r, y + h, x + r, y + h, nx);
  side(x, y + h - r, x, y + r, ny);
  return loop(pts);
}

/** Rolling ground from the left edge to the right, down to the bottom. */
export function hills(y, swing, n, seed, x0 = -40, x1 = W + 40, bottom = H + 40) {
  const R = rng(seed);
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([x0 + ((x1 - x0) * i) / n, y + (R() - 0.5) * 2 * swing]);
  let d = `M${f(x0)} ${bottom}L${f(pts[0][0])} ${f(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
    d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)} ${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)} ${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])} ${f(p2[1])}`;
  }
  return d + `L${f(x1)} ${bottom}Z`;
}

export const path = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
export const rect = (x, y, w, h, fill, r = 0, more = "") => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" ${more}/>`;
export const circle = (x, y, r, fill, more = "") => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${fill}" ${more}/>`;
export const line = (d, stroke, w = 4, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** Put a drawing somewhere: moved, sized, turned. */
export const at = (x, y, s, inner, turn = 0, more = "") => `<g transform="translate(${f(x)} ${f(y)}) rotate(${turn}) scale(${s})" ${more}>${inner}</g>`;
export const text = (x, y, size, fill, str, more = "") => `<text x="${f(x)}" y="${f(y)}" font-size="${size}" fill="${fill}" ${more}>${str}</text>`;

/** Four-pointed twinkle, r from the middle to a tip. */
export const twinkle = (x, y, r, fill, more = "") => path(`M${f(x)} ${f(y - r)}Q${f(x + r * 0.16)} ${f(y - r * 0.16)} ${f(x + r)} ${f(y)}Q${f(x + r * 0.16)} ${f(y + r * 0.16)} ${f(x)} ${f(y + r)}Q${f(x - r * 0.16)} ${f(y + r * 0.16)} ${f(x - r)} ${f(y)}Q${f(x - r * 0.16)} ${f(y - r * 0.16)} ${f(x)} ${f(y - r)}Z`, fill, more);

/** Shadows, as flat paper or a thing on a desk throws them. */
export const shadow = (dy, blur, alpha, dx = 0, colour = "0,0,0") => `style="filter:drop-shadow(${dx}px ${dy}px ${blur}px rgba(${colour},${alpha}))"`;

/** One picture on the page, by its own box. */
export const pic = (src, x, y, w, h, css = "") => `<img src="${src}" style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-fit:cover;${css}" alt="">`;
export const svg = (inner, css = "", w = W, h = H) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="position:absolute;inset:0;${css}">${inner}</svg>`;
/** Part of a screenshot, by the screenshot's own 1600 x 1000 coordinates,
    drawn w wide at (x, y). Returns its box; `css` styles it. */
export function crop(src, [rx, ry, rw, rh], x, y, w, css = "") {
  const k = w / rw;
  return `<div style="position:absolute;left:${f(x)}px;top:${f(y)}px;width:${f(w)}px;height:${f(rh * k)}px;background:url(${src}) ${f(-rx * k)}px ${f(-ry * k)}px/${f(1600 * k)}px ${f(1000 * k)}px no-repeat;${css}"></div>`;
}
export const box = (x, y, w, h, css, inner = "") => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;${css}">${inner}</div>`;
/** Words in a box of their own, wrapping by themselves; `css` sets the type. */
export const words = (x, y, w, css, html) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;text-wrap:balance;${css}">${html}</div>`;
/** A column of words, centred up and down between y and y + h. */
export const column = (x, y, w, h, html) => `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;display:flex;flex-direction:column;justify-content:center;gap:26px;text-wrap:balance">${html}</div>`;
/** The card's title, on one line across the top. */
export const cardTitle = (html, css, y = 38, h = 84) => `<div style="position:absolute;left:0;top:${y}px;width:${CW}px;height:${h}px;display:flex;align-items:center;justify-content:center;white-space:nowrap;${css}"><span>${html}</span></div>`;

/** A phone round a tall screenshot: x, y, w are the whole phone's. */
export function phone(src, x, y, w, ratio, { edge = "#10131c", turn = 0, shade = "0 26px 40px rgba(0,0,0,.35)", css = "" } = {}) {
  const b = w * 0.03;
  const h = (w - b * 2) * ratio + b * 2;
  return `<div style="position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;padding:${b}px;border-radius:${w * 0.12}px;background:${edge};box-shadow:${shade};transform:rotate(${turn}deg);${css}"><img src="${src}" style="display:block;width:100%;height:100%;object-fit:cover;object-position:50% 0;border-radius:${w * 0.095}px" alt=""></div>`;
}

/** A browser window round part of a screenshot: x, y, w are the picture's. */
export function win(src, view, x, y, w, { url = "", shade = "0 30px 50px rgba(0,0,0,.28)", r = 18, t = 44 } = {}) {
  const h = (view[3] * w) / view[2];
  return (
    `<div style="position:absolute;left:${x}px;top:${y - t}px;width:${w}px;height:${h + t}px;border-radius:${r}px;background:#fff;box-shadow:${shade};overflow:hidden"><div style="height:${t}px;display:flex;align-items:center;gap:11px;padding-left:22px">${["#e0665a", "#e8b04b", "#5aa874"].map((c) => `<i style="width:16px;height:16px;border-radius:50%;background:${c}"></i>`).join("")}${url ? `<b style="margin:0 auto;padding:4px 60px 6px;transform:translateX(-35px);border-radius:14px;background:#eceff7;color:#3f4965;font-size:23px;line-height:1.15">${url}</b>` : ""}</div>` +
    crop(src, view, 0, t, w) + "</div>"
  );
}

/** Paper grain over everything, fading out at the top and bottom edges so a
    taller frame can carry on in the edge's own colour. */
export const grain = (alpha = 0.1, freq = 0.7, w = W, h = H) =>
  `<svg width="${w}" height="${h}" style="position:absolute;inset:0;mix-blend-mode:multiply;opacity:${alpha};-webkit-mask:linear-gradient(transparent 1%,#000 8% 92%,transparent 99%)"><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="${freq}" numOctaves="3" seed="4"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.1 0 0 0 -.25"/></filter><rect width="100%" height="100%" filter="url(#grain)"/></svg>`;

/** A jeepney, its wheels on y = 61. */
export const jeep = path("M-150 30V-34L-122 -78H78L104 -34L148 -22V30Z", "#e0483a") + rect(-150, -4, 298, 14, "#ffc14d") + path("M84 -70L98 -36H66V-70Z", "#cdeefb") + [-112, -66, -20, 26].map((x) => rect(x - 16, -66, 34, 32, "#cdeefb", 5)).join("") + rect(-118, -92, 176, 14, "#28304a", 7) + rect(106, -14, 44, 28, "#dfe3ef", 6) + circle(134, 0, 9, "#ffc14d") + circle(-88, 34, 27, "#28304a") + circle(-88, 34, 11, "#c9cfe0") + circle(82, 34, 27, "#28304a") + circle(82, 34, 11, "#c9cfe0") + `<text x="-20" y="26" text-anchor="middle" font-family="Archivo" font-weight="800" font-size="21" letter-spacing="1" fill="#fff">LEGAZPI</text>`;
