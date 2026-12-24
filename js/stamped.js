/* Sunny Stacks' win surprise: stamped! An ink pad slides up under the win card, a big wooden library
 * stamp drops onto it, swings up over the card and thumps down on the win sound's own thump. The card
 * squashes and springs back, and is left with a crooked red "WELL SPELLED!" mark beside Sunny.
 * Flat house style, drawn in code. It floats over the card and never catches a tap.
 *   WinStamp.start(dialog, { calm, onDab, onThump })   // dialog: the open win card; onDab: called as the stamp
 *                                                      // drops onto the ink pad; onThump: as it lands on the card
 *   WinStamp.stop()                             // the card closed: everything goes, the mark too
 * WinStamp.T0 is how long after start the stamp lands, in seconds. */
window.WinStamp = (() => {
  "use strict";
  const O = "#7a4e32", INK = "#d6453d", NS = "http://www.w3.org/2000/svg";
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const seg = (t, a, b) => clamp((t - a) / (b - a));
  const easeOut = (k) => 1 - Math.pow(1 - k, 3);
  const easeIn = (k) => k * k * k;
  const easeIO = (k) => k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  const back = (k, s = 1.70158) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);

  // Everything is drawn around the middle of the mark, which is (0, 0): the free corner of the card,
  // right of Sunny. On a narrow card the whole show shrinks with it.
  const MARK = { right: 59.5, top: 51, rot: -11 };   // the mark's middle, from the card's top right corner
  const T_PAD = 0.35, T_DAB = 1.05, T0 = 2.0, T_END = T0 + 1.5;

  // ---- the rubber stamp: knob handle, turned neck, wooden mount with its label, red rubber die ----
  function stamp(x, y, rot, sx, sy) {
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)}) scale(${(sx * 1.32).toFixed(3)} ${(sy * 1.32).toFixed(3)})" stroke="${O}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path d="M-12 -52 C-12 -66 -8 -72 -8 -84 H8 C8 -72 12 -66 12 -52Z" fill="#e7b57e"/>
    <path d="M-9.5 -74 H9.5 M-11 -62 H11" stroke="#c98a4e" stroke-width="2.4"/>
    <path d="M-26 -98 C-26 -116 26 -116 26 -98 C26 -88 16 -82 0 -82 C-16 -82 -26 -88 -26 -98Z" fill="#e7b57e"/>
    <rect x="-21" y="-54" width="42" height="13" rx="5" fill="#c98a4e"/>
    <rect x="-57" y="-42" width="114" height="33" rx="7" fill="#d9a066"/>
    <rect x="-40" y="-35" width="80" height="19" rx="3" fill="#fffdf6" stroke-width="2"/>
    <text x="0" y="-21.5" text-anchor="middle" font-family="'Special Elite', monospace" font-size="9.5" fill="${INK}" stroke="none">WELL SPELLED!</text>
    <rect x="-51" y="-10" width="102" height="10" rx="2.5" fill="${INK}"/>
    </g>`;
  }
  // ---- the mark it leaves: a crooked red frame, two lines of type ----
  const MARK_SVG = `<g transform="rotate(${MARK.rot})"><rect x="-49" y="-27" width="98" height="54" rx="7" fill="none" stroke="${INK}" stroke-width="3.6" stroke-dasharray="70 3 44 4 96 2 60 3"/><rect x="-43.5" y="-21.5" width="87" height="43" rx="4" fill="none" stroke="${INK}" stroke-width="1.5"/>
    <text x="0" y="-2.5" text-anchor="middle" font-family="'Special Elite', monospace" font-size="18" fill="${INK}">WELL</text><text x="0" y="16.5" text-anchor="middle" font-family="'Special Elite', monospace" font-size="16.5" fill="${INK}">SPELLED!</text></g>`;
  // ---- the ink pad: an open tin, red pad, lid standing behind ----
  function inkpad(x, y, pressed) {
    return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" stroke="${O}" stroke-width="3" stroke-linejoin="round">
    <path d="M-60 -30 L-70 -50 Q-72 -56 -65 -56 H65 Q72 -56 70 -50 L60 -30Z" fill="#8fb3c9"/>
    <path d="M-36 -30 v6 M36 -30 v6" stroke-width="5" stroke-linecap="round"/>
    <path d="M-74 0 L-60 -27 H60 L74 0Z" fill="${INK}"/>
    ${pressed ? `<path d="M-58 -5 L-51 -19 H51 L58 -5Z" fill="#b5352f" stroke="none"/>` : ""}
    <rect x="-76" y="-1" width="152" height="28" rx="8" fill="#8fb3c9"/>
    <rect x="-40" y="4" width="80" height="18" rx="9" fill="#fffdf6" stroke-width="2"/>
    <text x="0" y="18" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="12.5" letter-spacing="1.5" fill="${INK}" stroke="none">INK PAD</text></g>`;
  }
  // ---- the stamp's path: drop onto the pad, lift, swing over, hang, SLAM, rock, lift away ----
  // g: { padX, padY: the ink pad; sky: how far above the mark the top of the screen is }
  function stampPose(t, g) {
    const padTop = g.padY - 13, HANG = { x: 4, y: -96, r: MARK.rot + 10 }, DOWN = 27;
    if (t < T_PAD + 0.25) return null;
    if (t < T_DAB) { const k = easeIn(seg(t, T_PAD + 0.25, T_DAB)); return { x: g.padX, y: lerp(-g.sky - 70, padTop, k), r: lerp(-14, 0, k), q: 0 }; }
    if (t < T_DAB + 0.2) { const q = Math.sin(seg(t, T_DAB, T_DAB + 0.2) * Math.PI); return { x: g.padX, y: padTop + 3 * q, r: 0, q: 0.1 * q }; }
    if (t < T0 - 0.36) { const k = easeIO(seg(t, T_DAB + 0.2, T0 - 0.36)); return { x: lerp(g.padX, HANG.x, k), y: lerp(padTop, HANG.y, k) - Math.sin(k * Math.PI) * 60, r: lerp(0, HANG.r, k), q: 0 }; }
    if (t < T0 - 0.1) { const k = seg(t, T0 - 0.36, T0 - 0.1); return { x: HANG.x, y: HANG.y - 16 * Math.sin(k * Math.PI / 2), r: HANG.r + 4 * k, q: -0.04 * k }; }   // wind-up
    if (t < T0) { const k = easeIn(seg(t, T0 - 0.1, T0)); return { x: lerp(HANG.x, 0, k), y: lerp(HANG.y - 16, DOWN, k), r: lerp(HANG.r + 4, MARK.rot, k), q: -0.08 }; }
    if (t < T0 + 0.34) { const u = t - T0; return { x: 0, y: DOWN, r: MARK.rot + Math.sin(u * 30) * 3 * Math.exp(-u * 9), q: 0.16 * Math.exp(-u * 14) }; }      // pressed, rocking
    const k = seg(t, T0 + 0.34, T0 + 1.0); if (k >= 1) return null;
    const rise = Math.max(498, g.sky + 200);
    return { x: 150 * easeIn(k), y: DOWN - rise * (0.4 * easeOut(k) + 0.6 * easeIn(k)), r: MARK.rot + 40 * k, q: 0 };
  }
  function draw(t, g) {
    let f = "";
    // the ink pad slides up, waits, slides away after the thump
    const pin = seg(t, T_PAD, T_PAD + 0.35), pout = seg(t, T0 + 0.9, T0 + 1.3);
    if (pin > 0 && pout < 1) f += inkpad(g.padX, g.padY + lerp(g.drop, 0, back(pin, 1.3)) + g.drop * easeIn(pout), t > T_DAB + 0.2);
    // ink flecks from the thump
    for (let i = 0; i < 7; i++) { const u = t - T0; if (u < 0 || u > 0.5) break; const a = -Math.PI * (0.1 + i * 0.13) + 0.2, d = 46 + 90 * (1 - Math.exp(-u * 7)); f += `<circle cx="${(Math.cos(a) * d * 1.2).toFixed(1)}" cy="${(10 + Math.sin(a) * d * 0.7 + 260 * u * u).toFixed(1)}" r="${(3.4 * (1 - u / 0.5) + (i % 2)).toFixed(1)}" fill="${INK}"/>`; }
    // three flat twinkles on the sound's twinkle
    [[0.8, -49, -34, 9], [0.89, 45, 38, 7], [0.98, -43, 40, 6]].forEach(([at, x, y, R]) => {
      const k = seg(t, T0 + at, T0 + at + 0.5); if (k <= 0 || k >= 1) return;
      const r = R * Math.sin(k * Math.PI) * 1.2, q = r * 0.3;
      f += `<path d="M${x} ${y - r} L${x + q} ${y - q} L${x + r} ${y} L${x + q} ${y + q} L${x} ${y + r} L${x - q} ${y + q} L${x - r} ${y} L${x - q} ${y - q}Z" fill="#ffc24a" stroke="${O}" stroke-width="2" stroke-linejoin="round" transform="rotate(${(k * 60).toFixed(0)} ${x} ${y})"/>`;
    });
    const p = stampPose(t, g);
    // while it is pressed down the stamp rides the card's squash, so it stays on its mark
    const ride = t >= T0 ? 1 - seg(t, T0 + 0.34, T0 + 0.6) : 0;
    if (p) f += stamp(p.x + (g.sx - 1) * g.fromMid * ride, p.y + (1 - g.sy) * g.toFoot * ride, p.r, 1 + p.q, 1 - p.q);
    return f;
  }

  let layer = null, mark = null, card = null, raf = 0, squashed = false;
  const scaleOf = (w) => Math.min(1, w / 330);
  // the mark sits in the card itself, so it stays put (and squashes with the card) however the page moves
  function putMark() {
    if (!card || mark) return;
    const k = scaleOf(card.offsetWidth), b = card.clientLeft || 0;
    mark = document.createElementNS(NS, "svg");
    mark.setAttribute("class", "win-mark"); mark.setAttribute("aria-hidden", "true"); mark.setAttribute("viewBox", "-54 -37 108 74");
    mark.style.cssText = `position:absolute;pointer-events:none;width:${(108 * k).toFixed(1)}px;height:${(74 * k).toFixed(1)}px;right:${((MARK.right - 54) * k - b).toFixed(1)}px;top:${((MARK.top - 37) * k - b).toFixed(1)}px`;
    mark.innerHTML = MARK_SVG;
    card.appendChild(mark);
  }
  function stop() {
    cancelAnimationFrame(raf); raf = 0;
    if (layer) { layer.remove(); layer = null; }
    if (mark) { mark.remove(); mark = null; }
    if (card && squashed) { card.style.transform = ""; card.style.transformOrigin = ""; }
    card = null; squashed = false;
  }
  function start(dialog, o = {}) {
    stop();
    card = dialog;
    if (document.fonts && document.fonts.load) { document.fonts.load("18px 'Special Elite'").catch(() => {}); document.fonts.load("800 12px Nunito").catch(() => {}); }
    if (o.calm) { putMark(); return; }   // reduced motion: the card simply carries its mark
    // the show's own layer. It goes in the browser's top layer, over the open dialog; where a browser
    // cannot do that it sits inside the dialog instead, and the card then keeps still.
    layer = document.createElement("div");
    layer.className = "win-stampfx"; layer.setAttribute("aria-hidden", "true");
    layer.innerHTML = `<svg xmlns="${NS}"><g></g></svg>`;
    const stage = layer.firstChild.firstChild;
    let top = false;
    try { if (layer.showPopover) { layer.setAttribute("popover", "manual"); document.body.appendChild(layer); layer.showPopover(); top = true; } } catch (e) { layer.remove(); layer.removeAttribute("popover"); }
    if (!top) dialog.appendChild(layer);
    const t0 = performance.now();
    let g = null, dabbed = false, thumped = false;
    const measure = () => {
      const r = dialog.getBoundingClientRect(), k = scaleOf(r.width), H = innerHeight;
      const mx = r.right - MARK.right * k, my = r.top + MARK.top * k;
      const padY = Math.min(r.bottom + 145 * k, H - 34 * k);
      g = { k, mx, my, padX: -17, padY: (padY - my) / k, sky: my / k, drop: (H - padY) / k + 70, sx: 1, sy: 1, fromMid: (mx - r.left - r.width / 2) / k, toFoot: (r.bottom - my) / k };
      stage.setAttribute("transform", `translate(${mx.toFixed(1)} ${my.toFixed(1)}) scale(${k.toFixed(4)})`);
    };
    const frame = (now) => {
      if (!layer) return;
      if (!dialog.open) { stop(); return; }
      const t = (now - t0) / 1000;
      if (t >= 0.33) {
        // where the card is: read while it is at rest (before the thump and after it has settled)
        if (!g || t < T0 || t > T0 + 1.2) measure();
        if (!dabbed && t >= T_DAB) { dabbed = true; if (o.onDab && t < T0) o.onDab(); }
        if (!thumped && t >= T0) { thumped = true; putMark(); if (o.onThump) o.onThump(); }
        if (top && t >= T0) {
          // the card takes the thump: squashed down, springs back
          const u = t - T0, r = u < 1.2 ? Math.exp(-u * 6.5) * Math.cos(u * 2 * Math.PI * 4.2) : 0;
          squashed = true; dialog.style.transformOrigin = "50% 100%";
          g.sx = 1 + 0.05 * r; g.sy = 1 - 0.075 * r;
          dialog.style.transform = r ? `scale(${g.sx.toFixed(4)},${g.sy.toFixed(4)})` : "";
        }
        stage.innerHTML = draw(t, g);
      }
      if (t < T_END) raf = requestAnimationFrame(frame);
      else { raf = 0; layer.remove(); layer = null; }   // the mark stays for as long as the card is open
    };
    raf = requestAnimationFrame(frame);
  }
  return { start, stop, T0 };
})();
