/* Four's Company: a word-grouping puzzle game.
   Puzzles live in puzzles.json. Groups are listed easiest first:
   the 1st group is Peach, 2nd Mint, 3rd Sky, 4th Berry. */
(function () {
  "use strict";

  const SAVE_KEY = "fours-company-progress-v1";
  const SOUND_KEY = "fours-company-sound";
  const MAX_MISTAKES = 4;
  const LEVEL_NAMES = ["Peach", "Mint", "Sky", "Berry"];
  const LEVEL_EMOJI = ["🟧", "🟩", "🟦", "🟥"];
  const CONFETTI_COLOURS = ["#ffb77a", "#87d9a0", "#88c2f2", "#f590b4", "#ffe08a", "#c8a8f0"];

  const $ = (id) => document.getElementById(id);
  const els = {
    picker: $("picker"), play: $("play"), list: $("puzzleList"), back: $("backBtn"), logo: $("logo"),
    title: $("puzzleTitle"), by: $("puzzleBy"), board: $("board"), hearts: $("hearts"),
    controls: $("controls"), shuffle: $("shuffleBtn"), deselect: $("deselectBtn"), submit: $("submitBtn"),
    end: $("endPanel"), reveal: $("reveal"), revealLabel: $("revealLabel"), revealTitle: $("revealTitle"), endTitle: $("endTitle"), endText: $("endText"), endGrid: $("endGrid"),
    share: $("shareBtn"), again: $("againBtn"), more: $("moreBtn"),
    toast: $("toast"), help: $("help"), helpBtn: $("helpBtn"), helpClose: $("helpClose"), helpOk: $("helpOk"),
    sound: $("soundBtn"), confetti: $("confetti"),
  };

  let puzzles = [];
  let saves = loadSaves();
  let current = null;   // { index, puzzle, state }
  let selected = [];    // words currently picked
  let busy = false;     // true while an animation is playing
  let soundOn = localStorage.getItem(SOUND_KEY) !== "off";

  /* ---------------- Saving ---------------- */
  function loadSaves() {
    try { return JSON.parse(localStorage.getItem(SAVE_KEY)) || {}; } catch (e) { return {}; }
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
  const VOLUME = 0.4346;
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
  const stuckAudio = (c) => !!c && (audioStale || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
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
  const sfx = {
    tap: () => tone(660, 0, 0.08, "triangle", 0.1),
    untap: () => tone(440, 0, 0.08, "triangle", 0.08),
    shuffle: () => [520, 620, 560, 700].forEach((f, i) => tone(f, i * 0.04, 0.07, "triangle", 0.06)),
    right: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.22, "triangle", 0.11)),
    wrong: () => { tone(220, 0, 0.18, "square", 0.05); tone(185, 0.12, 0.25, "square", 0.05); },
    win: () => [523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.3, "triangle", 0.11)),
    lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, i * 0.18, 0.35, "sine", 0.1)),
  };
  function drawSoundBtn() {
    els.sound.innerHTML = soundOn
      ? '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12"/></svg>'
      : '<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/></svg>';
    els.sound.setAttribute("aria-pressed", String(soundOn));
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
      if (s && s.result === "won") badge = '<span class="badge won">Solved ✓</span>';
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
      card.querySelector(".s").textContent = `by ${p.by || "Jaime"}${p.date ? " · " + niceDate(p.date) : ""}`;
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
    const p = puzzles[i];
    if (restart) saves[puzzleKey(p)] = freshState(p);
    current = { index: i, puzzle: p, state: stateFor(p) };
    writeSaves();
    selected = [];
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
    const p = current.puzzle, n = current.index + 1, by = `by ${p.by || "Jaime"}`;
    const done = !!current.state.result;
    els.title.textContent = done ? p.title : `Puzzle #${n}`;
    els.by.textContent = done ? `Puzzle #${n} · ${by}` : by;
    els.title.classList.remove("unveil");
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
      if (!animateFrom) bar.style.animation = "none";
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

  function renderHearts(animateLoss) {
    const left = MAX_MISTAKES - current.state.mistakes;
    const heart = '<svg class="heart" viewBox="0 0 24 22"><path d="M12 20.5C5 15.5 1.5 12 1.5 7.2 1.5 4 4 1.5 7 1.5c2 0 3.8 1 5 2.8 1.2-1.8 3-2.8 5-2.8 3 0 5.5 2.5 5.5 5.7 0 4.8-3.5 8.3-10.5 13.3z"/></svg>';
    if (animateLoss) {
      const live = els.hearts.querySelectorAll(".heart:not(.gone)");
      const last = live[live.length - 1];
      if (last) last.classList.add("gone");
      return;
    }
    els.hearts.innerHTML = heart.repeat(Math.max(0, left));
    els.hearts.setAttribute("aria-label", `${left} mistakes left`);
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
      sfx.untap();
    } else {
      if (selected.length >= 4) { toast("Only four at a time!", 1200); return; }
      selected.push(word);
      el.classList.add("selected");
      sfx.tap();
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
    sfx.shuffle();
    renderBoard(before);
  }

  function doDeselect() {
    if (busy) return;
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
    const picks = selected.slice();
    const levels = picks.map(groupOf);
    st.guesses.push(levels);
    writeSaves();

    // Little hop, in the order the words sit on the board
    const tiles = [...els.board.querySelectorAll(".tile")].filter((t) => picks.includes(t.dataset.word));
    for (let k = 0; k < tiles.length; k++) {
      tiles[k].classList.remove("jump");
      void tiles[k].offsetWidth;
      tiles[k].classList.add("jump");
      await wait(90);
    }
    await wait(380);

    const counts = {};
    levels.forEach((lv) => { counts[lv] = (counts[lv] || 0) + 1; });
    const best = Math.max(...Object.values(counts));

    if (best === 4) {
      await solveGroup(levels[0]);
    } else {
      sfx.wrong();
      tiles.forEach((t) => { t.classList.remove("jump", "shake"); void t.offsetWidth; t.classList.add("shake"); });
      st.mistakes++;
      writeSaves();
      renderHearts(true);
      if (best === 3) toast("One away!");
      else toast(st.mistakes >= MAX_MISTAKES ? "Oh no!" : "Not quite!");
      await wait(500);
      tiles.forEach((t) => t.classList.remove("shake"));
      if (st.mistakes >= MAX_MISTAKES) {
        await revealRest();
        busy = false;
        return;
      }
    }
    busy = false;
    updateButtons();
  }

  async function solveGroup(lv) {
    const st = current.state;
    const picks = selected.slice();
    // 1. Slide the four words up into the next free row
    const before = tilePositions();
    const solvedWords = st.order.filter((w) => st.solved.includes(groupOf(w)));
    const rest = st.order.filter((w) => !st.solved.includes(groupOf(w)) && !picks.includes(w));
    st.order = solvedWords.concat(picks, rest);
    renderBoard(before);
    await wait(420);
    // 2. Turn them into a coloured bar
    selected = [];
    st.solved.push(lv);
    writeSaves();
    sfx.right();
    renderBoard(null);
    const bars = els.board.querySelectorAll(".group-bar");
    bars[bars.length - 1].style.animation = "";
    if (st.solved.length === 4) {
      st.result = "won";
      writeSaves();
      await wait(450);
      finish(true);
    }
  }

  async function revealRest() {
    const st = current.state;
    st.missed = [];
    selected = [];
    els.controls.hidden = true;
    await wait(300);
    for (let lv = 0; lv < 4; lv++) {
      if (st.solved.includes(lv)) continue;
      const before = tilePositions();
      const words = current.puzzle.groups[lv].words.map(clean);
      const solvedWords = st.order.filter((w) => st.solved.includes(groupOf(w)));
      const rest = st.order.filter((w) => !st.solved.includes(groupOf(w)) && !words.includes(w));
      st.order = solvedWords.concat(words, rest);
      renderBoard(before);
      await wait(450);
      st.solved.push(lv);
      st.missed.push(lv);
      renderBoard(null);
      const bars = els.board.querySelectorAll(".group-bar");
      bars[bars.length - 1].style.animation = "";
      await wait(450);
    }
    st.result = "lost";
    writeSaves();
    finish(false);
  }

  function finish(won) {
    els.controls.hidden = true;
    if (won) { sfx.win(); confetti(); } else sfx.lose();
    showTitle(true);
    showEnd(true);
  }

  function showEnd(scroll) {
    const st = current.state;
    const won = st.result === "won";
    const messages = ["Perfect! Not a single slip! 🌟", "Brilliant! 🎉", "Great job! 🎈", "Phew, you did it! 😅", "Down to the wire! 💪"];
    els.endTitle.textContent = won ? messages[Math.min(st.mistakes, 4)] : "So close!";
    els.endText.textContent = won
      ? `You found all four groups with ${st.mistakes === 0 ? "no" : st.mistakes} mistake${st.mistakes === 1 ? "" : "s"}.`
      : "Out of hearts this time. Want another go?";
    els.revealLabel.textContent = `✨ Puzzle #${current.index + 1} was called ✨`;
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
    if (scroll) setTimeout(() => els.end.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
  }

  function shareText() {
    const st = current.state;
    // No title here: it would give the puzzle away to whoever you send it to
    const lines = [`Four's Company, puzzle #${current.index + 1}`];
    st.guesses.forEach((g) => lines.push(g.map((lv) => LEVEL_EMOJI[lv]).join("")));
    lines.push(st.result === "won" ? `Solved with ${st.mistakes}/${MAX_MISTAKES} mistakes` : "Ran out of hearts!");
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
    if (ok) { els.share.textContent = "Copied! ✓"; toast("Copied! Paste it anywhere to share."); }
    else toast("Couldn't copy, sorry!");
  }

  function confetti() {
    for (let i = 0; i < 90; i++) {
      const c = document.createElement("i");
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = CONFETTI_COLOURS[i % CONFETTI_COLOURS.length];
      c.style.setProperty("--dx", (Math.random() * 160 - 80) + "px");
      c.style.setProperty("--rot", (Math.random() * 900 - 450) + "deg");
      c.style.animationDuration = 1.8 + Math.random() * 1.6 + "s";
      c.style.animationDelay = Math.random() * 0.5 + "s";
      if (Math.random() < 0.4) { c.style.borderRadius = "50%"; c.style.height = "10px"; }
      els.confetti.appendChild(c);
    }
    setTimeout(() => { els.confetti.innerHTML = ""; }, 4500);
  }

  /* ---------------- Help ---------------- */
  function openHelp() { els.help.hidden = false; }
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
  els.help.addEventListener("click", (e) => { if (e.target === els.help) closeHelp(); });
  els.sound.addEventListener("click", () => {
    soundOn = !soundOn;
    localStorage.setItem(SOUND_KEY, soundOn ? "on" : "off");
    drawSoundBtn();
    if (soundOn) sfx.tap();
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
