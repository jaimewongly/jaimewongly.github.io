/* Just a Splash art: the tea shop (rosebud wallpaper, the arched window onto the street, shelves of china from the house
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
  // the arched window onto the street: sky, a cloud, the shops across the road and a lamp post, a flower box
  function windowArt(x0, x1, y0, y1, evening) {
    const w = x1 - x0, cx = (x0 + x1) / 2, r = w / 2, top = y0 + r;
    const arch = `M${x0} ${y1}V${top}A${r} ${r} 0 0 1 ${x1} ${top}V${y1}Z`;
    const sky = evening ? "#f6c27e" : "#a6d7ec", far = evening ? "#e9a3a0" : "#e8b7a6", far2 = evening ? "#c98a8e" : "#d79a8c";
    let s = `<defs><clipPath id="win-clip"><path d="${arch}"/></clipPath></defs>`;
    s += `<g clip-path="url(#win-clip)"><rect x="${x0}" y="${y0}" width="${w}" height="${y1 - y0}" fill="${sky}"/>`;
    if (evening) s += `<circle cx="${f1(x0 + w * 0.72)}" cy="${f1(y1 - (y1 - y0) * 0.42)}" r="26" fill="#ffe08a" ${st(3)}/>`;
    else s += `<path d="M${f1(x0 + w * 0.18)} ${f1(top - 4)}h56a12 12 0 0 0 -12 -14a16 16 0 0 0 -28 -4a11 11 0 0 0 -16 18z" fill="#f2f8f6"/>`;
    // the shops across the road: two gables and a flat front, with windows
    const gy = y1 - (y1 - y0) * 0.36;
    s += `<path d="M${x0 - 4} ${y1}V${f1(gy + 18)}L${f1(x0 + w * 0.2)} ${f1(gy - 14)}L${f1(x0 + w * 0.42)} ${f1(gy + 18)}V${y1}Z" fill="${far}" ${st(3)}/>`;
    s += `<path d="M${f1(x0 + w * 0.42)} ${y1}V${f1(gy + 6)}H${f1(x0 + w * 0.68)}V${y1}Z" fill="${far2}" ${st(3)}/>`;
    s += `<path d="M${f1(x0 + w * 0.66)} ${y1}V${f1(gy + 22)}L${f1(x0 + w * 0.86)} ${f1(gy - 6)}L${x1 + 4} ${f1(gy + 22)}V${y1}Z" fill="${far}" ${st(3)}/>`;
    const lit = evening ? "#ffe08a" : "#f3ead6";
    [[0.12, 0.1], [0.24, 0.1], [0.5, 0.16], [0.58, 0.16], [0.74, 0.12], [0.86, 0.12]].forEach(([fx, fy]) => {
      s += `<rect x="${f1(x0 + w * fx)}" y="${f1(gy + 24 + (y1 - gy) * fy)}" width="14" height="16" rx="2" fill="${lit}" ${st(2.5)}/>`;
    });
    // a lamp post and a little round tree
    const lx = x0 + w * 0.36;
    s += `<path d="M${f1(lx)} ${y1}V${f1(gy + 4)}" stroke="${O}" stroke-width="5"/><path d="M${f1(lx - 8)} ${f1(gy + 6)}h16l-3 -14h-10z" fill="${evening ? "#ffe08a" : "#f6e7b8"}" ${st(3)}/>`;
    s += `<path d="M${f1(x0 + w * 0.92)} ${y1}v-26" stroke="${O}" stroke-width="5"/><path d="M${f1(x0 + w * 0.92 - 20)} ${f1(y1 - 30)}c0 -26 40 -26 40 0c0 12 -40 12 -40 0z" fill="#7fae6a" ${st(3)}/>`;
    s += `</g>`;
    // the frame: cream-painted wood, glazing bars
    s += `<path d="${arch}" fill="none" stroke="${O}" stroke-width="22"/><path d="${arch}" fill="none" stroke="#f3e6cf" stroke-width="14"/>`;
    s += `<path d="M${cx} ${y0 + 6}V${y1}M${x0} ${f1(top + 10)}H${x1}" stroke="${O}" stroke-width="11"/><path d="M${cx} ${y0 + 6}V${y1}M${x0} ${f1(top + 10)}H${x1}" stroke="#f3e6cf" stroke-width="5"/>`;
    // the sill and a flower box
    s += `<rect x="${x0 - 20}" y="${y1 - 4}" width="${w + 40}" height="14" rx="4" fill="#f3e6cf" ${st(4)}/>`;
    return s;
  }
  // a wooden shelf with brackets
  function shelf(x0, x1, y) {
    return `<path d="M${f1(x0 + 16)} ${y + 12}v12q0 10 10 10h4M${f1(x1 - 16)} ${y + 12}v12q0 10 -10 10h-4" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round"/>` +
      `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="14" rx="3" fill="#9e6c48" ${st(4)}/><path d="M${x0 + 6} ${y + 4}H${x1 - 8}" stroke="#b98a62" stroke-width="2.5" stroke-linecap="round"/>`;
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
  function scene(L, wide) {
    const { W, C } = L;
    let s = wallpaper(W, C + 40);
    // the window behind the friend
    const wx0 = 168, wx1 = 432, wy0 = 26, wy1 = C - 36;
    s += `<g class="window">${windowArt(wx0, wx1, wy0, wy1, false)}</g><g class="window-eve" opacity="0">${windowArt(wx0, wx1, wy0, wy1, true)}</g>`;
    s += `<g class="lights">${lights(L, wx0 - 6, wx1 + 6, wy0 + 64)}</g>`;
    // the left wall: shelves of teapots and cups above the urn
    const ly1 = C - 166, ly0 = ly1 - 112;
    s += shelf(10, 150, ly1) + propRow([["teapot", 46, 62, 0], ["teacup", 112, 44, 1]], ly1);
    if (ly0 > 40) s += shelf(10, 150, ly0) + propRow([["tea-bowl", 40, 40, 0], ["teapot", 102, 56, 2]], ly0);
    // the right wall: a shelf above the order bubble, when there's room, and a fern
    const ry = C - 290;
    if (ry > 44) s += shelf(450, 590, ry) + propRow([["posy", 482, 46, 0], ["teapot", 548, 58, 1]], ry);
    return s;
  }
  // the counter: a cream marble top at the back, the oak work top, the front edge
  function counter(L) {
    const { W, C, H } = L;
    let s = `<rect x="-20" y="${C}" width="${W + 40}" height="${H - C + 20}" fill="#d8a874"/>`;
    const r = rngOf(77);
    for (let k = 0; k < 9; k++) {
      const y = C + 78 + k * 40 + r() * 10, x = r() * 300 - 40;
      s += `<path d="M${f1(x)} ${f1(y)}q80 -6 160 0t160 0" fill="none" stroke="#c99560" stroke-width="3" stroke-linecap="round"/>`;
    }
    s += `<rect x="-20" y="${C}" width="${W + 40}" height="34" fill="#efe4d4" ${st(4)}/>`;
    s += `<path d="M40 ${C + 10}q30 6 50 0t60 4M300 ${C + 22}q40 -8 80 0t50 -4M470 ${C + 8}q20 10 50 2" fill="none" stroke="#dccfbd" stroke-width="2.5" stroke-linecap="round"/>`;
    s += `<path d="M-20 ${C + 40}H${W + 20}" stroke="#c18d5c" stroke-width="6"/>`;
    s += `<rect x="-20" y="${H - 36}" width="${W + 40}" height="60" fill="#b07a46" ${st(4)}/><path d="M-20 ${H - 26}H${W + 20}" stroke="#c48e58" stroke-width="3"/>`;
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

  /* ---------- the page around the board: a deep rose wallpaper with cream teacups and tea-leaf sprigs ---------- */
  function pageWall(w, h) {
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

  window.ART = { depthFor, O, CREAM, DRINK, GLASS, rngOf, jug, stream, splash, layout, scene, counter, urn, sink, cup, bubble, sparkle, steam, pageWall, ornament, thumb, wallpaper, f1 };
})();
