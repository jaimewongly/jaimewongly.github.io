/* Four's Company: a word-grouping puzzle game.
   Puzzles live in puzzles.json. Groups are listed easiest first:
   the 1st group is Amber, 2nd Sage, 3rd Blue, 4th Rose. */
(function () {
  "use strict";

  const SAVE_KEY = "fours-company-progress-v1";
  const SOUND_KEY = "fours-company-sound";
  const MAX_MISTAKES = 6;   // was 4; more chances (Jaime, 2026-12-30: "sometimes I run out entirely")
  const LEVEL_NAMES = ["Amber", "Sage", "Blue", "Rose"];
  const LEVEL_EMOJI = ["🟧", "🟩", "🟦", "🟥"];

  const $ = (id) => document.getElementById(id);
  const els = {
    picker: $("picker"), play: $("play"), list: $("puzzleList"), back: $("backBtn"), logo: $("logo"),
    title: $("puzzleTitle"), by: $("puzzleBy"), board: $("board"), hearts: $("hearts"),
    controls: $("controls"), shuffle: $("shuffleBtn"), deselect: $("deselectBtn"), submit: $("submitBtn"),
    end: $("endPanel"), reveal: $("reveal"), revealLabel: $("revealLabel"), revealTitle: $("revealTitle"), endTitle: $("endTitle"), endText: $("endText"), endGrid: $("endGrid"),
    share: $("shareBtn"), again: $("againBtn"), more: $("moreBtn"),
    toast: $("toast"), help: $("help"), helpBtn: $("helpBtn"), helpClose: $("helpClose"), helpOk: $("helpOk"),
    sound: $("soundBtn"),
    music: $("musicBtn"),
  };

  let puzzles = [];
  let saves = loadSaves();
  let current = null;   // { index, puzzle, state }
  let selected = [];    // words currently picked
  let busy = false;     // true while an animation is playing
  let epoch = 0;        // goes up whenever the board is left, so a guess still animating stops drawing
  let soundOn = localStorage.getItem(SOUND_KEY) !== "off";

  /* ---------------- Saving ---------------- */
  function loadSaves() {
    let all = null;
    try { all = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { /* unreadable: start fresh */ }
    if (!all || typeof all !== "object" || Array.isArray(all)) return {};
    // keep only whole saves, so a damaged one can't stop the puzzle list from drawing
    const arr = (v) => Array.isArray(v);
    for (const k of Object.keys(all)) {
      const s = all[k];
      if (!s || typeof s !== "object" || !arr(s.order) || !arr(s.solved) || !arr(s.guesses) || !arr(s.tried) || typeof s.mistakes !== "number") delete all[k];
    }
    return all;
  }
  function writeSaves() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(saves)); } catch (e) { /* private mode */ }
  }
  function puzzleKey(p) { return (p.title || "") + "|" + (p.date || ""); }

  function freshState(p) {
    return { order: shuffled(allWords(p)), solved: [], guesses: [], tried: [], mistakes: 0, result: null };
  }
  function stateFor(p) {
    const key = puzzleKey(p);
    const s = saves[key];
    // Throw away a save if Jaime has since changed the puzzle's words
    if (s && s.order && s.order.length === 16 && s.order.every((w) => allWords(p).includes(w))) return s;
    saves[key] = freshState(p);
    return saves[key];
  }

  /* ---------------- Helpers ---------------- */
  function allWords(p) { return p.groups.flatMap((g) => g.words.map(clean)); }
  function clean(w) { return String(w).trim().toUpperCase(); }
  function shuffled(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function groupOf(word) {
    return current.puzzle.groups.findIndex((g) => g.words.map(clean).includes(word));
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  // Reduced motion: no hops, slides, bar reveal or smooth scroll; jump straight to the end
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------- Sound (made in the browser, no files) ---------------- */
  let audio = null, out = null;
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
  const VOLUME = 0.249;
  function tone(freq, start, dur, type, vol) {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (!out) { out = audio.createGain(); out.gain.value = VOLUME; outChain(audio, out); }
      const t = audio.currentTime + start;
      const o = audio.createOscillator();
      const g = audio.createGain();
      o.type = type || "sine";
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(out);
      o.start(t);
      o.stop(t + dur + 0.05);
    } catch (e) { /* no audio, no problem */ }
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
    if (!soundOn) return;
    try {
      if (audio && !stuckAudio(audio)) { audioStale = false; return; }
      if (audio) { audio.close().catch(() => {}); }
      audio = new (window.AudioContext || window.webkitAudioContext)();
      out = audio.createGain(); out.gain.value = VOLUME; outChain(audio, out);
      unlockBlip(audio);
      if (audio.state !== "running") audio.resume().catch(() => {});
    } catch (e) { /* no audio */ }
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, wakeAudio, { capture: true, passive: true }));
  // ---- the Sound Lab's voice (sound-lab js/synth.js), so Jaime's picks sound exactly as in the lab ----
  // v.tone / v.noise / v.bell with the lab's soft envelope, and the lab's small soft "room" for the
  // wet sends. The room and noise are made once per audio context (kept in a WeakMap, so the fresh
  // context built after a phone wakes up gets its own; nothing from an old context is reused).
  const labRooms = new WeakMap();
  function labRoom(c, dest) {
    let R = labRooms.get(c);
    if (R) return R;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    const verb = c.createConvolver(), lp = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; lp.type = "lowpass"; lp.frequency.value = 5000;
    room.connect(lp).connect(verb).connect(dest);
    const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    R = { room, noise };
    labRooms.set(c, R);
    return R;
  }
  function labEnv(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  // a voice that plays into dest (the game's own output) from time t0, everything scaled by level
  function labVoice(c, dest, t0, level) {
    const R = labRoom(c, dest), dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level; dry.connect(dest); wet.connect(R.room);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.vib) { // a little wobble: [rate Hz, depth Hz]
          const lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency); lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        labEnv(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        let last = osc;
        if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
        if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
        last.connect(g); out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      // filtered noise (swishes, squishes, splashes): the filter sweeps from f to `to`
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = R.noise; src.playbackRate.value = o.rate || 1;
        f.type = o.filter || "bandpass"; f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        labEnv(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g); out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      // a few sine partials, each with its own fade: [frequency ratio, loudness, seconds]
      bell(o) {
        for (const [ratio, amp, decay] of o.parts || [[1, 1, 1]]) {
          if (o.f * ratio > 16000) continue; // too high to hear, skip it
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    return v;
  }

  // Jaime's Sound Lab picks (sound-lab js/games/fours-company.js and house.js), each turned to the
  // loudness of the sound it replaced (loudest 100 ms, ear-weighted, through this game's own output)
  const LAB = { shuffle: 1.99, right: 0.609, wrong: 0.871, chime: 0.653 };
  const MARIMBA = [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]];
  const CELESTA = [[1, 1, 0.55], [2, 0.18, 0.2], [4, 0.06, 0.07]];
  function lab(name, fn) {
    if (!soundOn) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (!out) { out = audio.createGain(); out.gain.value = VOLUME; outChain(audio, out); }
      fn(labVoice(audio, out, audio.currentTime, LAB[name]));
    } catch (e) { /* no audio, no problem */ }
  }
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts. Buzzes follow their own switch, not the sound switch.
  function buzz(kind, at = 0) {            // at = seconds from now, same as the note's start offset
    if (!window.cozyHaptic) return;
    const ms = Math.round(at * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }
  const sfx = {
    tap: () => tone(660, 0, 0.08, "triangle", 0.1),
    untap: () => tone(440, 0, 0.08, "triangle", 0.08),
    // Card Riffle: a quick riffle, like shuffling cards
    shuffle: () => lab("shuffle", (v) => { for (let i = 0; i < 7; i++) v.noise({ at: i * 0.028, f: 2200 + (i % 3) * 500, dur: 0.025, vol: 0.09, q: 2, attack: 0.001 }); }),
    // Click Together: four tiles snap into a row (from C5), then a celesta ting (G6)
    right: () => (window.FOURS_MUSIC && FOURS_MUSIC.duck(), lab("right", (v) => { [0, 0.06, 0.12, 0.18].forEach((at, i) => v.bell({ at, f: 523.25 * (1 + i * 0.12), vol: 0.06, parts: MARIMBA, wet: 0.05 })); v.bell({ at: 0.28, f: 1567.98, vol: 0.05, parts: CELESTA, wet: 0.4 }); })),   // the band dips under it (music.js)
    // Soft Boop (a house sound): a round little "boop" going down
    wrong: () => lab("wrong", (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: "triangle", lp: 1800, attack: 0.01 })),
    // the win: "Jazz Club Ta-Da", Jaime's Sound Lab pick (winsound.js), played into the master so mute applies
    win: () => {
      // the jazz ta-da's strong beats: the bass walk, the vibes run, the final chord, then the settle
      [["light", 0.05], ["light", 0.71], ["medium", 1.37], ["success", 1.9]].forEach(([k, at]) => buzz(k, at));
      if (!soundOn) return;
      if (window.FOURS_MUSIC) FOURS_MUSIC.win();   // the band fades out under the ta-da and comes back after
      try {
        audio = audio || new (window.AudioContext || window.webkitAudioContext)();
        if (!out) { out = audio.createGain(); out.gain.value = VOLUME; outChain(audio, out); }
        hushWin(); winH = WinSound.play(audio, out, WIN_GAIN);
      } catch (e) { /* no audio, no problem */ }
    },
    // the reveal: one celesta chime per lit bar, rising C6 E6 G6 C7 (the "Click Together" ting's bell)
    chime: (i) => lab("chime", (v) => v.bell({ f: [1046.5, 1318.51, 1567.98, 2093][i], vol: 0.06, parts: CELESTA, wet: 0.4 })),
    // the title stamp: a soft marimba thump with the chord ringing over it
    stamp: () => lab("chime", (v) => { v.tone({ f: 160, to: 90, glide: 0.08, dur: 0.16, vol: 0.12, type: "sine", attack: 0.002 }); v.noise({ f: 700, dur: 0.05, vol: 0.05, q: 0.8, attack: 0.001 }); [523.25, 659.25, 783.99, 1046.5].forEach((f, k) => v.bell({ at: 0.04 + k * 0.03, f, vol: 0.045, parts: MARIMBA, wet: 0.25 })); }),
    lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.18, 0.35, "sine", 0.0795)),
  };
  const WIN_GAIN = 0.358;
  let winH = null;
  // stops the win sound (a puzzle opens)
  function hushWin() { if (winH) { winH.stop(); winH = null; } }
  // the house soft tap for buttons that make no sound of their own (house-kit.js)
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => { if (soundOn) sfx.tap(); });
  function drawSoundBtn() {
    els.sound.innerHTML = soundOn
      ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
    els.sound.setAttribute("aria-pressed", String(soundOn));
    drawMusicBtn();
  }
  // the band's own switch (music.js): a pair of eighth notes, crossed out when off; with Sound off it's off too
  function drawMusicBtn() {
    if (!els.music) return;
    const on = soundOn && (!window.FOURS_MUSIC || FOURS_MUSIC.isOn());
    els.music.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>' + (on ? "" : '<path d="M4 4l16 16"/>') + "</svg>";
    els.music.setAttribute("aria-pressed", String(on));
  }

  /* ---------------- Toast ---------------- */
  let toastTimer = null;
  function toast(msg, ms) {
    els.toast.textContent = msg;
    els.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove("show"), ms || 1700);
  }

  /* ---------------- Picker ---------------- */
  function showPicker() {
    endShow(); discoOff();
    epoch++;
    busy = false;
    current = null;
    els.play.hidden = true;
    els.picker.hidden = false;
    els.back.hidden = true;
    history.replaceState(null, "", location.pathname);
    els.list.innerHTML = "";
    puzzles.forEach((p, i) => {
      const s = saves[puzzleKey(p)];
      const solved = s ? s.solved.filter((lv) => !(s.missed || []).includes(lv)) : [];
      let badge = '<span class="badge new">New!</span>';
      if (s && s.result === "won") badge = '<span class="badge won">Solved ' + HOUSE_ICONS.svg('check') + '</span>';
      else if (s && s.result === "lost") badge = '<span class="badge lost">Try again?</span>';
      else if (s && (s.guesses.length || s.solved.length)) badge = '<span class="badge going">Keep going</span>';
      const dots = [0, 1, 2, 3].map((lv) => `<b class="${solved.includes(lv) ? "on" + lv : ""}"></b>`).join("");
      const card = document.createElement("button");
      card.className = "puzzle-card";
      card.innerHTML =
        `<span class="num">${dots}</span>` +
        `<span class="info"><span class="t"></span><span class="s"></span></span>${badge}`;
      // The title is a big hint, so it stays hidden until the puzzle is finished
      card.querySelector(".t").textContent = s && s.result ? `#${i + 1} ${p.title}` : `Puzzle #${i + 1}`;
      card.querySelector(".s").textContent = [p.by ? `by ${p.by}` : "", p.date ? niceDate(p.date) : ""].filter(Boolean).join(" · ");
      card.addEventListener("click", () => openPuzzle(i));
      els.list.appendChild(card);
    });
    window.scrollTo(0, 0);
  }
  function niceDate(d) {
    const dt = new Date(d + "T12:00:00");
    return isNaN(dt) ? d : dt.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  /* ---------------- Play ---------------- */
  function openPuzzle(i, restart) {
    endShow(); hushWin(); discoOff();
    const p = puzzles[i];
    if (restart) saves[puzzleKey(p)] = freshState(p);
    current = { index: i, puzzle: p, state: stateFor(p) };
    writeSaves();
    selected = [];
    epoch++;
    busy = false;
    els.picker.hidden = true;
    els.play.hidden = false;
    els.back.hidden = false;
    showTitle(false);
    history.replaceState(null, "", "#" + (i + 1));
    renderBoard();
    renderHearts(false);
    updateButtons();
    if (current.state.result) showEnd(false); else els.end.hidden = true;
    els.controls.hidden = !!current.state.result;
    window.scrollTo(0, 0);
  }

  // While playing, only the puzzle's number shows; its real title is revealed at the end
  function showTitle(reveal) {
    // a puzzle shows a byline only when it has one ("by": "Jaime" on hers)
    const p = current.puzzle, n = current.index + 1, by = p.by ? `by ${p.by}` : "";
    const done = !!current.state.result;
    els.title.textContent = done ? p.title : `Puzzle #${n}`;
    els.by.textContent = done ? [`Puzzle #${n}`, by].filter(Boolean).join(" · ") : by;
    els.title.classList.remove("unveil", "stamp");
    if (reveal) { void els.title.offsetWidth; els.title.classList.add("unveil"); }
  }

  function makeBar(lv, missed) {
    const g = current.puzzle.groups[lv];
    const bar = document.createElement("div");
    bar.className = `group-bar lv${lv}${missed ? " missed" : ""}`;
    bar.innerHTML = '<div class="gname"></div><div class="gwords"></div>';
    bar.querySelector(".gname").textContent = g.name;
    bar.querySelector(".gwords").textContent = g.words.map(clean).join(", ");
    bar.setAttribute("aria-label", `${LEVEL_NAMES[lv]} group: ${g.name}`);
    return bar;
  }

  function renderBoard(animateFrom) {
    const st = current.state;
    els.board.innerHTML = "";
    st.solved.forEach((lv) => {
      const bar = makeBar(lv, (st.missed || []).includes(lv));
      // a bar only pops in when it's first made (solveGroup and revealRest turn it on for the new one); a redraw
      // for a slide or a shuffle must leave the bars already there alone, or they blink out and back (Jaime)
      bar.style.animation = "none";
      els.board.appendChild(bar);
    });
    const left = st.order.filter((w) => !st.solved.includes(groupOf(w)));
    left.forEach((w) => {
      const t = document.createElement("button");
      t.className = "tile" + (selected.includes(w) ? " selected" : "");
      t.dataset.word = w;
      t.innerHTML = '<span class="w"></span>';
      t.querySelector(".w").textContent = w;
      t.setAttribute("aria-pressed", String(selected.includes(w)));
      t.disabled = !!st.result;
      t.addEventListener("click", () => tapTile(w, t));
      els.board.appendChild(t);
    });
    fitAll();
    if (animateFrom) flip(animateFrom);
  }

  // Shrink a word's text until it fits inside its tile
  function fitAll() {
    const tiles = els.board.querySelectorAll(".tile");
    tiles.forEach((t) => {
      const w = t.querySelector(".w");
      const word = t.dataset.word;
      w.textContent = word;
      const shrink = (min) => {
        w.style.fontSize = "";
        let size = parseFloat(getComputedStyle(t).fontSize);
        let guard = 0;
        while ((w.scrollWidth > t.clientWidth - 6 || w.scrollHeight > t.clientHeight - 4) && size > min && guard++ < 30) {
          size -= 1;
          w.style.fontSize = size + "px";
        }
        return size;
      };
      // A long single word that would get really tiny is split over two lines instead
      // (12px is still easy to read, so CALIFORNIA stays whole on a phone)
      if (shrink(9) < 12 && !/\s|-/.test(word) && word.length >= 8) {
        const p = splitPoint(word);
        w.textContent = "";
        w.append(word.slice(0, p) + "-", document.createElement("br"), word.slice(p));
        shrink(9);
      }
    });
  }
  // Pick a spot near the middle of a word, between two consonants if possible (STILT-WALKING)
  function splitPoint(word) {
    const mid = Math.round(word.length / 2);
    const vowel = (c) => "AEIOUY".includes(c);
    // Letter pairs that belong together, so never split between them (BREAD-CRUMBS, not BREADC-RUMBS)
    const pairs = "CH SH TH PH WH CK NG QU BL BR CL CR DR FL FR GL GR PL PR SC SK SL SM SN SP ST SW TR".split(" ");
    for (let d = 0; d <= 3; d++) {
      for (const p of [mid - d, mid + d]) {
        if (p > 2 && p < word.length - 2 && !vowel(word[p - 1]) && !vowel(word[p]) &&
            !pairs.includes(word[p - 1] + word[p])) return p;
      }
    }
    return mid;
  }

  // Remember where each tile is, so after a re-draw they can glide to their new places
  function tilePositions() {
    const pos = {};
    els.board.querySelectorAll(".tile").forEach((t) => { pos[t.dataset.word] = t.getBoundingClientRect(); });
    return pos;
  }
  function flip(oldPos) {
    els.board.querySelectorAll(".tile").forEach((t) => {
      const before = oldPos[t.dataset.word];
      if (!before) return;
      const now = t.getBoundingClientRect();
      const dx = before.left - now.left, dy = before.top - now.top;
      if (!dx && !dy) return;
      t.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: "translate(0, 0)" }],
        { duration: 380, easing: "cubic-bezier(.3, 1.2, .5, 1)" });
    });
  }

  // the mistakes left are candle-lamps (glow-up 2026-12-25): all six always stand in a row, the lit ones are the
  // mistakes you have left, and a wrong guess blows the last lit one out with a little puff of smoke
  const LAMP = '<svg class="lamp" viewBox="0 0 20 28"><circle class="hl" cx="10" cy="10" r="9.5" fill="#ffe08a" opacity=".55"/>' +
    '<path class="sm" d="M10 6 C8 4 12 2 10 0" fill="none" stroke="#b9a99a" stroke-width="1.4" stroke-linecap="round"/>' +
    '<path class="gl" d="M5 21 C3 15 4 9 7 6 L13 6 C16 9 17 15 15 21 Z" fill="#fff6dc" fill-opacity=".6" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<rect x="8" y="14" width="4" height="7" rx="1" fill="#fffaf3" stroke="#7a4e32" stroke-width="1.1"/>' +
    '<g class="fl"><path d="M10 14 C5.6 11.4 7 7 10 2.6 C13 7 14.4 11.4 10 14 Z" fill="#ff9a3c" stroke="#7a4e32" stroke-width="1.1" stroke-linejoin="round"/><path d="M10 12.6 C8.2 11.2 8.8 8.6 10 6.8 C11.2 8.6 11.8 11.2 10 12.6 Z" fill="#ffe27a"/></g>' +
    '<path d="M3 21 L17 21 L15.5 24.5 L4.5 24.5 Z" fill="#e9b54c" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/>' +
    '<path d="M6 24.5 L14 24.5 L15 27 L5 27 Z" fill="#c9922f" stroke="#7a4e32" stroke-width="1.4" stroke-linejoin="round"/></svg>';
  function renderHearts(animateLoss) {
    const left = Math.max(0, MAX_MISTAKES - current.state.mistakes);
    if (animateLoss) {
      const live = els.hearts.querySelectorAll(".lamp:not(.out)");
      const last = live[live.length - 1];
      if (last) last.classList.add("out", "puff");
      els.hearts.setAttribute("aria-label", `${left} mistakes left`);
      return;
    }
    els.hearts.innerHTML = Array.from({ length: MAX_MISTAKES }, (_, i) => LAMP.replace('class="lamp"', `class="lamp${i < left ? "" : " out"}"`)).join("");
    els.hearts.setAttribute("aria-label", `${left} mistakes left`);
  }

  // the bandstand: Lenteja hops on a found group and tips her head on a miss (scenery only)
  function stageCue(kind) {
    const f = document.querySelector("#stage .st-friend"), stage = $("stage");
    if (!f || calm()) return;
    f.classList.remove("cheer", "hmm"); void f.getBoundingClientRect(); f.classList.add(kind);
    clearTimeout(stageCue.t); stageCue.t = setTimeout(() => { f.classList.remove(kind); stage.classList.remove("burst"); }, 1100);
    if (kind === "cheer") stage.classList.add("burst");
  }
  // a new marquee sign's bulbs twinkle once as it lands
  function twinkle(bar) {
    if (!bar || calm()) return;
    bar.classList.add("fresh");
    setTimeout(() => bar.classList.remove("fresh"), 950);
  }

  function updateButtons() {
    const done = !!(current && current.state.result);
    els.submit.disabled = busy || done || selected.length !== 4;
    els.deselect.disabled = busy || done || selected.length === 0;
    els.shuffle.disabled = busy || done;
  }

  function tapTile(word, el) {
    if (busy || current.state.result) return;
    const i = selected.indexOf(word);
    if (i >= 0) {
      selected.splice(i, 1);
      el.classList.remove("selected");
      sfx.untap(); buzz("select");
    } else {
      if (selected.length >= 4) { toast("Only four at a time!", 1200); return; }
      selected.push(word);
      el.classList.add("selected");
      sfx.tap(); buzz("select");
    }
    el.setAttribute("aria-pressed", String(i < 0));
    updateButtons();
  }

  function doShuffle() {
    if (busy || current.state.result) return;
    const st = current.state;
    const before = tilePositions();
    const solvedWords = st.order.filter((w) => st.solved.includes(groupOf(w)));
    const left = st.order.filter((w) => !st.solved.includes(groupOf(w)));
    st.order = solvedWords.concat(shuffled(left));
    writeSaves();
    sfx.shuffle(); buzz("light");
    renderBoard(before);
  }

  function doDeselect() {
    if (busy) return;
    if (selected.length) buzz("light");
    selected = [];
    els.board.querySelectorAll(".tile.selected").forEach((t) => {
      t.classList.remove("selected");
      t.setAttribute("aria-pressed", "false");
    });
    updateButtons();
  }

  async function doSubmit() {
    if (busy || selected.length !== 4 || current.state.result) return;
    const st = current.state;
    const key = selected.slice().sort().join("|");
    if (st.tried.includes(key)) { toast("You already tried that one!"); return; }
    st.tried.push(key);

    busy = true;
    updateButtons();
    const ep = epoch, gone = () => ep !== epoch;
    const picks = selected.slice();
    const levels = picks.map(groupOf);
    st.guesses.push(levels);
    writeSaves();

    // Little hop, in the order the words sit on the board
    const tiles = [...els.board.querySelectorAll(".tile")].filter((t) => picks.includes(t.dataset.word));
    if (!calm()) {
      for (let k = 0; k < tiles.length; k++) {
        tiles[k].classList.remove("jump");
        void tiles[k].offsetWidth;
        tiles[k].classList.add("jump");
        await wait(90);
      }
      await wait(380);
    }
    // left the puzzle mid-hop: the guess doesn't count, so it can be made again later
    if (gone()) {
      st.guesses.splice(st.guesses.lastIndexOf(levels), 1);
      st.tried.splice(st.tried.lastIndexOf(key), 1);
      writeSaves();
      return;
    }

    const counts = {};
    levels.forEach((lv) => { counts[lv] = (counts[lv] || 0) + 1; });
    const best = Math.max(...Object.values(counts));

    if (best === 4) {
      await solveGroup(levels[0], st, ep);
    } else {
      sfx.wrong();
      tiles.forEach((t) => { t.classList.remove("jump", "shake"); void t.offsetWidth; t.classList.add("shake"); });
      st.mistakes++;
      writeSaves();
      renderHearts(true);
      stageCue("hmm");
      if (best === 3) toast("So close!");
      else toast(st.mistakes >= MAX_MISTAKES ? "Oh no!" : "Not quite!");
      await wait(500);
      tiles.forEach((t) => t.classList.remove("shake"));
      if (st.mistakes >= MAX_MISTAKES) {
        await revealRest(st, ep);
        if (!gone()) busy = false;
        return;
      }
    }
    if (gone()) return;
    busy = false;
    updateButtons();
  }

  async function solveGroup(lv, st, ep) {
    const picks = selected.slice();
    // 1. Slide the four words up into the next free row
    const before = tilePositions();
    const solvedWords = st.order.filter((w) => st.solved.includes(groupOf(w)));
    const rest = st.order.filter((w) => !st.solved.includes(groupOf(w)) && !picks.includes(w));
    st.order = solvedWords.concat(picks, rest);
    if (!calm()) { renderBoard(before); await wait(420); }
    // left the puzzle mid-slide: still save the found group, just don't draw it here
    if (ep !== epoch) {
      st.solved.push(lv);
      if (st.solved.length === 4) st.result = "won";
      writeSaves();
      return;
    }
    // 2. Turn them into a coloured bar
    selected = [];
    st.solved.push(lv);
    writeSaves();
    sfx.right(); buzz("light", 0.04);   // a group found (0.04: after the Submit tap's own buzz, if any)
    renderBoard(null);
    const bars = els.board.querySelectorAll(".group-bar");
    if (!calm()) { bars[bars.length - 1].style.animation = ""; twinkle(bars[bars.length - 1]); }
    stageCue("cheer");
    if (st.solved.length === 4) {
      st.result = "won";
      writeSaves();
      if (!calm()) await wait(450);
      if (ep === epoch) finish(true);
    }
  }

  async function revealRest(st, ep) {
    const live = () => ep === epoch;   // false once the player has left this puzzle
    st.missed = [];
    if (live()) { selected = []; els.controls.hidden = true; await wait(300); }
    for (let lv = 0; lv < 4; lv++) {
      if (st.solved.includes(lv)) continue;
      if (!live()) { st.solved.push(lv); st.missed.push(lv); continue; }
      const before = tilePositions();
      const words = current.puzzle.groups[lv].words.map(clean);
      const solvedWords = st.order.filter((w) => st.solved.includes(groupOf(w)));
      const rest = st.order.filter((w) => !st.solved.includes(groupOf(w)) && !words.includes(w));
      st.order = solvedWords.concat(words, rest);
      renderBoard(before);
      await wait(450);
      st.solved.push(lv);
      st.missed.push(lv);
      if (!live()) continue;
      renderBoard(null);
      const bars = els.board.querySelectorAll(".group-bar");
      bars[bars.length - 1].style.animation = "";
      twinkle(bars[bars.length - 1]);
      await wait(450);
    }
    st.result = "lost";
    writeSaves();
    if (live()) finish(false);
  }

  function finish(won) {
    els.controls.hidden = true;
    if (won && !calm()) { reveal(); return; }
    if (won) sfx.win(); else sfx.lose();
    showTitle(true);
    showEnd(true);
  }

  // The reveal: a soft lit wave runs down the four solved bars (a gentle fade to a lighter tint of their own
  // colour, no flash) three times, with chimes, and at the end of the last pass the hidden puzzle title stamps in and the disco ball drops. Then the
  // end panel, as the bars fade back softly. A tap or key skips to it.
  let showT = [], skipOn = null, skipChip = null;
  function endShow() {
    showT.forEach(clearTimeout); showT = [];
    if (skipChip) { skipChip.remove(); skipChip = null; }
    if (skipOn) { window.removeEventListener("pointerdown", skipOn, true); window.removeEventListener("keydown", skipOn, true); skipOn = null; }
  }
  function reveal() {
    endShow();
    const later = (fn, ms) => showT.push(setTimeout(fn, ms));
    const bars = [...els.board.querySelectorAll(".group-bar")];
    // a lit wave runs down the four bars three times, each bar lighting then easing back (Jaime's pick);
    // on the last pass they stay lit, the title stamps in and the disco ball drops, then they fade back
    const STEP = 170, LIT = 280, PASS = STEP * bars.length + 160, PASSES = 3;
    for (let p = 0; p < PASSES; p++) bars.forEach((bar, i) => {
      const t = p * PASS + i * STEP, last = p === PASSES - 1;
      later(() => {
        bar.classList.add("lit");
        if (p === 0 || last) sfx.chime(i);
        if (i === 0 && p === 0) buzz("medium");   // the solve: the wave starts
        if (i === 0 && last) buzz("light");
        if (last && i === bars.length - 1) { stampTitle(); sfx.stamp(); buzz("medium"); disco(); }
      }, t);
      if (!last) later(() => bar.classList.remove("lit"), t + LIT);
    });
    const LAST = (PASSES - 1) * PASS + STEP * (bars.length - 1);
    // the win sound plays as the end panel comes in (after the chimes, or at once on a skip)
    const done = () => { endShow(); bars.forEach((b) => b.classList.remove("lit")); showEnd(true); sfx.win(); disco(); };
    later(done, LAST + 1000);
    // the house 1.2 s grace: the Submit tap that solved it never skips the show; then the "Tap to skip" chip
    const GRACE = 1200, t0 = performance.now();
    skipChip = document.createElement("div"); skipChip.className = "skip-chip"; skipChip.textContent = "Tap to skip"; skipChip.hidden = true;
    document.body.appendChild(skipChip);
    later(() => { if (skipChip) skipChip.hidden = false; }, GRACE);
    skipOn = (e) => {
      if (performance.now() - t0 < GRACE) return;
      if (!els.title.classList.contains("stamp")) stampTitle(true);
      // swallow the click that follows the tap, so it can't land on the end panel
      if (e.type === "pointerdown") {
        const eat = (ev) => { ev.stopPropagation(); ev.preventDefault(); };
        window.addEventListener("click", eat, { capture: true, once: true });
        setTimeout(() => window.removeEventListener("click", eat, true), 600);
      }
      done();
    };
    window.addEventListener("pointerdown", skipOn, true);
    window.addEventListener("keydown", skipOn, true);
  }
  // The disco ball (Jaime's pick): a flat house-style ball drops in on a string as the title stamps, and hangs
  // off to the side over the end panel's top-right corner (clear of the words), turning slowly, with soft little
  // glints fading in and out round it. No strobe, no glow. It goes when the puzzle does.
  let discoEl = null, discoRaf = 0;
  function discoOff() { cancelAnimationFrame(discoRaf); discoRaf = 0; if (discoEl) discoEl.remove(); discoEl = null; }
  function disco() {
    if (discoEl || calm()) return;
    const NS = "http://www.w3.org/2000/svg", O = "#7a4e32", R = 34, TW = 9, TH = 8;
    const tones = ["#e6e2f1", "#cfc8e4", "#f6f3fb", "#bdb5d8", "#dcd6ec"];
    const fx = document.createElementNS(NS, "svg");
    fx.setAttribute("class", "disco"); fx.setAttribute("aria-hidden", "true");
    fx.innerHTML = `<defs><clipPath id="dball"><circle r="${R}"/></clipPath></defs>
      <g class="dg"><line x1="0" y1="-1200" x2="0" y2="${-R - 7}" stroke="${O}" stroke-width="2"/>
        <rect x="-7" y="${-R - 9}" width="14" height="9" rx="2" fill="#bdb5d8" stroke="${O}" stroke-width="2"/>
        <g clip-path="url(#dball)"><circle r="${R}" fill="#d7d1ea"/><g class="dt"></g></g>
        <circle r="${R}" fill="none" stroke="${O}" stroke-width="2.6"/></g><g class="dl"></g>`;
    document.body.appendChild(fx); discoEl = fx;
    const dg = fx.querySelector(".dg"), tiles = fx.querySelector(".dt"), glints = fx.querySelector(".dl");
    const cols = Math.ceil(2 * R / TW) + 2, rows = Math.ceil(2 * R / TH), md = (a, m) => ((a % m) + m) % m;
    const shade = (c, r) => tones[md(c * 7 + r * 3 + md(c * r, 5), tones.length)];
    const sq = (v) => Math.sin(Math.max(-1, Math.min(1, v / R)) * Math.PI / 2) * R;   // the sphere squeeze
    const star = (x, y, z) => `M${x} ${y - z}Q${x + z * .18} ${y - z * .18} ${x + z} ${y}Q${x + z * .18} ${y + z * .18} ${x} ${y + z}Q${x - z * .18} ${y + z * .18} ${x - z} ${y}Q${x - z * .18} ${y - z * .18} ${x} ${y - z}Z`;
    // where it hangs: the end panel's top-right corner; before the panel is up, the same spot under the hearts
    const anchor = () => {
      const pr = !els.end.hidden && els.end.getBoundingClientRect();
      if (pr && pr.width) return [pr.right - 44, pr.top - 4];
      const b = els.board.getBoundingClientRect(), h = els.hearts.getBoundingClientRect();
      return [b.right - 44, h.bottom + 14];
    };
    // the words the glints keep off (the end panel's text, the solved bars, the title...), measured each frame
    const words = () => [...document.querySelectorAll("#endPanel :is(.reveal-label, .reveal-title, h3, p, .share-grid, button), .group-bar, h2, .hearts-row")]
      .map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    let boxes = [];
    const onWords = (x, y, m) => boxes.some((r) => x > r.left - m && x < r.right + m && y > r.top - m && y < r.bottom + m);
    let [ax, ay] = anchor(), gl = [];
    const t0 = performance.now(), LIFE = 820;
    const step = (now) => {
      if (!fx.isConnected) return;
      const s = (now - t0) / 1000, [tx, ty] = anchor();
      ax += (tx - ax) * 0.18; ay += (ty - ay) * 0.18;                  // follows the panel as the page scrolls
      const u = Math.min(1, s / 0.9), e = 1 - Math.pow(1 - u, 3), bob = u >= 1 ? Math.sin((s - 0.9) * 3) * 2 * Math.exp(-(s - 0.9) * 1.2) : 0;
      const y = -R - 20 + (ay + R + 20) * e + bob;
      dg.setAttribute("transform", `translate(${ax.toFixed(1)} ${y.toFixed(1)})`);
      const off = (s * 14) % TW, first = Math.floor(s * 14 / TW);
      let h = "";
      for (let c = -1; c < cols; c++) for (let r = 0; r < rows; r++) {
        const x0 = -R - TW + c * TW + off, xa = sq(x0), xb = sq(x0 + TW);
        if (xb - xa < 0.4) continue;
        h += `<rect x="${xa.toFixed(1)}" y="${-R + r * TH}" width="${(xb - xa).toFixed(1)}" height="${TH}" fill="${shade(c - first, r)}" stroke="${O}" stroke-width=".6"/>`;
      }
      tiles.innerHTML = h;
      // glints: lots of them, each a quick soft fade in and out (about 0.8 s), round the ball
      if (s > 0.5) boxes = words();
      if (s > 0.5) for (let k = 0; k < 2; k++) if (gl.length < 16 && Math.random() < 0.22) {
        const a = Math.random() * Math.PI * 2, d = R + 12 + Math.random() * 110, z = 4 + Math.random() * 4.5;
        const x = Math.max(12, Math.min(innerWidth - 12, ax + Math.cos(a) * d * 1.3)), y = ay + Math.sin(a) * d * 0.7 + 30;
        if (!onWords(x, y, z + 6)) gl.push({ x, y, z, t: now });   // never over the words: round the edges only
      }
      gl = gl.filter((g) => now - g.t < LIFE && !onWords(g.x, g.y, g.z + 2));
      glints.innerHTML = gl.map((g) => { const k = (now - g.t) / LIFE, op = k < 0.35 ? k / 0.35 : k > 0.65 ? (1 - k) / 0.35 : 1;
        return `<path d="${star(g.x, g.y, g.z)}" fill="#fff6d8" stroke="${O}" stroke-width="1.2" opacity="${op.toFixed(2)}"/>`; }).join("");
      discoRaf = requestAnimationFrame(step);
    };
    discoRaf = requestAnimationFrame(step);
  }
  // the real title replaces "Puzzle #n" with a stamp (still = no stamp motion, for a skip)
  function stampTitle(still) {
    showTitle(false);
    if (still) return;
    void els.title.offsetWidth;
    els.title.classList.add("stamp");
  }

  function showEnd(scroll) {
    const st = current.state;
    const won = st.result === "won";
    const messages = [["Perfect! Not a single slip!", "star"], ["Brilliant!", "party"], ["Great job!", "balloon"], ["Phew, you did it!", "heart"], ["Down to the wire!", "sparkle"]].map(([m, i]) => m + " " + HOUSE_ICONS.svg(i));
    // graded titles stay (Jaime likes them), spread over the six lamps: 0, 1, 2-3, 4, 5 (the last lamp)
    const grade = st.mistakes <= 0 ? 0 : st.mistakes === 1 ? 1 : st.mistakes <= 3 ? 2 : st.mistakes === 4 ? 3 : 4;
    els.endTitle.innerHTML = won ? messages[grade] : "So close!";
    els.endText.textContent = won
      ? `You found all four groups with ${st.mistakes === 0 ? "no" : st.mistakes} mistake${st.mistakes === 1 ? "" : "s"}.`
      : "Out of candles this time. Want another go?";
    els.revealLabel.innerHTML = `${HOUSE_ICONS.svg("sparkle")} Puzzle #${current.index + 1} was called ${HOUSE_ICONS.svg("sparkle")}`;
    els.revealTitle.textContent = current.puzzle.title;
    els.reveal.classList.remove("unveil");
    void els.reveal.offsetWidth;
    els.reveal.classList.add("unveil");
    els.endGrid.innerHTML = "";
    st.guesses.forEach((g) => {
      const row = document.createElement("div");
      row.className = "row";
      g.forEach((lv) => {
        const sq = document.createElement("span");
        sq.className = "sq lv" + lv;
        row.appendChild(sq);
      });
      els.endGrid.appendChild(row);
    });
    els.end.hidden = false;
    els.controls.hidden = true;
    renderHearts(false);
    els.share.textContent = "Copy my result";
    if (scroll) setTimeout(() => els.end.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "center" }), 150);
  }

  function shareText() {
    const st = current.state;
    // No title here: it would give the puzzle away to whoever you send it to
    const lines = [`Four's Company, puzzle #${current.index + 1}`];
    st.guesses.forEach((g) => lines.push(g.map((lv) => LEVEL_EMOJI[lv]).join("")));
    lines.push(st.result === "won" ? `Solved with ${st.mistakes}/${MAX_MISTAKES} mistakes` : "Ran out of candles!");
    lines.push(location.href.split("#")[0] + "#" + (current.index + 1));
    return lines.join("\n");
  }

  async function doShare() {
    const text = shareText();
    let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch (e) {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { ok = document.execCommand("copy"); } catch (e2) { ok = false; }
      ta.remove();
    }
    if (ok) { els.share.innerHTML = "Copied! " + HOUSE_ICONS.svg("check"); toast("Copied! Paste it anywhere to share."); }
    else toast("Couldn't copy, sorry!");
  }

  /* ---------------- Help ---------------- */
  function openHelp() { els.help.hidden = false; els.help.querySelector(".modal-card").scrollTop = 0; }
  function closeHelp() { els.help.hidden = true; localStorage.setItem("fours-company-seen-help", "1"); }

  /* ---------------- Wiring ---------------- */
  els.shuffle.addEventListener("click", doShuffle);
  els.deselect.addEventListener("click", doDeselect);
  els.submit.addEventListener("click", doSubmit);
  els.back.addEventListener("click", showPicker);
  els.logo.addEventListener("click", showPicker);
  els.more.addEventListener("click", showPicker);
  els.again.addEventListener("click", () => openPuzzle(current.index, true));
  els.share.addEventListener("click", doShare);
  els.helpBtn.addEventListener("click", openHelp);
  els.helpClose.addEventListener("click", closeHelp);
  els.helpOk.addEventListener("click", closeHelp);
  els.help.addEventListener("click", closeHelp);   // a tap anywhere, on the sheet or around it, closes How to play
  els.sound.addEventListener("click", () => {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
    drawSoundBtn();
    if (soundOn) sfx.tap();
    if (window.FOURS_MUSIC) FOURS_MUSIC.soundChanged(soundOn);
  });
  if (els.music) els.music.addEventListener("click", () => {
    if (!window.FOURS_MUSIC) return;
    const on = !(soundOn && FOURS_MUSIC.isOn());
    if (on && !soundOn) { soundOn = true; localStorage.setItem(SOUND_KEY, "on"); }   // music on brings the sound back too
    FOURS_MUSIC.setOn(on);
    drawSoundBtn();
    if (on) FOURS_MUSIC.soundChanged(true);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.help.hidden) closeHelp();
    if (!current || !els.help.hidden) return;
    if (e.key === "Enter" && !els.submit.disabled) { e.preventDefault(); doSubmit(); }
  });
  let resizeTimer = null;
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(() => current && fitAll(), 120); });
  drawSoundBtn();

  /* ---------------- Start ---------------- */
  function checkPuzzle(p, i) {
    const problems = [];
    if (!p.title) problems.push("has no title");
    if (!Array.isArray(p.groups) || p.groups.length !== 4) problems.push("needs exactly 4 groups");
    else p.groups.forEach((g, k) => {
      if (!g.words || g.words.length !== 4) problems.push(`group ${k + 1} needs exactly 4 words`);
    });
    if (!problems.length && new Set(allWords(p)).size !== 16) problems.push("uses the same word twice");
    if (problems.length) console.warn(`Puzzle #${i + 1} skipped: ${problems.join(", ")}`);
    return !problems.length;
  }

  // the smoke robot's forced win (tools/smoke/hooks.json): solve the open puzzle (or the first) and play the reveal
  window.__fours = {
    solveIt() {
      if (!puzzles.length) return 0;
      if (!els.help.hidden) closeHelp();
      if (!current) openPuzzle(0, true);
      const st = current.state;
      st.solved = [0, 1, 2, 3]; st.result = "won";
      writeSaves(); selected = []; renderBoard(null); finish(true);
      return 1;
    },
  };

  fetch("puzzles.json", { cache: "no-cache" })
    .then((r) => r.json())
    .then((data) => {
      puzzles = (data.puzzles || []).filter(checkPuzzle);
      const n = parseInt(location.hash.slice(1), 10);
      if (n >= 1 && n <= puzzles.length) openPuzzle(n - 1); else showPicker();
      if (!localStorage.getItem("fours-company-seen-help")) openHelp();
    })
    .catch(() => {
      els.list.innerHTML = '<p class="tagline">Oops, the puzzles didn\'t load. Try refreshing the page.</p>';
    });
})();
