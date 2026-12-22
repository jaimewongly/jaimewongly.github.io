/* Side peekers (Jaime, 2026-12-21: "I love it a lot"; they replace the friends that peeked over every card): favourite
   friends take turns peeking in from the left and right edges of the screen, in a fresh order each visit, sides
   alternating. Calmer (Jaime, 2026-12-22: on desktop "they leave too fast"; on phones, scrolling fast, they came and
   went too quickly and it felt chaotic): only one at a time. They ease in and out slowly, stay a good while, and there's
   a rest before the next one. They can come out while you scroll at a browsing pace (Jaime, 2026-12-23: "I like it if
   they do come out while you're scrolling"), but nobody new starts while the page is flying, and a friend who's out
   finishes their visit. On phones they're smaller and rest longer between visits. Never takes taps.
   Reduced motion: no side peekers. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // the peekers (Jaime, 2026-12-21; just themselves, no party hats, since 2026-12-23): file in img/friends, and its width:height
  const ROSTER = [
    ["party-luigi", 147 / 220], ["party-capy", 132 / 220], ["party-skunky", 175 / 220],
    ["party-baba", 139 / 220], ["party-jingles", 140 / 220], ["party-tumble", 147 / 220],
    ["party-rosie", 175 / 220], ["party-lion", 150 / 220], ["party-cheese", 131 / 220], ["party-leelee", 134 / 220],
  ];
  for (let i = ROSTER.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ROSTER[i], ROSTER[j]] = [ROSTER[j], ROSTER[i]]; }
  const css = document.createElement("style");
  css.textContent = `
    .side-peek { position: fixed; z-index: 40; pointer-events: none; will-change: transform; top: 46vh; visibility: hidden; }
    .side-peek img, .side-peek svg { display: block; width: 100%; height: 100%; overflow: visible; }
    .side-peek.l { left: 0; transform-origin: 0 100%; }
    .side-peek.r { right: 0; transform-origin: 100% 100%; }`;
  document.head.appendChild(css);
  let els = ROSTER.map(([f, ar], i) => {
    const el = document.createElement("div"), img = new Image();
    img.src = `img/friends/${f}.png`; img.alt = ""; img.decoding = "async"; el.appendChild(img);
    el.className = "side-peek " + (i % 2 ? "r" : "l"); el.dataset.ar = ar;
    document.body.appendChild(el); return el;
  });
  // js/outfits.js swaps in friends wearing their Dress-Up Closet outfits: items are { node (an <svg> or <img>), ar (width:height) }
  window.SIDE_PEEK = {
    order: () => ROSTER.map(([f]) => f.replace(/^party-/, "")),     // today's peek cast, in this visit's shuffled order
    setCast(items) {
      if (!items || !items.length) return;
      if (cur) { place(cur.el, 0); cur = null; }
      els.forEach((el) => el.remove());
      els = items.map(({ node, ar }, i) => {
        const el = document.createElement("div");
        el.appendChild(node); el.className = "side-peek " + (i % 2 ? "r" : "l"); el.dataset.ar = ar;
        document.body.appendChild(el); return el;
      });
      next = 0;
    },
  };

  const phone = () => innerWidth < 700;
  // in ms: wait after the last scroll, ease in, stay out, ease out, rest before the next friend
  const T = () => phone() ? { settle: 450, inn: 1100, stay: 3500, out: 1000, rest: 6000 }
                          : { settle: 250, inn: 1400, stay: 6000, out: 1400, rest: 2500 };
  // Jaime (2026-12-23): they may come out while you scroll, just not while the page is flying. Faster than this
  // (screens a second) nobody new starts; a friend who's already out stays and finishes their visit.
  const FLING = 1.5;
  const ease = (x) => x * x * (3 - 2 * x);

  let next = 0, cur = null, idleTimer = 0, restUntil = 0, travel = 0, lastY = scrollY, lastT = performance.now(), speed = 0;
  // cur: { el, phase: "in" | "stay" | "out", t0, dur, from }

  function place(el, a) {
    if (a <= 0) { el.style.visibility = "hidden"; return; }
    const W = Math.round(phone() ? Math.min(80, innerWidth * 0.2) : Math.min(150, innerWidth * 0.26));
    const left = el.classList.contains("l"), h = Math.round(W / el.dataset.ar), show = 0.58 * W;   // out: head and a paw
    el.style.width = W + "px"; el.style.height = h + "px"; el.style.visibility = "visible";
    el.style.transform = `translateX(${((left ? -1 : 1) * (W - show * a)).toFixed(1)}px) rotate(${(left ? 1 : -1) * 16 * a}deg)`;
  }
  function amountNow(now) {
    const p = Math.min(1, (now - cur.t0) / cur.dur);
    return cur.phase === "in" ? cur.from + (1 - cur.from) * ease(p) : cur.phase === "stay" ? 1 : cur.from * (1 - ease(p));
  }
  function frame(now) {
    if (!cur) return;
    place(cur.el, amountNow(now));
    if (now - cur.t0 >= cur.dur) {
      const t = T();
      if (cur.phase === "in") cur = { ...cur, phase: "stay", t0: now, dur: t.stay };
      else if (cur.phase === "stay") cur = { ...cur, phase: "out", t0: now, dur: t.out, from: 1 };
      else { place(cur.el, 0); cur = null; restUntil = now + t.rest; return; }
    }
    requestAnimationFrame(frame);
  }
  function maybeStart() {        // after a good bit of browsing, at a calm pace or stopped: maybe it's someone's turn
    const now = performance.now();
    if (cur || now < restUntil) return;
    if (speed > FLING * innerHeight / 1000) return;   // the page is flying: wait
    if (travel < innerHeight * 0.35) return;    // a little nudge isn't enough; they come out as you browse the shelves
    if (document.documentElement.scrollHeight - innerHeight - scrollY < 120) return;   // the grass bank keeps the very bottom
    travel = 0;
    cur = { el: els[next], phase: "in", t0: now, dur: T().inn, from: 0 };
    next = (next + 1) % els.length;
    requestAnimationFrame(frame);
  }
  addEventListener("scroll", () => {
    const now = performance.now(), dy = Math.abs(scrollY - lastY), dt = Math.max(8, now - lastT);
    travel += dy; lastY = scrollY; lastT = now;
    speed = dt > 250 ? dy / 16 : speed * 0.6 + (dy / dt) * 0.4;   // px a ms, smoothed; the first move after a pause counts as one frame's worth
    maybeStart();
    clearTimeout(idleTimer); idleTimer = setTimeout(() => { speed = 0; maybeStart(); }, T().settle);
  }, { passive: true });
  addEventListener("resize", () => { if (cur) place(cur.el, amountNow(performance.now())); }, { passive: true });
})();
