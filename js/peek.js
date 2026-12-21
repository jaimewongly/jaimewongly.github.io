/* A game's own friend pops up from behind its card, once, when you scroll to it: they rise over the card's top
   edge like peeking over a fence, look around, and duck back down. One friend at a time. Never takes taps. */
(() => {
  const FRIENDS = {"carrot-patch": {"w": 68, "h": 107, "hx": 0.529, "hb": 0.7062}, "big-top-meadow": {"w": 70, "h": 110, "hx": 0.45, "hb": 0.6609}, "sock-drawer": {"w": 68, "h": 84, "hx": 0.433, "hb": 0.6244}, "teacup-cryptics": {"w": 79, "h": 78, "hx": 0.48, "hb": 0.8932}, "parcel-post": {"w": 65, "h": 89, "hx": 0.46, "hb": 0.6364}, "snowfall-stars": {"w": 67, "h": 81, "hx": 0.5, "hb": 0.5641}, "yarn-paws": {"w": 71, "h": 86, "hx": 0.433, "hb": 0.6327}, "cookie-rush": {"w": 67, "h": 96, "hx": 0.42, "hb": 0.6382}, "cozy-kitchen": {"w": 68, "h": 100, "hx": 0.42, "hb": 0.6191}, "chess-pals": {"w": 64, "h": 110, "hx": 0.48, "hb": 0.7009}, "tile-garden": {"w": 88, "h": 94, "hx": 0.592, "hb": 0.6521}, "spider-solitaire": {"w": 94, "h": 64, "hx": 0.5, "hb": 0.7673}, "slitherlink": {"w": 64, "h": 80, "hx": 0.48, "hb": 0.653}};          // id: { w, h, hx (face centre across), hb (chin, share of height) }
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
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
  const done = new Set();
  let busy = false;
  function play(tile, id) {
    const f = FRIENDS[id];
    if (!f || !tile.isConnected) { busy = false; return; }
    const el = document.createElement("div"), img = new Image();
    img.src = `img/friends/${id}.png`; img.alt = ""; el.appendChild(img); el.className = "peeker";
    el.style.width = f.w + "px"; el.style.height = f.h + "px";
    // face a third of the way across the card (clear of the New! sticker); chin a little above the card's top edge, so the shoulders show
    el.style.left = (tile.offsetWidth * 0.3 - f.hx * f.w) + "px";
    el.style.top = (-12 - f.hb * f.h) + "px";
    el.style.setProperty("--rise", (f.hb * f.h + 22) + "px");
    img.decode().catch(() => {}).then(() => { tile.classList.add("peeking"); tile.appendChild(el); });
    el.addEventListener("animationend", () => { el.remove(); tile.classList.remove("peeking"); busy = false; });
  }
  const io = new IntersectionObserver((list) => {
    for (const e of list) {
      if (!e.isIntersecting) continue;
      // finished games carry data-id; coming-soon tiles carry data-peek (no data-id, so a tap doesn't count as played)
      const a = e.target.querySelector("a.tile-in[data-id], a.tile-in[data-peek]"), id = a && (a.dataset.id || a.dataset.peek);
      if (!id || done.has(id) || !FRIENDS[id] || busy) continue;
      done.add(id); io.unobserve(e.target); busy = true;
      setTimeout(() => play(e.target, id), 250);
    }
  }, { threshold: 0.8 });
  const watch = () => document.querySelectorAll("#shelf .tile, #soon-shelf .tile").forEach((t) => io.observe(t));
  watch();
  for (const id of ["shelf", "soon-shelf"]) { const box = document.getElementById(id); if (box) new MutationObserver(watch).observe(box, { childList: true }); }
})();
