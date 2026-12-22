/* Each game's own friend peeks over the top of its card, and how far is set by where the card is on the screen,
   straight from the scroll position (Jaime, 2026-12-21: "the friends that peek around each game card ... that's the
   peeking I'm looking for"). As a card comes up from the bottom of the screen its friend rises from behind it, is
   fully up while the card is in the middle and upper part, then sinks again as the card heads off the top. Scroll a
   little and they move a little; stop and they stay put. No timers, easing or pops. Reduced motion: a still half peek.
   On the right of the card, where the card above has no words. Never takes taps. */
(() => {
  if (/[?&]peek=side\b/.test(location.search)) return;   // the side-peekers preview replaces these
  const FRIENDS = {"carrot-patch": {"w": 68, "h": 107, "hx": 0.529, "hb": 0.7062}, "big-top-meadow": {"w": 70, "h": 110, "hx": 0.45, "hb": 0.6609}, "sock-drawer": {"w": 68, "h": 84, "hx": 0.433, "hb": 0.6244}, "teacup-cryptics": {"w": 79, "h": 78, "hx": 0.48, "hb": 0.8932}, "parcel-post": {"w": 65, "h": 89, "hx": 0.46, "hb": 0.6364}, "snowfall-stars": {"w": 67, "h": 81, "hx": 0.5, "hb": 0.5641}, "yarn-paws": {"w": 71, "h": 86, "hx": 0.433, "hb": 0.6327}, "cookie-rush": {"w": 67, "h": 96, "hx": 0.42, "hb": 0.6382}, "cozy-kitchen": {"w": 68, "h": 100, "hx": 0.42, "hb": 0.6191}, "chess-pals": {"w": 64, "h": 110, "hx": 0.48, "hb": 0.7009}, "tile-garden": {"w": 88, "h": 94, "hx": 0.592, "hb": 0.6521}, "spider-solitaire": {"w": 94, "h": 64, "hx": 0.5, "hb": 0.7673}, "slitherlink": {"w": 64, "h": 80, "hx": 0.5, "hb": 0.64}};          // id: { w, h, hx (face centre across), hb (chin, share of height) }
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // where the card's top edge is, as a share of the screen height (1 = bottom edge, 0 = top edge)
  const RISE_FROM = 0.98, RISE_TO = 0.62;     // comes up as the card climbs the lower part of the screen
  const SINK_FROM = 0.28, SINK_TO = 0.02;     // goes down as the card's top heads off the top
  const css = document.createElement("style");
  css.textContent = `
    .tile.has-peeker { z-index: 3; }
    .peeker { position: absolute; z-index: -1; pointer-events: none; will-change: transform; }
    .peeker img { display: block; width: 100%; height: 100%; }`;
  document.head.appendChild(css);
  const idOf = (tile) => {
    // finished games carry data-id; coming-soon tiles carry data-peek (no data-id, so a tap doesn't count as played)
    const a = tile.querySelector("a.tile-in[data-id], a.tile-in[data-peek]");
    return a && (a.dataset.id || a.dataset.peek);
  };
  const peekers = new Map();    // tile -> { el, rise }
  function attach(tile) {
    const id = idOf(tile), f = id && FRIENDS[id];
    if (!f) return null;
    const el = document.createElement("div"), img = new Image();
    img.src = `img/friends/${id}.png`; img.alt = ""; img.decoding = "async"; el.appendChild(img); el.className = "peeker";
    el.style.width = f.w + "px"; el.style.height = f.h + "px";
    el.style.left = Math.min(tile.offsetWidth * 0.8 - f.hx * f.w, tile.offsetWidth - f.w - 4) + "px";  // never past the card's right edge
    el.style.top = (-12 - f.hb * f.h) + "px";      // fully up: head and shoulders over the card's top edge
    const p = { el, rise: f.hb * f.h + 22 };       // this far down, it's hidden behind its card
    tile.classList.add("has-peeker"); tile.appendChild(el); peekers.set(tile, p);
    return p;
  }
  const clamp = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
  function amount(top, H) {
    if (still) return 0.5;
    const y = top / H;
    if (y > RISE_TO) return clamp((RISE_FROM - y) / (RISE_FROM - RISE_TO));
    if (y < SINK_FROM) return clamp((y - SINK_TO) / (SINK_FROM - SINK_TO));
    return 1;
  }
  let queued = false;
  function update() {
    queued = false;
    const H = innerHeight;
    for (const tile of document.querySelectorAll("#shelf .tile, #soon-shelf .tile")) {
      const r = tile.getBoundingClientRect();
      if (r.bottom < -200 || r.top > H * 1.5) continue;         // well off screen: leave it as it is
      const p = peekers.get(tile) || attach(tile);
      if (!p) continue;
      const q = amount(r.top, H);
      p.el.style.transform = `translateY(${(p.rise * (1 - q)).toFixed(2)}px)`;
    }
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  if (!still) {
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue, { passive: true });
  }
  // the shelf redraws on filters and search: forget old cards and place friends on the new ones
  for (const id of ["shelf", "soon-shelf"]) {
    const box = document.getElementById(id);
    if (box) new MutationObserver(() => { for (const t of peekers.keys()) if (!t.isConnected) peekers.delete(t); queue(); }).observe(box, { childList: true });
  }
  if (still) addEventListener("scroll", queue, { passive: true });   // still attach friends as cards come near, just don't move them
  queue();
})();
