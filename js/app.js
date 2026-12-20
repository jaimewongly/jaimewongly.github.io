/* Hashi Bridges: board drawing, input, timer and saving. */
(function () {
  'use strict';
  const SVG = 'http://www.w3.org/2000/svg';
  const STORE = 'hashi-bridges.v1';
  const $ = (id) => document.getElementById(id);
  const board = $('board');

  /* ---------- saved data ---------- */
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch { return {}; }
  }
  const store = Object.assign({ size: 9, diff: 'easy', showGroup: false, games: {}, best: {} }, loadStore());
  function saveStore() { try { localStorage.setItem(STORE, JSON.stringify(store)); } catch { /* full or blocked */ } }

  /* ---------- game state ---------- */
  let game = null;   // { key, puzzle, counts, undo, elapsed, solved, seed }
  let g = null;      // Hashi graph
  let runStart = null;
  let focus = null;  // island for "show group"
  let geo = Theme.geometry();
  const keyOf = () => `${store.size}-${store.diff}`;

  /* ---------- timer ---------- */
  function elapsed() { return game ? game.elapsed + (runStart ? performance.now() - runStart : 0) : 0; }
  function fmt(ms) {
    const s = Math.floor(ms / 1000), m = Math.floor(s / 60), h = Math.floor(m / 60);
    const ss = String(s % 60).padStart(2, '0');
    return h ? `${h}:${String(m % 60).padStart(2, '0')}:${ss}` : `${m}:${ss}`;
  }
  function pauseTimer() { if (runStart && game) { game.elapsed += performance.now() - runStart; runStart = null; } }
  function resumeTimer() {
    if (!runStart && game && !game.solved && document.visibilityState === 'visible' && $('win-modal').hidden && $('how-modal').hidden) runStart = performance.now();
  }
  let shown = '';
  setInterval(() => { const t = fmt(elapsed()); if (t !== shown) { shown = t; $('timer').textContent = t; } }, 250);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') resumeTimer(); else { pauseTimer(); persist(); }
  });
  window.addEventListener('pagehide', () => { pauseTimer(); persist(); });

  function persist() {
    if (!game) return;
    const t = game.elapsed + (runStart ? performance.now() - runStart : 0);
    store.games[game.key] = Object.assign({}, game, { elapsed: t });
    saveStore();
  }

  /* ---------- puzzle making ---------- */
  let worker = null, reqId = 0;
  try { if (location.protocol.startsWith('http')) worker = new Worker('js/worker.js'); } catch { worker = null; }

  function makePuzzle(size, diff, seed) {
    return new Promise((resolve) => {
      if (worker) {
        const id = ++reqId;
        const onMsg = (e) => {
          if (e.data.id !== id) return;
          worker.removeEventListener('message', onMsg);
          resolve(e.data.result);
        };
        worker.addEventListener('message', onMsg);
        worker.postMessage({ id, size, difficulty: diff, seed });
      } else {
        setTimeout(() => resolve(Hashi.generate(size, diff, seed)), 30);
      }
    });
  }

  let loadingFor = null;
  async function newGame() {
    const key = keyOf(), size = store.size, diff = store.diff;
    const seed = (Math.random() * 2 ** 32) >>> 0;
    pauseTimer();
    loadingFor = key;
    $('loading').hidden = false;
    const r = await makePuzzle(size, diff, seed);
    if (loadingFor !== key || keyOf() !== key) return;   // settings changed meanwhile
    loadingFor = null;
    $('loading').hidden = true;
    startGame({ key, seed, puzzle: r.puzzle, counts: [],undo: [], elapsed: 0, solved: false });
  }

  function startGame(saved) {
    game = saved;
    g = Hashi.buildGraph(game.puzzle);
    if (!game.counts || game.counts.length !== g.edges.length) game.counts = new Array(g.edges.length).fill(0);
    focus = null;
    runStart = null;
    $('win-modal').hidden = true;
    buildBoard();
    render();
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

  function buildBoard() {
    const { w, h, islands } = game.puzzle;
    board.innerHTML = '';
    const pad = 0.18;
    board.setAttribute('viewBox', `${-pad} ${-pad} ${w + 2 * pad} ${h + 2 * pad}`);
    board.dataset.pad = pad;
    board.setAttribute('aria-label', `Puzzle board, ${w} by ${h}, ${islands.length} islands`);
    board.classList.remove('solved');
    layers = {
      dots: el('g', { class: 'dots' }, board),
      bridges: el('g', { class: 'bridges' }, board),
      preview: el('g', { class: 'preview' }, board),
      islands: el('g', { class: 'islands' }, board),
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (g.at[y * w + x] < 0) el('circle', { class: 'dot', cx: x + 0.5, cy: y + 0.5, r: geo.dotR }, layers.dots);
    }
    bridgeEls = g.edges.map(() => el('g', { class: 'bridge' }, layers.bridges));
    islandEls = islands.map((s, i) => {
      const grp = el('g', { class: 'island', 'data-i': i }, layers.islands);
      Theme.drawIsland(grp, s.x + 0.5, s.y + 0.5, s.n, geo);
      return grp;
    });
  }

  function drawLines(grp, e, count) {
    grp.innerHTML = '';
    if (!count) return;
    const x1 = cx(e.a), y1 = cy(e.a), x2 = cx(e.b), y2 = cy(e.b);
    const offs = count === 1 ? [0] : [-geo.bridgeGap / 2, geo.bridgeGap / 2];
    for (const o of offs) {
      el('line', {
        x1: e.horiz ? x1 : x1 + o, x2: e.horiz ? x2 : x2 + o,
        y1: e.horiz ? y1 + o : y1, y2: e.horiz ? y2 + o : y2,
        'stroke-width': geo.bridgeW,
      }, grp);
    }
  }

  function islandSums() {
    const sums = new Array(game.puzzle.islands.length).fill(0);
    g.edges.forEach((e, k) => { sums[e.a] += game.counts[k]; sums[e.b] += game.counts[k]; });
    return sums;
  }

  function render() {
    const sums = islandSums();
    let inGroup = null;
    if (store.showGroup && game.puzzle.islands.length) {
      const from = focus != null ? focus : largestGroupStart();
      inGroup = new Set(Hashi.groupOf(g, game.counts, from));
      $('group-note').textContent = `Group: ${inGroup.size} of ${game.puzzle.islands.length}`;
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
      cl.toggle('done', sums[i] === s.n);
      cl.toggle('over', sums[i] > s.n);
      cl.toggle('dim', !!inGroup && !inGroup.has(i));
    });
    $('undo-btn').disabled = !game.undo.length || game.solved;
    $('restart-btn').disabled = game.solved || !game.counts.some(Boolean);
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
      if (blockers.length) { flash(blockers); return; }
    }
    game.undo.push(game.counts.slice());
    if (game.undo.length > 300) game.undo.shift();
    game.counts[eid] = next;
    afterMove();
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
    persist();
  }

  function undo() {
    if (!game.undo.length || game.solved) return;
    game.counts = game.undo.pop();
    afterMove();
  }

  function restart() {
    if (game.solved || !game.counts.some(Boolean)) return;
    game.undo.push(game.counts.slice());
    game.counts = game.counts.map(() => 0);
    afterMove();
  }

  /* ---------- win (placeholder) ---------- */
  function win() {
    pauseTimer();
    game.solved = true;
    const t = game.elapsed;
    const prev = store.best[game.key];
    const isBest = !prev || t < prev;
    if (isBest) store.best[game.key] = t;
    saveStore();
    board.classList.add('solved');
    $('win-time').textContent = `Time: ${fmt(t)}`;
    $('win-best').textContent = isBest ? (prev ? 'A new best time!' : `Your first ${game.puzzle.w}×${game.puzzle.h} ${store.diff} solve!`) : `Best: ${fmt(prev)}`;
    updateBest();
    render();
    setTimeout(() => { $('win-modal').hidden = false; $('win-new-btn').focus(); }, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 600);
  }

  function updateBest() {
    const b = store.best[keyOf()];
    $('best').textContent = b ? `Best ${fmt(b)}` : '';
  }

  /* ---------- input ---------- */
  // Board coordinates in cells.
  function toCell(ev) {
    const r = board.getBoundingClientRect(), pad = +board.dataset.pad || 0;
    const { w, h } = game.puzzle;
    return { x: (ev.clientX - r.left) / r.width * (w + 2 * pad) - pad, y: (ev.clientY - r.top) / r.height * (h + 2 * pad) - pad };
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

  const ISLAND_GRAB = 0.62;    // cells: how far from an island's centre a press still grabs it
  const DRAG_START = 0.42;     // cells: how far to drag before a neighbour is picked
  const BRIDGE_TAP = 0.42;     // cells: how close to a bridge a tap must be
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
    layers.preview.querySelectorAll('line').forEach((l) => l.setAttribute('stroke-width', geo.bridgeW * 1.6));
  }

  board.addEventListener('pointerdown', (ev) => {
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
    const onIsland = s && Math.hypot(s.x + 0.5 - p.x, s.y + 0.5 - p.y) <= geo.islandR + 0.04;
    if (d.bridge >= 0 && !onIsland) { cycle(d.bridge); return; }
    if (d.from >= 0) { focus = d.from; render(); }
  }
  board.addEventListener('pointerup', (ev) => endDrag(ev, false));
  board.addEventListener('pointercancel', (ev) => endDrag(ev, true));
  board.addEventListener('contextmenu', (ev) => ev.preventDefault());

  /* ---------- buttons ---------- */
  function ask(text, yes) {
    $('confirm-text').textContent = text;
    $('confirm-modal').hidden = false;
    $('confirm-yes').onclick = () => { $('confirm-modal').hidden = true; yes(); };
    $('confirm-no').onclick = () => { $('confirm-modal').hidden = true; };
    $('confirm-no').focus();
  }
  const inProgress = () => game && !game.solved && game.counts.some(Boolean);

  $('undo-btn').onclick = undo;
  $('restart-btn').onclick = restart;
  $('group-btn').onclick = () => { store.showGroup = !store.showGroup; saveStore(); render(); };
  $('new-btn').onclick = () => {
    if (inProgress()) ask('Start a new puzzle? This one will be lost.', () => { delete store.games[keyOf()]; newGame(); });
    else newGame();
  };
  $('win-new-btn').onclick = () => { $('win-modal').hidden = true; newGame(); };
  $('admire-btn').onclick = () => { $('win-modal').hidden = true; };
  function openHow() { pauseTimer(); $('how-modal').hidden = false; $('how-close').focus(); }
  function closeHow() { $('how-modal').hidden = true; resumeTimer(); }
  $('how-btn').onclick = openHow;
  $('how-close').onclick = closeHow;
  document.querySelectorAll('.modal').forEach((m) => m.addEventListener('click', (ev) => {
    if (ev.target === m && m.id !== 'confirm-modal') { m.hidden = true; resumeTimer(); }
  }));
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { document.querySelectorAll('.modal').forEach((m) => { m.hidden = true; }); resumeTimer(); }
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); undo(); }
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

  Theme.onChange = () => { if (!game) return; geo = Theme.geometry(); buildBoard(); render(); };

  // first visit: show the rules once
  openCurrent();
  if (!store.seenHow) { openHow(); store.seenHow = true; saveStore(); }

  // for testing in the console
  window.HashiApp = { get game() { return game; }, get graph() { return g; }, cycle, store };
})();
