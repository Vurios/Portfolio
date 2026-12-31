"""Draws the ten stations of the Kim Line, their ink stamps, and the small
icons in the page.

    python -I tools/ride/stations.py

Writes, in assets/ride/:
  stations.webp   ten buildings, 132 x 96 dots, five to a row; day above night
  halts.webp      the same ten a third of the size, for the railway along the
                  bottom of the window
  stamps.webp     ten round stamps, 220 x 220, as an alpha mask the page inks
  icons.webp      small icons, 30 x 30 dots, day above night
  shuttle.webp    the train of that railway, 64 x 16 dots, day above night
  loco.webp       the engine of the goods train in Skills, 132 x 72 dots
  verge.webp      the grass along its ground, a mask that repeats
"""
import math
import random
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "ride"
FONT = str(ROOT / "assets" / "fonts" / "dela-gothic-one.woff2")
W, H = 132, 96
NAMES = ["About", "Services", "Education", "Skills", "Internships", "Organizations", "Projects", "Achievements", "Certificates", "Contact"]

DAY = dict(
    ink="#141833", wall="#fbfaff", wall2="#d9dcf0", wall3="#b9bfdf", roof="#40509c", roof2="#6a7cca", roof3="#2a3672",
    pink="#f2a6cf", pink2="#ffd9ea", pink3="#cf6ba6", lilac="#c9b8ec", lilac2="#e4daf8", lilac3="#9d8bd0", sky="#a9cdf4", sky2="#d8eafc", sky3="#7199d4",
    glass="#8bb4ec", glass2="#dbeafd", glass3="#5f86c8", wood="#a186a4", wood2="#7b6184", wood3="#c9b2cc", stone="#c3cae2", stone2="#e4e8f4", stone3="#8f98bd",
    gold="#ffd84f", gold2="#fff2ae", gold3="#cf9f2c", lamp="#fff3b0", steel="#7d88b0", steel2="#aeb8d8", steel3="#525d88",
    s1="#7a5cc0", s2="#f08fc0", s3="#3f8fe0", s4="#2b3f8c", s5="#58b6d6",
)
NIGHT = dict(
    ink="#070a1c", wall="#8d93c4", wall2="#666da4", wall3="#4a5088", roof="#263064", roof2="#46549a", roof3="#161d44",
    pink="#b9689f", pink2="#eaa7d2", pink3="#7e3f78", lilac="#6d61a6", lilac2="#9185c8", lilac3="#483f7c", sky="#4d68a8", sky2="#7c96d0", sky3="#31477e",
    glass="#ffe98a", glass2="#fffbd6", glass3="#d9b84e", wood="#5d4a72", wood2="#3e3054", wood3="#7f6a96", stone="#5f679a", stone2="#8088ba", stone3="#3e4574",
    gold="#ffd84f", gold2="#fff6c4", gold3="#b98a26", lamp="#fffbd6", steel="#454f80", steel2="#6b76aa", steel3="#2a325c",
    s1="#a98cff", s2="#ff9fd2", s3="#6cb4ff", s4="#6f8cff", s5="#86e0ff",
)


class Pen:
    """Rectangles, outlined shapes, windows and roofs, in a palette's names."""

    def __init__(self, size, c, seed=0):
        self.im = Image.new("RGBA", size, (0, 0, 0, 0))
        self.d = ImageDraw.Draw(self.im)
        self.c, self.r, self.night = c, random.Random(seed), c is NIGHT

    def R(self, x, y, w, h, k):
        if w > 0 and h > 0:
            self.d.rectangle([x, y, x + w - 1, y + h - 1], fill=self.c[k])

    def O(self, x, y, w, h, k):
        self.d.rectangle([x, y, x + w - 1, y + h - 1], fill=self.c[k], outline=self.c["ink"])

    def P(self, pts, k, line="ink"):
        self.d.polygon(pts, fill=self.c[k], outline=self.c[line] if line else None)

    def L(self, pts, k="ink", w=1):
        self.d.line(pts, fill=self.c[k], width=w)

    def E(self, x, y, w, h, k, line="ink"):
        self.d.ellipse([x, y, x + w - 1, y + h - 1], fill=self.c[k], outline=self.c[line] if line else None)

    def wall(self, x, y, w, h, k, shade=None, lit=None):
        self.O(x, y, w, h, k)
        self.R(x + 1, y + 1, 2, h - 2, lit or "wall" if k != "wall" else "wall")
        self.R(x + w - 4, y + 1, 3, h - 2, shade or "wall2")

    def win(self, x, y, w, h, cols=1, rows=1, on=0.85):
        self.O(x, y, w, h, "glass")
        dark = self.night and self.r.random() > on
        a, b, e = ("roof", "roof2", "roof3") if dark else ("glass", "glass2", "glass3")
        self.R(x + 1, y + 1, w - 2, h - 2, a)
        self.R(x + 1, y + 1, w - 2, max(1, (h - 2) // 4), b)
        self.R(x + 1, y + h - 3, w - 2, 1, e)
        if not self.night and w > 6:
            self.L([(x + 2, y + h - 4), (x + min(w - 3, h - 4), y + 2)], "glass2")
        for i in range(1, cols):
            self.R(x + i * w // cols, y, 1, h, "ink")
        for i in range(1, rows):
            self.R(x, y + i * h // rows, w, 1, "ink")

    def gable(self, x, y, w, h, over=4):
        """A tiled roof seen from the front of its long side."""
        cut = h
        self.P([(x - over, y + h), (x - over + cut, y), (x + w + over - cut, y), (x + w + over, y + h)], "roof")
        for j in range(3, h, 4):
            self.L([(x - over + (h - j) + 1, y + j), (x + w + over - (h - j) - 1, y + j)], "roof3")
        for i in range(x - over + 6, x + w + over - 4, 5):
            for j in range(1, h, 4):
                if x - over + h - j + 1 < i < x + w + over - h + j - 1:
                    self.R(i + (j // 4 % 2) * 2, y + j, 1, 2, "roof2")
        self.R(x - over + cut, y - 1, w + 2 * over - 2 * cut, 2, "roof2")
        self.R(x - over, y + h, w + 2 * over + 1, 2, "ink")

    def tree(self, x, y, r, tall=10):
        self.R(x - 1, y - tall, 3, tall, "wood2")
        for k, n, s in (("pink3", 9, 0.60), ("pink", 13, 0.50), ("pink2", 8, 0.30)):
            for _ in range(n):
                a, q = self.r.random() * math.tau, self.r.random() ** 0.5
                cx, cy = x + math.cos(a) * r * q * 0.95, y - tall - r * 0.55 + math.sin(a) * r * 0.62 * q - (2 if k == "pink2" else 0)
                e = r * s * (0.7 + 0.5 * self.r.random())
                self.d.ellipse([cx - e, cy - e * 0.8, cx + e, cy + e * 0.8], fill=self.c[k])

    def lamp(self, x, y, h=26):
        self.R(x, y - h, 2, h, "ink")
        self.R(x - 2, y - 2, 6, 2, "ink")
        self.O(x - 2, y - h - 6, 6, 7, "lamp")

    def person(self, x, y, k):
        self.R(x, y - 4, 1, 4, "ink"), self.R(x + 2, y - 4, 1, 4, "ink")
        self.R(x - 1, y - 10, 5, 6, k)
        self.R(x, y - 13, 3, 3, "ink")


def about(p):  # a small country station that somebody looks after
    p.tree(114, 95, 12, 14)
    p.wall(20, 50, 78, 45, "wall")
    p.R(21, 82, 76, 12, "lilac"), p.R(21, 82, 76, 1, "ink")
    for x in range(26, 96, 6):
        p.R(x, 83, 1, 11, "lilac3")
    p.gable(20, 30, 78, 20, 9)
    p.P([(42, 34), (59, 16), (76, 34)], "wall")  # the clock's own gable
    p.L([(39, 36), (59, 15), (79, 36)], "ink", 3)
    p.L([(40, 34), (59, 14), (78, 34)], "roof2")
    p.E(53, 22, 13, 13, "wall"), p.L([(59, 28), (59, 25)]), p.L([(59, 28), (62, 28)])
    p.O(52, 62, 15, 33, "roof"), p.win(54, 64, 11, 14, 2, 2, 1), p.R(63, 81, 2, 2, "gold")
    p.win(27, 60, 18, 15, 2, 2, 1), p.win(74, 60, 18, 15, 2, 2, 1)
    # a black cat in the window
    p.R(79, 69, 6, 5, "ink"), p.R(80, 66, 4, 3, "ink"), p.R(80, 65, 1, 1, "ink"), p.R(83, 65, 1, 1, "ink")
    p.R(26, 75, 20, 3, "wood"), p.R(73, 75, 20, 3, "wood")
    for x in (28, 33, 38, 43, 76, 81, 86, 90):
        p.R(x, 73, 3, 3, "pink"), p.R(x + 1, 73, 1, 1, "pink2")
    p.O(12, 52, 5, 8, "lamp"), p.R(14, 48, 1, 4, "ink")
    p.R(2, 84, 15, 2, "wood3"), p.R(2, 88, 15, 3, "wood"), p.R(4, 86, 2, 9, "wood2"), p.R(13, 86, 2, 9, "wood2")


def services(p):  # the departures hall, all glass, with a clock tower
    p.wall(6, 22, 24, 73, "sky", "sky3", "sky2")
    p.P([(3, 22), (18, 6), (33, 22)], "roof"), p.R(17, 1, 2, 7, "ink")
    p.E(10, 27, 17, 17, "wall"), p.L([(18, 35), (18, 30)]), p.L([(18, 35), (22, 37)])
    p.win(12, 50, 12, 14, 2, 2), p.win(12, 69, 12, 14, 2, 2)
    p.d.pieslice([34, 28, 130, 124], 180, 360, fill=p.c["glass"], outline=p.c["ink"])
    p.d.pieslice([37, 31, 127, 121], 180, 360, fill=p.c["glass"], outline=p.c["wall2"])
    p.d.pieslice([44, 38, 120, 114], 200, 250, fill=p.c["glass2"])
    for a in range(15, 180, 15):
        x, y = 82 + math.cos(math.radians(a)) * 47, 76 - math.sin(math.radians(a)) * 47
        p.L([(82 + math.cos(math.radians(a)) * 20, 76 - math.sin(math.radians(a)) * 20), (x, y)], "ink")
    p.d.arc([48, 42, 116, 110], 180, 360, fill=p.c["ink"])
    p.R(34, 74, 97, 21, "wall"), p.R(34, 74, 97, 1, "ink"), p.R(34, 74, 1, 21, "ink"), p.R(130, 74, 1, 21, "ink")
    p.O(58, 52, 48, 21, "ink")  # the board
    for j in range(4):
        p.R(61, 55 + j * 4, 14, 2, "lamp"), p.R(78, 55 + j * 4, 9 + (j * 5) % 7, 2, "wall2"), p.R(97, 55 + j * 4, 6, 2, "gold")
    for x in range(40, 128, 15):
        p.win(x, 80, 11, 15, 2, 1)
    p.person(37, 95, "pink"), p.person(127, 95, "sky3")


def education(p):  # a school with a bell
    for x in (4, 86):
        p.wall(x, 50, 42, 45, "wall")
        p.R(x + 1, 90, 40, 4, "sky3")
        for i in range(3):
            p.win(x + 4 + i * 12, 57, 10, 11, 2, 1), p.win(x + 4 + i * 12, 74, 10, 11, 2, 1)
        p.gable(x, 40, 42, 10, 2)
    p.wall(44, 36, 44, 59, "sky2", "sky", "wall")
    p.P([(41, 36), (66, 22), (91, 36)], "roof"), p.L([(47, 34), (66, 24), (85, 34)], "roof2")
    p.O(58, 8, 16, 17, "wall"), p.R(61, 12, 10, 10, "roof3")
    p.P([(55, 8), (66, 0), (77, 8)], "roof")
    p.P([(63, 19), (64, 14), (68, 14), (69, 19)], "gold"), p.R(65, 19, 2, 2, "gold3")
    p.E(59, 40, 14, 14, "wall"), p.L([(66, 47), (66, 43)]), p.L([(66, 47), (69, 49)])
    p.win(48, 58, 9, 12, 2, 2), p.win(75, 58, 9, 12, 2, 2)
    p.d.pieslice([57, 60, 75, 78], 180, 360, fill=p.c["roof"], outline=p.c["ink"])
    p.O(57, 69, 19, 26, "roof"), p.R(66, 69, 1, 26, "ink"), p.win(59, 73, 6, 9), p.win(68, 73, 6, 9)
    p.R(53, 93, 27, 3, "stone"), p.R(53, 92, 27, 1, "ink")
    p.R(12, 14, 1, 26, "ink"), p.P([(13, 14), (27, 18), (13, 23)], "pink")
    p.tree(36, 95, 7, 6), p.tree(97, 95, 7, 6)


def skills(p):  # the engine shed, where the tools are kept
    p.wall(10, 44, 112, 51, "stone", "stone3", "stone2")
    for i in range(4):  # sawtooth roof with its north lights
        x = 10 + i * 28
        p.P([(x, 44), (x, 24), (x + 27, 44)], "roof"), p.P([(x + 2, 42), (x + 2, 29), (x + 9, 34), (x + 9, 42)], "glass")
        p.L([(x + 3, 26), (x + 25, 42)], "roof2")
    for y in range(50, 95, 5):
        p.R(12, y, 108, 1, "stone3")
    for x, k in ((20, "s4"), (70, "s1")):  # two doors, two engines
        p.O(x, 54, 42, 41, "ink")
        p.R(x + 1, 55, 40, 4, "steel3")
        p.O(x + 8, 62, 26, 27, k), p.R(x + 9, 63, 24, 3, "wall"), p.win(x + 11, 67, 20, 9, 2, 1, 1)
        p.R(x + 9, 79, 24, 3, "wall"), p.O(x + 11, 83, 5, 4, "lamp"), p.O(x + 26, 83, 5, 4, "lamp")
        p.R(x + 6, 89, 30, 4, "steel3"), p.R(x + 2, 93, 38, 2, "steel2")
    # a great cog over the doors
    for a in range(0, 360, 45):
        x, y = 66 + math.cos(math.radians(a)) * 9, 47 + math.sin(math.radians(a)) * 9
        p.O(round(x) - 2, round(y) - 2, 5, 5, "gold")
    p.E(57, 38, 19, 19, "gold"), p.E(62, 43, 9, 9, "ink")
    # the crane
    p.R(124, 14, 3, 81, "steel3"), p.R(96, 14, 34, 3, "steel3"), p.L([(125, 24), (112, 16)], "steel3", 2)
    p.R(100, 17, 1, 9, "ink"), p.R(98, 26, 5, 2, "gold"), p.R(98, 28, 1, 3, "gold"), p.R(102, 28, 1, 2, "gold")


def internships(p):  # towers in the city, with a bridge between them
    p.wall(66, 22, 34, 73, "lilac2", "lilac3")
    p.wall(18, 4, 36, 91, "sky2", "sky3")
    p.wall(104, 46, 24, 49, "wall", "wall3")
    for y in range(10, 74, 8):
        for x in (23, 33, 43):
            p.win(x, y, 8, 6, 1, 1, 0.68)
    for y in range(29, 76, 8):
        for x in (71, 81, 91):
            p.win(x, y, 7, 6, 1, 1, 0.68)
    for y in range(52, 78, 9):
        p.win(108, y, 16, 6, 3, 1, 0.8)
    p.R(26, 0, 20, 4, "sky3"), p.R(24, 3, 24, 1, "ink")
    p.O(74, 15, 18, 7, "lilac3"), p.R(82, 6, 2, 9, "ink"), p.R(81, 5, 4, 2, "pink")
    p.O(54, 44, 12, 9, "glass"), p.R(55, 45, 10, 2, "glass2"), p.R(60, 44, 1, 9, "ink")
    p.O(12, 78, 48, 4, "roof"), p.O(26, 82, 20, 13, "ink"), p.win(27, 82, 9, 13, 1, 1, 1), p.win(36, 82, 9, 13, 1, 1, 1)
    p.O(73, 80, 20, 15, "ink"), p.win(74, 81, 9, 14, 1, 1, 1), p.win(83, 81, 9, 14, 1, 1, 1)
    p.win(110, 82, 12, 13, 2, 1, 1), p.R(104, 78, 24, 2, "pink3")
    p.tree(8, 95, 7, 6), p.person(62, 95, "s4"), p.person(100, 95, "pink")


def organizations(p):  # a pavilion on a festival day
    p.R(20, 84, 92, 11, "wood"), p.R(20, 84, 92, 1, "ink"), p.R(20, 86, 92, 1, "wood3"), p.R(20, 84, 1, 11, "ink"), p.R(111, 84, 1, 11, "ink")
    for x in range(28, 110, 9):
        p.R(x, 87, 1, 8, "wood2")
    p.R(30, 48, 72, 36, "roof3")
    p.P([(30, 48), (30, 76), (42, 48)], "pink", "pink3"), p.P([(102, 48), (102, 76), (90, 48)], "pink", "pink3")
    for x in (26, 45, 85, 104):
        p.O(x, 46, 4, 38, "wall")
    p.P([(12, 48), (66, 14), (120, 48)], "lilac2")
    for i in range(6):  # stripes on the canvas
        a, b = 12 + i * 18, 21 + i * 18
        p.P([(a, 48), (66 - 3 + i, 15), (66 - 2 + i, 15), (b, 48)], "pink", None)
    p.L([(12, 48), (66, 14), (120, 48)], "ink", 2)
    for x in range(12, 120, 9):
        p.d.pieslice([x, 43, x + 9, 54], 0, 180, fill=p.c["pink" if (x // 9) % 2 else "lilac2"], outline=p.c["ink"])
    p.R(65, 4, 2, 11, "ink"), p.P([(67, 4), (79, 7), (67, 11)], "s3")
    for i, x in enumerate((35, 50, 66, 82, 97)):  # lanterns
        y = 60 + (3 if i in (1, 3) else 0)
        p.R(x, 53, 1, y - 53, "ink"), p.E(x - 3, y, 8, 9, "lamp"), p.R(x - 1, y + 9, 3, 1, "ink")
    for x, k in ((47, "s3"), (57, "pink"), (67, "gold"), (77, "s5"), (87, "lilac")):
        p.person(x, 84, k)
    p.L([(2, 40), (14, 52), (26, 48)], "ink"), p.L([(104, 48), (118, 53), (130, 40)], "ink")
    for x, y, k in ((5, 44, "s3"), (11, 50, "pink"), (18, 51, "gold"), (110, 51, "gold"), (118, 53, "s3"), (125, 46, "pink")):
        p.P([(x, y), (x + 5, y), (x + 2, y + 6)], k)
    p.R(1, 40, 2, 55, "ink"), p.R(129, 40, 2, 55, "ink")


def projects(p):  # the picture house: five films running
    p.wall(8, 34, 116, 61, "lilac", "lilac3", "lilac2")
    p.O(28, 14, 76, 21, "roof"), p.R(29, 15, 74, 2, "roof2"), p.R(26, 12, 80, 3, "ink")
    for x in range(32, 101, 6):  # bulbs round the sign
        p.R(x, 18, 2, 2, "gold2"), p.R(x, 31, 2, 2, "gold2")
    for i, x in enumerate((38, 50, 62, 74, 86)):  # five stars
        p.P([(x + 4, 21), (x + 5, 24), (x + 8, 24), (x + 6, 26), (x + 7, 29), (x + 4, 27), (x + 1, 29), (x + 2, 26), (x, 24), (x + 3, 24)], "gold", None)
    for i, k in enumerate(("s1", "s2", "s3", "s4", "s5")):
        x = 13 + i * 22
        p.O(x, 41, 19, 26, "ink"), p.R(x + 1, 42, 17, 24, k), p.R(x + 1, 42, 17, 3, "wall")
        p.R(x + 4, 50, 11, 7, "wall"), p.R(x + 4, 59, 11, 1, "wall2"), p.R(x + 4, 62, 7, 1, "wall2")
        p.P([(x + 8, 51), (x + 8, 55), (x + 12, 53)], k, None)
    p.O(4, 70, 124, 7, "wall"), p.R(5, 75, 122, 1, "wall3")
    for x in range(9, 126, 7):
        p.R(x, 72, 3, 2, "gold")
    p.O(40, 77, 52, 18, "ink")
    for x in (42, 54, 67, 79):
        p.win(x, 78, 11, 17, 1, 1, 1)
    p.O(14, 79, 18, 16, "wall2"), p.win(17, 81, 12, 8), p.person(100, 95, "pink"), p.person(108, 95, "s3"), p.person(116, 95, "lilac")


def achievements(p):  # the cup, as big as a house
    p.tree(17, 95, 15, 14), p.tree(114, 95, 15, 14)
    for i, (x, w, k) in enumerate(((30, 72, "stone"), (38, 56, "stone2"), (46, 40, "wall"))):
        y = 87 - i * 8
        p.O(x, y, w, 9, k), p.R(x + 1, y + 1, w - 2, 2, "wall"), p.R(x + 1, y + 6, w - 2, 1, "stone3")
    p.O(54, 74, 24, 6, "gold3")
    p.O(50, 60, 32, 11, "roof"), p.R(52, 62, 28, 2, "roof2"), p.R(58, 66, 16, 2, "gold2")
    p.O(61, 48, 10, 12, "gold"), p.O(57, 56, 18, 5, "gold")
    p.d.arc([34, 14, 54, 38], 70, 300, fill=p.c["ink"], width=5), p.d.arc([35, 15, 53, 37], 72, 298, fill=p.c["gold"], width=3)
    p.d.arc([78, 14, 98, 38], 240, 110, fill=p.c["ink"], width=5), p.d.arc([79, 15, 97, 37], 242, 108, fill=p.c["gold"], width=3)
    p.P([(44, 8), (88, 8), (85, 30), (78, 42), (71, 48), (61, 48), (54, 42), (47, 30)], "gold")
    p.P([(47, 11), (55, 11), (57, 32), (63, 45), (55, 40), (49, 29)], "gold2", None)
    p.P([(80, 11), (85, 11), (82, 29), (74, 42), (71, 45), (78, 30)], "gold3", None)
    p.O(42, 5, 48, 5, "gold"), p.R(44, 6, 44, 1, "gold2")
    p.P([(66, 16), (69, 23), (76, 23), (70, 28), (73, 35), (66, 30), (59, 35), (62, 28), (56, 23), (63, 23)], "wall")
    for x, y in ((28, 10), (104, 20), (100, 4), (24, 34)):
        p.R(x, y - 3, 1, 7, "gold2" if p.night else "gold"), p.R(x - 3, y, 7, 1, "gold2" if p.night else "gold")


def certificates(p):  # the archive: columns and a seal
    p.O(14, 88, 104, 7, "stone"), p.O(20, 82, 92, 7, "stone2")
    p.R(24, 44, 84, 38, "sky3"), p.R(24, 44, 1, 38, "ink"), p.R(107, 44, 1, 38, "ink")
    p.O(56, 52, 20, 30, "roof3"), p.win(58, 54, 16, 28, 2, 3, 1)
    p.win(38, 56, 8, 16, 1, 2, 1), p.win(86, 56, 8, 16, 1, 2, 1)
    for x in (24, 46, 78, 100):
        p.O(x, 44, 9, 38, "wall"), p.R(x + 2, 46, 1, 34, "wall2"), p.R(x + 5, 46, 2, 34, "wall3")
        p.O(x - 2, 42, 13, 4, "wall"), p.O(x - 2, 79, 13, 4, "wall")
    p.O(18, 36, 96, 7, "wall"), p.R(20, 40, 92, 1, "wall3")
    p.P([(14, 36), (66, 10), (118, 36)], "wall"), p.P([(26, 33), (66, 14), (106, 33)], "lilac2")
    p.R(60, 26, 4, 14, "pink3"), p.R(68, 26, 4, 14, "pink3"), p.R(60, 40, 2, 2, "pink3"), p.R(70, 40, 2, 2, "pink3")
    p.E(57, 14, 18, 18, "pink"), p.E(60, 17, 12, 12, "pink2"), p.L([(63, 23), (65, 25), (69, 20)], "ink")
    p.tree(6, 95, 7, 7), p.tree(126, 95, 7, 7)


def contact(p):  # the post office, its box and its telephone
    p.wall(22, 40, 74, 55, "wall")
    p.R(23, 84, 72, 10, "pink"), p.R(23, 84, 72, 1, "ink")
    p.gable(22, 28, 74, 13, 5)
    p.O(38, 8, 42, 27, "wall"), p.R(39, 9, 40, 3, "wall"), p.L([(39, 9), (59, 23), (78, 9)], "ink", 2)  # the letter on the roof
    p.L([(39, 33), (52, 20)], "wall3"), p.L([(78, 33), (66, 20)], "wall3"), p.E(54, 17, 10, 10, "pink")
    p.O(50, 58, 18, 37, "roof"), p.win(53, 61, 12, 14, 2, 2, 1), p.R(64, 79, 2, 2, "gold")
    p.win(28, 56, 16, 17, 2, 2, 1), p.win(74, 56, 16, 17, 2, 2, 1)
    for x, k in ((26, "pink"), (72, "pink")):  # awnings
        for i in range(4):
            p.R(x + i * 5, 51, 5, 5, "pink" if i % 2 else "wall")
        p.O(x - 1, 50, 22, 1, "ink"), p.R(x - 1, 56, 22, 1, "ink")
    # a pillar box
    p.O(6, 74, 12, 21, "s3"), p.R(4, 71, 16, 4, "ink"), p.R(5, 72, 14, 2, "s3"), p.R(8, 79, 8, 2, "ink"), p.R(9, 84, 6, 4, "wall")
    # a telephone box
    p.O(103, 50, 22, 45, "s4"), p.R(101, 47, 26, 4, "ink"), p.R(102, 48, 24, 2, "s3"), p.R(106, 53, 16, 4, "lamp")
    p.win(106, 60, 16, 31, 3, 5, 1)


STATIONS = [about, services, education, skills, internships, organizations, projects, achievements, certificates, contact]


# ------------------------------------------------------------------- icons
I = 30
ICONS = ["plan", "design", "build", "ai", "test", "launch", "web", "phone", "spark", "bug", "cup", "list", "medal", "mail", "crate"]


def icon(name, c):
    p = Pen((I, I), c)
    if name == "plan":  # a sheet with a sketch, and a pencil
        p.O(3, 4, 18, 22, "wall"), p.R(6, 8, 9, 1, "steel"), p.R(6, 11, 12, 1, "steel"), p.O(6, 14, 7, 6, "sky2"), p.R(6, 22, 8, 1, "steel")
        p.P([(24, 6), (28, 10), (17, 21), (12, 23), (14, 17)], "gold"), p.P([(12, 23), (14, 18), (17, 21)], "wood3")
    elif name == "design":  # a frame, swatches, a cursor
        p.O(2, 4, 21, 18, "wall"), p.R(3, 5, 19, 3, "lilac"), p.O(5, 10, 7, 9, "pink"), p.O(14, 10, 6, 4, "sky"), p.O(14, 16, 6, 3, "gold")
        p.P([(17, 14), (17, 27), (20, 24), (22, 28), (24, 27), (22, 23), (26, 23)], "wall")
    elif name == "build":  # brackets on a screen
        p.O(2, 4, 26, 18, "roof3"), p.R(3, 5, 24, 1, "roof2"), p.L([(10, 9), (6, 13), (10, 17)], "s5", 2), p.L([(20, 9), (24, 13), (20, 17)], "s5", 2), p.L([(16, 8), (13, 18)], "pink", 2)
        p.R(12, 22, 6, 3, "ink"), p.O(8, 25, 14, 2, "steel2")
    elif name in ("ai", "spark"):  # a chip with a spark in it
        for k in range(8, 23, 4):
            p.R(k, 2, 2, 26, "steel"), p.R(2, k, 26, 2, "steel")
        p.O(5, 5, 20, 20, "roof" if name == "ai" else "lilac"), p.P([(15, 7), (17, 13), (23, 15), (17, 17), (15, 23), (13, 17), (7, 15), (13, 13)], "gold")
    elif name in ("test", "bug"):  # a beetle under the glass
        p.E(3, 3, 20, 20, "glass2"), p.E(5, 5, 16, 16, "wall")
        p.E(9, 9, 8, 9, "pink3"), p.R(13, 9, 1, 9, "ink"), p.R(11, 7, 4, 2, "ink")
        for y in (11, 14):
            p.R(7, y, 2, 1, "ink"), p.R(17, y, 2, 1, "ink")
        p.L([(20, 20), (27, 27)], "ink", 4), p.L([(20, 20), (26, 26)], "gold", 2)
    elif name == "launch":  # the train leaves
        p.R(1, 25, 28, 2, "steel3"), p.P([(3, 8), (18, 8), (25, 14), (27, 23), (3, 23)], "wall"), p.R(4, 18, 22, 3, "s3"), p.win(6, 11, 5, 5, 1, 1, 1), p.win(13, 11, 5, 5, 1, 1, 1)
        p.P([(20, 11), (22, 16), (25, 16), (23, 13)], "glass"), p.R(1, 3, 7, 1, "steel"), p.R(0, 6, 4, 1, "steel"), p.E(6, 22, 5, 5, "ink"), p.E(18, 22, 5, 5, "ink")
    elif name == "web":
        p.O(1, 4, 28, 18, "wall"), p.R(2, 5, 26, 4, "s3"), p.R(4, 6, 2, 2, "wall"), p.R(8, 6, 2, 2, "wall"), p.O(4, 11, 10, 8, "pink"), p.R(17, 12, 9, 1, "steel"), p.R(17, 15, 9, 1, "steel"), p.R(17, 18, 5, 1, "steel")
        p.R(12, 22, 6, 3, "ink"), p.O(8, 25, 14, 2, "steel2")
    elif name == "phone":
        p.O(8, 1, 15, 28, "ink"), p.R(10, 4, 11, 20, "s3"), p.R(10, 4, 11, 4, "wall"), p.R(12, 10, 7, 5, "pink2"), p.R(12, 17, 7, 1, "wall"), p.R(12, 19, 5, 1, "wall"), p.R(14, 26, 3, 1, "wall")
    elif name == "cup":
        p.d.arc([2, 4, 12, 16], 70, 300, fill=p.c["ink"], width=3), p.d.arc([18, 4, 28, 16], 240, 110, fill=p.c["ink"], width=3)
        p.P([(7, 3), (23, 3), (22, 12), (17, 18), (13, 18), (8, 12)], "gold"), p.R(9, 4, 3, 7, "gold2"), p.O(13, 18, 4, 5, "gold"), p.O(8, 23, 14, 4, "roof")
    elif name == "list":  # an open book with a star
        p.P([(2, 7), (14, 10), (14, 27), (2, 24)], "wall"), p.P([(28, 7), (16, 10), (16, 27), (28, 24)], "wall"), p.R(14, 9, 2, 18, "roof")
        for y in (12, 15, 18):
            p.L([(4, y), (11, y + 2)], "steel"), p.L([(26, y), (19, y + 2)], "steel")
        p.P([(15, 0), (17, 4), (21, 4), (18, 7), (19, 11), (15, 9), (11, 11), (12, 7), (9, 4), (13, 4)], "gold")
    elif name == "medal":
        p.P([(8, 1), (14, 1), (17, 12), (12, 13)], "s3"), p.P([(22, 1), (16, 1), (13, 12), (18, 13)], "s4"), p.E(7, 11, 17, 17, "steel2"), p.E(10, 14, 11, 11, "wall"), p.R(15, 16, 2, 7, "ink"), p.R(14, 17, 1, 1, "ink")
    elif name == "mail":
        p.O(2, 6, 26, 19, "wall"), p.L([(3, 7), (15, 17), (26, 7)], "ink", 2), p.E(12, 13, 7, 7, "pink")
    elif name == "crate":
        p.O(3, 8, 24, 20, "wood"), p.R(4, 9, 22, 2, "wood3"), p.L([(4, 27), (26, 9)], "wood2", 3), p.O(3, 8, 24, 4, "wood3"), p.O(3, 24, 24, 4, "wood3")
    return p.im


def shuttle(c):
    """Two cars, as small as the houses of halts.webp."""
    p = Pen((64, 16), c)
    p.R(2, 13, 60, 1, "ink")
    p.O(1, 2, 28, 11, "wall"), p.P([(32, 2), (54, 2), (60, 7), (62, 12), (32, 12)], "wall")
    p.R(30, 5, 2, 7, "ink")
    for x in (3, 9, 15, 21, 34, 40, 46):
        p.R(x, 4, 5, 4, "glass"), p.R(x, 4, 5, 1, "glass2")
    p.P([(52, 4), (54, 4), (58, 8), (52, 8)], "glass", None)
    p.R(2, 10, 26, 1, "s3"), p.R(33, 10, 28, 1, "s3"), p.R(59, 9, 2, 1, "lamp")
    for x in (4, 21, 35, 53):
        p.R(x, 13, 4, 2, "ink"), p.R(x + 1, 13, 2, 1, "steel2")
    p.R(12, 0, 6, 1, "steel2"), p.R(42, 0, 6, 1, "steel2")
    return p.im


def loco(c):
    """The engine of the goods train, side on."""
    p = Pen((132, 72), c)
    p.R(2, 62, 128, 4, "ink"), p.R(4, 63, 124, 1, "steel3")
    p.O(6, 26, 52, 36, "roof"), p.O(58, 14, 40, 48, "roof")
    p.P([(97, 30), (116, 34), (126, 50), (126, 61), (97, 61)], "roof")
    p.R(7, 48, 118, 7, "wall"), p.R(7, 48, 118, 1, "ink"), p.R(7, 54, 118, 1, "ink"), p.R(8, 50, 50, 2, "pink")
    p.R(7, 27, 50, 3, "roof2"), p.R(59, 15, 38, 3, "roof2"), p.R(55, 11, 46, 4, "ink"), p.R(56, 12, 44, 1, "steel2")
    p.win(63, 21, 13, 16, 1, 1, 1), p.win(80, 21, 14, 16, 1, 1, 1)
    p.R(84, 27, 4, 4, "ink"), p.R(83, 31, 7, 5, "ink"), p.R(84, 26, 1, 1, "ink"), p.R(87, 26, 1, 1, "ink")  # who is driving
    for x in range(12, 54, 6):
        p.R(x, 34, 3, 10, "roof3"), p.R(x, 34, 3, 1, "ink")
    p.O(14, 18, 14, 9, "steel"), p.O(36, 20, 12, 7, "steel2"), p.R(18, 14, 6, 4, "ink")
    p.P([(101, 34), (114, 37), (119, 46), (101, 46)], "glass"), p.L([(104, 44), (112, 38)], "glass2")
    p.O(117, 51, 8, 5, "lamp"), p.O(122, 58, 8, 4, "steel3")
    p.E(66, 40, 9, 7, "wall"), p.R(65, 43, 11, 2, "ink")
    for x in (12, 34, 72, 98):
        p.E(x, 56, 16, 16, "ink"), p.E(x + 3, 59, 10, 10, "steel2"), p.E(x + 6, 62, 4, 4, "ink")
    p.R(20, 63, 24, 2, "steel2"), p.R(80, 63, 28, 2, "steel2")
    return p.im


def verge(w=256, h=12):
    """Grass along the top of the ground, as a mask."""
    im = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d, r = ImageDraw.Draw(im), random.Random(5)
    for x in range(w):
        a = 2 * math.pi * x / w
        y = 7 + 1.6 * math.sin(a * 3) + 1.2 * math.sin(a * 7 + 1)
        if r.random() < 0.34:
            y -= r.choice((1, 2, 2, 3, 5))
        d.line([(x, round(y)), (x, h)], fill="#ffffff")
    return im


# ------------------------------------------------------------------ stamps
def stamp(i, art):
    """A round station stamp in one ink: the building, its name round the
    edge, its number below."""
    n, k = 220, 4
    big = Image.new("L", (n * k, n * k), 0)
    d = ImageDraw.Draw(big)
    d.ellipse([2 * k, 2 * k, (n - 2) * k, (n - 2) * k], outline=255, width=6 * k)
    d.ellipse([39 * k, 39 * k, (n - 39) * k, (n - 39) * k], outline=255, width=2 * k)
    f = ImageFont.truetype(FONT, 20 * k)
    word = NAMES[i].upper()
    gaps = [f.getlength(ch) + 2.4 * k for ch in word]
    r = 88 * k
    size = 20 * k if sum(gaps) < r * math.pi * 1.12 else int(20 * k * r * math.pi * 1.12 / sum(gaps))
    f = ImageFont.truetype(FONT, size)
    gaps = [f.getlength(ch) + 2.4 * k for ch in word]
    a = -sum(gaps) / 2 / r

    def put(ch, ang, rad, font, flip=False):
        t = Image.new("L", (60 * k, 60 * k), 0)
        ImageDraw.Draw(t).text((30 * k, 30 * k), ch, font=font, fill=255, anchor="mm")
        t = t.rotate(-math.degrees(ang) + (180 if flip else 0), resample=Image.BICUBIC)
        x, y = n * k / 2 + math.sin(ang) * rad, n * k / 2 - math.cos(ang) * rad
        big.paste(255, (round(x) - 30 * k, round(y) - 30 * k), t)

    for ch, g in zip(word, gaps):
        a += g / 2 / r
        put(ch, a, r - 1 * k, f)
        a += g / 2 / r
    small = ImageFont.truetype(FONT, 13 * k)
    foot = f"KIM LINE  {i + 1:02d}"
    fg = [small.getlength(ch) + 1.6 * k for ch in foot]
    a = math.pi + sum(fg) / 2 / r
    for ch, g in zip(foot, fg):
        a -= g / 2 / r
        put(ch, a, r - 1 * k, small, True)
        a -= g / 2 / r
    big = big.resize((n, n), Image.LANCZOS)
    # the building in one ink: its lines, and its darker sides
    flat = Image.new("RGBA", art.size, "#ffffff")
    flat.alpha_composite(art)
    g = flat.convert("L")
    ink = g.point(lambda v: 255 if v < 116 else 0)
    half = g.point(lambda v: 255 if 116 <= v < 186 else 0)
    dots = Image.new("L", art.size, 0)
    dots.putdata([255 if (x + y) % 2 == 0 else 0 for y in range(art.size[1]) for x in range(art.size[0])])
    pic = ImageChops.lighter(ink, ImageChops.multiply(half, dots))
    hole = Image.new("L", (n, n), 0)
    ImageDraw.Draw(hole).ellipse([44, 44, n - 45, n - 45], fill=255)
    layer = Image.new("L", (n, n), 0)
    layer.paste(pic, ((n - W) // 2, 58))
    ImageDraw.Draw(layer).rectangle([0, 58 + H, n, 58 + H + 2], fill=255)
    big = ImageChops.lighter(big, ImageChops.multiply(layer, hole))
    # ink never takes evenly
    rnd = random.Random(40 + i)
    worn = Image.new("L", (n // 5, n // 5))
    worn.putdata([rnd.randrange(256) for _ in range((n // 5) ** 2)])
    worn = worn.resize((n, n), Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
    grain = Image.new("L", (n, n))
    grain.putdata([rnd.randrange(256) for _ in range(n * n)])
    keep = ImageChops.add(worn, grain, 2.0).point(lambda v: 255 if v > 74 else 96)
    return ImageChops.multiply(big, keep)


def halt(im, c):
    """A station a third of the size, still with its outline."""
    a = im.getchannel("A").resize((W // 3, H // 3), Image.BOX).point(lambda v: 255 if v > 90 else 0)
    flat = Image.new("RGBA", im.size, c["ink"])
    flat.alpha_composite(im)
    small = flat.convert("RGB").resize((W // 3, H // 3), Image.BOX).filter(ImageFilter.UnsharpMask(radius=1, percent=110, threshold=0)).convert("RGBA")
    small.putalpha(a)
    return small


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    sheet = Image.new("RGBA", (W * 5, H * 4), (0, 0, 0, 0))
    halts = Image.new("RGBA", (W // 3 * 10, H // 3 * 2), (0, 0, 0, 0))
    stamps = Image.new("RGBA", (220 * 5, 220 * 2), (0, 0, 0, 0))
    for i, draw in enumerate(STATIONS):
        for j, c in enumerate((DAY, NIGHT)):
            p = Pen((W, H), c, seed=i + 1)
            draw(p)
            sheet.paste(p.im, (i % 5 * W, (i // 5 + j * 2) * H))
            halts.paste(halt(p.im, c), (i * (W // 3), j * (H // 3)))
            if c is DAY:
                m = Image.new("RGBA", (220, 220), "#ffffff")
                m.putalpha(stamp(i, p.im))
                stamps.paste(m, (i % 5 * 220, i // 5 * 220))
    halts = halts.quantize(96, method=Image.Quantize.FASTOCTREE).convert("RGBA")
    icons = Image.new("RGBA", (I * len(ICONS), I * 2), (0, 0, 0, 0))
    for i, n in enumerate(ICONS):
        icons.paste(icon(n, DAY), (i * I, 0)), icons.paste(icon(n, NIGHT), (i * I, I))
    trains = Image.new("RGBA", (64, 32), (0, 0, 0, 0))
    trains.paste(shuttle(DAY), (0, 0)), trains.paste(shuttle(NIGHT), (0, 16))
    engines = Image.new("RGBA", (132, 144), (0, 0, 0, 0))
    engines.paste(loco(DAY), (0, 0)), engines.paste(loco(NIGHT), (0, 72))
    for name, im in (("loco", engines), ("stations", sheet), ("halts", halts), ("stamps", stamps), ("icons", icons), ("shuttle", trains), ("verge", verge())):
        f = OUT / f"{name}.webp"
        im.save(f, "WEBP", lossless=True, method=6)
        print(f.relative_to(ROOT).as_posix(), im.size, f.stat().st_size // 1024, "KB")
