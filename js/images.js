/* Adrian Kim P. De Guzman — portfolio
   Gallery data. One entry per item; the key matches a data-carousel="group:key"
   attribute in index.html, and main.js renders the carousel and lightbox from
   what it finds here. Nothing else in the codebase hard-codes an image path.

   Each item: { title, images: [ { src, w, h, alt, pos, caption } ] }
     src      path from the site root; the first image is the cover
     w, h     intrinsic pixel size, set on the <img> so nothing shifts on load
     alt      what the picture shows, for someone who cannot see it
     pos      optional object-position, when a centre crop would cut the
              part that matters (the placement line on an award card)
     caption  optional chip on the slide, kept to a few words; it also
              names the picture in the strip and the lightbox
     chip     false keeps the caption off the slide, for a picture that
              already carries its own title
     whole    true never crops the picture: a taller frame carries on in the
              colours of its top and bottom edges
     raw      the plain screenshot behind a framed one; the lightbox offers it

   A film is an entry with type: "film": src is the .mp4, poster is the
   still shown until play, duration is the running time as text, and tracks
   is an optional list of { src, srclang, label, default } caption files.
   Every film's play key sits in the poster's bottom-left corner, so pick a
   poster frame that leaves that corner clear.
   The poster is what the plate shows; the film loads only when played.

   Every project picture is a real screenshot set in a scene drawn for it
   (framed/, made by tools/frames/render.mjs); raw is the screenshot itself,
   and card is the same scene closer in, drawn to be read at the size of a
   card (the viewer shows src, the whole screen).

   Order is the display order: for a project, the picture that introduces it,
   then its film if it has one, then features, with the phone app last. An item
   with a single image renders as a plain image with no carousel controls; an
   empty list falls back to the halftone placeholder.

   Portrait phone screenshots are not listed directly: a phone scene stands
   three of them side by side, because a portrait screenshot in a landscape
   frame shrinks to an unreadable sliver. */
var IMAGES = {
  projects: {
    "pieces-of-home": {
      title: "Pieces of Home",
      images: [
        {
          src: "assets/images/projects/pieces-of-home/framed/01-title-screen.webp",
          card: "assets/images/projects/pieces-of-home/framed/01-title-screen-card.webp",
          raw: "assets/images/projects/pieces-of-home/01-title-screen.webp",
          w: 1920,
          h: 1200,
          alt: "Pieces of Home title screen: the lettered logo floating above a tiny planet with a house and Dad's workshop at dusk, and a “Pull the chain” tag to begin. Set in a cut-paper shadow box, under the title “Home is a very small planet.”",
          caption: "Title screen",
          chip: false,
          whole: true
        },
        {
          type: "film",
          src: "assets/films/pieces-of-home-trailer.mp4",
          poster: "assets/films/pieces-of-home-trailer-poster.webp",
          w: 1280,
          h: 720,
          duration: "0:57",
          alt: "Pieces of Home trailer: real gameplay from the prototype, from the rocket ride to the landing sites, scored with music written in code. No voice-over.",
          caption: "Trailer · 0:57"
        },
        {
          src: "assets/images/projects/pieces-of-home/framed/02-dads-workbench.webp",
          card: "assets/images/projects/pieces-of-home/framed/02-dads-workbench-card.webp",
          raw: "assets/images/projects/pieces-of-home/02-dads-workbench.webp",
          w: 1920,
          h: 1200,
          alt: "Dad's workshop from above: Remi and three friends on the rug before the workbench, where Milo the robot sits beside glass domes holding the Tranquility Base, Hadley-Apennine, Meridiani Planum and Valinor Hills dioramas. Set in a cut-paper shadow box, under the title “It starts in Dad's workshop.”",
          caption: "Dad's workshop",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/pieces-of-home/framed/03-dads-journey.webp",
          card: "assets/images/projects/pieces-of-home/framed/03-dads-journey-card.webp",
          raw: "assets/images/projects/pieces-of-home/03-dads-journey.webp",
          w: 1920,
          h: 1200,
          alt: "Dad's journey board: chapter cards pinned along a string on a corkboard, from Tranquility Base on the Moon to the Ocean of Storms, with the letters and Milo's part for the selected chapter. Set in a cut-paper shadow box, under the title “Pick a little world.”",
          caption: "Chapter select",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/pieces-of-home/framed/04-tranquility-base.webp",
          card: "assets/images/projects/pieces-of-home/framed/04-tranquility-base-card.webp",
          raw: "assets/images/projects/pieces-of-home/04-tranquility-base.webp",
          w: 1920,
          h: 1200,
          alt: "Remi in a space helmet arriving on the Tranquility Base diorama beside the Apollo 11 lunar module, under the Chapter 1 card, with a mission note to give a letter to the little mirrors. Set in a cut-paper shadow box, under the title “Stand where Apollo 11 stood.”",
          caption: "Tranquility Base · Apollo 11",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/pieces-of-home/framed/05-opportunity-on-mars.webp",
          card: "assets/images/projects/pieces-of-home/framed/05-opportunity-on-mars-card.webp",
          raw: "assets/images/projects/pieces-of-home/05-opportunity-on-mars.webp",
          w: 1920,
          h: 1200,
          alt: "Remi beside a model of the Opportunity rover on the Meridiani Planum diorama as a dust devil passes, with the rover power meter reading “Awake”. Set in a cut-paper shadow box, under the title “Wake a sleeping rover.”",
          caption: "Opportunity on Mars",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/pieces-of-home/framed/06-ingenuity-true-story.webp",
          card: "assets/images/projects/pieces-of-home/framed/06-ingenuity-true-story-card.webp",
          raw: "assets/images/projects/pieces-of-home/06-ingenuity-true-story.webp",
          w: 1920,
          h: 1200,
          alt: "The Ingenuity helicopter on the Valinor Hills diorama, with a True Story card showing a NASA/JPL-Caltech photo and the fact that it was planned for up to five test flights in 30 days. Set in a cut-paper shadow box, under the title “Every fact is a true story.”",
          caption: "True story card",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/pieces-of-home/framed/07-dads-notebook.webp",
          card: "assets/images/projects/pieces-of-home/framed/07-dads-notebook-card.webp",
          raw: "assets/images/projects/pieces-of-home/07-dads-notebook.webp",
          w: 1920,
          h: 1200,
          alt: "Dad's notebook open to “The little mirrors”: a sketch of the Apollo 11 laser retroreflector, real NASA photos, and the sourced facts and letters for that machine. Set in a cut-paper shadow box, under the title “Dad kept notes on everything.”",
          caption: "Dad's notebook",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/pieces-of-home/framed/08-voyager-finale.webp",
          card: "assets/images/projects/pieces-of-home/framed/08-voyager-finale-card.webp",
          raw: "assets/images/projects/pieces-of-home/08-voyager-finale.webp",
          w: 1920,
          h: 1200,
          alt: "Finale star map titled “Find Voyager 1 and say hello”: Dad's letter sent toward Voyager 1 in the real night sky, with how long it would take to arrive at the speed of light. Set in a cut-paper shadow box, under the title “Say hello to Voyager 1.”",
          caption: "Voyager 1 finale",
          chip: false,
          whole: true
        }
      ]
    },
    devtayo: {
      title: "DevTayo",
      images: [
        {
          src: "assets/images/projects/devtayo/framed/02-landing.webp",
          card: "assets/images/projects/devtayo/framed/02-landing-card.webp",
          raw: "assets/images/projects/devtayo/02-landing.webp",
          w: 1920,
          h: 1200,
          alt: "DevTayo landing page headed “Tara, build tayo.”, with buttons to join or see what's inside, pinned notes such as “Need a UI designer!”, and a strip of Bicol University campuses. Set on a design canvas with stickers, under the title “Find your team, then build.”",
          caption: "Landing page",
          chip: false,
          whole: true
        },
        {
          type: "film",
          src: "assets/films/devtayo-launch-film.mp4",
          poster: "assets/films/devtayo-launch-film-poster.webp",
          w: 1280,
          h: 720,
          duration: "2:54",
          tracks: [
            { src: "assets/films/devtayo-launch-film.en.vtt", srclang: "en", label: "English", default: true },
            { src: "assets/films/devtayo-launch-film.fil.vtt", srclang: "fil", label: "Taglish (as spoken)" }
          ],
          alt: "DevTayo launch film: Ysa and Kiko wake up inside an unfinished video and tour the real DevTayo site, from signing in to Spotlight Day. Taglish dialogue with English subtitles.",
          caption: "Launch film · 2:54"
        },
        {
          src: "assets/images/projects/devtayo/framed/03-community-feed.webp",
          card: "assets/images/projects/devtayo/framed/03-community-feed-card.webp",
          raw: "assets/images/projects/devtayo/03-community-feed.webp",
          w: 1920,
          h: 1200,
          alt: "Member home: a welcome with the next steps, a post composer, For You, Following, Questions and Help Requests tabs, a shared hazard map project, and trending posts and the week's top projects at the side. Shown with fictional demo members. Set on a design canvas with stickers, under the title “See what everyone is building.”",
          caption: "Community feed",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/devtayo/framed/04-find-teammates.webp",
          card: "assets/images/projects/devtayo/framed/04-find-teammates-card.webp",
          raw: "assets/images/projects/devtayo/04-find-teammates.webp",
          w: 1920,
          h: 1200,
          alt: "Find Teammates results for “UI designer for a hackathon, any campus”: ten matches shown as DevTayo ID cards with course, year, campus, skills and why each one matches. Shown with fictional demo members. Set on a design canvas with stickers, under the title “Say who you need, see who fits.”",
          caption: "Find Teammates",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/devtayo/framed/05-projects-leaderboard.webp",
          card: "assets/images/projects/devtayo/framed/05-projects-leaderboard-card.webp",
          raw: "assets/images/projects/devtayo/05-projects-leaderboard.webp",
          w: 1920,
          h: 1200,
          alt: "Projects page with the project of the day and the week's top three on a podium, ranked by upvotes. Shown with fictional demo projects. Set on a design canvas with stickers, under the title “Good work gets noticed.”",
          caption: "Projects leaderboard",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/devtayo/framed/06-project-page.webp",
          card: "assets/images/projects/devtayo/framed/06-project-page-card.webp",
          raw: "assets/images/projects/devtayo/06-project-page.webp",
          w: 1920,
          h: 1200,
          alt: "DevTayo's page for Pieces of Home: what it is, its stage and campus, links to visit and upvote, its story, pictures, and who made it. Set on a design canvas with stickers, under the title “A proper page for every project.”",
          caption: "Project page",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/devtayo/framed/09-join-a-group.webp",
          card: "assets/images/projects/devtayo/framed/09-join-a-group-card.webp",
          raw: "assets/images/projects/devtayo/09-join-a-group.webp",
          w: 1920,
          h: 1200,
          alt: "Join a Group: open seats in hackathon teams, projects, theses and organizations, each with the roles it is looking for, the seats left and a closing date. Shown with fictional demo groups. Set on a design canvas with stickers, under the title “An open seat, with your name on it.”",
          caption: "Join a group",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/devtayo/framed/07-staff-today.webp",
          card: "assets/images/projects/devtayo/framed/07-staff-today-card.webp",
          raw: "assets/images/projects/devtayo/07-staff-today.webp",
          w: 1920,
          h: 1200,
          alt: "Staff mode overview: reports, new events, skill suggestions and appeals waiting for review with their longest wait, and an up-next list in that order. Shown with fictional demo data. Set on a design canvas with stickers, under the title “A calm desk for the staff.”",
          caption: "Staff mode",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/devtayo/framed/08-mobile-app.webp",
          card: "assets/images/projects/devtayo/framed/08-mobile-app-card.webp",
          raw: "assets/images/projects/devtayo/08-mobile-app.webp",
          w: 1920,
          h: 1200,
          alt: "Three phones showing DevTayo on mobile: the community feed, Find Teammates with a DevTayo ID card, and upcoming opportunities. Set on a design canvas with stickers, under the title “All of it fits in a pocket.”",
          caption: "Mobile app",
          chip: false,
          whole: true
        }
      ]
    },
    saro: {
      title: "SARO",
      images: [
        {
          src: "assets/images/projects/saro/framed/02-operations-hero.webp",
          card: "assets/images/projects/saro/framed/02-operations-hero-card.webp",
          raw: "assets/images/projects/saro/02-operations-hero.webp",
          w: 1920,
          h: 1200,
          alt: "SARO web landing page headed “Unified Operations for City Emergency Response”, with a live EOC incident map of Legazpi and a one-hour dispatch target. Shown on a billboard over the city at the foot of Mayon, under the title “One front door for every emergency.”",
          caption: "Operations portal",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/saro/framed/03-track-a-report.webp",
          card: "assets/images/projects/saro/framed/03-track-a-report-card.webp",
          raw: "assets/images/projects/saro/03-track-a-report.webp",
          w: 1920,
          h: 1200,
          alt: "Track-a-report screen: a resident's filed reports beside one report's detail, its QR tracking code and a received-to-resolved pipeline. Shown on a billboard over the city at the foot of Mayon, under the title “Follow your report until it is fixed.”",
          caption: "Track a report",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/saro/framed/04-report-detail-and-closure.webp",
          card: "assets/images/projects/saro/framed/04-report-detail-and-closure-card.webp",
          raw: "assets/images/projects/saro/04-report-detail-and-closure.webp",
          w: 1920,
          h: 1200,
          alt: "Operator view of the flooding report queue, with a status-update panel, closure proof rule and full audit trail. Shown on a billboard over the city at the foot of Mayon, under the title “Every report is closed with proof.”",
          caption: "Dispatch & closure",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/saro/framed/05-mobile-app.webp",
          card: "assets/images/projects/saro/framed/05-mobile-app-card.webp",
          raw: "assets/images/projects/saro/05-mobile-app.webp",
          w: 1920,
          h: 1200,
          alt: "Three phones showing the SARO resident app: the emergency SOS home, the hazard report form, and the AI assistant chat. Shown on a billboard over the city at the foot of Mayon, under the title “Help is one tap away.”",
          caption: "Mobile app",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/saro/framed/06-ai-report-synthesis.webp",
          card: "assets/images/projects/saro/framed/06-ai-report-synthesis-card.webp",
          raw: "assets/images/projects/saro/06-ai-report-synthesis.webp",
          w: 1920,
          h: 1200,
          alt: "AI executive intelligence cards, each turning a resident's report into an insight, a probable root cause and a suggested dispatch action. Shown on a billboard over the city at the foot of Mayon, under the title “AI turns reports into next steps.”",
          caption: "AI synthesis",
          chip: false,
          whole: true
        }
      ]
    },
    argusph: {
      title: "ARGUSPH",
      images: [
        {
          src: "assets/images/projects/argusph/framed/02-login.webp",
          card: "assets/images/projects/argusph/framed/02-login-card.webp",
          raw: "assets/images/projects/argusph/02-login.webp",
          w: 1920,
          h: 1200,
          alt: "Current ARGUSPH sign-in page with the Digital Policing introduction and officer or administrator login. Clipped to a case file on a duty desk, under the title “Built for the police of Polangui.”",
          caption: "Sign in",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/argusph/framed/03-station-overview.webp",
          card: "assets/images/projects/argusph/framed/03-station-overview-card.webp",
          raw: "assets/images/projects/argusph/03-station-overview.webp",
          w: 1920,
          h: 1200,
          alt: "Current ARGUSPH station overview with the redesigned navigation, case summary, urgent-case queue and barangay report chart. Shown with labeled demo data. Clipped to a case file on a duty desk, under the title “The whole station at a glance.”",
          caption: "Station overview",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/argusph/framed/04-crime-map.webp",
          card: "assets/images/projects/argusph/framed/04-crime-map-card.webp",
          raw: "assets/images/projects/argusph/04-crime-map.webp",
          w: 1920,
          h: 1200,
          alt: "Current ARGUSPH interactive map of Polangui, with incident filters, colored markers and barangay density. Shown with labeled demo data. Clipped to a case file on a duty desk, under the title “Every incident has a place.”",
          caption: "Crime map",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/argusph/framed/05-emergency-broadcast.webp",
          card: "assets/images/projects/argusph/framed/05-emergency-broadcast-card.webp",
          raw: "assets/images/projects/argusph/05-emergency-broadcast.webp",
          w: 1920,
          h: 1200,
          alt: "Current ARGUSPH emergency broadcast workspace with audience selection, quick templates, active-alert management and broadcast history. Clipped to a case file on a duty desk, under the title “One alert reaches everyone.”",
          caption: "Emergency broadcast",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/argusph/framed/06-mobile-app.webp",
          card: "assets/images/projects/argusph/framed/06-mobile-app-card.webp",
          raw: "assets/images/projects/argusph/06-mobile-app.webp",
          w: 1920,
          h: 1200,
          alt: "Three refined phone mockups showing the ARGUSPH app in English: reporting home, incident map and Law Chat. Uses archived English app screenshots. Clipped to a case file on a duty desk, under the title “The whole station in a pocket.”",
          caption: "Mobile app",
          chip: false,
          whole: true
        }
      ]
    },
    "library-assistant": {
      title: "AI-Integrated Book Collection System With Data Analytics",
      images: [
        {
          src: "assets/images/projects/library-assistant/framed/02-login.webp",
          card: "assets/images/projects/library-assistant/framed/02-login-card.webp",
          raw: "assets/images/projects/library-assistant/02-login.webp",
          w: 1920,
          h: 1200,
          alt: "Current sign-in screen of the Bicol University library system, Polangui Campus, with catalog search, AI cover scanning and collection analysis features. Mounted on a library catalogue card, under the title “An AI library system for Polangui.”",
          caption: "Sign in",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/library-assistant/framed/03-book-collection.webp",
          card: "assets/images/projects/library-assistant/framed/03-book-collection-card.webp",
          raw: "assets/images/projects/library-assistant/03-book-collection.webp",
          w: 1920,
          h: 1200,
          alt: "Current book collection workspace with catalog search, program filters, synchronized inventory status and title records in the local demo. Mounted on a library catalogue card, under the title “Every book, one search away.”",
          caption: "Book collection",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/library-assistant/framed/04-ai-cover-scan.webp",
          card: "assets/images/projects/library-assistant/framed/04-ai-cover-scan-card.webp",
          raw: "assets/images/projects/library-assistant/04-ai-cover-scan.webp",
          w: 1920,
          h: 1200,
          alt: "Current Add New Book dialog with AI Smart Scan upload, collection category, program assignment and inventory fields. Mounted on a library catalogue card, under the title “Snap a cover, skip the typing.”",
          caption: "AI cover scan",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/library-assistant/framed/05-library-assistant-chat.webp",
          card: "assets/images/projects/library-assistant/framed/05-library-assistant-chat-card.webp",
          raw: "assets/images/projects/library-assistant/05-library-assistant-chat.webp",
          w: 1920,
          h: 1200,
          alt: "Current Library Assistant panel with catalog questions and navigation suggestions beside the book collection. Mounted on a library catalogue card, under the title “Ask, and the catalog answers.”",
          caption: "Library assistant",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/library-assistant/framed/06-collection-analysis.webp",
          card: "assets/images/projects/library-assistant/framed/06-collection-analysis-card.webp",
          raw: "assets/images/projects/library-assistant/06-collection-analysis.webp",
          w: 1920,
          h: 1200,
          alt: "Current collection analysis dashboard with academic period, enrollment totals, program requirements and the internal book-planning target. Mounted on a library catalogue card, under the title “Enough books for every program?.”",
          caption: "Collection analysis",
          chip: false,
          whole: true
        },
        {
          src: "assets/images/projects/library-assistant/framed/07-narrative-report.webp",
          card: "assets/images/projects/library-assistant/framed/07-narrative-report-card.webp",
          raw: "assets/images/projects/library-assistant/07-narrative-report.webp",
          w: 1920,
          h: 1200,
          alt: "Current narrative report workspace with academic-period selection, report sections and collection insights in the local demo. Mounted on a library catalogue card, under the title “The report writes itself.”",
          caption: "Narrative report",
          chip: false,
          whole: true
        }
      ]
    }
  },
  achievements: {
    "nasa-space-apps-2026": {
      title: "NASA Space Apps Challenge 2026 · Legazpi City",
      images: [
        {
          src: "assets/images/achievements/nasa-space-apps-2026/01-grand-champion.webp",
          w: 1080,
          h: 1350,
          alt: "NASA Space Apps Challenge Legazpi City 2026 announcement card: Grand Champion, team Hackstreet Boys, for Pieces of Home in the Abandoned but not Forgotten challenge.",
          caption: "Grand Champion"
        },
        {
          src: "assets/images/achievements/nasa-space-apps-2026/02-global-nominee.webp",
          w: 1080,
          h: 1350,
          alt: "Global Nominee card: Hackstreet Boys, representing Legazpi City and the Bicol Region in the NASA Space Apps 2026 global judging, with the team logo.",
          caption: "Global Nominee"
        },
        {
          src: "assets/images/achievements/nasa-space-apps-2026/03-local-challenge-winners.webp",
          w: 1080,
          h: 1350,
          alt: "Local challenge winners list for NASA Space Apps Legazpi City, November 14 to 15, 2026, with Hackstreet Boys winning Abandoned but not Forgotten.",
          caption: "Challenge winner"
        },
        {
          src: "assets/images/achievements/nasa-space-apps-2026/04-best-space-heritage-storytelling.webp",
          w: 1080,
          h: 1350,
          alt: "Best Space Heritage Storytelling award card for Hackstreet Boys, showing the Pieces of Home title screen.",
          caption: "Best Space Heritage Storytelling"
        },
        {
          src: "assets/images/achievements/nasa-space-apps-2026/05-most-creative.webp",
          w: 1080,
          h: 1350,
          alt: "Most Creative award card for Hackstreet Boys, showing the Pieces of Home title screen.",
          caption: "Most Creative"
        },
        {
          src: "assets/images/achievements/nasa-space-apps-2026/06-highest-impact.webp",
          w: 1080,
          h: 1350,
          alt: "Highest Impact award card for Hackstreet Boys, showing the Pieces of Home title screen.",
          caption: "Highest Impact"
        },
        {
          src: "assets/images/achievements/nasa-space-apps-2026/07-highest-validity.webp",
          w: 1080,
          h: 1350,
          alt: "Highest Validity award card for Hackstreet Boys, showing the Pieces of Home title screen.",
          caption: "Highest Validity"
        },
        {
          src: "assets/images/achievements/nasa-space-apps-2026/08-most-relevant.webp",
          w: 1080,
          h: 1350,
          alt: "Most Relevant award card for Hackstreet Boys, showing the Pieces of Home title screen.",
          caption: "Most Relevant"
        }
      ]
    },
    "ibalong-2026": {
      title: "Ibalong Festival Hackathon 2026",
      images: [
        {
          src: "assets/images/achievements/ibalong-2026/01-3rd-place-award-card.jpg",
          w: 1080,
          h: 1080,
          alt: "Heroes of Innovation Challenge 2026 announcement card: team Hackstreet Boys, 3rd place in the Bantong Award track, with a photo of the five members holding their certificate.",
          pos: "center 62%",
          caption: "3rd Place · Bantong Award"
        },
        {
          src: "assets/images/achievements/ibalong-2026/02-team-during-hackathon.jpg",
          w: 1280,
          h: 853,
          alt: "The five-member team at a round green table during the hackathon, laptops open, looking up from their code.",
          caption: "Build day · Hotel Lucca"
        },
        {
          src: "assets/images/achievements/ibalong-2026/03-team-at-venue.jpg",
          w: 1280,
          h: 960,
          alt: "The team seated together in event shirts at the hackathon venue, with other competing teams working in the background.",
          caption: "Legazpi City · 2026"
        },
        {
          src: "assets/images/achievements/ibalong-2026/04-certificates-and-prize.jpg",
          w: 1280,
          h: 1065,
          alt: "The team's certificates laid out on a green table: a certificate of recognition for 3rd place in the Bantong track, the prize card, and a certificate of participation for each member.",
          caption: "Certificates"
        },
        {
          src: "assets/images/achievements/ibalong-2026/05-team-selfie-with-certificates.jpg",
          w: 720,
          h: 1280,
          alt: "Selfie of the five team members outside the venue, each holding up their Heroes of Innovation Challenge certificate.",
          caption: "After the awarding"
        }
      ]
    },
    "ai4ai-2026": {
      title: "AI4AI Fair Vibe Coding Competition 2026",
      images: [
        {
          src: "assets/images/achievements/ai4ai-2026/01-hackstreet-boys-first-runner-up.webp",
          w: 1080,
          h: 1080,
          alt: "AI4AI Fair 2026 announcement card: team Hackstreet Boys, 1st runner-up in the Vibe Coding Competition, with a photo of the awarding on stage.",
          pos: "center 62%",
          caption: "1st Runner-up"
        },
        {
          src: "assets/images/achievements/ai4ai-2026/02-first-runner-up-trophy.webp",
          w: 830,
          h: 963,
          alt: "The clear acrylic 1st runner-up trophy held in one hand, etched with the AI4AI Fair 2026 Vibe Coding Competition award and date.",
          caption: "The 1st Runner-up trophy"
        },
        {
          src: "assets/images/achievements/ai4ai-2026/03-vibe-coding-banner.webp",
          w: 960,
          h: 640,
          alt: "Standee banners at the venue for the AI4AI Fair 2026 Vibe Coding Competition and the practical-AI sessions beside it.",
          caption: "AI4AI Fair 2026 · Vibe Coding Competition"
        },
        {
          src: "assets/images/achievements/ai4ai-2026/04-welcome-programmers-screen.webp",
          w: 1280,
          h: 854,
          alt: "Wall-mounted screen reading “Welcome programmers!” over the AI4AI Fair 2026 Vibe Coding Competition branding.",
          caption: "Welcome to the competition"
        }
      ]
    }
  }
};
