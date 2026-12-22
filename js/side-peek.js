/* PREVIEW (Jaime, 2026-12-21), only with ?peek=side on the address: instead of a friend over every card, favourite
   friends take turns peeking in from the left and right edges of the screen. Where each one is comes straight from
   the scroll position, like the card peekers: scroll down and the friend leans out further, scroll back up and they
   slide away again; stop and they stay put. The page is split into one stretch per friend, in a fresh order each
   visit, sides alternating. Never takes taps. Reduced motion: no side peekers. */
(() => {
  if (!/[?&]peek=side\b/.test(location.search)) return;
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const ROSTER = [   // file in img/friends, and its width:height
    ["yarn-paws", 142 / 172],        // Luigi
    ["little-lagoons", 122 / 168],   // Capy, in his lei
    ["skunky", 150 / 174],           // Skunky
    ["slitherlink", 239 / 300],        // Baba
    ["big-top-meadow", 70 / 110],    // Jingles
    ["sock-drawer", 68 / 84],        // Tumble
    ["teacup-cryptics", 79 / 78],    // Rosie
  ];
  for (let i = ROSTER.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ROSTER[i], ROSTER[j]] = [ROSTER[j], ROSTER[i]]; }
  const css = document.createElement("style");
  css.textContent = `
    .side-peek { position: fixed; z-index: 40; pointer-events: none; will-change: transform; top: 46vh; }
    .side-peek img { display: block; width: 100%; height: 100%; }
    .side-peek.l { left: 0; transform-origin: 0 100%; }
    .side-peek.r { right: 0; transform-origin: 100% 100%; }`;
  document.head.appendChild(css);
  const els = ROSTER.map(([f, ar], i) => {
    const el = document.createElement("div"), img = new Image();
    img.src = `img/friends/${f}.png`; img.alt = ""; img.decoding = "async"; el.appendChild(img);
    el.className = "side-peek " + (i % 2 ? "r" : "l"); el.dataset.ar = ar; el.style.visibility = "hidden";
    document.body.appendChild(el); return el;
  });
  const ease = (x) => x * x * (3 - 2 * x);
  // within its stretch: hidden, then leans out as you scroll, stays out, then slides away for the next friend
  const amount = (p) => p < 0.12 ? 0 : p < 0.55 ? ease((p - 0.12) / 0.43) : p < 0.78 ? 1 : p < 0.96 ? ease((0.96 - p) / 0.18) : 0;
  let queued = false;
  function update() {
    queued = false;
    const W = Math.round(Math.min(150, innerWidth * 0.26));
    const max = Math.max(1, document.documentElement.scrollHeight - innerHeight) * 0.92;   // the grass bank keeps the very bottom
    const pos = Math.min(scrollY / max, 0.9999) * els.length, k = Math.floor(pos), p = pos - k;
    els.forEach((el, i) => {
      const a = i === k ? amount(p) : 0;
      if (a <= 0) { el.style.visibility = "hidden"; return; }
      const w = W, h = Math.round(W / el.dataset.ar), left = el.classList.contains("l");
      el.style.width = w + "px"; el.style.height = h + "px"; el.style.visibility = "visible";
      const show = 0.58 * w;                  // fully out: a little over half of them, head and a paw
      const x = (left ? -1 : 1) * (w - show * a);
      el.style.transform = `translateX(${x.toFixed(1)}px) rotate(${(left ? 1 : -1) * 16 * a}deg)`;
    });
  }
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue, { passive: true });
  queue();
})();
