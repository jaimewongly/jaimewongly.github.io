// Ducks Ahoy!: every picture. House rules: flat fills, the warm-brown outline #7a4e32, round joins and caps,
// no gradients, gloss, blur or glow. Inner details carry no outline. Every id inside a drawing is unique per call (uid()).
//
// API (game.js and wins.js rely on exactly this):
//   ART.O, ART.PAL                 the outline colour and the palette
//   ART.boat(len, look, small)     a top-down toy boat, horizontal, bow to the right: <svg viewBox="0 0 len*40 40">
//                                  look 0..3 = the four boats of the fleet:
//                                    0: the 4-long, a blue ferry      1: a 3-long, a mint sailboat (sail furled on the boom)
//                                    2: a 3-long, a pink steamer      3: the 2-long, a lilac rowboat with oars
//                                  small (optional, ADDED): true = a bolder, simpler drawing for tiny squares (the 14px mini board)
//   ART.duck()                     the rubber duck, side view, floating: <svg viewBox="0 0 40 40"> (body in g.duck-body,
//                                  its ripple in g.duck-ripple, which stays still while the body bobs)
//   ART.miss()                     calm ripple rings: "nothing here" (white on water)    <svg viewBox="0 0 40 40">
//   ART.hit()                      the secret "found something!" float, on their water   <svg viewBox="0 0 40 40"> (float in g.float-bob)
//   ART.bonk()                     a splash burst laid over one of YOUR toys they found  <svg viewBox="0 0 40 40">
//   ART.nope()                     a soft dot: "no toy can be here" (toys never touch)   <svg viewBox="0 0 40 40">
//   ART.ornament()                 the title plate's corner ornament (duck in g.orn-bob) <svg viewBox="0 0 40 40">
//   ART.favicon()                  a data: URL for the tab icon
//   ART.backdrop()                 the page wallpaper (the Harbour): <svg class="backdrop" width="100%" height="100%">.
//                                  It has NO viewBox of its own: give it the size of the screen (position: fixed; inset: 0)
//                                  and its two inner scenes pin themselves to the top and the bottom at any screen shape.
// ADDED:
//   ART.PAL.dock, dockLedge, dockTop, carve      the honey-oak dock frame round the board (flat; ledge = its flat shadow)
//   ART.PAL.water, water2, waterLine, waveMark   the two water-square teals, the line between squares, the wave-mark tint
//   ART.wave()                     a tiny wave mark to sprinkle on a few water squares    <svg viewBox="0 0 40 40">
//   ART.splashRing()               ripple rings for a landing shot: g.ring.r1 (inner), g.ring.r2 (outer), g.drops
//                                  (each has transform-origin at the centre, so the game can scale and fade them)
//   ART.dockCurl()                 a small carved curl for the dock frame's corners        <svg viewBox="0 0 24 24">
window.ART = (() => {
  "use strict";
  const O = "#7a4e32";
  const PAL = {
    duck: "#ffd45e", wing: "#f2bb38", beak: "#ffad5c", cheek: "#ffb0c0", cream: "#fffaf3",
    water: "#86d2dc", water2: "#91d8e0", waterLine: "#74c6d2", waveMark: "#b9e9ef", foam: "#ffffff", float: "#ff8a7a",
    hulls: ["#a9ccf4", "#a6deac", "#ffb7c9", "#c9b8f0"], glass: "#cdeaf7",
    deck: "#fff1d6", plank: "#efd7ad", wood: "#e3b079", pink: "#ff9fb2",
    dock: "#d9a066", dockLedge: "#b97f4a", dockTop: "#ecc48f", carve: "#9c6a3c",
  };
  let n = 0; const uid = (p) => `da-${p}${++n}`;
  const sw = (w) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const svg = (w, h, body, cls = "") => `<svg class="${cls}" viewBox="0 0 ${w} ${h}" aria-hidden="true" overflow="visible">${body}</svg>`;
  const P = (d, fill, w) => `<path d="${d}" fill="${fill}"${w ? " " + sw(w) : ""}/>`;
  const C = (cx, cy, r, fill, w) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"${w ? " " + sw(w) : ""}/>`;
  const R = (x, y, w, h, r, fill, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"${s ? " " + sw(s) : ""}/>`;
  const LN = (d, col, w) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;

  // Jaime's duck (Bath Time, 2026-12-23): one of the house birds, with the songbird tuft, beak with a mouth line,
  // tall oval eye with a glint, cheek, and a soft wing (a flat shape, no line)
  const DUCK = `<g class="duck-body"><path d="M19.9 9.4q-1.6-2.8.6-3.4 0 1.2.7 1.9.3-2.5 2.5-2.2-1 1.3-.3 3.3" fill="${PAL.duck}" ${sw(1.8)}/>` +
    `<path d="M5.6 19.6C7.6 21.6 10.6 22 13.4 21 13 19.8 12.8 18.4 12.8 17 12.8 12.4 16.4 8.8 21 8.8S29.2 12.4 29.2 17C29.2 18.6 28.8 20 28 21.2 31.8 22 33.8 24.6 32.6 27.2 31.2 30.6 27 32.4 22 32.4H15.6C9.4 32.4 4.6 27 5.6 19.6Z" fill="${PAL.duck}" ${sw(2)}/>` +
    `<path d="M12.2 23.2c2.2-2 6.4-1.6 7.8 1-.9 3.2-5 4.4-7.4 2.8.8-1.2.6-2.6-.4-3.8Z" fill="${PAL.wing}"/>` +
    `<path d="M28.3 13.4l6 2.9-5.8 2.9Z" fill="${PAL.beak}" ${sw(1.6)}/><path d="M29.4 16.3h3.6" fill="none" ${sw(1.1)}/>` +
    `<ellipse cx="24.3" cy="14.2" rx="1.35" ry="1.95" fill="${O}"/><circle cx="24.8" cy="13.3" r=".55" fill="#fff"/>` +
    `<ellipse cx="22.3" cy="18.9" rx="2.3" ry="1.5" fill="${PAL.cheek}"/></g>`;
  // the little ripple the duck sits in (drawn over its base, so it reads as floating)
  const ripple = (col) => `<g class="duck-ripple">${LN("M2.6 33.4q2.9-2.5 5.8 0M12.4 34.6q3.2 1.9 6.4 0t6.4 0M31 33.4q2.9-2.5 5.8 0", col, 1.9)}</g>`;

  // ---------- the fleet (top-down toys, bow to the right) ----------
  // a hull: round stern on the left, straight sides, a blunt rounded bow on the right
  const hullD = (x0, x1, y0, y1, b, r) => `M${x0 + r} ${y0}H${x1 - b}C${x1 - b * 0.42} ${y0} ${x1} ${20 - (y1 - y0) * 0.2} ${x1} 20` +
    `C${x1} ${20 + (y1 - y0) * 0.2} ${x1 - b * 0.42} ${y1} ${x1 - b} ${y1}H${x0 + r}Q${x0} ${y1} ${x0} ${y1 - r}V${y0 + r}Q${x0} ${y0} ${x0 + r} ${y0}Z`;
  // a life ring seen from above: cream ring, four pink bands
  const ring = (cx, cy, w, bg) => C(cx, cy, 5.4, PAL.cream, w) +
    `<circle cx="${cx}" cy="${cy}" r="3.7" fill="none" stroke="${PAL.pink}" stroke-width="2.3" stroke-dasharray="2.4 3.41" stroke-dashoffset="1.2"/>` + C(cx, cy, 2, bg, w * 0.75);
  // a funnel seen from above: a banded rim round the dark of the pipe
  const funnel = (cx, cy, band, w) => C(cx, cy, 5.6, band, w) + C(cx, cy, 3.9, PAL.cream) + C(cx, cy, 2.5, "#b08a6c");
  // short deck planks: a few flat dashes, never a full stripe pattern
  const planks = (list) => LN(list.map(([x, y, l]) => `M${x} ${y}h${l}`).join(""), PAL.plank, 1.5);
  const porthole = (cx, cy, r, w) => C(cx, cy, r, PAL.glass, w) + LN(`M${cx - r * 0.45} ${cy - r * 0.1}a${r * 0.5} ${r * 0.5} 0 0 1 ${r * 0.4}-${r * 0.42}`, "#fff", 1);

  function boat(len, look = 0, small = false) {
    const L = len * 40, k = ((look % 4) + 4) % 4, col = PAL.hulls[k];
    const W = small ? 3.3 : 2, w = small ? 2.8 : 1.6;          // hull line, deck-part line
    let s = "";
    if (k === 0) {            // the ferry: cabin with three skylights and a funnel, life ring aft, pennant at the bow
      s += P(hullD(3.5, L - 3.5, 6, 34, 34, 8), col, W) + P(hullD(8.5, L - 11, 10.6, 29.4, 27, 5), PAL.deck);
      if (!small) s += planks([[13, 14.5, 9], [16, 25.5, 10], [L - 50, 15.5, 9], [L - 48, 24.5, 11], [L - 34, 20, 7]]);
      const cx0 = L * 0.27, cw = L * 0.4;
      s += R(cx0, 10.4, cw, 19.2, 5.5, "#ffd3dc", w);
      if (small) s += C(cx0 + cw * 0.3, 20, 4.4, PAL.glass, 2.4) + C(cx0 + cw * 0.72, 20, 4.6, PAL.pink, 2.4);
      else {
        s += R(cx0 + 3, 13.2, cw - 6, 13.6, 3.4, PAL.cream);
        s += porthole(cx0 + 10.5, 20, 3.5, 1.4) + porthole(cx0 + 21.5, 20, 3.5, 1.4) + porthole(cx0 + 32.5, 20, 3.5, 1.4);
        s += funnel(cx0 + cw - 12, 20, PAL.pink, w);
        s += ring(24, 20, w, PAL.deck);
        s += P(`M${L - 21} 20l-12.5-4.6 2.6 4.6-2.6 4.6Z`, PAL.pink, 1.5) + C(L - 20.5, 20, 1.9, PAL.wood, 1.4);
      }
    } else if (k === 1) {     // the sailboat: mast, the sail furled along the boom, a cockpit with a tiller, a hatch forward
      s += P(hullD(3.5, L - 3.5, 6.6, 33.4, 42, 11), col, W) + P(hullD(8.5, L - 12, 11.2, 28.8, 33, 7), PAL.deck);
      if (!small) {
        s += planks([[L - 45, 15.6, 8], [L - 44, 24.4, 9], [L - 20, 20, 6]]);
        s += R(10.5, 13.6, 13, 12.8, 4.5, PAL.plank) + LN("M9 20h9.5", O, 4.6) + LN("M9 20h9.5", PAL.wood, 1.8);
        s += porthole(L - 27, 20, 3.5, 1.4);
      }
      const mx = L * 0.56;
      s += R(small ? 14 : 27, 15.6, mx - (small ? 14 : 27), 8.8, 4.4, PAL.cream, w);
      if (!small) s += LN(`M${mx - 31} 16.9v6.2M${mx - 21} 16.9v6.2M${mx - 11} 16.9v6.2`, PAL.pink, 2);
      s += C(mx, 20, small ? 5 : 4.1, PAL.wood, w) + (small ? "" : C(mx, 20, 1.3, O));
    } else if (k === 2) {     // the steamer: wheelhouse with a windscreen and a funnel, life ring aft, a coil of rope forward
      s += P(hullD(3.5, L - 3.5, 6, 34, 32, 9), col, W) + P(hullD(8.5, L - 11, 10.6, 29.4, 25, 5.5), PAL.deck);
      if (!small) s += planks([[L - 50, 15, 8], [L - 27, 20, 7]]);
      s += R(32, 10.4, 34, 19.2, 5.5, "#d9cdf5", w);
      if (small) s += C(44, 20, 4.6, "#8fd3b0", 2.4) + R(55.5, 14, 6, 12, 2.6, PAL.glass, 2.2);
      else {
        s += R(35, 13.2, 28, 13.6, 3.4, PAL.cream);
        s += funnel(45, 20, "#9fdcb8", w) + R(56.6, 14.4, 5.2, 11.2, 2.2, PAL.glass, 1.4);
        s += ring(20, 20, w, PAL.deck);
        // the rope: a flat coil with one loose end
        s += LN(`M${L - 39} 24.6q5.4 2.6 8.6-1.6`, O, 4.4) + LN(`M${L - 39} 24.6q5.4 2.6 8.6-1.6`, "#f0cf9c", 1.6);
        s += C(L - 42, 20, 5.5, "#f0cf9c", w) + `<circle cx="${L - 42}" cy="20" r="2.9" fill="none" stroke="#c99b63" stroke-width="1.3"/>` + C(L - 42, 20, 0.9, "#c99b63");
      }
    } else {                  // the rowboat: two bench seats and a pair of oars trailing in the water
      const oar = (f) => { const y = (v) => 20 + f * v; const d = `M${L * 0.52} ${y(-3.6)}L${L * 0.34} ${y(-15.6)}`;
        return LN(d, O, small ? 5 : 4.4) + LN(d, PAL.wood, small ? 1.6 : 1.7) +
          `<ellipse cx="${L * 0.3}" cy="${y(-16.2)}" rx="${small ? 6 : 5.6}" ry="${small ? 3 : 2.7}" transform="rotate(${f * 23} ${L * 0.3} ${y(-16.2)})" fill="${PAL.cream}" ${sw(small ? 2.4 : 1.5)}/>`; };
      s += P(hullD(3.5, L - 3.5, 8, 32, 30, 9), col, W) + P(hullD(8.5, L - 11.5, 12.4, 27.6, 22, 5), PAL.deck);
      if (!small) s += planks([[L - 24, 20, 7], [11, 17, 5], [11, 23, 5]]);
      s += R(L * 0.24, 10, small ? 7 : 6, 20, 2.6, PAL.wood, w);
      if (!small) s += R(L * 0.6, 10.6, 6, 18.8, 2.6, PAL.wood, w);
      s += oar(1) + oar(-1);
      if (!small) s += C(L * 0.39, 8.4, 1.7, O) + C(L * 0.39, 31.6, 1.7, O);
    }
    return svg(L, 40, s, "boat" + (small ? " boat-small" : ""));
  }

  const duck = () => svg(40, 40, DUCK + ripple(PAL.foam), "duck");

  // "nothing here": two calm rings, the outer one broken, and a centre drop
  const miss = () => svg(40, 40, `<g fill="none" stroke="${PAL.foam}" stroke-width="2.3" stroke-linecap="round" opacity=".92">` +
    `<circle cx="20" cy="20" r="11" stroke-dasharray="19 7.5 24 7.5 4.1 7" transform="rotate(-28 20 20)"/><circle cx="20" cy="20" r="5.4"/></g>` + C(20, 20, 1.5, PAL.foam), "miss");

  // "found something!": a fishing float, coral over cream, bobbing in a ripple. It gives nothing away about what is under it.
  const hit = () => svg(40, 40, `<ellipse cx="20" cy="29.6" rx="12" ry="3.8" fill="none" stroke="${PAL.foam}" stroke-width="2.1" opacity=".92"/>` +
    `<g class="float-bob"><g transform="rotate(-10 20 21)">${R(18.5, 4.6, 3, 8.5, 1.5, PAL.cream, 1.6)}${C(20, 4.9, 2.5, PAL.float, 1.6)}` +
    P("M10.8 20.4a9.2 9.2 0 0 0 18.4 0Z", PAL.cream) + P("M10.8 20.4a9.2 9.2 0 0 1 18.4 0Z", PAL.float) +
    `<circle cx="20" cy="20.4" r="9.2" fill="none" ${sw(2)}/>` + LN("M10.8 20.4h18.4", O, 1.6) + LN("M14.4 16.6a6.2 6.2 0 0 1 3.6-3.4", "#ffc2b8", 1.7) + `</g></g>` +
    LN("M12.6 30.6q7.4 3 14.8 0", PAL.foam, 2.3), "hit");

  // a splash burst over one of your own toys: cream with the brown line, so it reads on any colour
  const burstD = (() => { let d = ""; const N = 9; for (let i = 0; i < N * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / N, q = i % 2 ? 6.8 : 11.8;
    d += (i ? "L" : "M") + (20 + q * Math.cos(a)).toFixed(1) + " " + (20.6 + q * Math.sin(a)).toFixed(1); } return d + "Z"; })();
  const bonk = () => svg(40, 40, P(burstD, PAL.cream, 2) + C(20, 20.6, 3.1, PAL.pink) +
    C(5.6, 9.4, 2.1, PAL.cream, 1.5) + C(34.8, 11.6, 1.7, PAL.cream, 1.5) + C(33.4, 32.6, 2.1, PAL.cream, 1.5), "bonk");

  const nope = () => svg(40, 40, `<circle cx="20" cy="20" r="3" fill="#ffffff" opacity=".6"/>`, "nope");

  const wave = () => svg(40, 40, LN("M8 17q3.2-3.4 6.4 0t6.4 0M19.5 25.5q3.2-3.4 6.4 0t6.4 0", PAL.waveMark, 2.2), "wave");

  const splashRing = () => { const o = `style="transform-box:view-box;transform-origin:20px 20px"`, f = `fill="none" stroke="${PAL.foam}" stroke-linecap="round"`;
    return svg(40, 40, `<g class="ring r2" ${o}><circle cx="20" cy="20" r="14" ${f} stroke-width="2"/></g>` +
      `<g class="ring r1" ${o}><circle cx="20" cy="20" r="8" ${f} stroke-width="2.4"/></g>` +
      `<g class="drops" ${o}>${[[20, 3.2], [35.6, 13], [33, 33], [7, 33], [4.4, 13]].map(([x, y]) => C(x, y, 1.6, PAL.foam)).join("")}</g>`, "splash-ring"); };

  // a carved curl for the dock frame (Stuffy Sort's carving: a dark cut with a pale lower lip, and a leaf)
  const dockCurl = () => { const d = "M3 19.6c6.6.4 13.6-2.4 14-8.2.3-4.4-5.4-5.6-6.4-2-.7 2.6 2.2 3.8 3.3 2";
    return svg(24, 24, `<g transform="translate(0 1.2)">${LN(d, "#e9b57c", 2)}</g>` + LN(d, PAL.carve, 2) +
      P("M5.4 16.6q-1.2-5.2 3-7.4 1.6 4.4-3 7.4Z", "#c98d55", 0) + LN("M5.4 16.6q-1.2-5.2 3-7.4 1.6 4.4-3 7.4Z", PAL.carve, 1.5), "dock-curl"); };

  // the ornament: the same duck, bobbing in a little pool of harbour water
  const ornament = () => svg(40, 40, `<ellipse cx="20" cy="33" rx="18" ry="5.6" fill="${PAL.water}" ${sw(2)}/>` +
    `<g class="orn-bob">${DUCK}</g>` + LN("M11.6 35.2q3.2 1.8 6.4 0t6.4 0", PAL.foam, 1.8), "orn");

  const favicon = () => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">` +
    `<circle cx="20" cy="20" r="18.4" fill="${PAL.water}" stroke="${O}" stroke-width="2.6"/><g transform="translate(1.3 .2) scale(.95)">${DUCK}</g>` +
    LN("M12.4 33.4q3.2 1.7 6.4 0t6.4 0", "#fff", 1.9) + `</svg>`);

  // ---------- the Harbour (wallpaper) ----------
  // Two scenes in one svg. Each is a 390 x 600 frame that fits the screen (never cropped), one pinned to the top and one to
  // the bottom, and each is drawn far wider than its frame, so a wide desktop shows more harbour instead of a stretched one.
  // Everything is pale and low in contrast: the header covers the middle of the skyline and the board sits on plain water.
  function backdrop() {
    const SKY = "#ecf7f7", SEA = "#d8f0f3", X0 = -660, X1 = 1050;
    const cloud = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-30 0Q-30-14-14-13Q-6-28 10-20Q30-20 30 0Z" fill="#fff" ${sw((2 / k).toFixed(2))}/>`;
    // the sun: Noon & Moon's (eight chunky rays under a round face), in house yellow
    const sun = (x, y, k) => { let d = ""; const f = (a, r) => (20 + r * Math.cos(a)).toFixed(1) + " " + (20 + r * Math.sin(a)).toFixed(1);
      for (let i = 0; i < 8; i++) { const a = -Math.PI / 2 + i * Math.PI / 4; d += `M${f(a - 0.34, 10)}L${f(a - 0.07, 17.4)}Q${f(a, 19.6)} ${f(a + 0.07, 17.4)}L${f(a + 0.34, 10)}Z`; }
      return `<g transform="translate(${x - 20 * k} ${y - 20 * k}) scale(${k})">${P(d, "#ffc27a", 2.2)}${C(20, 20, 12, "#ffdf85", 2.2)}` +
        `<ellipse cx="13.4" cy="23" rx="2.3" ry="1.5" fill="${PAL.cheek}"/><ellipse cx="26.6" cy="23" rx="2.3" ry="1.5" fill="${PAL.cheek}"/>` +
        `<ellipse cx="16.3" cy="19.3" rx="1.38" ry="2.68" fill="${O}"/><ellipse cx="23.7" cy="19.3" rx="1.38" ry="2.68" fill="${O}"/>${LN("M18 22.8Q20 25 22 22.8", O, 1.5)}</g>`; };
    const Q = 128;                                            // the quay's top edge
    const WALLS = ["#fde6d8", "#fdf1cf", "#e6f0d6", "#ece3f6", "#fde0e6", "#fff6ea"], ROOFS = ["#f6bfae", "#cdbbe6", "#b4d9c6", "#f3cf9a"];
    let rs = 7; const rnd = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    const house = (x, w, h, wall, roof, kind) => {
      const t = Q - h, e = 3; let s = R(x, t, w, h + 2, 1.5, wall, 2);
      s += kind ? P(`M${x - e} ${t + 1}L${x + w / 2} ${t - w * 0.42}L${x + w + e} ${t + 1}Z`, roof, 2)
                : P(`M${x - e} ${t + 1}L${x + 3} ${t - 11}H${x + w - 3}L${x + w + e} ${t + 1}Z`, roof, 2);
      const cols = w > 34 ? 3 : 2, gap = w / (cols + 1);
      for (let r = 0; r * 15 + 24 < h; r++) for (let c = 1; c <= cols; c++) s += R(x + gap * c - 3, t + 7 + r * 15, 6, 7.5, 1.6, "#cfe8f1");
      const dx = x + gap * (1 + Math.floor(rnd() * cols)) - 3.5;
      return s + `<path d="M${dx} ${Q}v-9a3.5 3.5 0 0 1 7 0v9Z" fill="${roof}"/>`;
    };
    const lighthouse = (x) => { const top = 56, half = (y) => 6.2 + (y - top) * 4.6 / (Q - top);
      const band = (a, b) => `<path d="M${x - half(a)} ${a}H${x + half(a)}L${x + half(b)} ${b}H${x - half(b)}Z" fill="#fbb9ad"/>`;
      return R(x - 5.4, 41, 10.8, 13, 1.5, "#fff3c4", 2) + P(`M${x - 8} 41.6Q${x} 28 ${x + 8} 41.6Z`, "#f6bfae", 2) + C(x, 32.6, 2, "#fff6ea", 1.6) +
        `<path d="M${x - half(Q)} ${Q + 1}L${x - half(top)} ${top}H${x + half(top)}L${x + half(Q)} ${Q + 1}Z" fill="#fff6ea"/>` + band(68, 82) + band(96, 110) +
        `<path d="M${x - half(Q)} ${Q + 1}L${x - half(top)} ${top}H${x + half(top)}L${x + half(Q)} ${Q + 1}Z" fill="none" ${sw(2)}/>` +
        R(x - 9.4, 52.4, 18.8, 5, 2, "#f6bfae", 2) + `<path d="M${x - 3.4} ${Q}v-8a3.4 3.4 0 0 1 6.8 0v8Z" fill="#f6bfae"/>`; };
    // a far-off toy sailboat on the water
    const yacht = (x, y, c) => LN(`M${x} ${y - 2}v-19`, O, 1.8) + P(`M${x + 1.6} ${y - 20}L${x + 12} ${y - 4}H${x + 1.6}Z`, "#fff", 1.8) + P(`M${x - 1.6} ${y - 16}L${x - 9} ${y - 4}H${x - 1.6}Z`, "#fff", 1.8) +
      P(`M${x - 12} ${y - 2}H${x + 14}Q${x + 12} ${y + 5} ${x + 6} ${y + 5}H${x - 7}Q${x - 11} ${y + 5} ${x - 12} ${y - 2}Z`, c, 1.8);
    let town = "", bol = ""; const LH = [-430, -150, 352, 700, 985];
    for (let x = X0, i = 0; x < X1; i++) {
      const w = 26 + Math.floor(rnd() * 5) * 4, h = 30 + Math.floor(rnd() * 4) * 9;
      if (LH.length && x + 12 >= LH[0]) { town += lighthouse(LH.shift()); x += 27; continue; }
      if (i % 7 === 6) { x += 22; continue; }                   // a gap, where the hill shows through
      town += house(x, w, h, WALLS[Math.floor(rnd() * WALLS.length)], ROOFS[Math.floor(rnd() * ROOFS.length)], rnd() < 0.62); x += w + (rnd() < 0.3 ? 5 : -1);
    }
    for (let x = X0 + 31; x < X1; x += 78) bol += R(x - 3.2, Q - 7.5, 6.4, 9, 2.6, "#e3b98c", 1.8);
    let hill = `M${X0} ${Q}V96`; for (let x = X0; x < X1; x += 300) hill += `q75-34 150-6t150 6`; hill += `V${Q}Z`;
    const top = `<svg width="100%" height="100%" viewBox="0 0 390 600" preserveAspectRatio="xMidYMin meet" overflow="visible">` +
      R(X0 - 2000, -1200, X1 - X0 + 4000, 1200 + Q + 6, 0, SKY) +
      `<g opacity=".62">${sun(452, 44, 0.92)}${cloud(22, 62, 0.62)}${cloud(372, 78, 0.5)}${cloud(-118, 54, 0.8)}${cloud(604, 70, 0.74)}${cloud(-330, 70, 0.6)}${cloud(-520, 46, 0.85)}${cloud(800, 48, 0.9)}${cloud(968, 76, 0.6)}</g>` +
      P(hill, "#dcefd3") +
      `<g opacity=".6">${town}${R(X0 - 2000, Q, X1 - X0 + 4000, 12, 0, "#f3e6cf", 2)}${LN(`M${X0} ${Q + 6}H${X1}`, "#e2cfae", 1.4)}${bol}</g>` +
      `<g opacity=".55">${yacht(-96, 168, "#f9c9bd")}${yacht(520, 176, "#c9dcf6")}${yacht(842, 164, "#d9cdf5")}</g>` +
      LN([[-380, 160, 1], [-250, 186, 0], [-30, 158, 0], [58, 172, 1], [300, 160, 1], [352, 182, 0], [640, 158, 1], [730, 190, 0], [940, 178, 1]]
        .map(([x, y, two]) => `M${x} ${y}q3.5-3.6 7 0t7 0${two ? "t7 0" : ""}`).join(""), "#fff", 2) + `</svg>`;

    // the bottom: three calm bands of nearer water, a few wave marks, and the end of a wooden pier with rope between its posts
    const bandD = (y, ph) => { let d = `M${X0 - 40 + ph} ${y}`; for (let x = X0 - 40 + ph; x < X1 + 40; x += 96) d += "q24-7 48 0t48 0"; return d + `V2400H${X0 - 40 + ph}Z`; };
    const band = (y, ph, c) => P(bandD(y, ph), c) + LN(bandD(y, ph).split("V")[0], "#fff", 1.6);
    const wv = (list) => LN(list.map(([x, y]) => `M${x} ${y}q3.6-3.8 7.2 0t7.2 0`).join(""), "#fff", 2.2);
    let pier = "", rope = "";
    const PY = 574;
    for (let x = X0 + 15; x < X1; x += 120) {
      rope += `M${x + 6} ${PY - 9}q54 17 108 0`;
      pier += R(x - 7, PY - 17, 14, 24, 4.5, PAL.dock, 2.2) + R(x - 9, PY - 20, 18, 7.5, 3.5, PAL.dockTop, 2.2);
    }
    const bottom = `<svg width="100%" height="100%" viewBox="0 0 390 600" preserveAspectRatio="xMidYMax meet" overflow="visible">` +
      band(452, 0, "#cbebf0") + band(498, 40, "#bfe6ec") + band(540, 14, "#b3e0e8") +
      wv([[-560, 478], [-330, 520], [-190, 470], [-44, 524], [34, 476], [118, 520], [262, 480], [318, 526], [470, 474], [600, 518], [760, 482], [900, 522], [220, 556], [-120, 558], [560, 558]]) +
      `<g opacity=".72">${LN(rope, O, 4.6)}${LN(rope, "#f6e2bd", 1.9)}${pier}` +
      R(X0 - 2000, PY + 4, X1 - X0 + 4000, 2000, 0, PAL.dockTop, 2.2) + LN(`M${X0} ${PY + 15}H${X1}`, PAL.dock, 1.6) + `</g></svg>`;

    return `<svg class="backdrop" width="100%" height="100%" aria-hidden="true">${`<rect width="100%" height="100%" fill="${SEA}"/>`}${top}${bottom}</svg>`;
  }


  // ---------- G2 glow-up (2026-12-31): the harbour the friend picker stands in ----------
  // palScene(): the chosen friend's spot, a 130 x 180 picture: sky, the far quay with its little houses and the
  // lighthouse, the harbour water with a duck, and a plank dock in front (nail heads, a front board,
  // posts in the water, a bollard with a coil of rope) for the friend to stand on. Their feet go at y = 150.
  // cardStage(): the same idea in small for each picker card (70 x 76; feet at y = 64).
  function palScene() {
    let s = R(0, 0, 130, 180, 0, "#e6f6f6");
    s += `<path transform="translate(34 28) scale(.55)" d="M-30 0Q-30-14-14-13Q-6-28 10-20Q30-20 30 0Z" fill="#fff" ${sw(3.4)}/>`;
    // the far quay: two little houses and the lighthouse
    s += R(10, 54, 16, 16, 1, "#fde6d8", 1.4) + P("M8 55L18 45L28 55Z", "#f6bfae", 1.4) + R(15.5, 60, 5, 6, 1, "#cfe8f1");
    s += R(28, 58, 14, 12, 1, "#e6f0d6", 1.4) + P("M26.5 59L30 53H40L43.5 59Z", "#b4d9c6", 1.4) + R(32.5, 62, 5, 5, 1, "#cfe8f1");
    s += P("M104 70L106.5 40H113.5L116 70Z", "#fff6ea", 1.4) + `<path d="M105.4 52H114.6L115.1 58H104.9Z" fill="#fbb9ad"/>` + P("M104 70L106.5 40H113.5L116 70Z", "none", 1.4) +
      R(105, 34, 10, 6.5, 1, "#fff3c4", 1.4) + P("M104 34.4Q110 26 116 34.4Z", "#f6bfae", 1.4);
    s += R(-2, 69, 134, 6, 0, "#f3e6cf", 1.4);
    // the water: two calm bands, wave marks and a duck bobbing near the dock
    s += R(-2, 75, 134, 110, 0, "#a5dde5") + P("M-2 104q16-6 32 0t32 0t32 0t32 0t32 0V190H-2Z", "#95d5df");
    s += LN("M-2 104q16-6 32 0t32 0t32 0t32 0t32 0", "#fff", 1.4) + LN("M14 88q3-3 6 0t6 0M86 96q3-3 6 0t6 0M40 122q3-3 6 0t6 0", "#fff", 1.6);
    s += `<g transform="translate(18 114) scale(.5)">${P("M-14 0C-14 -10 -4 -12 2 -8C4 -16 14 -16 14 -8C14 -4 10 -2 8 -2C14 2 10 10 0 10C-10 10 -14 6 -14 0Z", PAL.duck, 3)}${P("M14 -10L21 -8L14 -6Z", PAL.beak, 2.4)}${C(9, -11, 1.6, O)}${LN("M-6 2q5 4 10 0", PAL.wing, 2.4)}</g>`;
    // the dock: posts in the water, the front board with nail heads, the deck with its plank seams
    for (const x of [12, 48, 84, 118]) s += R(x - 5, 156, 10, 30, 2.5, PAL.dockLedge, 1.6) + LN(`M${x - 2} 166v8`, "#a06a3a", 1.2);
    s += R(-4, 152, 138, 10, 2, PAL.dock, 1.8) + [8, 40, 72, 104].map((x) => C(x, 157, 1.2, O)).join("");
    s += R(-4, 130, 138, 24, 3, PAL.dockTop, 1.8);
    s += LN("M30 131.5V152.5M66 131.5V152.5M100 131.5V152.5", "#c99a5c", 1.3) + LN("M4 135H24M40 135H58M74 135H94", "#f6dcae", 1.6);
    s += C(52, 145, 1.6, "#d9a066") ;
    // a bollard with a coil of rope, at the left end of the dock
    s += `<ellipse cx="16" cy="147" rx="9" ry="2.6" fill="#c99a5c"/>` + R(11, 132, 10, 15, 3, "#8fa0a8", 1.6) + R(9, 130, 14, 5, 2.5, "#a9b8bf", 1.6) + LN("M14 136v8", "#c5d1d6", 1.6);
    s += `<ellipse cx="30" cy="146" rx="8" ry="3.4" fill="#f6e2bd" ${sw(1.5)}/><ellipse cx="30" cy="145.4" rx="4.4" ry="1.7" fill="none" stroke="#d6b98a" stroke-width="1.3"/>` + LN("M21 136Q24 142 25 145", "#f6e2bd", 2.2);
    return `<svg class="scene" viewBox="0 0 130 180" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
  }
  function cardStage() {
    let s = R(0, 0, 70, 76, 0, "#e6f6f6") + R(-2, 30, 74, 4, 0, "#f3e6cf") + R(-2, 34, 74, 40, 0, "#a5dde5");
    s += LN("M8 44q2.5-2.5 5 0t5 0M48 40q2.5-2.5 5 0t5 0", "#fff", 1.3);
    s += R(-2, 58, 74, 9, 2, PAL.dockTop, 1.4) + R(-2, 66, 74, 6, 1.5, PAL.dock, 1.4) + LN("M22 59V66M50 59V66", "#c99a5c", 1.1) + [10, 36, 60].map((x) => C(x, 69, .9, O)).join("");
    for (const x of [12, 58]) s += R(x - 3.5, 72, 7, 8, 2, PAL.dockLedge, 1.2);
    return `<svg class="stage-bg" viewBox="0 0 70 76" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${s}</svg>`;
  }
  return { palScene, cardStage, O, PAL, uid, DUCK, boat, duck, miss, hit, bonk, nope, wave, splashRing, dockCurl, ornament, favicon, backdrop };
})();
