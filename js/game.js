// The game: board drawing, tapping and dragging, undo, hints, modes, saving and the win moment.
(() => {
  "use strict";
  const X = window.SLINK, TH = window.THEME;
  const SIZES = [5, 7, 10], DIFFS = ["easy", "medium", "hard"];
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const PER_LEVEL = 200;            // numbered puzzles for each size and difficulty
  const KEY = "slitherlink:v1";
  const U = 10, M = 5;              // board units: one square is 10, with a margin round the outside for easy tapping
  const $ = id => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // the working name, used everywhere from one place
  document.title = `${TH.name} · ${TH.tag}`;
  $("game-name").textContent = TH.name;
  $("game-tag").textContent = TH.tag;
  $("ornament").innerHTML = TH.ornament();
  $("r-art").innerHTML = TH.ribbonArt();
  $("favicon").href = TH.favicon;

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 5, diff: "easy" }, mode: "levels", games: {}, best: {}, solved: {}, endless: {}, daily: {},
    opts: { mistakes: true, sound: true, fade: true }, seenHelp: false });
  let S;
  try { S = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY)) || {}); } catch { S = blank(); }
  S.opts = Object.assign(blank().opts, S.opts || {});
  if (!["levels", "daily", "endless"].includes(S.mode)) S.mode = "levels";
  if (!SIZES.includes(S.cur.n)) S.cur.n = 5;
  if (!DIFFS.includes(S.cur.diff)) S.cur.diff = "easy";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing: play on without saving */ } };

  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const sd = (n, d) => n + "-" + d;
  const gameKey = (n, d) => S.mode === "levels" ? `L-${sd(n, d)}` : S.mode === "daily" ? `D-${today()}-${sd(n, d)}` : `E-${sd(n, d)}`;
  const bestKey = (n, d) => `${S.mode}-${sd(n, d)}`;

  // ---------- the current game ----------
  let n, diff, T, G, clues, sol, P, hist, done, busy = false, hintsUsed;
  let el = {};

  function makeFor(mode, nn, dd, idx) {
    const seed = mode === "levels" ? X.hashStr(`lv-${nn}-${dd}-${idx}`)
      : mode === "daily" ? X.hashStr(`day-${today()}-${nn}-${dd}`)
      : (Math.random() * 2 ** 31) | 0;
    return X.makePuzzle(nn, dd, seed);
  }

  function nextUnsolved(nn, dd, after) {
    const solved = new Set(S.solved[sd(nn, dd)] || []);
    for (let s = 1; s <= PER_LEVEL; s++) { const i = (after + s + PER_LEVEL) % PER_LEVEL; if (!solved.has(i)) return i; }
    return (after + 1 + PER_LEVEL) % PER_LEVEL;
  }

  // open the game for this mode, size and difficulty: carry on a saved one, or make the next puzzle
  function loadGame(nn, dd, fresh) {
    n = nn; diff = dd; S.cur = { n, diff };
    const k = gameKey(n, diff), saved = S.games[k];
    const carry = !fresh && saved && saved.clues && saved.clues.length === n * n && !(saved.done && S.mode !== "daily");
    hideRibbon();
    if (carry) return start(saved);
    busy = true; $("board").classList.add("busy");
    setTimeout(() => {   // let the "making a puzzle" note paint first: big hard ones take a moment
      let idx = -1;
      if (S.mode === "levels") idx = nextUnsolved(n, diff, saved ? saved.idx : -1);
      const p = makeFor(S.mode, n, diff, idx);
      busy = false; $("board").classList.remove("busy");
      start({ idx, clues: p.clues, sol: p.sol, inside: p.inside, P: "", hist: [], time: 0, done: false, hints: 0 });
    }, 30);
  }

  function start(g) {
    G = g; T = X.topo(n);
    clues = X.decode(g.clues); sol = g.sol;
    P = new Int8Array(T.E);
    if (g.P && g.P.length === T.E) for (let e = 0; e < T.E; e++) P[e] = +g.P[e];
    hist = g.hist || []; done = !!g.done; hintsUsed = g.hints || 0;
    elapsed = g.time || 0;
    stopRunner();
    buildBoard();
    renderAll();
    renderChrome();
    if (done) { showWonBoard(true); }
    persist();
    startTimer();
  }

  function persist() {
    if (!G) return;
    Object.assign(G, { P: Array.from(P).join(""), hist: hist.slice(-400), time: Math.round(elapsed), done, hints: hintsUsed });
    S.games[gameKey(n, diff)] = G;
    // tidy old daily puzzles away
    const keep = `D-${today()}-`;
    Object.keys(S.games).forEach(key => { if (key.startsWith("D-") && !key.startsWith(keep)) delete S.games[key]; });
    save();
  }

  // ---------- timer ----------
  let elapsed = 0, timerId = 0, tickStart = 0;
  function startTimer() { clearInterval(timerId); tickStart = performance.now(); timerId = setInterval(tick, 250); showTime(); }
  function tick() {
    if (done || busy || document.hidden) { tickStart = performance.now(); return; }
    const now = performance.now(); elapsed += now - tickStart; tickStart = now; showTime();
  }
  const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(ss).padStart(2, "0"); };
  function showTime() { $("time").textContent = fmt(elapsed); }
  document.addEventListener("visibilitychange", () => { tickStart = performance.now(); if (document.hidden) persist(); });
  window.addEventListener("pagehide", persist);
  setInterval(() => { if (!done && G) persist(); }, 5000);

  // ---------- drawing the board ----------
  const dotXY = v => [(v % T.D) * U, Math.floor(v / T.D) * U];
  let gen = 0;   // goes up with every new board, so timers from an old win leave the new board alone
  function buildBoard() {
    gen++;
    const W = n * U + 2 * M, svg = $("svg");
    svg.setAttribute("viewBox", `${-M} ${-M} ${W} ${W}`);
    let cellsS = "", cluesS = "", crosses = "", dots = "", flashes = "", lines = "";
    for (let k = 0; k < n * n; k++) {
      const r = Math.floor(k / n), c = k % n;
      cellsS += `<rect class="cellbg" data-k="${k}" x="${c * U}" y="${r * U}" width="${U}" height="${U}"/>`;
      if (clues[k] >= 0) cluesS += `<text class="clue" data-k="${k}" x="${c * U + U / 2}" y="${r * U + U / 2 + .3}">${clues[k]}</text>`;
    }
    for (let e = 0; e < T.E; e++) {
      const [x1, y1] = dotXY(T.ends[e][0]), [x2, y2] = dotXY(T.ends[e][1]), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, s = 1.3;
      const seg = `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
      flashes += `<line class="flash" data-e="${e}" ${seg}/>`;
      lines += `<line class="bl" data-e="${e}" ${seg}/>`;
      crosses += `<path class="cross" data-e="${e}" d="M${mx - s} ${my - s}L${mx + s} ${my + s}M${mx + s} ${my - s}L${mx - s} ${my + s}"/>`;
    }
    for (let v = 0; v < T.V; v++) { const [x, y] = dotXY(v); dots += `<circle class="ring" data-v="${v}" cx="${x}" cy="${y}" r="2"/><circle class="dot" data-v="${v}" cx="${x}" cy="${y}" r=".55"/>`; }
    svg.innerHTML = `<rect x="${-M}" y="${-M}" width="${W}" height="${W}" fill="transparent"/><g>${cellsS}</g><g>${cluesS}</g><g>${flashes}</g><g>${crosses}</g><g>${dots}</g><g id="t-b">${lines}</g><g id="t-o"></g><g id="t-f"></g><g id="t-s"></g><g id="park-layer"></g><g id="runner-layer"></g>`;
    const pick = (sel, attr, len) => { const a = new Array(len); svg.querySelectorAll(sel).forEach(x => a[+x.dataset[attr]] = x); return a; };
    el = { cell: pick(".cellbg", "k", n * n), clue: pick(".clue", "k", n * n), lo: [], lf: [], sl: [], bl: pick(".bl", "e", T.E),
      cross: pick(".cross", "e", T.E), flash: pick(".flash", "e", T.E), dot: pick(".dot", "v", T.V), ring: pick(".ring", "v", T.V) };
    $("board").classList.remove("won");
    // thinner track on big boards, a bit bolder on small ones
    parkV = -1; trackKey = ""; laid = new Uint8Array(T.E);
    $("park-layer").innerHTML = `<g class="park"><g class="flip">${TH.engine(0.78)}</g></g>`;
    fitBoard();
  }

  function fitBoard() {
    if (!n) return;
    const wrap = $("board-wrap");
    const w = wrap.clientWidth - 10, h = wrap.clientHeight - 16;
    const bw = Math.floor(Math.max(200, Math.min(w, h, n * 70 + 80)));
    document.documentElement.style.setProperty("--bw", bw + "px");
    layTrack(bw);
    if (typeof paintScenery === "function") paintScenery();
  }

  // The track, from the first sketch: two grey rails with wooden slats on top.
  // It is laid out in device pixels so every rail and slat edge lands on a whole pixel and stays crisp
  // (Jaime: no scaling blur). Redrawn whenever the board's size or place on screen changes.
  let trackKey = "", lastBw = 0;
  function layTrack(bw) {
    if (!T || !el.lo || !$("t-o")) return;
    lastBw = bw;
    const svgEl = $("svg"), r = svgEl.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const W = n * U + 2 * M, q = (bw / W) * dpr;                      // device pixels per board unit
    const ox = ((r.left * dpr) % 1 + 1) % 1, oy = ((r.top * dpr) % 1 + 1) % 1;   // where the svg starts inside a pixel
    const key = [n, bw, dpr, ox.toFixed(3), oy.toFixed(3)].join();
    if (key === trackKey && el.lo.length) return;
    trackKey = key;
    // board units -> the nearest whole device pixel, back in board units
    const sx = u => (Math.round((u + M) * q + ox) - ox) / q - M, sy = u => (Math.round((u + M) * q + oy) - oy) / q - M;
    const px = d => d / q;                                            // a length of d device pixels, in board units
    const k = U / 28;                                                 // the sheet's track was drawn for 26-unit cells
    const inW = Math.max(2, 2 * Math.round(1.3 * k * q / 2));         // rail widths are even, so the centre sits on a pixel line
    const edge = Math.max(1, Math.round(0.85 * k * q)), outW = inW + 2 * edge;
    const d = 3.4 * k, ext = 3.4 * k, slL = 13 * k, slW = 4 * k, b = Math.max(1, Math.round(0.5 * k * q));
    let o = "", f = "", sl = "";
    for (let e = 0; e < T.E; e++) {
      const [x1, y1] = dotXY(T.ends[e][0]), [x2, y2] = dotXY(T.ends[e][1]), h = y1 === y2;
      let path;
      if (h) { const a = sx(Math.min(x1, x2) - ext), z = sx(Math.max(x1, x2) + ext);
        path = `M${a} ${sy(y1 - d)}H${z}M${a} ${sy(y1 + d)}H${z}`; }
      else { const a = sy(Math.min(y1, y2) - ext), z = sy(Math.max(y1, y2) + ext);
        path = `M${sx(x1 - d)} ${a}V${z}M${sx(x1 + d)} ${a}V${z}`; }
      o += `<path class="lo" data-e="${e}" d="${path}" stroke-width="${px(outW)}"/>`;
      f += `<path class="lf" data-e="${e}" d="${path}" stroke-width="${px(inW)}"/>`;
      let g = "";
      for (const t of [0.25, 0.75]) {
        const cx = x1 + (x2 - x1) * t, cy = y1 + (y2 - y1) * t, hw = (h ? slW : slL) / 2, hh = (h ? slL : slW) / 2;
        const L = sx(cx - hw), R = sx(cx + hw), Tp = sy(cy - hh), B = sy(cy + hh);
        g += `<rect class="so" x="${L}" y="${Tp}" width="${R - L}" height="${B - Tp}" rx="${px(Math.max(1, Math.round(.9 * k * q)))}"/>` +
          `<rect class="si" x="${L + px(b)}" y="${Tp + px(b)}" width="${R - L - 2 * px(b)}" height="${B - Tp - 2 * px(b)}" rx="${px(Math.max(0, Math.round(.5 * k * q)))}"/>`;
      }
      sl += `<g class="sl" data-e="${e}">${g}</g>`;
    }
    $("t-o").innerHTML = o; $("t-f").innerHTML = f; $("t-s").innerHTML = sl;
    const pick = (sel, len) => { const a = new Array(len); svgEl.querySelectorAll(sel).forEach(x => a[+x.dataset.e] = x); return a; };
    el.lo = pick(".lo", T.E); el.lf = pick(".lf", T.E); el.sl = pick(".sl", T.E);
    if (P && P.length === T.E) for (let e = 0; e < T.E; e++) [el.lo[e], el.lf[e], el.sl[e]].forEach(x => x.classList.toggle("on", P[e] === 1 && !!laid[e]));
  }
  // the scenery behind everything, drawn to the window's size
  var sceneKey = "";
  function paintScenery() {
    const w = window.innerWidth, h = window.innerHeight, b = $("board").getBoundingClientRect(), st = $("status").getBoundingClientRect();
    const at = { boardTop: Math.round(b.top), skyTop: Math.round(st.bottom) };
    const key = [w, h, at.boardTop, at.skyTop].join();
    if (key === sceneKey || !TH.scenery) return; sceneKey = key;
    $("scenery").innerHTML = TH.scenery(w, h, at);
  }
  paintScenery();
  window.addEventListener("resize", paintScenery);
  window.addEventListener("resize", fitBoard);
  window.addEventListener("load", fitBoard);
  if (document.fonts) document.fonts.ready.then(fitBoard);

  // counts used by drawing, tips and the win check
  function lineCounts() {
    const clueOn = new Int8Array(n * n), clueX = new Int8Array(n * n), deg = new Int8Array(T.V);
    for (let e = 0; e < T.E; e++) {
      if (P[e] === 1) { T.eCells[e].forEach(k => clueOn[k]++); deg[T.ends[e][0]]++; deg[T.ends[e][1]]++; }
      else if (P[e] === 2) T.eCells[e].forEach(k => clueX[k]++);
    }
    return { clueOn, clueX, deg };
  }
  function hasClosedLoop() {
    const par = new Int32Array(T.V).map((_, i) => i);
    const f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
    for (let e = 0; e < T.E; e++) if (P[e] === 1) { const a = f(T.ends[e][0]), b = f(T.ends[e][1]); if (a === b) return true; par[a] = b; }
    return false;
  }

  function renderAll() {
    if (lastBw) layTrack(lastBw);   // the board may have shifted a fraction of a pixel
    const { clueOn, clueX, deg } = lineCounts();
    for (let e = 0; e < T.E; e++) {
      // a plain brown line while you solve; the real track is laid piece by piece once the circuit is done
      const on = P[e] === 1, tr = on && !!laid[e];
      el.lo[e].classList.toggle("on", tr); el.lf[e].classList.toggle("on", tr); el.sl[e].classList.toggle("on", tr);
      el.bl[e].classList.toggle("on", on && !tr);
      el.cross[e].classList.toggle("on", P[e] === 2);
    }
    for (let k = 0; k < n * n; k++) {
      const c = el.clue[k]; if (!c) continue;
      const wasDone = c.classList.contains("done");
      const over = S.opts.mistakes && clueOn[k] > clues[k];
      // a 0 only goes soft once its sides are crossed off, so it doesn't look finished before you start
      const isDone = S.opts.fade && !over && clueOn[k] === clues[k] && (clues[k] > 0 || clueX[k] === 4) && !done;
      c.classList.toggle("over", over);
      c.classList.toggle("done", isDone);
      if (isDone && !wasDone && !reduced()) { c.classList.remove("pop"); void c.getBBox(); c.classList.add("pop"); }
    }
    for (let v = 0; v < T.V; v++) {
      const bad = S.opts.mistakes && deg[v] > 2;
      el.dot[v].classList.toggle("bad", bad); el.ring[v].classList.toggle("on", bad);
    }
    park(deg);
    $("svg").setAttribute("aria-label", `Puzzle board, ${n} by ${n}. ${Array.from(P).filter(v => v === 1).length} pieces of track laid.`);
    $("undo-btn").disabled = !hist.length || done;
    $("restart-btn").disabled = done || !P.some(v => v);
    $("hint-btn").disabled = done;
    updateTip(clueOn, deg);
  }

  // the engine always faces along the track, the way it's heading. Going left it is mirrored so it
  // stays upright; on an up-or-down piece it keeps the side it had on the last level piece.
  const headingOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const levelSide = h => Math.abs(h) < 45 ? 1 : Math.abs(h) > 135 ? -1 : 0;   // 0: up or down
  const turnTo = (from, to) => from + ((((to - from) % 360) + 540) % 360 - 180);   // the short way round
  const pose = (ang, side) => `rotate(${ang.toFixed(2)}deg) scaleY(${side.toFixed(3)})`;

  // while you play, the engine waits at the end of the track you laid last
  // Jaime hasn't decided whether the engine waits on the board while you solve (train=0 in the address leaves it off for now)
  const WAITS = new URLSearchParams(location.search).get("train") !== "0";
  let laid = new Uint8Array(0), parkFrom = -1;
  let parkV = -1, parkTo = -1, parkAng = 0, parkSide = 1;
  function park(deg) {
    const g = $("park-layer").firstChild; if (!g) return;
    if (done && WAITS && g.classList.contains("on")) return;   // stays put while the track is laid, then rides off
    // the piece that closes the loop: stay where you are (no loose end left to wait at)
    if (parkV >= 0 && deg[parkV] === 2 && g.classList.contains("on") && !deg.some(d => d === 1)) return;
    if (parkTo >= 0 && deg[parkTo] === 1) { parkV = parkTo; }
    parkTo = -1;
    if (parkV >= 0 && deg[parkV] !== 1) parkV = -1;
    if (parkV < 0) for (let v = 0; v < T.V && parkV < 0; v++) if (deg[v] === 1) parkV = v;
    if (!WAITS || done || parkV < 0) { g.classList.remove("on"); return; }
    // the track leads in from o, so the engine heads from o towards the loose end
    const e = T.vEdges[parkV].find(f => P[f] === 1), o = T.ends[e][0] === parkV ? T.ends[e][1] : T.ends[e][0]; parkFrom = o;
    const [x, y] = dotXY(parkV), [ox, oy] = dotXY(o);
    const h = headingOf([ox, oy], [x, y]);
    let side = levelSide(h);
    if (!side) {   // up or down: walk back along the track to the last level piece
      let prev = parkV, cur = o; side = parkSide;
      for (let k = 0; k < T.E; k++) {
        const f = T.vEdges[cur].find(q => P[q] === 1 && !T.ends[q].includes(prev)); if (f === undefined) break;
        const nx = T.ends[f][0] === cur ? T.ends[f][1] : T.ends[f][0];
        const s2 = levelSide(headingOf(dotXY(nx), dotXY(cur)));
        if (s2) { side = s2; break; }
        prev = cur; cur = nx; if (cur === parkV) break;
      }
    }
    parkAng = turnTo(parkAng, h); parkSide = side;
    // sit a little way back from the end, on the last piece
    const px = x + (ox - x) * 0.32, py = y + (oy - y) * 0.32;
    g.style.transform = `translate(${px}px, ${py}px)`;
    g.firstChild.style.transform = pose(parkAng, side);
    g.classList.add("on");
  }

  function mistakeCount() {
    const { clueOn, deg } = lineCounts(); let m = 0;
    for (let k = 0; k < n * n; k++) if (clues[k] >= 0 && clueOn[k] > clues[k]) m++;
    for (let v = 0; v < T.V; v++) if (deg[v] > 2) m++;
    return m;
  }

  // the friendly tip under the board
  const TIPS = [
    "A 0 means no track round that square: cross off all four sides.",
    "Crosses help: mark the places the track can't go.",
    "A peg with one piece of track must carry on: the circuit has no loose ends.",
    "A 3 in a corner of the board uses both of the corner's outside sides.",
    "Stuck? Hint lays a piece of track you can be sure of.",
  ];
  let tipOverride = "", tipTimer = 0;
  function say(msg, ms = 3200) { tipOverride = msg; clearTimeout(tipTimer); tipTimer = setTimeout(() => { tipOverride = ""; if (G) renderAll(); }, ms); $("hint").textContent = msg; }
  function updateTip(clueOn, deg) {
    if (tipOverride) return;
    let t;
    if (done) t = "Solved! Tap Next puzzle for another.";
    else if (deg.some(d => d > 2)) t = "A peg can only have two pieces of track: one in and one out.";
    else if (clues.some((q, k) => q >= 0 && clueOn[k] > q)) t = "One of the numbers has too much track round it.";
    else if (hasClosedLoop()) t = "That loop is closed, but every number needs exactly its count. Try opening it up.";
    else if (!P.some(v => v === 1)) t = TH.words.startTip;
    else t = TIPS[Math.floor(hist.length / 6) % TIPS.length];
    $("hint").textContent = t;
  }

  // ---------- making moves ----------
  // a move is a list of [edge, before, after]
  let lastSound = 0;
  function sound(v) {
    const now = performance.now(); if (now - lastSound < 55) return; lastSound = now;
    if (v === 1) SND.sun(); else if (v === 2) SND.moon(); else SND.tick();
  }
  function apply(e, v) { P[e] = v; if (v === 1 && !reduced()) bounce(e); }
  // a freshly laid piece: its slats pop in
  function bounce(e) { const g = el.bl[e]; if (!g) return; g.classList.remove("pulse"); void g.getBBox(); g.classList.add("pulse"); }
  function commit(move, mistakesBefore) {
    if (!move.length) return;
    hist.push(move);
    renderAll();
    if (S.opts.mistakes && mistakeCount() > mistakesBefore) SND.boop();
    persist();
    checkWin();
  }
  function setOne(e, v) {
    if (done || busy || P[e] === v) return;
    if (v === 1) parkTo = lineCounts().deg[T.ends[e][1]] === 0 ? T.ends[e][1] : T.ends[e][0];
    const before = mistakeCount(), prev = P[e];
    apply(e, v); sound(v);
    commit([[e, prev, v]], before);
  }
  function undo() {
    if (done || !hist.length) return;
    const move = hist.pop();
    for (let i = move.length - 1; i >= 0; i--) P[move[i][0]] = move[i][1];
    SND.tick(); renderAll(); persist();
  }
  function restart() {
    if (done || !P.some(v => v)) return;
    const move = []; for (let e = 0; e < T.E; e++) if (P[e]) { move.push([e, P[e], 0]); P[e] = 0; }
    hist.push(move); SND.tick(); renderAll(); persist();
    say("All clear. Undo brings it back if you like.");
  }

  // ---------- pointer: tap, long-press, drag ----------
  const svg = $("svg");
  function toUnits(ev) {
    const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: p.y };
  }
  // the edge nearest the finger: every point on the board belongs to exactly one edge
  function nearestEdge(p) {
    const fx = Math.min(n, Math.max(0, p.x / U)), fy = Math.min(n, Math.max(0, p.y / U));
    const hr = Math.round(fy), hc = Math.min(n - 1, Math.floor(fx)), dh = Math.abs(fy - hr);
    const vc = Math.round(fx), vr = Math.min(n - 1, Math.floor(fy)), dv = Math.abs(fx - vc);
    return dh <= dv ? hr * n + hc : T.H + vr * T.D + vc;
  }
  function nearestDot(p, maxD) {
    const c = Math.round(p.x / U), r = Math.round(p.y / U);
    if (r < 0 || c < 0 || r > n || c > n) return -1;
    if (maxD !== undefined && Math.hypot(p.x / U - c, p.y / U - r) > maxD) return -1;
    return r * T.D + c;
  }
  function edgeBetween(a, b) {
    const ra = Math.floor(a / T.D), ca = a % T.D, rb = Math.floor(b / T.D), cb = b % T.D;
    if (ra === rb && Math.abs(ca - cb) === 1) return ra * n + Math.min(ca, cb);
    if (ca === cb && Math.abs(ra - rb) === 1) return T.H + Math.min(ra, rb) * T.D + ca;
    return -1;
  }

  let ptr = null;
  svg.addEventListener("contextmenu", ev => ev.preventDefault());
  svg.addEventListener("pointerdown", ev => {
    if (done || busy || ptr) return;
    ev.preventDefault();
    const p = toUnits(ev), e = nearestEdge(p);
    if (ev.button === 2) { setOne(e, P[e] === 2 ? 0 : 2); return; }
    if (ev.button !== 0) return;
    try { svg.setPointerCapture(ev.pointerId); } catch { /* fine */ }
    ptr = { id: ev.pointerId, p0: p, edge: e, dot: nearestDot(p), drag: false, long: false, path: [], mode: null, first: new Map(), before: mistakeCount() };
    ptr.lp = setTimeout(() => {
      if (!ptr || ptr.drag) return;
      ptr.long = true; if (navigator.vibrate) navigator.vibrate(12);
      setOne(ptr.edge, P[ptr.edge] === 2 ? 0 : 2);
    }, 450);
  });
  svg.addEventListener("pointermove", ev => {
    if (!ptr || ev.pointerId !== ptr.id || ptr.long) return;
    const p = toUnits(ev);
    if (!ptr.drag) {
      if (Math.hypot(p.x - ptr.p0.x, p.y - ptr.p0.y) < 0.38 * U) return;
      ptr.drag = true; clearTimeout(ptr.lp); ptr.path = [ptr.dot];
    }
    dragTo(p);
  });
  const endPtr = ev => {
    if (!ptr || ev.pointerId !== ptr.id) return;
    clearTimeout(ptr.lp);
    const q = ptr; ptr = null;
    if (ev.type === "pointercancel") { // the browser took the touch: put the stroke back
      if (q.drag) { q.first.forEach((prev, e) => P[e] = prev); renderAll(); }
      return;
    }
    if (q.long) return;
    if (!q.drag) { setOne(q.edge, (P[q.edge] + 1) % 3); return; }
    const move = []; q.first.forEach((prev, e) => { if (P[e] !== prev) move.push([e, prev, P[e]]); });
    commit(move, q.before);
  };
  svg.addEventListener("pointerup", endPtr);
  svg.addEventListener("pointercancel", endPtr);

  function dragTo(p) {
    const target = nearestDot(p, 0.42);
    if (target < 0) return;
    let last = ptr.path[ptr.path.length - 1];
    if (target === last) return;
    // walk there one dot at a time (across first, then up or down) so fast swipes don't skip lines
    const steps = [];
    let r = Math.floor(last / T.D), c = last % T.D;
    const tr = Math.floor(target / T.D), tc = target % T.D;
    while (c !== tc) { c += Math.sign(tc - c); steps.push(r * T.D + c); }
    while (r !== tr) { r += Math.sign(tr - r); steps.push(r * T.D + c); }
    for (const b of steps) {
      const a = ptr.path[ptr.path.length - 1], e = edgeBetween(a, b);
      if (e < 0) continue;
      if (ptr.path.length >= 2 && b === ptr.path[ptr.path.length - 2]) { // going back the way we came: take that line back
        ptr.path.pop(); P[e] = ptr.first.get(e); sound(0); renderAll(); continue;
      }
      if (!ptr.first.has(e)) ptr.first.set(e, P[e]);
      if (!ptr.mode) ptr.mode = P[e] === 1 ? "erase" : "draw";
      const v = ptr.mode === "draw" ? 1 : (P[e] === 1 ? 0 : P[e]);
      if (P[e] !== v) { apply(e, v); sound(v); if (v === 1) parkTo = b; }
      ptr.path.push(b);
      renderAll();
    }
  }

  // ---------- hint ----------
  function flash(e, bad) {
    const f = el.flash[e]; f.classList.toggle("bad", !!bad); f.classList.remove("on"); void f.getBBox(); f.classList.add("on");
  }
  function hint() {
    if (done || busy) return;
    const wrong = [], crossWrong = [];
    for (let e = 0; e < T.E; e++) { if (P[e] === 1 && sol[e] === "0") wrong.push(e); if (P[e] === 2 && sol[e] === "1") crossWrong.push(e); }
    if (wrong.length) { wrong.forEach(e => flash(e, true)); SND.boop();
      say(wrong.length === 1 ? "This piece of track isn't part of the circuit. Tap it to change it." : `These ${wrong.length} pieces of track aren't part of the circuit.`); return; }
    if (crossWrong.length) { flash(crossWrong[0], true); SND.boop(); say("This cross is sitting where the circuit needs track."); return; }
    const st = new Int8Array(T.E); for (let e = 0; e < T.E; e++) st[e] = P[e] === 1 ? 1 : P[e] === 2 ? 0 : -1;
    const t = Int8Array.from(st);
    let cand = [];
    if (X.propagate(T, clues, t)) for (let e = 0; e < T.E; e++) if (t[e] === 1 && P[e] !== 1) cand.push(e);
    if (!cand.length) { const r = X.solve(clues, n, 2, st); for (let e = 0; e < T.E; e++) if (r.st[e] === 1 && P[e] !== 1) cand.push(e); }
    if (!cand.length) for (let e = 0; e < T.E; e++) if (sol[e] === "1" && P[e] !== 1) cand.push(e);
    if (!cand.length) return;
    // prefer one that joins lines already drawn
    const { deg } = lineCounts();
    const touching = cand.filter(e => deg[T.ends[e][0]] === 1 || deg[T.ends[e][1]] === 1);
    const e = (touching.length ? touching : cand)[0];
    hintsUsed++;
    setOne(e, 1); flash(e);
    if (!done) say("Here's a piece of track you can be sure of.");
  }

  // ---------- the win ----------
  function checkWin() {
    const lines = Int8Array.from(P, v => v === 1 ? 1 : 0);
    if (!X.isValidLoop(T, clues, lines)) return;
    done = true; tipOverride = ""; clearTimeout(tipTimer);
    // tidy up: crosses go away so the loop shows clean
    for (let e = 0; e < T.E; e++) if (P[e] === 2) P[e] = 0;
    const bk = bestKey(n, diff), prevBest = S.best[bk], newBest = !prevBest || elapsed < prevBest;
    if (newBest) S.best[bk] = Math.round(elapsed);
    if (S.mode === "levels") { const s = new Set(S.solved[sd(n, diff)] || []); s.add(G.idx); S.solved[sd(n, diff)] = [...s]; }
    if (S.mode === "endless") S.endless[sd(n, diff)] = (S.endless[sd(n, diff)] || 0) + 1;
    if (S.mode === "daily") S.daily[today()] = true;
    persist();
    renderAll();
    SND.win();
    showWonBoard(false, newBest && prevBest);
  }

  function showWonBoard(instant, newBest) {
    $("board").classList.add("won");
    const inside = G.inside || "";
    const cells = []; for (let k = 0; k < n * n; k++) if (inside[k] === "1") cells.push(k);
    if (instant || reduced()) cells.forEach(k => el.cell[k].classList.add("in"));
    else { // the inside fills in like a ripple from the top-left
      cells.sort((a, b) => (Math.floor(a / n) + a % n) - (Math.floor(b / n) + b % n))
        .forEach(k => setTimeout(() => el.cell[k] && el.cell[k].classList.add("in"), 40 * (Math.floor(k / n) + k % n)));
    }
    const myGen = gen, loop = loopRound(), edgesInOrder = loop.map((v, i) => edgeBetween(v, loop[(i + 1) % loop.length]));
    const quick = instant || reduced(), DROP = 70;
    // the real track drops into place piece by piece round the circuit, then the engine rides it
    edgesInOrder.forEach((e, i) => {
      const lay = () => { if (gen !== myGen || !el.sl[e]) return; laid[e] = 1;
        [el.lo[e], el.lf[e], el.sl[e]].forEach(x => { x.classList.add("on"); if (!quick) { x.classList.remove("drop"); void x.getBBox(); x.classList.add("drop"); } });
        el.bl[e].classList.remove("on"); };
      if (quick) lay(); else setTimeout(lay, DROP * i);
    });
    runWait = setTimeout(() => { if (gen === myGen) startRunner(); }, quick ? 0 : DROP * edgesInOrder.length + 350);
    renderChrome();
    const subs = TH.words.winSubs;
    let sub = `${subs[Math.floor(Math.random() * subs.length)]} ${fmt(elapsed)}`;
    if (hintsUsed) sub += hintsUsed === 1 ? ", with 1 hint" : `, with ${hintsUsed} hints`;
    if (newBest) sub += ` <span class="nb">New best!</span>`;
    $("r-title").textContent = TH.words.winTitle;
    $("r-sub").innerHTML = sub;
    $("next-btn").textContent = S.mode === "daily" ? "Try Endless" : "Next puzzle";
    if (instant) return;
    if (newBest) $("best-pill").classList.add("new-best");
    setTimeout(() => $("ribbon").classList.add("show"), reduced() ? 0 : 650);
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); }

  // the engine rides round the finished circuit
  let runRAF = 0, runWait = 0;
  function stopRunner() { cancelAnimationFrame(runRAF); clearTimeout(runWait); runRAF = 0; const l = $("runner-layer"); if (l) l.innerHTML = ""; }
  function startRunner() {
    stopRunner();
    const pk = $("park-layer").firstChild; if (pk) pk.classList.remove("on");
    const pts = loopPoints(); if (pts.length < 3) return;
    const layer = $("runner-layer");
    layer.innerHTML = `<g class="runner"><g class="flip">${TH.engineBear(n >= 10 ? 1.05 : 1.25)}</g></g>`;
    const g = layer.firstChild, flip = g.firstChild, L = pts.length;
    // the heading of each piece round the loop, and which side up the engine rides it
    const hd = pts.map((a, i) => headingOf(a, pts[(i + 1) % L]));
    const sd = hd.map(levelSide), h0 = sd.findIndex(v => v !== 0);
    for (let k = 1; k <= L; k++) { const i = (h0 + k) % L; if (!sd[i]) sd[i] = sd[(i - 1 + L) % L]; }
    const C = 0.35, ease = u => u * u * (3 - 2 * u);
    const place = t => { const i = Math.floor(t) % L, f = t - Math.floor(t), a = pts[i], b = pts[(i + 1) % L];
      // round a corner: turn smoothly over the last and first bit of each piece
      let j = i, k = i, u = 0;
      if (f < C) { j = (i - 1 + L) % L; u = 0.5 + f / (2 * C); }
      else if (f > 1 - C) { k = (i + 1) % L; u = (f - (1 - C)) / (2 * C); }
      u = ease(u);
      const ang = turnTo(0, hd[j]) + (turnTo(hd[j], hd[k]) - hd[j]) * u, side = sd[j] + (sd[k] - sd[j]) * u;
      flip.setAttribute("transform", `rotate(${ang.toFixed(2)}) scale(1 ${side.toFixed(3)})`);
      g.setAttribute("transform", `translate(${a[0] + (b[0] - a[0]) * f} ${a[1] + (b[1] - a[1]) * f})`); };
    place(0);
    if (reduced()) return;
    const t0 = performance.now();
    const step = now => {
      const s = Math.max(0, (now - t0) / 1000);   // the first frame can be stamped just before t0
      // one quick lap to celebrate, then a slow amble while you admire it
      const lap = Math.max(2.4, L * 0.09);
      const pos = s < lap ? (s / lap) * L : L + (s - lap) * 1.1;
      place(pos);
      runRAF = requestAnimationFrame(step);
    };
    runRAF = requestAnimationFrame(step);
  }
  const loopPoints = () => loopRound().map(dotXY);
  // the loop, starting from where the engine was waiting (if it was)
  function loopRound() {
    let vs = loopVerts(); const i = WAITS && parkV >= 0 ? vs.indexOf(parkV) : -1;
    if (i < 0) return vs;
    vs = vs.slice(i).concat(vs.slice(0, i));
    // carry on the way it was facing, not back the way it came
    return vs[1] === parkFrom ? [vs[0]].concat(vs.slice(1).reverse()) : vs;
  }
  function loopVerts() {
    const adj = Array.from({ length: T.V }, () => []);
    for (let e = 0; e < T.E; e++) if (P[e] === 1) { const [a, b] = T.ends[e]; adj[a].push(b); adj[b].push(a); }
    let s = adj.findIndex(x => x.length === 2); if (s < 0) return [];
    // start at the top-left-most dot of the loop
    for (let v = 0; v < T.V; v++) if (adj[v].length === 2) { s = v; break; }
    const pts = []; let prev = -1, cur = s;
    do { pts.push(cur); const nx = adj[cur][0] !== prev ? adj[cur][0] : adj[cur][1]; prev = cur; cur = nx; } while (cur !== s && pts.length <= T.V);
    return pts;
  }

  // ---------- mode, size and difficulty pickers ----------
  function renderChrome() {
    const solvedCount = (S.solved[sd(n, diff)] || []).length;
    const modes = [
      ["levels", "levels", "Puzzles", `${solvedCount} of ${PER_LEVEL} solved`],
      ["daily", "daily", "Daily", S.daily[today()] ? "Today's: solved" : "Today's puzzle"],
      ["endless", "endless", "Endless", "A new one every time"],
    ];
    $("modes").innerHTML = modes.map(([m, icon, t, ds]) =>
      `<button class="pm-card${m === S.mode ? " on" : ""}" role="radio" data-m="${m}" aria-checked="${m === S.mode}"><span class="nm">${HOUSE_ICONS.svg(icon)} ${t}</span><span class="ds">${ds}</span></button>`).join("");
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab ${s === n ? "active" : ""}" data-n="${s}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab ${d === diff ? "active" : ""}" data-d="${d}">${DIFF_NAME[d]}</button>`).join("");
    const best = S.best[bestKey(n, diff)];
    $("best").textContent = best ? fmt(best) : "–";
    $("best-pill").classList.remove("new-best");
    if (S.mode === "levels") { $("num-lbl").textContent = "puzzle"; $("num").textContent = `${G.idx + 1} / ${PER_LEVEL}`; }
    else if (S.mode === "daily") { $("num-lbl").textContent = "daily"; $("num").textContent = new Date().toLocaleDateString(undefined, { day: "numeric", month: "short" }); }
    else { $("num-lbl").textContent = "solved"; $("num").innerHTML = `${HOUSE_ICONS.svg("endless")} ${S.endless[sd(n, diff)] || 0}`; }
    $("new-btn").textContent = S.mode === "daily" ? "Try again" : done ? "Next puzzle" : "New puzzle";
    $("new-btn").hidden = S.mode === "daily" && !done;
  }

  $("modes").addEventListener("click", ev => {
    const b = ev.target.closest("[data-m]"); if (!b || busy || b.dataset.m === S.mode) return;
    persist(); S.mode = b.dataset.m; SND.tap(); loadGame(n, diff);
  });
  $("sizes").addEventListener("click", ev => {
    const b = ev.target.closest("[data-n]"); if (!b || busy || +b.dataset.n === n) return;
    persist(); SND.tap(); loadGame(+b.dataset.n, diff);
  });
  $("diffs").addEventListener("click", ev => {
    const b = ev.target.closest("[data-d]"); if (!b || busy || b.dataset.d === diff) return;
    persist(); SND.tap(); loadGame(n, b.dataset.d);
  });

  function next() {
    if (busy) return;
    SND.tap();
    if (S.mode === "daily") {
      if (!done) return;
      // replay today's: start the same puzzle again
      G.P = ""; G.hist = []; G.time = 0; G.done = false; G.hints = 0; hideRibbon(); start(G); return;
    }
    if (S.mode === "endless" || done) return loadGame(n, diff, true);
    // levels, not finished: skip ahead to the next numbered puzzle
    loadGame(n, diff, true);
  }
  $("new-btn").addEventListener("click", next);
  $("next-btn").addEventListener("click", () => {
    if (S.mode === "daily") { persist(); S.mode = "endless"; hideRibbon(); loadGame(n, diff); return; }
    next();
  });
  $("admire-btn").addEventListener("click", () => { SND.tap(); hideRibbon(); });
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);
  $("hint-btn").addEventListener("click", hint);
  document.addEventListener("keydown", ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });

  // ---------- help and settings ----------
  function demoSVG() {
    // a tiny 3x3 example: the loop draws itself round the numbers
    const nums = [[3, 2, 1], [2, 3, 1], [0, 1, 0]];
    let s = `<svg viewBox="-4 -4 38 38"><rect x="-4" y="-4" width="38" height="38" rx="6" fill="#fbf4e6"/>`;
    nums.forEach((row, r) => row.forEach((q, c) => { s += `<text class="clue" x="${c * 10 + 5}" y="${r * 10 + 5.3}">${q}</text>`; }));
    const d = "M0 0H20V20H10V10H0Z";
    s += `<path class="dl" pathLength="100" d="${d}" fill="none" stroke="#7a4e32" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    s += `<path class="dl" pathLength="100" d="${d}" fill="none" stroke="#e2b47c" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"/>`;
    for (let r = 0; r <= 3; r++) for (let c = 0; c <= 3; c++) s += `<circle cx="${c * 10}" cy="${r * 10}" r=".8" fill="#cdb497"/>`;
    return s + `</svg>`;
  }
  $("demo").innerHTML = demoSVG();
  $("help-btn").addEventListener("click", () => { SND.tap(); $("help").showModal(); });
  $("help").addEventListener("close", () => { if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("settings-btn").addEventListener("click", () => {
    SND.tap();
    $("opt-sound").checked = S.opts.sound; $("opt-mistakes").checked = S.opts.mistakes; $("opt-fade").checked = S.opts.fade;
    $("settings").showModal();
  });
  $("opt-sound").addEventListener("change", e => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.tap(); });
  $("opt-mistakes").addEventListener("change", e => { S.opts.mistakes = e.target.checked; save(); renderAll(); });
  $("opt-fade").addEventListener("change", e => { S.opts.fade = e.target.checked; save(); renderAll(); });

  // ---------- go ----------
  loadGame(S.cur.n, S.cur.diff);
  if (!S.seenHelp) $("help").showModal();
})();
