/* Castles in the Sky (a Hashi bridges puzzle; the folder and saves keep the old name, Little Constellations):
   board drawing, input, timer, saving, and the win moment. */
(function () {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const STORE = 'hashi-bridges.v1';   // kept from the working name so saves carry over
  const $ = (id) => document.getElementById(id);
  const board = $('board');
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const DIFF_NAME = { easy: 'Easy', medium: 'Medium', hard: 'Hard' };

  /* ---------- saved data ---------- */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
  }
  const store = Object.assign({ size: 9, diff: 'easy', showGroup: false, sound: true, games: {}, best: {} }, loadStore());
  function saveStore() { try { localStorage.setItem(STORE, JSON.stringify(store)); } catch { /* full or blocked */ } }
  // a damaged save never stops the game: unknown settings go back to the defaults, and a saved puzzle
  // that can't be drawn is left out
  {
    const obj = (v) => v && typeof v === 'object' && !Array.isArray(v);
    if (![7, 9, 11, 13].includes(store.size)) store.size = 9;
    if (!DIFF_NAME[store.diff]) store.diff = 'easy';
    if (!obj(store.games)) store.games = {};
    if (!obj(store.best)) store.best = {};
    for (const k in store.best) if (!Number.isFinite(store.best[k])) delete store.best[k];
    const okPuzzle = (p) => obj(p) && Number.isInteger(p.w) && Number.isInteger(p.h) && Array.isArray(p.islands) &&
      p.islands.length > 0 && p.islands.every((it) => obj(it) && Number.isInteger(it.x) && Number.isInteger(it.y) && it.x >= 0 && it.y >= 0 && it.x < p.w && it.y < p.h);
    for (const k in store.games) {
      const sg = store.games[k];
      if (!obj(sg) || !okPuzzle(sg.puzzle)) { delete store.games[k]; continue; }
      if (!Array.isArray(sg.undo)) sg.undo = [];
      if (!Number.isFinite(sg.elapsed)) sg.elapsed = 0;
    }
    // the Star Chart gallery and its naming were retired (Jaime, 2026-12-26): their old saved data is dropped
    const old = 'chart' in store || 'suggestNames' in store;
    delete store.chart; delete store.suggestNames;
    if (old) saveStore();
  }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, counts, undo, elapsed, solved, seed, winId }
  let g = null;      // Hashi graph
  // the house clock (house-clock.js) counts the time: it pauses by itself while the tab is hidden or a card is
  // open, and the arcade's "Show the clock" switch can hide it. game.elapsed and the bests stay in milliseconds.
  const clock = HOUSE_CLOCK.make({ el: $('clock') });
  let focus = null;  // island for "show group"
  let geo = Theme.geometry();
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- timer ---------- */
  function fmt(ms) {
    const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60);
    const ss = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m % 60).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
  }
  const modalOpen = () => [...document.querySelectorAll('.modal')].some((m) => !m.hidden);
  function pauseTimer() { if (clock.running && game) { clock.stop(); if (!game.solved) game.elapsed = clock.sec * 1000; } }
  function resumeTimer() {
    if (!clock.running && game && !game.solved && document.visibilityState === 'visible' && !modalOpen()) clock.start(game.elapsed / 1000);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') resumeTimer(); else { pauseTimer(); persist(); }
  });
  window.addEventListener('pagehide', () => { pauseTimer(); persist(); });

  function persist() {
    if (!game) return;
    const t = clock.running && !game.solved ? clock.sec * 1000 : game.elapsed;
    store.games[game.key] = Object.assign({}, game, { elapsed: t });
    saveStore();
  }

  /* ---------- puzzle making ---------- */
  // Workers run on the web (http/https) and in the iPhone app (capacitor://). If one can't start (file://, or a
  // WebView that refuses it), it throws, fires 'error', or never says 'ready': then puzzles are made on the page
  // instead, a little slower but never stuck. No protocol check, so the app gets its worker too.
  let reqId = 0;
  const waiting = new Map();   // id -> make it on the page instead, if the worker dies first
  let worker = null;
  try { worker = new Worker('js/worker.js?v=20261229app'); } catch { worker = null; }
  if (worker) {
    const w = worker;
    let ready = false, dead = false;
    const die = () => {
      if (dead) return;
      dead = true; clearTimeout(t);
      try { w.terminate(); } catch {}
      worker = null;
      const jobs = [...waiting.values()]; waiting.clear(); jobs.forEach((f) => f());
    };
    const t = setTimeout(() => { if (!ready) die(); }, 10000);
    w.addEventListener('message', (e) => { if (e.data && e.data.ready) { ready = true; clearTimeout(t); } });
    w.addEventListener('error', die);
  }

  function makePuzzle(size, diff, seed) {
    return new Promise((resolve) => {
      const local = () => setTimeout(() => resolve(Hashi.generate(size, diff, seed)), 30);
      if (!worker) return local();
      const id = ++reqId, w = worker;
      const onMsg = (e) => {
        if (e.data.id !== id) return;
        w.removeEventListener('message', onMsg);
        waiting.delete(id);
        resolve(e.data.result);
      };
      waiting.set(id, () => { w.removeEventListener('message', onMsg); local(); });
      w.addEventListener('message', onMsg);
      w.postMessage({ id, size, difficulty: diff, seed });
    });
  }

  let loadingFor = null;
  let splitGroup = null, splitTimer = 0, wasSplit = false;   // see checkSplit()
  async function newGame() {
    splitGroup = null; wasSplit = false; clearTimeout(splitTimer);
    const key = keyOf(), size = store.size, diff = store.diff;
    const seed = (Math.random() * 2 ** 32) >>> 0;
    pauseTimer(); clock.reset(0); clock.best = null; $('group-note').textContent = '';
    loadingFor = key;
    $('loading').hidden = false;
    const r = await makePuzzle(size, diff, seed);
    if (loadingFor !== key || keyOf() !== key) return;   // settings changed meanwhile
    loadingFor = null;
    $('loading').hidden = true;
    startGame({ key, seed, puzzle: r.puzzle, counts: [], undo: [], elapsed: 0, solved: false });
  }

  function startGame(saved) {
    game = saved;
    g = Hashi.buildGraph(game.puzzle);
    if (!game.counts || game.counts.length !== g.edges.length) game.counts = new Array(g.edges.length).fill(0);
    focus = null;
    clock.reset((game.elapsed || 0) / 1000);
    $('win-modal').hidden = true;
    stopShow(); endShow(); Sfx.stopWin();
    buildBoard();
    render();
    if (game.solved) nightAt(true);
    updateBest();
    persist();
    resumeTimer();
  }

  function openCurrent() {
    syncPickers();
    const saved = store.games[keyOf()];
    loadingFor = null;
    if (saved && saved.puzzle) { $('loading').hidden = true; startGame(saved); }
    else newGame();
  }

  /* ---------- drawing ---------- */
  const el = (tag, attrs, parent) => {
    const n = document.createElementNS(SVG, tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  };
  let layers = {}, islandEls = [], bridgeEls = [];
  const cx = (i) => game.puzzle.islands[i].x + 0.5;
  const cy = (i) => game.puzzle.islands[i].y + 0.5;
  let VB = [0, 0, 1, 1], MODE = 'full';   // the board's viewBox and castle size (Theme.viewBox / modeFor)
  // (the page's sunset, mountains and clouds are drawn once by js/scene.js)
  function drawPageSky() {}

  // The board takes the height left once the header, hint line and buttons are in, so the
  // puzzle screen never scrolls (unless the board would be smaller than 300 px).
  function fitBoard() {
    const scr = $('play-screen'), wrap = $('board-wrap');
    if (scr.hidden) return;
    const cs = getComputedStyle($('app'));
    const other = scr.getBoundingClientRect().height - wrap.getBoundingClientRect().height +
      parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
    wrap.style.setProperty('--fit-h', Math.floor(document.documentElement.clientHeight - other) + 'px');
  }
  // Typhoon sits in the corner under the board, only when there is room for him there (never over the board)
  function placeBuddy() {
    const bud = $('buddy'), tools = document.querySelector('.tools');
    if (!bud || !tools) return;
    // first choice: on the cloud bank under the buttons; else in the gap between the board and the buttons
    const b = board.getBoundingClientRect(), t = tools.getBoundingClientRect();
    const below = innerHeight - t.bottom, gap = t.top - b.bottom;
    let h, top;
    if (below >= 74) { h = Math.min(96, below - 12); top = t.bottom + 6; }
    else if (gap >= 60) { h = Math.min(92, gap - 4); top = t.top - h - 2; }
    bud.hidden = !h;
    if (!h) return;
    bud.style.width = Math.round(h * 228 / 290) + 'px';
    bud.style.top = Math.round(top + scrollY) + 'px';
    bud.style.position = 'absolute';
  }
  fitBoard();
  addEventListener('resize', fitBoard);
  addEventListener('resize', placeBuddy);
  setTimeout(placeBuddy, 0);
  let skyTimer = 0;
  if (document.fonts) document.fonts.ready.then(() => { fitBoard(); placeBuddy(); });
  addEventListener('resize', () => { clearTimeout(skyTimer); skyTimer = setTimeout(drawPageSky, 150); });

  function buildBoard() {
    const { w, h, islands } = game.puzzle;
    MODE = Theme.modeFor(Math.max(w, h));
    VB = Theme.viewBox(w, h, MODE);
    board.innerHTML = '';
    board.setAttribute('viewBox', VB.map((v) => +v.toFixed(3)).join(' '));
    board.setAttribute('aria-label', `Puzzle board, ${w} by ${h}, ${islands.length} castles`);
    board.classList.remove('solved');
    layers = {
      bridges: el('g', { class: 'bridges' }, board),
      lanterns: el('g', { class: 'lanterns' }, board),
      preview: el('g', { class: 'preview' }, board),
      islands: el('g', { class: 'islands' }, board),
    };
    bridgeEls = g.edges.map(() => el('g', { class: 'bridge' }, layers.bridges));
    islandEls = islands.map((s, i) => el('g', { class: 'island', 'data-i': i }, layers.islands));
  }
  // each island's roof colour: pink, teal, lavender or yellow, mixed across the board
  const roofOf = (i) => { const s = game.puzzle.islands[i]; return (s.x * 3 + s.y * 5 + i) % 4; };
  function drawIslandEl(i, st) {
    const s = game.puzzle.islands[i], key = `${st.done ? 1 : 0}${st.over ? 1 : 0}${st.lit ? 1 : 0}`;
    const grp = islandEls[i];
    if (grp.dataset.k === key) return;
    grp.dataset.k = key;
    Theme.drawIsland(grp, s.x + 0.5, s.y + 0.5, s.n, { mode: MODE, roof: roofOf(i), ...st });
  }

  function drawLines(grp, e, count) {
    Theme.drawBridge(grp, cx(e.a), cy(e.a), cx(e.b), cy(e.b), count, MODE);
  }

  function islandSums() {
    const sums = new Array(game.puzzle.islands.length).fill(0);
    g.edges.forEach((e, k) => { sums[e.a] += game.counts[k]; sums[e.b] += game.counts[k]; });
    return sums;
  }

  function render() {
    const sums = islandSums();
    let inGroup = null;
    if (splitGroup && !game.solved) {
      inGroup = splitGroup;   // "so close": the stray little group lights up, the rest dims, for a moment
      $('group-note').textContent = '';
    } else if (store.showGroup && !game.solved && game.puzzle.islands.length) {
      const from = focus != null ? focus : largestGroupStart();
      inGroup = new Set(Hashi.groupOf(g, game.counts, from));
      HOUSE_STATUS.chip($('group-note'), [['Group', inGroup.size + '/' + game.puzzle.islands.length]]);
    } else $('group-note').textContent = '';

    g.edges.forEach((e, k) => {
      const grp = bridgeEls[k];
      const c = game.counts[k];
      if (grp.dataset.c !== String(c)) { drawLines(grp, e, c); grp.dataset.c = c; }
      grp.classList.toggle('in-group', !!inGroup && c > 0 && inGroup.has(e.a));
      grp.classList.toggle('dim', !!inGroup && c > 0 && !inGroup.has(e.a));
    });
    game.puzzle.islands.forEach((s, i) => {
      const cl = islandEls[i].classList;
      drawIslandEl(i, { done: sums[i] === s.n, over: sums[i] > s.n, lit: !!(game.solved && nightLit) });
      cl.toggle('done', sums[i] === s.n);
      cl.toggle('over', sums[i] > s.n);
      cl.toggle('dim', !!inGroup && !inGroup.has(i));
    });
    $('undo-btn').disabled = !game.undo.length || game.solved;
    $('restart-btn').disabled = game.solved || !game.counts.some(Boolean);
    $('group-btn').disabled = game.solved;
    $('hint-btn').disabled = game.solved;
    $('group-btn').setAttribute('aria-pressed', String(store.showGroup));
  }

  function largestGroupStart() {
    const n = game.puzzle.islands.length, seen = new Uint8Array(n);
    let best = 0, bestSize = 0;
    for (let i = 0; i < n; i++) {
      if (seen[i]) continue;
      const grp = Hashi.groupOf(g, game.counts, i);
      grp.forEach((j) => { seen[j] = 1; });
      if (grp.length > bestSize) { bestSize = grp.length; best = i; }
    }
    return best;
  }

  /* ---------- moves ---------- */
  function cycle(eid) {
    if (game.solved) return;
    const cur = game.counts[eid], next = (cur + 1) % 3;
    if (cur === 0) {
      const blockers = g.edges[eid].cross.filter((c) => game.counts[c] > 0);
      if (blockers.length) { flash(blockers); Sfx.boop(); return; }
    }
    game.undo.push(game.counts.slice());
    if (game.undo.length > 300) game.undo.shift();
    const before = islandSums();
    game.counts[eid] = next;
    afterMove();
    if (game.solved) return;            // the win has its own sounds
    const e = g.edges[eid], after = islandSums(), isl = game.puzzle.islands;
    const ends = [e.a, e.b];
    if (ends.some((i) => after[i] > isl[i].n && before[i] <= isl[i].n)) Sfx.boop();
    else {
      if (next === 0) Sfx.remove(); else if (next === 1) Sfx.line(); else Sfx.double();
      Sfx.buzz('select');
      if (ends.some((i) => after[i] === isl[i].n && before[i] !== isl[i].n)) Sfx.starDone();
    }
  }

  function flash(eids) {
    for (const k of eids) {
      const grp = bridgeEls[k];
      grp.classList.remove('flash'); void grp.getBBox(); grp.classList.add('flash');
      setTimeout(() => grp.classList.remove('flash'), 1000);
    }
  }

  function afterMove() {
    render();
    if (Hashi.checkCounts(g, game.counts)) win();
    else checkSplit();
    persist();
  }

  // Every star has its lines, none cross, but the lines make more than one group: Hashi wants a single
  // constellation, so the puzzle isn't done. Say so gently (never a mistake) and light the smaller group(s).
  function checkSplit() {
    const sums = islandSums();
    const full = game.puzzle.islands.every((s, i) => sums[i] === s.n)
      && !g.edges.some((e) => game.counts[e.id] > 0 && e.cross.some((c) => game.counts[c] > 0));
    const split = full && Hashi.connectedCount(g, game.counts, 0) < game.puzzle.islands.length;
    if (split && !wasSplit) {
      const main = new Set(Hashi.groupOf(g, game.counts, largestGroupStart()));
      splitGroup = new Set(game.puzzle.islands.map((s, i) => i).filter((i) => !main.has(i)));
      toast('So close! Join every castle into one kingdom.');
      Sfx.hint();
      clearTimeout(splitTimer);
      splitTimer = setTimeout(() => { splitGroup = null; if (game && !game.solved) render(); }, 2600);
      render();
    } else if (!split && splitGroup) { splitGroup = null; clearTimeout(splitTimer); render(); }
    wasSplit = split;
  }

  function undo() {
    if (!game.undo.length || game.solved) return;
    game.counts = game.undo.pop();
    Sfx.buzz('light');
    afterMove();
  }

  function restart() {
    if (game.solved || !game.counts.some(Boolean)) return;
    game.undo.push(game.counts.slice());
    game.counts = game.counts.map(() => 0);
    Sfx.buzz('light');
    afterMove();
  }

  /* ---------- hint ---------- */
  // One gentle step: a wrong line is put right first; otherwise the solver, starting from the
  // player's own lines, finds a line the rules force (falling back to the answer if it can't).
  // Steps next to the last star touched, or to the lines already drawn, are preferred.
  let toastTimer = 0;
  function toast(text) {
    const t = $('hint-toast');
    t.textContent = text; t.hidden = false;
    t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { t.hidden = true; t.classList.remove('show'); }, 2600);
  }
  function pulse(eid) {
    const e = g.edges[eid];
    for (const n of [bridgeEls[eid], islandEls[e.a], islandEls[e.b]]) {
      n.classList.remove('hinted'); void n.getBBox(); n.classList.add('hinted');
    }
    setTimeout(() => [bridgeEls[eid], islandEls[e.a], islandEls[e.b]].forEach((n) => n.classList.remove('hinted')), 2600);
  }
  function hint() {
    if (!game || game.solved || drag || !$('loading').hidden) return;
    const h = Hashi.hint(g, game.counts);
    if (!h) return;
    let list = h.fix.length ? h.fix : h.forced;
    if (!list.length) list = g.edges.map((e, k) => k).filter((k) => h.answer[k] > game.counts[k]);
    if (!list.length) return;
    const sums = islandSums();
    const score = (k) => {
      const e = g.edges[k];
      if (focus != null && (e.a === focus || e.b === focus)) return 0;
      return sums[e.a] || sums[e.b] ? 1 : 2;
    };
    const eid = list.reduce((b, k) => (score(k) < score(b) ? k : b), list[0]);
    const fixing = h.fix.length > 0;
    game.undo.push(game.counts.slice());
    if (game.undo.length > 300) game.undo.shift();
    game.counts[eid] = fixing ? h.answer[eid] : game.counts[eid] + 1;
    game.hints = (game.hints || 0) + 1;
    focus = g.edges[eid].a;
    afterMove();
    pulse(eid);
    if (game.solved) return;            // the win has its own sounds
    Sfx.hint();
    toast(fixing ? (game.counts[eid] ? 'Those two need just one bridge.' : 'That bridge didn\'t belong.')
      : 'This bridge has to be there.');
  }

  /* ---------- the win: the kingdom at nightfall ----------
     One continuous build to one finale (wins.md), about 7 s, tap to skip after the house 1.2 s grace:
     0 s     every flag is up and the windows glow; the sunset deepens (the sun sinks, the sky warms to rose)
     1.6 s   dusk: every window glows brighter, and lanterns light along the bridges, spreading out from the last
             bridge placed
     3.6 s   night: the size and difficulty pickers step aside and stars come out over the kingdom; then this
             puzzle's own map draws itself in the sky above the board as a constellation (a nod to Little
             Constellations, the game's old name)
     7 s     the card. Reduced motion: straight to the night, the card soon after. */
  let show = null;                                         // { timers, skip, chip } while the win show runs
  let nightLit = false;                                    // the windows' night glow (a solved board)
  const SHOW = { deep: 150, dusk: 1600, lamps: 1700, lampsFor: 1800, night: 3600, stars: 3900, lines: 4500, linesFor: 1700, card: 7000 };

  // the order bridges light in: spreading out (breadth first) from the last island touched
  function bridgeOrder() {
    const start = focus != null ? focus : 0;
    const order = [], seenE = new Set(), seenI = new Set([start]), queue = [start];
    while (queue.length) {
      const u = queue.shift();
      for (const eid of g.adj[u]) {
        if (!game.counts[eid] || seenE.has(eid)) continue;
        seenE.add(eid); order.push(eid);
        const e = g.edges[eid], v = e.a === u ? e.b : e.a;
        if (!seenI.has(v)) { seenI.add(v); queue.push(v); }
      }
    }
    return order;
  }
  // every bridge's lanterns (all dark until switched on), in lighting order
  function hangLanterns(order) {
    layers.lanterns.innerHTML = '';
    return order.map((eid) => {
      const e = g.edges[eid], grp = el('g', { class: 'lamps' }, layers.lanterns);
      grp.innerHTML = Theme.lanterns(cx(e.a), cy(e.a), cx(e.b), cy(e.b), game.counts[eid], MODE);
      return grp;
    });
  }
  function lightWindows() { nightLit = true; board.classList.add('solved'); render(); }

  // the constellation: this puzzle's islands as stars and its bridges as lines, in the sky band between the
  // title plate and the board (where the pickers were)
  function constellation() {
    endConst();
    const p = game.puzzle, plate = document.querySelector('.hf-plate'), b = board.getBoundingClientRect();
    const top = (plate ? plate.getBoundingClientRect().bottom : 0) + 10, bottom = b.top - 6;
    const bandH = bottom - top;
    if (bandH < 60) return null;
    const k = Math.min(bandH / p.h, (innerWidth - 60) / p.w, 30), ox = innerWidth / 2 - (p.w * k) / 2, oy = top + (bandH - p.h * k) / 2;
    const X = (i) => +(ox + (p.islands[i].x + 0.5) * k).toFixed(1), Y = (i) => +(oy + (p.islands[i].y + 0.5) * k).toFixed(1);
    const svg = document.createElementNS(SVG, 'svg');
    svg.setAttribute('class', 'cs-const'); svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', `0 0 ${innerWidth} ${innerHeight}`);
    let s = '';
    g.edges.forEach((e, eid) => {
      const c = game.counts[eid]; if (!c) return;
      const len = Math.hypot(X(e.b) - X(e.a), Y(e.b) - Y(e.a)).toFixed(1), w = c === 2 ? 2.6 : 1.6;
      s += `<path class="ln" d="M${X(e.a)},${Y(e.a)} L${X(e.b)},${Y(e.b)}" stroke="#ffe9a6" stroke-width="${w + 4}" stroke-opacity=".18" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}"/>` +
        `<path class="ln" d="M${X(e.a)},${Y(e.a)} L${X(e.b)},${Y(e.b)}" stroke="#ffe9a6" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}"/>`;
    });
    const rr = Math.max(3.5, Math.min(6, k * 0.3));
    p.islands.forEach((it, i) => { s += `<g class="st">${CASTLES.spark(X(i), Y(i), rr, '#fff3c4')}</g>`; });
    svg.innerHTML = s;
    document.body.appendChild(svg);
    return svg;
  }
  function endConst() { document.querySelectorAll('.cs-const').forEach((n) => n.remove()); }
  // back to the plain sunset (a new puzzle, or a skip's clean-up of the show's own layers)
  function endShow() {
    nightLit = false;
    if (layers.lanterns) layers.lanterns.innerHTML = '';
    endConst();
    document.body.classList.remove('cs-show');
    if (window.CastleScene) CastleScene.phase('');
  }
  // the finished night, all at once (a skip, reduced motion, or a solved puzzle opened again)
  function nightAt(quiet) {
    CastleScene.phase('night');
    lightWindows();
    hangLanterns(bridgeOrder()).forEach((grp) => grp.querySelectorAll('.lantern').forEach((l) => l.classList.add('on')));
    if (quiet) return;
    const c = constellation();
    if (c) { c.querySelectorAll('.st').forEach((n) => n.classList.add('on')); c.querySelectorAll('.ln').forEach((n) => { n.style.transition = 'none'; n.style.strokeDashoffset = '0'; }); }
  }

  function stopShow() {
    if (!show) return;
    show.timers.forEach(clearTimeout);
    if (show.chip) show.chip.remove();
    document.removeEventListener('pointerdown', show.skip, true);
    document.removeEventListener('keydown', show.skip, true);
    show = null;
  }
  // a click that follows the skipping tap must not land on the card
  function swallowNextClick() {
    const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); document.removeEventListener('click', eat, true); };
    document.addEventListener('click', eat, true);   // after sound.js's own unlock listener, which still runs
    setTimeout(() => document.removeEventListener('click', eat, true), 600);
  }

  function win() {
    pauseTimer();
    game.elapsed = Math.max(1, clock.sec) * 1000;   // whole seconds, so the clock and the win card agree
    clock.reset(game.elapsed / 1000);
    game.solved = true;
    const t = game.elapsed;
    const prev = store.best[game.key];
    const isBest = !prev || t < prev;
    if (isBest) store.best[game.key] = t;
    if (isBest) clock.won(t / 1000); clock.best = store.best[game.key] / 1000;   // the chip's BEST after a win (a new one also goes to the friends' letters)

    // what the win card shows (and which win its show belongs to)
    const entry = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      date: Date.now(), ms: Math.round(t), puzzle: game.puzzle, counts: game.counts.slice(), hints: game.hints || 0,
    };
    game.winId = entry.id;
    persist();

    render();
    stopShow(); endShow(); Sfx.stopWin();
    const anim = !reduceMotion();
    Sfx.win();   // "Nightfall over the kingdom" (js/winsound.js)

    updateBest();
    fillWinCard(entry, prev || null);
    const toCard = () => {
      stopShow();
      if (game.winId !== entry.id) return;
      document.body.classList.remove('cs-show');   // the pickers come back with the card
      document.querySelectorAll('.cs-const').forEach((n) => n.classList.add('gone'));
      showWinCard(); Sfx.chime(); Sfx.buzz('success');   // success: the very end of the win show
    };
    if (!anim) { nightAt(false); setTimeout(toCard, 900); return; }
    const timers = [], at = (ms, fn) => timers.push(setTimeout(fn, ms));
    // the house 1.2 s grace first (the bridge that finished it never skips the show), then the "Tap to skip" chip
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement('div'); chip.className = 'skip-chip'; chip.textContent = 'Tap to skip'; chip.hidden = true;
    document.body.appendChild(chip);
    at(GRACE, () => { chip.hidden = false; });
    const skip = (ev) => {
      if (ev.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(ev.key)) return;
      if (performance.now() - t0 < GRACE) return;
      ev.preventDefault(); ev.stopPropagation();
      show.timers.forEach(clearTimeout);
      nightAt(false); Sfx.stopWin();   // the card's chime comes next: no clash
      if (ev.type === 'pointerdown' || ev.key === ' ' || ev.key === 'Enter') swallowNextClick();
      toCard();
    };
    show = { timers, skip, chip };
    document.addEventListener('pointerdown', skip, true);   // added after sound.js's listeners, so they still run first
    document.addEventListener('keydown', skip, true);

    const order = bridgeOrder();
    at(SHOW.deep, () => CastleScene.phase('deep'));
    at(SHOW.dusk, () => { CastleScene.phase('dusk'); lightWindows(); });
    at(SHOW.lamps, () => {
      const groups = hangLanterns(order), step = SHOW.lampsFor / Math.max(1, groups.length);
      groups.forEach((grp, k) => at(Math.round(k * step), () => grp.querySelectorAll('.lantern').forEach((l) => l.classList.add('on'))));
    });
    at(SHOW.night, () => { CastleScene.phase('night'); document.body.classList.add('cs-show'); });
    at(SHOW.stars, () => {
      const c = constellation(); if (!c) return;
      const st = [...c.querySelectorAll('.st')], ln = [...c.querySelectorAll('.ln')];
      const sStep = (SHOW.lines - SHOW.stars) / Math.max(1, st.length);
      st.forEach((n, k) => at(Math.round(k * sStep), () => n.classList.add('on')));
      const lStep = SHOW.linesFor / Math.max(1, ln.length / 2);
      for (let k = 0; k < ln.length; k += 2) at(SHOW.lines - SHOW.stars + Math.round((k / 2) * lStep), () => { ln[k].style.strokeDashoffset = '0'; ln[k + 1].style.strokeDashoffset = '0'; });
    });
    at(SHOW.card, toCard);
  }

  // The win card. Only its own buttons close it (never a click outside).
  function fillWinCard(entry, prevBest) {   // prevBest: this board size + difficulty's best (ms) before this win
    const n = entry.hints || 0;
    $('win-time').textContent = `Time: ${fmt(entry.ms)}` + (n ? ` · ${n} ${n === 1 ? 'hint' : 'hints'}` : '');
    HOUSE_CLOCK.bestLine($('win-best'), entry.ms / 1000, prevBest ? prevBest / 1000 : null);   // the house "New best time!" line, only on a real new best
    $('win-thumb').innerHTML = thumbSVG(entry);
  }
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
  const winOverBoard = () => cardOverBoard($('win-modal').querySelector('.win-card'), $('board'));
  addEventListener("resize", winOverBoard);

  let cardAt = 0;
  function showWinCard() { $('win-modal').hidden = false; cardAt = performance.now(); winOverBoard(); $('win-new-btn').focus(); }
  function closeWinCard() { $('win-modal').hidden = true; }
  function updateBest() {
    const b = store.best[keyOf()];
    clock.best = b ? b / 1000 : null;
  }

  /* ---------- input ---------- */
  function toCell(ev) {
    const r = board.getBoundingClientRect();
    const { w, h } = game.puzzle;
    void w; void h;
    return { x: (ev.clientX - r.left) / r.width * VB[2] + VB[0], y: (ev.clientY - r.top) / r.height * VB[3] + VB[1] };
  }
  function nearestIsland(p, maxD) {
    let best = -1, bd = maxD;
    game.puzzle.islands.forEach((s, i) => {
      const d = Math.hypot(s.x + 0.5 - p.x, s.y + 0.5 - p.y);
      if (d < bd) { bd = d; best = i; }
    });
    return best;
  }
  function segDist(p, e) {
    const x1 = cx(e.a), y1 = cy(e.a), x2 = cx(e.b), y2 = cy(e.b);
    if (e.horiz) {
      const x = Math.max(Math.min(p.x, Math.max(x1, x2)), Math.min(x1, x2));
      return Math.hypot(p.x - x, p.y - y1);
    }
    const y = Math.max(Math.min(p.y, Math.max(y1, y2)), Math.min(y1, y2));
    return Math.hypot(p.x - x1, p.y - y);
  }
  function nearestBridge(p, maxD) {
    let best = -1, bd = maxD;
    g.edges.forEach((e, k) => {
      if (!game.counts[k]) return;
      const d = segDist(p, e);
      if (d < bd) { bd = d; best = k; }
    });
    return best;
  }

  const ISLAND_GRAB = 0.66;    // cells: how far from a star's centre a press still grabs it
  const DRAG_START = 0.42;     // cells: how far to drag before a neighbour is picked
  const BRIDGE_TAP = 0.42;     // cells: how close to a line a tap must be
  let drag = null;

  function clearPreview() {
    layers.preview.innerHTML = '';
    layers.preview.classList.remove('remove');
    islandEls.forEach((n) => n.classList.remove('active'));
  }

  function showPreview(from, eid) {
    clearPreview();
    islandEls[from].classList.add('active');
    if (eid < 0) return;
    const e = g.edges[eid];
    const other = e.a === from ? e.b : e.a;
    islandEls[other].classList.add('active');
    const next = (game.counts[eid] + 1) % 3;
    layers.preview.classList.toggle('remove', next === 0);
    drawLines(layers.preview, e, next === 0 ? game.counts[eid] : next);
  }

  board.addEventListener('pointerdown', (ev) => {
    // a drag we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (drag && (ev.pointerId === drag.id || (ev.pointerType !== 'mouse' && ev.isPrimary))) dropStale();
    if (!game || game.solved || drag || !$('loading').hidden) return;
    if (ev.button !== undefined && ev.button > 0) return;
    const p = toCell(ev);
    const isl = nearestIsland(p, ISLAND_GRAB);
    const br = nearestBridge(p, BRIDGE_TAP);
    if (isl < 0 && br < 0) return;
    ev.preventDefault();
    board.setPointerCapture(ev.pointerId);
    drag = { id: ev.pointerId, from: isl, bridge: br, start: p, eid: -1, dir: -1, moved: false };
    if (isl >= 0) showPreview(isl, -1);
  });

  board.addEventListener('pointermove', (ev) => {
    if (!drag || ev.pointerId !== drag.id) return;
    const p = toCell(ev);
    if (Math.hypot(p.x - drag.start.x, p.y - drag.start.y) > 0.3) drag.moved = true;
    if (drag.from < 0) return;
    const s = game.puzzle.islands[drag.from];
    const vx = p.x - (s.x + 0.5), vy = p.y - (s.y + 0.5);
    let dir = -1;
    if (Math.hypot(vx, vy) >= DRAG_START) {
      const ax = Math.abs(vx), ay = Math.abs(vy);
      // keep the current direction near the diagonal so it doesn't flicker
      const horiz = drag.dir === 0 || drag.dir === 2 ? ax * 1.3 >= ay : drag.dir === 1 || drag.dir === 3 ? ax > ay * 1.3 : ax >= ay;
      dir = horiz ? (vx > 0 ? 0 : 2) : (vy > 0 ? 1 : 3);
    }
    drag.dir = dir;
    const eid = dir < 0 ? -1 : g.dirEdge[drag.from][dir];
    if (eid !== drag.eid) { drag.eid = eid; showPreview(drag.from, eid); }
  });

  function endDrag(ev, cancelled) {
    if (!drag || ev.pointerId !== drag.id) return;
    const d = drag; drag = null;
    clearPreview();
    if (cancelled) return;
    if (d.from >= 0 && d.eid >= 0) { focus = d.from; cycle(d.eid); return; }
    if (d.moved) return;
    // a tap
    const p = toCell(ev);
    const s = d.from >= 0 ? game.puzzle.islands[d.from] : null;
    const onIsland = s && Math.hypot(s.x + 0.5 - p.x, s.y + 0.5 - p.y) <= geo.islandInner + 0.08;
    if (d.bridge >= 0 && !onIsland) { cycle(d.bridge); return; }
    if (d.from >= 0) { focus = d.from; render(); }
  }
  board.addEventListener('pointerup', (ev) => endDrag(ev, false));
  board.addEventListener('pointercancel', (ev) => endDrag(ev, true));
  function dropStale() { if (drag) endDrag({ pointerId: drag.id }, true); }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the drag stayed "held", so the
  // board stopped answering. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener('touchend', (e) => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener('touchcancel', (e) => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) dropStale(); });
  window.addEventListener('pagehide', () => dropStale());
  window.addEventListener('blur', () => dropStale());
  board.addEventListener('contextmenu', (ev) => ev.preventDefault());

  /* ---------- the win card's little picture ---------- */
  function thumbSVG(entry) {
    const p = entry.puzzle, pad = 0.6;
    const gr = Hashi.buildGraph(p);
    let s = `<svg viewBox="${-pad} ${-pad} ${p.w + 2 * pad} ${p.h + 2 * pad}" aria-hidden="true">`;
    const rng = Hashi.mulberry32(entry.date & 0xffffffff);
    for (let k = 0; k < p.w * p.h * 0.4; k++) {
      s += `<circle cx="${(rng() * (p.w + 1) - 0.5).toFixed(2)}" cy="${(rng() * (p.h + 1) - 0.5).toFixed(2)}" r="${(0.04 + rng() * 0.06).toFixed(3)}" fill="#fff6d8" opacity="${(0.2 + rng() * 0.4).toFixed(2)}"/>`;
    }
    gr.edges.forEach((e, k) => {
      const c = entry.counts[k];
      if (!c) return;
      const a = p.islands[e.a], b = p.islands[e.b];
      const line = (cls, w, o = 0) => `<line class="${cls}" x1="${a.x + 0.5 + (e.horiz ? 0 : o)}" y1="${a.y + 0.5 + (e.horiz ? o : 0)}" x2="${b.x + 0.5 + (e.horiz ? 0 : o)}" y2="${b.y + 0.5 + (e.horiz ? o : 0)}" stroke-width="${w}"/>`;
      s += line('thumb-glow', c === 1 ? 0.4 : 0.6);
      s += c === 1 ? line('thumb-line', 0.12) : line('thumb-line', 0.1, -0.14) + line('thumb-line', 0.1, 0.14);
    });
    p.islands.forEach((it) => {
      s += `<path class="thumb-star" d="${Theme.starPath(it.x + 0.5, it.y + 0.52, 0.42, 0.24)}" stroke-width="0.08"/>`;
    });
    return s + '</svg>';
  }

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $('confirm-text').textContent = text;
    $('confirm-modal').hidden = false;
    $('confirm-yes').onclick = () => { $('confirm-modal').hidden = true; yes(); };
    $('confirm-no').onclick = () => { $('confirm-modal').hidden = true; resumeTimer(); };
    pauseTimer();
    $('confirm-no').focus();
  }
  const inProgress = () => game && !game.solved && game.counts.some(Boolean);

  $('undo-btn').onclick = undo;
  $('restart-btn').onclick = restart;
  $('hint-btn').onclick = hint;
  function syncSound() {
    Sfx.setEnabled(store.sound);
    $('sound-btn').setAttribute('aria-pressed', String(store.sound));
    $('sound-btn').setAttribute('aria-label', store.sound ? 'Sound on' : 'Sound off');
    $('sound-btn').title = store.sound ? 'Sound on' : 'Sound off';
  }
  $('sound-btn').onclick = () => { store.sound = !store.sound; saveStore(); syncSound(); if (store.sound) Sfx.line(); };
  syncSound();
  $('group-btn').onclick = () => { store.showGroup = !store.showGroup; saveStore(); render(); };
  $('new-btn').onclick = () => {
    if (inProgress()) ask('Start a new puzzle? This one will be lost.', () => { delete store.games[keyOf()]; newGame(); });
    else newGame();
  };
  $('win-new-btn').onclick = () => { closeWinCard(); newGame(); };
  $('admire-btn').onclick = closeWinCard;
  // a tap around the card (on the dimmed backdrop) closes it, the same as Admire it (wins.md); a tap on the card does
  // nothing, and a tap in the card's first moment is ignored, so the tap that skipped the show never closes it
  $('win-modal').addEventListener('click', (e) => { if (e.target === $('win-modal') && performance.now() - cardAt >= 400) $('admire-btn').click(); });
  function openHow() { pauseTimer(); $('how-modal').hidden = false; $('how-modal').querySelector('.card').scrollTop = 0; $('how-close').focus({ preventScroll: true }); }
  function closeHow() { $('how-modal').hidden = true; resumeTimer(); }
  $('how-btn').onclick = openHow;
  HOUSE_CLOCK.mountSwitch($('how-close').parentNode, $('how-close'));   // "Show the clock", one switch for the whole arcade
  // A tap anywhere on the how-to, its Got it button, the card or around it, closes it (one handler, so the
  // timer resumes once). The win and confirm cards stay open until one of their buttons is pressed.
  $('how-modal').addEventListener('click', closeHow);
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (!$('confirm-modal').hidden) $('confirm-no').click();
      else if (!$('win-modal').hidden) closeWinCard();
      else if (!$('how-modal').hidden) closeHow();
    }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z' && ev.target.tagName !== 'INPUT') { ev.preventDefault(); undo(); }
  });

  function syncPickers() {
    document.querySelectorAll('#size-seg button').forEach((b) => b.setAttribute('aria-checked', String(+b.dataset.size === store.size)));
    document.querySelectorAll('#diff-seg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.diff === store.diff)));
  }
  function switchTo(change) {
    pauseTimer(); persist();
    Object.assign(store, change); saveStore();
    openCurrent();
  }
  document.querySelectorAll('#size-seg button').forEach((b) => { b.onclick = () => switchTo({ size: +b.dataset.size }); });
  document.querySelectorAll('#diff-seg button').forEach((b) => { b.onclick = () => switchTo({ diff: b.dataset.diff }); });

  Theme.onChange = () => { if (!game) return; geo = Theme.geometry(); buildBoard(); render(); if (game.solved) nightAt(true); };

  $('mascot').innerHTML = Theme.ornament();
  $('win-mascot').innerHTML = Theme.friend();
  $('buddy').innerHTML = Typhoon.svg('idle');

  // fonts change text metrics; redraw once they're in
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (game) Theme.onChange(); });

  openCurrent();
  if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }

  // for testing in the console
  window.HashiApp = { get game() { return game; }, get graph() { return g; }, cycle, hint, undo, store };
  // the smoke robot's forced win (tools/smoke/hooks.json): every line from the answer, then the usual win
  window.__stars = {
    solveIt() {
      if (!game || game.solved || !$('loading').hidden) return 0;
      const h = Hashi.hint(g, game.counts);
      if (!h || !h.answer) return 0;
      h.answer.forEach((c, k) => { game.counts[k] = c; });
      afterMove();
      return game.solved ? 1 : 0;
    },
  };
})();
// the house soft tap for buttons that make no sound of their own (house-kit.js)
if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => Sfx.tap());
