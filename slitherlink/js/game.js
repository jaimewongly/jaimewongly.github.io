// The game: board drawing, tapping and dragging, undo, hints, saving and the win moment. Endless only (Jaime,
// 2026-12-27): every puzzle is a fresh one at the chosen size and difficulty, like Little Constellations.
(() => {
  "use strict";
  const X = window.SLINK, TH = window.THEME;
  const SIZES = [4, 5, 7, 10], DIFFS = ["easy", "medium", "hard"];   // 4×4 is the gentle starter size (Jaime)
  const DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const KEY = "slitherlink:v1";
  const U = 10, M = 5;              // board units: one square is 10, with a margin round the outside for easy tapping
  const $ = id => document.getElementById(id);
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      if (!SEL) return;   // no element to hide: the static text is just not written once firstTips.on is false
      document.querySelectorAll(SEL).forEach((el) => {
        if (!fade) { el.style.visibility = "hidden"; return; }
        el.style.transition = "opacity .9s ease";
        el.style.opacity = "0";
        setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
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
  })("slitherlink:tips", null);

  // the working name, used everywhere from one place
  document.title = `${TH.name} · ${TH.tag}`;
  $("game-name").textContent = TH.name;
  $("game-tag").textContent = TH.tag;
  $("ornament").innerHTML = TH.ornament();
  $("r-art").innerHTML = TH.ribbonArt();
  $("favicon").href = TH.favicon;

  // ---------- saved state ----------
  const blank = () => ({ cur: { n: 4, diff: "easy" }, games: {}, best: {}, endless: {},
    opts: { mistakes: true, sound: true, fade: true }, seenHelp: false });
  let S;
  const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
  try { const raw = JSON.parse(localStorage.getItem(KEY)); S = Object.assign(blank(), isObj(raw) ? raw : {}); } catch { S = blank(); }
  for (const k of ["cur", "games", "best", "endless"]) if (!isObj(S[k])) S[k] = blank()[k];   // a damaged save can't stop the game
  S.opts = Object.assign(blank().opts, isObj(S.opts) ? S.opts : {});
  // An old save (with numbered puzzles and a Daily) lets them go quietly: its endless boards, endless best times and
  // counts stay, and everything it ever solved is kept as one wins count for the arcade card.
  if (!Number.isFinite(S.wins) || S.wins < 0) {
    let w = 0;
    try {
      if (isObj(S.solved)) Object.values(S.solved).forEach(v => { if (Array.isArray(v)) w += v.length; });
      Object.values(S.endless).forEach(v => { if (Number.isFinite(v) && v > 0) w += v; });
      if (isObj(S.daily)) w += Object.values(S.daily).filter(Boolean).length;
    } catch { /* a damaged old save: start the count afresh */ }
    S.wins = w;
  }
  delete S.mode; delete S.solved; delete S.daily;
  Object.keys(S.games).forEach(k => { if (!k.startsWith("E-")) delete S.games[k]; });
  Object.keys(S.best).forEach(k => { if (!k.startsWith("endless-")) delete S.best[k]; });
  if (!SIZES.includes(S.cur.n)) S.cur.n = 4;
  if (!DIFFS.includes(S.cur.diff)) S.cur.diff = "easy";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private browsing: play on without saving */ } };

  SND.set(S.opts.sound);
  ["pointerdown", "keydown"].forEach(ev => document.addEventListener(ev, () => SND.unlock(), { once: true, capture: true }));

  const sd = (n, d) => n + "-" + d;
  const gameKey = (n, d) => `E-${sd(n, d)}`;
  const bestKey = (n, d) => `endless-${sd(n, d)}`;

  // ---------- the current game ----------
  let n, diff, T, G, clues, sol, P, hist, done, busy = false, hintsUsed;
  let el = {};

  // open the game for this size and difficulty: carry on a saved one, or make a fresh puzzle
  function loadGame(nn, dd, fresh) {
    n = nn; diff = dd; S.cur = { n, diff };
    const k = gameKey(n, diff), saved = S.games[k];
    const carry = !fresh && isObj(saved) && saved.clues && saved.clues.length === n * n && !saved.done;
    hideRibbon();
    if (carry) return start(saved);
    busy = true; $("board").classList.add("busy");
    setTimeout(() => {   // let the "making a puzzle" note paint first: big hard ones take a moment
      const p = X.makePuzzle(n, diff, (Math.random() * 2 ** 31) | 0);
      busy = false; $("board").classList.remove("busy");
      start({ idx: -1, clues: p.clues, sol: p.sol, inside: p.inside, P: "", hist: [], time: 0, done: false, hints: 0 });
    }, 30);
  }

  function start(g) {
    G = g; T = X.topo(n);
    clues = X.decode(g.clues); sol = g.sol;
    P = new Int8Array(T.E);
    if (g.P && g.P.length === T.E) for (let e = 0; e < T.E; e++) P[e] = +g.P[e];
    hist = g.hist || []; done = !!g.done; hintsUsed = g.hints || 0;
    elapsed = g.time || 0;
    clock.reset(elapsed / 1000);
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
    if (clock.running && !done) elapsed = Math.max(elapsed, clock.sec * 1000);
    Object.assign(G, { P: Array.from(P).join(""), hist: hist.slice(-400), time: Math.round(elapsed), done, hints: hintsUsed });
    S.games[gameKey(n, diff)] = G;
    save();
  }

  // ---------- timer: the house clock (house-clock.js, consistency pass 2026-12-30) ----------
  // It pauses by itself while the tab is hidden or a sheet is open; the "Show the clock" switch can hide it (the
  // best still counts). elapsed stays in ms, as the saves always had it.
  let elapsed = 0;
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: s => { if (!done) elapsed = Math.max(elapsed, s * 1000); } });
  function startTimer() { if (!done) clock.start(elapsed / 1000); }
  const fmt = ms => { const s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, ss = s % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(ss).padStart(2, "0"); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) persist(); });
  window.addEventListener("pagehide", persist);
  setInterval(() => { if (!done && G) persist(); }, 5000);

  // ---------- drawing the board ----------
  const dotXY = v => [(v % T.D) * U, Math.floor(v / T.D) * U];
  const PL = 0.8, PEG = 1.05;   // art: half the width of a wooden plank, and a peg's radius (board units)
  let gen = 0;   // goes up with every new board, so timers from an old win leave the new board alone
  function buildBoard() {
    gen++; skipOff();
    const W = n * U + 2 * M, svg = $("svg");
    svg.setAttribute("viewBox", `${-M} ${-M} ${W} ${W}`);
    let cellsS = "", cluesS = "", crosses = "", dots = "", flashes = "", lines = "", decor = "";
    // a steady pick for each empty square, so the same puzzle always grows the same tufts and daisies
    const matPick = k => { let h = Math.imul(k + 17, 73856093) ^ Math.imul(n + 5, 19349663); h = Math.imul(h ^ (h >>> 13), 1274126177); return (h ^ (h >>> 16)) >>> 0; };
    for (let k = 0; k < n * n; k++) {
      const r = Math.floor(k / n), c = k % n;
      cellsS += `<rect class="cellbg" data-k="${k}" x="${c * U}" y="${r * U}" width="${U}" height="${U}"/>`;
      if (clues[k] >= 0) cluesS += `<text class="clue" data-k="${k}" x="${c * U + U / 2}" y="${r * U + U / 2 + .3}">${clues[k]}</text>`;
      else {   // the play mat: a grass tuft or a daisy in some of the squares with no number (art only)
        const h = matPick(k), x = c * U + 3.2 + (h >>> 4) % 4, y = r * U + 3.6 + (h >>> 8) % 4;
        if (h % 3 === 0) decor += `<path class="tuft" d="M${x - .9} ${y}l.45-1.15M${x} ${y}v-1.5M${x + .9} ${y}l-.45-1.15"/>`;
        else if (h % 3 === 1 && h % 2) decor += `<g class="daisy"><circle cx="${x - .55}" cy="${y}" r=".42"/><circle cx="${x + .55}" cy="${y}" r=".42"/><circle cx="${x}" cy="${y - .55}" r=".42"/><circle cx="${x}" cy="${y + .55}" r=".42"/><circle class="eye" cx="${x}" cy="${y}" r=".36"/></g>`;
      }
    }
    for (let e = 0; e < T.E; e++) {
      const [x1, y1] = dotXY(T.ends[e][0]), [x2, y2] = dotXY(T.ends[e][1]), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, s = 1.3;
      const seg = `x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"`;
      flashes += `<line class="flash" data-e="${e}" ${seg}/>`;
      // a plain wooden plank between two pegs (flat wood, the house outline); the pegs sit on top of its ends
      lines += `<rect class="bl" data-e="${e}" x="${Math.min(x1, x2) - PL}" y="${Math.min(y1, y2) - PL}" width="${Math.abs(x2 - x1) + 2 * PL}" height="${Math.abs(y2 - y1) + 2 * PL}" rx="${PL}"/>`;
      crosses += `<path class="cross" data-e="${e}" d="M${mx - s} ${my - s}L${mx + s} ${my + s}M${mx + s} ${my - s}L${mx - s} ${my + s}"/>`;
    }
    for (let v = 0; v < T.V; v++) { const [x, y] = dotXY(v); dots += `<circle class="ring" data-v="${v}" cx="${x}" cy="${y}" r="2"/><circle class="dot" data-v="${v}" cx="${x}" cy="${y}" r="${PEG}"/>`; }
    svg.innerHTML = `<rect x="${-M}" y="${-M}" width="${W}" height="${W}" fill="transparent"/><g>${cellsS}</g><g class="decor">${decor}</g><g>${cluesS}</g><g>${flashes}</g><g>${crosses}</g><g id="t-b">${lines}</g><g>${dots}</g><g id="t-o"></g><g id="t-f"></g><g id="t-s"></g><g id="runner-layer"></g>`;
    const pick = (sel, attr, len) => { const a = new Array(len); svg.querySelectorAll(sel).forEach(x => a[+x.dataset[attr]] = x); return a; };
    el = { cell: pick(".cellbg", "k", n * n), clue: pick(".clue", "k", n * n), lo: [], lf: [], sl: [], bl: pick(".bl", "e", T.E),
      cross: pick(".cross", "e", T.E), flash: pick(".flash", "e", T.E), dot: pick(".dot", "v", T.V), ring: pick(".ring", "v", T.V) };
    $("board").classList.remove("won");
    // thinner track on big boards, a bit bolder on small ones
    trackKey = ""; laid = new Uint8Array(T.E);
    fitBoard();
  }

  function fitBoard() {
    if (!n) return;
    const wrap = $("board-wrap");
    const w = wrap.clientWidth - 10, h = wrap.clientHeight - 16;
    const tab = innerWidth >= 700 && innerHeight >= 700;                                // iPads: the board grows to fill the room
    const bw = Math.floor(Math.max(200, Math.min(w, h, tab ? 760 : Math.max(n * 70 + 80, 420))));   // a 4×4 still gets a good-sized board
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
          `<rect class="si" x="${L + px(b)}" y="${Tp + px(b)}" width="${Math.max(0, R - L - 2 * px(b))}" height="${Math.max(0, B - Tp - 2 * px(b))}" rx="${px(Math.max(0, Math.round(.5 * k * q)))}"/>`;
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
    const R = r => ({ l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom) });
    // the station's props stay clear of everything you read or tap (the glow-up's scenery places itself round these)
    const ui = [...document.querySelectorAll(".hf-btn, .hf-plate, .hf-orn, .tab, .hs-chip, .controls .btn, #hint, .optrow .lb")]
      .map(x => [x.getBoundingClientRect(), x.closest(".hf") ? "hf" : ""]).filter(([r]) => r.width > 0 && r.height > 0)
      .map(([r, k]) => Object.assign(R(r), { k }));
    const at = { boardTop: Math.round(b.top), skyTop: Math.round(st.bottom), board: R(b), ui };
    const key = [w, h, JSON.stringify(at)].join();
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
    $("svg").setAttribute("aria-label", `Puzzle board, ${n} by ${n}. ${Array.from(P).filter(v => v === 1).length} pieces of track laid.`);
    $("undo-btn").disabled = !hist.length || done;
    $("restart-btn").disabled = done || !P.some(v => v);
    $("hint-btn").disabled = done;
    updateTip(clueOn, deg);
  }

  // the engine always faces along the track, the way it's heading. Going left it is mirrored so it
  // stays upright; on an up-or-down piece it keeps the side it had on the last level piece.
  const headingOf = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const turnTo = (from, to) => from + ((((to - from) % 360) + 540) % 360 - 180);   // the short way round

  // which pieces of the real track are down: while you solve it's a plain brown line, and on the win
  // the track drops in round the loop and the engine hops on (Jaime)
  let laid = new Uint8Array(0);

  function mistakeCount() {
    const { clueOn, deg } = lineCounts(); let m = 0;
    for (let k = 0; k < n * n; k++) if (clues[k] >= 0 && clueOn[k] > clues[k]) m++;
    for (let v = 0; v < T.V; v++) if (deg[v] > 2) m++;
    return m;
  }

  // the friendly tip under the board
  const TIPS = [
    "A 0 means no track goes round that square, on any of its four sides.",
    "Long-press between two pegs to mark a place the track can't go.",
    "A peg with one piece of track must carry on: the circuit has no loose ends.",
    "A 3 in a corner of the board uses both of the corner's outside sides.",
    "Stuck? Hint lays a piece of track you can be sure of.",
  ];
  let tipOverride = "", tipTimer = 0;
  function say(msg, ms = 3200) { tipOverride = msg; clearTimeout(tipTimer); tipTimer = setTimeout(() => { tipOverride = ""; if (G) renderAll(); }, ms); $("hint").textContent = msg; }
  function updateTip(clueOn, deg) {
    if (tipOverride) return;
    let t;
    if (done) t = "Solved! Tap New for another.";
    else if (deg.some(d => d > 2)) t = "A peg can only have two pieces of track: one in and one out.";
    else if (clues.some((q, k) => q >= 0 && clueOn[k] > q)) t = "One of the numbers has too much track round it.";
    else if (hasClosedLoop()) t = "That loop is closed, but every number needs exactly its count. Try opening it up.";
    else if (!P.some(v => v === 1)) t = firstTips.on ? TH.words.startTip : "";
    else t = TIPS[Math.floor(hist.length / 6) % TIPS.length];
    $("hint").textContent = t;
  }

  // ---------- making moves ----------
  // a move is a list of [edge, before, after]
  let lastSound = 0;
  function sound(v) {
    const now = performance.now(); if (now - lastSound < 55) return; lastSound = now;
    if (v === 1) SND.sun(); else if (v === 2) SND.moon(); else SND.tick();
    SND.buzz("select");   // a tiny tick under the finger for every piece laid, crossed or picked up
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
    const before = mistakeCount(), prev = P[e];
    apply(e, v); sound(v);
    commit([[e, prev, v]], before);
  }
  function undo() {
    if (done || !hist.length) return;
    const move = hist.pop();
    for (let i = move.length - 1; i >= 0; i--) P[move[i][0]] = move[i][1];
    SND.tick(); SND.buzz("light"); renderAll(); persist();
  }
  function restart() {
    if (done || !P.some(v => v)) return;
    const move = []; for (let e = 0; e < T.E; e++) if (P[e]) { move.push([e, P[e], 0]); P[e] = 0; }
    hist.push(move); SND.tick(); SND.buzz("light"); renderAll(); persist();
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
    // a stroke we think is still held, but this is the same pointer pressing again or the only finger on the glass:
    // the phone never told us the last finger lifted, so let it go first
    if (ptr && (ev.pointerId === ptr.id || (ev.pointerType !== "mouse" && ev.isPrimary))) dropStale();
    if (done || busy || ptr) return;
    ev.preventDefault();
    const p = toUnits(ev), e = nearestEdge(p);
    if (ev.button === 2) { setOne(e, P[e] === 2 ? 0 : 2); return; }
    if (ev.button !== 0) return;
    try { svg.setPointerCapture(ev.pointerId); } catch { /* fine */ }
    ptr = { id: ev.pointerId, p0: p, edge: e, dot: nearestDot(p), drag: false, long: false, path: [], mode: null, first: new Map(), before: mistakeCount() };
    ptr.lp = setTimeout(() => {
      if (!ptr || ptr.drag) return;
      ptr.long = true;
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
    // a tap lays or lifts track (a cross only comes from a long-press or right-click: Jaime found the
    // crosses popping up on a second tap more confusing than helpful)
    if (!q.drag) { setOne(q.edge, P[q.edge] === 1 ? 0 : 1); return; }
    const move = []; q.first.forEach((prev, e) => { if (P[e] !== prev) move.push([e, prev, P[e]]); });
    commit(move, q.before);
  };
  svg.addEventListener("pointerup", endPtr);
  svg.addEventListener("pointercancel", endPtr);
  // track drawn so far stays, as on a normal lift; a press that never moved is just forgotten
  function dropStale() { if (ptr) endPtr({ pointerId: ptr.id, type: ptr.drag ? "pointerup" : "pointercancel" }); }
  // safety net: some phones (in the app) now and then never say the finger lifted, and the stroke stayed "held", so the
  // board stopped answering. With no finger on the glass nothing is held, and nothing stays held in the background.
  window.addEventListener("touchend", e => { if (e.touches.length === 0) setTimeout(dropStale, 0); });
  window.addEventListener("touchcancel", e => { if (e.touches.length === 0) dropStale(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) dropStale(); });
  window.addEventListener("pagehide", () => dropStale());
  window.addEventListener("blur", () => dropStale());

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
      if (P[e] !== v) { apply(e, v); sound(v); }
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
      say(wrong.length === 1 ? "This piece of track isn't part of the circuit. Tap it to pick it up." : `These ${wrong.length} pieces of track aren't part of the circuit.`); return; }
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
    firstTips.done(G);
    // tidy up: crosses go away so the loop shows clean
    for (let e = 0; e < T.E; e++) if (P[e] === 2) P[e] = 0;
    elapsed = Math.max(elapsed, clock.stop() * 1000); clock.reset(elapsed / 1000);   // the clock and the card show the same time
    const bk = bestKey(n, diff), prevBest = S.best[bk], newBest = !prevBest || elapsed < prevBest;
    if (newBest) S.best[bk] = Math.round(elapsed);
    S.endless[sd(n, diff)] = (S.endless[sd(n, diff)] || 0) + 1;
    S.wins = (S.wins || 0) + 1;
    persist();
    renderAll();
    SND.win();   // its first beat buzzes "medium": the loop is closed
    showWonBoard(false, prevBest);
  }

  function showWonBoard(instant, prevBest) {   // prevBest: this size + difficulty's best (ms) before this win
    $("board").classList.add("won");
    const inside = G.inside || "";
    const cells = []; for (let k = 0; k < n * n; k++) if (inside[k] === "1") cells.push(k);
    if (instant || reduced()) cells.forEach(k => el.cell[k].classList.add("in"));
    else { // the inside fills in like a ripple from the top-left (not onto a new board opened meanwhile)
      const fillGen = gen;
      cells.sort((a, b) => (Math.floor(a / n) + a % n) - (Math.floor(b / n) + b % n))
        .forEach(k => setTimeout(() => { if (gen === fillGen && el.cell[k]) el.cell[k].classList.add("in"); }, 40 * (Math.floor(k / n) + k % n)));
    }
    const myGen = gen, loop = loopVerts(), edgesInOrder = loop.map((v, i) => edgeBetween(v, loop[(i + 1) % loop.length]));
    // the track drops in at 70 ms a piece, but never takes longer than 1.6 s in all, so big boards don't wait (Jaime)
    const quick = instant || reduced(), DROP = Math.min(70, 1600 / Math.max(1, edgesInOrder.length));
    // the real track drops into place piece by piece round the circuit, then the engine rides it
    edgesInOrder.forEach((e, i) => {
      const lay = () => { if (gen !== myGen || !el.sl[e]) return; laid[e] = 1;
        [el.lo[e], el.lf[e], el.sl[e]].forEach(x => { x.classList.add("on"); if (!quick) { x.classList.remove("drop"); void x.getBBox(); x.classList.add("drop"); } });
        el.bl[e].classList.remove("on"); };
      if (quick) lay(); else setTimeout(lay, DROP * i);
    });
    const rideAt = quick ? 0 : DROP * edgesInOrder.length + 350;
    // on the win (not when a solved board is reopened) the engine leaves after its lap and the big one comes
    runWait = setTimeout(() => { if (gen === myGen) startRunner(!quick, instant ? "" : "win"); }, rideAt);
    renderChrome();
    const subs = TH.words.winSubs;
    let sub = `${subs[Math.floor(Math.random() * subs.length)]} ${fmt(elapsed)}`;
    if (hintsUsed) sub += hintsUsed === 1 ? ", with 1 hint" : `, with ${hintsUsed} hints`;
    const newBest = instant ? "" : HOUSE_CLOCK.bestHTML(elapsed / 1000, prevBest ? prevBest / 1000 : null);   // the house "New best time!" line
    if (newBest) sub += "<br>" + newBest;
    $("r-title").textContent = TH.words.winTitle;
    $("r-sub").innerHTML = sub;
    HOUSE_CLOCK.boardButton($("r-sub"));   // the app's Leaderboard button (house/js/leaderboard.js)
    if (instant) return;
    // the card waits so you can enjoy the ride: about one lap, at most 3 seconds after he hops on
    const cardAt = reduced() ? 0 : rideAt + 1000 * Math.min(lapSecs(edgesInOrder.length), 3);
    setTimeout(() => {
      if (gen !== myGen) return;
      skipOff();
      $("ribbon").classList.add("show"); ribbonAt = performance.now();
      // reduced motion: no drive-off, the big engine is simply parked on the card (and the small one gone)
      if (reduced()) { stopRunner(); bigTrain(myGen, true); SND.buzz("success"); }
    }, cardAt);
    // tap to skip after a 1.2 s grace (the line that closed the loop never skips it), with the house chip: the
    // track all laid, the inside filled, the card up with the big engine parked on it
    if (!quick) armSkip(myGen, () => {
      gen++; stopRunner();
      cells.forEach(k => el.cell[k] && el.cell[k].classList.add("in"));
      edgesInOrder.forEach(e => { if (!el.sl[e]) return; laid[e] = 1; [el.lo[e], el.lf[e], el.sl[e]].forEach(x => { x.classList.remove("drop"); x.classList.add("on"); }); el.bl[e].classList.remove("on"); });
      $("ribbon").classList.add("show"); ribbonAt = performance.now();
      bigTrain(gen, true); SND.buzz("success");
    });
  }
  let skipOff = () => {};
  function armSkip(myGen, onSkip) {
    skipOff();
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip";
    chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const eat = ev => { ev.stopPropagation(); ev.preventDefault(); };
    const go = e => {
      if (gen !== myGen) { skipOff(); return; }   // a new board meanwhile
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) return;
      skipOff(); e.preventDefault();
      // swallow the click that follows the tap, so it can't land on the card
      if (e.type === "pointerdown") { addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => removeEventListener("click", eat, true), 600); }
      onSkip();
    };
    addEventListener("pointerdown", go, true); addEventListener("keydown", go, true);
    skipOff = () => { clearTimeout(chipT); chip.remove(); removeEventListener("pointerdown", go, true); removeEventListener("keydown", go, true); skipOff = () => {}; };
  }
  function hideRibbon() { $("ribbon").classList.remove("show"); removeBig(); }

  // the engine rides round the finished circuit
  let runRAF = 0, runWait = 0;
  // one lap to celebrate: about 23% gentler than before (Jaime: "maybe a touch slower")
  // and capped, so on big boards the engine just goes faster and the whole win takes about as long as on 5x5 (Jaime)
  function lapSecs(L) { return Math.min(3.3, Math.max(3.1, L * 0.117)); }
  const CHUG = 0.17;   // seconds between puffs at the usual speed; a faster engine chugs a bit quicker (never under 0.1 s)
  function stopRunner() { cancelAnimationFrame(runRAF); clearTimeout(runWait); runRAF = 0; const l = $("runner-layer"); if (l) l.innerHTML = ""; stopFly(); }
  // mode "win": one celebration lap, then (if the card is up) it leaves the loop and drives off;
  // mode "amble": no lap, just the slow amble (back on the track after Admire it); otherwise lap then amble
  function startRunner(withSound, mode = "") {
    stopRunner();
    const pts = loopPoints(); if (pts.length < 3) return;
    const layer = $("runner-layer");
    layer.innerHTML = `<g class="runner"><g class="hop"><g class="flip">${TH.engineBear(n >= 10 ? 1.05 : 1.25)}</g></g></g>`;
    const g = layer.firstChild, flip = g.firstChild.firstChild, L = pts.length;
    // the loop runs clockwise, so the engine rides on the outer side of the track; at each corner it
    // turns smoothly through 90 degrees to face the new way (never mirrored: Jaime)
    const hd = pts.map((a, i) => headingOf(a, pts[(i + 1) % L]));
    const C = 0.35, ease = u => u * u * (3 - 2 * u);
    const at = { x: 0, y: 0, ang: 0 };
    const place = t => { const i = Math.floor(t) % L, f = t - Math.floor(t), a = pts[i], b = pts[(i + 1) % L];
      let j = i, k = i, u = 0;
      if (f < C) { j = (i - 1 + L) % L; u = 0.5 + f / (2 * C); }
      else if (f > 1 - C) { k = (i + 1) % L; u = (f - (1 - C)) / (2 * C); }
      u = ease(u);
      const ang = hd[j] + (turnTo(hd[j], hd[k]) - hd[j]) * u;
      flip.setAttribute("transform", `rotate(${ang.toFixed(2)})`);
      at.x = a[0] + (b[0] - a[0]) * f; at.y = a[1] + (b[1] - a[1]) * f; at.ang = ang;
      g.setAttribute("transform", `translate(${at.x} ${at.y})`); };
    place(0);
    if (reduced()) return;
    const t0 = performance.now(), lap = mode === "amble" ? 0 : lapSecs(L), myGen = gen;
    if (withSound) SND.toot();
    let puffs = 0, trailK = 0;
    const trail = STEAM_TRAIL && lap ? new Steam(layer, true) : null, sz = 0.2 * (n >= 10 ? 1.05 : 1.25);
    const chugEvery = lap ? Math.max(0.1, CHUG / Math.max(1, (L / lap) * 0.117)) : CHUG;
    const step = now => {
      const s = Math.max(0, (now - t0) / 1000);   // the first frame can be stamped just before t0
      if (mode === "win" && s >= lap && $("ribbon").classList.contains("show")) {
        stopRunner(); driveOff(myGen, pts[0], hd[L - 1], L / lap); return;
      }
      // one celebration lap, then a slow amble while you admire it
      const pos = s < lap ? (s / lap) * L : L + (s - lap) * 0.85;
      place(pos);
      // a soft chugga-chugga for the celebration lap
      const due = Math.floor(s / chugEvery);
      if (due > puffs) { puffs = due; if (withSound && s < lap) SND.chug(puffs % 2 === 1); }
      // a little puff from the chimney every couple of squares during the lap (by distance, so a fast lap isn't a smear)
      if (trail) {
        if (s < lap && pos >= trailK * 2) {
          trailK++;
          const c = Math.cos(at.ang * Math.PI / 180), sn = Math.sin(at.ang * Math.PI / 180), lx = 13.5 * sz, ly = -28 * sz + 1;
          trail.puff(at.x + lx * c - ly * sn, at.y + lx * sn + ly * c, { r0: 0.6, r1: 1.5, up: 3.6, back: [-c * 2.4, -sn * 2.4], life: 900, sw: 0.2 });
        }
        trail.tick(now);
      }
      runRAF = requestAnimationFrame(step);
    };
    runRAF = requestAnimationFrame(step);
  }

  // ---------- after the lap: off it goes, and the big engine parks on the card (Jaime) ----------
  // The lap always ends at the top-left start dot, coming up the left side and turning right (the loop runs
  // clockwise from there), so the engine finishes that turn and carries straight on, off the right edge.
  const SVGNS = "http://www.w3.org/2000/svg";
  const STEAM_TRAIL = true;    // the little engine puffs a trail as it does its lap (Jaime's pick)
  // steam puffs and wheel sparks, in the units of the svg group they're drawn into. Each puff is one round
  // white blob with the house outline: it grows, drifts up and away, stays solid a while, then fades out.
  // Sparks are tiny yellow flecks (outlined) that flick back off the rails and fade quickly. Flat, no glow.
  function Steam(host, behind) {
    const g = document.createElementNS(SVGNS, "g"), parts = [];
    if (behind) host.insertBefore(g, host.firstChild); else host.appendChild(g);
    const el = tag => { const e = document.createElementNS(SVGNS, tag); g.appendChild(e); return e; };
    this.puff = (x, y, o) => {
      const c = el("circle"); c.setAttribute("fill", "#fffaf3"); c.setAttribute("stroke", "#7a4e32"); c.setAttribute("stroke-width", o.sw || 0.6);
      parts.push({ kind: 0, c, x, y, born: performance.now(), ...o });
    };
    this.spark = (x, y, vx, vy, life) => {
      const o = el("path"), c = el("path");
      o.setAttribute("stroke", "#7a4e32"); o.setAttribute("stroke-width", 2.6); o.setAttribute("stroke-linecap", "round");
      c.setAttribute("stroke", "#ffd36b"); c.setAttribute("stroke-width", 1.4); c.setAttribute("stroke-linecap", "round");
      parts.push({ kind: 1, o, c, x, y, vx, vy, life, born: performance.now() });
    };
    this.tick = now => {
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i], u = (now - p.born) / p.life;
        if (u >= 1) { p.c.remove(); if (p.o) p.o.remove(); parts.splice(i, 1); continue; }
        if (u < 0) continue;
        if (p.kind === 0) {
          const e = 1 - Math.pow(1 - u, 2.2);                     // quick at first, then lazy
          const op = u < 0.4 ? 1 : 1 - (u - 0.4) / 0.6;
          p.c.setAttribute("cx", (p.x + p.back[0] * e).toFixed(2));
          p.c.setAttribute("cy", (p.y + p.back[1] * e - p.up * e).toFixed(2));
          // grows, then shrinks a little as it fades, so no faint rings linger
          p.c.setAttribute("r", ((p.r0 + (p.r1 - p.r0) * Math.min(1, u * 1.5)) * (u < 0.4 ? 1 : 1 - 0.35 * (u - 0.4) / 0.6)).toFixed(2));
          p.c.setAttribute("opacity", op.toFixed(3));
        } else {
          const t = (now - p.born) / 1000, x = p.x + p.vx * t, y = p.y + p.vy * t + 40 * t * t;
          const d = `M${x.toFixed(2)} ${y.toFixed(2)}l${(p.vx * 0.13).toFixed(2)} ${((p.vy + 80 * t) * 0.13).toFixed(2)}`;
          [p.o, p.c].forEach(e => { e.setAttribute("d", d); e.setAttribute("opacity", (1 - u).toFixed(3)); });
        }
      }
      return parts.length;
    };
  }
  // the big stop's steam: lots of puffs, so they're painted on one canvas over the whole screen (kept smooth on a
  // phone). Each puff shoots up out of the chimney, small, then floats on up off the top of the screen, spreading
  // sideways more and more as it climbs and growing to about three times its size by the top (Jaime).
  // It sits inside the card, behind its words, so it moves with it and goes when it does.
  function Cloud(rib) {
    const cv = document.createElement("canvas"), ctx = cv.getContext("2d"), parts = [], dpr = Math.min(2, devicePixelRatio || 1);
    const r = rib.getBoundingClientRect(), bx = rib.clientLeft, by = rib.clientTop;
    // the canvas covers the screen exactly: it is placed from the card's inner edge, so the card's border is taken off
    // (it used to sit a border's width right and down, which made the page 3px wider than the phone while the card was
    // up; an iPhone shrinks the whole game to fit a page like that). The puffs are painted where they always were.
    cv.id = "big-steam"; cv.setAttribute("aria-hidden", "true");
    cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr);
    cv.style.cssText = `position:absolute;left:${-r.left - bx}px;top:${-r.top - by}px;width:${innerWidth}px;height:${innerHeight}px;pointer-events:none;z-index:-1`;
    rib.insertBefore(cv, rib.firstChild);
    this.puff = (x, y, o) => parts.push({ x, y, born: performance.now(), rise: y + 40 + o.r1, ...o });
    this.tick = now => {
      if (!cv.isConnected) return 0;
      ctx.setTransform(dpr, 0, 0, dpr, bx * dpr, by * dpr); ctx.clearRect(-bx, -by, innerWidth, innerHeight);
      ctx.fillStyle = "#fffaf3"; ctx.strokeStyle = "#7a4e32"; ctx.lineWidth = 1.2;
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i], u = (now - p.born) / p.life;
        if (u >= 1) { parts.splice(i, 1); continue; }
        const e = 1 - Math.pow(1 - Math.min(1, u * 3), 2.2);          // the push up out of the chimney
        const up = Math.pow(u, 1.15);                                  // then a steady float up and off the top
        const x = p.x + p.dx * e + p.drift * Math.pow(up, 1.6), y = p.y + p.dy * e - p.rise * up;   // spreads out as it climbs
        const rad = (p.r0 + (p.r1 - p.r0) * Math.min(1, u * 4)) * (1 + (p.grow - 1) * up);
        if (y + rad < -2) { parts.splice(i, 1); continue; }
        ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      return parts.length;
    };
  }
  let flyRAF = 0, flyWait = 0;
  function stopFly() { cancelAnimationFrame(flyRAF); clearTimeout(flyWait); flyRAF = 0; const f = $("fly"); if (f) f.remove(); removeBig(); }
  function removeBig() { const b = $("big-train"); if (b) { cancelAnimationFrame(b._raf); b.remove(); } const c = $("big-steam"); if (c) c.remove(); }
  function driveOff(myGen, p0, inHd, edgesPerSec) {
    const m = $("svg").getScreenCTM(); if (!m) return;
    const k = m.a, size = n >= 10 ? 1.05 : 1.25;
    const fly = document.createElementNS(SVGNS, "svg");
    fly.id = "fly"; fly.setAttribute("class", "fly"); fly.setAttribute("aria-hidden", "true");
    fly.innerHTML = `<g>${TH.engineBear(size)}</g>`;
    document.body.appendChild(fly);
    const g = fly.firstChild, y = m.f + p0[1] * k, x0 = m.e + p0[0] * k, v0 = edgesPerSec * U * k;   // px per second
    const C = 0.35, ease = u => u * u * (3 - 2 * u), half = 5 * size * k;
    let x = x0, last = performance.now(); const t0 = last;
    const step = now => {
      if (gen !== myGen) return;
      const dt = Math.min(0.05, (now - last) / 1000), s = (now - t0) / 1000; last = now;
      x += v0 * (1 + 1.2 * Math.min(1, s / 0.8)) * dt;      // picks up speed as it goes
      const p = (x - x0) / (U * k);                         // squares travelled since the corner
      const ang = p < C ? inHd + (turnTo(inHd, 0) - inHd) * ease(0.5 + p / (2 * C)) : 0;
      g.setAttribute("transform", `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${ang.toFixed(2)}) scale(${k.toFixed(4)})`);
      if (x - half > innerWidth) { fly.remove(); flyRAF = 0; flyWait = setTimeout(() => bigTrain(myGen, false), 350); return; }
      flyRAF = requestAnimationFrame(step);
    };
    step(t0);
  }
  // the big engine rides on the card's top edge as if it were the track: in from the left, eases to a stop
  // in the middle, rocks once on its springs and stays parked. It goes when the card does.
  function bigTrain(myGen, still) {
    const rib = $("ribbon");
    if (gen !== myGen || !rib.classList.contains("show")) return;
    removeBig();
    const W = Math.round(Math.min(130, rib.offsetWidth * 0.45));
    const big = document.createElementNS(SVGNS, "svg");
    big.id = "big-train"; big.setAttribute("class", "big-train"); big.setAttribute("aria-hidden", "true");
    big.setAttribute("viewBox", "-25 -38 50 39");     // the engine's own units: wheels on y = 1, centred on x = 0
    big.setAttribute("width", W); big.setAttribute("height", Math.round(W * 39 / 50));
    big.innerHTML = `<g>${TH.engineBear(5)}</g>`;
    rib.appendChild(big);
    if (still || reduced()) return;   // reduced motion: parked, and no puffs or sparks
    const bob = big.firstChild, px = 50 / W;          // one screen pixel in the engine's units
    const steam = new Cloud(rib), sparks = new Steam(big, false), rnd = (a, b) => a + Math.random() * (b - a);
    // the stop (Jaime: "way more puffs... floating all the way to the top of the screen"): 190 puffs from the
    // chimney over about 1.7 s, fanned wide, each rising right up and off the top of the screen
    const puffAt = Array.from({ length: 190 }, (_, i) => 1220 + i * 9 + rnd(0, 12));
    const sparkAt = [880, 1000, 1120];                 // three quick bursts off the wheels while it brakes
    const chugAt = [60, 300, 580, 900];                // its chugs as it rolls in (sound only)
    let nextPuff = 0, nextSpark = 0, nextChug = 0, parked = false;
    const r = rib.getBoundingClientRect(), dx0 = -(r.left + r.width / 2 + W / 2 + 10);
    const DUR = 1300, ROCK = 420, t0 = performance.now(), easeOut = u => 1 - Math.pow(1 - u, 3);
    const step = now => {
      if (gen !== myGen || !big.isConnected) return;
      const s = now - t0, u = Math.min(1, s / DUR), k = (s - DUR) / ROCK;
      let by = 0, rock = 0;
      if (u < 1) by = -Math.abs(Math.sin(s / 170 * Math.PI)) * 1.6 * Math.min(1, 3 * (1 - u) * (1 - u) + 0.2);   // chugging along
      if (u >= 1 && !parked) { parked = true; SND.buzz("success"); SND.park(); }   // the very end: the big engine stops (a soft thunk and a sigh of steam)
      while (nextChug < chugAt.length && s >= chugAt[nextChug]) { nextChug++; SND.chug(false); }   // soft chugs as it rolls in, slowing down
      if (u >= 1 && k < 1) { rock = Math.sin(k * Math.PI * 2) * (1 - k) * 2.2; by = -Math.abs(Math.sin(k * Math.PI)) * 2 * (1 - k); }
      big.style.transform = `translateX(calc(-50% + ${(dx0 * (1 - easeOut(u))).toFixed(1)}px))`;
      bob.setAttribute("transform", `translate(0 ${(by * px).toFixed(2)}) rotate(${rock.toFixed(2)})`);
      while (nextSpark < sparkAt.length && s >= sparkAt[nextSpark]) {
        if (nextSpark++ === 0) SND.brake();   // the brakes' soft hiss, once, with the first sparks
        [-14, -4.5, 5.5, 15].forEach(wx => { for (let i = 0; i < 2; i++) sparks.spark(wx - 4.6, 0.4, -rnd(14, 24), -rnd(12, 21), rnd(340, 480)); });
      }
      while (nextPuff < puffAt.length && s >= puffAt[nextPuff]) {
        nextPuff++;
        // straight up out of the chimney in a narrow cone (Jaime): within about 18 degrees of vertical
        const a = (-90 + rnd(-18, 18)) * Math.PI / 180, d = rnd(16, 46) / px;
        const b = big.getBoundingClientRect();          // the chimney, on screen
        steam.puff(b.left + (13.5 + 25 + rnd(-0.8, 0.8)) / 50 * b.width, b.top + (-28.5 + 38 + by * px) / 39 * b.height,
          { r0: rnd(1.0, 1.4) / px, r1: rnd(2.0, 2.8) / px, dx: Math.cos(a) * d, dy: Math.sin(a) * d,
            drift: rnd(-0.32, 0.32) * innerWidth, grow: rnd(2.5, 3), life: rnd(2800, 4300) });
      }
      const alive = steam.tick(now) + sparks.tick(now);
      if (k < 1 || alive || nextPuff < puffAt.length) big._raf = requestAnimationFrame(step);
    };
    step(t0);
  }
  const loopPoints = () => loopVerts().map(dotXY);
  function loopVerts() {
    const adj = Array.from({ length: T.V }, () => []);
    for (let e = 0; e < T.E; e++) if (P[e] === 1) { const [a, b] = T.ends[e]; adj[a].push(b); adj[b].push(a); }
    let s = adj.findIndex(x => x.length === 2); if (s < 0) return [];
    // start at the top-left-most dot of the loop
    for (let v = 0; v < T.V; v++) if (adj[v].length === 2) { s = v; break; }
    const pts = []; let prev = -1, cur = s;
    do { pts.push(cur); const nx = adj[cur][0] !== prev ? adj[cur][0] : adj[cur][1]; prev = cur; cur = nx; } while (cur !== s && pts.length <= T.V);
    // always clockwise (right first from the top-left corner), so the engine rides the outside
    return pts.length > 1 && pts[1] !== s + 1 ? [s].concat(pts.slice(1).reverse()) : pts;
  }

  // ---------- size and difficulty pickers ----------
  function renderChrome() {
    $("sizes").innerHTML = SIZES.map(s => `<button class="tab ${s === n ? "active" : ""}" data-n="${s}">${s}×${s}</button>`).join("");
    $("diffs").innerHTML = DIFFS.map(d => `<button class="tab ${d === diff ? "active" : ""}" data-d="${d}">${DIFF_NAME[d]}</button>`).join("");
    const best = S.best[bestKey(n, diff)];
    clock.best = best ? best / 1000 : null;
    HOUSE_STATUS.chip($("num"), [["Solved", S.endless[sd(n, diff)] || 0]]);
    paintScenery();   // the tabs and pills are in now: the station's props place themselves round them
  }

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
    loadGame(n, diff, true);
  }
  // New asks first in the house sheet, but only when this board has track on it
  $("new-btn").addEventListener("click", () => {
    if (busy) return;
    if (!done && P && P.some(v => v)) { SND.tap(); $("new-ask").returnValue = ""; $("new-ask").showModal(); }
    else next();
  });
  $("new-ask").addEventListener("close", () => { if ($("new-ask").returnValue === "yes") { firstTips.done(G); next(); } });
  $("next-btn").addEventListener("click", next);
  // the card (and the big engine on it) goes away; the little engine pops back on the track and ambles round
  $("admire-btn").addEventListener("click", () => { SND.tap(); hideRibbon(); if (done && !$("runner-layer").firstChild) startRunner(false, "amble"); });
  // a tap around the win card closes it, the same as Admire it (wins.md); a tap on the card or a button does what it did.
  // A tap in the card's first moment is ignored, so the tap that skipped the show never closes the card it brought.
  let ribbonAt = 0;
  document.addEventListener("click", (e) => {
    if (!$("ribbon").classList.contains("show") || performance.now() - ribbonAt < 400) return;
    if (e.target.closest("#ribbon, button, a, input, select, label, dialog")) return;
    $("admire-btn").click();
  });
  $("undo-btn").addEventListener("click", undo);
  $("restart-btn").addEventListener("click", restart);
  $("hint-btn").addEventListener("click", hint);
  document.addEventListener("keydown", ev => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") { ev.preventDefault(); undo(); }
  });

  // ---------- help and settings ----------
  // ---------- the How to play demo: a tiny 3×3 circuit, just like the game ----------
  // The brown line draws itself, a long-press puts a little cross where the track can't go, then the
  // real track drops in piece by piece and the engine hops on for a lap. It loops while the sheet is open.
  const DEMO = { nums: [[3, 2, 1], [2, 3, 1], [0, 1, 0]], pts: [[0, 0], [10, 0], [20, 0], [20, 10], [20, 20], [10, 20], [10, 10], [0, 10]],
    cross: [10, 25], LOOP: 11 };
  function demoSVG() {
    const { nums, pts, cross } = DEMO;
    let s = `<svg viewBox="-6 -6 42 42"><rect class="dmat" x="-5.4" y="-5.4" width="40.8" height="40.8" rx="5"/>`;
    nums.forEach((row, r) => row.forEach((q, c) => { s += `<text class="clue dclue" x="${c * 10 + 5}" y="${r * 10 + 5.3}">${q}</text>`; }));
    const d = "M" + pts.map(p => p.join(" ")).join("L") + "Z";
    s += `<path class="dline dline-o" pathLength="100" d="${d}"/><path id="d-line" class="dline" pathLength="100" d="${d}"/>`;
    for (let r = 0; r <= 3; r++) for (let c = 0; c <= 3; c++) s += `<circle class="dot" cx="${c * 10}" cy="${r * 10}" r="${PEG}"/>`;
    s += `<circle id="d-press" class="dpress" cx="${cross[0]}" cy="${cross[1]}" r="2.6"/>`;
    s += `<path id="d-cross" class="cross on" d="M${cross[0] - 1.3} ${cross[1] - 1.3}L${cross[0] + 1.3} ${cross[1] + 1.3}M${cross[0] + 1.3} ${cross[1] - 1.3}L${cross[0] - 1.3} ${cross[1] + 1.3}"/>`;
    // the real track, one piece per side of the loop (same look as the board: grey rails, wooden slats on top)
    const k = U / 28, rd = 3.4 * k, ext = 3.4 * k, slL = 13 * k, slW = 4 * k;
    let o = "", f = "", sl = "";
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % pts.length], h = a[1] === b[1];
      const path = h ? `M${Math.min(a[0], b[0]) - ext} ${a[1] - rd}H${Math.max(a[0], b[0]) + ext}M${Math.min(a[0], b[0]) - ext} ${a[1] + rd}H${Math.max(a[0], b[0]) + ext}`
        : `M${a[0] - rd} ${Math.min(a[1], b[1]) - ext}V${Math.max(a[1], b[1]) + ext}M${a[0] + rd} ${Math.min(a[1], b[1]) - ext}V${Math.max(a[1], b[1]) + ext}`;
      o += `<path class="lo on dpiece" data-i="${i}" d="${path}" stroke-width=".85"/>`;
      f += `<path class="lf on dpiece" data-i="${i}" d="${path}" stroke-width=".4"/>`;
      let g = "";
      for (const t of [0.25, 0.75]) {
        const cx = a[0] + (b[0] - a[0]) * t, cy = a[1] + (b[1] - a[1]) * t, w = h ? slW : slL, ht = h ? slL : slW;
        g += `<rect class="so" x="${cx - w / 2}" y="${cy - ht / 2}" width="${w}" height="${ht}" rx=".3"/><rect class="si" x="${cx - w / 2 + .18}" y="${cy - ht / 2 + .18}" width="${w - .36}" height="${ht - .36}" rx=".15"/>`;
      }
      sl += `<g class="sl on dpiece" data-i="${i}">${g}</g>`;
    });
    s += `<g>${o}</g><g>${f}</g><g>${sl}</g><g id="d-train"></g>`;
    return s + `</svg>`;
  }
  $("demo").innerHTML = demoSVG();
  let demoRAF = 0;
  function demoFrame(t) {   // t: seconds into the loop
    const { pts, LOOP } = DEMO, L = pts.length, svgD = $("demo").firstChild; if (!svgD) return;
    const clamp = x => Math.max(0, Math.min(1, x)), ease = u => u * u * (3 - 2 * u);
    const DRAW = [0.5, 3.0], PRESS = 3.2, DROP = 5.0, STEP = 0.14, FALL = 0.35, RIDE = DROP + L * STEP + 0.45, LAP = 3.2, OUT = LOOP - 0.6;
    const fadeOut = 1 - clamp((t - OUT) / 0.5);
    // the brown line draws itself, then gives way to the track
    const line = svgD.querySelector("#d-line");
    line.style.strokeDashoffset = 100 - 100 * ease(clamp((t - DRAW[0]) / (DRAW[1] - DRAW[0])));
    line.style.opacity = t < DROP + L * STEP ? 1 : 0;
    const lineO = svgD.querySelector(".dline-o");   // the plank's outline draws along with it
    if (lineO) { lineO.style.strokeDashoffset = line.style.strokeDashoffset; lineO.style.opacity = line.style.opacity; }
    // a long-press: a little ring, then the cross; crosses tidy away on the win, as in the game
    const pr = clamp((t - PRESS) / 0.45);
    const press = svgD.querySelector("#d-press");
    press.style.opacity = pr > 0 && pr < 1 ? 0.55 * (1 - pr) + 0.2 : 0;
    press.setAttribute("r", (1 + 2 * pr).toFixed(2));
    svgD.querySelector("#d-cross").style.opacity = t > PRESS + 0.4 && t < DROP ? 1 : 0;
    // the numbers fade back once the circuit is done
    svgD.querySelectorAll(".dclue").forEach(c => c.style.opacity = t > DROP ? 0.25 + 0.75 * (1 - fadeOut) : 1);
    // the track drops in round the loop
    svgD.querySelectorAll(".dpiece").forEach(p => {
      const u = clamp((t - DROP - +p.dataset.i * STEP) / FALL);
      p.style.opacity = (u > 0 ? Math.min(1, u * 2.2) : 0) * fadeOut;
      p.style.transform = `translateY(${(-6 * (1 - ease(u))).toFixed(2)}px)`;
    });
    // the engine hops on and rides one lap, turning at the corners, then waits
    const tr = svgD.querySelector("#d-train");
    if (t < RIDE) { if (tr.firstChild) tr.innerHTML = ""; return; }
    if (!tr.firstChild) tr.innerHTML = `<g class="runner"><g class="hop"><g class="flip">${TH.engineBear(1.05)}</g></g></g>`;
    const pos = Math.min(L, ((t - RIDE) / LAP) * L), i = Math.floor(pos) % L, fr = pos - Math.floor(pos), a = pts[i], b = pts[(i + 1) % L];
    const hd = pts.map((p, j) => headingOf(p, pts[(j + 1) % L])), C = 0.35;
    let j = i, kk = i, u = 0;
    if (fr < C) { j = (i - 1 + L) % L; u = 0.5 + fr / (2 * C); } else if (fr > 1 - C) { kk = (i + 1) % L; u = (fr - (1 - C)) / (2 * C); }
    const ang = pos >= L ? hd[0] : hd[j] + (turnTo(hd[j], hd[kk]) - hd[j]) * ease(u);
    const [x, y] = pos >= L ? pts[0] : [a[0] + (b[0] - a[0]) * fr, a[1] + (b[1] - a[1]) * fr];
    const run = tr.firstChild; run.setAttribute("transform", `translate(${x} ${y})`); run.style.opacity = fadeOut;
    run.firstChild.firstChild.setAttribute("transform", `rotate(${ang.toFixed(2)})`);
  }
  function startDemo() {
    cancelAnimationFrame(demoRAF);
    if (reduced()) { demoFrame(DEMO.LOOP - 0.9); return; }   // still: the finished circuit with the engine on it
    const t0 = performance.now();
    const tick = now => { demoFrame(((now - t0) / 1000) % DEMO.LOOP); demoRAF = requestAnimationFrame(tick); };
    demoRAF = requestAnimationFrame(tick);
  }
  function stopDemo() { cancelAnimationFrame(demoRAF); demoRAF = 0; }
  const openHelp = () => { $("help").showModal(); $("help").scrollTop = 0; startDemo(); };
  $("help-btn").addEventListener("click", () => { SND.tap(); openHelp(); });
  // How to play closes on a tap anywhere: the card or the dim around it
  $("help").addEventListener("click", () => $("help").close());
  $("help").addEventListener("close", () => { stopDemo(); if (!S.seenHelp) { S.seenHelp = true; save(); } });
  $("settings-btn").addEventListener("click", () => {
    SND.tap();
    $("opt-sound").checked = S.opts.sound; $("opt-mistakes").checked = S.opts.mistakes; $("opt-fade").checked = S.opts.fade;
    $("settings").showModal();
  });
  HOUSE_CLOCK.mountSwitch($("settings"), $("settings-done"));   // "Show the clock", one switch for the whole arcade
  $("opt-sound").addEventListener("change", e => { S.opts.sound = e.target.checked; SND.set(S.opts.sound); save(); if (S.opts.sound) SND.tap(); });
  $("opt-mistakes").addEventListener("change", e => { S.opts.mistakes = e.target.checked; save(); renderAll(); });
  $("opt-fade").addEventListener("change", e => { S.opts.fade = e.target.checked; save(); renderAll(); });

  // ---------- go ----------
  // for the smoke robot (tools/smoke/hooks.json) and testing
  window.__choo = { get clues() { return G && G.clues; }, get done() { return done; }, solveIt() { if (done) return 0; for (let e = 0; e < T.E; e++) P[e] = sol[e] === "1" ? 1 : 0; renderAll(); checkWin(); return 1; } };
  loadGame(S.cur.n, S.cur.diff);
  if (!S.seenHelp) openHelp();
})();
