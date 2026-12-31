"""Draw the scenery round Kim TV: the lake at the foot of the page, and the
moon and the cherry branch behind the set in the hero.

  assets/scene/atlas.webp    grey layers (clouds, hills, woods, the old town,
                             the tree, the bank). Each is a tone picture, how
                             much light falls on it from 0 to 1, and an alpha.
                             js/scene.js gives them their colours, one set
                             for the day and one for the night.
  assets/scene/sprites.webp  the set on the shore, the gate in the water and
                             the stone lantern, by day and by night.
  assets/tv/moon-day.webp    what is behind the set in the hero, one dot to a
  assets/tv/moon-night.webp  pixel of the set's screen.

One pixel here is one dot on a desktop page.

    python -I tools/scenery.py              everything
    python -I tools/scenery.py hills tree   these layers again, the rest kept

Needs Pillow and NumPy.
"""
import math
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "scene"
TV = ROOT / "assets" / "tv"
KANA = ROOT / "tools" / "fonts" / "DotGothic16.ttf"
KEPT = Path(tempfile.gettempdir()) / "kim-tv-scenery"  # finished layers, between runs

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


# -------------------------------------------------------------- clouds
def far_clouds(w=1024, h=190):
    p = Puffs(w, h, 5, crumple=0.5, grain=9)
    r = p.rng
    for cx, size in ((60, 30), (150, 44), (238, 26), (420, 34), (505, 22), (640, 40), (730, 52), (812, 30), (930, 24)):
        n = int(size / 6)
        for i in range(n):
            p.heap(cx + r.uniform(-1.1, 1.1) * size, h - 26 - r.uniform(0, 0.55) * size, r.uniform(-20, 0), size * r.uniform(0.34, 0.6), 2, 9)
    for x in range(0, w, 13):
        p.heap(x + r.uniform(-6, 6), h - 12 + r.uniform(-7, 5), 10 + r.uniform(0, 8), r.uniform(9, 17), 2, 7)
    tone, a = p.shade((3, 8, 20), body=7, crease=0.2)
    yy = np.arange(h)[:, None] / h
    tone = tone * (1 - 0.42 * step(yy, 0.62, 1.0)) + 0.30 * step(yy, 0.62, 1.0)
    return tone, a


def heaps(w=1280, h=300):
    """Big fair-weather clouds: towers at both ends of the tile, which meet
    where it repeats, and a low saddle between them."""
    p = Puffs(w, h, 23, crumple=0.42, grain=12)
    r = p.rng
    # towers, back to front: a tall head, and shoulders stepping down from it
    for cx, cy, size, n in (
        (96, 74, 40, 11), (168, 112, 46, 10), (30, 122, 42, 9), (236, 160, 38, 8), (318, 196, 30, 6),
        (1218, 142, 44, 9), (1140, 104, 40, 10), (1070, 158, 40, 8), (990, 200, 32, 6), (880, 214, 26, 5),
    ):
        for i in range(n):
            t = i / max(1, n - 1)
            p.heap(cx + r.uniform(-1, 1) * size * (0.25 + 1.15 * t), cy + t * (228 - cy) + r.uniform(-5, 5), -60 + 46 * t, size * r.uniform(0.55, 0.85) * (0.72 + 0.42 * t), 3, 7)
    # the rolling field in front
    for row, (y, size, z) in enumerate(((226, 28, 6), (250, 34, 30), (276, 38, 56))):
        x = -20
        while x < w - 12:
            bump = 13 * math.sin(x / w * 2 * math.pi * 3 + row * 1.7) + r.uniform(-7, 7)
            p.heap(x, y + bump, z + r.uniform(-4, 4), size * r.uniform(0.7, 1.15), 2, 8)
            x += size * r.uniform(0.8, 1.2)
    tone, a = p.shade((3, 10, 28), body=10, crease=0.24)
    yy = np.arange(h)[:, None] / h
    tone = tone * (1 - 0.35 * step(yy, 0.74, 1.0))
    return tone, a


# ------------------------------------------------------------- the town
def town(w=900, h=330):
    """An old town above the shore, with its five-storey pagoda in the middle.
    Faces are 0 to 0.6, edges a little more; a lit window is 1, which the page
    can tell apart."""
    tone, alpha = np.zeros((h, w)), np.zeros((h, w))
    r = np.random.default_rng(31)

    def put(x0, y0, x1, y1, t):
        x0, x1, y0, y1 = max(0, int(x0)), min(w, int(x1)), max(0, int(y0)), min(h, int(y1))
        if x1 > x0 and y1 > y0:
            tone[y0:y1, x0:x1] = t
            alpha[y0:y1, x0:x1] = 1

    def roof(cx, y, ridge, eave, tall, face, edge, tips=2):
        """A tiled roof: straight at the ridge, sweeping out to the eaves,
        whose corners turn up."""
        for k in range(tall):
            f = (k + 1) / tall
            half = ridge + (eave - ridge) * f**1.75
            put(cx - half, y + k, cx + half + 1, y + k + 1, face if k % 3 else face * 0.45)
            put(cx + half, y + k, cx + half + 1, y + k + 1, edge)
            put(cx - half, y + k, cx - half + 1, y + k + 1, edge * 0.6)
        put(cx - ridge, y, cx + ridge + 1, y + 1, edge)
        put(cx - eave, y + tall, cx + eave + 1, y + tall + 1, edge * 0.8)
        for i in range(tips):
            put(cx - eave - 1 - i, y + tall - 1 - i, cx - eave + 1 - i, y + tall - i, edge)
            put(cx + eave - 1 + i, y + tall - 1 - i, cx + eave + 1 + i, y + tall - i, edge)

    def house(cx, base, half, wall, tall, face, edge, lit):
        put(cx - half + 4, base - wall, cx + half - 3, base + 60, face * 0.8)
        put(cx + half - 4, base - wall, cx + half - 3, base + 60, edge * 0.5)
        x = cx - half + 7
        while x < cx + half - 9:  # sliding doors with paper in them
            n = int(r.integers(6, 11))
            on = r.random() < lit
            put(x, base - wall + 5, x + n, base - 3, 1.0 if on else face * 0.3)
            for k in range(3, n, 3):
                put(x + k, base - wall + 5, x + k + 1, base - 3, 0.12)
            put(x, base - wall + 5 + (wall - 8) // 2, x + n, base - wall + 6 + (wall - 8) // 2, 0.12)
            x += n + 3
        roof(cx, base - wall - tall, max(3, half - tall - 2), half, tall, face, edge, 1)

    # two rows of houses up the slope, the nearer ones darker
    for base, swing, sizes, face, edge, lit, gap in ((250, 10, (17, 27), 0.24, 0.52, 0.45, (1, 9)), (276, 6, (19, 32), 0.12, 0.62, 0.62, (2, 14))):
        x = -10
        while x < w + 10:
            half = int(r.integers(*sizes))
            y = base + int(swing * math.sin(x / 90 + base)) + int(r.integers(-3, 4))
            house(x + half, y, half, int(r.integers(13, 18)), int(r.integers(8, 13)), face, edge, lit)
            x += 2 * half + int(r.integers(*gap))

    # the temple hall
    house(604, 262, 56, 24, 26, 0.10, 0.70, 0.9)
    # a watchtower, all frame
    for k in range(70):
        half = 3 + k * 0.10
        for s in (-1, 1):
            put(190 + s * half, 196 + k, 191 + s * half, 197 + k, 0.62)
        if k % 14 == 0:
            put(190 - half, 196 + k, 191 + half, 197 + k, 0.45)
    put(184, 184, 197, 196, 0.10)
    put(187, 187, 194, 193, 1.0)
    roof(190, 176, 2, 10, 8, 0.10, 0.7, 1)

    # the pagoda: five storeys, each a little smaller, and its spire
    cx, y = 450, 262
    put(cx - 26, y - 4, cx + 27, y + 60, 0.10)
    put(cx - 26, y - 4, cx + 27, y - 3, 0.6)
    for i in range(5):
        half, eave = 18 - 1.6 * i, 37 - 3.2 * i
        body, tall = 14, 12
        put(cx - half, y - 4 - body, cx + half + 1, y - 4, 0.09)
        put(cx + half, y - 4 - body, cx + half + 1, y - 4, 0.66)
        for x0 in (-half + 3, -4, half - 9):  # a door and two windows
            put(cx + x0, y - 4 - body + 5, cx + x0 + 7 + (x0 == -4) * 2, y - 7, 1.0)
            put(cx + x0 + 3, y - 4 - body + 5, cx + x0 + 4, y - 7, 0.12)
        put(cx - half - 4, y - 6, cx + half + 5, y - 5, 0.5)  # the rail
        for x in range(int(cx - half - 4), int(cx + half + 5), 4):
            put(x, y - 8, x + 1, y - 5, 0.4)
        roof(cx, y - 4 - body - tall, half - 6, eave, tall, 0.12, 0.78, 3)
        y -= body + tall + 1
    top = y - 3
    put(cx, top - 40, cx + 1, top, 0.8)
    for k in range(9):
        put(cx - 3 + (k > 5), top - 8 - k * 3, cx + 4 - (k > 5), top - 7 - k * 3, 0.7)
    put(cx - 2, top - 38, cx + 3, top - 35, 0.75)
    return tone, alpha


# ---------------------------------------------------- hills and woods
def ring(x, w, seed, knots, octaves=3):
    """Noise along x that meets itself at w."""
    return fbm(x / w * knots, x * 0 + 0.5, seed, octaves, 0.5, knots)


def hills(w=1280, h=130):
    """Three rolling ridges, one behind the other, paler with distance."""
    tone, alpha = np.zeros((h, w)), np.zeros((h, w))
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    for i, (base, swing, knots, seed) in enumerate(((44, 44, 5, 61), (66, 36, 7, 67), (88, 30, 9, 71))):
        line = base + swing * (ring(xx, w, seed, knots) - 0.5) * 2
        depth = yy - line
        # folds running down the slope, and the light on their left sides
        fold = fbm(xx / w * knots * 6 + depth / 46, depth / 30, seed + 5, 3, 0.5, knots * 6)
        gy, gx = np.gradient(fold)
        light = np.clip(0.5 - gx * 15 + gy * 5, 0, 1)
        rise = np.gradient(line, axis=1)
        t = 0.62 - 0.2 * i + 0.26 * (light - 0.5) - 0.22 * np.clip(rise, -1, 1) + 0.05 * fbm(xx / w * 320, yy / 3, seed + 9, 2, 0.5, 320)
        t = t + 0.16 * np.exp(-depth / 5) + 0.16 * step(depth, 16, 60)
        on = depth > 0
        tone, alpha = np.where(on, t, tone), np.where(on, 1.0, alpha)
    return clamp(tone), alpha


def woods(w=1280, h=84):
    """The far shore: trees down to the water's edge."""
    p = Puffs(w, h, 101, crumple=0.5, grain=4)
    r = p.rng
    for base, size, z in ((30, 6.0, 0), (46, 7.5, 24), (64, 8.5, 48)):
        x = 0.0
        while x < w - 3:
            top = base + 24 * (ring(np.array([[x]]), w, 103 + base, 11)[0, 0] - 0.5)
            for k in range(3):
                p.heap(x + r.uniform(-4, 4), top + k * size * 0.9 + r.uniform(-2, 2), z + k * 5, size * r.uniform(0.65, 1.4), 1, 6)
            x += size * r.uniform(0.6, 1.0)
    t, a = p.shade((2, 5, 11), body=4, crease=0.3)
    yy = np.arange(h)[:, None]
    under = yy > 70
    return clamp(np.where(under, np.where(a > 0, t, 0.12) * 0.8, t)), np.where(under, 1.0, a)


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


def bank(w=1024, h=96):
    """The near shore: long grass, a few bushes, flowers here and there."""
    rng = np.random.default_rng(301)
    ink = Ink(w, h)
    line = lambda x: 46 + 7 * math.sin(x / w * 2 * math.pi * 2 + 0.6) + 4 * math.sin(x / w * 2 * math.pi * 5)
    ink.poly([(x, line(x)) for x in range(0, w + 1)] + [(w, h), (0, h)], 0.0)
    for x in np.arange(0, w, 0.7):
        clump = 0.5 + 0.5 * math.sin(x / w * 2 * math.pi * 17) * math.sin(x / w * 2 * math.pi * 7 + 1)
        y = line(x) + rng.uniform(-0.5, 12)
        hgt = rng.uniform(2.5, 8) * (0.7 + 1.1 * clump)
        bend = rng.uniform(-2.0, 3.0)
        near = y - line(x) < 4
        ink.line([(x, y + 1), (x + bend * 0.4, y - hgt * 0.6), (x + bend, y - hgt)], 0.6, rng.uniform(0.35, 0.8) if near else rng.uniform(0.08, 0.42))
    for _ in range(46):  # flowers, the brightest things on it
        x = rng.uniform(4, w - 4)
        y = line(x) + rng.uniform(-9, 5)
        ink.line([(x, y + 8), (x, y)], 0.5, 0.4)
        ink.disc(x, y, rng.uniform(0.9, 1.6), 1.0)
    t, a = ink.done()
    p = Puffs(w, h, 311, crumple=0.55, grain=4)
    for x, r in ((70, 12), (92, 16), (112, 10), (330, 9), (346, 12), (560, 11), (742, 15), (766, 11), (900, 9)):
        p.heap(x, line(x) + 2, 0, r, 2, 8)
    bt, ba = p.shade((2, 5, 10))
    return clamp(np.where(ba > 0, 0.02 + 0.62 * bt, t)), np.maximum(a, ba)


def old_tree(w=520, h=470):
    """An old tree leaning in from the right, in blossom: black limbs, and
    petals pale enough to stand off the night and the day alike."""
    rng = np.random.default_rng(77)
    limbs, tips = [], []

    def limb(x, y, ang, width, length, depth):
        """A crooked limb that forks as it thins; its ends carry blossom."""
        n = max(4, int(length / 7))
        pts = [(x, y, width)]
        for i in range(n):
            ang += rng.uniform(-0.26, 0.26) + (0.035 if math.cos(ang) < 0 else -0.035) * (1 if depth > 1 else -0.4)
            x += math.cos(ang) * length / n
            y -= math.sin(ang) * length / n
            pts.append((x, y, width * (1 - 0.42 * (i + 1) / n)))
            if depth < 5 and i > n * 0.35 and rng.random() < 0.34:
                side = rng.choice([-1, 1])
                limb(x, y, ang + side * rng.uniform(0.5, 1.0), pts[-1][2] * 0.55, length * rng.uniform(0.42, 0.66), depth + 1)
        limbs.append((depth, pts))
        if depth < 5 and width > 0.8:
            for side in (-1, 1):
                limb(x, y, ang + side * rng.uniform(0.22, 0.62), pts[-1][2] * 0.72, length * rng.uniform(0.6, 0.8), depth + 1)
        else:
            tips.append((x, y, depth))

    # the trunk goes up, thinks better of it, and leans out over the lake
    spine = [(460, 470, 36.0), (452, 424, 27.0), (443, 398, 20.5), (432, 370, 17.5), (416, 340, 15.5), (410, 306, 14.0), (418, 268, 12.4), (411, 232, 11.0), (384, 204, 9.2), (350, 188, 7.4)]
    limbs.append((0, spine))
    limb(350, 188, math.radians(168), 5.6, 92, 2)
    limb(384, 204, math.radians(118), 4.8, 78, 2)
    limb(412, 232, math.radians(44), 6.0, 60, 3)
    limb(414, 250, math.radians(12), 5.4, 64, 3)
    limb(420, 268, math.radians(20), 4.0, 62, 3)
    limb(410, 306, math.radians(160), 4.2, 78, 3)
    limb(350, 188, math.radians(214), 3.2, 66, 3)

    def blossom(seed, share, size, lo, hi):
        p = Puffs(w, h, seed, crumple=0.85, grain=4.5, wrap=False)
        r = p.rng
        for x, y, _ in tips:
            if r.random() < share:
                for _ in range(2):
                    p.heap(x + r.uniform(-7, 7), y + r.uniform(-6, 5), r.uniform(-6, 6), size * r.uniform(0.55, 1.25), 2, 6)
        t, a = p.shade((2, 5, 14), 0.45, body=5, crease=0.26)
        return lo + (hi - lo) * t, a

    ink = Ink(w, h)
    for depth, pts in sorted(limbs, key=lambda b: -b[0]):
        for (x0, y0, w0), (x1, y1, w1) in zip(pts, pts[1:]):
            ink.line([(x0, y0), (x1, y1)], (w0 + w1) / 2, 0.03)
            ink.disc(x1, y1, w1 / 2, 0.03)
        for (x0, y0, w0), (x1, y1, w1) in zip(pts, pts[1:]):  # light down one side
            if w0 > 1.1:
                ink.line([(x0 - w0 * 0.34, y0 - w0 * 0.1), (x1 - w1 * 0.34, y1 - w1 * 0.1)], max(0.5, w0 * 0.14), 0.62)
    # bark
    for i in range(170):
        k = rng.uniform(0, len(spine) - 1.01)
        (x0, y0, w0), (x1, y1, w1) = spine[int(k)], spine[int(k) + 1]
        f = k - int(k)
        x, y, ww = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f, w0 + (w1 - w0) * f
        o = rng.uniform(-0.4, 0.3) * ww
        ink.line([(x + o, y), (x + o + rng.uniform(-0.8, 0.8), y - rng.uniform(3, 8))], 0.5, 0.42 * (0.5 - o / ww))
    wood_t, wood_a = ink.done()

    back_t, back_a = blossom(501, 0.95, 10.5, 0.10, 0.56)
    front_t, front_a = blossom(507, 0.72, 8.0, 0.34, 1.0)
    # wood keeps to 0 to 0.4 and blossom to 0.5 to 1, so the page can colour
    # them apart
    tone = np.where(wood_a > 0.45, clamp(wood_t) * 0.55, 0.5 + 0.5 * clamp(back_t * 1.05))
    alpha = np.maximum(back_a, wood_a)
    tone = np.where(front_a > 0, 0.5 + 0.5 * clamp(front_t), tone)
    return clamp(tone), np.maximum(alpha, front_a)


# ------------------------------------------------- putting it together
LAYERS = [("far", far_clouds), ("heaps", heaps), ("hills", hills), ("woods", woods), ("town", town), ("tree", old_tree), ("bank", bank)]


def _one(name):
    return name, dict(LAYERS)[name]()


def draw_all(names):
    """The named layers drawn afresh, the rest as they were last time."""
    KEPT.mkdir(exist_ok=True)
    fresh = [n for n, _ in LAYERS if n in names or not names or not (KEPT / f"{n}.npz").exists()]
    with ProcessPoolExecutor(min(4, len(fresh))) as pool:
        for name, (t, a) in pool.map(_one, fresh):
            np.savez(KEPT / f"{name}.npz", t=t.astype(np.float32), a=a.astype(np.float32))
    kept = {n: np.load(KEPT / f"{n}.npz") for n, _ in LAYERS}
    return {n: (k["t"], k["a"]) for n, k in kept.items()}


# Where each layer lies in the atlas: x, y of its tone picture and of its
# alpha. js/scene.js keeps the same numbers.
ATLAS = (2048, 2048)
PLACE = {
    "heaps": ((2, 2), (2, 306)),
    "hills": ((2, 610), (2, 744)),
    "woods": ((2, 878), (2, 966)),
    "town": ((2, 1054), (906, 1054)),
    "far": ((2, 1388), (2, 1582)),
    "bank": ((2, 1776), (2, 1876)),
    "tree": ((1290, 2), (1290, 476)),
}
TILED = ("far", "heaps", "hills", "woods", "bank")  # these repeat sideways, so their margins do too


def pack(layers):
    sheet = np.zeros((ATLAS[1], ATLAS[0]))
    for name, (tone, alpha) in layers.items():
        h, w = alpha.shape
        # the tone runs on past the outline, so no dark fringe creeps in
        m = blur(alpha, 3) + 1e-4
        run = np.where(alpha > 0.6, tone, blur(tone * alpha, 3) / m)
        for (x, y), a in zip(PLACE[name], (run, alpha)):
            b = np.pad(a, ((2, 2), (2, 2)), mode="edge")
            if name in TILED:
                b[:, :2], b[:, -2:] = b[:, w : w + 2], b[:, 2:4]
            sheet[y - 2 : y + h + 2, x - 2 : x + w + 2] = b
    return Image.fromarray((clamp(sheet) * 255).astype(np.uint8), "L")


# --------------------------------- the set, the gate and the stone lantern
DAY = dict(
    ink="#131a38", blue="#3a5cb0", lit="#7598de", glint="#cfdefc", shade="#27417f", deep="#1a2c5c", bezel="#1d2542", rim="#39467a",
    metal="#dfe4f2", metal2="#ffffff", metal3="#97a1c2", glass="#0c1330", glow="#eaf2ff", key="#fdf3c0",
    gate="#1b2342", gate2="#3b4878", gate3="#0f152c", stone="#7e89ac", stone2="#b6bfd8", stone3="#565f82", flame="#fdf3c0",
)
NIGHT = dict(
    ink="#070b1c", blue="#2e4b9c", lit="#5f86d6", glint="#b4ccff", shade="#1d3269", deep="#121f47", bezel="#11172e", rim="#2a3560",
    metal="#aeb8d8", metal2="#e2e8fa", metal3="#66719a", glass="#0e1a44", glow="#f2f7ff", key="#fdf3c0",
    gate="#0b1027", gate2="#33427c", gate3="#050814", stone="#3f4a78", stone2="#7683b8", stone3="#232b50", flame="#fff6c4",
)


def pen(w, h, c):
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    return im, d, lambda x, y, ww, hh, k: d.rectangle([x, y, x + ww - 1, y + hh - 1], fill=c[k])


def stepped(R, x, y, w, h, cut, k):
    for j in range(h):
        n = cut[j] if j < len(cut) else cut[h - 1 - j] if h - 1 - j < len(cut) else 0
        R(x + n, y + j, w - 2 * n, 1, k)


def tv_set(c, w=112, h=106):
    """Kim TV, out on the shore. Its card says what a Japanese programme says
    when there is more to come: to be continued."""
    im, d, R = pen(w, h, c)
    for a, b in (((52, 27), (26, 3)), ((59, 27), (82, 1))):  # the ears
        d.line([a, b], fill=c["metal3"])
        d.line([(a[0] - 1, a[1]), (b[0] - 1, b[1])], fill=c["metal"])
        R(b[0] - 2, b[1] - 1, 3, 3, "ink"), R(b[0] - 1, b[1], 1, 1, "metal2")
    stepped(R, 42, 25, 28, 7, [2, 1], "ink"), stepped(R, 43, 26, 26, 5, [1], "bezel")
    for x in (14, 86):
        R(x, 96, 11, 9, "ink"), R(x + 1, 97, 9, 7, "rim")
    stepped(R, 1, 30, 110, 69, [3, 2, 1, 1], "ink"), stepped(R, 2, 31, 108, 67, [2, 1, 1], "blue")
    R(5, 32, 102, 2, "lit"), R(8, 32, 16, 1, "glint"), R(3, 35, 1, 58, "lit"), R(108, 35, 1, 58, "shade")
    R(4, 93, 104, 4, "shade"), R(6, 96, 100, 1, "deep")
    stepped(R, 6, 34, 82, 60, [2, 1], "ink"), stepped(R, 7, 35, 80, 58, [2, 1], "bezel"), R(9, 37, 76, 54, "rim")
    # the card, a little brighter in the middle
    stepped(R, 11, 39, 72, 50, [3, 1, 1], "glass")
    face = ImageFont.truetype(str(KANA), 16)
    mask = Image.new("1", (60, 18), 0)
    for i, ch in enumerate("\u3064\u3065\u304f"):
        ImageDraw.Draw(mask).text((i * 20, 0), ch, font=face, fill=1)
    box = mask.getbbox()
    mask = mask.crop(box)
    x0, y0 = 47 - mask.width // 2, 62 - mask.height // 2
    for y in range(mask.height):
        for x in range(mask.width):
            if mask.getpixel((x, y)):  # two dots thick, so it reads across the lake
                for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
                    im.putpixel((x0 + x + dx, y0 + y + dy), ImageColor(c["glow"]))
    R(33, 76, 28, 1, "lit"), R(39, 79, 16, 1, "shade")
    for y in range(40, 88, 2):  # scanlines
        for x in range(12, 82):
            p = im.getpixel((x, y))
            im.putpixel((x, y), tuple(int(v * 0.86) for v in p[:3]) + (255,))
    # the panel: two knobs, the grille in waves, the key
    R(90, 35, 15, 58, "shade"), R(90, 35, 1, 58, "deep")
    for cy in (43, 56):
        d.ellipse([92, cy - 5, 102, cy + 5], fill=c["ink"]), d.ellipse([93, cy - 4, 101, cy + 4], fill=c["metal"])
        R(95, cy - 3, 3, 1, "metal2"), R(97, cy - 2, 2, 2, "ink")
    waves(lambda x, y, k: im.putpixel((92 + x, 65 + y), ImageColor(c[k])), 11, 18, "deep", "blue")
    R(92, 86, 11, 5, "ink"), R(93, 87, 9, 3, "rim"), R(97, 88, 2, 1, "key")
    return im


def ImageColor(h):
    return tuple(int(h[i : i + 2], 16) for i in (1, 3, 5)) + (255,)


def waves(put, w, h, line, fill):
    """Overlapping waves, the old pattern for calm water."""
    for y in range(h):
        for x in range(w):
            put(x, y, fill)
    for row in range(h // 3 + 2):
        off = 0 if row % 2 else -3
        for k in range(w // 6 + 2):
            cx, cy = off + k * 6 + 2.5, row * 3 + 2
            for y in range(row * 3 - 1, row * 3 + 3):
                for x in range(int(cx) - 3, int(cx) + 5):
                    if 0 <= x < w and 0 <= y < h:
                        dist = math.hypot(x - cx, y - cy)
                        if dist < 3.4 and y <= cy:
                            put(x, y, line if dist > 2.3 or dist < 1 else fill)


def gate(c, w=150, h=122):
    """The gate in the water: two leaning posts, a tie beam, and the lintel
    whose ends turn up."""
    im, d, R = pen(w, h, c)
    for s, x in ((1, 33), (-1, 117)):
        d.polygon([(x - 6 + s * 3, 26), (x + 6 + s * 3, 26), (x + 7, h), (x - 7, h)], fill=c["gate"])
        d.line([(x + 5 + s * 3, 26), (x + 6, h)], fill=c["gate2"], width=2)
        R(x - 9, h - 14, 19, 14, "gate3"), R(x - 9, h - 14, 19, 1, "gate2")
        R(x - 7 + s * 3, 24, 15, 4, "gate3")
    R(14, 46, 122, 9, "gate"), R(14, 46, 122, 1, "gate2"), R(14, 54, 122, 1, "gate3")  # the tie beam
    for x in (24, 122):
        R(x, 44, 4, 13, "gate3")
    R(68, 25, 14, 22, "gate"), R(70, 27, 10, 18, "gate2"), R(71, 28, 8, 16, "gate3")  # the tablet
    for x in range(0, w):  # the two lintels, rising to the ends
        e = abs(x - 74.5) / 75
        up = round(9 * e**2.6)
        R(x, 13 - up, 1, 7, "gate"), R(x, 13 - up, 1, 1, "gate2")
        if 8 <= x < w - 8:
            R(x, 20 - up, 1, 6, "gate3"), R(x, 25 - up, 1, 1, "gate2")
    return im


def lantern(c, w=36, h=62):
    """A stone lantern, lit."""
    im, d, R = pen(w, h, c)
    R(16, 1, 4, 4, "stone2"), R(15, 5, 6, 3, "stone")
    for k in range(8):  # its roof
        half = 5 + round(11 * (k / 7) ** 1.6)
        R(18 - half, 8 + k, 2 * half, 1, "stone" if k % 3 else "stone3")
        R(18 + half - 1, 8 + k, 1, 1, "stone2")
    R(1, 14, 3, 1, "stone2"), R(32, 14, 3, 1, "stone2"), R(2, 16, 32, 2, "stone3")
    R(9, 18, 18, 14, "stone"), R(26, 18, 1, 14, "stone2"), R(12, 20, 12, 10, "flame"), R(17, 20, 2, 10, "stone3"), R(12, 24, 12, 1, "stone3")
    R(5, 32, 26, 4, "stone"), R(5, 32, 26, 1, "stone2"), R(8, 36, 20, 2, "stone3")
    R(13, 38, 10, 17, "stone"), R(21, 38, 2, 17, "stone2"), R(12, 45, 12, 2, "stone3")
    R(7, 55, 22, 7, "stone"), R(7, 55, 22, 1, "stone2")
    return im


SPRITES = {"tv": (tv_set, (2, 2), (118, 2)), "gate": (gate, (2, 112), (156, 112)), "lantern": (lantern, (236, 2), (276, 2))}


def sprites():
    sheet = Image.new("RGBA", (512, 256), (0, 0, 0, 0))
    for draw, *places in SPRITES.values():
        for at, colours in zip(places, (DAY, NIGHT)):
            sheet.paste(draw(colours), at)
    return sheet


# ------------------------------------- behind the set: a moon and a branch
def behind(night, w=236, h=190):
    """The disc behind the set, and a cherry branch across it from the right.
    The branch comes down from the top of the picture, which is above the top
    of the page. The blossom is nearly white, as it is on the tree."""
    rng = np.random.default_rng(19)
    im = np.zeros((h, w, 4), np.uint8)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    bay = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]])[yy.astype(int) % 4, xx.astype(int) % 4] / 16
    pal = lambda *cs: np.array([[int(c[i : i + 2], 16) for i in (1, 3, 5)] for c in cs])
    cx, cy, R = 100, 116, 62
    d = np.hypot(xx - cx, yy - cy)
    if night:
        disc = pal("#a3b4e2", "#bccaee", "#d6e0f8", "#eef2fd")
        seas = fbm(xx / 17 + 3, yy / 17 + 8, 41, 5, 0.62)
        lum = 0.92 - 0.34 * step(seas, 0.44, 0.62) - 0.30 * step(d / R, 0.55, 1.0)
    else:
        disc = pal("#f3f6fe", "#e6edfc", "#d7e2fa", "#c6d6f7")
        lum = 0.95 - 0.95 * clamp((yy - (cy - R)) / (2 * R))
    k = np.clip(np.floor(clamp(lum) * (len(disc) - 1) + bay), 0, len(disc) - 1).astype(int)
    on = d < R
    im[on, :3], im[on, 3] = disc[k][on], 255

    # the branch: it comes in at the top right, and thinks about going down
    limbs, tips = [], []

    def limb(x, y, ang, width, length, depth):
        n = max(4, int(length / 5))
        pts = [(x, y, width)]
        for i in range(n):
            ang += rng.uniform(-0.3, 0.3)
            x, y = x + math.cos(ang) * length / n, y - math.sin(ang) * length / n
            pts.append((x, y, width * (1 - 0.45 * (i + 1) / n)))
            if depth < 3 and i > 1 and rng.random() < 0.42:
                limb(x, y, ang + rng.choice([-1, 1]) * rng.uniform(0.5, 1.0), pts[-1][2] * 0.6, length * rng.uniform(0.34, 0.55), depth + 1)
        limbs.append(pts)
        tips.append((x, y, depth))

    limb(214, -6, math.radians(232), 6.0, 62, 1)
    limb(178, 44, math.radians(190), 4.2, 84, 1)
    limb(182, 38, math.radians(214), 3.0, 46, 2)
    limb(203, 12, math.radians(278), 3.2, 70, 1)
    ink = Ink(w, h)
    for pts in limbs:
        for (x0, y0, w0), (x1, y1, w1) in zip(pts, pts[1:]):
            ink.line([(x0, y0), (x1, y1)], max(0.9, (w0 + w1) / 2), 0.0)
        for (x0, y0, w0), (x1, y1, w1) in zip(pts, pts[1:]):
            if w0 > 2:
                ink.line([(x0, y0 - w0 * 0.3), (x1, y1 - w1 * 0.3)], 0.8, 1.0)
    t, a = ink.done()
    wood = pal("#1b2750", "#4d609c") if night else pal("#161d3c", "#5a6a9c")
    m = a > 0.45
    im[m, :3], im[m, 3] = wood[(t > 0.5).astype(int)][m], 255
    p = Puffs(w, h, 23, crumple=0.8, grain=3.6, wrap=False)
    for x, y, depth in tips:
        for _ in range(2):
            p.heap(x + rng.uniform(-6, 6), y + rng.uniform(-4, 4), rng.uniform(-4, 4), rng.uniform(1.8, 3.6), 1, 5)
    for pts in limbs:
        for x, y, _ in pts[2::3]:
            if rng.random() < 0.34:
                p.heap(x + rng.uniform(-3, 3), y + rng.uniform(-3, 3), 0, rng.uniform(1.4, 2.8), 1, 4)
    t, a = p.shade((2, 4), 0.45, crease=0.3)
    blossom = pal("#5a68a4", "#8f9bcb", "#cbc6de", "#efe2eb", "#ffffff") if night else pal("#8492c4", "#b3b9dd", "#dfcddd", "#f6e4ec", "#ffffff")
    k = np.clip(np.floor(clamp(t * 1.25) * (len(blossom) - 1) + bay * 0.8), 0, len(blossom) - 1).astype(int)
    m = a > 0.5
    im[m, :3], im[m, 3] = blossom[k][m], 255
    return Image.fromarray(im, "RGBA")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, night in (("moon-day", False), ("moon-night", True)):
        behind(night).save(TV / f"{name}.webp", "WEBP", lossless=True, exact=True, method=6)
    sprites().save(OUT / "sprites.webp", "WEBP", lossless=True, exact=True, method=6)
    pack(draw_all(sys.argv[1:])).save(OUT / "atlas.webp", "WEBP", quality=82, method=6)
    for f in (OUT / "atlas.webp", OUT / "sprites.webp", TV / "moon-day.webp", TV / "moon-night.webp"):
        print(f.relative_to(ROOT).as_posix(), f.stat().st_size // 1024, "KB")
