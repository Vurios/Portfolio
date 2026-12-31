# Adrian Kim P. De Guzman — Portfolio

Personal portfolio of Adrian Kim P. De Guzman, Information Technology student and full-stack developer based in Ligao City, Albay, Philippines.

Live at <https://kim-deguzman.vercel.app>

Single-page static site: plain HTML, CSS, and JavaScript. No framework, no build step.

## Preview locally

Open `index.html` directly in a browser, or serve the folder so fonts and relative paths behave exactly like production:

```bash
# Python
python -m http.server 8000

# or Node
npx serve .
```

Then visit <http://localhost:8000>.

## Structure

```
index.html            # the whole site
resume.pdf            # shown by "view resume": a viewer dialog on desktop, the file itself on phones
css/styles.css        # tokens, layout, components, motion
js/images.js          # the image lists: one entry per project / achievement
js/main.js            # carousels and their thumbnail strips, lightbox, theme, mobile menu, active nav, reveals, typed name and roles, clock
js/pixel.js           # the pixel art: Kim TV in the hero, section glyphs, service icons, envelopes, channel 07 in Contact, remote keys
js/kuro.js            # Kuro, the cat: oneko.js sprites/idle logic (MIT) with smooth movement, a seat in every section, follow / stay modes, petting, drag, speech bubble, favicon
assets/
  images/projects/      # one folder per project, numbered in display order
  images/achievements/  # one folder per award, numbered in display order
  images/internships/   # internship completion certificates (single image each)
  images/certificates/  # certificate scans (single image each)
  images/_originals/    # every photo at full resolution, as delivered (kept in the repo, not deployed)
  images/_unused/       # shot but not published, with the reason in git log (not deployed)
  profile/              # portrait (kim.png), Open Graph card
  films/                # Pieces of Home trailer (0:57) and DevTayo launch film (2:54), with posters and subtitles
  kuro/jess.png         # Kuro's sprite sheet: 256x128, 8x4 cells of 32x32, oneko layout
  tv/                   # Kim TV's frames: Kim at the anchor desk (and a blink) at 192 x 144, one per project at 96 x 72; the moon behind the set
  scene/                # the closing shot at the foot of the page, by day and by night
  fonts/                # the page's fonts, with their licence
  thumbs/               # 208px copies of the project pictures for the thumbnail strips (tools/thumbs.py)
tools/                # authoring tools, run by hand; the site never needs them
  tv-frames.py          # makes assets/tv/ from the portrait and the project pictures (needs Pillow)
  scenery.py            # draws the closing shot, and the moon and branch behind the set (needs Pillow and NumPy)
  stills.mjs            # photographs the hero for og.png (needs Chrome and Pillow)
  fonts/                # the full DotGothic16, for the Japanese in the pictures
  frames/               # draws the scene each project screenshot sits in: one file per project, a shared
                        # kit, and render.mjs, which saves them to framed/ (needs Chrome and Pillow)
  covers.py             # makes the older title cards (00-cover.webp) (needs Pillow; Segoe UI for one name)
  make-phone-slide.mjs  # composes portrait app screenshots into one plain landscape picture
  thumbs.py             # makes assets/thumbs/ for every picture the project cards list (needs Pillow)
PRODUCT.md            # who the site is for, what it must do, its look (read by the impeccable design skill)
.impeccable/          # impeccable's notes on the page
.claude/              # the impeccable skill and its helper agents, for Claude Code
.vercelignore         # Vercel ships only index.html, resume.pdf, css/, js/ and assets/
private/              # gitignored, kept on this machine only: the source photo and the resume sources
                      # (resume.pdf is exported from private/resumes/; the photo version never ships)
```

Kuro, the black cat, is built on [oneko.js](https://github.com/adryd325/oneko.js) by adryd (MIT, license kept in `js/kuro.js`). He has a seat in every part of the page, always on top of something and never on the words: the set in the hero, the top edge of the frame, card or certificate you have reached, and his own cushion at the foot of the page, where he goes to sleep. When his seat scrolls away he hops onto the next one, and now and then he walks a few steps along his edge. On an edge his bubble opens beside him, in the gap between the title and the frame, and stays shut if it would cover text. Clicking him (tapping, on phones) opens his tricks: **play ball** (click or tap the yarn ball to throw it; he chases, pounces and bats it back), **follow me** (desktop), **keep me company** (back to his seats), **stay here** and **take a nap**. He says a line about each section the first time you reach it. He reacts to films playing, the theme switch, copying the email and opening the resume. Drag him anywhere and he stays there; rest the cursor on him to pet him (the cursor turns to a grab hand and a tag says what he does). He remembers his mode and spot between visits. His sprite sheet is `assets/kuro/jess.png`; swap that file for another 256x128 oneko-layout sheet to change his look. The favicon is his face, cropped from the same sheet at runtime; there is no committed favicon file.

## Adding images

**Projects and achievements** use carousels. The lists live in
[js/images.js](js/images.js), one entry per card:

```js
"ibalong-2026": {
  title: "Ibalong Festival Hackathon 2026",
  images: [
    {
      src: "assets/images/achievements/ibalong-2026/01-3rd-place-award-card.jpg",
      w: 1080, h: 1080,               // intrinsic size, so nothing shifts on load
      alt: "What the picture shows.", // for someone who cannot see it
      pos: "center 62%",              // optional, when a centre crop cuts the point
      caption: "3rd Place · Bantong Award" // optional chip on the slide
    }
  ]
}
```

After adding or changing project pictures, run `python -I tools/thumbs.py`
so the thumbnail strip has small copies to show (without them it falls back
to the full pictures, which is slower). It reads the lists in
`js/images.js` and clears the copies no card lists any more.

Files live one folder per item, named with the order prefix that is their
display order: `01-`, `02-`, `03-`. The first image is the cover, and it is
the one the card shows. Order the rest as a story — the finished thing, then
the moment, then the details.

**Framed screenshots.** No project picture is shown bare. Each real
screenshot sits in a still scene drawn for it, with a title that says in a few
words what you are looking at. Two rules hold for every scene: the screen is
whole, with nothing cut off it and nothing lying on it, and the props have the
margins to themselves, three down each side. Every project has a world of its
own:

| Project | The scene | What explains the screen |
|---|---|---|
| Pieces of Home | a cut-paper shadow box, with ornaments on threads and the chapter's machine on the ground | a paper label standing in front |
| DevTayo | a design canvas with die-cut stickers and the tool's own bar; a teammate has hold of the frame | the frame's name tag |
| SARO | a billboard at the foot of Mayon; the sky, the traffic and the people follow the subject | signs along the street |
| ARGUSPH | a case file under the desk lamp, with an officer's things around it | numbered markers on the print's edge, and their key |
| Library system | a catalogue card pulled up between the shelves, with a real Dewey number and Kuro somewhere on them | the drawer labels |

The scenes are code: `tools/frames/<project>.mjs`, with the shapes in
`kit.mjs`. `node tools/frames/render.mjs saro/03` saves one scene, no argument
saves all of them, to the project's `framed/` folder: `<shot>.webp`,
1920 x 1200, for the viewer (`src` in `js/images.js`), and `<shot>-card.webp`,
the same picture 1280 wide and a touch sharper, for the card (`card`). Run
`python -I tools/thumbs.py` after. Framed pictures are never cropped
(`whole: true`). Phone scenes, SARO's screens and DevTayo's use the full-size
captures in `_originals/`; the login pages leave out only the empty page round
them.

The plain screenshots stay beside them (`raw` in `js/images.js`), and the
lightbox has a "Screenshot only" button that shows them larger.

The older title cards (`00-cover.webp`, from `tools/covers.py`) are kept for
the tool but no longer shown or deployed, and neither are the `01-logo.webp`
files.

Every listed file becomes a slide at once. The first two pictures load with
the card; the others load when they are next to the one showing.
A file that fails to load leaves its slide on the initials plate, so a card
can be listed before its screenshots exist. With two or more images, the
`1 / n` tally shows at all times (on a framed picture, on hover) and the arrows come up on hover; project
cards also get a strip of thumbnails under the frame (films marked with a
play key) that shares one row and, where it cannot fit, scrolls without a
bar and fades at the edge that has more. The smaller galleries get dots.
Cards that hold a gallery do not lift on hover. A picture close to the frame's shape fills it; any other shows whole, on
bands of its own edge colours. Every frame opens the lightbox on click, with
arrow keys, swipe and Esc. Films are slides in the lightbox too, with their
own controls and full-screen button; the arrow keys leave a focused film to
seek, and closing or moving on stops it.

| Card | Config key | Folder |
|---|---|---|
| Pieces of Home | `projects["pieces-of-home"]` | `assets/images/projects/pieces-of-home/` |
| DevTayo | `projects.devtayo` | `assets/images/projects/devtayo/` |
| SARO | `projects.saro` | `assets/images/projects/saro/` |
| ARGUSPH | `projects.argusph` | `assets/images/projects/argusph/` |
| AI-Integrated Book Collection System With Data Analytics | `projects["library-assistant"]` | `assets/images/projects/library-assistant/` |
| NASA Space Apps Challenge 2026 | `achievements["nasa-space-apps-2026"]` | `assets/images/achievements/nasa-space-apps-2026/` |
| Ibalong Hackathon 2026 | `achievements["ibalong-2026"]` | `assets/images/achievements/ibalong-2026/` |
| AI4AI Fair 2026 | `achievements["ai4ai-2026"]` | `assets/images/achievements/ai4ai-2026/` |

**Films** come right after the cover in their project's carousel: an entry with
`type: "film"` in `js/images.js` (src, poster, duration, optional subtitle
tracks). The poster shows until play; the play key always sits in the poster's
bottom-left corner, and the project's "watch the trailer" / "watch the launch
film" button plays it in place. One film plays at a time. DevTayo's card
also has a "visit the site" button to devtayo.pages.dev, next to the launch
film, as Pieces of Home has "play the game".

**Award certificates** (first three rows of the Certificates section) are single
images referenced directly in `index.html`:

| Card | Path |
|---|---|
| Galactic Problem Solver, NASA Space Apps Challenge 2026 | `assets/images/certificates/nasa-space-apps-2026-galactic-problem-solver.jpg` |
| 3rd Place Certificate, Ibalong Hackathon | `assets/images/achievements/ibalong-cert.jpg` |
| 1st Runner-Up Certificate, AI4AI Fair | `assets/images/achievements/ai4ai-cert.jpg` |

**Internship certificates** are single images referenced directly in `index.html`:

| Entry | Path |
|---|---|
| NRG Info-Tech / TESDA (Programming NC III) | `assets/images/internships/tesda.jpg` |
| Ollopa Corporation | `assets/images/internships/ollopa.jpg` |
| Knowles Training Institute | `assets/images/internships/KnowlesCert.png` |

**Certificates** are single images referenced directly in `index.html`:

| Certificate | Path |
|---|---|
| Practical Applications of AI for Daily Use | `assets/images/certificates/albay-ai-practical-applications.jpg` |
| Introduction to Cybersecurity | `assets/images/certificates/cisco-intro-cybersecurity.jpg` (not supplied yet) |
| Junior Cybersecurity Analyst | `assets/images/certificates/cisco-junior-cybersecurity-analyst.jpg` (not supplied yet) |

Certificate thumbnails open the same lightbox once their file loads, so the
certificate can be read; the ones still missing keep their placeholder and
stay inert.

**Sizing**: keep the full-resolution file in `assets/images/_originals/` and
publish a resized progressive JPEG — under about 150 KB for a cover or card,
under about 300 KB for a gallery image, longest edge 1200 to 1600 px.
Certificates are only resized and compressed, never cropped or retouched.

**Portrait**: overwrite `assets/profile/kim.png` (transparent PNG, square), then run `tools/tv-frames.py` and, with the site being served, `node tools/stills.mjs <address>`, which retakes `og.png`, the card that links to the site show. Kim TV's channel 01 is made from it by `tools/tv-frames.py`; only the eyes' boxes (`EYES`, which the blink shuts) are measured on this photo, so a new photo needs them measured again.

## Deployment

Live on Vercel as a static site with zero configuration. Every push to `main` redeploys. [.vercelignore](.vercelignore) keeps the deploy to the site itself, so the docs, the tools and the full-size originals stay in the repo only.

## Design

Kim TV: the last show of the night, in pixels, a colour set in a black and white world, its own look and not a copy of the [GitHub profile](https://github.com/Vurios). The dark theme (the default) is white on black; the light one is the same studio with every light on: a plain white page, white panels with ink outlines and ink hard shadows, frame tabs in blossom, and a tinted rail under a strip of the set's colour bars (`Day: studio lights` in the stylesheet, scoped to the light theme). The page, its panels, its type and its main button are black and white in both themes. Colour is kept for what is alive or lit (the blossom, the gold moon, windows and lanterns, the bridge, the set and what is on it) and for the small marks that say where you are. The sections take turns with blossom, gold and wisteria for their number, glyph, tab, dates and marks (blossom and wisteria by day, since gold is too pale to read on white). The page's own design has no orange, red, green or blue; projects and photographs keep their colours. Every section carries its name in Japanese beside the title, as set dressing (hidden from screen readers).

Jersey 10 is for titles, Silkscreen for the screen's labels, DotGothic16 for the Japanese, and Atkinson Hyperlegible Next and Mono are to read. All of them are kept in `assets/fonts/`, so the page asks nothing of another server. DotGothic16 is cut down to the characters the page uses; a new Japanese word needs it cut again from `tools/fonts/`. Square pixel corners, hard shadows, a colour-bar rule after every section title, and sections that switch on like a set. The theme switch is a circle that opens from the toggle in 640 ms; no colour eases under it.

Nothing in the background moves with the page or the pointer.

The hero is a retro set in white with a black face, a violet panel and gold knobs, made by [js/pixel.js](js/pixel.js), with a gold moon and a cherry branch behind it; the moon, the set's light and its two aerials all share the set's middle. It stands on a low cabinet whose front is the guide and the remote. Channel 01 is Kim at the anchor desk of a late-night show. It has twice the screen's density: the canvas behind the 96 x 72 screen is 192 x 144, the set is drawn in 2 x 2 dots like every channel, and Kim in single ones, the photo shrunk into 32 colours with no dither, so the face has the dots to be Kim's and is still pixel art, with a rim of the window's light on the hair. At 96 x 72 the face had 25 dots across, and every way of drawing it came out distorted. It blinks now and then. Behind is the studio window with the city at night, the moon and a pagoda whose light blinks, under a lit sign that says on air (放送中); on the desk, a monitor with an editor full of code and a blinking cursor, and a small trophy that glints. The lower third flips through who Kim is. Channels 02 to 06 are the projects, made from their own pictures by [tools/tv-frames.py](tools/tv-frames.py) and centred in the picture above the lower third: Pieces of Home on its title screen (the game's hints painted out), DevTayo as its cover sets it, the mark over Tara, build with tayo. under it, and SARO, ARGUSPH and the library system (as Bicol University) as a centred stack of their mark, their name and one line in pixel type. The same title cards, at full size, are the covers of the project cards ([tools/covers.py](tools/covers.py)). The remote changes channel (with a burst of static), turns the set off (the picture folds to a line, then a dot) and pauses it; the screen's light spills onto the page in the colour of what is on; every project card has a "watch on kim tv" key. Contact ends on channel 07, an empty set waiting for your project. Kuro sits on top of the set on a first visit and likes sitting on the top edges of frames and cards. With reduced motion the set holds still on channel 01.

The NASA Space Apps win is on the page without being the headline: the About trophy card, the Pieces of Home awards and the Achievements section carry it, and the set itself shows no award.

The page ends on the same set seen from further back: Kim TV on a wooden porch by a canal in an old town, with the hero's moon behind a pagoda and broken on the water, a round bridge, its cherry tree, an aerial on every roof, and a cushion for Kuro. A cord of five paper lanterns hangs over it, one for each project's channel, and each is a link back to that project (drawn by js/pixel.js, `data-px-lantern`). The set shows つづく, "to be continued", the card a Japanese series ends its episodes with. The footer keeps to the page's own column beside the rail, and the picture has no sky of its own: the haze over the town thins out dot by dot until only the page is left, so there is no edge between Contact and the footer. It is about 380 px tall. [tools/scenery.py](tools/scenery.py) draws the picture, 800 x 84 dots, one file by day and one by night; nothing in it moves but Kuro, and a lantern when you reach for it.

The earlier designs are in the history: the monochrome first version, a pixel mission-control one, Kim TV in plum and red, and the Kim Line, a scenic railway that stood in for it on 2026-12-31.
