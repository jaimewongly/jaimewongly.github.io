/* Two by Two: the How to play sheet (the ? button, and once on a first visit).
   A little tank plays itself with a pretend finger, one idea per page, using the real tiles. */
window.HowTo = (() => {
  const $ = (id) => document.getElementById(id);
  const SEEN = "double-bubble.howSeen";
  const firstVisit = (() => { try { return !localStorage.getItem("fins-frosting-v1") && !localStorage.getItem(SEEN); } catch (e) { return false; } })();
  const STEPS = [
    "<b>Swipe</b> (or use the arrow keys) and every friend slides as far as it can go.",
    "Two <b>matching</b> friends that bump together <b>grow</b> into the next one!",
    "Each move brings a new little one. Keep growing to fill <b>{coll}</b>, and tap <b>Undo</b> if you slip. Have fun!",
  ];
  let step = 0, run = 0, id = 1, tiles = [], onClose = null;

  const theme = () => window.FF_THEMES[document.body.dataset.theme] || window.FF_THEMES.fish;
  function paint(el, level) {
    const info = window.FF_tileFor(theme(), level);
    el.style.background = info.bg;
    el.innerHTML = `<img class="art" alt="" draggable="false" src="${info.art}"${info.hue ? ` style="filter:hue-rotate(${info.hue}deg)"` : ""}><span class="num">${2 ** level}</span>`;
  }
  const put = (el, r, c) => { el.style.setProperty("--r", r); el.style.setProperty("--c", c); };
  function add(level, r, c, anim = "new") {
    const el = document.createElement("div");
    el.className = "tile " + anim; put(el, r, c); paint(el, level);
    $("howTiles").appendChild(el);
    const t = { id: id++, level, r, c, el }; tiles.push(t); return t;
  }
  function clear() { tiles = []; $("howTiles").innerHTML = ""; }
  const wait = (ms, k) => new Promise((res, rej) => setTimeout(() => (k === run ? res() : rej(0)), ms));

  // the finger: glides across the tank in the swipe's direction
  async function swipe(dir, k) {
    const f = $("howFinger"), b = $("howBoard").getBoundingClientRect(), s = $("howStage").getBoundingClientRect();
    const cx = b.left - s.left + b.width / 2, cy = b.top - s.top + b.height / 2, d = b.width * 0.28;
    const [dx, dy] = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[dir];
    f.style.transition = "none"; f.style.transform = `translate(${cx - dx * d}px, ${cy - dy * d}px)`;
    void f.offsetWidth; f.classList.add("on");
    await wait(260, k);
    f.style.transition = "transform 280ms ease-in"; f.style.transform = `translate(${cx + dx * d}px, ${cy + dy * d}px)`;
    await wait(200, k);
    f.classList.remove("on");
  }
  // move a tile; merge "into" another one (the mover slides under it, then the other grows)
  function slide(t, r, c) { t.r = r; t.c = c; put(t.el, r, c); }
  function merge(t, into) {
    slide(t, into.r, into.c); t.el.style.zIndex = 0;
    setTimeout(() => { t.el.remove(); into.level++; paint(into.el, into.level); into.el.className = "tile pop"; }, 130);
    tiles = tiles.filter((x) => x !== t);
  }

  async function play(k) {
    for (;;) {
      clear(); await wait(350, k);
      if (step === 0) {
        const a = add(1, 0, 1), b = add(2, 2, 0);
        await wait(700, k);
        await swipe("right", k); slide(a, 0, 3); slide(b, 2, 3); await wait(700, k);
        await swipe("down", k); slide(a, 2, 3); slide(b, 3, 3); await wait(1300, k);
      } else if (step === 1) {
        const a = add(1, 1, 0), b = add(1, 1, 2);
        await wait(700, k);
        await swipe("left", k); merge(b, a); await wait(800, k);
        const c = add(2, 3, 0); await wait(600, k);
        await swipe("up", k); slide(a, 0, 0); merge(c, a); await wait(1500, k);
      } else {
        const a = add(2, 0, 0), b = add(2, 0, 3), c = add(3, 2, 0);
        await wait(700, k);
        await swipe("left", k); merge(b, a); await wait(450, k);
        add(1, 3, 2); await wait(600, k);
        await swipe("down", k); slide(c, 3, 0); merge(a, c); await wait(450, k);
        add(1, 0, 1); await wait(1600, k);
      }
    }
  }

  function show() {
    $("howText").innerHTML = STEPS[step].replace("{coll}", theme().collection.replace(/^Your /, "your "));
    $("howDots").innerHTML = STEPS.map((_, i) => `<i class="${i === step ? "on" : ""}"></i>`).join("");
    $("howBack").disabled = step === 0;
    $("howNext").textContent = step === STEPS.length - 1 ? "Let's play!" : "Next";
    const k = ++run;
    play(k).catch(() => {});
  }
  function open(cb) {
    onClose = cb;
    $("how").hidden = false;
    step = 0; show();
    $("how").querySelector(".how-card").scrollTop = 0;
    $("howNext").focus({ preventScroll: true });
  }
  function close() {
    run++; $("how").hidden = true; clear(); $("howFinger").classList.remove("on");
    try { localStorage.setItem(SEEN, "1"); } catch (e) { /* fine */ }
    $("helpBtn").focus({ preventScroll: true });
    if (onClose) onClose();
  }
  $("howNext").addEventListener("click", () => { if (step < STEPS.length - 1) { step++; show(); } else close(); });
  $("howBack").addEventListener("click", () => { if (step > 0) { step--; show(); } });
  // a tap anywhere closes it (2026-12-23, like every house game), except on Back and Next, which step through
  $("how").addEventListener("click", (e) => { if (!e.target.closest("#howNext, #howBack")) close(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("how").hidden) close(); });
  $("helpBtn").addEventListener("click", () => open());
  // the little tank's 16 squares
  for (let i = 0; i < 16; i++) $("howCells").appendChild(document.createElement("div"));
  if (firstVisit) addEventListener("load", () => open());
  return { open, isOpen: () => !$("how").hidden };
})();
