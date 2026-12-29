// All art is drawn in code as small SVGs (original, no outside assets).
// House style: flat retro chibi. Flat fills, one thick warm-brown outline (#7a4e32),
// dot eyes, pink cheeks, no gradients. See house-style.md in the hub notes folder.
window.ART = (() => {
  const O = "#7a4e32";          // the one outline colour
  const CREAM = "#fff6e0";
  const BLUSH = "#ffb0c0";
  const RED = "#ff7b6e", PINK = "#ff9fc2", TEAL = "#5ccbc0";
  const YELLOW = "#ffd45e", LILAC = "#c9b6f0", SKY = "#8ec9f2";
  const LEAF = "#7cc46a", LEAF2 = "#9bd583", WOOD = "#c99560";
  const SEAL = "#a9c6dc", SEAL_BELLY = "#e4eff7";
  const TENTS = { red: RED, pink: PINK, teal: TEAL };
  const f = n => (+n).toFixed(2);

  const g = (inner, sw = 2.2) =>
    `<g stroke="${O}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round">${inner}</g>`;
  const svg = (body, cls = "", vb = "0 0 40 40") =>
    `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;

  // ---------- the big-top tent ----------
  // Striped roof made of 5 wedges that each end in a scallop, cream drum below.
  const APEX = [20, 9.5], EAVE = 21.5, X0 = 4, X1 = 36, N = 5;
  const xs = Array.from({ length: N + 1 }, (_, k) => X0 + (k * (X1 - X0)) / N);
  const ctl = x => [20 + (x - 20) * 0.42, 17.6];
  const edge = (x, back) => { // apex -> eave point (or back)
    const c = ctl(x);
    return back ? `Q${f(c[0])} ${f(c[1])} ${f(APEX[0])} ${f(APEX[1])}` : `Q${f(c[0])} ${f(c[1])} ${f(x)} ${EAVE}`;
  };
  const scallop = (a, b) => `Q${f((a + b) / 2)} ${EAVE + 3.6} ${f(b)} ${EAVE}`;
  const wedge = k => `M${APEX[0]} ${APEX[1]} ${edge(xs[k])} ${scallop(xs[k], xs[k + 1])} ${edge(xs[k + 1], true)}Z`;
  let roofOutline = `M${APEX[0]} ${APEX[1]} ${edge(xs[0])}`;
  for (let k = 0; k < N; k++) roofOutline += " " + scallop(xs[k], xs[k + 1]);
  roofOutline += ` ${edge(xs[N], true)}Z`;
  const BODY = "M8 19 L32 19 L32.6 33.6 Q20 37.4 7.4 33.6 Z";

  // flag: phase 0..3 changes the ripple (the game animates it with CSS instead)
  const flagPath = (p = 0) => {
    const w = [0, 1.1, -0.6, 0.6][p % 4];
    return `M20.4 2.2 Q24 ${f(1.2 + w)} 28.4 ${f(3.6 + w * 0.6)} Q24.4 ${f(5.6 + w)} 20.4 6.2Z`;
  };

  const face = (mood, y = 27.2) => {
    const cheeks = `<ellipse cx="13.2" cy="${y + 2.6}" rx="2.2" ry="1.4" fill="${BLUSH}"/><ellipse cx="26.8" cy="${y + 2.6}" rx="2.2" ry="1.4" fill="${BLUSH}"/>`;
    if (mood === "happy") return cheeks + g(`<path d="M14.6 ${y + .4} Q16.2 ${y - 1.6} 17.8 ${y + .4} M22.2 ${y + .4} Q23.8 ${y - 1.6} 25.4 ${y + .4}" fill="none"/><path d="M18.2 ${y + 2.2} Q20 ${y + 5.2} 21.8 ${y + 2.2}Z" fill="${O}"/>`, 1.5);
    const eyes = `<circle cx="16.2" cy="${y}" r="1.55" fill="${O}"/><circle cx="23.8" cy="${y}" r="1.55" fill="${O}"/>`;
    if (mood === "worried") return cheeks + eyes + g(`<path d="M13.9 ${y - 3} L17.3 ${y - 3.9} M26.1 ${y - 3} L22.7 ${y - 3.9} M18.3 ${y + 3.4} Q19.15 ${y + 2.4} 20 ${y + 3.4} Q20.85 ${y + 2.4} 21.7 ${y + 3.4}" fill="none"/>`, 1.3);
    return cheeks + eyes + g(`<path d="M18.4 ${y + 2.2} Q20 ${y + 3.9} 21.6 ${y + 2.2}" fill="none"/>`, 1.4);
  };

  // tent(color, {mood, flag, door})  color: "red" | "pink" | "teal"
  const tent = (color = "red", o = {}) => {
    const c = TENTS[color] || color, mood = o.mood || "idle";
    let stripes = "";
    for (let k = 0; k < N; k++) stripes += `<path d="${wedge(k)}" fill="${k % 2 ? CREAM : c}"/>`;
    const body = o.door
      ? g(`<path d="${BODY}" fill="${CREAM}"/>`) + g(`<path d="M15.2 35.3 Q16.4 27 20 24.6 Q23.6 27 24.8 35.3 Q20 36.1 15.2 35.3Z" fill="${c}"/><path d="M20 24.6 L20 35.8" fill="none"/>`, 1.5)
      : g(`<path d="${BODY}" fill="${CREAM}"/>`) + face(mood);
    return svg(
      g(`<path d="M20.4 9.6 L20.4 2.4" fill="none"/>`, 1.5) +
      `<g class="flag">${g(`<path d="${flagPath(o.flag || 0)}" fill="${YELLOW}"/>`, 1.5)}</g>` +
      body + stripes + g(`<path d="${roofOutline}" fill="none"/>`) +
      `<circle cx="20.4" cy="2.2" r="1.3" fill="${YELLOW}" stroke="${O}" stroke-width="1.2"/>`,
      "pc tent " + color + " " + mood);
  };

  // ---------- the anchor: a round tree, a balloon bunch, or a carousel horse ----------
  // the puzzle trees (glow-up 2026-12-29): the house trees (house/js/trees.js), a natural mix picked by the square, on
  // a flat little patch of shade. Small squares get the plainer house version so they still read at a glance.
  // Without trees.js (old tool pages) the round tree below is drawn instead.
  const TREE_MIX = ["oak", "pine", "apple", "oak", "pine", "oak", "apple"];   // round, pointed and fruit trees: all read at the smallest size
  const tree = (i, small) => {
    const T = window.HOUSE_TREES;
    if (!T || i === undefined) return oldTree();
    const h = ((i * 2654435761) >>> 0) / 4294967296, kind = TREE_MIX[Math.floor(h * TREE_MIX.length)];
    const look = (h * 13.7) % 1, s = kind === "poplar" || kind === "pine" ? 0.84 : 0.8;
    return svg(`<ellipse cx="0" cy="-1.4" rx="${small ? 11 : 12}" ry="2.6" fill="#ead3ad"/>` +
      T.svg(kind, 0, -1, s, look, small ? { simple: true, line: 2.6 } : undefined), "pc tree", "-20 -42 40 42");
  };
  const oldTree = () => svg(
    `<ellipse cx="20" cy="35.4" rx="8" ry="1.8" fill="#ead3ad"/>` +
    g(`<path d="M17.6 34.6 L18.4 25 L21.6 25 L22.4 34.6 Q20 35.6 17.6 34.6Z" fill="${WOOD}"/>`) +
    g(`<path d="M20 4.6 C25 4.6 27.6 7.6 28.2 9.8 C32.4 11 34 14.8 33 18.8 C32.4 23.6 28.4 26.6 24 26 C22.6 27.4 17.4 27.4 16 26 C11.6 26.6 7.6 23.6 7 18.8 C6 14.8 7.6 11 11.8 9.8 C12.4 7.6 15 4.6 20 4.6Z" fill="${LEAF}"/>`) +
    `<ellipse cx="14.6" cy="13.6" rx="3.4" ry="2.4" fill="${LEAF2}"/><ellipse cx="25" cy="11" rx="2.4" ry="1.7" fill="${LEAF2}"/>`,
    "pc tree");

  const balloon = (cx, cy, r, fill) =>
    g(`<path d="M${f(cx)} ${f(cy - r * 1.12)} C${f(cx + r * 1.05)} ${f(cy - r * 1.12)} ${f(cx + r * 1.05)} ${f(cy + r * 0.55)} ${f(cx)} ${f(cy + r * 1.05)} C${f(cx - r * 1.05)} ${f(cy + r * 0.55)} ${f(cx - r * 1.05)} ${f(cy - r * 1.12)} ${f(cx)} ${f(cy - r * 1.12)}Z" fill="${fill}"/>` +
      `<path d="M${f(cx - 1.3)} ${f(cy + r * 1.05 + 1.6)} L${f(cx)} ${f(cy + r * 1.05)} L${f(cx + 1.3)} ${f(cy + r * 1.05 + 1.6)}Z" fill="${fill}"/>`, 1.7) +
    `<ellipse cx="${f(cx - r * 0.38)}" cy="${f(cy - r * 0.42)}" rx="${f(r * 0.2)}" ry="${f(r * 0.32)}" fill="#fff6e0" transform="rotate(25 ${f(cx - r * 0.38)} ${f(cy - r * 0.42)})"/>`;
  // one loose balloon on a wiggly string, for the balloon button
  const oneBalloon = (fill) => svg(
    g(`<path d="M20 25.6 C18 30 22.4 33 20 37 C18.4 39.6 21 41.4 20 44" fill="none"/>`, 1.2) +
    balloon(20, 13.6, 10, fill), "pc one-balloon", "0 0 40 46");
  const balloons = () => svg(
    `<ellipse cx="20" cy="36.4" rx="6.5" ry="1.5" fill="#ead3ad"/>` +
    g(`<path d="M12.6 19.5 Q15 27 19.6 31.6 M27.4 17.5 Q25 26 20.4 31.6 M20 16.5 L20 31.6" fill="none"/>`, 1.3) +
    balloon(12.6, 11.6, 6.4, YELLOW) + balloon(27.4, 9.8, 6.4, SKY) + balloon(20, 10.4, 6.8, LILAC) +
    g(`<rect x="16.4" y="31.4" width="7.2" height="4.6" rx="1.6" fill="${WOOD}"/>`, 1.8),
    "pc balloons");

  // a carousel horse on a striped gold pole, facing left, mid-prance
  const limb = (d, fill, w = 4.4) =>
    `<path d="${d}" fill="none" stroke="${O}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="${d}" fill="none" stroke="${fill}" stroke-width="${w - 2.6}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const HORSE = "#fffdf8";
  const horse = () => svg(
    g(`<rect x="20.6" y="2.6" width="3.2" height="35" rx="1.4" fill="${YELLOW}"/>`, 1.6) +
    `<path d="M20.9 8 L23.5 6 M20.9 13 L23.5 11 M20.9 31 L23.5 29 M20.9 36 L23.5 34" stroke="${RED}" stroke-width="1.4"/>` +
    limb("M15.6 25.6 L12.4 27.8 L13.8 30.6", HORSE) + limb("M28.2 25.4 L30.6 29 L28.6 31.4", HORSE) +
    g(`<path d="M31.2 16.6 C34.8 16.4 36.4 19.4 35.4 23.4 C34.2 21.4 32.6 20.6 31 20.8Z" fill="${PINK}"/>`, 1.6) +
    g(`<path d="M31.4 17.6 C32.2 22.6 30.4 26.6 26 26.6 L18.6 26.6 C15 26.6 13.4 24 13.6 20.4 L12.8 16.6 L8.4 16.4 C6 16.3 5.4 12.8 7.6 11.9 L11.4 9.6 C12.4 7.4 14.6 7 15.4 8.6 C17 11.4 17.6 15.4 20.4 17.6 C23.4 18.4 28.2 16.8 31.4 17.6Z" fill="${HORSE}"/>`) +
    g(`<path d="M15.4 8.8 C18 9.6 19.6 13.4 21.2 16.2 C19.2 16.4 17.6 14.8 16.4 12.2 Z" fill="${PINK}"/>`, 1.5) +
    g(`<path d="M20.8 17.9 C23.4 18.4 26.8 17.6 28.4 17.8 L28 22.2 Q24 23.6 20.8 21.8Z" fill="${TEAL}"/>`, 1.5) +
    `<circle cx="10.6" cy="12.4" r="1.2" fill="${O}"/><ellipse cx="9.6" cy="14.6" rx="1.4" ry=".9" fill="${BLUSH}"/>`,
    "pc horse");

  const grass = () => svg(
    g(`<path d="M12.4 29.6 Q13.4 24.4 15.2 22.4 Q16 25.6 17.2 26.6 Q18.6 21 20.4 19 Q21.6 23.6 22.6 26.4 Q24 23 26.6 22 Q26.2 26 27.6 29.6 Q20 31 12.4 29.6Z" fill="#8fd07a"/>`, 1.6),
    "pc grass");

  // ---------- circus framing ----------
  // bunting: a sagging string of little pennants, width w px (1 unit = 1 px)
  // bunting: n pennants of length len on a string that droops in `swags` scallops
  const bunting = (w, n = Math.round(w / 34), h = 34, len = 16, swags = 1, sag = 9) => {
    const cols = [RED, CREAM, TEAL, YELLOW, PINK];
    const sw = w / swags, y = x => { const t = (x % sw) / sw; return 4 + sag * 4 * t * (1 - t); };
    let flags = "", rope = "M0 4";
    for (let k = 0; k < swags; k++) rope += ` Q${f(sw * k + sw / 2)} ${f(4 + sag * 2)} ${f(sw * (k + 1))} 4`;
    for (let i = 0; i < n; i++) {
      const xa = ((i + 0.14) * w) / n, xb = ((i + 0.86) * w) / n, xm = (xa + xb) / 2;
      if (Math.floor(xa / sw) !== Math.floor(xb / sw)) continue;   // no flag across a peg
      flags += `<path class="pen" style="--i:${i}" d="M${f(xa)} ${f(y(xa))} L${f(xb)} ${f(y(xb))} L${f(xm)} ${f(y(xm) + len)}Z" fill="${cols[i % cols.length]}"/>`;
    }
    return `<svg class="bunting" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">` +
      g(`<path d="${rope}" fill="none"/>`, 1.8) + g(flags, 1.8) + `</svg>`;
  };

  // striped awning with a scalloped valance, width w px
  const awning = (w, stripe = 26, h = 46) => {
    const n = Math.ceil(w / stripe);
    let s = "", outline = `M0 0 L${w} 0 L${w} ${h - 12}`;
    for (let i = 0; i < n; i++) {
      const a = i * stripe, b = Math.min(w, a + stripe), m = (a + b) / 2;
      s += `<path d="M${a} 0 L${b} 0 L${b} ${h - 12} Q${m} ${h} ${a} ${h - 12}Z" fill="${i % 2 ? CREAM : RED}"/>`;
    }
    outline = `M0 ${h - 12} L0 0 L${w} 0 L${w} ${h - 12}`;
    for (let i = n - 1; i >= 0; i--) {
      const a = i * stripe, b = Math.min(w, a + stripe), m = (a + b) / 2;
      outline += ` Q${m} ${h} ${a} ${h - 12}`;
    }
    return `<svg class="awning" viewBox="0 0 ${w} ${h + 2}" width="${w}" height="${h + 2}" aria-hidden="true">${s}` +
      g(`<path d="${outline}" fill="none"/><path d="M0 ${h - 20} L${w} ${h - 20}" fill="none" stroke-width="1.4" opacity=".0"/>`, 2.4) + `</svg>`;
  };

  // ticket stub: w x h px, notches on the short sides; state "" | "ok" | "over"
  const TICKET = { "": [CREAM, O], ok: ["#c6eda9", "#3f7d2c"], over: ["#ffc9c4", "#c2413a"], dim: ["#f4ead6", "#b59c86"] };
  const ticket = (text, w = 26, h = 22, state = "", vertical = false, fs) => {
    const [fill, ink] = TICKET[state] || TICKET[""];
    const r = Math.min(w, h) < 26 ? 1.9 : Math.min(w, h) * 0.13, p = Math.min(w, h) < 26 ? 1.1 : 1.4;
    let d;
    if (!vertical) d = `M${p} ${p} L${w - p} ${p} L${w - p} ${h / 2 - r} A${r} ${r} 0 0 0 ${w - p} ${h / 2 + r} L${w - p} ${h - p} L${p} ${h - p} L${p} ${h / 2 + r} A${r} ${r} 0 0 0 ${p} ${h / 2 - r}Z`;
    else d = `M${p} ${p} L${w / 2 - r} ${p} A${r} ${r} 0 0 0 ${w / 2 + r} ${p} L${w - p} ${p} L${w - p} ${h - p} L${w / 2 + r} ${h - p} A${r} ${r} 0 0 0 ${w / 2 - r} ${h - p} L${p} ${h - p}Z`;
    fs = fs || Math.min(w, h) * 0.66;
    return `<svg class="ticket ${state}" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">` +
      `<path d="${d}" fill="${fill}" stroke="${O}" stroke-width="${Math.min(w, h) < 26 ? 1.3 : 1.6}" stroke-linejoin="round"/>` +
      `<text x="${w / 2}" y="${h / 2 + fs * 0.36}" text-anchor="middle" font-family="Fredoka, Trebuchet MS, sans-serif" font-weight="600" font-size="${fs}" fill="${ink}">${text}</text></svg>`;
  };

  // popcorn kernel and box
  const kernel = (cx, cy, s = 1, rot = 0) =>
    `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${rot}) scale(${s})">` +
    g(`<path d="M-4 1.6 C-6.4 1 -6 -2.6 -3.4 -2.6 C-3 -5 1 -5.4 1.6 -3.2 C4 -4.4 6.4 -1.4 4.4 0.8 C5.6 3 3 5 1 3.8 C-0.6 5.6 -4 4.6 -4 1.6Z" fill="#fff3c4"/>`, 1.4) +
    `<circle cx="-0.4" cy="0" r="1.1" fill="${YELLOW}"/></g>`;
  const popcorn = () => svg(
    kernel(13, 12, 0.9, 10) + kernel(20, 8.6, 1, -8) + kernel(27, 12, 0.9, 30) + kernel(16.6, 15, 0.8) + kernel(24, 15.4, 0.8, 50) +
    g(`<path d="M9.4 16.4 L30.6 16.4 L28 36 L12 36Z" fill="${CREAM}"/>`) +
    `<path d="M14.2 16.4 L17.5 16.4 L17.6 36 L14.8 36Z M22.5 16.4 L25.8 16.4 L25.2 36 L22.4 36Z" fill="${RED}"/>` +
    g(`<path d="M9.4 16.4 L30.6 16.4 L28 36 L12 36Z" fill="none"/>`),
    "pc popcorn");

  // ---------- Pip the seal, balancing a circus ball (mascot, 100-unit art) ----------
  // Pip, now on the shared mascot body (js/mascots.js). Same calls as before:
  // seal({ mood: "idle" | "happy", wave }) -> wave raises his flipper (the ta-da pose).
  const seal = (o = {}) => {
    const mood = o.mood || "happy";
    return MASCOTS.build(MASCOTS.A.seal, o.wave ? "tada" : "idle",
      { mood: mood === "happy" ? "happy" : "idle", vb: "22 -6 156 257", attrs: `class="pc seal ${mood}" aria-hidden="true"` });
  };

  // The clown bear, now on the shared mascot body (js/mascots.js): his jester hat with bobbles, pleated ruff and
  // striped ball, celebrating (ta-da). He only appears for a win (win card and parade wagon).
  const bear = (o = {}) => MASCOTS.build(MASCOTS.A.bear, "tada",
    { mood: "happy", vb: "16 -33 180 284", attrs: `class="pc bear ${o.mood || "happy"}" aria-hidden="true"` });

  // ---------- the win parade: a little circus train ----------
  const place = (art, x, y, w, h) => art.replace("<svg", `<svg x="${x}" y="${y}" width="${w}" height="${h}"`);
  const wheel = (cx, cy, r) => g(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${YELLOW}"/>`, 2) +
    `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.32)}" fill="${O}"/>`;

  const cottonCandy = () => svg(
    g(`<path d="M27 21 L27 38" fill="none"/>`, 1.6) +
    g(`<path d="M27 8 C31 8 33.6 10.6 33.2 13.4 C35.6 15 35 19.6 31.6 20.4 C30 22.6 24 22.6 22.4 20.4 C19 19.6 18.4 15 20.8 13.4 C20.4 10.6 23 8 27 8Z" fill="${LILAC}"/>`, 1.7) +
    g(`<path d="M15 19 L15 38" fill="none"/>`, 1.6) +
    g(`<path d="M15 3.6 C20 3.6 23 6.8 22.6 10.2 C25.4 12 24.8 17.6 20.6 18.6 C18.8 21.2 11.2 21.2 9.4 18.6 C5.2 17.6 4.6 12 7.4 10.2 C7 6.8 10 3.6 15 3.6Z" fill="#ffc2dc"/>`, 1.8) +
    `<ellipse cx="12" cy="9.6" rx="2.4" ry="1.5" fill="#ffe3ef"/>`,
    "pc candy");

  const drum = () => svg(
    g(`<path d="M8.6 16 L8.6 32 Q20 37 31.4 32 L31.4 16Z" fill="${RED}"/>`) +
    g(`<path d="M8.6 18.6 L14.3 30 L20 19.4 L25.7 30 L31.4 18.6" fill="none" stroke="${YELLOW}" stroke-width="2"/>`, 2) +
    g(`<ellipse cx="20" cy="16" rx="11.4" ry="4.2" fill="${CREAM}"/>`) +
    limb("M12 5 L21 14.6", WOOD, 3.6) + limb("M28 5 L19 14.6", WOOD, 3.6) +
    g(`<circle cx="11.6" cy="4.6" r="2.2" fill="${CREAM}"/><circle cx="28.4" cy="4.6" r="2.2" fill="${CREAM}"/>`, 1.5),
    "pc drum");

  // an open wagon (64 x 64 units) carrying `cargo`: "balloons" | "popcorn" | "candy" | "drum" | "seal"
  const CARGO = {
    balloons: () => place(balloons(), 10, -7, 44, 52),
    popcorn: () => place(popcorn(), 9, -5, 46, 51),
    candy: () => place(cottonCandy(), 12, 2, 40, 42),
    drum: () => place(drum(), 13, 8, 38, 38),
    seal: () => place(seal({ mood: "happy" }), 13, -6, 38, 48),
    bear: () => place(bear({ mood: "happy" }), 6, -12, 50, 58),
  };
  const wagon = (cargo, side = RED, x = 0, o = { hitch: true }) => {
    let stripes = "";
    for (let i = 0; i < 6; i++) stripes += `<rect x="${f(5 + i * 9)}" y="38" width="4.5" height="12" fill="${i % 2 ? CREAM : side}"/>`;
    return `<g transform="translate(${x} 0)">` +
      (o.hitch ? g(`<rect x="56" y="44" width="16" height="5" rx="2.2" fill="${WOOD}"/>`, 2) +
        g(`<circle cx="64" cy="46.5" r="2.8" fill="${YELLOW}"/>`, 1.8) : "") +
      (CARGO[cargo] ? CARGO[cargo]() : "") +
      g(`<rect x="5" y="38" width="54" height="12" rx="2" fill="${CREAM}"/>`) + stripes +
      g(`<rect x="5" y="38" width="54" height="12" rx="2" fill="none"/><path d="M3 38 L61 38" fill="none"/>`) +
      wheel(16, 54, 6) + wheel(48, 54, 6) + `</g>`;
  };

  // the engine (80 units wide), heading right; puff 0..2 moves the steam clouds along
  const puffCloud = (cx, cy, s) => g(`<path d="M${f(cx - 5 * s)} ${f(cy + 2 * s)} C${f(cx - 8 * s)} ${f(cy + 2 * s)} ${f(cx - 8 * s)} ${f(cy - 3 * s)} ${f(cx - 4 * s)} ${f(cy - 3 * s)} C${f(cx - 3 * s)} ${f(cy - 6.5 * s)} ${f(cx + 3 * s)} ${f(cy - 6.5 * s)} ${f(cx + 4 * s)} ${f(cy - 3 * s)} C${f(cx + 8 * s)} ${f(cy - 3 * s)} ${f(cx + 8 * s)} ${f(cy + 2 * s)} ${f(cx + 5 * s)} ${f(cy + 2 * s)}Z" fill="#fffdf8"/>`, 1.6);
  const engine = (puff = 0, x = 0) => {
    const p = [[[57, 2, .9], [44, -6, 1.1], [28, -9, 1.25]], [[55, 0, 1], [40, -7, 1.2], [24, -8, 1]], [[57, 3, .8], [47, -4, 1], [33, -10, 1.3]]][puff % 3];
    return `<g transform="translate(${x} 0)"><g class="steam">${p.map(([a, b, s]) => puffCloud(a, b, s)).join("")}</g>` +
      g(`<path d="M52.6 12 L61.4 12 L59.6 25 L54.4 25Z" fill="${RED}"/><path d="M51.6 10 L62.4 10" fill="none" stroke-width="3.4"/>`) +
      g(`<rect x="27" y="24" width="40" height="22" rx="7" fill="${TEAL}"/>`) +
      g(`<path d="M36 24 Q40 17.6 44 24Z" fill="${YELLOW}"/>`, 1.8) +
      g(`<rect x="6" y="16" width="25" height="30" rx="3" fill="${RED}"/><rect x="11" y="21" width="15" height="11" rx="2.5" fill="${CREAM}"/>`) +
      g(`<path d="M3 17.4 Q18.5 9 34 17.4 L34 14.4 Q18.5 6 3 14.4Z" fill="${TEAL}"/>`) +
      g(`<rect x="4" y="44" width="66" height="6" rx="2" fill="${YELLOW}"/><path d="M68 44 L76 54 L68 54Z" fill="${YELLOW}"/>`) +
      `<circle cx="45" cy="33" r="1.9" fill="${O}"/><circle cx="57" cy="33" r="1.9" fill="${O}"/>` +
      `<ellipse cx="41.4" cy="37.4" rx="2.6" ry="1.6" fill="${BLUSH}"/><ellipse cx="60.6" cy="37.4" rx="2.6" ry="1.6" fill="${BLUSH}"/>` +
      g(`<path d="M48.6 36.4 Q51 39.4 53.4 36.4" fill="none"/>`, 1.6) +
      wheel(16, 54, 7) + wheel(36, 54, 6) + wheel(56, 54, 6) + `</g>`;
  };

  // the whole train: wagons listed back to front, engine at the right. Returns an SVG string.
  const PARADE = ["candy", "popcorn", "bear", "balloons"];
  const train = (cargo = PARADE, o = {}) => {
    const sides = [TEAL, PINK, RED, TEAL, PINK];
    const W = cargo.length * 64 + 80;
    const body = cargo.map((c, i) => wagon(c, sides[i % sides.length], i * 64)).join("") + engine(o.puff || 0, cargo.length * 64);
    return `<svg class="train" viewBox="-4 -22 ${W + 6} 86" aria-hidden="true">${body}</svg>`;
  };

  // ---------- the scenery (glow-up 2026-12-29): a sky with house clouds, and the meadow along the bottom ----------
  // a flat cloud: the house cloud (Wobble Rock's, as in Lofty): one bumpy shape with a flat bottom, cream, one outline
  const cloud = w => `<svg viewBox="-33 -30 66 32" width="${w}" aria-hidden="true"><path d="M-30 0Q-30 -14 -14 -13Q-6 -28 10 -20Q30 -20 30 0Z" fill="#fffaf3" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;

  // the big top standing on the far hill, w px wide, its ground centre at (x, y): a striped roof (the stripes are the
  // tent's own canvas), a scalloped valance, a cream drum with an open red doorway and a pennant on the king pole
  const bigTop = (x, y, w, c1 = RED) => {
    const s = w / 100, P = (px, py) => `${f(x + px * s)} ${f(y + py * s)}`;
    const apex = [0, -86], eave = -48, n = 6, x0 = -50, x1 = 50;
    const xs = Array.from({ length: n + 1 }, (_, k) => x0 + (k * (x1 - x0)) / n);
    const side = (px, back) => back ? `Q${P(px * 0.5, -60)} ${P(...apex)}` : `Q${P(px * 0.5, -60)} ${P(px, eave)}`;
    const scal = (a, b) => `Q${P((a + b) / 2, eave + 9)} ${P(b, eave)}`;
    let roof = "", val = "";
    for (let k = 0; k < n; k++) roof += `<path d="M${P(...apex)} ${side(xs[k])} L${P(xs[k + 1], eave)} ${side(xs[k + 1], true)}Z" fill="${k % 2 ? CREAM : c1}"/>`;
    let outline = `M${P(...apex)} ${side(xs[0])}`;
    for (let k = 0; k < n; k++) { val += `<path d="M${P(xs[k], eave)} ${scal(xs[k], xs[k + 1])}Z" fill="${k % 2 ? c1 : YELLOW}"/>`; outline += " " + scal(xs[k], xs[k + 1]); }
    outline += ` ${side(xs[n], true)}Z`;
    const drum = `M${P(-44, eave)} L${P(44, eave)} L${P(46, 0)} Q${P(0, 5)} ${P(-46, 0)}Z`;
    const door = `M${P(-11, 1.6)} L${P(-11, -18)} Q${P(0, -30)} ${P(11, -18)} L${P(11, 1.6)} Q${P(0, 2.6)} ${P(-11, 1.6)}Z`;
    const flaps = `M${P(-11, -18)} Q${P(-6, -8)} ${P(-13, 1.4)} M${P(11, -18)} Q${P(6, -8)} ${P(13, 1.4)}`;
    const lw = Math.max(1.8, Math.min(2.6, 2.4 * s));
    // the drum's canvas panels: soft red between cream, the same canvas as the roof
    const panels = () => { let p = ""; for (let k = 0; k < n; k++) if (k % 2 === 0) { const a = xs[k] * 0.88, b = xs[k + 1] * 0.88, c = xs[k] * 0.92, d = xs[k + 1] * 0.92;
      p += `<path d="M${P(a, eave)} L${P(b, eave)} L${P(d, 1.5)} L${P(c, 1.5)}Z" fill="#ffc9c0" stroke="none"/>`; } return p; };
    return `<g stroke="${O}" stroke-width="${f(lw)}" stroke-linejoin="round" stroke-linecap="round">` +
      `<path d="M${P(0, -86)} L${P(0, -104)}" fill="none"/><path d="M${P(1, -103)} Q${P(9, -105)} ${P(17, -100)} Q${P(9, -97)} ${P(1, -95)}Z" fill="${YELLOW}"/>` +
      `<path d="${drum}" fill="${CREAM}"/>` + panels() + `<path d="${drum}" fill="none"/><path d="${door}" fill="#c2564c"/><path d="${flaps}" fill="none"/>` +
      `<g stroke="none">${roof}${val}</g><path d="${outline}" fill="none"/>` +
      `<circle cx="${f(x)}" cy="${f(y - 104 * s)}" r="${f(2.6 * s + 0.6)}" fill="${YELLOW}"/></g>`;
  };

  // a little ticket booth: a red-and-cream hut with a pointed roof and a round window
  const booth = (x, y, w) => {
    const s = w / 30, P = (px, py) => `${f(x + px * s)} ${f(y + py * s)}`;
    return g(`<path d="M${P(-12, 0)} L${P(-12, -24)} L${P(12, -24)} L${P(12, 0)}Z" fill="${TEAL}"/>` +
      `<path d="M${P(-6, -8)} L${P(-6, -18)} L${P(6, -18)} L${P(6, -8)}Z" fill="${CREAM}"/>` +
      `<path d="M${P(-9, -8)} L${P(9, -8)}" fill="none"/>` +
      `<path d="M${P(-16, -23)} L${P(0, -38)} L${P(16, -23)}Z" fill="${RED}"/>` +
      `<circle cx="${f(x)}" cy="${f(y - 39 * s)}" r="${f(1.8 * s)}" fill="${YELLOW}"/>`, Math.max(1.6, Math.min(2.2, 2 * s)));
  };

  // The meadow along the bottom of the screen, drawn to its real size (w x h px) so nothing stretches: a far hill
  // with the big top, its ticket booth and a few house trees; a near hill with a string of pennants between two
  // posts and small meadow flowers. Laid out per phone, upright iPad and iPad on its side (the board's side kept low).
  const meadow = (w, h, layout = "phone") => {
    w = Math.max(200, Math.round(w)); h = Math.max(40, Math.round(h));
    const T = window.HOUSE_TREES;
    const yAt = (base, amp, len, ph, x) => base + Math.sin(x / len + ph) * amp + Math.sin(x / (len * 0.43) + ph * 2) * amp * 0.3;
    const wave = (B) => { let d = `M-4 ${h + 4} L-4 ${f(yAt(...B, -4))}`; for (let x = 0; x <= w + 8; x += 8) d += ` L${x} ${f(yAt(...B, x))}`; return d + ` L${w + 4} ${h + 4} Z`; };
    const B = [h * 0.5, Math.min(9, h * 0.06), 90, 0.9], F = [h * 0.8, Math.min(6, h * 0.04), 120, 2.4];
    const fs = Math.min(1.25, h / 150);
    const tree = (kind, x, base, sc, look) => T ? T.svg(kind, f(x), f(yAt(...base, x) + 2), sc, look) : "";
    const L = layout === "side" ? { top: 0.8, bw: 0.13, booth: 0.66, far: [0.02, 0.6, 0.94], near: [0.18, 0.72], pen: [0.36, 0.6], cl: [] }
      : layout === "tall" ? { top: 0.72, bw: 0.26, booth: 0.52, far: [0.06, 0.2, 0.36, 0.92], near: [0.12, 0.86], pen: [0.28, 0.48], cl: [[0.1, 0.12, 70], [0.4, 0.2, 56]] }
      : { top: 0.7, bw: 0.46, booth: 0.36, far: [0.07, 0.95], near: [0.21], pen: [0.42, 0.88], cl: [] };
    const tx = w * L.top, ty = yAt(...B, tx) + 3, tw = Math.min(w * L.bw, (ty - 5) / 1.08);   // the whole tent, flag and all, inside the meadow
    let farTrees = "", nearTrees = "";
    const kinds = ["oak", "pine", "apple", "pine", "oak", "apple"];
    L.far.forEach((p, i) => { farTrees += tree(kinds[i % kinds.length], w * p, B, 0.62 * fs + 0.2, (i * 0.37) % 1); });
    L.near.forEach((p, i) => { nearTrees += tree(["apple", "oak", "pine"][i % 3], w * p, F, 0.85 * fs + 0.25, (i * 0.61 + 0.2) % 1); });
    // pennants on a string between two posts on the near hill
    const ax = w * L.pen[0], bx = w * L.pen[1], pole = Math.min(30, h * 0.22);
    const ay = yAt(...F, ax) - pole, by = yAt(...F, bx) - pole, sag = Math.min(10, h * 0.07);
    const cols = [RED, YELLOW, TEAL, CREAM, PINK];
    let flags = "";
    const nf = Math.max(4, Math.round((bx - ax) / 17));
    for (let k = 1; k < nf; k++) {
      const t = k / nf, x = ax + (bx - ax) * t, y = ay + (by - ay) * t + sag * 4 * t * (1 - t);
      flags += `<path d="M${f(x - 4.6)} ${f(y - 0.6)} L${f(x + 4.6)} ${f(y + 0.6)} L${f(x)} ${f(y + 9.5)} Z" fill="${cols[k % cols.length]}"/>`;
    }
    const post = x => { const y = yAt(...F, x); return `<path d="M${f(x)} ${f(y + 2)} V${f(y - pole)}" stroke="${O}" stroke-width="4" stroke-linecap="round"/><path d="M${f(x)} ${f(y + 1)} V${f(y - pole + 1)}" stroke="${WOOD}" stroke-width="1.6" stroke-linecap="round"/>`; };
    const string = `<path d="M${f(ax)} ${f(ay)} Q${f((ax + bx) / 2)} ${f((ay + by) / 2 + sag * 2)} ${f(bx)} ${f(by)}" fill="none" stroke="${O}" stroke-width="1.6"/>`;
    // meadow flowers on the near hill: five round petals around a butter middle (never in front of the posts)
    let flowers = "";
    const FL = ["#fffaf3", "#ffd0dc", "#fff3c4"];
    let tufts = "";
    for (let i = 0, x = 9; x < w - 6; i++, x += 22 + ((i * 37) % 41)) {
      const y = Math.min(h - 5, yAt(...F, x) + 8 + ((i * 53) % 19) * Math.max(0, (h - yAt(...F, x) - 16) / 19));
      tufts += `<path d="M${f(x - 4)} ${f(y)} Q${f(x - 3)} ${f(y - 4)} ${f(x - 1)} ${f(y - 5)} M${f(x)} ${f(y)} Q${f(x + 0.5)} ${f(y - 5)} ${f(x + 1.5)} ${f(y - 6.5)} M${f(x + 3.5)} ${f(y)} Q${f(x + 4)} ${f(y - 3)} ${f(x + 5.5)} ${f(y - 4)}" fill="none" stroke="#6fae63" stroke-width="1.6" stroke-linecap="round"/>`;
    }
    for (let i = 0, x = 16; x < w - 10; i++, x += 18 + ((i * 41) % 47)) {
      if (Math.abs(x - ax) < 10 || Math.abs(x - bx) < 10) continue;
      const y = Math.min(h - 8, yAt(...F, x) + 11 + ((i * 29) % 17) * Math.max(0, (h - yAt(...F, x) - 24) / 17)), r = 1.7 + ((i * 7) % 5) * 0.22;
      let pet = "";
      for (let k = 0; k < 5; k++) { const a = k * 1.2566 + i; pet += `<circle cx="${f(x + Math.cos(a) * r * 1.15)}" cy="${f(y + Math.sin(a) * r * 1.15)}" r="${r}"/>`; }
      flowers += `<g fill="${FL[i % 3]}" stroke="${O}" stroke-width="1.3">${pet}</g><circle cx="${f(x)}" cy="${f(y)}" r="1.6" fill="${YELLOW}"/>`;
    }
    const back = wave(B), front = wave(F);
    const sky = h >= 150 ? (L.cl || []).map(([px, py, cw]) => cloud(Math.round(cw)).replace("<svg", `<svg x="${f(w * px)}" y="${f(h * py)}" height="${f(cw * 32 / 66)}"`)).join("") : "";
    return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">` + sky +
      `<path d="${back}" fill="#bfe3a4" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>` +
      farTrees + bigTop(tx, ty, tw) + booth(w * L.booth, yAt(...B, w * L.booth) + 3, Math.max(20, Math.min(30, h * 0.2))) +
      `<path d="${front}" fill="#a6d79c" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>` +
      (h >= 90 ? post(ax) + post(bx) + string + g(flags, 1.6) : "") + tufts + nearTrees + flowers + `</svg>`;
  };

  return { tent, tree, cloud, meadow, bigTop, balloons, oneBalloon, horse, bear, grass, bunting, awning, ticket, kernel, popcorn, seal, flagPath, O,
    cottonCandy, drum, wagon, engine, train, PARADE,
    colors: { O, CREAM, BLUSH, RED, PINK, TEAL, YELLOW, LILAC, SKY, LEAF, WOOD, SEAL } };
})();
