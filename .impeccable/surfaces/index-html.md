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

OWN-WORLD: indigo and ink. Night (default) #0b0f1e / surface #12182e / ink #f0f4ff, indigo light #8bb0ff, pale blue-green #7fd6e0, pale gold #f3de96; day (studio lights): plain white page and surfaces, ink #12172e outlines and hard shadows, indigo #26469e, blossom #f6cdd9 tabs, a tinted rail under colour bars. Blossom is nearly white and kept to small places. No orange, red or green. Jersey 10 (10px grid) for titles, Silkscreen (8px grid) for on-screen labels and keys, DotGothic16 (16px grid) for Japanese, Atkinson Hyperlegible Next for reading, Atkinson Hyperlegible Mono for labels. Square corners, 2px outlines, hard offset shadows, label tabs on frame edges, colour-bar rules, faint scanlines at night.

STORY: visitor meets Kim's face on the set, reads the name and roles, flips through the projects on the remote (or watches it surf), finds the NASA Space Apps win in About and Achievements (never the headline), and leaves through the email key to channel 07, the empty set waiting for their project, and the end card: the old town across a lake, to be continued.

FIRST VIEWPORT: fixed sidebar nav (>=1024px) with the ON AIR status, Philippine clock and numbered anchors. Hero: text left (ON AIR pill, typed name, typed roles, intro, email and resume keys, socials), the indigo set right with its guide and remote, the moon and a cherry branch behind it; on narrow screens the set comes first. Kuro sits on the set.

FORM: numbered long scroll; project cards carry their channel, open on that channel's title card at full size (a centred stack: mark, name, one line in pixel type), a thumbnail strip of every picture and a "watch on kim tv" key back to the set.

END CARD: full-width footer scene (js/scene.js), over the sidebar. Words and links in the sky; pagoda and moon in the middle, gate and Kim TV at the left, cherry tree at the right. The TV says つづく.

FINISH: unreviewed and undocumented is unfinished.
