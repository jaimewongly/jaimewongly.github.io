// Tile Garden: the game. Art lives in art.js, deals and the free-tile rule in deal.js, sounds in sound.js.
(() => {
  const $ = id => document.getElementById(id);
  const D = window.DEAL, A = window.ART, SND = window.SND;
  const NS = "http://www.w3.org/2000/svg";
  const STORE = "tile-garden-v1";
  const MAX_SHUFFLES = 3;

  // ---------- saved things ----------
  const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
  const saved = (() => { try { const v = JSON.parse(localStorage.getItem(STORE)); return isObj(v) ? v : {}; } catch (e) { return {}; } })();
  const S = Object.assign({
    set: "garden", look: "ivory", shade: true, sound: true, seenHelp: false,
    layout: "seedling", dealNo: {}, best: {}, cleared: {}, bloomed: 0, base: (Math.random() * 1e9) | 0,
    game: null,
  }, saved);
  // a damaged save never stops the game: anything malformed goes back to its default
  if (!D.ORDER.includes(S.layout)) S.layout = "seedling";
  if (!A.SETS[S.set]) S.set = "garden";
  if (!A.LOOKS[S.look]) S.look = "ivory";
  for (const k of ["dealNo", "best", "cleared"]) if (!isObj(S[k])) S[k] = {};
  const G0 = S.game;
  if (!isObj(G0) || ["kinds", "alive", "hist"].some(k => !Array.isArray(G0[k])) || (G0.start != null && !Array.isArray(G0.start)) || G0.alive.length !== G0.kinds.length || !D.ORDER.includes(G0.layout)) S.game = null;
  // endless only (Jaime, 2026-12-27: no daily in games that make their own puzzles): the four gardens are the only
  // picker and every deal is a fresh random one. An old save lets its Daily and mode go quietly: a half-played Endless
  // garden carries on as that layout's deal, a Daily one is dropped; best times, ticks and the bloomed count stay.
  if ("mode" in S || "daily" in S || "endless" in S) {
    const en = isObj(S.endless) ? S.endless : {}, n = Number.isInteger(en.n) && en.n > 0 ? en.n : 0;
    if (!("bloomed" in saved)) S.bloomed = Object.values(S.cleared).filter(Boolean).length + (isObj(S.daily) ? Object.keys(S.daily).length : 0) + n;
    if (Number.isFinite(en.base)) S.base = en.base;
    const g = S.game;
    if (g && g.mode === "daily") S.game = null;
    else if (g && g.mode === "endless") {
      if (g.won) S.game = null;
      else { S.layout = g.layout; g.mode = "gardens"; g.key = g.layout + "-" + (S.dealNo[g.layout] || 1); }
    }
    delete S.mode; delete S.daily; delete S.endless; delete S.best.daily;
  }
  if (!Number.isFinite(S.bloomed) || S.bloomed < 0) S.bloomed = 0;
  if (!Number.isFinite(S.base)) S.base = (Math.random() * 1e9) | 0;
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  SND.set(S.sound);

  // ---------- the current garden ----------
  let G = null;      // { key, mode, layout, seed, start, kinds, alive, hist, elapsed, shuffles, won }
  let pos = [], nb = null, sel = -1, hintPair = null, streak = 0, busy = false;
  // the house clock (house-clock.js, consistency pass 2026-12-30): it pauses by itself while a sheet is open or the
  // tab is away, and the arcade's "Show the clock" switch can hide it; G.elapsed (seconds) is still saved with the garden
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (G && !G.won) G.elapsed = s; } });

  const hash = (...xs) => { let h = 2166136261; for (const c of xs.join("|")) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  // deals draw from 60 kinds but use at most 36, so a smaller set (Garden Pips) shows each kind by its rank in this deal
  let rankOf = { src: null, set: "", map: null };
  const vk = k => {
    if (!G || !G.kinds) return k;
    const src = G.start || G.kinds; // the deal as first dealt: the same kinds for the whole game
    if (rankOf.src !== src || rankOf.set !== S.set) {
      const n = A.KINDS[S.set].length, used = [...new Set(src)].filter(x => x >= 0).sort((a, b) => a - b);
      rankOf = { src, set: S.set, map: used[used.length - 1] < n ? null : new Map(used.map((x, i) => [x, i])) };
    }
    return rankOf.map ? rankOf.map.get(k) : k;
  };
  const kindName = k => A.KINDS[S.set][vk(k)].name.toLowerCase();

  // the garden to show: the picked layout's next deal, a random one (this player's own base, so no two players share them)
  function target() {
    const n = S.dealNo[S.layout] || 1;
    return { key: S.layout + "-" + n, mode: "gardens", layout: S.layout, seed: hash(S.layout, S.base, n) };
  }
  const bestKey = () => G.layout;

  function newGame(t, resume) {
    pos = D.layout(t.layout); nb = D.neighbours(pos);
    if (resume && resume.key === t.key && resume.kinds.length === pos.length) G = resume;
    else {
      const d = D.deal(t.layout, t.seed);
      G = { ...t, start: d.kinds.slice(), kinds: d.kinds, alive: pos.map(() => true), hist: [], elapsed: 0, shuffles: MAX_SHUFFLES, won: false };
    }
    sel = -1; hintPair = null; streak = 0; stopTimer(); endShow(); SND.hush(); $("sky").textContent = ""; busy = false;
    S.game = G; save();
    $("win").hidden = true; $("stuck").hidden = true;
    renderAll(); layout(); updateUI();
    if (G.won) { say("This garden is already in bloom. Pick another, or <b>start it over</b>.", "yay"); bloomField(false); if (G.owed) { const g = G; setTimeout(() => owedCard(g), 400); } }
    else if (G.hist.length) say("Welcome back! Your garden waited for you.");
    else sayFirst();
  }

  // ---------- drawing the board ----------
  const board = $("board");
  const tileCache = {};
  const baseTile = k => { k = vk(k); const key = S.set + S.look + k; return tileCache[key] || (tileCache[key] = A.tile(S.set, S.look, k)); };
  const sxy = i => [pos[i][0] * (A.TW / 2) - pos[i][2] * A.DEPTH, pos[i][1] * (A.TH / 2) - pos[i][2] * A.DEPTH];
  const R = 7, OV = `<rect class="ov-dim" x="1" y="1" width="${A.TW - 2}" height="${A.TH - 2}" rx="${R - 1}"/>` +
    `<rect class="ov-sel" x="1" y="1" width="${A.TW - 2}" height="${A.TH - 2}" rx="${R - 1}"/>` +
    `<rect class="ov-hint" x="2.5" y="2.5" width="${A.TW - 5}" height="${A.TH - 5}" rx="${R - 2}"/>`;
  let order = [];
  function renderAll() {
    order = pos.map((_, i) => i).sort((a, b) => pos[a][2] - pos[b][2] || (pos[a][0] + pos[a][1]) - (pos[b][0] + pos[b][1]) || pos[a][0] - pos[b][0]);
    let h = `<g id="tiles">`;
    for (const i of order) {
      if (!G.alive[i]) continue;
      const [x, y] = sxy(i);
      // a raised tile casts a soft shadow on the layer under it, so you can see how tall the stacks are
      const sh = pos[i][2] ? `<rect class="drop" x="${A.DEPTH + 3}" y="${A.DEPTH + 4}" width="${A.TW}" height="${A.TH}" rx="${R}"/>` : "";
      h += `<g class="tile" data-i="${i}" transform="translate(${x},${y})">${sh}<g class="tf">${baseTile(G.kinds[i])}${OV}</g></g>`;
    }
    h += `</g><g id="fx"></g>`;
    board.innerHTML = h;
    board.classList.toggle("shade", S.shade);
    refresh();
  }
  const tileEl = i => board.querySelector(`.tile[data-i="${i}"]`);
  // update free / picked / hint looks and the labels for screen readers
  function refresh() {
    for (const el of board.querySelectorAll(".tile")) {
      const i = +el.dataset.i, free = D.freeOf(nb, G.alive, i);
      el.classList.toggle("blocked", !free);
      el.classList.toggle("sel", i === sel);
      el.classList.toggle("hint", !!hintPair && hintPair.includes(i));
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", free ? "0" : "-1");
      el.setAttribute("aria-label", `${kindName(G.kinds[i])}${free ? "" : ", can't move yet"}${i === sel ? ", picked" : ""}`);
    }
  }
  function bounds() {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    pos.forEach((_, i) => { const [x, y] = sxy(i); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + A.TW + A.DEPTH); y1 = Math.max(y1, y + A.TH + A.DEPTH); });
    return [x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8];
  }
  const safeProbe = document.createElement("div");   // measures the notch and the home bar's extra (env() can't be read from JS directly)
  safeProbe.style.cssText = "position:fixed;top:0;left:0;width:1px;height:calc(env(safe-area-inset-top) + max(0px, env(safe-area-inset-bottom) - 14px));visibility:hidden;pointer-events:none";
  document.body.appendChild(safeProbe);
  function safeTop() { return safeProbe.getBoundingClientRect().height; }
  function layout() {
    const wide = matchMedia("(min-width: 900px) and (min-height: 620px) and (orientation: landscape)").matches;
    // iPad standing up (2026-12-23): the garden takes the width and whatever height the picker, buttons and Hazel leave
    const tall = !wide && matchMedia("(min-width: 700px) and (min-height: 700px)").matches;
    const cw = document.documentElement.clientWidth;
    let W = wide ? Math.min(cw - 320 - 40 - 50, 1000) : Math.min(cw - 14, 640);
    let H = (wide ? innerHeight - (cw >= 1100 && innerHeight >= 700 ? 188 : 175) : Math.max(260, innerHeight - (cw < 480 ? 318 : 300))) - safeTop();
    if (tall) {
      const above = $("board-wrap").getBoundingClientRect().top + scrollY;
      const below = $("controls").offsetHeight + $("foot").offsetHeight + 2 * 8 + parseFloat(getComputedStyle($("app")).paddingBottom) + 40;   // the two gaps, #app's bottom padding, the grass strip
      W = Math.min(cw - 48, 940); H = Math.max(300, innerHeight - above - below);
    }
    if (!wide && !tall && safeTop() > 0) {
      // phones with a notch and a home bar: the same measuring, so the buttons and Hazel stay on the screen under the
      // garden. The fixed allowance came up short once the header moved down under the notch, and the taller gardens
      // pushed Hazel's speech bubble into the home bar and made the page scroll.
      const above = $("board-wrap").getBoundingClientRect().top + scrollY;
      const below = $("controls").offsetHeight + $("foot").offsetHeight + 2 * 8 + parseFloat(getComputedStyle($("app")).paddingBottom) + 6;
      if (above > 0 && below > 0) H = Math.max(260, Math.min(H, innerHeight - above - below));
    }
    const [x, y, w, h] = bounds();
    const sc = Math.min(W / w, H / h, wide || tall ? 2.3 : cw >= 600 ? 1.6 : 1.15);
    board.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
    board.setAttribute("width", Math.round(w * sc)); board.setAttribute("height", Math.round(h * sc));
    placeScene(wide);
  }
  // the garden bed (phone glow-up G1, 2026-12-31): drawn into the band the buttons and Hazel leave free at the bottom
  let sceneKey = "";
  function placeScene(wide) {
    const el = $("gscene"); if (!el || !A.scene) return;
    const low = Math.max(...["board-wrap", "controls", "foot"].map(id => $(id).getBoundingClientRect().bottom));
    const band = Math.floor(innerHeight - low - 4), cw = document.documentElement.clientWidth;
    if (wide || band < 72) { el.classList.remove("on"); document.body.classList.remove("has-scene"); sceneKey = ""; return; }
    const hgt = Math.min(band, 240), k = Math.max(0.85, Math.min(1.3, hgt / 135));
    const key = cw + "x" + hgt; if (key === sceneKey) return; sceneKey = key;
    el.style.height = hgt + "px";
    el.innerHTML = A.scene(Math.round(cw / k), Math.round(hgt / k));
    el.classList.add("on"); document.body.classList.add("has-scene");
  }
  addEventListener("resize", () => { layout(); placeWinCard(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); placeWinCard(); });   // the header settles once its font is in

  // ---------- Hazel's line ----------
  const HINT0 = "<b>Tap</b> two matching <b>free</b> tiles to pick them. Stuck? Tap me!";
  const hint = $("hint"), hazel = $("hazel");
  let poseT = 0;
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
  })("tile-garden-tips", "#hint.first-tip");
  // Hazel's opening line is the static tip: after 3 games her bubble stays hidden until she has something new to say
  function sayFirst(pre = "") {
    if (firstTips.on) { say(pre + HINT0); hint.classList.add("first-tip"); }
    else if (pre) say(pre.trim());
    else hint.style.visibility = "hidden";
  }
  function say(html, kind = "") {
    hint.style.opacity = hint.style.visibility = "";
    hint.innerHTML = html;
    hint.className = "hint" + (kind ? " " + kind : "");
    void hint.offsetWidth; hint.classList.add("pop");
  }
  function pose(p, ms = 1800, opt = {}) {
    hazel.innerHTML = A.hazel(p, opt);
    clearTimeout(poseT);
    if (ms) poseT = setTimeout(() => { hazel.innerHTML = A.hazel("idle"); }, ms);
  }
  hazel.innerHTML = A.hazel("idle");

  // ---------- the timer ----------
  function startTimer() {
    if (clock.running || G.won) return;
    clock.start(G.elapsed);
  }
  function stopTimer() { if (clock.running) G.elapsed = clock.stop(); }
  document.addEventListener("visibilitychange", () => { if (document.hidden) { stopTimer(); save(); } });

  // ---------- playing ----------
  const pairsLeft = () => G.alive.filter(Boolean).length / 2;
  function tap(i) {
    if (busy || G.won) return;
    SND.unlock();
    const el = tileEl(i);
    hintPair = null;
    if (!D.freeOf(nb, G.alive, i)) {
      SND.boop(); pose("think", 1600);
      el.classList.remove("nudge"); void el.getBBox(); el.classList.add("nudge");
      const why = D.whyBlocked(nb, G.alive, i);
      say(why === "under" ? `That <b>${kindName(G.kinds[i])}</b> is tucked under another tile. Clear the ones on top first.`
        : `That <b>${kindName(G.kinds[i])}</b> is hemmed in. A tile needs its <b>left or right</b> side open.`, "oops");
      refresh(); return;
    }
    startTimer();
    if (sel === i) { sel = -1; SND.tap(); SND.buzz("select"); refresh(); return; }
    if (sel < 0) { sel = i; SND.pick(); SND.buzz("select"); refresh(); return; }
    if (G.kinds[sel] !== G.kinds[i]) {
      SND.pick(); SND.buzz("select");
      say(`A <b>${kindName(G.kinds[sel])}</b> and a <b>${kindName(G.kinds[i])}</b> don't match, so I picked up the ${kindName(G.kinds[i])} instead.`, "tip");
      sel = i; streak = 0; refresh(); return;
    }
    match(sel, i);
  }
  function match(a, b) {
    sel = -1;
    G.hist.push({ t: "pair", a, b });
    G.alive[a] = G.alive[b] = false;
    streak++;
    SND.match(streak - 1); SND.buzz("light");   // one tap for the pair
    for (const i of [a, b]) {
      const el = tileEl(i);
      if (!el) continue;
      petals(i);
      el.classList.add("ghost"); el.removeAttribute("role"); el.removeAttribute("tabindex");
      $("fx").appendChild(el);
      setTimeout(() => el.remove(), 450);
    }
    refresh(); updateUI(); save();
    if (!G.alive.includes(true)) return win();
    const open = D.moves(nb, G.kinds, G.alive).length;
    if (!open) { stuckSoon(); return; }
    progressLine(open);
  }
  function progressLine(open) {
    const left = pairsLeft();
    // (no "halfway" or "in a row" cheers from Hazel: Jaime, 2026-12-28, grown-up not kiddish)
    if (left <= 3) say(left === 1 ? "<b>Just one pair</b> to go!" : `<b>Just ${left} pairs</b> to go!`, "yay");
    else if (open === 1) say("Only <b>one match</b> is open right now. Look carefully!", "tip");
    else say(`<b>${open} matches</b> open right now.`);
  }
  function petals(i) {
    const [x, y] = sxy(i), cx = x + A.TW / 2, cy = y + A.TH / 2;
    const cols = ["#ffc4d6", "#ffd45c", "#c6ec9a", "#cdb8f4"];
    let h = "";
    for (let n = 0; n < 6; n++) {
      const a = n / 6 * Math.PI * 2 + Math.random() * 0.5, d = 22 + Math.random() * 14;
      h += `<ellipse class="petal" cx="${cx}" cy="${cy}" rx="3.2" ry="5" fill="${cols[n % 4]}" stroke="#7a4e32" stroke-width="1.2" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d - 8).toFixed(1)}px;--r:${(Math.random() * 300 - 150) | 0}deg"/>`;
    }
    const g = document.createElementNS(NS, "g"); g.innerHTML = h; $("fx").appendChild(g);
    setTimeout(() => g.remove(), 750);
  }
  function updateUI() {
    HOUSE_STATUS.chip($("pairs"), [["Pairs left", pairsLeft()]]);
    if (!clock.running) clock.reset(G.elapsed);
    const b = S.best[bestKey()];
    clock.best = b != null ? b : null;
    $("undo-btn").disabled = !G.hist.length || G.won;
    $("hint-btn").disabled = G.won;
    $("shuffle-btn").disabled = G.won || G.shuffles <= 0;
    $("shuffles").textContent = G.shuffles;
  }

  function undo() {
    if (busy || !G.hist.length || G.won) return;
    const h = G.hist.pop();
    if (h.t === "pair") { G.alive[h.a] = G.alive[h.b] = true; }
    else { G.kinds = h.kinds; G.shuffles = h.shuffles; }
    SND.tap(); SND.buzz("light"); sel = -1; hintPair = null; streak = 0;
    renderAll(); updateUI(); save();
    if (h.t === "pair") { for (const i of [h.a, h.b]) tileEl(i)?.classList.add("lift"); say("Undone. Take your time."); }
    else say("Shuffle undone. The tiles are back where they were.");
  }

  function shuffle(free) {
    if (busy || G.won) return false;
    if (!free && G.shuffles <= 0) { say("No shuffles left in this garden, but <b>Undo</b> works as far back as you like.", "tip"); return false; }
    const next = D.reshuffle(G.layout, G.kinds, G.alive, (Math.random() * 1e9) | 0);
    if (!next) { say("These tiles are stacked so no shuffle can help. <b>Undo</b> a few steps instead.", "oops"); return false; }
    G.hist.push({ t: "shuffle", kinds: G.kinds, shuffles: G.shuffles });
    G.kinds = next; if (!free) G.shuffles--;
    sel = -1; hintPair = null; streak = 0;
    SND.shuffle(); SND.buzz("light");
    busy = true;
    board.classList.add("mixing");
    setTimeout(() => { renderAll(); board.classList.remove("mixing"); busy = false; }, 260);
    updateUI(); save();
    say("All mixed up! Every garden can still be cleared from here.", "yay"); pose("wave", 1300);
    return true;
  }

  function giveHint() {
    if (busy || G.won) return;
    SND.unlock();
    $("hint-btn").classList.remove("twinkle"); void $("hint-btn").offsetWidth; $("hint-btn").classList.add("twinkle");
    pose("think", 0);
    say("Hmm, let me look…");
    setTimeout(() => {
      const r = D.solve(G.layout, G.kinds, G.alive, 30000);
      let pair = r.ok ? r.first : null, kind = "tip";
      const ms = D.moves(nb, G.kinds, G.alive);
      if (!pair && ms.length) pair = ms.sort((p, q) => pos[q[0]][2] + pos[q[1]][2] - pos[p[0]][2] - pos[p[1]][2])[0];
      SND.hint();
      if (!pair) { stuck(); pose("idle", 1); return; }
      hintPair = pair; sel = -1; refresh();
      if (r.ok === false) { say(`Try the two <b>${kindName(G.kinds[pair[0]])}</b> tiles. But this garden can't be finished from here any more, so <b>undo</b> a few steps or <b>shuffle</b>.`, "oops"); kind = ""; }
      else say(`Try the two <b>${kindName(G.kinds[pair[0]])}</b> tiles!`, "tip");
      pose("wave", 1500);
      setTimeout(() => { if (hintPair === pair) { hintPair = null; refresh(); } }, 4600);
    }, 40);
  }

  let stuckT = 0;
  function stuckSoon() { clearTimeout(stuckT); stuckT = setTimeout(stuck, 520); }
  function stuck() {
    if (G.won || D.moves(nb, G.kinds, G.alive).length) return;
    stopTimer();
    say("No free tiles match right now.", "oops");
    const canShuffle = !!D.reshuffle(G.layout, G.kinds, G.alive, 1);
    $("stuck-text").textContent = canShuffle
      ? "None of the free tiles match. No worries: shuffle what's left (this one's on the house), or undo a few steps."
      : "None of the free tiles match, and the tiles left are stacked so a shuffle can't help. Undo a few steps and try another way.";
    $("stuck-shuffle").hidden = !canShuffle;
    $("stuck-hazel").innerHTML = A.hazel("think");
    openModal("stuck", canShuffle ? $("stuck-shuffle") : $("stuck-undo"));
  }

  function restart() {
    G.kinds = G.start.slice(); G.alive = pos.map(() => true); G.hist = []; G.elapsed = 0; G.shuffles = MAX_SHUFFLES; G.won = false;  delete G.owed;
    sel = -1; hintPair = null; streak = 0; stopTimer(); endShow(); SND.hush(); $("sky").textContent = ""; busy = false;
    $("win").hidden = true; renderAll(); updateUI(); save();
    sayFirst("A fresh start. ");
  }
  function nextGarden() {
    S.dealNo[S.layout] = (S.dealNo[S.layout] || 1) + 1;
    save(); newGame(target());
  }

  // ---------- the win ----------
  // the show's timers and its tap-to-skip, so a tap, a new garden or the card can stop it cleanly
  let showT = [], skipOff = null;
  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  function endShow() {
    showT.forEach(clearTimeout); showT = [];
    if (skipOff) { skipOff(); skipOff = null; }
  }
  function winCard(prev) {   // prev: this board's best (seconds) before this win; 0 on a first one
    if (G.owed) { delete G.owed; save(); }
    // the game's own piece, a matched pair of tiles from this board's set (friends stay off the win cards: Jaime, 2026-12-27)
    const pair = A.tile(S.set, S.look, 0);
    $("win-hazel").innerHTML = `<svg viewBox="-10 -8 110 80" aria-hidden="true"><g transform="translate(4 8) rotate(-9 23 29)">${pair}</g><g transform="translate(46 4) rotate(8 23 29)">${pair}</g></svg>`;
    $("win-title").textContent = "The garden bloomed!";
    $("win-what").textContent = D.LAYOUTS[G.layout].name;
    $("win-time").textContent = fmt(G.elapsed);
    HOUSE_CLOCK.bestLine($("win-best"), Math.floor(G.elapsed), prev || null);   // the house "New best time!" line, only on a real new best
    openModal("win", $("next-btn"));
    placeWinCard();
  }
  // left during the bloom show: its card comes now (without the show), once Help or Settings is closed
  function owedCard(g) {
    if (G !== g || !G.won || !G.owed) return;
    if (!$("help").hidden || !$("settings").hidden) { setTimeout(() => owedCard(g), 300); return; }
    winCard(G.owed.prev);
  }
  function win() {
    G.won = true; stopTimer(); busy = true; sel = -1; firstTips.done(G.key);
    const k = bestKey(), prev = S.best[k], secs = Math.floor(G.elapsed), isBest = !prev || secs < prev;
    if (isBest) S.best[k] = secs;
    if (isBest) clock.won(secs); clock.best = S.best[k];   // the chip's BEST after a win (a new one also goes to the friends' letters)
    G.owed = { isBest, prev: prev || 0 };   // the card is owed until it shows (a reload mid-show brings it back)
    S.cleared[G.layout] = true;
    S.bloomed++;   // read by the Arcade page
    save(); updateUI(); renderLayouts();
    say("<b>Every tile picked!</b> Look at your garden bloom!", "yay");
    hazel.classList.add("cheer"); pose("cheer", 2600, { happy: true });
    setTimeout(() => hazel.classList.remove("cheer"), 2300);
    const still = calm(), show = bloomField(!still);
    SND.win(); // Jaime's Sound Lab pick, Songbird Garden: its birds sing while the beds rise and its chord rings as the wave blooms
    const card = () => {
      endShow();
      // How to play or Settings opened during the show: the card waits until it is closed
      if (!$("help").hidden || !$("settings").hidden) { showT.push(setTimeout(card, 300)); return; }
      busy = false;
      winCard(prev);
      SND.buzz("success");   // the very end of the show
    };
    if (still) return card(); // reduced motion: the bloomed garden stands still and the card comes at once
    showT.push(setTimeout(card, show.peak));
    // tap-to-skip: after the house's 1.2 s grace (so the last pick never skips the show), a "Tap to skip" chip shows
    // and any tap or key settles the garden and brings the card now
    const skip = e => {
      if (e.type === "keydown" && (e.key === "Shift" || e.key === "Control" || e.key === "Alt" || e.key === "Meta")) return;
      e.preventDefault();
      const eat = ev => { ev.stopPropagation(); ev.preventDefault(); };
      if (e.type === "pointerdown") { addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => removeEventListener("click", eat, true), 600); }
      settle(); card();
    };
    const GRACE = 1200;
    showT.push(setTimeout(() => {
      const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; document.body.appendChild(chip);
      addEventListener("pointerdown", skip, true); addEventListener("keydown", skip, true);
      skipOff = () => { chip.remove(); removeEventListener("pointerdown", skip, true); removeEventListener("keydown", skip, true); };
    }, GRACE));
  }
  // skipping: every bed, stem and flower jumps to its bloomed look and the petals in the air go
  function settle() {
    $("fx").classList.add("settled");
    $("sky").querySelectorAll(".swirl").forEach(el => el.remove());
  }
  // the win (Jaime's pick, 2026-12-21): soil beds rise on the cleared board, stems shoot up with a bud on each, then
  // the buds pop open bigger one after another in a wave that sweeps across the beds; every flower flings its petals
  // and a leaf or two, and they swirl up the screen. Nothing of it exists while you play: it's drawn into the fx layer at the win.
  // move = false draws the bloomed garden still (a won garden reloaded, or reduced motion).
  function bloomField(move) {
    const [bx, by, bw, bh] = bounds(), O = A.O;
    const rows = bh > 300 ? 3 : 2, rowH = bh / rows, cols = Math.max(4, Math.round((bw - 16) / 42));
    const step = (bw - 16) / cols, stemH = Math.min(40, rowH - 46);
    const r = D.rng(G.seed), flowers = A.SETS.garden.suits[0][1].slice(0, 9).map(f => [r(), f]).sort((p, q) => p[0] - q[0]).map(p => p[1]); // a different pair for every bed
    const spots = [];
    let h = "", waveEnd = 0;
    for (let k = 0; k < rows; k++) {
      const soil = by + rowH * (k + 1) - 20, pair = [flowers[2 * k], flowers[2 * k + 1]];
      const bd = k * 150; // ms: the beds rise one after another
      h += `<g class="bed" style="animation-delay:${bd}ms"><rect x="${bx + 6}" y="${soil}" width="${bw - 12}" height="18" rx="9" fill="#b5794a" stroke="${O}" stroke-width="2.6"/>` +
        Array.from({ length: Math.floor((bw - 20) / 26) }, (_, q) => `<ellipse cx="${bx + 20 + q * 26}" cy="${soil + 10}" rx="2.4" ry="1.6" fill="#8a5a32"/>`).join("") +
        Array.from({ length: Math.floor((bw - 16) / 15) }, (_, q) => { const x = bx + 12 + q * 15; return `<path d="M${x - 4},${soil + 1} l1.6,-6 l2.4,4.4 l2.4,-7 l1.6,7" fill="#7cc46a" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/>`; }).join("") + `</g>`;
      for (let c = 0; c < cols; c++) {
        const x = bx + 8 + step * (c + 0.5), d = bd + 200 + c * 30, [, draw] = pair[c % 2];
        const w = 850 + c * 120 + k * 90; // the wave: it travels left to right, a step behind in each lower bed
        h += `<path class="stem" pathLength="1" style="animation-delay:${d}ms" d="M${x},${soil + 2} V${soil - stemH}" stroke="#6fb35a" stroke-width="2.6" stroke-linecap="round"/>`;
        h += `<g transform="translate(${x - 1},${soil - stemH * 0.42})"><path class="bloom" style="animation-delay:${d + 150}ms" d="M0,0 q-7,-3 -9,-9 q7,0 9,7 Z" fill="#7cc46a" stroke="${O}" stroke-width="1.3" stroke-linejoin="round"/></g>`;
        h += `<g transform="translate(${x - 16},${soil - stemH - 18}) scale(.8)"><g class="bloom" style="animation-delay:${d + 250}ms"><g class="wave" style="animation-delay:${w}ms">${draw()}</g></g></g>`;
        spots.push({ x, y: soil - stemH - 4, t: w + 150, hues: hues(draw()) });
        waveEnd = Math.max(waveEnd, w + 600);
      }
    }
    const g = document.createElementNS(NS, "g"); g.innerHTML = h; $("fx").appendChild(g);
    if (!move) g.classList.add("settled");
    if (!move) return { waveEnd: 0, peak: 0 };
    return { waveEnd, peak: swirl(spots) };
  }
  // a flower's own colours (its fills less the outline brown and the leaf greens), for its petals
  const LEAFS = ["#7cc46a", "#9bd583", "#6fb35a"];
  function hues(svg) {
    const all = [...new Set((svg.match(/fill="#[0-9a-fA-F]{6}"/g) || []).map(s => s.slice(6, 13).toLowerCase()))];
    const own = all.filter(c => c !== A.O && !LEAFS.includes(c) && c !== "#fffdf8" && c !== "#5a4636");
    return own.length ? own : ["#ffc4d6"];
  }
  // petals and leaves swirl up the screen from each flower as the wave opens it; returns when the swirl peaks (ms)
  function swirl(spots) {
    const sky = $("sky"), m = board.getScreenCTM(); if (!m) return 2600;
    const per = Math.max(1, Math.min(3, Math.round(54 / spots.length)));
    const PETAL = '<path d="M10,1.5 C15.5,5 15.5,14 10,18.5 C4.5,14 4.5,5 10,1.5 Z" fill="F" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/>';
    const LEAF = '<path d="M10,1 C17,5 17,14 10,19 C3,14 3,5 10,1 Z" fill="F" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/><path d="M10,4 V16" stroke="#7a4e32" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
    let peak = 0, n = 0;
    for (const s of spots) {
      const sx = m.a * s.x + m.c * s.y + m.e, sy = m.b * s.x + m.d * s.y + m.f;
      for (let q = 0; q < per; q++, n++) {
        const leaf = n % 4 === 3, el = document.createElement("div");
        const size = (leaf ? 24 : 20) + Math.random() * 9, dur = 2.6 + Math.random() * 1.2, delay = s.t + Math.random() * 260;
        const fill = leaf ? LEAFS[n % 2] : s.hues[(n + q) % s.hues.length];
        el.className = "swirl";
        el.style.cssText = `left:${sx - size / 2}px;top:${sy - size / 2}px;--s:${size.toFixed(1)}px;--dx:${(Math.random() * 120 - 60) | 0}px;--dy:${-(sy + 60) | 0}px;` +
          `--dur:${dur.toFixed(2)}s;--a:${(18 + Math.random() * 26) | 0}px;--sw:${(0.55 + Math.random() * 0.35).toFixed(2)}s;--sp:${(0.8 + Math.random() * 0.9).toFixed(2)}s;animation-delay:${delay | 0}ms`;
        el.innerHTML = `<i style="animation-delay:-${(Math.random() * 0.8).toFixed(2)}s"><svg viewBox="0 0 20 20" style="animation-direction:${n % 2 ? "reverse" : "normal"}">${(leaf ? LEAF : PETAL).replace("F", fill)}</svg></i>`;
        sky.appendChild(el);
        showT.push(setTimeout(() => el.remove(), delay + dur * 1000 + 50));
        peak = Math.max(peak, delay);
      }
    }
    return peak + 700; // the card comes once the last flower's petals are well up in the air
  }
  function placeWinCard() {
    if ($("win").hidden) return;
    const r = board.getBoundingClientRect(), c = $("wincard");
    const w = c.offsetWidth, h = c.offsetHeight;
    const x = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2));
    const y = Math.max(8, Math.min(innerHeight - h - 8, r.top + r.height / 2 - h / 2));
    c.style.left = x + "px"; c.style.top = y + "px";
  }

  // ---------- modals ----------
  let lastFocus = null;
  function openModal(id, focusEl) {
    lastFocus = document.activeElement;
    $(id).hidden = false;
    (focusEl || $(id).querySelector("button"))?.focus({ preventScroll: true });
    if (id === "help") { demo.start(); $(id).querySelector(".sheet").scrollTop = 0; }
  }
  function closeModal(id) {
    $(id).hidden = true;
    if (id === "help") { demo.stop(); if (!S.seenHelp) { S.seenHelp = true; save(); } }
    if (id === "settings") save();
    if (id === "stuck" && G.alive.includes(true) && !G.won && G.hist.length) startTimer();
    lastFocus?.focus?.({ preventScroll: true });
  }
  document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", () => closeModal(b.closest(".modal").id)));
  document.querySelectorAll(".modal").forEach(m => m.addEventListener("click", e => { if ((e.target === m || m.id === "help") && m.id !== "win") closeModal(m.id); }));   // How to play closes on a tap anywhere, the sheet too (Jaime, 2026-12-23)
  addEventListener("keydown", e => {
    if (e.key !== "Escape") return;
    const open = [...document.querySelectorAll(".modal")].find(m => !m.hidden);
    if (open) closeModal(open.id);
  });

  // ---------- picker ----------
  function renderLayouts() {
    $("layouts").innerHTML = D.ORDER.map(id => `<button class="tab" aria-pressed="${S.layout === id}" data-layout="${id}">${D.LAYOUTS[id].name}<small>${D.LAYOUTS[id].hint}</small>${S.cleared[id] ? `<span class="done" aria-label="cleared">${A.icon("check")}</span>` : ""}</button>`).join("");
  }
  $("layouts").addEventListener("click", e => {
    const b = e.target.closest("[data-layout]"); if (!b || busy) return;
    if (S.layout === b.dataset.layout) return;
    if (G.hist.length && !G.won) firstTips.done(G.key);   // only one garden is kept, so this one is left unfinished
    stopTimer(); S.layout = b.dataset.layout; save(); renderLayouts(); newGame(target());
  });

  // ---------- settings ----------
  const sample = (set, look, k) => `<svg width="30" height="38" viewBox="-1 -1 ${A.TW + 7} ${A.TH + 7}" aria-hidden="true">${A.tile(set, look, k)}</svg>`;
  function renderSettings() {
    $("set-choices").innerHTML = Object.entries(A.SETS).map(([id, s]) => `<button class="choice" aria-pressed="${S.set === id}" data-set="${id}">${sample(id, S.look, 0)}${sample(id, S.look, 18)}${s.name}</button>`).join("");
    $("look-choices").innerHTML = Object.entries(A.LOOKS).map(([id, l]) => `<button class="choice" aria-pressed="${S.look === id}" data-look="${id}">${sample(S.set, id, id === "tinted" ? 9 : 4)}${l.name}</button>`).join("");
    $("opt-shade").checked = S.shade; $("opt-sound").checked = S.sound;
  }
  $("settings").addEventListener("click", e => {
    const s = e.target.closest("[data-set]"), l = e.target.closest("[data-look]");
    if (s) S.set = s.dataset.set; else if (l) S.look = l.dataset.look; else return;
    save(); renderSettings(); renderAll();
    if (G.won) bloomField(false);
  });
  $("opt-shade").addEventListener("change", e => { S.shade = e.target.checked; board.classList.toggle("shade", S.shade); save(); });
  $("opt-sound").addEventListener("change", e => { S.sound = e.target.checked; SND.set(S.sound); save(); if (S.sound) SND.pick(); });
  $("settings-btn").addEventListener("click", () => { renderSettings(); openModal("settings"); });
  $("help-btn").addEventListener("click", () => openModal("help"));

  // ---------- buttons ----------
  board.addEventListener("click", e => { const t = e.target.closest(".tile:not(.ghost)"); if (t) tap(+t.dataset.i); });
  board.addEventListener("keydown", e => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const t = e.target.closest(".tile"); if (!t) return;
    e.preventDefault(); tap(+t.dataset.i);
    requestAnimationFrame(() => { const f = board.querySelector('.tile[tabindex="0"]'); if (!tileEl(+t.dataset.i) && f) f.focus(); });
  });
  $("undo-btn").addEventListener("click", undo);
  $("hint-btn").addEventListener("click", giveHint);
  hazel.addEventListener("click", () => { if (G.won) { pose("cheer", 1600, { happy: true }); say("Isn't it lovely? Tap <b>New</b> for another garden.", "yay"); return; } giveHint(); });
  $("shuffle-btn").addEventListener("click", () => shuffle(false));
  // New (in the garden row): a garden with tiles picked asks first in the house sheet; a fresh or bloomed one doesn't
  $("new-btn").addEventListener("click", () => { if (busy) return; if (G.hist.length && !G.won) openModal("newask", $("newask-yes")); else nextGarden(); });
  $("newask-yes").addEventListener("click", () => { closeModal("newask"); firstTips.done(G.key); nextGarden(); });
  $("stuck-undo").addEventListener("click", () => { closeModal("stuck"); undo(); });
  $("stuck-shuffle").addEventListener("click", () => { closeModal("stuck"); shuffle(true); });
  $("stuck-restart").addEventListener("click", () => { closeModal("stuck"); restart(); });
  $("next-btn").addEventListener("click", () => { closeModal("win"); nextGarden(); });
  $("admire-btn").addEventListener("click", () => {
    closeModal("win");
    say("Isn't it lovely? Tap <b>New</b> when you're ready for more.", "yay");
  });

  // ---------- the how-to demo: six tiles, played out step by step ----------
  const demo = (() => {
    const svg = $("demo"), cap = $("demo-cap");
    const P = [[0, 0, 0], [2, 0, 0], [4, 0, 0], [6, 0, 0], [8, 0, 0], [3, 0, 1]];
    const K = [0, 1, 1, 30, 0, 30]; // tulip, daisy, daisy, bee, tulip, and a bee on top
    const dnb = D.neighbours(P);
    let alive, selD, hintD, nudge, t = 0, step = 0;
    const xy = i => [P[i][0] * A.TW / 2 - P[i][2] * A.DEPTH, P[i][1] * A.TH / 2 - P[i][2] * A.DEPTH];
    svg.setAttribute("viewBox", `-9 -9 ${5 * A.TW + 20} ${A.TH + 22}`);
    function draw() {
      let h = "";
      [0, 1, 2, 3, 4, 5].forEach(i => {
        if (!alive[i]) return;
        const [x, y] = xy(i), free = D.freeOf(dnb, alive, i);
        h += `<g class="tile${free ? "" : " blocked"}${selD.includes(i) ? " sel" : ""}${hintD.includes(i) ? " hint" : ""}${nudge === i ? " nudge" : ""}" transform="translate(${x},${y})"><g class="tf">${A.tile(S.set, S.look, K[i])}${OV}</g></g>`;
      });
      svg.innerHTML = h;
    }
    const name = k => A.KINDS[S.set][k].name.toLowerCase();
    const steps = [
      () => { alive = P.map(() => true); selD = []; hintD = [0, 4, 5]; nudge = -1; cap.innerHTML = "A tile is <b>free</b> when nothing sits on it and its <b>left or right</b> side is open."; return 2600; },
      () => { hintD = []; selD = [0]; cap.innerHTML = "Tap a free tile…"; return 1300; },
      () => { selD = [0, 4]; cap.innerHTML = "…then its <b>match</b>."; return 700; },
      () => { alive[0] = alive[4] = false; selD = []; cap.innerHTML = "Off they go!"; return 1300; },
      () => { nudge = 1; cap.innerHTML = `This ${name(1)} can't move yet: a ${name(19)} is <b>on top</b> of it.`; return 2400; },
      () => { nudge = -1; selD = [5, 3]; cap.innerHTML = `So pick the two <b>${name(19)}s</b> first.`; return 1100; },
      () => { alive[5] = alive[3] = false; selD = []; cap.innerHTML = `Now the ${name(1)}s are free!`; return 1200; },
      () => { selD = [1, 2]; return 700; },
      () => { alive[1] = alive[2] = false; selD = []; cap.innerHTML = "Pick <b>every tile</b> and the garden blooms!"; return 2600; },
    ];
    function run() { const ms = steps[step](); draw(); step = (step + 1) % steps.length; t = setTimeout(run, ms); }
    return { start() { clearTimeout(t); step = 0; run(); }, stop() { clearTimeout(t); } };
  })();

  // ---------- start ----------
  document.querySelectorAll("[data-ic]").forEach(el => { el.outerHTML = A.icon(el.dataset.ic); });
  document.body.style.setProperty("--garden-bg", `url("data:image/svg+xml,${encodeURIComponent(A.backdrop())}")`);
  $("orn").innerHTML = A.ornament();
  HOUSE_CLOCK.mountSwitch($("settings").querySelector(".sheet"), $("settings").querySelector("[data-close]"));   // "Show the clock", one switch for the whole arcade
  $("edges").innerHTML = `<div class="vine l">${A.flourish("vine")}</div><div class="vine r">${A.flourish("vine")}</div><div class="sprig l">${A.flourish("sprig")}</div><div class="sprig r">${A.flourish("sprig")}</div>`;
  $("ground").style.backgroundImage = `url("data:image/svg+xml,${encodeURIComponent(A.flourish("border"))}")`;
  renderLayouts();
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), Q = new URLSearchParams(location.search);
  if (LOCAL && Q.has("layout") && D.ORDER.includes(Q.get("layout"))) { S.layout = Q.get("layout"); S.game = null; S.seenHelp = true; renderLayouts(); }
  newGame(target(), S.game);
  if (!S.seenHelp) openModal("help", $("help").querySelector("[data-close]"));

  // test hooks, only when running on this computer
  if (LOCAL) {
    window.__tg = {
      get G() { return G; }, pos: () => pos, tap, win, stuck, shuffle,
      // play n correct moves using the solver
      autoplay(n = 999) { for (let k = 0; k < n && G.alive.includes(true) && !G.won; k++) { const r = D.solve(G.layout, G.kinds, G.alive, 30000); if (!r.ok) return r; tap(r.first[0]); tap(r.first[1]); } return "ok"; },
    };
    if (Q.has("play")) __tg.autoplay(+Q.get("play"));
    if (Q.has("rect")) setTimeout(() => { const r = board.getBoundingClientRect(); document.title = "RECT " + [r.left, r.top, r.right, r.bottom].map(Math.round).join(","); }, 300);
  }
})();
