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
  const tree = () => svg(
    `<ellipse cx="20" cy="35.4" rx="8" ry="1.8" fill="#000" opacity=".08"/>` +
    g(`<path d="M17.6 34.6 L18.4 25 L21.6 25 L22.4 34.6 Q20 35.6 17.6 34.6Z" fill="${WOOD}"/>`) +
    g(`<path d="M20 4.6 C25 4.6 27.6 7.6 28.2 9.8 C32.4 11 34 14.8 33 18.8 C32.4 23.6 28.4 26.6 24 26 C22.6 27.4 17.4 27.4 16 26 C11.6 26.6 7.6 23.6 7 18.8 C6 14.8 7.6 11 11.8 9.8 C12.4 7.6 15 4.6 20 4.6Z" fill="${LEAF}"/>`) +
    `<ellipse cx="14.6" cy="13.6" rx="3.4" ry="2.4" fill="${LEAF2}"/><ellipse cx="25" cy="11" rx="2.4" ry="1.7" fill="${LEAF2}"/>`,
    "pc tree");

  const balloon = (cx, cy, r, fill) =>
    g(`<path d="M${f(cx)} ${f(cy - r * 1.12)} C${f(cx + r * 1.05)} ${f(cy - r * 1.12)} ${f(cx + r * 1.05)} ${f(cy + r * 0.55)} ${f(cx)} ${f(cy + r * 1.05)} C${f(cx - r * 1.05)} ${f(cy + r * 0.55)} ${f(cx - r * 1.05)} ${f(cy - r * 1.12)} ${f(cx)} ${f(cy - r * 1.12)}Z" fill="${fill}"/>` +
      `<path d="M${f(cx - 1.3)} ${f(cy + r * 1.05 + 1.6)} L${f(cx)} ${f(cy + r * 1.05)} L${f(cx + 1.3)} ${f(cy + r * 1.05 + 1.6)}Z" fill="${fill}"/>`, 1.7) +
    `<ellipse cx="${f(cx - r * 0.38)}" cy="${f(cy - r * 0.42)}" rx="${f(r * 0.2)}" ry="${f(r * 0.32)}" fill="#fff" opacity=".7" transform="rotate(25 ${f(cx - r * 0.38)} ${f(cy - r * 0.42)})"/>`;
  // one loose balloon on a wiggly string, for the balloon button
  const oneBalloon = (fill) => svg(
    g(`<path d="M20 25.6 C18 30 22.4 33 20 37 C18.4 39.6 21 41.4 20 44" fill="none"/>`, 1.2) +
    balloon(20, 13.6, 10, fill), "pc one-balloon", "0 0 40 46");
  const balloons = () => svg(
    `<ellipse cx="20" cy="36.4" rx="6.5" ry="1.5" fill="#000" opacity=".08"/>` +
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
  const seal = (o = {}) => {
    const mood = o.mood || "happy", hat = o.hat;
    const ball = hat ? "" :
      `<g class="ball">${g(`<circle cx="50" cy="-1" r="12" fill="${RED}"/>`, 3.4)}` +
      `<path d="M38.6 -4.6 L61.4 -4.6 A12 12 0 0 1 61.4 2.6 L38.6 2.6 A12 12 0 0 1 38.6 -4.6Z" fill="${CREAM}"/>` +
      g(`<circle cx="50" cy="-1" r="12" fill="none"/>`, 3.4) +
      `<path d="M50 -4.6 L51.1 -2.2 L53.6 -1.9 L51.7 -0.2 L52.2 2.3 L50 1 L47.8 2.3 L48.3 -0.2 L46.4 -1.9 L48.9 -2.2Z" fill="${YELLOW}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round" transform="translate(0 0.6)"/></g>`;
    const topHat = !hat ? "" : g(
      `<path d="M33 16 Q50 9 67 16 Q66 20 50 19 Q34 20 33 16Z" fill="#5a4a7a"/>` +
      `<path d="M39 15.6 L40 -6 Q50 -9 60 -6 L61 15.6 Q50 18 39 15.6Z" fill="#5a4a7a"/>` +
      `<path d="M39.6 9.2 Q50 11.6 60.4 9.2 L60.7 14.2 Q50 16.6 39.3 14.2Z" fill="${RED}"/>`, 3.4);
    const eyes = mood === "happy"
      ? g(`<path d="M35.6 37.6 Q39.4 32.6 43.2 37.6 M56.8 37.6 Q60.6 32.6 64.4 37.6" fill="none"/>`, 3.2)
      : `<circle cx="39.6" cy="36.4" r="3.8" fill="${O}"/><circle cx="60.4" cy="36.4" r="3.8" fill="${O}"/><circle cx="40.8" cy="35" r="1.1" fill="#fff"/><circle cx="61.6" cy="35" r="1.1" fill="#fff"/>`;
    return svg(
      `<ellipse cx="50" cy="95" rx="26" ry="4" fill="#000" opacity=".08"/>` +
      // one silhouette like the bear: flippers grow out of the body inside a single outline
      union([
        "M37 84 C30 88 24 94 28 96.4 C32 97.6 38 94 44 89Z", "M63 84 C70 88 76 94 72 96.4 C68 97.6 62 94 56 89Z",
        "M50 14 C67 14 77 26 76 42 C75.4 52 71 57 72.6 67 C75 82 67 93 50 93 C33 93 25 82 27.4 67 C29 57 24.6 52 24 42 C23 26 33 14 50 14Z",
        "M31 56 C21 60 16 68 19 71 C22 73.6 29 70 33 65Z",
        // right flipper: resting, or raised in a wave
        o.wave ? "M68 60 C75 53 81 43 83.6 35.6 C85 31.2 89.8 31.4 90.2 36 C90.8 43.4 83 56 71.6 66.4Z"
               : "M69 56 C79 60 84 68 81 71 C78 73.6 71 70 67 65Z",
      ], SEAL) +
      `<ellipse cx="50" cy="73" rx="15" ry="16" fill="${SEAL_BELLY}"/>` +
      `<ellipse cx="44.2" cy="47.6" rx="6.6" ry="5.4" fill="${SEAL_BELLY}"/><ellipse cx="55.8" cy="47.6" rx="6.6" ry="5.4" fill="${SEAL_BELLY}"/>` +
      `<circle cx="41" cy="47" r="1" fill="${O}"/><circle cx="44" cy="50" r="1" fill="${O}"/><circle cx="59" cy="47" r="1" fill="${O}"/><circle cx="56" cy="50" r="1" fill="${O}"/>` +
      `<path d="M45.6 42.6 Q50 40.6 54.4 42.6 Q53 46.4 50 46.8 Q47 46.4 45.6 42.6Z" fill="${O}"/>` +
      `<ellipse cx="31.6" cy="46" rx="4.6" ry="2.8" fill="${BLUSH}"/><ellipse cx="68.4" cy="46" rx="4.6" ry="2.8" fill="${BLUSH}"/>` +
      eyes + topHat + ball,
      "pc seal " + mood, hat ? "0 -12 100 112" : "0 -15 100 115");
  };

  // ---------- the clown bear, sitting with a paw on a striped ball (100-unit art) ----------
  // One outline weight everywhere. Body, legs and arms are one silhouette: every fur shape is
  // stroked first (double width), then all are filled on top, so the only outline is the outer edge.
  const BEAR = "#d9a066", BEAR_IN = "#fbe3c4";
  const BW = 3.4;
  const union = (paths, fill, w = BW) =>
    `<g stroke="${O}" stroke-width="${w * 2}" stroke-linejoin="round" stroke-linecap="round" fill="${O}">${paths.map(d => `<path d="${d}"/>`).join("")}</g>` +
    `<g fill="${fill}">${paths.map(d => `<path d="${d}"/>`).join("")}</g>`;
  const ruffPath = (cx, cy, rx, ry, k, bulge) => {
    let d = "";
    for (let i = 0; i <= k; i++) {
      const t = (i / k) * Math.PI * 2, P = [cx + rx * Math.cos(t), cy + ry * Math.sin(t)];
      if (!i) { d = `M${f(P[0])} ${f(P[1])}`; continue; }
      const t0 = ((i - 1) / k) * Math.PI * 2, sp = (Math.PI * 2) / k, m1 = t0 + sp * 0.12, m2 = t0 + sp * 0.88;
      d += ` C${f(cx + rx * bulge * Math.cos(m1))} ${f(cy + ry * bulge * Math.sin(m1))} ${f(cx + rx * bulge * Math.cos(m2))} ${f(cy + ry * bulge * Math.sin(m2))} ${f(P[0])} ${f(P[1])}`;
    }
    return d + "Z";
  };
  // striped circus ball: yellow with red bands that curve like a real ball
  const stripyBall = (cx, cy, r, a = RED, b = YELLOW) => {
    const top = `${f(cx)} ${f(cy - r)}`, bot = `${f(cx)} ${f(cy + r)}`;
    const band = (r1, r2, right) => right
      ? `M${top} A${f(r2)} ${f(r)} 0 0 1 ${bot} A${f(r1)} ${f(r)} 0 0 0 ${top}Z`
      : `M${top} A${f(r2)} ${f(r)} 0 0 0 ${bot} A${f(r1)} ${f(r)} 0 0 1 ${top}Z`;
    return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${b}"/>` +
      `<path d="M${top} A${f(r * 0.3)} ${f(r)} 0 0 1 ${bot} A${f(r * 0.3)} ${f(r)} 0 0 1 ${top}Z" fill="${a}"/>` +
      `<path d="${band(r * 0.62, r * 0.88, true)}" fill="${a}"/><path d="${band(r * 0.62, r * 0.88, false)}" fill="${a}"/>` +
      `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="none" stroke="${O}" stroke-width="${BW}"/>`;
  };

  // the neck ruffle, pleated: a flat deeper stripe in every fold
  const ruffle = (c, pleats = "full", cx = 48, cy = 60.5, rx = 24, ry = 8.4, k = 12) => {
    const d = ruffPath(cx, cy, rx, ry, k, 1.22), deep = c === YELLOW ? "#f2b43a" : c;
    let folds = "";
    for (let i = 0; i < k; i++) {
      const t = (i / k) * Math.PI * 2, P = (a, r) => `${f(cx + rx * r * Math.cos(a))} ${f(cy + ry * r * Math.sin(a))}`;
      if (pleats === "full") {
        // run in to the neck, narrow there and widening to the edge (width in real units, not angle)
        const Q = (r, w) => { const nx = -rx * Math.sin(t), ny = ry * Math.cos(t), n = Math.hypot(nx, ny);
          return [cx + rx * r * Math.cos(t), cy + ry * r * Math.sin(t), nx / n * w, ny / n * w]; };
        const [ax, ay, au, av] = Q(0.08, 0.3), [bx, by, bu, bv] = Q(0.99, 2.1);
        folds += `M${f(ax - au)} ${f(ay - av)} L${f(ax + au)} ${f(ay + av)} L${f(bx + bu)} ${f(by + bv)} L${f(bx - bu)} ${f(by - bv)}Z `;
      } else folds += `M${P(t - 0.11, 0.5)} L${P(t + 0.11, 0.5)} L${P(t + 0.2, 0.99)} L${P(t - 0.2, 0.99)}Z `;
    }
    return g(`<path d="${d}" fill="${c}"/>`, BW) + `<path d="${folds}" fill="${deep}"/>` +
      g(`<path d="${d}" fill="none"/>`, BW);
  };
  // bear({ hat: "cone" | "jester", ruff: colour, mood: "happy" | "idle" })
  const bear = (o = {}) => {
    const hat = o.hat || "jester", lift = o.lift == null ? 6 : o.lift, ruffC = o.ruff || YELLOW, mood = o.mood || "happy";
    const fur = [
      // body, sitting: a soft pear
      "M48 54 C63 54 72 66 72 80 C72 93 63 100 48 100 C33 100 24 93 24 80 C24 66 33 54 48 54Z",
      // feet stick forward
      "M24 92 C24 84 31 82 36 84 C42 86 44 94 40 100 C36 105 26 104 24 98Z",
      "M72 92 C72 84 65 82 60 84 C54 86 52 94 56 100 C60 105 70 104 72 98Z",
      // left arm rests on the tummy-side, paw by the foot
      "M30 62 C22 66 18 76 20 84 C21 89 27 90 30 86 C32 80 33 72 36 66Z",
      // right arm reaches over to the ball
      "M63 63 C72 63 82 66 89 71 C94 74 94 80 89 81 C83 82 76 80 68 77Z",
    ];
    // round ears up on top of the head, each its own outlined shape; the head is outlined over them
    const ears = g(`<circle cx="27.6" cy="17.6" r="9" fill="${BEAR}"/><circle cx="68.4" cy="17.6" r="9" fill="${BEAR}"/>`, BW) +
      `<circle cx="26.6" cy="16.8" r="4.6" fill="#ffb8c8"/><circle cx="69.4" cy="16.8" r="4.6" fill="#ffb8c8"/>`;
    const head = g(`<path d="M48 14 C64 14 72 25 72 37 C72 50 62 58 48 58 C34 58 24 50 24 37 C24 25 32 14 48 14Z" fill="${BEAR}"/>`, BW);
    const eyes = mood === "happy"
      ? g(`<path d="M37 37 Q40 33.6 43 37 M53 37 Q56 33.6 59 37" fill="none"/>`, 3)
      : `<circle cx="40" cy="36" r="3.3" fill="${O}"/><circle cx="56" cy="36" r="3.3" fill="${O}"/><circle cx="41.1" cy="34.8" r="1" fill="#fff"/><circle cx="57.1" cy="34.8" r="1" fill="#fff"/>`;
    const face =
      `<ellipse cx="48" cy="46" rx="10.5" ry="7.6" fill="${BEAR_IN}"/>` +
      `<ellipse cx="31.4" cy="44" rx="4.4" ry="2.7" fill="${BLUSH}"/><ellipse cx="64.6" cy="44" rx="4.4" ry="2.7" fill="${BLUSH}"/>` +
      eyes +
      g(`<path d="M43.6 49.6 Q45.8 52.2 48 49.6 Q50.2 52.2 52.4 49.6" fill="none"/>`, 2.8) +
      g(`<circle cx="48" cy="43.4" r="4.2" fill="${RED}"/>`, BW) + `<circle cx="46.6" cy="42.1" r="1.1" fill="#fff" opacity=".8"/>`;
    const hatArt = hat === "jester"
      ? `<g transform="translate(0 ${-lift})">` + g(`<path d="M48 20 C46 9 42 1 34 -1 C31 -1.4 30 1.4 32.4 2.6 C37 6 38.4 14 37.4 21Z" fill="${TEAL}"/>` +
          `<path d="M48 20 C50 9 54 1 62 -1 C65 -1.4 66 1.4 63.6 2.6 C59 6 57.6 14 58.6 21Z" fill="${RED}"/>` +
          `<path d="M34 25 C33 21 34 18.6 37 18.4 C44 17.2 52 17.2 59 18.4 C62 18.6 63 21 62 25 C53 23 43 23 34 25Z" fill="${YELLOW}"/>`, BW) +
        g(`<circle cx="31.4" cy="-0.6" r="3.6" fill="${YELLOW}"/><circle cx="64.6" cy="-0.6" r="3.6" fill="${YELLOW}"/>`, BW) + `</g>`
      : `<g transform="rotate(8 50 18)">` + g(`<path d="M38.6 19.6 L50 -3 L61.4 19.6 Q50 23 38.6 19.6Z" fill="${YELLOW}"/>`, BW) +
        `<circle cx="46.4" cy="12.4" r="1.9" fill="${RED}"/><circle cx="54" cy="14.4" r="1.9" fill="${TEAL}"/><circle cx="50.4" cy="5.4" r="1.6" fill="${PINK}"/>` +
        g(`<circle cx="50" cy="-4.4" r="4.2" fill="${RED}"/>`, BW) + `</g>`;
    return svg(
      `<ellipse cx="54" cy="104" rx="34" ry="3.6" fill="#000" opacity=".08"/>` +
      stripyBall(87, 91, 13) +
      union(fur, BEAR) +
      `<ellipse cx="48" cy="82" rx="12" ry="11" fill="${BEAR_IN}"/>` +
      `<ellipse cx="31" cy="95" rx="4.4" ry="4.8" fill="${BEAR_IN}"/><ellipse cx="65" cy="95" rx="4.4" ry="4.8" fill="${BEAR_IN}"/>` +
      `<ellipse cx="24.4" cy="85" rx="3.4" ry="2.6" fill="${BEAR_IN}"/><ellipse cx="88.6" cy="76.6" rx="3.6" ry="2.6" fill="${BEAR_IN}"/>` +
      ruffle(ruffC, o.pleats || "full") +
      ears + head + face + hatArt,
      "pc bear " + mood, hat === "jester" ? `0 ${f(-10 - lift)} 104 ${f(118 + lift)}` : "0 -12 104 120");
  };

  // ---------- the win parade: a little circus train ----------
  const place = (art, x, y, w, h) => art.replace("<svg", `<svg x="${x}" y="${y}" width="${w}" height="${h}"`);
  const wheel = (cx, cy, r) => g(`<circle cx="${cx}" cy="${cy}" r="${r}" fill="${YELLOW}"/>`, 2) +
    `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.32)}" fill="${O}"/>`;

  const cottonCandy = () => svg(
    g(`<path d="M27 21 L27 38" fill="none"/>`, 1.6) +
    g(`<path d="M27 8 C31 8 33.6 10.6 33.2 13.4 C35.6 15 35 19.6 31.6 20.4 C30 22.6 24 22.6 22.4 20.4 C19 19.6 18.4 15 20.8 13.4 C20.4 10.6 23 8 27 8Z" fill="${LILAC}"/>`, 1.7) +
    g(`<path d="M15 19 L15 38" fill="none"/>`, 1.6) +
    g(`<path d="M15 3.6 C20 3.6 23 6.8 22.6 10.2 C25.4 12 24.8 17.6 20.6 18.6 C18.8 21.2 11.2 21.2 9.4 18.6 C5.2 17.6 4.6 12 7.4 10.2 C7 6.8 10 3.6 15 3.6Z" fill="#ffc2dc"/>`, 1.8) +
    `<ellipse cx="12" cy="9.6" rx="2.4" ry="1.5" fill="#fff" opacity=".55"/>`,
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

  return { tent, tree, balloons, oneBalloon, horse, bear, grass, bunting, awning, ticket, kernel, popcorn, seal, flagPath, O,
    cottonCandy, drum, wagon, engine, train, PARADE,
    colors: { O, CREAM, BLUSH, RED, PINK, TEAL, YELLOW, LILAC, SKY, LEAF, WOOD, SEAL } };
})();
