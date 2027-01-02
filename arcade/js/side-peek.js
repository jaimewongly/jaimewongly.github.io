/* Side peekers (Jaime, 2026-12-21: "I love it a lot"; they replace the friends that peeked over every card): favourite
   friends take turns peeking in from the left and right edges of the screen, in a fresh order each visit, sides
   alternating. The scroll leads them again (Jaime, 2026-12-23: with timers "they just peek at will and go away when
   they're ready"): scroll down and the friend leans out further, scroll back up and they slide away, stop and they stay
   put. Kept from the calm-down (2026-12-22): only one at a time, each friend's turn is a long stretch of scrolling with a
   rest between friends, the lean moves no faster than a calm pace however hard the page is flung, and nobody new
   starts while the page is flying. On phones they're smaller and the rest is longer. Never takes taps.
   Reduced motion: no side peekers. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // the peekers (Jaime, 2026-12-21; just themselves, no party hats, since 2026-12-23): file in img/friends, and its width:height
  const ROSTER = [
    ["party-luigi", 168 / 220], ["party-capy", 132 / 220], ["party-skunky", 207 / 220],
    ["party-baba", 139 / 220], ["party-jingles", 147 / 220], ["party-tumble", 165 / 220],
    ["party-rosie", 175 / 220], ["party-lion", 150 / 220], ["party-cheese", 134 / 220], ["party-leelee", 144 / 220],
    ["party-gator", 167 / 220],   // Pickle the alligator (Jaime, 2026-12-23)
    ["party-camel", 123 / 220],   // Camel, Parcel Post's delivery camel (Jaime, 2026-12-23)
    // the rest of the cast (Jaime, 2026-12-24: everybody), in their plain closet looks at the same scale
    ["party-daisy", 134 / 233], ["party-pepper", 146 / 220], ["party-pip", 126 / 220], ["party-mabel", 149 / 220],
    ["party-snowball", 138 / 220], ["party-hazel", 210 / 220], ["party-lenteja", 165 / 220],
    ["party-snowpig", 157 / 220],   // Snowball, the white pig (Jaime, 2026-12-24)
    ["party-typhoon", 175 / 220],   // Typhoon, the water dragon (Jaime, 2027-01-02)
    ["party-blueberry", 179 / 235],   // Blueberry, the horse (Jaime, 2026-12-27); his ears stand taller, as Daisy's do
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
      if (cur) { place(cur, 0); cur = null; }
      els.forEach((el) => el.remove());
      els = items.map(({ node, ar }, i) => {
        const el = document.createElement("div");
        el.appendChild(node); el.className = "side-peek " + (i % 2 ? "r" : "l"); el.dataset.ar = ar;
        document.body.appendChild(el); return el;
      });
      k = 0; shown = 0; kick();
    },
  };

  const phone = () => innerWidth < 700;
  // one friend's turn, in screens of scrolling, and where in it they start leaning out, are fully out, start leaving, are gone
  const TURN = () => phone() ? { len: 2.2, a0: 0.24, a1: 0.48, a2: 0.74, a3: 0.92, pace: 0.9 }
                             : { len: 1.8, a0: 0.10, a1: 0.38, a2: 0.72, a3: 0.92, pace: 1.1 };   // pace: most screens a second the lean follows
  const FLING = 1.5;   // screens a second: faster than this, nobody new starts leaning out
  const ease = (x) => x * x * (3 - 2 * x);
  function amount(p, t) {
    return p < t.a0 ? 0 : p < t.a1 ? ease((p - t.a0) / (t.a1 - t.a0)) : p < t.a2 ? 1 : p < t.a3 ? ease((t.a3 - p) / (t.a3 - t.a2)) : 0;
  }

  let k = 0, prog = 0, shown = 0, bottom = false, cur = null, lastY = scrollY, lastT = performance.now(), speed = 0, ticking = false;
  // k: whose turn it is; prog: how far into their turn, in screens

  function place(el, a) {
    if (a <= 0.003) { el.style.visibility = "hidden"; return; }
    const W = Math.round(phone() ? Math.min(80, innerWidth * 0.2) : Math.min(150, innerWidth * 0.26));
    const left = el.classList.contains("l"), h = Math.round(W / el.dataset.ar), show = 0.58 * W;   // out: head and a paw
    el.style.width = W + "px"; el.style.height = h + "px"; el.style.visibility = "visible";
    el.style.transform = `translateX(${((left ? -1 : 1) * (W - show * a)).toFixed(1)}px) rotate(${(left ? 1 : -1) * 16 * a}deg)`;
  }
  function frame() {               // the friend follows the scroll, softened a touch so it never jitters
    const el = els[k % els.length], t = TURN(), target = bottom ? 0 : amount(prog / t.len, t);   // down on the grass bank they slip away
    if (cur && cur !== el) place(cur, 0);
    cur = el;
    shown += (target - shown) * 0.3;
    if (Math.abs(target - shown) < 0.004) shown = target;
    place(el, shown);
    ticking = shown !== target;
    if (ticking) requestAnimationFrame(frame);
  }
  const kick = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };

  addEventListener("scroll", () => {
    const now = performance.now(), dy = scrollY - lastY, dt = Math.max(8, now - lastT), t = TURN(), H = innerHeight;
    lastY = scrollY; lastT = now;
    speed = dt > 250 ? Math.abs(dy) / 16 : speed * 0.6 + (Math.abs(dy) / dt) * 0.4;   // px a ms; the first move after a pause counts as one frame's worth
    const cap = t.pace * H * Math.min(dt, 120) / 1000;           // however hard the flick, the lean moves at a calm pace
    let next = prog + Math.max(-cap, Math.min(cap, dy)) / H;
    const flying = speed > FLING * H / 1000, nearBottom = document.documentElement.scrollHeight - H - scrollY < 120;
    // nobody new starts leaning out while the page is flying, or down on the grass bank: they wait at the edge
    const gate = t.a0 * t.len;
    if (prog <= gate && next > gate && (flying || nearBottom)) next = gate;
    if (next < 0) next = 0;                                       // scrolling back up past a turn's start doesn't bring the last friend back
    if (next >= t.len) { next -= t.len; k++; }                    // the next friend's turn (the rest between them is the gap at either end)
    prog = next; bottom = nearBottom; kick();
  }, { passive: true });
  addEventListener("resize", () => { shown = -1; kick(); }, { passive: true });
})();
