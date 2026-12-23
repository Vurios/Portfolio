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
     chip     false keeps the caption off the slide, for a cover that
              already says its name

   A film is an entry with type: "film": src is the .mp4, poster is the
   still shown until play, duration is the running time as text, and tracks
   is an optional list of { src, srclang, label, default } caption files.
   Every film's play key sits in the poster's bottom-left corner, so pick a
   poster frame that leaves that corner clear.
   The poster is what the plate shows; the film loads only when played.

   A live slide is an entry with type: "slide": deck and n name one of the
   animated slides in js/decks.js, and src is its still, made by
   tools/deck-stills.mjs, for the thumbnail and as the fallback.

   Order is the display order: for a project, its three live slides, then
   its film if it has one, then the login screen or web hero, then features,
   with the phone slide last. An item with a single image renders as a plain
   image with no carousel controls; an empty list falls back to the halftone
   placeholder. (The 00-cover pictures from tools/covers.py are no longer in
   the galleries.)

   Portrait phone screenshots are not listed directly: they are composed into
   one landscape slide by tools/make-phone-slide.mjs, because a portrait
   screenshot in a landscape frame shrinks to an unreadable sliver. */
var IMAGES = {
  projects: {
    "pieces-of-home": {
      title: "Pieces of Home",
      images: [
        {
          type: "slide",
          deck: "pieces-of-home",
          n: 1,
          src: "assets/images/projects/pieces-of-home/slide-1.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a pull-chain lamp comes on over a glass dome holding a small Moon or Mars scene, beside the title Pieces of Home and the line “A cozy 3D game, free in your browser, about the machines people left on the Moon and Mars”, with its address, piecesofhome.pages.dev.",
          caption: "Pull the chain",
          chip: false
        },
        {
          type: "slide",
          deck: "pieces-of-home",
          n: 2,
          src: "assets/images/projects/pieces-of-home/slide-2.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: four paper cards, each with one real idea from the game: little mirrors that send a laser back from the Moon, solar power on Mars, flying in very thin air, and a hello that takes about a day to reach Voyager 1.",
          caption: "One real idea in every world",
          chip: false
        },
        {
          type: "slide",
          deck: "pieces-of-home",
          n: 3,
          src: "assets/images/projects/pieces-of-home/slide-3.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: Dad's workshop with four players on the rug, under hanging tags reading No accounts, No chat and Real NASA facts, and the line “Bring up to three friends.”",
          caption: "Bring up to three friends",
          chip: false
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
          src: "assets/images/projects/pieces-of-home/01-title-screen.webp",
          w: 1600,
          h: 1000,
          alt: "Pieces of Home title screen: the lettered logo floating above a tiny planet with a house and Dad's workshop at dusk, and a “Pull the chain” tag to begin.",
          caption: "Title screen"
        },
        {
          src: "assets/images/projects/pieces-of-home/02-dads-workbench.webp",
          w: 1600,
          h: 1000,
          alt: "Dad's workshop from above: Remi and three friends on the rug before the workbench, where Milo the robot sits beside glass domes holding the Tranquility Base, Hadley-Apennine, Meridiani Planum and Valinor Hills dioramas.",
          caption: "Dad's workshop"
        },
        {
          src: "assets/images/projects/pieces-of-home/03-dads-journey.webp",
          w: 1600,
          h: 1000,
          alt: "Dad's journey board: chapter cards pinned along a string on a corkboard, from Tranquility Base on the Moon to the Ocean of Storms, with the letters and Milo's part for the selected chapter.",
          caption: "Chapter select"
        },
        {
          src: "assets/images/projects/pieces-of-home/04-tranquility-base.webp",
          w: 1600,
          h: 1000,
          alt: "Remi in a space helmet arriving on the Tranquility Base diorama beside the Apollo 11 lunar module, under the Chapter 1 card, with a mission note to give a letter to the little mirrors.",
          caption: "Tranquility Base · Apollo 11"
        },
        {
          src: "assets/images/projects/pieces-of-home/05-opportunity-on-mars.webp",
          w: 1600,
          h: 1000,
          alt: "Remi beside a model of the Opportunity rover on the Meridiani Planum diorama as a dust devil passes, with the rover power meter reading “Awake”.",
          caption: "Opportunity on Mars"
        },
        {
          src: "assets/images/projects/pieces-of-home/06-ingenuity-true-story.webp",
          w: 1600,
          h: 1000,
          alt: "The Ingenuity helicopter on the Valinor Hills diorama, with a True Story card showing a NASA/JPL-Caltech photo and the fact that it was planned for up to five test flights in 30 days.",
          caption: "True story card"
        },
        {
          src: "assets/images/projects/pieces-of-home/07-dads-notebook.webp",
          w: 1600,
          h: 1000,
          alt: "Dad's notebook open to “The little mirrors”: a sketch of the Apollo 11 laser retroreflector, real NASA photos, and the sourced facts and letters for that machine.",
          caption: "Dad's notebook"
        },
        {
          src: "assets/images/projects/pieces-of-home/08-voyager-finale.webp",
          w: 1600,
          h: 1000,
          alt: "Finale star map titled “Find Voyager 1 and say hello”: Dad's letter sent toward Voyager 1 in the real night sky, with how long it would take to arrive at the speed of light.",
          caption: "Voyager 1 finale"
        }
      ]
    },
    devtayo: {
      title: "DevTayo",
      images: [
        {
          type: "slide",
          deck: "devtayo",
          n: 1,
          src: "assets/images/projects/devtayo/slide-1.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a design canvas where three named cursors, a coder, a designer and a writer, put the words “Tara, build tayo.” together beside two DevTayo ID cards that match, with its address, devtayo.pages.dev.",
          caption: "Tara, build tayo.",
          chip: false
        },
        {
          type: "slide",
          deck: "devtayo",
          n: 2,
          src: "assets/images/projects/devtayo/slide-2.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a search for “UI designer for a hackathon” leading to two matching DevTayo ID cards, checked for campus, skills and free time. The members are fictional.",
          caption: "Find a teammate",
          chip: false
        },
        {
          type: "slide",
          deck: "devtayo",
          n: 3,
          src: "assets/images/projects/devtayo/slide-3.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: four DevTayo screens turning past one another: the community feed, Find Teammates, a project page and the projects leaderboard. Shown with fictional demo members.",
          caption: "From idea to launch",
          chip: false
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
          src: "assets/images/projects/devtayo/02-landing.webp",
          w: 1600,
          h: 1000,
          alt: "DevTayo landing page headed “Tara, build tayo.”, inviting Bicol University students to show what they make, find teammates by skill and catch the next hackathon, with every Bicol University campus listed below.",
          caption: "Landing page"
        },
        {
          src: "assets/images/projects/devtayo/03-community-feed.webp",
          w: 1600,
          h: 1000,
          alt: "Member home with a post composer, For You, Following, Questions and Help Requests tabs, a project in the spotlight, and a right rail of trending posts and the week's top projects. Shown with fictional demo members.",
          caption: "Community feed"
        },
        {
          src: "assets/images/projects/devtayo/04-find-teammates.webp",
          w: 1600,
          h: 1000,
          alt: "Find Teammates results for “UI designer for a hackathon, any campus”: ten matches shown as DevTayo ID cards with course, year, campus, skills and the reason each one matches. Shown with fictional demo members.",
          caption: "Find Teammates"
        },
        {
          src: "assets/images/projects/devtayo/05-projects-leaderboard.webp",
          w: 1600,
          h: 1000,
          alt: "Projects showcase with the project of the day and a top-this-week podium of student projects ranked by upvotes. Shown with fictional demo projects.",
          caption: "Projects leaderboard"
        },
        {
          src: "assets/images/projects/devtayo/06-project-page.webp",
          w: 1600,
          h: 1000,
          alt: "Project page for a demo commute app: its story, category, stage, campus and start date, a maker card, and a “See it in action” gallery.",
          caption: "Project page"
        },
        {
          src: "assets/images/projects/devtayo/07-staff-today.webp",
          w: 1600,
          h: 1000,
          alt: "Staff mode Today view for a super admin: queues waiting for review with their longest wait, and an up-next list of reported and new events ordered by waiting time. Shown with fictional demo data.",
          caption: "Staff mode"
        },
        {
          src: "assets/images/projects/devtayo/08-mobile-app.webp",
          w: 1600,
          h: 1000,
          alt: "Three phones showing DevTayo on mobile: the community feed, Find Teammates with a DevTayo ID card, and upcoming opportunities.",
          caption: "Mobile app"
        }
      ]
    },
    saro: {
      title: "SARO",
      images: [
        {
          type: "slide",
          deck: "saro",
          n: 1,
          src: "assets/images/projects/saro/slide-1.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: reports of flood, fire, a gas leak and other hazards fly into the doorway of the SARO mark, over the lines “It means one in Bikol” and “One front door for every emergency report in Legazpi City.”",
          caption: "One front door",
          chip: false
        },
        {
          type: "slide",
          deck: "saro",
          n: 2,
          src: "assets/images/projects/saro/slide-2.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: report SR-9X2M moves along a line from received to assigned, in progress and resolved, with the report form, its pin on the map, a crew on the way and the resident's confirmation.",
          caption: "One report, start to finish",
          chip: false
        },
        {
          type: "slide",
          deck: "saro",
          n: 3,
          src: "assets/images/projects/saro/slide-3.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a map of Legazpi City lifted apart into layers: the streets, flood risk areas, Mayon danger zones and live reports from residents.",
          caption: "Hazard layers",
          chip: false
        },
        {
          src: "assets/images/projects/saro/02-operations-hero.webp",
          w: 1600,
          h: 1000,
          alt: "SARO web landing page headed “Unified Operations for City Emergency Response”, with a live EOC incident map of Legazpi and a one-hour dispatch target.",
          caption: "Operations portal"
        },
        {
          src: "assets/images/projects/saro/03-track-a-report.webp",
          w: 1600,
          h: 1000,
          alt: "Track-a-report screen: a resident's filed reports beside one report's detail, its QR tracking code and a received-to-resolved pipeline.",
          caption: "Track a report"
        },
        {
          src: "assets/images/projects/saro/04-report-detail-and-closure.webp",
          w: 1600,
          h: 1000,
          alt: "Operator view of the flooding report queue, with a status-update panel, closure proof rule and full audit trail.",
          caption: "Dispatch & closure"
        },
        {
          src: "assets/images/projects/saro/05-mobile-app.webp",
          w: 1600,
          h: 1000,
          alt: "Three phones showing the SARO resident app: the emergency SOS home, the hazard report form, and the AI assistant chat.",
          caption: "Mobile app"
        },
        {
          src: "assets/images/projects/saro/06-ai-report-synthesis.webp",
          w: 1600,
          h: 1000,
          alt: "AI executive intelligence cards, each turning a resident's report into an insight, a probable root cause and a suggested dispatch action.",
          caption: "AI synthesis"
        }
      ]
    },
    argusph: {
      title: "ARGUSPH",
      images: [
        {
          type: "slide",
          deck: "argusph",
          n: 1,
          src: "assets/images/projects/argusph/slide-1.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a radar sweep over a town at night, seen from above, with reports lighting up round the gold ARGUSPH shield and the line “Every report in town, on one watchful screen.” Built for PNP Polangui.",
          caption: "On watch",
          chip: false
        },
        {
          type: "slide",
          deck: "argusph",
          n: 2,
          src: "assets/images/projects/argusph/slide-2.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a wall of monitors in a control room showing the crime map, station overview, police blotter, emergency broadcast and officer roster. Shown with demo data.",
          caption: "One control room",
          chip: false
        },
        {
          type: "slide",
          deck: "argusph",
          n: 3,
          src: "assets/images/projects/argusph/slide-3.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: the ARGUSPH phone app with four of its parts enlarged beside it: a flood alert, the report buttons, the incident map and Law Chat.",
          caption: "The station in a pocket",
          chip: false
        },
        {
          src: "assets/images/projects/argusph/02-login.webp",
          w: 1600,
          h: 1000,
          alt: "Current ARGUSPH sign-in page with the Digital Policing introduction and officer or administrator login.",
          caption: "Sign in"
        },
        {
          src: "assets/images/projects/argusph/03-station-overview.webp",
          w: 1600,
          h: 1000,
          alt: "Current ARGUSPH station overview with the redesigned navigation, case summary, urgent-case queue and barangay report chart. Shown with labeled demo data.",
          caption: "Station overview"
        },
        {
          src: "assets/images/projects/argusph/04-crime-map.webp",
          w: 1600,
          h: 1000,
          alt: "Current ARGUSPH interactive map of Polangui, with incident filters, colored markers and barangay density. Shown with labeled demo data.",
          caption: "Crime map"
        },
        {
          src: "assets/images/projects/argusph/05-emergency-broadcast.webp",
          w: 1600,
          h: 1000,
          alt: "Current ARGUSPH emergency broadcast workspace with audience selection, quick templates, active-alert management and broadcast history.",
          caption: "Emergency broadcast"
        },
        {
          src: "assets/images/projects/argusph/06-mobile-app.webp",
          w: 1600,
          h: 1000,
          alt: "Three refined phone mockups showing the ARGUSPH app in English: reporting home, incident map and Law Chat. Uses archived English app screenshots.",
          caption: "Mobile app"
        }
      ]
    },
    "library-assistant": {
      title: "AI-Integrated Book Collection System With Data Analytics",
      images: [
        {
          type: "slide",
          deck: "library-assistant",
          n: 1,
          src: "assets/images/projects/library-assistant/slide-1.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: books drop onto two library shelves and spell Book Collection, over the question “Does every program have the books it needs?”",
          caption: "Book collection system",
          chip: false
        },
        {
          type: "slide",
          deck: "library-assistant",
          n: 2,
          src: "assets/images/projects/library-assistant/slide-2.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a book cover being scanned while its title, author, year and program fill in on the new book form by themselves.",
          caption: "AI cover scan",
          chip: false
        },
        {
          type: "slide",
          deck: "library-assistant",
          n: 3,
          src: "assets/images/projects/library-assistant/slide-3.webp",
          w: 1600,
          h: 1000,
          alt: "Slide: a stack of the books needed stands beside a slightly shorter stack of the books on the shelf, and the finished report prints out next to them.",
          caption: "The shelves, weighed",
          chip: false
        },
        {
          src: "assets/images/projects/library-assistant/02-login.webp",
          w: 1600,
          h: 1000,
          alt: "Current sign-in screen of the Bicol University library system, Polangui Campus, with catalog search, AI cover scanning and collection analysis features.",
          caption: "Sign in"
        },
        {
          src: "assets/images/projects/library-assistant/03-book-collection.webp",
          w: 1600,
          h: 1000,
          alt: "Current book collection workspace with catalog search, program filters, synchronized inventory status and title records in the local demo.",
          caption: "Book collection"
        },
        {
          src: "assets/images/projects/library-assistant/04-ai-cover-scan.webp",
          w: 1600,
          h: 1000,
          alt: "Current Add New Book dialog with AI Smart Scan upload, collection category, program assignment and inventory fields.",
          caption: "AI cover scan"
        },
        {
          src: "assets/images/projects/library-assistant/05-library-assistant-chat.webp",
          w: 1600,
          h: 1000,
          alt: "Current Library Assistant panel with catalog questions and navigation suggestions beside the book collection.",
          caption: "Library assistant"
        },
        {
          src: "assets/images/projects/library-assistant/06-collection-analysis.webp",
          w: 1600,
          h: 1000,
          alt: "Current collection analysis dashboard with academic period, enrollment totals, program requirements and the internal book-planning target.",
          caption: "Collection analysis"
        },
        {
          src: "assets/images/projects/library-assistant/07-narrative-report.webp",
          w: 1600,
          h: 1000,
          alt: "Current narrative report workspace with academic-period selection, report sections and collection insights in the local demo.",
          caption: "Narrative report"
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
