// Noon & Moon: the scene behind the game (glow-up 9, 2026-12-29). Day on the left, night on the right, meeting along
// a soft wavy dusk line: a patterned apricot day sky (little suns and clouds) and a patterned navy night sky (stars and
// dots), a big sun and a crescent peeking out beside the board, and hills along the bottom with a cottage, trees, a
// sundial, a snail, an observatory, a pine and fireflies. Flat fills, one outline. Drawn to the window's own size (no
// stretching), and redrawn when the window or the board changes size. Still for reduced motion (style.css).
(() => {
  "use strict";
  const O = "#7a4e32";
  const host = document.querySelector(".nm-scene");
  if (!host) return;
  const T = window.HOUSE_TREES;
  const r1 = v => Math.round(v * 10) / 10;

  // the sky patterns: one tile each, drawn in user space so they never stretch
  const DAY = "#ffcb8e", NIGHT = "#3a4682";
  const sunMotif = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="4.4" fill="#f9ab62"/>` +
    [0, 45, 90, 135, 180, 225, 270, 315].map(a => `<rect x="-0.9" y="-8.2" width="1.8" height="2.6" rx=".9" fill="#f9ab62" transform="rotate(${a})"/>`).join("") + `</g>`;
  const puff = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M-10 4 C-14 4 -14 -2 -9 -2 C-9 -7 -2 -9 1 -5 C3 -9 10 -8 10 -3 C14 -3 14 4 10 4 Z" fill="#ffe8c8"/>`;
  const spark = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -6Q.9 -.9 6 0Q.9 .9 0 6Q-.9 .9 -6 0Q-.9 -.9 0 -6Z" fill="${c}"/>`;
  const dayTile = `<pattern id="nmDayP" width="96" height="96" patternUnits="userSpaceOnUse"><rect width="96" height="96" fill="${DAY}"/>` +
    sunMotif(20, 22, 1.15) + sunMotif(68, 70, .9) + puff(70, 22, 1.15) + puff(22, 74, .95) + `<circle cx="46" cy="46" r="2" fill="#f9ab62"/><circle cx="90" cy="46" r="1.6" fill="#ffe8c8"/></pattern>`;
  const nightTile = `<pattern id="nmNightP" width="96" height="96" patternUnits="userSpaceOnUse"><rect width="96" height="96" fill="${NIGHT}"/>` +
    spark(22, 20, 1, "#f3e3a2") + spark(70, 66, .8, "#f3e3a2") + spark(76, 18, .5, "#c9ccf2") + spark(20, 72, .55, "#c9ccf2") +
    `<circle cx="48" cy="44" r="1.6" fill="#8f98d8"/><circle cx="92" cy="40" r="1.3" fill="#8f98d8"/><circle cx="46" cy="90" r="1.3" fill="#8f98d8"/>` +
    `<path transform="translate(50 18) scale(.36)" d="M26.68 4.37 A17 17 0 1 0 34.36 29.10 A13 13 0 0 1 26.68 4.37Z" fill="#8f98d8"/></pattern>`;

  // the big sun and crescent, drawn like the game's own pieces (index.html had these; art.js draws the board pieces)
  const SUN = `<path d="M16.67 10.57 L18.78 2.64 Q20.00 0.40 21.22 2.64 L23.33 10.57ZM24.31 10.98 L31.41 6.87 Q33.86 6.14 33.13 8.59 L29.02 15.69ZM29.43 16.67 L37.36 18.78 Q39.60 20.00 37.36 21.22 L29.43 23.33ZM29.02 24.31 L33.13 31.41 Q33.86 33.86 31.41 33.13 L24.31 29.02ZM23.33 29.43 L21.22 37.36 Q20.00 39.60 18.78 37.36 L16.67 29.43ZM15.69 29.02 L8.59 33.13 Q6.14 33.86 6.87 31.41 L10.98 24.31ZM10.57 23.33 L2.64 21.22 Q0.40 20.00 2.64 18.78 L10.57 16.67ZM10.98 15.69 L6.87 8.59 Q6.14 6.14 8.59 6.87 L15.69 10.98Z" fill="#ffa94d" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="20" cy="20" r="12" fill="#ffd45e" stroke="${O}" stroke-width="1.3"/><path d="M13.6 14.4 Q15.4 12.4 17.6 12.6" fill="none" stroke="#fff0b8" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="#ffb0c0"/><ellipse cx="16.3" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><ellipse cx="23.7" cy="19.34" rx="1.38" ry="2.68" fill="${O}"/><path d="M18 22.8 Q20 25 22 22.8" fill="none" stroke="${O}" stroke-width=".95" stroke-linecap="round"/>`;
  const MOON = `<path d="M26.68 4.37 A17 17 0 1 0 34.36 29.10 A13 13 0 0 1 26.68 4.37Z" fill="#e6e2ff" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/><path d="M8.5 12 Q6 17 7 22" fill="none" stroke="#fbf8ff" stroke-width="1.3" stroke-linecap="round"/><ellipse cx="6.6" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><ellipse cx="16.3" cy="24.4" rx="2.1" ry="1.4" fill="#ffb0c0"/><path d="M6.9 20.6 Q8.5 22.6 10.1 20.6 M12.8 20.6 Q14.4 22.6 16 20.6 M10.6 24.2 Q11.45 25.2 12.3 24.2" fill="none" stroke="${O}" stroke-width=".95" stroke-linecap="round"/>`;
  // a cloud: one bumpy shape with a flat bottom (Wobble Rock's)
  const cloud = (x, y, s) => `<path transform="translate(${r1(x)} ${r1(y)}) scale(${s})" d="M12 42 C2 42 2 28 14 28 C14 14 34 10 42 20 C48 8 72 8 76 22 C90 16 104 26 98 36 C112 36 112 42 104 42 Z" fill="#fff4e4" stroke="${O}" stroke-width="${r1(2.2 / s)}" stroke-linejoin="round"/>`;

  // little buildings and critters on the hills, each standing on its base point (0, 0), about 40 units tall at scale 1
  const g = (x, y, s, body) => `<g transform="translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})" stroke="${O}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">${body}</g>`;
  const COTTAGE = `<path d="M-19 0 V-26 H19 V0 Z" fill="#fff0da"/><path d="M-24 -24 L0 -44 L24 -24 Z" fill="#e98a6a"/><path d="M-14 -31 L0 -42" fill="none" stroke="#f4b196" stroke-width="2"/>` +
    `<rect x="9" y="-49" width="6" height="12" fill="#c98a52"/><path d="M-5 0 V-14 H5 V0" fill="#c98a52"/><rect x="8" y="-19" width="7" height="7" fill="#ffd45e"/><rect x="-15" y="-19" width="7" height="7" fill="#ffd45e"/>`;
  const DIAL = `<path d="M-6 0 V-14 H6 V0 Z" fill="#e8dccb"/><path d="M-11 0 H11" fill="none"/><ellipse cx="0" cy="-15" rx="14" ry="4.4" fill="#ffe08a"/><path d="M0 -15 L-4 -25 L1 -16" fill="#c98a52"/>`;
  const OBS = `<path d="M-19 0 V-26 H19 V0 Z" fill="#d8d6f2"/><path d="M-21 -26 A21 21 0 0 1 21 -26 Z" fill="#b9b7ef"/><path d="M-2 -46 V-26 H5 V-45" fill="#8f8ce0"/>` +
    `<path d="M2 -36 L16 -50 L20 -46 L6 -32 Z" fill="#fff4e4"/><path d="M-5 0 V-13 H5 V0" fill="#c98a52"/><rect x="-15" y="-20" width="7" height="7" fill="#ffd45e"/>`;
  const SNAIL = `<path d="M-13 0 C-13 -4 -10 -5 -6 -5 H8 C11 -5 13 -8 13 -12 C13 -15 15 -16 16 -14 C17 -10 15 -3 11 0 Z" fill="#f6d79e"/>` +
    `<circle cx="-1" cy="-11" r="8.5" fill="#e3a06a"/><path d="M-1 -11 m-4 0 a4 4 0 1 1 4 4 a2 2 0 1 1 -1.8 -2.6" fill="none" stroke-width="1.8"/>` +
    `<path d="M13 -14 L11 -20 M15 -14 L16 -20" fill="none" stroke-width="1.6"/><circle cx="11" cy="-20.5" r="1.4" fill="${O}" stroke="none"/><circle cx="16" cy="-20.5" r="1.4" fill="${O}" stroke="none"/>`;
  const FLY = (d) => `<g class="nm-fly" style="--d:${d}s"><ellipse cx="0" cy="0" rx="3.4" ry="4.4" fill="#ffe36e" stroke-width="1.6"/><path d="M-3 -3 C-8 -8 -8 -2 -3 -1 Z M3 -3 C8 -8 8 -2 3 -1 Z" fill="#e6ecff" stroke-width="1.3"/><path d="M-3 -5.5 H3" fill="none" stroke-width="1.6"/></g>`;
  const FLOWER = (c) => `<path d="M0 0 V-8" fill="none" stroke-width="1.6"/>` + [0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-3.4" r="2.6" fill="${c}" stroke-width="1.3" transform="translate(0 -9) rotate(${a})"/>`).join("") + `<circle cx="0" cy="-9" r="1.9" fill="#ffd45e" stroke-width="1.2"/>`;

  function draw() {
    const W = Math.max(1, innerWidth), H = Math.max(1, innerHeight);
    const board = document.getElementById("board");
    const br = board && board.getBoundingClientRect();
    const tablet = W >= 700 && H >= 700, short = H < 500;
    const k = tablet ? 1.6 : short ? .8 : 1;
    // the dusk line: a soft wave down the middle
    // a tablet held sideways puts the board on the right: then the dusk line runs down the board's middle
    const wide = !!(br && br.width > 0 && br.left > W * .35);
    const mid = wide ? br.left + br.width / 2 : W / 2, amp = Math.min(16, W * .03), wl = 150;
    const wave = (dx) => { let d = `M${r1(mid + dx)} -10`; for (let y = 0; y <= H + 20; y += 20) d += ` L${r1(mid + dx + amp * Math.sin(y / wl * Math.PI))} ${y}`; return d; };
    const dayPath = wave(0) + ` L-10 ${H + 20} L-10 -10 Z`;
    let s = `<svg class="nm-sky" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><defs>` +
      `<clipPath id="nmDayC"><path d="${dayPath}"/></clipPath><clipPath id="nmNightC"><path d="${wave(0)} L${W + 10} ${H + 20} L${W + 10} -10 Z"/></clipPath></defs>` +
      // glow-up 10 (2026-12-31): a real noon sky (deep blue overhead, paling to a warm glow at the hills) and a real
      // night (inky indigo overhead to violet), the old little-sun / star wallpaper retired; a sunset band along the seam
      `<linearGradient id="nmDayG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fb0ec"/><stop offset=".55" stop-color="#9ed7f6"/><stop offset="1" stop-color="#ffe2a8"/></linearGradient>` +
      `<linearGradient id="nmNightG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#151a4a"/><stop offset=".55" stop-color="#2c3479"/><stop offset="1" stop-color="#5d4f9e"/></linearGradient>` +
      `<rect width="${W}" height="${H}" fill="url(#nmNightG)"/><path d="${dayPath}" fill="url(#nmDayG)"/>` +
      `<path d="${wave(0)}" fill="none" stroke="#ff9f8a" stroke-width="26" opacity=".45"/><path d="${wave(0)}" fill="none" stroke="#ffbf8e" stroke-width="12" opacity=".9"/><path d="${wave(0)}" fill="none" stroke="#fff0c4" stroke-width="4"/>`;
    // the night's own stars: many small ones, scattered by a fixed seed so the sky is the same every visit
    { let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const cnt = Math.round(W * H / 1500); let ds = "";
      for (let i = 0; i < cnt; i++) {
        const x = rnd() * W, y = rnd() * H, r = .9 + rnd() * 1.5, c = ["#ffffff", "#fff2bd", "#c9ccf2"][i % 3];
        ds += `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${c}"${i % 4 ? "" : ` class="nm-tw" style="--d:${r1(rnd() * 3)}s"`}/>`;
      }
      s += `<g clip-path="url(#nmNightC)">${ds}</g>`;
    }
    // a few larger twinkling stars and clouds in the open sky
    const stars = [[.66, .06, 9], [.9, .14, 7], [.78, .27, 6], [.95, .42, 8], [.7, .5, 5], [.86, .62, 6]];
    s += stars.map(([x, y, r], i) => `<g class="nm-tw" style="--d:${(i * .55).toFixed(2)}s" transform="translate(${r1(W * x)} ${r1(H * y)})">${spark(0, 0, r * k / 6, "#fff2bd")}</g>`).join("");
    s += wide ? cloud(W * .04, H * .1, .5 * k) + cloud(W * .3, H * .05, .4 * k) + cloud(W * .02, H * .58, .42 * k)
      : (tablet ? cloud(W * .03, H * .1, .5 * k) + cloud(W * .1, H * .5, .4 * k) : cloud(-8, H * .03, .3) + cloud(W * .02, H * .57, .3));
    if (!wide && br && br.width > 0) {
      const st0 = document.querySelector(".status"), sb0 = st0 ? st0.getBoundingClientRect().bottom : 0;
      const archTop = br.top - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--arch")) || 0);
      if (archTop - sb0 > 26) s += cloud(W * .38, sb0 + (archTop - sb0) / 2 - 8, Math.min(.34, (archTop - sb0 - 10) / 46) * k);
      const tb = document.getElementById("sizes"), tr = tb && tb.firstElementChild && tb.firstElementChild.getBoundingClientRect();
      if (tr && tr.left > 52) s += cloud(4, tr.top - 22, Math.min(.36, (tr.left - 12) / 110));
    }
    // the big sun and the crescent peek out beside the board's top corners (on a tablet, in the open space either side)
    if (br && br.width > 0) {
      const side = br.left;
      let sz, sy;
      const hf = document.querySelector(".hf"), ht = hf ? hf.getBoundingClientRect().top : 0;
      if (wide && ht > 160) { sz = Math.min(150, ht * .62); }
      else if (side > 170) { sz = Math.min(170, side * .7); sy = br.top + br.height * .18; }
      else { sz = tablet ? 120 : short ? 58 : 84; sy = br.top - sz * .55; }
      if (!(side > 170) && !wide) { const st1 = document.querySelector(".status"), sb1 = st1 ? st1.getBoundingClientRect().bottom : 0; sz = Math.min(sz, (br.top - sb1) * 1.05); sy = br.top - sz * .55; }
      // too little room above the board (a small phone): leave them out rather than show slivers
      if (sz >= 46) {
      let sx = side > 170 ? side / 2 : Math.max(sz * .5 + 2, br.left + sz * .36), mx = side > 170 ? W - side / 2 : Math.min(W - sz * .41 - 2, br.right - sz * .3);
      // never over the timer row: on a short phone the sun and moon slide down beside the board's top instead
      const st = document.querySelector(".status"), sb = st ? st.getBoundingClientRect().bottom : 0;
      if (!(side > 170) && !wide) sy = Math.max(sy, sb + sz * .42);
      // a phone held sideways: smaller, and always up in the sky (the board there runs taller than the window)
      if (short && side > 170) { sz = Math.min(sz, 96); sy = Math.min(sy, H * .5 - sz * .2); }
      let my = sy;
      if (wide && ht > 160) { sx = br.left * .5; sy = ht * .5; mx = br.right - 120 * .12; my = br.top - 120 * .55; }
      const msz = wide && ht > 160 ? 100 : sz * .82;
      s += `<g class="nm-bob" transform="translate(${r1(sx - sz / 2)} ${r1(sy - sz / 2)}) scale(${r1(sz / 40 * 100) / 100})">${SUN}</g>`;
      s += `<g class="nm-doze" transform="translate(${r1(mx - msz * .5)} ${r1(my - msz * .5)}) scale(${r1(msz / 40 * 100) / 100})">${MOON}</g>`;
    }
    }
    // the hills: two bands, day colours on the left of the dusk line and night colours on the right
    // on a phone the hills start just under the board's sill, so the little things on them show above the buttons
    let G = tablet ? Math.min(300, H * .28) : short ? 90 : Math.min(200, H * .24);
    if (br && br.width > 0 && !wide && !short) G = Math.max(90, Math.min(tablet ? 320 : 260, H - br.bottom - 2));
    const ctl = document.querySelector(".controls"), cr = ctl && ctl.getBoundingClientRect();
    const phone = !!(br && br.width > 0 && !wide && !short && !tablet && cr && cr.top - br.bottom > 24);
    if (phone) G = H - (cr.top - 6);
    const y0 = H - G, A = phone ? 34 : G;
    // each hill is two cubic curves; P(x) finds the hill's top at x on them, so things stand right on the line
    const nearY = phone ? y0 + 30 : y0 + G * (tablet ? .42 : .3);
    const farS = [[-10, y0 + A * .18], [W * .18, y0 - A * .02], [W * .36, y0 + A * .06], [W * .5, y0 + A * .2], [W * .64, y0 + A * .32], [W * .8, y0 - A * .02], [W + 10, y0 + A * .1]];
    const nearS = [[-10, nearY], [W * .2, nearY - A * .16], [W * .4, nearY - A * .04], [W * .55, nearY + A * .06], [W * .7, nearY + A * .14], [W * .86, nearY - A * .14], [W + 10, nearY - A * .04]];
    const pathOf = P => `M${r1(P[0][0])} ${r1(P[0][1])} C${P.slice(1, 4).map(q => r1(q[0]) + " " + r1(q[1])).join(" ")} C${P.slice(4, 7).map(q => r1(q[0]) + " " + r1(q[1])).join(" ")} V${H + 10} H-10 Z`;
    const at = (P, x) => {
      const seg = x <= P[3][0] ? P.slice(0, 4) : P.slice(3, 7);
      const bz = (t, i) => { const u = 1 - t; return u * u * u * seg[0][i] + 3 * u * u * t * seg[1][i] + 3 * u * t * t * seg[2][i] + t * t * t * seg[3][i]; };
      let lo = 0, hi = 1; for (let n = 0; n < 30; n++) { const m = (lo + hi) / 2; if (bz(m, 0) < x) lo = m; else hi = m; }
      return bz(lo, 1);
    };
    const far = pathOf(farS), near = pathOf(nearS);
    const hill = (d, day, night) => `<path d="${d}" fill="${day}" clip-path="url(#nmDayC)"/><path d="${d}" fill="${night}" clip-path="url(#nmNightC)"/><path d="${d}" fill="none" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    const farTop = x => at(farS, x), nearTop = x => at(nearS, x);
    s += hill(far, "#b5dc8c", "#4f6f9c");
    const ks = k * (W < 360 ? .85 : 1) * (phone ? .72 : 1);
    // far hill: a cottage on the day side, the observatory on the night side, with trees
    if (T) {
      s += T.svg("oak", W * .27, farTop(W * .27) + 3, .9 * ks, .1) + T.svg("pine", W * .74, farTop(W * .74) + 3, .85 * ks, .3);
    }
    // a small phone's board covers the far hill's ends: the cottage and observatory only where they show
    if (W >= 360) s += g(W * .1, farTop(W * .1) + 6, .82 * ks, COTTAGE) + g(W * .9, farTop(W * .9) + 6, .82 * ks, OBS);
    // glow-up 10: house props on the far hill: two sunflowers by day, a lit hurricane lantern by night
    if (window.HOUSE_PROPS) {
      const P = window.HOUSE_PROPS, z = 34 * ks;
      s += P.svg("sunflower", { x: W * .43, y: farTop(W * .43) + 4, size: z }) + P.svg("sunflower", { x: W * .47, y: farTop(W * .47) + 4, size: z * .8 });
      s += P.svg("lantern", { x: W * .82, y: farTop(W * .82) + 4, size: z * .8, variant: 1 });
    }
    if (!phone) s += hill(near, "#93ca72", "#3f5d88");
    const nearTop2 = nearTop;
    { const nearTop = phone ? farTop : nearTop2; const G2 = phone ? 60 : G;
    // near hill: apple tree, sundial, flowers and a snail by day; a pine and fireflies by night
    if (T) s += T.svg("apple", W * .06, nearTop(W * .06) + 4, 1.05 * ks, .6) + T.svg("pine", W * .96, nearTop(W * .96) + 4, 1.1 * ks, .7) + T.svg("shrub", W * .6, nearTop(W * .6) + 4, .9 * ks, .2);
    s += g(W * .38, nearTop(W * .38) + 4, .75 * ks, DIAL) + g(W * .2, nearTop(W * .2) + 5, .8 * ks, SNAIL);
    s += [[.3, "#ff9fb2"], [.44, "#fff2bd"], [.15, "#c9c8f6"]].map(([x, c]) => g(W * x, nearTop(W * x) + 5, .8 * ks, FLOWER(c))).join("");
    s += [[.64, -.5, 0], [.8, -.9, 1.1], [.72, -1.4, 2.0], [.88, -.3, .6], [.58, -1.1, 1.6]].map(([x, h, d]) => g(W * x, nearTop(W * x) + G2 * .22 * h, .9 * ks, FLY(d))).join(""); }
    host.innerHTML = s + `</svg>`;
  }
  let raf = 0;
  const again = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); };
  addEventListener("resize", again);
  addEventListener("load", again);
  // a short screen scrolls the page (html.nm-tall): keep the sun and moon beside the board
  addEventListener("scroll", () => { if (document.documentElement.classList.contains("nm-tall")) again(); }, { passive: true });
  const b = document.getElementById("board");
  if (b && window.ResizeObserver) new ResizeObserver(again).observe(b);
  draw();
})();
