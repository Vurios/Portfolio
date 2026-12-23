"""Cut the pieces the projects' live slides are built from.

Each project opens on three animated slides (js/decks.js, css/decks.css).
What they show of an app is cut from the project's own screenshots, small
enough to load with the card:

    python -I tools/deck-parts.py

writes assets/images/projects/<project>/deck/*.webp. Boxes are in pixels of
the 1600 x 1000 screenshot. Needs Pillow.
"""
from pathlib import Path

from PIL import Image

PROJECTS = Path(__file__).resolve().parent.parent / "assets" / "images" / "projects"

# project: {piece: (screenshot, box, width to save at)}
PARTS = {
    "pieces-of-home": {
        "moon": ("04-tranquility-base", (430, 292, 1130, 980), 520),
        "mars": ("05-opportunity-on-mars", (470, 150, 1270, 935), 520),
        "flight": ("06-ingenuity-true-story", (430, 120, 1090, 640), 520),
        "workshop": ("02-dads-workbench", (258, 0, 1470, 757), 1000),
    },
    "devtayo": {
        "id-carmela": ("04-find-teammates", (318, 573, 607, 953), 320),
        "id-marco": ("04-find-teammates", (623, 573, 912, 953), 320),
        "feed": ("03-community-feed", (0, 0, 1600, 1000), 760),
        "match": ("04-find-teammates", (0, 0, 1600, 1000), 760),
        "project": ("06-project-page", (0, 0, 1600, 1000), 760),
        "board": ("05-projects-leaderboard", (0, 0, 1600, 1000), 760),
    },
    "saro": {
        "map": ("02-operations-hero", (860, 232, 1226, 598), 520),
        "form": ("05-mobile-app", (626, 110, 975, 890), 300),
        "pin": ("03-track-a-report", (1147, 160, 1572, 444), 420),
        "fixed": ("03-track-a-report", (1147, 460, 1572, 632), 420),
    },
    "argusph": {
        "map": ("04-crime-map", (374, 368, 1262, 918), 900),
        "overview": ("03-station-overview", (240, 90, 1600, 640), 640),
        "broadcast": ("05-emergency-broadcast", (240, 90, 1180, 676), 560),
        "home": ("06-mobile-app", (201, 142, 534, 856), 340),
        "alert": ("06-mobile-app", (211, 274, 523, 364), 420),
        "report": ("06-mobile-app", (208, 393, 526, 502), 420),
        "field": ("06-mobile-app", (602, 286, 984, 634), 420),
    },
    "library-assistant": {
        "report": ("07-narrative-report", (305, 105, 1548, 884), 760),
    },
}


def wordmark():
    """DevTayo's wordmark from its logo picture, off its navy ground."""
    im = Image.open(PROJECTS / "devtayo" / "01-logo.webp").convert("RGB")
    alpha = im.getchannel("R").point(lambda v: max(0, min(255, round((v - 54) * 1.32))))
    ink = Image.new("RGB", im.size, (252, 249, 242))
    ink.paste((245, 196, 182), (245, 346, 311, 410))  # the coral dot
    ink.putalpha(alpha)
    ink = ink.crop((248, 228, 1354, 438))
    ink.resize((560, round(560 * ink.height / ink.width)), Image.LANCZOS).save(
        PROJECTS / "devtayo" / "deck" / "wordmark.webp", "WEBP", quality=90, method=6
    )


def main():
    wordmark()
    total = 0
    for project, parts in PARTS.items():
        out = PROJECTS / project / "deck"
        out.mkdir(exist_ok=True)
        for name, (shot, box, width) in parts.items():
            im = Image.open(PROJECTS / project / f"{shot}.webp").convert("RGB").crop(box)
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
            im.save(out / f"{name}.webp", "WEBP", quality=82, method=6)
            total += (out / f"{name}.webp").stat().st_size
    print(f"{sum(map(len, PARTS.values()))} pieces, {total // 1024} KB")


if __name__ == "__main__":
    main()
