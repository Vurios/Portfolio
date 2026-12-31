/* Adrian Kim P. De Guzman — portfolio
   Kuro: a black cat who lives on the page. Every part of it has a seat for
   him, always on top of something and never on the words: the set in the
   hero, the top edge of the frame or card you have reached, and at the foot
   of the page his own cushion, where he goes to sleep. When his seat scrolls
   away he hops onto the next one, and now and then he walks a little way
   along the edge he is on. Clicking (tapping) him opens his tricks: a ball
   to play with, a nap, and his three ways of being around: keep me company
   (the seats), follow (chases the cursor) and stay (sits put). Dropping him
   after a drag also means "stay here". Rest the cursor on him to pet him,
   fling it past him to startle him. He comments on the section you are
   reading and on what you do (play a film, switch the theme, copy the
   email).

   The idle / sleep / scratch behaviour and the sprite layout come from
   oneko.js by adryd (https://github.com/adryd325/oneko.js). Movement here
   is continuous (every animation frame) instead of oneko's 100ms hops.

   Sprite sheet: assets/kuro/jess.png — 256x128, 8 columns x 4 rows of
   32x32 cells, in oneko's standard layout (see spriteSets below).

   ---------------------------------------------------------------------------
   oneko.js is released under the MIT License:

   Copyright © 2022 adryd

   Permission is hereby granted, free of charge, to any person obtaining a
   copy of this software and associated documentation files (the
   "Software"), to deal in the Software without restriction, including
   without limitation the rights to use, copy, modify, merge, publish,
   distribute, sublicense, and/or sell copies of the Software, and to permit
   persons to whom the Software is furnished to do so, subject to the
   following conditions:

   The above copyright notice and this permission notice shall be included
   in all copies or substantial portions of the Software.

   THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS
   OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
   MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN
   NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
   DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
   OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE
   USE OR OTHER DEALINGS IN THE SOFTWARE.
   --------------------------------------------------------------------------- */
(function () {
  "use strict";

  var SPRITE = "assets/kuro/jess.png";
  var STORE = "kuro_v2";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var coarse = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  var mobile = coarse || window.innerWidth < 1024;
  var SCALE = mobile ? 1.75 : 2.25; // screen px per sprite px (72px cat on desktop)
  var CELL = 32 * SCALE;
  var HALF = CELL / 2;
  var canFollow = !mobile && !reduceMotion; // following needs a hovering cursor
  var WANDER_SPEED = mobile ? 60 : 80; // px per second
  var FOLLOW_SPEED = 200;
  var PLAY_SPEED = mobile ? 220 : 290;
  var BALL_R = mobile ? 9 : 10;
  var HOLD_MS = 450; // press and hold this long: pick him up (mouse) or pet him (touch)

  // A click (tap) moves him on to the next mode
  var MODES = canFollow ? ["wander", "follow", "stay"] : ["wander", "stay"];
  var MODE_LINES = {
    wander: "I'll find a good seat.",
    follow: "Following you!",
    stay: "I'll stay here."
  };

  /* ------------------------------------------------ oneko sprite map ---- */
  // [x, y] cell offsets, negative, exactly as in oneko.js
  var spriteSets = {
    idle: [[-3, -3]],
    alert: [[-7, -3]],
    scratchSelf: [[-5, 0], [-6, 0], [-7, 0]],
    scratchWallN: [[0, 0], [0, -1]],
    scratchWallS: [[-7, -1], [-6, -2]],
    scratchWallE: [[-2, -2], [-2, -3]],
    scratchWallW: [[-4, 0], [-4, -1]],
    tired: [[-3, -2]],
    sleeping: [[-2, 0], [-2, -1]],
    N: [[-1, -2], [-1, -3]],
    NE: [[0, -2], [0, -3]],
    E: [[-3, 0], [-3, -1]],
    SE: [[-5, -1], [-5, -2]],
    S: [[-6, -3], [-7, -2]],
    SW: [[-5, -3], [-6, -1]],
    W: [[-4, -2], [-4, -3]],
    NW: [[-1, 0], [-1, -1]]
  };

  /* ------------------------------------------------------- elements ---- */
  var el = document.createElement("div");
  el.className = "kuro";
  el.setAttribute("aria-hidden", "true");
  var sprite = document.createElement("div");
  sprite.className = "kuro__sprite";
  sprite.style.width = CELL + "px";
  sprite.style.height = CELL + "px";
  sprite.style.backgroundImage = "url(" + SPRITE + ")";
  sprite.style.backgroundSize = 256 * SCALE + "px " + 128 * SCALE + "px";
  el.appendChild(sprite);
  document.body.appendChild(el);

  var bubble = document.createElement("div");
  bubble.className = "kuro-bubble";
  bubble.setAttribute("aria-hidden", "true");
  document.body.appendChild(bubble);

  // His tricks: a small menu that opens when you click (tap) him
  var menu = document.createElement("div");
  menu.className = "kuro-menu";
  menu.setAttribute("role", "menu");
  menu.setAttribute("aria-label", "Kuro's tricks");
  menu.hidden = true;
  document.body.appendChild(menu);

  // A name tag under him while the cursor rests on him
  var tag = document.createElement("div");
  tag.className = "kuro-tag";
  tag.setAttribute("aria-hidden", "true");
  tag.textContent = "click \u00b7 drag \u00b7 pet";
  document.body.appendChild(tag);

  var root = document.documentElement;
  var topbar = document.querySelector(".topbar");

  /* ---------------------------------------------------------- state ---- */
  var saved = {};
  try {
    saved = JSON.parse(window.localStorage.getItem(STORE)) || {};
  } catch (e) {
    saved = {};
  }

  var pos = { x: 0, y: 0 }; // centre of the cat, in page (document) px
  var mode = MODES.indexOf(saved.mode) >= 0 ? saved.mode : "wander";
  var cursor = { x: null, y: null, vx: 0, vy: 0, at: 0 }; // viewport px
  var moving = false;
  var wanderTarget = null;
  var wanderAt = performance.now() + 14000; // set again below, once the intro is timed
  var seat = null; // what he is sitting on: { el, kind: tv | ledge | bed, dx }
  var leap = null; // the hop he is in the middle of
  var seatAt = 0;
  var ticks = 0;
  var idleTime = 0;
  var idleAnimation = null;
  var idleAnimationFrame = 0;
  var alertTicks = 0; // show the alert pose for this many ticks
  var petTicks = 0; // content, eyes-closed pose after being petted
  var cell = [3, 3]; // current sprite cell (column, row), for hit-testing
  var walkClock = 0;
  var hoverMs = 0;
  var petAt = -Infinity;
  var startleAt = 0;
  var held = null;
  var press = null;
  var holdTimer = 0;
  var settling = false;
  var base = mode; // roam / follow / stay: what he goes back to after a trick
  var ball = null; // the ball, once he has one
  var pounceTicks = 0;
  var napUntil = 0;
  var menuOpen = false;
  var hovering = false;
  var lastScrollAt = 0;
  var lastScrollY = window.scrollY;
  var goingUp = false;

  /* ------------------------------------------------------ geometry ---- */
  // He lives in page coordinates, so he scrolls with the page and stays
  // where he was left; only following makes him chase the viewport.
  var pageW = 0, pageH = 0;
  // Sizes are read when they change (a ResizeObserver, a resize), never
  // every frame: a read after a write forces the browser to lay the page out
  var inset = 0;
  function measure() {
    pageW = document.documentElement.clientWidth;
    pageH = Math.max(document.body.offsetHeight, window.innerHeight);
    inset = topbar ? Math.max(0, topbar.getBoundingClientRect().bottom) : 0;
  }
  function topInset() {
    return inset;
  }
  function pageBounds() {
    return { x0: HALF, x1: pageW - HALF, y0: HALF, y1: pageH - HALF };
  }
  // The part of the page on screen right now
  function viewBounds() {
    var sy = window.scrollY;
    return { x0: HALF, x1: pageW - HALF, y0: sy + topInset() + HALF, y1: sy + window.innerHeight - HALF };
  }
  function clampTo(p, b) {
    return { x: Math.max(b.x0, Math.min(b.x1, p.x)), y: Math.max(b.y0, Math.min(b.y1, p.y)) };
  }
  function inView() {
    var b = viewBounds();
    return pos.y > b.y0 - CELL && pos.y < b.y1 + CELL;
  }
  function cursorPage() {
    return { x: cursor.x + window.scrollX, y: cursor.y + window.scrollY };
  }
  function place() {
    el.style.transform = "translate3d(" + Math.round(pos.x - HALF) + "px, " + Math.round(pos.y - HALF) + "px, 0)";
  }
  function setSprite(name, frame) {
    var s = spriteSets[name][frame % spriteSets[name].length];
    cell = [-s[0], -s[1]];
    sprite.style.backgroundPosition = s[0] * CELL + "px " + s[1] * CELL + "px";
  }
  function resetIdleAnimation() {
    idleAnimation = null;
    idleAnimationFrame = 0;
  }
  function save() {
    try {
      window.localStorage.setItem(
        STORE,
        JSON.stringify({
          px: Math.round(pos.x),
          py: Math.round(pos.y),
          vx: pos.x / pageW,
          vy: (pos.y - window.scrollY) / window.innerHeight,
          mode: base
        })
      );
    } catch (e) {}
  }

  /* ------------------------------------- what is under a point ---- */
  var TEXTY = "p, h1, h2, h3, h4, li, a, button, figcaption, span, label, input, textarea, .pill, .label, .meta";
  var BUSY = TEXTY + ", img, svg, video, canvas, iframe, select";
  function isKuro(node) {
    return node === bubble || el.contains(node) || (node.classList && node.classList.contains("kuro-heart"));
  }
  function firstUnder(x, y) {
    // His sprite, bubble and hearts let the pointer through, so the single
    // topmost element is usually the answer; the full list (much slower) is
    // needed only when that is his menu or his tag
    var top = document.elementFromPoint(x, y);
    if (!top || !isKuro(top)) return top;
    var els = document.elementsFromPoint(x, y);
    for (var i = 0; i < els.length; i++) if (!isKuro(els[i])) return els[i];
    return null;
  }
  function hits(x, y, selector) {
    var n = firstUnder(x, y);
    return !!(n && n.closest && n.closest(selector));
  }
  // Would he sit on something you might want to read or click?
  function spotBusy(p) {
    var cx = p.x - window.scrollX, cy = p.y - window.scrollY;
    var r = HALF * 0.7;
    var pts = [[0, 0], [-r, -r], [r, -r], [-r, r], [r, r]];
    for (var i = 0; i < pts.length; i++) {
      var x = cx + pts[i][0], y = cy + pts[i][1];
      if (x < 0 || y < topInset() || x > window.innerWidth || y > window.innerHeight) return true;
      if (hits(x, y, BUSY)) return true;
    }
    return false;
  }

  /* ------------------------------------------------ oneko: idle ---- */
  function idle() {
    idleTime += 1;

    if (petTicks > 0) {
      petTicks -= 1;
      setSprite("tired", 0); // eyes closed, content
      return;
    }

    // on his cushion he says his line, yawns and goes to sleep
    if (mode === "wander" && seat && seat.kind === "bed") {
      if (idleTime < 24) {
        setSprite("idle", 0);
        maybeChatter();
      } else if (idleTime < 34) setSprite("tired", 0);
      else setSprite("sleeping", Math.floor(idleTime / 6));
      return;
    }

    // every ~20 seconds
    if (idleTime > 10 && Math.floor(Math.random() * 200) === 0 && idleAnimation == null) {
      var b = viewBounds();
      var available = ["sleeping", "scratchSelf"];
      if (pos.x < b.x0 + 32) available.push("scratchWallW");
      if (pos.y < b.y0 + 32) available.push("scratchWallN");
      if (pos.x > b.x1 - 32) available.push("scratchWallE");
      if (pos.y > b.y1 - 32) available.push("scratchWallS");
      idleAnimation = available[Math.floor(Math.random() * available.length)];
    }

    switch (idleAnimation) {
      case "sleeping":
        if (idleAnimationFrame < 8) {
          setSprite("tired", 0);
          break;
        }
        setSprite("sleeping", Math.floor(idleAnimationFrame / 4));
        if (idleAnimationFrame > 192) resetIdleAnimation();
        break;
      case "scratchWallN":
      case "scratchWallS":
      case "scratchWallE":
      case "scratchWallW":
      case "scratchSelf":
        // two ticks per frame: a lazier scratch than oneko's
        setSprite(idleAnimation, Math.floor(idleAnimationFrame / 2));
        if (idleAnimationFrame > 19) resetIdleAnimation();
        break;
      default:
        setSprite("idle", 0);
        maybeChatter();
        return;
    }
    idleAnimationFrame += 1;
  }

  /* ------------------------------------------------ targets ---- */
  function currentTarget() {
    if (mode === "follow" && cursor.x !== null) return clampTo(cursorPage(), pageBounds());
    if (mode === "wander") return wanderTarget;
    if (mode === "play" && ball) return { x: ball.x, y: ball.y };
    return null;
  }
  function speedNow() {
    if (mode === "follow") return FOLLOW_SPEED;
    if (mode === "play") return PLAY_SPEED;
    return WANDER_SPEED;
  }
  function arriveNow() {
    if (mode === "follow") return 24 * SCALE;
    if (mode === "play") return 18;
    return 4;
  }
  // His feet on a top edge: the cat fills the bottom of his 32px cell
  function onEdge(x, top) {
    return { x: x + window.scrollX, y: top + window.scrollY - HALF + Math.round(1.5 * SCALE) };
  }

  /* -------------------------------------------------- his seats ---- */
  var PERCH = document.querySelector("[data-kuro-perch]");
  var BED = document.querySelector("[data-kuro-bed]");
  var LEDGES = ".frame, .card, .highlight, .service, .organization, .thumb--cert, .thumb--cert-lg";
  // Is this top edge on screen, with room above it for him?
  function roomAbove(r, low) {
    return r.width >= 0 && r.top >= topInset() + CELL * 0.8 && r.top <= window.innerHeight * low;
  }
  // The places to try along an edge, from its right end: the left end has
  // the frame's tab on it
  function alongEdge(r) {
    var xs = [];
    var end = Math.min(r.right, window.innerWidth) - HALF - (mobile ? 2 : 12);
    for (var i = 0; i < 5; i++) {
      var x = end - i * CELL * 0.75;
      if (x > r.left + HALF) xs.push(x);
    }
    return xs;
  }
  // The best seat on screen now: his cushion, the set, or the top edge of
  // the frame or card you are reading. Reading downwards he takes the lowest
  // edge, upwards the highest, so he can stay on it longest
  function findSeat() {
    var r;
    if (BED) {
      r = BED.getBoundingClientRect();
      if (roomAbove(r, 1)) return { el: BED, kind: "bed", dx: r.width / 2 };
    }
    if (PERCH) {
      r = PERCH.getBoundingClientRect();
      if (roomAbove(r, 0.96) && r.left > HALF && r.left < window.innerWidth - HALF) return { el: PERCH, kind: "tv", dx: 0 };
    }
    var els = document.querySelectorAll(LEDGES);
    var cand = [];
    for (var i = 0; i < els.length; i++) {
      r = els[i].getBoundingClientRect();
      if (r.width >= CELL * 1.5 && r.left < window.innerWidth && roomAbove(r, 0.74)) cand.push({ el: els[i], r: r });
    }
    cand.sort(function (a, b) {
      return (goingUp ? a.r.top - b.r.top : b.r.top - a.r.top) || b.r.right - a.r.right;
    });
    // hit-testing a spot is the costly part: a few tries per look, and he
    // looks again in a moment if none was free
    var tries = 0;
    for (var k = 0; k < cand.length; k++) {
      var xs = alongEdge(cand[k].r);
      for (var j = 0; j < xs.length; j++) {
        if (tries++ > 12) return null;
        if (!spotBusy(onEdge(xs[j], cand[k].r.top))) return { el: cand[k].el, kind: "ledge", dx: xs[j] - cand[k].r.left };
      }
    }
    return null;
  }
  function seatSpot(s) {
    var r = s.el.getBoundingClientRect();
    return onEdge(r.left + s.dx, r.top);
  }
  function sitOn(s) {
    seat = s;
    var to = seatSpot(s);
    wanderTarget = null;
    moving = false;
    idleTime = 0;
    petTicks = 0;
    resetIdleAnimation();
    if (inView() && el.classList.contains("is-ready")) {
      // near enough to see: one hop, over whatever lies between
      var d = Math.hypot(to.x - pos.x, to.y - pos.y);
      if (d < 3) return;
      leap = { x0: pos.x, y0: pos.y, to: to, t: 0, ms: 300 + Math.min(260, d * 0.45), h: 34 + Math.min(90, d * 0.16) };
    } else {
      // out of sight: he drops onto the edge from just above it
      leap = { x0: to.x + (to.x + 40 < pageW - HALF ? 26 : -26), y0: to.y - 22, to: to, t: 0, ms: 280, h: 12 };
      pos = { x: leap.x0, y: leap.y0 };
      place();
      el.classList.remove("is-ready");
      void el.offsetWidth; // restart the fade-in
      el.classList.add("is-ready");
    }
    hideBubble();
    wake();
  }
  function stepLeap(dt) {
    leap.t = Math.min(1, leap.t + (dt * 1000) / leap.ms);
    var t = leap.t;
    var dx = leap.to.x - leap.x0;
    pos.x = leap.x0 + dx * t;
    pos.y = leap.y0 + (leap.to.y - leap.y0) * t - Math.sin(Math.PI * t) * leap.h;
    setSprite((t < 0.5 ? "N" : "S") + (dx < 0 ? "W" : "E"), t < 0.3 ? 0 : 1);
    place();
    if (t < 1) return;
    pos = { x: leap.to.x, y: leap.to.y };
    leap = null;
    place();
    alertTicks = 2; // lands, looks up for a beat
    setSprite("alert", 0);
    wanderAt = performance.now() + 14000 + Math.random() * 14000;
  }
  // A new seat when his own has scrolled away, or when his cushion is in
  // sight; and he stays with his seat if the page shifts under him
  function keepSeat(now) {
    if (now < seatAt || now - lastScrollAt < 260) return;
    seatAt = now + 400;
    var r = seat && seat.el.getBoundingClientRect();
    var good = r && r.top >= topInset() + CELL * 0.5 && r.top <= window.innerHeight - 6;
    if (good && !(BED && seat.kind !== "bed" && roomAbove(BED.getBoundingClientRect(), 1))) {
      var at = seatSpot(seat);
      if (!moving && (Math.abs(at.x - pos.x) > 1 || Math.abs(at.y - pos.y) > 1)) {
        pos = clampTo(at, pageBounds());
        place();
      }
      return;
    }
    var s = findSeat();
    if (s) sitOn(s);
    else seatAt = now + 900;
  }
  // A few steps along the edge he is on, if there is a clear place to sit
  function pickStroll() {
    if (!seat || seat.kind !== "ledge") return null;
    var r = seat.el.getBoundingClientRect();
    if (r.width < CELL * 4) return null;
    for (var i = 0; i < 5; i++) {
      var dx = r.width - HALF - 12 - Math.random() * Math.min(r.width * 0.5, 320);
      if (Math.abs(dx - seat.dx) < CELL) continue;
      var p = onEdge(r.left + dx, r.top);
      if (spotBusy(p)) continue;
      seat.dx = dx;
      return p;
    }
    return null;
  }

  /* ------------------------------------ logic tick (oneko cadence) ---- */
  function tick() {
    if (window.__themeTransitioning) return;
    ticks += 1;
    if (ticks % 50 === 0) measure(); // a slow check; resizes report at once
    if (held || settling || press || menuOpen) return;
    var now = performance.now();

    if (alertTicks > 0) {
      alertTicks -= 1;
      moving = false;
      setSprite("alert", 0);
      return;
    }
    // Pounced on the ball: a quick scuffle, then he bats it away
    if (pounceTicks > 0) {
      pounceTicks -= 1;
      moving = false;
      setSprite("scratchSelf", 6 - pounceTicks);
      if (pounceTicks === 0 && mode === "play" && ball) kuroKick();
      return;
    }
    if (mode === "nap") {
      moving = false;
      if (now > napUntil) {
        setMode(base);
        say("Mrrp. Refreshed!", 2200);
        setSprite("idle", 0);
        return;
      }
      setSprite(ticks % 40 < 8 ? "tired" : "sleeping", Math.floor(ticks / 5));
      return;
    }
    if (mode === "wander") {
      if (leap) return;
      keepSeat(now);
      if (leap) return;
    }

    var t = currentTarget();
    var dist = t ? Math.hypot(pos.x - t.x, pos.y - t.y) : 0;
    var arrive = arriveNow();

    if (t && dist < arrive && mode === "play") {
      moving = false;
      pounceTicks = 6;
      setSprite("alert", 0);
      return;
    }

    if (!t || dist < arrive) {
      moving = false;
      if (wanderTarget) {
        wanderTarget = null;
        wanderAt = now + 16000 + Math.random() * 16000;
      }
      idle();
      if (mode === "wander" && idleAnimation == null && petTicks === 0 && now > wanderAt) {
        wanderAt = now + 9000; // try again later if there is no room
        if (inView()) wanderTarget = pickStroll();
      }
      return;
    }

    resetIdleAnimation();

    if (idleTime > 1 && mode !== "play") {
      setSprite("alert", 0);
      // count down after being alerted before moving
      idleTime = Math.min(idleTime, 7);
      idleTime -= 1;
      moving = false;
      return;
    }
    moving = true;
  }

  /* --------------------------------- smooth movement (every frame) ---- */
  function step(dt) {
    if (leap && mode === "wander" && !held && !settling && !press && !menuOpen && !window.__themeTransitioning) {
      stepLeap(dt);
      return;
    }
    if (!moving || held || settling || press || menuOpen || window.__themeTransitioning) return;
    var t = currentTarget();
    if (!t) {
      moving = false;
      return;
    }
    var dx = t.x - pos.x, dy = t.y - pos.y;
    var dist = Math.hypot(dx, dy);
    var speed = speedNow();
    var arrive = arriveNow();
    if (dist <= arrive) {
      moving = false;
      return;
    }
    var move = Math.min(dist, speed * dt);
    pos.x += (dx / dist) * move;
    pos.y += (dy / dist) * move;

    // oneko's eight directions, two frames each, stepping every 110ms
    var direction = -dy / dist > 0.5 ? "N" : "";
    direction += -dy / dist < -0.5 ? "S" : "";
    direction += -dx / dist > 0.5 ? "W" : "";
    direction += -dx / dist < -0.5 ? "E" : "";
    walkClock += dt;
    setSprite(direction || "S", Math.floor(walkClock / 0.11));
    place();
  }

  /* ------------------------------------------------ speech bubble ---- */
  // Short lines, so the bubble stays one line on any screen
  var MESSAGES = [
    "Hi, I'm Kuro!",
    mobile ? "Tap me for tricks!" : "Click me for tricks!",
    "Nice to meet you :)",
    "Drag me anywhere!",
    mobile ? "Nice view from here." : "Pet me, I purr.",
    "Certs? All real.",
    "I have a ball. Just saying."
  ];
  var msgIndex = 0;
  var bubbleUntil = 0;
  var nextChatter = performance.now() + 12000;

  // What he says about each part of the page when you reach it. Counts
  // come from the page itself.
  function count(sel) {
    return document.querySelectorAll(sel).length;
  }
  var SECTION_LINES = {
    about: function () {
      return mobile ? "This is Kim!" : "This is Kim: BSIT at Bicol University Polangui.";
    },
    services: function () {
      return mobile ? "I'll do the QA." : "Need one of these? Email Kim. I'll do the QA.";
    },
    education: function () {
      return mobile ? "Good grades, too." : "President's & Dean's Lister since 2023.";
    },
    skills: function () {
      var n = count("#skills .pill");
      return (n ? n + " tools and skills" : "Tools and skills") + (mobile ? "." : ", grouped by kind.");
    },
    internships: function () {
      return mobile ? "Newest first." : "Newest first. Kim led a remote intern team.";
    },
    organizations: function () {
      return mobile ? "Kim leads DevTayo." : "Kim leads DevTayo for Bicol University students.";
    },
    projects: function () {
      var n = count("#projects .project");
      return (n ? n + " projects. " : "") + (mobile ? "Press play!" : "The first two have films. Press play!");
    },
    achievements: function () {
      return mobile ? "Grand Champion!" : "Grand Champion, NASA Space Apps Legazpi!";
    },
    certificates: function () {
      return mobile ? "Tap one to read it." : "Click a certificate to read the whole thing.";
    },
    contact: function () {
      return mobile ? "Say hi to Kim!" : "Say hi to Kim! The email copies in one click.";
    },
    foot: function () {
      return mobile ? "Tsuzuku!" : "Tsuzuku. To be continued!";
    }
  };
  var saidAbout = {};
  var nextSectionLineAt = 0;
  function sectionInView() {
    var mid = window.innerHeight * 0.45;
    var secs = document.querySelectorAll("main section[id]");
    for (var i = 0; i < secs.length; i++) {
      var r = secs[i].getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) return secs[i].id;
    }
    return null;
  }

  function coversText(x, top, bw, bh) {
    for (var i = 0; i <= 4; i++) {
      for (var j = 0; j <= 2; j++) {
        if (hits(x + 4 + ((bw - 8) * i) / 4, top + 3 + ((bh - 6) * j) / 2, TEXTY)) return true;
      }
    }
    return false;
  }

  // On an edge he speaks sideways, along it, where there is only the space
  // between the heading and the frame. Anywhere else the bubble goes above
  // him, or below near the top of the screen or when the upper spot would sit
  // on text. If none is clear it stays hidden rather than cover what you are
  // reading. Always kept 6px inside the page width so the border is never cut
  var side = { at: 0, way: "above", hidden: false, seen: "" };
  var shown = { on: false, way: "above", tail: "", transform: "" };
  var bubbleSize = { w: 0, h: 0 };
  function showBubble(on) {
    if (shown.on === on) return;
    shown.on = on;
    bubble.classList.toggle("is-on", on);
  }
  function bubbleAt(way) {
    var bw = bubbleSize.w, bh = bubbleSize.h, margin = 6;
    if (way === "left" || way === "right")
      return { x: way === "left" ? pos.x - HALF - bw - 4 : pos.x + HALF + 4, y: pos.y + HALF - bh - Math.round(3.5 * SCALE) };
    return {
      x: Math.max(margin, Math.min(pageW - bw - margin, pos.x - bw / 2)),
      y: way === "above" ? pos.y - HALF - bh - 10 : pos.y + HALF + 10
    };
  }
  function placeBubble() {
    var bw = bubbleSize.w, bh = bubbleSize.h;
    var forced = bubbleForced;
    var margin = 6;
    var sx = window.scrollX, sy = window.scrollY;
    var top = sy + topInset() + margin;
    var bottom = sy + window.innerHeight - margin;
    var now = performance.now();
    // which side is clear of text: looked at again only when he, the page or
    // the line has moved since the last look
    var seen = Math.round(pos.x) + "," + Math.round(pos.y) + "," + Math.round(sy) + "," + bw + "x" + bh;
    if (now >= side.at && seen !== side.seen) {
      side.at = now + 250;
      side.seen = seen;
      side.hidden = true;
      var ways = mode === "wander" && seat && seat.kind === "ledge" ? ["left", "right"] : ["above", "below"];
      for (var i = 0; i < ways.length && side.hidden; i++) {
        var p = bubbleAt(ways[i]);
        if (p.y < top || p.y + bh > bottom || p.x < margin || p.x + bw > pageW - margin) continue;
        if (!forced && coversText(p.x - sx, p.y - sy, bw, bh)) continue;
        side.hidden = false;
        side.way = ways[i];
      }
    }
    if (side.hidden) {
      showBubble(false);
      return;
    }
    if (shown.way !== side.way) {
      bubble.classList.remove("is-" + shown.way);
      bubble.classList.add("is-" + side.way);
      shown.way = side.way;
    }
    var at = bubbleAt(side.way);
    var tail = Math.round(Math.max(10, Math.min(bw - 10, pos.x - at.x))) + "px";
    if (tail !== shown.tail) {
      shown.tail = tail;
      bubble.style.setProperty("--tail-x", tail);
    }
    var transform = "translate3d(" + Math.round(at.x) + "px, " + Math.round(at.y) + "px, 0)";
    if (transform !== shown.transform) {
      shown.transform = transform;
      bubble.style.transform = transform;
    }
    showBubble(true);
  }
  // forced: a line you asked for (a trick) shows even over text
  var bubbleForced = false;
  function say(text, ms, forced) {
    bubble.textContent = text;
    bubbleForced = !!forced;
    bubble.classList.toggle("is-forced", bubbleForced);
    bubble.classList.toggle("is-wide", !!(mode === "wander" && seat && seat.kind !== "tv"));
    bubbleSize.w = bubble.offsetWidth; // once per line, not every frame
    bubbleSize.h = bubble.offsetHeight;
    bubbleUntil = performance.now() + (ms || 3000);
    side.at = 0;
    side.seen = "";
    placeBubble();
    wake();
  }
  function hideBubble() {
    bubbleUntil = 0;
    showBubble(false);
  }
  // The part of the page you have just reached gets a line of its own (once
  // each, a few seconds apart); otherwise a new line every half minute or so
  function maybeChatter() {
    if (mode === "play" || mode === "nap") return;
    var now = performance.now();
    if (bubbleUntil || !inView()) return;
    // the part of the page his seat belongs to, or the one being read
    var part = seat && seat.kind === "ledge" && mode === "wander" && seat.el.closest("section[id]");
    var id = seat && seat.kind === "bed" ? "foot" : part ? part.id : sectionInView();
    if (id && SECTION_LINES[id] && !saidAbout[id] && now > nextSectionLineAt) {
      saidAbout[id] = true;
      nextSectionLineAt = now + 7000;
      nextChatter = now + 26000 + Math.random() * 16000;
      say(SECTION_LINES[id](), 3600);
      return;
    }
    if (now < nextChatter) return;
    say(MESSAGES[msgIndex++ % MESSAGES.length]);
    nextChatter = now + 26000 + Math.random() * 16000;
  }

  // Kim TV (js/pixel.js) says what is on. He has a word for each channel
  // you pick (once each) when he can see the set, and an opinion about the
  // power key.
  var tvSaid = {};
  var TV_LINES = {
    kim: "That's Kim. Live!",
    "pieces-of-home": "Pieces of Home! The Moon machines.",
    devtayo: "DevTayo. Kim leads it.",
    saro: "SARO took 3rd at Ibalong.",
    argusph: "ARGUSPH: reports for the PNP.",
    "library-assistant": "A library, with AI in it."
  };
  function seesTV() {
    var set = document.querySelector("[data-tv-set]");
    if (!set) return false;
    var r = set.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }
  function busyNow() {
    return mode === "play" || mode === "nap" || held || press || menuOpen || !inView() || !seesTV();
  }
  document.addEventListener("kimtv:channel", function (e) {
    var d = e.detail || {};
    if (!d.user || tvSaid[d.id] || busyNow()) return;
    tvSaid[d.id] = true;
    window.setTimeout(function () {
      if (!busyNow()) say(TV_LINES[d.id] || "Ooh, channel " + d.ch + ".", 2600);
    }, 650);
  });
  document.addEventListener("kimtv:power", function (e) {
    var d = e.detail || {};
    if (!d.user || busyNow()) return;
    say(d.on ? "We're back on air!" : "Hey, I was watching that.", 2400);
  });

  /* --------------------------------------- sprite alpha (hit test) ---- */
  var sheet = null;
  var img = new Image();
  img.onload = function () {
    var c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    var cx = c.getContext("2d");
    cx.drawImage(img, 0, 0);
    try {
      sheet = cx.getImageData(0, 0, c.width, c.height);
    } catch (e) {
      sheet = null;
    }
    installFavicon(c);
  };
  img.src = SPRITE;

  // Is this viewport point on an opaque pixel of the current frame?
  function overKuro(x, y) {
    var r = sprite.getBoundingClientRect();
    if (x < r.left || x > r.right || y < r.top || y > r.bottom) return false;
    if (!sheet) return true;
    var sx = cell[0] * 32 + Math.min(31, Math.floor(((x - r.left) / r.width) * 32));
    var sy = cell[1] * 32 + Math.min(31, Math.floor(((y - r.top) / r.height) * 32));
    return sheet.data[(sy * sheet.width + sx) * 4 + 3] > 0;
  }

  /* ------------------------------------------------ cursor tracking ---- */
  function trackCursor(e) {
    var now = performance.now();
    var dt = Math.max(1, now - cursor.at);
    if (cursor.x !== null) {
      cursor.vx = cursor.vx * 0.5 + ((e.clientX - cursor.x) / dt) * 16 * 0.5;
      cursor.vy = cursor.vy * 0.5 + ((e.clientY - cursor.y) / dt) * 16 * 0.5;
    }
    cursor.x = e.clientX;
    cursor.y = e.clientY;
    cursor.at = now;
    if (!held && !press) maybeStartle(now);
  }

  // A fast flick of the cursor right past him makes him jump
  function maybeStartle(now) {
    if (mode === "follow" || moving || now - startleAt < 3000) return;
    var speed = Math.hypot(cursor.vx, cursor.vy);
    if (speed < 45) return;
    var cp = cursorPage();
    if (Math.hypot(cp.x - pos.x, cp.y - pos.y) > 130) return;
    startleAt = now;
    resetIdleAnimation();
    petTicks = 0;
    alertTicks = 6;
    setSprite("alert", 0);
  }

  /* ------------------------------------------------- petting ---- */
  function checkHover() {
    var over = !mobile && !held && cursor.x !== null && overKuro(cursor.x, cursor.y);
    if (over !== hovering) {
      hovering = over;
      root.classList.toggle("kuro-hover", over);
    }
    var show = over && !menuOpen && !bubbleUntil;
    if (show !== tagShown) {
      tagShown = show;
      tag.classList.toggle("is-on", show);
      tagWidth = show ? tag.offsetWidth : tagWidth;
    }
    if (show) {
      var x = Math.max(6, Math.min(pageW - tagWidth - 6, pos.x - tagWidth / 2));
      var transform = "translate3d(" + Math.round(x) + "px, " + Math.round(pos.y + HALF + 6) + "px, 0)";
      if (transform !== tagTransform) {
        tagTransform = transform;
        tag.style.transform = transform;
      }
    }
  }
  var tagShown = false, tagWidth = 0, tagTransform = "";
  function checkPetting(dt) {
    if (mobile || held || press || moving || menuOpen || mode === "nap" || cursor.x === null) {
      hoverMs = 0;
      return;
    }
    var still = performance.now() - cursor.at > 80 || Math.hypot(cursor.vx, cursor.vy) < 6;
    if (still && overKuro(cursor.x, cursor.y)) {
      hoverMs += dt * 1000;
      if (hoverMs > 1200) pet();
    } else {
      hoverMs = 0;
    }
  }
  // Purrs, closes his eyes for a moment, floats a few hearts
  function pet() {
    if (performance.now() - petAt < 5000) return;
    petAt = performance.now();
    hoverMs = 0;
    resetIdleAnimation();
    petTicks = 16;
    say("purr...", 1800);
    for (var i = 0; i < 4; i++) window.setTimeout(spawnHeart, i * 180);
  }
  function spawnHeart() {
    var h = document.createElement("span");
    h.className = "kuro-heart";
    h.setAttribute("aria-hidden", "true");
    var x = pos.x - 5 + (Math.random() * 2 - 1) * CELL * 0.35;
    h.style.left = Math.round(Math.max(0, Math.min(pageW - 12, x))) + "px";
    h.style.top = Math.round(pos.y - HALF - 6) + "px";
    document.body.appendChild(h);
    h.addEventListener("animationend", function () {
      h.remove();
    });
  }

  /* ---------------------------- click for modes / mochi drag ---- */
  // The cat element is pointer-events:none, so links under it always work.
  // Document-level listeners react only when a press lands on one of his
  // opaque pixels: a quick click switches mode, press-and-move (or
  // press-and-hold) picks him up, and wherever you drop him he stays.
  var stretch = { sx: 1, sy: 1, skew: 0, vsx: 0, vsy: 0, vskew: 0 };
  var swallowClick = false;
  function applyStretch() {
    sprite.style.transform = "skewX(" + stretch.skew.toFixed(2) + "deg) scale(" + stretch.sx.toFixed(3) + ", " + stretch.sy.toFixed(3) + ")";
  }

  function setMode(next) {
    if (next === "wander" || next === "follow" || next === "stay") {
      base = next;
      clearTricks();
    }
    mode = next;
    wanderTarget = null;
    seat = null; // back from a trick, he looks for one
    leap = null;
    seatAt = performance.now() + (next === "wander" ? 900 : 0);
    wanderAt = performance.now() + 20000;
    idleTime = 0;
    moving = false;
    save();
  }
  // A click (tap) opens his tricks; on a napping cat it wakes him
  function onTap() {
    resetIdleAnimation();
    petTicks = 0;
    if (menuOpen) {
      closeMenu();
      return;
    }
    if (mode === "nap") {
      setMode(base);
      say("I'm up! I'm up!", 2000);
      alertTicks = 4;
      setSprite("alert", 0);
      return;
    }
    alertTicks = 2;
    setSprite("alert", 0);
    openMenu();
  }

  /* ------------------------------------------------- tricks menu ---- */
  function menuItems() {
    var items = [];
    if (mode === "play") items.push(["stop playing", function () { endPlay("Good game!"); }]);
    else items.push(["play ball", startPlay]);
    if (canFollow && (base !== "follow" || mode !== "follow")) {
      items.push(["follow me", function () { setMode("follow"); say(MODE_LINES.follow, 2400); }]);
    }
    if (base !== "wander" || mode !== "wander") {
      items.push(["keep me company", function () { setMode("wander"); say(MODE_LINES.wander, 2200); }]);
    }
    if (base !== "stay" || mode !== "stay") {
      items.push(["stay here", function () { setMode("stay"); say(MODE_LINES.stay, 2200); }]);
    }
    items.push(["take a nap", startNap]);
    return items;
  }
  function openMenu() {
    menu.textContent = "";
    var head = document.createElement("p");
    head.className = "kuro-menu__head";
    head.textContent = "kuro's tricks";
    menu.appendChild(head);
    menuItems().forEach(function (it) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "kuro-menu__item";
      b.setAttribute("role", "menuitem");
      b.textContent = it[0];
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        closeMenu();
        it[1]();
      });
      menu.appendChild(b);
    });
    hideBubble();
    moving = false;
    menuOpen = true;
    menu.hidden = false;
    placeMenu();
    var first = menu.querySelector("button");
    if (first) first.focus({ preventScroll: true });
  }
  function closeMenu() {
    if (!menuOpen) return;
    menuOpen = false;
    menu.hidden = true;
    if (menu.contains(document.activeElement)) document.activeElement.blur();
  }
  // Above him; below him when there is no room above
  function placeMenu() {
    var mw = menu.offsetWidth, mh = menu.offsetHeight, m = 6;
    var x = Math.max(m, Math.min(pageW - mw - m, pos.x - mw / 2));
    var y = pos.y - HALF - mh - 10;
    if (y < window.scrollY + topInset() + m) y = Math.min(pos.y + HALF + 10, window.scrollY + window.innerHeight - mh - m);
    menu.style.transform = "translate3d(" + Math.round(x) + "px, " + Math.round(y) + "px, 0)";
  }
  menu.addEventListener("keydown", function (e) {
    var items = Array.prototype.slice.call(menu.querySelectorAll("button"));
    var at = items.indexOf(document.activeElement);
    if (e.key === "Escape") {
      e.preventDefault();
      closeMenu();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      var step = e.key === "ArrowDown" ? 1 : -1;
      items[(at + step + items.length) % items.length].focus();
    }
  });
  document.addEventListener(
    "pointerdown",
    function (e) {
      if (menuOpen && !menu.contains(e.target) && !overKuro(e.clientX, e.clientY)) closeMenu();
    },
    { capture: true }
  );

  function clearTricks() {
    pounceTicks = 0;
    if (ball) ball.el.classList.remove("is-on");
  }

  /* -------------------------------------------------- the ball ---- */
  // A ball of yarn: click (tap) it to throw it, he chases it down, pounces
  // and bats it back. He loses interest 30 seconds after your last throw.
  function startPlay() {
    clearTricks();
    if (!ball) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "kuro-ball";
      b.setAttribute("aria-label", "Throw Kuro's ball");
      document.body.appendChild(b);
      ball = { el: b, x: 0, y: 0, vx: 0, vy: 0, angle: 0, until: 0 };
      b.addEventListener("pointerdown", function (e) {
        e.preventDefault();
        e.stopPropagation();
        throwBall(e.clientX + window.scrollX, e.clientY + window.scrollY);
      });
      b.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        if (e.detail === 0) throwBall(null, null); // from the keyboard
      });
    }
    var v = viewBounds();
    var dir = pos.x < (v.x0 + v.x1) / 2 ? 1 : -1;
    ball.x = Math.max(v.x0, Math.min(v.x1, pos.x + dir * 150));
    ball.y = Math.max(v.y0, Math.min(v.y1, pos.y + HALF * 0.5));
    ball.vx = dir * 160;
    ball.vy = -30;
    ball.until = performance.now() + 30000;
    ball.el.classList.add("is-on");
    placeBall();
    mode = "play";
    wanderTarget = null;
    moving = false;
    idleTime = 0;
    say(mobile ? "Tap the ball to throw it!" : "Click the ball to throw it!", 3000, true);
  }
  function kick(dx, dy, power) {
    var d = Math.hypot(dx, dy) || 1;
    ball.vx = (dx / d) * power;
    ball.vy = (dy / d) * power;
  }
  // You throw: away from where you hit it, with a little spin of chance
  function throwBall(px, py) {
    if (!ball) return;
    var a = Math.random() * Math.PI * 2;
    var dx = px === null ? Math.cos(a) : ball.x - px + Math.cos(a) * 6;
    var dy = px === null ? Math.sin(a) : ball.y - py + Math.sin(a) * 6;
    kick(dx, dy, 950 + Math.random() * 350);
    ball.until = performance.now() + 30000;
    if (mode !== "play") {
      mode = "play";
      wanderTarget = null;
    }
    pounceTicks = 0;
    alertTicks = 2; // ears up, then off he goes
    idleTime = 0;
  }
  // He bats it toward somewhere open on screen
  var KICK_LINES = ["Got it!", "Mine!", "Again! Again!", "Pounce!"];
  function kuroKick() {
    var v = viewBounds();
    var tx = v.x0 + (v.x1 - v.x0) * (0.2 + Math.random() * 0.6);
    var ty = v.y0 + (v.y1 - v.y0) * (0.2 + Math.random() * 0.6);
    kick(tx - ball.x, ty - ball.y, 420 + Math.random() * 280);
    if (Math.random() < 0.35) say(KICK_LINES[Math.floor(Math.random() * KICK_LINES.length)], 1300, true);
  }
  function stepBall(dt) {
    if (!ball || !ball.el.classList.contains("is-on")) return;
    var k = Math.exp(-1.7 * dt);
    ball.vx *= k;
    ball.vy *= k;
    if (Math.hypot(ball.vx, ball.vy) < 10) ball.vx = ball.vy = 0;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;
    // it stays on screen: walls bounce it back, and it rides along as you scroll
    var x0 = BALL_R + 2, x1 = pageW - BALL_R - 2;
    var y0 = window.scrollY + topInset() + BALL_R + 2, y1 = window.scrollY + window.innerHeight - BALL_R - 2;
    if (ball.x < x0) { ball.x = x0; ball.vx = Math.abs(ball.vx) * 0.7; }
    if (ball.x > x1) { ball.x = x1; ball.vx = -Math.abs(ball.vx) * 0.7; }
    if (ball.y < y0) { ball.y = y0; ball.vy = Math.abs(ball.vy) * 0.7; }
    if (ball.y > y1) { ball.y = y1; ball.vy = -Math.abs(ball.vy) * 0.7; }
    ball.angle += ((ball.vx >= 0 ? 1 : -1) * Math.hypot(ball.vx, ball.vy) * dt) / BALL_R;
    placeBall();
    if (mode === "play" && performance.now() > ball.until) endPlay("Phew. That was fun!");
  }
  function placeBall() {
    ball.el.style.transform =
      "translate3d(" + Math.round(ball.x - BALL_R) + "px, " + Math.round(ball.y - BALL_R) + "px, 0) rotate(" + ball.angle.toFixed(2) + "rad)";
  }
  function endPlay(line) {
    if (ball) ball.el.classList.remove("is-on");
    if (mode === "play") setMode(base);
    if (line) say(line, 2400, true);
  }

  /* --------------------------------------------------- the nap ---- */
  function startNap() {
    clearTricks();
    mode = "nap";
    napUntil = performance.now() + 15000;
    wanderTarget = null;
    moving = false;
    resetIdleAnimation();
    say(mobile ? "Zzz... (tap to wake me)" : "Zzz... (click to wake me)", 2600, true);
  }

  if (!reduceMotion) {
    document.addEventListener(
      "pointerdown",
      function (e) {
        if ((e.pointerType === "mouse" && e.button !== 0) || !overKuro(e.clientX, e.clientY)) return;
        e.preventDefault();
        swallowClick = true;
        press = { x: e.clientX, y: e.clientY, type: e.pointerType };
        try {
          // keep the moves coming even when the pointer leaves the window
          document.documentElement.setPointerCapture(e.pointerId);
        } catch (err) {}
        window.clearTimeout(holdTimer);
        holdTimer = window.setTimeout(function () {
          if (!press || held) return;
          // a finger held still on him is a pet; a mouse held still lifts him
          if (press.type === "mouse") pickUp(press.x, press.y);
          else {
            press.petted = true;
            pet();
          }
        }, HOLD_MS);
      },
      { capture: true }
    );
    // A finger that lands on him drags him instead of scrolling the page
    document.addEventListener(
      "touchstart",
      function (e) {
        var t = e.touches[0];
        if (e.touches.length === 1 && overKuro(t.clientX, t.clientY)) e.preventDefault();
      },
      { capture: true, passive: false }
    );
    document.addEventListener(
      "touchmove",
      function (e) {
        if (press || held) e.preventDefault();
      },
      { capture: true, passive: false }
    );
    ["selectstart", "dragstart"].forEach(function (type) {
      document.addEventListener(
        type,
        function (e) {
          if (press || held) e.preventDefault();
        },
        { capture: true }
      );
    });
    document.addEventListener(
      "click",
      function (e) {
        if (!swallowClick) return;
        e.preventDefault();
        e.stopPropagation();
        swallowClick = false;
      },
      { capture: true }
    );
    // Dragging listens to pointermove: once pointerdown is cancelled the
    // browser stops sending mousemove while the button is down.
    document.addEventListener(
      "pointermove",
      function (e) {
        if (e.pointerType === "mouse") trackCursor(e);
        if (held) {
          dragTo(e.clientX, e.clientY);
          return;
        }
        if (!press) return;
        if (Math.hypot(e.clientX - press.x, e.clientY - press.y) < (press.type === "mouse" ? 6 : 10)) return;
        pickUp(press.x, press.y);
        dragTo(e.clientX, e.clientY);
      },
      { passive: true }
    );
    document.addEventListener("pointerup", function () {
      window.clearTimeout(holdTimer);
      if (held) drop();
      else if (press && !press.petted) onTap();
      press = null;
      // a touch whose touchstart was cancelled never sends a click
      window.setTimeout(function () {
        swallowClick = false;
      }, 60);
    });
    document.addEventListener("pointercancel", function () {
      window.clearTimeout(holdTimer);
      if (held) drop();
      press = null;
      swallowClick = false;
    });
    window.addEventListener("blur", function () {
      window.clearTimeout(holdTimer);
      if (held) drop();
      press = null;
    });
  }

  function pickUp(px, py) {
    window.clearTimeout(holdTimer);
    held = {
      offX: px - (pos.x - window.scrollX),
      offY: py - (pos.y - window.scrollY - HALF),
      lastX: px,
      lastY: py,
      lastT: performance.now(),
      vx: 0,
      vy: 0,
      flips: 0,
      sign: 0,
      flipAt: 0,
      wobbleUntil: 0,
      frame: 0,
      frameAt: 0
    };
    moving = false;
    resetIdleAnimation();
    petTicks = 0;
    hideBubble();
    closeMenu();
    root.classList.add("kuro-held");
    setSprite("scratchWallN", 0); // upright, paws up: dangling
    window.requestAnimationFrame(heldLoop);
  }
  function dragTo(x, y) {
    var now = performance.now();
    var dt = Math.max(1, now - held.lastT);
    held.vx = held.vx * 0.6 + ((x - held.lastX) / dt) * 16 * 0.4;
    held.vy = held.vy * 0.6 + ((y - held.lastY) / dt) * 16 * 0.4;
    held.lastX = x;
    held.lastY = y;
    held.lastT = now;
    // shake: quick left-right reversals make him wobble
    var sign = held.vx > 5 ? 1 : held.vx < -5 ? -1 : 0;
    if (sign && sign !== held.sign) {
      held.flips = held.sign && now - held.flipAt < 240 ? held.flips + 1 : 0;
      held.sign = sign;
      held.flipAt = now;
      if (held.flips >= 3) {
        held.wobbleUntil = now + 900;
        held.flips = 0;
      }
    }
    pos = clampTo({ x: x - held.offX + window.scrollX, y: y - held.offY + HALF + window.scrollY }, pageBounds());
    place();
  }
  // Wherever you put him down, he stays
  function drop() {
    held = null;
    root.classList.remove("kuro-held");
    settling = true;
    stretch.vsx = stretch.vsy = stretch.vskew = 0;
    idleTime = 0;
    alertTicks = 3; // lands, looks up for a beat
    setSprite("alert", 0);
    setMode("stay");
    say(MODE_LINES.stay, 2200);
    window.requestAnimationFrame(settleLoop);
  }

  // While held: stretch toward the hand, legs flail, wobble when shaken
  function heldLoop() {
    if (!held) return;
    var now = performance.now();
    if (now - held.lastT > 60) {
      held.vx *= 0.85;
      held.vy *= 0.85;
    }
    var s = Math.min(0.55, Math.hypot(held.vx, held.vy) / 55);
    stretch.sy += (1 + 0.08 + s - stretch.sy) * 0.3;
    stretch.sx += (1 - s * 0.45 - stretch.sx) * 0.3;
    var skewTarget = Math.max(-16, Math.min(16, -held.vx * 1.4));
    if (held.wobbleUntil > now) skewTarget += Math.sin(now / 45) * 14 * ((held.wobbleUntil - now) / 900);
    stretch.skew += (skewTarget - stretch.skew) * 0.3;
    applyStretch();
    if (now - held.frameAt > 140) {
      held.frameAt = now;
      held.frame += 1;
      setSprite("scratchWallN", held.frame);
    }
    window.requestAnimationFrame(heldLoop);
  }

  // After release: damped spring back to rest (squash, bounce, settle)
  function settleLoop() {
    var k = 0.2, damp = 0.72;
    stretch.vsx = (stretch.vsx + (1 - stretch.sx) * k) * damp;
    stretch.vsy = (stretch.vsy + (1 - stretch.sy) * k) * damp;
    stretch.vskew = (stretch.vskew + (0 - stretch.skew) * k) * damp;
    stretch.sx += stretch.vsx;
    stretch.sy += stretch.vsy;
    stretch.skew += stretch.vskew;
    applyStretch();
    if (
      Math.abs(stretch.sx - 1) < 0.004 &&
      Math.abs(stretch.sy - 1) < 0.004 &&
      Math.abs(stretch.skew) < 0.2 &&
      Math.abs(stretch.vsy) < 0.004
    ) {
      stretch.sx = stretch.sy = 1;
      stretch.skew = 0;
      sprite.style.transform = "";
      settling = false;
      return;
    }
    window.requestAnimationFrame(settleLoop);
  }

  /* ---------------------------------------------------- favicon ---- */
  // The idle frame, cut from the sprite sheet as-is: the black cat on a
  // transparent background, no tile
  function installFavicon(sheetCanvas) {
    var cx = sheetCanvas.getContext("2d");
    var x0 = 3 * 32, y0 = 3 * 32; // idle cell
    var data;
    try {
      data = cx.getImageData(x0, y0, 32, 32).data;
    } catch (e) {
      return;
    }
    var minX = 32, minY = 32, maxX = -1, maxY = -1;
    for (var y = 0; y < 32; y++) {
      for (var x = 0; x < 32; x++) {
        if (data[(y * 32 + x) * 4 + 3] > 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < 0) return;
    // the whole sitting cat, centred on the tile with a little breathing room
    var w = maxX - minX + 1, h = maxY - minY + 1;
    [16, 32, 180, 192].forEach(function (px) {
      var c = document.createElement("canvas");
      c.width = px;
      c.height = px;
      var g = c.getContext("2d");
      var box = px * 0.94; // no tile, so he can fill the icon
      var k = Math.min(box / w, box / h);
      if (k >= 1) k = Math.floor(k); // whole pixels when scaling up: stays crisp
      g.imageSmoothingEnabled = k < 1; // tiny sizes: smooth rather than drop pixels
      var dw = Math.round(w * k), dh = Math.round(h * k);
      g.drawImage(sheetCanvas, x0 + minX, y0 + minY, w, h, Math.round((px - dw) / 2), Math.round((px - dh) / 2), dw, dh);
      var isTouch = px === 180;
      var id = "kuro-favicon-" + px;
      var link = document.getElementById(id);
      if (!link) {
        link = document.createElement("link");
        link.id = id;
        link.rel = isTouch ? "apple-touch-icon" : "icon";
        if (!isTouch) {
          link.type = "image/png";
          link.sizes = px + "x" + px;
        }
        document.head.appendChild(link);
      }
      link.href = c.toDataURL("image/png");
    });
  }

  /* ------------------------------------------------------ start ---- */
  // He starts on the best seat on screen: a first visit finds him on top of
  // Kim TV. With no seat to be had he waits out of sight for one
  function placeInView() {
    seat = findSeat();
    pos = seat ? clampTo(seatSpot(seat), pageBounds()) : { x: HALF, y: -2 * CELL };
  }
  measure();
  if (mode === "stay" && typeof saved.px === "number" && typeof saved.py === "number") {
    pos = clampTo({ x: saved.px, y: saved.py }, pageBounds()); // parked on the page
  } else {
    placeInView();
  }
  setSprite("idle", 0);
  place();
  el.classList.add("is-ready");

  // The browser restores the scroll position around load; if that left him
  // behind, bring him back into view (unless he was told to stay)
  window.addEventListener("load", function () {
    measure();
    if (mode !== "stay" && !held && !moving && !press && !leap) {
      placeInView();
      place();
    }
  });
  window.addEventListener("resize", function () {
    measure();
    if (mode === "wander" && seat && !moving) pos = seatSpot(seat);
    pos = clampTo(pos, pageBounds());
    place();
  });
  window.addEventListener("pagehide", save);

  if (reduceMotion) {
    // Sits still and says hello once; no animation loop at all
    window.setTimeout(function () {
      if (inView()) say(MESSAGES[0], 3500);
    }, 600);
    window.setTimeout(hideBubble, 4100);
    return;
  }

  // He sits and says hello, then explains how to play with him, then
  // goes about his day
  var INTRO = canFollow
    ? ["Hi, I'm Kuro!", "Click me for tricks: a ball, a nap and more.", "Drag me anywhere. Rest your cursor on me to pet me."]
    : ["Hi, I'm Kuro!", "Tap me for tricks: a ball and a nap.", "Hold me and I'll purr."];

  // Reactions to what you do on the page, when he can see you do it
  function react(line, ms) {
    if (held || press || menuOpen || mode === "nap" || !inView()) return;
    say(line, ms || 2600);
  }
  document.addEventListener(
    "play",
    function (e) {
      if (e.target && e.target.tagName === "VIDEO") react("Popcorn time! Enjoy the film.", 2800);
    },
    true
  );
  document.addEventListener(
    "click",
    function (e) {
      var t = e.target && e.target.closest ? e.target : null;
      if (!t) return;
      if (t.closest("[data-theme-toggle]")) {
        window.setTimeout(function () {
          react(root.getAttribute("data-theme") === "light" ? "Lights on! I can see you." : "Lights off. Cozy.", 2400);
        }, 1300);
      } else if (t.closest("[data-copy]")) {
        react("Copied! Kim's inbox awaits.", 2400);
      } else if (t.closest("[data-resume-open]")) {
        react("Good call. Take your time.", 2400);
      }
    },
    true
  );
  window.addEventListener(
    "scroll",
    function () {
      lastScrollAt = performance.now();
      if (Math.abs(window.scrollY - lastScrollY) > 4) {
        goingUp = window.scrollY < lastScrollY;
        lastScrollY = window.scrollY;
      }
      if (menuOpen && !inView()) closeMenu(); // left behind: he comes along
      else if (menuOpen) placeMenu();
    },
    { passive: true }
  );
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });
  msgIndex = 1;
  INTRO.forEach(function (line, i) {
    window.setTimeout(function () {
      // the welcome never talks over a trick you started
      if (!held && !press && !menuOpen && mode === base && inView() && !(seat && seat.kind === "bed")) say(line, 3400);
    }, 700 + i * 4000);
  });
  nextChatter = performance.now() + 700 + INTRO.length * 4000 + 9000;
  wanderAt = performance.now() + 700 + INTRO.length * 4000 + 9000; // sits still until he has said his piece

  var last = performance.now();
  var tickAcc = 0;
  var sleeping = 0;
  // Every frame while he moves, is held, chases the ball, talks or is under
  // the pointer; ten times a second otherwise, which the idle animations
  // need and nothing more
  function busy() {
    return moving || leap || held || settling || press || hovering || !!bubbleUntil || (ball && ball.el.classList.contains("is-on"));
  }
  function wake() {
    if (!sleeping) return;
    window.clearTimeout(sleeping);
    sleeping = 0;
    window.requestAnimationFrame(loop);
  }
  function next() {
    if (busy()) window.requestAnimationFrame(loop);
    else
      sleeping = window.setTimeout(function () {
        sleeping = 0;
        window.requestAnimationFrame(loop);
      }, 100);
  }
  function loop(now) {
    if (window.__themeTransitioning) {
      last = now;
      next();
      return;
    }
    var raw = (now - last) / 1000;
    var dt = Math.min(0.05, raw);
    last = now;
    tickAcc += Math.min(0.25, raw);
    if (tickAcc >= 0.1) {
      tickAcc = 0;
      tick();
    }
    step(dt);
    stepBall(dt);
    checkHover();
    checkPetting(dt);
    if (bubbleUntil) {
      if (now > bubbleUntil) hideBubble();
      else placeBubble();
    }
    next();
  }
  window.requestAnimationFrame(loop);
  if ("ResizeObserver" in window) new ResizeObserver(measure).observe(document.body);
  // a press, a key, or the pointer coming near him wakes the loop at once
  window.addEventListener("pointerdown", wake, { passive: true });
  window.addEventListener("keydown", wake);
  window.addEventListener(
    "pointermove",
    function (e) {
      if (sleeping && Math.hypot(e.clientX + window.scrollX - pos.x, e.clientY + window.scrollY - pos.y) < 160) wake();
    },
    { passive: true }
  );
})();
