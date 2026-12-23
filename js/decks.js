/* Adrian Kim P. De Guzman — portfolio
   The projects' slides: three animated ones open every project's gallery,
   drawn live in the page (styles in css/decks.css) in the project's own look.

   A slide is a stage 160 units wide and 100 high that scales with its frame,
   so every number here is in those units. E() places a box, T() a line of
   text, P() a picture cut from the project's screenshots (tools/deck-parts.py).
   `d` is when a piece makes its entrance, in seconds after the slide shows;
   its class says how. Everything rests in its finished place, so a slide is
   complete with motion turned off, in the thumbnails and in print.

   js/images.js lists a slide as { type: "slide", deck, n, src }, where src is
   its still (tools/deck-stills.mjs), used for the thumbnail and if this file
   does not load. main.js asks DECKS.make() for the live one. */
var DECKS = (function () {
  "use strict";

  function box(x, y, w, h, cls, inner, o) {
    o = o || {};
    return (
      '<div class="a ' + cls + '" style="--x:' + x + ";--y:" + y + ";--w:" + w + (h == null ? "" : ";--h:" + h) +
      (o.d == null ? "" : ";--d:" + o.d) + (o.r == null ? "" : ";--r:" + o.r + "deg") + (o.css ? ";" + o.css : "") + '">' + (inner || "") + "</div>"
    );
  }
  var E = box;
  function T(x, y, w, size, cls, text, o) {
    o = o || {};
    o.css = "--s:" + size + (o.css ? ";" + o.css : "");
    return box(x, y, w, null, "t " + cls, text, o);
  }
  function pic(deck, name) {
    return '<img src="assets/images/projects/' + deck + "/deck/" + name + '.webp" alt="" decoding="async" draggable="false">';
  }
  function svg(w, h, inner, cls) {
    return '<svg class="' + (cls || "") + '" viewBox="0 0 ' + w + " " + h + '" preserveAspectRatio="xMidYMid meet">' + inner + "</svg>";
  }
  function times(n, f) {
    var s = "";
    for (var i = 0; i < n; i++) s += f(i);
    return s;
  }

  /* ------------------------------------------------------ Pieces of Home */
  var POH = "pieces-of-home";
  function world(name, i) {
    return '<div class="world" style="--i:' + i + '">' + pic(POH, name) + "</div>";
  }
  function plate(text, i) {
    return '<span class="world" style="--i:' + i + '">' + text + "</span>";
  }
  var lamp =
    '<path class="cord" d="M20 0V46"/><rect x="14" y="44" width="12" height="9" rx="1.5" fill="#6b4a34"/><path d="M15 53h10l1 4H14z" fill="#caa062"/>' +
    '<path class="glass" d="M20 56c-10 0-15 7-15 14 0 6 4 9 6 13 1 2 1 4 2 5h14c1-1 1-3 2-5 2-4 6-7 6-13 0-7-5-14-15-14z"/><path class="wire" d="M16.5 88L18 75c-4-5 8-5 4 0l1.5 13"/>';
  var pohTitle =
    '<div class="deck__bg poh-dark"></div><div class="deck__bg poh-light"></div>' +
    '<div class="deck__stage">' +
    E(101, -12, 14, 35, "poh-bulb", svg(40, 96, lamp)) +
    E(119, -30, 1, 44, "poh-chain", "<i></i>") +
    T(9, 13, 74, 16.5, "poh-h in-up", "Pieces<br>of Home", { d: 1.35 }) +
    T(9.6, 50.5, 62, 4.8, "poh-p in-up", "A cozy 3D game, free in your browser, about the machines people left on the Moon and Mars.", { d: 1.6 }) +
    E(9.6, 81.5, 57, 9, "poh-tag in-up", "piecesofhome.pages.dev", { d: 1.85 }) +
    E(77, 25, 62, 58, "poh-dome", world("moon", 0) + world("mars", 1) + world("flight", 2) + "<b></b>") +
    E(72, 83, 72, 9, "poh-base", "") +
    E(84, 85, 48, 5, "poh-plate", plate("Tranquility Base", 0) + plate("Meridiani Planum", 1) + plate("Valinor Hills", 2)) +
    "</div>";

  function idea(i, cls, art, title, text) {
    return E(8 + i * 36.6, 28, 34, 65, "idea " + cls + " in-pop", svg(100, 92, art) + "<b>" + title + "</b><p>" + text + "</p>", { d: 0.35 + i * 0.16 });
  }
  var pohIdeas =
    '<div class="deck__bg poh-mat"></div><div class="deck__stage">' +
    T(8, 9, 144, 11, "poh-h in-up", "One real idea in every world", { d: 0.05 }) +
    idea(
      0,
      "idea--moon",
      '<circle cx="16" cy="17" r="10" fill="#3f8fe0"/><path d="M9 14c4-5 9 0 13-3M8 21c5-2 8 2 14 0" stroke="#7fd08a" stroke-width="3" fill="none" stroke-linecap="round"/>' +
        '<path d="M58 84L90 84L90 50" fill="none" stroke="#f3f1ff" stroke-width="5" stroke-linejoin="round"/><path d="M58 84L90 50" stroke="#c9d2ff" stroke-width="2" opacity=".5"/>' +
        '<path class="beam" d="M24 24L68 82L88 66L30 18"/><circle class="pulse" cx="24" cy="24" r="4"/>',
      "Little mirrors",
      "A laser goes up and comes straight back."
    ) +
    idea(
      1,
      "idea--mars",
      '<path d="M0 78q50-10 100 0v14H0z" fill="#8f3f22"/><g transform="rotate(-10 50 48)"><rect x="14" y="30" width="72" height="34" rx="2" fill="#2b3f7a"/><path d="M14 41h72M14 52h72M32 30v34M50 30v34M68 30v34" stroke="#6f8cf0" stroke-width="1.4"/><rect class="dust" x="13" y="29" width="74" height="36" fill="#d98e58"/></g><path d="M50 62v18M38 80h24" stroke="#3b1f16" stroke-width="4"/>' +
        '<rect x="30" y="6" width="40" height="11" rx="3" fill="none" stroke="#ffe3b8" stroke-width="2"/><rect class="charge" x="32.5" y="8.5" width="35" height="6" fill="#ffd257"/>',
      "Solar power",
      "Clear the dust and the rover wakes."
    ) +
    idea(
      2,
      "idea--air",
      '<path d="M0 80q30-8 60-2t40-4v18H0z" fill="#a34c28"/><path class="wind" d="M4 26h16M80 38h16M10 54h12M76 16h12" stroke="#ffe3c4" stroke-width="2" stroke-linecap="round"/><g class="hover"><path d="M50 26v16" stroke="#3b1f16" stroke-width="3"/><rect x="40" y="42" width="20" height="15" rx="3" fill="#f0e3d0"/><rect x="44" y="46" width="12" height="6" fill="#5a4a7a"/><path d="M42 57L32 73M58 57L68 73" stroke="#3b1f16" stroke-width="2.5"/><rect class="rotor" x="12" y="28" width="76" height="3.4" rx="1.7" fill="#3b1f16"/><rect class="rotor rotor--b" x="16" y="35" width="68" height="3" rx="1.5" fill="#6b3a26"/></g>',
      "Very thin air",
      "Spin fast enough and you can fly on Mars."
    ) +
    idea(
      3,
      "idea--deep",
      times(16, function (i) {
        return '<rect x="' + ((i * 37) % 96) + '" y="' + ((i * 23) % 70) + '" width="1.4" height="1.4" fill="#fff" opacity=".7"/>';
      }) +
        '<path d="M0 84h100v8H0z" fill="#1f3a34"/><path d="M12 84l8-16 8 16z" fill="#c9d2ff"/><path d="M8 52a18 18 0 0 0 25 21z" fill="#f3f1ff"/><path d="M20 63l10-10" stroke="#f3f1ff" stroke-width="2"/>' +
        '<g transform="translate(78 16)"><circle r="7" fill="#f3f1ff"/><path d="M-3 5l-9 12M4 5l8 12M6 0h14" stroke="#c9d2ff" stroke-width="1.6"/></g><g class="hello"><circle cx="32" cy="51" r="2.6"/><circle cx="32" cy="51" r="2.6"/><circle cx="32" cy="51" r="2.6"/></g>',
      "A very long call",
      "Hello takes about a day to reach Voyager 1."
    ) +
    "</div>";

  var pohTogether =
    '<div class="deck__bg poh-room">' + pic(POH, "workshop") + '</div><div class="deck__bg poh-shade"></div><div class="deck__stage">' +
    T(9, 9, 84, 13, "poh-h in-up", "Bring up to<br>three friends", { d: 0.3 }) +
    T(9.4, 38, 72, 4.7, "poh-p in-up", "Open a room, share the code and explore Dad's workshop together.", { d: 0.5 }) +
    E(92, -14, 27, 34, "poh-hang in-drop", "<i></i><span>No accounts</span>", { d: 0.65, r: -2.5 }) +
    E(128, -14, 24, 44, "poh-hang in-drop", "<i></i><span>No chat</span>", { d: 0.8, r: 2 }) +
    E(106, -14, 34, 63, "poh-hang in-drop", "<i></i><span>Real NASA facts</span>", { d: 0.95, r: -1.5 }) +
    "</div>";

  /* ------------------------------------------------------------- DevTayo */
  var DT = "devtayo";
  function cursor(name, cls) {
    return '<span class="cur ' + cls + '">' + svg(20, 24, '<path d="M2 2l15 9-7 1.5L6.5 20z" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/>') + "<em>" + name + "</em></span>";
  }
  var dtTitle =
    '<div class="deck__bg dt-board"></div><div class="deck__stage">' +
    T(10, 15, 60, 21, "dt-h piece piece--a", "Tara," + cursor("coder", "cur--teal"), { d: 0.1 }) +
    T(10, 35, 60, 21, "dt-h piece piece--b", "build" + cursor("designer", "cur--coral"), { d: 0.35 }) +
    T(10, 54, 60, 25, "dt-i piece piece--c", "tayo." + cursor("writer", "cur--gold"), { d: 0.6 }) +
    E(10.4, 5.5, 30, 6.5, "dt-mark in-up", pic(DT, "wordmark"), { d: 0 }) +
    T(10.6, 88.5, 100, 4.4, "dt-p in-up", "Where Bicol University students find their team.", { d: 1.7 }) +
    T(108, 88.5, 44, 4.4, "dt-url in-up", "devtayo.pages.dev", { d: 1.85 }) +
    E(118, 20, 34, 44.7, "dt-id in-deal", pic(DT, "id-marco"), { d: 1.15, r: 9 }) +
    E(86, 24, 38, 50, "dt-id in-deal", pic(DT, "id-carmela"), { d: 0.95, r: -5 }) +
    E(107, 70, 22, 10, "dt-match in-pop", "It's a match", { d: 1.9, r: -5 }) +
    "</div>";

  function person(x, name, d, best) {
    return E(x, 51, 32, 42.1, "dt-id in-rise" + (best ? " is-best" : ""), pic(DT, name) + (best ? '<span class="tap"></span>' : ""), { d: d });
  }
  var dtMatch =
    '<div class="deck__bg dt-paper"></div><div class="deck__stage">' +
    T(0, 7, 160, 10.5, "dt-h dt-dark center in-up", 'Say who you need. <span class="dt-i">See who fits.</span>', { d: 0.05 }) +
    E(18, 26, 124, 14, "dt-search in-pop", '<span class="lens"></span><span class="typed">UI designer for a hackathon</span><b>Find teammates</b>', { d: 0.3 }) +
    E(18, 40, 124, 12, "dt-wires", svg(124, 12, '<path pathLength="100" d="M62 0C62 8 25 3 25 12"/><path pathLength="100" d="M62 0C62 7 64 6 64 12"/><path pathLength="100" d="M62 0C62 8 100 3 100 12"/>')) +
    E(24, 52.5, 38, 40, "dt-why in-left", "<b>Same campus?</b><b>Right skills?</b><b>Free this week?</b>", { d: 1.75 }) +
    person(66, "id-carmela", 1.55, true) +
    person(102, "id-marco", 1.75) +
    "</div>";

  function screen(name, i, label) {
    return '<figure class="flow" style="--i:' + i + '">' + pic(DT, name) + "<figcaption>" + label + "</figcaption></figure>";
  }
  var dtHome =
    '<div class="deck__bg dt-board dt-board--warm"></div><div class="deck__stage">' +
    T(0, 8, 160, 11, "dt-h center in-up", 'One home, from <span class="dt-i">idea</span> to launch', { d: 0.05 }) +
    E(36, 27, 88, 55, "dt-flow", screen("feed", 0, "Share what you are building") + screen("match", 1, "Find the people you need") + screen("project", 2, "Give it a page") + screen("board", 3, "Climb the board"), { d: 0.3 }) +
    "</div>";

  /* ---------------------------------------------------------------- SARO */
  var SR = "saro";
  // a report on its way in: where it starts (x, y), and how it leans
  var CALLS = [["Flood", 9, 14], ["Fire", 34, 5], ["Gas leak", 116, 6], ["Medical", 130, 20], ["Storm surge", 3, 37], ["Pothole", 128, 42], ["Open manhole", 6, 61], ["SOS", 128, 62]];
  var srTitle =
    '<div class="deck__bg sr-night"></div><div class="deck__stage">' +
    E(56, 4, 48, 60, "sr-rays", "") +
    CALLS.map(function (c, i) {
      var w = 9 + c[0].length * 2.35;
      return E(c[1], c[2], w, 8.4, "sr-call" + (c[0] === "SOS" ? " is-sos" : ""), "<i></i>" + c[0], { d: i * 0.55, css: "--tx:" + (80 - c[1] - w / 2) + ";--ty:" + (44 - c[2]) });
    }).join("") +
    E(62, 10, 36, 45, "sr-door in-pop", svg(80, 100, '<path d="M24 0H80V100H56V60a16 16 0 0 0-32 0V100H0V24z" fill="#fff"/><path fill="#ff5a45" d="M24 100V60a16 16 0 0 1 32 0V100z"/><path class="sr-open" d="M24 100V60a16 16 0 0 1 32 0V100z"/>'), { d: 0.1 }) +
    T(0, 57, 160, 18, "sr-h center in-up", "SARO", { d: 0.35 }) +
    T(0, 78, 160, 6, "sr-p center in-up", 'It means <b>one</b> in Bikol.', { d: 0.55 }) +
    T(0, 87.5, 160, 4.3, "sr-p sr-dim center in-up", "One front door for every emergency report in Legazpi City.", { d: 0.75 }) +
    "</div>";

  function stop(i, name) {
    return E(17 + i * 40, 27, 6, 6, "sr-stop", "<span>" + name + "</span>", { d: 0.5 + i * 0.7 });
  }
  var srTrack =
    '<div class="deck__bg sr-paper"></div><div class="deck__stage">' +
    T(9, 6, 146, 9.4, "sr-h sr-ink in-up", "One report, start to finish", { d: 0.05 }) +
    E(121, 82, 30, 8.5, "sr-code in-pop", "SR-9X2M", { d: 3.4 }) +
    E(20, 29.3, 120, 1.4, "sr-line", "<i></i>") +
    stop(0, "Received") + stop(1, "Assigned") + stop(2, "In progress") + stop(3, "Resolved") +
    E(8, 43, 24, 53.6, "sr-phone in-rise", pic(SR, "form"), { d: 0.6 }) +
    E(39, 47, 42, 28.1, "sr-card in-rise", pic(SR, "pin"), { d: 1.3 }) +
    E(39, 78.5, 42, 12, "sr-note in-up", "Goes to the right office by itself", { d: 1.5 }) +
    E(87, 47, 26, 43.5, "sr-team in-rise", svg(60, 100, '<path d="M0 84h60" stroke="#c5cfe8" stroke-width="3"/><g class="drive"><rect x="4" y="50" width="34" height="26" rx="3" fill="#fff" stroke="#16245c" stroke-width="3"/><path d="M38 58h10l8 9v9H38z" fill="#fff" stroke="#16245c" stroke-width="3" stroke-linejoin="round"/><path d="M41 61h6l5 6H41z" fill="#9fc4ff"/><path d="M21 56v14M14 63h14" stroke="#e0241b" stroke-width="5"/><rect x="16" y="44" width="9" height="6" rx="1" fill="#e0241b"/><rect class="blink" x="16" y="44" width="9" height="6" rx="1" fill="#4f7bff"/><circle cx="15" cy="78" r="6" fill="#16245c"/><circle cx="46" cy="78" r="6" fill="#16245c"/></g>') + "<b>Crew on the way</b>", { d: 2 }) +
    E(118, 47, 36, 14.6, "sr-card in-rise", pic(SR, "fixed"), { d: 2.7 }) +
    E(121, 65, 30, 21, "sr-done in-stamp", "Resolved", { d: 3.1, r: -8 }) +
    "</div>";

  function layer(i, cls, inner) {
    return '<div class="slab ' + cls + '" style="--i:' + i + '">' + inner + "</div>";
  }
  function key(i, name, text) {
    return E(9, 47 + i * 11.5, 58, 9.5, "sr-key sr-key--" + i + " in-left", "<i></i><b>" + name + "</b><span>" + text + "</span>", { d: 1.5 - i * 0.18 });
  }
  var srLayers =
    '<div class="deck__bg sr-night"></div><div class="deck__stage">' +
    T(9, 14, 76, 8.6, "sr-h in-up", "Every hazard,<br>layer by layer", { d: 0.05 }) +
    key(0, "Live reports", "from residents") + key(1, "Mayon", "danger zones") + key(2, "Flood", "risk areas") + key(3, "Streets", "of Legazpi City") +
    E(76, 6, 80, 92, "sr-stack",
      '<div class="iso">' +
        layer(0, "slab--map", pic(SR, "map")) +
        layer(1, "slab--flood", svg(100, 100, '<path d="M0 62c14-9 24 4 38-3s20-16 34-10 18 4 28-2v53H0z"/><path d="M58 0c-2 12 12 14 10 26s14 10 32 6V0z"/>')) +
        layer(2, "slab--mayon", svg(100, 100, '<circle cx="30" cy="30" r="27"/><circle cx="30" cy="30" r="18"/><circle cx="30" cy="30" r="9"/>')) +
        layer(3, "slab--pins", [[24, 62, 0], [52, 38, 1], [70, 70, 2], [40, 82, 1], [80, 26, 0]].map(function (p, i) {
          return '<span class="pin pin--' + p[2] + '" style="left:' + p[0] + "%;top:" + p[1] + "%;--n:" + i + '"></span>';
        }).join("")) +
        "</div>") +
    "</div>";

  /* ------------------------------------------------------------- ARGUSPH */
  var AR = "argusph";
  var shield =
    '<defs><linearGradient id="dk-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset=".5" stop-color="#d9ab3c"/><stop offset="1" stop-color="#a87820"/></linearGradient></defs>' +
    '<path d="M50 2L92 17V54C92 80 74 98 50 110 26 98 8 80 8 54V17z" fill="url(#dk-gold)"/><path d="M50 10L84 22V54C84 75 70 90 50 101z" fill="#000" opacity=".1"/><path d="M56 22L28 62H47L42 90 72 48H52z" fill="#0b1d3e"/><path class="bolt" d="M56 22L28 62H47L42 90 72 48H52z" fill="#fff"/>';
  function town() {
    // a city seen from above: blocks between streets, some rooms still lit
    // (the lit windows sit in three groups, so three things blink, not fifty)
    var s = "";
    var lit = ["", "", ""];
    function pane(x, y, k) {
      lit[k % 3] += '<rect x="' + x + '" y="' + y + '" width="4" height="5"/>';
    }
    for (var r = 0; r < 6; r++)
      for (var c = 0; c < 10; c++) {
        var k = (r * 7 + c * 5) % 11;
        var x = c * 34 + 4;
        var y = r * 36 + 4;
        s += '<rect x="' + x + '" y="' + y + '" width="26" height="28" rx="2"/>';
        if (k % 3) pane(x + 4 + (k % 4) * 5, y + 5 + (k % 3) * 7, k + r);
        if (k % 4 === 1) pane(x + 16, y + 18, c);
      }
    lit.forEach(function (g, i) {
      s += '<g class="lit" style="--n:' + i + '">' + g + "</g>";
    });
    return '<svg class="ar-town" viewBox="0 0 340 216" preserveAspectRatio="xMidYMid slice">' + s + "</svg>";
  }
  var arTitle =
    '<div class="deck__bg ar-night">' + town() + '<div class="ar-dim"></div></div><div class="deck__stage">' +
    E(30, -25.5, 100, 100, "ar-radar", '<i class="sweep"></i><i class="ring"></i><i class="ring ring--b"></i><i class="ring ring--c"></i>') +
    [[42, 18, 0.9], [112, 14, 1.4], [130, 33, 2.1], [24, 34, 2.8]].map(function (p, i) {
      return E(p[0], p[1], 5, 5, "ar-ping", "", { d: p[2], css: "--n:" + i });
    }).join("") +
    E(66, 9, 28, 31, "ar-shield in-pop", svg(100, 112, shield), { d: 0.15 }) +
    T(0, 48, 160, 19, "ar-h center in-up", "ARGUSPH", { d: 0.4 }) +
    T(0, 72, 160, 5.6, "ar-p center in-up", "Every report in town, on one watchful screen.", { d: 0.6 }) +
    E(53, 83, 54, 8.5, "ar-badge in-up", "Built for PNP Polangui", { d: 0.8 }) +
    "</div>";

  function monitor(x, y, w, h, d, inner, label) {
    return E(x, y, w, h, "ar-mon", '<div class="tube">' + inner + "</div>" + (label ? "<b>" + label + "</b>" : ""), { d: d });
  }
  var arRoom =
    '<div class="deck__bg ar-room"></div><div class="deck__stage">' +
    T(0, 6, 160, 9.5, "ar-h center in-up", "One control room", { d: 0.05 }) +
    monitor(45, 22, 70, 46, 0.35, pic(AR, "map"), "Crime map") +
    monitor(7, 22, 35, 21.5, 0.7, pic(AR, "overview"), "Station overview") +
    monitor(7, 46.5, 35, 21.5, 0.9, '<div class="ar-list"><i></i><i></i><i></i><i></i></div>', "Police blotter") +
    monitor(118, 22, 35, 21.5, 1.1, pic(AR, "broadcast"), "Broadcast") +
    monitor(118, 46.5, 35, 21.5, 1.3, '<div class="ar-roster"><i></i><i></i><i></i><i></i><i></i><i></i></div>', "Officer roster") +
    E(-60, 73, 280, 6, "ar-desk", "") +
    E(58, 79, 44, 10, "ar-keys in-up", times(24, function (i) {
      return i % 4 === 1 ? '<i class="hit" style="--n:' + ((i * 7) % 24) + '"></i>' : "<i></i>";
    }), { d: 1.1 }) +
    E(20, 81, 26, 7, "ar-lights in-up", "<i></i><i></i><i></i><i></i>", { d: 1.2 }) +
    E(114, 81, 26, 7, "ar-lights in-up", "<i></i><i></i><i></i><i></i>", { d: 1.3 }) +
    "</div>";

  var arPocket =
    '<div class="deck__bg ar-day"></div><div class="deck__stage">' +
    T(9, 13, 62, 7.9, "ar-h ar-ink in-up", "The station,<br>in a pocket", { d: 0.05 }) +
    T(9.3, 36, 52, 4.7, "ar-p ar-soft in-up", "Officers file, find and answer reports in the field.", { d: 0.25 }) +
    E(9, 60, 54, 33.5, "ar-pop ar-chat in-back", "<small>Law Chat</small>I can help you check <b>Philippine laws and response procedure</b> in the field.", { d: 1.55 }) +
    E(70, 7, 40, 86, "ar-phone in-rise", pic(AR, "home"), { d: 0.3 }) +
    E(101, 10, 52, 15, "ar-pop ar-pop--red in-back", pic(AR, "alert"), { d: 0.95 }) +
    E(104, 30, 49, 18.2, "ar-pop in-back", pic(AR, "report"), { d: 1.15 }) +
    E(112, 53, 41, 38.7, "ar-pop in-back", pic(AR, "field"), { d: 1.35 }) +
    "</div>";

  /* ------------------------------------------------------------- Library */
  var LB = "library-assistant";
  var COVERS = ["#c4532d", "#1f7f8f", "#e9a23b", "#2f5d8c", "#7a3f6d", "#3f8f6b", "#d9723a", "#c9607f", "#b23a48", "#5a6fb5"];
  function spines(word, x, y, unit, from, tall) {
    return word
      .split("")
      .map(function (ch, i) {
        var h = tall - ((i * 5) % 4) * 1.4;
        return E(x + i * unit, y - h, unit - 0.7, h, "spine in-shelve", "<b>" + ch + "</b>", { d: from + i * 0.07, css: "--c:" + COVERS[(i * 3 + word.length) % COVERS.length] });
      })
      .join("");
  }
  var lbTitle =
    '<div class="deck__bg lb-wall"></div><div class="deck__stage">' +
    spines("BOOK", 13, 36, 11, 0.1, 26) +
    E(60, 21.5, 26, 4.6, "tome in-shelve", "", { d: 0.5, css: "--c:#1f7f8f" }) + E(62, 26.4, 26, 4.6, "tome in-shelve", "", { d: 0.42, css: "--c:#e9a23b" }) + E(59, 31.3, 28, 4.6, "tome in-shelve", "", { d: 0.35, css: "--c:#b23a48" }) +
    E(104, 9, 42, 27, "lb-lamp in-shelve", svg(84, 54, '<path d="M22 6h40l9 20H13z" fill="#2f8f7a"/><path d="M22 6h40l2 5H20z" fill="#57c2aa"/><rect x="39" y="26" width="6" height="22" fill="#caa062"/><rect x="27" y="48" width="30" height="6" rx="2" fill="#caa062"/>'), { d: 0.6 }) +
    E(-60, 36, 280, 4, "plank", "") +
    spines("COLLECTION", 25, 70, 11, 0.45, 27) +
    E(-60, 70, 280, 4, "plank", "") +
    T(0, 78.5, 160, 6.4, "lb-h center in-up", "Does every program have the books it needs?", { d: 1.3 }) +
    T(0, 88.5, 160, 4.2, "lb-p center in-up", "AI library system, capstone at Bicol University Polangui", { d: 1.5 }) +
    "</div>";

  function field(y, name, value, d) {
    return E(5, y, 64, 10.5, "lb-field", "<small>" + name + '</small><span class="type" style="--d:' + d + ";--n:" + value.length + '">' + value + "</span>", {});
  }
  var lbScan =
    '<div class="deck__bg lb-sky"></div><div class="deck__stage">' +
    T(0, 7, 160, 10.5, "lb-h lb-ink center in-up", "Snap a cover, skip the typing", { d: 0.05 }) +
    E(17, 30, 42, 58, "lb-book in-rise", "<b>Introduction to Information Systems</b><span>Stair, Reynolds</span>", { d: 0.25, r: -4 }) +
    E(10, 25, 56, 68, "lb-finder in-pop", "<i></i><i></i><i></i><i></i><em></em>", { d: 0.6 }) +
    E(67.5, 53, 10.5, 7, "lb-arrow in-left", svg(60, 40, '<path d="M4 20h44M34 6l16 14-16 14" fill="none" stroke="#e07b2f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>'), { d: 1.5 }) +
    E(80, 26, 75, 66, "lb-form in-right", '<strong>New book</strong><div class="lb-ai">Read by AI</div>' + field(14, "Title", "Introduction to Information Systems", 1.7) + field(26.5, "Author", "Stair, Reynolds", 2.4) + field(39, "Year", "2009", 2.8) + field(51.5, "Program", "BS Computer Engineering", 3), { d: 0.4 }) +
    "</div>";

  function pile(x, n, cls, from) {
    return times(n, function (i) {
      return E(x + ((i * 7) % 3), 78 - i * 4.7, 26, 4.4, "tome in-shelve " + cls, "", { d: from + i * 0.09, css: "--c:" + COVERS[(i * 3 + 1) % COVERS.length] });
    });
  }
  var lbReport =
    '<div class="deck__bg lb-wall"></div><div class="deck__stage">' +
    T(9, 8, 74, 11, "lb-h in-up", "It weighs the shelves", { d: 0.05 }) +
    pile(10, 10, "", 0.3) + pile(46, 9, "", 0.6) +
    E(46, 34.5, 28, 5.4, "lb-gap in-pop", "short", { d: 1.6 }) +
    E(-60, 82.5, 144, 3, "plank", "") +
    T(8, 87, 32, 4.2, "lb-p center in-up", "Books needed", { d: 0.5 }) + T(44, 87, 32, 4.2, "lb-p center in-up", "On the shelf", { d: 0.8 }) +
    T(88, 8, 66, 11, "lb-h in-up", "then writes the report", { d: 1.2 }) +
    E(88, 36, 64, 6, "lb-slot in-pop", "", { d: 1.2 }) +
    E(92, 39, 56, 56, "lb-paper", '<div class="sheet">' + pic(LB, "report") + "<p></p><p></p><p></p><p></p><p></p></div>") +
    "</div>";

  var ALL = {
    "pieces-of-home": [pohTitle, pohIdeas, pohTogether],
    devtayo: [dtTitle, dtMatch, dtHome],
    saro: [srTitle, srTrack, srLayers],
    argusph: [arTitle, arRoom, arPocket],
    "library-assistant": [lbTitle, lbScan, lbReport]
  };

  /* The faces the slides are set in load with the first slide that is built.
     ready() calls back once they are in, or after a second and a half. */
  var FACES = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@100..125,600..900&family=Bricolage+Grotesque:opsz,wght@12..96,500..800&family=Fraunces:opsz,wght@9..144,500..800&family=Instrument+Serif:ital@1&display=swap";
  var SETS = ["700 1em Fraunces", "700 1em 'Bricolage Grotesque'", "italic 1em 'Instrument Serif'", "800 1em Archivo"];
  var state = "";
  var waiting = [];
  function settle() {
    if (state === "in") return;
    state = "in";
    waiting.splice(0).forEach(function (f) {
      f();
    });
  }
  function loadFaces() {
    if (state) return;
    state = "loading";
    var link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = FACES;
    link.onload = function () {
      if (!document.fonts || !document.fonts.load) return settle();
      Promise.all(SETS.map(function (f) { return document.fonts.load(f, "Aa"); })).then(settle, settle);
    };
    link.onerror = settle;
    document.head.appendChild(link);
    setTimeout(settle, 1500);
  }

  return {
    faces: FACES,
    ready: function (f) {
      if (state === "in") f();
      else {
        waiting.push(f);
        loadFaces();
      }
    },
    has: function (it) {
      if (!window.CSS || !CSS.supports("container-type", "size")) return false; // the still, then
      return !!(ALL[it.deck] && ALL[it.deck][it.n - 1]);
    },
    /** A live slide, not yet playing: add .is-on to play it. A lazy one
        fetches its pictures only as it nears the screen. */
    make: function (it, lazy) {
      loadFaces();
      var node = document.createElement("div");
      node.className = "deck deck--" + it.deck + " deck--" + it.n;
      node.setAttribute("role", "img");
      node.setAttribute("aria-label", it.alt || "");
      var html = ALL[it.deck][it.n - 1];
      node.innerHTML = lazy ? html.replace(/<img /g, '<img loading="lazy" ') : html;
      return node;
    }
  };
})();
