/* Hive Five: guess the hidden word in six tries. Endless: pick 4, 5 or 6 letters and Gentle or Hard, then play
 * word after word. No daily, no streaks.
 *
 * Colours: orange = right letter, right spot; blue = in the word, another spot; grey = not in the word. Repeated
 * letters follow the usual rule: each letter of the answer can colour one guessed letter, right spots first.
 * Colour-blind marks (Settings, off by default) add a drawn tick and left-right arrows.
 * Hard: what's been found must be used (orange letters stay put, blue letters go somewhere in the next guess).
 *
 * Saves in localStorage "hivefive.v1": { len, mode, sound, music, marks, seenHelp, found: {4,5,6}, played: {4,5,6},
 * recent: {4: [...], ...}, game: { len, mode, answer, guesses: [...], typed, done, won, t }, bestTimes: { "5-gentle": s } }.
 * t is the house clock's seconds on this word; bestTimes the quickest word found per length + how tricky (2026-12-30). A damaged save never
 * stops the game loading. typed is the row being typed, one character a cell, a space for an empty cell (a tap on
 * a cell moves the typing spot there, so the letters can have gaps).
 * Test hooks (smoke robot, screenshots): window.__hive.demoWin(), .demoLose(), .demoMid(), .state(). */
(function () {
  "use strict";
  const A = window.HIVE_ART, $ = (id) => document.getElementById(id);
  const GRACE = 1200;   // the house win grace (ms): taps are ignored this long, then "Tap to skip"
  const KEY = "hivefive.v1", TRIES = 6, LENS = [4, 5, 6];
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- the save ----------
  const fresh = () => ({ len: 5, mode: "gentle", sound: true, music: true, marks: false, seenHelp: false,
    found: { 4: 0, 5: 0, 6: 0 }, played: { 4: 0, 5: 0, 6: 0 }, recent: { 4: [], 5: [], 6: [] }, game: null, bestTimes: {} });
  let S = fresh();
  try {
    const d = JSON.parse(localStorage.getItem(KEY) || "null");
    if (d && typeof d === "object") {
      if (LENS.includes(d.len)) S.len = d.len;
      if (d.mode === "hard" || d.mode === "gentle") S.mode = d.mode;
      ["sound", "music", "marks", "seenHelp"].forEach((k) => { if (typeof d[k] === "boolean") S[k] = d[k]; });
      ["found", "played"].forEach((k) => LENS.forEach((n) => { if (d[k] && Number.isFinite(d[k][n])) S[k][n] = Math.max(0, d[k][n] | 0); }));
      LENS.forEach((n) => { if (d.recent && Array.isArray(d.recent[n])) S.recent[n] = d.recent[n].filter((w) => typeof w === "string").slice(-300); });
      const g = d.game;
      if (g && LENS.includes(g.len) && typeof g.answer === "string" && g.answer.length === g.len && Array.isArray(g.guesses)
        && g.guesses.every((w) => typeof w === "string" && w.length === g.len) && g.guesses.length <= TRIES) {
        S.game = { len: g.len, mode: g.mode === "hard" ? "hard" : "gentle", answer: g.answer.toLowerCase(), guesses: g.guesses.map((w) => w.toLowerCase()),
          typed: typeof g.typed === "string" && /^[a-z ]*$/.test(g.typed) ? g.typed.slice(0, g.len).replace(/ +$/, "") : "", done: !!g.done, won: !!g.won,
          t: Number.isFinite(g.t) && g.t > 0 ? g.t : 0 };
      }
      if (d.bestTimes && typeof d.bestTimes === "object") for (const k in d.bestTimes) { const v = d.bestTimes[k]; if (/^[456]-(gentle|hard)$/.test(k) && Number.isFinite(v) && v > 0) S.bestTimes[k] = v; }
    }
  } catch (e) { /* a damaged save: start fresh */ }
  // the colour-blind marks: one arcade-wide setting, "cozy.colour-marks" = "on", off by default. An old save that had
  // this game's own switch on turns the shared one on, once.
  const CB_KEY = "cozy.colour-marks";
  const cbGet = () => { try { return localStorage.getItem(CB_KEY); } catch (e) { return null; } };
  const cbSet = (on) => { try { localStorage.setItem(CB_KEY, on ? "on" : "off"); } catch (e) { /* blocked */ } };
  if (cbGet() === null && S.marks === true) cbSet(true);
  S.marks = cbGet() === "on";
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: just for now */ } };

  // ---------- words ----------
  const ANSWERS = window.HIVE_ANSWERS || { 4: ["hive"], 5: ["honey"], 6: ["garden"] };
  const valid = {};   // n -> Set of accepted guesses (loaded on first need); null while loading or if it can't load
  function loadValid(n) {
    if (valid[n] !== undefined) return valid[n] && valid[n].then ? valid[n] : Promise.resolve(valid[n]);
    valid[n] = fetch(`words/valid-${n}.txt?v=20261227a`).then((r) => (r.ok ? r.text() : Promise.reject(r.status)))
      .then((t) => (valid[n] = new Set(t.split("\n").map((w) => w.trim()).filter(Boolean))))
      .catch(() => (valid[n] = null));   // can't load (very unlikely, offline copy missing): every guess is accepted
    return valid[n];
  }
  const isWord = (w) => { const v = valid[w.length]; return !(v instanceof Set) || v.has(w) || ANSWERS[w.length].includes(w); };
  function pickAnswer(n) {
    const list = ANSWERS[n], seen = new Set(S.recent[n]);
    let pool = list.filter((w) => !seen.has(w));
    if (!pool.length) { S.recent[n] = []; pool = list.slice(); }
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // scoring: right spots first, then each remaining answer letter can mark one more guessed letter as "near"
  function score(guess, answer) {
    const n = guess.length, res = Array(n).fill("miss"), left = {};
    for (let i = 0; i < n; i++) { if (guess[i] === answer[i]) res[i] = "hit"; else left[answer[i]] = (left[answer[i]] || 0) + 1; }
    for (let i = 0; i < n; i++) if (res[i] !== "hit" && left[guess[i]] > 0) { res[i] = "near"; left[guess[i]]--; }
    return res;
  }
  const ORD = ["first", "second", "third", "fourth", "fifth", "sixth"];
  const NUM = ["", "one", "two", "three", "four", "five", "six"];
  // Hard: every hint found so far must be used. Returns a kind line if not, or "".
  function hardProblem(word, g) {
    for (const w of g.guesses) {
      const r = score(w, g.answer);
      for (let i = 0; i < w.length; i++) if (r[i] === "hit" && word[i] !== w[i]) return `Hard mode: the ${ORD[i]} letter is ${w[i].toUpperCase()}`;
      const need = {};
      for (let i = 0; i < w.length; i++) if (r[i] !== "miss") need[w[i]] = (need[w[i]] || 0) + 1;
      for (const L in need) {
        const have = [...word].filter((c) => c === L).length;
        if (have < need[L]) return need[L] > 1 ? `Hard mode: use ${NUM[need[L]]} ${L.toUpperCase()}s` : `Hard mode: use the ${L.toUpperCase()}`;
      }
    }
    return "";
  }

  // ---------- art in the page ----------
  $("orn").innerHTML = A.beeSvg({ pose: "fly" });
  $("setBtn").innerHTML = A.gear();
  $("homeSkep").innerHTML = A.skepSvg();
  $("homeBee").innerHTML = A.beeSvg({ pose: "fly" });
  // Han's photo (2026-12-31): this is her game ("B"), so her honey-hex photo (js/han-photo.js) hangs on a nail on the
  // honeycomb wall left of the board, big enough to see her (Jaime: "WAY too small!"). Placed by placeHan() from where
  // the board's hexes are really drawn; where the wall beside them is too narrow it stands small at the skep's foot.
  const hanEl = window.HAN_PHOTO ? document.createElement("div") : null;
  if (hanEl) { hanEl.className = "han-photo"; hanEl.setAttribute("aria-hidden", "true"); }
  $("flyBee").innerHTML = A.beeSvg({ pose: "fly" });
  $("marksIc").innerHTML = `<svg viewBox="-16 -17 32 34"><path d="${A.hex(0, 0, 15)}" fill="#ee8a3c" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/>${A.mark("hit", 0, 1, 0.9)}</svg>`;
  const legendHex = (st, label) => `<span><svg viewBox="-16 -17 32 34"><path d="${A.hex(0, 0, 15)}" fill="var(--${st})" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/><g class="mk">${A.mark(st, 0, 1, 0.85)}</g></svg>${label}</span>`;
  $("legend").innerHTML = legendHex("hit", "right spot") + legendHex("near", "wrong spot") + legendHex("miss", "not in it");

  // a row of hex tiles as a standalone picture (help demo, the end card's word)
  function rowSvg(word, states, cls) {
    const R = 30, W = R * Math.sqrt(3), G = 5, n = word.length, bw = n * W + (n - 1) * G;
    let h = `<svg viewBox="-4 -4 ${bw + 8} ${2 * R + 8}" class="${cls || ""}">`;
    for (let i = 0; i < n; i++) {
      const cx = W / 2 + i * (W + G), st = states[i] || "";
      h += `<g class="t ${st}" transform="translate(${cx} ${R})"><g class="pop"><path class="hx" d="${A.hex(0, 0, R)}"/><text x="0" y="1">${word[i].toUpperCase()}</text><g class="mk">${A.mark(st, 0, 17)}</g></g></g>`;
    }
    return h + "</svg>";
  }
  $("demo").innerHTML = rowSvg("bloom", score("bloom", "board"));
  $("demo").insertAdjacentHTML("afterend", `<p class="small">Here the hidden word is <b>BOARD</b>. B is in the right spot, one O is somewhere else, and the second O isn't in the word, because BOARD has only one O.</p>`);

  // ---------- the board ----------
  const board = $("board");
  let geo = null;   // { R, W, G, P, n } in board units
  function buildBoard(n) {
    const R = 30, W = R * Math.sqrt(3), G = n === 6 ? 5 : 6, P = 2 * R + 5;
    const bw = n * W + (n - 1) * G, bh = TRIES * P - 5;
    geo = { R, W, G, P, n };
    board.setAttribute("viewBox", `-6 -6 ${bw + 12} ${bh + 12}`);
    let h = "";
    for (let r = 0; r < TRIES; r++) {
      h += `<g class="row" data-r="${r}">`;
      for (let c = 0; c < n; c++) {
        const cx = W / 2 + c * (W + G), cy = R + r * P;
        h += `<g class="t" data-r="${r}" data-c="${c}" transform="translate(${cx.toFixed(2)} ${cy})"><g class="pop"><path class="hx" d="${A.hex(0, 0, R)}"/><text x="0" y="1"></text><g class="mk"></g></g></g>`;
      }
      h += "</g>";
    }
    board.innerHTML = h;
  }
  let hanDrawn = "";
  function placeHan() {
    if (!hanEl) return;
    const rows = board.querySelectorAll(".row"); if (!rows.length) return;
    const a = rows[0].getBoundingClientRect(), z = rows[rows.length - 1].getBoundingClientRect(), wrap = $("boardWrap").getBoundingClientRect();
    if (!a.width) return;
    const room = Math.min(a.left, z.left) - 2, big = innerWidth >= 700;
    const w = Math.floor(Math.min(big ? 86 : 60, room - (big ? 28 : 14)));
    let key;
    if (w >= 40) {   // on the wall beside the board, the nail level with the top row
      if (hanEl.parentNode !== $("boardWrap")) $("boardWrap").appendChild(hanEl);
      hanEl.className = "han-photo wall"; key = "w" + w;
      if (key !== hanDrawn) hanEl.innerHTML = HAN_PHOTO.svg("hexhang", w);
      hanEl.style.left = Math.round(room - w - (room - w) / 2 + 2 - wrap.left) + "px";
      hanEl.style.top = Math.round(a.top - wrap.top - w * 0.06) + "px";
    } else {         // no wall to spare: standing small at the skep's foot, as before
      if (hanEl.parentNode !== $("home")) $("home").appendChild(hanEl);
      hanEl.className = "han-photo"; hanEl.style.left = hanEl.style.top = ""; key = "s";
      if (key !== hanDrawn) hanEl.innerHTML = HAN_PHOTO.svg("hex");
    }
    hanDrawn = key;
  }
  if (hanEl) {
    const later = () => requestAnimationFrame(placeHan);
    addEventListener("resize", later);
    if (window.ResizeObserver) new ResizeObserver(later).observe($("boardWrap"));
    if (window.MutationObserver) new MutationObserver(later).observe(board, { childList: true });
  }
  const tile = (r, c) => board.querySelector(`.t[data-r="${r}"][data-c="${c}"]`);
  const rowEl = (r) => board.querySelector(`.row[data-r="${r}"]`);
  function setTile(r, c, ch, st) {
    const t = tile(r, c); if (!t) return;
    t.querySelector("text").textContent = ch ? ch.toUpperCase() : "";
    t.setAttribute("class", "t" + (st ? " " + st : ""));
    t.querySelector(".mk").innerHTML = st === "hit" || st === "near" ? A.mark(st, 0, 17) : "";
  }
  function drawBoard() {
    const g = S.game; if (!g) return;
    if (!geo || geo.n !== g.len) buildBoard(g.len);
    for (let r = 0; r < TRIES; r++) {
      const w = g.guesses[r], res = w ? score(w, g.answer) : null;
      for (let c = 0; c < g.len; c++) {
        if (w) setTile(r, c, w[c], g.won && r === g.guesses.length - 1 && winDone ? "gold" : res[c]);
        else if (r === g.guesses.length && !g.done) {
          const ch = cellAt(c);
          setTile(r, c, ch, "cur" + (ch ? " filled" : "") + (c === cursor ? " caret" : "") + (c === cursor && picked ? " sel" : ""));
        } else setTile(r, c, "", "");
      }
    }
    labelRow();
  }
  // the row being typed: each cell is a button (tap it to type there), with a spoken label
  function labelRow() {
    const g = S.game, cr = g && !g.done ? g.guesses.length : -1;
    board.querySelectorAll(".t").forEach((t) => {
      const r = +t.dataset.r, c = +t.dataset.c;
      if (r === cr) {
        const ch = cellAt(c);
        t.setAttribute("role", "button"); t.setAttribute("tabindex", "0");
        t.setAttribute("aria-label", `Letter ${c + 1} of ${g.len}, ${ch ? ch.toUpperCase() : "empty"}${c === cursor ? ", typing here" : ""}`);
      } else { t.removeAttribute("role"); t.removeAttribute("tabindex"); t.removeAttribute("aria-label"); }
    });
  }

  // ---------- the keyboard ----------
  const ROWS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
  const kmark = (s) => s === "hit" ? `<svg class="km" viewBox="0 0 13 9"><path d="M2 4.5l3 3 6-6" fill="none" stroke="#7a4e32" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    : `<svg class="km" viewBox="0 0 13 9"><path d="M1.5 4.5h10M4 2L1.5 4.5 4 7M9 2l2.5 2.5L9 7" fill="none" stroke="#7a4e32" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  $("kb").innerHTML = ROWS.map((row, i) => `<div class="row-k">${i === 2 ? `<button class="k wide go" data-k="enter" aria-label="Guess">Guess</button>` : ""}` +
    [...row].map((ch) => `<button class="k" data-k="${ch}" aria-label="${ch.toUpperCase()}">${ch.toUpperCase()}<span class="kmw"></span></button>`).join("") +
    (i === 2 ? `<button class="k wide bk" data-k="back" aria-label="Delete">${A.back()}</button>` : "") + "</div>").join("");
  function drawKeys() {
    const g = S.game, best = {};
    const rank = { miss: 1, near: 2, hit: 3 };
    if (g) g.guesses.forEach((w) => score(w, g.answer).forEach((st, i) => { if ((rank[st] || 0) > (rank[best[w[i]]] || 0)) best[w[i]] = st; }));
    $("kb").querySelectorAll(".k[data-k]").forEach((b) => {
      const k = b.dataset.k; if (k.length !== 1) return;
      const st = best[k] || "";
      b.className = "k" + (st ? " " + st : "");
      b.querySelector(".kmw").innerHTML = st === "hit" || st === "near" ? kmark(st) : "";
      b.setAttribute("aria-label", k.toUpperCase() + (st === "hit" ? ", right spot" : st === "near" ? ", wrong spot" : st === "miss" ? ", not in the word" : ""));
    });
  }

  // ---------- messages ----------
  let msgT = 0;
  function say(text, tip) {
    const m = $("msg"); clearTimeout(msgT);
    m.textContent = text; m.className = "msg on" + (tip ? " tip" : "");
    if (!tip) msgT = setTimeout(() => { m.className = "msg"; tipLine(); }, 2000);
  }
  function tipLine() {
    const g = S.game; if (!g || g.done) return;
    const left = TRIES - g.guesses.length;
    if (!g.guesses.length) say(`Type any ${g.len}-letter word to start.`, true);
    else if (left === 1) say("Last try. You can do it!", true);
    else $("msg").className = "msg";
  }

  // ---------- the pickers (on the play screen since 2026-12-30: no menu first) and the house clock ----------
  const inProgress = () => S.game && !S.game.done;
  function drawPickers() {
    document.querySelectorAll("#lenChips .chip").forEach((b) => b.setAttribute("aria-checked", String(+b.dataset.len === S.len)));
    document.querySelectorAll("#modeChips .chip").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.mode === S.mode)));
  }
  // TIME and the BEST for this length + how tricky (house-clock.js); it pauses by itself while a card is open. The
  // seconds so far are kept with the word (game.t), so a word left and reopened carries on.
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (sec) => { if (S.game && !S.game.done) S.game.t = sec; } });
  const kindKey = (g) => g.len + "-" + g.mode;
  function clockWord() {
    const g = S.game; clock.best = S.bestTimes[kindKey(g)] || null;
    if (g.done) clock.reset(g.t || 0); else clock.start(g.t || 0);
  }
  addEventListener("pagehide", () => save());
  // a tap on another length or how tricky: a new word of that kind (asked first when this one has guesses)
  function pickKind(len, mode) {
    if (busy || showOn) return;
    const g = S.game;
    if (g && g.len === len && g.mode === mode) return;
    const go = () => { S.len = len; S.mode = mode; startNew(); };
    if (inProgress() && g.guesses.length) ask("Start a new word? The one you're on will be put away.", go);
    else go();
  }
  function startNew() {
    const n = S.len;
    S.game = { len: n, mode: S.mode, answer: pickAnswer(n), guesses: [], typed: "", done: false, won: false };
    S.recent[n].push(S.game.answer); if (S.recent[n].length > 300) S.recent[n] = S.recent[n].slice(-300);
    save(); enterGame();
  }
  function enterGame() {
    const g = S.game; winDone = g.won;
    loadValid(g.len);
    closeEnd();
    S.len = g.len; S.mode = g.mode; drawPickers(); clockWord();
    resetCursor(); buildBoard(g.len); drawBoard(); drawKeys(); drawTry();
    $("kb").hidden = g.done; $("legend").hidden = g.done; $("after").hidden = !g.done;
    $("homeBee").classList.remove("away");
    tipLine();
    if (!S.seenHelp) { S.seenHelp = true; save(); openHelp(); }
  }
  function drawTry() {
    const g = S.game, n = Math.min(TRIES, g.guesses.length + (g.done ? 0 : 1));
    HOUSE_STATUS.chip($("tryPill"), g.done ? (g.won ? [["Found in", g.guesses.length]] : [["", "Out of tries"]]) : [["Try", `${n}/${TRIES}`]]);
  }

  // ---------- typing and guessing ----------
  // The typing spot (cursor): a cell of the row being typed, or g.len when every cell is full. Untouched, it is
  // always the first empty cell, so typing fills left to right just as before. A tap on a cell moves it there
  // (picked: the cell gets a soft highlight); a letter fills that cell and the spot jumps to the next empty
  // cell to the right, wrapping round to the first empty one. It resets to the first empty cell on each new row.
  let busy = false, winDone = false, cursor = 0, picked = false;
  const cellAt = (c) => { const ch = (S.game && S.game.typed[c]) || ""; return ch === " " ? "" : ch; };
  const firstEmpty = () => { const g = S.game; for (let c = 0; c < g.len; c++) if (!cellAt(c)) return c; return g.len; };
  function nextEmpty(from) {
    const g = S.game;
    for (let i = 1; i <= g.len; i++) { const c = (from + i) % g.len; if (!cellAt(c)) return c; }
    return g.len;
  }
  function setCell(c, ch) {
    const g = S.game, a = g.typed.padEnd(g.len, " ").split("");
    a[c] = ch || " "; g.typed = a.join("").replace(/ +$/, "");
  }
  function resetCursor() { cursor = S.game ? firstEmpty() : 0; picked = false; }
  const canType = () => { const g = S.game; return g && !g.done && !busy && !$("game").hidden && !anyCard(); };
  function typeKey(k) {
    const g = S.game; if (!canType()) return;
    const r = g.guesses.length;
    if (cursor > g.len) cursor = g.len;
    if (k === "back") {
      if (cursor < g.len && cellAt(cursor)) setCell(cursor, "");
      else if (cursor > 0) { cursor--; if (!cellAt(cursor)) { SND.pick(); drawBoard(); return; } setCell(cursor, ""); }
      else return;
      SND.del(); drawBoard(); save(); return;
    }
    if (k === "enter") return submit();
    if (k === "left" || k === "right") {
      const to = Math.max(0, Math.min(g.len - 1, cursor + (k === "left" ? -1 : 1)));
      if (to === cursor) return;
      cursor = to; picked = true; SND.pick(); drawBoard(); return;
    }
    if (!/^[a-z]$/.test(k) || cursor >= g.len) return;
    const c = cursor;
    setCell(c, k); SND.key(c);
    cursor = nextEmpty(c);
    drawBoard(); const t = tile(r, c); if (t && !reduced()) { t.classList.add("typed"); }
    save();
  }
  // a tap (or Space on a focused cell) on the row being typed moves the typing spot there
  function pickCell(c) {
    const g = S.game; if (!canType() || c < 0 || c >= g.len) return;
    cursor = c; picked = true; SND.pick(); drawBoard();
    const t = tile(g.guesses.length, c); if (t && !reduced()) t.classList.add("typed");
  }
  function shake(r, text) {
    SND.bad(); say(text);
    const el = rowEl(r); if (!el) return;
    el.classList.remove("shake"); void el.getBoundingClientRect(); el.classList.add("shake");
    setTimeout(() => el.classList.remove("shake"), 450);
  }
  let winBest = null;   // { g, prev }: the word just found and this kind's best before it (the card's "New best time!" line)
  async function submit() {
    const g = S.game, r = g.guesses.length, w = g.typed;
    if (w.length < g.len || w.includes(" ")) return shake(r, `${NUM[g.len][0].toUpperCase() + NUM[g.len].slice(1)} letters, please`);
    if (valid[g.len] === undefined || (valid[g.len] && valid[g.len].then)) { busy = true; await loadValid(g.len); busy = false; }
    if (!isWord(w)) return shake(r, "Not in the word list");
    if (g.mode === "hard") { const p = hardProblem(w, g); if (p) return shake(r, p); }
    g.guesses.push(w); g.typed = ""; resetCursor();
    const won = w === g.answer, lost = !won && g.guesses.length >= TRIES;
    if (won || lost) {
      g.done = true; g.won = won; S.played[g.len]++; if (won) S.found[g.len]++;
      g.t = clock.stop();   // the house clock stops; a found word may be this kind's new best
      winBest = null;
      if (won) { const k = kindKey(g); winBest = { g, prev: S.bestTimes[k] || null }; if (!(S.bestTimes[k] <= g.t)) S.bestTimes[k] = Math.max(1, g.t); clock.best = S.bestTimes[k]; }
    }
    save();
    busy = true;
    await reveal(r, w, score(w, g.answer));
    busy = false;
    drawKeys(); drawTry();
    if (won) winShow(r);
    else if (lost) loseCard();
    else { drawBoard(); tipLine(); }
  }
  // the tiles of a guess show their colours one by one, each with a little pop (no flips)
  function reveal(r, w, res) {
    return new Promise((done) => {
      const step = reduced() ? 60 : 250;
      res.forEach((st, c) => setTimeout(() => {
        setTile(r, c, w[c], st + " show"); SND.reveal(st, c);
        if (c === res.length - 1) setTimeout(() => { SND.rowDone(); done(); }, reduced() ? 40 : 320);
      }, c * step));
    });
  }

  // ---------- the win show (long and showy; tap to skip after 1.2 s) ----------
  // 1. the bee leaves the skep and buzzes down to the solved row on a looping dotted path
  // 2. it taps each tile in turn and the tile pops honey gold (the same 2 s for 4, 5 or 6 letters)
  // 3. it flies back up to the skep, and the honeycomb inside fills cell by cell with honey
  // 4. then the card: the word, and Next word / Admire it
  let showOn = null, cardAt = 0;   // cardAt: when the end card last came up or its show ended
  const fx = $("fx"), fly = $("flyBee"), trail = $("trail");
  const later = (ms, fn) => { if (showOn) showOn.timers.push(setTimeout(fn, ms)); };
  function stopShow() {
    if (!showOn) return;
    showOn.timers.forEach(clearTimeout); cancelAnimationFrame(showOn.raf);
    showOn = null; fly.classList.remove("on"); trail.innerHTML = ""; $("skip").hidden = true;
    fx.querySelectorAll(".spark").forEach((s) => s.remove());
    $("homeBee").classList.remove("away");
  }
  const center = (el) => { const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, top: b.top }; };
  const BEE_W = () => fly.getBoundingClientRect().width || 50;
  function placeBee(x, y) { const w = BEE_W(); fly.style.transform = `translate(${(x - w / 2).toFixed(1)}px, ${(y - w * 1.24).toFixed(1)}px)`; }   // (x, y) = between the feet
  // fly from a to b in ms, along a soft curve with one little loop in the middle; dots are left behind
  function flight(a, b, ms, loop) {
    return new Promise((done) => {
      const t0 = performance.now(), lift = Math.min(110, Math.abs(b.y - a.y) * 0.5 + 40);
      const c1 = { x: a.x + (b.x - a.x) * 0.2, y: a.y - lift }, c2 = { x: b.x + (a.x - b.x) * 0.15, y: b.y - lift };
      let lastDot = null;
      const step = (now) => {
        if (!showOn) return done();
        const u = Math.min(1, (now - t0) / ms), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2, k = 1 - e;
        let x = k * k * k * a.x + 3 * k * k * e * c1.x + 3 * k * e * e * c2.x + e * e * e * b.x;
        let y = k * k * k * a.y + 3 * k * k * e * c1.y + 3 * k * e * e * c2.y + e * e * e * b.y;
        if (loop && e > 0.3 && e < 0.7) { const s = (e - 0.3) / 0.4 * Math.PI * 2; x += loop * Math.sin(s); y -= loop * (1 - Math.cos(s)); }
        placeBee(x, y);
        if (!lastDot || Math.hypot(x - lastDot.x, y - lastDot.y) > 13) {
          lastDot = { x, y };
          trail.insertAdjacentHTML("beforeend", `<circle cx="${x.toFixed(1)}" cy="${(y - BEE_W() * 0.45).toFixed(1)}" r="2.6"/>`);
          if (trail.childNodes.length > 90) trail.firstChild.remove();
        }
        if (u < 1) showOn.raf = requestAnimationFrame(step); else done();
      };
      showOn.raf = requestAnimationFrame(step);
    });
  }
  const pause = (ms) => new Promise((ok) => later(ms, ok));
  function spark(x, y) {
    const s = document.createElement("div"); s.className = "spark";
    s.style.left = x + "px"; s.style.top = y + "px";
    s.innerHTML = window.HOUSE_ICONS ? HOUSE_ICONS.svg("sparkle") : "";
    fx.appendChild(s); setTimeout(() => s.remove(), 800);
  }
  async function winShow(r) {
    const g = S.game, n = g.len;
    winDone = false;
    showOn = { timers: [], raf: 0, started: performance.now(), r };
    if (window.HIVE_MUSIC) HIVE_MUSIC.win();
    SND.win();
    say(["Bee-autiful!", "You found it!", "Sweet as honey!"][Math.floor(Math.random() * 3)], true);
    later(GRACE, () => { if (showOn) $("skip").hidden = false; });
    if (reduced()) {   // no flying: the tiles turn gold one by one, then the card
      for (let c = 0; c < n; c++) later(c * 200, () => { setTile(r, c, g.answer[c], "gold"); SND.pop(c, n); });
      later(n * 200 + 300, () => finishWin(false));
      return;
    }
    const home = center($("homeBee"));
    $("homeBee").classList.add("away"); fly.classList.add("on");
    const start = { x: home.x, y: home.y + home.h * 0.42 };
    placeBee(start.x, start.y);
    const top = (c) => { const t = center(tile(r, c)); return { x: t.x, y: t.top + t.h * 0.12 }; };
    await flight(start, top(0), 1250, 26);
    const per = 2000 / n;
    for (let c = 0; c < n && showOn; c++) {
      const p = top(c);
      if (c) await flight(top(c - 1), p, per * 0.45, 0);
      if (!showOn) return;
      placeBee(p.x, p.y + 6);   // the tap
      setTile(r, c, g.answer[c], "gold tapped"); SND.pop(c, n);
      const t = center(tile(r, c)); spark(t.x + t.w * 0.28, t.y - t.h * 0.2);
      await pause(per * 0.25);
      if (!showOn) return;
      placeBee(p.x, p.y);
      await pause(per * 0.3);
    }
    if (!showOn) return;
    winDone = true;
    await flight(top(n - 1), start, 1150, 22);
    if (!showOn) return;
    fly.classList.remove("on"); $("homeBee").classList.remove("away"); trail.innerHTML = "";
    finishWin(true);
  }
  // the card, with the skep's honeycomb filling (or already full, after a skip)
  function finishWin(fill) {
    const g = S.game;
    winDone = true; drawBoard();
    openEnd(true);
    const cells = [...$("endArt").querySelectorAll(".cell")];
    const full = () => { cells.forEach((c, i) => c.classList.add("full", ...(i % 5 === 2 ? ["l"] : []))); $("endBack").querySelector(".card").classList.add("ready"); };
    if (!fill || reduced() || !showOn) { full(); endShow(); return; }
    const each = 2400 / cells.length;
    cells.forEach((c, i) => later(i * each, () => { c.classList.add("full"); if (i % 5 === 2) c.classList.add("l"); if (i % 4 === 0) SND.honey(i / 4); }));
    later(cells.length * each + 250, () => { $("endBack").querySelector(".card").classList.add("ready"); $("endBee").classList.add("sit"); endShow(); });
  }
  function endShow() { cardAt = performance.now(); if (showOn) { showOn.timers.forEach(clearTimeout); showOn = null; } $("skip").hidden = true; SND.done(); drawTry(); }
  // a tap (after the 1.2 s grace), Enter, Space or Escape jumps to the final picture and the card
  function skipShow() {
    if (!showOn || performance.now() - showOn.started < GRACE) return false;
    const r = showOn.r; stopShow(); SND.stopWin();
    const g = S.game; for (let c = 0; c < g.len; c++) setTile(r, c, g.answer[c], "gold");
    finishWin(false);
    return true;
  }
  ["pointerdown"].forEach((ev) => document.addEventListener(ev, (e) => { if (showOn) { e.preventDefault(); e.stopPropagation(); skipShow(); } }, true));
  document.addEventListener("click", (e) => { if (showOn) { e.preventDefault(); e.stopPropagation(); } }, true);

  // ---------- the end card ----------
  function openEnd(won) {
    const g = S.game, tries = g.guesses.length;
    $("endArt").innerHTML = A.skepSvg({ comb: won }) + `<div class="end-bee" id="endBee">${A.beeSvg(won ? { pose: "tada", eyes: "happy" } : { pose: "fly" })}</div>`;
    if (!won) $("endBee").classList.add("sit");
    $("endTitle").textContent = won ? (tries === 1 ? "First try!" : tries === TRIES ? "Phew, just in time!" : "You found it!") : "Here's the word";
    $("endWord").innerHTML = rowSvg(g.answer, Array(g.len).fill(won ? "gold" : "hit"));
    $("endText").textContent = won ? `Found in ${tries} ${tries === 1 ? "try" : "tries"}. The honeycomb is full.` : "Good tries! A new word is waiting.";
    // the house "New best time!" line: only for the word just found, and only when it beats a real best for this kind
    HOUSE_CLOCK.bestLine($("endBest"), won && winBest && winBest.g === g ? g.t : null, won && winBest && winBest.g === g ? winBest.prev : null);
    const card = $("endBack").querySelector(".card");
    card.classList.toggle("ready", !won);
    [$("endText"), $("endBest"), card.querySelector(".card-btns")].forEach((el) => el.classList.add("late"));
    $("endBack").hidden = false; $("after").hidden = true; cardAt = performance.now();
    clearTimeout(msgT); $("msg").className = "msg";
  }
  function closeEnd() { $("endBack").hidden = true; }
  function loseCard() {
    winDone = false; drawBoard();
    SND.lose();
    say(`The word was ${S.game.answer.toUpperCase()}.`, true);
    setTimeout(() => { if (S.game && S.game.done && !S.game.won && !$("game").hidden) { openEnd(false); SND.done(); } }, reduced() ? 200 : 900);
  }
  function admire() { closeEnd(); $("after").hidden = false; $("kb").hidden = true; $("legend").hidden = true; }

  // ---------- help, settings, asking ----------
  const anyCard = () => !$("helpBack").hidden || !$("setBack").hidden || !$("askBack").hidden || !$("endBack").hidden;
  function openHelp() { $("setBack").hidden = true; $("helpBack").hidden = false; $("helpBack").querySelector(".card").scrollTop = 0; }
  function drawSettings() {
    $("optSound").setAttribute("aria-checked", String(S.sound));
    $("optMusic").setAttribute("aria-checked", String(S.sound && S.music));
    $("optMarks").setAttribute("aria-checked", String(S.marks));
    document.body.classList.toggle("cb", S.marks);
  }
  function applySound() { SND.set(S.sound); if (window.HIVE_MUSIC) HIVE_MUSIC.set(S.sound && S.music); }
  let askYes = null;
  function ask(text, yes) { $("askText").textContent = text; askYes = yes; $("askBack").hidden = false; }

  // ---------- wiring ----------
  document.querySelectorAll("#lenChips .chip").forEach((b) => b.addEventListener("click", () => pickKind(+b.dataset.len, S.game ? S.game.mode : S.mode)));
  document.querySelectorAll("#modeChips .chip").forEach((b) => b.addEventListener("click", () => pickKind(S.game ? S.game.len : S.len, b.dataset.mode)));
  // New: a fresh word of this kind; a word with guesses asks first (the house box)
  $("newBtn").addEventListener("click", () => { if (busy || showOn) return; if (S.game && S.game.guesses.length && !S.game.done) ask("Start a new word? The one you're on will be put away.", startNew); else startNew(); });
  $("kb").addEventListener("click", (e) => { const b = e.target.closest(".k"); if (b) { typeKey(b.dataset.k); if (e.detail) b.blur(); } });   // a tapped key lets go of focus, so it shows no ring later
  board.addEventListener("click", (e) => {
    const t = e.target.closest(".t"); if (!t || !S.game || +t.dataset.r !== S.game.guesses.length) return;
    pickCell(+t.dataset.c); if (e.detail && t.blur) t.blur();
  });
  $("helpBtn").addEventListener("click", openHelp);
  $("helpBack").addEventListener("click", () => { $("helpBack").hidden = true; });   // a tap anywhere closes it
  $("setBtn").addEventListener("click", () => { drawSettings(); $("setBack").hidden = false; });
  $("setOk").addEventListener("click", () => { $("setBack").hidden = true; });
  $("setBack").addEventListener("click", (e) => { if (e.target === $("setBack")) $("setBack").hidden = true; });
  $("optSound").addEventListener("click", () => { S.sound = !S.sound; if (S.sound && !S.music) S.music = true; save(); applySound(); drawSettings(); });
  $("optMusic").addEventListener("click", () => { S.music = !(S.sound && S.music); if (S.music) S.sound = true; save(); applySound(); drawSettings(); });
  $("optMarks").addEventListener("click", () => { S.marks = !S.marks; cbSet(S.marks); save(); drawSettings(); });
  $("optHelp").addEventListener("click", openHelp);
  HOUSE_CLOCK.mountSwitch($("setBtns").parentNode, $("setBtns"));   // "Show the clock", one switch for the whole arcade
  $("askNo").addEventListener("click", () => { $("askBack").hidden = true; });
  $("askYes").addEventListener("click", () => { $("askBack").hidden = true; if (askYes) askYes(); });
  $("nextBtn").addEventListener("click", () => { closeEnd(); startNew(); });
  $("afterNext").addEventListener("click", startNew);
  $("admireBtn").addEventListener("click", admire);
  // a tap around the card (on the dimmed backdrop) closes it, the same as Admire it (wins.md); a tap on the card does
  // nothing. Taps while the honeycomb fills skip the fill, and a tap in the first moment after is ignored, so the tap
  // that skipped the show never closes the card it brought.
  $("endBack").addEventListener("click", (e) => { if (e.target === $("endBack") && !showOn && performance.now() - cardAt >= 400) $("admireBtn").click(); });

  document.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (showOn) { if (k === "Enter" || k === " " || k === "Escape") { e.preventDefault(); skipShow(); } return; }
    if (k === "Escape") {
      if (!$("helpBack").hidden) $("helpBack").hidden = true;
      else if (!$("setBack").hidden) $("setBack").hidden = true;
      else if (!$("askBack").hidden) $("askBack").hidden = true;
      else if (!$("endBack").hidden) admire();
      return;
    }
    if (!$("helpBack").hidden && (k === "Enter" || k === " ")) { e.preventDefault(); $("helpBack").hidden = true; return; }
    if (!$("endBack").hidden) { if (k === "Enter") { e.preventDefault(); closeEnd(); startNew(); } return; }
    if (!$("after").hidden && !$("game").hidden && k === "Enter") { e.preventDefault(); startNew(); return; }
    if (anyCard() || $("game").hidden) return;
    // Space would press the on-screen key last tapped again (it keeps focus): ignore it in the game
    const onCell = document.activeElement && document.activeElement.closest && document.activeElement.closest("#board .t[role=button]");
    if (onCell && (k === " " || k === "Enter")) { e.preventDefault(); pickCell(+onCell.dataset.c); return; }
    if (k === " ") { e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); return; }
    if (k === "Enter") { e.preventDefault(); typeKey("enter"); }
    else if (k === "Backspace") { e.preventDefault(); typeKey("back"); }
    else if (k === "ArrowLeft") { e.preventDefault(); typeKey("left"); }
    else if (k === "ArrowRight") { e.preventDefault(); typeKey("right"); }
    else if (/^[a-zA-Z]$/.test(k)) typeKey(k.toLowerCase());
  });
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------- start ----------
  applySound(); drawSettings();
  // straight onto the play screen: the word she was on (finished or not, as she left it), or a fresh one
  if (S.game) enterGame(); else startNew();

  // ---------- test hooks (smoke robot, screenshots) ----------
  function demo(answer, guesses, typed) {
    stopShow(); closeEnd(); ["helpBack", "setBack", "askBack"].forEach((id) => { $(id).hidden = true; });
    S.seenHelp = true; S.len = answer.length;
    S.game = { len: answer.length, mode: S.mode, answer, guesses: guesses.slice(), typed: typed || "", done: false, won: false };
    enterGame();
  }
  window.__hive = {
    score, hardProblem: (w, guesses, answer) => hardProblem(w, { guesses, answer }),
    state: () => JSON.parse(JSON.stringify(S)),
    demoMid() { demo("bloom", ["house", "cloud", "moody"], "blo"); },
    // the middle cells typed, then a tap on the first (empty) cell: the typing spot's highlight
    demoPick() { demo("bloom", ["house", "cloud"], " loo"); pickCell(0); },
    async demoWin() { demo("honey", ["house", "money"], "hone"); typeKey("y"); await submit(); return 1; },
    async demoLose() { demo("plant", ["house", "money", "chair", "brick", "sleep"], "dwarf"); await submit(); return 1; },
  };
})();
