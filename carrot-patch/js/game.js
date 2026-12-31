(() => {
  "use strict";

  // a x b cells: the long side runs across on wide screens and down on phones.
  const DIFFS = {
    easy:   { name: "Window Box", a: 8,  b: 8, moles: 10 },
    medium: { name: "Backyard",   a: 12, b: 8, moles: 17 },
    hard:   { name: "Allotment",  a: 18, b: 8, moles: 30 },
  };
  const ORDER = ["easy", "medium", "hard"];
  const KEY = "carrot-patch-v1";
  const LONG_PRESS = 380;
  const params = new URLSearchParams(location.search);
  const DEMO = params.has("demo");

  const $ = (id) => document.getElementById(id);
  // by night (js/night.js, the Pumpkin Patch look) the carrots are pumpkins, the moles are ghosts and the grass is leaves
  const night = () => !!(window.NIGHT && NIGHT.on());
  const WD = () => night() ? { mole: "ghost", moles: "ghosts", Moles: "Ghosts", carrot: "pumpkin", carrots: "pumpkins", grass: "leaves" }
    : { mole: "mole", moles: "moles", Moles: "Moles", carrot: "carrot", carrots: "carrots", grass: "grass" };
  const boardEl = $("board"), wrap = $("wrap"), bunnyEl = $("bunny");

  // ---------- saved stuff ----------
  function load() {
    const base = { best: {}, diff: "easy", muted: false };
    try { return Object.assign(base, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return base; }
  }
  const save = load();
  if (!DIFFS[save.diff]) save.diff = "easy";
  if (!save.best || typeof save.best !== "object" || Array.isArray(save.best)) save.best = {};   // a damaged save: fresh best times
  function persist() { if (!DEMO) try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* private mode */ } }

  // ---------- random ----------
  let rand = Math.random;
  function seeded(s) {
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // ---------- sound ----------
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
  const VOLUME = 0.463;
  // ---- The Sound Lab voice: a tiny copy of sound-lab js/synth.js (tone, noise, bell), so the
  // sounds Jaime picked in the Sound Lab play here just as she heard them there. Everything goes
  // into the game's own master volume (so volume, mute and the limiter still apply). The lab's small
  // soft "room" (a made-up 1.4 s echo) and a 1 s noise buffer are made once per audio context and
  // kept in a WeakMap, so the fresh context built after a phone wakes up gets its own.
  const LAB = (function () {
    const rooms = new WeakMap();
    function room(c, dest) {
      let r = rooms.get(c);
      if (!r || r.dest !== dest) {
        const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const d = ir.getChannelData(ch);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
        }
        const verb = c.createConvolver(), soft = c.createBiquadFilter(), input = c.createGain();
        verb.buffer = ir; soft.type = "lowpass"; soft.frequency.value = 5000;
        input.connect(soft).connect(verb).connect(dest);
        const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
        r = { dest, input, noise };
        rooms.set(c, r);
      }
      return r;
    }
    // soft exponential envelope on a gain node
    function env(g, t, attack, dur, vol) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
    }
    // optional low-pass / high-pass between a source and its gain
    function filters(c, node, o) {
      let last = node;
      if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
      if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
      return last;
    }
    // play(c, dest, fn, level, at): fn draws the sound with a voice v (v.tone / v.noise / v.bell, times
    // in seconds from the start); level turns the whole sound up or down to match the game's loudness
    function play(c, dest, fn, level, at) {
      const R = room(c, dest), t0 = c.currentTime + (at || 0);
      const dry = c.createGain(), wet = c.createGain();
      dry.gain.value = wet.gain.value = level;
      dry.connect(dest); wet.connect(R.input);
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
        // a burst of filtered noise (swishes, pats, clicks)
        noise(o) {
          const t = t0 + (o.at || 0), dur = o.dur || 0.1;
          const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
          src.buffer = R.noise;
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
        // a few sine partials, each with its own fade: bells, glockenspiel, kalimba, marimba
        bell(o) {
          for (const [ratio, amp, decay] of o.parts) {
            if (o.f * ratio > 16000) continue; // too high to hear, skip it
            v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
          }
        },
      };
      fn(v);
    }
    // note names (Hz), as in the lab
    const N = {};
    ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
      for (let oct = 2; oct <= 8; oct++) N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
    });
    // the lab's instrument recipes: [frequency ratio, loudness, seconds to fade]
    const INST = {
      marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
      kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    };
    return { play, N, INST };
  })();

  function tone(f, dur = 0.08, type = "sine", vol = 0.07, slide = 0, delay = 0) {
    if (save.muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (!out) { out = ac.createGain(); out.gain.value = VOLUME; outChain(ac, out); }
      const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(out); o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) { /* no audio */ }
  }
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
  // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
  // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function wakeAudio() {
    if (save.muted) return;
    try {
      if (ac && !stuckAudio(ac)) { audioStale = false; return; }
      if (ac) { ac.close().catch(() => {}); }
      ac = new (window.AudioContext || window.webkitAudioContext)();
      out = ac.createGain(); out.gain.value = VOLUME; outChain(ac, out);
      unlockBlip(ac);
      if (ac.state !== "running") ac.resume().catch(() => {});
    } catch (e) { /* no audio */ }
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wakeAudio, { capture: true, passive: true }));
  // Jaime's Sound Lab picks. LEVEL matches each to the loudness of the beep it replaced (loudest
  // 100 ms, ear-weighted, measured through this game's output chain).
  const { N, INST } = LAB;
  const LEVEL = { dig: 0.4814, sign: 0.3055, unsign: 0.7328, lose: 0.468, stretch: 0.6095, snore: 0.7413, wiggle: 0.2884, peek: 0.7674, tap: 0.403, thud: 0.6 };
  function lab(fn, level) {
    if (save.muted) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (!out) { out = ac.createGain(); out.gain.value = VOLUME; outChain(ac, out); }
      LAB.play(ac, out, fn, level);
    } catch (e) { /* no audio */ }
  }
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (at = seconds from now). Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const WIN_GAIN = 0.248;
  let winHandle = null;
  function stopWin() { if (winHandle) { winHandle.stop(); winHandle = null; } }
  const sfx = {
    // a springy "pop" out of the ground (Carrot Pluck); a dig that opens a big area starts higher
    dig: (n) => { const k = (420 + Math.min(n, 30) * 6) / 426; lab((v) => {
      v.tone({ f: 480 * k, to: 1100 * k, glide: 0.05, dur: 0.08, vol: 0.12, attack: 0.002 });
      v.noise({ f: 2800 * k, dur: 0.02, vol: 0.05, q: 1.5, attack: 0.001 });
    }, LEVEL.dig); },
    // two wooden taps pushing a little sign in (Wooden Sign)
    sign: () => lab((v) => { v.bell({ f: N.G5, vol: 0.11, parts: INST.marimba, len: 0.35 }); v.bell({ at: 0.07, f: N.C6, vol: 0.1, parts: INST.marimba, len: 0.4 }); }, LEVEL.sign),
    // a gentle "pop" back out of the soil (Soft Pop-Out)
    unsign: () => lab((v) => { v.noise({ f: 2200, dur: 0.03, vol: 0.06, q: 1, attack: 0.002 }); v.tone({ f: 950, to: 620, glide: 0.05, dur: 0.07, vol: 0.06, attack: 0.002 }); }, LEVEL.unsign),
    // the win: Harvest Hoedown (js/winsound.js), a banjo and fiddle reel, through WinFX into the same master
    // volume; WIN_GAIN matches it to the old win's peak. stopWin() fades it (a new game, or sound turned off).
    win: () => {
      // the last dig, then the reel's strong beats (Harvest Hoedown, eighths of 0.11 s; WinFX starts 0.01 s in):
      // the first note, the second phrase, "shave and a haircut", then "two bits!" (light, then success on the very
      // last note: it lands just after the card comes up at 2 s, and the two moles pop up on those two notes).
      // After the tune, js/twobits.js adds a light tap as the two moles drop back down and one as their hats land.
      [["medium", 0.05], ["light", 0.89], ["light", 1.33], ["light", 2.43], ["success", 2.65]].forEach(([k, at]) => buzz(k, at));
      stopWin();
      if (save.muted || !window.WinSound) return;
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        if (!out) { out = ac.createGain(); out.gain.value = VOLUME; outChain(ac, out); }
        if (ac.state === "suspended") ac.resume().catch(() => {});
        winHandle = WinSound.play(ac, out, WIN_GAIN);
      } catch (e) { /* no audio */ }
    },
    // a sleepy, grumbly little "hrmph" (Grumpy Mole)
    lose: () => lab((v) => {
      v.tone({ f: 640, to: 420, glide: 0.25, dur: 0.3, vol: 0.1, type: "triangle", lp: 1600, attack: 0.02, vib: [18, 20] });
      v.noise({ at: 0.05, f: 1200, dur: 0.2, vol: 0.04, q: 1, attack: 0.04 });
    }, LEVEL.lose),
    // the sleepy moles, tapped after a win: a wobbly "yaaawn" (Big Yawn), two buzzy little "zzz"
    // snores (Tiny Snores), three bouncy thumb-piano notes (Happy Wiggle) and a cheeky pop up with a
    // little "hi-i" (Peekaboo)
    stretch: () => lab((v) => v.tone({ f: 780, to: 520, glide: 0.45, dur: 0.55, vol: 0.07, type: "triangle", lp: 1600, attack: 0.12, vib: [5, 8] }), LEVEL.stretch),
    // the two moles ducking back down into their holes together (win show): a soft, round "plup" into the soil
    duck: () => lab((v) => {
      v.tone({ f: 520, to: 230, glide: 0.09, dur: 0.14, vol: 0.09, attack: 0.004, wet: 0.15 });
      v.noise({ at: 0.06, filter: "lowpass", f: 700, dur: 0.07, vol: 0.06, attack: 0.004 });
    }, LEVEL.thud),
    // their two party hats fluttering down onto their heads: two tiny, soft pats, one a step above the other
    hats: () => lab((v) => [[0, N.E5], [0.06, N.G5]].forEach(([at, f]) => {
      v.noise({ at, filter: "lowpass", f: 1600, dur: 0.035, vol: 0.05, attack: 0.002 });
      v.bell({ at, f, vol: 0.05, parts: INST.marimba, len: 0.3 });
    }), LEVEL.thud),
    snore: () => lab((v) => [0, 0.55].forEach((at, i) =>
      v.tone({ at, f: 520 - i * 30, to: 420, dur: 0.32, vol: 0.06, type: "triangle", lp: 1400, attack: 0.08, vib: [28, 25] })), LEVEL.snore),
    wiggle: () => lab((v) => [N.E6, N.G6, N.E6].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.06, parts: INST.kalimba, len: 0.4 })), LEVEL.wiggle),
    peek: () => lab((v) => {
      v.tone({ f: 500, to: 1200, glide: 0.06, dur: 0.1, vol: 0.08, attack: 0.002 });
      v.tone({ at: 0.25, f: N.E6, dur: 0.1, vol: 0.05, type: "triangle", lp: 2500, attack: 0.01 });
      v.tone({ at: 0.36, f: N.C6, dur: 0.16, vol: 0.05, type: "triangle", lp: 2500, attack: 0.01 });
    }, LEVEL.peek),
    // a button with no sound of its own: the house Soft Tick, a tiny wooden tick
    tap: () => lab((v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: "triangle", lp: 3200, attack: 0.002 }), LEVEL.tap),
  };
  // the house soft tap for buttons that make no sound of their own (house-kit.js)
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => sfx.tap());

  // ---------- state ----------
  let st = null;
  // the house clock (house-clock.js, consistency pass 2026-12-30): it starts with the first dig, pauses by itself
  // while How to play or the tab is away, and the arcade's "Show the clock" switch can hide it. The best times are
  // still saved in milliseconds per patch size (save.best), as before.
  const clock = HOUSE_CLOCK.make({ el: $("clock") });

  function neighbours(i) {
    const { cols, rows } = st, r = (i / cols) | 0, c = i % cols, out = [];
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (!dr && !dc) continue;
      const rr = r + dr, cc = c + dc;
      if (rr >= 0 && rr < rows && cc >= 0 && cc < cols) out.push(rr * cols + cc);
    }
    return out;
  }

  function isPortrait() { return window.innerWidth < 640 || window.innerWidth < window.innerHeight; }
  // which way round the patch goes. Phones: upright when the screen is. An upright iPad (2026-12-23, Jaime: the
  // patch should fill most of the width) lays the patch across instead whenever its squares come out nearly as
  // big that way (within 10%), so the bigger patches use the screen's width instead of a narrow strip.
  function tallPatch(d) {
    if (!isPortrait()) return false;
    if (!matchMedia("(min-width: 700px) and (min-height: 700px)").matches) return true;
    const W = window.innerWidth - 52, H = window.innerHeight - 360;
    const across = Math.min(W / d.a, H / d.b), upright = Math.min(W / d.b, H / d.a);
    return across < upright * 0.9;
  }

  function newGame(diff) {
    if (st && st.placed && !st.over) tipDone();   // a patch left unfinished for a new one
    diff = diff || save.diff;
    save.diff = diff; persist();
    const d = DIFFS[diff], tall = tallPatch(d);
    const cols = tall ? d.b : d.a, rows = tall ? d.a : d.b, n = cols * rows;
    st = { diff, cols, rows, n, total: d.moles, mole: new Uint8Array(n), adj: new Uint8Array(n),
      open: new Uint8Array(n), flag: new Uint8Array(n), placed: false, over: false, won: false, last: {}, opened: 0, flags: 0, start: 0, end: 0 };
    clock.reset(0);
    endShow();
    clearTimeout(sinkTimer);
    stopWin();
    if (window.TwoBits) TwoBits.stop();
    boardEl.classList.remove("settled");
    boardEl.dataset.diff = diff;   // the bed's wood: a painted window box, a backyard bed or allotment sleepers (art only)
    build();
    layout();
    hideRibbon();
    card = null;
    bunnyEl.classList.remove("sad", "hop");
    document.getElementById("app").classList.remove("won");
    document.querySelectorAll(".tab").forEach((t) => t.classList.toggle("active", t.dataset.diff === diff));
    updateStatus();
  }

  function build() {
    const frag = document.createDocumentFragment();
    st.cells = [];
    boardEl.style.gridTemplateColumns = `repeat(${st.cols}, var(--cell))`;
    for (let i = 0; i < st.n; i++) {
      const r = (i / st.cols) | 0, c = i % st.cols;
      const b = document.createElement("button");
      const h = ((i * 2654435761) >>> 0) % 7;
      b.className = "cell v" + (h % 4) + " p" + h + ((r + c) % 2 ? " alt" : "");   // p0..p6: which leafy top the plot has (art only)
      b.dataset.i = i;
      b.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: ${WD().grass}`);
      const t = document.createElement("span");
      t.className = "t";
      b.appendChild(t);
      frag.appendChild(b);
      st.cells.push(b);
    }
    boardEl.replaceChildren(frag);
  }

  function layout() {
    if (!st) return;
    // a phone on its side scrolls the whole page (see style.css): size by the screen, not the grown board box
    const scrolls = matchMedia("(max-height: 480px) and (orientation: landscape)").matches;
    const RIM = 10;   // the bed's wooden rim (glow-up 2026-12-25): 5 more pixels a side than the old edge
    const big = matchMedia("(min-width: 700px) and (min-height: 700px)").matches;
    const W = wrap.clientWidth - (matchMedia("(min-width: 700px)").matches ? 40 : 8) - RIM;
    let H = (scrolls ? innerHeight - 18 : wrap.clientHeight - 18) - RIM;
    // (2026-12-31, Jaime: "bigger!") an upright iPad: the patch gives a little of its height back so the garden's
    // back row (sun, scarecrow, shed, apple tree) gets about 150px above the bed instead of a thin strip. Squares
    // stay at least 60px. Phones, and wide screens (the garden stands beside the bed there), are unchanged.
    let lift = 0;
    if (big && isPortrait() && !scrolls) {
      const strip = document.querySelector(".hs-strip"), pb = strip ? strip.getBoundingClientRect().bottom : 0;
      const gap = wrap.getBoundingClientRect().top - pb;
      lift = Math.max(0, Math.min(150 - gap, H - 60 * st.rows));
      H -= lift;
    }
    wrap.style.paddingTop = lift ? 2 + lift + "px" : "";
    let s = Math.floor(Math.min(W / st.cols, H / st.rows));
    s = Math.max(44, Math.min(big ? 116 : 58, s));   // iPad: the patch fills the screen
    boardEl.style.setProperty("--cell", s + "px");
  }

  // No guessing (2026-12-31): the moles are only kept when the whole patch can be worked out for sure from the
  // first dig (each number on its own, two numbers together, and the moles left in the patch), so there is never
  // a 50/50. About 1 in 8 random Hard patches passes, so this takes a few tries (a few milliseconds).
  function solvable(start) {
    const n = st.n, NB = [], adj = new Uint8Array(n), open = new Uint8Array(n), flag = new Uint8Array(n);
    for (let i = 0; i < n; i++) { NB.push(neighbours(i)); for (const j of NB[i]) adj[i] += st.mole[j]; }
    let opened = 0, flags = 0;
    const safeN = n - st.total;
    const dig = (i) => { if (open[i]) return; const q = [i]; open[i] = 1;
      while (q.length) { const j = q.pop(); opened++; if (!adj[j]) for (const k of NB[j]) if (!open[k] && !flag[k]) { open[k] = 1; q.push(k); } } };
    const sign = (j) => { if (!flag[j]) { flag[j] = 1; flags++; } };
    dig(start);
    for (;;) {
      if (opened === safeN) return true;
      let moved = false;
      const cons = [];   // { cells: unknown squares, need: moles among them }
      for (let i = 0; i < n; i++) {
        if (!open[i] || !adj[i]) continue;
        const unk = NB[i].filter((j) => !open[j] && !flag[j]);
        if (!unk.length) continue;
        const need = adj[i] - NB[i].reduce((a, j) => a + flag[j], 0);
        if (need === 0) { unk.forEach(dig); moved = true; }
        else if (need === unk.length) { unk.forEach(sign); moved = true; }
        else cons.push({ cells: unk, need, set: new Set(unk) });
      }
      if (moved) continue;
      const rest = [];
      for (let i = 0; i < n; i++) if (!open[i] && !flag[i]) rest.push(i);
      const left = st.total - flags;
      if (left === 0) { rest.forEach(dig); continue; }
      if (left === rest.length) { rest.forEach(sign); continue; }
      cons.push({ cells: rest, need: left, set: new Set(rest) });
      for (let a = 0; a < cons.length && !moved; a++) for (let b = 0; b < cons.length && !moved; b++) {
        if (a === b) continue;
        const A = cons[a], B = cons[b];
        const onlyB = B.cells.filter((x) => !A.set.has(x)), shared = B.cells.length - onlyB.length;
        if (!shared || !onlyB.length) continue;
        const onlyA = A.cells.length - shared;
        const lo = B.need - Math.min(A.need, shared), hi = B.need - Math.max(0, A.need - onlyA);   // moles in B's own part
        if (lo === onlyB.length) { onlyB.forEach(sign); moved = true; }
        else if (hi === 0) { onlyB.forEach(dig); moved = true; }
      }
      if (!moved) return false;
    }
  }

  function placeMoles(safe) {
    const banned = new Set(neighbours(safe).concat(safe));
    const pool = [];
    for (let i = 0; i < st.n; i++) if (!banned.has(i)) pool.push(i);
    for (let tries = 0; tries < 4000; tries++) {
      for (let k = pool.length - 1; k > 0; k--) { const j = Math.floor(rand() * (k + 1)); [pool[k], pool[j]] = [pool[j], pool[k]]; }
      st.mole.fill(0);
      pool.slice(0, st.total).forEach((i) => { st.mole[i] = 1; });
      if (solvable(safe)) break;
    }
    for (let i = 0; i < st.n; i++) st.adj[i] = neighbours(i).reduce((a, j) => a + st.mole[j], 0);
    st.placed = true;
    st.start = performance.now();
    clock.start(0);
  }

  // ---------- actions ----------
  function dig(i) {
    if (st.over || st.open[i] || st.flag[i]) return;
    if (!st.placed) placeMoles(i);
    if (st.mole[i]) return lose(i);
    const queue = [[i, 0]];
    st.open[i] = 1;
    let count = 0;
    while (queue.length) {
      const [j, depth] = queue.shift();
      st.opened++; count++;
      paint(j, Math.min(depth * 28, 420));
      if (st.adj[j] === 0) for (const k of neighbours(j)) {
        if (!st.open[k] && !st.flag[k] && !st.mole[k]) { st.open[k] = 1; queue.push([k, depth + 1]); }
      }
    }
    sfx.dig(count); buzz(count > 8 ? "light" : "select");   // a big patch opening up is a little stronger
    if (st.opened === st.n - st.total) win(i);
  }

  function chord(i) {
    if (st.over || !st.open[i] || !st.adj[i]) return;
    const nb = neighbours(i);
    const signed = nb.filter((j) => st.flag[j]).length;
    if (signed !== st.adj[i]) { nudge(i); return; }
    for (const j of nb) if (!st.open[j] && !st.flag[j]) { dig(j); if (st.over) return; }
  }

  function toggleSign(i) {
    if (st.over || st.open[i]) return;
    st.flag[i] ^= 1;
    st.flags += st.flag[i] ? 1 : -1;
    st.flag[i] ? sfx.sign() : sfx.unsign();
    buzz("select");
    paint(i);
    updateStatus();
  }

  // ---------- sleepy mole reactions (win board only) ----------
  const REACTS = ["stretch", "snore", "wiggle"];
  function bubble(b, text, cls) {
    const s = document.createElement("span");
    s.className = "bubble " + cls;
    s.textContent = text;
    b.appendChild(s);
    s.addEventListener("animationend", () => s.remove());
  }
  function react(i) {
    const b = st.cells[i], t = b.firstChild;
    let kind = Math.random() < 0.12 ? "peek" : REACTS[Math.floor(Math.random() * REACTS.length)];
    if (kind === st.last[i]) kind = kind === "peek" ? "wiggle" : REACTS[(REACTS.indexOf(kind) + 1) % REACTS.length];
    st.last[i] = kind;
    t.classList.remove("r-stretch", "r-snore", "r-wiggle", "r-peek");
    b.querySelectorAll(".bubble").forEach((s) => s.remove());
    void t.offsetWidth;
    t.classList.add("r-" + kind);
    buzz("select");
    if (kind === "stretch") { bubble(b, "yaaawn", "yawn"); sfx.stretch(); }
    if (kind === "snore") { bubble(b, "z", "z1"); bubble(b, "z", "z2"); bubble(b, "Z", "z3"); sfx.snore(); }
    if (kind === "wiggle") { bubble(b, "\u2665", "heart"); sfx.wiggle(); }
    if (kind === "peek") { bubble(b, "hi!", "hi"); sfx.peek(); }
  }

  function act(i, wantSign) {
    if (st.over) { if (st.won && st.mole[i]) react(i); return; }
    if (st.open[i]) return chord(i);
    if (wantSign) return toggleSign(i);
    dig(i);
  }

  function nudge(i) {
    const c = st.cells[i];
    c.classList.remove("pop"); void c.offsetWidth; c.style.setProperty("--d", "0ms"); c.classList.add("pop");
  }

  // ---------- drawing ----------
  function paint(i, delay = -1) {
    const b = st.cells[i], t = b.firstChild, r = (i / st.cols) | 0, c = i % st.cols;
    const where = `Row ${r + 1}, column ${c + 1}: `;
    b.classList.toggle("flag", !!st.flag[i] && !st.open[i]);
    if (st.open[i]) {
      const n = st.adj[i];
      b.classList.add("open");
      b.classList.remove("flag");
      if (n) { t.className = "t n" + n; t.textContent = n; }
      else { t.className = "t"; t.innerHTML = ((i * 2654435761) >>> 0) % 5 === 0 ? ART.sprout : ""; }
      const w = WD();
      b.setAttribute("aria-label", where + (n ? `${n} ${n > 1 ? w.moles : w.mole} nearby` : `${w.carrot}, no ${w.moles} nearby`));
      if (delay >= 0) { b.style.setProperty("--d", delay + "ms"); b.classList.add("pop"); }
    } else if (st.flag[i]) {
      t.innerHTML = ART.sign;
      b.setAttribute("aria-label", where + "shh sign");
    } else {
      t.innerHTML = "";
      b.setAttribute("aria-label", where + WD().grass);
    }
  }

  function fmt(ms) {
    const s = ms / 1000;
    if (s < 60) return s.toFixed(1);
    const m = Math.floor(s / 60), ss = Math.floor(s % 60);
    return `${m}:${String(ss).padStart(2, "0")}`;
  }
  function updateStatus() {
    HOUSE_STATUS.chip($("prog"), [[WD().Moles, st.total - st.flags]]);
    $("prog").title = night() ? "Sleeping ghosts without a sign" : "Sleeping moles without a sign";
    const best = save.best[st.diff];
    clock.best = best ? best / 1000 : null;
  }

  // ---------- endings ----------
  let card = null;   // the end card's words and art, so a switch of look (js/night.js) can redraw it
  // the time of a patch: the wall time to the tenth, unless the clock was paused (How to play open, tab away),
  // then the clock's own seconds
  function stopClock() {
    st.end = performance.now();
    const cs = clock.stop(), wall = st.end - st.start;
    st.time = wall - cs * 1000 < 1000 ? wall : cs * 1000 + (wall % 1000);
  }

  function lose(i) {
    st.over = true; tipDone();
    stopClock();
    for (let j = 0; j < st.n; j++) {
      const b = st.cells[j], t = b.firstChild;
      if (st.mole[j] && !st.flag[j]) {
        b.classList.add(j === i ? "boom" : "mole");
        t.innerHTML = ART.mole(j === i);
      } else if (st.flag[j] && !st.mole[j]) b.classList.add("wrong");
    }
    boardEl.classList.remove("shake"); void boardEl.offsetWidth; boardEl.classList.add("shake");
    bunnyEl.classList.add("sad");
    sfx.lose();
    card = () => night() ? ["lose", "Oops! You woke a ghost.", "It's a bit startled, but it'll drift back to sleep soon. Try another patch?", ART.mole(true)]
      : ["lose", "Oops! You woke a mole.", "It's a bit grumpy, but it'll nap again soon. Try another patch?", ART.mole(true)];
    showRibbon(...card());
  }

  function win(from) {
    st.over = true; tipDone();
    st.won = true;
    document.getElementById("app").classList.add("won");
    stopClock();
    const time = st.time;
    for (let j = 0; j < st.n; j++) if (st.mole[j]) {
      if (!st.flag[j]) { st.flag[j] = 1; st.flags++; }
      st.cells[j].classList.remove("flag");
      st.cells[j].classList.add("mole");
      st.cells[j].firstChild.innerHTML = ART.mole(false);
    }
    const prev = save.best[st.diff];
    const isBest = !prev || time < prev;
    if (isBest) { save.best[st.diff] = Math.round(time); persist(); }
    updateStatus();
    bunnyEl.classList.remove("hop"); void bunnyEl.offsetWidth; bunnyEl.classList.add("hop");
    sfx.win();
    confetti();
    const carrots = st.n - st.total;
    // the card's words go in now, while it is still off screen, so Daisy knows how tall it will be (js/twobits.js)
    card = () => ["win", night() ? "Pumpkins picked!" : "Harvest complete!", `${carrots} ${WD().carrots} in ${fmt(time)}s, and every ${WD().mole} still snoozing.`, ART.carrot()];
    fillRibbon(...card());
    HOUSE_CLOCK.bestLine($("r-best"), time / 1000, prev ? prev / 1000 : null);   // the house "New best time!" line, only on a new best
    const up = () => { $("ribbon").className = "ribbon show win"; sinkTops(); };
    harvest(from == null ? 0 : from);
    if (reducedMotion.matches) up();
    else {
      startShow(up, HARVEST_MS);
      // the surprise that plays along with the harvest: "two bits!" (two moles pop up on the tune's last two notes)
      if (window.TwoBits) TwoBits.start({ cells: st.cells, mole: st.mole, cols: st.cols, board: boardEl, ribbon: $("ribbon"),
        zzz: (j) => { const b = st.cells[j]; if (!b) return; bubble(b, "z", "z1"); bubble(b, "z", "z2"); bubble(b, "Z", "z3"); },
        snore: () => sfx.snore(), buzz, thud: (what) => (what === "hat" ? sfx.hats() : sfx.duck()) });
    }
  }

  // ---------- the harvest (Jaime's pick, 2026-12-21) ----------
  // Every dug square grows a carrot top that pops up out of the soil, in a wave spreading from the last dig;
  // the ribbon waits for the wave. With reduced motion the tops are simply there and the ribbon comes at once.
  // Big patches: only about MAX_POP tops bounce up; the rest appear in place at their moment, so the wave still
  // reads across the whole patch.
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const MAX_POP = 80, WAVE_MS = 1300, HARVEST_MS = 2000;
  function harvest(from) {
    const fr = (from / st.cols) | 0, fc = from % st.cols, still = reducedMotion.matches;
    const dug = [];
    for (let i = 0; i < st.n; i++) if (st.open[i] && !st.mole[i]) dug.push(i);
    const dist = (i) => Math.hypot(((i / st.cols) | 0) - fr, (i % st.cols) - fc);
    const maxD = Math.max(1, ...dug.map(dist)), every = dug.length / MAX_POP;
    dug.forEach((i, k) => {
      const s = document.createElement("span");
      s.className = "ctop";
      s.setAttribute("aria-hidden", "true");
      s.innerHTML = ART.carrotTop;
      if (!still) {
        // pick about MAX_POP evenly spread squares to bounce; the others just appear
        const pops = every <= 1 || Math.floor(k / every) !== Math.floor((k - 1) / every);
        s.classList.add(pops ? "grow" : "appear");
        s.style.setProperty("--d", Math.round(120 + (dist(i) / maxD) * WAVE_MS) + "ms");
      }
      st.cells[i].appendChild(s);
    });
  }

  // once the card is up the tops sink back into the soil (a little staggered), so the numbers show again;
  // with reduced motion they simply go. A new patch rebuilds the board, so no top is ever left behind.
  const SINK_AFTER = 250, SINK_MS = 420, SINK_SPREAD = 300;
  let sinkTimer = 0;
  function sinkTops() {
    clearTimeout(sinkTimer);
    const tops = [...boardEl.querySelectorAll(".ctop")];
    if (!tops.length) return;
    const gone = () => tops.forEach((s) => s.remove());
    if (reducedMotion.matches) { gone(); return; }
    sinkTimer = setTimeout(() => {
      tops.forEach((s) => {
        s.style.setProperty("--s", Math.round(Math.random() * SINK_SPREAD) + "ms");
        s.classList.add("sink");
      });
      sinkTimer = setTimeout(gone, SINK_MS + SINK_SPREAD + 60);
    }, SINK_AFTER);
  }

  // the show before the card: after a 1.2 s grace (so the dig that won never skips it) a small "Tap to skip" chip
  // shows, and a tap anywhere, Enter, Space or Escape shows the card at once (and eats the click that follows)
  let show = null;
  const GRACE = 1200;
  function startShow(card, ms) {
    endShow();
    const t0 = performance.now();
    const chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const skip = (e) => {
      if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === "pointerdown") {
        const eat = (ev) => { ev.preventDefault(); ev.stopPropagation(); window.removeEventListener("click", eat, true); };
        window.addEventListener("click", eat, true);
        setTimeout(() => window.removeEventListener("click", eat, true), 600);
      }
      boardEl.classList.add("settled");
      finish();
    };
    const finish = () => { endShow(); card(); };
    show = { timer: setTimeout(finish, ms), skip, chip, chipT };
    window.addEventListener("pointerdown", skip, true);
    window.addEventListener("keydown", skip, true);
  }
  function endShow() {
    if (!show) return;
    clearTimeout(show.timer); clearTimeout(show.chipT); show.chip.remove();
    window.removeEventListener("pointerdown", show.skip, true);
    window.removeEventListener("keydown", show.skip, true);
    show = null;
  }

  function showRibbon(kind, title, msg, art) {
    fillRibbon(kind, title, msg, art);
    $("ribbon").className = "ribbon show " + kind;
  }
  function fillRibbon(kind, title, msg, art) {
    $("r-title").textContent = title;
    $("r-msg").textContent = msg;
    HOUSE_CLOCK.bestLine($("r-best"), null, null);   // the best-time line is filled after, on a win only
    $("r-art").innerHTML = art;
    $("again").textContent = kind === "win" ? "Play again" : "Try again";
    const idx = ORDER.indexOf(st.diff);
    $("next").style.display = kind === "win" && idx < ORDER.length - 1 ? "" : "none";
    $("admire").style.display = kind === "win" ? "" : "none";
    $("result").classList.remove("show");
  }
  function hideRibbon() { $("ribbon").className = "ribbon"; $("result").classList.remove("show"); }

  function confetti() {
    // by night the pumpkins filling the squares are the show: no falling pumpkins on top (Jaime, 2026-12-31)
    if (night()) return;
    const box = $("confetti");
    for (let k = 0; k < 18; k++) {
      const d = document.createElement("div");
      d.innerHTML = ART.carrot();
      d.style.left = Math.random() * 100 + "vw";
      d.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
      d.style.animationDelay = Math.random() * 0.6 + "s";
      d.style.setProperty("--r", (Math.random() * 720 - 360).toFixed(0) + "deg");
      box.appendChild(d);
      setTimeout(() => d.remove(), 4200);
    }
  }

  // ---------- input ----------
  let signMode = false;
  function setMode(sign) {
    signMode = sign;
    $("mode-dig").classList.toggle("active", !sign);
    $("mode-flag").classList.toggle("active", sign);
    $("mode-dig").setAttribute("aria-pressed", String(!sign));
    $("mode-flag").setAttribute("aria-pressed", String(sign));
  }

  let press = null; // { i, x, y, timer, fired, type }
  function cellFrom(e) { const b = e.target.closest(".cell"); return b ? +b.dataset.i : -1; }
  function endPress() {
    if (!press) return;
    clearTimeout(press.timer);
    st.cells[press.i] && st.cells[press.i].classList.remove("pressing");
    press = null;
  }

  boardEl.addEventListener("pointerdown", (e) => {
    const i = cellFrom(e);
    if (i < 0 || !st) return;
    endPress();
    if (e.pointerType === "mouse" && e.button !== 0) return; // right-click handled by contextmenu
    press = { i, x: e.clientX, y: e.clientY, fired: false, type: e.pointerType };
    st.cells[i].classList.add("pressing");
    if (!st.open[i] && !st.over) {
      press.timer = setTimeout(() => {
        if (!press) return;
        press.fired = true;
        st.cells[press.i].classList.remove("pressing");
        toggleSign(press.i);
      }, LONG_PRESS);
    }
  });
  boardEl.addEventListener("pointermove", (e) => {
    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 10) endPress();
  });
  boardEl.addEventListener("pointerup", (e) => {
    if (!press) return;
    const p = press;
    endPress();
    if (p.fired) return;
    if (cellFrom(e) !== p.i) return;
    act(p.i, signMode);
  });
  boardEl.addEventListener("pointercancel", endPress);
  boardEl.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") endPress(); });
  let lastMouseContext = 0;
  boardEl.addEventListener("contextmenu", (e) => {
    e.preventDefault();
    const i = cellFrom(e);
    if (i < 0) return;
    // Touch long-press also fires contextmenu; the long-press timer already handled that.
    if (press && press.type !== "mouse") return;
    if (e.pointerType && e.pointerType !== "mouse") return;
    if (performance.now() - lastMouseContext < 50) return;
    lastMouseContext = performance.now();
    if (st.over) { act(i); return; }
    if (st.open[i]) chord(i); else toggleSign(i);
  });
  // Keyboard: Enter/Space digs (click with detail 0), F or S plants a sign.
  boardEl.addEventListener("click", (e) => {
    if (e.detail !== 0) return;
    const i = cellFrom(e);
    if (i >= 0) act(i, signMode);
  });
  boardEl.addEventListener("keydown", (e) => {
    const i = cellFrom(e);
    if (i < 0) return;
    const k = e.key.toLowerCase();
    if (k === "f" || k === "s") { e.preventDefault(); if (st.open[i]) chord(i); else toggleSign(i); return; }
    const moves = { arrowup: -st.cols, arrowdown: st.cols, arrowleft: -1, arrowright: 1 };
    if (k in moves) {
      e.preventDefault();
      const j = i + moves[k];
      if (j < 0 || j >= st.n) return;
      if ((k === "arrowleft" || k === "arrowright") && ((j / st.cols) | 0) !== ((i / st.cols) | 0)) return;
      st.cells[j].focus();
    }
  });
  document.addEventListener("keydown", (e) => {
    if (e.target.closest && e.target.closest("dialog")) return;
    if (e.key === "Tab" && e.shiftKey) return;
    if (e.key.toLowerCase() === "n" && !e.ctrlKey && !e.metaKey && !e.altKey) askNew();
  });

  // ---------- buttons ----------
  document.querySelectorAll(".tab").forEach((t) => t.addEventListener("click", () => newGame(t.dataset.diff)));
  // New (in the size row): a patch with digging done asks first in the house box; a fresh or finished one doesn't
  function askNew() {
    if (st && st.placed && !st.over) { if (!$("ask").open) $("ask").showModal(); return; }
    buzz("light"); newGame();
  }
  $("restart").addEventListener("click", askNew);
  $("ask").addEventListener("close", () => { if ($("ask").returnValue === "yes") { buzz("light"); newGame(); } $("ask").returnValue = ""; });
  $("ask").addEventListener("click", (e) => { if (e.target === $("ask")) $("ask").close(); });   // a tap on the backdrop keeps digging
  $("again").addEventListener("click", () => { buzz("light"); newGame(); });
  $("next").addEventListener("click", () => buzz("light") || newGame(ORDER[Math.min(ORDER.indexOf(st.diff) + 1, ORDER.length - 1)]));
  // "Admire it": the card steps aside so the whole harvest can be looked at (and the moles tapped); "The result" brings it back
  $("admire").addEventListener("click", () => {
    $("ribbon").classList.remove("show");
    const bar = document.querySelector(".controls").getBoundingClientRect();   // just above the Dig and Sign row
    $("result").style.bottom = Math.max(12, innerHeight - bar.top + 8) + "px"; $("result").classList.add("show");
  });
  $("result").addEventListener("click", () => { $("result").classList.remove("show"); $("ribbon").classList.add("show"); });
  $("mode-dig").addEventListener("click", () => setMode(false));
  $("mode-flag").addEventListener("click", () => setMode(true));
  $("help").addEventListener("click", () => { $("how").showModal(); $("how").scrollTop = 0; });
  $("how").addEventListener("click", () => $("how").close());   // How to play closes on a tap anywhere, like every house game
  const soundBtn = $("sound");
  function drawSound() { soundBtn.innerHTML = ART.sound(!save.muted); }
  soundBtn.addEventListener("click", () => { save.muted = !save.muted; persist(); drawSound(); if (save.muted) stopWin(); else sfx.sign(); });
  bunnyEl.addEventListener("click", () => { bunnyEl.classList.remove("hop"); void bunnyEl.offsetWidth; bunnyEl.classList.add("hop"); tone(880, 0.08, "sine", 0.05, 1200); buzz("select"); });
  bunnyEl.addEventListener("animationend", (e) => { if (e.animationName === "hop") bunnyEl.classList.remove("hop"); });

  let resizeT = 0;
  window.addEventListener("resize", () => { clearTimeout(resizeT); resizeT = setTimeout(layout, 80); });

  // ---------- start ----------
  bunnyEl.innerHTML = ART.bunny;
  HOUSE_CLOCK.mountSwitch(document.querySelector("#how .how-foot"), document.querySelector("#how .how-foot .btn"));   // "Show the clock", one switch for the whole arcade
  $("dig-ico").innerHTML = ART.carrot();
  $("sign-ico").innerHTML = ART.sign;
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
  })("carrot-patch-tips", "#hint");
  const tipDone = () => { if (!DEMO) firstTips.done(st); };   // one patch played (the demo page doesn't count)
  function drawHint() {
    $("hint").textContent = (matchMedia("(hover: hover)").matches ? "Click to dig. Right-click" : "Tap to dig. Long-press") +
      ` to plant a \u201cshh\u201d sign on a sleeping ${WD().mole}.`;
  }
  drawHint();
  drawSound();

  // a switch of look (js/night.js) mid-patch: the same puzzle, every square, the card and the words redrawn in the new art.
  // Only the drawing changes; nothing in the patch, the clock or the save is touched.
  window.CP_restyle = function () {
    if (!st) return;
    for (let i = 0; i < st.n; i++) {
      const b = st.cells[i], t = b.firstChild;
      if (b.classList.contains("mole") || b.classList.contains("boom")) {
        const h = t.querySelector(".m-hat"), rot = h ? +(/rotate\(([-\d.]+)\)/.exec(h.getAttribute("transform")) || [0, 0])[1] : null;
        t.innerHTML = ART.mole(b.classList.contains("boom"));
        const svg = t.querySelector("svg");
        if (h && svg && window.TwoBits && TwoBits.hat) svg.insertAdjacentHTML("beforeend", TwoBits.hat(20, 9.9, rot));
      } else if (st.open[i] && !st.adj[i]) { if (t.querySelector("svg")) t.innerHTML = ART.sprout; }
      else if (b.classList.contains("flag") || (st.flag[i] && !st.open[i])) t.innerHTML = ART.sign;
      const top = b.querySelector(".ctop"); if (top) top.innerHTML = ART.carrotTop;
      const r = (i / st.cols) | 0, c = i % st.cols, w = WD(), n = st.adj[i];
      if (!b.classList.contains("mole") && !b.classList.contains("boom")) b.setAttribute("aria-label", `Row ${r + 1}, column ${c + 1}: ` +
        (st.open[i] ? (n ? `${n} ${n > 1 ? w.moles : w.mole} nearby` : `${w.carrot}, no ${w.moles} nearby`) : st.flag[i] ? "shh sign" : w.grass));
    }
    if (card) {
      const cls = $("ribbon").className, best = $("r-best").cloneNode(true), res = $("result").classList.contains("show");
      fillRibbon(...card());
      $("ribbon").className = cls; $("r-best").replaceWith(best); $("result").classList.toggle("show", res);
    }
    $("dig-ico").innerHTML = ART.carrot();
    drawHint();
    updateStatus();
  };

  // for the smoke robot: dig every carrot of a fresh patch, so the harvest win plays as it really does
  window.__carrot = { demoWin() { newGame(); dig(Math.floor(st.rows / 2) * st.cols + Math.floor(st.cols / 2)); for (let j = 0; j < st.n && !st.over; j++) if (!st.mole[j] && !st.open[j]) dig(j); return st.won ? 1 : 0; } };

  if (DEMO) {
    // Screenshot mode: a game in progress with a few signs, no spoilers.
    rand = seeded(+params.get("demo") || 11);
    newGame(params.get("d") || "medium");
    dig(Math.floor(st.rows / 2) * st.cols + Math.floor(st.cols / 2));
    let signs = 0;
    for (let j = 0; j < st.n && signs < 3; j++) {
      if (st.mole[j] && neighbours(j).some((k) => st.open[k] && st.adj[k])) { toggleSign(j); signs++; }
    }
    st.start = performance.now() - 37400;
    clock.start(37);
  } else {
    newGame();
    if (!localStorage.getItem(KEY + "-seen")) {
      try { localStorage.setItem(KEY + "-seen", "1"); } catch (e) { /* ignore */ }
      $("how").showModal();
    }
  }
  window.CP_debug = { get state() { return st; }, dig, toggleSign, newGame };
})();
