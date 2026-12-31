/* Trail Ride: the game. A word ladder up a Western cliff (see README.md).
 *
 * The cliff is one SVG, 390 units wide, as tall as the trail needs (it scrolls inside .scene-wrap when taller than
 * the screen). Bottom to top: the ranch (level 0, the start word), one ledge per word made (levels 1..), the active
 * ledge (the next word, where you pick a letter), empty ledges for the rest of par, and the lookout (the goal).
 * The ramps zigzag: up from level i on the right when i is even, on the left when odd. The pony rests on the ledge
 * of the last word made, at the foot of its ramp up, and walks the trail as a polyline (rest, ramp foot, ramp top,
 * next rest, ...), always facing the way he is going.
 *
 * Saves in localStorage "trailride.v1": { len, diff, sound, trail, parked, stats: { rides, gold }, seenHelp, recent }
 *   (gold = old finishes on par; kept but no longer counted or shown since 2026-12-30: no stars or par to meet).
 * trail is the one on screen; parked keeps one unfinished trail for each other word length and trail ("4-medium"), so
 * a tap on the pills at the top opens that kind's trail just where she left it (2026-12-30: no trail picker screen).
 * No levels, no daily, no streaks: every trail is made fresh (TrailLadder.make).
 */
(function () {
  "use strict";
  const SAVE = "trailride.v1";
  const W = 390, PS = 0.62;   // the cliff is 390 units wide; the pony is drawn at 0.62 of his 100-unit box
  const $ = (id) => document.getElementById(id);
  const svg = $("scene"), wrap = $("sceneWrap");
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------- saving
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE)); } catch (e) { /* unreadable: start fresh */ }
    if (!s || typeof s !== "object") s = {};
    if (![3, 4, 5].includes(s.len)) s.len = 4;
    if (!["easy", "medium", "hard"].includes(s.diff)) s.diff = "medium";
    if (typeof s.sound !== "boolean") s.sound = true;
    if (!s.stats || typeof s.stats !== "object") s.stats = {};
    s.stats.rides = s.stats.rides | 0; s.stats.gold = s.stats.gold | 0;
    if (!Array.isArray(s.recent)) s.recent = [];
    const okTrail = (t) => {
      const ok = t && typeof t === "object" && typeof t.start === "string" && typeof t.goal === "string" && Array.isArray(t.words) && Array.isArray(t.changed) &&
        t.words.length >= 1 && t.words[0] === t.start && t.words.length === t.changed.length && typeof t.par === "number" &&
        t.words.every((w) => typeof w === "string" && w.length === t.start.length && TrailLadder.isWord(w.length, w));
      if (ok && !["easy", "medium", "hard"].includes(t.diff)) t.diff = s.diff;
      return ok;
    };
    if (!okTrail(s.trail)) s.trail = null;
    if (!s.parked || typeof s.parked !== "object" || Array.isArray(s.parked)) s.parked = {};
    for (const k of Object.keys(s.parked)) { const t = s.parked[k]; if (!okTrail(t) || t.won || k !== t.start.length + "-" + t.diff) delete s.parked[k]; }
    // the house clock's bests (consistency pass 2026-12-30): seconds per "len-diff"; each trail keeps its own time (t)
    if (!s.bestTimes || typeof s.bestTimes !== "object" || Array.isArray(s.bestTimes)) s.bestTimes = {};
    return s;
  }
  const S = load();
  function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* private mode */ } }

  // ---------------------------------------------------------------- the house clock (house-clock.js, 2026-12-30)
  // TIME and the BEST for this length + trail in the status strip. It counts while she rides (and pauses by itself
  // while a sheet is open or the tab is hidden); the time so far rides along with the trail (t, seconds), so a parked
  // trail picks up where it was; the bests are S.bestTimes["len-diff"] (seconds).
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { const t = S.trail; if (t && !t.won) t.t = sec; } });
  function clockTrail() {
    const t = S.trail, b = S.bestTimes[t.start.length + "-" + t.diff];
    clock.best = b > 0 ? b : null;
    if (t.won) clock.reset(t.t || 0); else clock.start(t.t > 0 ? t.t : 0);
  }
  let winBest = null;   // { sec, prev }: this ride's time and the best for its kind before it (the card's New best time! line)
  function clockWin(t) {   // the goal word: the clock stops, and the best for this kind of trail may improve
    const sec = clock.stop(), k = t.start.length + "-" + t.diff;
    t.t = sec;
    winBest = { sec, prev: S.bestTimes[k] > 0 ? S.bestTimes[k] : null };
    if (!(S.bestTimes[k] > 0 && S.bestTimes[k] <= sec)) S.bestTimes[k] = Math.max(1, sec);
    clock.best = S.bestTimes[k];
  }
  addEventListener("pagehide", save);

  // ---------------------------------------------------------------- state
  let sel = -1, hintAt = -1, L = null, bgKey = "", popRow = -1, showing = false;
  const pony = { k: 0, target: 0, phase: 0, walking: false, face: 1, hop: 0, blink: 0, last: 0, onArrive: null };
  const T = () => S.trail;
  const steps = () => T().words.length - 1;
  const cur = () => T().words[T().words.length - 1];

  SND.set(S.sound);
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------------------------------------------------------- layout
  const makeLayout = TrailArt.layout;
  function viewSize() {
    const pw = wrap.clientWidth || 390, ph = wrap.clientHeight || 470;
    return { pw, ph, viewH: ph * W / pw };
  }
  function relayout(keepScroll) {
    const t = T(), n = steps();
    const M = Math.max(t.par - 1, t.won ? n - 1 : n);   // the last word lands on the lookout (level M + 1)
    const { pw, viewH } = viewSize();
    const oldH = L ? L.H : 0;
    L = makeLayout(t.start.length, M, viewH);
    const key = [L.len, L.M, Math.round(L.H)].join("|");
    if (key !== bgKey) {
      $("bg").innerHTML = TrailArt.scene(L);
      bgKey = key;
    }
    svg.setAttribute("viewBox", `0 0 ${W} ${f1(L.H)}`);
    svg.style.height = f1(L.H * pw / W) + "px";
    if (keepScroll && oldH && L.H !== oldH) wrap.scrollTop += (L.H - oldH) * pw / W;
  }
  const f1 = (n) => Math.round(n * 10) / 10;

  // ---------------------------------------------------------------- drawing the words
  const rowY = (floor, n) => floor - 6 - TrailArt.tileSize(n).T / 2;
  function renderWords(extra = {}) {
    const t = T(), n = t.start.length, out = [];
    t.words.forEach((w, i) => {
      const goalRow = t.won && i === t.words.length - 1;
      const cls = i === popRow ? "row row-new" : "row";
      out.push(`<g class="${cls}" data-level="${i}">${TrailArt.word(w, W / 2, rowY(L.at(i), n), { kind: goalRow ? "goal" : "word", changed: i ? t.changed[i] : -1 })}</g>`);
    });
    if (!t.won) {
      const lv = steps() + 1, y = rowY(L.at(lv), n);
      let w = cur();
      if (extra.wrong) w = w.slice(0, sel) + extra.wrong + w.slice(sel + 1);
      out.push(`<g class="row row-active" id="activeRow">${TrailArt.word(w, W / 2, y, { kind: "active", sel: extra.wrong ? -1 : sel })}</g>`);
      if (hintAt >= 0) {
        const { T: ts, G } = TrailArt.tileSize(n);
        out.push(TrailArt.hintArrow(L.wordL + hintAt * (ts + G) + ts / 2, y - ts / 2 - 12));
      }
    }
    // the goal on the lookout, with its tag; on the last step the active row is up there, so the goal floats above it,
    // smaller, high enough to leave room for the hint arrow (drawn after it)
    if (!t.won) {
      const yL = rowY(L.FL, n);
      if (steps() + 1 <= L.M) out.unshift(`<g class="row">${TrailArt.word(t.goal, W / 2, yL, { kind: "goal" })}</g>`, TrailArt.tag(Math.max(30, L.wordL - 34), yL, "goal", 50));
      else {
        const ts = TrailArt.tileSize(n).T, cy = yL - ts / 2 - 26 - ts * 0.34, k = 0.68;
        out.unshift(`<g class="row" transform="translate(${W / 2} ${f1(cy)}) scale(${k}) translate(${-W / 2} ${f1(-cy)})">${TrailArt.word(t.goal, W / 2, cy, { kind: "goal" })}</g>`,
          TrailArt.tag(W / 2 - (W / 2 - L.wordL) * k - 30, cy, "goal", 50));
      }
    } else out.push(TrailArt.tag(Math.max(30, L.wordL - 34), rowY(L.FL, n), "goal", 50));
    $("words").innerHTML = out.join("");
    if (popRow >= 0) {
      const tile = $("words").querySelector(`[data-level="${popRow}"] .tile[data-i="${t.changed[popRow]}"]`);
      if (tile && !calm()) tile.classList.add("tile-pop");
      popRow = -1;
    }
    if (extra.wrong && !calm()) { const r = $("activeRow"); if (r) r.classList.add("row-shake"); }
    if (extra.nudge && !calm()) { const r = $("activeRow"); if (r) r.classList.add("row-nudge"); }
  }
  function renderPills() {
    const t = T(), n = steps();
    seg("lenSeg", "len", t.start.length); seg("diffSeg", "diff", t.diff);
    HOUSE_STATUS.chip($("stepPill"), [["Steps", n]]);
    $("undoBtn").disabled = !n || t.won || showing;
    $("restartBtn").disabled = !n || t.won || showing;
    $("hintBtn").disabled = t.won || showing;
    $("kb").classList.toggle("idle", sel < 0);
  }
  let flagNow = [0, false];
  function renderFlag(f) {
    flagNow = [f, false];
    $("flagG").innerHTML = TrailArt.flag(L.flagX, L.FL - 7, f, false);
  }

  // ---------------------------------------------------------------- the pony
  function ponyPos() {
    const P = L.P, k = Math.max(0, Math.min(P.length - 1, pony.k)), j = Math.min(P.length - 2, Math.floor(k)), f = k - j;
    const a = P[j], b = P[j + 1];
    return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, j, dx: b.x - a.x };
  }
  function drawPony() {
    if (!L) return;
    const p = ponyPos();
    if (pony.walking) {
      const dir = pony.target > pony.k ? 1 : -1;
      if (Math.abs(p.dx) > 0.5) pony.face = Math.sign(p.dx) * dir;
    }
    const s = PS, x = p.x, y = p.y - 83 * s - 1 - pony.hop;
    const tr = pony.face > 0 ? `translate(${f1(x - 50 * s)} ${f1(y)}) scale(${s})` : `translate(${f1(x + 50 * s)} ${f1(y)}) scale(${-s} ${s})`;
    const html = `<g transform="${tr}">${TrailArt.pony(pony.walking ? pony.phase : null, { blink: pony.blink > 0 })}</g>`;
    if (html !== drawPony.last) { $("ponyG").innerHTML = html; drawPony.last = html; }
  }
  // which way he faces when he stands still at trail point k: toward his next ramp, or toward the flag at the top
  function restFace(k) {
    const lv = Math.round(k / 3);
    return lv > L.M ? -1 : L.side(lv);
  }
  function walkTo(level, onArrive) {
    pony.target = level * 3;
    pony.onArrive = onArrive || null;
    if (calm()) { pony.k = pony.target; arrive(); return; }
    if (Math.abs(pony.target - pony.k) < 1e-3) { arrive(); return; }
    if (!pony.walking) { pony.walking = true; pony.last = 0; }
  }
  function arrive() {
    pony.walking = false; pony.k = pony.target; pony.face = restFace(pony.k);
    drawPony();
    const f = pony.onArrive; pony.onArrive = null;
    if (f) f();
  }
  let lastT = 0;
  function frame(now) {
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0);
    lastT = now;
    if (pony.walking && L) {
      const P = L.P, dir = pony.target > pony.k ? 1 : -1;
      let left = dt;
      while (left > 0 && pony.walking) {
        const j = dir > 0 ? Math.floor(pony.k + 1e-6) : Math.ceil(pony.k - 1e-6) - 1;
        const a = P[Math.max(0, Math.min(P.length - 2, j))], b = P[Math.max(1, Math.min(P.length - 1, j + 1))];
        const len = Math.max(1, Math.hypot(b.x - a.x, b.y - a.y)), speed = a.ramp ? 92 : 150;
        const segEnd = dir > 0 ? Math.min(j + 1, pony.target) : Math.max(j, pony.target);
        const need = Math.abs(segEnd - pony.k) * len / speed;
        const use = Math.min(left, need), moved = use * speed;
        pony.k += dir * moved / len;
        const ph = pony.phase + moved / 38;
        // a hoof lands at each half stride: clip ... clop
        if (Math.floor(ph * 2) !== Math.floor(pony.phase * 2)) SND.clop(Math.floor(ph * 2) % 2 === 1);
        pony.phase = ph % 1;
        left -= use;
        if (use >= need - 1e-9) { pony.k = segEnd; if (Math.abs(pony.k - pony.target) < 1e-6) { arrive(); break; } }
      }
      follow();
    }
    if (pony.blink > 0) pony.blink -= dt; else if (!pony.walking && Math.random() < dt * 0.25) pony.blink = 0.14;
    if (L && !$("play").hidden) drawPony();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // ---------------------------------------------------------------- scrolling: keep the active ledge (and the pony) in view
  let userScrolled = 0;
  wrap.addEventListener("wheel", () => { userScrolled = performance.now(); }, { passive: true });
  wrap.addEventListener("touchmove", () => { userScrolled = performance.now(); }, { passive: true });
  function scrollTarget() {
    const { pw, ph } = viewSize(), u = pw / W;
    const t = T();
    let y;
    if (t.won) y = 0;
    else {
      const top = rowY(L.at(steps() + 1), t.start.length) - 60;
      y = top * u - ph * 0.12;
      const ponyY = L.at(steps()) * u;
      if (ponyY - y > ph - 20) y = ponyY - ph + 20;
    }
    return Math.max(0, Math.min(L.H * u - ph, y));
  }
  // the goal stays in sight: a small pinned copy shows whenever the lookout's word is scrolled out of view
  function peek() {
    const g = $("goalPeek");
    if (!L || !S.trail || $("play").hidden) { g.hidden = true; return; }
    const u = wrap.clientWidth / W, rowBottom = (L.FL - 4) * u;
    const hide = showing || wrap.scrollTop < rowBottom - 8;
    if (!hide) {
      const w = T().goal.toUpperCase();
      if (g.dataset.w !== w) { g.innerHTML = `<span>goal</span>${[...w].map((c) => `<b>${c}</b>`).join("")}`; g.dataset.w = w; }
      g.style.top = (wrap.offsetTop + 8) + "px";
    }
    g.hidden = hide;
  }
  wrap.addEventListener("scroll", peek, { passive: true });
  $("goalPeek").addEventListener("click", () => {
    userScrolled = performance.now();
    wrap.scrollTo({ top: 0, behavior: calm() ? "auto" : "smooth" });
  });
  function follow(smooth = true) {
    if (performance.now() - userScrolled < 1500) return;
    const y = scrollTarget();
    if (Math.abs(wrap.scrollTop - y) < 2) return;
    if (!smooth || calm()) { wrap.scrollTop = y; return; }
    wrap.scrollTop += (y - wrap.scrollTop) * 0.12;
  }
  let scrollRaf = 0;
  function glideScroll() {
    cancelAnimationFrame(scrollRaf);
    const step = () => { follow(); if (Math.abs(wrap.scrollTop - scrollTarget()) > 2 && performance.now() - userScrolled > 1500) scrollRaf = requestAnimationFrame(step); };
    scrollRaf = requestAnimationFrame(step);
  }

  // ---------------------------------------------------------------- playing
  function newTrail() {
    const t = TrailLadder.make(S.len, S.diff, Math.random, S.recent);
    S.trail = { start: t.start, goal: t.goal, par: t.par, diff: S.diff, words: [t.start], changed: [-1], won: false, hints: 0 };
    S.recent = [t.start, t.goal].concat(S.recent).slice(0, 40);
    save();
  }
  function openPlay() {
    const t0 = T(); S.len = t0.start.length; S.diff = t0.diff; save();   // the pills open on the kind she rode last
    endWinView();
    sel = -1; hintAt = -1; bgKey = "";
    relayout();
    pony.walking = false; pony.k = steps() * 3; pony.face = restFace(pony.k); pony.onArrive = null;
    if (T().won) { pony.k = (L.M + 1) * 3; pony.face = -1; }
    renderAll(); clockTrail();
    renderFlag(T().won ? 1 : 0);
    svg.classList.toggle("dusk", T().won);
    if (T().won) showDone(true);
    userScrolled = 0;
    requestAnimationFrame(() => { wrap.scrollTop = scrollTarget(); });
    if (!S.seenHelp) { S.seenHelp = true; save(); setTimeout(openHelp, 250); }
  }
  function renderAll(extra) { renderWords(extra); renderPills(); drawPony(); peek(); }

  function pick(i) {
    if (T().won || showing) return;
    if (sel === i) { sel = -1; SND.unpick(); } else { sel = i; SND.pick(); }
    renderWords(); renderPills();
  }
  function tryLetter(ch) {
    const t = T();
    if (t.won || showing) return;
    if (sel < 0) { SND.nudge(); renderWords({ nudge: true }); toast("Tap a letter on the trail first"); return; }
    const c = cur();
    if (c[sel] === ch) { sel = -1; SND.unpick(); renderWords(); renderPills(); return; }
    const w = c.slice(0, sel) + ch + c.slice(sel + 1);
    if (!TrailLadder.isWord(t.start.length, w)) {
      SND.tok();
      renderWords({ wrong: ch });
      clearTimeout(tryLetter.t);
      tryLetter.t = setTimeout(() => { if (!T().won) renderWords(); }, 440);
      return;
    }
    accept(w, sel);
  }
  function accept(w, at) {
    const t = T();
    t.words.push(w); t.changed.push(at);
    sel = -1; hintAt = -1; popRow = t.words.length - 1;
    if (w === t.goal) { t.won = true; clockWin(t); }
    save();
    SND.place();
    if (window.TR_MUSIC) TR_MUSIC.duck();
    relayout(true);
    renderAll();
    if (t.won) startWin();
    else { walkTo(steps()); glideScroll(); }
  }
  function undo() {
    const t = T();
    if (t.won || showing || steps() < 1) return;
    t.words.pop(); t.changed.pop();
    sel = -1; hintAt = -1;
    save();
    SND.undo();
    // over par a ledge goes away: walk down on the old cliff first, then shrink it (no jump onto the lookout)
    if (Math.max(t.par - 1, steps()) < L.M) { renderAll(); walkTo(steps(), () => { relayout(true); renderAll(); }); }
    else { relayout(true); renderAll(); walkTo(steps()); }
    glideScroll();
  }
  // Restart: the same trail from the ranch again. A soft ask first, as in the other house games (Stained Glass,
  // Sock Drawer), since it throws away every step made. Stats, the recent list and the trail itself are untouched.
  function restart() {
    const t = T();
    if (t.won || showing || steps() < 1) return;
    SND.pick();
    $("restartBack").hidden = false;
    $("restartNo").focus({ preventScroll: true });
  }
  function doRestart() {
    closeSheet($("restartBack"));
    const t = T();
    if (t.won || showing || steps() < 1) return;
    t.words = [t.start]; t.changed = [-1]; t.hints = 0;
    sel = -1; hintAt = -1; popRow = -1;
    save();
    SND.restart();
    pony.walking = false; pony.target = 0; pony.k = 0; pony.onArrive = null; pony.face = restFace(0);
    relayout(true); renderAll();
    userScrolled = 0; glideScroll();
  }
  function hint() {
    const t = T();
    if (t.won || showing) return;
    const h = TrailLadder.hint(t.start.length, cur(), t.goal);
    if (h < 0) return;
    hintAt = h; t.hints = (t.hints | 0) + 1; save();
    SND.hint();
    renderWords();
  }

  // ---------------------------------------------------------------- the win: up to the lookout, the flag, the sparkles
  // No stars or par since 2026-12-30 (Jaime: more fun to just play and experiment): every finish plays the full show
  // that a par finish used to get (the card at about 6.5 s), with a big gold sparkle where the sheriff's star was.
  let winTimers = [], flagRaf = 0, winT0 = 0;
  const GRACE = 1200;   // the house grace: the tap that made the last word can't skip the win
  function later(ms, f) { winTimers.push(setTimeout(f, ms)); }
  function startWin() {
    const t = T();
    if (!t.counted) countRide();
    showing = true; renderPills(); peek();
    winT0 = performance.now();
    $("skipNote").hidden = true;
    later(GRACE, () => { if (showing) $("skipNote").hidden = false; });
    // the pony rides up through the last ledge and on up to the lookout
    walkTo(L.M + 1, () => winShow());
    glideScroll();
  }
  function countRide() {
    const t = T();
    t.counted = true;
    S.stats.rides++;
    save();
  }
  function winShow() {
    if (!showing) return;
    // the flag runs up and unrolls, the sun sinks a little and the sky warms
    svg.classList.add("dusk");
    SND.flag();
    if (window.TR_MUSIC) TR_MUSIC.win();
    const t0 = performance.now();
    const rise = (now) => {
      const f = Math.min(1, (now - t0) / 1200);
      renderFlag(f);
      if (f < 1 && showing) flagRaf = requestAnimationFrame(rise);
    };
    flagRaf = requestAnimationFrame(rise);
    // a happy little hop
    later(1250, () => hop());
    later(1400, () => {
      stampSparkle(); SND.stamp(); SND.sparkle(0.25);
      SND.winTune(true, 0.3);
    });
    // the sparkle lifts off its stamp and is shown off big in the middle of the screen (showSparkle), which then
    // brings the result card and flies down onto the card's flag
    later(2100, () => showSparkle());
  }
  function hop() {
    if (calm()) return;
    const t0 = performance.now();
    const step = (now) => {
      const f = (now - t0) / 700;
      pony.hop = f < 1 ? Math.abs(Math.sin(f * Math.PI * 2)) * 7 : 0;
      if (f < 1 && showing) requestAnimationFrame(step); else pony.hop = 0;
    };
    requestAnimationFrame(step);
  }
  // a big four-point gold sparkle (radius 100 units; the shape that took the sheriff's star's place on 2026-12-30)
  const BIG_SPARK = "M0 -100 L24 -24 L100 0 L24 24 L0 100 L-24 24 L-100 0 L-24 -24 Z";
  const bigSparkle = (r) => `<path d="${BIG_SPARK}" transform="scale(${(r / 100).toFixed(3)})" fill="#ffd45e" stroke="#7a4e32" stroke-width="${(260 / r).toFixed(2)}" stroke-linejoin="round"/>`;
  function stampSparkle() {
    const x = W / 2, y = L.FL - 72;
    let g = `<g class="stamp-in"><g transform="translate(${x} ${y})">${bigSparkle(24)}</g></g>`;
    [[-40, -8], [38, -14], [-26, 22], [30, 20], [0, -34]].forEach(([dx, dy], i) => {
      g += `<g class="spark" style="animation-delay:${0.25 + i * 0.07}s"><path transform="translate(${x + dx} ${y + dy})" d="M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z" fill="#fff3b0" stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round"/></g>`;
    });
    $("fx").innerHTML = g;
  }
  // ---------------------------------------------------------------- the showcase (Jaime, 2026-12-28)
  // Every finish since 2026-12-30 (it was the par finish's gold sheriff's star); now a big gold four-point sparkle.
  // The sparkle glides from its stamp on the cliff to the middle of the screen, grows to about 45% of the screen
  // width with a little overshoot, tilts back and forth as if being admired, with flat rays turning behind it, flat
  // four-point sparkles twinkling round it and a lighter band sweeping across its face. Then the result card comes
  // and the sparkle flies down onto the card's flag. All flat shapes, outline #7a4e32, no gradients or glow.
  // Reduced motion: the big sparkle just fades in, holds, and fades out. A tap (after the grace) skips it.
  const SHOW = { glide: 750, grow: 700, card: 4400, land: 800 };
  const SHOW_CALM = { card: 3200, fade: 500 };
  let show = null;
  const SPARKS = [[-60, 150, 26, 0], [-18, 182, 18, 0.35], [25, 160, 24, 0.7], [70, 176, 17, 0.15], [112, 150, 25, 0.55],
    [160, 182, 18, 0.9], [205, 158, 23, 0.25], [250, 178, 18, 0.65], [292, 150, 22, 0.45], [-100, 196, 14, 0.8]];
  const SPARK_D = "M0 -6 L1.6 -1.6 L6 0 L1.6 1.6 L0 6 L-1.6 1.6 L-6 0 L-1.6 -1.6 Z";
  const ease = (f) => (f < 0.5 ? 4 * f * f * f : 1 - Math.pow(-2 * f + 2, 3) / 2);
  const easeBack = (f) => { const c = 1.9; return 1 + (c + 1) * Math.pow(f - 1, 3) + c * Math.pow(f - 1, 2); };
  const clamp01 = (f) => Math.max(0, Math.min(1, f));
  function bigR() { return Math.min(innerWidth * 0.225, innerHeight * 0.28, 200); }   // about 45% of a phone's width
  function showSparkle() {
    if (!showing) return;
    const stamp = $("fx").querySelector(".stamp-in");
    let from = { x: innerWidth / 2, y: innerHeight * 0.4, r: 22 };
    if (stamp) {
      const b = stamp.getBoundingClientRect(), m = svg.getScreenCTM();
      if (b.width) from = { x: b.left + b.width / 2, y: b.top + b.height / 2, r: 22 * (m ? m.a : 1) };
      stamp.style.visibility = "hidden";   // the sparkle lifts off the cliff; from here on it belongs to the card
    }
    const O = "#7a4e32", d = BIG_SPARK, balls = [];
    let rays = "";
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8, w = i % 2 ? 0.09 : 0.12, r1 = 124, r2 = i % 2 ? 180 : 212;
      const p = (rr, aa) => `${f1(rr * Math.cos(aa))} ${f1(rr * Math.sin(aa))}`;
      rays += `<path d="M${p(r1, a - w)} L${p(r2, a)} L${p(r1, a + w)} Z" fill="${i % 2 ? "#ffe9a3" : "#fff3c4"}" stroke="${O}" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`;
    }
    const sparks = SPARKS.map((sp, i) => `<path class="ss-k" d="${SPARK_D}" fill="${i % 2 ? "#fff3b0" : "#fffaf3"}" stroke="${O}" stroke-width="1.8" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`).join("");
    const ballsC = balls.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join("");
    const el = document.createElement("div");
    el.className = "star-show"; el.setAttribute("aria-hidden", "true");
    el.innerHTML = `<svg><defs><clipPath id="ssClip"><path d="${d}"/>${ballsC}</clipPath></defs>` +
      `<rect class="ss-dim" x="0" y="0" width="100%" height="100%" fill="#4a3426"/>` +
      `<g class="ss-rays">${rays}</g>` +
      // the sparkle drawn big: fill, the light band clipped to it, then the outline on top (the outline
      // stays a house-weight line, not a scaled-up one: ss-o widths are set in px each frame)
      `<g class="ss-star"><path d="${d}" fill="#ffd45e"/>` +
      `<g clip-path="url(#ssClip)"><g class="ss-band"><rect x="-26" y="-170" width="52" height="340" fill="#fff6d2"/><rect x="38" y="-170" width="14" height="340" fill="#fff6d2"/></g></g>` +
      `<path class="ss-o" data-w="13" d="${d}" fill="none" stroke="${O}" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>` +
      balls.map(([x, y, r]) => `<circle class="ss-o" data-w="11" cx="${x}" cy="${y}" r="${r}" fill="#ffd45e" stroke="${O}" vector-effect="non-scaling-stroke"/>`).join("") +
      `<path d="M-6 -58 L-1 -40 L-12 -36 Z" fill="#fffaf3"/></g>` +
      `<g class="ss-sparks">${sparks}</g></svg>`;
    document.body.appendChild(el);
    const q = (c) => el.querySelector(c);
    show = { el, from, t0: performance.now(), calm: calm(), raf: 0, carded: false, chimed: false,
      dim: q(".ss-dim"), rays: q(".ss-rays"), star: q(".ss-star"), band: q(".ss-band"), sparkG: q(".ss-sparks"), ks: [...el.querySelectorAll(".ss-k")], os: [...el.querySelectorAll(".ss-o")] };
    show.raf = requestAnimationFrame(showFrame);
  }
  function showFrame(now) {
    const s = show; if (!s) return;
    const t = now - s.t0, cx = innerWidth / 2, cy = innerHeight * 0.42, R = bigR();
    s.el.firstChild.setAttribute("viewBox", `0 0 ${innerWidth} ${innerHeight}`);
    let x, y, r, rot = 0, dim, rayA, sparkA, sparkS = 1, band = null, op = 1, done = false;
    if (!s.chimed && (s.calm || t >= SHOW.glide)) { s.chimed = true; SND.shine(); }   // the bright shimmer as it grows
    const target = () => { const ds = $("doneStar"); const b = ds && ds.getBoundingClientRect(); return b && b.width ? { x: b.left + b.width / 2, y: b.top + b.height / 2, r: b.width * 21 / 52 } : null; };
    if (s.calm) {
      x = cx; y = cy; r = R;
      if (t >= SHOW_CALM.card && !s.carded) cardIn();
      op = t < SHOW_CALM.fade ? t / SHOW_CALM.fade : t < SHOW_CALM.card ? 1 : 1 - (t - SHOW_CALM.card) / SHOW_CALM.fade;
      done = t >= SHOW_CALM.card + SHOW_CALM.fade;
      dim = 0.36; rayA = 1; sparkA = 1;
    } else if (t < SHOW.glide + SHOW.grow) {
      const g = ease(clamp01(t / SHOW.glide)), k = easeBack(clamp01((t - SHOW.glide) / SHOW.grow));
      x = s.from.x + (cx - s.from.x) * g; y = s.from.y + (cy - s.from.y) * g;
      const r1 = s.from.r * 1.6;
      r = t < SHOW.glide ? s.from.r + (r1 - s.from.r) * g : r1 + (R - r1) * k;
      rot = t < SHOW.glide ? -14 * Math.sin(g * Math.PI) : 0;
      dim = 0.36 * g; rayA = clamp01((t - SHOW.glide - 200) / 400); sparkA = clamp01((t - SHOW.glide - 300) / 300);
    } else if (t < SHOW.card) {
      const h = t - SHOW.glide - SHOW.grow;
      x = cx; y = cy; r = R * (1 + 0.025 * Math.sin(h / 520));
      rot = 9 * Math.sin(h / 360);
      dim = 0.36; rayA = 1; sparkA = 1;
      // two slow sweeps of light across the face
      [[250, 900], [1650, 900]].forEach(([a, len]) => { if (h >= a && h < a + len) band = -175 + 350 * ease((h - a) / len); });
    } else {
      if (!s.carded) cardIn();
      const f = ease(clamp01((t - SHOW.card) / SHOW.land)), to = target() || { x: cx, y: innerHeight, r: 0 };
      const h = t - SHOW.glide - SHOW.grow;
      x = cx + (to.x - cx) * f; y = cy + (to.y - cy) * f; r = R + (to.r - R) * f;
      rot = 9 * Math.sin(h / 360) * (1 - f);
      dim = 0.36 * (1 - f); rayA = 1 - clamp01(f * 2); sparkA = 1 - clamp01(f * 2.5); sparkS = 1 + f * 0.6;
      done = f >= 1;
    }
    const sc = r / 100;
    s.os.forEach((o) => o.setAttribute("stroke-width", f1(Math.min(+o.dataset.w * sc, (+o.dataset.w / 13) * 4.6))));   // px: at most a 4.6 px line
    s.dim.setAttribute("opacity", f1(dim * op * 100) / 100);
    s.star.setAttribute("transform", `translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${(sc).toFixed(3)})`);
    s.star.setAttribute("opacity", op);
    s.rays.setAttribute("transform", `translate(${f1(x)} ${f1(y)}) rotate(${s.calm ? 0 : f1(t / 90)}) scale(${(sc).toFixed(3)})`);
    s.rays.setAttribute("opacity", f1(rayA * op * 100) / 100);
    s.band.setAttribute("transform", `rotate(24) translate(${band === null ? 400 : f1(band)} 0)`);
    s.sparkG.setAttribute("opacity", f1(sparkA * op * 100) / 100);
    s.ks.forEach((k, i) => {
      const [a, dist, size, ph] = SPARKS[i], ar = (a * Math.PI) / 180, dd = dist * sc * sparkS;
      const tw = s.calm ? 0.8 : Math.max(0, Math.sin((t / 1000 / (0.9 + (i % 3) * 0.25) + ph) * Math.PI * 2));
      k.setAttribute("transform", `translate(${f1(x + dd * Math.cos(ar))} ${f1(y + dd * Math.sin(ar))}) rotate(${s.calm ? 0 : f1(t / 25 + i * 30) % 90}) scale(${(tw * size * sc / 6).toFixed(3)})`);
    });
    if (done) { stopShow(); return; }
    s.raf = requestAnimationFrame(showFrame);
  }
  // the card comes up (the win is over, so taps work on it) and keeps its flag hidden until the sparkle lands on it
  function cardIn() {
    show.carded = true;
    finishWin(false, true);
    $("doneStar").style.visibility = "hidden";
  }
  function stopShow() {
    if (!show) return;
    cancelAnimationFrame(show.raf); show.el.remove(); show = null;
    const ds = $("doneStar"); ds.style.visibility = "";
    if (!$("done").hidden && !calm()) { ds.classList.remove("star-land"); void ds.offsetWidth; ds.classList.add("star-land"); }
  }
  function finishWin(skipped, fromShow) {
    if (!showing) return;
    if (!fromShow) stopShow();
    winTimers.forEach(clearTimeout); winTimers = []; cancelAnimationFrame(flagRaf);
    if (skipped) {
      SND.hush();
      if (window.TR_MUSIC) TR_MUSIC.back();
      pony.walking = false; pony.k = (L.M + 1) * 3; pony.face = -1; pony.onArrive = null; pony.hop = 0;
      svg.classList.add("dusk");
      renderFlag(1);
      if (!$("fx").innerHTML) stampSparkle();
      drawPony();
    }
    showing = false;
    $("skipNote").hidden = true;
    showDone(false);
  }
  function showDone(quiet) {
    const t = T(), n = steps();
    $("dock").hidden = true; $("done").hidden = false;
    $("doneStar").innerHTML = `<svg viewBox="-26 -26 52 52"><path d="M-3 22 V-22" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><path d="M-1 -20 h20 l-5 7 l5 7 h-20 Z" fill="#e0574b" stroke="#7a4e32" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
    $("doneTitle").textContent = "Made it to the top!";
    $("doneLine").innerHTML = `${n} step${n === 1 ? "" : "s"}.` +
      pathLine(t.words) + bestLine(t, n);
    // the shared house line, only right after this win (never when a finished trail is opened again)
    if (quiet) winBest = null;
    HOUSE_CLOCK.bestLine($("win-best-t"), winBest && winBest.sec, winBest && winBest.prev);
    renderPills();
    if (!quiet) setTimeout(() => $("nextBtn").focus({ preventScroll: true }), 50);
  }
  // your trail as one flowing line, "COLD › CORD › CARD". A long one (over 9 words) shows its first and last three
  // words round a "+8 more" button; tapping that opens the whole trail in a short box that scrolls inside the card.
  // each word keeps its "›" with it (nowrap), so a wrapped line never starts with an arrow
  const flow = (items) => items.map((x, i) => `<b>${x}${i < items.length - 1 ? `<i class="sep">›</i>` : ""}</b>`).join(" ");
  function pathLine(words) {
    const up = words.map((w) => w.toUpperCase());
    if (up.length <= 9) return `<span class="done-path">${flow(up)}</span>`;
    const more = `<button class="path-more" id="pathMore" aria-label="Show all ${up.length} words">+${up.length - 6} more</button>`;
    return `<span class="done-path" id="donePath">${flow([...up.slice(0, 3), more, ...up.slice(-3)])}</span>` +
      `<span class="done-path done-path-all" id="donePathAll" hidden>${flow(up)}</span>`;
  }
  // a quiet line under it, a plain fact: the shortest trail (the par path, over everyday words, so every word in it is a
  // move the game takes), or a note that hers was that short, whatever words she took. (The big list's true shortest
  // often runs through words like TARN and TAIN, so it isn't used.)
  function bestLine(t, n) {
    const p = TrailLadder.path(t.start.length, t.start, t.goal);
    if (!p) return "";
    const d = p.length - 1;
    if (n <= d) return `<span class="done-best">That's the shortest trail there is.</span>`;
    return `<span class="done-best">Shortest trail: ${flow(p.map((w) => w.toUpperCase()))} (${d} step${d === 1 ? "" : "s"})</span>`;
  }
  $("done").addEventListener("click", (e) => {
    if (!e.target.closest("#pathMore")) return;
    $("donePath").hidden = true; $("donePathAll").hidden = false;
  });
  function endWinView() {
    winTimers.forEach(clearTimeout); winTimers = []; cancelAnimationFrame(flagRaf);
    showing = false; SND.hush();
    stopShow();
    $("skipNote").hidden = true; $("done").hidden = true; $("dock").hidden = false;
    $("fx").innerHTML = ""; svg.classList.remove("dusk");
    if (window.TR_MUSIC) TR_MUSIC.back();
  }
  // a tap anywhere on the cliff during the show skips to the end
  $("play").addEventListener("click", (e) => { if (showing) { e.stopPropagation(); e.preventDefault(); if (performance.now() - winT0 >= GRACE) finishWin(true); } }, true);
  wrap.addEventListener("click", (e) => {
    if (showing) return;
    const tile = e.target.closest && e.target.closest(".tile.tap");
    if (tile) pick(+tile.dataset.i);
  });

  // ---------------------------------------------------------------- the pills at the top (2026-12-30: no trail picker)
  // Like Little Constellations: a tap keeps the trail she is on just as it is (parked), and opens the other kind's own
  // trail where she left it, or a fresh one. Nothing is lost, so nothing needs asking. New rides out on a fresh one.
  function seg(id, attr, val) { $(id).querySelectorAll("button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset[attr] === String(val)))); }
  const kindOf = (t) => t.start.length + "-" + t.diff;
  function switchTo(len, diff) {
    if (showing) return;
    const t = T();
    if (t && !t.won && t.start.length === len && t.diff === diff) return;
    if (t && !t.won) S.parked[kindOf(t)] = t;
    S.len = len; S.diff = diff;
    const k = len + "-" + diff, p = S.parked[k];
    if (p) { delete S.parked[k]; S.trail = p; save(); } else newTrail();
    SND.pick();
    openPlay();
  }
  $("lenSeg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) switchTo(+b.dataset.len, S.diff); });
  $("diffSeg").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) switchTo(S.len, b.dataset.diff); });
  // New: a fresh trail of this kind; a climb with steps made asks first (house sheet)
  function askNew() {
    if (showing) return;
    const t = T();
    if (t && !t.won && steps() > 0) { $("newBack").hidden = false; $("newNo").focus({ preventScroll: true }); }
    else { newTrail(); openPlay(); }
  }
  $("newBtn").addEventListener("click", () => { SND.pick(); askNew(); });
  $("newNo").addEventListener("click", () => closeSheet($("newBack")));
  $("newYes").addEventListener("click", () => { closeSheet($("newBack")); newTrail(); openPlay(); });
  $("nextBtn").addEventListener("click", () => { newTrail(); openPlay(); });
  $("undoBtn").addEventListener("click", undo);
  $("hintBtn").addEventListener("click", hint);
  $("restartBtn").addEventListener("click", restart);
  $("restartYes").addEventListener("click", doRestart);
  $("restartNo").addEventListener("click", () => closeSheet($("restartBack")));

  // ---------------------------------------------------------------- the keyboard
  $("kb").innerHTML = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"].map((r) => `<div class="row">${[...r].map((c) => `<button class="k" data-k="${c.toLowerCase()}" data-no-tap aria-label="${c}">${c}</button>`).join("")}</div>`).join("");
  $("kb").addEventListener("click", (e) => { const b = e.target.closest(".k"); if (b) tryLetter(b.dataset.k); });
  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z" && !$("play").hidden) { e.preventDefault(); undo(); } return; }
    const open = [...document.querySelectorAll(".sheet-back")].find((s) => !s.hidden);
    if (open) { if (e.key === "Escape") closeSheet(open); return; }
    if ($("play").hidden) return;
    if (showing) { if (e.key === " " || e.key === "Enter" || e.key === "Escape") { e.preventDefault(); if (performance.now() - winT0 >= GRACE) finishWin(true); } return; }
    if (T().won) { if (e.key === "Enter" && document.activeElement === document.body) { newTrail(); openPlay(); } return; }
    const n = T().start.length, k = e.key;
    if (/^[a-zA-Z]$/.test(k)) {
      e.preventDefault();
      const b = $("kb").querySelector(`[data-k="${k.toLowerCase()}"]`);
      if (b) { b.classList.add("down"); setTimeout(() => b.classList.remove("down"), 120); }
      tryLetter(k.toLowerCase());
    } else if (/^[1-5]$/.test(k) && +k <= n) { e.preventDefault(); pick(+k - 1); }
    else if (k === "ArrowLeft" || k === "ArrowRight") { e.preventDefault(); const d = k === "ArrowLeft" ? -1 : 1; pick(sel < 0 ? (d > 0 ? 0 : n - 1) : (sel + d + n) % n); }
    else if (k === "Backspace") { e.preventDefault(); if (sel >= 0) pick(sel); else undo(); }
    else if (k === "Escape") { if (sel >= 0) pick(sel); }
    else if (k === "?") { e.preventDefault(); hint(); }
  });

  // ---------------------------------------------------------------- sheets, toast, settings
  function openSheet(id) { $(id).hidden = false; const b = $(id).querySelector(".btn-main"); if (b) b.focus({ preventScroll: true }); }
  function closeSheet(el) { el.hidden = true; }
  function openHelp() { drawDemo(); openSheet("helpBack"); $("helpBack").scrollTop = 0; $("helpBack").querySelector(".sheet").scrollTop = 0; }   // opens at the top
  function drawDemo() {
    const r1 = TrailArt.word("cold", 195, 70, {}), r2 = TrailArt.word("cord", 195, 22, { changed: 2 });
    $("demo").innerHTML = `<svg viewBox="60 0 270 96">${r2}${r1}<path d="M300 66 C312 56 312 36 300 26" fill="none" stroke="#7a4e32" stroke-width="2.6" stroke-linecap="round"/><path d="M294 30 L301 24 L303 33" fill="none" stroke="#7a4e32" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  }
  $("helpBtn").addEventListener("click", openHelp);
  $("helpBack").addEventListener("click", () => closeSheet($("helpBack")));   // a tap anywhere closes How to play, the card or around it (the house way)
  $("setBtn").addEventListener("click", () => { drawSettings(); openSheet("setBack"); });
  ["setX", "setOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet($("setBack"))));
  document.querySelectorAll(".sheet-back").forEach((b) => b.addEventListener("click", (e) => { if (e.target === b) closeSheet(b); }));
  $("setHelp").addEventListener("click", () => { closeSheet($("setBack")); openHelp(); });
  $("newRow").addEventListener("click", () => { closeSheet($("setBack")); askNew(); });
  HOUSE_CLOCK.mountSwitch($("setList").parentNode, $("setStats"));   // "Show the clock", one switch for the whole arcade
  function drawSettings() {
    $("soundRow").setAttribute("aria-checked", String(S.sound));
    $("musicRow").setAttribute("aria-checked", String(S.sound && TR_MUSIC.isOn()));
    const r = S.stats.rides;
    $("setStats").textContent = r ? `Trails ridden: ${r}` : "";
  }
  $("soundRow").addEventListener("click", () => {
    S.sound = !S.sound; save(); SND.set(S.sound); TR_MUSIC.soundChanged(S.sound);
    if (S.sound) SND.pick();
    drawSettings();
  });
  $("musicRow").addEventListener("click", () => {
    if (!S.sound) { S.sound = true; save(); SND.set(true); TR_MUSIC.setOn(true); }
    else TR_MUSIC.setOn(!TR_MUSIC.isOn());
    SND.pick();
    drawSettings();
  });
  let toastT = 0;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1600);
  }

  $("plateOrn").innerHTML = `<svg viewBox="0 0 24 24">${TrailArt.sheriff(12, 12, 10)}</svg>`;
  // the cliff refits whenever its box changes size (a turned phone, the end panel taking the keyboard's place)
  let fitW = 0, fitH = 0;
  function refit() {
    if ($("play").hidden || !S.trail) return;
    const w = wrap.clientWidth, h = wrap.clientHeight;
    if (w === fitW && h === fitH) return;
    fitW = w; fitH = h;
    bgKey = ""; relayout(); renderAll();
    renderFlag(flagNow[0], flagNow[1]);
    wrap.scrollTop = scrollTarget();
  }
  if (window.ResizeObserver) new ResizeObserver(refit).observe(wrap); else addEventListener("resize", refit);

  // ---------------------------------------------------------------- start
  // straight onto the trail she was riding, just as she left it, or a fresh one of the kind she rode last
  if (!S.trail || S.trail.won) newTrail();
  openPlay();

  // a few handles for the smoke robot and the checks (tools/)
  window.TRAIL = {
    state: () => JSON.parse(JSON.stringify(S)),
    make: (len, diff) => TrailLadder.make(len, diff),
    // a trail ridden right up to its last step, then that step made, so the whole win plays
    demoWin(len = 4, diff = "medium", over = false) {
      S.len = len; S.diff = diff; S.seenHelp = true; newTrail(); const t = S.trail;
      const p = TrailLadder.path(len, t.start, t.goal);
      if (typeof over === "number" && over > 0) {   // a long wander first (for checking long trails on the card)
        const fr = TrailLadder.lists(len).friendly, seen = new Set([t.start, t.goal]); let w = t.start; const q = [w];
        for (let k = 0; k < over; k++) { const nx = fr.filter((v) => !seen.has(v) && TrailLadder.oneApart(v, w)); if (!nx.length) break; w = nx[Math.floor(Math.random() * nx.length)]; seen.add(w); q.push(w); }
        const back = TrailLadder.path(len, w, t.goal); if (back) p.splice(0, p.length, ...q, ...back.slice(1));
      } else if (over) {   // wander off and back first: two steps over par
        const L0 = TrailLadder.lists(len), x = L0.friendly.find((w) => TrailLadder.oneApart(w, p[0]) && w !== p[1]);
        if (x) p.splice(1, 0, x, p[0]);
      }
      t.words = p.slice(0, -1); t.changed = [-1];
      for (let i = 1; i < t.words.length; i++) t.changed.push([...t.words[i]].findIndex((c, k) => c !== t.words[i - 1][k]));
      save(); openPlay(); closeSheet($("helpBack"));
      const last = p[p.length - 1], at = [...last].findIndex((c, k) => c !== cur()[k]);
      setTimeout(() => accept(last, at), 300);
    },
    // a trail part way up (for pictures)
    demoClimb(len = 4, diff = "medium", made = 2) {
      S.len = len; S.diff = diff; S.seenHelp = true; newTrail(); const t = S.trail;
      const p = TrailLadder.path(len, t.start, t.goal);
      t.words = p.slice(0, Math.min(made + 1, p.length - 1)); t.changed = [-1];
      for (let i = 1; i < t.words.length; i++) t.changed.push([...t.words[i]].findIndex((c, k) => c !== t.words[i - 1][k]));
      save(); openPlay(); closeSheet($("helpBack"));
      pick(TrailLadder.hint(len, cur(), t.goal));
    },
  };
})();
