/* Adrian Kim P. De Guzman — portfolio
   The scene at the foot of the page: the old town across a lake, the moon
   behind its pagoda, a gate standing in the water, and on the near shore,
   under an old cherry tree, Kim TV showing the card a Japanese series ends
   its episodes with: to be continued.

   tools/scenery.py draws the parts: grey layers in one atlas; the set, the
   gate and the lantern in another. A small WebGL shader puts them together
   here. Each layer has a row of sixteen colours in a palette, one palette
   for the day and one for the night, and a grey becomes one of the sixteen
   through an ordered dither: that is what makes it pixel art. The lake is
   the same picture looked up again, upside down and rippled, so whatever is
   over the water is in it.

   The landscape never moves with the page or the pointer. What lives in it
   is small: the water, the lights of the town, lanterns on the lake, a few
   petals. It draws at a film's pace, rests while it is off screen, and
   stands still under prefers-reduced-motion. Without WebGL the page shows a
   still of the same scene (css, .is-still). */
(function () {
  "use strict";

  var box = document.querySelector("[data-scene]");
  var canvas = box && box.querySelector("[data-scene-canvas]");
  if (!canvas) return;
  var words = box.querySelectorAll("[data-scene-words]");
  var ground = box.querySelector("[data-scene-ground]");
  var docEl = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var FPS = 20;

  /* =============================================================== colours */
  // Stops for each row, dark to light (the sky's run from overhead down to
  // the horizon). "page" is the page's own background, so the sky starts
  // from the page. Indigo, the way the old prints used it, and very little
  // else; the blossom is nearly white.
  var ROWS = ["sky", "cloud", "far", "hills", "woods", "town", "tree", "bank", "water"];
  var LIGHT = {
    day: {
      sky: ["page", "#f3f7fd", "#dfeaf8", "#c3d8f1", "#b4cdec", "#dfe6f3", "#f7eaef"],
      cloud: ["#9db0d6", "#bfcfe9", "#e0e9f6", "#f8fbff", "#ffffff"],
      far: ["#a9c1e4", "#cfdef1", "#f1f6fc"],
      hills: ["#4d6ba8", "#7391c6", "#a3bade", "#d3dff0"],
      woods: ["#1f3568", "#36558f", "#5f82b6", "#97b4d8", "#d2e1f0"],
      town: ["#23366b", "#4c639b", "#8497c2", "#bccae2", "#eaf0f9", "#ffffff"],
      tree: ["#161b33", "#2e3553", "#555e80", "#8c93af", "#8492c4", "#b9bfe0", "#e3d3e2", "#f8eaf0", "#ffffff"],
      bank: ["#0f1834", "#142146", "#1e3062", "#334b86", "#6480b4", "#dfe6f4"],
      water: ["#2c5599", "#5a86c4", "#93b6e0", "#cfe0f3", "#ffffff"],
      disc: "#ffffff",
      glow: "#ffffff"
    },
    night: {
      sky: ["page", "#0c1330", "#101b44", "#1a2c64", "#2c4888", "#5273b4", "#9db3dc"],
      cloud: ["#1a2857", "#2f4684", "#5570b0", "#8fa6d6", "#d6e2f8"],
      far: ["#22356e", "#4a65a4", "#8ea6d6"],
      hills: ["#0f1a42", "#1c2e64", "#334c8c", "#5c78b6"],
      woods: ["#070d22", "#0e1838", "#1a2a58", "#33498a", "#6c86bf"],
      town: ["#080f28", "#111d47", "#233669", "#425a98", "#8299cc", "#ffeeb8"],
      tree: ["#070a16", "#141a30", "#2c3554", "#5b6688", "#4a5a96", "#8290c6", "#bdbddb", "#e8dde9", "#ffffff"],
      bank: ["#050915", "#091126", "#111d40", "#213262", "#48609a", "#c3cdea"],
      water: ["#0a1534", "#16285c", "#305194", "#7f9dd6", "#f1f5ff"],
      disc: "#f7f9ff",
      glow: "#ffeeb8"
    }
  };

  function rgb(hex, page) {
    if (hex === "page") return page;
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }
  // Sixteen steps a row
  function palette(light, page) {
    var px = new Uint8Array(16 * 16 * 4);
    ROWS.forEach(function (name, r) {
      var stops = light[name];
      for (var i = 0; i < 16; i++) {
        var f = (i / 15) * (stops.length - 1);
        var k = Math.min(stops.length - 2, Math.floor(f));
        var a = rgb(stops[k], page), b = rgb(stops[k + 1], page);
        // the tree's two halves, wood and blossom, do not run into each other
        if (name === "tree") a = b = rgb(stops[i < 7 ? Math.min(3, Math.floor(i / 1.75)) : 4 + Math.min(4, Math.round((i - 7) / 2))], page);
        for (var ch = 0; ch < 3; ch++) px[(r * 16 + i) * 4 + ch] = a[ch] + (b[ch] - a[ch]) * (f - k);
        px[(r * 16 + i) * 4 + 3] = 255;
      }
    });
    return px;
  }

  /* ================================================================ shader */
  var VERT = "attribute vec2 a; void main() { gl_Position = vec4(a, 0.0, 1.0); }";
  var FRAG = `
    precision highp float;
    uniform sampler2D atlas, sprites, pal;
    uniform vec2 res;     // the canvas in dots, which are also the scene's units
    uniform float t;      // seconds
    uniform float night;
    uniform vec4 wordsA, wordsB; // where the words are (left, top, right, bottom): no stars there
    uniform float narrow; // 1 on a phone
    uniform vec3 discC, glowC;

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
      return texture2D(sprites, (at + p + 0.5) / vec2(512.0, 256.0));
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

    // A paper lantern adrift: where the i-th one is, and how much of it is here
    vec2 adrift(float i, float line, float deep) {
      float k = hash(vec2(i, 3.0)), far = fract(i * 0.381 + 0.12);
      float x = mod(res.x * fract(i * 0.618 + 0.05) + t * (0.7 + 0.9 * k), res.x + 40.0) - 20.0;
      return vec2(floor(x), floor(line + 9.0 + deep * 0.62 * far + 0.5 * sin(t * 0.9 + i * 2.0)));
    }

    void main() {
      vec2 P = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
      vec2 W = res;
      th = bayer8(P);
      float line = W.y - 138.0;                    // the far shore
      float deep = 138.0 - 62.0;                   // from there to the near one
      float cx = floor(W.x * mix(0.5, 0.60, narrow));

      /* ---- the water looks everything up again, upside down */
      vec2 p = P;
      float under = P.y - line;
      bool wet = under > 0.0;
      if (wet) {
        float amp = 0.5 + under * 0.045;
        p.y = line - under * 1.7;
        p.x += sin(P.y * 1.7 + t * 1.5 + sin(P.x * 0.045) * 2.0) * amp + sin(P.y * 0.61 - t * 1.05) * amp * 1.5;
        p.y += sin(P.x * 0.21 + t * 1.2) * 0.8;
      }

      float v = 0.0, row = 0.0;   // a tone, and whose colours it takes
      vec3 col = vec3(0.0);
      bool own = false;           // or a colour of its own

      /* ---- sky, and the moon, which by day is the sun behind thin cloud */
      vec2 orb = vec2(cx + 6.0, line - 158.0);
      float R = 62.0;
      float dOrb = distance(p, orb);
      float y01 = clamp(p.y / line, 0.0, 1.0);
      v = pow(y01, 1.15);
      v += mix(-0.10, 0.26, night) * exp(-max(0.0, dOrb - R) / 44.0) * smoothstep(0.0, 0.2, y01);
      if (night > 0.5) {
        bool said = (p.x > wordsA.x && p.y > wordsA.y && p.x < wordsA.z && p.y < wordsA.w) || (p.x > wordsB.x && p.y > wordsB.y && p.x < wordsB.z && p.y < wordsB.w);
        vec2 cell = floor(p / 5.0);
        float h = hash(cell);
        vec2 star = cell * 5.0 + floor(vec2(hash(cell + 3.1), hash(cell + 7.7)) * 5.0);
        if (h > 0.955 && !said && floor(p) == star && dOrb > R + 14.0) {
          float tw = 0.55 + 0.45 * sin(t * (0.6 + 2.4 * hash(cell + 1.7)) + h * 700.0);
          if (tw * (1.0 - 0.8 * y01) > 0.35) { own = true; col = mix(heaven(v), discC, h > 0.985 ? 0.9 : 0.45); }
        }
      }
      if (dOrb < R) {
        own = true;
        vec2 q = (p - orb) / R;
        vec2 m = q * 1.5 + vec2(3.2, 8.4);
        float n = noise2(m) * 0.62 + noise2(m * 2.1 + 9.0) * 0.26 + noise2(m * 4.7 + 3.0) * 0.12;
        col = mix(discC, shade(1.0, 0.72), 0.42 * night * step(th + 0.06, smoothstep(0.58, 0.28, n)));
      }

      /* ---- clouds */
      vec2 q = vec2(p.x + 344.0, p.y - (line - 268.0));
      vec2 c = tiled(q, vec2(1024.0, 190.0), vec2(2.0, 1388.0), vec2(2.0, 1582.0));
      if (c.y > 0.5) { v = c.x; row = 2.0; own = false; }
      q = vec2(p.x - cx + 636.0, p.y - (line - 218.0));
      c = tiled(q, vec2(1280.0, 300.0), vec2(2.0, 2.0), vec2(2.0, 306.0));
      if (c.y > 0.5) { v = c.x * 1.08; row = 1.0; own = false; }

      /* ---- hills, and the old town on the shore. A lit window is a tone
              above 0.87; they go out one by one and come back */
      q = vec2(p.x + 500.0, p.y - (line - 122.0));
      c = tiled(q, vec2(1280.0, 130.0), vec2(2.0, 610.0), vec2(2.0, 744.0));
      if (c.y > 0.5) { v = c.x * 1.1; row = 3.0; own = false; }
      q = vec2(p.x - cx + 450.0, p.y - (line - 284.0));
      c = layer(q, vec2(900.0, 330.0), vec2(2.0, 1054.0), vec2(906.0, 1054.0));
      if (c.y > 0.5) {
        vec2 who = floor(q / vec2(9.0, 5.0));
        bool lit = c.x > 0.87, up = fract(hash(who) + t * (0.006 + 0.012 * hash(who + 4.0))) > mix(0.62, 0.20, night);
        v = lit ? (up ? 1.0 : 0.05) : c.x * 0.86;
        row = 5.0; own = false;
      }
      q = vec2(p.x + 200.0, p.y - (line - 50.0));
      c = tiled(q, vec2(1280.0, 84.0), vec2(2.0, 878.0), vec2(2.0, 966.0));
      if (c.y > 0.5) {
        // here and there a tree in flower among them
        bool bloom = noise2(q / vec2(24.0, 40.0) + 3.0) + 0.35 * noise2(q / 6.0) > 0.98 && q.y < 58.0;
        v = bloom ? 0.60 + 0.30 * c.x : c.x * 0.92;
        row = bloom ? 6.0 : 4.0; own = false;
      }
      vec3 o = own ? col : row < 0.5 ? heaven(v) : shade(row, v);

      /* ---- what the water does to it */
      if (wet) {
        float depth = under / (W.y - line);
        float streak = noise2(vec2(P.x / 30.0 + t * 0.12, log(1.0 + under / 7.0) * 9.0 - t * 0.35));
        float path = exp(-pow((P.x - orb.x) / (R * 0.7 + under * 0.9), 2.0));
        float w = 0.10 + 0.34 * depth + 0.22 * step(0.60, streak) + path * 0.66 * step(0.50 - 0.16 * path, streak);
        o = mix(o, shade(8.0, w), clamp(0.40 + 0.22 * depth + 0.45 * step(0.62, streak) * (0.4 + path), 0.0, 0.92));
        if (under < 1.0) o = mix(o, shade(8.0, 0.9), 0.5);
      }

      /* ---- the gate, standing in the lake */
      vec2 at = vec2(floor(mix(cx - 212.0, W.x * 0.60 - 75.0, narrow)), line + 52.0 - 122.0);
      vec2 S = P - at;
      bool below = S.y > 118.0;
      if (below) { S.y = 236.0 - S.y; S.x += sin(P.y * 1.3 + t * 1.8) * 1.6; }
      vec4 a = sprite(S, vec2(150.0, 122.0), vec2(mix(2.0, 156.0, night), 112.0));
      if (a.a > 0.5) o = below ? mix(a.rgb, shade(8.0, 0.14), 0.55) : a.rgb;

      /* ---- paper lanterns on the lake, for the night */
      if (night > 0.5) for (int i = 0; i < 9; i++) {
        vec2 b = adrift(float(i), line, deep);
        float big = 1.0 + step(line + 26.0, b.y);
        vec2 d = floor(P) - b;
        float dx = abs(d.x);
        if (dx <= 1.0 + big && d.y <= 0.0 && d.y > -4.0 - 2.0 * big) o = d.y == 0.0 ? shade(7.0, 0.1) : mix(glowC, vec3(1.0), dx < big ? 0.55 : 0.0);
        else if (d.y > 0.0 && d.y < 5.0 + 6.0 * big && abs(d.x + sin(P.y * 1.3 + t * 2.0 + float(i))) < 1.4 + big * 0.5 && th < 0.75 - d.y * 0.045) o = mix(o, glowC, 0.7);
        else if (length(d + vec2(0.0, 3.0)) < 13.0 * big && th < 0.34 - length(d) * 0.026 / big) o = mix(o, glowC, 0.35);
      }

      /* ---- petals on the wind */
      for (int i = 0; i < 14; i++) {
        float n = float(i), pace = 8.0 + 7.0 * hash(vec2(n, 1.0)), life = 26.0 + 9.0 * hash(vec2(n, 2.0));
        float k = mod(t + n * 5.3, life);
        vec2 b = vec2(W.x * 0.90 - 210.0 * hash(vec2(n, 3.0)) - k * pace + 5.0 * sin(k * 0.8 + n),
                      W.y - 250.0 + 120.0 * hash(vec2(n, 5.0)) + k * (4.4 + 3.0 * hash(vec2(n, 6.0))) + 3.0 * sin(k * 1.3 + n * 2.0));
        vec2 d = abs(P - b);
        if (d.x < 1.5 && d.y < 0.5 + step(0.0, sin(k * 3.0 + n))) o = shade(6.0, 0.80 + 0.2 * hash(vec2(n, 8.0)));
      }

      /* ---- the near bank, the set and the lantern on it, and the old tree */
      vec2 tv = vec2(floor(mix(W.x * 0.055, 8.0, narrow)), W.y - 42.0 - 106.0);
      vec2 ishi = vec2(floor(mix(W.x * 0.665, 134.0, narrow)), W.y - 32.0 - 62.0);
      q = vec2(P.x + mix(660.0, 690.0, narrow), P.y - (W.y - 86.0));
      c = tiled(q, vec2(1024.0, 96.0), vec2(2.0, 1776.0), vec2(2.0, 1876.0));
      bool land = c.y > 0.5 || P.y > W.y - 24.0;
      if (land) {
        o = shade(7.0, P.y > W.y - 24.0 ? 0.0 : c.x);
        if (night > 0.5) {  // the light of the screen and the lantern on the grass
          float near = min(length((P - tv - vec2(50.0, 108.0)) * vec2(0.55, 1.5)), length((P - ishi - vec2(18.0, 58.0)) * vec2(0.9, 1.6)));
          if (c.x > 0.12 && th < 0.75 - near / 62.0) o = mix(o, mix(shade(8.0, 0.62), glowC, 0.25), 0.34);
        }
      }
      a = sprite(P - tv, vec2(112.0, 106.0), vec2(mix(2.0, 118.0, night), 2.0));
      if (a.a > 0.5) o = a.rgb;
      a = sprite(P - ishi, vec2(36.0, 62.0), vec2(mix(236.0, 276.0, night), 2.0));
      if (a.a > 0.5) o = a.rgb;
      else if (night > 0.5) {
        float near = distance(P, ishi + vec2(18.0, 24.0));
        if (near < 34.0 && 0.6 * exp(-near / 12.0) > 0.04 + th * 0.8) o = mix(o, glowC, 0.26);
      }

      q = (P - vec2(W.x + 24.0 + 190.0 * narrow, W.y)) / 0.86 + vec2(520.0, 462.0);
      c = layer(q, vec2(520.0, 470.0), vec2(1290.0, 2.0), vec2(1290.0, 476.0));
      if (c.y > 0.5) o = shade(6.0, c.x < 0.47 ? c.x : 0.47 + 0.53 * pow((c.x - 0.47) / 0.53, 1.6));

      // the grass in front of them all
      if (P.y > W.y - 48.0) {
        q = vec2(P.x + 130.0, P.y - (W.y - 48.0));
        c = tiled(q, vec2(1024.0, 96.0), vec2(2.0, 1776.0), vec2(2.0, 1876.0));
        if (c.y > 0.5) o = shade(7.0, c.x * 0.7);
        if (P.y > W.y - 22.0) o = shade(7.0, 0.0);
      }
      gl_FragColor = vec4(o, 1.0);
    }
  `;

  /* =============================================================== the scene */
  // A picture, decoded away from the page's own thread where that can be
  function image(src) {
    return new Promise(function (ok, no) {
      var img = new Image();
      img.onload = function () {
        if (!window.createImageBitmap) return ok(img);
        createImageBitmap(img, { colorSpaceConversion: "none", premultiplyAlpha: "none" }).then(ok, function () {
          ok(img);
        });
      };
      img.onerror = no;
      img.src = src;
    });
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

  var gl = null, U = {}, pal = null;
  var ready = false, visible = false, raf = 0, last = 0, born = 0;
  var size = { w: 0, h: 0, narrow: 0 };

  function still() {
    box.classList.add("is-still");
    box.classList.remove("is-live");
    canvas.hidden = true;
    ready = false;
  }
  // The shader is handed to the browser to build, and asked for again when it
  // is done, so the page does not stand still meanwhile. Fails where WebGL
  // will not.
  function compile() {
    gl = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 2048) return Promise.reject();
    var prog = gl.createProgram(), shaders = [];
    [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]].forEach(function (part) {
      var sh = gl.createShader(part[0]);
      gl.shaderSource(sh, part[1]);
      gl.compileShader(sh);
      gl.attachShader(prog, sh);
      shaders.push(sh);
    });
    gl.linkProgram(prog);
    var later = gl.getExtension("KHR_parallel_shader_compile");
    return new Promise(function (ok, no) {
      (function ask() {
        if (later && !gl.isContextLost() && !gl.getProgramParameter(prog, later.COMPLETION_STATUS_KHR)) return window.setTimeout(ask, 60);
        if (gl.getProgramParameter(prog, gl.LINK_STATUS)) return ok(prog);
        if (window.console) console.warn("scene:", shaders.map(function (sh) { return gl.getShaderInfoLog(sh); }).join(" "));
        no();
      })();
    });
  }
  function furnish(prog, imgs) {
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    var a = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    ["atlas", "sprites", "pal", "res", "t", "night", "discC", "glowC", "wordsA", "wordsB", "narrow"].forEach(function (n) {
      U[n] = gl.getUniformLocation(prog, n);
    });
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    texture(gl, 0, imgs[0], gl.LUMINANCE, gl.LINEAR);
    texture(gl, 1, imgs[1], gl.RGBA, gl.NEAREST);
    pal = texture(gl, 2, null, gl.RGBA, gl.NEAREST);
    gl.uniform1i(U.atlas, 0);
    gl.uniform1i(U.sprites, 1);
    gl.uniform1i(U.pal, 2);
  }

  // The time of day is the page's theme
  function light() {
    if (!ready) return;
    var isNight = docEl.getAttribute("data-theme") === "dark";
    var set = LIGHT[isNight ? "night" : "day"];
    var page = getComputedStyle(docEl).getPropertyValue("--bg").trim().split(/\s+/).map(Number);
    var disc = rgb(set.disc), glow = rgb(set.glow);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, pal);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 16, 16, 0, gl.RGBA, gl.UNSIGNED_BYTE, palette(set, page));
    gl.uniform3f(U.discC, disc[0] / 255, disc[1] / 255, disc[2] / 255);
    gl.uniform3f(U.glowC, glow[0] / 255, glow[1] / 255, glow[2] / 255);
    gl.uniform1f(U.night, isNight ? 1 : 0);
    draw();
  }

  // A dot is one CSS pixel on a phone, two on a laptop, three on a very
  // large page, and always a whole number of the screen's own
  function fit() {
    if (!ready) return;
    var r = box.getBoundingClientRect();
    var dpr = window.devicePixelRatio || 1;
    var want = r.width < 700 ? 1 : Math.max(1.5, Math.min(r.width / 720, r.height / 440));
    var dot = Math.max(1, Math.round(want * dpr)) / dpr;
    // the last line lies on the grass where it is one line, and under the
    // picture where it is more
    var lift = Math.max(0, Math.ceil(ground.offsetHeight - 24 * dot));
    var w = Math.ceil(r.width / dot), h = Math.ceil((r.height - lift) / dot);
    if (w !== size.w || h !== size.h) {
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = w * dot + "px";
      canvas.style.height = h * dot + "px";
      gl.viewport(0, 0, w, h);
    }
    size.w = w;
    size.h = h;
    size.narrow = Math.max(0, Math.min(1, (620 - w) / 180));
    ["wordsA", "wordsB"].forEach(function (u, i) {
      var at = words[i].getBoundingClientRect();
      gl.uniform4f(U[u], (at.left - r.left) / dot - 4, (at.top - r.top) / dot - 4, (at.right - r.left) / dot + 4, (at.bottom - r.top) / dot + 4);
    });
    box.style.setProperty("--dot", dot + "px"); // the ledge on the set is placed with these
    box.style.setProperty("--lift", lift + "px");
    draw();
  }

  function draw() {
    if (!ready || gl.isContextLost()) return;
    gl.uniform2f(U.res, size.w, size.h);
    gl.uniform1f(U.t, reduceMotion ? 3 : 3 + (performance.now() - born) / 1000);
    gl.uniform1f(U.narrow, size.narrow);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  function frame(now) {
    raf = 0;
    if (!visible || document.hidden || !ready) return;
    if (now - last >= 1000 / FPS - 3) {
      last = now;
      draw();
    }
    raf = window.requestAnimationFrame(frame);
  }
  function wake() {
    if (!ready || !visible) return;
    if (reduceMotion) draw();
    else if (!raf) raf = window.requestAnimationFrame(frame);
  }

  function start() {
    Promise.all([compile(), image("assets/scene/atlas.webp"), image("assets/scene/sprites.webp")])
      .then(function (got) {
        born = performance.now();
        furnish(got[0], got.slice(1)); // refused when the page is opened as a file: the still, then
        ready = true;
        light();
        fit();
        box.classList.add("is-live");
        document.dispatchEvent(new Event("scene:live")); // things that stand on the picture can take their places
        wake();
      })
      .catch(still);
    canvas.addEventListener("webglcontextlost", still);
    if ("ResizeObserver" in window) new ResizeObserver(fit).observe(box);
    else window.addEventListener("resize", fit);
    new MutationObserver(light).observe(docEl, { attributes: true, attributeFilter: ["data-theme"] });
    document.addEventListener("visibilitychange", wake);
  }

  if (!("IntersectionObserver" in window)) {
    visible = true;
    return start();
  }
  // made ready when it is a screen or two away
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
})();
