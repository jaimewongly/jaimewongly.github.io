/* Tide Pools art: the rock pools seen from above, the sky strip with the far sea, the rocks and their heights, the
 * shells, the crab, the currents, the little fish and the tide stick. Flat fills, one outline colour
 * (#7a4e32), round joins, no gradients. Everything is drawn in cell units (U = 100 a cell). */
(function () {
  "use strict";
  const U = 100, M = 16, SKY = 70;
  const O = "#7a4e32", CREAM = "#fffaf3";
  const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  // the sea, from a low tide (light) to a high one (deeper), in flat steps
  const SEA = ["#a8e0da", "#9bd9d6", "#8ed1d2", "#82c8ce", "#76bfca", "#6bb6c6"];
  const SEA_FAR = "#7cc3cc", RIPPLE = "#c9eee8", SAND = "#efd7a6", SAND_D = "#e0c088";
  const ROCK = { side: "#9c8b7b", top: ["#ab9a88", "#c6b8a4", "#e0d5c3"], spot: "#ab9b8a" };
  const HOME = { side: "#b58e5c", top: "#e8cb94", spot: "#d6b47a" };
  const NEXT = { side: "#8fb4b4", top: "#c2e2dc", spot: "#a9d2cc" };
  const SHELL = [
    { c: "#f7a9b8", d: "#e27f95" },   // a pink turban
    { c: "#f6b47e", d: "#df8d55" },   // an orange scallop
    { c: "#9fdccd", d: "#6dbca9" },   // a mint cone
    { c: "#f5d67a", d: "#d9b14c" },   // a yellow moon shell
  ];
  const CRAB = "#f27d55", CRAB_D = "#d95f3a";

  function rngOf(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  // a smooth closed blob through points around (0,0)
  function blob(r, n, rad, wob, sy = 1) {
    const pts = [];
    for (let k = 0; k < n; k++) { const a = (k / n) * Math.PI * 2 + r() * 0.2, rr = rad * (1 - wob / 2 + r() * wob); pts.push([Math.cos(a) * rr, Math.sin(a) * rr * sy]); }
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let d = "", m0 = mid(pts[n - 1], pts[0]);
    d += `M${m0[0].toFixed(1)} ${m0[1].toFixed(1)}`;
    for (let k = 0; k < n; k++) { const p = pts[k], m = mid(p, pts[(k + 1) % n]); d += `Q${p[0].toFixed(1)} ${p[1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`; }
    return d + "Z";
  }

  function geometry(p) {
    const W = p.w * U, H = p.h * U;
    return { W, H, vb: `${-M} ${-SKY - M + 6} ${W + 2 * M} ${H + SKY + 2 * M - 6}`, at: (i) => [(i % p.w) * U + U / 2, ((i / p.w) | 0) * U + U / 2] };
  }
  const seaColour = (f) => SEA[Math.max(0, Math.min(SEA.length - 1, Math.round(f * (SEA.length - 1))))];

  // the sky strip above the pools: the far sea, the sun and a little sailboat. mode "day" or "sunset" (flat bands)
  function sky(W, mode = "day") {
    const y0 = -SKY - 4, y1 = -12, set = mode === "sunset";
    let s = `<defs><clipPath id="tp-sky"><rect x="-10" y="${y0}" width="${W + 20}" height="${y1 - y0}" rx="18"/></clipPath></defs>`;
    s += `<g clip-path="url(#tp-sky)">`;
    if (set) s += `<rect x="-10" y="${y0}" width="${W + 20}" height="${y1 - y0}" fill="#f7c58e"/><rect x="-10" y="${y0 + 20}" width="${W + 20}" height="18" fill="#f9d79c"/>`;
    else s += `<rect x="-10" y="${y0}" width="${W + 20}" height="${y1 - y0}" fill="#d5edf3"/>`;
    s += `<g class="sky-sun">${sun(W - 70, set ? y1 - 16 : y0 + 26, set ? 1.15 : 0.8, set)}</g>`;
    s += `<rect x="-10" y="${y1 - 20}" width="${W + 20}" height="20" fill="${set ? "#e9a98e" : SEA_FAR}"/>`;
    s += `<path d="M-10 ${y1 - 20}H${W + 10}" ${st(3)} fill="none"/>`;
    if (set) for (let k = 0; k < 4; k++) s += `<path d="M${W - 92 + (k % 2) * 10} ${y1 - 15 + k * 4}h${44 - k * 8}" stroke="#ffe3a8" stroke-width="3" stroke-linecap="round"/>`;
    // a little sailboat on the far sea
    s += `<g transform="translate(${W * 0.22} ${y1 - 22})"><path d="M-16 0H16L11 7H-11Z" fill="${set ? "#c98f6a" : "#d99a6a"}" ${st(2.6)}/><path d="M0 -2V-30L15 -4Z" fill="${set ? "#f8e2c4" : CREAM}" ${st(2.6)}/><path d="M-2 -4V-24L-13 -4Z" fill="${set ? "#f3a0a0" : "#f6b6b6"}" ${st(2.6)}/></g>`;
    s += `</g><rect x="-10" y="${y0}" width="${W + 20}" height="${y1 - y0}" rx="18" fill="none" ${st(4.5)}/>`;
    return s;
  }
  function sun(x, y, k = 1, low = false) {
    return `<g transform="translate(${x} ${y}) scale(${k})"><circle r="17" fill="${low ? "#ff9f5e" : "#ffd45e"}" ${st(3)}/></g>`;
  }

  // the sea floor frame: a sandy rim, then the water (its colour shows the tide)
  function frame(W, H) {
    return `<rect x="-11" y="-11" width="${W + 22}" height="${H + 22}" rx="28" fill="${SAND}" ${st(4.5)}/>`;
  }
  function water(W, H, f, out = false) {
    return `<rect class="sea" x="-1" y="-1" width="${W + 2}" height="${H + 2}" rx="20" fill="${out ? SAND : seaColour(f)}"/>`;
  }
  // ripples in an open water cell (also the pools left when the tide goes out)
  function ripples(i, x, y) {
    const r = rngOf(i * 131 + 7);
    let s = "";
    for (let k = 0; k < 2; k++) { const dx = (r() - 0.5) * 50, dy = (r() - 0.5) * 50, w = 12 + r() * 8; s += `<path d="M${(x + dx - w).toFixed(0)} ${(y + dy).toFixed(0)}q${w / 2} -6 ${w} 0t${w} 0" fill="none" stroke="${RIPPLE}" stroke-width="3.5" stroke-linecap="round"/>`; }
    return s;
  }
  // a pool left behind when the tide goes out (the win)
  function pool(i) {
    const r = rngOf(i * 977 + 3);
    return `<path d="${blob(r, 9, 44, 0.16)}" fill="${SEA[1]}" stroke="${SAND_D}" stroke-width="5"/>`;
  }

  // a rock. state: "dry", "next" (goes under with the next step), "under". tall: 0..2 (how tall it is, for its top's tone)
  function rock(i, state, tall = 1, home = false) {
    const r = rngOf(i * 7919 + 11), rad = home ? 45 : 40;
    const top = blob(r, 9, rad, 0.18, 0.92), side = top;
    if (state === "under") {
      return `<g class="rk under"><path d="${top}" transform="translate(0 6) scale(0.94)" fill="#4d9bb0" opacity="0.3"/></g>`;
    }
    const C = home ? HOME : state === "next" ? NEXT : { side: ROCK.side, top: ROCK.top[tall], spot: ROCK.spot };
    let s = `<g class="rk ${state}"><path d="${side}" transform="translate(0 8)" fill="${C.side}" ${st(4)}/><path d="${top}" fill="${C.top}" ${st(4)}/>`;
    // a few spots and a seaweed tuft for texture (kept inside the top)
    for (let k = 0; k < 3; k++) { const a = r() * 6.28, d = 14 + r() * 14; s += `<ellipse cx="${(Math.cos(a) * d).toFixed(1)}" cy="${(Math.sin(a) * d * 0.85).toFixed(1)}" rx="${(4 + r() * 3).toFixed(1)}" ry="${(3 + r() * 2).toFixed(1)}" fill="${C.spot}"/>`; }
    if (!home && r() < 0.45 && state !== "next") {
      const a = r() < 0.5 ? 1 : -1;
      s += `<g transform="translate(${a * 26} 26)"><path d="M0 4C-2 -6 -8 -10 -6 -16M0 4C1 -6 4 -12 2 -20M0 4C3 -4 9 -7 9 -13" fill="none" stroke="${O}" stroke-width="6.5" stroke-linecap="round"/><path d="M0 4C-2 -6 -8 -10 -6 -16M0 4C1 -6 4 -12 2 -20M0 4C3 -4 9 -7 9 -13" fill="none" stroke="#6fae6a" stroke-width="3" stroke-linecap="round"/></g>`;
    }
    // awash: the water laps up over its foot (wavy lines across the bottom), going under with the next step
    if (state === "next") s += `<g class="awash"><path d="M-36 22q6 -6 12 0t12 0t12 0t12 0t12 0t12 0" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/><path d="M-36 22q6 -6 12 0t12 0t12 0t12 0t12 0t12 0" fill="none" stroke="#e8f8f5" stroke-width="3.6" stroke-linecap="round"/>` +
      `<path d="M-24 34q6 -6 12 0t12 0t12 0t12 0" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/><path d="M-24 34q6 -6 12 0t12 0t12 0t12 0" fill="none" stroke="#e8f8f5" stroke-width="3.6" stroke-linecap="round"/></g>`;
    return s + `</g>`;
  }
  // the height badge, a little pebble with the rock's number (top-left of its cell)
  function badge(h, state, home = false) {
    if (state === "under") return "";
    const fill = home ? "#ffe08a" : state === "next" ? "#d7f1f3" : CREAM, ink = state === "next" ? "#2f6f80" : "#5a3a26";
    return `<g class="badge" transform="translate(-27 -27)"><circle r="21" fill="${fill}" ${st(3.5)}/><text y="10.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="${h > 9 ? 26 : 30}" fill="${ink}">${h}</text></g>`;
  }
  // the home rock's starfish
  function starfish(x, y, k = 1) {
    let d = "";
    for (let j = 0; j < 5; j++) {
      const a = -Math.PI / 2 + j * Math.PI * 2 / 5, b = a + Math.PI / 5;
      d += `${j ? "L" : "M"}${(Math.cos(a) * 15).toFixed(1)} ${(Math.sin(a) * 15).toFixed(1)}L${(Math.cos(b) * 7).toFixed(1)} ${(Math.sin(b) * 7).toFixed(1)}`;
    }
    return `<g transform="translate(${x} ${y}) scale(${k})"><path d="${d}Z" fill="#f58f6e" ${st(3)}/><circle r="2.2" fill="#ffd0b8"/><circle cx="0" cy="-8" r="1.6" fill="#ffd0b8"/><circle cx="7.6" cy="-2.4" r="1.6" fill="#ffd0b8"/><circle cx="-7.6" cy="-2.4" r="1.6" fill="#ffd0b8"/></g>`;
  }

  // a shell on a rock. kind 0 turban, 1 scallop, 2 cone, 3 moon shell; drawn about 40 across around (0,0)
  function shell(kind, k = 1, dim = false) {
    const c = SHELL[kind % 4], op = dim ? ` opacity="0.45"` : "";
    let s;
    if (kind % 4 === 0) s = `<path d="M-17 8C-20 -6 -10 -18 3 -18C15 -18 20 -6 16 4C13 12 4 16 -4 16C-10 16 -15 13 -17 8Z" fill="${c.c}" ${st(3)}/><path d="M-6 10C-12 4 -8 -8 2 -8C10 -8 11 2 5 5C1 7 -2 3 1 0" fill="none" stroke="${c.d}" stroke-width="3" stroke-linecap="round"/><path d="M-17 8C-12 11 -6 11 -4 16" fill="none" ${st(3)}/>`;
    else if (kind % 4 === 1) s = `<path d="M0 16L-6 12H6Z" fill="${c.d}" ${st(3)}/><path d="M0 12C-12 12 -20 2 -19 -6C-18 -14 -10 -19 0 -19C10 -19 18 -14 19 -6C20 2 12 12 0 12Z" fill="${c.c}" ${st(3)}/><path d="M0 10V-17M-6 10L-12 -14M6 10L12 -14M-11 8L-17 -5M11 8L17 -5" stroke="${c.d}" stroke-width="2.6" stroke-linecap="round"/>`;
    else if (kind % 4 === 2) s = `<path d="M-6 17C-12 10 -10 -6 4 -20C8 -10 14 4 10 12C7 17 0 19 -6 17Z" fill="${c.c}" ${st(3)}/><path d="M-8 9C-2 10 4 8 9 4M-6 1C0 1 5 -2 9 -5M-2 -8C2 -9 5 -11 6 -13" fill="none" stroke="${c.d}" stroke-width="2.6" stroke-linecap="round"/>`;
    else s = `<circle r="17" fill="${c.c}" ${st(3)}/><path d="M2 12C-8 12 -12 4 -10 -3C-7 -11 4 -12 8 -6C12 0 7 6 2 5C-2 4 -3 0 0 -2" fill="none" stroke="${c.d}" stroke-width="3" stroke-linecap="round"/>`;
    return `<g transform="scale(${k})"${op}>${s}</g>`;
  }

  // the crab, facing us. look: -1 his everyday self (no shell), or a shell kind (0..3) he tries on in the win. mood: "", "happy", "wet"
  function crab(look = -1, mood = "") {
    const c = SHELL[(look < 0 ? 0 : look) % 4];
    let back = "";
    if (look === 1) back = `<path d="M0 6C-24 6 -36 -10 -34 -24C-32 -38 -18 -46 0 -46C18 -46 32 -38 34 -24C36 -10 24 6 0 6Z" fill="${c.c}" ${st(4)}/><path d="M0 2V-42M-11 2L-22 -36M11 2L22 -36M-21 -2L-31 -20M21 -2L31 -20" stroke="${c.d}" stroke-width="3.4" stroke-linecap="round"/>`;
    else if (look === 2) back = `<path d="M-26 4C-30 -14 -14 -36 6 -52C14 -36 30 -18 28 -2C26 6 10 10 -4 10C-14 10 -22 8 -26 4Z" fill="${c.c}" ${st(4)}/><path d="M-22 -6C-8 -4 10 -8 24 -14M-14 -20C-2 -20 10 -24 18 -30M-2 -34C4 -36 8 -38 10 -42" fill="none" stroke="${c.d}" stroke-width="3.4" stroke-linecap="round"/>`;
    else if (look === 3) back = `<circle cx="2" cy="-18" r="30" fill="${c.c}" ${st(4)}/><path d="M6 4C-12 4 -20 -8 -16 -22C-12 -36 6 -38 14 -28C20 -20 14 -10 6 -12C0 -13 -1 -20 4 -22" fill="none" stroke="${c.d}" stroke-width="3.6" stroke-linecap="round"/>`;
    else if (look === 0) back = `<path d="M-30 4C-36 -16 -22 -42 2 -44C24 -46 36 -28 32 -10C29 2 16 10 2 10C-12 10 -26 10 -30 4Z" fill="${c.c}" ${st(4)}/><path d="M-12 4C-22 -6 -16 -28 2 -28C16 -28 20 -14 12 -8C6 -4 0 -10 4 -14" fill="none" stroke="${c.d}" stroke-width="3.6" stroke-linecap="round"/>`;
    const eye = (x) => `<path d="M${x * 0.55} 0C${x * 0.6} -8 ${x} -12 ${x} -18" fill="none" stroke="${O}" stroke-width="7.5" stroke-linecap="round"/><path d="M${x * 0.55} 0C${x * 0.6} -8 ${x} -12 ${x} -18" fill="none" stroke="${CRAB}" stroke-width="3.6" stroke-linecap="round"/>` +
      `<ellipse cx="${x}" cy="-22" rx="7.5" ry="9" fill="${CREAM}" ${st(3)}/><ellipse cx="${x}" cy="-21.5" rx="4" ry="5.6" fill="#3a2418"/><circle cx="${x + 1.4}" cy="-24" r="1.5" fill="${CREAM}"/>`;
    const happy = mood === "happy";
    const mouth = happy ? `<path d="M-6 13Q0 20 6 13Z" fill="#b5473a" ${st(2.4)}/>` : `<path d="M-5 13Q0 17 5 13" fill="none" ${st(2.6)}/>`;
    // the claws: an arm from the body's side with a round elbow, then a pincer: a round palm, a fat thumb that hooks
    // over the top and a short inner finger, a narrow notch between their rounded tips. k = -1 left, 1 right (each
    // side drawn, never flipped). up: held a little higher (happy). All flat fills.
    const X = (k, n) => (k * n).toFixed(1);
    const CX = 30, cy = (up) => (up ? -3 : 3);
    const arm = (k, up) => {
      const y = cy(up), d = `M${X(k, 19)} 11L${X(k, 26)} ${y + 15}L${X(k, CX)} ${y + 6}`;
      return `<path d="${d}" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${CRAB}" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="${X(k, 26)}" cy="${y + 15}" r="4" fill="${CRAB}" ${st(2.8)}/>`;
    };
    const claw = (k, up) => {
      const x = (n) => X(k, n);
      const thumb = `<path d="M${x(9)} 0C${x(11)} -6 ${x(11)} -13 ${x(6)} -16C${x(3)} -18 ${x(-1)} -17 ${x(-2)} -15C${x(1)} -13 ${x(3)} -9 ${x(2)} -3Z" fill="${CRAB}" ${st(3)}/>`;
      const finger = `<path d="M${x(-8.5)} -1C${x(-9.5)} -6 ${x(-7.5)} -11 ${x(-4.5)} -12.5C${x(-2.5)} -10 ${x(-2.4)} -6 ${x(-1.5)} -3Z" fill="${CRAB}" ${st(3)}/>`;
      const palm = `<path d="M${x(-8)} 4C${x(-8)} -2 ${x(-4)} -5 ${x(1)} -5C${x(6)} -5 ${x(9)} -2 ${x(9)} 4C${x(9)} 9 ${x(5)} 12 ${x(0.5)} 12C${x(-4)} 12 ${x(-8)} 9 ${x(-8)} 4Z" fill="${CRAB}" ${st(3.2)}/>`;
      return `<g transform="translate(${X(k, CX)} ${cy(up)}) rotate(${k * 22}) scale(0.9)">${thumb}${finger}${palm}</g>`;
    };
    // the walking legs: two a side fanning out, each a thigh, a round knee and a shin down to a rounded foot
    const leg = (k, hx, hy, kx, ky, fx, fy) => {
      const d = `M${X(k, hx)} ${hy}L${X(k, kx)} ${ky}L${X(k, fx)} ${fy}`;
      return `<path d="${d}" fill="none" stroke="${O}" stroke-width="7.2" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${d}" fill="none" stroke="${CRAB}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<circle cx="${X(k, kx)}" cy="${ky}" r="3" fill="${CRAB}" ${st(2.4)}/>`;
    };
    const legs = [-1, 1].map((k) => leg(k, 17, 23, 29, 28, 33, 36) + leg(k, 10, 26, 19, 33, 20, 40)).join("");
    return `<g class="crab-art">${back}${legs}${arm(-1, happy)}${arm(1, happy)}` +
      `<path d="M-22 14C-22 0 -12 -4 0 -4C12 -4 22 0 22 14C22 24 12 28 0 28C-12 28 -22 24 -22 14Z" fill="${CRAB}" ${st(4)}/>` +
      `<g transform="translate(0 2)">${eye(-10)}${eye(10)}</g>` +
      `<ellipse cx="-13" cy="12" rx="4" ry="2.6" fill="#ffb0c0"/><ellipse cx="13" cy="12" rx="4" ry="2.6" fill="#ffb0c0"/>${mouth}` +
      `${claw(-1, happy)}${claw(1, happy)}` +
      (mood === "wet" ? `<path d="M26 -30c3 5 5 8 5 11a5 5 0 0 1 -10 0c0 -3 2 -6 5 -11Z" fill="#9fd6ec" ${st(2.4)}/>` : "") + `</g>`;
  }

  // a current in a water cell: a lighter channel with flowing streaks and a chevron, pointing d
  const ROT = { N: -90, E: 0, S: 90, W: 180 };
  function current(d, i = 0) {
    const r = rngOf(i * 53 + 1);
    let s = `<g transform="rotate(${ROT[d]})"><rect x="-44" y="-36" width="88" height="72" rx="30" fill="#bfeae4" stroke="#4f9fb0" stroke-width="3"/>`;
    [-20, 0, 20].forEach((y, k) => { s += `<path class="flow" d="M-38 ${y + (r() - 0.5) * 4}q10 -6 20 0t20 0t20 0" fill="none" stroke="#5fb3c4" stroke-width="4" stroke-linecap="round" stroke-dasharray="14 10" style="animation-delay:${(-k * 0.3).toFixed(1)}s"/>`; });
    s += `<path d="M6 -22L28 0L6 22" fill="none" stroke="${O}" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/><path d="M6 -22L28 0L6 22" fill="none" stroke="#ffd45e" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>`;
    return s + `</g>`;
  }

  // a little fish for the pools (scenery), facing right (dir 1) or left (-1): drawn that way, never flipped
  const FISH = [["#ffb25e", "#e88a35"], ["#8fc6f0", "#5d9fd6"], ["#f7a9b8", "#e27f95"], ["#f5d67a", "#d9b14c"]];
  function fish(v, dir = 1, k = 1) {
    const [c, d] = FISH[v % 4], x = (n) => n * dir;
    return `<g transform="scale(${k})"><path d="M${x(-12)} 0L${x(-22)} -8L${x(-20)} 0L${x(-22)} 8Z" fill="${d}" ${st(2.6)}/>` +
      `<path d="M${x(-14)} 0C${x(-10)} -9 ${x(4)} -11 ${x(12)} -4C${x(16)} -1 ${x(16)} 1 ${x(12)} 4C${x(4)} 11 ${x(-10)} 9 ${x(-14)} 0Z" fill="${c}" ${st(2.6)}/>` +
      `<path d="M${x(-2)} -7C${x(1)} -3 ${x(1)} 3 ${x(-2)} 7" fill="none" stroke="${d}" stroke-width="2.2" stroke-linecap="round"/><circle cx="${x(7)}" cy="-1.5" r="2" fill="#3a2418"/></g>`;
  }
  // a sparkle (four points)
  function sparkle(x, y, r = 8) {
    return `<path transform="translate(${x} ${y})" d="M0 ${-r}Q${r * 0.18} ${-r * 0.18} ${r} 0Q${r * 0.18} ${r * 0.18} 0 ${r}Q${-r * 0.18} ${r * 0.18} ${-r} 0Q${-r * 0.18} ${-r * 0.18} 0 ${-r}Z" fill="#fff1b8" stroke="${O}" stroke-width="2"/>`;
  }

  // the tide stick: a wooden post with notches and the water up it (T of top)
  function tideStick(T, top) {
    const f = Math.max(0, Math.min(1, T / Math.max(1, top))), y = 44 - f * 36;
    let s = `<svg viewBox="0 0 30 50" aria-hidden="true"><rect x="9" y="3" width="12" height="44" rx="4" fill="#d6a46a" ${st(2.4)}/>`;
    for (let k = 1; k < 5; k++) s += `<path d="M9 ${3 + k * 8.8}h5" ${st(2)}/>`;
    s += `<path d="M2 ${y}q3.5 -3 7 0t7 0t7 0t7 0V48H2Z" fill="#76c2cc" opacity="0.9" ${st(2.2)}/>`;
    return s + `</svg>`;
  }

  // the win card's picture: the crab in its best shell on its rock, the sun going down behind
  function thumb(look) {
    return `<svg viewBox="-80 -74 160 120" aria-hidden="true"><rect x="-76" y="-70" width="152" height="112" rx="20" fill="#f7c58e" ${st(3.5)}/>` +
      `<circle cx="34" cy="-12" r="20" fill="#ff9f5e" ${st(3)}/><path d="M-76 0H76V22Q76 42 56 42H-56Q-76 42 -76 22Z" fill="#e9a98e" ${st(3.5)}/>` +
      `<path d="M20 8h28M26 15h18" stroke="#ffe3a8" stroke-width="3" stroke-linecap="round"/>` +
      `<g transform="translate(-6 22)"><path d="M-44 6C-44 -6 -24 -12 0 -12C24 -12 44 -6 44 6C44 16 24 18 0 18C-24 18 -44 16 -44 6Z" fill="${HOME.top}" ${st(3.5)}/></g>` +
      `<g transform="translate(-6 10) scale(0.82)">${crab(look, "happy")}</g></svg>`;
  }
  // the header ornament: the crab (no shell) peeking over the plate's corner
  function ornament() {
    return `<svg viewBox="-40 -56 80 90" aria-hidden="true"><g class="orn-bob"><g transform="translate(0 3) scale(0.88)">${crab(-1, "")}</g></g></svg>`;
  }


  /* ---------- the beach round the board (glow-up G2, 2026-12-31): props on the sand, the sea's edge at the bottom ----------
     Each prop stands on its base point (0, 0) and rises to about y = -60 (scale it to fit). Flat fills, a light side
     (upper left) and a shade side, inner detail lines, a small flat shadow on the sand. */
  const SH = "#dcc49a";   // the flat shadow on dry sand
  const shadow = (rx, ry = 4, dx = 0) => `<ellipse cx="${dx}" cy="1" rx="${rx}" ry="${ry}" fill="${SH}"/>`;
  // a seaside bucket: a teal pail with a rolled rim, a handle, a starfish sticker with a chip out of it, shells peeking out
  function bucket() {
    let s = shadow(30, 5, 4);
    s += `<path d="M-18 -44C-24 -58 -10 -66 2 -66C14 -66 26 -58 20 -44" fill="none" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M-18 -44C-24 -58 -10 -66 2 -66C14 -66 26 -58 20 -44" fill="none" stroke="#ffd45e" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<path d="M-24 -42L-19 -2Q-18 2 -14 2H14Q18 2 19 -2L24 -42Z" fill="#5fb8bf" ${st(3)}/>`;
    s += `<path d="M-24 -42L-19 -2Q-18 2 -14 2H-8L-12 -42Z" fill="#8fd6d4"/><path d="M12 -42L9 2H14Q18 2 19 -2L24 -42Z" fill="#3f9aa3"/>`;
    s += `<path d="M-24 -42L-19 -2Q-18 2 -14 2H14Q18 2 19 -2L24 -42Z" fill="none" ${st(3)}/>`;
    s += `<path d="M-20.5 -12H20.5" stroke="#3f9aa3" stroke-width="1.6"/><path d="M-21.5 -20H21.5" stroke="#8fd6d4" stroke-width="1.6"/>`;
    // the shells peeking over the rim, then the rim itself (an open well you can see into)
    s += `<g transform="translate(-8 -47) rotate(-18) scale(0.42)">${shell(1)}</g><g transform="translate(9 -46) rotate(14) scale(0.36)">${shell(0)}</g>`;
    s += `<path d="M-27 -44Q-27 -48 -23 -48H23Q27 -48 27 -44Q27 -40 23 -40H-23Q-27 -40 -27 -44Z" fill="#8fd6d4" ${st(3)}/><path d="M-21 -44H21" stroke="#3f9aa3" stroke-width="2.2" stroke-linecap="round"/>`;
    s += `<circle cx="-22" cy="-44" r="2.6" fill="#ffd45e" ${st(1.8)}/><circle cx="22" cy="-44" r="2.6" fill="#ffd45e" ${st(1.8)}/>`;
    // the sticker
    s += `<g transform="translate(1 -22) scale(0.62)"><circle r="13" fill="${CREAM}" ${st(2.6)}/>${starfish(0, 0, 0.62).replace(/stroke-width="3"/, 'stroke-width="2.4"')}<path d="M9 -9l4 1l-1 4" fill="#5fb8bf" stroke="none"/></g>`;
    // a little sand stuck at the foot
    s += `<path d="M-17 -5q4 -3 8 0t8 0" fill="none" stroke="#e0c088" stroke-width="2.2" stroke-linecap="round"/>`;
    return s;
  }
  // a spade stuck in the sand at a lean: a wooden handle with a grip bar, a yellow blade, a pile of dug sand
  function spade() {
    let s = `<path d="M-20 0C-16 -9 -6 -12 2 -10C10 -8 18 -4 22 0Z" fill="#e8cf9c" ${st(2.6)}/><path d="M-10 -5q5 -3 10 -1" fill="none" stroke="#d4b47c" stroke-width="1.8" stroke-linecap="round"/>`;
    s += `<g transform="rotate(14)"><rect x="-3.2" y="-62" width="6.4" height="46" rx="3" fill="#d6a46a" ${st(2.6)}/><path d="M-1.2 -58V-20" stroke="#e8c48e" stroke-width="1.6" stroke-linecap="round"/><path d="M1.4 -50l0 6M1.4 -34l0 5" stroke="#b07f48" stroke-width="1.4" stroke-linecap="round"/>`;
    s += `<rect x="-10" y="-68" width="20" height="7" rx="3.5" fill="#f2c66d" ${st(2.6)}/>`;
    s += `<path d="M-11 -18H11L9 -6Q0 2 -9 -6Z" fill="#f2c66d" ${st(2.6)}/><path d="M-8 -16L-6.5 -7Q-3 -4 -1 -3.4V-16Z" fill="#f8dd93"/><path d="M5 -16V-5" stroke="#d9a73e" stroke-width="1.6" stroke-linecap="round"/></g>`;
    return s;
  }
  // a piece of driftwood: a silvery log with grain, a knot, a broken branch stub and a ribbon of seaweed over it
  function driftwood() {
    let s = shadow(54, 5, 2);
    s += `<path d="M-52 -14C-56 -20 -50 -26 -42 -24L28 -28C40 -30 50 -24 54 -16C56 -8 50 -2 40 -4L-40 -2C-50 -2 -54 -8 -52 -14Z" fill="#c9b49a" ${st(3)}/>`;
    s += `<path d="M-46 -20L30 -25C38 -26 46 -22 49 -18L-46 -15Z" fill="#e2d4bc"/><path d="M-44 -6L40 -8C46 -8 50 -10 52 -12C50 -6 46 -4 40 -4L-40 -2C-44 -2 -46 -4 -44 -6Z" fill="#a8927a"/>`;
    s += `<path d="M-52 -14C-56 -20 -50 -26 -42 -24L28 -28C40 -30 50 -24 54 -16C56 -8 50 -2 40 -4L-40 -2C-50 -2 -54 -8 -52 -14Z" fill="none" ${st(3)}/>`;
    // the end grain and rings, the grain lines and a knot
    s += `<ellipse cx="-46" cy="-13" rx="5" ry="9" fill="#e2d4bc" ${st(2.4)}/><ellipse cx="-46" cy="-13" rx="2.2" ry="4.6" fill="none" stroke="#b9a184" stroke-width="1.5"/>`;
    s += `<path d="M-34 -18C-16 -20 4 -22 22 -21M-30 -10C-10 -12 12 -12 34 -12" fill="none" stroke="#9c866e" stroke-width="1.6" stroke-linecap="round"/>`;
    s += `<ellipse cx="10" cy="-16" rx="6" ry="3.4" fill="#a8927a" ${st(2)}/><ellipse cx="10" cy="-16" rx="2.4" ry="1.3" fill="#8a745e"/>`;
    // the broken branch stub
    s += `<path d="M26 -27L34 -42L41 -40L35 -27" fill="#c9b49a" ${st(2.6)}/><path d="M34 -42l2 -4l2 3l3 -1" fill="none" ${st(2)}/>`;
    // the seaweed draped over it
    s += `<path d="M-14 -24C-12 -14 -18 -8 -14 0M-14 -24C-6 -20 -6 -10 -2 -2" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M-14 -24C-12 -14 -18 -8 -14 0M-14 -24C-6 -20 -6 -10 -2 -2" fill="none" stroke="#6fae6a" stroke-width="2.6" stroke-linecap="round"/>`;
    return s;
  }
  // a pair of shore rocks: a big one and a little one, a light top, a shade side, barnacles and a tuft of weed
  function shoreRocks() {
    let s = shadow(40, 5, 2);
    s += `<path d="M-34 0C-38 -16 -28 -34 -10 -36C8 -38 22 -26 22 -12C22 -4 18 0 12 0Z" fill="#a8998a" ${st(3)}/>`;
    s += `<path d="M-30 -10C-30 -24 -20 -32 -8 -32C2 -32 10 -28 14 -22C4 -26 -8 -24 -16 -16C-20 -12 -24 -10 -30 -10Z" fill="#c6b8a4"/><path d="M6 -4C14 -6 18 -12 18 -18C22 -10 18 -2 12 0Z" fill="#8a7c6e"/>`;
    s += `<path d="M-34 0C-38 -16 -28 -34 -10 -36C8 -38 22 -26 22 -12C22 -4 18 0 12 0Z" fill="none" ${st(3)}/>`;
    s += `<path d="M-20 -6C-12 -8 -4 -8 4 -6" fill="none" stroke="#8a7c6e" stroke-width="1.6" stroke-linecap="round"/>`;
    for (const [x, y] of [[-4, -24], [2, -20], [-9, -19]]) s += `<circle cx="${x}" cy="${y}" r="2.4" fill="#e9e1d2" stroke="#8a7c6e" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="0.8" fill="#8a7c6e"/>`;
    s += `<path d="M16 0C20 -12 34 -16 40 -6C42 -2 40 0 38 0Z" fill="#b8a998" ${st(3)}/><path d="M22 -6C26 -11 32 -12 36 -9" fill="none" stroke="#d6cab8" stroke-width="2" stroke-linecap="round"/>`;
    s += `<g transform="translate(-28 0)"><path d="M0 0C-2 -8 -6 -12 -4 -18M0 0C1 -8 4 -12 3 -20M0 0C3 -5 8 -8 8 -13" fill="none" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M0 0C-2 -8 -6 -12 -4 -18M0 0C1 -8 4 -12 3 -20M0 0C3 -5 8 -8 8 -13" fill="none" stroke="#6fae6a" stroke-width="2.4" stroke-linecap="round"/></g>`;
    return s;
  }
  // a shell or a starfish lying on the sand, with its own little shadow
  function sandShell(kind, k = 0.5) {
    return `<ellipse cx="0" cy="${(9 * k / 0.5).toFixed(1)}" rx="${(18 * k / 0.5).toFixed(1)}" ry="3" fill="${SH}"/><g transform="scale(${k})">${shell(kind)}</g>`;
  }
  // the sea's edge: wet sand, then the water with a scalloped line of foam, from y to the bottom of a w-wide page
  function seaEdge(w, y, h, r) {
    const step = 34, amp = 7;
    let foam = `M-10 ${y + 14}`, wet = `M-10 ${y}`;
    for (let x = -10; x < w + step; x += step) {
      const j = (r() - 0.5) * 6;
      wet += `Q${x + step / 2} ${y - 8 + j} ${x + step} ${y}`;
      foam += `Q${x + step / 2} ${y + 14 + amp + j} ${x + step} ${y + 14}`;
    }
    let s = `<path d="${wet}V${h + 10}H-10Z" fill="#e6cc98"/>`;
    s += `<path d="${foam}V${h + 10}H-10Z" fill="#8fd2cf"/>`;
    s += `<path d="${foam}" fill="none" stroke="${CREAM}" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="${foam}" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round" transform="translate(0 4)"/>`;
    // a second, deeper band of sea and a few glints on the water
    let deep = `M-10 ${y + 44}`;
    for (let x = -10; x < w + step * 2; x += step * 2) deep += `q${step / 2} -8 ${step} 0t${step} 0`;
    s += `<path d="${deep}V${h + 10}H-10Z" fill="#76c2c8"/>`;
    for (let k = 0; k < Math.ceil(w / 70); k++) { const gx = r() * w, gy = y + 30 + r() * Math.max(10, h - y - 40); s += `<path d="M${gx.toFixed(0)} ${gy.toFixed(0)}q6 -4 12 0" fill="none" stroke="#c9eee8" stroke-width="3" stroke-linecap="round"/>`; }
    return s;
  }

  window.ART = { U, M, SKY, O, SEA, SAND, rngOf, blob, geometry, seaColour, sky, sun, frame, water, ripples, pool, rock, badge, starfish, shell, crab, current, fish, sparkle, tideStick, thumb, ornament, SHELL, bucket, spade, driftwood, shoreRocks, sandShell, seaEdge };
})();
