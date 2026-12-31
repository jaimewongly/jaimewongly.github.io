/* Cozy Arcade town: the seasons (Jaime approved the mock-ups, 2026-12-27).
 * The town follows the device's own date and clock, with no server: spring from Mar 20, summer from Jun 21, autumn from
 * Sep 22, winter from Dec 21 (fixed dates, close enough). Each season has its own night hours (night falls earlier in
 * winter, later in summer), with an hour of warm sunset before night and an hour of soft dawn after it.
 * Worked out once when the page loads, so the town never changes in the middle of a visit.
 *
 *   spring  pale fresh green, a mix of blossom and fresh green trees, tulips, drifting petals; a spring day and a spring
 *           night each roll their own rain (about 1 in 3): grey cloud bank over the sun or moon, rain and puddles
 *   summer  deeper green, sunflowers and wildflowers; by day dandelion fluff drifts and the sea sparkles; fireflies from
 *           dusk through the night (a small dark beetle with a lit tail; no bees, butterflies or flying bugs)
 *   autumn  orange, rust and gold trees (pines stay green), pumpkins and leaf piles, falling leaves, the house
 *           scarecrow by the Windmill Garden's patch (its carrots little pumpkins; in winter they're under snow)
 *   winter  snow on the ground, bare snowy trees and snowy pines, a crisp drawn snow cap on every building (every swap
 *           version too), Christmas lights on the buildings, a dressed Christmas tree, the house snowman and snowfall
 *   night   a flat dusk-blue tint, a navy sky with a moon and stars, every building's windows lit flat warm yellow, a
 *           flat lighthouse beam; the signs stay as they are and the friends are only lightly dimmed
 *
 * Flat shapes only: no gradients, blur or glow filters (the snow caps are drawn shapes made from each building's own
 * outline, so they stay crisp at every size). Moving bits are CSS transforms (town.css .sn-*): a capped count, paused
 * while the page is hidden or a sheet is open, and left out for prefers-reduced-motion.
 *
 * Test switch (anywhere, it changes nothing saved): ?season=spring|summer|autumn|winter &time=day|dusk|night|dawn
 * &rain=1|0, for example town.html?season=winter&time=night.
 *
 * town-art.js draw() takes TOWN_SEASON.hooks as o.season (season trees, and data-b marks on each building), then town.js
 * calls TOWN_SEASON.apply(svg, layout) on the drawn map. Exposes window.TOWN_SEASON. */
(function () {
  "use strict";
  const INK = "#7a4e32", NS = "http://www.w3.org/2000/svg";
  const q = new URLSearchParams(location.search);

  // ---------- when ----------
  const pad = (n) => String(n).padStart(2, "0");
  const dayStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  function seasonOf(d) {
    const md = (d.getMonth() + 1) * 100 + d.getDate();
    return md >= 320 && md <= 620 ? "spring" : md >= 621 && md <= 921 ? "summer" : md >= 922 && md <= 1220 ? "autumn" : "winter";
  }
  // night from / night until, in local hours; dusk is the hour before night, dawn the hour after it
  const HOURS = { spring: [20.5, 6], summer: [21.5, 5.5], autumn: [19.5, 6.5], winter: [18, 7.5] };
  function timeOf(d, season) {
    const h = d.getHours() + d.getMinutes() / 60, [n0, n1] = HOURS[season];
    if (h >= n0 || h < n1) return "night";
    if (h >= n0 - 1) return "dusk";
    if (h < n1 + 1) return "dawn";
    return "day";
  }
  function hashStr(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return ((h >>> 0) % 100000) / 100000; }
  // (a holiday test, js/town-holiday.js ?hol= / ?holat=, moves the town to that date too)
  const HOL = window.TOWN_HOLIDAY || {};
  const now = HOL.clock || new Date();
  const SEASONS = ["spring", "summer", "autumn", "winter"], TIMES = ["day", "dusk", "night", "dawn"];
  const season = SEASONS.includes(q.get("season")) ? q.get("season") : seasonOf(now);
  // New Year's Eve (Jaime, 2026-12-30): all of Dec 31 to 2am on Jan 1 by the device's clock, the town sky is night for
  // the fireworks (js/town-nye.js). Test: ?nye=1 forces them on, ?nye=0 off.
  const nyeAt = (d) => (d.getMonth() === 11 && d.getDate() === 31 && d.getHours() >= 17) || (d.getMonth() === 0 && d.getDate() === 1 && d.getHours() < 2);
  const nyeNow = q.get("nyeat") && !isNaN(new Date(q.get("nyeat"))) ? new Date(q.get("nyeat")) : now;   // ?nyeat=2026-12-31T20:00 a test clock
  const nye = q.get("nye") === "1" ? true : q.get("nye") === "0" ? false : nyeAt(nyeNow);
  const time = TIMES.includes(q.get("time")) ? q.get("time") : q.get("night") === "1" || nye ? "night" : timeOf(now, season);
  // spring rain: the day (dawn to dusk) and the night roll their own, about 1 in 3. A night belongs to the evening
  // it started on, so it doesn't change at midnight.
  const nightOf = new Date(now); if (now.getHours() < 12) nightOf.setDate(nightOf.getDate() - 1);
  const part = time === "night" ? "night" : "day", rollDay = part === "night" ? dayStr(nightOf) : dayStr(now);
  const rain = q.get("rain") != null ? q.get("rain") === "1" : season === "spring" && hashStr(`cozy-rain-${rollDay}-${part}`) < 1 / 3;
  const S = { season, time, night: time === "night", dusk: time === "dusk", dawn: time === "dawn", rain: season === "spring" && rain, winter: season === "winter", nye, nyeAt };
  const dark = S.night;
  const snowC = dark ? "#c9d3e6" : time === "dusk" ? "#fbeee2" : time === "dawn" ? "#f8eef0" : "#f7f7f2";

  // ---------- colours ----------
  const norm = (c) => { c = String(c).trim().toLowerCase(); if (/^#[0-9a-f]{3}$/.test(c)) c = "#" + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; if (c === "white") c = "#ffffff"; return c; };
  const rgb = (hex) => { const n = parseInt(hex.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hex = (a) => "#" + a.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
  // the time of day's tint for a colour
  const TINT = {
    night: (c) => { const [r, g, b] = rgb(c); return hex([r * .46 + 15, g * .46 + 20, b * .5 + 48]); },
    dusk: (c) => { const [r, g, b] = rgb(c); return mix(hex([r, g * .92, b * .86]), "#ff9a70", .08); },
    rainday: (c) => mix(c, "#a4afbd", .12),
    dawn: (c) => { const [r, g, b] = rgb(c); return mix(hex([r * .97, g * .93, b * .96]), "#f2b6c6", .1); },
  };
  const tintCache = new Map();
  const tk = time === "day" && S.rain ? "rainday" : time;
  // the sea catches the sky: lilac at sunset, a soft pearly blue at dawn
  const SEA_AT = { dusk: { "#a8dcf0": "#b4b6dc", "#8fcfe8": "#9fa2cf", "#a9cde0": "#b2b4d8", "#98c1d6": "#9c9fcb" },
    dawn: { "#a8dcf0": "#b6d0ea", "#8fcfe8": "#a3bfe0", "#a9cde0": "#bccfe6", "#98c1d6": "#a6bcdc" } };
  const tint = (c) => { if (!TINT[tk]) return c; let v = tintCache.get(c); if (!v) { v = (SEA_AT[tk] && SEA_AT[tk][c]) || TINT[tk](c); tintCache.set(c, v); } return v; };
  const C = (c) => tint(norm(c));   // a drawing's colour at this time of day

  // the ground's colours for each season (everywhere, buildings' own patches of grass too)
  const GROUND = {
    spring: { "#c5e6a6": "#d9efae", "#a9d98c": "#c2e296", "#b4dfa0": "#cbe9a4", "#b7df98": "#bfe39c", "#97c97b": "#a2d17c", "#b9e3a0": "#d6efb6" },
    summer: { "#c5e6a6": "#b4dc92", "#a9d98c": "#98cc7c", "#b4dfa0": "#a2d38c", "#b7df98": "#a8d68a", "#b9e3a0": "#c6e6a6" },
    autumn: { "#c5e6a6": "#d3d9a0", "#a9d98c": "#bfc483", "#b4dfa0": "#c6cc8c", "#b7df98": "#c9cf92", "#97c97b": "#b2ad6c", "#b9e3a0": "#e1dca6" },
    winter: { "#c5e6a6": "#eef1ef", "#a9d98c": "#d5dfe5", "#b4dfa0": "#e6ecee", "#b7df98": "#e2e9ec", "#97c97b": "#cdd9e0", "#b9e3a0": "#f7f6f0" },
  };
  // outside the buildings only: the sky, the sea, the beach and the scenery trees' leaves
  const OUTSIDE = {
    spring: { "#dff0fb": "#e6f3f6", "#4fa86a": "#64ad5a", "#62c07c": "#82c96c", "#93dca0": "#b8e39a", "#4a9f62": "#5ea354",
      "#5aa95a": "#6fb05a", "#78c46a": "#94cf6c", "#a8dd8a": "#c6e8a0", "#55a252": "#68a652" },
    summer: { "#dff0fb": "#d4ecfb" },
    autumn: { "#dff0fb": "#e6eef0", "#4fa86a": "#cf6f36", "#62c07c": "#e8904a", "#93dca0": "#f4bd7a", "#4a9f62": "#c0632d",
      "#5aa95a": "#b24e3a", "#78c46a": "#cc6648", "#a8dd8a": "#e8987a", "#55a252": "#a34433",
      "#469c78": "#c99a2e", "#5cb88e": "#e2b646", "#93d9b4": "#f2d68a", "#43936c": "#b88b26", "#f2826f": "#c9503a" },
    // winter's sky: a crisp clear blue, well apart from the snow (Jaime 2026-12-27: the old pale grey-blue #e2eaf0 ran into it)
    winter: { "#dff0fb": "#b3d5f2", "#a8dcf0": "#a9cde0", "#8fcfe8": "#98c1d6", "#f6e3b4": "#ece6d8" },
  };
  const SKY = new Set(["#dff0fb", "#e6f3f6", "#d4ecfb", "#e6eef0", "#e2eaf0", "#b3d5f2"]);
  // the sky itself at each time of day (flat bands from the top down to the hills)
  const SKIES = {
    night: { top: S.rain ? "#3a4566" : "#2e3a64", bands: [] },
    dusk: { top: "#8e88b8", bands: ["#c99ab6", "#eaa99a", "#f6c38e", "#ffdc9c"] },
    dawn: { top: "#b4c8e6", bands: ["#cfc8e8", "#ecc9da", "#f8d8cf", "#ffe8c2"] },
  };
  if (S.rain && SKIES[time] && time !== "night") SKIES[time].bands = SKIES[time].bands.map((c) => mix(c, "#b8bcc6", .45)), SKIES[time].top = mix(SKIES[time].top, "#9aa0b2", .45);
  // window glass the drawings use, lit at night
  const GLASS = new Set(["#a8dcf0", "#9cc7ea", "#cfeaf7", "#d6eef8", "#a9d4f5", "#cde9f5", "#8fcfe8", "#bfe7e4", "#a6d8ef", "#b8e2f2", "#9fd3ea", "#c4e6f4"]);
  const LIT = "#ffd98a", LIT2 = "#ffe7a8";

  // ---------- seeded randomness for the scenery (the same look every visit) ----------
  const rng = (seed) => { let v = seed; return () => { v = (v * 16807) % 2147483647; return v / 2147483647; }; };
  const hashXY = (x, y) => { const v = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453; return v - Math.floor(v); };
  const f1 = (n) => (+n).toFixed(1);

  // ---------- trees (town-art.js sTree / sPine ask here first) ----------
  const DECID = { oak: 1, apple: 1, blossom: 1, birch: 1, poplar: 1 };
  // a bare winter tree, the house oak's footprint (about 32 x 46), with snow on its branches
  function bareTree(x, y, s, look, line) {
    const flip = look > .5 ? -1 : 1;
    const d = "M-3.2 0 C-2.8 -7 -2.8 -13 -3.4 -18 L-9.5 -27 L-12.5 -36 L-10 -36.8 L-7.2 -29 L-2.4 -23.5 C-2.2 -30 -2.6 -36 -1.8 -42 L0.6 -45.5 L2.6 -41.5 C1.8 -36 1.8 -30 2 -24.5 L7.4 -31.5 L9.4 -39.5 L12 -38.6 L10 -30 L3.2 -19 C2.8 -13 2.8 -7 3.2 0 Z";
    const tw = "M-10.6 -32 L-14.5 -33.5 M-4.8 -24.8 L-8 -22 M0.4 -36 L-3.4 -39.5 M1.6 -33 L5 -37.5 M9.3 -35 L13.5 -35.5 M5.6 -27 L9 -25.5";
    // snow lying on the branch tops and in the forks (flat shapes with the house outline)
    const snow = "M-13.4 -36.2 C-12.6 -38.6 -10 -38.8 -9.2 -36.6 Z M-0.9 -44.6 C-0.2 -47 2.4 -46.8 2.9 -44.4 L1.4 -42.6 Z M9.2 -39 C10 -41.4 12.6 -41.2 12.9 -38.8 Z M-3.6 -22.6 C-2.4 -24.6 1.6 -25.4 2.6 -23.4 C1 -22.4 -1.6 -22 -3.6 -22.6 Z";
    return `<g transform="translate(${x} ${y}) scale(${f1(s * flip)} ${s})"><path d="${d}" fill="#a9744f" stroke="${INK}" stroke-width="${line}" stroke-linejoin="round"/><path d="${tw}" stroke="${INK}" stroke-width="${line * .9}" stroke-linecap="round" fill="none"/><path class="sn-keep" d="${snow}" fill="${snowC}" stroke="${C(INK)}" stroke-width="${f1(line * .7)}" stroke-linejoin="round"/></g>`;
  }
  // snow on the town's simple pine: a cap on each of its three tiers
  const PINE_SNOW = "M0 -48 L4.6 -38.8 Q2.6 -37.4 1 -38.8 Q-1.2 -36.8 -3 -38.6 Q-4 -37.8 -4.6 -38.8 Z " +
    "M-3 -31 Q-5.5 -30.6 -8 -32 L-6.4 -28.8 Q-4.6 -27.8 -3.6 -29.2 Q-2 -27.6 0 -29.2 Q2.2 -27.6 3.8 -29.2 Q5 -27.8 6.4 -28.8 L8 -32 Q5.5 -30.6 3 -31 Z " +
    "M-4 -19 Q-7 -18 -10.5 -20 L-8.6 -16.8 Q-6.6 -15.6 -5.2 -17.2 Q-2.8 -15.4 -0.4 -17 Q2.4 -15.4 4.8 -17.2 Q6.6 -15.6 8.6 -16.8 L10.5 -20 Q7 -18 4 -19 Z";
  function tree(kind, x, y, s, look, opts) {
    const T = window.HOUSE_TREES; if (!T) return "";
    const h = hashXY(x, y);
    if (season === "winter") {
      if (DECID[kind]) return bareTree(x, y, s, look, (opts && opts.line) || 2.1);
      if (kind === "pine") return `${T.svg("pine", x, y, s, look, opts)}<g class="sn-keep" transform="translate(${x} ${y}) scale(${s})"><path d="${PINE_SNOW}" fill="${snowC}" stroke="${C(INK)}" stroke-width="${f1(((opts && opts.line) || 2.1) * .55)}" stroke-linejoin="round"/></g>`;
      return "";
    }
    // spring: a mix, about half the leafy trees in blossom and the rest fresh green
    if (season === "spring" && (kind === "oak" || kind === "apple" || kind === "birch")) return h < .38 ? T.svg("blossom", x, y, s, look, opts) : kind === "apple" ? T.svg("oak", x, y, s, look, opts) : "";
    if (season === "summer" && kind === "blossom") return T.svg(h < .5 ? "apple" : "oak", x, y, s, look, opts);
    if (season === "autumn" && kind === "blossom") return T.svg("oak", x, y, s, look, opts);
    return "";
  }

  // ---------- the season's little drawings (most from the house props, house/js/props.js) ----------
  const prop = (name, x, y, size, variant) => (window.HOUSE_PROPS && window.HOUSE_PROPS.info(name) ? window.HOUSE_PROPS.svg(name, { x, y, size, variant }) : "");
  // the snowman is the house snowman (props.js, added on the rain-snowman branch); without it, no snowman
  const snowman = (x, y, size) => prop("snowman", x, y, size, 0);
  // the planter's carrots (town-art.js, .tw-carrot, base 3 below its middle): a little pumpkin, or a mound of snow;
  // the wide town's flower beds under snow (.tw-snow, in the bed's own units)
  const INKC = "#7a4e32";
  const CARROT_PUMPKIN = `<path d="M0,3.2 C-3,3.5 -5,2.4 -5,-.1 C-5,-2.7 -3,-3.6 0,-3.1 C3,-3.6 5,-2.7 5,-.1 C5,2.4 3,3.5 0,3.2Z" fill="#e8893a" stroke="${INKC}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M-2,-2.9 C-3,-1 -3,1.4 -2,3 M2,-2.9 C3,-1 3,1.4 2,3" fill="none" stroke="#c96a26" stroke-width="1"/>` +
    `<path d="M0,-3 Q.1,-4.8 1.7,-5.6" fill="none" stroke="${INKC}" stroke-width="3" stroke-linecap="round"/><path d="M0,-3 Q.1,-4.8 1.7,-5.6" fill="none" stroke="#7d8f55" stroke-width="1.4" stroke-linecap="round"/>`;
  const CARROT_SNOW = `<path d="M-5.4,3.4 Q-5.2,-1.8 0,-2.4 Q5.2,-1.8 5.4,3.4Z" fill="#fbf9f4" stroke="${INKC}" stroke-width="1.5" stroke-linejoin="round"/><path d="M1.6,-1.6 Q4.4,-.8 4.6,2.6" fill="none" stroke="#d6e2ee" stroke-width="1.3" stroke-linecap="round"/>`;
  const BED_SNOW = `<path d="M-21.4,1.6 Q-21,-7.4 -11,-9.6 Q-5,-12.4 0,-10.6 Q6,-12.6 11.5,-9.4 Q21,-7.4 21.4,1.6Z" fill="#fbf9f4" stroke="${INKC}" stroke-width="1.5" stroke-linejoin="round"/>` +
    `<path d="M8,-8.2 Q16,-6.4 17.6,0" fill="none" stroke="#d6e2ee" stroke-width="1.6" stroke-linecap="round"/>`;
  // where each layout's decorations stand (open lawn, clear of signs and tap spots)
  const SPOTS = {
    phone: (L) => {
      const band = !!L.speedway;
      return {
        // (the meadow friend walks x 312-378 at y ~300-352: the props by it stand a little left, 2026-12-30)
        spring: [["tulips", 282, 347, 22, 0], ["tulips", 300, 343, 18, 1], ["tulips", 30, 473, 19, 1], ["tulips", 372, 476, 19, 0], ...(band ? [["tulips", 250, 587, 20, 2]] : [])],
        summer: [["sunflower", 280, 348, 24], ["sunflower", 291, 350, 20], ["sunflower", 301, 346, 22], ["wildflowers", 30, 472, 16, 0], ["wildflowers", 372, 475, 16, 1], ["wildflowers", 262, 405, 14, 2], ...(band ? [["wildflowers", 250, 586, 16, 0]] : [])],
        autumn: [["scarecrow", 390, 113, 31, 0], ["pumpkin", 132, 453, 21, 0], ["pumpkin", 146, 456, 15, 1], ["pumpkin", 284, 346, 21, 0], ["pumpkin", 298, 349, 15, 1], ["pumpkin", 380, 471, 17, 0], ["leaf-pile", 30, 475, 26],
          ...(band ? [["pumpkin", 252, 586, 18, 0], ["leaf-pile", 272, 589, 22]] : [])],
        winter: [["snowman", 289, 359, 46]],
        xtree: [134, 236, .9 * .7],
      };
    },
    wide: () => ({
      spring: [["tulips", 206, 232, 24, 0], ["tulips", 223, 236, 19, 1], ["tulips", 330, 338, 22, 0], ["tulips", 874, 336, 22, 1], ["tulips", 960, 380, 22, 2]],
      summer: [["sunflower", 204, 234, 26], ["sunflower", 217, 237, 22], ["sunflower", 230, 233, 24], ["wildflowers", 330, 338, 18, 0], ["wildflowers", 874, 336, 18, 1], ["wildflowers", 960, 380, 18, 2]],
      autumn: [["scarecrow", 879, 112, 34, 0], ["pumpkin", 206, 232, 24, 0], ["pumpkin", 223, 236, 17, 1], ["pumpkin", 330, 338, 22, 0], ["leaf-pile", 352, 342, 28], ["pumpkin", 874, 336, 22, 0], ["leaf-pile", 960, 380, 28]],
      winter: [["snowman", 946, 362, 52]],
      xtree: [450, 250, .85 * 1.18 * .7],
    }),
  };
  // the dressed Christmas tree: bulbs on three strings and a star, drawn over the pine at x, y (k: the pine's scale)
  function lightsColours() { return dark ? ["#ff8f7e", "#ffd36a", "#b4e88e", "#a9d2ff"] : ["#d9574a", "#e8a33a", "#6e9a52", "#8fb8d8"]; }
  function stringLights(warm) {
    const cols = warm ? ["#ffe08a", "#ffd36a", "#ffe7a8", "#ffc870"] : lightsColours(); let wires = "", bulbs = "", halos = "", n = 0;
    const bulb = (x, y, r = 1) => {
      const c = cols[n++ % 4];
      if (dark) halos += `<circle cx="${f1(x)}" cy="${f1(y + 2.6 * r)}" r="${f1(4.4 * r)}" fill="${c}" opacity=".3"/>`;
      bulbs += `<path d="M${f1(x - .9 * r)},${f1(y)} h${f1(1.8 * r)} v${f1(r)} h${f1(-1.8 * r)}Z" fill="${C("#4a4a48")}"/><ellipse cx="${f1(x)}" cy="${f1(y + 2.7 * r)}" rx="${f1(1.6 * r)}" ry="${f1(2.2 * r)}" fill="${c}" stroke="${C(INK)}" stroke-width="${f1(.65 * r)}"/>`;
    };
    // one string from (x0, y0) to (x1, y1) in swags, pinned at both ends
    function garland(x0, y0, x1, y1, r = 1) {
      const span = Math.hypot(x1 - x0, y1 - y0), swags = Math.max(1, Math.round(span / (26 * r))), sag = 3.2 * r, per = Math.max(2, Math.round(span / swags / (7 * r)) - 1);
      for (let i = 0; i < swags; i++) {
        const a = x0 + (x1 - x0) * i / swags, b = x0 + (x1 - x0) * (i + 1) / swags, ya = y0 + (y1 - y0) * i / swags, yb = y0 + (y1 - y0) * (i + 1) / swags, cy = (ya + yb) / 2 + sag * 2;
        wires += `M${f1(a)},${f1(ya)} Q${f1((a + b) / 2)},${f1(cy)} ${f1(b)},${f1(yb)} `;
        for (let j = 1; j <= per; j++) { const u = j / (per + 1); bulb(a + (b - a) * u, (1 - u) * (1 - u) * ya + 2 * u * (1 - u) * cy + u * u * yb, r); }
      }
      wires += `M${f1(x0)},${f1(y0 - 1.5 * r)} v${f1(3 * r)} M${f1(x1)},${f1(y1 - 1.5 * r)} v${f1(3 * r)} `;
    }
    const out = (w) => `<g class="sn-keep">${halos}<path d="${wires}" fill="none" stroke="${C("#4f6a45")}" stroke-width="${f1(w)}" stroke-linecap="round"/>${bulbs}</g>`;
    return { garland, out, bulb, wire: (d) => { wires += d + " "; } };
  }
  function xmasTree(x, y, k) {
    const L = stringLights(), p = (tx, ty) => [x + tx * k, y + ty * k];
    [[-9.5, -9, 9.5, -7], [-7, -21.5, 7, -19.5], [-4.2, -33.5, 4.2, -32]].forEach(([a, b, c, d]) => {
      const [x0, y0] = p(a, b), [x1, y1] = p(c, d), cy = (y0 + y1) / 2 + 3 * k, n = Math.max(1, Math.round((c - a) / 5));
      L.wire(`M${f1(x0)},${f1(y0)} Q${f1((x0 + x1) / 2)},${f1(cy)} ${f1(x1)},${f1(y1)}`);
      for (let j = 1; j <= n; j++) { const u = j / (n + 1); L.bulb(x0 + (x1 - x0) * u, (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * cy + u * u * y1 - 1.6 * k, k * 1.05); }
    });
    const [sx, sy] = p(0, -50);
    const star = `<path transform="translate(${f1(sx)} ${f1(sy)}) scale(${f1(k * 1.4)})" d="M0,-5 L1.5,-1.6 L5,-1.4 L2.3,1 L3.1,4.6 L0,2.7 L-3.1,4.6 L-2.3,1 L-5,-1.4 L-1.5,-1.6Z" fill="${dark ? "#ffe08a" : "#e8b33a"}" stroke="${C(INK)}" stroke-width=".9" stroke-linejoin="round"/>`;
    return L.out(1.1 * k) + (dark ? `<circle cx="${f1(sx)}" cy="${f1(sy)}" r="${f1(8 * k * 1.4)}" fill="#ffe08a" opacity=".26"/>` : "") + star;
  }

  // ---------- the sky ----------
  const cloudBank = (x, y, k, fill, line) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${k})" d="M-26,8 C-30,0 -20,-6 -12,-4 C-10,-12 4,-14 9,-6 C16,-9 26,-4 24,4 C28,6 26,10 22,10 H-22 C-26,10 -27,9 -26,8Z" fill="${fill}" stroke="${line}" stroke-width="1.6" stroke-linejoin="round"/>`;
  const moon = (x, y) => `<g transform="translate(${x} ${y})"><circle r="17" fill="#fff3d6" opacity=".16"/><path d="M4,-12 A12,12 0 1 0 10,6 A9.5,9.5 0 1 1 4,-12Z" fill="#fff0c4" stroke="#c9b98a" stroke-width="1.4" stroke-linejoin="round"/></g>`;
  const star4 = (x, y, k) => `<path transform="translate(${f1(x)} ${f1(y)}) scale(${k})" d="M0,-4 Q.6,-.6 4,0 Q.6,.6 0,4 Q-.6,.6 -4,0 Q-.6,-.6 0,-4Z" fill="#ffe9a8"/>`;
  const sun = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r * 1.45}" fill="${fill}" opacity=".35"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${mix(fill, INK, .45)}" stroke-width="1.6"/>`;
  function sky(svg, L, layout) {
    const r = svg.querySelector("rect"); if (!r) return "";
    const X0 = +r.getAttribute("x") || 0, W = +r.getAttribute("width") || 390, Y0 = +r.getAttribute("y") || 0, HOR = 118;
    const wide = layout === "wide", out = [], sk = SKIES[time];
    if (sk) {
      r.setAttribute("fill", sk.top);
      // flat bands, lowest last; each with a soft wavy top edge
      const n = sk.bands.length, step = wide ? 22 : 18;
      sk.bands.forEach((c, i) => {
        const top = HOR - (n - i) * step - 6;
        let d = `M${X0},${top}`; for (let x = X0; x < X0 + W; x += 60) d += ` q15,-3 30,0 t30,0`;
        out.push(`<path d="${d} V${HOR + 40} H${X0}Z" fill="${c}"/>`);
      });
    }
    const R = rng(11);
    const xs = (a, b) => a + R() * (b - a);
    const left = wide ? 0 : 0, right = wide ? 1100 : 390;
    if (S.rain) {   // the grey cloud bank, over the sun or moon
      const fill = dark ? "#5c6788" : time === "day" ? "#b9c1cc" : mix("#b9c1cc", SKIES[time] ? SKIES[time].bands[1] : "#b9c1cc", .3), line = dark ? "#3f4866" : "#8f98a8";
      if (time === "day") r.setAttribute("fill", "#d3dae2");
      for (let x = X0 + 20; x < X0 + W; x += wide ? 120 : 70) { out.push(cloudBank(x + R() * 20, 18 + R() * 46, 1.2 + R() * .7, fill, line)); }
      return out.join("");
    }
    if (dark) {
      const mx = wide ? 690 : 268, my = wide ? 40 : 30;
      for (let i = 0; i < (wide ? 34 : 12); i++) { const x = xs(left, right), y = xs(wide ? -10 : 8, 96); if (Math.hypot(x - mx, y - my) > 28) out.push(star4(x, y, i % 2 ? .7 : 1)); }
      out.push(moon(mx, my));
    } else if (time === "dusk") out.push(sun(wide ? 640 : 262, 96, 15, "#ffc070"));
    else if (time === "dawn") out.push(sun(wide ? 320 : 128, 98, 13, "#ffe09a"));
    return out.join("");
  }

  // ---------- the buildings ----------
  const SHAPES = "path,rect,polygon,polyline";
  const swOf = (el) => { const a = el.getAttribute("stroke-width") || (el.parentNode && el.parentNode.closest && el.parentNode.closest("[stroke-width]") ? el.parentNode.closest("[stroke-width]").getAttribute("stroke-width") : null); return a ? parseFloat(a) || 0 : 0; };
  const hasStroke = (el) => { const s = el.getAttribute("stroke") || (el.closest("[stroke]") ? el.closest("[stroke]").getAttribute("stroke") : null); return !!s && s !== "none"; };
  const box = (el) => { try { return el.getBBox(); } catch (e) { return null; } };
  // A crisp snow cap on every top surface of a building, any version: two copies of the building's own shapes go behind
  // it, raised a little: an outline-brown one, then a snow-white one. Only the strip above each top edge shows. Thin and
  // small pieces (sails, flags, balloons, poles, puffs, round bits) are left out so they never wear snow.
  function snowCap(b, d) {
    const palm = b.getAttribute("data-b") === "island";   // the palm's leaves are each turned, and do wear snow
    const parts = [...b.querySelectorAll(SHAPES)];
    const keep = new Set();
    parts.forEach((el) => {
      if (el.closest('[class*="mv-"]') || el.closest(".sn-keep") || el.classList.contains("sn-nocap")) return;
      const f = el.getAttribute("fill") || (el.closest("[fill]") ? el.closest("[fill]").getAttribute("fill") : "");
      if (!f || f === "none" || f === "transparent") return;
      const bb = box(el); if (!bb || bb.width < 12 || bb.height < 2.5) return;
      // a rotated piece (sails, a tilted telescope) keeps no snow
      const tr = el.getAttribute("transform") || ""; if (!palm && /rotate\((?!0[ )])/.test(tr)) return;
      keep.add(el);
    });
    if (!keep.size) return;
    const make = (fill, extra, dy) => {
      const c = b.cloneNode(true); c.removeAttribute("data-b"); c.setAttribute("class", "sn-keep sn-cap"); c.setAttribute("aria-hidden", "true");
      c.setAttribute("transform", `translate(0 ${f1(-dy)})`);
      const all = [...c.querySelectorAll(SHAPES)];
      parts.forEach((el, i) => {
        const k = all[i]; if (!k) return;
        if (!keep.has(el)) { k.remove(); return; }
        const sw = hasStroke(el) ? swOf(el) : 0;
        k.setAttribute("fill", fill); k.setAttribute("stroke", fill); k.setAttribute("stroke-width", f1(sw + extra)); k.setAttribute("stroke-linejoin", "round");
        k.removeAttribute("stroke-dasharray"); k.removeAttribute("opacity");
      });
      c.querySelectorAll('text,image,circle,ellipse,line,use,style,[class*="mv-"]').forEach((k) => k.remove());
      c.querySelectorAll("[opacity]").forEach((k) => k.removeAttribute("opacity"));
      return c;
    };
    const ink = make(C(INK), 1.2, d + 1.15), white = make(snowC, 0, d);
    b.parentNode.insertBefore(ink, b); b.parentNode.insertBefore(white, b);
  }
  // the windows: small pieces of window glass light up warm yellow (and a few drawings' own window shapes)
  const OWN_WINDOWS = {
    "booknook:book-nook": (b) => [...b.querySelectorAll("rect")].filter((r) => r.getAttribute("width") === "34" && r.getAttribute("height") === "27"),
    "castle:castle": (b) => [...b.querySelectorAll("rect")].filter((r) => norm(r.getAttribute("fill") || "") === "#9a6e50" && +r.getAttribute("width") <= 8),
    "castle:sandcastle": (b) => [...b.querySelectorAll("rect")].filter((r) => norm(r.getAttribute("fill") || "") === "#9a6e50" && +r.getAttribute("width") <= 8),
  };
  function lightWindows(b) {
    const key = b.getAttribute("data-b") + ":" + b.getAttribute("data-v");
    let lit = 0;
    const on = (el, c = LIT) => { el.setAttribute("fill", c); el.classList.add("sn-lit"); lit++; };
    b.querySelectorAll("rect,path,circle,ellipse,polygon").forEach((el) => {
      if (el.closest('[class*="mv-"]')) return;
      const f = norm(el.getAttribute("fill") || ""); if (!GLASS.has(f)) return;
      const bb = box(el); if (!bb || bb.width > 30 || bb.height > 30 || bb.width < 2.5 || bb.height < 2.5) return;
      on(el);
    });
    if (OWN_WINDOWS[key]) OWN_WINDOWS[key](b).forEach((el) => on(el));
    // castle-style window slits: small rounded brown rects
    b.querySelectorAll("rect").forEach((el) => {
      if (el.classList.contains("sn-lit") || el.closest('[class*="mv-"]')) return;
      const f = norm(el.getAttribute("fill") || ""), w = +el.getAttribute("width"), h = +el.getAttribute("height"), rx = +el.getAttribute("rx") || 0;
      if (["#9a6e50", "#8a5c40", "#b07a52"].includes(f) && w >= 3 && w <= 8 && h >= 6 && h <= 14 && rx >= w * .35) on(el);
    });
    // the yellow lamp room and arched windows that are already window-yellow stay bright
    b.querySelectorAll("rect,path").forEach((el) => {
      if (el.classList.contains("sn-lit") || el.closest('[class*="mv-"]')) return;
      const f = norm(el.getAttribute("fill") || ""); if (f !== "#ffe08a") return;
      const bb = box(el); if (!bb || bb.width > 16 || bb.height > 16 || bb.width < 5 || bb.height < 5) return;
      if (/[ML][^A]*Z/i.test(el.getAttribute("d") || "") && !/A/i.test(el.getAttribute("d") || "") && el.tagName === "path") return;   // a flag or star, not a window
      on(el, LIT2);
    });
    return lit;
  }
  // the observatory's big moons and suns (.tw-moon in town-art.js: Moon dome, Crescent cabin, Sun and moon house) light
  // up warm yellow, with a flat halo: two bigger see-through copies of the shape behind it (no blur or gradient)
  function lightMoons(b) {
    b.querySelectorAll(".tw-moon").forEach((g) => {
      if (g.querySelector(".sn-halo")) return;
      const body = g.firstElementChild; if (!body) return;
      const cx = +g.getAttribute("data-cx") || 0, cy = +g.getAttribute("data-cy") || 0, own = body.getAttribute("transform") || "";
      [[1.32, .13], [1.16, .24]].forEach(([k, o]) => {
        const h = body.cloneNode(false);
        h.setAttribute("fill", LIT2); h.setAttribute("opacity", o); h.removeAttribute("stroke"); h.removeAttribute("stroke-width");
        h.setAttribute("transform", `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy}) ${own}`);
        h.classList.add("sn-lit", "sn-halo"); g.insertBefore(h, body);
      });
      body.setAttribute("fill", LIT); body.classList.add("sn-lit");
      [...g.children].forEach((el) => { if (el !== body && !el.classList.contains("sn-halo")) { el.setAttribute("fill", "#f0c46c"); el.classList.add("sn-lit"); } });
    });
  }
  // a building with no window glass at all still glows: its doorway lights up, or else its clock face
  const DOOR = new Set(["#c99560", "#8a5c40", "#b07a52", "#a9683e", "#9a6a44", "#a8754a", "#c48e58", "#6b4a3a", "#5f6f9e"]);
  function lightDoor(b) {
    let best = null, bestA = 0;
    b.querySelectorAll("path,rect").forEach((el) => {
      if (el.closest('[class*="mv-"]') || el.closest(".sn-keep") || el.classList.contains("sn-nocap")) return;
      const f = norm(el.getAttribute("fill") || ""); if (!DOOR.has(f)) return;
      const bb = box(el); if (!bb || bb.width < 5 || bb.width > 22 || bb.height < 6 || bb.height > 30 || bb.height < bb.width * .8) return;
      if (bb.y + bb.height < -24) return;   // a doorway stands at the foot of the building
      const a = bb.width * bb.height; if (a > bestA) { best = el; bestA = a; }
    });
    if (best) { best.setAttribute("fill", LIT); best.classList.add("sn-lit"); return 1; }
    let n = 0;
    b.querySelectorAll("circle").forEach((el) => {
      if (el.closest('[class*="mv-"]')) return;
      const f = norm(el.getAttribute("fill") || ""), r = +el.getAttribute("r");
      if ((f === "#fffdf8" || f === "#fffaf3") && r >= 5 && r <= 16) { el.setAttribute("fill", "#fff1c0"); el.classList.add("sn-lit"); n++; }
    });
    return n;
  }
  // Christmas lights pinned at both top corners of the building's main wall (the widest piece standing on the ground)
  function eaves(b) {
    let best = null, bw = 0;
    const gb = box(b); if (!gb) return null;
    b.querySelectorAll("rect,path,polygon").forEach((el) => {
      if (el.closest('[class*="mv-"]') || el.closest(".sn-keep") || el.classList.contains("sn-nocap")) return;
      const f = el.getAttribute("fill"); if (!f || f === "none") return;
      const tr = el.getAttribute("transform") || ""; if (/rotate|scale/.test(tr)) return;
      if (el.closest("g[transform]") !== b.closest("g[transform]") && el.closest("g[transform]") && b.contains(el.closest("g[transform]"))) return;   // only the building's own top-level pieces
      const bb = box(el); if (!bb) return;
      const bottom = bb.y + bb.height;
      if (bottom < -9 || bb.height < 14 || bb.width < 22 || bb.height > gb.height * .92) return;
      if (bb.width > bw) { best = bb; bw = bb.width; }
    });
    if (best) return best;
    // no wall (an open carousel, a pavilion): the lights hang along the bottom edge of the widest roof
    let roof = null, rw = 0;
    b.querySelectorAll("rect,path,polygon").forEach((el) => {
      if (el.closest('[class*="mv-"]') || el.closest(".sn-keep") || el.classList.contains("sn-nocap")) return;
      const f = el.getAttribute("fill"); if (!f || f === "none") return;
      const bb = box(el); if (!bb || bb.width < 30 || bb.height < 6 || bb.y + bb.height > -12) return;
      if (bb.width > rw) { roof = bb; rw = bb.width; }
    });
    return roof ? { x: roof.x + roof.width * .08, y: roof.y + roof.height - 3.4, width: roof.width * .84, height: 0 } : null;
  }
  function xmasLights(b, warm) {
    const id = b.getAttribute("data-b"); if (id === "island" || id === "speedway") return;
    const w = eaves(b); if (!w) return;
    const L = stringLights(warm), inset = Math.min(3, w.width * .08);
    L.garland(w.x + inset, w.y + 2.4, w.x + w.width - inset, w.y + 2.4, w.width < 30 ? .8 : 1);
    const g = document.createElementNS(NS, "g"); g.innerHTML = L.out(1.1); g.setAttribute("aria-hidden", "true");
    b.appendChild(g.firstChild);
  }
  // the lighthouse's beam: two flat pale wedges out to sea, swaying slowly (no glow)
  function beam(b) {
    const lamp = [...b.querySelectorAll("rect")].find((r) => ["#ffe08a", LIT, LIT2].includes(norm(r.getAttribute("fill") || "")) && +r.getAttribute("width") >= 8 && +r.getAttribute("width") <= 16);
    if (!lamp) return;
    const x = +lamp.getAttribute("x") + +lamp.getAttribute("width") / 2, y = +lamp.getAttribute("y") + +lamp.getAttribute("height") / 2;
    const g = document.createElementNS(NS, "g");
    g.innerHTML = `<g class="sn-keep" transform="translate(${f1(x)} ${f1(y)}) rotate(62)"><g class="sn-beam"><path d="M0,-2 L95,-19 Q99,0 95,17 L0,2Z" fill="#fff0b8" opacity=".14"/><path d="M0,-1.2 L95,-9 Q97,0 95,8 L0,1.2Z" fill="#fff4c8" opacity=".2"/></g></g>`;
    b.insertBefore(g.firstChild, b.firstChild);
  }

  // ---------- moving bits ----------
  const still = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) { return false; } };
  const phoneish = () => { try { return matchMedia("(max-width: 700px)").matches; } catch (e) { return true; } };
  const petal = (k) => `<path transform="scale(${k})" d="M0,-3.4 C2.6,-2.4 2.4,1.6 0,3 C-2.4,1.6 -2.6,-2.4 0,-3.4Z" fill="${C("#ffd3de")}" stroke="${C(INK)}" stroke-width=".8" stroke-linejoin="round"/>`;
  const leaf = (k, c) => `<g transform="scale(${k})"><path d="M0,-5 L1.4,-2.2 L4.4,-3 L3.2,0 L5,1.6 L1.4,2 L0,4.6 L-1.4,2 L-5,1.6 L-3.2,0 L-4.4,-3 L-1.4,-2.2Z" fill="${C(c)}" stroke="${C(INK)}" stroke-width=".8" stroke-linejoin="round"/><path d="M0,4.6 V7" stroke="${C("#8a5a3a")}" stroke-width=".9"/></g>`;
  // a six-armed snowflake: three crossing bars with little forks, pale with a soft blue-grey edge (not a star)
  const FLAKE = "M0,-4.6 V4.6 M-4,-2.3 L4,2.3 M-4,2.3 L4,-2.3 M-1.2,-3.6 L0,-2.4 L1.2,-3.6 M-1.2,3.6 L0,2.4 L1.2,3.6";
  const flake = (k) => `<g transform="scale(${k})"><path d="${FLAKE}" fill="none" stroke="${dark ? "#6f7fa6" : "#9db4c8"}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/><path d="${FLAKE}" fill="none" stroke="${dark ? "#e4eaf6" : "#fbfaf4"}" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const drop = () => `<path d="M0,0 l-2.6,7.5" stroke="${dark ? "#a9bcde" : "#6f8fb0"}" stroke-width="1.8" stroke-linecap="round"/>`;
  // a dandelion seed: a short stalk and a fluffy head of fine cream spokes, outlined lightly
  const fluff = (k) => `<g transform="scale(${k})"><path d="M0,0 V6" stroke="${C("#b89a72")}" stroke-width=".9" stroke-linecap="round"/>${[...Array(7)].map((_, i) => { const a = (-90 + (i - 3) * 26) * Math.PI / 180; return `<path d="M0,0 L${f1(Math.cos(a) * 5.4)},${f1(Math.sin(a) * 5.4)}" stroke="${C(INK)}" stroke-width="1.7" stroke-linecap="round"/><path d="M0,0 L${f1(Math.cos(a) * 5.4)},${f1(Math.sin(a) * 5.4)}" stroke="${C("#fffaf0")}" stroke-width=".9" stroke-linecap="round"/>`; }).join("")}<circle r="1.2" fill="${C("#c9a67a")}"/></g>`;
  const sparkle = (k) => `<path transform="scale(${k})" d="M0,-5 Q.8,-.8 5,0 Q.8,.8 0,5 Q-.8,.8 -5,0 Q-.8,-.8 0,-5Z" fill="#fffbe8" stroke="${C("#6f9fb8")}" stroke-width=".9" stroke-linejoin="round"/>`;
  const firefly = (k, r) => `<g transform="rotate(${r}) scale(${k})"><circle cy="2" r="6" fill="#f2f0a0" opacity=".28"/><path d="M-1.6,-2 C-4.6,-4.6 -6,-2 -4.4,-.6 Z M1.6,-2 C4.6,-4.6 6,-2 4.4,-.6 Z" fill="#c9d3e6" opacity=".85"/><ellipse cx="0" cy="2.2" rx="1.8" ry="2.2" fill="#f6f29a" stroke="#3a2e28" stroke-width=".6"/><ellipse cx="0" cy="-1.2" rx="1.7" ry="2" fill="#3a2e28"/></g>`;
  function particles(svg, vb, layout, L, clear) {
    if (still()) return "";
    const [vx, vy, vw, vh] = vb, R = rng(29), out = [], css = [];
    const cap = (n) => Math.round(n * (phoneish() ? 1 : 1.4) * Math.min(1.6, Math.max(.7, vw / 390)));
    const free = (x, y) => !clear.some(([a, b, w, h]) => x > a - 4 && x < a + w + 4 && y > b - 4 && y < b + h + 4);
    // falling things: each its own column, a slow fall with a sway, spread through the loop
    const fall = (n, draw, dur, spin) => {
      const H = vh + 40;
      css.push(`@keyframes sn-fall-${Math.round(H)}-${spin}{0%{transform:translate(0,0) rotate(0)}25%{transform:translate(7px,${f1(H * .25)}px) rotate(${spin * .25}deg)}50%{transform:translate(-5px,${f1(H * .5)}px) rotate(${spin * .5}deg)}75%{transform:translate(6px,${f1(H * .75)}px) rotate(${spin * .75}deg)}100%{transform:translate(0,${f1(H)}px) rotate(${spin}deg)}}`);
      for (let i = 0; i < n; i++) {
        const x = vx + R() * vw, d = dur * (.8 + R() * .45);
        out.push(`<g transform="translate(${f1(x)} ${f1(vy - 20)})"><g class="sn-p" style="animation:sn-fall-${Math.round(H)}-${spin} ${f1(d)}s linear ${f1(-R() * d)}s infinite">${draw(i)}</g></g>`);
      }
    };
    if (season === "spring" && S.rain) {
      const H = vh + 30;
      css.push(`@keyframes sn-rain-${Math.round(H)}{from{transform:translate(0,0)}to{transform:translate(-${f1(H * .3)}px,${f1(H)}px)}}`);
      for (let i = 0; i < cap(46); i++) { const x = vx + R() * (vw + H * .3), d = 1.1 + R() * .5; out.push(`<g transform="translate(${f1(x)} ${f1(vy - 15)})"><g class="sn-p" style="animation:sn-rain-${Math.round(H)} ${f1(d)}s linear ${f1(-R() * d)}s infinite">${drop()}</g></g>`); }
    } else if (season === "spring") fall(cap(26), () => petal(1.1 + R() * .5), 16, 300);
    else if (season === "autumn") fall(cap(22), () => leaf(1.1 + R() * .4, ["#e8904a", "#cc6648", "#e2b646"][Math.floor(R() * 3)]), 18, 360);
    else if (season === "winter") fall(cap(34), () => flake(.8 + R() * .6), 20, 120);
    if (season === "summer" && (dark || time === "dusk")) {   // fireflies blink where they hover, off the signs and tap spots
      let n = cap(dark ? 18 : 10), tries = 0;
      while (n > 0 && tries++ < 3000) {
        const x = vx + R() * vw, y = 150 + R() * (vh - 230); if (!free(x, y)) continue; n--;
        const d = 2.6 + R() * 2.4;
        out.push(`<g transform="translate(${f1(x)} ${f1(y)})"><g class="sn-p sn-fly" style="animation-duration:${f1(d)}s,${f1(d * 3.1)}s;animation-delay:${f1(-R() * d)}s,${f1(-R() * 6)}s">${firefly(1.1 + R() * .5, Math.round(R() * 60 - 30))}</g></g>`);
      }
    } else if (season === "summer" && time !== "night") {   // dandelion fluff drifting across on the breeze
      const W = vw + 60;
      css.push(`@keyframes sn-drift-${Math.round(W)}{0%{transform:translate(0,0)}20%{transform:translate(${f1(W * .2)}px,-14px)}40%{transform:translate(${f1(W * .4)}px,6px)}60%{transform:translate(${f1(W * .6)}px,-10px)}80%{transform:translate(${f1(W * .8)}px,8px)}100%{transform:translate(${f1(W)}px,-4px)}}`);
      for (let i = 0; i < cap(14); i++) { const y = vy + 40 + R() * (vh - 140), d = 26 + R() * 14; out.push(`<g transform="translate(${f1(vx - 30)} ${f1(y)})"><g class="sn-p" style="animation:sn-drift-${Math.round(W)} ${f1(d)}s linear ${f1(-R() * d)}s infinite">${fluff(1 + R() * .35)}</g></g>`); }
    }
    return { html: out.join(""), css: css.join("") };
  }
  // the sea's sparkles on a summer day (they twinkle; still for reduced motion)
  function seaSparkles(layout, L) {
    const D = L.speedway ? 100 : 0;
    const spots = layout === "wide" ? [[60, 560], [190, 600], [330, 575], [470, 610], [690, 560], [760, 600], [1060, 520], [1120, 470]]
      : [[24, 600 + D], [150, 640 + D], [262, 596 + D], [370, 642 + D], [92, 548 + D], [300, 560 + D]];
    return spots.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="sn-tw" style="animation-delay:${f1(-i * .7)}s">${sparkle(i % 3 ? 1 : 1.3)}</g></g>`).join("");
  }
  // puddles on the paths on a rainy spring day or night
  function puddles(layout) {
    const spots = layout === "wide" ? [[600, 380], [400, 300], [760, 300], [180, 464]] : [[195, 352], [120, 300], [282, 300], [195, 470]];
    return spots.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="2.6" fill="#9fb6cf" stroke="#6f88a8" stroke-width=".8"/>`).join("");
  }

  // ---------- put it all on the map ----------
  function apply(svg, layout) {
    if (!svg) return;
    const T = window.TOWN_ART, L = T && T.LAYOUTS[layout]; if (!L) return;
    const add = (html, before, parent) => { const t = document.createElementNS(NS, "g"); t.setAttribute("aria-hidden", "true"); t.innerHTML = html; (parent || svg).insertBefore(t, before || null); return t; };
    const top = (el) => { while (el && el.parentNode !== svg) el = el.parentNode; return el; };
    const blds = [...svg.querySelectorAll("[data-b]")];
    const firstB = blds.length ? top(blds[0]) : null, firstSign = svg.querySelector(".lb");

    // 1. ground decorations, before the first building (so they are tinted with everything else)
    const spots = (SPOTS[layout] || SPOTS.phone)(L);
    // (the scarecrow keeps its own colours, only a little dimmed at night like the friends, so its smile still shows)
    const keepFace = (html) => (dark || time === "dusk" ? `<g class="sn-keep" style="filter:brightness(${dark ? .8 : .95}) saturate(${dark ? .85 : 1})">${html}</g>` : `<g class="sn-keep">${html}</g>`);
    let ground = (spots[season] || []).filter(([n]) => !(n === "snowman" && HOL.noChristmas)).map(([n, x, y, size, v]) => (n === "snowman" ? snowman(x, y, size) : n === "scarecrow" ? keepFace(prop(n, x, y, size, v || 0)) : prop(n, x, y, size, v || 0))).join("");
    if (S.rain) ground += puddles(layout);
    if (ground && firstB) add(ground, firstB);
    // the Windmill Garden's carrots: little pumpkins in autumn, snowed under in winter; and the lawn's flower beds
    // (the wide town's) snowed over in winter
    if (season === "autumn" || S.winter) svg.querySelectorAll(".tw-carrot").forEach((c) => { c.innerHTML = S.winter ? CARROT_SNOW : CARROT_PUMPKIN; });
    // (the planter box itself gets no snow cap of its own: the mounds are its snow)
    if (S.winter) svg.querySelectorAll(".tw-carrot").forEach((c) => [...c.parentNode.children].forEach((el) => { if (el.tagName === "path" && norm(el.getAttribute("fill") || "") === "#b98a66") el.classList.add("sn-nocap"); }));
    if (S.winter) svg.querySelectorAll(".tw-bloom").forEach((g) => { g.setAttribute("display", "none"); const sn = g.parentNode.querySelector(".tw-snow"); if (sn) sn.innerHTML = BED_SNOW; });

    // 2. lit windows (night and dusk), then every colour for the season and the time of day
    let lit = 0;
    const unlit = [];   // no windows and no doorway: these get a string of warm lights instead (and Christmas ones in winter)
    if (dark || time === "dusk") blds.forEach((b) => { if (b.getAttribute("data-b") === "island") return; lightMoons(b); const n = lightWindows(b) || lightDoor(b); if (!n) unlit.push(b); lit += n; });
    const G = GROUND[season], O = OUTSIDE[season], skyTop = SKIES[time] || null;
    svg.querySelectorAll("[fill],[stroke],[stop-color]").forEach((el) => {
      if (el.closest(".lb") || el.closest(".friend") || el.closest(".sn-keep") || el.closest("defs") || el.classList.contains("sn-lit")) return;
      const inB = !!el.closest("[data-b]");
      ["fill", "stroke", "stop-color"].forEach((a) => {
        const v = el.getAttribute(a); if (!v || v[0] !== "#") return;
        let c = norm(v); c = G[c] || (!inB && O[c]) || c;
        if (skyTop && SKY.has(c) && el.tagName === "rect" && !inB) c = skyTop.top;   // the sky rect gets its own colour in sky()
        else c = tint(c);
        el.setAttribute(a, c);
      });
    });
    // the friends: a light dim at night, added to their outline filter (no extra filter)
    if (dark || time === "dusk") {
      const f = svg.querySelector("#twInk");
      if (f && !f.querySelector(".sn-dim")) { const m = document.createElementNS(NS, "feColorMatrix"); m.setAttribute("class", "sn-dim"); m.setAttribute("type", "matrix");
        m.setAttribute("values", dark ? ".8 0 0 0 0  0 .82 0 0 0  0 0 .9 0 .04  0 0 0 1 0" : ".98 0 0 0 .02  0 .92 0 0 0  0 0 .86 0 0  0 0 0 1 0"); f.appendChild(m); }
    }

    // 3. the sky: bands, sun, moon, stars or the rain's cloud bank, just over the sky rect
    const skyHtml = sky(svg, L, layout), sr = svg.querySelector("rect");
    if (skyHtml && sr) add(skyHtml, sr.nextSibling);
    // night: now and then a shooting star, just over the sky (behind the hills and buildings)
    clearTimeout(shootTimer); shootLayer = null;
    if (dark && !S.rain && sr) { shootLayer = add("", sr.nextSibling && sr.nextSibling.nextSibling ? sr.nextSibling.nextSibling : null); shootLayout = layout; shootTimer = setTimeout(shootLater, 3000 + Math.random() * 6000); }

    // 4. winter: snow caps on every building, lights on every building, the Christmas tree; night: the lighthouse beam
    if (S.winter) {
      // (a holiday dresses the buildings with its own strings instead; Lunar New Year and the town's birthday put the
      // Christmas tree and the snowman away too, js/town-holiday.js)
      blds.forEach((b) => { snowCap(b, b.getAttribute("data-b") === "island" ? 2.6 : 4.2); if (!HOL.dressesBuildings) xmasLights(b); });
      const xt = spots.xtree; if (xt && firstB && !HOL.noChristmas) add(xmasTree(xt[0], xt[1], xt[2]), firstB);
      // the snowy tops of the far-off balloon, blimp and boats stay as they are
    }
    if (!S.winter && !HOL.dressesBuildings) unlit.forEach((b) => xmasLights(b, true));
    if (dark) blds.forEach((b) => { if (b.getAttribute("data-b") === "harbour" && /lighthouse/.test(b.getAttribute("data-v") || "")) beam(b); });

    // 5. the moving bits: below the signs, above everything else
    const vb = (svg.getAttribute("viewBox") || "0 0 390 652").split(/[\s,]+/).map(Number);
    const clear = Object.values(T.taps(layout)).concat([T.museumTap ? T.museumTap(layout) : null, T.speedwayTap ? T.speedwayTap(layout) : null].filter(Boolean));
    let fx = "";
    if (season === "summer" && time !== "night" && time !== "dusk" && !S.rain) fx += seaSparkles(layout, L);
    const p = particles(svg, vb, layout, L, clear);
    if (p) { fx += p.html; if (p.css) { const st = document.createElementNS(NS, "style"); st.textContent = p.css; svg.insertBefore(st, svg.firstChild); } }
    if (fx) add(`<g class="sn-fx">${fx}</g>`, firstSign);
    svg.classList.add("sn-" + season, "sn-" + time);
    // (under the town the page is the sea, with its waves, at every time of day: frame() below)
    if (q.get("seasondebug")) console.log("town season", S, "lit", lit);
    if (HOL.id && HOL.apply) HOL.apply(svg, layout);   // the holiday's look, over the season's (js/town-holiday.js)
  }

  // ---------- shooting stars (Jaime, 2026-12-27: "at nighttime, probably we should see some shooting stars") ----------
  // Every 10-25 s at random a little flat streak with a star head slips down across the open sky, quick and gentle
  // (about a second), fading in and out. Not for reduced motion, nor while the page is hidden or a sheet is open.
  let shootTimer = 0, shootLayer = null, shootLayout = "phone";
  function shootLater() { shoot(); shootTimer = setTimeout(shootLater, 10000 + Math.random() * 15000); }
  function shoot(at) {
    const g = shootLayer;
    if (!g || !g.isConnected || !g.animate) return null;
    if (!at && (still() || document.hidden || document.body.classList.contains("sheet-open") || document.body.classList.contains("still") || document.body.classList.contains("map-off"))) return null;
    const wide = shootLayout === "wide", r = Math.random;
    // the open sky: phone 0-390 wide, the stars' band y 8-70; wide 0-1100, y 0-70; kept off the moon
    const ang = 150 + r() * 16, len = wide ? 54 : 40, run = wide ? 120 : 84, rad = ang * Math.PI / 180;
    const [mx, my] = wide ? [690, 40] : [268, 30], near = (px, py) => Math.hypot(px - mx, py - my) < (wide ? 80 : 62);
    let x, y, n = 0;
    do { x = at ? at[0] : wide ? 120 + r() * 860 : 40 + r() * 330; y = at ? at[1] : wide ? 6 + r() * 40 : 10 + r() * 34; }
    while (!at && ++n < 12 && [0, .25, .5, .75, 1].some((k) => near(x + Math.cos(rad) * run * k + Math.cos(rad) * -len * .5, y + Math.sin(rad) * run * k)));
    const t = document.createElementNS(NS, "g");
    t.setAttribute("transform", `translate(${f1(x)} ${f1(y)}) rotate(${f1(ang)})`);
    t.innerHTML = `<g class="sn-shoot"><path d="M0,-1.3 L${-len},0 L0,1.3Z" fill="#fff3c4" opacity=".85"/><path d="M0,-.7 L${-len * .55},0 L0,.7Z" fill="#fffaf0"/>` +
      `<path transform="scale(.75)" d="M0,-4 Q.6,-.6 4,0 Q.6,.6 0,4 Q-.6,.6 -4,0 Q-.6,-.6 0,-4Z" fill="#ffe9a8"/></g>`;
    g.appendChild(t);
    const a = t.firstChild.animate([{ transform: "translate(0px,0px)", opacity: 0 }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.65 }, { transform: `translate(${run}px,0px)`, opacity: 0 }],
      { duration: 1100, easing: "cubic-bezier(.3,.6,.5,1)", fill: "forwards" });
    a.onfinish = () => t.remove();
    return a;
  }

  // ---------- the page around the map (Jaime picked B, 2026-12-30) ----------
  // The header takes the map's sky (pale by day, as before), with cream stars in its gaps at night and a few at dusk;
  // below the map the harbour's sea runs on down past the notice board, with wave squiggles; a strip of the season's
  // ground runs along the bottom under the town sign and the mailbox (town.css .sq::before). Colours only: set once.
  const enc = (s) => s.replace(/#/g, "%23").replace(/</g, "%3C").replace(/>/g, "%3E").replace(/"/g, "'");
  const svgUrl = (w, h, body) => `url("data:image/svg+xml;utf8,${enc(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}'>${body}</svg>`)}")`;
  function frame() {
    const body = document.body; if (!body) return;
    body.classList.add("tw-" + time, "tw-" + season);
    const skyC = time === "day" ? "#e2f2fb" : (SKIES[time] || {}).top || "#e2f2fb";
    const sea = tint(S.winter ? "#a9cde0" : "#a8dcf0"), ground = S.winter && dark ? mix(tint(GROUND.winter["#c5e6a6"]), snowC, .55) : tint(GROUND[season]["#c5e6a6"] || "#c5e6a6");   // moonlit snow reads paler than the night sea
    const wave = dark ? mix(sea, "#fff3cf", .42) : time === "day" ? "#fffdf8" : mix(sea, "#fffdf8", .6);
    const R = rng(7), st = (x, y, r) => `<path transform='translate(${f1(x)} ${f1(y)}) scale(${r / 4})' d='M0,-4 Q.7,-.7 4,0 Q.7,.7 0,4 Q-.7,.7 -4,0 Q-.7,-.7 0,-4Z' fill='#fff3cf'/>`;
    const dot = (x, y, r) => `<circle cx='${f1(x)}' cy='${f1(y)}' r='${r}' fill='#fff3cf'/>`;
    // two strips of sky show between the header's buttons: the top edge and the gap between its two rows (phone), or
    // above and below the one row (desktop). Each gets a repeating band of stars sized to fit.
    const band = (w, h, n) => { let s = ""; for (let i = 0; i < n; i++) { const x = (i + .3 + R() * .4) * w / n; s += i % 2 ? dot(x, h / 2 + (R() - .5) * 2, 1.4) : st(x, h / 2, Math.min(4.6, h / 2 - .6)); } return svgUrl(w, h, s); };
    const duskBand = (w, h) => svgUrl(w, h, dot(w * .3, h / 2, 1.3) + dot(w * .8, h / 2 - 1, 1));
    const starsA = dark ? band(118, 11, 3) : time === "dusk" ? duskBand(150, 11) : "none", starsB = dark ? band(94, 8, 3) : time === "dusk" ? duskBand(170, 8) : "none";
    const waves = svgUrl(180, 120, `<path d='M14,30 q6,-5 12,0 q6,5 12,0 M110,70 q6,-5 12,0 q6,5 12,0 M50,104 q6,-5 12,0 q6,5 12,0' fill='none' stroke='${wave}' stroke-width='2.4' stroke-linecap='round'/>`);
    // the grass strip's top edge: a soft wave with the house outline, the ground colour below it
    const edge = svgUrl(48, 14, `<path d='M0,7 q12,-6 24,0 t24,0 V14 H0Z' fill='${ground}'/><path d='M0,7 q12,-6 24,0 t24,0' fill='none' stroke='${INK}' stroke-width='2.5'/>`);
    const css = document.createElement("style"); css.id = "tw-frame";
    css.textContent = `:root{--tw-sky:${skyC};--tw-sea:${sea};--tw-ground:${ground};--tw-starsA:${starsA};--tw-starsB:${starsB};--tw-waves:${waves};--tw-edge:${edge}}`;
    document.head.appendChild(css);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", skyC);
  }
  try { frame(); } catch (e) { /* the page keeps its plain colours */ }

  // test: one building group's winter-night dressing on its own (the variants contact sheet uses it)
  function dress(b) { const n = lightWindows(b) || lightDoor(b); if (S.winter) { snowCap(b, 4.2); xmasLights(b); } else if (!n) xmasLights(b, true); return n; }
    // where this season's ground pieces stand ([name, x, y, size]), so the holiday's pieces keep off them
  function groundSpots(layout) { const T = window.TOWN_ART, L = T && T.LAYOUTS[layout]; if (!L) return []; const sp = (SPOTS[layout] || SPOTS.phone)(L); return (sp[season] || []).filter(([n]) => !(n === "snowman" && HOL.noChristmas)); }
  window.TOWN_SEASON = { state: S, hooks: { tree }, apply, dress, shoot, tint, eaves, groundSpots };
})();
