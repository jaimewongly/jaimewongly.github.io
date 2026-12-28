/* Jazz Jam: a calm rhythm game in the museum's Jazz Lounge. Lion plays the double bass; the notes slide down his four
 * strings to the rings by his paw. Tap the string as its note reaches the ring, hold the long ones. A missed note still
 * plays, only softer, and nothing ever stops the song. Each song gives one to three stars for timing, and a gold record
 * for a Perfect take (every note played, every hold held). Then the curtain call: every friend takes a spotlight.
 *
 * Saves in localStorage "jazz-jam-v1": { diff, best: { songId: { easy, hard } }, perfect: { songId: { easy, hard } },
 * played: { songId: true }, help, offset (ms), sound }. A damaged save is ignored. */
(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const S = window.JJ_SONGS, M = window.JJ_MUSIC, HI = window.HOUSE_ICONS;
  const INK = "#7a4e32", CREAM = "#fffaf3";
  const LANE_COL = ["#8fdc9a", "#8fc6f0", "#ff9fb2", "#ffd45e"];
  const LANE_DEEP = ["#5aa86a", "#4f8fb0", "#d0607a", "#d9a72a"];
  const KEY_LANE = { d: 0, f: 1, j: 2, k: 3, 1: 0, 2: 1, 3: 2, 4: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3 };
  const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- the save ----------
  const KEY = "jazz-jam-v1";
  let save = { diff: "easy", best: {}, perfect: {}, played: {}, help: false, offset: 0, sound: true };
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      if (raw.diff === "hard" || raw.diff === "easy") save.diff = raw.diff;
      ["best", "perfect", "played"].forEach((k) => { if (raw[k] && typeof raw[k] === "object" && !Array.isArray(raw[k])) save[k] = raw[k]; });
      save.help = !!raw.help; save.sound = raw.sound !== false;
      if (typeof raw.offset === "number" && isFinite(raw.offset)) save.offset = Math.max(-250, Math.min(250, raw.offset));
    }
  } catch (e) { /* a damaged save: start fresh */ }
  const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* full or private */ } };
  const bestOf = (id, d = save.diff) => { const b = save.best[id]; return b && typeof b === "object" ? (b[d] | 0) : 0; };
  const perfectOf = (id, d = save.diff) => { const p = save.perfect[id]; return !!(p && typeof p === "object" && p[d]); };
  const unlocked = (i) => i < 3 || !!save.played[S.SONGS[i - 1].id];
  M.set(save.sound);

  // ---------- small drawings ----------
  const star = (on, cls = "") => `<svg class="st ${cls}" viewBox="0 0 24 24" aria-hidden="true">${HI ? HI.svg(on ? "star" : "star-empty").replace(/^<svg[^>]*>|<\/svg>$/g, "") : ""}</svg>`;
  function record(col, gold, size = 44) {
    const lab = gold ? "#ffd45e" : col, disc = gold ? "#e0b04a" : "#3a2a26", groove = gold ? "#f6d784" : "#6a5048";
    return `<svg viewBox="-22 -22 44 44" width="${size}" height="${size}" aria-hidden="true"><circle r="20" fill="${disc}" stroke="${INK}" stroke-width="2.4"/>
      <circle r="15" fill="none" stroke="${groove}" stroke-width="1.2"/><circle r="11.5" fill="none" stroke="${groove}" stroke-width="1"/>
      <path d="M-12,-8 A14.5,14.5 0 0 1 -4,-13.8" fill="none" stroke="${gold ? "#fff3c4" : "#8a6c62"}" stroke-width="2" stroke-linecap="round"/>
      <circle r="7" fill="${lab}" stroke="${INK}" stroke-width="1.8"/><circle r="1.6" fill="${INK}"/></svg>`;
  }
  const SONG_COL = ["#ffd45e", "#ff9fb2", "#ffad5c", "#c7a6f0", "#8fc6f0", "#8fdc9a", "#ffd45e", "#ff7a6b", "#8fc6f0", "#ffad5c", "#7fd3c8", "#ff9fb2"];
  const LOCK = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${HI ? HI.svg("lock").replace(/^<svg[^>]*>|<\/svg>$/g, "") : ""}</svg>`;

  // ---------- the stage (the museum lounge's own drawing, baked) ----------
  const stageBox = $("stage");
  let stageReady = false;
  fetch("img/stage.svg?v=20261228a").then((r) => (r.ok ? r.text() : "")).then((t) => {
    if (!/^\s*<svg/.test(t)) return;
    stageBox.innerHTML = t;
    const svg = stageBox.querySelector("svg");
    svg.setAttribute("viewBox", "0 48 390 340"); svg.setAttribute("preserveAspectRatio", "xMidYMax slice");
    svg.setAttribute("aria-hidden", "true");
    stageReady = true; lightStage();
  }).catch(() => {});
  function lightStage() {
    if (!stageReady) return;
    const band = play ? play.song.band : view === "menu" ? ["lion", "pepper", "leelee", "luigi", "snowpig"] : [];
    stageBox.querySelectorAll(".jz-p").forEach((g) => g.classList.toggle("on", band.includes(g.dataset.who)));
    stageBox.querySelectorAll(".jz-cone").forEach((g) => g.classList.toggle("rest", !band.includes(g.dataset.c)));
    const name = stageBox.querySelector("#muJzName"); if (name) name.textContent = play ? play.song.name : "Jazz Jam";
  }
  function soloLight(who) { if (stageBox.dataset.solo !== (who || "")) { if (who) stageBox.dataset.solo = who; else delete stageBox.dataset.solo; } }
  function pluckStage() { const g = stageBox.querySelector('.jz-p[data-who="lion"]'); if (!g) return; g.classList.remove("pl"); void g.getBBox; requestAnimationFrame(() => g.classList.add("pl")); }

  // ---------- views ----------
  let view = "menu";
  function show(v) {
    view = v;
    $("menu").hidden = v !== "menu"; $("play").hidden = v !== "play";
    document.body.dataset.view = v;
    lightStage(); fit();
  }

  // ---------- the set list ----------
  function drawMenu() {
    $("diffEasy").setAttribute("aria-pressed", save.diff === "easy"); $("diffHard").setAttribute("aria-pressed", save.diff === "hard");
    $("diffNote").textContent = save.diff === "easy" ? "Easy: the strong beats. Any string counts." : "Hard: every note, on its own string.";
    const list = $("songs"); let h = "";
    S.SONGS.forEach((s, i) => {
      const open = unlocked(i), b = bestOf(s.id), p = perfectOf(s.id);
      const secs = Math.round(S.build(s).total);
      h += `<button class="song${open ? "" : " locked"}" data-i="${i}" ${open ? "" : 'aria-disabled="true"'} aria-label="${s.name}${open ? `, ${b} of 3 stars${p ? ", a Perfect take" : ""}` : ", locked"}">
        <span class="rec">${open ? record(SONG_COL[i], p) : `<span class="rec-lock">${LOCK}</span>`}</span>
        <span class="t"><b>${i + 1}. ${s.name}</b><small>${open ? s.blurb : "Play the song before to open it"}</small></span>
        <span class="r">${open ? `<span class="stars">${[0, 1, 2].map((k) => star(k < b)).join("")}</span><small>${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}</small>` : ""}</span></button>`;
    });
    list.innerHTML = h;
    const done = S.SONGS.filter((s) => bestOf(s.id)).length, gold = S.SONGS.filter((s) => perfectOf(s.id)).length;
    $("menuNote").textContent = done ? `${done} of ${S.SONGS.length} songs played on ${save.diff === "easy" ? "Easy" : "Hard"}${gold ? `, ${gold} Perfect take${gold === 1 ? "" : "s"}` : ""}.` : "Stars are for timing. Every song can be played as often as you like.";
  }
  $("songs").addEventListener("click", (e) => {
    const b = e.target.closest(".song"); if (!b) return;
    const i = +b.dataset.i;
    if (!unlocked(i)) { M.sfx.tap(); toast("Play the song before this one to open it."); return; }
    M.sfx.pick(60 + (i % 7) * 2);
    begin(i);
  });
  function setDiff(d) { if (save.diff === d) return; save.diff = d; store(); M.sfx.tap(); drawMenu(); }
  $("diffEasy").addEventListener("click", () => setDiff("easy"));
  $("diffHard").addEventListener("click", () => setDiff("hard"));

  // ---------- a song ----------
  let play = null;   // { i, song, plan, notes, diff, score..., state: "count"|"song"|"curtain"|"card" }
  const WIN = { easy: [0.07, 0.12, 0.17], hard: [0.055, 0.1, 0.15] };
  function begin(i, again) {
    const song = S.SONGS[i], plan = S.build(song), diff = save.diff;
    const notes = plan.bass.map((n) => Object.assign({}, n, { ts: n.t * plan.beat, te: (n.t + n.d) * plan.beat, play: diff === "hard" || n.easy, judged: null }));
    play = { i, song, plan, notes, diff, groove: 0.35, lastLane: 1, paw: 1, pawHit: -9, fx: [], state: "load", travel: Math.max(1.3, Math.min(2.2, 3.4 * plan.beat)), sections: plan.sections };
    hideCard(); show("play");
    $("songName").textContent = song.name;
    $("hintLine").textContent = i === 0 && !again ? "Tap a string as its note reaches the ring." : song.blurb[0].toUpperCase() + song.blurb.slice(1) + ".";
    lightStage(); soloLight(null);
    stageBox.style.setProperty("--beat", (plan.beat * (plan.bpb === 3 ? 1.5 : 2)).toFixed(3) + "s");
    $("tuning").hidden = false;
    const me = play;
    M.prepare(function go() {
      if (play !== me) return;
      // a sheet open (help, settings) or the page away: the band waits
      if (sheetOpen() || document.hidden) { setTimeout(go, 150); return; }
      // the sound may have been rebuilt meanwhile (the app came back): draw the band again first
      if (!M.start(plan, { chart: notes, lead: 0.7 })) { M.prepare(go); return; }
      $("tuning").hidden = true;
      play.state = "song";
      loop();
    });
  }
  function leave() {
    M.stop(); releaseAll(true); play = null; hideCard(); hideSkip(); soloLight(null); stageBox.classList.remove("show");
    show("menu"); drawMenu();
  }

  // ---------- pause (the button, or the page hiding) ----------
  // quiet: held for a sheet (help, settings); the song carries on by itself when the sheet closes
  let pausedAt = null, quietPause = false, resuming = false;
  function pause(auto, quiet) {
    if (!play || play.state !== "song") return;
    if (pausedAt != null) { if (!quiet && !resuming) { quietPause = false; if (!sheetOpen()) $("pauseBack").hidden = false; } return; }
    pausedAt = M.heard() || 0; releaseAll(true); M.stop();
    quietPause = !!quiet;
    if (!quiet) $("pauseBack").hidden = false;
    if (!auto) M.sfx.tap();
  }
  function resume() {
    if (!play || pausedAt == null || resuming) return;
    $("pauseBack").hidden = true; quietPause = false; resuming = true;
    const from = Math.max(0, pausedAt - 2 * play.plan.beat), me = play;
    M.prepare(function again() {
      resuming = false;
      if (play !== me || pausedAt == null) return;
      if (document.hidden) { $("pauseBack").hidden = false; return; }   // still paused, still at the same place
      if (!M.start(play.plan, { chart: play.notes, from, lead: 1.0 })) { resuming = true; M.prepare(again); return; }
      pausedAt = null;
    });
  }
  $("pauseBtn").addEventListener("click", () => pause(false));
  $("goOn").addEventListener("click", () => { M.sfx.tap(); resume(); });
  $("restart").addEventListener("click", () => { $("pauseBack").hidden = true; pausedAt = null; quietPause = false; M.sfx.tap(); begin(play.i, true); });
  $("toList").addEventListener("click", () => { $("pauseBack").hidden = true; pausedAt = null; quietPause = false; M.sfx.tap(); leave(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden) { pause(true); if (play && play.state === "curtain") skipShow(); } });
  window.addEventListener("pagehide", () => pause(true));
  window.addEventListener("blur", () => releaseAll(false));

  // ---------- the neck (canvas) ----------
  const cv = $("neck"), g = cv.getContext("2d");
  let W = 0, H = 0, DPR = 1;
  function fit() {
    const r = cv.getBoundingClientRect(); DPR = Math.min(3, window.devicePixelRatio || 1);
    W = Math.max(1, r.width); H = Math.max(1, r.height);
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    if (view === "play") draw();
  }
  window.addEventListener("resize", fit);
  const geo = () => {
    const pluckY = H - Math.min(78, Math.max(58, H * 0.17)), top = 4, bw = Math.min(W * 0.94, 560), tw = bw * 0.46;
    return { pluckY, top, bw, tw, cx: W / 2 };
  };
  const spacing = (G, y) => { const u = Math.max(0, Math.min(1.2, (y - G.top) / (G.pluckY - G.top))); return (G.tw + (G.bw - G.tw) * u) / 4.3; };
  const laneX = (G, lane, y) => G.cx + (lane - 1.5) * spacing(G, y);
  const K = 1.25;
  const yAt = (G, p) => (p >= 0 ? G.pluckY - (G.pluckY - G.top) * (p * (1 + K)) / (1 + K * p) : G.pluckY - (G.pluckY - G.top) * p * (1 + K));
  function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function draw() {
    g.setTransform(DPR, 0, 0, DPR, 0, 0);
    const G = geo(), now = play ? M.heard() : null;
    // the bass's body around the fingerboard: honey wood, one purfling line
    g.fillStyle = "#c98548"; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#e8ad74"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(G.cx - G.tw / 2 - 18, 0); g.lineTo(G.cx - G.bw / 2 - 18, H); g.moveTo(G.cx + G.tw / 2 + 18, 0); g.lineTo(G.cx + G.bw / 2 + 18, H); g.stroke();
    // the fingerboard: ebony, outlined, its rounded end just below the rings
    const endY = G.pluckY + 30, bl = G.cx - G.bw / 2 - 6, br = G.cx + G.bw / 2 + 6;
    g.beginPath(); g.moveTo(G.cx - G.tw / 2, -4); g.lineTo(G.cx + G.tw / 2, -4); g.lineTo(br, endY - 22);
    g.quadraticCurveTo(br, endY, br - 24, endY); g.lineTo(bl + 24, endY); g.quadraticCurveTo(bl, endY, bl, endY - 22); g.closePath();
    g.fillStyle = "#3a2a26"; g.fill(); g.strokeStyle = INK; g.lineWidth = 3; g.stroke();
    // the beat lines: thin across the board, a brass line at each bar
    if (play && now != null) {
      const cu = play.state === "curtain" && play.cur, b = cu ? cu.beat : play.plan.beat, bpb = cu ? 4 : play.plan.bpb, first = Math.ceil((now - 0.3) / b), last = Math.floor((now + play.travel) / b);
      for (let k = Math.max(0, first); k <= last; k++) {
        const p = (k * b - now) / play.travel, y = yAt(G, p); if (y < G.top || y > endY - 4) continue;
        const sp = spacing(G, y) * 2.15, bar = k % bpb === 0;
        g.strokeStyle = bar ? "#8a6a4a" : "#4e3a32"; g.lineWidth = bar ? 2.4 : 1.4;
        g.beginPath(); g.moveTo(G.cx - sp, y); g.lineTo(G.cx + sp, y); g.stroke();
      }
    }
    // the strings: thick low E to thin G, cream with a soft outline; the plucked one shimmers a moment
    for (let l = 0; l < 4; l++) {
      const w = 4.2 - l * 0.7, x0 = laneX(G, l, -4), x1 = laneX(G, l, endY);
      const ring = play && play.ringOn && play.ringOn[l] > performance.now();
      g.strokeStyle = INK; g.lineWidth = w + 2.2; g.beginPath(); g.moveTo(x0, -4); g.lineTo(x1, endY); g.stroke();
      g.strokeStyle = ring ? "#fff4c8" : "#f3e2c4"; g.lineWidth = w; g.beginPath(); g.moveTo(x0, -4);
      if (ring && !reduced()) { const n = 18; for (let i = 1; i <= n; i++) { const t = i / n, y = -4 + (endY + 4) * t; g.lineTo(x0 + (x1 - x0) * t + Math.sin(t * Math.PI) * Math.sin(performance.now() / 18 + t * 9) * 2.2, y); } }
      else g.lineTo(x1, endY);
      g.stroke();
    }
    // the rings at the pluck line
    for (let l = 0; l < 4; l++) {
      const x = laneX(G, l, G.pluckY), pressed = lanesDown[l], r = Math.min(24, spacing(G, G.pluckY) * 0.36);
      g.beginPath(); g.arc(x, G.pluckY, r, 0, Math.PI * 2); g.fillStyle = pressed ? LANE_COL[l] : "#2b1f1c"; g.fill();
      g.lineWidth = 4.5; g.strokeStyle = LANE_COL[l]; g.stroke();
      g.beginPath(); g.arc(x, G.pluckY, r + 2.6, 0, Math.PI * 2); g.lineWidth = 2; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(x, G.pluckY, r - 2.6, 0, Math.PI * 2); g.lineWidth = 1.5; g.stroke();
    }
    if (play && now != null && play.state !== "card") drawNotes(G, now, play.state === "curtain" ? play.showNotes || [] : play.notes);
    drawPaw(G);
    drawFx(G);
  }
  function noteR(G, y) { return Math.max(7, Math.min(21, spacing(G, y) * 0.3)); }
  function drawNotes(G, now, list) {
    const T = play.travel;
    // back to front: the far ones first
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i];
      if (n.ts - now > T + 0.05) continue;
      if ((n.hold ? n.te : n.ts) - now < -0.6) continue;
      if (n.judged && n.judged !== "miss" && !n.hold) continue;
      const pH = (n.ts - now) / T, l = n.lane, playable = n.play || n.auto;
      if (!playable) {   // Easy: the in-between notes play by themselves; a small dot shows them go by
        const y = yAt(G, pH); if (y > G.pluckY + 6 || y < G.top) continue;
        g.beginPath(); g.arc(laneX(G, l, y), y, noteR(G, y) * 0.28, 0, Math.PI * 2); g.fillStyle = "#6a5048"; g.fill();
        continue;
      }
      const alpha = n.judged === "miss" ? 0.4 : 1;
      g.globalAlpha = alpha;
      if (n.hold) {
        const holding = n.holding && !n.broke, headP = holding || (n.judged && n.judged !== "miss" && !n.broke) ? Math.max(0, pH) : pH;
        const pT = Math.min(1.02, (n.te - now) / T);
        if (pT > -0.2 && !(n.done && !n.broke)) {
          const y0 = Math.min(G.pluckY + 30, yAt(G, holding ? 0 : headP)), y1 = Math.max(G.top, yAt(G, pT));
          if (y0 > y1) {
            const w0 = noteR(G, y0) * 0.55, w1 = noteR(G, y1) * 0.55, x0 = laneX(G, l, y0), x1 = laneX(G, l, y1);
            g.beginPath(); g.moveTo(x0 - w0, y0); g.lineTo(x1 - w1, y1); g.arc(x1, y1, w1, Math.PI, 0); g.lineTo(x0 + w0, y0); g.closePath();
            g.fillStyle = n.broke ? "#8a6c62" : LANE_COL[l]; g.fill(); g.strokeStyle = INK; g.lineWidth = 2.4; g.stroke();
          }
        }
        if (holding) {   // the head sits in its ring while held
          const x = laneX(G, l, G.pluckY), r = noteR(G, G.pluckY);
          g.beginPath(); g.arc(x, G.pluckY, r, 0, Math.PI * 2); g.fillStyle = CREAM; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
          g.beginPath(); g.arc(x, G.pluckY, r * 0.52, 0, Math.PI * 2); g.fillStyle = LANE_COL[l]; g.fill(); g.lineWidth = 1.8; g.stroke();
          g.beginPath(); g.arc(x, G.pluckY, r * 0.16, 0, Math.PI * 2); g.fillStyle = INK; g.fill();
        }
        if (holding || (n.judged && n.judged !== "miss")) { g.globalAlpha = 1; continue; }
      }
      const y = yAt(G, pH); if (y < G.top - 10) { g.globalAlpha = 1; continue; }
      const x = laneX(G, l, y), r = noteR(G, y) * (n.light ? 0.86 : 1);
      g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = CREAM; g.fill(); g.lineWidth = 3; g.strokeStyle = INK; g.stroke();
      g.beginPath(); g.arc(x, y, r * 0.52, 0, Math.PI * 2); g.fillStyle = LANE_COL[l]; g.fill(); g.lineWidth = 1.8; g.stroke();
      if (n.hold) { g.beginPath(); g.arc(x, y, r * 0.16, 0, Math.PI * 2); g.fillStyle = INK; g.fill(); }
      g.globalAlpha = 1;
    }
  }
  function drawPaw(G) {
    if (!play) return;
    const target = laneX(G, play.lastLane, G.pluckY);
    play.paw += (target - play.paw) * 0.3;
    if (Math.abs(play.paw - target) < 0.5) play.paw = target;
    const since = performance.now() - play.pawHit, dip = since < 140 && !reduced() ? Math.sin((since / 140) * Math.PI) * 7 : 0;
    const x = play.paw, y = G.pluckY + 44 + dip;
    // the arm from below the screen, then the paw
    g.lineCap = "round";
    g.strokeStyle = INK; g.lineWidth = 34; g.beginPath(); g.moveTo(x + 44, H + 30); g.lineTo(x + 6, y + 6); g.stroke();
    g.strokeStyle = "#ffcf7a"; g.lineWidth = 27; g.beginPath(); g.moveTo(x + 44, H + 30); g.lineTo(x + 6, y + 6); g.stroke();
    g.beginPath(); g.ellipse(x, y, 25, 19, -0.2, 0, Math.PI * 2); g.fillStyle = "#ffcf7a"; g.fill(); g.lineWidth = 3.2; g.strokeStyle = INK; g.stroke();
    g.lineWidth = 2.4; g.beginPath(); g.moveTo(x - 11, y - 15); g.quadraticCurveTo(x - 7, y - 9, x - 10, y - 3); g.moveTo(x - 1, y - 18); g.quadraticCurveTo(x + 3, y - 12, x, y - 6); g.moveTo(x + 9, y - 16); g.quadraticCurveTo(x + 13, y - 10, x + 10, y - 4); g.stroke();
    g.beginPath(); g.ellipse(x - 2, y + 5, 7, 5, 0, 0, Math.PI * 2); g.fillStyle = "#ff9fb2"; g.fill(); g.lineWidth = 1.8; g.stroke();
    g.lineCap = "butt";
  }
  const WORD = { perfect: "perfect", nice: "nice", good: "good", held: "held" };
  function drawFx(G) {
    const t = performance.now();
    play && (play.fx = play.fx.filter((f) => t - f.at < f.life));
    if (!play) return;
    play.fx.forEach((f) => {
      const k = (t - f.at) / f.life, x = laneX(G, f.lane, G.pluckY), r0 = Math.min(24, spacing(G, G.pluckY) * 0.36);
      if (f.kind === "burst" && !reduced()) {
        for (let i = 0; i < 8; i++) {
          const a = i * Math.PI / 4 + 0.39, d0 = r0 + 6 + k * 8, d1 = d0 + 7 - k * 4;
          g.strokeStyle = INK; g.lineWidth = 6; g.lineCap = "round"; g.globalAlpha = 1 - k;
          g.beginPath(); g.moveTo(x + Math.cos(a) * d0, G.pluckY + Math.sin(a) * d0); g.lineTo(x + Math.cos(a) * d1, G.pluckY + Math.sin(a) * d1); g.stroke();
          g.strokeStyle = f.col; g.lineWidth = 2.8; g.stroke(); g.lineCap = "butt";
        }
        g.globalAlpha = 1;
      }
      if (f.kind === "word") {
        const yy = G.pluckY - r0 - 26 - (reduced() ? 0 : k * 10), w = f.text.length * 8.4 + 22;
        const cx = Math.max(w / 2 + 4, Math.min(W - w / 2 - 4, x));
        g.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : 1;
        rr(cx - w / 2, yy - 12, w, 24, 12); g.fillStyle = INK; g.fill();
        rr(cx - w / 2, yy - 14, w, 24, 12); g.fillStyle = f.text === "perfect" ? "#ffe08a" : CREAM; g.fill(); g.lineWidth = 2.2; g.strokeStyle = INK; g.stroke();
        g.fillStyle = INK; g.font = "600 14.5px Fredoka, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(f.text, cx, yy - 1.5);
        g.globalAlpha = 1;
      }
    });
  }

  // ---------- playing: taps, holds, misses ----------
  const lanesDown = [false, false, false, false];
  const pointers = new Map();   // pointerId -> lane
  const offset = () => save.offset / 1000;
  function laneFromX(x) { const G = geo(); let best = 0, d = 1e9; for (let l = 0; l < 4; l++) { const dd = Math.abs(laneX(G, l, G.pluckY) - x); if (dd < d) { d = dd; best = l; } } return best; }
  function press(lane, perf) {
    lanesDown[lane] = true;
    if (!play || play.state !== "song" || pausedAt != null) return;
    const now = M.heard(perf); if (now == null) return;
    const t = now - offset(), win = WIN[play.diff], easy = play.diff === "easy";
    let best = null, bd = 1e9;
    for (const n of play.notes) {
      if (!n.play || n.judged) continue;
      if (n.ts - t > win[2]) break;
      const d = Math.abs(n.ts - t);
      if (d <= win[2] && (easy || n.lane === lane) && d < bd) { best = n; bd = d; }
    }
    if (!best) return;
    const grade = bd <= win[0] ? "perfect" : bd <= win[1] ? "nice" : "good";
    best.judged = grade; best.lag = t - best.ts;
    M.hit(best);
    M.buzz("light");
    if (best.hold) { best.holding = lane; }
    play.groove = Math.min(1, play.groove + (grade === "perfect" ? 0.05 : grade === "nice" ? 0.03 : 0.012));
    play.lastLane = best.lane; play.pawHit = performance.now();
    play.ringOn = play.ringOn || [0, 0, 0, 0]; play.ringOn[best.lane] = performance.now() + 260;
    play.fx.push({ kind: "burst", lane: best.lane, at: performance.now(), life: 320, col: grade === "perfect" ? "#ffe08a" : LANE_COL[best.lane] });
    play.fx = play.fx.filter((f) => f.kind !== "word");
    play.fx.push({ kind: "word", lane: best.lane, text: WORD[grade], at: performance.now(), life: 620 });
    pluckStage();
  }
  function release(lane, perf) {
    lanesDown[lane] = [...pointers.values()].includes(lane) || keysDown.has(lane);
    if (lanesDown[lane] || !play) return;
    const now = M.heard(perf); if (now == null) return;
    const t = now - offset();
    play.notes.forEach((n) => {
      if (n.hold && n.holding === lane && !n.done) {
        n.holding = false;
        if (t < n.te - 0.16) { n.broke = true; M.fade(n); }
        else holdDone(n);
      }
    });
  }
  function holdDone(n) { n.done = true; n.holding = false; play.groove = Math.min(1, play.groove + 0.03); play.fx.push({ kind: "burst", lane: n.lane, at: performance.now(), life: 300, col: "#ffe08a" }); }
  function releaseAll(kind) {
    pointers.clear(); keysDown.clear();
    for (let l = 0; l < 4; l++) lanesDown[l] = false;
    if (!play) return;
    // leaving the page (or a lost finger) never spoils a hold: it counts as held
    play.notes.forEach((n) => { if (n.hold && n.holding !== false && n.holding != null && !n.done) holdDone(n); });
  }
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    if (play && play.state === "curtain") return;
    const r = cv.getBoundingClientRect(), lane = laneFromX(e.clientX - r.left);
    // a fresh first finger means any older hold is stale
    if (e.isPrimary && pointers.size && e.pointerType !== "mouse") { [...pointers.keys()].forEach((id) => { const l = pointers.get(id); pointers.delete(id); release(l); }); }
    pointers.set(e.pointerId, lane);
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* fine */ }
    press(lane, e.timeStamp);
  });
  const up = (e) => { if (!pointers.has(e.pointerId)) return; const l = pointers.get(e.pointerId); pointers.delete(e.pointerId); release(l, e.timeStamp); };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("lostpointercapture", up);
  document.addEventListener("touchend", (e) => { if (e.touches.length === 0 && pointers.size) setTimeout(() => { if (pointers.size) { [...pointers.keys()].forEach((id) => { const l = pointers.get(id); pointers.delete(id); release(l); }); } }, 0); });
  document.addEventListener("touchcancel", (e) => { if (e.touches.length === 0) releaseAll(true); });
  const keysDown = new Set();
  document.addEventListener("keydown", (e) => {
    if (sheetOpen()) return;
    if (view !== "play" || !play) return;
    if (play.state === "curtain") return;   // the skip handler has these
    if (e.key === "Escape" || e.key === "p" || e.key === " ") { if (play.state === "song") { e.preventDefault(); pausedAt == null ? pause(false) : resume(); } return; }
    const lane = KEY_LANE[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (lane == null || e.repeat) return;
    e.preventDefault(); keysDown.add(lane); press(lane, e.timeStamp);
  });
  document.addEventListener("keyup", (e) => { const lane = KEY_LANE[e.key.length === 1 ? e.key.toLowerCase() : e.key]; if (lane == null || !keysDown.has(lane)) return; keysDown.delete(lane); release(lane, e.timeStamp); });

  // ---------- the frame loop ----------
  let raf = 0;
  function loop() { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    if (!play) return;
    const now = M.heard();
    if (play.state === "song" && now != null && pausedAt == null) {
      const t = now - offset(), win = WIN[play.diff];
      for (const n of play.notes) {
        if (n.ts - t > 0.5) break;
        if (n.play && !n.judged && t > n.ts + win[2]) { n.judged = "miss"; play.groove = Math.max(0, play.groove - 0.07); }
        if (n.hold && n.holding !== false && n.holding != null && !n.done && !n.broke && t >= n.te - 0.16) holdDone(n);
      }
      // the lead's spotlight, the groove's warm lights, the progress
      let sec = null; for (const s of play.sections) { if (s.t * play.plan.beat <= now) sec = s; else break; }
      soloLight(sec && sec.lead ? (sec.lead === "sax" ? "luigi" : "snowpig") : null);
      stageBox.style.setProperty("--groove", play.groove.toFixed(3));
      $("groove").dataset.n = Math.round(play.groove * 5);
      $("progFill").style.width = Math.max(0, Math.min(100, (now / play.plan.total) * 100)).toFixed(1) + "%";
      if (now > play.plan.total - 0.1 + Math.max(0, offset())) { finish(); return; }
    }
    if (play.state === "curtain") showFrame();
    draw();
    raf = requestAnimationFrame(frame);
  }

  // ---------- the end of a song: the result, then the curtain call ----------
  function result() {
    const ns = play.notes.filter((n) => n.play);
    let got = 0, max = 0, missed = 0, broke = 0;
    ns.forEach((n) => {
      max += 1; got += n.judged === "perfect" ? 1 : n.judged === "nice" ? 0.8 : n.judged === "good" ? 0.55 : 0;
      if (n.judged === "miss" || !n.judged) missed++;
      if (n.hold) { max += 0.5; if (n.done && !n.broke) got += 0.5; else if (n.judged !== "miss") broke++; }
    });
    const pct = max ? got / max : 1;
    const lags = ns.filter((n) => typeof n.lag === "number").map((n) => n.lag), lag = lags.length ? lags.reduce((a, b) => a + b, 0) / lags.length : 0;
    return { pct, stars: pct >= 0.92 ? 3 : pct >= 0.72 ? 2 : 1, perfect: missed === 0 && broke === 0 && ns.length > 0, missed, broke, lag };
  }
  function finish(forced) {
    play.notes.forEach((n) => { if (n.hold && n.holding !== false && n.holding != null && !n.done && !n.broke) holdDone(n); });
    const res = forced || result(), s = play.song, d = play.diff;
    play.res = res;
    const b = save.best[s.id] && typeof save.best[s.id] === "object" ? save.best[s.id] : {};
    const newBest = res.stars > (b[d] | 0); b[d] = Math.max(b[d] | 0, res.stars); save.best[s.id] = b;
    const p = save.perfect[s.id] && typeof save.perfect[s.id] === "object" ? save.perfect[s.id] : {};
    res.newPerfect = res.perfect && !p[d]; if (res.perfect) p[d] = true; save.perfect[s.id] = p;
    const firstTime = !save.played[s.id]; save.played[s.id] = true; store();
    res.opened = firstTime && play.i + 1 < S.SONGS.length && play.i + 1 >= 3 ? S.SONGS[play.i + 1].name : null;
    res.newBest = newBest;
    releaseAll(false);
    startShow();
  }

  // the curtain call: Pepper, Leelee, Luigi, Snowball and Lion each take a bar in the spotlight, then the last chord
  let show_ = null;
  function startShow() {
    const cur = S.curtain(play.song);
    play.state = "curtain"; play.cur = cur;
    const notes = [];   // Lion's notes in the curtain call slide down the strings and pluck themselves
    cur.events.filter((e) => e.k === "bass").forEach((e) => notes.push(Object.assign({ t: e.t, d: e.d, m: e.m, lane: S.laneOf(Math.min(55, e.m)), ts: e.t * cur.beat, te: (e.t + e.d) * cur.beat, play: false, auto: true, judged: null, hold: false })));
    play.showNotes = notes;
    show_ = { at: performance.now(), skipOk: performance.now() + 1200, spot: -1, done: false, buzzed: {} };
    M.prepare(function go() { if (play && play.state === "curtain" && show_ && !show_.done && !M.curtain(cur, 0.35)) M.prepare(go); });
    stageBox.classList.add("show");
    $("hintLine").textContent = "The curtain call.";
    setTimeout(() => { if (show_ && !show_.done) showSkip(); }, 1200);
  }
  function showFrame() {
    const cur = play.cur, now = M.heard();
    if (now == null) return;
    const b = now / cur.beat;
    let k = -1; cur.spots.forEach((s, i) => { if (s.t <= b) k = i; });
    if (k !== show_.spot && k >= 0) {
      show_.spot = k; const who = cur.spots[k].who;
      soloLight(who === "all" ? "all" : who);
      if (who === "all") { M.buzz("heavy"); M.buzz("medium", 0.35); }
      else if (k % 2 === 0) M.buzz("light");
    }
    // Lion's notes pluck themselves as they reach the rings
    play.showNotes.forEach((n) => { if (!n.judged && now >= n.ts) { n.judged = "auto"; play.lastLane = n.lane; play.pawHit = performance.now(); play.ringOn = play.ringOn || [0, 0, 0, 0]; play.ringOn[n.lane] = performance.now() + 200; play.fx.push({ kind: "burst", lane: n.lane, at: performance.now(), life: 300, col: LANE_COL[n.lane] }); if (cur.spots[show_.spot] && cur.spots[show_.spot].who === "lion") pluckStage(); } });
    $("progFill").style.width = "100%";
    stageBox.style.setProperty("--groove", "1");
    if (b >= cur.end) endShow();
  }
  function endShow() {
    if (!show_ || show_.done) return;
    show_.done = true; hideSkip(); stageBox.classList.remove("show"); soloLight(null);
    play.state = "card"; showCard();
  }
  let cardAt = 0;
  function skipShow() { if (!show_ || show_.done) return; M.stop(); endShow(); }
  // the click that follows a skipping tap, and any click in the card's first moment, lands on nothing
  document.addEventListener("click", (e) => { if (performance.now() - cardAt < 450 && e.target.closest && e.target.closest("#card")) { e.stopPropagation(); e.preventDefault(); } }, true);
  function showSkip() { $("skipNote").hidden = false; }
  function hideSkip() { $("skipNote").hidden = true; }
  // a tap or Enter, Space or Escape skips the show (after the 1.2 s grace)
  function trySkip(e) {
    if (!play || play.state !== "curtain" || !show_ || show_.done) return;
    if (performance.now() < show_.skipOk) return;
    if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return;
    e.preventDefault(); skipShow();
  }
  document.addEventListener("pointerdown", trySkip, true);
  document.addEventListener("keydown", trySkip, true);

  // the card, over the middle of the neck
  function showCard() {
    const r = play.res, s = play.song;
    $("cardTitle").textContent = s.name;
    $("cardStars").innerHTML = [0, 1, 2].map((k) => star(k < r.stars, "land")).join("");
    [...$("cardStars").children].forEach((el, k) => { el.style.animationDelay = (0.15 + k * 0.32) + "s"; el.classList.toggle("off", k >= r.stars); });
    const bits = [];
    if (r.missed) bits.push(`${r.missed} note${r.missed === 1 ? "" : "s"} played soft`);
    if (r.broke) bits.push(`${r.broke} long note${r.broke === 1 ? "" : "s"} let go early`);
    $("cardLine").textContent = `Timing ${Math.round(r.pct * 100)}%. ` + (bits.length ? bits.join(", ") + "." : "Every note played.");
    cardAt = performance.now();
    $("cardGold").hidden = !r.perfect;
    $("cardGoldArt").innerHTML = record("#ffd45e", true, 56);
    $("cardGoldText").textContent = r.newPerfect ? "A Perfect take! A gold record for this song." : "A Perfect take.";
    $("cardNew").hidden = !r.opened; $("cardNew").textContent = r.opened ? `${r.opened} is open now.` : "";
    const nextI = play.i + 1;
    $("nextBtn").hidden = !(nextI < S.SONGS.length && unlocked(nextI));
    $("card").hidden = false; $("admireBack").hidden = true;
    for (let k = 0; k < r.stars; k++) M.sfx.star(k, 0.15 + k * 0.32);
    if (r.perfect) M.sfx.perfect(0.15 + r.stars * 0.32 + 0.2); else M.sfx.done(0.15 + r.stars * 0.32 + 0.3);
    $("hintLine").textContent = r.perfect ? "A gold record goes on the song's sleeve." : Math.abs(r.lag || 0) > 0.045 ? `Your taps ran a little ${r.lag > 0 ? "late" : "early"}. Settings, Timing can allow for it.` : r.stars < 3 ? "Every play counts." : "Three stars. Lovely timing.";
  }
  function hideCard() { $("card").hidden = true; $("admireBack").hidden = true; $("hintLine").style.visibility = ""; }
  $("cardX").addEventListener("click", () => { M.sfx.tap(); $("card").hidden = true; $("admireBack").hidden = false; $("hintLine").style.visibility = "hidden"; });
  $("admireBack").addEventListener("click", () => { M.sfx.tap(); $("card").hidden = false; $("admireBack").hidden = true; $("hintLine").style.visibility = ""; });
  $("nextBtn").addEventListener("click", () => { M.sfx.tap(); begin(play.i + 1); });
  $("againBtn").addEventListener("click", () => { M.sfx.tap(); begin(play.i, true); });
  $("listBtn").addEventListener("click", () => { M.sfx.tap(); leave(); });

  // ---------- sheets: how to play, settings, timing ----------
  const sheets = ["helpBack", "setBack", "calBack", "pauseBack"];
  const sheetOpen = () => sheets.some((id) => !$(id).hidden);
  function openSheet(id) { $(id).hidden = false; const sh = $(id).querySelector(".sheet"); if (sh) sh.scrollTop = 0; }
  function closeSheet(id) {
    $(id).hidden = true; if (id === "helpBack" && !save.help) { save.help = true; store(); } if (id === "calBack") calStop();
    if (quietPause && !sheetOpen()) resume();
  }
  $("helpBtn").addEventListener("click", () => { M.sfx.tap(); if (play && play.state === "song") pause(true, true); openSheet("helpBack"); });
  // How to play closes on a tap anywhere
  $("helpBack").addEventListener("click", () => { closeSheet("helpBack"); });
  $("setBtn").addEventListener("click", () => { M.sfx.tap(); if (play && play.state === "song") pause(true, true); drawSettings(); openSheet("setBack"); });
  $("setBack").addEventListener("click", (e) => { if (e.target === $("setBack")) closeSheet("setBack"); });
  $("setX").addEventListener("click", () => { M.sfx.tap(); closeSheet("setBack"); });
  $("setOk").addEventListener("click", () => { M.sfx.tap(); closeSheet("setBack"); });
  $("soundRow").addEventListener("click", () => { save.sound = !save.sound; M.set(save.sound); store(); drawSettings(); M.sfx.tap(); });
  $("setHelp").addEventListener("click", () => { M.sfx.tap(); openSheet("helpBack"); closeSheet("setBack"); });
  $("timingRow").addEventListener("click", () => { M.sfx.tap(); openCal(); closeSheet("setBack"); });
  document.addEventListener("keydown", (e) => { if (!$("pauseBack").hidden && (e.key === " " || e.key === "Enter") && e.target === document.body) { e.preventDefault(); resume(); return; } if (e.key !== "Escape") return; for (const id of sheets) if (!$(id).hidden) { if (id === "pauseBack") resume(); else closeSheet(id); e.preventDefault(); return; } });
  function drawSettings() {
    $("soundRow").setAttribute("aria-checked", save.sound);
    $("timingVal").textContent = save.offset === 0 ? "as it is" : `${Math.abs(save.offset)} ms ${save.offset > 0 ? "later" : "earlier"}`;
  }

  // the timing check: eight clicks; tap along with each; the average lag becomes the offset
  let cal = null;
  function openCal() { openSheet("calBack"); calShow(); }
  function calShow(msg) {
    $("calVal").textContent = save.offset === 0 ? "0 ms" : `${save.offset > 0 ? "+" : "-"}${Math.abs(save.offset)} ms`;
    $("calMsg").textContent = msg || "Press Start, then tap the big button with each click. Four clicks to listen, then eight to tap along.";
  }
  function calStop() { if (cal) { clearTimeout(cal.timer); cal = null; } $("calPad").classList.remove("live"); }
  $("calStart").addEventListener("click", () => {
    calStop();
    if (!M.on) { calShow("Turn Sound on in Settings first: the check plays clicks to tap along with."); return; }
    M.prepare(() => {
      if ($("calBack").hidden) return;
      const c = M.ensure(); if (!c) return;
      const beat = 0.6;
      cal = { t0: c.currentTime + 0.01 + 0.5, beat, taps: [] };   // the audio clock's time of the first click
      for (let i = 0; i < 12; i++) M.sfx.click(0.5 + i * beat, i % 4 === 0);
      $("calPad").classList.add("live");
      calShow("Listen to four... then tap along with the next eight.");
      cal.timer = setTimeout(() => {
        if (!cal) return;
        const lags = cal.taps.filter((x) => x.i >= 4).map((x) => x.lag).sort((a, b) => a - b);
        calStop();
        if (lags.length < 4) { calShow("Not enough taps heard. Try once more."); return; }
        const mid = lags[Math.floor(lags.length / 2)];
        save.offset = Math.max(-250, Math.min(250, Math.round(mid * 1000 / 5) * 5)); store();
        calShow(save.offset === 0 ? "Right on time. Saved." : `You tap ${Math.abs(save.offset)} ms ${save.offset > 0 ? "late" : "early"}. The game will allow for it. Saved.`);
      }, (0.5 + 12 * beat + 0.6) * 1000);
    });
  });
  $("calPad").addEventListener("pointerdown", (e) => {
    e.preventDefault(); $("calPad").classList.remove("hit"); void $("calPad").offsetWidth; $("calPad").classList.add("hit");
    if (!cal) return;
    const t = M.heardCtx(e.timeStamp) - cal.t0, i = Math.round(t / cal.beat);
    if (i < 0 || i > 11) return;
    cal.taps.push({ i, lag: t - i * cal.beat });
    M.buzz("light");
  });
  $("calMinus").addEventListener("click", () => { save.offset = Math.max(-250, save.offset - 10); store(); M.sfx.tap(); calShow(); });
  $("calPlus").addEventListener("click", () => { save.offset = Math.min(250, save.offset + 10); store(); M.sfx.tap(); calShow(); });
  $("calReset").addEventListener("click", () => { save.offset = 0; store(); M.sfx.tap(); calShow(); });
  $("calX").addEventListener("click", () => { M.sfx.tap(); closeSheet("calBack"); });
  $("calOk").addEventListener("click", () => { M.sfx.tap(); closeSheet("calBack"); });
  $("calBack").addEventListener("click", (e) => { if (e.target === $("calBack")) closeSheet("calBack"); });

  // ---------- the help demo: a note slides down a string into its ring ----------
  function demoArt() {
    let s = `<svg viewBox="0 0 300 170" aria-hidden="true"><rect width="300" height="170" fill="#c98548"/><path d="M95,-4 H205 L262,150 Q262,166 246,166 H54 Q38,166 38,150 Z" fill="#3a2a26" stroke="${INK}" stroke-width="3"/>`;
    for (let l = 0; l < 4; l++) { const xt = 108 + l * 28, xb = 66 + l * 56; s += `<path d="M${xt},-4 L${xb},166" stroke="${INK}" stroke-width="${6 - l * 0.7}"/><path d="M${xt},-4 L${xb},166" stroke="#f3e2c4" stroke-width="${4 - l * 0.7}"/>`; }
    for (let l = 0; l < 4; l++) { const x = 66 + l * 56 - (66 + l * 56 - (108 + l * 28)) * (24 / 170); s += `<circle cx="${x}" cy="142" r="16" fill="#2b1f1c" stroke="${LANE_COL[l]}" stroke-width="4"/><circle cx="${x}" cy="142" r="18.4" fill="none" stroke="${INK}" stroke-width="1.6"/>`; }
    s += `<g class="demo-note"><circle r="14" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle r="7" fill="${LANE_COL[1]}" stroke="${INK}" stroke-width="1.6"/></g>`;
    s += `<g class="demo-hold"><path d="M-6,0 L-4,-60 A4,4 0 0 1 4,-60 L6,0 Z" fill="${LANE_COL[3]}" stroke="${INK}" stroke-width="2.2"/><circle r="12" fill="${CREAM}" stroke="${INK}" stroke-width="3"/><circle r="6" fill="${LANE_COL[3]}" stroke="${INK}" stroke-width="1.6"/></g>`;
    return s + "</svg>";
  }
  $("demo").innerHTML = demoArt();

  // ---------- small things ----------
  let toastT = 0;
  function toast(t) { const el = $("toast"); el.textContent = t; el.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 2200); }
  if (HI) { HI.hydrate && HI.hydrate(); }
  if (window.HOUSE_KIT && HOUSE_KIT.tapSound) HOUSE_KIT.tapSound(() => M.sfx.tap());
  M.onRevive = () => { /* a fresh sound context after the app was away: the bank is drawn again on the next song */ };
  // the plate's ornament: a little double bass
  $("plateOrn").innerHTML = `<svg viewBox="-20 -44 40 48" aria-hidden="true"><path d="M0,-2 C9,-2 14,-6 14,-13 C14,-19 9,-21 9,-25 C9,-28 12,-30 12,-34 C12,-38 7,-40 0,-40 C-7,-40 -12,-38 -12,-34 C-12,-30 -9,-28 -9,-25 C-9,-21 -14,-19 -14,-13 C-14,-6 -9,-2 0,-2 Z" fill="#c98548" stroke="${INK}" stroke-width="2.2"/><path d="M-2,-22 L-1.6,-44 H1.6 L2,-22 Z" fill="#5a3a2a" stroke="${INK}" stroke-width="1.6"/><path d="M-5,-19 H5" stroke="${INK}" stroke-width="2"/><path d="M0,-2 V3" stroke="${INK}" stroke-width="2.2"/></svg>`;

  // ---------- test hooks (the smoke robot and the play sheet) ----------
  window.JAZZ = {
    // jump straight to a song's curtain call with a result: JAZZ.demoWin("walking-home", 3, true)
    demoWin(id = "walking-home", stars = 3, perfect = true) {
      const i = Math.max(0, S.SONGS.findIndex((s) => s.id === id));
      closeSheet("helpBack");
      begin(i, true);
      const go = () => { if (!play || play.state !== "song") return setTimeout(go, 50); M.stop(); finish({ pct: stars === 3 ? 0.96 : stars === 2 ? 0.8 : 0.6, stars, perfect, missed: perfect ? 0 : 2, broke: 0 }); loop(); };
      go(); return 1;
    },
    // play a song with a robot finger (for pictures): JAZZ.autoplay("walking-home", 0.9)
    autoplay(id = "walking-home", skill = 1) {
      const i = Math.max(0, S.SONGS.findIndex((s) => s.id === id));
      closeSheet("helpBack"); begin(i, true);
      const bot = setInterval(() => {
        if (!play || play.state !== "song") return play && play.state === "curtain" ? clearInterval(bot) : 0;
        const now = M.heard(); if (now == null) return;
        play.notes.forEach((n) => {
          if (n.play && !n.judged && !n.bot && now >= n.ts - 0.01) { n.bot = true; if (Math.random() < skill) { press(n.lane); if (!n.hold) setTimeout(() => release(n.lane), 60); else setTimeout(() => release(n.lane), (n.te - n.ts) * 1000 - 80); } }
        });
      }, 8);
      return 1;
    },
    seek(sec) { if (!play) return; M.start(play.plan, { chart: play.notes, from: sec, lead: 0.1 }); },
    state: () => play && { state: play.state, now: M.heard(), groove: play.groove, word: play.fx.some((f) => f.kind === "word" && performance.now() - f.at < 250), solo: stageBox.dataset.solo || null },
  };

  // ---------- start ----------
  drawMenu(); show("menu");
  if (!save.help && !/[?&]nohelp/.test(location.search)) openSheet("helpBack");
  requestAnimationFrame(fit);
})();
