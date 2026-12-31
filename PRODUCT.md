# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Static HTML, CSS, and JavaScript. No framework, no bundler, no npm install required to run. Deploy target is Vercel as a zero-config static site; source is pushed to GitHub. `.vercelignore` limits the deploy to index.html, resume.pdf, css/, js/ and assets/.

## Users

Primary: recruiters, hiring managers, internship coordinators, and hackathon/competition organizers evaluating Adrian Kim P. De Guzman ("Kim") for internships, freelance work, or entry-level developer roles. They arrive from a resume, LinkedIn, GitHub, or a shared link, usually on a phone or laptop, and want to verify credentials and see real project work within a minute or two.

Secondary (inferred from brief, not confirmed): classmates, professors, and collaborators who want contact details or a quick look at Kim's projects.

## Product Purpose

A single-page personal portfolio that presents Kim as an Information Technology student and full-stack developer. It exists so that anyone evaluating Kim can see, in one place, who he is, where he studies, what he can build, where he has worked, what he has shipped, and how to reach him. Success is a visitor forming a clear, credible picture of Kim's skills and contacting him via email, phone, GitHub, LinkedIn, or Facebook.

## Positioning

A BSIT student who has already shipped full-stack, AI-integrated civic tech platforms end to end (SARO, ARGUSPH, the Intelligent Library Assistant), placed in regional hackathons, and worked in remote international internships. The distinguishing claim is breadth backed by real, named deliverables: database architecture through mobile and web interfaces, across web, mobile, and civic-tech systems, while still a student in Ligao City, Albay.

## Operating Context

- The site is viewed from resume/LinkedIn links, often on mobile first.
- Content is maintained by Kim directly by editing HTML and dropping image files into pre-wired asset folders; there is no CMS or build step.
- Repository lives on GitHub (github.com/Vurios); hosting is Vercel static deploy.

## Capabilities and Constraints

Sections, in order: Hero (Kim TV), 01 About, 02 Services, 03 Education, 04 Skills, 05 Internships & Trainings, 06 Leadership & Organizations, 07 Projects, 08 Achievements, 09 Certificates, 10 Contact, then the closing shot (footer). Anchor navigation between numbered sections with smooth scroll.

Confirmed requirements: fully responsive from small phones to desktop; semantic HTML with sensible heading hierarchy and keyboard-navigable nav; light/dark theme toggle; fast load with no heavy dependencies beyond fonts; project and certification cards with image slots that fall back to a placeholder when the file is missing; project cards that show every picture as a thumbnail without a click.

Confirmed exclusions: no blog, shop, consulting, collabs, gear, resources, recommendations/testimonials, affiliations, community chat, command-palette search, typing test, or GitHub contribution heatmap. No fake stats, testimonials, or numbers beyond the brief.

Terminology: "Kim" is the preferred short name; full name is Adrian Kim P. De Guzman.

Resume: resume.pdf ships with the site; its sources and the photo version stay in the gitignored private/ folder.

## Brand Commitments

- Visual language: Kim TV, a late-night broadcast in pixels, deliberately different from Kim's GitHub profile. Kim tried another concept on 2026-12-31 (the Kim Line, a scenic railway) and asked the same day for Kim TV back, with a changed TV colour, no orange, a Japanese feel ("like sakura or something but not girly") and a better footer. The first answer was indigo; Kim said the same day that "blue is not the go to", that the way into the footer felt "off and not connected to the portfolio" and that the footer was too big. The second, black and ivory with a little sakura, was "too bland" (Kim, same day). The third was a violet night; Kim, same day: "the background color and main color should be black and white but keep the design and color like sakura petals are still pink etc". So: a colour set in a black and white world. Night (default): black #0a0a0a, surface #141414, white type and main button. Day ("studio lights"): plain white page and surfaces (no dotted floor: Kim turned it down), ink #111111 outlines, hard shadows and main button, a light grey rail and top bar under the colour bars. Colour belongs to what is alive or lit: pink blossom, gold moon, windows, lanterns, the bridge, the set (white with a violet panel and gold knobs) and its picture. Sections take turns with blossom #ff94bf, gold #ffd66b and wisteria #c8acff for their small marks (magenta #b02070 and violet #6238b0 by day). No orange, red, green or blue in the page's own design; projects and photographs keep their colours. Blossom stays nearly white and in small places. Nothing themed on Mayon or Albay, no signal rings, and no background that moves with the page or the pointer (Kim, 2026-12-31). Section names also stand in small Japanese beside the titles. Jersey 10 display, Silkscreen for on-screen labels, DotGothic16 for Japanese, Atkinson Hyperlegible Next/Mono to read, all self-hosted. Square pixel corners, hard shadows, colour-bar rules. The footer is the closing shot: the hero's set, moon and cherry tree seen from further back, on a porch by a canal in an old town, about 380 px tall, with a cord of lanterns that link to the five projects, in the page's own column, rising out of the page's own colour with no edge (tools/scenery.py). Kuro has a seat in every section, always on an edge and never on words, and sleeps on his cushion in the footer (js/kuro.js). The hero is a pixel TV: channel 01 is Kim at the anchor desk of a late-night show (the city, the moon and a pagoda in the window, an on-air sign in Japanese, a monitor with code and a small trophy on the desk), channels 02 to 06 are the projects (js/pixel.js, tools/tv-frames.py), and Contact ends on channel 07. The project cards show every real screenshot set in a still, illustrated scene with a title, one world per project (tools/frames/, Kim's request on 2026-12-23: "an overlay for the actual screenshots"; an animated-slides version was turned down the same day). A screen has to be readable in the card, without opening it (Kim, same day): the cards keep their picture and text side by side, each screenshot is whole and large, nothing lies on it, and the scene round it is rich. Turned down that day: a full-width card (too big), details crammed over the screen, and plain close-ups with the props taken away ("made the design less"). Bicol University is always written in full, never BU. Requested by Kim on 2026-11-30; the monochrome first design, its `bryl-design` branch and its design skill were removed the same day.
- NASA Space Apps: visible and proud (About trophy card, Pieces of Home awards, Achievements) but never the headline; the TV shows no award. Kim's call, 2026-11-30.
- Services: four plain cards that light up on hover but are not links; Kim did not want a click to open an email (2026-11-30). The email lives in the services footer line and in Contact.
- Voice: first-person, friendly but professional. Display name "Adrian Kim P. De Guzman".

## Evidence on Hand

All content is real and supplied by Kim: education, skills, internships and trainings, the five projects with their stacks, films and screenshots, awards, certificates, and contact/social links.

Still absent, must not be fabricated: the two Cisco certificate scans (`assets/images/certificates/`). Their cards keep the placeholder until Kim drops the files in.

## Product Principles

1. Credibility over flourish: every claim on the page traces to a real credential, project, or role in the brief.
2. One page, one scroll: everything a recruiter needs is reachable by anchor without leaving the page.
3. Zero-maintenance publishing: editing HTML and dropping images is the whole workflow; nothing requires a build.
4. Mobile is the first viewport, not an afterthought.
5. Content-ready before assets: placeholders point at final paths so images land with no markup changes.

## Accessibility & Inclusion

Semantic landmarks, keyboard-navigable navigation, alt text on every image slot, readable contrast in both themes, and `prefers-reduced-motion` honored (all from the brief and the bound design skill). No additional standard was specified.
