/* Adrian Kim P. De Guzman — portfolio
   The ride: the landscapes. At the top of the page the Kim Line's train
   crosses a lake on its viaduct; at the foot it stands at the last stop,
   across the water from the city. In between, the country goes by behind the
   page as it scrolls, from morning to evening, with the sea, the woods and
   the towns the line runs through.

   tools/ride/scene.py draws the parts: grey layers in one atlas, the train
   and the station in another. A small WebGL shader puts them together here.
   Each layer has a row of sixteen colours in a palette, one palette for each
   time of day, and a grey becomes one of the sixteen through an ordered
   dither: that is what makes it pixel art and lets the clouds drift through
   it. The lake is the same picture looked up again, upside down and rippled,
   so whatever is over the water is in it.

   It draws at a film's pace, rests while it is off screen, and stands still
   under prefers-reduced-motion. Without WebGL the page shows a still of the
   same scene (css, .is-still). */
(function () {
  "use strict";

  var docEl = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FPS = 20;
  var NAME_AT = 162; // dots from the bottom of the picture to the name's foot, as in the stylesheet

  /* =============================================================== colours */
  // Stops for each row, dark to light (the sky's run from overhead down to
  // the horizon). "page" is the page's own background, so a picture can
  // start from it or end in it.
  // Indigo and blossom on white, the inks of an old landscape print
  var ROWS = ["sky", "cloud", "far", "hills", "woods", "city", "tree", "bank", "water", "stone", "name"];
  var WOOD = ["#2a1830", "#482d4a", "#775470", "#a78a9e"];
  var LIGHT = {
    morning: {
      sky: ["#7fb4e8", "#9fcaf0", "#c3dff6", "#e9eefb", "#fde9f4"],
      cloud: ["#8d9fd2", "#b3c2e8", "#dae3f7", "#f6f9ff", "#ffffff"],
      far: ["#b3cdee", "#dbe8f8", "#f8fbff"],
      hills: ["#5a78b8", "#7c9ace", "#a9bce4", "#d3d4f0", "#f0e2f3"],
      woods: ["#24336e", "#3b5194", "#6580ba", "#9db4da", "#d3def0"],
      city: ["#6f7fb0", "#a9b6d8", "#dfe6f4", "#ffffff"],
      tree: WOOD.concat(["#cc5fa2", "#e58abd", "#f6b8d9", "#ffdeee", "#fff7fb"]),
      bank: ["#101428", "#141936", "#1e2550", "#323c76", "#5a68a8", "#f08fc0"],
      water: ["#3a68b4", "#6795d4", "#9cc1ea", "#d3e6f8", "#ffffff"],
      stone: ["#5a6690", "#8b98bd", "#c2cbe0", "#eff2f8", "#ffffff"],
      name: ["#0d1020", "#0f1430", "#1a2552"],
      disc: "#ffffff",
      glow: "#ffffff"
    },
    dusk: {
      sky: ["#e6e0fb", "#dcd4f8", "#d2c4f2", "#c6b3ea", "#dda9dc", "#f6c6e2"],
      cloud: ["#7c6cbc", "#a78dd2", "#d5aedd", "#f3cfe6", "#fff1f8"],
      far: ["#b9a5e2", "#dcc4ec", "#f8e4f3"],
      hills: ["#4a5a92", "#7a7ab4", "#a99acb", "#d3bede"],
      woods: ["#232a5e", "#38427e", "#5c64a4", "#8f8ec4", "#c6bee0"],
      city: ["#39396f", "#5a5696", "#857dba", "#b5a6d8", "#e0cdec", "#fffbd6"],
      tree: WOOD.concat(["#bd4f95", "#dd7db4", "#f3add3", "#ffd6ea", "#fff6fb"]),
      bank: ["#14183a", "#1f2550", "#363f78", "#6169a6", "#a29fd0", "#ffd6ea"],
      water: ["#5a56a8", "#8a78c6", "#b99bdb", "#eac4e6", "#fff4fa"],
      stone: ["#2f2c55", "#57518a", "#8d83bb", "#c6bbe0"],
      disc: "#fffdf0",
      glow: "#fffdf0"
    },
    blue: {
      sky: ["#111740", "#1c2a66", "#2d4a92", "#4a72bc", "#86a6dc", "#dcc6ea"],
      cloud: ["#1c2760", "#33458c", "#5268b0", "#8096d2", "#bccaf2"],
      far: ["#3a539c", "#6a87c4", "#b0c4e6"],
      hills: ["#17265c", "#263c80", "#4a5da6", "#8288ca", "#c4b4e2"],
      woods: ["#0b1233", "#15204e", "#263670", "#475a9c", "#8193c8"],
      city: ["#0f1638", "#2a3568", "#5a6aa4", "#fdf7b0"],
      tree: ["#140d22", "#2a1b38", "#4c3557", "#7d6284", "#7a3a86", "#ab59ab", "#d98bcb", "#f4bfe2", "#ffe9f6"],
      bank: ["#070913", "#0a0e20", "#111738", "#1e2857", "#3a4888", "#e58fc8"],
      water: ["#141f56", "#25387e", "#4a69b0", "#93aee0", "#eef3ff"],
      stone: ["#141b42", "#2b386e", "#505fa0", "#8a9bd0", "#c8d2f0"],
      name: ["#ffffff", "#fffaf0", "#f4eaf4"],
      disc: "#fffde6",
      glow: "#fdf7b0"
    },
    night: {
      sky: ["#0a0d22", "#0f1434", "#1b2056", "#38337c", "#6148a0", "#9a6cc0"],
      cloud: ["#241f56", "#463b88", "#7a62b4", "#b996d6", "#f3d6ef"],
      far: ["#2e2a68", "#5a4a94", "#9a7cc0"],
      hills: ["#131640", "#25265c", "#403c80", "#6a5ca4"],
      woods: ["#090c22", "#11163a", "#1f2654", "#3a427c", "#6a6ca8"],
      city: ["#0a0d2a", "#191c48", "#34356e", "#6462a4", "#a8a0d6", "#fdf7b0"],
      tree: ["#0f091a", "#22162f", "#43304f", "#776080", "#6d3282", "#a14fa8", "#d684c9", "#f4bbe1", "#ffeaf7"],
      bank: ["#060814", "#0b0f24", "#161d42", "#2c3568", "#5d64a0", "#f0a5d6"],
      water: ["#0b1030", "#1b2054", "#3f3a86", "#9b80c8", "#fdf3da"],
      stone: ["#0c0f2a", "#22234e", "#45427c", "#7c74ae"],
      disc: "#fffbe0",
      glow: "#fdf7b0"
    }
  };

  function rgb(hex, page) {
    if (hex === "page") return page;
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  function mix3(a, b, t) {
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  }
  // Sixteen steps a row
  function palette(light, page) {
    var px = new Uint8Array(16 * 16 * 4);
    ROWS.forEach(function (name, r) {
      var stops = light[name] || light.stone;
      for (var i = 0; i < 16; i++) {
        var f = (i / 15) * (stops.length - 1);
        var k = Math.min(stops.length - 2, Math.floor(f));
        var c = mix3(rgb(stops[k], page), rgb(stops[k + 1], page), f - k);
        // the tree's two halves, wood and blossom, do not run into each other
        if (name === "tree") c = rgb(stops[i < 7 ? Math.min(3, Math.floor(i / 1.75)) : 4 + Math.min(4, Math.round(((i - 7) / 8) * 4))], page);
        px.set([c[0], c[1], c[2], 255], (r * 16 + i) * 4);
      }
    });
    return px;
  }

  /* ================================================================ shader */
  var VERT = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";
  var COMMON = `
    precision highp float;
    uniform sampler2D atlas, sprites, pal, name;
    uniform vec2 res;     // the canvas in dots, which are also the scene's units
    uniform float t;      // seconds
    uniform float foot;   // 0 the crossing, 1 the last stop
    uniform float night;
    uniform float rise;   // 0 as the last stop comes in, 1 when it is all there
    uniform float calm;   // the sky stays plain down to here, behind the words
    uniform float narrow; // 1 on a phone
    uniform vec2 lean;    // the pointer, -1 to 1
    uniform vec3 discC, glowC;
    uniform vec3 nameAt;  // the name: where its picture starts, how tall that is, and a capital

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }
    float noise2(vec2 p) {
      vec2 i = floor(p), f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
    }
    float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
    float bayer8(vec2 a) { return bayer2(a * 0.25) * 0.0625 + bayer2(a * 0.5) * 0.25 + bayer2(a); }

    // One layer: tone and alpha at p, its size, and its two places in the atlas
    vec2 layer(vec2 p, vec2 size, vec2 at, vec2 atA) {
      if (p.x < 0.0 || p.y < 0.0 || p.x >= size.x || p.y >= size.y) return vec2(0.0);
      return vec2(texture2D(atlas, (at + p) / 2048.0).r, texture2D(atlas, (atA + p) / 2048.0).r);
    }
    vec2 tiled(vec2 p, vec2 size, vec2 at, vec2 atA) {
      p.x = mod(p.x, size.x);
      return layer(p, size, at, atA);
    }
    vec4 sprite(vec2 p, vec2 size, vec2 at) {
      p = floor(p);
      if (p.x < 0.0 || p.y < 0.0 || p.x >= size.x || p.y >= size.y) return vec4(0.0);
      return texture2D(sprites, (at + p + 0.5) / vec2(1024.0, 512.0));
    }
    float th;
    vec3 shade(float row, float tone) {
      float i = floor(clamp(tone, 0.0, 1.0) * 15.0 + th);
      return texture2D(pal, vec2((min(i, 15.0) + 0.5) / 16.0, (row + 0.5) / 16.0)).rgb;
    }

    // The sky has four steps between each two of its sixteen, so it never
    // shows a pattern of dots
    vec3 heaven(float tone) {
      float i = floor(clamp(tone, 0.0, 1.0) * 60.0 + th) / 4.0;
      vec3 a = texture2D(pal, vec2((floor(i) + 0.5) / 16.0, 0.5 / 16.0)).rgb;
      vec3 b = texture2D(pal, vec2((min(floor(i) + 1.0, 15.0) + 0.5) / 16.0, 0.5 / 16.0)).rgb;
      return mix(a, b, fract(i));
    }

  `;
  // The two ends of the line
  var ENDS = COMMON + `
    void main() {
      vec2 P = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
      vec2 W = res;
      th = bayer8(P);
      float down = 1.0 - rise;
      float line = W.y - mix(86.0, 112.0, foot);   // the far shore
      float cx = W.x * mix(0.5, 0.58, narrow);

      /* ---- the water looks everything up again, upside down */
      vec2 p = P;
      float under = P.y - line;
      bool wet = under > 0.0;
      if (wet) {
        float amp = 0.5 + under * 0.045;
        p.y = line - under * mix(2.0, 1.7, foot);
        p.x += sin(P.y * 1.7 + t * 1.5 + sin(P.x * 0.045) * 2.0) * amp + sin(P.y * 0.61 - t * 1.05) * amp * 1.5;
        p.y += sin(P.x * 0.21 + t * 1.2) * 0.8;
      }

      float v = 0.0, row = 0.0;   // a tone, and whose colours it takes
      vec3 col = vec3(0.0);
      bool own = false;           // or a colour of its own

      /* ---- sky, and the sun or the moon */
      vec2 orb = foot > 0.5 ? vec2(cx + 4.0 - lean.x * 1.5, line - 158.0 + down * 70.0) : vec2(W.x * mix(0.60, 0.72, narrow), line - 176.0);
      float R = mix(17.0, 62.0, foot);
      float dOrb = distance(p, orb);
      float from = calm * mix(0.10, 0.55, narrow);
      float y01 = clamp((p.y - from) / max(60.0, line - 60.0 - from), 0.0, 1.0);
      v = mix(0.04 + 0.96 * pow(clamp(p.y / line, 0.0, 1.0), 1.25), pow(y01, 1.05), foot);
      v += 0.34 * exp(-max(0.0, dOrb - R) / mix(26.0, 44.0, foot)) * mix(1.0, smoothstep(0.0, 0.16, y01), foot);
      if (night > 0.5) {
        float words = step(24.0, p.y) * step(p.y, calm) * (1.0 - (1.0 - narrow) * step(W.x * 0.36, p.x) * step(p.x, W.x * 0.64));
        vec2 cell = floor(p / 5.0);
        float h = hash(cell);
        vec2 star = cell * 5.0 + floor(vec2(hash(cell + 3.1), hash(cell + 7.7)) * 5.0);
        if (h > 0.952 && floor(p) == star && dOrb > R + 14.0) {
          float tw = 0.55 + 0.45 * sin(t * (0.6 + 2.4 * hash(cell + 1.7)) + h * 700.0);
          if (tw * (1.0 - 0.8 * y01) * (1.0 - 0.6 * words) > 0.35) { own = true; col = mix(heaven(v), glowC, h > 0.985 ? 0.95 : 0.5); }
        }
        vec2 big = floor(p / 46.0);
        if (words < 0.5 && hash(big + 11.0) > 0.80 && dOrb > R + 20.0) {
          vec2 c = big * 46.0 + 8.0 + floor(vec2(hash(big + 2.0), hash(big + 5.0)) * 30.0);
          vec2 d = abs(floor(p) - c);
          float arm = 1.0 + 2.0 * step(0.2, sin(t * 0.9 + hash(big) * 40.0));
          if (min(d.x, d.y) < 0.5 && max(d.x, d.y) <= arm) { own = true; col = mix(heaven(v), glowC, max(d.x, d.y) < 0.5 ? 1.0 : 0.5); }
        }
      }
      if (dOrb < R) {
        own = true;
        vec2 q = (p - orb) / R;
        vec2 m = q * 1.7 + vec2(3.2, 8.4);
        float n = noise2(m) * 0.60 + noise2(m * 2.1 + 9.0) * 0.27 + noise2(m * 4.7 + 3.0) * 0.13;
        float seas = foot * mix(0.10, 0.26, night) * step(th, smoothstep(0.47, 0.30, n) + 0.55 * smoothstep(0.09, 0.05, abs(distance(q, vec2(0.18, -0.48)) - 0.10)));
        col = mix(discC, shade(1.0, 0.45), seas);
      }

      /* ---- clouds. At the crossing they lie low on the left, under the words */
      float low = (1.0 - foot) * (1.0 - narrow) * 62.0 * (1.0 - smoothstep(W.x * 0.26, W.x * 0.60, p.x));
      vec2 q = vec2(p.x + 340.0 + t * 1.3 - lean.x, p.y - low * 0.6 - (line - mix(268.0, 292.0, foot) + down * 40.0));
      vec2 c = tiled(q, vec2(1024.0, 190.0), vec2(2.0, 1388.0), vec2(2.0, 1582.0));
      if (c.y > 0.5) { v = c.x; row = 2.0; own = false; }

      if (foot > 0.5) {
        /* ---- the city. A lit window is a tone above 0.8; they go out one by
                one and come back */
        q = vec2(p.x - cx + 450.0 - lean.x * 2.5, p.y - (line - 322.0 + down * 50.0));
        c = layer(q, vec2(900.0, 330.0), vec2(2.0, 1054.0), vec2(906.0, 1054.0));
        if (c.y > 0.5) {
          vec2 who = floor(q / vec2(9.0, 5.0));
          bool lit = c.x > 0.87, up = fract(hash(who) + t * (0.006 + 0.012 * hash(who + 4.0))) > mix(0.62, 0.22, night);
          v = lit ? (up ? 1.0 : 0.05) : 0.06 + c.x * 0.86 + 0.34 * smoothstep(170.0, 290.0, q.y);
          row = 5.0; own = false;
        }
      }
      q = foot > 0.5
        ? vec2(p.x - cx + 636.0 + 9.0 * sin(t * 0.045) - lean.x * 4.0 + t * 0.35, p.y - (line - 252.0 + down * 30.0))
        : vec2(p.x - W.x * mix(0.84, 0.95, narrow) - lean.x * 2.0 + t * 0.6, p.y - low - (line - mix(322.0, 300.0, narrow)));
      c = tiled(q, vec2(1280.0, 300.0), vec2(2.0, 2.0), vec2(2.0, 306.0));
      if (c.y > 0.5) { v = c.x * 1.08; row = 1.0; own = false; }

      /* ---- the name, as large as the hills it stands among */
      if (nameAt.y > 0.0) {
        q = vec2(p.x - lean.x * 3.0, p.y - nameAt.x);
        vec2 uv = 1.0 / vec2(W.x, nameAt.y);
        if (q.y >= 0.0 && q.y < nameAt.y) {
          if (texture2D(name, q * uv).a > 0.5) { v = q.y / nameAt.y; row = 10.0; own = false; }
          // by night a shadow keeps the pale letters off the clouds
          else if (night > 0.5 && max(texture2D(name, (q - vec2(1.0, 1.0)) * uv).a, texture2D(name, (q - vec2(2.0, 2.0)) * uv).a) > 0.5) { v = 0.0; row = 1.0; own = false; }
        }
      }

      /* ---- hills, then the woods on the shore with blossom among them */
      if (foot < 0.5) {
        // they hide the foot of the letters and no more, however small those are
        float sink = nameAt.y > 0.0 ? clamp(11.0 - 0.11 * nameAt.z, 0.0, 11.0) : 0.0;
        q = vec2(p.x + 500.0 - lean.x * 4.0, p.y - (line - 118.0 + sink));
        c = tiled(q, vec2(1280.0, 130.0), vec2(2.0, 610.0), vec2(2.0, 744.0));
        if (c.y > 0.5) { v = c.x * 1.1; row = 3.0; own = false; }
      }
      q = vec2(p.x + 200.0 - lean.x * 6.0, p.y - (line - 66.0 + down * 10.0));
      c = tiled(q, vec2(1280.0, 84.0), vec2(2.0, 878.0), vec2(2.0, 966.0));
      if (c.y > 0.5) {
        float pink = noise2(q / vec2(21.0, 26.0) + 3.0) + 0.30 * noise2(q / 6.0);
        bool bloom = pink > mix(0.66, 0.90, foot) && q.y < 66.0;
        v = bloom ? 0.52 + 0.5 * c.x : c.x * 0.92;
        row = bloom ? 6.0 : 4.0; own = false;
      }

      /* ---- the viaduct and the train on it */
      if (foot < 0.5) {
        float deck = line - 47.0;
        float ax = mod(p.x + 14.0, 58.0) - 29.0;
        if (p.y >= deck && p.y < line + 4.0) {
          float yy = p.y - deck;
          float hole = yy > 32.0 ? 22.5 : (yy > 9.0 ? sqrt(max(0.0, 22.5 * 22.5 - (32.0 - yy) * (32.0 - yy))) : -1.0);
          if (abs(ax) > hole) {
            row = 9.0; own = false;
            v = yy < 2.0 ? 1.0 : yy < 3.0 ? 0.35 : yy < 8.0 ? 0.74 : yy < 9.0 ? 0.42 : 0.60 - 0.003 * yy;
            if (yy > 9.0 && ax > 0.0 && ax < hole + 2.5) v = 0.95;          // the side the light catches
            if (yy > 9.0 && ax < 0.0 && -ax < hole + 2.0) v = 0.18;
            if (yy > 9.0 && mod(yy, 6.0) < 1.0) v -= 0.10;
          }
        }
        // masts for the wire
        float mx = mod(p.x + 14.0, 116.0);
        if (mx < 1.0 && p.y > deck - 26.0 && p.y < deck) { row = 9.0; own = false; v = 0.18; }
        if (mx < 9.0 && floor(p.y) == floor(deck - 24.0)) { row = 9.0; own = false; v = 0.18; }
        if (floor(p.y) == floor(deck - 22.0 - 2.0 * abs(mx / 58.0 - 1.0))) { row = 9.0; own = false; v = 0.30; }
        float way = W.x + 320.0 + 160.0;
        float tx = mod(t * 30.0 + W.x * mix(0.30, 0.20, narrow) + 320.0, way) - 320.0;
        vec4 car = sprite(vec2(p.x - tx, p.y - (deck - 28.0)), vec2(320.0, 30.0), vec2(646.0, 2.0 + 34.0 * night));
        if (car.a > 0.5) { own = true; col = car.rgb; }
        // its light on the way ahead
        float ahead = p.x - tx - 320.0;
        if (night > 0.5 && ahead > 0.0 && ahead < 60.0 && abs(p.y - deck + 9.0 - ahead * 0.05) < 1.0 + ahead * 0.11 && th < 0.5 - ahead / 120.0) { col = mix(own ? col : shade(row, v), glowC, 0.6); own = true; }
      }

      vec3 o = own ? col : row < 0.5 ? heaven(v) : shade(row, v);

      /* ---- what the water does to it */
      if (wet) {
        float depth = under / (W.y - line);
        float streak = noise2(vec2(P.x / 30.0 + t * 0.12, log(1.0 + under / 7.0) * 9.0 - t * 0.35));
        float path = exp(-pow((P.x - orb.x) / (R * 0.7 + under * 0.9), 2.0));
        float w = 0.10 + 0.34 * depth + 0.22 * step(0.60, streak) + path * mix(0.35, 0.72, foot) * step(0.50 - 0.16 * path, streak);
        o = mix(o, shade(8.0, w), clamp(mix(0.30, 0.40, foot) + 0.22 * depth + 0.45 * step(0.62, streak) * (0.4 + path), 0.0, 0.92));
        if (under < 1.0) o = mix(o, shade(8.0, 0.9), 0.5);
      }

      if (foot > 0.5) {
        /* ---- the last stop: the train at its platform, out on the water */
        float base = W.y - 30.0 + down * 12.0;           // where its piles meet the lake
        vec2 at = vec2(mix(-26.0, -44.0, narrow) - lean.x * 9.0, base - 190.0);
        vec2 S = P;
        bool below = P.y > base;
        if (below) { S.y = 2.0 * base - P.y; S.x += sin(P.y * 1.3 + t * 1.8) * 1.6; }
        vec4 a = sprite(S - at - vec2(-190.0, 98.0), vec2(640.0, 60.0), vec2(2.0, 2.0 + 64.0 * night));
        // the rails it stands on run a little past it, to the buffer
        vec2 r = floor(S - at);
        if (r.x < 486.0 && r.y >= 155.0 && r.y < 190.0) {
          if (r.y < 157.0) a = vec4(shade(9.0, 0.95), 1.0);
          else if (r.y < 161.0) a = vec4(shade(9.0, 0.35), 1.0);
          else if (mod(r.x, 38.0) < 5.0) a = vec4(shade(9.0, 0.12), 1.0);
        }
        if (r.x > 474.0 && r.x < 484.0 && r.y > 134.0 && r.y < 155.0) a = vec4(shade(9.0, r.y < 143.0 ? (mod(r.x + r.y, 6.0) < 3.0 ? 1.0 : 0.05) : 0.2), 1.0);
        vec4 b = sprite(S - at, vec2(430.0, 190.0), vec2(mix(2.0, 436.0, night), 130.0));
        if (b.a > 0.5) a = b;
        if (a.a > 0.5) o = below ? mix(a.rgb, shade(8.0, 0.12), 0.55) : a.rgb;
        if (night > 0.5 && !below) {
          // lamplight
          float near = min(min(distance(r, vec2(243.0, 66.0)), distance(r, vec2(387.0, 66.0))), distance(r, vec2(97.0, 94.0)) * 1.2);
          if (near < 46.0 && 0.62 * exp(-near / 15.0) > 0.04 + th * 0.8) o = mix(o, glowC, 0.26);
        }

        /* ---- the old tree */
        q = (P - vec2(W.x - lean.x * 13.0 + 24.0 + 172.0 * narrow, W.y + down * 26.0)) / 0.86 + vec2(520.0, 462.0);
        q.x += (sin(t * 0.55) * 1.6 + sin(t * 1.27) * 0.7) * smoothstep(360.0, 100.0, q.y);
        c = layer(q, vec2(520.0, 470.0), vec2(1290.0, 2.0), vec2(1290.0, 476.0));
        if (c.y > 0.5) o = shade(6.0, c.x);
      }

      /* ---- birds by day */
      if (night < 0.5) for (int i = 0; i < 5; i++) {
        float n = float(i);
        vec2 b = vec2(mod(W.x * mix(0.60, 0.34, foot) + n * 11.0 + t * 6.0, W.x + 80.0) - 40.0, line - mix(196.0, 122.0, foot) + abs(n - 2.0) * 6.0 + 3.0 * sin(t * 0.7 + n));
        vec2 d = P - b;
        if (abs(d.x) < 4.2 && abs(d.y + (0.55 + 0.5 * sin(t * 6.0 + n * 1.9)) * abs(d.x) * 0.8 - 1.4) < 0.75) o = shade(4.0, 0.0);
      }
      /* ---- petals on the wind */
      for (int i = 0; i < 16; i++) {
        float n = float(i), pace = 9.0 + 8.0 * hash(vec2(n, 1.0)), life = 26.0 + 9.0 * hash(vec2(n, 2.0));
        float k = mod(t + n * 5.3, life);
        vec2 b = vec2(W.x * mix(1.06, 0.88, foot) - mix(420.0, 210.0, foot) * hash(vec2(n, 3.0)) - k * pace + 5.0 * sin(k * 0.8 + n),
                      W.y - mix(300.0, 250.0, foot) + 120.0 * hash(vec2(n, 5.0)) + k * (4.4 + 3.0 * hash(vec2(n, 6.0))) + 3.0 * sin(k * 1.3 + n * 2.0));
        vec2 d = abs(P - b);
        if (d.x < 1.5 && d.y < 0.5 + step(0.0, sin(k * 3.0 + n))) o = shade(6.0, 0.62 + 0.3 * hash(vec2(n, 8.0)));
      }

      /* ---- the near bank */
      q = vec2(P.x + 260.0 - lean.x * 15.0 + 330.0 * foot, P.y - (W.y - mix(64.0, 82.0, foot) + down * 14.0));
      c = tiled(q, vec2(1024.0, 96.0), vec2(2.0, 1776.0), vec2(2.0, 1876.0));
      if (c.y > 0.5) o = shade(7.0, c.x);
      if (P.y > W.y - mix(8.0, 20.0, foot)) o = shade(7.0, 0.0);
      gl_FragColor = vec4(o, 1.0);
    }
  `;
  // The ride between them: what goes by behind the page. It moves with the
  // page, so it stands still while you read
  var ROAD = COMMON + `
    uniform float go;      // how far the train has come, in dots
    uniform float ground;  // what the railway along the bottom of the window covers
    uniform vec4 lay;      // hills, woods, city, sea: how much of each there is here
    uniform vec2 orbAt;    // the sun or the moon, across and up, 0 to 1

    void main() {
      vec2 P = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
      vec2 W = res;
      th = bayer8(P);
      float sea = lay.w * 58.0;
      float line = W.y - ground - sea;
      vec2 p = P;
      float under = P.y - line;
      bool wet = sea > 1.0 && under > 0.0;
      if (wet) {
        float amp = 0.5 + under * 0.05;
        p.y = line - under * 2.2;
        p.x += sin(P.y * 1.7 + t * 1.5 + sin(P.x * 0.045) * 2.0) * amp + sin(P.y * 0.61 - t * 1.05) * amp * 1.5;
      }
      float row = 0.0, v = 0.03 + 0.97 * pow(clamp(p.y / line, 0.0, 1.0), 1.2);
      vec3 col = vec3(0.0);
      bool own = false;

      vec2 orb = vec2(W.x * orbAt.x, line - 60.0 - (line - 90.0) * orbAt.y);
      float R = 24.0, dOrb = distance(p, orb);
      v += 0.30 * exp(-max(0.0, dOrb - R) / 34.0);
      if (night > 0.5) {
        vec2 cell = floor(p / 5.0);
        float h = hash(cell);
        vec2 star = cell * 5.0 + floor(vec2(hash(cell + 3.1), hash(cell + 7.7)) * 5.0);
        if (h > 0.955 && floor(p) == star && dOrb > R + 14.0) {
          float tw = 0.55 + 0.45 * sin(t * (0.6 + 2.4 * hash(cell + 1.7)) + h * 700.0);
          if (tw * (1.0 - 0.8 * p.y / line) > 0.3) { own = true; col = mix(heaven(v), glowC, h > 0.985 ? 0.95 : 0.5); }
        }
        vec2 big = floor(p / 46.0);
        if (hash(big + 11.0) > 0.78 && dOrb > R + 20.0) {
          vec2 d = abs(floor(p) - big * 46.0 - 8.0 - floor(vec2(hash(big + 2.0), hash(big + 5.0)) * 30.0));
          float arm = 1.0 + 2.0 * step(0.2, sin(t * 0.9 + hash(big) * 40.0));
          if (min(d.x, d.y) < 0.5 && max(d.x, d.y) <= arm) { own = true; col = mix(heaven(v), glowC, max(d.x, d.y) < 0.5 ? 1.0 : 0.5); }
        }
      }
      if (dOrb < R) {
        own = true;
        vec2 m = (p - orb) / R * 1.7 + vec2(3.2, 8.4);
        float n = noise2(m) * 0.60 + noise2(m * 2.1 + 9.0) * 0.27 + noise2(m * 4.7 + 3.0) * 0.13;
        col = mix(discC, shade(1.0, 0.45), 0.24 * night * step(th, smoothstep(0.47, 0.30, n)));
      }

      vec2 q = vec2(p.x + 340.0 + t * 1.3 + go * 0.05 - lean.x, p.y - (line - 250.0));
      vec2 c = tiled(q, vec2(1024.0, 190.0), vec2(2.0, 1388.0), vec2(2.0, 1582.0));
      if (c.y > 0.5) { v = c.x; row = 2.0; own = false; }
      q = vec2(p.x + t * 0.6 + go * 0.10 - lean.x * 2.0, p.y - (line - 262.0));
      c = tiled(q, vec2(1280.0, 300.0), vec2(2.0, 2.0), vec2(2.0, 306.0));
      if (c.y > 0.5) { v = c.x * 1.08; row = 1.0; own = false; }

      if (lay.z > 0.01) {
        q = vec2(p.x - W.x * 0.5 + 450.0 + go * 0.03 - lean.x * 2.0, p.y - (line - 292.0 * lay.z - 6.0));
        c = layer(vec2(mod(q.x, 900.0), q.y), vec2(900.0, 330.0), vec2(2.0, 1054.0), vec2(906.0, 1054.0));
        if (c.y > 0.5) {
          vec2 who = floor(q / vec2(9.0, 5.0));
          bool lit = c.x > 0.87, up = fract(hash(who) + t * (0.006 + 0.012 * hash(who + 4.0))) > mix(0.62, 0.22, night);
          v = lit ? (up ? 1.0 : 0.05) : 0.06 + c.x * 0.86 + 0.34 * smoothstep(170.0, 290.0, q.y);
          row = 5.0; own = false;
        }
      }
      q = vec2(p.x + 500.0 + go * 0.20 - lean.x * 3.0, p.y - (line - 118.0 + (1.0 - lay.x) * 110.0));
      c = tiled(q, vec2(1280.0, 130.0), vec2(2.0, 610.0), vec2(2.0, 744.0));
      if (c.y > 0.5) { v = c.x * 1.1; row = 3.0; own = false; }
      q = vec2(p.x + 200.0 + go * 0.40 - lean.x * 5.0, p.y - (line - 70.0 + (1.0 - lay.y) * 74.0));
      c = tiled(q, vec2(1280.0, 84.0), vec2(2.0, 878.0), vec2(2.0, 966.0));
      if (c.y > 0.5) {
        float pink = noise2(q / vec2(21.0, 26.0) + 3.0) + 0.30 * noise2(q / 6.0);
        bool bloom = pink > 0.62 && q.y < 66.0;
        v = bloom ? 0.52 + 0.5 * c.x : c.x * 0.92;
        row = bloom ? 6.0 : 4.0; own = false;
      }
      vec3 o = own ? col : row < 0.5 ? heaven(v) : shade(row, v);

      if (wet) {
        float depth = under / sea;
        float streak = noise2(vec2((P.x + go * 0.5) / 30.0 + t * 0.12, log(1.0 + under / 7.0) * 9.0 - t * 0.35));
        float path = exp(-pow((P.x - orb.x) / (R * 0.7 + under * 0.9), 2.0));
        o = mix(o, shade(8.0, 0.12 + 0.34 * depth + 0.22 * step(0.60, streak) + path * 0.4 * step(0.45, streak)), clamp(0.34 + 0.24 * depth + 0.40 * step(0.62, streak) * (0.4 + path), 0.0, 0.9));
        if (under < 1.0) o = mix(o, shade(8.0, 0.9), 0.5);
      }

      /* ---- birds by day */
      if (night < 0.5) for (int i = 0; i < 5; i++) {
        float n = float(i);
        vec2 d = P - vec2(mod(W.x * 0.7 + n * 11.0 + t * 6.0 - go * 0.3, W.x + 80.0) - 40.0, W.y * 0.30 + abs(n - 2.0) * 6.0 + 3.0 * sin(t * 0.7 + n));
        if (abs(d.x) < 4.2 && abs(d.y + (0.55 + 0.5 * sin(t * 6.0 + n * 1.9)) * abs(d.x) * 0.8 - 1.4) < 0.75) o = shade(4.0, 0.0);
      }
      /* ---- petals on the wind */
      for (int i = 0; i < 14; i++) {
        float n = float(i), pace = 9.0 + 8.0 * hash(vec2(n, 1.0));
        vec2 b = vec2(mod(W.x * hash(vec2(n, 3.0)) - t * pace - go * (0.5 + 0.4 * hash(vec2(n, 4.0))), W.x + 20.0) - 10.0,
                      mod(W.y * hash(vec2(n, 5.0)) + t * (4.4 + 3.0 * hash(vec2(n, 6.0))), W.y) + 3.0 * sin(t * 1.3 + n * 2.0));
        vec2 d = abs(P - b);
        if (d.x < 1.5 && d.y < 0.5 + step(0.0, sin(t * 3.0 + n))) o = shade(6.0, 0.62 + 0.3 * hash(vec2(n, 8.0)));
      }
      /* ---- the wire and its masts, close by */
      float mx = mod(P.x + go * 1.1, 300.0), top = W.y - ground - 96.0;
      if (P.y > top - 6.0) {
        if (mx < 3.0) o = shade(9.0, mx < 1.0 ? 0.35 : 0.08);
        if (mx < 34.0 && P.y < top + 2.0 && P.y >= top) o = shade(9.0, 0.08);
        if (mx < 26.0 && abs(P.y - top - 26.0 + mx) < 0.8) o = shade(9.0, 0.08);
      }
      if (abs(P.y - (top + 9.0 - 9.0 * pow(abs(mx - 184.0) / 150.0, 2.0) + 4.0)) < 0.55) o = shade(9.0, 0.12);
      /* ---- the near bank */
      q = vec2(P.x + 260.0 + go * 0.85, P.y - (W.y - ground - 26.0));
      c = tiled(q, vec2(1024.0, 96.0), vec2(2.0, 1776.0), vec2(2.0, 1876.0));
      if (c.y > 0.5 || q.y > 40.0) o = shade(7.0, c.x * step(q.y, 60.0));
      if (P.y > W.y - ground + 3.0) o = mix(vec3(16.0, 20.0, 40.0), vec3(7.0, 9.0, 19.0), night) / 255.0;
      gl_FragColor = vec4(o, 1.0);
    }
  `;

  /* =============================================================== a scene */
  var files = {};
  function image(src) {
    if (!files[src])
      files[src] = new Promise(function (ok, no) {
        var img = new Image();
        img.onload = function () {
          ok(img);
        };
        img.onerror = no;
        img.src = src;
      });
    return files[src];
  }

  function texture(gl, unit, img, format, filter) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (img) gl.texImage2D(gl.TEXTURE_2D, 0, format, format, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    return tex;
  }
  // A canvas with one of the two shaders on it, or nothing where WebGL will not
  function open(canvas, frag, imgs, more) {
    var gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 2048) return null;
    var prog = gl.createProgram();
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, frag]].forEach(function (part) {
      var sh = gl.createShader(part[0]);
      gl.shaderSource(sh, part[1]);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && window.console) console.warn("ride:", gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    });
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    var U = {};
    ["atlas", "sprites", "pal", "name", "res", "t", "night", "lean", "discC", "glowC"].concat(more).forEach(function (n) {
      U[n] = gl.getUniformLocation(prog, n);
    });
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    texture(gl, 0, imgs[0], gl.LUMINANCE, gl.LINEAR);
    texture(gl, 1, imgs[1], gl.RGBA, gl.NEAREST);
    var pal = texture(gl, 2, null, gl.RGBA, gl.NEAREST);
    gl.uniform1i(U.atlas, 0);
    gl.uniform1i(U.sprites, 1);
    gl.uniform1i(U.pal, 2);
    return {
      gl: gl,
      U: U,
      // sixteen by sixteen colours, and the sun or moon and its light
      paint: function (px, disc, glow, isNight) {
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, pal);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 16, 0, gl.RGBA, gl.UNSIGNED_BYTE, px);
        gl.uniform3f(U.discC, disc[0] / 255, disc[1] / 255, disc[2] / 255);
        gl.uniform3f(U.glowC, glow[0] / 255, glow[1] / 255, glow[2] / 255);
        gl.uniform1f(U.night, isNight ? 1 : 0);
      }
    };
  }
  function pageColour() {
    return getComputedStyle(docEl).getPropertyValue("--bg").trim().split(/\s+/).map(Number);
  }
  // A dot is one CSS pixel on a phone, two on a laptop, three on a very
  // large page, and always a whole number of the screen's own
  function dotFor(r) {
    var dpr = window.devicePixelRatio || 1;
    var want = r.width < 700 ? 1 : Math.max(1.5, Math.min(r.width / 720, r.height / 440));
    return Math.max(1, Math.round(want * dpr)) / dpr;
  }
  function shape(canvas, gl, w, h, dot) {
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = w * dot + "px";
    canvas.style.height = h * dot + "px";
    gl.viewport(0, 0, w, h);
  }

  function Ride(box, isFoot) {
    var canvas = box.querySelector("[data-ride-canvas]");
    if (!canvas) return;
    var words = box.querySelectorAll("[data-ride-words]");
    var gl = null, U = {}, nameTex = null, scene = null;
    var title = box.querySelector("[data-ride-name]");
    var ready = false, visible = false, raf = 0, last = 0, born = 0;
    var rise = isFoot ? 0 : 1;
    var lean = [0, 0], aim = [0, 0];
    var size = { w: 0, h: 0, narrow: 0, calm: 0 };

    function still() {
      box.classList.add("is-still");
      box.classList.remove("is-live");
      canvas.hidden = true;
      ready = false;
    }
    function build(imgs) {
      var s = open(canvas, ENDS, imgs, ["nameAt", "foot", "rise", "calm", "narrow"]);
      if (!s) return still();
      scene = s;
      gl = s.gl;
      U = s.U;
      gl.uniform1i(U.name, 3);
      nameTex = texture(gl, 3, null, gl.RGBA, gl.NEAREST);
      gl.uniform1f(U.foot, isFoot ? 1 : 0);
      ready = true;
      light();
      fit();
      canvas.classList.add("is-on");
      box.classList.add("is-live");
      document.dispatchEvent(new Event("ride:live")); // things that stand on the picture can take their places
      wake();
    }

    // The time of day: morning and dusk in the light theme, the blue hour
    // and night in the dark one
    function light() {
      if (!ready) return;
      var isNight = docEl.getAttribute("data-theme") === "dark";
      var set = LIGHT[isNight ? (isFoot ? "night" : "blue") : isFoot ? "dusk" : "morning"];
      var page = pageColour();
      scene.paint(palette(set, page), rgb(set.disc, page), rgb(set.glow, page), isNight);
      draw();
    }

    function fit() {
      if (!ready) return;
      var r = box.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      var dot = dotFor(r);
      var low = 0;
      for (var i = 0; i < words.length; i++) low = Math.max(low, words[i].getBoundingClientRect().bottom - r.top);
      // smaller dots before the name would touch the words over it
      while (title && dot > 1 && r.height - NAME_AT * dot - title.getBoundingClientRect().height < low + 14) dot -= 1 / dpr;
      var w = Math.ceil(r.width / dot), h = Math.ceil(r.height / dot);
      if (w !== size.w || h !== size.h) shape(canvas, gl, w, h, dot);
      size.w = w;
      size.h = h;
      size.narrow = Math.max(0, Math.min(1, (620 - w) / 180));
      size.calm = low / dot;
      box.style.setProperty("--dot", dot + "px");
      letter(dot);
      draw();
    }

    // The name, set in dots right where the page has set it in type, so the
    // hills can stand in front of it and the lake can hold it
    function letter(dot) {
      if (!title) return;
      var home = box.getBoundingClientRect();
      var lines = title.children, first = title.getBoundingClientRect();
      var top = Math.floor((first.top - home.top) / dot) - 4;
      var tall = Math.ceil(first.height / dot) + 24;
      var c = document.createElement("canvas");
      c.width = size.w;
      c.height = tall;
      var g = c.getContext("2d");
      for (var i = 0; i < lines.length; i++) {
        var r = lines[i].getBoundingClientRect(), css = getComputedStyle(lines[i]);
        g.font = css.fontWeight + " " + parseFloat(css.fontSize) / dot + "px " + css.fontFamily;
        var m = g.measureText(lines[i].textContent);
        var up = m.fontBoundingBoxAscent, down = m.fontBoundingBoxDescent;
        g.save();
        g.translate((r.left - home.left) / dot, (r.top - home.top + r.height / 2) / dot - top);
        g.scale(r.width / dot / m.width, r.height / (lines[i].offsetHeight || 1));
        g.translate(0, (up - down) / 2);
        g.fillText(lines[i].textContent, 0, 0);
        g.restore();
      }
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, nameTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.uniform3f(U.nameAt, top, tall, ((parseFloat(getComputedStyle(title).fontSize) / dot) * 0.76 * lines[0].getBoundingClientRect().height) / (lines[0].offsetHeight || 1));
    }

    function draw() {
      if (!ready || gl.isContextLost()) return;
      gl.uniform2f(U.res, size.w, size.h);
      gl.uniform1f(U.t, reduceMotion ? 3 : 3 + (performance.now() - born) / 1000);
      gl.uniform1f(U.rise, 1 - Math.pow(1 - rise, 2));
      gl.uniform2f(U.lean, lean[0], lean[1]);
      gl.uniform1f(U.narrow, size.narrow);
      gl.uniform1f(U.calm, size.calm);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function frame(now) {
      raf = 0;
      if (!visible || document.hidden || !ready) return;
      if (now - last >= 1000 / FPS - 3) {
        last = now;
        if (isFoot) {
          var r = box.getBoundingClientRect();
          var goal = Math.max(0, Math.min(1, (window.innerHeight - r.top) / Math.min(r.height, window.innerHeight)));
          rise += (goal - rise) * 0.24;
        }
        lean[0] += (aim[0] - lean[0]) * 0.09;
        lean[1] += (aim[1] - lean[1]) * 0.09;
        draw();
      }
      raf = window.requestAnimationFrame(frame);
    }
    function wake() {
      if (!ready || !visible) return;
      if (reduceMotion) {
        rise = 1;
        draw();
      } else if (!raf) raf = window.requestAnimationFrame(frame);
    }
    function start() {
      var type = title && document.fonts ? document.fonts.load('400 100px "Dela Gothic One"', title.textContent).catch(function () {}) : null;
      Promise.all([image("assets/ride/atlas.webp"), image("assets/ride/sprites.webp"), type]).then(function (imgs) {
        born = performance.now();
        build(imgs); // refused when the page is opened as a file: the still, then
      }).catch(still);
      canvas.addEventListener("webglcontextlost", still);
      if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box);
      else window.addEventListener("resize", fit);
      new MutationObserver(light).observe(docEl, { attributes: true, attributeFilter: ["data-theme"] });
      document.addEventListener("visibilitychange", wake);
      if (!reduceMotion && window.matchMedia("(hover: hover)").matches)
        box.addEventListener("pointermove", function (e) {
          aim[0] = (e.clientX / window.innerWidth) * 2 - 1;
          aim[1] = (e.clientY / window.innerHeight) * 2 - 1;
        });
    }

    if (!("IntersectionObserver" in window)) {
      visible = true;
      return start();
    }
    // the last stop is made ready when it is a screen or two away
    var near = new IntersectionObserver(
      function (entries) {
        if (!entries[entries.length - 1].isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: "1600px 0px" }
    );
    near.observe(box);
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      wake();
    }).observe(box);
  }

  /* ================================================================ the road */
  // The light along the way, by station (0 is the start, 10 the last), and
  // what the land is like there: hills, woods, city, sea
  var HOURS = {
    day: [
      [0, LIGHT.morning],
      [3.5, {
        sky: ["#5d9ceb", "#82b8f3", "#aed4f9", "#d9ebfd", "#fbeef8"],
        cloud: ["#8aa6dc", "#b4c9ee", "#dce7fa", "#f7faff", "#ffffff"],
        far: ["#a9cbf2", "#d5e6fa", "#f6faff"],
        hills: ["#4d72bc", "#7098d2", "#9dbce6", "#cad8f3", "#eee4f6"],
        woods: ["#22326e", "#385196", "#6283c0", "#9ab6de", "#d3e0f2"],
        disc: "#ffffff", glow: "#ffffff"
      }],
      [7, {
        sky: ["#8ea2ea", "#adb6f1", "#cfc6f4", "#ecd0ee", "#fbdcea"],
        cloud: ["#8f8bd0", "#b9acE2", "#dfc9ee", "#f8e2f2", "#fff8fc"],
        far: ["#b9b0ea", "#dccdf4", "#f8e8f6"],
        hills: ["#5b68b4", "#8184c8", "#ada5da", "#d3c0e8", "#f0d6ec"],
        woods: ["#26306a", "#404c90", "#6d74b6", "#a29fd2", "#d6c8e6"],
        disc: "#fffef4", glow: "#fff8f4"
      }],
      [10, LIGHT.dusk]
    ],
    night: [
      [0, LIGHT.blue],
      [5, {
        sky: ["#0c1132", "#141d50", "#223472", "#38559a", "#6b86c4", "#b9b2e0"],
        cloud: ["#1b2458", "#303f84", "#4e60aa", "#7a8bcc", "#b4c0ec"],
        far: ["#2e4488", "#5a74b4", "#9db0da"],
        hills: ["#121d4c", "#1e2f6a", "#3c4c92", "#6a72b6", "#a29ad2"],
        woods: ["#080d28", "#101940", "#1e2c5e", "#3a4a88", "#6c7cb8"],
        disc: "#fffde6", glow: "#fdf7b0"
      }],
      [10, LIGHT.night]
    ]
  };
  var BANK = { day: ["#5063a6", "#667ab8", "#8597cc", "#a8b7de", "#ccd7ee", "#f08fc0"], night: ["#0d1230", "#141b42", "#202a5a", "#313f7c", "#5063a6", "#e58fc8"] };
  var LAND = [
    [0.7, 1.0, 0.0, 0.0], // the start
    [0.7, 1.0, 0.0, 0.0], // About: woods in blossom
    [0.4, 0.4, 0.0, 1.0], // Services: the coast
    [1.0, 1.0, 0.0, 0.0], // Education
    [1.0, 0.5, 0.0, 0.7], // Skills
    [0.0, 0.7, 0.8, 0.6], // Internships: the city
    [1.0, 1.0, 0.0, 0.0], // Organizations
    [0.5, 0.0, 0.0, 1.0], // Projects: open water
    [1.0, 1.0, 0.0, 0.0], // Achievements
    [0.5, 0.9, 0.5, 0.0], // Certificates
    [0.0, 0.8, 0.8, 0.9] // Contact: the city again
  ];
  function lerp(a, b, k) {
    return a + (b - a) * k;
  }

  function Road(box) {
    var canvas = box.querySelector("[data-ride-canvas]");
    var line = (window.KimLine = window.KimLine || { at: 0 }); // main.js keeps the place on the line in it
    var scene = null, gl, U, visible = false, raf = 0, last = 0, born = 0;
    var s = 0, painted = -9, w = 0, h = 0, lean = 0, aim = 0;

    function still() {
      box.classList.add("is-still");
      canvas.hidden = true;
      scene = null;
    }
    function paint() {
      if (!scene) return;
      painted = s;
      var isNight = docEl.getAttribute("data-theme") === "dark";
      var hours = HOURS[isNight ? "night" : "day"];
      var i = 0;
      while (i < hours.length - 2 && s >= hours[i + 1][0]) i++;
      var k = Math.max(0, Math.min(1, (s - hours[i][0]) / (hours[i + 1][0] - hours[i][0])));
      var from = {}, to = {}, base = isNight ? LIGHT.blue : LIGHT.morning;
      ROWS.forEach(function (n) {
        from[n] = n === "bank" ? BANK[isNight ? "night" : "day"] : hours[i][1][n] || base[n];
        to[n] = n === "bank" ? from[n] : hours[i + 1][1][n] || base[n];
      });
      var a = palette(from, [0, 0, 0]), b = palette(to, [0, 0, 0]);
      for (var n = 0; n < a.length; n++) a[n] = lerp(a[n], b[n], k);
      scene.paint(a, mix3(rgb(hours[i][1].disc), rgb(hours[i + 1][1].disc), k), mix3(rgb(hours[i][1].glow), rgb(hours[i + 1][1].glow), k), isNight);
    }
    function draw() {
      if (!scene || gl.isContextLost()) return;
      if (Math.abs(s - painted) > 0.03) paint();
      var n = Math.max(0, Math.min(9.999, s)), i = Math.floor(n), k = n - i;
      k = k * k * (3 - 2 * k);
      gl.uniform2f(U.res, w, h);
      gl.uniform1f(U.t, reduceMotion ? 3 : 3 + (performance.now() - born) / 1000);
      gl.uniform1f(U.go, s * 560);
      gl.uniform2f(U.lean, lean, 0);
      gl.uniform4f(U.lay, lerp(LAND[i][0], LAND[i + 1][0], k), lerp(LAND[i][1], LAND[i + 1][1], k), lerp(LAND[i][2], LAND[i + 1][2], k), lerp(LAND[i][3], LAND[i + 1][3], k));
      gl.uniform2f(U.orbAt, 0.94 - 0.004 * s, 0.86 - 0.052 * s); // in the margin beside the signs, sinking as the day goes
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    function fit() {
      if (!scene) return;
      var r = box.getBoundingClientRect(), dot = dotFor(r);
      var nw = Math.ceil(r.width / dot), nh = Math.ceil(r.height / dot);
      if (nw !== w || nh !== h) shape(canvas, gl, (w = nw), (h = nh), dot);
      var rail = document.querySelector("[data-railway]");
      gl.uniform1f(U.ground, rail ? Math.floor(rail.offsetHeight / dot) : 0);
      draw();
    }
    function frame(now) {
      raf = 0;
      if (!visible || document.hidden || !scene) return;
      var far = line.at - s, moving = Math.abs(far) > 0.002;
      // quick while the page moves; the clouds and the stars need less
      if (now - last >= 1000 / (moving ? 40 : 12) - 3) {
        var dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        // a jump down the line is not ridden through in full
        if (Math.abs(far) > 2.5) s = line.at - 1.2 * (far < 0 ? -1 : 1);
        s = moving ? s + (line.at - s) * (1 - Math.exp(-dt * 6)) : line.at;
        lean += (aim - lean) * 0.12;
        draw();
      }
      raf = window.requestAnimationFrame(frame);
    }
    function wake() {
      if (!scene || !visible) return;
      if (reduceMotion) {
        s = Math.round(line.at);
        draw();
      } else if (!raf) raf = window.requestAnimationFrame(frame);
    }
    function start() {
      Promise.all([image("assets/ride/atlas.webp"), image("assets/ride/sprites.webp")]).then(function (imgs) {
        born = performance.now();
        s = line.at;
        scene = open(canvas, ROAD, imgs, ["go", "ground", "lay", "orbAt"]);
        if (!scene) return still();
        gl = scene.gl;
        U = scene.U;
        fit();
        canvas.classList.add("is-on");
        wake();
      }).catch(still);
      canvas.addEventListener("webglcontextlost", still);
      if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box);
      else window.addEventListener("resize", fit);
      new MutationObserver(function () {
        paint();
        draw();
      }).observe(docEl, { attributes: true, attributeFilter: ["data-theme"] });
      document.addEventListener("visibilitychange", wake);
      if (reduceMotion) window.addEventListener("scroll", wake, { passive: true });
      else if (window.matchMedia("(hover: hover)").matches)
        window.addEventListener("pointermove", function (e) {
          aim = (e.clientX / window.innerWidth) * 2 - 1;
        }, { passive: true });
    }
    if (!("IntersectionObserver" in window)) return still();
    var near = new IntersectionObserver(function (entries) {
      if (!entries[entries.length - 1].isIntersecting) return;
      near.disconnect();
      start();
    }, { rootMargin: "900px 0px" });
    near.observe(box);
    new IntersectionObserver(function (entries) {
      visible = entries[entries.length - 1].isIntersecting;
      wake();
    }).observe(box);
  }

  var boxes = document.querySelectorAll("[data-ride]");
  for (var i = 0; i < boxes.length; i++) {
    var kind = boxes[i].getAttribute("data-ride");
    if (kind === "road") Road(boxes[i]);
    else Ride(boxes[i], kind === "last");
  }
})();
