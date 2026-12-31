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
js/main.js            # carousels and their thumbnail strips, lightbox, theme, mobile menu, split flaps, the railway along the bottom, station stamps, reveals, clocks
js/ride.js            # the two landscapes: the crossing at the top and the last stop at the foot (WebGL)
js/kuro.js            # Kuro, the cat: oneko.js sprites/idle logic (MIT) with smooth movement, wander / follow / stay modes, petting, drag, speech bubble, favicon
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
  ride/                 # the landscapes' parts (atlas, train and station) and the stills shown without WebGL
  thumbs/               # 208px copies of the project pictures for the thumbnail strips (tools/thumbs.py)
tools/                # authoring tools, run by hand; the site never needs them
  ride/                 # scene.py draws the landscapes' parts (needs Pillow and NumPy); stills.mjs photographs
                        # the finished pictures and og.png (needs Chrome and Pillow)
  tv-frames.py          # from the earlier Kim TV design, kept because covers.py uses it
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

Kuro, the black cat, is built on [oneko.js](https://github.com/adryd325/oneko.js) by adryd (MIT, license kept in `js/kuro.js`). He sits on the page and scrolls with it. Clicking him (tapping, on phones) opens his tricks: **play ball** (click or tap the yarn ball to throw it; he chases, pounces and bats it back), **follow me** (desktop), **roam around**, **stay here** and **take a nap**. Roaming, he catches up when you scroll away from him, and he says a line about each section the first time you reach it. He reacts to films playing, the theme switch, copying the email and opening the resume. Drag him anywhere and he stays there; rest the cursor on him to pet him (the cursor turns to a grab hand and a tag says what he does). He remembers his mode and spot between visits. His sprite sheet is `assets/kuro/jess.png`; swap that file for another 256x128 oneko-layout sheet to change his look. The favicon is his face, cropped from the same sheet at runtime; there is no committed favicon file.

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

**Portrait**: overwrite `assets/profile/kim.png` (transparent PNG, square), then run `tools/ride/stills.mjs` to retake `og.png`, the card that links to the site show.

## Deployment

Live on Vercel as a static site with zero configuration. Every push to `main` redeploys. [.vercelignore](.vercelignore) keeps the deploy to the site itself, so the docs, the tools and the full-size originals stay in the repo only.

## Design

The Kim Line: a scenic railway. The page is a ride with ten stations. At the top the train crosses a lake on its viaduct; at the foot it stands at the last stop, across the water from a city. The light theme rides from morning to dusk and the dark one from the blue hour to a full moon. The theme follows the visitor's system until they choose one.

Between the two, the page keeps riding. The country the line runs through goes by behind it as it scrolls: woods in blossom, the coast, a city, open water, with the light changing from one station to the next. It stands still while you read. Every section is a station: a pixel-art building on a platform, its name in poster letters, the stops on either side as links, and an ink stamp that comes down when you arrive. A small railway runs along the bottom of the window with the ten stations and a train where you are; a station lights up once you have been there, and the stamp card in Contact collects all ten stamps (kept in the visitor's own browser).

The header is a departures board on split flaps with a station clock set to Kim's time. Kim's name stands in the first landscape as large as its hills, with the lake mirroring it. Services are a departures board too, education is two tickets, skills are a goods train with a crate for each tool, and internships run along a branch line. Kuro is the stationmaster.

Panels are enamel signs, white with an ink rim, or midnight at night. Colour comes from the landscapes, the stations, the projects and the photographs. Yellow is the paving at a platform's edge and the light on the boards, indigo marks links, and blossom pink is for honours and stamps. There is no green, orange or red in the page's own design. Dela Gothic One for lettering, Zen Maru Gothic to read, DotGothic16 for the clock and the lit boards, all served from `assets/fonts/` under the Open Font License.

The landscapes are pixel art put together in the browser by [js/ride.js](js/ride.js). [tools/ride/scene.py](tools/ride/scene.py) draws the clouds, hills, woods, city and tree as grey layers, and the train and station as sprites. A shader gives each layer sixteen colours for the time of day, moves the clouds and the train, and mirrors the scene in the water. The colours are the `LIGHT` table at the top of `js/ride.js`. The name is the page's real `h1`: the stylesheet sizes and places it, and the shader draws it in the same spot so the hills can stand in front of it. The pictures rest while they are off screen, and stand still under reduced motion. After changing them, run the tools in `tools/ride/`. [tools/ride/stations.py](tools/ride/stations.py) draws the ten stations, their stamps, the goods engine and the small icons.

The NASA Space Apps win is on the page without being the headline: the About card, the Pieces of Home awards and the Achievements section carry it, and the hero does not.

The earlier designs are in the history: the monochrome first version, the pixel mission-control one, and Kim TV.
