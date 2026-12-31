/* Marble Run: the game (see README.md).
 *
 * Build, then watch. Drag pieces from the tray onto the board (they go exactly where they're dropped: no grid; a piece
 * dropped over another or over a fixed part slides to the nearest free spot, shown live while dragging), tap one to pick it and
 * turn it with the two big turn buttons, then press Go: the marble rolls out of the dispenser and Go becomes Stop.
 * Ring every bell in one run to finish the level. The run is the same every time for the same build (js/physics.js).
 * After a run the marble's dotted trail stays on the board until a piece moves; a run that misses keeps every piece
 * where it was. No timers, no lives, no streaks, and no stars or scores (taken out 2026-12-30): a level is simply done.
 *
 * Saves in localStorage "marblerun.v1": { done: { levelId: { bonus } } (bonus = the old few-pieces star, kept but unused), builds: { levelId: [[k, x, y, rot]] }, bv: 2,
 *   marble, seen: { kind: 1 }, seenHelp, sound, last } and "marblerun.music". (Before bv 2, builds were grid cells
 *   [k, col, row, rot]; load() turns them into board points once, and nothing else in the save changes.)
 */
(function () {
  "use strict";
  const SAVE = "marblerun.v1";
  const P = MR_PHYS, A = MR_ART, LEVELS = MR_LEVELS.LEVELS, CHS = MR_LEVELS.CHAPTERS;
  const $ = (id) => document.getElementById(id);
  const svg = $("board");
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const f1 = (n) => Math.round(n * 10) / 10;
  const ORDER = ["ramp", "chute", "funnel", "spring", "fan", "seesaw", "lift"];
  const INFO = {
    ramp: { name: "Ramp", text: "A plank for the marble to roll along. Turn it to tip the marble the way you want." },
    chute: { name: "Curved chute", text: "Catches a falling marble on its blue curve and sends it rolling out sideways." },
    funnel: { name: "Funnel", text: "Catches anything that falls into its wide mouth, spins it round and drops it straight down." },
    spring: { name: "Spring", text: "Throws the marble the way its blue pad faces, the same way every time." },
    fan: { name: "Fan", text: "Blows a steady breeze the way it faces. Any marble that touches the pale breeze box gets pushed along it, just as hard anywhere in the box." },
    seesaw: { name: "Seesaw", text: "Land on its high end and it slams over, flinging its green marble up into the air. The green marble rings bells too." },
    lift: { name: "Boot lift", text: "A marble that lands in the boot rides up the rope and is tipped out at the top, the way the blue arrow points." },
  };
  const TRAIL_COL = { ruby: "#e0574b", blueeye: "#3f7fc0", jupiter: "#d98b5a", greeneye: "#4f9a5e", mint: "#ef6f86", earth: "#4f8fc8", sunset: "#f39a5b", ringed: "#9d82cf", galaxy: "#3d4a7a" };

  // ---------------------------------------------------------------- saving
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE)); } catch (e) { /* unreadable: start fresh */ }
    if (!s || typeof s !== "object" || Array.isArray(s)) s = {};
    if (!s.done || typeof s.done !== "object" || Array.isArray(s.done)) s.done = {};
    Object.keys(s.done).forEach((k) => { if (!LEVELS.some((l) => l.id === k)) delete s.done[k]; else s.done[k] = { bonus: !!(s.done[k] && s.done[k].bonus) }; });
    if (!s.builds || typeof s.builds !== "object" || Array.isArray(s.builds)) s.builds = {};
    // builds saved on the old 8 x 10 grid: each cell becomes its centre point (done levels and stars are untouched)
    if (s.bv !== 2) {
      Object.keys(s.builds).forEach((id) => {
        const b = s.builds[id];
        s.builds[id] = Array.isArray(b) ? b.filter((q) => Array.isArray(q) && typeof q[1] === "number" && typeof q[2] === "number").map((q) => [q[0], P.cx(q[1]), P.cy(q[2]), q[3] | 0]) : [];
      });
      s.bv = 2;
    }
    if (!s.seen || typeof s.seen !== "object" || Array.isArray(s.seen)) s.seen = {};
    if (typeof s.sound !== "boolean") s.sound = true;
    if (!A.MARBLES.some((m) => m.id === s.marble)) s.marble = "ruby";
    return s;
  }
  const S = load();
  function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  const doneCount = () => Object.keys(S.done).length;
  const marbleOpen = (m) => doneCount() >= m.at;
  if (!marbleOpen(A.MARBLES.find((m) => m.id === S.marble))) S.marble = "ruby";
  const chDone = (ch) => LEVELS.filter((l) => l.ch === ch && S.done[l.id]).length;
  const chOpen = (ch) => { const c = CHS.find((x) => x.id === ch); return !c.need || chDone(ch - 1) >= c.need; };
  const roomOf = (ch) => CHS.find((c) => c.id === ch).room;

  SND.set(S.sound);
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------------------------------------------------------- the level being played
  let lvI = 0, lv = null, placed = [], sel = -1, mode = "menu", world = null, acc = 0, evI = 0, lastT = 0;
  let shownRung = [], trailOn = false, showing = false, winTimers = [], replaying = false, paused = false;
  const spin = [];   // each ball's drawn roll (degrees)

  // two lanterns hang from the top of each board, where no bell or dispenser is
  function lanterns(l) {
    const busy = (l.bells || []).map((b) => [b.x, b.y, 50]).concat(l.disp ? [[l.disp.x, l.disp.y, 70]] : [])
      .concat((l.sol || []).map(([k, x, y]) => [x, k === "lift" ? y - 136 : y, k === "lift" ? 50 : 56]));
    const xs = [40, 92, 144, 196, 248, 290].map((x) => ({ x, d: Math.min(...busy.map(([bx, by, need]) => Math.hypot(bx - x, by - 30) - need)) }));
    const ok = xs.filter((c) => c.d > 0).sort((a, b) => b.d - a.d);
    const pick = [];
    for (const c of ok) { if (pick.every((p) => Math.abs(p.x - c.x) > 80)) pick.push(c); if (pick.length === 2) break; }
    return pick.sort((a, b) => a.x - b.x).map((c) => ({ x: c.x, y: 28 }));
  }
  // each room's wallpaper (body class), and the little ornament capping the board's frame
  const CAPS = {
    // (the workshop had a little ruler here; it sat over the board edge and only cluttered it, so it has none)
    clock: `<svg viewBox="-52 -13 104 26"><path d="M-40 6h80" stroke="#7a4e32" stroke-width="6" stroke-linecap="round"/><path d="M-40 6h80" stroke="#e7c870" stroke-width="3" stroke-linecap="round"/><circle r="13" fill="#e7c870" stroke="#7a4e32" stroke-width="2.2"/><circle r="9" fill="#fffaf0" stroke="#7a4e32" stroke-width="1.4"/><path d="M0 0V-6M0 0L4 2" stroke="#5f4a7a" stroke-width="2" stroke-linecap="round"/></svg>`,
    saloon: `<svg viewBox="-52 -13 104 26"><rect x="-46" y="-9" width="92" height="18" rx="4" fill="#c98e5c" stroke="#7a4e32" stroke-width="2.2"/><path d="M-40 4h80" stroke="#b0703f" stroke-width="2"/><path transform="scale(1.2)" d="M0 -8L2.4 -2.6L8 -2.4L3.6 1.2L5 7L0 3.8L-5 7L-3.6 1.2L-8 -2.4L-2.4 -2.6Z" fill="#f0c55a" stroke="#7a4e32" stroke-width="1.6" stroke-linejoin="round"/><circle cx="-38" cy="0" r="2.2" fill="#f0c55a"/><circle cx="38" cy="0" r="2.2" fill="#f0c55a"/></svg>`,
  };
  function setRoom(room) {
    document.body.classList.remove("room-workshop", "room-clock", "room-saloon");
    document.body.classList.add("room-" + room);
    $("frameCap").innerHTML = CAPS[room] || "";
  }
  let introT = 0;
  function openLevel(i) {
    const wasShow = showing || mode === "won";
    endShow(true); cancelDrag(); $("snap").innerHTML = "";
    if (wasShow && window.MR_MUSIC) MR_MUSIC.back();
    clearTimeout(introT); newQueue.length = 0;
    lvI = i; lv = Object.assign({}, LEVELS[i]); lv.lanterns = lanterns(lv);
    S.last = lv.id; save();
    placed = restoreBuild(); sel = -1; world = null; trailOn = false; mode = "build";
    shownRung = lv.bells.map(() => false);
    $("menu").hidden = true; $("play").hidden = false; $("arcadeBtn").hidden = true; $("backBtn").hidden = false; padRoom();
    $("done").hidden = true; $("admireBack").hidden = true; $("dock").hidden = false;
    const ch = CHS.find((c) => c.id === lv.ch), n = LEVELS.filter((l) => l.ch === lv.ch).indexOf(LEVELS[i]) + 1;
    $("plateTag").textContent = innerWidth < 360 ? `${ch.name.replace(/^The /, "")} · ${n}` : `${ch.name} · Level ${n}`;
    document.documentElement.style.setProperty("--frame", A.ROOMS[ch.room].frame);
    document.documentElement.style.setProperty("--stud", A.ROOMS[ch.room].stud);
    setRoom(ch.room);
    $("boardFrame").style.background = A.ROOMS[ch.room].wall;
    if (window.MR_MUSIC) MR_MUSIC.room(ch.room);
    drawStatic(); drawPieces(); drawTrail(); drawBalls(); renderInfo(); renderTray(); renderControls();
    hint(lv.tip || (lv.tray.seesaw ? "The seesaw holds a green marble: fling it, and it rings bells too." : defaultTip()));
    fitBoard();
    // first visit: how to play, then a card for each new piece
    introT = setTimeout(() => {
      if ($("play").hidden) return;
      if (!S.seenHelp) { S.seenHelp = true; save(); openHelp(() => introPieces()); } else introPieces();
    }, 200);
  }
  function defaultTip() {
    const tips = ["Drag pieces onto the board, then press Go.", "Tap a piece to pick it, then turn it with the arrows.", "The dotted trail shows where the marble went last time.", "Drag a piece back to the tray to put it away."];
    return tips[lvI % tips.length];
  }
  // a saved build comes back as it was; a piece that no longer fits there (an old grid build, say) slides to the
  // nearest free spot rather than being dropped
  function restoreBuild() {
    const b = S.builds[lv.id], out = [], used = {};
    if (Array.isArray(b)) b.forEach((q) => {
      if (!Array.isArray(q)) return;
      const [k, x, y, rot] = q;
      if (!lv.tray[k] || (used[k] | 0) >= lv.tray[k] || !isFinite(x) || !isFinite(y)) return;
      const p = { k, x: Math.round(x), y: Math.round(y), rot: ((rot | 0) % P.TURNS[k] + P.TURNS[k]) % P.TURNS[k] };
      const at = P.fits(lv, p, out) ? p : P.place(lv, p, out, true);
      if (!at) return;
      used[k] = (used[k] | 0) + 1;
      out.push({ k, x: at.x, y: at.y, rot: p.rot });
    });
    return out;
  }
  function saveBuild() { S.builds[lv.id] = placed.map((p) => [p.k, p.x, p.y, p.rot]); save(); }
  const left = (k) => (lv.tray[k] | 0) - placed.filter((p) => p.k === k).length;

  // ---------------------------------------------------------------- drawing the board
  function drawStatic() {
    $("room").innerHTML = A.room(roomOf(lv.ch));
    let s = (lv.fixed || []).map((f, i) => A.fixed(f).replace('<g class="peg">', `<g class="peg" data-i="${i}">`)).join("");
    s += A.garland(roomOf(lv.ch)) + lv.lanterns.map((l, i) => A.lantern(l, i, roomOf(lv.ch))).join("");
    s += A.dispenser(lv.disp);
    s += lv.bells.map((b, i) => A.bell(b, i)).join("");
    $("fixed").innerHTML = s;
  }
  function pieceView(p, i) {
    const o = { rot: p.rot };
    const wp = world && world.pieces[i];
    if (p.k === "seesaw") {
      o.tilt = wp ? wp.tilt : (p.rot ? 1 : -1); o.held = wp ? wp.held : true;
      if (wp && wp.anim && world.t - wp.anim < 0.14) { const u = (world.t - wp.anim) / 0.14, to = o.tilt < 0 ? -19 : 19; o.ang = -to + 2 * to * u; }
    }
    if (p.k === "lift") { o.side = p.rot ? -1 : 1; o.ride = wp ? wp.ride : 0; o.boot = lv.ch === 3; }
    if (p.k === "spring" && wp && wp.anim && world.t - wp.anim < 0.3) o.squash = 1 - (world.t - wp.anim) / 0.3;
    if (p.k === "fan" && world && !world.done) o.blowing = world.balls.some((b) => b.fanned === i + 1);
    if (p.k === "fan" && i >= 0 && i === sel) o.live = true;   // a picked fan shows its breeze clearly
    return o;
  }
  const hitArea = (k) => (k === "lift" ? `<rect class="hit" x="-30" y="-40" width="60" height="70" fill="transparent"/>` : `<circle class="hit" r="30" fill="transparent"/>`);
  const selRing = (k) => (k === "lift" ? `<rect class="sel-ring" x="-31" y="-150" width="62" height="180" rx="14" fill="none" stroke="#4f8fb0" stroke-width="2"/>` : `<circle class="sel-ring" r="${k === "ramp" || k === "seesaw" || k === "funnel" ? 46 : 36}" fill="none" stroke="#4f8fb0" stroke-width="2"/>`);
  let pieceKeys = [];
  function drawPieces() {
    pieceKeys = [];
    $("pieces").innerHTML = placed.map((p, i) => {
      const o = pieceView(p, i), key = JSON.stringify(o);
      pieceKeys.push(key);
      return `<g class="piece${i === sel ? " sel" : ""}" data-i="${i}" transform="translate(${p.x} ${p.y})">${i === sel ? selRing(p.k) : ""}<g class="body lifted">${A.piece(p.k, o)}</g>${hitArea(p.k)}</g>`;
    }).join("");
  }
  // during a run only the pieces whose look changed are redrawn
  function updatePieces() {
    const gs = $("pieces").children;
    placed.forEach((p, i) => {
      const o = pieceView(p, i), key = JSON.stringify(o);
      if (key !== pieceKeys[i] && gs[i]) { pieceKeys[i] = key; gs[i].querySelector(".body").innerHTML = A.piece(p.k, o); }
    });
  }
  function drawTrail() {
    if (!trailOn || !world) { $("trail").innerHTML = ""; return; }
    $("trail").innerHTML = world.balls.map((b) => {
      if (b.trail.length < 2) return "";
      const d = "M" + b.trail.map(([x, y]) => f1(x) + " " + f1(y)).join("L");
      const col = b.green ? "#6a9e5e" : TRAIL_COL[S.marble] || "#e0574b";
      return `<path d="${d}" fill="none" stroke="${col}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 7.5" opacity=".7"/>`;
    }).join("");
  }
  function drawBalls() {
    let s = "";
    if (world) world.balls.forEach((b, i) => {
      if (b.y > P.H + 20) return;
      const fade = b.state === "rest" && mode === "build" ? ` opacity=".75"` : "";
      s += `<g transform="translate(${f1(b.x)} ${f1(b.y)})"${fade}>${A.marble(b.green ? "green" : S.marble, spin[i] || 0)}</g>`;
    });
    else if (lv && mode !== "menu") {   // the marble waiting in the dispenser's mouth
      const st = lv.start;
      s = `<g transform="translate(${st.x} ${st.y})" class="waiting">${A.marble(S.marble, 0)}</g>`;
    }
    $("balls").innerHTML = s;
  }
  function setBellClasses() {
    $("fixed").querySelectorAll(".bell").forEach((g) => g.classList.toggle("rung", !!shownRung[+g.dataset.i]));
  }
  function ding(i) {
    const g = $("fixed").querySelector(`.bell[data-i="${i}"]`);
    if (!g) return;
    g.classList.remove("ding"); void g.getBBox(); g.classList.add("ding");
    if (!calm()) {
      const b = lv.bells[i], n = document.createElementNS("http://www.w3.org/2000/svg", "g");
      n.setAttribute("transform", `translate(${b.x + (b.x > 260 ? -22 : 20)} ${b.y - 8})`);
      n.innerHTML = `<g class="note-up">${A.note()}</g>`;
      $("fx").appendChild(n); setTimeout(() => n.remove(), 1400);
    }
  }
  function lightLantern(i, on = true) { const g = $("fixed").querySelector(`.lantern[data-i="${i}"]`); if (g) g.classList.toggle("lit", on); }

  // ---------------------------------------------------------------- the info pills, tray and buttons
  const bellIcon = (on) => `<svg viewBox="-17 -16 34 40" class="${on ? "" : "off"}">${A.bellShape()}</svg>`;
  function renderInfo() {
    const n = shownRung.filter(Boolean).length, m = lv.bells.length;
    $("bellPill").innerHTML = `<span class="bells">${lv.bells.map((_, i) => bellIcon(shownRung[i])).join("")}</span>${n} of ${m}`;
  }
  function renderTray() {
    const kinds = ORDER.filter((k) => lv.tray[k]);
    $("tray").innerHTML = kinds.map((k) => {
      const n = left(k), view = k === "lift" ? "-34 -34 68 68" : "-32 -32 64 64";
      return `<button data-k="${k}" class="${n ? "" : "empty"}" aria-label="${INFO[k].name}, ${n} left"><svg viewBox="${view}">${A.icon(k, lv.ch === 3)}</svg><span class="n">${n}</span></button>`;
    }).join("");
  }
  function renderControls() {
    const p = placed[sel], canTurn = mode === "build" && p && P.TURNS[p.k] > 1;
    $("turnL").disabled = !canTurn; $("turnR").disabled = !canTurn;
    const running = mode === "run";
    $("goBtn").classList.toggle("stop", running);
    $("goLabel").textContent = running ? "Stop" : "Go";
    $("goIco").innerHTML = running ? `<svg viewBox="0 0 26 26"><rect x="4" y="4" width="18" height="18" rx="4" fill="#fffaf3" stroke="#7a4e32" stroke-width="2.2"/></svg>`
      : `<svg viewBox="0 0 26 26"><path d="M7 4.5L21 13L7 21.5Z" fill="#fffaf3" stroke="#7a4e32" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
    $("goBtn").disabled = mode === "show";
  }
  function hint(t) { $("hintLine").textContent = t || ""; }

  // ---------------------------------------------------------------- fitting the board
  function fitBoard() {
    if ($("play").hidden) return;
    const wrap = $("boardWrap"), W = wrap.clientWidth, H = wrap.clientHeight;
    if (!W || !H) return;
    const inner = Math.max(120, Math.min(W - 23, (H - 30) * P.W / P.H, 600));
    $("boardFrame").style.width = f1(inner + 18) + "px";
    $("boardFrame").style.height = f1(inner * P.H / P.W + 18) + "px";
  }
  if (window.ResizeObserver) new ResizeObserver(fitBoard).observe($("boardWrap")); else addEventListener("resize", fitBoard);

  // ---------------------------------------------------------------- building: drag, tap, turn
  function toBoard(cx, cy) {
    const m = svg.getScreenCTM(); if (!m) return null;
    const pt = svg.createSVGPoint(); pt.x = cx; pt.y = cy;
    const q = pt.matrixTransform(m.inverse());
    return { x: q.x, y: q.y };
  }
  function overBoard(cx, cy) { const r = svg.getBoundingClientRect(); return cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom; }
  function overTray(cx, cy) { const r = $("tray").getBoundingClientRect(); return cx >= r.left - 10 && cx <= r.right + 10 && cy >= r.top - 10 && cy <= r.bottom + 10; }
  // where a dragged piece lands. No grid: the point under the finger, lined up with another piece's centre when it is
  // within 5 units of it (a tiny magnet, shown by a dashed guide). If that spot is taken (another piece, a fixed part,
  // a bell, the dispenser), the piece slides to the nearest free spot instead; a spot that only pokes past the board's
  // edge just slides in, with no red.
  const others = (skip) => placed.filter((_, i) => i !== skip);
  function landing(k, rot, x, y, skip) {
    const os = others(skip);
    let ax = Math.round(x), ay = Math.round(y), bx = 5, by = 5;
    os.forEach((o) => {
      const dx = Math.abs(o.x - x), dy = Math.abs(o.y - y);
      if (dx < bx) { bx = dx; ax = o.x; }
      if (dy < by) { by = dy; ay = o.y; }
    });
    ax = Math.max(0, Math.min(P.W, ax)); ay = Math.max(0, Math.min(P.FLOOR, ay));
    const want = { k, x: ax, y: ay, rot };
    if (P.fits(lv, want, os)) return { x: ax, y: ay, want, blocked: false, guide: [bx < 5 ? ax : -1, by < 5 ? ay : -1] };
    const at = P.place(lv, want, os, true);
    if (!at) return null;
    return { x: at.x, y: at.y, want, blocked: !P.fits(lv, want, os, true), guide: [bx < 5 && at.x === ax ? ax : -1, by < 5 && at.y === ay ? ay : -1] };
  }
  // a piece's footprint as a soft blob (blue: it goes here; red: something is in the way)
  function halo(k, x, y, rot, col, op) {
    return `<g opacity="${op}">` + P.footprint(k, x, y, rot).map(([ax, ay, bx, by, r]) =>
      `<path d="M${f1(ax)} ${f1(ay)}L${f1(bx + (ax === bx && ay === by ? 0.1 : 0))} ${f1(by)}" stroke="${col}" stroke-width="${2 * r + 7}" stroke-linecap="round" fill="none"/>`).join("") + `</g>`;
  }
  function landingView(k, rot, L) {
    if (!L) return "";
    let h = "";
    const G = `stroke="#4a8fb8" stroke-width="1.2" opacity=".5"`;
    if (L.guide[0] >= 0) h += `<path d="M${L.guide[0]} 0V${P.FLOOR}" ${G}/>`;
    if (L.guide[1] >= 0) h += `<path d="M0 ${L.guide[1]}H${P.W}" ${G}/>`;
    if (L.blocked) {
      // where the finger is: a soft red outline and a faded piece, then a dotted line to where it will really go
      h += halo(k, L.want.x, L.want.y, rot, "#d9534a", 0.34) + `<g transform="translate(${L.want.x} ${L.want.y})" opacity=".38">${A.piece(k, pieceView({ k, rot }, -1))}</g>`;
      h += `<path d="M${L.want.x} ${L.want.y}L${L.x} ${L.y}" stroke="#e0574b" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="0.1 6.5" opacity=".9"/>`;
    }
    h += halo(k, L.x, L.y, rot, "#4a8fb8", 0.26) + `<g transform="translate(${L.x} ${L.y})" opacity=".92">${A.piece(k, Object.assign(pieceView({ k, rot }, -1), { live: true }))}</g>`;
    return h;
  }
  let drag = null;
  function ghostView(k) { return k === "lift" ? "-70 -160 140 190" : "-60 -60 120 120"; }
  function cancelDrag() {
    if (!drag) return;
    drag = null; $("ghost").hidden = true; $("snap").innerHTML = ""; $("tray").classList.remove("drop-here");
    if (lv && !$("play").hidden) drawPieces();
  }
  addEventListener("blur", cancelDrag);
  document.addEventListener("visibilitychange", () => { if (document.hidden) cancelDrag(); });
  function startDrag(e, k, from, rot) {
    if (drag) return;
    drag = { k, from, rot: rot || 0, x0: e.clientX, y0: e.clientY, moved: false, id: e.pointerId, at: null };
    SND.pick();
  }
  function moveDrag(e) {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 7) return;
    if (!drag.moved) {
      drag.moved = true;
      if (drag.from >= 0) { sel = -1; $("pieces").children[drag.from] && ($("pieces").children[drag.from].style.opacity = ".25"); }
      $("tray").classList.toggle("drop-here", drag.from >= 0);
    }
    const scale = svg.getBoundingClientRect().width / P.W, g = $("ghost"), vb = ghostView(drag.k).split(" ").map(Number);
    if (overBoard(e.clientX, e.clientY)) {
      const q = toBoard(e.clientX, e.clientY), at = q && landing(drag.k, drag.rot, q.x, q.y - (e.pointerType === "touch" ? 30 : 0), drag.from);
      drag.at = at; g.hidden = true;
      $("snap").innerHTML = landingView(drag.k, drag.rot, at);
    } else {
      drag.at = null; $("snap").innerHTML = "";
      g.hidden = false;
      $("ghostSvg").setAttribute("viewBox", vb.join(" "));
      g.style.width = f1(vb[2] * scale) + "px"; g.style.height = f1(vb[3] * scale) + "px";
      g.style.margin = `${f1(vb[1] * scale)}px 0 0 ${f1(vb[0] * scale)}px`;
      g.style.transform = `translate(${e.clientX}px, ${e.clientY - (e.pointerType === "touch" ? 30 : 0)}px)`;
      $("ghostSvg").innerHTML = A.piece(drag.k, pieceView({ k: drag.k, rot: drag.rot }, -1));
    }
  }
  function endDrag(e) {
    if (!drag) return;
    const d = drag; drag = null;
    $("ghost").hidden = true; $("snap").innerHTML = ""; $("tray").classList.remove("drop-here");
    if (mode !== "build") { drawPieces(); return; }
    if (!d.moved) {
      if (d.from >= 0) { sel = sel === d.from ? -1 : d.from; drawPieces(); renderControls(); }
      else tapTray(d.k);
      return;
    }
    if (d.at) {
      if (d.from >= 0) { const p = placed[d.from]; p.x = d.at.x; p.y = d.at.y; p.home = null; sel = d.from; }
      else { placed.push({ k: d.k, x: d.at.x, y: d.at.y, rot: 0 }); sel = placed.length - 1; }
      SND.place(); edited(true);
    } else if (d.from >= 0 && (!overBoard(e.clientX, e.clientY) || overTray(e.clientX, e.clientY))) {
      placed.splice(d.from, 1); sel = -1; SND.remove(); edited();
    } else if (d.from >= 0) { drawPieces(); SND.nope(); }
    else { SND.nope(); if (overBoard(e.clientX, e.clientY)) toast("No room just there"); }
  }
  function tapTray(k) {
    if (!left(k)) { SND.nope(); toast(`No ${INFO[k].name.toLowerCase()}s left. Drag one back to the tray to move it.`); return; }
    // a tap drops the piece on a free spot near the middle, picked, ready to drag or turn
    const at = P.place(lv, { k, x: 160, y: 200, rot: 0 }, placed, true);
    if (!at) { SND.nope(); toast("The board is full: drag a piece back to the tray first"); return; }
    placed.push({ k, x: at.x, y: at.y, rot: 0 }); sel = placed.length - 1;
    SND.place(); edited(true);
    hint("Drag it into place, and turn it with the arrows.");
  }
  // after any change to the build: the ghost trail and the bells' ticks go, and the build is kept
  function edited(pop) {
    trailOn = false; world = null; shownRung = lv.bells.map(() => false);
    for (let i = 0; i < lv.lanterns.length; i++) lightLantern(i, false);
    saveBuild(); drawPieces(); drawTrail(); drawBalls(); setBellClasses(); renderInfo(); renderTray(); renderControls();
    if (pop && sel >= 0 && !calm()) { const g = $("pieces").children[sel]; if (g) g.querySelector(".body").classList.add("pop-in"); }
  }
  function turn(dir) {
    if (mode !== "build") return;
    const p = placed[sel];
    if (!p) { SND.nope(); toast("Tap a piece on the board first"); return; }
    const T = P.TURNS[p.k];
    if (T < 2) { SND.nope(); toast("A funnel always points down"); return; }
    // turned, it may bump into something: then it shifts to the nearest spot where it fits. It remembers where it
    // was put (home), so turning on round never makes it drift: each turn is tried at home first.
    const home = p.home || { x: p.x, y: p.y }, rot = ((p.rot + dir) % T + T) % T, os = others(sel), q = { k: p.k, x: home.x, y: home.y, rot };
    const at = P.fits(lv, q, os) ? q : P.place(lv, q, os, true);
    if (!at) { SND.nope(); toast("No room to turn it here. Drag it somewhere roomier."); return; }
    p.rot = rot; p.x = at.x; p.y = at.y; p.home = at.x === home.x && at.y === home.y ? null : home;
    SND.turn(dir); edited();
  }
  function moveSel(dc, dr) {
    const p = placed[sel]; if (!p || mode !== "build") return;
    // an arrow moves the picked piece 10 units, hopping over anything in the way
    const os = others(sel);
    for (let s = 10; s <= 160; s += 2) {
      const q = { k: p.k, x: p.x + dc * s, y: p.y + dr * s, rot: p.rot };
      if (q.x < 0 || q.x > P.W || q.y < 0 || q.y > P.FLOOR) break;
      if (P.fits(lv, q, os)) { p.x = q.x; p.y = q.y; p.home = null; SND.place(); edited(); return; }
    }
    SND.nope();
  }

  svg.addEventListener("pointerdown", (e) => {
    if (mode !== "build" || showing) return;
    const g = e.target.closest && e.target.closest(".piece");
    if (g) {
      e.preventDefault();
      const i = +g.dataset.i, p = placed[i];
      startDrag(e, p.k, i, p.rot);
    } else {
      const pg = e.target.closest && e.target.closest(".peg");
      if (pg) { toast("The green pin is a bumper: the marble bounces off it."); boing(pg); SND.peg(); }
      if (sel >= 0) { sel = -1; drawPieces(); renderControls(); }
    }
  });
  $("tray").addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    e.preventDefault();
    if (mode === "run") { toast("Press Stop to change the board"); return; }
    if (mode !== "build") return;
    const k = b.dataset.k;
    if (!left(k)) { SND.nope(); toast(`No ${INFO[k].name.toLowerCase()}s left`); return; }
    startDrag(e, k, -1, 0);
  });
  addEventListener("pointermove", (e) => { if (drag && e.pointerId === drag.id) { e.preventDefault(); moveDrag(e); } }, { passive: false });
  addEventListener("pointerup", (e) => { if (drag && e.pointerId === drag.id) endDrag(e); });
  addEventListener("pointercancel", (e) => { if (drag && e.pointerId === drag.id) cancelDrag(); });
  // the tray from the keyboard: Enter or Space on a tray piece drops it near the middle
  $("tray").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && e.detail === 0 && mode === "build") tapTray(b.dataset.k); });
  $("turnL").addEventListener("click", () => turn(-1));
  $("turnR").addEventListener("click", () => turn(1));

  // ---------------------------------------------------------------- running
  function go() {
    if (mode === "run") { stopRun(); return; }
    if (mode !== "build") return;
    sel = -1; replaying = false;
    startRun();
  }
  function startRun() {
    world = P.build(lv, placed.map((p) => ({ k: p.k, x: p.x, y: p.y, rot: p.rot })));
    acc = 0; evI = 0; lastT = 0; spin.length = 0; trailOn = true; paused = false;
    shownRung = lv.bells.map(() => false);
    for (let i = 0; i < lv.lanterns.length; i++) lightLantern(i, false);
    mode = "run";
    setBellClasses(); renderInfo(); drawPieces(); renderControls(); hint("");
    SND.go();
  }
  function stopRun() {
    mode = "build"; SND.stop();
    renderControls(); drawBalls();
    hint("Stopped. The dotted trail shows where it went.");
  }
  let lastKnock = 0, lastFan = 0;
  function handle(e) {
    switch (e.k) {
      case "bell": shownRung[e.i] = true; ding(e.i); SND.bell(e.i); setBellClasses(); renderInfo(); break;
      case "spring": SND.spring(); break;
      case "funnel": SND.funnel(); break;
      case "drop": SND.drop(); break;
      case "fan": if (world.t - lastFan > 0.5) { lastFan = world.t; SND.fan(); } break;
      case "seesaw": SND.seesaw(); break;
      case "fling": SND.fling(); break;
      case "lift": SND.lift(); break;
      case "tip": SND.tip(); break;
      case "lantern": lightLantern(e.i); SND.lantern(); break;
      case "bench": SND.bench(); break;
      case "hit": if (e.peg) boingNear(world.balls[e.ball]); if (world.t - lastKnock > 0.07) { lastKnock = world.t; if (e.peg) SND.peg(); else SND.knock(e.v / 420); } break;
      case "win": won(); break;
      case "end": ended(e.reason); break;
    }
  }
  // a peg the marble hits (or a tap) gives a tiny squash-and-settle wobble
  function boing(g) { if (!g || calm()) return; g.classList.remove("boing"); void g.getBBox(); g.classList.add("boing"); }
  function boingNear(b) {
    if (!b) return;
    let best = -1, bd = 1e9;
    (lv.fixed || []).forEach((f, i) => { if (f.k !== "peg") return; const d = Math.hypot(f.x - b.x, f.y - b.y); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) boing($("fixed").querySelector(`.peg[data-i="${best}"]`));
  }
  function frame(now) {
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0);
    lastT = now;
    if (world && !world.done && (mode === "run" || mode === "show") && !paused) {
      acc += dt;
      let n = 0;
      while (acc >= P.DT && n < 40 && !world.done) {
        const before = world.balls.map((b) => [b.x, b.y]);
        world.step(); acc -= P.DT; n++;
        world.balls.forEach((b, i) => { const p = before[i]; if (p) spin[i] = ((spin[i] || 0) + (b.x - p[0]) / P.R * 57.3) % 360; });
        while (evI < world.events.length) handle(world.events[evI++]);
      }
      drawBalls(); updatePieces();
      if (++frame.k % 3 === 0 || world.done) drawTrail();
    }
    requestAnimationFrame(frame);
  }
  frame.k = 0;
  requestAnimationFrame(frame);

  function ended(reason) {
    if (mode !== "run") { drawTrail(); return; }
    mode = "build";
    renderControls(); drawTrail(); drawBalls(); updatePieces();
    const n = shownRung.filter(Boolean).length, m = lv.bells.length;
    SND.miss();
    const where = reason === "time" ? "The marble was still going round. " : "";
    hint(`${where}Rang ${n} of ${m}. The dotted trail shows where it went: nudge a piece and go again.`);
  }

  // ---------------------------------------------------------------- the win show (the same length every level)
  function later(ms, f) { winTimers.push(setTimeout(f, ms)); }
  const GRACE = 1200;
  let showT0 = 0;
  const pastGrace = () => performance.now() - showT0 >= GRACE;
  function won() {
    const before = doneCount(), wasDone = !!S.done[lv.id], chBefore = CHS.map((c) => chOpen(c.id));
    if (!replaying) {
      S.done[lv.id] = { bonus: !!(S.done[lv.id] && S.done[lv.id].bonus) };   // an old save's bonus flag is kept as it was
      save();
    }
    const newMarble = !replaying && !wasDone ? A.MARBLES.find((m) => m.at > before && m.at <= doneCount()) : null;
    const newRoom = !replaying ? CHS.find((c, i) => !chBefore[i] && chOpen(c.id)) : null;
    mode = "show"; showing = true; renderControls();
    // the house 1.2 s grace: taps and keys in the show's first 1.2 s are ignored, then "Tap to skip" shows
    showT0 = performance.now();
    later(GRACE, () => { if (showing) $("skipNote").hidden = false; });
    if (window.MR_MUSIC) MR_MUSIC.win();
    const res = { newMarble, newRoom };
    winShow.res = res;
    if (calm()) { later(600, () => finishShow(false)); return; }
    // 1. the bells play their little tune together
    later(700, () => SND.winTune(lv.bells.length, 0, (i, k) => { ding(k % lv.bells.length); }));
    // 2. every placed piece bounces in turn, left to right, with its own sound
    const order = placed.map((p, i) => [p.x, i]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    const gap = order.length ? Math.min(320, 1300 / order.length) : 0;
    order.forEach((i, j) => later(2700 + j * gap, () => {
      const g = $("pieces").children[i]; if (!g) return;
      g.classList.remove("bounce"); void g.getBBox(); g.classList.add("bounce");
      SND.bounce(placed[i].k);
    }));
    // 3. the lanterns light one by one, sparkles all round
    later(2500, () => { banner(); marbleHop(); confetti(160, 60, 26); });
    lv.lanterns.forEach((l, i) => later(4200 + i * 320, () => { lightLantern(i); SND.lantern(); confetti(l.x, l.y + 6, 14); }));
    later(4500, () => { sparkles(); SND.sparkle(); });
    // 4. a last big burst of confetti from the middle of the board (this was the stars flying up, until 2026-12-30)
    later(5200, () => { confetti(160, 210, 30); SND.star(); });
    later(6600, () => finishShow(false));
  }
  function winShow() { /* holds the result of the last win (winShow.res) */ }
  const CONF = ["#e0574b", "#f0b94a", "#4fb0a5", "#ef6f86", "#6fa8dc", "#9d82cf"];
  function confetti(x, y, n) {
    if (calm()) return;
    let h = "";
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + 0.3, dist = 50 + (k * 37) % 60, dx = f1(Math.cos(a) * dist), dy = f1(Math.sin(a) * dist * 0.6 + 120 + (k * 23) % 60), c = CONF[k % CONF.length];
      const shape = k % 3 === 0 ? A.star(4.5, c) : k % 3 === 1 ? `<circle r="3.4" fill="${c}" stroke="#7a4e32" stroke-width="1"/>` : `<rect x="-4" y="-2.4" width="8" height="4.8" rx="1" fill="${c}" stroke="#7a4e32" stroke-width="1"/>`;
      h += `<g transform="translate(${x} ${y})"><g class="confetti" style="--dx:${dx}px;--dy:${dy}px;--rot:${(k % 2 ? 1 : -1) * (180 + k * 40)}deg;animation-delay:${(k % 4) * 0.04}s">${shape}</g></g>`;
    }
    $("fx").insertAdjacentHTML("beforeend", h);
  }
  // a ribbon banner drops in over the top of the board for the length of the show
  function banner() {
    if (calm()) return;
    const c = A.ROOMS[roomOf(lv.ch)].lantern;
    $("fx").insertAdjacentHTML("beforeend", `<g transform="translate(160 76)"><g class="win-banner"><path d="M-112 -14h-14l8 14l-8 14h14z M112 -14h14l-8 14l8 14h-14z" fill="${c}" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/>` +
      `<rect x="-112" y="-17" width="224" height="34" rx="6" fill="#fffaf3" stroke="#7a4e32" stroke-width="2.4"/><text x="0" y="6.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="19" font-weight="600" fill="#b8653a">Every bell rang!</text>` +
      `<g transform="translate(-92 0)">${A.star(8)}</g><g transform="translate(92 0)">${A.star(8)}</g></g></g>`);
  }
  function marbleHop() { if (calm()) return; const g = $("balls").firstElementChild; if (g && g.firstElementChild) g.firstElementChild.classList.add("hop"); }
  function sparkles() {
    if (calm()) return;
    const pts = [[60, 120], [250, 90], [150, 250], [70, 330], [270, 300], [170, 60]];
    $("fx").insertAdjacentHTML("beforeend", pts.map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="spark" style="animation-delay:${i * 0.09}s">${A.sparkle(1.5)}</g></g>`).join(""));
  }
  function finishShow(skipped) {
    if (!showing) return;
    winTimers.forEach(clearTimeout); winTimers = [];
    showing = false;
    $("skipNote").hidden = true;
    if (skipped) {
      SND.hush(); if (window.MR_MUSIC) MR_MUSIC.back();
      shownRung = lv.bells.map(() => true); setBellClasses(); renderInfo();
      lv.lanterns.forEach((_, i) => lightLantern(i));
      let k = 0; while (world && !world.done && k++ < 240 * 30) world.step();
      if (world) { evI = world.events.length; drawBalls(); updatePieces(); drawTrail(); }
    }
    mode = "won";
    renderInfo(); renderControls();
    showCard();
  }
  function nextIndex() {
    for (let j = lvI + 1; j < LEVELS.length; j++) if (chOpen(LEVELS[j].ch) && !S.done[LEVELS[j].id]) return j;
    for (let j = 0; j < LEVELS.length; j++) if (chOpen(LEVELS[j].ch) && !S.done[LEVELS[j].id]) return j;
    return -1;
  }
  let cardAt = 0;
  $("done").addEventListener("click", (e) => { if (performance.now() - cardAt < 380) { e.stopPropagation(); e.preventDefault(); } }, true);
  function showCard() {
    const r = winShow.res || {};
    $("dock").hidden = true; $("done").hidden = false; $("admireBack").hidden = true;
    $("doneTitle").textContent = `${lv.name}: done!`;
    $("doneLine").textContent = "Every bell rang.";
    const nw = $("doneNew");
    const news = [];
    if (r.newMarble) { news.push(`<svg viewBox="-12 -12 24 24">${A.marble(r.newMarble.id, 0, 10)}</svg><span>A new marble for your jar: ${r.newMarble.name}!</span>`); SND.unlock(0.2); }
    if (r.newRoom) news.push(`<span>${r.newRoom.name} is open!</span>`);
    nw.hidden = !news.length; nw.innerHTML = news.join("");
    cardAt = performance.now();
    const nx = nextIndex();
    $("nextBtn").hidden = nx < 0;
    $("levelsBtn").classList.toggle("btn-main", nx < 0);
    setTimeout(() => (nx >= 0 ? $("nextBtn") : $("levelsBtn")).focus({ preventScroll: true }), 50);
  }
  function endShow(quiet) {
    winTimers.forEach(clearTimeout); winTimers = []; showing = false;
    if (!quiet) SND.hush();
    $("skipNote").hidden = true; $("fx").innerHTML = "";
  }
  // a tap anywhere during the show skips to the end
  $("play").addEventListener("click", (e) => { if (showing) { e.stopPropagation(); e.preventDefault(); if (pastGrace()) finishShow(true); } }, true);
  $("play").addEventListener("pointerdown", (e) => { if (showing) { e.stopPropagation(); e.preventDefault(); } }, true);
  $("goBtn").addEventListener("click", go);
  $("nextBtn").addEventListener("click", () => { const nx = nextIndex(); if (nx >= 0) openLevel(nx); });
  $("levelsBtn").addEventListener("click", openMenu);
  $("tweakBtn").addEventListener("click", () => { backToBuild(); hint("Your build is just as you left it."); });
  $("replayBtn").addEventListener("click", () => {
    $("done").hidden = true; $("dock").hidden = false; $("fx").innerHTML = "";
    if (window.MR_MUSIC) MR_MUSIC.back();
    mode = "build"; replaying = true; startRun();
  });
  $("doneX").addEventListener("click", () => { $("done").hidden = true; $("admireBack").hidden = false; });
  $("admireBack").addEventListener("click", () => { $("admireBack").hidden = true; $("done").hidden = false; });
  // building again after a win: close the card and the board is yours (the build stays)
  function backToBuild() { if (mode === "won") { mode = "build"; $("done").hidden = true; $("admireBack").hidden = true; $("dock").hidden = false; $("fx").innerHTML = ""; renderControls(); } }

  // ---------------------------------------------------------------- the levels menu
  function roomThumb(room) {
    const vb = { workshop: "150 60 170 120", clock: "66 130 190 136", saloon: "0 280 170 130" }[room];
    return `<svg viewBox="${vb}" preserveAspectRatio="xMidYMid slice">${A.room(room).replace(/class="mr-[a-z-]+"/g, "").replace(/<g opacity="[.0-9]+">/, "<g>")}</svg>`;
  }
  const tick = `<svg viewBox="-8 -8 16 16"><circle r="6.5" fill="#8fdc9a" stroke="#7a4e32" stroke-width="1.6"/><path d="M-3 0l2 2.4l4 -4.4" fill="none" stroke="#7a4e32" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  function nextToPlay() {
    const open = LEVELS.map((l, i) => i).filter((i) => chOpen(LEVELS[i].ch));
    const first = open.find((i) => !S.done[LEVELS[i].id]);
    return first !== undefined ? first : Math.max(0, LEVELS.findIndex((l) => l.id === S.last));
  }
  const PADLOCK = `<svg viewBox="-13 -16 26 30"><path d="M-7 -2V-7a7 7 0 0 1 14 0V-2" fill="none" stroke="#7a4e32" stroke-width="3.4"/><path d="M-7 -2V-7a7 7 0 0 1 14 0V-2" fill="none" stroke="#c9b59c" stroke-width="1.4"/><rect x="-11" y="-3" width="22" height="16" rx="4" fill="#e0b450" stroke="#7a4e32" stroke-width="2.2"/><circle cy="4" r="2.4" fill="#7a4e32"/></svg>`;
  let curCh = 0;   // phones: the room whose level row shows on the menu
  function openMenu() {
    const wasShow = showing || mode === "won";
    endShow(); cancelDrag(); clearTimeout(introT); mode = "menu"; world = null;
    if (wasShow && window.MR_MUSIC) MR_MUSIC.back();
    $("play").hidden = true; $("menu").hidden = false; $("arcadeBtn").hidden = false; $("backBtn").hidden = true;
    $("plateTag").textContent = "a build-and-watch puzzle";
    setRoom("workshop");
    if (window.MR_MUSIC) MR_MUSIC.room("workshop");
    const nx = nextToPlay();
    // phones: only the current room shows its level row; the others are a one-line head (tap an open one to see it)
    if (!curCh || !chOpen(curCh)) curCh = LEVELS[nx].ch;
    $("chapters").innerHTML = CHS.map((c) => {
      const ls = LEVELS.filter((l) => l.ch === c.id), open = chOpen(c.id), d = chDone(c.id);
      const prev = CHS.find((x) => x.id === c.id - 1);
      return `<section class="chapter ch-${c.room}${open ? "" : " locked"}${c.id === curCh ? " cur" : ""}" data-ch="${c.id}"><div class="ch-head"><div class="ch-art">${roomThumb(c.room)}</div><div><h2>${c.name}</h2><p>${d} of ${ls.length} done</p></div></div>` +
        `<div class="lv-grid">${ls.map((l, j) => {
          const i = LEVELS.indexOf(l), dn = S.done[l.id];
          return `<button class="lv${dn ? " lv-done" : ""}${i === nx && open && !dn ? " next" : ""}" data-i="${i}" ${open ? "" : " disabled"} aria-label="Level ${j + 1}, ${l.name}${open ? "" : ", locked"}${dn ? ", done" : ""}"><b>${j + 1}</b><span class="lv-marks">${dn ? tick : ""}</span></button>`;
        }).join("")}</div>` +
        (open ? "" : `<div class="ch-lock">${PADLOCK}<span>Finish ${c.need} levels in ${prev.name.replace(/^The /, "the ")} to open this room. ${chDone(prev.id)} of ${c.need} so far.</span></div>`) + `</section>`;
    }).join("");
    $("goOnBtn").textContent = doneCount() ? `Play level ${LEVELS.filter((l) => l.ch === LEVELS[nx].ch).indexOf(LEVELS[nx]) + 1} of ${CHS.find((c) => c.id === LEVELS[nx].ch).name.replace(/^The /, "the ")}` : "Play";
    $("goOnBtn").dataset.i = nx;
    drawJarButton(); padRoom();
  }
  // iPad: the level menu stands in a fuller workshop drawn behind the page (art.js workshop: the bench, the half-built
  // run, the jar, a pegboard of tools; sideways the bookcase and the clock too), the menu a size up. Only on the level
  // menu; the rooms behind the board are unchanged, and since the phone menus pass, phones held upright get it too under a lighter menu (iPad wave 1, 2026-12-31).
  const PAD = window.matchMedia("(min-width: 700px) and (min-height: 700px)");
  function padRoom() {
    const de = document.documentElement, W = de.clientWidth, H = de.clientHeight, land = W > H;
    const on = !$("menu").hidden && !!window.HOUSE_PROPS && (PAD.matches || !land);   // phones upright too (phone menus pass)
    document.body.classList.toggle("mr-pad", on && PAD.matches); document.body.classList.toggle("mr-pad-l", on && PAD.matches && land);
    document.body.classList.toggle("mr-phone", on && !PAD.matches);
    let sc = $("padRoom");
    if (!on) { if (sc) sc.innerHTML = ""; return; }
    if (!sc) { sc = document.createElement("div"); sc.id = "padRoom"; sc.setAttribute("aria-hidden", "true"); document.body.insertBefore(sc, document.body.firstChild); }
    const note = document.querySelector("#menu .menu-note"), foot = (note.offsetParent ? note : $("chapters")).getBoundingClientRect().bottom, box = document.querySelector("#menu .menu-top").getBoundingClientRect();
    const o = { land, top: foot, left: box.left - 8, right: box.right + 8, skins: A.MARBLES.filter(marbleOpen).map((m) => m.id) };
    sc.innerHTML = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${A.workshop(W, H, o)}</svg>`;
  }
  addEventListener("resize", () => { if (!$("menu").hidden) padRoom(); });
  function drawJarButton() {
    const open = A.MARBLES.filter(marbleOpen);
    $("jarArt").innerHTML = A.jar(open.map((m) => m.id));
    $("jarCount").textContent = `${open.length} of ${A.MARBLES.length} marbles`;
  }
  $("chapters").addEventListener("click", (e) => {
    const h = e.target.closest(".chapter:not(.cur):not(.locked) .ch-head");
    if (h && document.body.classList.contains("mr-phone")) { curCh = +h.closest(".chapter").dataset.ch; openMenu(); }
  });
  $("chapters").addEventListener("click", (e) => { const b = e.target.closest(".lv"); if (b && chOpen(LEVELS[+b.dataset.i].ch)) openLevel(+b.dataset.i); });
  $("goOnBtn").addEventListener("click", () => openLevel(+$("goOnBtn").dataset.i || 0));
  $("backBtn").addEventListener("click", () => { if (mode === "run") stopRun(); openMenu(); });

  // ---------------------------------------------------------------- the marble jar
  function openJar() {
    $("jarGrid").innerHTML = A.MARBLES.map((m) => {
      const open = marbleOpen(m);
      return `<button data-m="${m.id}" class="${open ? "" : "locked"}" aria-pressed="${S.marble === m.id}"${open ? "" : " aria-disabled=\"true\""}>` +
        `<svg viewBox="-12 -12 24 24">${open ? A.marble(m.id, 0, 10) : `<g opacity=".28">${A.marble(m.id, 0, 10)}</g><text y="4.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="13" font-weight="600" fill="#7a4e32">?</text>`}</svg>` +
        `${open ? m.name : "?"}${open ? "" : `<small>after ${m.at} levels</small>`}</button>`;
    }).join("");
    $("jarHero").innerHTML = `<svg viewBox="-30 -30 60 60">${A.jar(A.MARBLES.filter(marbleOpen).map((m) => m.id))}</svg>`;
    openSheet("jarBack");
  }
  $("jarBtn").addEventListener("click", openJar);
  $("jarGrid").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const m = A.MARBLES.find((x) => x.id === b.dataset.m);
    if (!marbleOpen(m)) { SND.nope(); toast(`Finish ${m.at - doneCount()} more level${m.at - doneCount() === 1 ? "" : "s"} for this one`); return; }
    S.marble = m.id; save(); SND.pick();
    $("jarGrid").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.m === m.id)));
    drawJarButton(); $("plateOrn").innerHTML = `<svg viewBox="-11 -11 22 22">${A.marble(S.marble, 0, 10)}</svg>`;
  });
  ["jarX", "jarOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet($("jarBack"))));

  // ---------------------------------------------------------------- sheets: how to play, new pieces, settings
  let afterSheet = null;
  function openSheet(id) { $(id).hidden = false; const b = $(id).querySelector(".btn-main"); if (b) b.focus({ preventScroll: true }); }
  function closeSheet(el) { el.hidden = true; if (afterSheet && el.id !== "setBack") { const f = afterSheet; afterSheet = null; f(); } }
  function openHelp(then) {
    afterSheet = then || null;
    // a tiny board: a ramp catching the marble and sending it to a bell, with the dotted trail
    $("demo").innerHTML = `<svg viewBox="0 0 300 150"><rect width="300" height="150" fill="#f7ecdb"/>` +
      `<g transform="translate(40 30) scale(.8)">${A.dispenser({ x: 0, y: 0, dir: 1 })}</g>` +
      `<path d="M58 38Q100 32 122 64L166 100Q200 118 232 92" fill="none" stroke="#e0574b" stroke-width="3" stroke-linecap="round" stroke-dasharray="0.1 7" opacity=".7"/>` +
      `<g transform="translate(146 84)">${A.piece("ramp", { rot: 1 }).replace(/<g transform="rotate\(45\)">/, '<g transform="rotate(38)">')}</g>` +
      `<g transform="translate(246 82)">${A.bellShape()}</g><g transform="translate(232 92)">${A.marble("ruby", 0)}</g>` +
      `<g transform="translate(120 128)"><g transform="scale(.55)">${A.fixed({ k: "shelf", x1: -60, y1: 0, x2: 60, y2: 0 })}</g></g><text x="200" y="140" font-size="11" fill="#8a7463" font-family="Fredoka">fixed</text></svg>`;
    $("helpPeg").innerHTML = `<svg viewBox="-15 -11 30 22">${A.fixed({ k: "peg", x: 0, y: 0 })}</svg>`;
    openSheet("helpBack");
    const hs = $("helpBack").querySelector(".sheet"); if (hs) hs.scrollTop = 0;
  }
  const newQueue = [];
  function introPieces() {
    ORDER.filter((k) => lv.tray[k] && !S.seen[k]).forEach((k) => newQueue.push(k));
    showNextPiece();
  }
  function showNextPiece() {
    const k = newQueue.shift(); if (!k) return;
    S.seen[k] = 1; save();
    $("newTitle").textContent = `New piece: ${INFO[k].name}`;
    $("newArt").innerHTML = `<svg viewBox="${k === "lift" ? "-34 -34 68 68" : "-32 -32 64 64"}">${A.icon(k, lv.ch === 3)}</svg>`;
    $("newText").textContent = INFO[k].text;
    afterSheet = showNextPiece;
    openSheet("newBack");
  }
  $("newOk").addEventListener("click", () => closeSheet($("newBack")));
  $("helpBtn").addEventListener("click", () => openHelp());
  // How to play closes on a tap anywhere, on the card or around it (the house rule)
  $("helpBack").addEventListener("click", () => closeSheet($("helpBack")));
  $("setBtn").addEventListener("click", () => { drawSettings(); openSheet("setBack"); });
  ["setX", "setOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet($("setBack"))));
  document.querySelectorAll(".sheet-back").forEach((b) => b.addEventListener("click", (e) => { if (e.target === b) closeSheet(b); }));
  $("setHelp").addEventListener("click", () => { closeSheet($("setBack")); openHelp(); });
  $("clearRow").addEventListener("click", () => {
    closeSheet($("setBack"));
    if (!lv || $("play").hidden) { toast("Open a level first"); return; }
    if (mode === "run") stopRun();
    if (mode === "show") finishShow(true);
    backToBuild();
    placed = []; sel = -1; SND.remove(); edited();
    hint("The board is clear: all your pieces are back in the tray.");
  });
  function drawSettings() {
    $("soundRow").setAttribute("aria-checked", String(S.sound));
    $("musicRow").setAttribute("aria-checked", String(S.sound && MR_MUSIC.isOn()));
    $("clearRow").hidden = $("play").hidden;
  }
  $("soundRow").addEventListener("click", () => {
    S.sound = !S.sound; save(); SND.set(S.sound); MR_MUSIC.soundChanged(S.sound);
    if (S.sound) SND.pick();
    drawSettings();
  });
  $("musicRow").addEventListener("click", () => {
    if (!S.sound) { S.sound = true; save(); SND.set(true); MR_MUSIC.setOn(true); }
    else MR_MUSIC.setOn(!MR_MUSIC.isOn());
    SND.pick();
    drawSettings();
  });
  let toastT = 0;
  function toast(msg) {
    const t = $("toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("show"), 1800);
  }

  // ---------------------------------------------------------------- keys
  document.addEventListener("keydown", (e) => {
    const open = [...document.querySelectorAll(".sheet-back")].find((s) => !s.hidden);
    if (open) { if (e.key === "Escape") closeSheet(open); return; }
    if ($("play").hidden || e.ctrlKey || e.metaKey || e.altKey) return;
    if (showing) { if (e.key === " " || e.key === "Enter" || e.key === "Escape") { e.preventDefault(); if (pastGrace()) finishShow(true); } return; }
    const k = e.key;
    const onBtn = document.activeElement && document.activeElement.tagName === "BUTTON" && document.activeElement !== $("goBtn");
    if ((k === " " && !onBtn) || (k === "Enter" && document.activeElement === document.body)) { e.preventDefault(); if (mode === "won") backToBuild(); go(); return; }
    if (mode === "won") return;
    if (mode !== "build") return;
    if (k === "ArrowLeft" || k === "ArrowRight" || k === "ArrowUp" || k === "ArrowDown") {
      if (sel < 0) { if (placed.length) { sel = 0; drawPieces(); renderControls(); } e.preventDefault(); return; }
      e.preventDefault(); moveSel(k === "ArrowLeft" ? -1 : k === "ArrowRight" ? 1 : 0, k === "ArrowUp" ? -1 : k === "ArrowDown" ? 1 : 0);
    } else if (k === "q" || k === "Q" || k === ",") turn(-1);
    else if (k === "e" || k === "E" || k === ".") turn(1);
    else if ((k === "p" || k === "P") && placed.length) { e.preventDefault(); sel = (sel + 1) % placed.length; drawPieces(); renderControls(); }
    else if ((k === "Delete" || k === "Backspace") && sel >= 0) { e.preventDefault(); placed.splice(sel, 1); sel = -1; SND.remove(); edited(); }
    else if (k === "Escape" && sel >= 0) { sel = -1; drawPieces(); renderControls(); }
    else if (/^[1-7]$/.test(k)) { const kinds = ORDER.filter((x) => lv.tray[x]), kk = kinds[+k - 1]; if (kk) tapTray(kk); }
  });

  // ---------------------------------------------------------------- start
  $("plateOrn").innerHTML = `<svg viewBox="-11 -11 22 22">${A.marble(S.marble, 0, 10)}</svg>`;
  const q = /[?&]level=([a-z]\d)/.exec(location.search);
  if (q && LEVELS.some((l) => l.id === q[1])) openLevel(LEVELS.findIndex((l) => l.id === q[1])); else openMenu();

  // handles for the smoke robot, the pictures and the checks (tools/)
  window.MARBLE = {
    state: () => JSON.parse(JSON.stringify(S)),
    // a level with its recorded build placed, then Go: the whole run and the win show
    demoWin(id = "w2") {
      S.seenHelp = true; ORDER.forEach((k) => { S.seen[k] = 1; }); save();
      const i = LEVELS.findIndex((l) => l.id === id); openLevel(i);
      placed = LEVELS[i].sol.map(([k, x, y, rot]) => ({ k, x, y, rot })); edited();
      setTimeout(go, 400);
    },
    // the recorded build placed and run, frozen part way (for pictures of the trail)
    demoMid(id = "w8", secs = 2.5) {
      this.demoWin(id);
      setTimeout(() => {
        const stopAt = () => { if (world && world.t >= secs) { paused = true; drawTrail(); } else setTimeout(stopAt, 30); };
        stopAt();
      }, 420);
    },
    // a level opened with only part of its build (for pictures of a near miss)
    demoBuild(id, n) {
      S.seenHelp = true; ORDER.forEach((k) => { S.seen[k] = 1; }); save();
      const i = LEVELS.findIndex((l) => l.id === id); openLevel(i);
      placed = LEVELS[i].sol.slice(0, n === undefined ? 99 : n).map(([k, x, y, rot]) => ({ k, x, y, rot })); edited();
    },
    // pretend levels are done (for pictures of the menu and the jar)
    fakeDone(n) { LEVELS.slice(0, n).forEach((l, j) => { S.done[l.id] = { bonus: j % 3 !== 1 }; }); save(); openMenu(); },
    // every level's recorded build replayed headless with the real physics: it must fit and ring every bell (the
    // smoke robot calls this with strict = true, which throws on any miss)
    checkLevels(strict) {
      const fails = [];
      LEVELS.forEach((l) => {
        const sol = l.sol.map(([k, x, y, rot]) => ({ k, x, y, rot }));
        if (!sol.every((p, i) => P.fits(l, p, sol.filter((_, j) => j !== i)))) fails.push(l.id + " (doesn't fit)");
        else if (!P.run(l, sol).won) fails.push(l.id + " (doesn't win)");
      });
      const res = { pass: LEVELS.length - fails.length, total: LEVELS.length, fails };
      if (strict && fails.length) throw new Error("Marble Run levels not solvable: " + fails.join(", "));
      return res;
    },
    // a piece dragged over a blocked spot, frozen mid-drag (for pictures of the slide)
    demoDrag(id, k, x, y, rot = 0) {
      this.demoBuild(id);
      const L = landing(k, rot, x, y, -1);
      $("snap").innerHTML = landingView(k, rot, L);
      return L;
    },
    go, openMenu, openJar, mode: () => mode, won: () => !!(world && world.won),
  };
})();
