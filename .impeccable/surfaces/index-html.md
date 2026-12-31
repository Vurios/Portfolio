---
version: 1
slug: "index-html"
primary_target: "index.html"
related_targets: []
---

# Surface: index.html (single-page portfolio)

Scope: whole site, one scrolling page. Visitor mode: Experience (portfolio) with a Read register — the work and credentials lead, the interface recedes.

Audience and job: recruiters, internship coordinators, hackathon organizers verifying Kim De Guzman's credentials and projects in under two minutes, often on a phone from a resume or LinkedIn link. Action: contact via email/phone or open GitHub/LinkedIn.

Proof/content: real content supplied by Kim only: education, skill groups, internships and trainings, five projects with screenshots and films, awards, certificates, contact links. Missing files fall back to placeholders at their final paths.

Constraints: plain HTML/CSS/JS, zero build, Vercel static. Visual world: Kim TV, a pixel broadcast, kept distinct from Kim's GitHub profile (requested 2026-11-30, and asked for again on 2026-12-31 in new colours with a Japanese feel). Backgrounds never move with the page or the pointer (Kim, 2026-12-31).

## Direction contract

THESIS: Kim TV. The developer is the show: channel 01 is Kim at the anchor desk, and every other channel is something Kim shipped. Playful in the set and the motion, plain and readable in the content.

OWN-WORLD: a colour set in a black and white world. Night (default) #0a0a0a / surface #141414 / white type and main button; day (studio lights): plain white page and surfaces, ink #111111 outlines, hard shadows and main button, a light grey rail under colour bars. Colour only for what is alive or lit (pink blossom, gold moon, windows, lanterns, bridge, the set and its picture) and for small marks, where sections take turns with blossom #ff94bf, gold #ffd66b and wisteria #c8acff (magenta #b02070 and violet #6238b0 by day). No orange, red, green or blue. Jersey 10 (10px grid) for titles, Silkscreen (8px grid) for on-screen labels and keys, DotGothic16 (16px grid) for Japanese, Atkinson Hyperlegible Next for reading, Atkinson Hyperlegible Mono for labels. Square corners, 2px outlines, hard offset shadows, label tabs on frame edges, colour-bar rules, faint scanlines at night.

STORY: visitor meets Kim's face on the set, reads the name and roles, flips through the projects on the remote (or watches it surf), finds the NASA Space Apps win in About and Achievements (never the headline), and leaves through the email key to channel 07, the empty set waiting for their project, and the closing shot: the same set from further back, to be continued, with Kuro asleep beside it.

FIRST VIEWPORT: fixed sidebar nav (>=1024px) with the ON AIR status, Philippine clock and numbered anchors. Hero: text left (ON AIR pill, typed name, typed roles, intro, email and resume keys, socials), the ivory set right on a low cabinet that holds its guide and remote, a low moon and a cherry branch behind it; on narrow screens the set comes first. Kuro sits on the set.

FORM: numbered long scroll; project cards carry their channel, open on that channel's title card at full size (a centred stack: mark, name, one line in pixel type), a thumbnail strip of every picture and a "watch on kim tv" key back to the set.

CLOSING SHOT: the footer, in the page's own column beside the rail, about 380px tall (tools/scenery.py). No sky and no upper edge: the town rises out of the page's colour. Words at the left, a cord of five lanterns at the right that link to the projects; under them a canal with a bridge, pagoda and gold moon in the middle, Kim TV and Kuro's cushion right of it, the hero's cherry tree at the right. The TV says つづく.

KURO: a seat in every section, on the top edge of the frame, card or certificate; the set in the hero; the cushion in the footer. Never on words. His bubble opens beside him.

FINISH: unreviewed and undocumented is unfinished.
