/* Just a Splash art: the tea shop in its theme (see THEMES: the wall, the arched window onto the street, shelves of china from the house
 * props, a string of lights), the counter with its brass tea urn and the enamel sink, the glass jugs (a jar, a milk
 * bottle, a mug, a teapot, a jug and a tall pitcher), the drinks, the streams, the friend's cup and the order bubble.
 * Flat fills, one outline colour (#7a4e32), round joins, no gradients. Board units: 600 across. */
(function () {
  "use strict";
  const O = "#7a4e32", CREAM = "#fffaf3";
  const f1 = (n) => Math.round(n * 10) / 10;
  const st = (w = 4) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const GLASS = "#e4eeea", GLASS_RIM = "#c4d6d2", GLEAM = "#f8fbf6";   // clear glass: a faint cream, so an empty jug looks empty

  // the drinks: body colour, the lighter surface, a darker tone, hot ones steam
  const DRINK = {
    tea:       { c: "#c8742c", top: "#e09a52", d: "#a65c1f", hot: true,  name: "tea", one: "cup of tea" },
    chocolate: { c: "#8b5633", top: "#b07a52", d: "#6e4126", hot: true,  name: "hot chocolate", one: "cup of hot chocolate" },
    lemonade:  { c: "#f2cb3f", top: "#f8e283", d: "#d9ac25", hot: false, name: "lemonade", one: "cup of lemonade", fizz: true },
    pinkmilk:  { c: "#f09bb0", top: "#f8c3d0", d: "#dc7b94", hot: false, name: "strawberry milk", one: "cup of strawberry milk" },
    mint:      { c: "#7fbb6a", top: "#a8d494", d: "#5f9a4c", hot: true,  name: "mint tea", one: "cup of mint tea" },
    milk:      { c: "#fbf1de", top: "#fffaf0", d: "#e6d4b4", hot: false, name: "milk", one: "cup of milk" },
  };

  function rngOf(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // a smooth open curve through points (Catmull-Rom as cubic Beziers), continuing a path
  function through(pts) {
    let d = "";
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6], c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += `C${f1(c1[0])} ${f1(c1[1])} ${f1(c2[0])} ${f1(c2[1])} ${f1(p2[0])} ${f1(p2[1])}`;
    }
    return d;
  }
  // a symmetric outline from a profile: [[y, half width], ...] from the base (y 0) up
  function profile(prof) {
    const right = prof.map(([y, w]) => [w, y]), left = prof.slice().reverse().map(([y, w]) => [-w, y]);
    return `M${f1(right[0][0])} ${f1(right[0][1])}` + through(right) + `L${f1(left[0][0])} ${f1(left[0][1])}` + through(left) + "Z";
  }
  const inset = (prof, k, top, bot) => {
    const T = -prof[prof.length - 1][0];
    return prof.map(([y, w]) => [f1(-bot + (y / T) * (T - bot - top)), Math.max(4, w - k)]);
  };

  /* ---------- the jugs ----------
   * Each is drawn standing on its base point (0, 0), rising up (negative y). The parts:
   *   back:  the glass, behind the drink;  cav: the inside the drink fills (a path, for the clip);  front: outline and details
   *   yb, yt: where the drink sits when empty and when full (the level moves in a straight line between them)
   *   lip: where it pours from (every jug pours to its right: spouts and rims face right)
   *   T: the height of the whole thing; w: its half width (for spacing and hit areas) */
  const cavH = (cap) => 30 + cap * 15;
  // every kind's half width grows with its size too (a bigger number always looks like a bigger jug)
  const wOf = (cap, k) => (40 + cap * 2) * k;
  function gleam(x, y1, y2) { return `<path d="M${f1(x)} ${f1(y1)}V${f1(y2)}" stroke="${GLEAM}" stroke-width="5" stroke-linecap="round"/>`; }
  function handleL(x1, y1, x2, y2, out) {
    const d = `M${f1(x1)} ${f1(y1)}C${f1(x1 - out)} ${f1(y1 - 4)} ${f1(x2 - out)} ${f1(y2 + 4)} ${f1(x2)} ${f1(y2)}`;
    return `<path d="${d}" fill="none" stroke="${O}" stroke-width="15" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GLASS_RIM}" stroke-width="7.5" stroke-linecap="round"/>`;
  }
  const KINDS = {
    jar(cap) {
      const H = cavH(cap), w = wOf(cap, 1.08), T = H + 16;
      const prof = [[0, w - 12], [-4, w - 3], [-14, w], [-(T - 10), w], [-T, w - 5]];
      const cp = inset(prof, 6, 4, 6);
      const band = `<rect x="${f1(-w + 3)}" y="${f1(-T - 14)}" width="${f1(2 * w - 6)}" height="18" rx="4" fill="#c9d3d6" ${st(4)}/>` +
        `<path d="M${f1(-w + 8)} ${f1(-T - 8)}H${f1(w - 8)}M${f1(-w + 8)} ${f1(-T - 2)}H${f1(w - 8)}" stroke="#9eacb0" stroke-width="2.5" stroke-linecap="round"/>`;
      return { T: T + 14, w, prof, cp, yb: -6, yt: -(T - 2), lip: [w - 4, -T - 14],
        extra: band + gleam(-w + 13, -T + 22, -22) + gleam(w - 14, -T + 18, -T + 34), name: "jar" };
    },
    bottle(cap) {
      const H = cavH(cap), w = wOf(cap, 1.12), nw = Math.max(14, w * 0.52), T = H + 18, s = T * 0.62, n0 = T - 22;
      const prof = [[0, w - 10], [-5, w - 2], [-14, w], [-s, w], [-(s + (n0 - s) * 0.55), (w + nw) / 2 + 3], [-n0, nw], [-T, nw]];
      const cp = inset(prof, 6, 2, 6);
      const rim = `<rect x="${f1(-nw - 5)}" y="${f1(-T - 6)}" width="${f1(2 * nw + 10)}" height="10" rx="5" fill="${GLASS_RIM}" ${st(4)}/>`;
      return { T: T + 6, w, prof, cp, yb: -6, yt: -(T - 4), lip: [nw + 4, -T - 6],
        extra: rim + gleam(-w + 11, -s + 6, -20), name: "bottle" };
    },
    mug(cap) {
      const H = cavH(cap), w = wOf(cap, 1.1), T = H + 8;
      const prof = [[0, w - 14], [-5, w - 7], [-14, w - 5], [-T, w]];
      const cp = inset(prof, 6, 4, 7);
      return { T, w, prof, cp, yb: -7, yt: -(T - 6), lip: [w - 1, -T],
        under: handleL(-w + 6, -T + 14, -w + 8, -18, 34), extra: gleam(-w + 14, -T + 16, -20), name: "mug", hw: w + 30 };
    },
    teapot(cap) {
      const H = cavH(cap), w = wOf(cap, 1.14), T = H + 18;
      const prof = [[0, w * 0.58], [-T * 0.05, w * 0.78], [-T * 0.22, w * 0.97], [-T * 0.48, w], [-T * 0.74, w * 0.9], [-T * 0.92, w * 0.6], [-T, w * 0.44]];
      const cp = inset(prof, 7, 6, 7);
      const tip = [w + 34, -T * 0.96];
      const spout = `<path d="M${f1(w * 0.9)} ${f1(-T * 0.2)}C${f1(w + 18)} ${f1(-T * 0.22)} ${f1(w + 22)} ${f1(-T * 0.62)} ${f1(tip[0] - 6)} ${f1(tip[1] + 6)}L${f1(tip[0])} ${f1(tip[1] - 2)}L${f1(tip[0] - 14)} ${f1(tip[1] + 2)}C${f1(w + 10)} ${f1(-T * 0.66)} ${f1(w + 8)} ${f1(-T * 0.5)} ${f1(w * 0.86)} ${f1(-T * 0.5)}Z" fill="${GLASS}" ${st(4)}/>`;
      const lid = `<g class="lid"><path d="M${f1(-w * 0.5)} ${f1(-T + 2)}C${f1(-w * 0.46)} ${f1(-T - 20)} ${f1(w * 0.46)} ${f1(-T - 20)} ${f1(w * 0.5)} ${f1(-T + 2)}Z" fill="${GLASS_RIM}" ${st(4)}/>` +
        `<circle cx="0" cy="${f1(-T - 20)}" r="8" fill="#e7bd62" ${st(4)}/>` +
        `<path d="M${f1(-w * 0.56)} ${f1(-T + 2)}H${f1(w * 0.56)}" ${st(5)}/></g>`;
      return { T: T + 28, w, prof, cp, yb: -7, yt: -(T * 0.84), lip: tip,
        under: handleL(-w * 0.9, -T * 0.78, -w * 0.88, -T * 0.24, 40) + spout, extra: lid + gleam(-w * 0.62, -T * 0.66, -T * 0.3), name: "teapot", hw: w + 32 };
    },
    jug(cap) {
      const H = cavH(cap), wb = wOf(cap, 1), wt = wb + 9, T = H + 12;
      const prof = [[0, wb - 10], [-5, wb - 2], [-14, wb], [-T, wt]];
      const cp = inset(prof, 6, 6, 6);
      const lipPt = [wt + 16, -T - 10];
      const spout = `<path d="M${f1(wt - 20)} ${f1(-T)}Q${f1(wt)} ${f1(-T - 2)} ${f1(lipPt[0])} ${f1(lipPt[1])}Q${f1(wt + 4)} ${f1(-T + 8)} ${f1(wt - 1)} ${f1(-T + 22)}Z" fill="${GLASS}" ${st(4)}/>`;
      return { T: T + 10, w: wt, prof, cp, yb: -6, yt: -(T - 8), lip: lipPt,
        under: handleL(-wt + 4, -T + 14, -wb + 6, -24, 36), extra: spout + gleam(-wb + 13, -T + 20, -22), name: "jug", hw: wt + 30 };
    },
    pitcher(cap) {
      const H = cavH(cap), w = wOf(cap, 1.02), T = H + 14;
      const prof = [[0, w - 10], [-5, w - 2], [-14, w], [-T * 0.36, w + 3], [-T * 0.78, w - 5], [-T, w - 1]];
      const cp = inset(prof, 6, 6, 6);
      const lipPt = [w + 14, -T - 9];
      const spout = `<path d="M${f1(w - 18)} ${f1(-T)}Q${f1(w)} ${f1(-T - 2)} ${f1(lipPt[0])} ${f1(lipPt[1])}Q${f1(w + 2)} ${f1(-T + 8)} ${f1(w - 3)} ${f1(-T + 22)}Z" fill="${GLASS}" ${st(4)}/>`;
      return { T: T + 9, w: w + 3, prof, cp, yb: -6, yt: -(T - 8), lip: lipPt,
        under: handleL(-w + 4, -T + 16, -w + 6, -T * 0.3, 34), extra: spout + gleam(-w + 12, -T + 22, -24), name: "pitcher", hw: w + 30 };
    },
  };
  // the full drawing set for one jug
  function jug(kind, cap) {
    const g = (KINDS[kind] || KINDS.jar)(cap);
    g.body = profile(g.prof);
    g.cav = profile(g.cp);
    g.back = (g.under || "") + `<path d="${g.body}" fill="${GLASS}"/>`;
    g.front = `<path d="${g.body}" fill="none" ${st(4.5)}/>` + (g.extra || "");
    g.hw = g.hw || g.w;
    return g;
  }

  // a stream of drink, from a lip down to a surface (a gentle curve if it starts to one side)
  function stream(x1, y1, x2, y2, drink, w = 13) {
    const D = DRINK[drink] || DRINK.tea, my = y1 + Math.min(30, (y2 - y1) * 0.3), yb = Math.min(y2, my + 6);
    // the middle line: off the lip, curving down to straight above the surface
    const c = `M${f1(x1)} ${f1(y1)}Q${f1(x2)} ${f1(my)} ${f1(x2)} ${f1(yb)}L${f1(x2)} ${f1(y2)}`;
    // a ribbon around it, wide at the lip and a little narrower as it falls, wobbling a touch on the way down
    const a = w / 2, b = w * 0.36, n = Math.max(2, Math.round((y2 - yb) / 26));
    let R = `M${f1(x1 - a * 0.3)} ${f1(y1 - a)}Q${f1(x2 + a)} ${f1(my - a)} ${f1(x2 + a * 0.8)} ${f1(yb)}`, Lf = "";
    for (let k = 1; k <= n; k++) { const y = yb + (y2 - yb) * k / n, wob = k % 2 ? 1.6 : -1.2; R += `Q${f1(x2 + b + wob)} ${f1(y - (y2 - yb) / n / 2)} ${f1(x2 + b)} ${f1(y)}`; }
    for (let k = n - 1; k >= 0; k--) { const y = yb + (y2 - yb) * k / n, wob = k % 2 ? -1.6 : 1.2; Lf += `Q${f1(x2 - b + wob)} ${f1(y + (y2 - yb) / n / 2)} ${f1(x2 - (k ? b : a * 0.8))} ${f1(y)}`; }
    R += `L${f1(x2 - b)} ${f1(y2)}` + Lf + `Q${f1(x2 - a)} ${f1(my + a)} ${f1(x1 + a * 0.3)} ${f1(y1 + a)}Z`;
    return `<path d="${R}" fill="${D.c}" stroke="${D.d}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<path class="flow" d="${c}" fill="none" stroke="${D.top}" stroke-width="${f1(w * 0.26)}" stroke-dasharray="8 14" stroke-linecap="round"/>`;
  }
  // a splash where a stream lands
  function splash(x, y, drink) {
    const D = DRINK[drink] || DRINK.tea;
    return [[-16, -14, 4.5], [14, -18, 4], [-6, -24, 3.2], [22, -8, 3]].map(([dx, dy, r]) => `<circle cx="${f1(x + dx)}" cy="${f1(y + dy)}" r="${r}" fill="${D.c}" ${st(2.4)}/>`).join("");
  }

  /* ---------- the shop ---------- */
  // the layout, from the wall's height (the counter part is always the same): where everything stands
  // the counter is as deep as the tallest jug needs (so a puzzle of small jugs is drawn bigger)
  const depthFor = (maxT) => Math.max(230, 84 + maxT) + 96;
  function layout(n, two, wallH, maxT) {
    const W = 600, C = wallH, base = C + depthFor(maxT) - 96, H = base + 96;
    const slots = n === 2 ? [190, 410] : n === 3 ? [110, 300, 490] : [80, 226, 374, 520];
    const friends = two ? [222, 378] : [300];
    return { W, H, C, base, slots, friends, cups: friends.map((x) => [x, C + 52]), urn: [80, C + 44], sink: [524, C + 34], tagY: base + 12,
      spout: [168, C - 18], basin: [524, C + 20] };
  }

  // the wallpaper: sage green with little rosebuds and leaf sprigs in a half-drop repeat
  function wallpaper(W, H, ox = 0, oy = 0, big = 1) {
    const step = 64 * big;
    let s = `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" fill="#a9cc9e"/>`;
    for (let r = -1, y = oy - step / 2; y < oy + H + step; r++, y += step / 2) {
      for (let x = ox - step + (r % 2 ? step / 2 : 0); x < ox + W + step; x += step) {
        if (r % 2) s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${big})"><path d="M-7 4Q0 -2 7 4" fill="none" stroke="#91b887" stroke-width="2.6" stroke-linecap="round"/><path d="M-3 2 Q-8 -4 -12 -1 Q-8 4 -3 2Z M3 2 Q8 -4 12 -1 Q8 4 3 2Z" fill="#91b887"/></g>`;
        else s += `<g transform="translate(${f1(x)} ${f1(y)}) scale(${big})"><path d="M0 6V-2" stroke="#86ae7c" stroke-width="2.4"/><path d="M0 4Q-9 2 -10 -5Q-3 -4 0 2Z M0 3Q9 1 10 -6Q3 -5 0 1Z" fill="#86ae7c"/><circle cx="0" cy="-5" r="5.2" fill="#ef9d97"/><path d="M-2.5 -6Q0 -9 2.5 -6" fill="none" stroke="#d97a78" stroke-width="1.6" stroke-linecap="round"/></g>`;
      }
    }
    return s;
  }
  // a crescent moon (a disc with a sky-coloured bite out of it)
  function moon(x, y, r, sky, c = "#ffe08a") {
    return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${c}" ${st(3)}/><circle cx="${f1(x + r * 0.5)}" cy="${f1(y - r * 0.3)}" r="${f1(r * 0.82)}" fill="${sky}"/>`;
  }
  const pick2 = (v, eve) => (Array.isArray(v) ? v[eve ? 1 : 0] : v);
  // the views out of the window. Each gets the window's box, where the arch starts (top), day or evening, and the
  // theme's colours (a [day, evening] pair or one colour for both).
  const VIEWS = {
    // the street: the shops across the road (two gables and a flat front), a lamp post and a little tree
    street(x0, x1, y0, y1, top, eve, P) {
      const w = x1 - x0, sky = pick2(P.sky, eve);
      let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${sky}"/>`;
      if (eve && P.moon) s += moon(x0 + w * 0.74, y0 + (top - y0) * 0.9, 17, sky) + [[0.22, 0.5], [0.4, 0.3], [0.6, 0.62]].map(([fx, fy]) => sparkle(x0 + w * fx, y0 + (top - y0) * fy + 20, 6, "#ffe9a8")).join("");
      else if (eve) s += `<circle cx="${f1(x0 + w * 0.72)}" cy="${f1(y1 - (y1 - y0) * 0.42)}" r="26" fill="#ffe08a" ${st(3)}/>`;
      else s += `<path d="M${f1(x0 + w * 0.18)} ${f1(top - 4)}h56a12 12 0 0 0 -12 -14a16 16 0 0 0 -28 -4a11 11 0 0 0 -16 18z" fill="#f2f8f6"/>`;
      const gy = y1 - (y1 - y0) * 0.36, far = pick2(P.far, eve), far2 = pick2(P.far2, eve);
      s += `<path d="M${x0 - 4} ${y1}V${f1(gy + 18)}L${f1(x0 + w * 0.2)} ${f1(gy - 14)}L${f1(x0 + w * 0.42)} ${f1(gy + 18)}V${y1}Z" fill="${far}" ${st(3)}/>`;
      s += `<path d="M${f1(x0 + w * 0.42)} ${y1}V${f1(gy + 6)}H${f1(x0 + w * 0.68)}V${y1}Z" fill="${far2}" ${st(3)}/>`;
      s += `<path d="M${f1(x0 + w * 0.66)} ${y1}V${f1(gy + 22)}L${f1(x0 + w * 0.86)} ${f1(gy - 6)}L${x1 + 4} ${f1(gy + 22)}V${y1}Z" fill="${far}" ${st(3)}/>`;
      if (P.roof) s += `<path d="M${x0 - 4} ${f1(gy + 18)}L${f1(x0 + w * 0.2)} ${f1(gy - 14)}L${f1(x0 + w * 0.42)} ${f1(gy + 18)}M${f1(x0 + w * 0.66)} ${f1(gy + 22)}L${f1(x0 + w * 0.86)} ${f1(gy - 6)}L${x1 + 4} ${f1(gy + 22)}" fill="none" stroke="${O}" stroke-width="9" stroke-linejoin="round"/>` +
        `<path d="M${x0 - 4} ${f1(gy + 18)}L${f1(x0 + w * 0.2)} ${f1(gy - 14)}L${f1(x0 + w * 0.42)} ${f1(gy + 18)}M${f1(x0 + w * 0.66)} ${f1(gy + 22)}L${f1(x0 + w * 0.86)} ${f1(gy - 6)}L${x1 + 4} ${f1(gy + 22)}" fill="none" stroke="${pick2(P.roof, eve)}" stroke-width="4" stroke-linejoin="round"/>`;
      const lit = pick2(P.lit, eve);
      [[0.12, 0.1], [0.24, 0.1], [0.5, 0.16], [0.58, 0.16], [0.74, 0.12], [0.86, 0.12]].forEach(([fx, fy]) => {
        s += `<rect x="${f1(x0 + w * fx)}" y="${f1(gy + 24 + (y1 - gy) * fy)}" width="14" height="16" rx="2" fill="${lit}" ${st(2.5)}/>`;
      });
      const lx = x0 + w * 0.36;
      s += `<path d="M${f1(lx)} ${y1}V${f1(gy + 4)}" stroke="${O}" stroke-width="5"/><path d="M${f1(lx - 8)} ${f1(gy + 6)}h16l-3 -14h-10z" fill="${eve ? "#ffe08a" : "#f6e7b8"}" ${st(3)}/>`;
      s += `<path d="M${f1(x0 + w * 0.92)} ${y1}v-26" stroke="${O}" stroke-width="5"/><path d="M${f1(x0 + w * 0.92 - 20)} ${f1(y1 - 30)}c0 -26 40 -26 40 0c0 12 -40 12 -40 0z" fill="${pick2(P.tree || "#7fae6a", eve)}" ${st(3)}/>`;
      return s;
    },
    // the garden behind a greenhouse window: a far hill, two tall cypresses, an old brick wall with pots and a bed of tulips
    garden(x0, x1, y0, y1, top, eve, P) {
      const w = x1 - x0, sky = pick2(P.sky, eve), gy = y1 - (y1 - y0) * 0.38;
      let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${sky}"/>`;
      if (eve) s += moon(x0 + w * 0.74, top - 4, 18, sky) + sparkle(x0 + w * 0.2, top + 10, 6, "#ffe9a8") + sparkle(x0 + w * 0.5, top - 30, 5, "#ffe9a8");
      else s += `<circle cx="${f1(x0 + w * 0.76)}" cy="${f1(top - 6)}" r="20" fill="#ffe08a" ${st(3)}/><path d="M${f1(x0 + w * 0.14)} ${f1(top + 30)}h56a12 12 0 0 0 -12 -14a16 16 0 0 0 -28 -4a11 11 0 0 0 -16 18z" fill="#f2f8f6"/>`;
      s += `<path d="M${x0 - 4} ${f1(gy - 20)}C${f1(x0 + w * 0.25)} ${f1(gy - 50)} ${f1(x0 + w * 0.6)} ${f1(gy - 30)} ${x1 + 4} ${f1(gy - 46)}V${y1}H${x0 - 4}Z" fill="${pick2(P.hill, eve)}" ${st(3)}/>`;
      // the cypresses
      [[0.12, 1], [0.9, 0.86]].forEach(([fx, k]) => {
        const x = x0 + w * fx, h = 130 * k;
        s += `<path d="M${f1(x)} ${f1(gy + 30 - h)}C${f1(x + 22 * k)} ${f1(gy + 30 - h * 0.6)} ${f1(x + 20 * k)} ${f1(gy + 26)} ${f1(x)} ${f1(gy + 34)}C${f1(x - 20 * k)} ${f1(gy + 26)} ${f1(x - 22 * k)} ${f1(gy + 30 - h * 0.6)} ${f1(x)} ${f1(gy + 30 - h)}Z" fill="${pick2(P.tree, eve)}" ${st(3)}/>` +
          `<path d="M${f1(x - 4)} ${f1(gy + 20 - h * 0.7)}q8 6 2 14M${f1(x + 5)} ${f1(gy + 10 - h * 0.35)}q-8 6 -2 14" fill="none" stroke="${pick2(P.hedgeD, eve)}" stroke-width="3" stroke-linecap="round"/>`;
      });
      // the old brick garden wall with terracotta pots along its top
      const by = y1 - (y1 - y0) * 0.16, brick = pick2(P.brick, eve), bl = pick2(P.brickD, eve);
      s += `<rect x="${x0 - 4}" y="${f1(by)}" width="${w + 8}" height="${f1(y1 - by)}" fill="${brick}" ${st(3)}/><rect x="${x0 - 4}" y="${f1(by - 8)}" width="${w + 8}" height="10" fill="${pick2(P.coping, eve)}" ${st(3)}/>`;
      for (let r = 0, y = by + 14; y < y1; r++, y += 14) { s += `<path d="M${x0} ${f1(y)}H${x1}" stroke="${bl}" stroke-width="2.2"/>`; for (let x = x0 + (r % 2 ? 14 : 0); x < x1; x += 28) s += `<path d="M${f1(x)} ${f1(y - 14)}v14" stroke="${bl}" stroke-width="2.2"/>`; }
      [0.06, 0.94].forEach((fx) => { const x = x0 + w * fx; s += `<path d="M${f1(x - 11)} ${f1(by - 26)}H${f1(x + 11)}L${f1(x + 8)} ${f1(by - 8)}H${f1(x - 8)}Z" fill="#d98a5a" ${st(2.6)}/>` + leaf(x - 4, by - 26, 16, 6, -20, "#6fa064") + leaf(x + 4, by - 26, 16, 6, 24, "#8dbb7c"); });
      // the tulip bed
      const fl = ["#f6c95a", "#f3a6b6", "#f3ead6", "#f6b47e"];
      for (let k = 0, x = x0 + 16; x < x1 - 6; k++, x += 34) {
        const y = y1 - 26 - (k % 2) * 10;
        s += `<path d="M${f1(x)} ${y1}V${f1(y)}" stroke="#5f8f52" stroke-width="4"/>` + leaf(x, y1, 22, 6, k % 2 ? 24 : -24, "#6fa064") +
          `<path d="M${f1(x - 11)} ${f1(y - 18)}l5.5 7 5.5 -7 5.5 7 5.5 -7v12a11 11 0 0 1 -22 0z" fill="${fl[k % 4]}" ${st(2.6)}/>`;
      }
      // fireflies come out in the evening
      if (eve) [[0.2, 0.52], [0.34, 0.7], [0.62, 0.6], [0.8, 0.74], [0.5, 0.45]].forEach(([fx, fy]) => { s += `<circle cx="${f1(x0 + w * fx)}" cy="${f1(y0 + (y1 - y0) * fy)}" r="4.5" fill="#ffe98a" ${st(2)}/>`; });
      return s;
    },
    // the harbour: a headland, the sea with its ripples, two little sailing boats, a lighthouse and the stone quay
    harbour(x0, x1, y0, y1, top, eve, P) {
      const w = x1 - x0, sky = pick2(P.sky, eve), sea = y1 - (y1 - y0) * 0.42;
      let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${sky}"/>`;
      if (eve) s += `<circle cx="${f1(x0 + w * 0.4)}" cy="${f1(sea - 6)}" r="28" fill="#ffd77a" ${st(3)}/>`;
      else s += `<path d="M${f1(x0 + w * 0.16)} ${f1(top - 2)}h56a12 12 0 0 0 -12 -14a16 16 0 0 0 -28 -4a11 11 0 0 0 -16 18z" fill="#f2f8f6"/><path d="M${f1(x0 + w * 0.6)} ${f1(top + 26)}h40a9 9 0 0 0 -9 -10a12 12 0 0 0 -20 -3a8 8 0 0 0 -11 13z" fill="#f2f8f6"/>`;
      s += `<path d="M${x0 - 4} ${f1(sea + 2)}V${f1(sea - 30)}C${f1(x0 + w * 0.1)} ${f1(sea - 52)} ${f1(x0 + w * 0.24)} ${f1(sea - 40)} ${f1(x0 + w * 0.34)} ${f1(sea + 2)}Z" fill="${pick2(P.hill, eve)}" ${st(3)}/>`;
      s += `<rect x="${x0 - 4}" y="${f1(sea)}" width="${w + 8}" height="${f1(y1 - sea)}" fill="${pick2(P.sea, eve)}" ${st(3)}/>`;
      for (let r = 0; r < 4; r++) for (let x = x0 + 10 + (r % 2) * 22; x < x1; x += 46) s += `<path d="M${f1(x)} ${f1(sea + 16 + r * 20)}q6 -5 12 0t12 0" fill="none" stroke="${pick2(P.ripple, eve)}" stroke-width="3" stroke-linecap="round"/>`;
      // the boats
      [[0.1, 0.8], [0.62, 0.7]].forEach(([fx, k]) => {
        const x = x0 + w * fx, y = sea + 14 * k;
        s += `<path d="M${f1(x - 26 * k)} ${f1(y - 10 * k)}H${f1(x + 26 * k)}L${f1(x + 18 * k)} ${f1(y + 2)}H${f1(x - 18 * k)}Z" fill="#c98a4b" ${st(3)}/>` +
          `<path d="M${f1(x)} ${f1(y - 10 * k)}V${f1(y - 58 * k)}L${f1(x + 22 * k)} ${f1(y - 14 * k)}Z" fill="#f3ead6" ${st(3)}/><path d="M${f1(x - 3)} ${f1(y - 14 * k)}L${f1(x - 3)} ${f1(y - 46 * k)}L${f1(x - 18 * k)} ${f1(y - 14 * k)}Z" fill="${P.sail}" ${st(3)}/>`;
      });
      // the lighthouse on its rock
      const lx = x0 + w * 0.9, ly = sea + 4;
      s += `<path d="M${f1(lx - 30)} ${f1(ly + 4)}q30 -18 60 0z" fill="#b9a98e" ${st(3)}/>`;
      s += `<path d="M${f1(lx - 15)} ${f1(ly)}L${f1(lx - 10)} ${f1(ly - 76)}H${f1(lx + 10)}L${f1(lx + 15)} ${f1(ly)}Z" fill="#f3ead6" ${st(3)}/>`;
      s += `<path d="M${f1(lx - 13.6)} ${f1(ly - 22)}H${f1(lx + 13.6)}L${f1(lx + 12.4)} ${f1(ly - 38)}H${f1(lx - 12.4)}Z M${f1(lx - 11.3)} ${f1(ly - 52)}H${f1(lx + 11.3)}L${f1(lx + 10.6)} ${f1(ly - 64)}H${f1(lx - 10.6)}Z" fill="${P.band}"/>`;
      if (eve) s += `<path d="M${f1(lx - 6)} ${f1(ly - 90)}L${f1(lx - 70)} ${f1(ly - 112)}V${f1(ly - 70)}Z M${f1(lx + 6)} ${f1(ly - 90)}L${f1(lx + 70)} ${f1(ly - 112)}V${f1(ly - 70)}Z" fill="#ffefb0"/>`;
      s += `<rect x="${f1(lx - 14)}" y="${f1(ly - 80)}" width="28" height="6" rx="2" fill="${P.band}" ${st(2.6)}/><rect x="${f1(lx - 8)}" y="${f1(ly - 96)}" width="16" height="16" rx="2" fill="${eve ? "#ffe08a" : "#e8f2f4"}" ${st(2.6)}/>` +
        `<path d="M${f1(lx - 12)} ${f1(ly - 96)}L${f1(lx)} ${f1(ly - 108)}L${f1(lx + 12)} ${f1(ly - 96)}Z" fill="${P.band}" ${st(2.6)}/>`;
      // the quay along the bottom
      const qy = y1 - 26;
      s += `<rect x="${x0 - 4}" y="${f1(qy)}" width="${w + 8}" height="30" fill="#cdbb9a" ${st(3)}/>`;
      for (let x = x0 + 8; x < x1; x += 40) s += `<path d="M${f1(x)} ${f1(qy)}v13M${f1(x + 20)} ${f1(qy + 13)}v17" stroke="#a8977a" stroke-width="2.6"/>`;
      s += `<path d="M${x0} ${f1(qy + 13)}H${x1}" stroke="#a8977a" stroke-width="2.6"/>`;
      return s;
    },
    // the lane: tall houses with pointed roofs, lit windows and a string of round paper lanterns across
    lanes(x0, x1, y0, y1, top, eve, P) {
      const w = x1 - x0, sky = pick2(P.sky, eve), gy = y1 - (y1 - y0) * 0.44;
      let s = `<rect x="${x0}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${sky}"/>`;
      if (eve) s += moon(x0 + w * 0.28, top - 10, 20, sky) + [[0.6, -40], [0.78, 10], [0.46, 30], [0.14, 40]].map(([fx, dy]) => sparkle(x0 + w * fx, top + dy, 7, "#ffe9a8")).join("");
      else s += `<circle cx="${f1(x0 + w * 0.3)}" cy="${f1(top - 4)}" r="22" fill="#ffe7a0" ${st(3)}/><path d="M${f1(x0 + w * 0.52)} ${f1(top + 20)}h56a12 12 0 0 0 -12 -14a16 16 0 0 0 -28 -4a11 11 0 0 0 -16 18z" fill="#fbe6cc"/>`;
      const far = pick2(P.far, eve), far2 = pick2(P.far2, eve), lit = pick2(P.lit, eve), roof = pick2(P.roof, eve);
      const houses = [[-0.04, 0.24, 8, far2], [0.22, 0.46, -16, far], [0.46, 0.7, 14, far2], [0.7, 1.04, -6, far]];
      houses.forEach(([a, b, dy, c]) => {
        const xa = x0 + w * a, xb = x0 + w * b, m = (xa + xb) / 2, y = gy + dy;
        s += `<path d="M${f1(xa)} ${y1}V${f1(y)}H${f1(xb)}V${y1}Z" fill="${c}" ${st(3)}/>`;
        s += `<path d="M${f1(xa - 6)} ${f1(y)}L${f1(m)} ${f1(y - 34)}L${f1(xb + 6)} ${f1(y)}Z" fill="${roof}" ${st(3)}/>`;
        s += `<rect x="${f1(m - 18)}" y="${f1(y + 18)}" width="14" height="18" rx="7" fill="${lit}" ${st(2.5)}/><rect x="${f1(m + 4)}" y="${f1(y + 18)}" width="14" height="18" rx="7" fill="${lit}" ${st(2.5)}/>`;
      });
      // a lamp post in the lane, lit in the evening
      const px = x0 + w * 0.9;
      s += `<path d="M${f1(px)} ${y1}V${f1(gy + 20)}" stroke="${O}" stroke-width="5"/><path d="M${f1(px - 9)} ${f1(gy + 22)}h18l-3 -16h-12z" fill="${eve ? "#ffe08a" : "#f6e7b8"}" ${st(3)}/>`;
      return s;
    },
  };
  // the arched window: the theme's view, its painted frame and glazing bars (a cross, or a greenhouse grid), the sill
  function windowArt(x0, x1, y0, y1, evening) {
    const Wn = TH.win, w = x1 - x0, cx = (x0 + x1) / 2, r = w / 2, top = y0 + r;
    const arch = `M${x0} ${y1}V${top}A${r} ${r} 0 0 1 ${x1} ${top}V${y1}Z`;
    let s = `<defs><clipPath id="win-clip"><path d="${arch}"/></clipPath></defs>`;
    s += `<g clip-path="url(#win-clip)">${VIEWS[Wn.view](x0, x1, y0, y1, top, evening, Wn)}</g>`;
    s += `<path d="${arch}" fill="none" stroke="${O}" stroke-width="22"/><path d="${arch}" fill="none" stroke="${Wn.frame}" stroke-width="14"/>` +
      (Wn.trim ? `<path d="${arch}" fill="none" stroke="${Wn.trim}" stroke-width="5"/>` : "");
    let bars = `M${cx} ${y0 + 6}V${y1}M${x0} ${f1(top + 10)}H${x1}`;
    if (Wn.bars === "grid") {
      const q = w / 4, mid = f1((top + 10 + y1) / 2);
      bars += `M${f1(x0 + q)} ${f1(top - Math.sqrt(r * r - q * q) + 4)}V${y1}M${f1(x1 - q)} ${f1(top - Math.sqrt(r * r - q * q) + 4)}V${y1}M${x0} ${mid}H${x1}`;
    }
    s += `<path d="${bars}" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="${bars}" stroke="${Wn.frame}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<rect x="${x0 - 20}" y="${y1 - 4}" width="${w + 40}" height="14" rx="4" fill="${Wn.sill || Wn.frame}" ${st(4)}/>`;
    return s;
  }
  // a wooden shelf with brackets
  function shelf(x0, x1, y) {
    const S = TH.shelf;
    return `<path d="M${f1(x0 + 16)} ${y + 12}v12q0 10 10 10h4M${f1(x1 - 16)} ${y + 12}v12q0 10 -10 10h-4" fill="none" stroke="${S.bracket || O}" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="14" rx="3" fill="${S.wood}" ${st(4)}/><path d="M${x0 + 6} ${y + 4}H${x1 - 8}" stroke="${S.hi}" stroke-width="2.5" stroke-linecap="round"/>`;
  }
  // a row of china on a shelf (from the house props), each in its own group so the win can hop them
  function propRow(items, y) {
    const P = window.HOUSE_PROPS;
    if (!P) return "";
    return items.map(([name, x, size, variant], k) => `<g class="shelf-prop" data-k="${k}"><g class="hopper">${P.svg(name, { x, y, size, variant })}</g></g>`).join("");
  }
  // the string of lights across the top of the window (lit in the win show)
  function lights(L, x0, x1, y) {
    const n = 11, sag = 20;
    let s = `<path d="M${x0} ${y}Q${f1((x0 + x1) / 2)} ${y + sag * 2} ${x1} ${y}" fill="none" stroke="${O}" stroke-width="3"/>`;
    for (let k = 0; k < n; k++) {
      const t = (k + 0.5) / n, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t) * 1.0;
      s += `<g class="bulb" data-k="${k}"><rect x="${f1(x - 3)}" y="${f1(yy - 1)}" width="6" height="6" fill="#8a7a6a" ${st(2)}/><ellipse class="glass" cx="${f1(x)}" cy="${f1(yy + 11)}" rx="6" ry="8" fill="#efe6d2" ${st(2.6)}/></g>`;
    }
    return s;
  }
  // a half-drop repeat: draw(x, y, row) at every spot of a grid whose odd rows sit half a step over
  function repeat(x0, y0, W, H, step, draw, rowStep = step / 2) {
    let s = "";
    for (let r = 0, y = y0 - rowStep; y < y0 + H + step; r++, y += rowStep)
      for (let x = x0 - step + (r % 2 ? step / 2 : 0), c = 0; x < x0 + W + step; x += step, c++) s += draw(x, y, r, c);
    return s;
  }
  // a leaf pointing up from (0, 0), len long and wid wide, with its midrib
  const leafD = (len, wid) => `M0 0C${f1(wid)} ${f1(-len * 0.2)} ${f1(wid * 0.9)} ${f1(-len * 0.75)} 0 ${f1(-len)}C${f1(-wid * 0.9)} ${f1(-len * 0.75)} ${f1(-wid)} ${f1(-len * 0.2)} 0 0Z`;
  function leaf(x, y, len, wid, rot, fill, vein) {
    return `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)})"><path d="${leafD(len, wid)}" fill="${fill}"/>` +
      (vein ? `<path d="M0 -2V${f1(-len * 0.82)}" stroke="${vein}" stroke-width="${f1(Math.max(1.6, len / 28))}" stroke-linecap="round"/>` : "") + `</g>`;
  }
  // a five-petal flower with a centre
  function flower(x, y, r, petal, mid) {
    let s = `<g transform="translate(${f1(x)} ${f1(y)})">`;
    for (let k = 0; k < 5; k++) { const a = (k * 72 - 90) * Math.PI / 180; s += `<circle cx="${f1(Math.cos(a) * r * 0.62)}" cy="${f1(Math.sin(a) * r * 0.62)}" r="${f1(r * 0.48)}" fill="${petal}"/>`; }
    return s + `<circle r="${f1(r * 0.36)}" fill="${mid}"/></g>`;
  }
  // a tiny four-point star (no outline: a wallpaper print)
  const star4 = (x, y, r, c) => `<path d="M${f1(x)} ${f1(y - r)}Q${f1(x + r * 0.2)} ${f1(y - r * 0.2)} ${f1(x + r)} ${f1(y)}Q${f1(x + r * 0.2)} ${f1(y + r * 0.2)} ${f1(x)} ${f1(y + r)}Q${f1(x - r * 0.2)} ${f1(y + r * 0.2)} ${f1(x - r)} ${f1(y)}Q${f1(x - r * 0.2)} ${f1(y - r * 0.2)} ${f1(x)} ${f1(y - r)}Z" fill="${c}"/>`;
  // a little cream crescent (a wallpaper print)
  const crescent = (x, y, r, c, rot = -20) => `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${rot})" d="M0 ${-r}A${r} ${r} 0 1 0 0 ${r}A${f1(r * 0.72)} ${f1(r * 0.86)} 0 1 1 0 ${-r}Z" fill="${c}"/>`;

  // a little teacup on its saucer (a wallpaper print, no outline)
  const cupPrint = (x, y, k, c, rot = 0, line) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${k})"><path d="M-10 -7H10C10 3 6 8 0 8S-10 3 -10 -7Z" fill="${c}"${line ? ` stroke="${line}" stroke-width="1.6" stroke-linejoin="round"` : ""}/><path d="M9 -4c6 -1 6 7 -1 6" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round"/><path d="M-14 10H14" stroke="${c}" stroke-width="3" stroke-linecap="round"/></g>`;

  /* ---------- the walls: one per theme ---------- */
  // honey wallpaper with a little daisy print above a plate rail, warm oak tongue-and-groove boards below
  function smallFloral(x0, y0, W, H, k, P) {
    return `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${P.paper}"/>` + repeat(x0, y0, W, H, 68 * k, (x, y, r) => r % 2
      ? `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">${leaf(-3, 2, 11, 4.5, -60, P.leaf)}${leaf(3, 2, 11, 4.5, 60, P.leaf)}<circle cx="0" cy="-3" r="2.6" fill="${P.dot}"/></g>`
      : `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">${leaf(0, 6, 10, 4, 150, P.leaf)}${flower(0, 0, 11, P.petal, P.mid)}</g>`);
  }
  function boards(x0, y0, W, H, P, seed) {
    const r = rngOf(seed), bw = 34;
    let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${P.board}"/>`;
    for (let x = x0; x < x0 + W; x += bw) {
      const t = r();
      if (t < 0.34) s += `<rect x="${f1(x)}" y="${y0}" width="${bw}" height="${H}" fill="${P.board2}"/>`;
      s += `<path d="M${f1(x + 5)} ${y0 + 4}V${y0 + H}" stroke="${P.boardHi}" stroke-width="2.4"/>`;
      s += `<path d="M${f1(x)} ${y0}V${y0 + H}" stroke="${P.groove}" stroke-width="3.2"/>`;
      if (r() < 0.5) { const ky = y0 + 24 + r() * (H - 60), gx = x + 12 + r() * 10; s += `<path d="M${f1(gx)} ${f1(ky)}q5 14 0 28M${f1(gx + 5)} ${f1(ky + 6)}q3 8 0 16" fill="none" stroke="${P.grain}" stroke-width="2.2" stroke-linecap="round"/>`; }
    }
    return s;
  }
  function railAt(W, y, P) {
    return `<rect x="-20" y="${y - 6}" width="${W + 40}" height="16" fill="${P.rail}" ${st(4)}/><path d="M-10 ${y - 1}H${W + 10}" stroke="${P.railHi}" stroke-width="3"/>` +
      (P.cap ? `<rect x="-20" y="${y - 12}" width="${W + 40}" height="7" rx="3" fill="${P.cap}" ${st(3)}/>` : "") +
      `<path d="M-20 ${y + 14}H${W + 20}" stroke="${O}" stroke-width="3" opacity="0.35"/>`;
  }
  function wallPanelled(W, C, P) {
    const H = C + 40, rail = Math.round(Math.max(C * 0.48, C - 190));
    return smallFloral(0, 0, W, rail, 1, P) + boards(0, rail, W, H - rail, P, 11) + railAt(W, rail, P);
  }
  // a bold botanical print: big two-tone leaf sprays and banana leaves with marigold flowers, on fern green
  function botanical(x0, y0, W, H, k, P) {
    return `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${P.paper}"/>` + repeat(x0, y0, W, H, 136 * k, (x, y, r) => {
      let s = `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})">`;
      if (r % 2) {
        // a spray: a curving stem with five leaves
        s += `<path d="M-6 44C-2 16 4 -10 18 -40" fill="none" stroke="${P.dark}" stroke-width="4" stroke-linecap="round"/>`;
        s += leaf(-4, 30, 34, 13, -58, P.dark, P.vein) + leaf(0, 14, 36, 14, 52, P.light, P.vein2) + leaf(4, -2, 34, 13, -50, P.light, P.vein2) + leaf(10, -18, 32, 12, 58, P.dark, P.vein) + leaf(18, -40, 30, 11, 14, P.light, P.vein2);
      } else {
        // a big banana leaf with side veins, and a marigold
        s += `<g transform="rotate(-24)"><path d="${leafD(96, 30)}" transform="translate(0 46)" fill="${P.light}"/>`;
        for (let q = 0; q < 6; q++) { const yy = 34 - q * 13; s += `<path d="M0 ${yy}l${f1(18 - q * 1.6)} -8M0 ${yy}l${f1(-18 + q * 1.6)} -8" stroke="${P.vein2}" stroke-width="2.4" stroke-linecap="round"/>`; }
        s += `<path d="M0 44V-38" stroke="${P.vein2}" stroke-width="3.2" stroke-linecap="round"/></g>`;
        s += flower(46, 30, 14, P.flower, P.flowerMid) + flower(-40, -36, 9, P.flower, P.flowerMid);
      }
      return s + `</g>`;
    }, 76 * k);
  }
  // sea-blue plaster with a cream wave-and-shell print above a splashback of hand-painted tiles
  function waves(x0, y0, W, H, k, P) {
    return `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${P.paper}"/>` + repeat(x0 + (P.edge || 0), y0, W, H, 66 * k, (x, y, r, c) => (r + c) % 2
      ? `<g transform="translate(${f1(x)} ${f1(y)}) scale(${k})"><path d="M-18 6C-16 -4 -6 -10 3 -8C10 -6 12 1 8 3C5 5 2 2 4 -1C-2 -3 -8 1 -9 6Z" fill="${P.print}"/><path d="M-22 9Q-12 4 0 9T22 9" fill="none" stroke="${P.print}" stroke-width="3" stroke-linecap="round"/></g>`
      : cupPrint(x, y, k * (P.cupK || 1), P.cup || P.print, 0, P.cupLine), 33 * k);
  }
  function tiles(x0, y0, W, H, P) {
    const t = 40;
    let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${P.tile}"/>`;
    for (let y = y0; y < y0 + H; y += t) for (let x = x0; x < x0 + W; x += t) {
      const cx = x + t / 2, cy = y + t / 2;
      // a little hand-painted blue flower in each tile, a quarter dot in each corner (they make rings where four meet)
      s += `<g transform="translate(${cx} ${cy})">` + [0, 90, 180, 270].map((a) => `<path transform="rotate(${a})" d="M0 -2C-5 -6 -4 -12 0 -13C4 -12 5 -6 0 -2Z" fill="${P.paint}"/>`).join("") + `<circle r="2.6" fill="${P.tile}" stroke="${P.paint}" stroke-width="1.6"/></g>`;
    }
    for (let y = y0; y <= y0 + H + t; y += t) for (let x = x0; x <= x0 + W + t; x += t) s += `<circle cx="${x}" cy="${y}" r="6.5" fill="${P.corner}"/>`;
    let g = "";
    for (let y = y0; y < y0 + H; y += t) g += `M${x0} ${y}H${x0 + W}`;
    for (let x = x0; x <= x0 + W; x += t) g += `M${x} ${y0}V${y0 + H}`;
    s += `<path d="${g}" stroke="${P.grout}" stroke-width="2.6"/>`;
    return s;
  }
  function wallTiled(W, C, P) {
    const H = C + 40, tt = Math.round(Math.max(C * 0.5, C - 180) / 40) * 40;
    return waves(0, 0, W, tt, 1, P) + tiles(0, tt, W, H - tt, P) +
      `<rect x="-20" y="${tt - 8}" width="${W + 40}" height="12" rx="4" fill="${P.cap}" ${st(4)}/><path d="M-10 ${tt - 4}H${W + 10}" stroke="${P.capHi}" stroke-width="2.6"/>`;
  }
  // a dusky lavender ogee trellis in gold, with cream moons and little stars in its windows
  function trellis(x0, y0, W, H, k, P) {
    const cw = 90 * k, ph = 124 * k, A = cw / 2;
    let s = `<rect x="${x0}" y="${y0}" width="${W}" height="${H}" fill="${P.paper}"/>`, d = "";
    for (let xc = x0 - cw; xc < x0 + W + cw; xc += cw) for (const sg of [1, -1]) {
      const pts = [];
      for (let y = y0 - ph; y <= y0 + H + ph; y += ph / 12) pts.push([xc + sg * A * Math.sin(2 * Math.PI * (y - y0) / ph), y]);
      d += `M${f1(pts[0][0])} ${f1(pts[0][1])}` + through(pts);
    }
    s += `<path d="${d}" fill="none" stroke="${P.line}" stroke-width="${f1(3.4 * k)}"/>`;
    for (let xc = x0 - cw, c = 0; xc < x0 + W + cw; xc += cw, c++) for (let y = y0 - ph, q = 0; y < y0 + H + ph; y += ph / 2, q++) {
      if (!P.fewer || (q + c) % 2) s += star4(xc, y, 9 * k, P.star);   // where the lines cross
      const my = y + ph / 4;               // the middle of each window: moons and stars by turns
      s += (q + c) % 2 ? cupPrint(xc, my, 1.3 * k, P.moon) : P.fewer ? "" : star4(xc, my, 13 * k, P.moon) + `<circle cx="${f1(xc + 14 * k)}" cy="${f1(my - 12 * k)}" r="${f1(2.2 * k)}" fill="${P.moon}"/><circle cx="${f1(xc - 13 * k)}" cy="${f1(my + 13 * k)}" r="${f1(2 * k)}" fill="${P.moon}"/>`;
    }
    return s;
  }
  // a little framed picture on a hook (A): a hill, a cottage and a sun, in a walnut frame with a cream mount
  function picture(x, y, w, h) {
    return `<path d="M${f1(x + w / 2)} ${f1(y - 16)}L${f1(x + 10)} ${y + 2}M${f1(x + w / 2)} ${f1(y - 16)}L${f1(x + w - 10)} ${y + 2}" stroke="${O}" stroke-width="2.4" fill="none"/><circle cx="${f1(x + w / 2)}" cy="${f1(y - 17)}" r="3.4" fill="#d9b35a" ${st(2)}/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#7d4a2a" ${st(4)}/><rect x="${x + 8}" y="${y + 8}" width="${w - 16}" height="${h - 16}" fill="#f3e6cf" ${st(2.4)}/>` +
      `<rect x="${x + 14}" y="${y + 14}" width="${w - 28}" height="${h - 28}" fill="#a9d4ea" ${st(2.4)}/>` +
      `<path d="M${x + 14} ${y + h - 14}V${f1(y + h * 0.62)}Q${f1(x + w * 0.4)} ${f1(y + h * 0.44)} ${x + w - 14} ${f1(y + h * 0.6)}V${y + h - 14}Z" fill="#8fbf74" ${st(2.4)}/>` +
      `<circle cx="${f1(x + w * 0.7)}" cy="${f1(y + h * 0.34)}" r="${f1(h * 0.09)}" fill="#ffe08a" ${st(2)}/>` +
      `<path d="M${f1(x + w * 0.3)} ${f1(y + h * 0.66)}v-9l6 -6l6 6v9z" fill="#f3e6cf" ${st(2)}/>`;
  }
  // a hanging plant on a rope (B): a terracotta pot with trailing ivy
  function hangingPlant(x, y, ropeTop) {
    let s = `<path d="M${x} ${ropeTop}V${y - 34}M${x} ${y - 34}L${x - 20} ${y}M${x} ${y - 34}L${x + 20} ${y}" stroke="${O}" stroke-width="2.6" fill="none"/><circle cx="${x}" cy="${y - 34}" r="3.4" fill="#e8d6b0" ${st(2)}/>`;
    // trailing ivy down each side
    [[-1, 46], [1, 58], [-0.4, 36]].forEach(([sd, len], k) => {
      const pts = [[x + sd * 14, y + 6], [x + sd * 24, y + 6 + len * 0.4], [x + sd * 20, y + 6 + len]];
      s += `<path d="M${f1(pts[0][0])} ${f1(pts[0][1])}${through(pts)}" fill="none" stroke="#5f8f52" stroke-width="2.6" stroke-linecap="round"/>`;
      for (let q = 0; q < 4; q++) { const t = (q + 0.5) / 4, px = pts[0][0] + (pts[2][0] - pts[0][0]) * t + sd * 8 * Math.sin(t * 3), py = pts[0][1] + len * t; s += leaf(px, py, 12, 6, q % 2 ? 140 : 220, k % 2 ? "#8dbb7c" : "#6fa064"); }
    });
    s += `<path d="M${x - 24} ${y - 2}H${x + 24}L${x + 18} ${y + 22}Q${x} ${y + 28} ${x - 18} ${y + 22}Z" fill="#d98a5a" ${st(3.4)}/><path d="M${x - 26} ${y - 6}H${x + 26}V${y + 2}H${x - 26}Z" fill="#e8a06e" ${st(3)}/>`;
    s += leaf(x - 8, y - 4, 20, 8, -30, "#6fa064", "#5a8851") + leaf(x + 6, y - 4, 22, 8, 26, "#8dbb7c", "#6fa064") + leaf(x, y - 6, 18, 7, -4, "#6fa064");
    return s;
  }
  // a round wall clock (C): a cream face in a blue-painted rim
  function clock(x, y, r) {
    let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="#4f7fae" ${st(4)}/><circle cx="${x}" cy="${y}" r="${r - 7}" fill="#f6eedb" ${st(2.6)}/>`;
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; s += `<circle cx="${f1(x + Math.cos(a) * (r - 13))}" cy="${f1(y + Math.sin(a) * (r - 13))}" r="${k % 3 ? 1.4 : 2.4}" fill="${O}"/>`; }
    return s + `<path d="M${x} ${y}L${x} ${f1(y - r * 0.52)}M${x} ${y}L${f1(x + r * 0.4)} ${f1(y + r * 0.1)}" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="3" fill="${O}"/>`;
  }
  // a brass lantern on a wall bracket (D)
  function sconce(x, y, flip) {
    const P = window.HOUSE_PROPS, d = flip ? -1 : 1;
    let s = `<path d="M${x - 26 * d} ${y - 52}H${x}V${y - 46}" fill="none" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${x - 26 * d} ${y - 52}H${x}" stroke="#c9a04a" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="${x - 30 * d - (d < 0 ? 8 : 0)}" y="${y - 62}" width="8" height="20" rx="3" fill="#8d5878" ${st(2.6)}/>`;
    if (P) s += P.svg("lantern", { x, y: y + 6, size: 52, variant: 2 });
    return s;
  }

  function scene(L, wide) {
    const { W, C } = L;
    let s = TH.wall(W, C);
    // the window behind the friend
    const wx0 = 168, wx1 = 432, wy0 = 26, wy1 = C - 36;
    s += `<g class="window">${windowArt(wx0, wx1, wy0, wy1, false)}</g><g class="window-eve" opacity="0">${windowArt(wx0, wx1, wy0, wy1, true)}</g>`;
    s += `<g class="lights">${lights(L, wx0 - 6, wx1 + 6, wy0 + 64)}</g>`;
    // the left wall: shelves of teapots and cups above the urn
    const ly1 = C - 166, ly0 = ly1 - 112, sh = TH.shelves;
    s += shelf(10, 150, ly1) + propRow(sh[0], ly1);
    if (ly0 > 40) s += shelf(10, 150, ly0) + propRow(sh[1], ly0);
    // the right wall: a shelf above the order bubble, when there's room
    const ry = C - 290;
    if (ry > 44) s += shelf(450, 590, ry) + propRow(sh[2], ry);
    // the theme's own touches on the wall above the shelves (pictures, hanging plants...), where there's room
    if (TH.extras) s += TH.extras({ W, C, leftTop: ly0 > 40 ? ly0 - 66 : ly1 - 66, rightTop: ry > 44 ? ry - 66 : C - 330 });
    return s;
  }
  // the counter: a cream marble top at the back, the work top, the front edge (in the theme's woods)
  function counter(L) {
    const { W, C, H } = L, K = TH.counter;
    let s = `<rect x="-20" y="${C}" width="${W + 40}" height="${H - C + 20}" fill="${K.base}"/>`;
    const r = rngOf(77);
    for (let k = 0; k < 9; k++) {
      const y = C + 78 + k * 40 + r() * 10, x = r() * 300 - 40;
      s += `<path d="M${f1(x)} ${f1(y)}q80 -6 160 0t160 0" fill="none" stroke="${K.grain}" stroke-width="3" stroke-linecap="round"/>`;
    }
    s += `<rect x="-20" y="${C}" width="${W + 40}" height="34" fill="${K.top}" ${st(4)}/>`;
    s += `<path d="M40 ${C + 10}q30 6 50 0t60 4M300 ${C + 22}q40 -8 80 0t50 -4M470 ${C + 8}q20 10 50 2" fill="none" stroke="${K.vein}" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<path d="M-20 ${C + 40}H${W + 20}" stroke="${K.rail}" stroke-width="6"/>`;
    s += `<rect x="-20" y="${H - 36}" width="${W + 40}" height="60" fill="${K.front}" ${st(4)}/><path d="M-20 ${H - 26}H${W + 20}" stroke="${K.frontHi}" stroke-width="3"/>`;
    return s;
  }
  // the brass tea urn: a round body on legs, a domed lid, a spigot with a wooden tap handle, a little drink label
  function urn(L, drink, open) {
    const [x, y] = L.urn, D = DRINK[drink] || DRINK.tea, sx = L.spout[0], sy = L.spout[1];
    let s = `<g class="urn-g">`;
    s += `<path d="M${x - 40} ${y}l8 -26M${x + 40} ${y}l-8 -26" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M${x - 40} ${y}l8 -26M${x + 40} ${y}l-8 -26" stroke="#c9963c" stroke-width="3.5" stroke-linecap="round"/>`;
    s += `<ellipse cx="${x}" cy="${y - 26}" rx="44" ry="8" fill="#b8862f" ${st(4)}/>`;
    s += `<path d="M${x - 52} ${y - 96}C${x - 56} ${y - 50} ${x - 40} ${y - 30} ${x} ${y - 30}C${x + 40} ${y - 30} ${x + 56} ${y - 50} ${x + 52} ${y - 96}C${x + 48} ${y - 128} ${x - 48} ${y - 128} ${x - 52} ${y - 96}Z" fill="#dcae55" ${st(4.5)}/>`;
    s += `<path d="M${x + 36} ${y - 100}C${x + 46} ${y - 80} ${x + 40} ${y - 50} ${x + 18} ${y - 38}" fill="none" stroke="#b8862f" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="M${x - 50} ${y - 78}H${x + 50}" stroke="${O}" stroke-width="4"/><path d="M${x - 48} ${y - 72}H${x + 48}" stroke="#b8862f" stroke-width="4"/>`;
    s += `<path d="M${x - 36} ${y - 108}C${x - 30} ${y - 140} ${x + 30} ${y - 140} ${x + 36} ${y - 108}Z" fill="#e8c06a" ${st(4)}/><circle cx="${x}" cy="${y - 138}" r="9" fill="#8a5a3a" ${st(4)}/>`;
    s += `<path d="M${x - 40} ${y - 98}C${x - 42} ${y - 80} ${x - 36} ${y - 60} ${x - 26} ${y - 52}" fill="none" stroke="#f1d38e" stroke-width="5" stroke-linecap="round"/>`;
    // the handles each side
    s += `<path d="M${x - 50} ${y - 108}q-18 2 -16 20" fill="none" stroke="${O}" stroke-width="9" stroke-linecap="round"/><path d="M${x - 50} ${y - 108}q-18 2 -16 20" fill="none" stroke="#c9963c" stroke-width="4" stroke-linecap="round"/>`;
    // the label: a little cream card on a string, in the drink's colour
    s += `<path d="M${x - 46} ${y - 88}Q${x} ${y - 80} ${x + 46} ${y - 88}L${x + 44} ${y - 62}Q${x} ${y - 54} ${x - 44} ${y - 62}Z" fill="${D.c}" ${st(3.5)}/><path d="M${x - 40} ${y - 75}Q${x} ${y - 68} ${x + 40} ${y - 75}" fill="none" stroke="${D.top}" stroke-width="3" stroke-linecap="round"/>`;
    // the spigot and its tap handle (it turns down while it pours)
    s += `<path d="M${x + 44} ${y - 66}H${sx - 2}q8 0 8 10v${f1(sy - (y - 56))}" fill="none" stroke="${O}" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<path d="M${x + 44} ${y - 66}H${sx - 2}q8 0 8 10v${f1(sy - (y - 56))}" fill="none" stroke="#dcae55" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;
    s += `<g class="tap-handle" style="transform-origin:${sx - 14}px ${y - 66}px;transform-box:view-box"${open ? ` transform="rotate(40 ${sx - 14} ${y - 66})"` : ""}><path d="M${sx - 14} ${y - 66}V${y - 92}" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M${sx - 14} ${y - 70}V${y - 90}" stroke="#a8743f" stroke-width="6" stroke-linecap="round"/></g>`;
    s += `</g>`;
    return s;
  }
  // the enamel sink set into the counter, with a little drain
  function sink(L) {
    const [x, y] = L.sink;
    return `<g class="sink-g"><ellipse cx="${x}" cy="${y}" rx="64" ry="24" fill="#f1ece1" ${st(4.5)}/><ellipse cx="${x}" cy="${y + 2}" rx="52" ry="16" fill="#a9c3cf" ${st(3)}/>` +
      `<path d="M${x - 46} ${y + 8}Q${x} ${y + 22} ${x + 46} ${y + 8}" fill="none" stroke="#c7d9e1" stroke-width="4" stroke-linecap="round"/>` +
      `<ellipse cx="${x + 10}" cy="${y + 8}" rx="8" ry="3.5" fill="#7d97a8" ${st(2)}/>` +
      `<path d="M${x - 64} ${y}Q${x} ${y + 30} ${x + 64} ${y}" fill="none" stroke="#7fa8c9" stroke-width="5" stroke-linecap="round"/></g>`;
  }
  // a friend's cup and saucer: china with a rose sprig; f = how full (0..1), shown as the drink's surface
  function cup(x, y, drink, f, small) {
    const D = DRINK[drink] || DRINK.tea, k = small ? 0.86 : 1;
    let s = `<g transform="translate(${x} ${y}) scale(${k})">`;
    s += `<ellipse cx="0" cy="0" rx="46" ry="9" fill="#e9dcc6" ${st(4)}/><ellipse cx="0" cy="-2" rx="30" ry="5" fill="#f6efe2"/>`;
    s += `<path d="M26 -34c22 -6 24 22 2 20" fill="none" stroke="${O}" stroke-width="11" stroke-linecap="round"/><path d="M26 -34c22 -6 24 22 2 20" fill="none" stroke="#f6efe2" stroke-width="4.5" stroke-linecap="round"/>`;
    s += `<path d="M-32 -46C-32 -20 -18 -6 0 -6C18 -6 32 -20 32 -46Z" fill="#f6efe2" ${st(4.5)}/>`;
    s += `<path d="M-30 -36C-14 -32 14 -32 30 -36" fill="none" stroke="#d8a46a" stroke-width="3"/>`;
    s += `<circle cx="-8" cy="-22" r="5" fill="#e98e8a" ${st(2)}/><circle cx="5" cy="-20" r="3.4" fill="#f3b0aa" ${st(1.8)}/><path d="M-14 -16q4 -4 8 -2M8 -14q-2 -4 3 -6" fill="none" stroke="#7fa868" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<ellipse cx="0" cy="-46" rx="32" ry="7" fill="#efe4d2" ${st(4)}/>`;
    s += `<ellipse class="cup-drink" cx="0" cy="-46" rx="${f1(26 * Math.min(1, f))}" ry="${f1(4.5 * Math.min(1, f))}" fill="${D.c}" stroke="${D.d}" stroke-width="2"${f > 0 ? "" : ' opacity="0"'}/>`;
    s += `</g>`;
    return s;
  }
  // the order bubble: a big number of cups and the drink, with a tail to the friend
  function bubble(x, y, n, drink, small, tailX) {
    const w = small ? 122 : 190, h = small ? 92 : 90;
    const x0 = x - w / 2, y0 = y - h / 2, tx = tailX == null ? x : tailX;
    let s = `<g class="bubble">`;
    s += `<path d="M${f1(x0 + 18)} ${f1(y0)}H${f1(x0 + w - 18)}Q${f1(x0 + w)} ${f1(y0)} ${f1(x0 + w)} ${f1(y0 + 18)}V${f1(y0 + h - 18)}Q${f1(x0 + w)} ${f1(y0 + h)} ${f1(x0 + w - 18)} ${f1(y0 + h)}H${f1(tx + 14)}L${f1(tx + 2)} ${f1(y0 + h + 18)}L${f1(tx - 10)} ${f1(y0 + h)}H${f1(x0 + 18)}Q${f1(x0)} ${f1(y0 + h)} ${f1(x0)} ${f1(y0 + h - 18)}V${f1(y0 + 18)}Q${f1(x0)} ${f1(y0)} ${f1(x0 + 18)} ${f1(y0)}Z" fill="${CREAM}" ${st(4.5)}/>`;
    // the little cup icon and the big number
    const ix = small ? x - 30 : x - 56, iy = small ? y - 8 : y + 4;
    s += `<g transform="translate(${f1(ix)} ${f1(iy + 22)}) scale(${small ? 0.5 : 0.62})">${cup(0, 0, drink, 1)}</g>`;
    s += `<text x="${f1(small ? x + 22 : x - 2)}" y="${f1(small ? y + 10 : y + 20)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="${small ? 50 : 62}" fill="#4a2f1c">${n}</text>`;
    if (small) s += `<text x="${f1(x + 2)}" y="${f1(y + 36)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="19" fill="#6a4a36">${n === 1 ? "cup" : "cups"}</text>`;
    else s += `<text x="${f1(x + 52)}" y="${f1(y + 12)}" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="600" font-size="26" fill="#6a4a36">${n === 1 ? "cup" : "cups"}</text>`;
    s += `</g>`;
    return s;
  }
  // a little four-point sparkle
  function sparkle(x, y, r, c = "#ffd45e") {
    return `<path d="M${f1(x)} ${f1(y - r)}Q${f1(x + r * 0.18)} ${f1(y - r * 0.18)} ${f1(x + r)} ${f1(y)}Q${f1(x + r * 0.18)} ${f1(y + r * 0.18)} ${f1(x)} ${f1(y + r)}Q${f1(x - r * 0.18)} ${f1(y + r * 0.18)} ${f1(x - r)} ${f1(y)}Q${f1(x - r * 0.18)} ${f1(y - r * 0.18)} ${f1(x)} ${f1(y - r)}Z" fill="${c}" ${st(2.4)}/>`;
  }
  // steam curls over a hot drink
  function steam(x, y, k = 1) {
    return [-12, 4, 18].map((dx, i) => `<path class="steam" style="animation-delay:${(i * 0.5).toFixed(1)}s" d="M${f1(x + dx * k)} ${f1(y)}c-8 -10 8 -16 0 -26c-6 -8 4 -14 2 -20" fill="none" stroke="#f6efe4" stroke-width="${f1(5 * k)}" stroke-linecap="round" opacity="0.85"/>`).join("");
  }

  /* ---------- the page around the board ---------- */
  // Now: a deep rose wallpaper with cream teacups and tea-leaf sprigs
  function pageRose(w, h) {
    const r = rngOf(4321), step = 92;
    let s = `<rect width="${w}" height="${h}" fill="#b4505b"/>`;
    for (let row = -1, y = -step / 2; y < h + step; row++, y += step / 2) {
      for (let x = -step + (row % 2 ? step / 2 : 0); x < w + step; x += step) {
        if (row % 2) s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1((r() - 0.5) * 20)})" opacity="0.9"><path d="M-12 -6h22c0 10 -5 16 -11 16s-11 -6 -11 -16z M10 -3c7 -1 7 8 0 7" fill="none" stroke="#c96b74" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/><path d="M-15 12h28" stroke="#c96b74" stroke-width="3.2" stroke-linecap="round"/></g>`;
        else s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1((r() - 0.5) * 40)})"><path d="M0 8V-8" stroke="#c96b74" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -2Q-9 -4 -9 -11Q-2 -10 0 -4Z M0 3Q9 1 9 -6Q2 -5 0 1Z" fill="#c96b74"/><circle cx="0" cy="-10" r="2.6" fill="#e8c9a0"/></g>`;
      }
    }
    return s;
  }
  // raised walnut panels (A's page, below the rail)
  function raisedPanels(y0, w, h, P) {
    const pw = 96, gap = 14;
    let s = `<rect x="0" y="${y0}" width="${w}" height="${h - y0}" fill="${P.panel}"/>`;
    const ph = Math.max(60, h - y0 - 2 * gap);
    for (let x = gap - 40; x < w; x += pw + gap) {
      const y = y0 + gap;
      s += `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="4" fill="${P.panelIn}" stroke="${P.panelD}" stroke-width="3"/>` +
        `<path d="M${x + 3} ${y + ph - 3}V${y + 3}H${x + pw - 3}" fill="none" stroke="${P.panelHi}" stroke-width="3"/>` +
        `<rect x="${x + 14}" y="${y + 14}" width="${pw - 28}" height="${ph - 28}" rx="3" fill="none" stroke="${P.panelD}" stroke-width="2.4"/>`;
    }
    return s;
  }

  /* ---------- the themes ----------
   * Jaime (2026-12-29): "too red for me, I think we can do better" and "maybe a wood panelled wall or a different
   * wallpaper... a couple of quite different options". Each theme is the whole look of the shop: the wall, the window and
   * its view (day, and evening for the win), the shelf and counter woods, the little props, the page around the board and
   * the page colours. ?theme=A (B, C, D, now) shows one; DEFAULT_THEME is the one everybody sees. */
  const DEFAULT_THEME = "B";   // Jaime picked B, the greenhouse (2026-12-29: "definitely Greenhouse Botanical is my winner")
  const THEMES = {
    now: {
      name: "Now: rosebud sage, raspberry page",
      wall: (W, C) => wallpaper(W, C + 40),
      win: { view: "street", frame: "#f3e6cf", bars: "cross", sky: ["#a6d7ec", "#f6c27e"], far: ["#e8b7a6", "#e9a3a0"], far2: ["#d79a8c", "#c98a8e"], lit: ["#f3ead6", "#ffe08a"] },
      shelf: { wood: "#9e6c48", hi: "#b98a62" },
      shelves: [[["teapot", 46, 62, 0], ["teacup", 112, 44, 1]], [["tea-bowl", 40, 40, 0], ["teapot", 102, 56, 2]], [["posy", 482, 46, 0], ["teapot", 548, 58, 1]]],
      counter: { base: "#d8a874", grain: "#c99560", top: "#efe4d4", vein: "#dccfbd", rail: "#c18d5c", front: "#b07a46", frontHi: "#c48e58" },
      frame: "#8a5a3a",
      page: pageRose,
      css: { "--wall": "#b4505b", "--title": "#b4505b", "--title-shadow": "#f3c9c4", "--accent": "#f5b3ad", "--accent-ledge": "#b9596a", "--accent-text": "#5a1f26" },
    },
    // A. Honey panelling: honey daisy wallpaper over warm oak tongue-and-groove boards to a plate rail, walnut shelves,
    // framed pictures, a walnut window onto a lamplit street; the page is the same: daisies above, raised walnut panels below
    A: {
      name: "A. Honey panelling",
      wall: (W, C) => wallPanelled(W, C, PA),
      win: { view: "street", frame: "#f0d49a", sill: "#f0d49a", bars: "cross", sky: ["#a9d4ea", "#6f78b0"], far: ["#e2a873", "#a48197"], far2: ["#c98d5a", "#8b6b88"], lit: ["#f3ead6", "#ffe08a"], roof: ["#9a5f3a", "#6a4a6a"], tree: ["#7fae6a", "#5f8a66"], moon: true },
      shelf: { wood: "#7d4a2a", hi: "#9a6440" },
      shelves: [[["teapot", 46, 62, 0], ["book", 112, 46, 2]], [["dried-flowers", 40, 46, 0], ["teacup", 106, 44, 1]], [["posy", 482, 46, 0], ["teapot", 548, 58, 1]]],
      counter: { base: "#e4c08c", grain: "#d0a872", top: "#efe4d4", vein: "#dccfbd", rail: "#a8703e", front: "#7d4a2a", frontHi: "#9a6440" },
      frame: "#6e3f22",
      extras: ({ leftTop, rightTop }) => (leftTop > 110 ? picture(40, leftTop - 92, 74, 62) : "") + (rightTop > 110 ? picture(478, rightTop - 96, 86, 66) : ""),
      page: (w, h) => { const rail = h - 172, P = Object.assign({}, PA, { paper: "#d0953a", leaf: "#bb8432", petal: "#e9c47a", dot: "#e2b45e" }); return smallFloral(0, 0, w, rail, 1.25, P) + raisedPanels(rail, w, h, PA) + railAt(w, rail, PA); },
      css: { "--wall": "#d0953a", "--title": "#9a5424", "--title-shadow": "#f5dca0", "--accent": "#a9d3b4", "--accent-ledge": "#5f9a74", "--accent-text": "#23402c" },
    },
    // B. Greenhouse: a bold botanical print (banana leaves, leaf sprays, marigolds) on fern green, cream-painted shelves
    // of ferns and herbs, hanging plants, a cream greenhouse window (a grid of panes) onto the garden
    B: {
      name: "B. Greenhouse botanical",
      wall: (W, C) => botanical(0, 0, W, C + 40, 1, PB),
      win: { view: "garden", frame: "#f1e6cc", bars: "grid", sky: ["#f6d79a", "#6a6aa6"], hill: ["#c9c27a", "#8a7f8f"], tree: ["#5f9152", "#465f52"], hedge: ["#79a860", "#4f6a4c"], hedgeD: ["#5f8f4f", "#3f5640"], brick: ["#d48558", "#9a6060"], brickD: ["#b06a42", "#7a4a50"], coping: ["#e9cfa0", "#b8a0a0"] },
      shelf: { wood: "#efe2c4", hi: "#faf1dc" },
      shelves: [[["fern-pot", 44, 60, 0], ["teapot", 110, 54, 0]], [["teacup", 40, 44, 0], ["cactus", 106, 46, 0]], [["tulips", 480, 46, 2], ["sword-fern", 548, 60, 1]]],
      counter: { base: "#dcb07a", grain: "#c99d66", top: "#eae6d4", vein: "#d6d4be", rail: "#b99468", front: "#b8643e", frontHi: "#d07e56" },
      frame: "#5f4a32",
      extras: ({ leftTop, rightTop }) => (leftTop > 100 ? hangingPlant(80, leftTop - 64, -10) : "") + (rightTop > 100 ? hangingPlant(520, rightTop - 64, -10) : ""),
      page: (w, h) => botanical(0, 0, w, h, 1.2, PB2),
      css: { "--wall": "#4f7b47", "--title": "#3f7a45", "--title-shadow": "#d2e8c4", "--accent": "#f3c96a", "--accent-ledge": "#b98d36", "--accent-text": "#3a2a14" },
    },
    // C. Seaside tiles: a splashback of hand-painted blue and cream tiles under sea-blue plaster with a wave-and-shell
    // print, driftwood shelves, a wall clock, a cream window onto the harbour (boats and a lighthouse)
    C: {
      name: "C. Seaside tiles",
      wall: (W, C) => wallTiled(W, C, PC),
      win: { view: "harbour", frame: "#f3e6cf", bars: "cross", sky: ["#f6d8a8", "#7f73b0"], hill: ["#a2c48c", "#6f7a7a"], sea: ["#5f9ccc", "#4f629a"], ripple: ["#9dcbe8", "#7a86bc"], sail: "#f3c96a", band: "#4f7fae" },
      shelf: { wood: "#c98f55", hi: "#e0aa70" },
      shelves: [[["teapot", 46, 62, 1], ["tea-bowl", 112, 42, 0]], [["mug", 40, 40, 1], ["posy", 104, 46, 1]], [["teacup", 482, 44, 0], ["teapot", 548, 58, 2]]],
      counter: { base: "#dcb784", grain: "#c9a26e", top: "#e9ecea", vein: "#d0d9de", rail: "#b99a6c", front: "#c8703f", frontHi: "#e0905e" },
      frame: "#7a6248",
      extras: ({ rightTop }) => (rightTop > 100 ? clock(520, rightTop - 52, 34) : ""),
      page: (w, h) => waves(0, 0, w, h, 1.3, PC2),
      css: { "--wall": "#3f6e9e", "--title": "#3a6a9a", "--title-shadow": "#d2e3f0", "--accent": "#f8d27a", "--accent-ledge": "#c39a3e", "--accent-text": "#4a2f1c" },
    },
    // D. Lavender parlour: a gold ogee trellis on dusky lavender with cream moons and stars, plum shelves, brass lanterns,
    // a plum window onto a golden lane strung with paper lanterns that turns to a starry night for the win
    D: {
      name: "D. Lavender parlour",
      wall: (W, C) => trellis(0, 0, W, C + 40, 1, PD),
      win: { view: "lanes", frame: "#6e3f5c", sill: "#8d5878", trim: "#d7b765", bars: "cross", sky: ["#bfe0ee", "#4b4f8c"], far: ["#f2c69a", "#6f5c98"], far2: ["#e8a887", "#5c4c86"], roof: ["#b8643e", "#4a3a6a"], lit: ["#f3ead6", "#ffd45e"] },
      shelf: { wood: "#8a5a3a", hi: "#a8764e" },
      shelves: [[["teapot", 46, 62, 2], ["book", 112, 46, 0]], [["dried-flowers", 40, 46, 2], ["teacup", 106, 44, 0]], [["posy", 482, 46, 2], ["teapot", 548, 58, 0]]],
      counter: { base: "#d9a878", grain: "#c49262", top: "#efe6dc", vein: "#ddd0c4", rail: "#a87a62", front: "#8a5a3a", frontHi: "#a8764e" },
      frame: "#5a3550",
      extras: ({ leftTop, rightTop }) => (leftTop > 92 ? sconce(80, leftTop - 22, false) : "") + (rightTop > 92 ? sconce(522, rightTop - 22, true) : ""),
      page: (w, h) => trellis(0, 0, w, h, 1.25, PD2),
      css: { "--wall": "#5d4a8a", "--title": "#6a4c9e", "--title-shadow": "#e2d6f0", "--accent": "#f3cf7a", "--accent-ledge": "#b48a3a", "--accent-text": "#4a2f1c" },
    },
  };
  // the prints' colours
  const PA = { paper: "#e3b04b", leaf: "#c99a42", petal: "#f2d38a", mid: "#c27a2a", dot: "#eec773", board: "#c8864a", board2: "#bd7c42", boardHi: "#d99b62", groove: "#8e5530", grain: "#b0703c", rail: "#7d4a2a", railHi: "#9a6440", cap: "#f0d49a",
    panel: "#9a6238", panelIn: "#a86e42", panelHi: "#c08558", panelD: "#7d4a2a" };
  const PB = { paper: "#7aa46a", light: "#8fbe7e", dark: "#56864e", vein: "#467040", vein2: "#74a566", flower: "#f2c35e", flowerMid: "#d98b3a" };
  const PB2 = { paper: "#4f7b47", light: "#62915a", dark: "#56844e", vein: "#4c7745", vein2: "#58884f", flower: "#d9ac52", flowerMid: "#b8823a" };
  const PC = { paper: "#ecc58e", print: "#6f9fcc", cup: "#5a8cc0", cupK: 1.1, cupLine: null, tile: "#f4ecd8", paint: "#4f7fae", corner: "#e6a46a", grout: "#cbbd9f", cap: "#c8703f", capHi: "#e0905e" };
  const PC2 = { paper: "#3f6e9e", print: "#5d8bba", cup: "#d9b46a", cupK: 0.8, edge: 22 };
  const PD = { paper: "#a487c0", line: "#d7b765", star: "#e7c877", moon: "#f1dcae", fewer: true };
  const PD2 = { paper: "#5d4a8a", line: "#76619f", star: "#c9a55a", moon: "#8a75b4" };
  const THEME_ID = (() => { let q = null; try { q = new URLSearchParams(location.search).get("theme"); } catch (e) { /* no page address */ } return THEMES[q] ? q : DEFAULT_THEME; })();
  const TH = THEMES[THEME_ID];
  function pageWall(w, h) { return TH.page(w, h); }
  // the page's own colours (the header title, buttons and page wall), set before the first paint of the board
  try {
    const R = document.documentElement.style;
    for (const k in TH.css) R.setProperty(k, TH.css[k]);
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", TH.css["--wall"]);
  } catch (e) { /* no page */ }
  // the header's little ornament: a glass teapot of tea
  function ornament() {
    const g = jug("teapot", 3), D = DRINK.tea;
    const lv = g.yb + (g.yt - g.yb) * 0.7;
    return `<svg viewBox="-80 -150 190 160" aria-hidden="true"><g class="orn-bob"><defs><clipPath id="orn-cav"><path d="${g.cav}"/></clipPath></defs>${g.back}<rect x="-90" y="${f1(lv)}" width="180" height="100" fill="${D.c}" clip-path="url(#orn-cav)"/><path d="M-60 ${f1(lv)}H60" stroke="${D.top}" stroke-width="5" clip-path="url(#orn-cav)"/>${g.front}</g></svg>`;
  }
  // the win card's picture: the friend's cup on its saucer, full, with steam or a lemon slice
  function thumb(drink) {
    const D = DRINK[drink] || DRINK.tea;
    let s = `<svg viewBox="-70 -110 140 124" aria-hidden="true">${cup(0, 0, drink, 1)}`;
    if (D.hot) s += steam(0, -60, 1);
    else s += sparkle(-40, -70, 10) + sparkle(42, -78, 8);
    return s + `</svg>`;
  }

  window.ART = { theme: THEME_ID, THEMES, frame: TH.frame, depthFor, O, CREAM, DRINK, GLASS, rngOf, jug, stream, splash, layout, scene, counter, urn, sink, cup, bubble, sparkle, steam, pageWall, ornament, thumb, wallpaper, f1 };
})();
