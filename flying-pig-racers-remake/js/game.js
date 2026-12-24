/* Flying Pig Racers: a cute light-cycle sky race.
 * Every pig flies one tile per step and leaves a cloud trail. Bump into any trail, the edge of
 * the sky or an obstacle and you're out. Be the last pig flying to win the round.
 */
(function () {
  "use strict";
  const A = window.PigArt;
  const $ = (id) => document.getElementById(id);
  const SAVE_KEY = "flyingpigs.save";
  const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const RIVALS = ["peach", "mint", "lilac"];
  const HEARTS = 3;
  const params = new URLSearchParams(location.search);
  const SHOT = params.has("shot");
  const AUTO = params.has("auto"); // testing: Rosie flies herself
  // try other looks live: ?pig=v4&trail=puff&sky=sunset
  for (const k of ["pig", "trail", "sky"]) if (params.get(k)) A.ART[k] = params.get(k);

  // ---------- saved stuff ----------
  let save = { best: 0, bestRound: 0, seenHowto: false, sound: true };
  try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY)) || {}); } catch (e) { /* ignore */ }
  function writeSave() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ } }

  // ---------- sound (made on the fly, no files) ----------
  let actx;
  // The loudness standard shared by all of Jaime's games (hub notes: volume-standard.md): one
  // master volume, a gentle compressor so fanfares never get harsh, then a safety limiter.
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  // master volume, tuned so the turn "fwip" (the sound you hear most) measures -32
  const VOLUME = 0.4;
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but
  // silent. Browsers only let audio (re)start inside a real tap or key press (not a swipe), so
  // after the page comes back, the next tap builds a fresh audio context and plays a silent blip.
  let audioStale = false;
  function makeAudio() {
    if (actx) { try { actx.close(); } catch (e) { /* ignore */ } }
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const b = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource();
    src.buffer = b; src.connect(actx.destination); src.start(0);
    actx.__out = actx.createGain(); actx.__out.gain.value = VOLUME; outChain(actx, actx.__out);
    audioStale = false;
  }
  function wakeAudio(fromGesture) {
    if (!actx || (fromGesture && (audioStale || actx.state !== "running"))) makeAudio();
    if (actx.state !== "running") actx.resume().catch(() => {});
  }
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const unlock = () => { if (save.sound) { try { wakeAudio(true); } catch (e) { /* ignore */ } } };
  // these count as a real "tap" for the browser; pointerdown and swipes don't
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));

  // phones won't restart sound from a swipe, so if a swipe finds the sound asleep, say how to wake it
  let hinted = false;
  function hintTap() {
    if (hinted || !touch) return;
    hinted = true;
    const el = document.getElementById("toast");
    el.hidden = true; void el.offsetWidth;
    el.innerHTML = (window.HOUSE_ICONS ? HOUSE_ICONS.svg("sound") + " " : "") + "Tap anywhere to bring the sound back"; el.hidden = false;
    setTimeout(() => (el.hidden = true), 2600);
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });
  function sound(kind) {
    if (!save.sound || SHOT) return;
    if (actx && (audioStale || actx.state !== "running") && kind === "turn") hintTap();
    try {
      wakeAudio(false);
      const t = actx.currentTime, out = actx.__out;
      const tone = (f, start, dur, type, vol, f2) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || "sine";
        o.frequency.setValueAtTime(f, t + start);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + start + dur);
        g.gain.setValueAtTime(0.0001, t + start);
        g.gain.exponentialRampToValueAtTime(vol || 0.12, t + start + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
        o.connect(g).connect(out);
        o.start(t + start); o.stop(t + start + dur + 0.03);
      };
      const noise = (start, dur, vol, freq) => {
        const n = Math.floor(actx.sampleRate * dur);
        const buf = actx.createBuffer(1, n, actx.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
        const src = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
        src.buffer = buf; f.type = "bandpass"; f.frequency.value = freq || 1200; f.Q.value = 0.8;
        g.gain.value = vol;
        src.connect(f).connect(g).connect(out);
        src.start(t + start);
      };
      switch (kind) {
        case "turn": tone(620, 0, 0.08, "triangle", 0.13, 820); break;
        case "tick": tone(660, 0, 0.16, "sine", 0.075); break;
        case "go": tone(880, 0, 0.3, "sine", 0.068); tone(1320, 0.02, 0.32, "sine", 0.045); tone(1760, 0.05, 0.25, "triangle", 0.022); break;
        case "faster": tone(990, 0, 0.07, "triangle", 0.07); tone(1320, 0.08, 0.1, "triangle", 0.07); break;
        case "poof": noise(0, 0.25, 0.1, 1400); tone(520, 0, 0.32, "sine", 0.052, 190); break;
        case "bonk": noise(0, 0.18, 0.18, 700); tone(300, 0, 0.35, "triangle", 0.105, 110); tone(1200, 0.12, 0.25, "sine", 0.033, 1500); break;
        case "win": [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.09, 0.32, "triangle", 0.1)); tone(1568, 0.5, 0.5, "sine", 0.07); break;
        case "tie": tone(587, 0, 0.18, "triangle", 0.09); tone(587, 0.2, 0.25, "triangle", 0.08); break;
        case "over": {
          const o = actx.createOscillator(), g = actx.createGain(), lfo = actx.createOscillator(), lg = actx.createGain();
          o.type = "triangle"; o.frequency.setValueAtTime(440, t); o.frequency.exponentialRampToValueAtTime(220, t + 0.9);
          lfo.frequency.value = 6; lg.gain.value = 8; lfo.connect(lg).connect(o.frequency);
          g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.075, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + 1);
          o.connect(g).connect(out); o.start(t); lfo.start(t); o.stop(t + 1.05); lfo.stop(t + 1.05);
          break;
        }
        case "click": tone(760, 0, 0.06, "sine", 0.07); break;
      }
    } catch (e) { /* sound is a nice-to-have */ }
  }
  // the house soft tap for buttons that make no sound of their own (house-kit.js)
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => sound("click"));

  // ---------- page bits ----------
  const canvas = $("canvas"), ctx = canvas.getContext("2d");
  const board = $("board");
  const screens = { title: $("screen-title"), howto: $("screen-howto"), result: $("screen-result"), pause: $("screen-pause") };
  const ICONS = {
    soundOn: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#ff8fab" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><path d="M16 9c1.5 1.5 1.5 4.5 0 6M18.5 6.5c3 3 3 8 0 11" fill="none" stroke="#7a4e32" stroke-width="2" stroke-linecap="round"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z" fill="#e8dcd2" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="#7a4e32" stroke-width="2" stroke-linecap="round"/></svg>',
    pause: '<svg viewBox="0 0 24 24"><rect x="6" y="5" width="4" height="14" rx="1.5" fill="#7aa8e0" stroke="#7a4e32" stroke-width="2"/><rect x="14" y="5" width="4" height="14" rx="1.5" fill="#7aa8e0" stroke="#7a4e32" stroke-width="2"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z" fill="#7aa8e0" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24"><path d="M12 20C3 14 2.5 7 7 6c2.4-.5 4 1 5 2.6C13 7 14.6 5.5 17 6c4.5 1 4 8-5 14z" fill="#ff7f9c" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/></svg>',
  };
  const touch = window.matchMedia("(pointer: coarse)").matches || "ontouchstart" in window;
  if (touch) document.body.classList.add("touch");

  function show(name) {
    for (const k in screens) screens[k].hidden = k !== name;
  }
  function anyScreen() { for (const k in screens) if (!screens[k].hidden) return k; return null; }

  // ---------- run + round state ----------
  let cols = 26, rows = 16, cell = 30, dpr = 1;
  let run = null;   // { round, score, hearts }
  let R = null;     // the current round
  let phase = "title"; // title | count | play | paused | end
  let sky = null;   // cached background

  function pickGrid() {
    const { w, h } = available();
    const aspect = w / h;
    if (aspect >= 1) { rows = 16; cols = Math.max(18, Math.min(28, Math.round(16 * aspect))); }
    else { cols = 16; rows = Math.max(18, Math.min(26, Math.round(16 / aspect))); }
  }
  function available() {
    const vw = window.innerWidth, vh = window.innerHeight;
    // the page's own padding grows under an iPhone notch and home bar (8px and 10px without them): count the extra,
    // or the sky is sized too tall and the page scrolls
    const cs = getComputedStyle(document.querySelector(".app")), px = (v) => parseFloat(v) || 0;
    const safe = Math.max(0, px(cs.paddingTop) - 8) + Math.max(0, px(cs.paddingBottom) - 10), safeX = Math.max(0, px(cs.paddingLeft) - 8) + Math.max(0, px(cs.paddingRight) - 8);
    const header = document.querySelector(".top").offsetHeight + document.querySelector(".foot").offsetHeight + 34 + safe;
    const side = touch && vw > vh * 1.15;
    document.body.classList.toggle("side-pad", side);
    let w = Math.min(vw - 22 - safeX, 1100), h = vh - header;
    if (touch) { if (side) w -= 208; else h -= 204; }
    return { w: Math.max(200, w), h: Math.max(200, h) };
  }
  function layout() {
    const { w, h } = available();
    cell = Math.max(12, Math.min(36, Math.floor(Math.min(w / cols, h / rows))));
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = cols * cell, H = rows * cell;
    board.style.width = W + 6 + "px"; board.style.height = H + 6 + "px";
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    sky = null;
  }
  let settle = 0;
  window.addEventListener("resize", () => {
    layout(); draw(performance.now());
    // a turned phone can report its old size for a moment: measure once more when it has settled
    clearTimeout(settle); settle = setTimeout(() => { layout(); draw(performance.now()); }, 300);
  });

  // round settings: gentle at first, sneakier and quicker later
  function settings(round) {
    const startStep = Math.max(88, 168 - (round - 1) * 7);
    return {
      rival: RIVALS[(round - 1) % RIVALS.length],
      look: Math.min(3 + round, 9),
      dozy: Math.max(0.003, 0.036 - round * 0.006),
      flood: round >= 3,
      floodCap: 40 + round * 15,
      wander: 0.05,
      obstacles: Math.min(2 + round, 10),
      startStep,
      minStep: Math.max(64, startStep - 60),
    };
  }

  function idx(x, y) { return y * cols + x; }
  function inside(x, y) { return x >= 0 && y >= 0 && x < cols && y < rows; }

  function newRound() {
    const S = settings(run.round);
    const occ = new Int8Array(cols * rows).fill(-1);
    const starts = [
      { x: 2, y: rows - 3, dir: "right" },          // you, bottom left
      { x: cols - 3, y: 2, dir: "left" },           // top right
      { x: 2, y: 2, dir: "down" },                  // top left
      { x: cols - 3, y: rows - 3, dir: "up" },      // bottom right
    ];
    // Faerie Cloud Racers style: Rosie against ONE rival, starting in opposite corners
    const pigs = [{ kind: "pink", player: true, ...starts[0] }, { kind: S.rival, player: false, ...starts[1] }];
    pigs.forEach((p, i) => {
      p.i = i; p.alive = true; p.px = p.x; p.py = p.y; p.queue = []; p.trail = [[p.x, p.y]];
      p.ko = 0; p.cleared = false; p.flapOff = Math.random(); p.moved = false; p.nudge = null;
      occ[idx(p.x, p.y)] = i;
    });
    // obstacles, kept clear of everyone's runway
    const blocked = new Uint8Array(cols * rows);
    for (const p of pigs) {
      const d = DIRS[p.dir];
      for (let k = -2; k <= 6; k++) for (let s = -2; s <= 2; s++) {
        const x = p.x + d[0] * k + (d[1] ? s : 0), y = p.y + d[1] * k + (d[0] ? s : 0);
        if (inside(x, y)) blocked[idx(x, y)] = 1;
      }
    }
    const obstacles = [];
    let tries = 0;
    while (obstacles.length < S.obstacles && tries++ < 400) {
      const r = Math.random();
      const type = r < 0.4 ? "storm" : r < 0.7 ? "balloon" : "kite";
      const size = type === "kite" ? 1 : 2;
      const x = 2 + Math.floor(Math.random() * (cols - 3 - size));
      const y = 2 + Math.floor(Math.random() * (rows - 3 - size));
      let ok = true;
      for (let yy = y - 1; yy <= y + size && ok; yy++) for (let xx = x - 1; xx <= x + size; xx++) {
        if (!inside(xx, yy)) continue;
        const inner = xx >= x && xx < x + size && yy >= y && yy < y + size;
        if ((inner && blocked[idx(xx, yy)]) || occ[idx(xx, yy)] !== -1) { ok = false; break; }
      }
      if (!ok) continue;
      obstacles.push({ type, x, y, size, phase: Math.random() * 6 });
      for (let yy = y; yy < y + size; yy++) for (let xx = x; xx < x + size; xx++) occ[idx(xx, yy)] = 9;
    }
    sky = null;
    R = { S, occ, pigs, obstacles, step: S.startStep, acc: 0, steps: 0, playTime: 0, nextFaster: 5,
      outlasted: 0, fx: [], countStart: 0, endAt: 0, result: null };
    updateHud();
  }

  // ---------- rival brains ----------
  function freeAhead(x, y, d, max) {
    let n = 0;
    for (let k = 1; k <= max; k++) {
      const nx = x + d[0] * k, ny = y + d[1] * k;
      if (!inside(nx, ny) || R.occ[idx(nx, ny)] !== -1) break;
      n++;
    }
    return n;
  }
  function floodSize(sx, sy, cap) {
    if (!inside(sx, sy) || R.occ[idx(sx, sy)] !== -1) return 0;
    const seen = new Uint8Array(cols * rows), stack = [idx(sx, sy)];
    seen[stack[0]] = 1;
    let n = 0;
    while (stack.length && n < cap) {
      const c = stack.pop(); n++;
      const x = c % cols, y = (c / cols) | 0;
      for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + d[0], ny = y + d[1];
        if (!inside(nx, ny)) continue;
        const j = idx(nx, ny);
        if (!seen[j] && R.occ[j] === -1) { seen[j] = 1; stack.push(j); }
      }
    }
    return n;
  }
  function turnsFrom(dir) {
    return dir === "up" || dir === "down" ? ["left", "right"] : ["up", "down"];
  }
  function think(p) {
    const S = R.S;
    const fwd = DIRS[p.dir];
    const ahead = freeAhead(p.x, p.y, fwd, S.look);
    // a dozy pig sometimes just keeps going without looking
    if (Math.random() < S.dozy) return;
    if (ahead >= S.look && Math.random() > S.wander) return;
    let best = null, bestScore = -Infinity;
    for (const name of [p.dir].concat(turnsFrom(p.dir))) {
      const d = DIRS[name];
      const nx = p.x + d[0], ny = p.y + d[1];
      if (!inside(nx, ny) || R.occ[idx(nx, ny)] !== -1) continue;
      let score = freeAhead(p.x, p.y, d, S.look);
      if (S.flood) score += (floodSize(nx, ny, S.floodCap) / S.floodCap) * S.look * 1.6;
      // don't fly nose-to-nose into another pig's next tile
      for (const q of R.pigs) {
        if (q === p || !q.alive) continue;
        const qd = DIRS[q.dir];
        if (q.x + qd[0] === nx && q.y + qd[1] === ny) score -= 3;
      }
      if (name === p.dir) score += 0.4;
      score += Math.random() * 0.8;
      if (score > bestScore) { bestScore = score; best = name; }
    }
    if (best && best !== p.dir) p.dir = best;
  }

  // ---------- one step of the race ----------
  function tick(now) {
    const pigs = R.pigs;
    const you = pigs[0];
    if (you.alive && you.queue.length) {
      const nd = you.queue.shift();
      if (nd !== you.dir) { you.dir = nd; sound("turn"); }
    }
    for (const p of pigs) if (p.alive && (!p.player || SHOT || AUTO)) think(p);
    const moves = [];
    for (const p of pigs) {
      if (!p.alive) continue;
      const d = DIRS[p.dir];
      const nx = p.x + d[0], ny = p.y + d[1];
      const crash = !inside(nx, ny) || R.occ[idx(nx, ny)] !== -1;
      moves.push({ p, nx, ny, crash });
    }
    // two pigs going for the same tile: both bonk
    for (const a of moves) for (const b of moves) if (a !== b && a.nx === b.nx && a.ny === b.ny) { a.crash = true; b.crash = true; }
    for (const m of moves) {
      const p = m.p;
      p.px = p.x; p.py = p.y;
      if (m.crash) continue;
      p.x = m.nx; p.y = m.ny; p.moved = true;
      R.occ[idx(p.x, p.y)] = p.i;
      p.trail.push([p.x, p.y]);
    }
    const out = moves.filter((m) => m.crash).map((m) => m.p);
    for (const p of out) knockOut(p, now);
    R.steps++;
    if (you.alive) {
      run.score += 1;
      for (const p of out) if (!p.player) { run.score += 50 * run.round; R.outlasted++; }
    }
    updateHud();
    const rivalsLeft = pigs.some((p) => !p.player && p.alive);
    if (!you.alive && !rivalsLeft && out.includes(you) && out.some((p) => !p.player)) endRound("tie", now);
    else if (!you.alive) endRound("crash", now);
    else if (!rivalsLeft) endRound("win", now);
  }

  function knockOut(p, now) {
    p.alive = false; p.ko = now;
    const cx = (p.x + 0.5) * cell, cy = (p.y + 0.5) * cell;
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      R.fx.push({ kind: "puff", x: cx, y: cy, vx: Math.cos(a) * cell * 1.6, vy: Math.sin(a) * cell * 1.6, t: now, life: 650, r: cell * 0.32 });
    }
    if (p.player) { sound("bonk"); board.classList.remove("shake"); void board.offsetWidth; board.classList.add("shake"); }
    else { sound("poof"); if (R.pigs[0].alive) toast(`${A.PIGS[p.kind].name} is out!`); }
  }

  function endRound(result, now) {
    R.result = result; R.endAt = now;
    phase = "end";
    if (result === "win") {
      run.score += 100 * run.round;
      sound("win");
      for (let k = 0; k < 10; k++) R.fx.push({ kind: "heart", x: 0, y: 0, t: now + k * 90, life: 1400, seed: Math.random() });
    } else if (result === "crash") {
      run.hearts--;
      const h = $("hearts").children[run.hearts];
      if (h) { h.classList.add("pop"); }
      if (run.hearts <= 0) setTimeout(() => sound("over"), 500);
    } else {
      sound("tie");
    }
    if (run.score > save.best) { save.best = run.score; run.newBest = true; }
    if (run.round > save.bestRound) save.bestRound = run.round;
    writeSave();
    updateHud();
    setTimeout(() => showResult(), result === "win" ? 1500 : 1100);
  }

  // ---------- result cards ----------
  let resultArt = null, tieKind = "peach";
  function showResult() {
    if (!run || phase !== "end") return;
    const r = R.result;
    const over = r === "crash" && run.hearts <= 0;
    $("res-ribbon").hidden = !(over && run.newBest);
    $("btn-menu").hidden = !over;
    let title, text, btn;
    if (r === "win") {
      title = `Round ${run.round} won!`;
      const rv = A.PIGS[R.S.rival].name;
      text = run.round === 4 ? `Rosie outlasted ${rv} and earned a rainbow trail for next round!` : `Rosie outlasted ${rv}. Wheee! Next up: ${A.PIGS[RIVALS[run.round % RIVALS.length]].name}.`;
      btn = "Next round";
      resultArt = "win";
    } else if (r === "tie") {
      title = "Photo finish!";
      text = `Rosie and ${A.PIGS[R.S.rival].name} bonked at the same time. Let's fly that round again. No heart lost!`;
      btn = "Fly again";
      resultArt = "tie"; tieKind = R.S.rival;
    } else if (over) {
      title = "Game over";
      text = `Rosie made it to round ${run.round}. Have a little rest and try again?`;
      btn = "Play again";
      resultArt = "over";
    } else {
      title = "Bonk!";
      text = `Rosie bumped into a cloud. ${run.hearts} ${run.hearts === 1 ? "heart" : "hearts"} left, so let's try round ${run.round} again.`;
      btn = "Try again";
      resultArt = "bonk";
    }
    $("res-title").textContent = title;
    $("res-text").textContent = text;
    $("btn-next").textContent = btn;
    const tally = [`<div>Score <b>${run.score.toLocaleString()}</b></div>`, `<div>Best <b>${save.best.toLocaleString()}</b></div>`];
    if (over) tally.push(`<div>Best round <b>${Math.max(save.bestRound, 1)}</b></div>`);
    $("res-tally").innerHTML = tally.join("");
    show("result");
    $("btn-next").focus({ preventScroll: true });
  }
  function nextFromResult() {
    sound("click");
    const r = R && R.result;
    if (r === "crash" && run.hearts <= 0) { startRun(); return; }
    if (r === "win") run.round++;
    beginRound();
  }

  // ---------- flow ----------
  function startRun() {
    pickGrid(); layout();
    run = { round: 1, score: 0, hearts: HEARTS, newBest: false };
    renderHearts();
    beginRound();
  }
  function beginRound() {
    newRound();
    show(null);
    phase = "count";
    R.countStart = performance.now();
    countShown = -1;
    toast(`Round ${run.round}: vs ${A.PIGS[R.S.rival].name}`);
  }
  let countShown = -1, countTimer = 0;
  function updateCount(now) {
    const el = $("count");
    const k = Math.floor((now - R.countStart) / 650);
    if (k !== countShown) {
      countShown = k;
      if (k < 3) { el.hidden = false; el.innerHTML = `<span>${3 - k}</span>`; sound("tick"); }
      else {
        el.innerHTML = "<span>Fly!</span>"; sound("go"); phase = "play"; R.acc = 0;
        clearTimeout(countTimer); countTimer = setTimeout(() => { if (phase !== "count") el.hidden = true; }, 600);
      }
    }
  }
  function pause() {
    if (phase !== "play" && phase !== "count") return;
    R.pausedFrom = phase; phase = "paused";
    show("pause");
    $("btn-pause").innerHTML = ICONS.play;
  }
  function resume() {
    if (phase !== "paused") return;
    show(null);
    $("btn-pause").innerHTML = ICONS.pause;
    sound("click");
    phase = "count";
    R.countStart = performance.now();
    countShown = -1;
  }
  function toMenu() {
    phase = "title"; run = null; R = null;
    show("title"); titleBest();
    $("count").hidden = true;
  }
  function titleBest() {
    $("title-best").textContent = save.best ? `Best score ${save.best.toLocaleString()} · best round ${Math.max(1, save.bestRound)}` : "";
  }

  // ---------- HUD ----------
  let lastScore = 0;
  function updateHud() {
    $("round").textContent = run ? run.round : 1;
    $("score").textContent = run ? run.score.toLocaleString() : 0;
    $("best").textContent = save.best.toLocaleString();
    if (run && run.score - lastScore >= 50) bump("score");
    lastScore = run ? run.score : 0;
    if (run) [...$("hearts").children].forEach((h, i) => h.classList.toggle("lost", i >= run.hearts));
  }
  function bump(id) { const el = $(id).parentNode; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
  function renderHearts() { $("hearts").innerHTML = ICONS.heart.repeat(HEARTS); updateHud(); }
  function soundIcon() {
    $("btn-sound").innerHTML = save.sound ? ICONS.soundOn : ICONS.soundOff;
    $("btn-sound").setAttribute("aria-label", save.sound ? "Sound on" : "Sound off");
  }
  let toastTimer = 0;
  function toast(text) {
    const el = $("toast");
    el.hidden = true; void el.offsetWidth;
    el.textContent = text; el.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (el.hidden = true), 1400);
  }

  // ---------- input ----------
  // Snappy steering, like Snack Snake: a turn pressed just after Rosie left a square turns from
  // that square straight away (a quick glide hides the hop); otherwise it waits for the very next
  // step. Up to 3 turns are remembered, so quick double taps make two turns on back-to-back steps.
  const EARLY_TURN = 0.35;
  function steer(name) {
    if (!R || !run) return;
    const you = R.pigs[0];
    if (!you.alive || (phase !== "play" && phase !== "count")) return;
    const d = DIRS[name];
    if (phase === "count") {
      const l = DIRS[you.dir];
      if (name !== you.dir && !(d[0] === -l[0] && d[1] === -l[1])) { you.dir = name; you.queue.length = 0; }
      return;
    }
    const t = R.acc / R.step;
    const cur = DIRS[you.dir];
    if (!you.queue.length && you.moved && t < EARLY_TURN && name !== you.dir && !(d[0] === -cur[0] && d[1] === -cur[1])) {
      reroute(you, name, t);
      return;
    }
    const last = you.queue.length ? you.queue[you.queue.length - 1] : you.dir;
    const l = DIRS[last];
    if (name === last || (d[0] === -l[0] && d[1] === -l[1])) return;
    if (you.queue.length < 3) you.queue.push(name);
  }
  // take back Rosie's last step and make it in the new direction instead
  function reroute(p, name, t) {
    const [bx, by] = center(p.px + (p.x - p.px) * t, p.py + (p.y - p.py) * t);
    if (R.occ[idx(p.x, p.y)] === p.i) R.occ[idx(p.x, p.y)] = -1;
    p.trail.pop();
    p.x = p.px; p.y = p.py;
    p.dir = name;
    sound("turn");
    const d = DIRS[name];
    const nx = p.x + d[0], ny = p.y + d[1];
    if (!inside(nx, ny) || R.occ[idx(nx, ny)] !== -1) {
      p.moved = false;
      knockOut(p, performance.now());
      updateHud();
      endRound("crash", performance.now());
      return;
    }
    p.x = nx; p.y = ny;
    R.occ[idx(nx, ny)] = p.i;
    p.trail.push([nx, ny]);
    const [ax, ay] = center(p.px + (p.x - p.px) * t, p.py + (p.y - p.py) * t);
    p.nudge = { x: bx - ax, y: by - ay, t: performance.now() };
  }
  function nudgeOf(p, now) {
    if (!p.nudge) return [0, 0];
    const k = 1 - (now - p.nudge.t) / 110;
    if (k <= 0) { p.nudge = null; return [0, 0]; }
    return [p.nudge.x * k, p.nudge.y * k];
  }
  const KEYS = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right", W: "up", S: "down", A: "left", D: "right" };
  document.addEventListener("keydown", (e) => {
    if (KEYS[e.key] && (phase === "play" || phase === "count")) { e.preventDefault(); steer(KEYS[e.key]); return; }
    if (e.key === "p" || e.key === "P" || e.key === "Escape") {
      if (phase === "paused") resume(); else if (anyScreen() === "howto" && run) { show(null); resume(); } else pause();
      e.preventDefault(); return;
    }
    if (e.key === "m" || e.key === "M") { toggleSound(); return; }
  });
  // swipes: each 18px of drag in one direction is a turn, so you can wiggle in one swipe
  let sw = null, swiped = false;
  board.addEventListener("pointerdown", (e) => {
    if (anyScreen()) return;
    sw = { x: e.clientX, y: e.clientY, id: e.pointerId };
    try { board.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
  });
  board.addEventListener("pointermove", (e) => {
    if (!sw || e.pointerId !== sw.id) return;
    const dx = e.clientX - sw.x, dy = e.clientY - sw.y;
    const need = Math.max(12, Math.min(20, board.clientWidth / 22));
    if (Math.max(Math.abs(dx), Math.abs(dy)) < need) return;
    swiped = true;
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
    sw.x = e.clientX; sw.y = e.clientY;
  });
  const endSwipe = () => { sw = null; };
  board.addEventListener("pointerup", endSwipe);
  board.addEventListener("pointercancel", endSwipe);
  document.querySelectorAll(".pad-btn").forEach((b) => {
    b.addEventListener("pointerdown", (e) => { e.preventDefault(); b.classList.add("on"); steer(b.dataset.dir); });
    const off = () => b.classList.remove("on");
    b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
  // a finger lift the phone never reports: no arrow stays pressed in, no swipe stays open
  const letGo = () => { sw = null; document.querySelectorAll(".pad-btn.on").forEach((b) => b.classList.remove("on")); };
  window.addEventListener("blur", letGo); document.addEventListener("visibilitychange", () => { if (document.hidden) letGo(); });
  window.addEventListener("touchend", (e) => { if (e.touches.length === 0) setTimeout(letGo, 0); }); window.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) letGo(); });

  function toggleSound() { save.sound = !save.sound; writeSave(); soundIcon(); if (save.sound) sound("click"); }
  $("btn-sound").addEventListener("click", toggleSound);
  $("btn-pause").addEventListener("click", () => { if (phase === "paused") resume(); else pause(); });
  $("btn-help").addEventListener("click", () => { if (phase === "play" || phase === "count") pause(); show("howto"); });
  $("btn-play").addEventListener("click", () => {
    sound("click");
    if (!save.seenHowto) { show("howto"); return; }
    startRun();
  });
  $("btn-howto").addEventListener("click", () => { sound("click"); show("howto"); });
  $("btn-howto-ok").addEventListener("click", () => {
    sound("click");
    save.seenHowto = true; writeSave();
    if (phase === "title") startRun();
    else if (phase === "paused") show("pause");
    else if (phase === "end") show("result");
    else show(null);
  });
  $("btn-next").addEventListener("click", nextFromResult);
  $("btn-menu").addEventListener("click", () => { sound("click"); toMenu(); });
  $("btn-resume").addEventListener("click", resume);
  $("btn-quit").addEventListener("click", () => { sound("click"); toMenu(); });

  // ---------- drawing ----------
  function buildSky() {
    const W = cols * cell, H = rows * cell;
    sky = document.createElement("canvas");
    sky.width = canvas.width; sky.height = canvas.height;
    const g = sky.getContext("2d");
    g.scale(dpr, dpr);
    // from round 5 (with the rainbow trail) the day sky turns to a crisp pastel sunset
    const late = run && run.round >= 5 && A.ART.sky === "layers" && !params.get("sky");
    A.drawSky(g, W, H, cell, late ? "sunset" : A.ART.sky);
  }

  function center(x, y) { return [(x + 0.5) * cell, (y + 0.5) * cell]; }
  function draw(now) {
    if (!sky) buildSky();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(sky, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (!R) { drawIdle(now); return; }
    const t = phase === "play" ? Math.min(1, R.acc / R.step) : (phase === "end" ? 1 : 0);
    const sec = now / 1000;
    // obstacles
    for (const o of R.obstacles) A.drawObstacle(ctx, o.type, o.x * cell, o.y * cell, o.size * cell, o.size * cell, sec + o.phase);
    // trails
    const tw = cell * 0.62;
    for (const p of R.pigs) {
      let alpha = 1;
      if (!p.alive) {
        alpha = p.player ? 1 : Math.max(0, 1 - (now - p.ko - 350) / 650);
        if (alpha <= 0) {
          if (!p.cleared) { p.cleared = true; for (const [x, y] of p.trail) if (R.occ[idx(x, y)] === p.i) R.occ[idx(x, y)] = -1; }
          continue;
        }
      }
      const pts = p.trail.map(([x, y]) => center(x, y));
      if (p.alive && phase === "play") {
        const last = pts[pts.length - 1];
        if (pts.length >= 2) {
          const prev = pts[pts.length - 2];
          const [nx, ny] = nudgeOf(p, now);
          pts[pts.length - 1] = [prev[0] + (last[0] - prev[0]) * t + nx, prev[1] + (last[1] - prev[1]) * t + ny];
        }
      }
      A.drawTrail(ctx, pts, tw, p.player && run.round >= 5 ? "rainbow" : p.kind, alpha);
    }
    // pigs (lower ones drawn on top)
    const order = R.pigs.slice().sort((a, b) => a.y - b.y);
    for (const p of order) drawRacer(p, now, t);
    // effects
    drawFx(now);
    if (phase === "count") {
      const you = R.pigs[0];
      const [x, y] = center(you.x, you.y);
      const bob = Math.sin(sec * 6) * 3;
      bubble(x, y - cell * 1.5 + bob, "You!");
      const rv = R.pigs[1];
      const [rx, ry] = center(rv.x, rv.y);
      bubble(rx, ry - cell * 1.5 - bob, A.PIGS[rv.kind].name);
    }
  }

  function drawRacer(p, now, t) {
    const sec = now / 1000;
    const size = cell * 1.75;
    let [x, y] = center(p.x, p.y);
    if (p.alive && phase === "play") {
      const [x0, y0] = center(p.px, p.py);
      x = x0 + (x - x0) * t; y = y0 + (y - y0) * t;
      const [nx, ny] = nudgeOf(p, now);
      x += nx; y += ny;
    }
    const d = DIRS[p.dir];
    const flapSpeed = 2.2 + (R ? (180 - R.step) / 40 : 0);
    const flap = (sec * flapSpeed + p.flapOff) % 1;
    y += Math.sin(sec * 3 + p.flapOff * 6) * cell * 0.06 - cell * 0.18;
    if (!p.alive) {
      const k = Math.min(1, (now - p.ko) / 900);
      if (p.player) {
        // a little dizzy bonk, then a wobble on the spot
        A.drawPig(ctx, x, y + k * cell * 0.3, size, { kind: p.kind, bow: true, face: "dizzy", tilt: Math.sin(sec * 8) * 0.25 * (1 - k * 0.5), flap: 0.5 });
        for (let s = 0; s < 3; s++) {
          const a = sec * 4 + (s / 3) * Math.PI * 2;
          A.star(ctx, x + Math.cos(a) * size * 0.42, y - size * 0.42 + Math.sin(a) * size * 0.12, cell * 0.2);
        }
      } else {
        if (k >= 1) return;
        ctx.save(); ctx.globalAlpha = 1 - k;
        A.drawPig(ctx, x, y + k * cell * 1.2, size * (1 - k * 0.3), { kind: p.kind, face: "dizzy", tilt: k * 5, flap });
        ctx.restore();
      }
      return;
    }
    let face = "happy", tilt = d[0] * 0.12;
    if (phase === "end" && R.result === "win" && p.player) return drawWinLoop(p, now);
    A.drawPig(ctx, x, y, size, { kind: p.kind, bow: p.player, look: d, flap, tilt, face });
  }

  function drawWinLoop(p, now) {
    const k = Math.min(1, (now - R.endAt) / 1400);
    const [sx, sy] = center(p.x, p.y);
    const W = cols * cell, H = rows * cell;
    const cx = sx + (W / 2 - sx) * Math.min(1, k * 1.6), cy = sy + (H / 2 - sy) * Math.min(1, k * 1.6);
    const a = k * Math.PI * 2;
    const r = cell * 1.6 * Math.sin(k * Math.PI);
    const x = cx + Math.sin(a) * r, y = cy - (1 - Math.cos(a)) * r * 0.8;
    A.drawPig(ctx, x, y, cell * (1.75 + k * 1.2), { kind: "pink", bow: true, face: "joy", flap: (now / 160) % 1, tilt: Math.sin(a) * 0.3 });
  }

  function drawFx(now) {
    R.fx = R.fx.filter((f) => now - f.t < f.life);
    const W = cols * cell, H = rows * cell;
    for (const f of R.fx) {
      const k = (now - f.t) / f.life;
      if (k < 0) continue;
      if (f.kind === "puff") {
        A.drawPuff(ctx, f.x + f.vx * k * (1 - k * 0.5), f.y + f.vy * k * (1 - k * 0.5), f.r * (1 - k * 0.4), 1 - k);
      } else if (f.kind === "heart") {
        const x = W / 2 + (f.seed - 0.5) * W * 0.7, y = H * 0.65 - k * H * 0.45;
        ctx.save(); ctx.globalAlpha = 1 - k;
        A.heart(ctx, x + Math.sin(k * 8 + f.seed * 6) * cell * 0.4, y, cell * (0.45 + f.seed * 0.3));
        ctx.restore();
      }
    }
  }

  function bubble(x, y, text) {
    ctx.save();
    ctx.font = `600 ${Math.max(12, cell * 0.55)}px Fredoka, sans-serif`;
    const w = ctx.measureText(text).width + cell * 0.6, h = Math.max(18, cell * 0.85);
    ctx.beginPath(); ctx.roundRect(x - w / 2, y - h, w, h, h / 2);
    ctx.moveTo(x - 5, y); ctx.lineTo(x, y + 6); ctx.lineTo(x + 5, y);
    ctx.fillStyle = "#fffdf8"; ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = A.OUT; ctx.lineJoin = "round"; ctx.stroke();
    ctx.fillStyle = A.OUT; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, x, y - h / 2 + 1);
    ctx.restore();
  }

  // behind the title card: the pigs drift lazily across the sky
  function drawIdle(now) {
    const W = cols * cell, H = rows * cell, sec = now / 1000;
    ["pink", "peach", "mint", "lilac"].forEach((k, i) => {
      const x = ((sec * 30 + i * W * 0.3) % (W + 120)) - 60;
      const y = H * (0.2 + i * 0.2) + Math.sin(sec * 1.5 + i) * 10;
      A.drawPig(ctx, x, y, cell * 1.8, { kind: k, bow: k === "pink", look: [1, 0], flap: (sec * 2 + i * 0.3) % 1, tilt: 0.1 });
    });
  }

  // ---------- little card pictures ----------
  function cardArt(id, fn, now) {
    const c = $(id); if (!c || c.closest("[hidden]")) return;
    const g = c.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, c.width, c.height);
    fn(g, c.width, c.height, now / 1000);
  }
  function artTitle(g, w, h, s) {
    A.drawSkyCloud(g, 10, h - 60, 150, "#e3f1fd"); A.drawSkyCloud(g, w - 170, h - 66, 160, "#e3f1fd");
    const kinds = ["peach", "pink", "mint", "lilac"];
    kinds.forEach((k, i) => {
      const x = 52 + i * 86, y = 78 + Math.sin(s * 2.4 + i * 1.3) * 7 + (k === "pink" ? -6 : 4);
      A.drawPig(g, x, y, k === "pink" ? 112 : 84, { kind: k, bow: k === "pink", flap: (s * 2.2 + i * 0.27) % 1, look: [0, 0] });
    });
  }
  function artResult(g, w, h, s) {
    A.drawSkyCloud(g, w / 2 - 110, h - 70, 220, "#e3f1fd");
    if (resultArt === "win") {
      A.drawPig(g, w / 2, 76 + Math.sin(s * 3) * 5, 118, { kind: "pink", bow: true, face: "joy", flap: (s * 3) % 1, tilt: Math.sin(s * 2) * 0.08 });
      for (let i = 0; i < 5; i++) A.heart(g, w / 2 + Math.cos(s * 1.4 + i * 1.26) * 105, 70 + Math.sin(s * 1.4 + i * 1.26) * 45, 9 + (i % 2) * 3);
    } else if (resultArt === "over") {
      A.drawPig(g, w / 2, 80, 118, { kind: "pink", bow: true, bandage: true, face: "pout", flap: 0.85 + Math.sin(s * 1.5) * 0.04 });
    } else if (resultArt === "tie") {
      A.drawPig(g, w / 2 - 60, 80, 100, { kind: "pink", bow: true, face: "dizzy", tilt: -0.15 + Math.sin(s * 5) * 0.05, flap: 0.5 });
      A.drawPig(g, w / 2 + 60, 80, 100, { kind: tieKind, face: "dizzy", tilt: 0.15 + Math.sin(s * 5 + 1) * 0.05, flap: 0.5 });
    } else {
      A.drawPig(g, w / 2, 80, 118, { kind: "pink", bow: true, face: "dizzy", tilt: Math.sin(s * 6) * 0.12, flap: 0.5 });
      for (let i = 0; i < 3; i++) { const a = s * 3 + i * 2.1; A.star(g, w / 2 + Math.cos(a) * 52, 30 + Math.sin(a) * 10, 8); }
    }
  }
  function miniSky(g, w, h) { g.fillStyle = "#cfe8fb"; g.fillRect(0, 0, w, h); }
  function artH1(g, w, h, s) {
    miniSky(g, w, h);
    const k = (s * 0.6) % 1;
    const pts = [[14, 70], [70, 70], [70, 40]];
    const turnAt = 0.55;
    let head;
    if (k < turnAt) head = [14 + (k / turnAt) * 56, 70];
    else head = [70, 70 - ((k - turnAt) / (1 - turnAt)) * 30];
    const trail = k < turnAt ? [pts[0], head] : [pts[0], pts[1], head];
    A.drawTrail(g, trail, 10, "pink");
    A.drawPig(g, head[0], head[1] - 4, 34, { kind: "pink", bow: true, look: k < turnAt ? [1, 0] : [0, -1], flap: (s * 3) % 1 });
    g.font = "600 13px Fredoka, sans-serif"; g.fillStyle = A.OUT; g.textAlign = "center";
    // little arrow keys
    for (const [x, y, d] of [[118, 30, "up"], [104, 46, "left"], [118, 46, "down"], [132, 46, "right"]]) {
      g.save(); g.translate(x, y);
      g.fillStyle = d === (k < turnAt ? "right" : "up") ? "#ff8fab" : "#fffdf8";
      g.beginPath(); g.roundRect(-6.5, -6.5, 13, 13, 3.5); g.fill(); g.lineWidth = 1.6; g.strokeStyle = A.OUT; g.stroke();
      g.rotate({ up: 0, right: Math.PI / 2, down: Math.PI, left: -Math.PI / 2 }[d]);
      g.beginPath(); g.moveTo(0, -3); g.lineTo(3, 1.5); g.lineTo(-3, 1.5); g.closePath(); g.fillStyle = A.OUT; g.fill();
      g.restore();
    }
  }
  function artH2(g, w, h, s) {
    miniSky(g, w, h);
    A.drawTrail(g, [[20, 22], [20, 82]], 10, "mint");
    A.drawObstacle(g, "storm", 92, 30, 50, 50, s);
    const k = (s * 0.7) % 1;
    const x = 120 - Math.min(k, 0.6) / 0.6 * 88;
    const bonk = k > 0.6;
    A.drawTrail(g, [[124, 64], [Math.max(x, 32), 64]], 10, "pink");
    A.drawPig(g, Math.max(x, 36), 58, 34, { kind: "pink", bow: true, look: [-1, 0], face: bonk ? "dizzy" : "happy", tilt: bonk ? Math.sin(s * 10) * 0.25 : -0.12, flap: (s * 3) % 1 });
    if (bonk) A.star(g, 40, 30, 6);
  }
  function artH3(g, w, h, s) {
    miniSky(g, w, h);
    A.drawTrail(g, [[14, 78], [60, 78], [60, 40], [96, 40]], 10, "pink");
    A.drawTrail(g, [[136, 16], [110, 16], [110, 30]], 10, "peach", 0.5 + Math.sin(s * 4) * 0.2);
    A.drawPig(g, 96, 36, 34, { kind: "pink", bow: true, face: "joy", look: [1, 0], flap: (s * 3) % 1 });
    A.drawPig(g, 112, 26, 26, { kind: "peach", face: "dizzy", tilt: s * 3, flap: 0.5 });
    A.heart(g, 76, 20, 6 + Math.sin(s * 5));
  }

  // ---------- main loop ----------
  let lastNow = performance.now();
  function frame(now) {
    update(now);
    draw(now);
    cardArt("art-title", artTitle, now);
    cardArt("art-result", artResult, now);
    cardArt("art-h1", artH1, now);
    cardArt("art-h2", artH2, now);
    cardArt("art-h3", artH3, now);
    requestAnimationFrame(frame);
  }
  function update(now) {
    const dt = Math.min(100, now - lastNow);
    lastNow = now;
    if (R && phase === "count") updateCount(now);
    if (R && phase === "play") {
      R.acc += dt; R.playTime += dt / 1000;
      if (R.playTime >= R.nextFaster && R.step > R.S.minStep) {
        R.nextFaster += 5;
        R.step = Math.max(R.S.minStep, R.step - 7);
        toast("Faster!"); sound("faster");
      }
      let guard = 0;
      while (phase === "play" && R.acc >= R.step && guard++ < 4) { R.acc -= R.step; tick(now); }
    }
  }

  // ---------- start ----------
  soundIcon();
  $("btn-pause").innerHTML = ICONS.pause;
  renderHearts();
  titleBest();
  pickGrid(); layout();

  if (AUTO) window.__pigs = { get R() { return R; }, get run() { return run; }, get phase() { return phase; }, endRound, showResult, update, steer, startRun, nextFromResult };

  if (SHOT) {
    // ?shot&round=3&steps=40 : a frozen mid-race scene for cards and previews (every pig on autopilot)
    show(null);
    run = { round: +params.get("round") || 3, score: 0, hearts: HEARTS };
    newRound();
    phase = "play";
    const steps = +params.get("steps") || 40;
    for (let i = 0; i < steps && phase === "play"; i++) tick(0);
    phase = "shot";
    R.fx = [];
    $("toast").hidden = true;
    draw(performance.now());
    return;
  }
  requestAnimationFrame(frame);
})();
