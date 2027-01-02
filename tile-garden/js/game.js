// Flea Market (Tile Garden until 2027-01-02): the game. The finds live in finds.js, the boxes and the market in
// market.js, deals and the free-box rule in deal.js, sounds in sound.js. The folder and the save key keep their old
// names, so nobody loses a game or a best time. The title itself is only written in index.html.
(() => {
  const $ = id => document.getElementById(id);
  const D = window.DEAL, A = window.MARKET, FINDS = window.FINDS, SND = window.SND;
  const NS = "http://www.w3.org/2000/svg";
  const STORE = "tile-garden-v1";
  const MAX_SHUFFLES = 3;

  // ---------- saved things ----------
  const isObj = o => !!o && typeof o === "object" && !Array.isArray(o);
  const saved = (() => { try { const v = JSON.parse(localStorage.getItem(STORE)); return isObj(v) ? v : {}; } catch (e) { return {}; } })();
  const S = Object.assign({
    shade: true, sound: true, seenHelp: false,
    layout: "easy", dealNo: {}, best: {}, cleared: {}, bloomed: 0, base: (Math.random() * 1e9) | 0,
    game: null,
  }, saved);
  // a damaged save never stops the game: anything malformed goes back to its default
  const LEVELS = D.ORDER, isOld = id => Object.prototype.hasOwnProperty.call(D.OLD, id);
  if (isOld(S.layout)) S.layout = D.OLD[S.layout];   // an old garden opens its level now; its best time and tick stay in the save, untouched
  if (!LEVELS.includes(S.layout)) S.layout = "easy";
  delete S.set; delete S.look;   // the old tile sets and tile colours: the finds are the only set now
  for (const k of ["dealNo", "best", "cleared"]) if (!isObj(S[k])) S[k] = {};
  const G0 = S.game;
  const kindOk = k => Number.isInteger(k) && k >= 0;
  if (!isObj(G0) || ["kinds", "alive", "hist"].some(k => !Array.isArray(G0[k])) || (G0.start != null && !Array.isArray(G0.start)) || G0.alive.length !== G0.kinds.length || !(LEVELS.includes(G0.layout) || isOld(G0.layout)) || G0.kinds.length !== D.layout(G0.layout).length || !G0.kinds.every(kindOk) || !(G0.start || []).every(kindOk)) S.game = null;
  // endless only (Jaime, 2026-12-27: no daily in games that make their own puzzles): the levels are the only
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
      else { g.mode = "gardens"; g.key = g.layout + "-" + (S.dealNo[g.layout] || 1); S.layout = D.OLD[g.layout] || g.layout; }
    }
    delete S.mode; delete S.daily; delete S.endless; delete S.best.daily;
  }
  if (!Number.isFinite(S.bloomed) || S.bloomed < 0) S.bloomed = 0;
  if (!Number.isFinite(S.base)) S.base = (Math.random() * 1e9) | 0;
  if (S.game && S.game.won && isOld(S.game.layout)) S.game = null;   // a finished old board is done with: a new one is set out
  // a half-played game from before the finds (it had 60 kinds of garden tile): each old kind becomes a find, by its
  // rank in this deal, in the boxes, the deal as first dealt and any shuffles that Undo can go back to
  if (S.game) {
    const g = S.game, lists = [g.start, g.kinds, ...g.hist.map(h => h && h.kinds)].filter(Array.isArray);
    const used = [...new Set(lists.flat())].sort((a, b) => a - b);
    if (used[used.length - 1] >= FINDS.length) {
      const map = new Map(used.map((k, i) => [k, i % FINDS.length])), move = l => l.map(k => map.get(k));
      if (g.start) g.start = move(g.start);
      g.kinds = move(g.kinds);
      for (const h of g.hist) if (h && Array.isArray(h.kinds)) h.kinds = move(h.kinds);
    }
  }
  const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* private mode */ } };
  SND.set(S.sound);

  // ---------- the current game ----------
  let G = null;      // { key, mode, layout, seed, start, kinds, alive, hist, elapsed, shuffles, won }
  let pos = [], nb = null, sel = -1, hintPair = null, streak = 0, busy = false;
  // the house clock (house-clock.js, consistency pass 2026-12-30): it pauses by itself while a sheet is open or the
  // tab is away, and the arcade's "Show the clock" switch can hide it; G.elapsed (seconds) is still saved with the game
  const clock = HOUSE_CLOCK.make({ el: $("clock"), variant: () => G && !isOld(G.layout) ? D.LAYOUTS[G.layout].name : "", onTick: s => { if (G && !G.won) G.elapsed = s; } });

  const hash = (...xs) => { let h = 2166136261; for (const c of xs.join("|")) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const fmt = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  // a find's name inside a sentence: "cowboy boot" (names like T-shirt or TV keep their capitals)
  const findName = n => /^[A-Z][a-z]/.test(n) ? n[0].toLowerCase() + n.slice(1) : n;
  const kindName = k => findName(FINDS[k].name);

  // the market to show: the picked layout's next deal, a random one (this player's own base, so no two players share them)
  function target() {
    const n = S.dealNo[S.layout] || 1;
    return { key: S.layout + "-" + n, mode: "gardens", layout: S.layout, seed: hash(S.layout, S.base, n) };
  }
  const bestKey = () => G.layout;
  // a half-played old garden (one of the four boards this game had before) opens just as it was, until it is done
  const resumed = () => S.game && isOld(S.game.layout) ? S.game : target();

  function newGame(t, resume) {
    pos = D.layout(t.layout); nb = D.neighbours(pos);
    if (resume && resume.key === t.key && resume.kinds.length === pos.length) G = resume;
    else {
      const d = D.deal(t.layout, t.seed, FINDS.length);
      G = { ...t, start: d.kinds.slice(), kinds: d.kinds, alive: pos.map(() => true), hist: [], elapsed: 0, shuffles: MAX_SHUFFLES, won: false };
    }
    sel = -1; hintPair = null; streak = 0; stopTimer(); endShow(); SND.hush(); dayAgain(); busy = false;
    S.game = G; save(); renderLayouts();
    $("win").hidden = true; $("stuck").hidden = true;
    renderAll(); layout(); updateUI();
    if (G.won) { say("This market is all lit up already. Pick another, or tap <b>New</b>.", "yay"); lightUp(false); if (G.owed) { const g = G; setTimeout(() => owedCard(g), 400); } }
    else if (G.hist.length) say("Welcome back! Your boxes are just where you left them.");
    else sayFirst();
  }

  // ---------- drawing the board ----------
  const board = $("board");
  const tileCache = {};
  const baseTile = k => tileCache[k] || (tileCache[k] = A.box(FINDS[k]));
  const sxy = i => [pos[i][0] * (A.TW / 2) - pos[i][2] * A.DX, pos[i][1] * (A.TH / 2) - pos[i][2] * A.DEPTH];
  // the states, drawn over a box: a dusky shade on the whole box when it can't move yet, a cream rim when it can, a thick
  // gold frame when it's picked, and a pulsing red-and-cream frame for a hint
  const R = A.R, OV = `<path class="ov-dim" d="M${R},-1 H${A.TW - R} L${A.TW + A.DX + 1},${A.DEPTH + 1} V${A.TH + A.DEPTH + 1} H${A.DX + 1} L-1,${A.TH - R} V${R} Q-1,-1 ${R},-1 Z"/>` +
    `<rect class="ov-free" x="1.9" y="1.9" width="${A.TW - 3.8}" height="${A.TH - 3.8}" rx="${R - 1.4}"/>` +
    `<g class="ov-sel"><rect x="1.6" y="1.6" width="${A.TW - 3.2}" height="${A.TH - 3.2}" rx="${R - 1}"/><rect class="in" x="4" y="4" width="${A.TW - 8}" height="${A.TH - 8}" rx="${R - 2}"/></g>` +
    `<g class="ov-hint"><rect x="1.6" y="1.6" width="${A.TW - 3.2}" height="${A.TH - 3.2}" rx="${R - 1}"/><rect class="in" x="4" y="4" width="${A.TW - 8}" height="${A.TH - 8}" rx="${R - 2}"/></g>`;
  let order = [];
  function renderAll() {
    order = pos.map((_, i) => i).sort((a, b) => pos[a][2] - pos[b][2] || (pos[a][0] + pos[a][1]) - (pos[b][0] + pos[b][1]) || pos[a][0] - pos[b][0]);
    let h = `<g id="tiles">`;
    for (const i of order) {
      if (!G.alive[i]) continue;
      const [x, y] = sxy(i);
      // a raised tile casts a soft shadow on the layer under it, so you can see how tall the stacks are
      const sh = `<rect class="drop${pos[i][2] ? "" : " low"}" x="-2.5" y="${A.DEPTH + 2}" width="${A.TW + A.DX + 5.5}" height="${A.TH + 2}" rx="${R + 1}"/>`;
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
    board.classList.toggle("hinting", !!hintPair);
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
  function bounds(of = pos) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    of.forEach(p => { const x = p[0] * (A.TW / 2) - p[2] * A.DX, y = p[1] * (A.TH / 2) - p[2] * A.DEPTH; x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x + A.TW + A.DX); y1 = Math.max(y1, y + A.TH + A.DEPTH); });
    return [x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8];
  }
  const safeProbe = document.createElement("div");   // measures the notch and the home bar's extra (env() can't be read from JS directly)
  safeProbe.style.cssText = "position:fixed;top:0;left:0;width:1px;height:calc(env(safe-area-inset-top) + max(0px, env(safe-area-inset-bottom) - 14px));visibility:hidden;pointer-events:none";
  document.body.appendChild(safeProbe);
  function safeTop() { return safeProbe.getBoundingClientRect().height; }
  const BIG = bounds(D.layout(LEVELS[0]));   // the three levels share one footprint, so nothing moves when you change level
  function layout() {
    const wide = matchMedia("(min-width: 900px) and (min-height: 620px) and (orientation: landscape)").matches;
    const tall = !wide && matchMedia("(min-width: 700px) and (min-height: 700px)").matches;   // an iPad standing up
    const cw = document.documentElement.clientWidth, app = $("app").style, [x, y, w, h] = bounds();
    const side = wide ? 26 : tall ? 40 : 13;   // the stall's posts stand at each side
    let W, H, cap, sky = 0, lamps = wide ? 50 : tall ? 54 : 30;
    if (wide) {
      W = Math.min(cw - 320 - 40 - 50 - side, 1000); cap = 2.5;
      H = innerHeight - (cw >= 1100 && innerHeight >= 700 ? 250 : 236) - safeTop();
    } else {
      // everything around the board is measured, so the buttons and the line of words always stay on the screen
      W = tall ? Math.min(cw - 2 * side, 940) : Math.min(cw - 2 * side, 640); cap = tall ? 2.6 : 1.62;
      app.setProperty("--sky", "0px"); app.setProperty("--lamps", "0px");
      const above = $("board-wrap").getBoundingClientRect().top + scrollY;
      const below = $("controls").offsetHeight + $("foot").offsetHeight + 2 * parseFloat(getComputedStyle($("app")).rowGap) + 24 + parseFloat(getComputedStyle($("app")).paddingBottom);
      const foot = tall ? 120 : innerHeight > 730 ? 44 : 0;   // the strip at the bottom for the finds on the ground
      if (innerHeight < 620) lamps = 24;
      H = Math.max(innerHeight < 500 ? 350 : 236, innerHeight - above - below - lamps - foot);
      // room left over on a tall phone: some goes to the evening sky under the title
      sky = Math.min(tall ? 90 : 54, Math.max(0, H - BIG[3] * Math.min(W / BIG[2], cap)) * 0.5);
      H -= sky;
    }
    app.setProperty("--sky", Math.round(sky) + "px"); app.setProperty("--lamps", Math.round(lamps) + "px");
    const sc = Math.min(W / w, H / h, cap);
    board.setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
    board.setAttribute("width", Math.round(w * sc)); board.setAttribute("height", Math.round(h * sc));
    placeScene(wide, tall, side);
  }
  // the stall around the board and the evening behind it (market.js draws them): the lines follow the page's own, so the
  // pickers sit on the roof, the boxes lie on the cloth between the posts, the buttons on the stall's front, and the
  // bric-a-brac stands on the ground before it (on the counter beside the board on wide screens)
  let sceneKey = "";
  function placeScene(wide, tall, side) {
    const box = id => { const r = $(id).getBoundingClientRect(); return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left, right: r.right }; };
    const cw = document.documentElement.clientWidth;
    const head = document.querySelector(".hf").getBoundingClientRect().bottom + scrollY, strip = document.querySelector(".hs-strip"), bd = box("board");
    const low = Math.round(Math.max(box("controls").bottom, $("hint").offsetHeight ? box("foot").bottom : 0));
    // a page too tall for the screen (a phone held sideways) scrolls, and then the market scrolls along with it
    const long = low + 14 > innerHeight + 12, ih = long ? low + 14 : innerHeight, mk = document.querySelector(".mk");
    mk.style.position = long ? "absolute" : ""; mk.style.height = long ? ih + "px" : "";
    let awn0, awn1, edge = 0, things = null, posts = [side / 2 - 1, cw - side / 2 + 1];
    const counter = Math.round(bd.bottom + 7);
    if (wide) {
      awn1 = Math.round(head + 8); awn0 = Math.round(awn1 - 50);
      const row = document.querySelector(".side").getBoundingClientRect(), end = Math.max(11, Math.round(row.left - 22));   // the panel's bay, then the board's
      posts = [end, Math.round(row.right + 16), cw - end];
      const size = Math.min(1.7, (counter - box("foot").bottom - 14) / 84);
      if (size > 0.6) things = [end + 18, row.right - 2, counter, size];
    } else {
      awn0 = Math.round(box("layout-row").top - 8); awn1 = Math.round(strip.getBoundingClientRect().bottom + scrollY + 15);
      const band = ih - low - 4;
      if (band > 54) { edge = low + 4; things = [6, cw - 6, ih - Math.round(Math.max(20, Math.min(40, (ih - edge) * 0.26)) * 0.5), Math.min(tall ? 1.45 : 1, (ih - edge - 2) / 88)]; }
    }
    const key = [cw, ih, awn0, awn1, counter, edge, Math.round(bd.left)].join();
    if (key === sceneKey) return; sceneKey = key;
    const from = Math.round(posts[posts.length - 2]), to = posts[posts.length - 1], sw = to - from, bulbs = $("live");
    $("scene").innerHTML = A.scene(cw, ih, { awn0, awn1, counter, edge, things, posts, glow: [from, to, tall || wide ? 1.7 : 1] });
    // the parts that move, each on its own small layer: flags in the sky, and the bulbs on their string with their glow
    const flagY = Math.round(document.querySelector(".hf-plate").getBoundingClientRect().top + scrollY - 4), k = tall || wide ? 1.35 : 1;
    bulbs.innerHTML = `<div class="flags" style="top:${flagY}px">${A.bunting(cw)}</div>` +
      `<div class="string" style="left:${from}px;top:${awn1 - 3}px">${A.bulbString(sw, k, false)}<div class="on">${A.bulbString(sw, k, true)}</div></div>` +
      `<div class="roofline" style="top:${awn1 - 13}px">${A.roofBulbs(cw)}</div>` +   // dark until the win's last string
      (edge ? `<div class="roofline" style="top:${edge - 10}px">${A.roofBulbs(cw)}</div>` : "");
  }
  addEventListener("resize", () => { layout(); placeWinCard(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { layout(); placeWinCard(); });   // the header settles once its font is in

  // ---------- the line of words under the buttons ----------
  const HINT0 = "<b>Tap</b> two matching <b>free</b> boxes. Stuck? Tap <b>Hint</b>.";
  const hint = $("hint");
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
  // the opening line is the static tip: after 3 games the label stays hidden until there's something new to say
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
      SND.boop();
      el.classList.remove("nudge"); void el.getBBox(); el.classList.add("nudge");
      const why = D.whyBlocked(nb, G.alive, i);
      say(why === "under" ? `The <b>${kindName(G.kinds[i])}</b> box is under another one. Clear the top ones first.`
        : `The <b>${kindName(G.kinds[i])}</b> box is hemmed in. It needs its <b>left or right</b> side open.`, "oops");
      refresh(); return;
    }
    startTimer();
    if (sel === i) { sel = -1; SND.tap(); SND.buzz("select"); refresh(); return; }
    if (sel < 0) { sel = i; SND.pick(); SND.buzz("select"); refresh(); return; }
    if (G.kinds[sel] !== G.kinds[i]) {
      SND.pick(); SND.buzz("select");
      say(`Those two don't match, so now you're holding the <b>${kindName(G.kinds[i])}</b> box.`, "tip");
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
      bits(i);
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
    // (no "halfway" or "in a row" cheers: Jaime, 2026-12-28, grown-up not kiddish)
    if (left <= 3) say(left === 1 ? "<b>Just one pair</b> to go!" : `<b>Just ${left} pairs</b> to go!`, "yay");
    else if (open === 1) say("Only <b>one match</b> is open right now. Look carefully!", "tip");
    else say(`<b>${open} matches</b> open right now.`);
  }
  // a pair is taken: little price tags and sparks in the box's own colours fly out
  function bits(i) {
    const [x, y] = sxy(i), cx = x + A.TW / 2, cy = y + A.TH / 2, bg = FINDS[G.kinds[i]].bg;
    const cols = ["#fff6e2", "#f2c04e", bg, A.shade(bg, 0.4)];
    let h = "";
    for (let n = 0; n < 6; n++) {
      const a = n / 6 * Math.PI * 2 + Math.random() * 0.5, d = 22 + Math.random() * 14;
      h += `<path class="bit" d="${n % 2 ? `M${cx},${cy - 5} q.8,4.200 5,5 q-4.200,.8 -5,5 q-.8,-4.200 -5,-5 q4.200,-.8 5,-5 Z` : `M${cx - 5},${cy} l3,-3.500 h7 v7 h-7 Z`}" fill="${cols[n % 4]}" stroke="#7a4e32" stroke-width="1.2" stroke-linejoin="round" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d - 8).toFixed(1)}px;--r:${(Math.random() * 300 - 150) | 0}deg"/>`;
    }
    const g = document.createElementNS(NS, "g"); g.innerHTML = h; $("fx").appendChild(g);
    setTimeout(() => g.remove(), 750);
  }
  function updateUI() {
    HOUSE_STATUS.chip($("pairs"), [["Pairs left", pairsLeft()]]);
    if (!clock.running) clock.reset(G.elapsed);
    const b = isOld(G.layout) ? null : S.best[bestKey()];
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
    else say("Shuffle undone. The boxes are back where they were.");
  }

  function shuffle(free) {
    if (busy || G.won) return false;
    if (!free && G.shuffles <= 0) { say("No shuffles left in this market, but <b>Undo</b> works as far back as you like.", "tip"); return false; }
    const next = D.reshuffle(G.layout, G.kinds, G.alive, (Math.random() * 1e9) | 0);
    if (!next) { say("These boxes are stacked so no shuffle can help. <b>Undo</b> a few steps instead.", "oops"); return false; }
    G.hist.push({ t: "shuffle", kinds: G.kinds, shuffles: G.shuffles });
    G.kinds = next; if (!free) G.shuffles--;
    sel = -1; hintPair = null; streak = 0;
    SND.shuffle(); SND.buzz("light");
    busy = true;
    board.classList.add("mixing");
    setTimeout(() => { renderAll(); board.classList.remove("mixing"); busy = false; }, 260);
    updateUI(); save();
    say("All mixed up! It can still be cleared from here.", "yay");
    return true;
  }

  function giveHint() {
    if (busy || G.won) return;
    SND.unlock();
    $("hint-btn").classList.remove("twinkle"); void $("hint-btn").offsetWidth; $("hint-btn").classList.add("twinkle");
    say("Looking for a pair…");
    setTimeout(() => {
      const r = D.solve(G.layout, G.kinds, G.alive, 30000);
      let pair = r.ok ? r.first : null;
      const ms = D.moves(nb, G.kinds, G.alive);
      if (!pair && ms.length) pair = ms.sort((p, q) => pos[q[0]][2] + pos[q[1]][2] - pos[p[0]][2] - pos[p[1]][2])[0];
      SND.hint();
      if (!pair) { stuck(); return; }
      hintPair = pair; sel = -1; refresh();
      if (r.ok === false) { say(`Try the two <b>${kindName(G.kinds[pair[0]])}</b> boxes. But this can't be finished from here, so <b>Undo</b> a few steps or <b>Shuffle</b>.`, "oops"); }
      else say(`Try the two <b>${kindName(G.kinds[pair[0]])}</b> boxes!`, "tip");
      setTimeout(() => { if (hintPair === pair) { hintPair = null; refresh(); } }, 4600);
    }, 40);
  }

  let stuckT = 0;
  function stuckSoon() { clearTimeout(stuckT); stuckT = setTimeout(stuck, 520); }
  function stuck() {
    if (G.won || D.moves(nb, G.kinds, G.alive).length) return;
    stopTimer();
    say("No free boxes match right now.", "oops");
    const canShuffle = !!D.reshuffle(G.layout, G.kinds, G.alive, 1);
    $("stuck-text").textContent = canShuffle
      ? "None of the free boxes match. No worries: shuffle what's left (this one's on the house), or undo a few steps."
      : "None of the free boxes match, and the ones left are stacked so a shuffle can't help. Undo a few steps and try another way.";
    $("stuck-shuffle").hidden = !canShuffle;
    openModal("stuck", canShuffle ? $("stuck-shuffle") : $("stuck-undo"));
  }

  function restart() {
    G.kinds = G.start.slice(); G.alive = pos.map(() => true); G.hist = []; G.elapsed = 0; G.shuffles = MAX_SHUFFLES; G.won = false;  delete G.owed;
    sel = -1; hintPair = null; streak = 0; stopTimer(); endShow(); SND.hush(); dayAgain(); busy = false;
    $("win").hidden = true; renderAll(); updateUI(); save();
    sayFirst("A fresh start. ");
  }
  function nextMarket() {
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
    // the game's own piece, a matched pair of boxes from this deal (friends stay off the win cards: Jaime, 2026-12-27)
    const pair = baseTile((G.start || G.kinds)[0]);
    $("win-pair").innerHTML = `<svg viewBox="-10 -8 110 80" aria-hidden="true"><g transform="translate(4 8) rotate(-9 23 29)">${pair}</g><g transform="translate(46 4) rotate(8 23 29)">${pair}</g></svg>`;
    $("win-what").textContent = D.LAYOUTS[G.layout].name;
    $("win-time").textContent = fmt(G.elapsed);
    HOUSE_CLOCK.bestLine($("win-best"), Math.floor(G.elapsed), prev || null);   // the house "New best time!" line, only on a real new best
    openModal("win", $("next-btn"));
    placeWinCard();
  }
  // left during the show: its card comes now (without the show), once Help or Settings is closed
  function owedCard(g) {
    if (G !== g || !G.won || !G.owed) return;
    if (!$("help").hidden || !$("settings").hidden) { setTimeout(() => owedCard(g), 300); return; }
    winCard(G.owed.prev);
  }
  function win() {
    G.won = true; stopTimer(); busy = true; sel = -1; firstTips.done(G.key);
    const k = bestKey(), prev = S.best[k], secs = Math.floor(G.elapsed), old = isOld(k), isBest = !old && (!prev || secs < prev);
    if (isBest) S.best[k] = secs;
    if (isBest) clock.won(secs);
    if (!old) clock.best = S.best[k];   // the chip's BEST after a win (a new one also goes to the friends' letters)
    G.owed = { isBest, prev: old ? -1 : prev || 0 };   // the card is owed until it shows (a reload mid-show brings it back)
    if (!old) S.cleared[k] = true;
    S.bloomed++;   // read by the Arcade page
    save(); updateUI(); renderLayouts();
    say("<b>Every find is paired!</b> Look, the lamps are coming on.", "yay");
    const still = calm(), show = lightUp(!still);
    SND.win(); // Jaime's Sound Lab pick, Songbird Garden: its birds sing while the stalls rise and its chord rings as the strings light up
    const card = () => {
      endShow();
      // How to play or Settings opened during the show: the card waits until it is closed
      if (!$("help").hidden || !$("settings").hidden) { showT.push(setTimeout(card, 300)); return; }
      busy = false;
      winCard(G.owed ? G.owed.prev : prev);
      SND.buzz("success");   // the very end of the show
    };
    if (still) return card(); // reduced motion: the lit market stands still and the card comes at once
    showT.push(setTimeout(card, show.peak));
    // tap-to-skip: after the house's 1.2 s grace (so the last pick never skips the show), a "Tap to skip" chip shows
    // and any tap or key lights everything and brings the card now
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
  // skipping: every stall, string and lamp jumps to its lit look and the lanterns in the air go
  function settle() {
    $("fx").classList.add("settled");
    $("sky").querySelectorAll(".swirl").forEach(el => el.remove());
    document.body.classList.remove("win-night"); document.body.classList.add("win-lit");
  }
  function dayAgain() { $("sky").textContent = ""; document.body.classList.remove("win-night", "win-lit"); }
  // the win (the same show as the garden's bloom that Jaime picked on 2026-12-21, in market dress): the evening darkens,
  // stalls rise on the cleared board, a string is drawn across each and its finds pop up on the counter, then the strings
  // light up one after another, bulb by bulb, and every bulb sends up sparks and little paper lanterns. With the last
  // string the whole market's lamps come up. Nothing of it exists while you play: it's drawn into the fx layer at the win.
  // move = false draws the lit market still (a won market reloaded, or reduced motion).
  function lightUp(move) {
    const [bx, by, bw, bh] = bounds(), O = A.O, GL = A.GLOWS;
    const rows = bh > 300 ? 3 : 2, rowH = bh / rows, cols = Math.max(4, Math.round((bw - 16) / 42));
    const step = (bw - 30) / cols, r = D.rng(G.seed);
    const seen = [...new Set(G.start || G.kinds)].map(k => [r(), k]).sort((p, q) => p[0] - q[0])
      .map(p => p[1]);   // this deal's own finds go on show first, then others, so no find is out twice
    FINDS.forEach((_, i) => { if (!seen.includes(i)) seen.push(i); });
    const roof = ["#c8614d", "#e0a33e", "#7d6a9c"];
    const first = 850, span = 1020;   // the strings start and end when the old wave did
    const spots = [];
    let h = "", waveEnd = 0;
    for (let k = 0; k < rows; k++) {
      const top = by + rowH * k + 5, sh = rowH - 9, base = top + sh - 21, sy = top + 15, sag = 9;
      const bd = k * 150;   // ms: the stalls rise one after another
      const fs = Math.min(1, (sh - 66) / 48, (step - 3) / 48);   // the finds stand between the bulbs and the counter
      const on = first + Math.round(span * k / rows);   // when this row's string starts to light: its back wall warms up with it
      h += `<g class="bed" style="animation-delay:${bd}ms"><rect x="${bx + 12}" y="${top + 8}" width="${bw - 24}" height="${sh - 24}" fill="#54487a"/></g>` +
        `<rect class="lit" x="${bx + 12}" y="${top + 8}" width="${bw - 24}" height="${sh - 24}" fill="#f6cd8c" style="animation-delay:${on}ms"/>` +
        `<g class="bed" style="animation-delay:${bd}ms">${A.stall(bx + 5, top, bw - 10, sh, roof[k])}</g>`;
      h += `<path class="stem" pathLength="1" style="animation-delay:${bd + 200}ms" d="M${bx + 12},${sy} Q${bx + bw / 2},${sy + sag * 2} ${bx + bw - 12},${sy}" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/>`;
      for (let c = 0; c < cols; c++) {
        const x = bx + 15 + step * (c + 0.5), d = bd + 200 + c * 30, u = (x - bx - 12) / (bw - 24), ly = sy + 4 * sag * u * (1 - u);
        const w = first + Math.round(span * (k + c / cols) / rows + (k === rows - 1 && c === cols - 1 ? span / rows / cols : 0));   // string by string, left to right
        const f = FINDS[seen[(k * cols + c) % seen.length]], col = GL[(k + c) % GL.length];
        h += `<g transform="translate(${x - 24 * fs},${base - 47 * fs}) scale(${fs})"><g class="bloom" style="animation-delay:${d + 250}ms">${f.svg}</g></g>`;
        h += `<g transform="translate(${x},${ly})"><g class="bloom top" style="animation-delay:${d + 150}ms">${A.bulbOff()}</g><g class="wave" style="animation-delay:${w}ms">${A.bulbOn(col)}</g></g>`;
        spots.push({ x, y: ly + 8, t: w + 150, hues: [col, GL[(k + c + 2) % GL.length]] });
        waveEnd = Math.max(waveEnd, w + 600);
      }
    }
    const g = document.createElementNS(NS, "g"); g.innerHTML = h; $("fx").appendChild(g);
    if (!move) { g.classList.add("settled"); document.body.classList.add("win-lit"); return { waveEnd: 0, peak: 0 }; }
    document.body.classList.add("win-night");
    showT.push(setTimeout(() => { document.body.classList.remove("win-night"); document.body.classList.add("win-lit"); }, waveEnd - 600));
    return { waveEnd, peak: swirl(spots) };
  }
  // sparks and lanterns float up the screen from each bulb as it lights; returns when the last are well up (ms)
  function swirl(spots) {
    const sky = $("sky"), m = board.getScreenCTM(); if (!m) return 2600;
    const per = Math.max(1, Math.min(3, Math.round(54 / spots.length)));
    let peak = 0, n = 0;
    for (const s of spots) {
      const sx = m.a * s.x + m.c * s.y + m.e, sy = m.b * s.x + m.d * s.y + m.f;
      for (let q = 0; q < per; q++, n++) {
        const lan = n % 3 === 1, el = document.createElement("div");
        const size = (lan ? 27 : 15) + Math.random() * 9, dur = 2.6 + Math.random() * 1.2, delay = s.t + Math.random() * 260;
        const fill = s.hues[(n + q) % s.hues.length];
        el.className = "swirl" + (lan ? " lan" : "");
        el.style.cssText = `left:${sx - size / 2}px;top:${sy - size / 2}px;--s:${size.toFixed(1)}px;--dx:${(Math.random() * 120 - 60) | 0}px;--dy:${-(sy + 60) | 0}px;` +
          `--dur:${dur.toFixed(2)}s;--a:${(18 + Math.random() * 26) | 0}px;--sw:${(0.55 + Math.random() * 0.35).toFixed(2)}s;--sp:${(0.8 + Math.random() * 0.9).toFixed(2)}s;animation-delay:${delay | 0}ms`;
        el.innerHTML = `<i style="animation-delay:-${(Math.random() * 0.8).toFixed(2)}s"><svg viewBox="0 0 20 20" style="animation-direction:${n % 2 ? "reverse" : "normal"}">${lan ? A.lantern(fill) : A.spark(fill)}</svg></i>`;
        sky.appendChild(el);
        showT.push(setTimeout(() => el.remove(), delay + dur * 1000 + 50));
        peak = Math.max(peak, delay);
      }
    }
    return peak + 700; // the card comes once the last bulb's lanterns are well up in the air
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
    $("layouts").innerHTML = D.ORDER.map(id => `<button class="tab" aria-pressed="${(G ? G.layout : S.layout) === id}" data-layout="${id}">${D.LAYOUTS[id].name}${S.cleared[id] ? `<span class="done" aria-label="cleared">${A.icon("check")}</span>` : ""}</button>`).join("");
  }
  $("layouts").addEventListener("click", e => {
    const b = e.target.closest("[data-layout]"); if (!b || busy) return;
    if (G.layout === b.dataset.layout) return;
    if (G.hist.length && !G.won) firstTips.done(G.key);   // only one game is kept, so this one is left unfinished
    stopTimer(); S.layout = b.dataset.layout; save(); renderLayouts(); newGame(target());
  });

  // ---------- settings ----------
  function renderSettings() { $("opt-shade").checked = S.shade; $("opt-sound").checked = S.sound; }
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
  $("shuffle-btn").addEventListener("click", () => shuffle(false));
  // New (in the picker row): a market with boxes taken asks first in the house sheet; a fresh or finished one doesn't
  $("new-btn").addEventListener("click", () => { if (busy) return; if (G.hist.length && !G.won) openModal("newask", $("newask-yes")); else nextMarket(); });
  $("newask-yes").addEventListener("click", () => { closeModal("newask"); firstTips.done(G.key); nextMarket(); });
  $("stuck-undo").addEventListener("click", () => { closeModal("stuck"); undo(); });
  $("stuck-shuffle").addEventListener("click", () => { closeModal("stuck"); shuffle(true); });
  $("stuck-restart").addEventListener("click", () => { closeModal("stuck"); restart(); });
  $("next-btn").addEventListener("click", () => { closeModal("win"); nextMarket(); });
  $("admire-btn").addEventListener("click", () => {
    closeModal("win");
    say("Isn't it lovely? Tap <b>New</b> when you're ready for another.", "yay");
  });

  // ---------- the how-to demo: six boxes, played out step by step ----------
  const demo = (() => {
    const svg = $("demo"), cap = $("demo-cap");
    const P = [[0, 0, 0], [2, 0, 0], [4, 0, 0], [6, 0, 0], [8, 0, 0], [3, 0, 1]];
    const pick = (id, or) => { const i = FINDS.findIndex(f => f.id === id); return i < 0 ? or : i; };
    const KA = pick("boot", 0), KB = pick("record", 1), KC = pick("teddy", 2);
    const K = [KA, KB, KB, KC, KA, KC];   // boot, record, record, teddy, boot, and a teddy on top
    const dnb = D.neighbours(P);
    let alive, selD, hintD, nudge, t = 0, step = 0;
    const xy = i => [P[i][0] * A.TW / 2 - P[i][2] * A.DX, P[i][1] * A.TH / 2 - P[i][2] * A.DEPTH];
    svg.setAttribute("viewBox", `-9 -9 ${5 * A.TW + 20} ${A.TH + 22}`);
    function draw() {
      let h = "";
      [0, 1, 2, 3, 4, 5].forEach(i => {
        if (!alive[i]) return;
        const [x, y] = xy(i), free = D.freeOf(dnb, alive, i);
        h += `<g class="tile${free ? "" : " blocked"}${selD.includes(i) ? " sel" : ""}${hintD.includes(i) ? " hint" : ""}${nudge === i ? " nudge" : ""}" transform="translate(${x},${y})"><g class="tf">${baseTile(K[i])}${OV}</g></g>`;
      });
      svg.innerHTML = h;
    }
    const steps = [
      () => { alive = P.map(() => true); selD = []; hintD = [0, 4, 5]; nudge = -1; cap.innerHTML = "A box is <b>free</b> when nothing sits on it and its <b>left or right</b> side is open."; return 2600; },
      () => { hintD = []; selD = [0]; cap.innerHTML = "Tap a free box…"; return 1300; },
      () => { selD = [0, 4]; cap.innerHTML = "…then its <b>match</b>."; return 700; },
      () => { alive[0] = alive[4] = false; selD = []; cap.innerHTML = "Off they go!"; return 1300; },
      () => { nudge = 1; cap.innerHTML = `This ${kindName(KB)} box can't move yet: another is <b>on top</b> of it.`; return 2400; },
      () => { nudge = -1; selD = [5, 3]; cap.innerHTML = `So take the two <b>${kindName(KC)}</b> boxes first.`; return 1100; },
      () => { alive[5] = alive[3] = false; selD = []; cap.innerHTML = `Now the ${kindName(KB)} boxes are free!`; return 1200; },
      () => { selD = [1, 2]; return 700; },
      () => { alive[1] = alive[2] = false; selD = []; cap.innerHTML = "Clear <b>every box</b> and the market lights up!"; return 2600; },
    ];
    function run() { const ms = steps[step](); draw(); step = (step + 1) % steps.length; t = setTimeout(run, ms); }
    return { start() { clearTimeout(t); step = 0; run(); }, stop() { clearTimeout(t); } };
  })();

  // ---------- start ----------
  document.querySelectorAll("[data-ic]").forEach(el => { el.outerHTML = A.icon(el.dataset.ic); });
  $("orn").innerHTML = A.ornament();
  HOUSE_CLOCK.mountSwitch($("settings").querySelector(".sheet"), $("settings").querySelector("[data-close]"));   // "Show the clock", one switch for the whole arcade
  renderLayouts();
  const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname), Q = new URLSearchParams(location.search);
  if (LOCAL && Q.has("layout") && LEVELS.includes(Q.get("layout"))) { S.layout = Q.get("layout"); S.game = null; S.seenHelp = true; renderLayouts(); }
  newGame(resumed(), S.game);
  if (!S.seenHelp) openModal("help", $("help").querySelector("[data-close]"));

  // test hooks, only when running on this computer
  if (LOCAL) {
    window.__tg = {
      get G() { return G; }, get S() { return S; }, hint: giveHint, redraw: renderAll, pos: () => pos, tap, win() { G.alive = pos.map(() => false); renderAll(); win(); }, stuck, shuffle,
      // play n correct moves using the solver
      autoplay(n = 999) { for (let k = 0; k < n && G.alive.includes(true) && !G.won; k++) { const r = D.solve(G.layout, G.kinds, G.alive, 30000); if (!r.ok) return r; tap(r.first[0]); tap(r.first[1]); } return "ok"; },
    };
    if (Q.has("play")) __tg.autoplay(+Q.get("play"));
    if (Q.has("rect")) setTimeout(() => { const r = board.getBoundingClientRect(); document.title = "RECT " + [r.left, r.top, r.right, r.bottom].map(Math.round).join(","); }, 300);
  }
})();
