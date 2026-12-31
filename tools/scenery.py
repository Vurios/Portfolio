"""Draw the scenery round Kim TV: what stands behind the set in the hero, and
the closing shot at the foot of the page.

  assets/tv/moon-day.webp       the moon and the cherry branch behind the set,
  assets/tv/moon-night.webp     one dot to a pixel of the set's screen
  assets/scene/close-day.webp   the same set seen from further back, on a
  assets/scene/close-night.webp wooden porch by a canal in an old town: the
                                same moon, the same tree, a cushion for Kuro.
                                800 x 84 dots. The sky is left empty, so the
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


# A world in ink, black and white. Colour is kept for what is alive or lit:
# the blossom, the moon, the windows, the bridge, the set, Kuro's cushion
NIGHT = dict(
    moon=("#dcc184", "#eecb74", "#ffe28c", "#fff4c9"),
    wood=("#464344", "#b9b3b5"),
    bloom=("#8a3277", "#d6619c", "#ff94bf", "#ffc9de", "#fff5f9"),
    haze=("#141414", "#1d1d1d", "#292929", "#383838"),
    far=("#303030", "#6a6a6a"), near=("#171717", "#a2a2a2"), tower=("#0c0c0c", "#8f8f8f"), hedge=("#0d0d0d", "#1e1e1e", "#3c3c3c"),
    lamp=("#ffdf80", "#ff94bf"), water=("#1b1b1b", "#2c2c2c", "#7a7a7a"), stone=("#3a3a3a", "#a8a8a8"),
    ink="#050505", body="#f7f7f5", lit="#ffffff", shade="#cfcfcf", deep="#9a9a9a", bezel="#1a1a1a", rim="#454545", glass="#33104a", glow="#fff3f8", key="#ff94bf",
    panel="#7a45a8", panel2="#4d2673", knob="#ffd66b", knob2="#fff3c4",
    board=("#2b2b2b", "#242424", "#333333"), seam="#0e0e0e", edge="#8a8a8a", spill="#8a4a98",
    cushion=("#c94f9f", "#ff9ccb", "#82297a"), trim="#ffd66b",
)
DAY = dict(
    moon=("#ffe48f", "#ffeaa8", "#fff1c4", "#fff7de"),
    wood=("#1c1c1c", "#7a7a7a"),
    bloom=("#c14f8c", "#ee86b4", "#ffb0cf", "#ffd7e6", "#ffffff"),
    haze=("#fbfbfb", "#f5f5f5", "#ececec", "#e0e0e0"),
    far=("#d2d2d2", "#ababab"), near=("#8c8c8c", "#555555"), tower=("#222222", "#6e6e6e"), hedge=("#333333", "#5c5c5c", "#8e8e8e"),
    lamp=("#ffe48f", "#ffffff"), water=("#d0d0d0", "#e6e6e6", "#ffffff"), stone=("#a8a8a8", "#ffffff"),
    ink="#111111", body="#fafafa", lit="#ffffff", shade="#d2d2d2", deep="#9a9a9a", bezel="#1a1a1a", rim="#4a4a4a", glass="#33104a", glow="#fff3f8", key="#ff7db0",
    panel="#8450b4", panel2="#5b3088", knob="#ffd24f", knob2="#fff3c4",
    board=("#f0f0f0", "#e6e6e6", "#f8f8f8"), seam="#b4b4b4", edge="#111111", spill="#fff1c4",
    cushion=("#c94f9f", "#ff9ccb", "#82297a"), trim="#ffd24f",
)


def bayer(w, h):
    m = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])
    return np.tile(m, (h // 4 + 1, w // 4 + 1))[:h, :w] / 16


def moon(im, cx, cy, R, c, night):
    """A gold moon, paler towards the top."""
    h, w = im.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    d = np.hypot(xx - cx, yy - cy)
    disc = pal(*c["moon"])
    if night:
        k = 62 / R
        seas = fbm((xx - cx) * k / 17 + 9, (yy - cy) * k / 17 + 15, 41, 5, 0.62)
        fall = clamp((yy - (cy - R)) / (2 * R))
        lum = 1.05 - 0.62 * fall - 0.24 * step(seas, 0.44, 0.62)
    else:
        lum = 1 - clamp((yy - (cy - R)) / (2 * R)) * 0.95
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
    moon(im, 97.5, 116, 62, c, night)  # its middle is the middle of the set
    tree(im, [(214, -6, 232, 6.0, 62, 1), (178, 44, 190, 4.2, 84, 1), (182, 38, 214, 3.0, 46, 2), (203, 12, 278, 3.2, 70, 1)], c, 19, (1.8, 3.6))
    return Image.fromarray(im, "RGBA")


# ------------------------------------------------------ the closing shot
W, H = 800, 84
BANK, DECK = 60, 69  # the far bank of the canal, and the porch's far edge
# PLACE, in dots: the bridge's middle, the pagoda's, the set's left, the
# cushion's left, the foot of the tree. The cushion's top is where Kuro sleeps
BRIDGE, PAGODA, SET, CUSHION, TRUNK = 306, 412, 462, 514, 578


def close(night):
    c = NIGHT if night else DAY
    im = np.zeros((H, W, 4), np.uint8)
    r = np.random.default_rng(12)
    bay = bayer(W, H)

    def R(x, y, w, h, col):
        x0, x1, y0, y1 = max(0, int(x)), min(W, int(x + w)), max(0, int(y)), min(H, int(y + h))
        if x1 > x0 and y1 > y0:
            im[y0:y1, x0:x1, :3], im[y0:y1, x0:x1, 3] = rgb(col), 255

    # the glow over the town: it thins out dot by dot until only the page is
    # left
    for y in range(3, BANK):
        lvl = ((y - 3) / (BANK - 3)) ** 1.35 * len(c["haze"])
        i = np.clip(np.floor(lvl + bay[y]), 0, len(c["haze"])).astype(int)
        on = i > 0
        im[y, on, :3], im[y, on, 3] = pal(*c["haze"])[i[on] - 1], 255
    moon(im, PAGODA, 33, 25, c, night)

    def antenna(x, y, col):
        """The aerial on every roof in town: they are all watching."""
        R(x, y - 6, 1, 6, col), R(x - 3, y - 6, 7, 1, col), R(x - 2, y - 4, 5, 1, col)

    def house(cx, base, half, wall, tall, body, edge, lit, air):
        R(cx - half + 2, base - wall, 2 * half - 4, wall + 30, body)
        x = cx - half + 4
        while x < cx + half - 6:
            n = int(r.integers(3, 6))
            if r.random() < lit:
                R(x, base - wall + 2, n, wall - 3, c["lamp"][int(r.random() < 0.4)])
                R(x + n // 2, base - wall + 2, 1, wall - 3, body)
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
        house(x + half, 48 + round(3 * math.sin(x / 47)) + int(r.integers(-2, 3)), half, int(r.integers(6, 9)), int(r.integers(4, 7)), *c["far"], 0.42, r.random() < 0.5)
        x += 2 * half + int(r.integers(0, 5))

    # the pagoda: five storeys, each a little smaller, and its spire
    body, edge = c["tower"]
    y = 57
    for i in range(5):
        half, eave = round(8 - i * 0.9), round(15 - 1.5 * i)
        R(PAGODA - half, y - 5, 2 * half + 1, 6, body)
        for wx in range(-half + 2, half - 1, 4):
            R(PAGODA + wx, y - 4, 2, 3, c["lamp"][0])
        for k in range(4):
            hw = round(half - 2 + (eave - half + 2) * ((k + 1) / 4) ** 1.7)
            R(PAGODA - hw, y - 9 + k, 2 * hw + 1, 1, body)
        R(PAGODA - eave, y - 5, 2 * eave + 1, 1, edge)
        for side in (-1, 1):
            R(PAGODA + side * eave - (side < 0), y - 6, 2, 1, edge), R(PAGODA + side * (eave + 1), y - 7, 1, 1, edge)
        y -= 9
    R(PAGODA, y - 9, 1, 10, body)
    for k in range(3):
        R(PAGODA - 1, y - 2 - k * 2, 3, 1, body)

    x = -12
    while x < W + 12:  # the near row
        half = int(r.integers(11, 18))
        if not PAGODA - 24 < x + half < PAGODA + 24:
            house(x + half, 57 + int(r.integers(-1, 2)), half, int(r.integers(8, 10)), int(r.integers(6, 9)), *c["near"], 0.62, r.random() < 0.75)
        x += 2 * half + int(r.integers(2, 12))

    # the hedge along the far bank
    p = Puffs(W, H, 101, crumple=0.5, grain=4)
    x = 0.0
    while x < W - 3:
        p.heap(x, 58 + 2 * math.sin(x / 23) + r.uniform(-1, 1.5), 0, r.uniform(2, 4.6), 1, 6)
        x += r.uniform(2.5, 5)
    t, a = p.shade((2, 5), 0.4)
    k = np.clip(np.floor(clamp(t * 1.2) * 2 + bay), 0, 2).astype(int)
    m = a > 0
    im[m, :3], im[m, 3] = pal(*c["hedge"])[k][m], 255

    # the canal, with what is over it lying broken on the water
    above = im[:BANK].copy()
    R(0, BANK, W, DECK - BANK, c["water"][0])
    for y in range(BANK, DECK):
        d = y - BANK
        for _ in range(90):
            R(r.integers(0, W), y, r.integers(3, 12), 1, c["water"][1])
        src = above[max(0, BANK - 3 - d * 5), :, :]  # a squashed reflection
        for x in range(W):
            q = tuple(src[(x + (d % 2) * 2) % W, :3])
            if q in ((*rgb(c["lamp"][0]),), (*rgb(c["lamp"][1]),)) and (x + d) % 3:
                im[y, x, :3] = q
        half = max(2, 20 - d) - (d % 3) * 3  # the moon's road
        for x in range(PAGODA - half, PAGODA + 1 + half):
            if (x * 7 + d * 5) % 11 < 7 - d % 2 * 2:
                im[y, x, :3] = rgb(c["moon"][2 if night else 1])
    R(0, BANK, W, 1, c["hedge"][0]), R(0, BANK + 1, W, 1, c["water"][2])

    # a round bridge over it
    for x in range(-26, 27):
        rise = round(13 * math.cos(x / 26 * math.pi / 2) ** 0.8) if abs(x) < 26 else 0
        top = DECK - 2 - rise
        R(BRIDGE + x, top, 1, 3, c["cushion"][0]), R(BRIDGE + x, top, 1, 1, c["cushion"][1]), R(BRIDGE + x, top + 3, 1, 1, c["cushion"][2])
        R(BRIDGE + x, top - 6, 1, 1, c["cushion"][1])
        if x % 6 == 0:
            R(BRIDGE + x, top - 6, 1, 6, c["cushion"][0])
        if x in (-24, 0, 24):
            R(BRIDGE + x - 1, top - 9, 3, 2, c["trim"])

    # stone lanterns on the near bank, lit
    def stone(x):
        R(x - 1, DECK - 17, 3, 2, c["stone"][1])
        for k in range(3):
            R(x - 2 - 2 * k, DECK - 15 + k, 5 + 4 * k, 1, c["stone"][int(k == 0)])
        R(x - 3, DECK - 12, 7, 5, c["stone"][0]), R(x - 2, DECK - 12, 5, 4, c["lamp"][0]), R(x, DECK - 12, 1, 4, c["stone"][0])
        R(x - 4, DECK - 7, 9, 1, c["stone"][1]), R(x - 1, DECK - 6, 3, 6, c["stone"][0]), R(x + 1, DECK - 6, 1, 6, c["stone"][1]), R(x - 3, DECK - 1, 7, 1, c["stone"][1])

    for x in (212, 372, 640, 730, 90):
        stone(x)

    # the tree, leaning over the set
    spine = [(TRUNK + 6, 73, 11.0), (TRUNK + 3, 64, 8.4), (TRUNK - 2, 55, 6.8), (TRUNK + 1, 47, 5.8), (TRUNK - 6, 39, 5.0), (TRUNK - 18, 33, 4.0)]
    tree(im, [
        (TRUNK - 18, 33, 186, 3.2, 44, 1), (TRUNK - 6, 39, 150, 2.8, 24, 1), (TRUNK + 1, 47, 30, 3.2, 38, 1),
        (TRUNK - 2, 49, 8, 2.6, 40, 2), (TRUNK - 14, 35, 214, 2.4, 22, 2), (TRUNK - 4, 39, 66, 2.4, 13, 2),
    ], c, 45, (2.6, 4.6), spine, 0.4)

    # the porch: long boards, the light from the screen lying across them
    rows = [0, 3, 7, H - DECK]
    for j in range(3):
        R(0, DECK + rows[j], W, rows[j + 1] - rows[j], c["board"][j % 3])
        R(0, DECK + rows[j], W, 1, c["edge"] if j == 0 else c["seam"])
        x = -int(r.integers(0, 60))
        while x < W:
            R(x, DECK + rows[j], 1, rows[j + 1] - rows[j], c["seam"])
            x += int(r.integers(54, 96))
    yy, xx = np.mgrid[0:H, 0:W].astype(float)
    pool = 1 - np.hypot((xx - SET - 20) / 46, (yy - H + 4) / 9)
    m = (pool * 0.85 > bay) & (yy > DECK)
    im[m, :3] = rgb(c["spill"])

    # Kim TV, from further back
    s, top = SET, 32
    d = Image.fromarray(im, "RGBA")
    pen = ImageDraw.Draw(d)
    col = lambda k: tuple(int(v) for v in rgb(c[k])) + (255,)
    for a, b in (((s + 19, top + 5), (s + 9, top - 8)), ((s + 25, top + 5), (s + 33, top - 9))):
        pen.line([a, b], fill=col("shade" if night else "deep"))
        pen.point([b], fill=col("knob"))
    im = np.array(d)
    R(s + 6, top + 42, 6, 4, c["ink"]), R(s + 34, top + 42, 6, 4, c["ink"])  # feet
    R(s + 16, top + 4, 12, 3, c["ink"])
    R(s + 1, top + 6, 44, 37, c["ink"]), R(s, top + 7, 46, 35, c["ink"])
    R(s + 1, top + 7, 44, 35, c["body"]), R(s + 2, top + 7, 42, 1, c["lit"]), R(s + 1, top + 40, 44, 2, c["shade"])
    R(s + 3, top + 9, 32, 30, c["ink"]), R(s + 4, top + 10, 30, 28, c["bezel"])
    R(s + 5, top + 11, 28, 26, c["glass"]), R(s + 4, top + 10, 1, 1, c["rim"])
    R(s + 36, top + 9, 8, 30, c["panel"])
    for ky in (11, 18):
        R(s + 38, top + ky, 4, 5, c["ink"]), R(s + 37, top + ky + 1, 6, 3, c["ink"]), R(s + 38, top + ky + 1, 4, 3, c["knob"]), R(s + 39, top + ky + 1, 1, 1, c["knob2"])
    for ky in range(26, 34, 2):
        R(s + 37, top + ky, 6, 1, c["panel2"])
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

    # Kuro's cushion, with gold at its corners
    a, b, e = c["cushion"]
    y = H - 10
    R(CUSHION + 1, y, 26, 6, c["ink"]), R(CUSHION, y + 1, 28, 4, c["ink"])
    R(CUSHION + 2, y, 24, 1, b), R(CUSHION + 1, y + 1, 26, 2, a), R(CUSHION + 1, y + 3, 26, 1, e), R(CUSHION + 2, y + 4, 24, 1, e)
    R(CUSHION + 13, y + 1, 2, 1, c["trim"]), R(CUSHION, y + 1, 1, 3, c["trim"]), R(CUSHION + 27, y + 1, 1, 3, c["trim"])
    # the remote, where it was put down
    R(CUSHION - 6, H - 4, 7, 3, c["ink"]), R(CUSHION - 5, H - 4, 5, 2, c["body"]), R(CUSHION - 4, H - 4, 1, 1, c["key"])
    # petals on the boards and the water
    for _ in range(110):
        x, y = int(r.normal(TRUNK - 22, 60)), int(r.integers(BANK + 2, H - 1))
        if 0 <= x < W and not (SET - 1 < x < CUSHION + 30 and y < H - 4):
            R(x, y, int(r.integers(1, 3)), 1, c["bloom"][int(r.integers(2, 5))])
    return Image.fromarray(im, "RGBA")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, night in (("day", False), ("night", True)):
        for path, picture in ((TV / f"moon-{name}.webp", behind(night)), (OUT / f"close-{name}.webp", close(night))):
            picture.save(path, "WEBP", lossless=True, exact=True, method=6)
            print(path.relative_to(ROOT).as_posix(), path.stat().st_size // 1024, "KB")
