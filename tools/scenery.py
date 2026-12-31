"""Draw the scenery round Kim TV: what stands behind the set in the hero, and
the closing shot at the foot of the page.

  assets/tv/moon-day.webp       the moon and the cherry branch behind the set,
  assets/tv/moon-night.webp     one dot to a pixel of the set's screen
  assets/scene/close-day.webp   the same set seen from further back, on a
  assets/scene/close-night.webp wooden porch at the edge of an old town: the
                                same moon, the same tree, a cushion for Kuro.
                                800 x 112 dots. The sky is left empty, so the
                                page itself is the sky and the picture has no
                                upper edge

    python -I tools/scenery.py

css/styles.css (.foot) keeps the numbers of the places marked PLACE.
Needs Pillow and NumPy.
"""
import math
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "scene"
TV = ROOT / "assets" / "tv"

# The light comes from high on the left
LIGHT = np.array([-0.62, 0.62, 0.48])
LIGHT = LIGHT / np.linalg.norm(LIGHT)


# --------------------------------------------------------------- noise
def smooth(t):
    return t * t * t * (t * (t * 6 - 15) + 10)


def value_noise(x, y, seed, period_x=None):
    """Smooth noise in 0..1 at float coordinates; period_x makes it tile."""
    rng = np.random.default_rng(seed)
    table = rng.random((256, 256))
    xi, yi = np.floor(x).astype(int), np.floor(y).astype(int)
    fx, fy = smooth(x - xi), smooth(y - yi)

    def at(a, b):
        a = a % period_x if period_x else a
        return table[b % 256, a % 256]

    top = at(xi, yi) * (1 - fx) + at(xi + 1, yi) * fx
    low = at(xi, yi + 1) * (1 - fx) + at(xi + 1, yi + 1) * fx
    return top * (1 - fy) + low * fy


def fbm(x, y, seed, octaves=4, gain=0.5, period_x=None):
    total, amp, norm = 0, 1.0, 0
    for o in range(octaves):
        k = 2**o
        total = total + amp * value_noise(x * k, y * k, seed + o * 17, period_x * k if period_x else None)
        norm += amp
        amp *= gain
    return total / norm


def blur(a, r, wrap=False):
    """A Gaussian blur of a float picture (three box passes)."""
    if wrap:
        p = int(r * 3) + 2
        a = np.concatenate([a[:, -p:], a, a[:, :p]], axis=1)
    for _ in range(3):
        for axis in (0, 1):
            n = max(1, int(round(r)))
            pad = [(0, 0), (0, 0)]
            pad[axis] = (n + 1, n)
            c = np.cumsum(np.pad(a, pad, mode="edge"), axis=axis)
            hi = np.take(c, range(2 * n + 1, c.shape[axis]), axis=axis)
            lo = np.take(c, range(0, c.shape[axis] - 2 * n - 1), axis=axis)
            a = (hi - lo) / (2 * n + 1)
    return a[:, p:-p] if wrap else a


def clamp(a):
    return np.clip(a, 0, 1)


def step(a, lo, hi):
    return smooth(clamp((a - lo) / (hi - lo)))


# --------------------------------------------------------------- puffs
class Puffs:
    """Clouds and treetops: heaps of balls, each with smaller balls budding
    from its lit side, their outlines crumpled with noise."""

    def __init__(self, w, h, seed, crumple=0.35, grain=7.0, wrap=True):
        self.w, self.h, self.wrap = w, h, wrap
        self.rng = np.random.default_rng(seed)
        self.z = np.full((h, w), -1e9)
        self.n = np.zeros((h, w, 3))
        yy, xx = np.mgrid[0:h, 0:w].astype(float)
        per = int(round(w / grain)) if wrap else None
        gx = xx / w * per if wrap else xx / grain
        self.wx = (fbm(gx, yy / grain, seed + 1, 4, 0.6, per) - 0.5) * 2 * crumple
        self.wy = (fbm(gx, yy / grain, seed + 2, 4, 0.6, per) - 0.5) * 2 * crumple

    def ball(self, cx, cy, cz, r):
        x0, x1 = int(cx - r * 1.5), int(cx + r * 1.5) + 2
        y0, y1 = max(0, int(cy - r * 1.5)), min(self.h, int(cy + r * 1.5) + 2)
        if y1 <= y0:
            return
        cols = np.arange(x0, x1)
        if not self.wrap:
            cols = cols[(cols >= 0) & (cols < self.w)]
            if not len(cols):
                return
        ci = cols % self.w
        ys = np.arange(y0, y1)[:, None]
        dx = (cols[None, :] - cx) / r + self.wx[y0:y1][:, ci]
        dy = (ys - cy) / r + self.wy[y0:y1][:, ci]
        d2 = dx * dx + dy * dy
        inside = d2 < 1
        nz = np.sqrt(np.clip(1 - d2, 0, 1))
        z = cz + nz * r
        zb = self.z[y0:y1][:, ci]
        hit = inside & (z > zb)
        zb = np.where(hit, z, zb)
        self.z[y0:y1, ci] = zb
        nb = self.n[y0:y1][:, ci]
        nb[hit] = np.stack([dx, -dy, nz], -1)[hit]
        self.n[y0:y1, ci] = nb

    def heap(self, cx, cy, cz, r, depth=3, buds=9, spread=(-20, 200)):
        self.ball(cx, cy, cz, r)
        if depth == 0 or r < 2.2:
            return
        for _ in range(buds):
            a = math.radians(self.rng.uniform(*spread))
            k = self.rng.uniform(0.62, 1.0)
            rr = r * self.rng.uniform(0.3, 0.56)
            self.heap(cx + math.cos(a) * r * k, cy + math.sin(a) * r * k * 0.92, cz + r * self.rng.uniform(0.05, 0.62), rr, depth - 1, max(4, buds - 2), spread)

    def shade(self, cavity=(3, 9, 24), wrap_light=0.35, body=0, crease=0.34):
        solid = self.z > -1e8
        floor = np.where(solid, self.z, self.z[solid].min() if solid.any() else 0)
        lam = np.clip((self.n @ LIGHT + wrap_light) / (1 + wrap_light), 0, 1)
        if body:  # the light on the whole mass, from its smoothed depth
            m = blur(solid.astype(float), body, self.wrap) + 1e-3
            big = blur(np.where(solid, floor, 0), body, self.wrap) / m
            gy, gx = np.gradient(big)
            nn = np.stack([-gx * 1.5, gy * 1.5, np.ones_like(gx)], -1)
            nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
            mass = np.clip((nn @ LIGHT + 0.2) / 1.2, 0, 1)
            # the edge towards the sky glows: thin cloud, lit through
            rim = 1 - clamp((blur(solid.astype(float), body * 0.5, self.wrap) - 0.5) * 2.2)
            lam = 0.42 * lam + 0.46 * mass + 0.30 * rim * lam + 0.04
        occ = 0
        for r in cavity:
            m = blur(solid.astype(float), r, self.wrap) + 1e-3
            avg = blur(np.where(solid, floor, 0), r, self.wrap) / m
            occ = occ + np.clip((floor - avg) / (r * 0.9), -1, 1)
        occ = occ / len(cavity)
        tone = clamp(lam * (1.0 if body else 0.8) + occ * crease + 0.06)
        return np.where(solid, tone, 0), solid.astype(float)


# --------------------------------------------- foreground, supersampled
SS = 4


class Ink:
    """Drawing at SS times the size: a tone plane and an alpha plane."""

    def __init__(self, w, h):
        self.w, self.h = w, h
        self.t = Image.new("L", (w * SS, h * SS), 0)
        self.a = Image.new("L", (w * SS, h * SS), 0)
        self.dt, self.da = ImageDraw.Draw(self.t), ImageDraw.Draw(self.a)

    def poly(self, pts, tone):
        q = [(x * SS, y * SS) for x, y in pts]
        self.dt.polygon(q, fill=int(tone * 255))
        self.da.polygon(q, fill=255)

    def line(self, pts, width, tone):
        q = [(x * SS, y * SS) for x, y in pts]
        wd = max(1, int(round(width * SS)))
        self.dt.line(q, fill=int(tone * 255), width=wd, joint="curve")
        self.da.line(q, fill=255, width=wd, joint="curve")

    def disc(self, x, y, r, tone):
        b = [(x - r) * SS, (y - r) * SS, (x + r) * SS, (y + r) * SS]
        self.dt.ellipse(b, fill=int(tone * 255))
        self.da.ellipse(b, fill=255)

    def done(self):
        a = np.asarray(self.a.resize((self.w, self.h), Image.BOX), float) / 255
        t = np.asarray(self.t.resize((self.w, self.h), Image.BOX), float) / 255
        return clamp(np.where(a > 0.02, t / np.maximum(a, 0.02), 0)), a


# -------------------------------------------------------------- colours
def rgb(c):
    return np.array([int(c[i : i + 2], 16) for i in (1, 3, 5)], np.uint8)


def pal(*cs):
    return np.stack([rgb(c) for c in cs])


# Lacquer black, ivory and ash rose; blossom from plum up to white
NIGHT = dict(
    moon=("#54414b", "#735c67", "#957b87", "#b89fa9"),
    wood=("#2b2027", "#8a6c7a"),
    bloom=("#6a4b5b", "#a98395", "#dcbdc9", "#f5e6eb", "#ffffff"),
    haze=("#17131a", "#211a22", "#2d232c"),
    far=("#372a34", "#4b3a46"), near=("#191419", "#5f4a56"), tower=("#120e13", "#9a7486"), hedge=("#0f0c10", "#1d171d", "#33272f"),
    lamp=("#f6e7c8", "#f0bccb"),
    ink="#070508", body="#e6deda", lit="#ffffff", shade="#b3a6a6", deep="#83757a", bezel="#1b161b", rim="#40353d", glass="#1c1218", glow="#fbeff2", key="#f0b8ca",
    knob="#3b3038", knob2="#8d7a84",
    board=("#2c232a", "#251d23", "#322830"), seam="#120e12", edge="#5a4852", spill="#6f5663",
    cushion=("#8e6074", "#b98599", "#5f3f4e"),
)
DAY = dict(
    moon=("#fbf0f3", "#f8e6eb", "#f4dae2", "#eecbd6"),
    wood=("#1c1419", "#6f5a65"),
    bloom=("#a98394", "#d2b0be", "#ecd3dc", "#f9ebf0", "#ffffff"),
    haze=("#fdfafb", "#f9f1f4", "#f3e7ec"),
    far=("#dccdd4", "#c4b1ba"), near=("#8d7a84", "#5f4e58"), tower=("#2a2026", "#6f5a65"), hedge=("#3b2f36", "#55464f", "#776570"),
    lamp=("#ffffff", "#fbe6d0"),
    ink="#1a1318", body="#f1ebe7", lit="#ffffff", shade="#cfc3c0", deep="#a3959a", bezel="#221b20", rim="#4a3f45", glass="#241820", glow="#fbeff2", key="#e39bb3",
    knob="#3b3038", knob2="#8d7a84",
    board=("#efe8e6", "#e7dedc", "#f5f0ee"), seam="#b7a8ab", edge="#1a1318", spill="#ffffff",
    cushion=("#b07a90", "#d6a7b8", "#7d4f63"),
)


def bayer(w, h):
    m = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
    return np.tile(m, (h // 4 + 1, w // 4 + 1))[:h, :w] / 16


def moon(im, cx, cy, R, c, night):
    """A low moon, the colour of ash roses, so the pale set stands off it."""
    h, w = im.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    d = np.hypot(xx - cx, yy - cy)
    disc = pal(*c["moon"])
    if night:
        k = 62 / R
        seas = fbm((xx - cx) * k / 17 + 9, (yy - cy) * k / 17 + 15, 41, 5, 0.62)
        fall = clamp((yy - (cy - R)) / (2 * R))
        lum = 1.02 - 0.62 * fall - 0.30 * step(seas, 0.44, 0.62)
    else:
        lum = clamp((yy - (cy - R)) / (2 * R)) * 0.95
    k = np.clip(np.floor(clamp(lum) * (len(disc) - 1) + bayer(w, h)), 0, len(disc) - 1).astype(int)
    on = d < R
    im[on, :3], im[on, 3] = disc[k][on], 255


def tree(im, starts, c, seed, buds, spine=None, forks=0.42):
    """Crooked limbs from each start (x, y, angle, width, length, depth),
    with blossom at their ends."""
    h, w = im.shape[:2]
    rng = np.random.default_rng(seed)
    limbs, tips = [], []

    def limb(x, y, ang, width, length, depth):
        n = max(4, int(length / 5))
        pts = [(x, y, width)]
        for i in range(n):
            ang += rng.uniform(-0.3, 0.3)
            x, y = x + math.cos(ang) * length / n, y - math.sin(ang) * length / n
            pts.append((x, y, width * (1 - 0.45 * (i + 1) / n)))
            if depth < 3 and i > 1 and rng.random() < forks:
                limb(x, y, ang + rng.choice([-1, 1]) * rng.uniform(0.5, 1.0), pts[-1][2] * 0.6, length * rng.uniform(0.34, 0.55), depth + 1)
        limbs.append(pts)
        tips.append((x, y, depth))

    for s in starts:
        limb(s[0], s[1], math.radians(s[2]), *s[3:])
    if spine:
        limbs.append(spine)
    ink = Ink(w, h)
    for pts in limbs:
        for (x0, y0, w0), (x1, y1, w1) in zip(pts, pts[1:]):
            ink.line([(x0, y0), (x1, y1)], max(0.9, (w0 + w1) / 2), 0.0)
        for (x0, y0, w0), (x1, y1, w1) in zip(pts, pts[1:]):
            if w0 > 2:
                ink.line([(x0 - w0 * 0.2, y0 - w0 * 0.2), (x1 - w1 * 0.2, y1 - w1 * 0.2)], 0.8, 1.0)
    t, a = ink.done()
    m = a > 0.45
    im[m, :3], im[m, 3] = pal(*c["wood"])[(t > 0.5).astype(int)][m], 255
    p = Puffs(w, h, seed + 4, crumple=0.8, grain=3.6, wrap=False)
    for x, y, depth in tips:
        for _ in range(2):
            p.heap(x + rng.uniform(-6, 6), y + rng.uniform(-4, 4), rng.uniform(-4, 4), rng.uniform(*buds), 1, 5)
    for pts in limbs if not spine else limbs[:-1]:
        for x, y, _ in pts[2::3]:
            if rng.random() < 0.34:
                p.heap(x + rng.uniform(-3, 3), y + rng.uniform(-3, 3), 0, rng.uniform(buds[0] * 0.8, buds[1] * 0.8), 1, 4)
    t, a = p.shade((2, 4), 0.45, crease=0.3)
    shades = pal(*c["bloom"])
    k = np.clip(np.floor(clamp(t * 1.25) * (len(shades) - 1) + bayer(w, h) * 0.8), 0, len(shades) - 1).astype(int)
    m = a > 0.5
    im[m, :3], im[m, 3] = shades[k][m], 255


# ------------------------------------- behind the set: a moon and a branch
def behind(night, w=236, h=190):
    """The disc behind the set, and a cherry branch across it from the right.
    The branch comes down from the top of the picture, which is above the top
    of the page."""
    c = NIGHT if night else DAY
    im = np.zeros((h, w, 4), np.uint8)
    moon(im, 100, 116, 62, c, night)
    tree(im, [(214, -6, 232, 6.0, 62, 1), (178, 44, 190, 4.2, 84, 1), (182, 38, 214, 3.0, 46, 2), (203, 12, 278, 3.2, 70, 1)], c, 19, (1.8, 3.6))
    return Image.fromarray(im, "RGBA")


# ------------------------------------------------------ the closing shot
W, H = 800, 112
DECK = 95  # the porch's far edge
# PLACE, in dots: the pagoda's middle, the set's left, the cushion's left,
# the foot of the tree. The cushion's top is where Kuro sleeps
PAGODA, SET, CUSHION, TRUNK = 416, 462, 514, 578


def close(night):
    c = NIGHT if night else DAY
    im = np.zeros((H, W, 4), np.uint8)
    r = np.random.default_rng(12)
    bay = bayer(W, H)

    def R(x, y, w, h, col):
        x0, x1, y0, y1 = max(0, int(x)), min(W, int(x + w)), max(0, int(y)), min(H, int(y + h))
        if x1 > x0 and y1 > y0:
            im[y0:y1, x0:x1, :3], im[y0:y1, x0:x1, 3] = rgb(col), 255

    # haze over the town: it thins out dot by dot until only the page is left
    for y in range(40, DECK):
        t = (y - 40) / (DECK - 40)
        lvl = t**1.5 * 3
        i = np.clip(np.floor(lvl + bay[y]), 0, 3).astype(int)
        on = i > 0
        im[y, on, :3], im[y, on, 3] = pal(*c["haze"])[i[on] - 1], 255
    moon(im, PAGODA + 6, 46, 32, c, night)

    def antenna(x, y, col):
        """The aerial on every roof in town: they are all watching."""
        R(x, y - 7, 1, 7, col), R(x - 3, y - 7, 7, 1, col), R(x - 2, y - 5, 5, 1, col)

    def house(cx, base, half, wall, tall, body, edge, lit, air):
        R(cx - half + 2, base - wall, 2 * half - 4, wall + 40, body)
        x = cx - half + 4
        while x < cx + half - 6:
            n = int(r.integers(3, 6))
            if r.random() < lit:
                R(x, base - wall + 2, n, wall - 4, c["lamp"][int(r.random() < 0.45)])
                R(x + n // 2, base - wall + 2, 1, wall - 4, body)
            x += n + 2
        ridge = max(2, half - tall - 1)
        for k in range(tall):
            f = (k + 1) / tall
            hw = round(ridge + (half - ridge) * f**1.7)
            R(cx - hw, base - wall - tall + k, 2 * hw + 1, 1, body)
        R(cx - ridge, base - wall - tall, 2 * ridge + 1, 1, edge)
        R(cx - half, base - wall, 2 * half + 1, 1, edge)
        R(cx - half - 1, base - wall - 1, 2, 1, edge), R(cx + half, base - wall - 1, 2, 1, edge)
        if air:
            antenna(cx + int(r.integers(-ridge, ridge + 1)), base - wall - tall, edge)

    x = -6
    while x < W + 6:  # the far row, up the slope
        half = int(r.integers(9, 15))
        house(x + half, 80 + round(3 * math.sin(x / 47)) + int(r.integers(-2, 3)), half, int(r.integers(6, 9)), int(r.integers(4, 7)), *c["far"], 0.28, r.random() < 0.5)
        x += 2 * half + int(r.integers(0, 5))

    # the pagoda: five storeys, each a little smaller, and its spire
    body, edge = c["tower"]
    y = 92
    for i in range(5):
        half, eave = round(9 - i), round(17 - 1.6 * i)
        R(PAGODA - half, y - 7, 2 * half + 1, 8, body)
        for wx in range(-half + 2, half - 1, 4):
            R(PAGODA + wx, y - 6, 2, 4, c["lamp"][0])
        R(PAGODA - half - 1, y - 2, 2 * half + 3, 1, edge)
        for k in range(5):
            hw = round(half - 2 + (eave - half + 2) * ((k + 1) / 5) ** 1.7)
            R(PAGODA - hw, y - 12 + k, 2 * hw + 1, 1, body)
        R(PAGODA - eave, y - 7, 2 * eave + 1, 1, edge)
        for s in (-1, 1):
            R(PAGODA + s * eave - (s < 0), y - 8, 2, 1, edge), R(PAGODA + s * (eave + 1), y - 9, 1, 1, edge)
        y -= 12
    R(PAGODA, y - 13, 1, 14, body)
    for k in range(4):
        R(PAGODA - 1, y - 4 - k * 2, 3, 1, body)

    x = -12
    while x < W + 12:  # the near row
        half = int(r.integers(11, 18))
        if not PAGODA - 26 < x + half < PAGODA + 26:
            house(x + half, 91 + int(r.integers(-1, 2)), half, int(r.integers(8, 10)), int(r.integers(6, 9)), *c["near"], 0.5, r.random() < 0.75)
        x += 2 * half + int(r.integers(2, 12))

    # the garden's hedge
    p = Puffs(W, H, 101, crumple=0.5, grain=4)
    x = 0.0
    while x < W - 3:
        p.heap(x, 91 + 3 * math.sin(x / 23) + r.uniform(-1, 1.5), 0, r.uniform(3, 6), 1, 6)
        x += r.uniform(2.5, 5)
    t, a = p.shade((2, 5), 0.4)
    k = np.clip(np.floor(clamp(t * 1.2) * 2 + bay), 0, 2).astype(int)
    m = a > 0
    im[m, :3], im[m, 3] = pal(*c["hedge"])[k][m], 255

    # the tree in the garden, leaning over the set
    spine = [(TRUNK + 6, 100, 11.0), (TRUNK + 3, 86, 8.2), (TRUNK - 2, 72, 6.8), (TRUNK + 1, 58, 5.8), (TRUNK - 6, 46, 5.0), (TRUNK - 18, 37, 4.0)]
    tree(im, [
        (TRUNK - 18, 37, 172, 3.2, 44, 1), (TRUNK - 6, 46, 120, 2.8, 30, 1), (TRUNK + 1, 58, 52, 3.2, 40, 1),
        (TRUNK - 2, 60, 28, 2.6, 36, 2), (TRUNK - 14, 40, 208, 2.2, 30, 2),
    ], c, 45, (2.4, 4.6), spine, 0.36)

    # the porch: long boards, the light from the screen lying across them
    rows = [0, 3, 7, 12, H - DECK]
    for j in range(4):
        R(0, DECK + rows[j], W, rows[j + 1] - rows[j], c["board"][j % 3])
        R(0, DECK + rows[j], W, 1, c["edge"] if j == 0 else c["seam"])
        x = -int(r.integers(0, 60))
        while x < W:
            R(x, DECK + rows[j], 1, rows[j + 1] - rows[j], c["seam"])
            x += int(r.integers(54, 96))
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    pool = 1 - np.hypot((xx - SET - 20) / 46, (yy - 107) / 9)
    m = (pool * 0.85 > bay) & (yy > DECK)
    im[m, :3] = rgb(c["spill"])

    # Kim TV, from further back
    s, top = SET, 60
    d = Image.fromarray(im, "RGBA")
    pen = ImageDraw.Draw(d)
    col = lambda k: tuple(int(v) for v in rgb(c[k])) + (255,)
    for a, b in (((s + 19, top + 5), (s + 9, top - 8)), ((s + 25, top + 5), (s + 33, top - 9))):
        pen.line([a, b], fill=col("deep"))
        pen.point([b], fill=col("lit"))
    im = np.array(d)
    R(s + 6, top + 42, 6, 4, c["ink"]), R(s + 34, top + 42, 6, 4, c["ink"])  # feet
    R(s + 16, top + 4, 12, 3, c["ink"])
    R(s + 1, top + 6, 44, 37, c["ink"]), R(s, top + 7, 46, 35, c["ink"])
    R(s + 1, top + 7, 44, 35, c["body"]), R(s + 2, top + 7, 42, 1, c["lit"]), R(s + 1, top + 40, 44, 2, c["shade"])
    R(s + 3, top + 9, 32, 30, c["ink"]), R(s + 4, top + 10, 30, 28, c["bezel"])
    R(s + 5, top + 11, 28, 26, c["glass"]), R(s + 4, top + 10, 1, 1, c["rim"])
    R(s + 36, top + 9, 8, 30, c["shade"])
    for ky in (11, 18):
        R(s + 38, top + ky, 4, 5, c["ink"]), R(s + 37, top + ky + 1, 6, 3, c["ink"]), R(s + 38, top + ky + 1, 4, 3, c["knob"]), R(s + 39, top + ky + 1, 1, 1, c["knob2"])
    for ky in range(26, 34, 2):
        R(s + 37, top + ky, 6, 1, c["deep"])
    R(s + 38, top + 36, 4, 2, c["ink"]), R(s + 39, top + 36, 2, 1, c["key"])
    # its card: to be continued, in small letters of its own
    kana = (
        ("..####..", "##....#.", "......#.", "......#.", ".....#..", "..###..."),
        ("......#.#", "..###..#.", "##...#...", ".....#...", ".....#...", "....#....", ".###....."),
        ("....#", "...#.", "..#..", ".#...", "..#..", "...#.", "....#"),
    )
    x = s + 7
    for g in kana:
        for j, row in enumerate(g):
            for i, ch in enumerate(row):
                if ch == "#":
                    R(x + i, top + 26 - len(g) + j, 1, 1, c["glow"])
        x += len(g[0])
    R(s + 12, top + 30, 14, 1, c["key"])

    # Kuro's cushion
    a, b, e = c["cushion"]
    R(CUSHION + 1, 102, 26, 6, c["ink"]), R(CUSHION, 103, 28, 4, c["ink"])
    R(CUSHION + 2, 102, 24, 1, b), R(CUSHION + 1, 103, 26, 2, a), R(CUSHION + 1, 105, 26, 1, e), R(CUSHION + 2, 106, 24, 1, e)
    R(CUSHION + 13, 103, 2, 1, b)
    # the remote, where it was put down
    R(CUSHION - 6, 108, 7, 3, c["ink"]), R(CUSHION - 5, 108, 5, 2, c["body"]), R(CUSHION - 4, 108, 1, 1, c["key"])
    # petals on the boards
    for _ in range(60):
        x, y = int(r.normal(TRUNK - 22, 46)), int(r.integers(DECK + 2, H - 1))
        if 0 <= x < W and not (SET - 1 < x < CUSHION + 30 and y < 108):
            R(x, y, int(r.integers(1, 3)), 1, c["bloom"][int(r.integers(2, 5))])
    return Image.fromarray(im, "RGBA")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, night in (("day", False), ("night", True)):
        for path, picture in ((TV / f"moon-{name}.webp", behind(night)), (OUT / f"close-{name}.webp", close(night))):
            picture.save(path, "WEBP", lossless=True, exact=True, method=6)
            print(path.relative_to(ROOT).as_posix(), path.stat().st_size // 1024, "KB")
