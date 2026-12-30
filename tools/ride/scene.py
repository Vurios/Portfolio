"""Draw the parts of the Kim Line's country, for the pictures at the top and
the foot of the page.

Two files come out, and js/ride.js puts them together in the browser:

  assets/ride/atlas.webp    grey layers (clouds, hills, woods, the city, the
                            old tree, the bank). Each is a tone picture, how
                            much light falls on it from 0 to 1, and an alpha.
                            The page gives them their colours, one set for
                            each time of day.
  assets/ride/sprites.webp  the train and the last station in their own
                            colours, once by day and once by night.

One pixel here is one dot on a desktop page.

    python -I tools/ride/scene.py              every layer
    python -I tools/ride/scene.py hills tree   these again, the rest kept

Needs Pillow and NumPy.
"""
import math
import sys
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent.parent
OUT = ROOT / "assets" / "ride"
KEPT = Path(tempfile.gettempdir()) / "kim-line"  # finished layers, between runs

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


# ---------------------------------------------------------------- city
def city(w=900, h=330):
    """Three rows of towers against the moon. Their feet are lost in cloud.
    Faces are 0 to 0.6; a lit window is 1, which the page can tell apart."""
    tone, alpha = np.zeros((h, w)), np.zeros((h, w))

    def box(x, y, bw, face, edge):
        x0, x1 = max(0, x), min(w, x + bw)
        if x1 <= x0:
            return
        tone[y:, x0:x1] = face
        alpha[y:, x0:x1] = 1
        side = max(2, bw // 5)  # the side the moon catches
        tone[y:, x0 : min(x1, x0 + side)] = edge * 0.62
        tone[y:, x0 : x0 + 1] = edge
        tone[y : y + 1, x0:x1] = edge

    def tower(r, x, y, bw, face, edge, rate):
        box(x, y, bw, face, edge)
        kind = r.integers(0, 7)
        cx = x + bw // 2
        if kind == 0 and bw > 16:  # setbacks
            box(x + 3, y - 9, bw - 6, face, edge)
            box(x + 6, y - 17, bw - 12, face, edge)
            box(cx, y - 34, 1, edge, edge)
        elif kind == 1:  # a mast on the roof
            box(cx - 3, y - 4, 7, face, edge)
            box(cx, y - 24, 1, edge, edge)
        elif kind == 2:  # a slanted crown
            for i in range(bw):
                top = max(0, y - (bw - i) // 2)
                if 0 <= x + i < w:
                    tone[top:y, x + i] = edge if i == 0 else face
                    tone[top, x + i] = edge
                    alpha[top:y, x + i] = 1
        elif kind == 3 and bw > 12:  # a water tank
            box(x + 3, y - 8, 8, face, edge)
            box(x + 4, y - 10, 6, face, edge)
        elif kind == 4 and bw > 14:  # a spire
            for i in range(0, 22):
                k = max(1, int((bw * 0.32) * (1 - i / 22) ** 1.6))
                box(cx - k, y - i, 2 * k, face, edge)
            box(cx, y - 36, 1, edge, edge)
        # windows: 2 x 2 in a 4 x 5 grid; some storeys dark, some all lit
        side = max(2, bw // 5) + 2
        for wy in range(y + 5, h - 40, 5):
            storey = r.random()
            for wx in range(x + side, x + bw - 3, 4):
                if 0 <= wx < w - 2:
                    on = r.random() < (0.9 if storey > 0.94 else 0.0 if storey < 0.18 else rate)
                    tone[wy : wy + 2, wx : wx + 2] = 1.0 if on else face * 0.35

    r = np.random.default_rng(12)

    def row(y_mid, y_swing, bw, face, edge, rate, gap, keep):
        x = -8
        while x < w:
            b = int(r.integers(*bw))
            d = abs(x + b / 2 - w / 2) / (w / 2)
            y = int(y_mid + y_swing * d**1.4 + r.uniform(-1, 1) * keep)
            tower(r, x, max(48, y), b, face, edge, rate)
            x += b + int(r.integers(*gap))

    row(176, 60, (14, 26), 0.20, 0.42, 0.10, (0, 5), 22)
    row(206, 62, (18, 34), 0.10, 0.62, 0.26, (3, 16), 30)
    # the three that stand up against the moon
    for x, y, b in ((388, 92, 30), (496, 124, 26), (346, 150, 24), (540, 156, 30)):
        tower(np.random.default_rng(x), x, y, b, 0.06, 0.78, 0.30)
    row(250, 44, (22, 40), 0.03, 0.70, 0.30, (6, 30), 20)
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
LAYERS = [("far", far_clouds), ("heaps", heaps), ("hills", hills), ("woods", woods), ("city", city), ("tree", old_tree), ("bank", bank)]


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
# alpha. js/ride.js keeps the same numbers.
ATLAS = (2048, 2048)
PLACE = {
    "heaps": ((2, 2), (2, 306)),
    "hills": ((2, 610), (2, 744)),
    "woods": ((2, 878), (2, 966)),
    "city": ((2, 1054), (906, 1054)),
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


# ------------------------------------- the train and the last station
DAY = dict(
    line="#161a33", body="#fcfbfa", shade="#d8dcea", glow="#ffffff", band="#2c4cb4", band2="#e07ab4", roof="#8c98bb", roof2="#b9c3dc",
    under="#2a3050", under2="#555f86", glass="#37508e", glass2="#a4c4f0", seat="#253566", door="#eff1f8", lamp="#fffbe0",
    wood="#9a7f9a", wood2="#7c627f", wood3="#c3adc4", post="#4c3f5c", wall="#f4f1f6", wall2="#d8cfe0", tile="#414f8c", tile2="#6677b6", tile3="#2b3568",
    sign="#ffffff", ink="#10131f", blossom="#ec94c0", light="#fff8d8",
)
NIGHT = dict(
    line="#0a0e1c", body="#b9c2dc", shade="#8791b8", glow="#e3e9fb", band="#6d8cf0", band2="#e58fc8", roof="#3a4670", roof2="#5a6a9c",
    under="#10152a", under2="#2a3354", glass="#fbf3a6", glass2="#fffde0", seat="#9a86a8", door="#a3aed0", lamp="#ffffff",
    wood="#4b3f6b", wood2="#352c50", wood3="#75659a", post="#241d3a", wall="#6c6796", wall2="#4d4974", tile="#28305c", tile2="#48548c", tile3="#1a2044",
    sign="#eef0ff", ink="#10142a", blossom="#e58fc8", light="#fdf7b0",
)


def train(c, w=640, h=60):
    """Three cars, drawn at the size they have at the last station."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    R = lambda x, y, ww, hh, k: d.rectangle([x, y, x + ww - 1, y + hh - 1], fill=c[k])
    L, top, floor = 208, 12, 46
    for i in range(3):
        x = 4 + i * (L + 4)
        front = i == 2
        nose = 26 if front else 0
        if i:
            R(x - 5, top + 8, 6, floor - top - 8, "under")  # the gangway
        # the body
        if front:
            d.polygon([(x, top), (x + L - nose, top), (x + L - 9, top + 9), (x + L - 1, top + 24), (x + L - 1, floor), (x, floor)], fill=c["body"], outline=c["line"])
        else:
            d.rectangle([x, top, x + L - 1, floor], fill=c["body"], outline=c["line"])
        R(x + 1, top + 1, L - nose - 2, 2, "glow")
        R(x + 1, floor - 14, L - 2, 9, "band")
        R(x + 1, floor - 14, L - 2, 2, "glow" if c is DAY else "body")
        R(x + 1, floor - 6, L - 2, 2, "band2")
        R(x + 1, floor - 4, L - 2, 4, "shade")
        # roof and its boxes
        R(x + 3, top - 3, L - nose - 8, 3, "roof")
        R(x + 3, top - 3, L - nose - 8, 1, "roof2")
        for bx, bw in ((26, 34), (92, 34), (142, 22)):
            R(x + bx, top - 7, bw, 4, "roof")
            R(x + bx, top - 7, bw, 1, "roof2")
        if i == 1:  # the pantograph
            d.line([(x + 74, top - 4), (x + 82, top - 10), (x + 74, top - 12)], fill=c["line"])
            R(x + 66, top - 12, 18, 1, "line")
        # windows between two pairs of doors
        for wx, ww in ((10, 24), (62, 26), (92, 26), (146, 24)) if not front else ((10, 24), (62, 26), (92, 26)):
            R(x + wx - 1, top + 6, ww + 2, 14, "line")
            R(x + wx, top + 7, ww, 12, "glass")
            R(x + wx, top + 7, ww, 3, "glass2")
            d.line([(x + wx + 4, top + 18), (x + wx + 13, top + 9)], fill=c["glass2"])
            R(x + wx, top + 16, ww, 3, "seat")
            R(x + wx + ww // 2, top + 7, 1, 12, "line")
        for dx in (40, 124):
            R(x + dx, top + 4, 16, floor - top - 4, "line")
            R(x + dx + 1, top + 5, 7, floor - top - 6, "door")
            R(x + dx + 8, top + 5, 7, floor - top - 6, "door")
            for k in (2, 9):
                R(x + dx + k, top + 7, 5, 12, "glass")
                R(x + dx + k, top + 7, 5, 3, "glass2")
            R(x + dx + 1, floor - 14, 14, 9, "band")
        if front:  # the driver's window and the lights
            d.polygon([(x + 150, top + 6), (x + L - nose + 2, top + 6), (x + L - 6, top + 20), (x + 150, top + 20)], fill=c["line"])
            d.polygon([(x + 152, top + 7), (x + L - nose + 1, top + 7), (x + L - 9, top + 19), (x + 152, top + 19)], fill=c["glass"])
            d.line([(x + 156, top + 18), (x + 166, top + 8)], fill=c["glass2"])
            R(x + L - 8, floor - 11, 6, 4, "line")
            R(x + L - 7, floor - 10, 5, 2, "lamp")
        else:
            R(x + 178, top + 9, 20, 7, "line")  # where it is going
            for k in range(0, 16, 3):
                R(x + 180 + k, top + 12, 2, 1, "light")
        # wheels
        R(x + 6, floor + 1, L - 14, 3, "under")
        for bx in (22, 158):
            R(x + bx, floor + 2, 30, 6, "under")
            R(x + bx, floor + 3, 30, 1, "under2")
            for k in (3, 19):
                d.ellipse([x + bx + k, floor + 3, x + bx + k + 8, floor + 11], fill=c["line"], outline=c["under2"])
    return im


def station(c, w=430, h=190):
    """The last stop: a wooden platform out over the water, a shelter with
    its light on, a bench, a lamp, and a sign with nothing after it."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    R = lambda x, y, ww, hh, k: d.rectangle([x, y, x + ww - 1, y + hh - 1], fill=c[k])
    deck = 142
    for x in range(8, 404, 44):  # piles
        R(x, deck + 6, 7, h - deck, "post")
        R(x, deck + 6, 2, h - deck, "wood2")
    d.line([(8, deck + 30), (404, deck + 30)], fill=c["post"], width=3)
    R(0, deck, 414, 8, "wood")
    R(0, deck, 414, 2, "wood3")
    R(0, deck + 7, 414, 2, "wood2")
    for x in range(6, 414, 12):
        R(x, deck + 2, 1, 5, "wood2")
    # the shelter: a wall with a window, a tiled roof, two posts at the front
    R(44, 82, 112, deck - 82, "wall2")
    R(44, 82, 112, 4, "post")
    for x in range(44, 156, 14):
        R(x, 86, 1, deck - 86, "wall")
    R(44, 122, 112, deck - 122, "wood2")
    R(44, 122, 112, 1, "wood3")
    R(64, 94, 38, 24, "post")
    R(66, 96, 34, 20, "glass" if c is NIGHT else "glass2")
    R(66, 96, 34, 5, "glass2" if c is NIGHT else "glow")
    R(82, 96, 2, 20, "post")
    R(66, 105, 34, 1, "post")
    R(118, 92, 24, deck - 92, "post")
    R(120, 94, 20, deck - 94, "wood")
    R(123, 98, 14, 16, "glass" if c is NIGHT else "glass2")
    R(135, 120, 2, 3, "light")
    for x in (36, 160):
        R(x, 76, 4, deck - 76, "post")
        R(x, 76, 1, deck - 76, "wood3")
    d.polygon([(20, 78), (46, 50), (156, 50), (182, 78)], fill=c["tile"])
    for k in range(4):  # courses of tiles
        y = 56 + k * 6
        a = 46 - (y - 50) * 26 / 28
        R(int(a), y, int(202 - 2 * a), 1, "tile3")
    for i in range(19):
        x0 = 46 + i * 6.1
        d.line([(x0, 51), (20 + i * 9.0, 77)], fill=c["tile2"] if i < 9 else c["tile3"])
    R(44, 48, 114, 4, "tile3")
    R(44, 48, 114, 1, "tile2")
    R(18, 77, 166, 3, "post")
    R(18, 77, 166, 1, "tile2")
    R(96, 80, 1, 6, "post")  # the lamp under the eaves
    R(92, 86, 9, 3, "light")
    # a bench
    R(176, 126, 44, 3, "wood3")
    R(176, 129, 44, 1, "wood2")
    R(176, 114, 44, 3, "wood")
    R(176, 119, 44, 2, "wood")
    for x in (180, 214):
        R(x, 114, 2, deck - 114, "post")
    # the name board: a band in the line's colour that stops at a square
    R(246, 98, 3, deck - 98, "post")
    R(305, 98, 3, deck - 98, "post")
    R(238, 84, 78, 32, "post")
    R(240, 86, 74, 28, "sign")
    R(240, 103, 74, 5, "band")
    R(272, 101, 9, 9, "ink")
    R(274, 103, 5, 5, "sign")
    for x, ww in ((256, 6), (264, 10), (276, 4), (282, 12)):
        R(x, 91, ww, 5, "ink")
    # a street lamp, and one more at the end
    for x in (228, 372):
        R(x, 62, 3, deck - 62, "post")
        R(x, 62, 1, deck - 62, "wood3")
        d.line([(x + 1, 62), (x + 6, 56), (x + 14, 56)], fill=c["post"], width=2)
        R(x + 10, 57, 9, 3, "post")
        R(x + 11, 60, 7, 2, "light")
    # a rail along the far end
    for x in range(330, 412, 16):
        R(x, 124, 2, deck - 124, "post")
    R(328, 123, 86, 2, "wood3")
    R(328, 131, 86, 1, "wood")
    return im


def far_train(c):
    """The train as it is out on the viaduct, half the size."""
    im = train(c)
    a = im.getchannel("A").resize((320, 30), Image.BOX).point(lambda v: 255 if v > 110 else 0)
    solid = Image.new("RGBA", im.size, c["line"])
    solid.alpha_composite(im)
    small = solid.convert("RGB").resize((320, 30), Image.BOX).filter(ImageFilter.UnsharpMask(radius=1, percent=90, threshold=0)).convert("RGBA")
    small.putalpha(a)
    return small


SPRITES = {"train": (train, (2, 2), (2, 66)), "station": (station, (2, 130), (436, 130)), "far_train": (far_train, (646, 2), (646, 36))}


def sprites():
    sheet = Image.new("RGBA", (1024, 512), (0, 0, 0, 0))
    for draw, *places in SPRITES.values():
        for at, colours in zip(places, (DAY, NIGHT)):
            sheet.paste(draw(colours), at)
    return sheet


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    sprites().save(OUT / "sprites.webp", "WEBP", lossless=True, exact=True, method=6)
    pack(draw_all(sys.argv[1:])).save(OUT / "atlas.webp", "WEBP", quality=82, method=6)
    for f in ("atlas.webp", "sprites.webp"):
        print("assets/ride/" + f, (OUT / f).stat().st_size // 1024, "KB")
