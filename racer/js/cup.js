// Toot Toot Rally: the Grand Prix. Pick a racer, then Grand Prix or Single Race. A cup is its tracks (track.cup) in
// order, raced with the same seven friends; every place earns points, a standings card comes between races, and after
// the last one a long, showy cup podium (tap to skip after a moment, never stuck). Trophies are kept for each racer.
// game.js hands over what it needs through window.__racer.cup (see "Grand Prix hooks" there).
window.CUP = (() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const R = () => window.__racer.cup;
  const POINTS = [15, 12, 10, 8, 6, 4, 2, 1];
  // the cups: a track says which it belongs to (track.cup; none means the Sunny Cup), so a new track joins its cup by itself
  const CUP_SIZE = 4;   // a full cup is 4 races (Jaime); one with fewer can still be raced with the tracks it has
  const CUPS = [{ id: "sunny", name: "Sunny Cup", n: 1 }, { id: "jolly", name: "Jolly Cup", n: 2, bg: "#ffc2cf" }];
  const cupTracks = (def) => R().tracks().filter((t) => (t.cup || 1) === def.n);
  const MEDAL = ["gold", "silver", "bronze"];
  const MEDAL_NAME = { gold: "gold", silver: "silver", bronze: "bronze" };
  const KIND = ["Cup champion! Shiny gold.", "Silver, and sparkling!", "Bronze, and a big smile!", "So close to the podium!",
    "Lovely driving all cup long.", "Every race a joy.", "The crowd loved the show.", "Style all the way round!"];
  const ME_LINE = [
    (n, c) => `You won the ${c}! A gold trophy for ${n}.`,
    (n, c) => `Second in the ${c}! A silver trophy for ${n}.`,
    (n, c) => `Third in the ${c}! A bronze trophy for ${n}.`,
    (n) => `Fourth overall, so close! ${n} drove beautifully.`,
    (n) => `Fifth overall. What a lovely cup, ${n}!`,
    (n) => `Sixth overall, and every race a joy, ${n}.`,
    (n) => `Seventh overall. The crowd cheered for ${n}!`,
    (n) => `Eighth overall, with style! Fancy another cup, ${n}?`,
  ];

  // ---------- trophies, kept on this device: { racerId: { cupId: { gold: n, silver: n, bronze: n } } } ----------
  const KEY = "cozy.racer.cups";
  let won = {};
  try { won = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { won = {}; }
  const saveWon = () => { try { localStorage.setItem(KEY, JSON.stringify(won)); } catch (e) { /* private mode */ } };
  const bestMedal = (id) => { const c = won[id]; if (!c) return null; for (const m of MEDAL) for (const k in c) if (c[k][m]) return m; return null; };
  const cupWon = (id, cid) => (won[id] && won[id][cid]) || {};

  // ---------- drawings (house brown outlines, bold fills, no emojis) ----------
  const MCOL = { gold: ["#ffd45e", "#f0a92c"], silver: ["#eef2f7", "#a9b4c6"], bronze: ["#f6ad73", "#c4703c"] };
  function trophy(m, cls) {
    const [c, d] = MCOL[m] || MCOL.gold;
    return `<svg class="${cls || ""}" viewBox="0 0 64 72" aria-hidden="true"><path d="M17 12c-9 0-12 5-11 11 1 7 8 12 15 12" fill="none" stroke="#7a4e32" stroke-width="7" stroke-linecap="round"/><path d="M17 12c-9 0-12 5-11 11 1 7 8 12 15 12" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M47 12c9 0 12 5 11 11-1 7-8 12-15 12" fill="none" stroke="#7a4e32" stroke-width="7" stroke-linecap="round"/><path d="M47 12c9 0 12 5 11 11-1 7-8 12-15 12" fill="none" stroke="${d}" stroke-width="3" stroke-linecap="round"/>` +
      `<path d="M14 6h36v14c0 12-8 20-18 20S14 32 14 20Z" fill="${c}" stroke="#7a4e32" stroke-width="3" stroke-linejoin="round"/><path d="M21 10v10c0 6 3 11 7 13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>` +
      `<rect x="27" y="39" width="10" height="11" fill="${d}" stroke="#7a4e32" stroke-width="3"/><rect x="18" y="49" width="28" height="9" rx="3" fill="${c}" stroke="#7a4e32" stroke-width="3"/><rect x="14" y="57" width="36" height="10" rx="3" fill="#c98a52" stroke="#7a4e32" stroke-width="3"/>` +
      `<path d="M32 13l2.4 4.8 5.3.8-3.8 3.7.9 5.2-4.8-2.5-4.7 2.5.9-5.2-3.8-3.7 5.3-.8Z" fill="#fffaf3" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
  }
  const FLAG = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M14 8v50" stroke="#7a4e32" stroke-width="5" stroke-linecap="round"/><path d="M16 10c10-5 18 5 30 0v26c-12 5-20-5-30 0Z" fill="#fffaf3" stroke="#7a4e32" stroke-width="3" stroke-linejoin="round"/>` +
    `<path d="M16 10c3.3-1.7 6.7-1.3 10 0v8.7c-3.3-1.3-6.7-1.7-10 0Z M36 10.7c3.3 1.1 6.7 1 10-.7v8.7c-3.3 1.7-6.7 1.8-10 .7Z M26 18.7c3.3 1.3 6.7 2.7 10 1.3v8.7c-3.3 1.4-6.7 0-10-1.3Z M16 27.3c3.3-1.7 6.7-1.3 10 0V36c-3.3-1.3-6.7-1.7-10 0Z M36 28.7c3.3 1.1 6.7 1 10-.7V36c-3.3 1.7-6.7 1.8-10 .7Z" fill="#3a2f35"/></svg>`;
  const ARROW = { up: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5 14 11H2Z" fill="#45b85a" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    down: `<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13.5 2 5h12Z" fill="#ff8a6b" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
    same: `<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="6.5" width="10" height="3.4" rx="1.7" fill="#e4d6c4" stroke="#7a4e32" stroke-width="1.4"/></svg>` };

  // ---------- the cup itself ----------
  let cup = null;   // { def, tracks, race, rivals: [ids], pts: {id: n}, last: {id: place in the last race}, names: {id: name}, me }
  const active = () => !!cup;
  function start(def) {
    const r = R(), me = r.pick(), pool = r.friends().filter((f) => f.id !== me).map((f) => f.id);
    for (let i = pool.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pool[i], pool[j]] = [pool[j], pool[i]]; }
    const ids = [me].concat(pool.slice(0, 7)), pts = {}, names = {};
    ids.forEach((id) => { pts[id] = 0; names[id] = (r.friends().find((f) => f.id === id) || {}).name || id; });
    cup = { def, tracks: cupTracks(def), race: 0, rivals: pool.slice(0, 7), pts, last: {}, names, me, prev: null };
    r.race(cup.tracks[0].id);
  }
  // the order of the cup table: most points first; a tie goes to whoever did better in the last race
  const table = () => Object.keys(cup.pts).sort((a, b) => (cup.pts[b] - cup.pts[a]) || ((cup.last[a] ?? 9) - (cup.last[b] ?? 9)));
  // game.js asks for the seven rivals each race: the first race in a shuffled grid, then the friends lowest in the table
  // start nearest the front (the quick end of the grid), so the cup stays close and friendly
  function rivals(me, friends) {
    if (!cup || me.id !== cup.me) return null;
    let ids = cup.rivals.slice();
    if (cup.race > 0) { const t = table(); ids.sort((a, b) => t.indexOf(b) - t.indexOf(a)); }
    return ids.map((id) => friends.find((f) => f.id === id)).filter(Boolean);
  }
  function raceDone(order) {
    if (!cup) return;
    cup.prev = table();
    const add = {};
    order.forEach((k, i) => { add[k.id] = POINTS[i] || 0; cup.pts[k.id] = (cup.pts[k.id] || 0) + add[k.id]; cup.last[k.id] = i; });
    cup.add = add; cup.race++;
    if (cup.race >= cup.tracks.length) podium(); else standings();
  }

  // ---------- the standings card between races ----------
  let stTimers = [];
  function standings() {
    const r = R(), t = table(), prev = cup.prev, done = cup.tracks[cup.race - 1], next = cup.tracks[cup.race];
    $("stTitle").textContent = `${cup.def.name} standings`;
    $("stSub").textContent = `After race ${cup.race} of ${cup.tracks.length}, ${done.name}`;
    $("stNext").textContent = `Next: ${next.name}`;
    const list = $("stList");
    list.innerHTML = t.map((id) => `<div class="st-row${id === cup.me ? " me" : ""}" data-id="${id}"><b class="pos"></b><span class="mini">${r.face(id)}</span>` +
      `<span class="nm">${cup.names[id]}${id === cup.me ? " (you)" : ""}</span><span class="gain">+${cup.add[id] || 0}</span><span class="pts">0</span><span class="mv"></span></div>`).join("");
    r.show("standings");
    window.MUSIC && MUSIC.menu();
    stTimers.forEach(clearTimeout); stTimers = [];
    const rows = [...list.children], byId = {}; rows.forEach((el) => { byId[el.dataset.id] = el; });
    const before = cup.race === 1 ? cup.prev.slice().sort((a, b) => cup.names[a].localeCompare(cup.names[b])) : prev;   // race 1: nobody had points yet
    const oldPts = (id) => cup.pts[id] - (cup.add[id] || 0);
    // first the table as it was, then everyone slides to their new place while the points count up
    place(rows.map((el) => el.dataset.id), before, byId, true);
    rows.forEach((el) => { el.querySelector(".pts").textContent = oldPts(el.dataset.id); el.querySelector(".pos").textContent = before.indexOf(el.dataset.id) + 1; });
    list.classList.remove("go"); void list.offsetWidth;
    stTimers.push(setTimeout(() => {
      list.classList.add("go");
      place(rows.map((el) => el.dataset.id), t, byId, false);
      rows.forEach((el) => {
        const id = el.dataset.id, now = t.indexOf(id), was = prev.indexOf(id);
        el.querySelector(".pos").textContent = now + 1;
        countUp(el.querySelector(".pts"), oldPts(id), cup.pts[id]);
        const mv = el.querySelector(".mv");
        if (cup.race > 1) {
          const d = was - now;
          mv.innerHTML = (d > 0 ? ARROW.up : d < 0 ? ARROW.down : ARROW.same) + (d ? `<i>${Math.abs(d)}</i>` : "");
          mv.className = "mv " + (d > 0 ? "up" : d < 0 ? "down" : "same");
        }
      });
      if (window.SND) SND.lap();
    }, 650));
  }
  // where each row sits: two columns of four (one column on a narrow screen), sliding into place
  function place(ids, order, byId, instant) {
    const list = $("stList"), cols = list.clientWidth < 440 ? 1 : 2, per = Math.ceil(order.length / cols);
    const rh = parseFloat(getComputedStyle(list).getPropertyValue("--rh")) || 34;
    list.style.height = per * rh + "px";
    ids.forEach((id) => {
      const i = order.indexOf(id), c = Math.floor(i / per), el = byId[id];
      el.style.transition = instant ? "none" : "";
      el.style.width = `calc(${100 / cols}% - ${cols > 1 ? 6 : 0}px)`;
      el.style.transform = `translate(calc(${c * 100}% + ${c * 12}px), ${(i % per) * rh}px)`;
    });
  }
  function countUp(el, a, b) {
    const t0 = performance.now(), dur = 700;
    const tick = () => { const p = Math.min(1, (performance.now() - t0) / dur); el.textContent = Math.round(a + (b - a) * p); if (p < 1) requestAnimationFrame(tick); };
    if (b > a) requestAnimationFrame(tick); else el.textContent = b;
  }
  $("stNext").addEventListener("click", () => { if (cup) R().race(cup.tracks[cup.race].id); });
  $("stQuit").addEventListener("click", () => askQuit("standings"));

  // ---------- leaving mid-cup (always asks first) ----------
  let quitBack = null;
  function askQuit(back) {
    quitBack = back; $("qtTitle").textContent = `Leave the ${cup ? cup.def.name : "cup"}?`;
    R().show("quitCard"); $("qtStay").focus();
  }
  $("qtStay").addEventListener("click", () => R().show(quitBack || "pauseCard"));
  $("qtLeave").addEventListener("click", () => { cup = null; stTimers.forEach(clearTimeout); R().toMenu(); });

  // ---------- the cup podium: a long, showy finish ----------
  // 0.4 s third rises, 1.4 s second, 2.5 s first, 3.4 s the trophy lands with a burst of confetti, then a kind line for
  // every place from eighth up to first, then your own line and the buttons. A tap after 1.2 s jumps to the end.
  const SKIP_AT = 1.2;
  let show = null;
  function podium() {
    const r = R(), t = table(), meAt = t.indexOf(cup.me), def = cup.def;
    // the trophy for you (top three), kept for this racer
    if (meAt < 3) {
      const m = MEDAL[meAt], c = (won[cup.me] = won[cup.me] || {}), w = (c[def.id] = c[def.id] || {});
      w[m] = (w[m] || 0) + 1; saveWon();
    }
    $("csTitle").textContent = def.name;
    $("csTrophy").innerHTML = trophy("gold", "big");
    $("csPodium").innerHTML = [1, 0, 2].map((i) => { const id = t[i]; return `<div class="cs-step p${i + 1}${id === cup.me ? " me" : ""}">` +
      `<div class="cs-face">${r.face(id)}</div><div class="cs-medal">${trophy(MEDAL[i])}</div><div class="cs-blk"><b>${r.ORD[i]}</b><em>${cup.names[id]}</em></div></div>`; }).join("");
    $("csList").innerHTML = t.map((id, i) => `<li class="${id === cup.me ? "me" : ""}" data-i="${i}"><b>${r.ORD[i]}</b><span class="mini">${r.face(id)}</span>` +
      `<span class="nm">${cup.names[id]}</span><span class="pts">${cup.pts[id]}</span><span class="kl">${KIND[i]}</span></li>`).join("");
    $("csMe").textContent = ME_LINE[Math.min(7, meAt)](cup.names[cup.me], def.name);
    const wrap = $("cupShow");
    wrap.className = "screen"; wrap.dataset.me = String(meAt);
    r.show("cupShow"); r.idle();
    if (window.MUSIC) MUSIC.results();   // the podium jingle
    show = { t0: performance.now(), done: false, stage: -1, fx: [], last: performance.now(), skip: false, cupId: def.id };
    cup = null;   // the cup is over: the menu and Race again start fresh
    fit(); aim(); requestAnimationFrame(showFrame);
  }
  const STAGES = [[0.4, "s3"], [1.4, "s2"], [2.5, "s1"], [3.4, "trophy"], [4.1, "list"], [6.9, "me"]];
  function showFrame(now) {
    if (!show || $("cupShow").hidden) { show = null; return; }
    const t = (now - show.t0) / 1000, wrap = $("cupShow");
    while (show.stage + 1 < STAGES.length && t >= STAGES[show.stage + 1][0]) { show.stage++; stageOn(STAGES[show.stage][1]); }
    if (t > SKIP_AT && show.stage < STAGES.length - 1) wrap.classList.add("can-skip"); else wrap.classList.remove("can-skip");
    // the kind lines, eighth up to first
    if (show.stage >= 4) {
      const items = [...$("csList").children], n = items.length, k = Math.floor((t - 4.1) / 0.32);
      items.forEach((li) => { if (n - 1 - +li.dataset.i <= k) li.classList.add("on"); });
    }
    // confetti: a gentle drizzle from the start, a big burst when the trophy lands, and it keeps falling softly
    const dt = Math.min(0.05, (now - show.last) / 1000); show.last = now;
    const rate = t < 3.4 ? 14 : t < 5 ? 60 : 22;
    for (let i = 0; i < rate * dt * 2; i++) if (Math.random() < 0.5) show.fx.push(conf(false));
    drawFx(dt, t);
    requestAnimationFrame(showFrame);
  }
  function stageOn(s) {
    const wrap = $("cupShow");
    wrap.classList.add(s);
    const SND = window.SND;
    if (s === "s3" || s === "s2") SND && SND.lap();
    if (s === "s1") SND && SND.fanfare();
    if (s === "trophy") { for (let i = 0; i < 90; i++) show.fx.push(conf(true)); SND && SND.star && SND.star(3); }
    if (s === "list") SND && SND.tick && SND.tick();
    if (s === "me") { wrap.classList.remove("can-skip"); show.done = true; const b = $("csAgain"); if (b && !matchMedia("(pointer: coarse)").matches) b.focus(); }
  }
  function skipShow() {
    if (!show || show.done) return;
    if ((performance.now() - show.t0) / 1000 < SKIP_AT) return;
    STAGES.forEach(([, s], i) => { if (i > show.stage) $("cupShow").classList.add(s); });
    if (show.stage < 3) for (let i = 0; i < 60; i++) show.fx.push(conf(true));
    show.stage = STAGES.length - 1; show.done = true; show.t0 = performance.now() - 7000;
    [...$("csList").children].forEach((li) => li.classList.add("on"));
    $("cupShow").classList.remove("can-skip");
  }
  $("cupShow").addEventListener("pointerdown", (e) => { if (show && !show.done && !e.target.closest("button")) skipShow(); });
  addEventListener("keydown", (e) => { if (show && !show.done && !$("cupShow").hidden && (e.code === "Space" || e.code === "Enter" || e.code === "Escape")) { e.preventDefault(); skipShow(); } });
  $("csMenu").addEventListener("click", () => { show = null; R().toMenu(); });
  $("csAgain").addEventListener("click", () => { const def = CUPS.find((c) => c.id === (show && show.cupId)) || CUPS[0]; show = null; start(def); });

  // the confetti canvas behind the podium
  const fx = $("cupFx"), fg = fx.getContext("2d");
  let FW = 0, FH = 0, FD = 1;
  // where the winner stands: the sunbeams turn round them and the trophy's confetti bursts from there
  function aim() {
    const b = document.querySelector("#csPodium .p1"), r = b && b.getBoundingClientRect();   // the step itself (its block slides, it does not)
    if (show) { show.cx = r && r.width ? r.left + r.width / 2 : FW * 0.3; show.cy = r && r.width ? r.top - 10 : FH * 0.4; }
  }
  function fit() { FD = Math.min(2, devicePixelRatio || 1); FW = innerWidth; FH = innerHeight; fx.width = Math.round(FW * FD); fx.height = Math.round(FH * FD); }
  addEventListener("resize", () => { if (show) { fit(); aim(); } });
  const CCOL = ["#ff5f9e", "#ffd45e", "#2fa8f0", "#45b85a", "#a77bf0", "#ff8a3c", "#fffaf3"];
  function conf(burst) {
    const c = CCOL[Math.floor(Math.random() * CCOL.length)];
    if (burst) {   // out of the trophy, up and over
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 300 + Math.random() * 420;
      return { c, x: show.cx, y: show.cy - 40, vx: Math.cos(a) * v, vy: Math.sin(a) * v, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, s: 7 + Math.random() * 7, life: 3 + Math.random(), t: 0, round: Math.random() < 0.3 };
    }
    return { c, x: Math.random() * FW, y: -12, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 90, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, s: 6 + Math.random() * 6, life: 6, t: 0, round: Math.random() < 0.25 };
  }
  function drawFx(dt, t) {
    fg.setTransform(FD, 0, 0, FD, 0, 0); fg.clearRect(0, 0, FW, FH);
    // soft turning sunbeams behind the stage
    const cx = show.cx, cy = show.cy;
    fg.save(); fg.translate(cx, cy); fg.rotate(t * 0.15); fg.fillStyle = "rgba(255,250,243,.28)";
    for (let i = 0; i < 12; i++) { fg.rotate(Math.PI / 6); fg.beginPath(); fg.moveTo(0, 0); fg.lineTo(FW, -FW * 0.13); fg.lineTo(FW, FW * 0.13); fg.closePath(); fg.fill(); }
    fg.restore();
    const list = show.fx;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i]; p.t += dt; if (p.t > p.life || p.y > FH + 20) { list.splice(i, 1); continue; }
      p.vy += 380 * dt * (p.vy < 120 ? 1 : 0.15); p.vx *= Math.exp(-dt * 1.2); p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
      fg.save(); fg.translate(p.x, p.y); fg.rotate(p.rot); fg.fillStyle = p.c; fg.strokeStyle = "#7a4e32"; fg.lineWidth = 1.2;
      const sq = Math.abs(Math.cos(p.t * 6 + p.rot));   // a flutter: it turns as it falls (a squash, not a flip of the scene)
      if (p.round) { fg.beginPath(); fg.arc(0, 0, p.s * 0.45, 0, Math.PI * 2); fg.fill(); fg.stroke(); }
      else { fg.fillRect(-p.s / 2, -p.s * 0.25 * (0.4 + sq * 0.6), p.s, p.s * 0.5 * (0.4 + sq * 0.6)); fg.strokeRect(-p.s / 2, -p.s * 0.25 * (0.4 + sq * 0.6), p.s, p.s * 0.5 * (0.4 + sq * 0.6)); }
      fg.restore();
    }
    if (list.length > 400) list.splice(0, list.length - 400);
  }

  // ---------- the mode picker: Grand Prix or Single Race ----------
  function modes() {
    const r = R(), name = (r.friends().find((f) => f.id === r.pick()) || {}).name || "";
    $("mdOnePic").innerHTML = FLAG;
    // one Grand Prix card for each cup that has a track (the first card is the page's own #mdCup; the others are made here)
    document.querySelectorAll(".mode.gp.extra").forEach((b) => b.remove());
    const live = CUPS.filter((d) => cupTracks(d).length);
    live.forEach((def, k) => {
      let b = $("mdCup");
      if (k) { b = $("mdCup").cloneNode(true); b.id = "mdCup" + (k + 1); b.classList.add("extra"); b.querySelectorAll("[id]").forEach((e) => { e.id = e.id + (k + 1); }); $("mdOne").before(b); b.addEventListener("click", () => { if (window.SND) SND.unlock(); start(def); }); }
      b.dataset.cup = def.id; b.style.background = def.bg || "";
      const tr = cupTracks(def), w = cupWon(r.pick(), def.id), got = MEDAL.filter((m) => w[m]), q = (sel) => b.querySelector(sel);
      q(".mpic").innerHTML = trophy("gold"); q(".mt").textContent = def.name;
      q(".mb").textContent = `Grand Prix: ${tr.length} race${tr.length === 1 ? "" : "s"}, ${tr.map((x) => x.name).join(", ")}${tr.length < CUP_SIZE ? ". More tracks coming!" : ""}`;
      q(".mw").innerHTML = got.length ? `<span class="tw">${got.map((m) => `<span class="tr">${trophy(m)}${w[m] > 1 ? `<i>x${w[m]}</i>` : ""}</span>`).join("")}</span><span>${name}'s trophies</span>`
        : `<span>Win a trophy for ${name}</span>`;
    });
    document.querySelector(".mode-list").classList.toggle("cups3", live.length > 1);
    r.show("modes");
    if (!matchMedia("(pointer: coarse)").matches) $("mdCup").focus();
  }
  $("mdBack").addEventListener("click", () => R().openMenu());
  $("mdCup").addEventListener("click", () => { if (window.SND) SND.unlock(); start(CUPS.find((c) => c.id === $("mdCup").dataset.cup) || CUPS[0]); });
  $("mdOne").addEventListener("click", () => R().openTracks());

  // the menu: a little trophy on each racer who has won one (their best: gold, then silver, then bronze)
  function menu() {
    document.querySelectorAll("#pick .pal").forEach((b) => {
      const m = bestMedal(b.dataset.id); let t = b.querySelector(".cup-badge");
      if (!m) { if (t) t.remove(); return; }
      if (!t) { t = document.createElement("span"); t.className = "cup-badge"; b.appendChild(t); }
      t.innerHTML = trophy(m); t.title = `Won a ${MEDAL_NAME[m]} trophy`;
    });
  }

  return { active, rivals, raceDone, askQuit, modes, menu, POINTS, CUPS, cupTracks, start,
    // test hooks
    get state() { return cup ? { race: cup.race, of: cup.tracks.length, pts: Object.assign({}, cup.pts), table: table() } : null; },
    get show() { return show ? { stage: show.stage, done: show.done } : null; },
    won: () => won, skip: skipShow };
})();
