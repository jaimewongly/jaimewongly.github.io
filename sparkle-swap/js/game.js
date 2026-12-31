// Sparkle Swap: the game screen. Rules live in engine.js, art in gems.js, sounds in sound.js.
(function () {
  "use strict";
  const E = window.ENGINE, GEMS = window.GEMS, SND = window.SND;
  const W = E.W, H = E.H;
  const $ = (id) => document.getElementById(id);
  const KEY = "sparkle-swap-v1";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

  // ---- modes ------------------------------------------------------------------------------------
  const LEVELS = 30;
  const lvTarget = (n) => 500 + 150 * (n - 1);
  const lvMoves = (n) => Math.ceil(lvTarget(n) / 40) + 2;
  const lvKinds = (n) => (n <= 5 ? 5 : 6); // the first levels use 5 kinds of gem: more lines, gentler start
  const DAILY_MOVES = 30;
  const EXTRA_MOVES = 5;
  const MILESTONE = 1000;
  const pad = (n) => String(n).padStart(2, "0");
  const dayStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => dayStr(new Date());
  const fmt = (n) => n.toLocaleString("en-US");

  function defaults() {
    return {
      v: 1, mode: "zen", seenHelp: false,
      opts: { sound: true, hints: true, specials: true, set: GEMS.DEFAULT_SET },
      // base: the best score when this board began (null in saves from before Relax could end); over: this board has no moves left
      zen: { save: null, score: 0, best: 0, next: MILESTONE, base: null, over: false },
      levels: { level: 1, unlocked: 1, stars: {}, save: null, score: 0, movesLeft: lvMoves(1), extra: 0 },
      daily: { day: null, save: null, score: 0, movesLeft: DAILY_MOVES, done: false, best: {} },
    };
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) {
        const d = defaults(); for (const k of ["opts", "zen", "levels", "daily"]) s[k] = Object.assign(d[k], s[k]);
        // players from before the v2.1 launch kept the old default gems; move them over unless they picked a set
        if ((!s.opts.setPicked && s.opts.set !== GEMS.DEFAULT_SET) || !GEMS.SETS[s.opts.set]) s.opts.set = GEMS.DEFAULT_SET; // retired sets go to Brilliant
        // the old "Sparkly gems" switch (off by default) became "Special gems" (on by default)
        delete s.opts.sparkles;
        return whole(Object.assign(d, s));
      }
    } catch (e) { /* a fresh start */ }
    return defaults();
  }
  // a damaged save never stops the game: unknown values go back to their defaults, and a saved board
  // that can't be played again is dropped (that mode starts a fresh board)
  function whole(s) {
    const d = defaults(), obj = (v) => v && typeof v === "object" && !Array.isArray(v), num = (v) => Number.isFinite(v);
    if (!["zen", "levels", "daily"].includes(s.mode)) s.mode = d.mode;
    for (const k of ["opts", "zen", "levels", "daily"]) if (!obj(s[k])) s[k] = d[k];
    const okBoard = (b) => obj(b) && Array.isArray(b.grid) && b.grid.length === W * H &&
      b.grid.every((g) => obj(g) && (g.sp === "rainbow" || (Number.isInteger(g.k) && g.k >= 0 && g.k < 6)));
    for (const k of ["zen", "levels", "daily"]) {
      const m = s[k];
      if (m.save != null && !okBoard(m.save)) m.save = null;
      for (const f of ["score", "movesLeft", "best", "next", "extra"]) if (num(d[k][f]) && !num(m[f])) m[f] = d[k][f];
    }
    if (!num(s.zen.base)) s.zen.base = null;
    s.zen.over = s.zen.over === true;
    // no days-in-a-row count any more (Jaime): an old save's count is dropped quietly
    delete s.daily.streak; delete s.daily.lastDay;
    const L = s.levels;
    if (!Number.isInteger(L.level) || L.level < 1 || L.level > LEVELS) { L.level = 1; L.save = null; L.score = 0; L.movesLeft = lvMoves(1); }
    if (!Number.isInteger(L.unlocked) || L.unlocked < 1 || L.unlocked > LEVELS) L.unlocked = Math.max(1, L.level);
    // stars[n] > 0 = level n done. No stars are shown since 2026-12-30 (Jaime: more fun to just play and experiment);
    // an old save's 1-3 are kept as they were and just read as done.
    if (!obj(L.stars)) L.stars = {};
    if (!obj(s.daily.best)) s.daily.best = {};
    return s;
  }
  const S = load();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on */ } };
  SND.set(S.opts.sound);

  // ---- the board's look and size ------------------------------------------------------------------
  const board = $("board"), gemsEl = $("gems"), fx = $("fx"), stage = $("stage");
  document.body.style.setProperty("--sparkles", `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.backdropTile())}")`);
  document.body.style.setProperty("--scallops", `url("data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.scallops())}")`);
  // a few big soft sparkles in the sky that twinkle slowly, each in its own time
  const sky = document.createElement("div");
  sky.className = "sky"; sky.setAttribute("aria-hidden", "true");
  sky.innerHTML = [[6, 14, 26, 0], [92, 10, 22, 1.4], [4, 62, 18, 2.6], [95, 55, 26, 0.7], [50, 4, 16, 3.3], [88, 88, 20, 2], [10, 90, 22, 4]]
    .map(([x, y, sz, d]) => `<img alt="" src="data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.twinkle())}" style="left:${x}%;top:${y}%;width:${sz}px;height:${sz}px;animation-delay:${d}s">`).join("");
  document.body.prepend(sky);
  // keep the big twinkles in open sky: hide any that would sit behind (and peek out from) a button, card or the board
  const placeSky = () => {
    const solid = [...document.querySelectorAll(".hf-btn, .hf-plate, .mode, .stats, .pill, .board, .hintline, .treasury.on")].map((e) => e.getBoundingClientRect());
    sky.querySelectorAll("img").forEach((im) => {
      const r = im.getBoundingClientRect(), pad = 6, cx = r.left + r.width / 2, cy = r.top + r.height / 2, h = parseFloat(im.style.width) / 2 + pad;
      const hit = solid.some((b) => cx + h > b.left && cx - h < b.right && cy + h > b.top && cy - h < b.bottom);
      const edge = cx - h < 0 || cx + h > innerWidth || cy - h < 0 || cy + h > innerHeight - 30;
      im.style.visibility = hit || edge ? "hidden" : "";
    });
  };
  addEventListener("resize", placeSky); requestAnimationFrame(() => requestAnimationFrame(placeSky)); setTimeout(placeSky, 600);
  $("orn").innerHTML = GEMS.ornament();
  $("cells").innerHTML = "<i></i>".repeat(W * H);
  // drawn house icons in place of emojis
  const fillIcons = (root) => root.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = GEMS.icon(el.dataset.icon); el.setAttribute("aria-hidden", "true"); });
  fillIcons(document);
  document.documentElement.style.setProperty("--check", `url("${GEMS.iconUrl("check")}")`);
  let cell = 40;
  function fit() {
    const r = stage.getBoundingClientRect();
    // the smaller side of the free space, so it fits whole in both iPad orientations without scrolling
    let size = Math.floor(Math.min(r.width, r.height - 6)); // 6: room for the board's flat shadow
    size = Math.max(250, Math.min(760, size));
    document.documentElement.style.setProperty("--board", size + "px");
    cell = (size - 6 - 12) / 8;
    board.style.setProperty("--cell", cell + "px");
    for (const [id, el] of els) place(el, idx.get(id));
    placeTreasury();
  }
  // the treasury under the board (phone glow-up G1, 2026-12-31): a ledge just above the tip line with the chest, the
  // crown and candles on it when the board leaves room, and navy wainscot panels below; upright screens only
  const scene = document.createElement("div");
  scene.className = "treasury"; scene.setAttribute("aria-hidden", "true");
  document.body.prepend(scene);
  function placeTreasury() {
    const br = board.getBoundingClientRect(), hl = $("hintline").getBoundingClientRect(), cw = document.documentElement.clientWidth;
    const upright = hl.top > br.bottom - 2 && innerHeight > innerWidth;
    if (!upright) { scene.classList.remove("on"); document.body.classList.remove("has-treasury"); return; }
    const top = Math.round(br.bottom + 8), ly = Math.round(hl.top - 6 - top);
    if (ly < 6) { scene.classList.remove("on"); document.body.classList.remove("has-treasury"); return; }
    scene.style.top = top + "px";
    scene.innerHTML = GEMS.treasury(cw, innerHeight - top, ly, ly - 4, window.HOUSE_PROPS ? HOUSE_PROPS.svg("candle", { size: 34, variant: 1 }) : "");
    scene.classList.add("on"); document.body.classList.add("has-treasury");
  }

  // ---- game state ---------------------------------------------------------------------------------
  let game = null;           // the engine game for the current mode
  const els = new Map();     // gem id -> element
  const idx = new Map();     // gem id -> board index
  let busy = false, rush = false, sel = null, celebrating = null;
  const M = () => S[S.mode];

  const xy = (i) => [(i % W) * cell, Math.floor(i / W) * cell];
  function place(el, i) { const [x, y] = xy(i); el.style.transform = `translate(${x}px, ${y}px)`; }
  // special gems, Jaime's picks (2026-12-20): starry a cute bomb in its own colour, cross with four gold arrows,
  // rainbow a clear diamond in a ring of seven colours. Each is one centred drawing.
  const SP_LOOK = { burst: "bomb", cross: "crossB", rainbow: "rainbowD" };
  const spSrc = (sp, k) => GEMS.specialGemUrl(SP_LOOK[sp], S.opts.set, k == null ? "red" : GEMS.KINDS[k]);
  function makeGemEl(g, i) {
    const el = document.createElement("div");
    el.className = "gem" + (g.sp ? " sp sp-" + g.sp : "");
    el.innerHTML = `<img alt="" src="${g.sp ? spSrc(g.sp, g.k) : GEMS.url(S.opts.set, GEMS.KINDS[g.k])}">`;
    el.dataset.k = g.k == null ? "rainbow" : g.k;
    gemsEl.appendChild(el);
    els.set(g.id, el); idx.set(g.id, i); place(el, i);
    return el;
  }
  function renderAll() {
    gemsEl.innerHTML = ""; els.clear(); idx.clear(); sel = null;
    game.grid.forEach((g, i) => makeGemEl(g, i));
  }
  const elAt = (i) => els.get(game.grid[i].id);

  function newGame(mode) {
    const m = S[mode];
    if (mode === "zen") return new E.Game({ seed: (Math.random() * 2 ** 32) >>> 0, kinds: 6, specials: S.opts.specials });
    if (mode === "levels") return new E.Game({ seed: (Math.random() * 2 ** 32) >>> 0, kinds: lvKinds(m.level), specials: S.opts.specials });
    return new E.Game({ seed: E.daySeed(m.day), kinds: 6, specials: S.opts.specials });
  }
  function resetMode(mode) {
    const m = S[mode];
    if (mode === "zen") { m.score = 0; m.next = MILESTONE; m.base = m.best; m.over = false; }
    if (mode === "levels") { m.score = 0; m.movesLeft = lvMoves(m.level); m.extra = 0; }
    if (mode === "daily") { m.score = 0; m.movesLeft = DAILY_MOVES; m.done = false; }
    m.save = null;
  }
  function openMode(mode) {
    S.mode = mode;
    const m = S[mode];
    if (mode === "daily" && m.day !== today()) { m.day = today(); resetMode("daily"); }
    game = m.save ? new E.Game(Object.assign({ specials: S.opts.specials }, m.save)) : newGame(mode);
    if (!m.save) m.save = game.save();
    save();
    renderAll(); renderModes(); renderStats(); defaultHint(); resetIdle();
    // a Relax board with no moves left (one that ended earlier, or an older save) ends here too
    if (mode === "zen") {
      if (game.findMove()) m.over = false;
      else { const fresh = !m.over, g = game; setTimeout(() => { if (S.mode === "zen" && game === g && !busy) zenDone(fresh); }, 0); }
    }
  }

  // ---- mode cards, score bar, hint line ---------------------------------------------------------------
  const modeBtns = [...document.querySelectorAll(".mode")];
  function renderModes() {
    for (const b of modeBtns) b.setAttribute("aria-checked", String(b.dataset.mode === S.mode));
    // Relax makes a new board (New, the house plus); a level and today's board start over (Restart)
    const nb = $("new-btn"), fresh = S.mode === "zen";
    nb.classList.toggle("hs-new", fresh);
    nb.setAttribute("aria-label", fresh ? "New puzzle" : S.mode === "levels" ? "Restart level" : "Start today's board over");
    nb.querySelector(".t").textContent = fresh ? "New" : "Restart";
    const ic = nb.querySelector("i[data-hi]");
    if (ic.dataset.hi !== (fresh ? "plus" : "restart")) { ic.dataset.hi = fresh ? "plus" : "restart"; ic.innerHTML = HOUSE_ICONS.svg(ic.dataset.hi); }
  }
  // the counters: house info chips (house-status.css), not buttons; a level's picker stays a little button beside them
  const chipHtml = (parts) => { const el = document.createElement("span"); el.className = "hs-chip"; HOUSE_STATUS.chip(el, parts); return el.outerHTML; };
  function renderStats() {
    const m = M();
    let h = "";
    if (S.mode === "zen") h = chipHtml([["Score", fmt(m.score)], ["Best", fmt(Math.max(m.best, m.score))]]);
    if (S.mode === "levels") {
      const t = lvTarget(m.level), pct = Math.min(100, (m.score / t) * 100);
      h = `<button class="lvl" id="lvl-btn" aria-label="Level ${m.level}, choose a level">Level ${m.level} ${GEMS.icon("chevron")}</button>` +
        chipHtml([["Score", `${fmt(m.score)}/${fmt(t)}`]]) + chipHtml([["Moves left", m.movesLeft]]);
      h = `<div class="hs-left">${h}</div><div class="progress" aria-hidden="true"><i class="${pct >= 100 ? "full" : ""}" style="width:${pct}%"></i></div>`;
    } else if (S.mode === "daily") {
      h = chipHtml([["Score", fmt(m.score)], ["Best today", fmt(Math.max(m.best[m.day] || 0, m.done ? m.score : 0))]]) + chipHtml([["Moves left", m.movesLeft]]);
    }
    if (S.mode !== "levels") h = `<div class="hs-left">${h}</div>`;
    $("stats").innerHTML = h;
    $("stats").classList.toggle("with-bar", S.mode === "levels");
    const lb = $("lvl-btn"); if (lb) lb.onclick = openLevels;
  }
  /* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
     Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
     Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
     that ends: won, or left unfinished for a new one (the id stops one game counting twice).
     After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
     display, so nothing around it moves. */
  const firstTips = (function (KEY, SEL) {
    const LIMIT = 3;
    let last = null;
    const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
    function hide(fade) {
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.style.opacity === "0") el.style.visibility = "hidden"; }, 950);
      });
    }
    if (count() >= LIMIT) hide(false);
    return {
      get on() { return count() < LIMIT; },
      done(id) {
        if (id !== undefined && id === last) return;
        last = id;
        const n = count();
        if (n >= LIMIT) return;
        try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
        if (n + 1 >= LIMIT) hide(true);
      },
    };
  })("sparkle-swap-tips", "#hintline.first-tip");
  // the Relax tip is the only static line here; level goals, counts and feedback are always shown
  const hintline = $("hintline");
  function say(html) { hintline.classList.remove("first-tip"); hintline.style.opacity = hintline.style.visibility = ""; hintline.innerHTML = html; }
  function defaultHint() {
    const m = M();
    if (S.mode === "zen") { say(firstTips.on ? "<b>Swap</b> two gems side by side to line up 3 of a kind. No timer, no rush." : ""); if (firstTips.on) hintline.classList.add("first-tip"); }
    if (S.mode === "levels") say(`Reach <b>${fmt(lvTarget(m.level))}</b> points in <b>${lvMoves(m.level)}</b> moves.`);
    if (S.mode === "daily") say(m.done ? "Today's board is done. Come back tomorrow for a new one!" : `Everyone gets this same board today. You have <b>${DAILY_MOVES}</b> moves.`);
  }

  // ---- animation helpers --------------------------------------------------------------------------------
  const speed = () => (rush ? 0.3 : 1) * (reduced.matches ? 0.6 : 1);
  const wait = (ms) => new Promise((r) => setTimeout(r, ms * speed()));
  function anim(el, frames, ms, easing) {
    if (!el.animate) return Promise.resolve();
    const a = el.animate(frames, { duration: Math.max(1, ms * speed()), easing: easing || "ease-out" });
    return a.finished.catch(() => {});
  }
  const tr = (i, dy) => { const [x, y] = xy(i); return `translate(${x}px, ${y + (dy || 0)}px)`; };

  function burst(i, k) {
    if (reduced.matches || k == null) return;
    const [x, y] = xy(i), c = cell;
    for (let n = 0; n < 3; n++) {
      const s = document.createElement("img");
      s.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.twinkle(n === 1 ? GEMS.PAL[GEMS.KINDS[k]][1] : "#fff"))}`;
      const sz = c * (0.45 - n * 0.08);
      s.style.width = s.style.height = sz + "px";
      const a = (n / 3) * Math.PI * 2 + Math.random(), d = c * 0.45;
      const x0 = x + c / 2 - sz / 2, y0 = y + c / 2 - sz / 2;
      s.style.transform = `translate(${x0}px, ${y0}px)`;
      fx.appendChild(s);
      anim(s, [{ transform: `translate(${x0}px, ${y0}px) scale(0.3) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${x0 + Math.cos(a) * d}px, ${y0 + Math.sin(a) * d}px) scale(1) rotate(90deg)`, opacity: 0 }], 380).then(() => s.remove());
    }
  }
  function scorePop(cells, points) {
    const cx = cells.reduce((s, i) => s + xy(i)[0], 0) / cells.length + cell / 2;
    const cy = cells.reduce((s, i) => s + xy(i)[1], 0) / cells.length + cell / 2;
    const p = document.createElement("div");
    p.className = "pop"; p.textContent = "+" + points;
    p.style.left = cx + "px"; p.style.top = cy + "px";
    fx.appendChild(p);
    anim(p, [{ opacity: 0, transform: "translate(-50%, -30%) scale(0.7)" }, { opacity: 1, transform: "translate(-50%, -60%) scale(1)", offset: 0.25 },
      { opacity: 0, transform: "translate(-50%, -140%) scale(1)" }], 750).then(() => p.remove());
  }
  // special gem effects (flat shapes in the fx layer; skipped for reduced motion)
  const fxEl = (html, css) => { const d = document.createElement("div"); d.className = "sfx " + css; d.innerHTML = html || ""; fx.appendChild(d); return d; };
  function ringFx(i) { // burst: a golden ring that opens over the 3x3
    if (reduced.matches) return;
    const [x, y] = xy(i), d = fxEl("", "sfx-ring");
    d.style.left = x + cell / 2 + "px"; d.style.top = y + cell / 2 + "px"; d.style.width = d.style.height = cell * 3 + "px";
    anim(d, [{ transform: "translate(-50%,-50%) scale(0.25)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0.9, offset: 0.6 }, { transform: "translate(-50%,-50%) scale(1.1)", opacity: 0 }], 560).then(() => d.remove());
  }
  function beamFx(i) { // cross: a bright beam along the row and one down the column
    if (reduced.matches) return;
    const [x, y] = xy(i);
    const h = fxEl("", "sfx-beam"), v = fxEl("", "sfx-beam");
    h.style.left = "0px"; h.style.top = y + cell * 0.3 + "px"; h.style.width = W * cell + "px"; h.style.height = cell * 0.4 + "px";
    v.style.top = "0px"; v.style.left = x + cell * 0.3 + "px"; v.style.height = W * cell + "px"; v.style.width = cell * 0.4 + "px";
    anim(h, [{ transform: "scaleX(0)", opacity: 1, transformOrigin: `${x + cell / 2}px 50%` }, { transform: "scaleX(1)", opacity: 1, offset: 0.45, transformOrigin: `${x + cell / 2}px 50%` }, { transform: "scaleX(1) scaleY(0.2)", opacity: 0, transformOrigin: `${x + cell / 2}px 50%` }], 600).then(() => h.remove());
    anim(v, [{ transform: "scaleY(0)", opacity: 1, transformOrigin: `50% ${y + cell / 2}px` }, { transform: "scaleY(1)", opacity: 1, offset: 0.45, transformOrigin: `50% ${y + cell / 2}px` }, { transform: "scaleY(1) scaleX(0.2)", opacity: 0, transformOrigin: `50% ${y + cell / 2}px` }], 600).then(() => v.remove());
  }
  // the stronger "super rainbow" firing (Jaime picked it, 2026-12-20):
  // a big rainbow burst, a quick rainbow flash sweeping the board, and longer trails of coloured sparkles
  let RB_FX = 2;
  const RBC = ["#ff4f6d", "#ff9a2e", "#ffd23a", "#36c97e", "#3f9cff", "#9a5cf0", "#ff6ec2"];
  function rainbowFx2(rb) {
    const [x0, y0] = xy(rb.i), cx = x0 + cell / 2, cy = y0 + cell / 2, sz = cell * 0.38;
    const flash = fxEl("", "sfx-flash");
    flash.style.cssText += `left:0;top:0;width:${W * cell}px;height:${W * cell}px;background:linear-gradient(100deg, transparent 0%, ${RBC.map((c, n) => `${c} ${22 + n * 8}%`).join(", ")}, transparent 100%);border-radius:12px;`;
    anim(flash, [{ transform: "translateX(-70%)", opacity: 0 }, { transform: "translateX(-20%)", opacity: 0.4, offset: 0.35 }, { transform: "translateX(70%)", opacity: 0 }], 640).then(() => flash.remove());
    const ring = fxEl("", "sfx-rbburst");
    ring.style.cssText += `left:${cx}px;top:${cy}px;width:${cell * 4.6}px;height:${cell * 4.6}px;background:radial-gradient(circle, transparent 54%, #fff 55%, transparent 58%), conic-gradient(${RBC.concat(RBC[0]).join(", ")});-webkit-mask:radial-gradient(circle, transparent 44%, #000 46%, #000 62%, transparent 64%);mask:radial-gradient(circle, transparent 44%, #000 46%, #000 62%, transparent 64%);`;
    anim(ring, [{ transform: "translate(-50%,-50%) scale(0.15) rotate(0deg)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1) rotate(90deg)", opacity: 0.95, offset: 0.6 }, { transform: "translate(-50%,-50%) scale(1.15) rotate(120deg)", opacity: 0 }], 700).then(() => ring.remove());
    rb.cells.filter((j) => j !== rb.i).forEach((j, n) => {
      const [x1, y1] = xy(j), mx = (x0 + x1) / 2 + (y1 - y0) * 0.25, my = (y0 + y1) / 2 - (x1 - x0) * 0.25;
      const a = (px, py) => `translate(${px + cell / 2 - sz / 2}px, ${py + cell / 2 - sz / 2}px)`;
      for (let t = 0; t < 3; t++) {
        const s = document.createElement("img");
        s.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.twinkle(RBC[(n + t * 2) % 7]))}`;
        s.style.width = s.style.height = sz * (1 - t * 0.22) + "px"; fx.appendChild(s);
        setTimeout(() => anim(s, [{ transform: a(x0, y0) + " scale(0.4)", opacity: 0 }, { transform: a(x0, y0) + " scale(0.9)", opacity: 1, offset: 0.12 },
          { transform: a(mx, my) + " scale(1.1) rotate(120deg)", opacity: 1, offset: 0.5 }, { transform: a(x1, y1) + " scale(1.2) rotate(220deg)", opacity: 1, offset: 0.88 },
          { transform: a(x1, y1) + " scale(0.5) rotate(260deg)", opacity: 0 }], 480 + n * 18).then(() => s.remove()), t * 55 * speed());
      }
    });
  }
  function rainbowFx(rb) { // rainbow: sparkles fly from the rainbow gem to every gem of the chosen colour
    if (reduced.matches) return;
    if (RB_FX === 2) return rainbowFx2(rb);
    const [x0, y0] = xy(rb.i), sz = cell * 0.42;
    const tw = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.twinkle(rb.k == null ? "#fff" : GEMS.PAL[GEMS.KINDS[rb.k]][1]))}`;
    rb.cells.filter((j) => j !== rb.i).forEach((j, n) => {
      const [x1, y1] = xy(j), s = document.createElement("img");
      s.src = tw; s.style.width = s.style.height = sz + "px"; fx.appendChild(s);
      const a = (cx, cy) => `translate(${cx + cell / 2 - sz / 2}px, ${cy + cell / 2 - sz / 2}px)`;
      anim(s, [{ transform: a(x0, y0) + " scale(0.4)", opacity: 0 }, { transform: a(x0, y0) + " scale(0.8)", opacity: 1, offset: 0.15 }, { transform: a(x1, y1) + " scale(1.2) rotate(180deg)", opacity: 1, offset: 0.85 }, { transform: a(x1, y1) + " scale(0.6) rotate(220deg)", opacity: 0 }], 400 + n * 16).then(() => s.remove());
    });
    const d = fxEl("", "sfx-ring sfx-rainbow");
    d.style.left = x0 + cell / 2 + "px"; d.style.top = y0 + cell / 2 + "px"; d.style.width = d.style.height = cell * 2.6 + "px";
    anim(d, [{ transform: "translate(-50%,-50%) scale(0.2)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1)", opacity: 0 }], 620).then(() => d.remove());
  }
  const WORDS = ["", "", "Nice!", "Sparkly!", "Dazzling!", "Brilliant!", "Radiant!"];
  function showWord(chain) {
    const w = $("word");
    w.textContent = WORDS[Math.min(WORDS.length - 1, chain)];
    w.classList.remove("show"); void w.offsetWidth; w.classList.add("show");
  }

  // ---- selecting and swapping ------------------------------------------------------------------------------
  function select(i) {
    if (sel != null && game.grid[sel]) elAt(sel).classList.remove("sel");
    sel = i;
    if (i != null) elAt(i).classList.add("sel");
  }
  function tapCell(i) {
    // admiring a finished level: any tap on a gem brings the level card back, as the line under the board says
    if (S.mode === "levels" && M().score >= lvTarget(M().level)) { select(null); levelDone(false); return; }
    if (S.mode === "zen" && M().over) { select(null); zenDone(false); return; } // a finished Relax board: the card comes back
    if (sel == null) { select(i); SND.tap(); SND.buzz("select"); return; }
    if (sel === i) { select(null); return; }
    if (E.adjacent(sel, i)) { const a = sel; select(null); doSwap(a, i); return; }
    select(i); SND.tap(); SND.buzz("select");
  }

  async function doSwap(a, b) {
    if (busy) return;
    const m = M();
    if (S.mode === "levels" && m.score >= lvTarget(m.level)) { levelDone(false); return; }
    if (S.mode === "zen" && m.over) { zenDone(false); return; }
    // a finished Daily just says so: checked first, or with no moves left every swap replayed the whole celebration
    if (S.mode === "daily" && m.done) { say("Today's board is done. Tap <b>Start over</b> to play it again."); return; }
    if ((S.mode !== "zen") && m.movesLeft <= 0) { afterMove(); return; }
    if (S.opts.sound && SND.asleep()) soundNag();
    busy = true; rush = false; clearHint();
    const ea = elAt(a), eb = elAt(b);
    SND.swap(); SND.buzz("select");
    place(ea, b); place(eb, a);
    await Promise.all([anim(ea, [{ transform: tr(a) }, { transform: tr(b) }], 150, "ease-in-out"), anim(eb, [{ transform: tr(b) }, { transform: tr(a) }], 150, "ease-in-out")]);
    const steps = game.swap(a, b);
    if (!steps) {
      SND.bad();
      place(ea, a); place(eb, b);
      await Promise.all([anim(ea, [{ transform: tr(b) }, { transform: tr(a) }], 170, "ease-in-out"), anim(eb, [{ transform: tr(a) }, { transform: tr(b) }], 170, "ease-in-out")]);
      say("Those two don't make a line of 3. Try another pair!");
      busy = false; resetIdle();
      return;
    }
    idx.set(game.grid[a].id, a); idx.set(game.grid[b].id, b);
    if (S.mode !== "zen") m.movesLeft--;
    for (const step of steps) await playStep(step);
    syncAll();
    // no moves left: Relax ends there (see zenDone); Levels and Daily still get a shuffle
    let stuck = false;
    if (!game.findMove()) { if (S.mode === "zen") stuck = true; else await doShuffle(); }
    m.save = game.save();
    save();
    busy = false; rush = false;
    renderStats();
    afterMove(steps.length);
    resetIdle();
    if (stuck) zenDone();
  }

  async function playStep(step) {
    const m = M();
    // 1. the matched gems sparkle away
    const biggest = step.runs.reduce((s, r) => Math.max(s, r.len), 0);
    if (step.runs.length) SND.clear(step.chain, biggest);
    // a row and a column sharing a gem (an L, T or + shape): a special little fanfare
    const crossed = step.runs.some((r, i) => step.runs.some((q, j) => j > i && r.cells.some((c) => q.cells.includes(c))));
    if (crossed) SND.cross();
    // haptics: one light tap per match (each step of a cascade is its own), medium for a big one: an L or T,
    // a special gem going off, or the third link of a chain
    if (step.runs.length) SND.buzz(crossed || step.rainbow.length || step.blasts.length || step.chain >= 3 ? "medium" : "light");
    // special gems going off: each has its own sound and a flat light effect on the board
    if (step.rainbow.length || step.blasts.length) {
      for (const rb of step.rainbow) { SND.rainbow(); rainbowFx(rb); }
      if (step.blasts.some((b) => b.type === "cross")) SND.beam();
      if (step.blasts.some((b) => b.type === "burst")) SND.blast();
      for (const b of step.blasts) (b.type === "cross" ? beamFx : ringFx)(b.i);
      // Jaime (2026-12-20): slower, so you can see what's happening (then "a touch too slow": about 1.3x the first speed). The gems about to go light up and
      // wobble while the effect plays, then a short hold before they pop. A tap during a move still hurries it.
      for (const c of step.cleared) { const el = els.get(c.id); if (el) el.classList.add("doomed"); }
      await wait(step.rainbow.length ? (RB_FX === 2 ? 680 : 520) : 400);
      await wait(90);
    }
    const special = step.rainbow.length > 0 || step.blasts.length > 0;
    if (step.chain >= 2) showWord(step.chain);
    const gone = [];
    for (const c of step.cleared) {
      const el = els.get(c.id); if (!el) continue;
      els.delete(c.id); idx.delete(c.id);
      burst(c.i, c.k);
      gone.push(anim(el, [{ transform: tr(c.i) + " scale(1)", opacity: 1 }, { transform: tr(c.i) + " scale(1.2)", opacity: 1, offset: 0.35 }, { transform: tr(c.i) + " scale(0.1)", opacity: 0 }], special ? 220 : 170).then(() => el.remove()));
    }
    if (step.cleared.length) lastClear = [step.cleared.reduce((t, c) => t + (c.i % W), 0) / step.cleared.length, step.cleared.reduce((t, c) => t + Math.floor(c.i / W), 0) / step.cleared.length];
    if (step.runs.length) step.runs.forEach((r) => scorePop(r.cells, Math.round(step.points * r.cells.length / step.cleared.length)));
    else scorePop(step.cleared.map((c) => c.i), step.points);
    m.score += step.points;
    renderStats();
    // sparkly gems made by a run of 4 or more
    for (const mk of step.made) {
      const el = makeGemEl(mk.gem, mk.i);
      anim(el, [{ transform: tr(mk.i) + " scale(0.2)", opacity: 0 }, { transform: tr(mk.i) + " scale(1)", opacity: 1 }], 220);
    }
    // a new special gem: burst = the shimmer, rainbow = a music-box sparkle (cross already had its fanfare)
    if (step.made.some((m) => m.gem.sp === "rainbow")) SND.madeRainbow();
    else if (step.made.some((m) => m.gem.sp === "burst")) SND.made();
    await Promise.all(gone);
    if (special) await wait(70);
    // 2. gems fall into the gaps; new ones drop in from above
    const moves = [];
    const fall = (rows) => Math.min(330, 90 + rows * 40);
    for (const f of step.falls) {
      const el = els.get(f.id); if (!el) continue;
      const rows = (f.to - f.from) / W;
      idx.set(f.id, f.to); place(el, f.to);
      moves.push(anim(el, [{ transform: tr(f.from) }, { transform: tr(f.to) }], fall(rows), "cubic-bezier(.45,0,.85,.55)"));
    }
    for (const s of step.spawns) {
      const el = makeGemEl(s.gem, s.to);
      const rows = Math.floor(s.to / W) - s.fromRow;
      moves.push(anim(el, [{ transform: `translate(${xy(s.to)[0]}px, ${s.fromRow * cell}px)` }, { transform: tr(s.to) }], fall(rows), "cubic-bezier(.45,0,.85,.55)"));
    }
    // a soft settle as they land (timed to the longest fall, so it sounds as the last gem arrives)
    if (moves.length) {
      const rows = Math.max(1, ...step.falls.map((f) => (f.to - f.from) / W), ...step.spawns.map((sp) => Math.floor(sp.to / W) - sp.fromRow));
      const cols = [...new Set([...step.falls.map((f) => f.to % W), ...step.spawns.map((sp) => sp.to % W)])];
      setTimeout(() => SND.land(rows, cols), Math.max(0, fall(rows) * speed() - 40));
    }
    await Promise.all(moves);
  }
  // put every gem exactly where the rules say it is (after animations, a resize, or a gem-set change)
  function syncAll() {
    const seen = new Set();
    game.grid.forEach((g, i) => {
      seen.add(g.id);
      let el = els.get(g.id);
      if (!el) el = makeGemEl(g, i);
      idx.set(g.id, i); place(el, i);
    });
    for (const [id, el] of els) if (!seen.has(id)) { el.remove(); els.delete(id); idx.delete(id); }
  }

  async function doShuffle() {
    say("No moves were left, so the gems had a little shuffle.");
    toast(GEMS.icon("sparkle") + " No moves left: shuffling!");
    await wait(450);
    SND.shuffle(); SND.buzz("light");
    const before = new Map(game.grid.map((g, i) => [g.id, i]));
    game.shuffle();
    const moves = [];
    game.grid.forEach((g, i) => {
      const el = els.get(g.id);
      if (!el) return;
      const from = before.get(g.id);
      idx.set(g.id, i); place(el, i);
      moves.push(anim(el, [{ transform: tr(from) }, { transform: tr(from) + " scale(0.8)", offset: 0.3 }, { transform: tr(i) }], 420, "ease-in-out"));
    });
    await Promise.all(moves);
    syncAll();
  }

  // ---- after a move: milestones, level targets, the daily's last move --------------------------------------
  function afterMove(chains) {
    const m = M();
    if (S.mode === "zen") {
      if (m.score > m.best) m.best = m.score;
      if (m.score >= m.next) { SND.section(); SND.buzz("light", 0.08); toast(`${GEMS.icon("sparkle")} ${fmt(m.next)} points. Lovely!`); while (m.next <= m.score) m.next += MILESTONE; }
      save(); renderStats();
      if (!chains) return;
      if (chains >= 3) say(`A chain of <b>${chains}</b>! The more gems fall, the more they can line up.`);
      else defaultHint();
      return;
    }
    if (S.mode === "levels") {
      if (m.score >= lvTarget(m.level)) return levelDone();
      if (m.movesLeft <= 0) return outOfMoves();
      if (m.movesLeft <= 3) say(`Only <b>${m.movesLeft}</b> move${m.movesLeft === 1 ? "" : "s"} left, but don't worry: you can have more.`);
      else defaultHint();
      return;
    }
    if (S.mode === "daily") {
      if (m.movesLeft <= 0) return dailyDone();
      if (m.movesLeft <= 5) say(`<b>${m.movesLeft}</b> move${m.movesLeft === 1 ? "" : "s"} left on today's board.`);
      else defaultHint();
    }
  }

  // the level-clear show (Jaime's pick, 2026-12-21: "gem glint"): every gem left on the board catches the light
  // in a chain spreading out from the last match, then gems rain down the whole screen; the card waits for it.
  // A tap or key anywhere skips to the card (and the click that follows can't land on it).
  let lastClear = [3.5, 3.5]; // where the last match was, in cells (col, row)
  let glintUrl = null, glintFor = 0;
  function bigGlintUrl() { // a white sparkle with the brown outline, drawn so the line is 2px on screen
    const sz = cell * 0.9;
    if (glintUrl && glintFor === sz) return glintUrl;
    const sw = (2 * 40 / sz).toFixed(2);
    glintFor = sz;
    const r = 19 - sw / 2, k = r * 0.17; // a slimmer four-point star than the clearing sparkle, so it reads as a glint
    const d = `M20 ${20 - r} Q${20 + k} ${20 - k} ${20 + r} 20 Q${20 + k} ${20 + k} 20 ${20 + r} Q${20 - k} ${20 + k} ${20 - r} 20 Q${20 - k} ${20 - k} 20 ${20 - r} Z`;
    return (glintUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.svg(`<path d="${d}" fill="#fff" stroke="#7a4e32" stroke-width="${sw}" stroke-linejoin="round"/>`))}`);
  }
  function glintChain() { // returns how long the chain takes (ms)
    const [cx, cy] = lastClear, sz = cell * 0.9, step = 75;
    let longest = 0;
    game.grid.forEach((g, i) => {
      const c = i % W, r = Math.floor(i / W), d = Math.hypot(c - cx, r - cy), delay = d * step;
      longest = Math.max(longest, delay);
      const [x, y] = xy(i), s = document.createElement("img");
      s.src = bigGlintUrl(); s.style.width = s.style.height = sz + "px";
      const t = `translate(${x + cell / 2 - sz / 2}px, ${y + cell / 2 - sz / 2}px)`;
      s.style.transform = t + " scale(0)"; fx.appendChild(s);
      const a = s.animate([{ transform: t + " scale(0) rotate(-20deg)" }, { transform: t + " scale(1.2) rotate(0deg)", offset: 0.4 }, { transform: t + " scale(0) rotate(25deg)" }],
        { duration: 560, delay, easing: "ease-out", fill: "backwards" });
      a.finished.then(() => s.remove(), () => s.remove());
      // a tiny second twinkle off the gem's top-left facet, a beat later
      const tw = document.createElement("img"), ts = cell * 0.36;
      tw.src = twUrl("#fff"); tw.style.width = tw.style.height = ts + "px";
      const t2 = `translate(${x + cell * 0.22 - ts / 2}px, ${y + cell * 0.2 - ts / 2}px)`;
      tw.style.transform = t2 + " scale(0)"; fx.appendChild(tw);
      tw.animate([{ transform: t2 + " scale(0)" }, { transform: t2 + " scale(1) rotate(45deg)", offset: 0.5 }, { transform: t2 + " scale(0) rotate(90deg)" }],
        { duration: 420, delay: delay + 200, easing: "ease-out", fill: "backwards" }).finished.then(() => tw.remove(), () => tw.remove());
    });
    return longest + 560;
  }
  let rainEl = null;
  function gemRain() { // about 45 gems falling the whole height of the screen, fully opaque
    if (!rainEl) { rainEl = document.createElement("div"); rainEl.className = "gem-rain"; rainEl.setAttribute("aria-hidden", "true"); document.body.appendChild(rainEl); }
    const vw = innerWidth, vh = innerHeight, sz = Math.max(30, Math.min(64, cell * 0.85));
    let longest = 0;
    for (let n = 0; n < 45; n++) {
      const im = document.createElement("img");
      im.src = GEMS.url(S.opts.set, GEMS.KINDS[n % 6]);
      const x = ((n * 0.618) % 1) * (vw - sz), delay = (n / 45) * 450 + Math.random() * 100, dur = 1100 + Math.random() * 400, rot = (Math.random() - 0.5) * 240;
      im.style.width = im.style.height = sz + "px";
      im.style.transform = `translate(${x}px, ${-sz}px)`;
      rainEl.appendChild(im);
      longest = Math.max(longest, delay + dur);
      im.animate([{ transform: `translate(${x}px, ${-sz - 10}px) rotate(0deg)` }, { transform: `translate(${x + (Math.random() - 0.5) * 60}px, ${vh + 10}px) rotate(${rot}deg)` }],
        { duration: dur, delay, easing: "cubic-bezier(.45,0,.85,.6)", fill: "backwards" }).finished.then(() => im.remove(), () => im.remove());
    }
    return longest;
  }
  function endShow() {
    for (const el of [...fx.querySelectorAll("img")]) el.remove();
    if (rainEl) rainEl.innerHTML = "";
  }
  function celebrate() {
    // haptics: medium as the music-box run starts, light on its top note and on the sparkle after it
    // (success comes when the card opens, in showResult)
    SND.win(); [["medium", 0.04], ["light", 0.32], ["light", 0.5]].forEach(([k, at]) => SND.buzz(k, at));
    if (reduced.matches) return wait(250);
    const timers = [];
    let done;
    const ended = new Promise((res) => { done = res; });
    // tap to skip after a 1.2 s grace (the swap that cleared the level never skips it), with the house chip
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip";
    chip.hidden = true; document.body.appendChild(chip);
    timers.push(setTimeout(() => { chip.hidden = false; }, GRACE));
    const chainMs = glintChain();
    let rainMs = 0;
    timers.push(setTimeout(() => { rainMs = gemRain(); timers.push(setTimeout(finish, rainMs)); }, chainMs * 0.35));
    function finish() {
      if (!done) return;
      timers.forEach(clearTimeout); chip.remove();
      removeEventListener("pointerdown", skip, true); removeEventListener("keydown", skip, true);
      const d = done; done = null; celebrating = null;
      d();
    }
    function skip(e) { // a tap or key anywhere: straight to the card; eat the click that follows
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      if (performance.now() - t0 < GRACE) return;
      if (e.type === "pointerdown") {
        const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); removeEventListener("click", eat, true); };
        addEventListener("click", eat, true);
        setTimeout(() => removeEventListener("click", eat, true), 600);
      }
      endShow(); finish();
    }
    addEventListener("pointerdown", skip, true); addEventListener("keydown", skip, true);
    celebrating = skip;
    return ended;
  }
  const doneHtml = () => `<span class="done-mark" aria-hidden="true">${HOUSE_ICONS.svg("check")}</span>`;

  async function levelDone(party) {
    const m = S.levels, n = m.level;
    m.stars[n] = m.stars[n] || 1;   // done (extra moves taken or not, it's the same)
    m.unlocked = Math.max(m.unlocked, Math.min(LEVELS, n + 1));
    if (party !== false) S.owed = "levels";   // the card is owed until it shows (a reload mid-show brings it back)
    save(); firstTips.done(game);
    say(`Level ${n} done! Lovely sparkling.`);
    if (party !== false) { busy = true; await celebrate(); busy = false; }
    const msg = `You made it!<br>Score: <b>${fmt(m.score)}</b>`;
    const btns = [];
    if (n < LEVELS) btns.push([`Next level ${GEMS.icon("arrow")}`, () => { m.level = n + 1; resetMode("levels"); openMode("levels"); }]);
    else btns.push(["Back to level 1", () => { m.level = 1; resetMode("levels"); openMode("levels"); }]);
    btns.push(["Admire the board", () => { say(n < LEVELS ? "Lovely board! Tap any gem when you're ready for the next level." : "All 30 levels done. Wow!"); }, "plain"]);
    btns.push(["Play it again", () => { resetMode("levels"); openMode("levels"); }, "plain"]);
    showResult(`Level ${n} complete!`, doneHtml() + msg, btns, true);
    if (S.owed) { S.owed = null; save(); }
  }
  function outOfMoves() {
    const m = S.levels, need = lvTarget(m.level) - m.score;
    showResult("So close!", `Only <b>${fmt(need)}</b> more points to go. Have ${EXTRA_MOVES} more moves, on the house.`, [
      [`Keep going (+${EXTRA_MOVES} moves)`, () => { m.movesLeft += EXTRA_MOVES; m.extra++; save(); renderStats(); say(`<b>${EXTRA_MOVES}</b> more moves. You can do it!`); }],
      ["Start the level again", () => { resetMode("levels"); openMode("levels"); }, "plain"],
    ], false);
  }
  async function dailyDone() {
    const m = S.daily;
    m.done = true;
    say("That was today's last move. Lovely!");
    const first = !(m.best[m.day] >= 0);
    m.best[m.day] = Math.max(m.best[m.day] || 0, m.score);
    // keep only the last few days of bests
    for (const d of Object.keys(m.best).sort().slice(0, -14)) delete m.best[d];
    S.owed = "daily";   // the card is owed until it shows (a reload mid-show brings it back)
    save(); firstTips.done(game);
    busy = true;
    await celebrate();
    busy = false;
    dailyCard(first);
  }
  function dailyCard(first) {
    const m = S.daily;
    renderStats();
    showResult("Today's board is done!", `Score: <b>${fmt(m.score)}</b>${!first && m.best[m.day] > m.score ? `<br>Your best today: <b>${fmt(m.best[m.day])}</b>` : ""}<br><small>A new board comes tomorrow.</small>`, [
      ["Admire the board", () => { defaultHint(); }],
      ["Play today's board again", () => { resetMode("daily"); openMode("daily"); }, "plain"],
      ["Relax mode", () => openMode("zen"), "plain"],
    ], true);
    if (S.owed) { S.owed = null; save(); }
  }

  // Relax ends when its board has no moves left. It used to shuffle and go on forever, and a tester noticed
  // that left nothing to reach for. A new best score gets the win show (the same one, unchanged) and then a
  // card; any other score gets a gentle card on its own. fresh === false: only bring the card back.
  async function zenDone(fresh) {
    const m = S.zen, g = game;
    const isBest = m.base != null ? m.score > m.base : m.score > 0 && m.score >= m.best;
    if (m.score > m.best) m.best = m.score;
    m.over = true;
    save(); renderStats(); select(null); clearHint(); clearTimeout(idleTimer);
    say(isBest ? "No more moves, and a new best score. Lovely!" : "No more moves on this board. Lovely playing!");
    if (fresh !== false) {
      firstTips.done(g);
      busy = true;
      await wait(700); // a moment to see the last gems land (and for a milestone chime to ring)
      if (isBest) await celebrate();
      else { SND.over(); SND.buzz("light"); }
      busy = false;
    }
    if (S.mode !== "zen" || game !== g) return;
    const again = ["Play again", () => { resetMode("zen"); openMode("zen"); }];
    const admire = ["Admire the board", () => { say("Tap any gem, or <b>New board</b>, when you'd like to play again."); }, "plain"];
    const home = ["Back to the arcade", () => { const a = document.querySelector("a[data-arcade]"); if (a) a.click(); }, "plain"];
    if (isBest) showResult("New best score!", `No more moves, and what a board!<br>Score: <b>${fmt(m.score)}</b>` +
      (m.base > 0 ? `<br><small>Your best before: ${fmt(m.base)}</small>` : ""), [again, admire, home], true);
    else showResult("No more moves!", `Score <b>${fmt(m.score)}</b> &middot; Best <b>${fmt(m.best)}</b><br><small>Lovely playing. Fancy another board?</small>`, [again, admire, home], false);
  }

  // ---- hints after a pause ---------------------------------------------------------------------------------
  let idleTimer = 0, hinted = [];
  function resetIdle() {
    clearTimeout(idleTimer);
    if (S.opts.hints) idleTimer = setTimeout(() => showHint(false), 9000);
  }
  function clearHint() { for (const el of hinted) el.classList.remove("hint"); hinted = []; }
  function showHint(asked) {
    if (busy || modalOpen()) { resetIdle(); return; }
    const mv = game.bestMove();
    if (!mv) { if (asked && S.mode === "zen") zenDone(false); return; }
    clearHint();
    const [a, b] = mv;
    const [ax, ay] = xy(a), [bx, by] = xy(b);
    for (const [i, dx, dy] of [[a, bx - ax, by - ay], [b, ax - bx, ay - by]]) {
      const el = elAt(i);
      el.style.setProperty("--nx", dx * 0.14 + "px"); el.style.setProperty("--ny", dy * 0.14 + "px");
      el.classList.add("hint"); hinted.push(el);
    }
    say(asked ? "Try swapping the two <b>glowing</b> gems." : "Psst… try swapping the two <b>glowing</b> gems.");
  }

  // ---- input: tap-tap, or slide a gem onto its neighbour ---------------------------------------------------
  let down = null;
  function cellAt(e) {
    const r = gemsEl.getBoundingClientRect();
    const c = Math.floor((e.clientX - r.left) / cell), rw = Math.floor((e.clientY - r.top) / cell);
    return c >= 0 && c < W && rw >= 0 && rw < H ? rw * W + c : -1;
  }
  board.addEventListener("pointerdown", (e) => {
    if (celebrating) { celebrating(e); return; }
    if (busy) { rush = true; return; }
    const i = cellAt(e); if (i < 0) return;
    clearHint(); resetIdle();
    down = { i, x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    try { board.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
  });
  board.addEventListener("pointermove", (e) => {
    if (!down || down.moved || e.pointerId !== down.id || busy) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < cell * 0.35) return;
    down.moved = true;
    const [r, c] = [Math.floor(down.i / W), down.i % W];
    let j = -1;
    if (Math.abs(dx) > Math.abs(dy)) j = dx > 0 ? (c < W - 1 ? down.i + 1 : -1) : (c > 0 ? down.i - 1 : -1);
    else j = dy > 0 ? (r < H - 1 ? down.i + W : -1) : (r > 0 ? down.i - W : -1);
    select(null);
    if (j >= 0) doSwap(down.i, j);
  });
  const up = (e) => {
    if (!down || e.pointerId !== down.id) return;
    const d = down; down = null;
    if (!d.moved && !busy) tapCell(d.i);
  };
  board.addEventListener("pointerup", up);
  board.addEventListener("pointercancel", () => { down = null; });
  board.addEventListener("contextmenu", (e) => e.preventDefault());

  // keyboard: arrows move a cursor, Space/Enter picks, the same as tapping
  let kc = 27;
  board.tabIndex = 0;
  board.addEventListener("keydown", (e) => {
    const dirs = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    if (dirs[e.key]) {
      e.preventDefault();
      const [dr, dc] = dirs[e.key], r = Math.min(H - 1, Math.max(0, Math.floor(kc / W) + dr)), c = Math.min(W - 1, Math.max(0, (kc % W) + dc));
      kc = r * W + c; showCursor();
    } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); if (!busy) tapCell(kc); }
  });
  let cursorEl = null;
  function showCursor() {
    if (!cursorEl) { cursorEl = document.createElement("div"); cursorEl.className = "pop"; cursorEl.style.cssText = "width:var(--cell);height:var(--cell);border:3px dashed var(--accent);border-radius:30%;transform:none"; fx.appendChild(cursorEl); }
    const [x, y] = xy(kc); cursorEl.style.left = x + "px"; cursorEl.style.top = y + "px";
  }
  board.addEventListener("blur", () => { if (cursorEl) { cursorEl.remove(); cursorEl = null; } });

  // ---- idle twinkles: the gems catch the light (Jaime: "I want them to show off") ----------------------------
  // about three times as often as before, sometimes two at once; the special gems fizz and glint on their own
  const twinkleSrc = {};
  const twUrl = (c) => twinkleSrc[c] || (twinkleSrc[c] = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(GEMS.twinkle(c === "#fff" ? undefined : c))}`);
  function glint(px, py, sz, color, ms, drift) {
    const s = document.createElement("img");
    s.src = twUrl(color || "#fff"); s.style.width = s.style.height = sz + "px";
    const t = `translate(${px - sz / 2}px, ${py - sz / 2}px)`, [dx, dy] = drift || [0, 0];
    s.style.transform = t; fx.appendChild(s);
    anim(s, [{ transform: t + " scale(0) rotate(0deg)", opacity: 0 }, { transform: t + ` translate(${dx * 0.5}px, ${dy * 0.5}px) scale(1) rotate(45deg)`, opacity: 1, offset: 0.45 },
      { transform: t + ` translate(${dx}px, ${dy}px) scale(0) rotate(90deg)`, opacity: 0 }], ms || 900, "ease-in-out").then(() => s.remove());
  }
  const RING = ["#ff4f6d", "#ff9a2e", "#ffd23a", "#36c97e", "#3f9cff", "#9a5cf0", "#ff6ec2"];
  let tick = 0;
  setInterval(() => {
    if (busy || reduced.matches || document.hidden || !game || modalOpen()) return;
    tick++;
    // an ordinary gem catching the light, near its top-left facet where the light comes from
    for (let n = Math.random() < 0.3 ? 2 : 1; n > 0; n--) {
      const i = Math.floor(Math.random() * W * H), [x, y] = xy(i);
      glint(x + cell * (0.22 + Math.random() * 0.22), y + cell * (0.18 + Math.random() * 0.2), cell * (0.34 + Math.random() * 0.12), "#fff", 900);
    }
    // the special gems: the bomb's fuse fizzes, the cross glints at its arrow tips, the rainbow throws coloured sparkles
    game.grid.forEach((g, i) => {
      if (!g.sp) return;
      const [x, y] = xy(i);
      if (g.sp === "burst" && Math.random() < 0.75)
        glint(x + cell * 0.82, y + cell * 0.12, cell * 0.2, Math.random() < 0.5 ? "#ffb13d" : "#ffd25a", 620, [cell * (0.05 + Math.random() * 0.12), -cell * (0.1 + Math.random() * 0.12)]);
      if (g.sp === "cross" && Math.random() < 0.55) {
        const [ax, ay] = [[0.5, 0.06], [0.94, 0.5], [0.5, 0.94], [0.06, 0.5]][tick % 4];
        glint(x + cell * ax, y + cell * ay, cell * 0.24, "#ffd25a", 700);
      }
      if (g.sp === "rainbow" && Math.random() < 0.8) {
        const a = Math.random() * Math.PI * 2;
        glint(x + cell * (0.5 + Math.cos(a) * 0.5), y + cell * (0.5 + Math.sin(a) * 0.5), cell * 0.24, RING[Math.floor(Math.random() * 7)], 800, [Math.cos(a) * cell * 0.15, Math.sin(a) * cell * 0.15]);
      }
    });
  }, 800);

  // ---- pop-up cards -------------------------------------------------------------------------------------------
  const modals = ["help", "settings", "levels", "result"].map($);
  const modalOpen = () => modals.some((m) => !m.hidden);
  let lastFocus = null;
  function openModal(m) { lastFocus = document.activeElement; m.hidden = false; const f = m.querySelector("button, input"); if (f) f.focus({ preventScroll: true }); clearHint(); }
  function closeModal(m) { if (m.id === "help") { S.seenHelp = true; save(); } m.hidden = true; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); resetIdle(); }
  for (const m of modals) {
    // How to play closes on a tap anywhere, the card included; the others on a tap outside the card or their button
    m.addEventListener("click", (e) => { if (m.id === "help" || (e.target === m && m.id !== "result") || e.target.closest("[data-close]")) closeModal(m); });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const m = modals.find((x) => !x.hidden); if (!m) return;
    if (m.id === "result") { const b = $("res-btns").querySelector("button:nth-child(2)") || $("res-btns").querySelector("button"); b.click(); } else closeModal(m);
  });
  // the win card sits in the middle of the board, kept on screen
  function cardOverBoard(card, board) {
    if (!card || !board) return;
    card.style.translate = "";
    if (!card.offsetWidth) return;
    const p = card.offsetParent, o = p ? p.getBoundingClientRect() : { left: 0, top: 0 };
    const b = board.getBoundingClientRect(), w = card.offsetWidth, h = card.offsetHeight;
    if (!b.height || h > innerHeight - 16) return;
    const x = Math.max(8, Math.min(innerWidth - w - 8, b.left + b.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, b.top + b.height / 2 - h / 2));
    card.style.translate = `${Math.round(x - o.left - card.offsetLeft)}px ${Math.round(y - o.top - card.offsetTop)}px`;
  }
  const winOverBoard = () => cardOverBoard($("result").querySelector(".card"), $("board"));
  addEventListener("resize", winOverBoard);

  function showResult(title, msg, btns, happy) {
    if (happy) SND.buzz("success", 0.3);   // the very end of a level or daily win
    $("res-h").textContent = title;
    $("res-msg").innerHTML = msg;
    $("res-gems").innerHTML = happy ? GEMS.KINDS.slice(0, 5).map((k) => `<img alt="" src="${GEMS.url(S.opts.set, k)}">`).join("") : "";
    $("res-gems").style.display = happy ? "" : "none";
    const box = $("res-btns"); box.innerHTML = "";
    for (const [label, fn, cls] of btns) {
      const b = document.createElement("button");
      b.className = "big-btn" + (cls ? " " + cls : ""); b.innerHTML = label;
      b.onclick = () => { SND.tap(); closeModal($("result")); fn(); };
      box.appendChild(b);
    }
    openModal($("result")); cardAt = performance.now(); winOverBoard();
  }
  // a tap around a win card (on the dimmed backdrop) does what its "Admire the board" does (wins.md); a tap on the card
  // does nothing, a card with no Admire button (So close!) stays as before, and a tap in the card's first moment is
  // ignored, so the tap that skipped the show never closes the card it brought
  let cardAt = 0;
  $("result").addEventListener("click", (e) => {
    if (e.target !== $("result") || performance.now() - cardAt < 400) return;
    const admire = [...$("res-btns").children].find((b) => b.textContent.startsWith("Admire"));
    if (admire) admire.click();
  });

  // how to play
  $("demo").innerHTML = ["red", "red", "blue", "red", "yellow"].map((k, n) => `<img class="d${n}" alt="" src="${GEMS.url(S.opts.set, k)}">`).join("") + `<span class="hand">${GEMS.icon("tap")}</span>`;
  // the help card's special gems: each one drawn as it looks on the board
  const spPic = (sp) => `<span class="gem sp sp-${sp} sp-pic"><img alt="" src="${spSrc(sp, sp === "burst" ? 0 : sp === "cross" ? 2 : null)}"></span>`;
  $("help-specials").innerHTML = [
    ["burst", "<b>Line up 4</b> to make a <b>bomb gem</b>. Match it and it pops the gems around it."],
    ["cross", "<b>Make an L or T</b> to make a <b>cross gem</b>. It clears its whole row and column."],
    ["rainbow", "<b>Line up 5</b> to make a <b>rainbow gem</b>. Swap it with any gem to clear every gem of that colour."],
  ].map(([sp, t]) => `<li>${spPic(sp)}<span>${t}</span></li>`).join("");
  const openHelp = () => { openModal($("help")); $("help").querySelector(".card").scrollTop = 0; };
  $("help-btn").onclick = () => { SND.tap(); openHelp(); };

  // settings
  const optSound = $("opt-sound"), optHints = $("opt-hints"), optSp = $("opt-sparkles");
  function renderSettings() {
    optSound.checked = S.opts.sound; optHints.checked = S.opts.hints; optSp.checked = S.opts.specials;
    $("sets").innerHTML = Object.entries(GEMS.SETS).map(([id, s]) =>
      `<button class="setopt" role="radio" aria-checked="${id === S.opts.set}" data-set="${id}"><span class="g">${["red", "blue", "pink"].map((k) => `<img alt="" src="${GEMS.url(id, k)}">`).join("")}</span><span>${s.name}</span></button>`).join("");
    for (const b of $("sets").querySelectorAll(".setopt")) b.onclick = () => { S.opts.set = b.dataset.set; S.opts.setPicked = true; save(); SND.tap(); renderSettings(); restyle(); };
  }
  function restyle() {
    for (const [id, el] of els) { const g = game.grid[idx.get(id)]; if (g && g.k != null) el.querySelector("img").src = GEMS.url(S.opts.set, GEMS.KINDS[g.k]); }
    $("demo").querySelectorAll("img").forEach((im, n) => { im.src = GEMS.url(S.opts.set, ["red", "red", "blue", "red", "yellow"][n]); });
  }
  $("settings-btn").onclick = () => { SND.tap(); renderSettings(); openModal($("settings")); };
  optSound.onchange = () => { S.opts.sound = optSound.checked; SND.set(S.opts.sound); save(); SND.tap(); };
  optHints.onchange = () => { S.opts.hints = optHints.checked; save(); SND.tap(); if (!S.opts.hints) clearHint(); resetIdle(); };
  optSp.onchange = () => { S.opts.specials = optSp.checked; game.sparkles = S.opts.specials; save(); SND.tap(); };

  // levels list
  function openLevels() {
    if (busy) return;
    const m = S.levels;
    $("lvgrid").innerHTML = Array.from({ length: LEVELS }, (_, k) => {
      const n = k + 1, dn = m.stars[n] > 0;
      return `<button class="lv${n === m.level ? " cur" : ""}" data-n="${n}" ${n > m.unlocked ? "disabled" : ""} aria-label="Level ${n}${dn ? ", done" : ""}">${n}<small>${dn ? HOUSE_ICONS.svg("check") : ""}</small></button>`;
    }).join("");
    for (const b of $("lvgrid").querySelectorAll(".lv")) b.onclick = () => {
      const n = +b.dataset.n; closeModal($("levels")); SND.tap();
      if (n !== m.level) { if (m.score > 0) firstTips.done(game); m.level = n; resetMode("levels"); openMode("levels"); }
    };
    SND.tap(); openModal($("levels"));
  }

  // mode cards and buttons under them
  for (const b of modeBtns) b.onclick = () => { if (busy) return; SND.tap(); if (b.dataset.mode !== S.mode) openMode(b.dataset.mode); };
  $("new-btn").onclick = () => {
    if (busy) return; SND.tap();
    const m = M();
    const go = () => { if (S.mode === "zen" && m.score > 0 && !m.over) firstTips.done(game); resetMode(S.mode); openMode(S.mode); };   // a new Relax board leaves this one unfinished
    if ((m.score === 0 && !(S.mode === "daily" && m.done)) || (S.mode === "zen" && m.over)) return go();
    const what = { zen: "Start a new board?", levels: `Start level ${S.levels.level} again?`, daily: "Start today's board over?" }[S.mode];
    const note = S.mode === "zen" ? `Your best score (${fmt(Math.max(m.best, m.score))}) is kept.` : S.mode === "daily" ? "Your best score today is kept." : "Your finished levels are kept.";
    showResult(what, note, [["Yes, start over", go], ["Keep playing", () => {}, "plain"]], false);
  };
  $("hint-btn").onclick = () => { if (busy) return; SND.tap(); showHint(true); };

  // toast
  let toastT = 0;
  function toast(msg, ms) { const t = $("toast"); t.innerHTML = msg; t.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), ms || 2200); }
  // sound asleep after switching apps on an iPad / phone: say so, the next tap wakes it
  // The reminder stays up until the sound really is awake again (a swipe alone may not wake it).
  let nagT = 0;
  function soundNag() {
    if (nagT) return;
    toast(GEMS.icon("sound") + " Tap anywhere for sound", 60000);
    nagT = setInterval(() => {
      if (!SND.asleep() || !S.opts.sound) { clearInterval(nagT); nagT = 0; $("toast").classList.remove("show"); }
    }, 400);
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden || !S.opts.sound) return;
    setTimeout(() => { if (SND.asleep()) soundNag(); }, 400);
  });
  // a new day while the page stayed open
  document.addEventListener("visibilitychange", () => { if (!document.hidden && S.mode === "daily" && S.daily.day !== today() && !busy) openMode("daily"); });

  // ---- start ----------------------------------------------------------------------------------------------
  new ResizeObserver(() => fit()).observe(stage);
  window.addEventListener("orientationchange", () => setTimeout(fit, 250));
  openMode(S.mode);
  // left during a win show: the card it owed comes now (without the show)
  if (S.owed === "levels" && S.mode === "levels" && S.levels.score >= lvTarget(S.levels.level)) levelDone(false);
  else if (S.owed === "daily" && S.mode === "daily" && S.daily.done) dailyCard(true);
  else if (S.owed) { S.owed = null; save(); }
  fit();
  if (!S.seenHelp) openHelp();
  // for checks: window.__ss
  window.__ss = { mock(look, fx) { if (look) SP_LOOK.rainbow = look; if (fx) RB_FX = fx; renderAll(); }, S, get game() { return game; }, get busy() { return busy; }, openMode,
    // for the smoke robot (tools/smoke/hooks.json): open Levels and clear the level, so its show plays
    demoWin() { if (busy || celebrating) return 0; openMode("levels"); return new Promise((ok) => setTimeout(() => { S.levels.score = lvTarget(S.levels.level); levelDone(); ok(1); }, 600)); }, showHint, fit, swap: doSwap, els, idx };
})();
