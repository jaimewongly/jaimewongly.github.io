/* A game's own friend pops up from behind its card whenever you scroll it into view: a peek over
   the card's top edge, on the right (where the card above has no words), then back down. One friend at a time;
   the same card waits COOLDOWN before its friend peeks again. Never takes taps. Off with reduced motion. */
(() => {
  const FRIENDS = {"carrot-patch": {"w": 68, "h": 107, "hx": 0.529, "hb": 0.7062}, "big-top-meadow": {"w": 70, "h": 110, "hx": 0.45, "hb": 0.6609}, "sock-drawer": {"w": 68, "h": 84, "hx": 0.433, "hb": 0.6244}, "teacup-cryptics": {"w": 79, "h": 78, "hx": 0.48, "hb": 0.8932}, "parcel-post": {"w": 65, "h": 89, "hx": 0.46, "hb": 0.6364}, "snowfall-stars": {"w": 67, "h": 81, "hx": 0.5, "hb": 0.5641}, "yarn-paws": {"w": 71, "h": 86, "hx": 0.433, "hb": 0.6327}, "cookie-rush": {"w": 67, "h": 96, "hx": 0.42, "hb": 0.6382}, "cozy-kitchen": {"w": 68, "h": 100, "hx": 0.42, "hb": 0.6191}, "chess-pals": {"w": 64, "h": 110, "hx": 0.48, "hb": 0.7009}, "tile-garden": {"w": 88, "h": 94, "hx": 0.592, "hb": 0.6521}, "spider-solitaire": {"w": 94, "h": 64, "hx": 0.5, "hb": 0.7673}, "slitherlink": {"w": 64, "h": 80, "hx": 0.5, "hb": 0.64}};          // id: { w, h, hx (face centre across), hb (chin, share of height) }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const COOLDOWN = 9000;  // ms before the same card's friend peeks again (Jaime: "every time you scrolled past")
  const css = document.createElement("style");
  css.textContent = `
    .tile.peeking { z-index: 3; }
    .peeker { position: absolute; z-index: -1; pointer-events: none; transform-origin: 50% 100%;
      transform: translateY(var(--rise)); animation: peekUp 3.4s cubic-bezier(.3,.7,.3,1) both; }
    .peeker img { display: block; width: 100%; height: 100%; }
    @keyframes peekUp {
      0% { transform: translateY(var(--rise)); }
      18% { transform: translateY(-3px) rotate(0deg); }
      26% { transform: translateY(0) rotate(0deg); }
      38% { transform: translateY(0) rotate(-6deg); }
      52% { transform: translateY(0) rotate(5deg); }
      64%, 74% { transform: translateY(0) rotate(0deg); }
      100% { transform: translateY(var(--rise)); }
    }`;
  document.head.appendChild(css);
  const last = {};            // id -> when its friend last peeked
  const waiting = new Set();  // cards in view whose friend hasn't had a turn yet
  let busy = false;
  const idOf = (tile) => {
    // finished games carry data-id; coming-soon tiles carry data-peek (no data-id, so a tap doesn't count as played)
    const a = tile.querySelector("a.tile-in[data-id], a.tile-in[data-peek]");
    return a && (a.dataset.id || a.dataset.peek);
  };
  function next() {
    if (busy) return;
    for (const tile of waiting) {
      const id = idOf(tile);
      if (!tile.isConnected || !id || !FRIENDS[id]) { waiting.delete(tile); continue; }
      if (Date.now() - (last[id] || 0) < COOLDOWN) continue;
      const r = tile.getBoundingClientRect();                       // really on screen (not just scrolling away)
      if (r.bottom < 0 || r.top > innerHeight) { waiting.delete(tile); continue; }
      waiting.delete(tile); busy = true; last[id] = Date.now();
      setTimeout(() => play(tile, id), 200);
      return;
    }
  }
  function play(tile, id) {
    const f = FRIENDS[id];
    if (!f || !tile.isConnected) { busy = false; next(); return; }
    const el = document.createElement("div"), img = new Image();
    img.src = `img/friends/${id}.png`; img.alt = ""; el.appendChild(img); el.className = "peeker";
    el.style.width = f.w + "px"; el.style.height = f.h + "px";
    // face on the right of the card (the card above keeps its words on the left); the whole head and shoulders come
    // up over the card's top edge (Jaime: "I like seeing a lot of them", 2026-12-21)
    el.style.left = Math.min(tile.offsetWidth * 0.8 - f.hx * f.w, tile.offsetWidth - f.w - 4) + "px";  // never past the card's right edge
    el.style.top = (-12 - f.hb * f.h) + "px";
    el.style.setProperty("--rise", (f.hb * f.h + 22) + "px");
    const finish = () => { el.remove(); tile.classList.remove("peeking"); busy = false; setTimeout(next, 600); };
    img.decode().catch(() => {}).then(() => {
      if (!tile.isConnected) { busy = false; next(); return; }
      tile.classList.add("peeking"); tile.appendChild(el);
    });
    el.addEventListener("animationend", finish);
  }
  const io = new IntersectionObserver((list) => {
    for (const e of list) {
      if (e.isIntersecting) waiting.add(e.target); else waiting.delete(e.target);
    }
    next();
  }, { threshold: 0.8 });
  const seen = new WeakSet();
  const watch = () => document.querySelectorAll("#shelf .tile, #soon-shelf .tile").forEach((t) => {
    if (!seen.has(t)) { seen.add(t); io.observe(t); }
  });
  watch();
  for (const id of ["shelf", "soon-shelf"]) { const box = document.getElementById(id); if (box) new MutationObserver(watch).observe(box, { childList: true }); }
  // a card in view that was still on its cooldown (or waiting its turn) gets it when you next scroll a little
  addEventListener("scroll", () => { if (!busy && waiting.size) next(); }, { passive: true });
})();
