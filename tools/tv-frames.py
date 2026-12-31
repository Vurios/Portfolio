"""Draw the pixel frames for Kim TV, the television in the hero.

The screen is 96 x 72 (4:3). The page lays its lower third over rows 54 to
66, so each picture is composed for the 54 rows above it.

  channel 01   Kim at the anchor desk of a late-night show: the studio
               window behind, with the city at night in it, the moon and a
               pagoda, the sign that says the show is on air, a monitor on the desk with code on it and a small
               trophy at the end of the desk (kim.png, and kim-blink.png).
               This channel has twice the density, 192 x 144: the set is
               drawn in 2 x 2 dots like every other channel, and Kim, from
               assets/profile/kim.png, in single ones. At 96 x 72 Kim's
               face had 25 dots across and no way to look like Kim; at
               twice that, the photo shrunk into a palette of 32 colours
               is Kim, and still pixel art
  channels 02+ a title card for each project, 96 x 72, cut from its real
               pictures and centred in the picture above the lower third

The page draws a little on top: the cursor on the monitor, the light on
the pagoda's spire, and now and then a glint on the trophy (js/pixel.js).
Run from the repository root:

    python -I tools/tv-frames.py

Needs Pillow.
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets" / "tv"
W, H = 96, 72
VISIBLE = 54  # rows above the lower third

# Channel 01 has DENSITY dots to a screen pixel. Kim: photo px -> dots,
# and where the photo's top-left lands, in dots (the face is centred on
# column 48 of the screen)
DENSITY = 2
KIM_SCALE = 0.26
KIM_AT = (32, 2)
KIM_COLOURS = 32
# the photo's eyes (photo px), to shut them for the blink
EYES = [(176, 160, 222, 182), (259, 160, 309, 182)]

# What the page draws on top (js/pixel.js keeps the same numbers)
CURSOR = (11, 47, 1, 3)  # after the closing brace on the desk monitor
MAST = (82, 12)  # the light on top of the pagoda
GLINT = (82, 43)  # where the trophy's rim catches the light


# ------------------------------------------------------------- drawing
def rgb(h):
    h = h.lstrip("#")
    return (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16), 255)


BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]


def bayer(x, y):
    return BAYER[(y & 3) * 4 + (x & 3)] / 16


class Canvas:
    """A picture drawn in screen pixels, each `scale` x `scale` dots."""

    def __init__(self, w, h, fill, scale=1):
        self.im = Image.new("RGBA", (w * scale, h * scale), rgb(fill))
        self.px = self.im.load()
        self.w, self.h, self.s = w, h, scale

    def dots(self, x, y):
        s = self.s
        return [(xx, yy) for yy in range(y * s, y * s + s) for xx in range(x * s, x * s + s)]

    def set(self, x, y, c):
        if 0 <= x < self.w and 0 <= y < self.h:
            c = rgb(c) if isinstance(c, str) else c
            for d in self.dots(x, y):
                self.px[d] = c

    def lift(self, x, y, amount):
        """Lighten a pixel by (r, g, b)."""
        for d in self.dots(x, y):
            r, g, b, a = self.px[d]
            self.px[d] = (min(255, r + amount[0]), min(255, g + amount[1]), min(255, b + amount[2]), a)

    def rect(self, x, y, w, h, c):
        for yy in range(y, y + h):
            for xx in range(x, x + w):
                self.set(xx, yy, c)

    def sprite(self, x, y, rows, palette):
        for j, row in enumerate(rows):
            for i, ch in enumerate(row):
                if ch in palette:
                    self.set(x + i, y + j, palette[ch])

    def text(self, x, y, s, c):
        for ch in s:
            glyph = FONT[ch]
            self.sprite(x, y, glyph, {"#": c})
            x += len(glyph[0]) + 1


FONT = {
    "O": ["###", "#.#", "#.#", "#.#", "###"],
    "N": ["#..#", "##.#", "#.##", "#..#", "#..#"],
    "A": [".#.", "#.#", "###", "#.#", "#.#"],
    "I": ["###", ".#.", ".#.", ".#.", "###"],
    "R": ["##.", "#.#", "##.", "#.#", "#.#"],
    " ": ["..", "..", "..", "..", ".."],
    # for DevTayo's address
    "D": ["##.", "#.#", "#.#", "#.#", "##."],
    "E": ["###", "#..", "##.", "#..", "###"],
    "V": ["#.#", "#.#", "#.#", "#.#", ".#."],
    "T": ["###", ".#.", ".#.", ".#.", ".#."],
    "Y": ["#.#", "#.#", ".#.", ".#.", ".#."],
    "P": ["##.", "#.#", "##.", "#..", "#.."],
    "G": [".##", "#..", "#.#", "#.#", ".##"],
    "S": [".##", "#..", ".#.", "..#", "##."],
    ".": [".", ".", ".", ".", "#"],
    # for the projects' lines
    "M": ["#.#", "###", "###", "#.#", "#.#"],
    "C": [".##", "#..", "#..", "#..", ".##"],
    "H": ["#.#", "#.#", "###", "#.#", "#.#"],
    "B": ["##.", "#.#", "##.", "#.#", "##."],
    "K": ["#.#", "#.#", "##.", "#.#", "#.#"],
    "L": ["#..", "#..", "#..", "#..", "###"],
    # for Bicol University, on the library's channel
    "U": ["#.#", "#.#", "#.#", "#.#", "###"],
    # for Pieces of Home's address, on its cover (tools/covers.py)
    "F": ["###", "#..", "##.", "#..", "#.."],
}


def vgrad(c, x0, y0, x1, y1, stops):
    """A vertical gradient through (row, colour) stops, dithered between them."""
    for y in range(y0, y1):
        i = max(k for k in range(len(stops)) if stops[k][0] <= y or k == 0)
        if i + 1 < len(stops):
            (ya, ca), (yb, cb) = stops[i], stops[i + 1]
            t = (y - ya) / max(1, yb - ya)
        else:
            ca = cb = stops[i][1]
            t = 0
        for x in range(x0, x1):
            c.set(x, y, cb if t > bayer(x, y) else ca)


def lift(c, x, y, amount):
    c.lift(x, y, amount)


# ---------------------------------------------------------- the studio
GLASS = (3, 6, 93, 46)  # the window behind the desk: x0, y0, x1, y1
MULLIONS = (23, 72)


def studio(scale=1):
    c = Canvas(W, H, "#181216", scale)
    x0, y0, x1, y1 = GLASS

    # the wall around the window, darker towards the floor
    vgrad(c, 0, 0, W, H, [(0, "#110d0f"), (30, "#181216"), (46, "#271e23"), (54, "#352930")])

    # the night through the window: near black overhead, the city's glow low
    vgrad(c, x0, y0, x1, y1, [
        (y0, "#130d11"), (13, "#21171d"), (21, "#30232b"),
        (28, "#43313c"), (34, "#594451"), (40, "#725d6a"), (y1, "#9a7585"),
    ])
    # a softer pool of light behind Kim's head, so the hair stands off it
    for y in range(y0, y1):
        for x in range(x0, x1):
            d = ((x - 48) / 24) ** 2 + ((y - 22) / 20) ** 2
            if d < 1 and (1 - d) * 0.9 > bayer(x, y):
                lift(c, x, y, (18, 13, 16))
    rnd = random.Random(7)
    for _ in range(26):
        sx, sy = rnd.randrange(x0, x1), rnd.randrange(y0, 24)
        c.set(sx, sy, rnd.choice(["#bf8ea3", "#d9b8c6", "#ffffff", "#9d6f83"]))

    # the city: a far row of towers, a near row with lit windows, a mast
    def towers(seed, top, bottom, body, lit, rate, wmin, wmax):
        r = random.Random(seed)
        x = x0
        while x < x1:
            w = r.randint(wmin, wmax)
            h_top = r.randint(top, bottom)
            for yy in range(h_top, y1):
                for xx in range(x, min(x + w, x1)):
                    c.set(xx, yy, body)
            if r.random() < 0.35 and w >= 5:  # a stepped roof
                c.rect(x + 1, h_top - 2, w - 2, 2, body)
            for yy in range(h_top + 2, y1 - 1, 2):
                for xx in range(x + 1, min(x + w - 1, x1), 2):
                    if r.random() < rate:
                        c.set(xx, yy, r.choice(lit))
            x += w + r.choice([0, 0, 1])

    # the moon, with the pagoda in front of it
    px, py = 82, 20
    for y in range(py - 9, py + 10):
        for x in range(px - 9, px + 10):
            d = math.hypot(x - px, y - py)
            if d < 8.6 and x < x1:
                c.set(x, y, "#faf3f6" if (1.1 - d / 9) > bayer(x, y) else "#e8d5dd")
    towers(3, 27, 35, "#382932", ["#66535e", "#b58b9d", "#b9b48e"], 0.22, 4, 8)
    towers(11, 33, 41, "#1e161b", ["#ffe9a8", "#fff3cf", "#ffe9a8", "#efd8e1", "#f3d3de"], 0.34, 5, 10)
    dark = "#171115"
    y = 45
    for i in range(5):  # five storeys, each smaller than the one below
        eave, half = 8 - i, max(2, 5 - i)
        c.rect(px - half, y - 3, 2 * half + 1, 3, dark)
        for wx in range(px - half + 1, px + half, 2):
            c.set(wx, y - 2, "#ffe9a8")
        c.rect(px - eave + 1, y - 4, 2 * eave - 1, 1, dark)
        c.rect(px - eave, y - 5, 1, 1, dark), c.rect(px + eave, y - 5, 1, 1, dark)
        c.rect(px - eave + 2, y - 5, 2 * eave - 3, 1, "#43333d")
        y -= 5
    mx, my = MAST
    c.rect(mx, my, 1, y - my, dark)
    c.set(mx, my, "#ffe9a8")

    # the frame: a top rail, two mullions and the sill
    c.rect(x0 - 1, y0 - 1, x1 - x0 + 2, 1, "#0d090b")
    c.rect(x0 - 1, y0, 1, y1 - y0, "#0d090b")
    c.rect(x1, y0, 1, y1 - y0, "#0d090b")
    for mxl in MULLIONS:
        c.rect(mxl, y0, 2, y1 - y0, "#0e0a0c")
        c.rect(mxl, y0, 1, y1 - y0, "#2e242a")  # lit from the city
    c.rect(x0 - 1, y1, x1 - x0 + 2, 1, "#564650")
    c.rect(x0 - 1, y1 + 1, x1 - x0 + 2, 1, "#2b2227")

    # the rig across the top, with three warm lamps
    c.rect(0, 0, W, 2, "#090708")
    for lx in (12, 48, 84):
        c.rect(lx - 2, 2, 5, 1, "#332b30")
        c.rect(lx - 1, 3, 3, 1, "#fff3cf")

    # the sign, lit, hanging in front of the window: on air, in Japanese, its
    # letters in single dots like Kim
    ox, oy = 3, 7
    c.rect(ox - 1, oy - 1, 31, 14, "#31242c")  # a faint halo
    c.rect(ox, oy, 29, 12, "#100b0e")
    c.rect(ox + 1, oy + 1, 27, 10, "#705264")
    c.rect(ox + 1, oy + 1, 27, 1, "#c0879f")
    c.rect(ox + 1, oy + 10, 27, 1, "#503a47")
    if scale > 1:
        face = ImageFont.truetype(str(ROOT / "tools" / "fonts" / "DotGothic16.ttf"), 16)
        word = Image.new("1", (48, 18), 0)
        ImageDraw.Draw(word).text((0, 0), "\u653e\u9001\u4e2d", font=face, fill=1)
        word = word.crop(word.getbbox())
        at = ((ox + 1) * scale + (27 * scale - word.width) // 2, (oy + 1) * scale + (10 * scale - word.height) // 2)
        c.im.paste(rgb("#fbf6f9"), at, word)
    c.rect(ox + 6, oy - 3, 1, 2, "#332b30")  # its wires
    c.rect(ox + 22, oy - 3, 1, 2, "#332b30")
    return c


def props(c):
    """In front of Kim: the monitor and the trophy, standing on the desk."""
    # the monitor: an editor filling the screen, a few lines of code in
    # colour, the cursor (drawn by the page) after the closing brace
    bx, by, bw, bh = 5, 39, 22, 12
    c.rect(bx, by, bw, bh, "#090708")
    sx, sy, sw, sh = bx + 1, by + 1, bw - 2, bh - 2
    c.rect(sx, sy, sw, sh, "#221a1f")
    c.rect(sx, sy, sw, 1, "#3c3138")  # the title bar, with its three dots
    for i, col in enumerate(("#bc9aa9", "#e5d0d9", "#a06e83")):
        c.set(sx + 1 + i * 2, sy, col)
    kw, name, plain, text, brace = "#f0b5c7", "#d6c0c9", "#e0cfd6", "#e2b8ca", "#f3e3a2"
    code = [
        (2, [(3, 4, kw), (8, 3, name), (12, 1, plain), (14, 1, brace)]),  # const kim = {
        (4, [(5, 4, plain), (10, 7, text)]),  # build: 'web, mobile'
        (6, [(5, 3, plain), (9, 4, kw)]),  # ship: true
        (8, [(3, 1, brace)]),  # }
    ]
    for row, tokens in code:
        c.set(sx + 1, sy + row, "#51444c")  # the line number
        for x, n, col in tokens:
            c.rect(sx + x, sy + row, n, 1, col)
    c.rect(bx + 9, by + bh, 4, 2, "#211a1e")  # its neck
    c.rect(bx + 6, by + bh + 2, 10, 1, "#332b30")  # and foot, on the desk

    # the trophy at the end of the desk, in its own small light
    tx, ty = 80, 42
    for y in range(ty - 4, ty + 12):
        for x in range(tx - 3, tx + 13):
            d = ((x - tx - 4) / 8) ** 2 + ((y - ty - 4) / 9) ** 2
            if d < 1 and (x + y) % 3 == 0:
                lift(c, x, y, (22, 18, 8))
    c.sprite(tx, ty, [
        ".YYYYYYY.",
        "Y.YHYYs.Y",
        "Y.YHYYs.Y",
        ".YYHYYsY.",
        "..YYYYs..",
        "...YYs...",
        "...YYs...",
        "..YYYYs..",
        ".BBBBBBB.",
        ".BWWWWWB.",
        ".BBBBBBB.",
        "..BBBBB..",
    ], {"Y": "#ecd07a", "H": "#fff8dc", "s": "#b39548", "B": "#2b2227", "W": "#eee3e8"})


def desk(c):
    """The anchor desk, in front of Kim; mostly behind the lower third."""
    y0 = VISIBLE
    c.rect(0, y0, W, 2, "#eee3e8")
    c.rect(0, y0 + 2, W, 1, "#45333e")
    c.rect(0, y0 + 3, W, H - y0 - 3, "#654c5b")
    for x in range(0, W, 12):
        c.rect(x, y0 + 3, 1, H - y0 - 3, "#533e4b")
    c.rect(0, H - 3, W, 3, "#372831")
    # the stripe in the station's colours, under the lower third
    bars = ["#efd98a", "#d6c0c9", "#b17c92", "#f0b5c7", "#947381", "#e5d0d9"]
    for i, col in enumerate(bars):
        c.rect(30 + i * 6, H - 5, 6, 1, col)


# --------------------------------------------------------------- Kim
BACK = (58, 42, 52)  # about the window behind Kim's head, for the edge dots
RIM = (168, 124, 142)  # the window's light on the top of the hair


def kim_cutout():
    """Kim from the photo at KIM_SCALE, in a palette of KIM_COLOURS colours
    with no dither, so the face keeps its shape and its light and reads as
    pixel art: lightly sharpened first so the eyes and the smile survive the
    shrink, then each lone speck joins its neighbours, and the top of the
    hair catches the window's light."""
    photo = Image.open(ROOT / "assets" / "profile" / "kim.png").convert("RGBA")
    size = round(photo.width * KIM_SCALE)
    flat = Image.new("RGBA", photo.size, BACK + (255,))
    flat.alpha_composite(photo)
    sharp = flat.convert("RGB").filter(ImageFilter.UnsharpMask(radius=3, percent=50, threshold=2))
    small = sharp.resize((size, size), Image.BOX)
    cut = small.quantize(colors=KIM_COLOURS, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert("RGB")
    alpha = photo.getchannel("A").resize((size, size), Image.BOX).point(lambda a: 255 if a >= 128 else 0)
    px, on = cut.load(), alpha.load()
    was = cut.copy().load()
    for y in range(1, size - 1):  # a dot none of its four neighbours share takes the colour of most of its eight
        for x in range(1, size - 1):
            c = was[x, y]
            four = [was[x + 1, y], was[x - 1, y], was[x, y + 1], was[x, y - 1]]
            if not on[x, y] or c in four:
                continue
            eight = four + [was[x + 1, y + 1], was[x - 1, y - 1], was[x + 1, y - 1], was[x - 1, y + 1]]
            best = max(set(eight), key=eight.count)
            if eight.count(best) >= 4:
                px[x, y] = best
    cut.putalpha(alpha)
    px = cut.load()
    top = min(y for y in range(size) for x in range(size) if on[x, y])
    for y in range(top, top + 34):  # the rim, two thirds of the way to the light
        for x in range(size):
            r, g, b, a = px[x, y]
            open_side = any(not on[x + dx, y + dy] for dx, dy in ((-1, 0), (1, 0), (0, -1)) if 0 <= x + dx < size and 0 <= y + dy < size)
            if a and open_side and r + g + b < 160:
                px[x, y] = tuple(v + (l - v) * 2 // 3 for v, l in zip((r, g, b), RIM)) + (255,)
    return cut


def blink_of(cut):
    """The eyes shut: in each eye the dark dots take the colour of the lid
    above them, and the lid's edge runs across as one soft line, its ends a
    dot higher, the way a closed eye curves."""
    b = cut.copy()
    px = b.load()
    k = KIM_SCALE
    for x0, y0, x1, y1 in EYES:
        box = [(x, y) for y in range(int(y0 * k), int(y1 * k) + 1) for x in range(int(x0 * k), int(x1 * k) + 1)]
        dark = {(x, y) for x, y in box if sum(px[x, y][:3]) < 300}
        if not dark:
            continue
        cols = {}
        for x, y in dark:
            cols.setdefault(x, []).append(y)
        xa, xb = min(cols), max(cols)
        lows = sorted(max(ys) for ys in cols.values())
        row = lows[len(lows) // 2]
        deepest = min((px[d] for d in dark), key=lambda c: sum(c[:3]))
        for x, ys in cols.items():
            lid = px[x, min(ys) - 1]
            for y in range(min(ys), max(ys) + 1):
                px[x, y] = lid
        for x in range(xa, xb + 1):
            y = row - 1 if x in (xa, xb) else row
            lid = px[x, y]
            px[x, y] = tuple((d * 3 + l * 2) // 5 for d, l in zip(deepest[:3], lid[:3])) + (255,)
    return b


def portrait():
    """Channel 01 at DENSITY dots a pixel: the set as on every channel, Kim
    in single dots in front of it."""
    cut = kim_cutout()
    for name, who in (("kim", cut), ("kim-blink", blink_of(cut))):
        c = studio(DENSITY)
        c.im.alpha_composite(who, KIM_AT)
        props(c)
        desk(c)
        c.im.convert("RGB").save(OUT / f"{name}.png", optimize=True)


# ------------------------------------------------------------ channels
def quantize(rgb_im, colors):
    return rgb_im.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, kmeans=3, dither=Image.Dither.NONE).convert("RGB")


def centred(art, bg, max_w, max_h):
    """Scale `art` to fit max_w x max_h and centre it above the lower third."""
    k = min(max_w / art.width, max_h / art.height)
    art = art.resize((max(1, round(art.width * k)), max(1, round(art.height * k))), Image.LANCZOS)
    card = Image.new("RGB", (W, H), bg)
    card.paste(art, ((W - art.width) // 2, (VISIBLE - art.height) // 2))
    return card


def window_card(src, cx, top, height):
    """A 4:3 window of a picture (a path, or the picture): centred on column
    cx (source px), from row `top`, `height` rows tall."""
    im = src if isinstance(src, Image.Image) else Image.open(src).convert("RGB")
    w = round(height * W / H)
    x0 = max(0, min(im.width - w, round(cx - w / 2)))
    return im.crop((x0, top, x0 + w, top + height)).resize((W, H), Image.LANCZOS)


def finish(card, colors=28):
    card = ImageEnhance.Contrast(card).enhance(1.08)
    card = ImageEnhance.Color(card).enhance(1.12)
    card = card.filter(ImageFilter.UnsharpMask(radius=1, percent=50, threshold=3))
    return quantize(card, colors)


P = ROOT / "assets" / "images" / "projects"
FILMS = ROOT / "assets" / "films"


def paint_out(im, masks, rounds=60):
    """Fill the dots each mask picks (a test on the colour, inside a box)
    from what surrounds them, by averaging inwards, then smoothing."""
    px = im.load()
    picked = set()
    for test, (x0, y0, x1, y1) in masks:
        for y in range(y0, y1):
            for x in range(x0, x1):
                if test(px[x, y]):
                    picked |= {(x + dx, y + dy) for dx in (-1, 0, 1) for dy in (-1, 0, 1)}  # and their soft edges
    vals = dict.fromkeys(picked)
    order = sorted(picked, key=lambda d: (d[1], d[0]))
    for _ in range(rounds):
        for x, y in order:
            near = [vals[q] if q in vals else px[q] for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))]
            near = [v for v in near if v is not None]
            if near:
                vals[(x, y)] = tuple(sum(v[i] for v in near) / len(near) for i in range(3))
    for d, v in vals.items():
        if v is not None:
            px[d] = tuple(round(c) for c in v)
    return im


_TITLE = []


def title_screen():
    """Pieces of Home's title screen without the hints the game lays over
    it: the dashed box round BEGIN, "Pull the chain" and its arrow, and the
    Sound key in the corner."""
    if not _TITLE:
        im = Image.open(P / "pieces-of-home" / "01-title-screen.webp").convert("RGB")
        _TITLE.append(paint_out(im, [
            (lambda c: True, (928, 468, 1132, 536)),  # the label and its shadow
            (lambda c: sum(c) > 600, (850, 476, 940, 520)),  # its arrow
            (lambda c: sum(c) > 600, (696, 446, 850, 560)),  # the dashed box
            (lambda c: True, (14, 918, 160, 990)),  # the Sound key
        ]))
    return _TITLE[0].copy()


def devtayo():
    """DevTayo's front page, set as its cover sets it (tools/covers.py): the
    mark, then the landing page's line in two, Tara, build and tayo. under
    its end, centred above the lower third. The set shows no address; the
    cover and the card carry the link."""
    page = Image.open(ROOT / "assets" / "images" / "_originals" / "projects" / "devtayo" / "02-landing.webp").convert("RGB")
    bg = page.getpixel((700, 140))
    logo = Image.open(ROOT / "assets" / "images" / "projects" / "devtayo" / "01-logo.webp").convert("RGB").crop((240, 222, 1358, 442))
    one, two = page.crop((509, 160, 1080, 289)), page.crop((676, 295, 920, 432))
    line = Image.new("RGB", (one.width, one.height + two.height - 6), bg)
    line.paste(one, (0, 0))
    line.paste(two, (676 - 509, one.height - 6))
    # the stack at the cover's size (the mark 104 px tall, the line 318),
    # then the whole of it brought down to the screen at once
    logo = logo.resize((round(logo.width * 104 / logo.height), 104), Image.LANCZOS)
    line = line.resize((round(line.width * 318 / line.height), 318), Image.LANCZOS)
    gap = 44
    stack = Image.new("RGB", (max(logo.width, line.width), logo.height + gap + line.height), bg)
    stack.paste(logo, ((stack.width - logo.width) // 2, 0))
    stack.paste(line, ((stack.width - line.width) // 2, logo.height + gap))
    k = min(84 / stack.width, 46 / stack.height)
    stack = stack.resize((round(stack.width * k), round(stack.height * k)), Image.LANCZOS)
    card = Image.new("RGB", (W, H), bg)
    card.paste(stack, ((W - stack.width) // 2, (VISIBLE - stack.height) // 2))
    return card


def stack_card(src, mark_x, word_x, line, line_colour):
    """A title card in a centred stack: the project's mark, its name under
    it and one line about it in pixel type, all centred above the lower
    third. mark_x and word_x are the columns (source px) of each part; the
    name's can carry its rows too, to leave a subtitle out, or be text, set
    in white pixel type."""
    im = Image.open(src).convert("RGB")
    bg = im.getpixel((4, 4))
    px = im.load()

    def part(x0, x1, y0=0, y1=None):
        y1 = y1 or im.height
        ys = [y for y in range(y0, y1) for x in range(x0, x1, 3) if sum(abs(px[x, y][k] - bg[k]) for k in range(3)) > 60]
        return im.crop((x0, min(ys), x1, max(ys) + 1))

    def fit(art, h, max_w):
        k = min(h / art.height, max_w / art.width)
        return art.resize((max(1, round(art.width * k)), max(1, round(art.height * k))), Image.LANCZOS)

    def width(s):
        return sum(len(FONT[ch][0]) + 1 for ch in s) - 1

    mark = fit(part(*mark_x), 18, 40)
    named = isinstance(word_x, str)
    word = None if named else fit(part(*word_x), 9, 64)
    word_h = 5 if named else word.height
    total = mark.height + 4 + word_h + 5 + 5
    top = (VISIBLE - total) // 2
    card = Image.new("RGB", (W, H), bg)
    card.paste(mark, ((W - mark.width) // 2, top))
    if word:
        card.paste(word, ((W - word.width) // 2, top + mark.height + 4))
    c = Canvas(W, H, "#000000")
    c.im = card.convert("RGBA")
    c.px = c.im.load()
    if named:
        c.text((W - width(word_x)) // 2, top + mark.height + 4, word_x, "#f7f8fc")
    c.text((W - width(line)) // 2, top + mark.height + 4 + word_h + 5, line, line_colour)
    return c.im.convert("RGB")


CHANNELS = [
    # the title screen, centred on its title, the little planet under it
    ("pieces-of-home", lambda: window_card(title_screen(), 817, 20, 720)),
    ("devtayo", devtayo),
    ("saro", lambda: stack_card(P / "saro/01-logo.webp", (213, 496), (614, 1392), "EMERGENCY DISPATCH", "#9fb3ff")),
    ("argusph", lambda: stack_card(P / "argusph/01-logo.webp", (282, 493), (562, 1361), "INCIDENT REPORTING", "#f5c542")),
    # the library says Bicol University in full, never BU
    ("library-assistant", lambda: stack_card(P / "library-assistant/01-logo.webp", (307, 709), "BICOL UNIVERSITY", "AI BOOK COLLECTION", "#f3e3a2")),
]


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    portrait()
    for slug, make in CHANNELS:
        finish(make()).save(OUT / f"{slug}.png", optimize=True)
    print("frames:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
