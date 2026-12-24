// Snack Snake, a cute snake game. Plain JavaScript, no libraries.
(function () {
  "use strict";

  const COLS = 17;
  const ROWS = 17;
  const MODES = {
    garden: { name: "Garden", walls: true, speed: 125, speedUp: false },
    wrap: { name: "Wrap-around", walls: false, speed: 125, speedUp: false },
    zoomies: { name: "Zoomies", walls: true, speed: 160, speedUp: true },
  };
  const FASTEST = 62; // ms per step, the top speed in Zoomies
  // A turn pressed in the first part of a move happens from the square the head just left,
  // so the snake turns where you see it, not one square later.
  const EARLY_TURN = 0.45;
  // How far (in squares) the head bumps into a fence or tail before it counts as a crash.
  // Until then you can still turn away.
  const BUMP = 0.42;

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 },
  };

  const $ = (id) => document.getElementById(id);
  const canvas = $("canvas");
  const mainCtx = canvas.getContext("2d");
  let ctx = mainCtx; // swapped briefly while drawing the little skin previews
  const board = $("board");

  // ---------- saved stuff ----------
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem("snackSnake." + k);
        return v === null ? d : JSON.parse(v);
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("snackSnake." + k, JSON.stringify(v));
      } catch (e) {}
    },
  };
  const best = store.get("best", { garden: 0, wrap: 0, zoomies: 0 });
  // Bring over the high score from the original version of the game.
  try {
    const old = parseInt(localStorage.getItem("highScore"), 10);
    if (old > (best.garden || 0)) best.garden = old;
  } catch (e) {}

  let mode = MODES[store.get("mode", "garden")] ? store.get("mode", "garden") : "garden";
  let soundOn = store.get("sound", true);

  // ---------- game state ----------
  let state = "menu"; // menu | ready | playing | paused | dying | over
  // moving: the way the head is sliding right now. lastMoved: the way it went into its square.
  let snake, moving, lastMoved, target, nudge, queue, food, score, stepMs, acc, eaten;
  let deathTime = 0, deathReason = "", newBest = false, startBest = 0;
  let particles = [];
  let floaters = [];
  let now = performance.now();

  function resetGame() {
    const cy = Math.floor(ROWS / 2);
    snake = [
      { x: 6, y: cy },
      { x: 5, y: cy },
      { x: 4, y: cy },
    ];
    moving = DIRS.right;
    lastMoved = moving;
    nudge = null;
    queue = [];
    score = 0;
    eaten = {};
    newBest = false;
    startBest = best[mode] || 0;
    stepMs = MODES[mode].speed;
    acc = 0;
    particles = [];
    floaters = [];
    food = null;
    placeFood();
    aim();
    updateScore();
  }

  function placeFood() {
    const free = [];
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++)
        if (!snake.some((p) => p.x === x && p.y === y)) free.push({ x, y });
    if (!free.length) {
      food = null;
      return false;
    }
    // Not straight on top of the last one's kind, so the snacks keep changing.
    let kind;
    do {
      kind = Math.floor(Math.random() * SNACKS.length);
    } while (SNACKS.length > 1 && food && kind === food.kind);
    const spot = free[Math.floor(Math.random() * free.length)];
    food = { x: spot.x, y: spot.y, kind, born: now };
    return true;
  }

  // ---------- moving ----------
  const same = (a, b) => a.x === b.x && a.y === b.y;
  const opposite = (a, b) => a.x === -b.x && a.y === -b.y;

  // Work out the square the head is sliding into, and what happens when it gets there.
  function aim() {
    const h = snake[0];
    let nx = h.x + moving.x;
    let ny = h.y + moving.y;
    let crash = null;
    if (MODES[mode].walls) {
      if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS) crash = "wall";
    } else {
      nx = (nx + COLS) % COLS;
      ny = (ny + ROWS) % ROWS;
    }
    const grow = !!food && nx === food.x && ny === food.y;
    if (!crash) {
      // The tail moves out of the way this step, unless we're growing.
      const body = grow ? snake : snake.slice(0, -1);
      if (body.some((p) => p.x === nx && p.y === ny)) crash = "self";
    }
    target = { x: nx, y: ny, crash, grow };
    if (grow && !crash) popAt = now; // a new bead will pop onto the tail
  }

  // The head has arrived in the next square.
  function step() {
    snake.unshift({ x: target.x, y: target.y });
    lastMoved = moving;
    if (target.grow) eat();
    else snake.pop();
    if (state !== "playing") return;
    while (queue.length) {
      const d = queue.shift();
      if (!opposite(d, lastMoved)) {
        moving = d;
        break;
      }
    }
    aim();
  }

  function eat() {
    const s = SNACKS[food.kind];
    score++;
    eaten[s.name] = (eaten[s.name] || 0) + 1;
    burst(food.x + 0.5, food.y + 0.5, s.crumbs, 12);
    floaters.push({ x: food.x + 0.5, y: food.y + 0.2, text: "+1", t: now });
    sfx.munch();
    if (score > (best[mode] || 0)) {
      if (!newBest && startBest > 0) floaters.push({ x: food.x + 0.5, y: food.y - 0.4, text: "New best!", t: now });
      newBest = startBest > 0;
      best[mode] = score;
      store.set("best", best);
    }
    if (MODES[mode].speedUp) stepMs = Math.max(FASTEST, stepMs * 0.955);
    updateScore(true);
    if (!placeFood()) win();
  }

  function die(reason) {
    deathReason = reason;
    state = "dying";
    deathTime = now;
    board.classList.remove("shake");
    void board.offsetWidth;
    board.classList.add("shake");
    sfx.oof();
    if (navigator.vibrate && (!navigator.userActivation || navigator.userActivation.hasBeenActive)) {
      try { navigator.vibrate(60); } catch (e) {}
    }
  }

  function win() {
    deathReason = "full";
    state = "dying";
    deathTime = now;
    acc = 0;
  }

  function showGameOver() {
    state = "over";
    const titles = ["Oof!", "Bonk!", "Whoops!", "Oh no!"];
    let title = titles[Math.floor(Math.random() * titles.length)];
    let msg = deathReason === "wall" ? "You bumped into the fence." : "You got tangled up in your own tail!";
    if (deathReason === "full") {
      title = "You did it!";
      msg = "You filled the whole garden. That's one very full snake!";
    }
    if (newBest) {
      title = "New best!";
      msg = "Hooray! That's your highest score in " + MODES[mode].name + ".";
      confetti();
      sfx.hooray();
    } else if (score === 0) {
      msg += " Try steering toward the snack.";
    }
    $("over-title").textContent = title;
    $("over-msg").textContent = msg;
    $("final-score").textContent = score;
    $("final-best").textContent = best[mode] || 0;
    const list = $("over-snacks");
    list.innerHTML = "";
    for (const s of SNACKS) {
      if (!eaten[s.name]) continue;
      const img = document.createElement("img");
      img.src = s.url;
      img.alt = s.name;
      img.title = s.name;
      const x = document.createElement("span");
      x.className = "x";
      x.textContent = "\u00d7" + eaten[s.name];
      const pair = document.createElement("span"); // keep each snack with its count when the row wraps
      pair.style.display = "inline-block";
      pair.append(img, x);
      list.append(pair);
    }
    show("screen-over");
    $("again").focus({ preventScroll: true });
  }

  // ---------- screens ----------
  function show(id) {
    for (const s of ["screen-start", "screen-pause", "screen-over"]) $(s).hidden = s !== id;
    $("hint").hidden = state !== "ready";
    const pb = $("pause");
    pb.disabled = !(state === "playing" || state === "paused" || state === "ready");
    pb.textContent = state === "paused" ? "Resume" : "Pause";
  }

  function openMenu() {
    state = "menu";
    resetGame();
    markModes();
    show("screen-start");
    const on = document.querySelector(".mode.on");
    if (on) on.focus({ preventScroll: true });
  }

  function startGame() {
    sfx.unlock();
    resetGame();
    state = "ready";
    $("hint").textContent = matchMedia("(pointer: coarse)").matches
      ? "Swipe or tap an arrow to go!"
      : "Press an arrow key to go!";
    show(null);
    sfx.start();
  }

  function pause() {
    if (state !== "playing" && state !== "ready") return;
    state = "paused";
    show("screen-pause");
    $("resume").focus({ preventScroll: true });
    sfx.blip(440);
  }

  function resume() {
    if (state !== "paused") return;
    state = "playing";
    show(null);
    sfx.blip(660);
  }

  function markModes() {
    document.querySelectorAll(".mode").forEach((b) => {
      const on = b.dataset.mode === mode;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on);
    });
    document.body.dataset.mode = mode;
    updateScore();
  }

  function updateScore(bump) {
    $("score").textContent = score;
    $("best").textContent = best[mode] || 0;
    let chip = MODES[mode].name;
    if (MODES[mode].speedUp && score > 0) chip += " \u00b7 speed \u00d7" + (MODES[mode].speed / stepMs).toFixed(1);
    $("mode-chip").textContent = chip;
    if (bump) {
      for (const id of ["score", "best"]) {
        const box = $(id).parentElement;
        if (id === "best" && score !== best[mode]) continue;
        box.classList.remove("bump");
        void box.offsetWidth;
        box.classList.add("bump");
      }
    }
  }

  // ---------- input ----------
  function steer(name) {
    const d = DIRS[name];
    if (!d) return;
    if (state === "ready") {
      if (opposite(d, lastMoved)) return; // can't start by going backwards
      moving = d;
      lastMoved = d;
      aim();
      state = "playing";
      acc = 0;
      show(null);
      return;
    }
    if (state !== "playing") return;
    const t = acc / stepMs;
    if (!queue.length && same(moving, lastMoved) && t < EARLY_TURN && !same(d, moving) && !opposite(d, lastMoved)) {
      // Only just left the square: turn from there. A quick glide hides the little jump.
      const before = headAt(t);
      moving = d;
      aim();
      const after = headAt(t);
      nudge = { x: before.x - after.x, y: before.y - after.y, t: now };
      return;
    }
    // Otherwise remember it (up to 3 turns ahead) for when the head reaches the next square.
    const last = queue.length ? queue[queue.length - 1] : moving;
    if (same(d, last) || opposite(d, last)) return;
    if (queue.length < 3) queue.push(d);
  }

  const KEYS = {
    ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
    w: "up", s: "down", a: "left", d: "right",
    W: "up", S: "down", A: "left", D: "right",
  };

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    const onButton = e.target && e.target.tagName === "BUTTON";
    if (KEYS[k]) {
      if (state === "menu" && k.startsWith("Arrow")) {
        // Arrow keys move between the mode buttons on the menu.
        const names = Object.keys(MODES);
        const i = names.indexOf(mode);
        const n = k === "ArrowUp" || k === "ArrowLeft" ? -1 : 1;
        mode = names[(i + n + names.length) % names.length];
        store.set("mode", mode);
        markModes();
        document.querySelector(".mode.on").focus({ preventScroll: true });
        e.preventDefault();
        return;
      }
      if (state === "ready" || state === "playing") {
        steer(KEYS[k]);
        e.preventDefault();
      }
      return;
    }
    if (k === "m" || k === "M") {
      toggleSound();
      return;
    }
    if (k === "p" || k === "P" || k === "Escape" || (k === " " && !onButton)) {
      if (state === "playing") pause();
      else if (state === "paused") resume();
      else if (state === "ready" && k === " ") steer("right");
      else if (state === "ready") pause();
      if (k === " ") e.preventDefault();
      return;
    }
    if (k === "Enter" && !onButton) {
      if (state === "menu" || state === "over") startGame();
      else if (state === "paused") resume();
    }
  });

  // Swipe anywhere on the garden. A long swipe can chain turns.
  let swipe = null;
  const area = $("play-area");
  area.addEventListener("pointerdown", (e) => {
    if (state !== "playing" && state !== "ready") return;
    swipe = { x: e.clientX, y: e.clientY, id: e.pointerId };
  });
  area.addEventListener("pointermove", (e) => {
    if (!swipe || e.pointerId !== swipe.id) return;
    const dx = e.clientX - swipe.x;
    const dy = e.clientY - swipe.y;
    const need = Math.max(14, Math.min(22, board.clientWidth / 20));
    if (Math.max(Math.abs(dx), Math.abs(dy)) < need) return;
    steer(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : "up");
    swipe.x = e.clientX;
    swipe.y = e.clientY;
  });
  const endSwipe = () => (swipe = null);
  area.addEventListener("pointerup", endSwipe);
  area.addEventListener("pointercancel", endSwipe);

  // On-screen arrow buttons.
  document.querySelectorAll(".pad").forEach((b) => {
    b.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      b.classList.add("pressed");
      sfx.unlock();
      steer(b.dataset.dir);
    });
    const up = () => b.classList.remove("pressed");
    b.addEventListener("pointerup", up);
    b.addEventListener("pointerleave", up);
    b.addEventListener("pointercancel", up);
    b.addEventListener("contextmenu", (e) => e.preventDefault());
  });

  document.querySelectorAll(".mode").forEach((b) =>
    b.addEventListener("click", () => {
      if (mode === b.dataset.mode) {
        startGame();
        return;
      }
      mode = b.dataset.mode;
      store.set("mode", mode);
      markModes();
      sfx.unlock();
      sfx.blip(520);
    })
  );
  $("play").addEventListener("click", startGame);
  $("again").addEventListener("click", startGame);
  $("menu").addEventListener("click", openMenu);
  $("quit").addEventListener("click", openMenu);
  $("resume").addEventListener("click", resume);
  $("pause").addEventListener("click", () => (state === "paused" ? resume() : pause()));
  $("sound").addEventListener("click", toggleSound);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && state === "playing") pause();
  });
  window.addEventListener("blur", () => {
    if (state === "playing") pause();
  });

  function toggleSound() {
    soundOn = !soundOn;
    store.set("sound", soundOn);
    drawSoundButton();
    if (soundOn) {
      sfx.unlock();
      sfx.blip(660);
    }
  }
  function drawSoundButton() {
    const b = $("sound");
    b.innerHTML = HOUSE_ICONS.svg(soundOn ? "sound" : "sound-off");
    b.setAttribute("aria-label", soundOn ? "Sound is on" : "Sound is off");
  }

  // ---------- sound (made on the fly, no audio files) ----------
  const sfx = (() => {
    let ac = null, out = null;
    // The loudness standard shared by all the games (hub notes: volume-standard.md): one master
    // volume, a gentle compressor so fanfares never get harsh, then a safety limiter for the peaks.
    function outChain(c, input) {
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
      lim.attack.value = 0.001; lim.release.value = 0.1;
      input.connect(comp).connect(lim).connect(c.destination);
    }
    // master volume, tuned to the shared loudness target (see the note above)
    const VOLUME = 0.1409;
    function unlock(fromGesture) {
      if (ac && (fromGesture ? stuckAudio(ac) : ac.state === "closed")) { try { ac.close().catch(() => {}); } catch (e) { /* ignore */ } ac = null; out = null; }
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        ac = new AC();
        out = ac.createGain(); out.gain.value = VOLUME; outChain(ac, out);
        unlockBlip(ac);
      }
      if (fromGesture) audioStale = false;
      if (ac.state !== "running") ac.resume().catch(() => {});
    }
    // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
    // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
    // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
    // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
    // A context made in the last second is only resumed, so touchend + click don't build two.
    let audioStale = false;
    document.addEventListener("visibilitychange", () => { audioStale = true; });
    window.addEventListener("pageshow", () => { audioStale = true; });
    const stuckAudio = (c) => !!c && (audioStale || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
    function unlockBlip(c) {
      c.__born = performance.now(); audioStale = false;
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
      s.buffer = b; s.connect(c.destination); s.start(0);
    }
    // a swipe or drag ends in pointerup: try then too (some phones still say no, hence the hint below)
    ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, () => unlock(true), { capture: true, passive: true }));
    // Phones won't restart sound from a swipe, only from a tap. If a sound finds the audio still
    // asleep on a touch screen, say once (per return to the page) how to wake it.
    let hinted = false;
    document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });
    function hintTap() {
      if (hinted || !window.matchMedia || !matchMedia("(pointer: coarse)").matches) return;
      hinted = true;
      let el = document.getElementById("wake-hint");
      if (!el) {
        el = document.createElement("div");
        el.id = "wake-hint"; el.setAttribute("role", "status");
        el.style.cssText = "position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9999;padding:10px 18px;" +
          "border-radius:999px;background:#fff4e3;color:#7a4e32;border:3px solid #7a4e32;box-shadow:0 4px 0 #7a4e32;" +
          "font:600 15px/1.2 Fredoka,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .25s";
        document.body.appendChild(el);
      }
      el.textContent = "Tap anywhere to bring the sound back";
      requestAnimationFrame(() => { el.style.opacity = "1"; });
      clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = "0"; }, 2600);
    }
    function tone(freq, dur, opts = {}) {
      if (!soundOn || !ac) return;
      if (audioStale || ac.state !== "running") hintTap();
      const t0 = ac.currentTime + (opts.delay || 0);
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = opts.type || "triangle";
      o.frequency.setValueAtTime(freq, t0);
      if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t0 + dur);
      const v = opts.vol || 0.18;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(v, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(out);
      o.start(t0);
      o.stop(t0 + dur + 0.02);
    }
    function crunch(delay) {
      if (!soundOn || !ac) return;
      const t0 = ac.currentTime + delay;
      const len = Math.floor(ac.sampleRate * 0.05);
      const buf = ac.createBuffer(1, len, ac.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ac.createBufferSource();
      src.buffer = buf;
      const f = ac.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.value = 1800;
      const g = ac.createGain();
      g.gain.value = 0.25;
      src.connect(f).connect(g).connect(out);
      src.start(t0);
    }
    // A tiny copy of the Sound Lab's voice (sound-lab js/synth.js), so the sounds picked there play
    // here exactly as they were heard: v.tone / v.noise / v.bell, a small soft room for the "wet"
    // echo, note names N and bell recipes INST. Everything goes into dest (the master volume), so
    // volume, mute and the limiter still apply. The room and noise are made once per audio context
    // and made again for a new one (phones rebuild the audio context after waking).
    const labVoice = (() => {
      const kits = new WeakMap();
      function kit(c, dest) {
        let K = kits.get(c);
        if (K && K.dest === dest) return K;
        const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
        }
        const verb = c.createConvolver(), tone = c.createBiquadFilter(), room = c.createGain();
        verb.buffer = ir; tone.type = "lowpass"; tone.frequency.value = 5000;
        room.connect(tone).connect(verb).connect(dest);
        const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        K = { dest, room, noise };
        kits.set(c, K);
        return K;
      }
      // soft exponential envelope
      function env(g, t, attack, dur, vol) {
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
        g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
      }
      function filters(c, node, o) {
        let last = node;
        if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
        if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
        return last;
      }
      // a voice that starts at t0; level scales the whole sound (its loudness match)
      function voice(c, dest, t0, level) {
        const K = kit(c, dest), dry = c.createGain(), wet = c.createGain();
        dry.gain.value = wet.gain.value = level == null ? 1 : level;
        dry.connect(dest); wet.connect(K.room);
        const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
        const v = {
          tone(o) {
            const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
            osc.type = o.type || "sine";
            osc.frequency.setValueAtTime(o.f, t);
            if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
            if (o.detune) osc.detune.value = o.detune;
            if (o.vib) { // a little wobble: [rate Hz, depth Hz]
              const lfo = c.createOscillator(), lg = c.createGain();
              lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
              lfo.connect(lg).connect(osc.frequency);
              lfo.start(t); lfo.stop(t + dur + 0.05);
            }
            env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
            filters(c, osc, o).connect(g);
            out(g, o.wet);
            osc.start(t); osc.stop(t + dur + 0.05);
          },
          // a burst of filtered noise whose filter sweeps from f to `to`
          noise(o) {
            const t = t0 + (o.at || 0), dur = o.dur || 0.1;
            const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
            src.buffer = K.noise;
            src.playbackRate.value = o.rate || 1;
            f.type = o.filter || "bandpass";
            f.frequency.setValueAtTime(o.f || 1000, t);
            if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
            f.Q.value = o.q || 1;
            env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
            src.connect(f).connect(g);
            out(g, o.wet);
            src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
          },
          // a few sine partials, each with its own fade: [ratio, loudness, seconds]
          bell(o) {
            for (const [ratio, amp, decay] of (o.parts || [[1, 1, 1]])) {
              if (o.f * ratio > 16000) continue;
              v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
            }
          },
        };
        return v;
      }
      voice.N = {};
      ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
        for (let oct = 2; oct <= 8; oct++) voice.N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
      });
      voice.INST = {
        glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
        kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
        marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
        softBell: [[1, 1, 1.6], [2.0, 0.45, 0.9], [2.99, 0.25, 0.5], [4.16, 0.12, 0.3]],
        musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
        triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
      };
      return voice;
    })();

    // Sounds Jaime picked in the Sound Lab (sound-lab js/games/snack-snake.js), played with a tiny
    // copy of the lab's voice (see labVoice below), each matched to the loudness of the sound it replaced.
    const LAB = { munch: 1.38, oof: 1.6, blip: 1.52 };
    function lab(name, fn) {
      if (!soundOn || !ac) return;
      if (audioStale || ac.state !== "running") hintTap();
      fn(labVoice(ac, out, ac.currentTime + 0.01, LAB[name]));
    }
    const { N, INST } = labVoice;
    return {
      unlock,
      LAB,
      // Yum Ting: a bite and a tiny happy bell. The bell creeps a little higher as you grow
      // (the lab played it at 10 snacks, so that's where it's exactly E6).
      munch() {
        const up = (1 + Math.min(score, 40) * 0.012) / 1.12;
        lab("munch", (v) => {
          v.noise({ f: 1800, dur: 0.05, vol: 0.1, q: 1, attack: 0.001 });
          v.bell({ at: 0.03, f: N.E6 * up, vol: 0.05, parts: INST.glock, len: 0.5, wet: 0.35 });
        });
      },
      // Soft Womp-Womp: a cute little "oh no" bend
      oof() {
        lab("oof", (v) => {
          v.tone({ f: N.G5, dur: 0.18, vol: 0.09, type: "triangle", lp: 2200, attack: 0.01 });
          v.tone({ at: 0.22, f: N.E5, to: N.C5, glide: 0.35, dur: 0.42, vol: 0.09, type: "triangle", lp: 2200, attack: 0.01, vib: [6, 8] });
        });
      },
      hooray() {
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i === 3 ? 0.4 : 0.14, { delay: 0.12 + i * 0.11, vol: 0.16 }));
        [659, 784, 1047, 1319].forEach((f, i) => tone(f, i === 3 ? 0.4 : 0.14, { delay: 0.12 + i * 0.11, vol: 0.07, type: "sine" }));
      },
      start() {
        tone(523, 0.1, { vol: 0.12 });
        tone(784, 0.16, { vol: 0.12, delay: 0.1 });
      },
      // Soft Tick (a house sound): a tiny wooden tick. Each button keeps its own pitch
      // (the lab played the mode pick, 520, at 1200 Hz).
      blip(f) {
        lab("blip", (v) => v.tone({ f: 1200 * f / 520, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }));
      },
    };
  })();
  // the house soft tap for buttons that make no sound of their own (house-kit.js)
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => sfx.blip(520));

  // ---------- effects ----------
  function burst(x, y, colors, n) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 2 + Math.random() * 4;
      particles.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 2,
        g: 9,
        life: 0.5 + Math.random() * 0.3,
        t: now,
        size: 0.1 + Math.random() * 0.08,
        color: colors[i % colors.length],
      });
    }
  }
  function confetti() {
    const colors = ["#ff7f6b", "#ffd23f", "#6cc94a", "#5fd0f0", "#ff94bd", "#b48bff"];
    for (let i = 0; i < 90; i++) {
      particles.push({
        x: Math.random() * COLS,
        y: -1 - Math.random() * 4,
        vx: (Math.random() - 0.5) * 2,
        vy: 2 + Math.random() * 3,
        g: 3,
        life: 3 + Math.random(),
        t: now,
        size: 0.18 + Math.random() * 0.12,
        color: colors[i % colors.length],
        spin: Math.random() * 6,
      });
    }
  }

  // ---------- drawing ----------
  let cell = 20;
  let dpr = 1;
  let grass = null;

  function resize() {
    const w = board.clientWidth;
    dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(board.clientHeight * dpr);
    cell = canvas.width / COLS;
    grass = drawGrass();
  }

  function drawGrass() {
    const c = document.createElement("canvas");
    c.width = canvas.width;
    c.height = canvas.height;
    const g = c.getContext("2d");
    for (let y = 0; y < ROWS; y++)
      for (let x = 0; x < COLS; x++) {
        g.fillStyle = (x + y) % 2 ? "#aedc94" : "#b6e29c";
        g.fillRect(Math.floor(x * cell), Math.floor(y * cell), Math.ceil(cell) + 1, Math.ceil(cell) + 1);
      }
    // A few little flowers and grass tufts, always in the same places.
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const petals = ["#ffffff", "#ffb3c9", "#ffe27f", "#cdbbff"];
    for (let i = 0; i < 16; i++) {
      const x = (Math.floor(rnd() * COLS) + 0.25 + rnd() * 0.5) * cell;
      const y = (Math.floor(rnd() * ROWS) + 0.25 + rnd() * 0.5) * cell;
      if (i % 2) {
        g.strokeStyle = "rgba(90, 130, 70, 0.32)";
        g.lineWidth = cell * 0.06;
        g.lineCap = "round";
        for (const dx of [-0.12, 0, 0.12]) {
          g.beginPath();
          g.moveTo(x + dx * cell, y + 0.1 * cell);
          g.lineTo(x + dx * 1.6 * cell, y - 0.12 * cell);
          g.stroke();
        }
        continue;
      }
      const r = cell * 0.08;
      g.fillStyle = petals[(i / 2) % petals.length];
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * Math.PI * 2;
        g.beginPath();
        g.arc(x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4, r, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = "#ffc23f";
      g.beginPath();
      g.arc(x, y, r * 0.9, 0, Math.PI * 2);
      g.fill();
    }
    return c;
  }

  function headAt(t) {
    return { x: snake[0].x + moving.x * t, y: snake[0].y + moving.y * t };
  }

  // Where every segment is right now: each one slides toward the square in front of it.
  function snakePoints(t) {
    const h = headAt(t);
    if (nudge) {
      const k = 1 - (now - nudge.t) / 90;
      if (k <= 0) nudge = null;
      else {
        h.x += nudge.x * k * k;
        h.y += nudge.y * k * k;
      }
    }
    const pts = [h];
    const keep = (p) => {
      // Keep the body joined up when it's half way through a wrap-around.
      const q = pts[pts.length - 1];
      while (p.x - q.x > COLS / 2) p.x -= COLS;
      while (q.x - p.x > COLS / 2) p.x += COLS;
      while (p.y - q.y > ROWS / 2) p.y -= ROWS;
      while (q.y - p.y > ROWS / 2) p.y += ROWS;
      pts.push(p);
    };
    for (let i = 1; i < snake.length; i++) {
      const a = snake[i];
      const b = snake[i - 1];
      let dx = b.x - a.x;
      let dy = b.y - a.y;
      if (dx > 1) dx -= COLS;
      if (dx < -1) dx += COLS;
      if (dy > 1) dy -= ROWS;
      if (dy < -1) dy += ROWS;
      keep({ x: a.x + dx * t, y: a.y + dy * t });
    }
    // About to eat: the tail waits where it is, so the snake grows by one.
    if (target && target.grow && !target.crash && t > 0) {
      const tail = snake[snake.length - 1];
      keep({ x: tail.x, y: tail.y });
    }
    return pts;
  }

  const GHOST = { body: "#f7f4ee", edge: "#b8a690", shine: "#ffffff", spot: "#e6dfd3" };

  // ---------- snake skins ----------
  // at(fromHead) gives the colours at a spot along the body (0 = head, 1 = next square...).
  // Every snake shares the house outline: one warm brown for beads, head and eyes.
  const OUTLINE = "#7a4e32";
  const flat = (body, shine, spot) => {
    const c = { body, edge: OUTLINE, shine, spot };
    return () => c;
  };
  const hsl = (h, s, l) => "hsl(" + Math.round(((h % 360) + 360) % 360) + "," + s + "%," + l + "%)";
  const RAINBOW_BEADS = [
    { body: "#ff9e98", edge: OUTLINE, shine: "#ffd9d6", spot: null },
    { body: "#ffbf86", edge: OUTLINE, shine: "#ffe6cf", spot: null },
    { body: "#ffdf7c", edge: OUTLINE, shine: "#fff5cc", spot: null },
    { body: "#a3d98c", edge: OUTLINE, shine: "#dcf2d1", spot: null },
    { body: "#97c7f8", edge: OUTLINE, shine: "#d8eafd", spot: null },
    { body: "#c1a5f0", edge: OUTLINE, shine: "#e7dcfa", spot: null },
  ];
  const SKINS = [
    {
      id: "leafy", name: "Leafy",
      at: flat("#9bd27f", "#d4efc4", "#82bd66"),
      pupil: "#3b3a3f", lid: "#5f7f4f", cheek: "rgba(255, 160, 175, 0.8)",
    },
    {
      id: "blueberry", name: "Blueberry",
      at: flat("#98c4f1", "#d9eafc", "#7fb0e6"),
      pupil: "#2c3a5e", lid: "#4f7aab", cheek: "rgba(255, 165, 200, 0.85)",
    },
    {
      id: "rainbow", name: "Rainbow",
      // Colours flow gently down the body.
      at: (d) => {
        const h = d * 28 - now * 0.06;
        return { body: hsl(h, 80, 78), edge: OUTLINE, shine: hsl(h, 90, 92), spot: "rgba(255, 255, 255, 0.6)" };
      },
      pupil: "#2b2a33", lid: "#8a5a7a", cheek: "rgba(255, 120, 170, 0.8)",
      // As classic beads, each bead is one solid colour that stays put:
      // red, orange, yellow, green, blue, purple, then round again.
      bead: (i) => RAINBOW_BEADS[(i - 1 + RAINBOW_BEADS.length * 100) % RAINBOW_BEADS.length],
      beadHead: { body: "#ffb0d8", edge: OUTLINE, shine: "#ffe3f1" },
    },
    {
      id: "bubblegum", name: "Bubblegum",
      at: flat("#ffb6d7", "#ffe7f2", "#ff9cc8"),
      pupil: "#4a1f3a", lid: "#9a4f78", cheek: "rgba(255, 120, 165, 0.7)", lashes: OUTLINE,
    },
    {
      id: "golden", name: "Golden",
      at: flat("#ffd975", "#fff4c8", "#f2c65a"),
      pupil: "#4a2e00", lid: "#8a6620", cheek: "rgba(255, 150, 130, 0.75)",
      stars: { color: "#ffffff", every: 3 },
    },
    {
      id: "galaxy", name: "Galaxy",
      at: flat("#7f72c4", "#b3a9ec", null),
      pupil: "#1d1640", lid: "#e2dbff", cheek: "rgba(255, 120, 210, 0.75)", glint: "#ffe680",
      stars: { color: "#fff6c2", every: 1 },
    },
    {
      id: "candy", name: "Candy Stripe",
      // Pink and white bands, like a candy cane.
      at: (d) =>
        Math.floor(d + 0.01) % 2
          ? { body: "#fff8f4", edge: OUTLINE, shine: "#ffffff", spot: null }
          : { body: "#ffa3b0", edge: OUTLINE, shine: "#ffd0d7", spot: null },
      head: { body: "#fff8f4", edge: OUTLINE, shine: "#ffffff" },
      pupil: "#3a1420", lid: "#c86a78", cheek: "rgba(255, 120, 140, 0.7)",
    },
  ];
  let skin = SKINS.find((k) => k.id === store.get("skin", "leafy")) || SKINS[0];
  // Body style: one smooth snake, or a chain of separate round beads like my original version.
  // Beads is the default; anyone who picked Smooth before keeps it.
  let bodyStyle = store.get("body", "beads") === "smooth" ? "smooth" : "beads";
  let popAt = -1e9;

  function drawStar(x, y, r, color, alpha) {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const rr = k % 2 ? r * 0.38 : r;
      ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  function drawSnake(pts, ghostUpTo, ox, oy, preview) {
    const n = pts.length;
    const samples = [];
    const beads = bodyStyle === "beads";
    // Classic beads: each piece of the body is its own little circle, with a gap between.
    if (beads) {
      for (let i = n - 1; i >= 1; i--) {
        const p = pts[i];
        let r = cell * 0.31;
        if (i === n - 1 && !preview) {
          // The newest bead pops in with a little bounce.
          const a = (now - popAt) / 260;
          if (a >= 0 && a < 1) r *= 0.2 + 0.8 * (1 + 2.2 * Math.pow(a - 1, 3) + 1.2 * Math.pow(a - 1, 2));
        }
        samples.push({
          x: (p.x + 0.5 + ox) * cell, y: (p.y + 0.5 + oy) * cell, r,
          c: i < ghostUpTo ? GHOST : skin.bead ? skin.bead(i) : skin.at(i),
        });
      }
    }
    // Otherwise sample along the body so it looks like one smooth, round snake.
    for (let i = n - 1; i >= 0 && !beads; i--) {
      const p = pts[i];
      const q = pts[i - 1];
      const fromTail = n - 1 - i;
      const steps = q ? 3 : 1;
      for (let k = 0; k < steps; k++) {
        const f = k / steps;
        const x = q ? p.x + (q.x - p.x) * f : p.x;
        const y = q ? p.y + (q.y - p.y) * f : p.y;
        const along = fromTail + f;
        const taper = Math.min(1, 0.55 + along * 0.13);
        const ghost = i < ghostUpTo;
        samples.push({
          x: (x + 0.5 + ox) * cell, y: (y + 0.5 + oy) * cell, r: cell * 0.38 * taper,
          c: ghost ? GHOST : skin.at(n - 1 - along),
        });
      }
    }
    const pass = (key, grow, dx, dy, scale) => {
      for (const s of samples) {
        ctx.fillStyle = s.c[key];
        ctx.beginPath();
        ctx.arc(s.x + dx, s.y + dy, Math.max(0.5, s.r * scale + grow), 0, Math.PI * 2);
        ctx.fill();
      }
    };
    pass("edge", cell * (beads ? 0.05 : 0.06), 0, 0, 1);
    pass("body", 0, 0, 0, 1);
    if (beads) {
      // Beads get a small, soft, flat highlight rather than a glossy one.
      ctx.globalAlpha = 0.5;
      pass("shine", 0, -cell * 0.1, -cell * 0.1, 0.24);
      ctx.globalAlpha = 1;
    } else {
      pass("shine", 0, -cell * 0.08, -cell * 0.1, 0.42);
    }
    // Little spots (or twinkly stars) along the back.
    for (let i = 2; i < n - 1; i++) {
      const p = pts[i];
      const q = pts[i - 1];
      const ang = Math.atan2(q.y - p.y, q.x - p.x) + Math.PI / 2;
      const side = (i / 2) % 2 ? 1 : -1;
      const ghost = i < ghostUpTo;
      const px = (p.x + 0.5 + ox) * cell;
      const py = (p.y + 0.5 + oy) * cell;
      if (skin.stars && !ghost) {
        if (i % skin.stars.every) continue;
        const off = (((i * 37) % 7) / 7 - 0.5) * 0.36;
        const tw = 0.45 + 0.55 * Math.abs(Math.sin(now / 420 + i * 1.9));
        drawStar(px + Math.cos(ang) * cell * off, py + Math.sin(ang) * cell * off, cell * (0.09 + ((i * 13) % 5) * 0.012), skin.stars.color, tw);
        continue;
      }
      // Beads stay plain (a lone darker dot on a bead just looks like a smudge);
      // the spots are a pattern on the smooth body.
      if (i % 2 || bodyStyle === "beads") continue;
      const col = ghost ? GHOST.spot : skin.at(i).spot;
      if (!col) continue;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(px + Math.cos(ang) * cell * 0.15 * side, py + Math.sin(ang) * cell * 0.15 * side, cell * 0.075, 0, Math.PI * 2);
      ctx.fill();
    }
    drawHead(pts[0], !preview && (state === "dying" || state === "over"), ox, oy, preview);
  }

  function angleOf(d) {
    return Math.atan2(d.y, d.x);
  }

  function headAngle(t) {
    const a = angleOf(lastMoved);
    const b = angleOf(moving);
    let diff = b - a;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    return a + diff * Math.min(1, t * 2.5 + 0.35);
  }

  let blinkUntil = 0, nextBlink = 0, tongueUntil = 0, nextTongue = 0;

  // Head shape: a rounded spade whose round back tucks over the first bead (no neck),
  // narrowing to a little snout. In head units: +x is forward, the snout tip is at 0.5.
  function headPath(u) {
    const f = 0.5, b = -0.72, w = 0.48, xw = -0.28, tipR = 0.34, pinch = 0.62;
    const mid = xw + (f - xw) * 0.45, back = xw - (xw - b) * 0.56;
    ctx.beginPath();
    ctx.moveTo(u * f, 0);
    ctx.bezierCurveTo(u * f, -u * w * tipR, u * mid, -u * w * pinch, u * xw, -u * w);
    ctx.bezierCurveTo(u * back, -u * w, u * b, -u * w * 0.56, u * b, 0);
    ctx.bezierCurveTo(u * b, u * w * 0.56, u * back, u * w, u * xw, u * w);
    ctx.bezierCurveTo(u * mid, u * w * pinch, u * f, u * w * tipR, u * f, 0);
    ctx.closePath();
  }
  const EYE_X = -0.1, EYE_Y = 0.3, EYE_R = 0.2;

  function drawHead(p, dead, ox, oy, preview) {
    const t = currentT();
    const cx = (p.x + 0.5 + ox) * cell;
    const cy = (p.y + 0.5 + oy) * cell;
    const colors = dead ? GHOST : skin.head || (bodyStyle === "beads" && skin.beadHead) || skin.at(0);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(preview ? preview.angle : headAngle(t));
    const u = cell;

    // Snack time: with a snack right ahead (or one just eaten) the eyes squeeze shut happily
    // and the tongue flicks out at it. There's no mouth.
    let happy = false;
    if (food && !dead && !preview && state === "playing") {
      let fx = snake[0].x + moving.x, fy = snake[0].y + moving.y;
      if (!MODES[mode].walls) { fx = (fx + COLS) % COLS; fy = (fy + ROWS) % ROWS; }
      happy = (fx === food.x && fy === food.y) || now - popAt < 260;
    }

    // thin red forked tongue, drawn first so the head covers its root
    if (!dead && !preview && (happy || now < tongueUntil)) {
      ctx.strokeStyle = "#e23b45";
      ctx.lineWidth = Math.max(1.1, u * 0.045);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(u * 0.37, 0);
      ctx.lineTo(u * 0.72, 0);
      ctx.lineTo(u * 0.84, -u * 0.07);
      ctx.moveTo(u * 0.72, 0);
      ctx.lineTo(u * 0.84, u * 0.07);
      ctx.stroke();
    }

    // head shape: outline underneath, flat fill on top
    ctx.lineJoin = "round";
    ctx.strokeStyle = colors.edge;
    ctx.lineWidth = u * 0.1;
    headPath(u);
    ctx.stroke();
    ctx.fillStyle = colors.body;
    ctx.fill();
    // a small soft highlight on the back of the head, like the body's
    ctx.fillStyle = colors.shine;
    ctx.globalAlpha = bodyStyle === "beads" ? 0.5 : 0.6;
    ctx.beginPath();
    ctx.arc(-u * 0.48, -u * 0.12, u * (bodyStyle === "beads" ? 0.075 : 0.1), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // cheeks, just in front of each eye and kept inside the head
    if (!dead) {
      ctx.save();
      headPath(u);
      ctx.clip();
      ctx.fillStyle = skin.cheek;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(u * (EYE_X + EYE_R + 0.07), s * u * EYE_Y * 0.95, u * 0.07, u * 0.05, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // big round eyes bulging out past the sides, looking where the snake is going
    const blink = now < blinkUntil;
    const r = u * EYE_R;
    for (const s of [-1, 1]) {
      const ex = u * EYE_X, ey = s * u * EYE_Y;
      const shut = !dead && (happy || blink);
      ctx.fillStyle = shut ? colors.body : "#ffffff";
      ctx.strokeStyle = colors.edge;
      ctx.lineWidth = Math.max(1, u * 0.05);
      ctx.beginPath();
      ctx.arc(ex, ey, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineCap = "round";
      if (dead) {
        ctx.strokeStyle = "#7a8a7a";
        ctx.lineWidth = u * 0.045;
        ctx.beginPath();
        ctx.moveTo(ex - r * 0.45, ey - r * 0.45);
        ctx.lineTo(ex + r * 0.45, ey + r * 0.45);
        ctx.moveTo(ex + r * 0.45, ey - r * 0.45);
        ctx.lineTo(ex - r * 0.45, ey + r * 0.45);
        ctx.stroke();
      } else if (happy) {
        // closed happy eyes: a curve that reads as ^ when the snake faces up
        ctx.strokeStyle = skin.lid;
        ctx.lineWidth = Math.max(1.3, u * 0.05);
        ctx.beginPath();
        ctx.arc(ex - r * 0.3, ey, r * 0.6, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
      } else if (blink) {
        ctx.strokeStyle = skin.lid;
        ctx.lineWidth = u * 0.04;
        ctx.beginPath();
        ctx.moveTo(ex - r * 0.55, ey);
        ctx.lineTo(ex + r * 0.55, ey);
        ctx.stroke();
      } else {
        ctx.fillStyle = skin.pupil;
        ctx.beginPath();
        ctx.arc(ex + r * 0.32, ey, r * 0.52, 0, Math.PI * 2);
        ctx.fill();
        if (skin.glint) {
          // Galaxy's pupils get a tiny star-coloured twinkle.
          ctx.fillStyle = skin.glint;
          ctx.beginPath();
          ctx.arc(ex + r * 0.45, ey - r * 0.18, r * 0.15, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      if (skin.lashes && !dead) {
        // Three little eyelashes on the outside of each eye.
        ctx.strokeStyle = skin.lashes;
        ctx.lineWidth = u * 0.035;
        for (const a of [-0.55, 0, 0.55]) {
          const aa = s * (Math.PI / 2) + a * s;
          ctx.beginPath();
          ctx.moveTo(ex + Math.cos(aa) * (r + u * 0.02), ey + Math.sin(aa) * (r + u * 0.02));
          ctx.lineTo(ex + Math.cos(aa) * (r + u * 0.09), ey + Math.sin(aa) * (r + u * 0.09));
          ctx.stroke();
        }
      }
    }
    ctx.restore();
  }

  // ---------- skin picker ----------
  const PREVIEW_PTS = [
    { x: 1.45, y: 0.75 }, { x: 0.8, y: 0.75 }, { x: 0.3, y: 1.05 }, { x: 0.3, y: 1.6 }, { x: 0.85, y: 1.85 }, { x: 1.4, y: 1.85 },
  ];
  const pickers = [...document.querySelectorAll(".skin-picker")];
  for (const picker of pickers) {
    const row = picker.querySelector(".skins");
    for (const k of SKINS) {
      const b = document.createElement("button");
      b.className = "skin";
      b.type = "button";
      b.dataset.skin = k.id;
      b.title = k.name;
      b.setAttribute("role", "radio");
      b.setAttribute("aria-label", k.name);
      b.append(document.createElement("canvas"));
      b.addEventListener("click", () => {
        skin = k;
        store.set("skin", k.id);
        markSkins();
        sfx.unlock();
        sfx.blip(600);
      });
      row.append(b);
    }
  }
  function markSkins() {
    document.querySelectorAll(".skin").forEach((b) => {
      const on = b.dataset.skin === skin.id;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on);
    });
    document.querySelectorAll(".skin-name").forEach((el) => (el.textContent = skin.name));
    document.querySelectorAll(".body-btn").forEach((b) => {
      const on = b.dataset.body === bodyStyle;
      b.classList.toggle("on", on);
      b.setAttribute("aria-checked", on);
    });
  }
  document.querySelectorAll(".body-btn").forEach((b) =>
    b.addEventListener("click", () => {
      bodyStyle = b.dataset.body;
      store.set("body", bodyStyle);
      popAt = now;
      markSkins();
      sfx.unlock();
      sfx.blip(bodyStyle === "beads" ? 720 : 520);
    })
  );
  function drawPreviews() {
    const keep = { skin, cell };
    for (const c of document.querySelectorAll(".skin canvas")) {
      if (!c.offsetParent) continue;
      const w = Math.round(c.clientWidth * dpr);
      if (c.width !== w) { c.width = w; c.height = w; }
      const k = SKINS.find((s) => s.id === c.parentElement.dataset.skin);
      ctx = c.getContext("2d");
      cell = w / 2.75;
      skin = k;
      ctx.clearRect(0, 0, w, w);
      ctx.save();
      ctx.translate(cell * 0.02, -cell * 0.42);
      drawSnake(PREVIEW_PTS, 0, 0, 0, { angle: 0 });
      ctx.restore();
    }
    ctx = mainCtx;
    skin = keep.skin;
    cell = keep.cell;
  }

  function drawFood() {
    if (!food) return;
    const s = SNACKS[food.kind];
    const age = Math.max(0, (now - food.born) / 1000);
    const pop = Math.min(1, age / 0.25);
    const scale = pop < 1 ? 0.4 + 0.75 * Math.sin((pop * Math.PI) / 2) : 1;
    const bob = Math.sin(now / 320) * cell * 0.04;
    const cx = (food.x + 0.5) * cell;
    const cy = (food.y + 0.5) * cell;
    // a soft flat shadow, then the snack itself, drawn fresh so it's crisp at any size
    ctx.fillStyle = "rgba(122, 78, 50, 0.16)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + cell * 0.38, cell * 0.3 * scale, cell * 0.08 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
    const size = cell * 0.86 * scale;
    ctx.save();
    ctx.translate(cx - size / 2, cy - size / 2 + bob - cell * 0.04);
    s.paint(ctx, size);
    ctx.restore();
  }

  function drawEffects() {
    particles = particles.filter((p) => (now - p.t) / 1000 < p.life);
    for (const p of particles) {
      const a = (now - p.t) / 1000;
      const x = p.x + p.vx * a;
      const y = p.y + p.vy * a + 0.5 * p.g * a * a;
      ctx.globalAlpha = Math.max(0, 1 - a / p.life);
      ctx.fillStyle = p.color;
      const sz = p.size * cell;
      if (p.spin) {
        ctx.save();
        ctx.translate(x * cell, y * cell);
        ctx.rotate(a * p.spin);
        ctx.fillRect(-sz / 2, -sz / 4, sz, sz / 2);
        ctx.restore();
      } else {
        ctx.fillRect(x * cell - sz / 2, y * cell - sz / 2, sz, sz);
      }
    }
    ctx.globalAlpha = 1;
    floaters = floaters.filter((f) => now - f.t < 900);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const f of floaters) {
      const a = (now - f.t) / 900;
      ctx.globalAlpha = 1 - a * a;
      const size = f.text.length > 3 ? cell * 0.55 : cell * 0.7;
      ctx.font = "700 " + size + "px Fredoka, Trebuchet MS, sans-serif";
      const x = Math.min(Math.max(f.x * cell, size * 2), canvas.width - size * 2);
      const y = Math.max((f.y - a * 1.1) * cell, size);
      ctx.lineWidth = cell * 0.12;
      ctx.strokeStyle = "#ffffff";
      ctx.strokeText(f.text, x, y);
      ctx.fillStyle = "#e35d4a";
      ctx.fillText(f.text, x, y);
    }
    ctx.globalAlpha = 1;
  }

  function currentT() {
    if (state === "ready" || state === "menu") return 0;
    return Math.min(1, acc / stepMs);
  }

  let drawnHead = null;
  function render() {
    if (!grass) return;
    ctx.drawImage(grass, 0, 0);
    drawFood();
    const pts = snakePoints(currentT());
    drawnHead = pts[0];
    let ghostUpTo = 0;
    if (state === "dying" || state === "over") {
      const dur = Math.min(1.4, 0.35 + snake.length * 0.05);
      const g = Math.max(0, ((now - deathTime) / 1000 - 0.35) / dur);
      ghostUpTo = Math.min(snake.length, Math.ceil(g * snake.length));
    }
    if (MODES[mode].walls) {
      drawSnake(pts, ghostUpTo, 0, 0);
    } else {
      // In wrap-around, draw the snake again on the far side while it's crossing an edge.
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      for (const p of pts) {
        minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x);
        minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y);
      }
      for (const ox of [-COLS, 0, COLS])
        for (const oy of [-ROWS, 0, ROWS]) {
          if (maxX + ox < -1 || minX + ox > COLS) continue;
          if (maxY + oy < -1 || minY + oy > ROWS) continue;
          drawSnake(pts, ghostUpTo, ox, oy);
        }
    }
    drawEffects();
  }

  // ---------- main loop ----------
  function frame(time) {
    const dt = Math.min(100, time - now);
    now = time;
    if (now > nextBlink) {
      blinkUntil = now + 130;
      nextBlink = now + 2200 + Math.random() * 3000;
    }
    if (now > nextTongue) {
      tongueUntil = now + 260;
      nextTongue = now + 1800 + Math.random() * 2500;
    }
    if (state === "playing") {
      acc += dt;
      for (;;) {
        if (target.crash && acc >= stepMs * BUMP) {
          acc = stepMs * BUMP;
          die(target.crash);
          break;
        }
        if (acc < stepMs) break;
        acc -= stepMs;
        step();
        if (state !== "playing") break;
      }
    } else if (state === "dying") {
      const dur = Math.min(1.4, 0.35 + snake.length * 0.05);
      if ((now - deathTime) / 1000 > 0.35 + dur + 0.35) showGameOver();
    }
    render();
    if (state === "menu" || state === "over") drawPreviews();
    requestAnimationFrame(frame);
  }

  new ResizeObserver(resize).observe(board);
  resize();
  drawSoundButton();
  markSkins();
  openMenu();
  requestAnimationFrame(frame);

  // For testing in the browser console.
  window.snackSnake = {
    get state() { return state; },
    get snake() { return snake; },
    get food() { return food; },
    get score() { return score; },
    get drawnHead() { return drawnHead; },
  };
})();
