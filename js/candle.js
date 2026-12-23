// Cake Stacks win show: a big cake on a cake stand springs up from the bottom of the screen with a squash and
// stretch, a candle pops into the swirl of cream on top, a gust of wind blows it out, puffs of smoke rise away,
// then a shower of bright outlined sprinkles; the big cake sinks back down as the win card comes.
// The cakes take turns, one per win: Strawberry, Black Forest, Blueberry, Lemon, Honey Cake (Jaime's picks), and round
// again. menu.html shows all five, each with its own topper where the candle would stand (CAKE_WIN.art).
window.CAKE_WIN = (() => {
  "use strict";
  const O = "#7a4e32", NS = "http://www.w3.org/2000/svg", SMOKE = "#d6cfe2";
  const SPONGE = "#f9e3c4", CREAM = "#fffaf3", CHERRY = "#ff8a9a", JAM = "#e86a86", BERRY = "#f0647c", LEAF = "#7ccf95";
  const TURN_KEY = "cakestacks:wincake";      // whose turn it is, kept on this device
  const CARD_AT = 3500;                       // when the win card may come, in ms after the win
  let live = null;                            // the show on screen, if any

  // ---- the cakes, drawn in a 40-wide box like the little ones (ART.cake): as many tiers as the board is wide ----
  const f = v => (+v).toFixed(2);
  const rng = seed => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  function tiers(n) {
    const plateY = 35, top = 6, th = (plateY - top) / n;
    return Array.from({ length: n }, (_, t) => { const w = 28 - t * (16 / Math.max(1, n - 1)) * 0.9;
      return { t, w, x: 20 - w / 2, y: plateY - (t + 1) * th, th, r: Math.min(2.4, th / 3) }; });
  }
  // the lower edge of an icing band, drawn right to left from (x+w, yb)
  function edge(T, kind, seed) {
    const dripK = kind === "wave" ? 0 : 1; if (kind === "wave") kind = "drip";
    const { w, th } = T;
    if (kind === "crumb") { const m = Math.max(6, Math.round(w / (th * 0.17))), d = w / m; return Array(m).fill(`a${f(d / 2)} ${f(th * 0.07)} 0 0 1 ${f(-d)} 0`).join(" "); }
    if (kind === "scallop") { const m = Math.max(3, Math.round(w / (th * 0.42))), d = w / m; return Array(m).fill(`a${f(d / 2)} ${f(th * 0.15)} 0 0 1 ${f(-d)} 0`).join(" "); }
    if (kind === "drip") {
      let m = Math.round(w / Math.min(2.1, th * 0.3)); if (m % 2 === 0) m++;
      const d = w / m, R = rng(seed), lens = [0.95, 0.3, 0.65, 0.15, 0.8, 0.45]; let s = "";
      for (let i = 0; i < m; i++) {
        if (i % 2) s += ` a${f(d / 2)} ${f(d / 2)} 0 0 0 ${f(-d)} 0`;
        else { const L = lens[Math.floor(R() * lens.length)] * th * 0.27 * dripK; s += ` v${f(L)} a${f(d / 2)} ${f(d / 2)} 0 0 1 ${f(-d)} 0 v${f(-L)}`; }
      }
      return s;
    }
    return `h${f(-w)}`;
  }
  // one tier: sponge, whatever goes on the sponge, the icing with its lower edge, then the outline
  function tier(T, col, sw, px, kind, fhK, onSponge, sponge) {
    const { x, y, w, th, r } = T, fh = th * fhK;
    const box = `x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(th)}" rx="${f(r)}"`;
    const e = edge(T, kind, 7 + T.t * 13);
    let s = `<rect ${box} fill="${sponge || SPONGE}"/>` + (onSponge || "");
    s += `<path d="M${f(x)} ${f(y + fh)} V${f(y + r)} a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(-r)} H${f(x + w - r)} a${f(r)} ${f(r)} 0 0 1 ${f(r)} ${f(r)} V${f(y + fh)} ${e} Z" fill="${col}"/>`;
    s += `<path d="M${f(x + w)} ${f(y + fh)} ${e}" fill="none" stroke="${O}" stroke-width="${f(2 * px)}" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += `<rect ${box} fill="none" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    return s;
  }
  const filling = (T, at, jam) => `<rect x="${f(T.x)}" y="${f(T.y + T.th * at)}" width="${f(T.w)}" height="${f(T.th * 0.1)}" fill="${CREAM}"/>
    <rect x="${f(T.x)}" y="${f(T.y + T.th * (at + 0.1))}" width="${f(T.w)}" height="${f(T.th * 0.055)}" fill="${jam || JAM}"/>`;
  function layers(T, from, count, col) {
    let s = "";
    for (let j = 1; j <= count; j++) {
      const at = from + (1 - from) * j / (count + 1), h = 0.05, over = (at + h) * T.th - (T.th - T.r);
      const inset = over > 0 ? T.r - Math.sqrt(Math.max(0, T.r * T.r - over * over)) : 0;
      s += `<rect x="${f(T.x + inset)}" y="${f(T.y + T.th * at)}" width="${f(T.w - 2 * inset)}" height="${f(T.th * h)}" fill="${col}"/>`;
    }
    return s;
  }
  // crumbs: specks scattered over a band of a tier
  function crumbs(T, y0, y1, count, cols, seed) {
    const R = rng(seed); let s = "";
    for (let j = 0; j < count; j++) { const x = T.x + 0.9 + R() * (T.w - 1.8), y = T.y + T.th * (y0 + R() * (y1 - y0));
      s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(0.16 + R() * 0.14)}" fill="${cols[j % cols.length]}"/>`; }
    return s;
  }
  function hexagon(x, y, h, px) {      // a piece of honeycomb, resting on y
    const pts = [0, 1, 2, 3, 4, 5].map(i => { const a = Math.PI / 3 * i; return f(x + h * Math.cos(a)) + " " + f(y - h * 0.87 + h * Math.sin(a)); }).join(" L");
    return `<path d="M${pts}Z" fill="#ffc93c" stroke="${O}" stroke-width="${f(2 * px)}" stroke-linejoin="round"/><circle cx="${f(x)}" cy="${f(y - h * 0.87)}" r="${f(h * 0.32)}" fill="#f29f1f"/>`;
  }
  // honey running down from the top of a tier
  function honey(T, px) {
    const H = { x: T.x + T.w * 0.14, w: T.w * 0.72, th: T.th, t: 3 }, e = edge(H, "drip", 23);
    return `<path d="M${f(H.x)} ${f(T.y)} H${f(H.x + H.w)} V${f(T.y + T.th * 0.2)} ${e} Z" fill="#f7b02e" stroke="${O}" stroke-width="${f(2 * px)}" stroke-linejoin="round"/>`;
  }
  function flower(x, y, r, px) {       // a small white flower, centred on x, y
    let s = "";
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
      s += `<circle cx="${f(x + r * 0.62 * Math.cos(a))}" cy="${f(y + r * 0.62 * Math.sin(a))}" r="${f(r * 0.46)}" fill="#fff" stroke="${O}" stroke-width="${f(1.8 * px)}"/>`; }
    return s + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.56)}" fill="#fff"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 0.34)}" fill="#ffc93c" stroke="${O}" stroke-width="${f(1.4 * px)}"/>`;
  }
  function cherry(x, y, r, px, lean) {
    if (!lean) return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${CHERRY}" stroke="${O}" stroke-width="${f(2 * px)}"/>`;
    return `<path d="M${f(x)} ${f(y - r * 0.8)} q${f(lean * r * 0.2)} ${f(-r * 1.1)} ${f(lean * r * 1.1)} ${f(-r * 1.5)}" fill="none" stroke="${O}" stroke-width="${f(1.8 * px)}" stroke-linecap="round"/>
      <circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${CHERRY}" stroke="${O}" stroke-width="${f(2 * px)}"/>`;
  }
  function strawberry(x, y, s, px) {   // y = where it rests
    return `<g transform="translate(${f(x)} ${f(y - 2.1 * s)}) scale(${f(s)})">
      <path d="M0 -1.2 C1.5 -2 2.4 -.6 1.6 .6 C1.1 1.4 .5 1.9 0 2.1 C-.5 1.9 -1.1 1.4 -1.6 .6 C-2.4 -.6 -1.5 -2 0 -1.2Z" fill="${BERRY}" stroke="${O}" stroke-width="${f(2 * px / s)}" stroke-linejoin="round"/>
      <circle cx="-.7" cy=".1" r=".2" fill="${CREAM}"/><circle cx=".7" cy=".1" r=".2" fill="${CREAM}"/><circle cx="0" cy="1" r=".2" fill="${CREAM}"/>
      <path d="M-1.3 -1.6 L0 -1 L1.3 -1.6 L.7 -.75 L0 -.35 L-.7 -.75Z" fill="${LEAF}" stroke="${O}" stroke-width="${f(1.4 * px / s)}" stroke-linejoin="round"/></g>`;
  }
  // a piped swirl of cream for the candle to stand in
  const swirl = (y, sw, px) => `<path d="M-3.4 0 C-4.3 -1.3 -2.9 -2.3 -2 -1.8 C-1.9 -3.1 1.9 -3.1 2 -1.8 C2.9 -2.3 4.3 -1.3 3.4 0 Z" transform="translate(20 ${f(y)}) scale(1.2)" fill="${CREAM}" stroke="${O}" stroke-width="${f(2.2 * px)}" stroke-linejoin="round"/>
    <path d="M-2 -1.8 q.5 .7 1.2 .8 M2 -1.8 q-.5 .7 -1.2 .8" transform="translate(20 ${f(y)}) scale(1.2)" fill="none" stroke="${O}" stroke-width="${f(1.6 * px)}" stroke-linecap="round"/>`;
  // a side-on cake stand: a flat plate, a waisted stem and a foot
  function stand(sw, px, lace) {
    let s = `<path d="M16.4 37 Q18.8 39.6 14.6 41.8 H25.4 Q21.2 39.6 23.6 37 Z" fill="${CREAM}" stroke="${O}" stroke-width="${sw}" stroke-linejoin="round"/>
      <rect x="11.6" y="41.5" width="16.8" height="1.7" rx=".85" fill="${CREAM}" stroke="${O}" stroke-width="${sw}"/>`;
    if (lace) for (let i = 0; i < 15; i++) s += `<circle cx="${f(4.6 + i * 2.2)}" cy="37.3" r="1.1" fill="#fff" stroke="${O}" stroke-width="${f(1.6 * px)}"/>`;
    s += `<rect x="2.6" y="35" width="34.8" height="2.3" rx="1.15" fill="${CREAM}" stroke="${O}" stroke-width="${sw}"/>`;
    return s;
  }

  function blueberry(x, y, r, px) {   // y = its centre
    return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#5f8fe0" stroke="${O}" stroke-width="${f(2 * px)}"/>
      <path d="M${f(x - r * 0.38)} ${f(y - r * 0.3)} l${f(r * 0.38)} ${f(r * 0.3)} l${f(r * 0.38)} ${f(-r * 0.3)} M${f(x)} ${f(y - r * 0.5)} v${f(r * 0.5)}" fill="none" stroke="#3a62b8" stroke-width="${f(1.5 * px)}" stroke-linecap="round"/>`;
  }
  function lemon(x, y, r, px, rot) {   // half a slice, flat side down at y
    return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot || 0})">
      <path d="M${f(-r)} 0 A${f(r)} ${f(r)} 0 0 1 ${f(r)} 0 Z" fill="#ffbf2f" stroke="${O}" stroke-width="${f(2 * px)}" stroke-linejoin="round"/>
      <path d="M${f(-r * 0.68)} ${f(-r * 0.1)} A${f(r * 0.68)} ${f(r * 0.68)} 0 0 1 ${f(r * 0.68)} ${f(-r * 0.1)} Z" fill="#fff6c9"/>
      <path d="M0 ${f(-r * 0.1)} V${f(-r * 0.76)} M0 ${f(-r * 0.1)} L${f(-r * 0.5)} ${f(-r * 0.56)} M0 ${f(-r * 0.1)} L${f(r * 0.5)} ${f(-r * 0.56)}" stroke="#ffbf2f" stroke-width="${f(1.5 * px)}" stroke-linecap="round"/></g>`;
  }
  const leaf = (x, y, d, px) => `<path d="M0 0 C${f(d * 0.4)} -1.5 ${f(d * 1.7)} -1.6 ${f(d * 2.2)} -.5 C${f(d * 1.5)} .2 ${f(d * 0.6)} .3 0 0Z" transform="translate(${f(x)} ${f(y)})" fill="${LEAF}" stroke="${O}" stroke-width="${f(1.6 * px)}" stroke-linejoin="round"/>`;

  // The flavours, in the order the wins cycle through them. Every one stands on the cake stand and seats the candle in a cream swirl.
  // row: the fruit set out along the foot of every tier. half = half a fruit's width, gap = spacing in fruit widths.
  const FLAVOURS = [
    { name: "Strawberry", icing: "#ffd6e0", edge: "scallop", fh: 0.32, jam: JAM, lace: true,
      row: { half: (th, step) => 1.6 * Math.min(0.8, step / 2.6), gap: 1.45, draw: (x, y, h, px) => strawberry(x, y + 0.15, h / 1.6, px) },
      top: px => strawberry(20 - 4.7, 6.1, 0.85, px) + strawberry(20 + 4.7, 6.1, 0.85, px),
      crown: px => strawberry(20, 4.6, 1.75, px) },
    { name: "Black Forest", icing: "#fffaf3", sponge: "#c99a72", edge: "drip", fh: 0.36, jam: "#c84f6c", lace: false,
      row: { half: (th, step) => Math.min(0.95, th * 0.15), gap: 1.9, draw: (x, y, h, px, i) => cherry(x, y - h * 0.95, h, px, 0) },
      top: px => cherry(20 - 4.9, 6 - 1.25, 1.45, px, -1) + cherry(20 + 4.9, 6 - 1.25, 1.45, px, 1),
      // two cherries on one stalk, in front of two shards of chocolate
      crown: px => `<path d="M17.2 3.6 L15.9 -2.6 L19.6 3.2 Z M22.6 3.4 L24.6 -1.8 L21 3 Z" fill="#a87650" stroke="${O}" stroke-width="${f(1.8 * px)}" stroke-linejoin="round"/>
        <path d="M18.3 0.6 Q18.6 -3 20.4 -4.4 Q21.6 -2.6 21.7 0.4" fill="none" stroke="${O}" stroke-width="${f(1.8 * px)}" stroke-linecap="round"/>
        <path d="M20.4 -4.4 q1.7 -1.2 3 -.2 q-1.4 1.1 -3 .2Z" fill="${LEAF}" stroke="${O}" stroke-width="${f(1.5 * px)}" stroke-linejoin="round"/>` + cherry(20 - 1.75, 1.9, 1.7, px, 0) + cherry(20 + 1.75, 1.7, 1.7, px, 0) },
    { name: "Blueberry", icing: "#a8d8fa", edge: "wave", fh: 0.34, jam: "#6f8fe0", lace: false,
      row: { half: (th, step) => Math.min(0.85, step * 0.36), gap: 1.5, draw: (x, y, h, px) => blueberry(x, y - h * 0.9, h, px) },
      top: px => blueberry(20 - 5.6, 6 - 1.0, 1.0, px) + blueberry(20 - 4.3, 6 - 1.15, 1.2, px) + blueberry(20 + 5.6, 6 - 1.0, 1.0, px) + blueberry(20 + 4.3, 6 - 1.15, 1.2, px),
      crown: px => leaf(20 + 1.4, 0.4, 1.1, px) + blueberry(20 - 1.65, 2.2, 1.55, px) + blueberry(20 + 1.65, 2.2, 1.55, px) + blueberry(20, -0.3, 1.7, px) },
    { name: "Lemon", icing: "#ffe48f", edge: "scallop", fh: 0.32, jam: "#ffc93c", lace: true,
      row: { half: (th, step) => Math.min(2.3, th * 0.36), gap: 1.12, draw: (x, y, h, px) => lemon(x, y, h, px, 0) },
      top: px => leaf(20 - 6.4, 5.9, -0.6, px) + leaf(20 + 6.4, 5.9, 0.6, px) + lemon(20 - 4.5, 6, 2.5, px, -12) + lemon(20 + 4.5, 6, 2.5, px, 12),
      // a whole round of lemon standing up, with two small flowers at its foot
      crown: px => `<circle cx="20" cy="0.2" r="3.3" fill="#ffbf2f" stroke="${O}" stroke-width="${f(2 * px)}"/><circle cx="20" cy="0.2" r="2.35" fill="#fff6c9"/>
        <path d="M20 -2.1 V2.5 M17.7 .2 H22.3 M18.4 -1.4 L21.6 1.8 M21.6 -1.4 L18.4 1.8" stroke="#ffbf2f" stroke-width="${f(1.5 * px)}" stroke-linecap="round"/>` + flower(20 - 2.9, 2.5, 1.1, px) + flower(20 + 2.9, 2.5, 1.1, px) },
    // Russian honey cake (medovik): thin honey sponges with cream between, a coat of golden crumbs, a run of honey from the top
    { name: "Honey Cake", icing: "#dba35c", sponge: "#f3c77e", edge: "crumb", fh: 0.3, lace: true,
      onSponge: T => layers(T, 0.3, 3, CREAM) + crumbs(T, 0.36, 0.94, Math.round(T.w * 0.5), ["#c98a45", "#dba35c"], 31 + T.t),
      onIcing: (T, px, top) => crumbs(T, 0.05, 0.26, Math.round(T.w * 1.1), ["#b9793a", "#f6d9a4", "#c98a45"], 5 + T.t) + (top ? honey(T, px) : ""),
      row: { half: (th, step) => Math.min(1.0, th * 0.15), gap: 1.7, draw: (x, y, h, px, j, t) => j % 5 === (t * 2 + 1) % 5 ? flower(x, y - h * 0.95, h * 1.15, px) : hexagon(x, y, h, px) },   // a flower here and there among the honeycomb
      top: px => hexagon(20 - 5.9, 6, 1.0, px) + hexagon(20 - 4.5, 6, 1.25, px) + flower(20 + 5.9, 6 - 0.95, 0.95, px) + flower(20 + 4.4, 6 - 1.25, 1.3, px),
      crown: px => leaf(20 - 0.6, 3.4, -1, px) + leaf(20 + 0.6, 3.4, 1, px) + flower(20 - 1.9, 1.6, 1.5, px) + flower(20 + 1.9, 1.6, 1.5, px) + flower(20, -0.5, 1.8, px) }
  ];
  function make(i, n, k) {
    const F = FLAVOURS[i], px = 1 / k, sw = f(2.6 * px), Ts = tiers(n);
    let back = stand(sw, px, F.lace), extras = "";
    const step = n > 1 ? (Ts[0].w - Ts[1].w) / 2 : 2.4;
    Ts.forEach(T => {
      back += tier(T, F.icing, sw, px, F.edge, F.fh, F.onSponge ? F.onSponge(T) : filling(T, 0.5, F.jam), F.sponge);
      if (F.onIcing) back += F.onIcing(T, px, T.t === n - 1);
      if (F.row && T.t < n - 1 && (n < 5 || (n - 2 - T.t) % 2 === 0)) {   // on tall cakes, every other tier, so it does not crowd                       // fruit all the way along the foot of the tier above
        const h = F.row.half(T.th, step), span = T.w - 2 * h - 0.5, m = Math.max(2, Math.round(span / (2 * h * F.row.gap)) + 1);
        for (let j = 0; j < m; j++) extras += F.row.draw(T.x + h + 0.25 + span * j / (m - 1), T.y, h, px, j, T.t);
      }
    });
    return { back: back + extras + F.top(px), front: swirl(6.25, sw, px), lift: 6.2, seatY: 4.7, name: F.name };
  }
  let turn = null;
  function nextCake() {
    if (turn === null) { try { turn = Math.floor(+localStorage.getItem(TURN_KEY)) || 0; } catch (e) { turn = 0; } }
    const i = ((turn % FLAVOURS.length) + FLAVOURS.length) % FLAVOURS.length;
    turn = (i + 1) % FLAVOURS.length;
    try { localStorage.setItem(TURN_KEY, turn); } catch (e) { /* private mode: the turns still go round until the page closes */ }
    return i;
  }

  function sprinkles() {
    const cols = ["#ff6f91", "#ffc93c", "#4cc27a", "#5b9bf0", "#a47bf0", "#ff9a4d"];
    const box = document.createElement("div"); box.className = "sprinkles big";
    for (let s = 0; s < 110; s++) {
      const i = document.createElement("i");
      i.style.left = (Math.random() * 104 - 2) + "%";
      i.style.background = cols[s % cols.length];
      i.style.animationDuration = 2.2 + Math.random() * 1.6 + "s";
      i.style.animationDelay = Math.random() * 0.9 + "s";
      i.style.setProperty("--spin", (Math.random() * 720 - 360) + "deg");
      box.appendChild(i);
    }
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 5200);
    return box;
  }

  const el = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };
  const clamp = x => Math.max(0, Math.min(1, x));
  const out = x => 1 - Math.pow(1 - clamp(x), 2);                                   // ease out
  const back = x => 1 + 2.4 * Math.pow(x - 1, 3) + 1.4 * Math.pow(x - 1, 2);       // a little overshoot

  // the smoke: round puffs leave the wick one after another, rise with a small sway, grow, and fade.
  // Returns draw(ms since the flame went out).
  function smokePuffs(g, wx, wy) {
    const puffs = [0, 1, 2, 3, 4, 5].map(j => ({ c: el("circle", { fill: SMOKE, stroke: O, "stroke-width": 2.4, opacity: 0 }, g),
      at: j * 150, side: j % 2 ? 1 : -1, rise: 215 - j * 22, big: 16 - j * 1.2 }));
    return ms => puffs.forEach(p => {
      const u = (ms - p.at) / 1150;
      if (u <= 0 || u >= 1) { p.c.setAttribute("opacity", 0); return; }
      const e = out(u);
      p.c.setAttribute("cx", (wx + p.side * Math.sin(u * 5) * 12 + 30 * e * e).toFixed(1));   // the gust carries them a little to the right
      p.c.setAttribute("cy", (wy - 6 - p.rise * e).toFixed(1));
      p.c.setAttribute("r", (4 + (p.big - 4) * out(u * 1.6)).toFixed(1));
      p.c.setAttribute("opacity", u > 0.62 ? ((1 - u) / 0.38).toFixed(2) : 1);
    });
  }

  function stop() {
    if (!live) return;
    cancelAnimationFrame(live.raf); live.fx.remove(); if (live.box) live.box.remove();
    live = null;
  }

  // n: the board's size (the big cake has that many tiers)
  function show(n) {
    stop();
    const W = Math.min(250, innerWidth * 0.66), H = innerHeight, cx = innerWidth / 2, base = H - 24;   // the plate's bottom
    const k = W / 40, C = make(nextCake(), n, k), lift = C.lift * k, topY = C.seatY;                   // one cake unit in px; this win's cake; the candle's seat
    const fx = document.createElementNS(NS, "svg");
    fx.setAttribute("aria-hidden", "true");
    fx.style.cssText = "position:fixed;left:0;top:0;width:100%;height:100%;z-index:5;pointer-events:none;overflow:visible";
    fx.innerHTML = `
      <g id="cw-smoke"></g>
      <g id="cw-spring"><g transform="translate(${cx - 20 * k} ${base - 37 * k - lift}) scale(${k})">${C.back}
        <g id="cw-cd" transform="translate(20 ${topY}) scale(0)">
          <rect x="-1.5" y="-9" width="3" height="9" rx=".8" fill="#ffb0c0"/>
          <path d="M-1.4 -6.6 L1.4 -8.1 M-1.4 -3.6 L1.4 -5.1 M-1.4 -.6 L1.4 -2.1" stroke="#fff" stroke-width=".7"/>
          <rect x="-1.5" y="-9" width="3" height="9" rx=".8" fill="none" stroke="${O}" stroke-width=".55"/>
          <path d="M0 -9 V-10.6" stroke="${O}" stroke-width=".5" stroke-linecap="round"/>
          <g id="cw-fl" transform="translate(0 -10.6)"><path d="M0 0 C-2.1 -1 -1.8 -3.8 0 -5.8 C1.8 -3.8 2.1 -1 0 0 Z" fill="#ffd36b" stroke="${O}" stroke-width=".55"/>
            <path d="M0 -.8 C-.9 -1.3 -.75 -2.5 0 -3.4 C.75 -2.5 .9 -1.3 0 -.8 Z" fill="#ff9f6b"/></g>
        </g>${C.front}</g></g>
      <g id="cw-wind" fill="none" stroke="${O}" stroke-width="2.8" stroke-linecap="round"></g>`;
    document.body.appendChild(fx);
    const q = id => fx.querySelector("#" + id);
    const spring = q("cw-spring"), cd = q("cw-cd"), fl = q("cw-fl"), wind = q("cw-wind");
    const wickX = cx, wickY = base - 37 * k - lift + (topY - 10.6) * k;                    // the wick on screen
    const lines = [0, 1, 2].map(() => { const p = el("path", { d: "M-12 0 q3 -3.4 6 0 t6 0 t6 0 t6 0" }, wind); p.style.opacity = 0; return p; });
    const smoke = smokePuffs(q("cw-smoke"), wickX, wickY);
    const T = { up: 250, upDur: 700, candle: 1050, blow: 1500, out: 1880, smoke: 1900, sprink: 2350, sink: 3300 };
    const me = live = { fx, box: null, raf: 0 };
    const t0 = performance.now();
    let sprinkled = false;
    const step = now => {
      if (live !== me) return;
      const s = now - t0, drop = 40 * k + 40 + lift;
      // the spring up: waiting below the screen, stretched as it shoots up, a squash as it lands, a wobble to settle
      let ty = 0, sx = 1, sy = 1;
      const u = (s - T.up) / T.upDur;
      if (u < 0) ty = drop;
      else if (u < 0.45) { const e = out(u / 0.45); ty = drop * (1 - e) - 18 * e; sx = 0.82; sy = 1.22; }
      else if (u < 0.62) { const e = (u - 0.45) / 0.17; ty = -18 * (1 - e); sx = 0.82 + 0.4 * e; sy = 1.22 - 0.42 * e; }
      else if (u < 1) { const e = (u - 0.62) / 0.38, w = Math.sin(e * Math.PI * 2.2) * (1 - e); sx = 1 + 0.2 * w; sy = 1 - 0.2 * w; }
      const v = (s - T.sink) / 260; if (v > 0) ty = Math.pow(Math.min(1, v), 2) * (drop + 20);       // and sinks back down as the card comes
      spring.setAttribute("transform", `translate(${cx} ${(base + ty).toFixed(1)}) scale(${sx.toFixed(3)} ${sy.toFixed(3)}) translate(${-cx} ${-base})`);
      // the candle pops into the swirl of cream
      const pu = clamp((s - T.candle) / 300);
      cd.setAttribute("transform", `translate(20 ${topY}) scale(${pu > 0 ? back(pu).toFixed(3) : 0})`);
      // the flame flickers, leans hard away from the gust, then goes out
      let fs = 1, lean = Math.sin(s / 90) * 5;
      if (s > T.blow + 260) lean = 30;
      if (s > T.out) fs = Math.max(0, 1 - (s - T.out) / 140);
      fl.setAttribute("transform", `translate(0 -10.6) rotate(${lean.toFixed(1)}) scale(${(fs * (1 + Math.sin(s / 70) * 0.06)).toFixed(3)} ${fs.toFixed(3)})`);
      // the gust: wavy dashes rushing in from the left edge at flame height
      lines.forEach((p, j) => { const w = (s - T.blow - j * 70) / 460;
        if (w <= 0 || w >= 1) { p.style.opacity = 0; return; }
        p.style.opacity = w > 0.75 ? (1 - w) / 0.25 : 1;
        p.setAttribute("transform", `translate(${((wickX - 22) * out(w)).toFixed(1)} ${(wickY - 8 + (j - 1) * 10).toFixed(1)})`); });
      smoke(s - T.smoke);
      if (s >= T.sprink && !sprinkled) { sprinkled = true; me.box = sprinkles(); }
      if (s < 5400) me.raf = requestAnimationFrame(step); else { fx.remove(); if (live === me) live = null; }
    };
    me.raf = requestAnimationFrame(step);
  }

  // a cake on its own, for the menu: where the candle would stand, its own special topper sits in the swirl
  function art(i, n) { const C = make(i, n, 3.7); return `<svg viewBox="1.5 0 37 44" style="overflow:visible" aria-hidden="true">${C.back}${FLAVOURS[i].crown(1 / 3.7)}${C.front}</svg>`; }
  return { show, stop, CARD_AT, art };
})();
