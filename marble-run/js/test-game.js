/* Marble Machine TEST PAGE copy of game.js (test.html only; own save key, test machines, join parts).
 *
 * Fix the machine. Each machine is already built, with a few gaps: tap a gap to turn its part. Marbles from your
 * collection pour out of the sweet jar nonstop; the moment the path joins up they run all the way through and fill
 * the jars. Misses just roll out of the machine and come back round from the sweet jar. No Go button, no timer, no
 * stars: a machine is done when every jar is full, and the win is one long show (tap to skip after 1.2 s).
 *
 * Saves in localStorage "marblerun.v1" (the key the old Marble Run used): { v: 3, sound, marble, owned: [marble ids],
 *   mm: { done: { m1: 1 } }, last, seenHelp }. An old Marble Run save keeps every marble it had earned (owned) and its
 *   sound setting; its old level progress and builds are dropped (those levels are gone). "marblerun.music" is the music.
 */
(function () {
  "use strict";
  const SAVE = "marbletest.v1";   // the test page never touches the real save
  const A = MR_ART, LV = MR_LEVELS, LEVELS = LV.LEVELS, FLOORS = LV.FLOORS;
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const f1 = (n) => Math.round(n * 10) / 10;
  const U = 100, F = 18, SC = U / 92;   // a cell is 100 units; the frame is 18; parts are drawn 92 high
  const CAP = 12, SPEED = 190, EVERY = 0.25;   // marbles a jar holds, how fast they roll, how often one pours

  // ---------------------------------------------------------------- saving
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE)); } catch (e) { /* unreadable: start fresh */ }
    if (!s || typeof s !== "object" || Array.isArray(s)) s = {};
    if (s.v !== 3) {
      // an old Marble Run save: keep the marbles it earned (one every 3 levels) and its settings, drop the old levels
      const old = s.done && typeof s.done === "object" && !Array.isArray(s.done) ? Object.keys(s.done).length : 0;
      s = { v: 3, sound: s.sound, marble: s.marble, owned: A.MARBLES.filter((m) => m.at <= old).map((m) => m.id), seenHelp: false };
    }
    if (!Array.isArray(s.owned)) s.owned = [];
    s.owned = s.owned.filter((id) => A.MARBLES.some((m) => m.id === id));
    if (!s.mm || typeof s.mm !== "object" || Array.isArray(s.mm)) s.mm = {};
    if (!s.mm.done || typeof s.mm.done !== "object" || Array.isArray(s.mm.done)) s.mm.done = {};
    Object.keys(s.mm.done).forEach((k) => { if (!LEVELS.some((l) => l.id === k)) delete s.mm.done[k]; });
    if (typeof s.sound !== "boolean") s.sound = true;
    if (!A.MARBLES.some((m) => m.id === s.marble)) s.marble = "ruby";
    return s;
  }
  const S = load();
  function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  save();
  const doneCount = () => Object.keys(S.mm.done).length;
  const marbleOpen = (m) => m.at === 0 || S.owned.includes(m.id) || doneCount() >= m.at;
  const openSkins = () => A.MARBLES.filter(marbleOpen).map((m) => m.id);
  if (!marbleOpen(A.MARBLES.find((m) => m.id === S.marble))) S.marble = "ruby";
  const flDone = (f) => LEVELS.filter((l) => l.floor === f && S.mm.done[l.id]).length;
  const flOpen = (f) => { const x = FLOORS.find((y) => y.id === f); return !x.need || flDone(f - 1) >= x.need; };

  SND.set(S.sound);
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------------------------------------------------------- the machine being played
  let L = null, lvI = 0, state = [], hist = [], mode = "menu";
  let paths = {}, marbles = [], loose = [], jarN = {}, jarRes = {}, jarIn = {}, spawnT = 0, skinI = 0, classI = 0, lastT = 0, lastClink = 0, lastTip = 0;
  let G = null, hintGap = -1;   // the board's geometry for this machine; the gap the hint is pointing at
  let winTimers = [], showing = false, introT = 0;
  const jarCols = () => Object.keys(L.jars).map(Number);

  function geom(l) {
    const n = l.n, bw = n * U + 2 * F, jarTop = bw + 44, ledgeY = jarTop + A.JAR_H;
    return { n, bw, H: ledgeY + 14, jarTop, ledgeY, cx: (c) => F + c * U + U / 2, cy: (r) => F + r * U + U / 2 };
  }
  // a part in its cell: the drawing and the marble's way through, in board units
  // the candy funnel: marbles from the left, right and/or top all drop out of the bottom
  const pipeS = (d, fill, w) => `<path d="${d}" fill="none" stroke="${A.O}" stroke-width="${w + 4.4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const caneS = (d) => `<path d="${d}" fill="none" stroke="${A.O}" stroke-width="12.4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${A.C.cream}" stroke-width="8" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${A.C.red}" stroke-width="8" stroke-dasharray="5 6"/>`;
  function joinPart(ins, inn) {
    let s = "";
    if (ins.includes("N")) s += pipeS("M0 -48V16", A.C.brass, 15);
    if (ins.includes("W")) s += caneS("M-46 19H-15");
    if (ins.includes("E")) s += caneS("M46 19H15");
    s += pipeS("M0 32V48", A.C.brass, 16) + `<path d="M-19 14H19L8 34H-8Z" fill="${A.C.wrap}" stroke="${A.O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M9 15H17L7 32H3Z" fill="${A.C.wrapD}"/><path d="M-19 14H19L8 34H-8Z" fill="none" stroke="${A.O}" stroke-width="2.2" stroke-linejoin="round"/><path d="M-11 21H11" stroke="${A.C.wrapD}" stroke-width="1.4"/>`;
    const route = inn === "N" ? [[0, -46], [0, 30], [0, 46]] : inn === "E" ? [[44, A.PY], [14, A.PY], [4, 18], [0, 30], [0, 46]] : [[-44, A.PY], [-14, A.PY], [-4, 18], [0, 30], [0, 46]];
    return { svg: s, route };
  }
  // the switch box (redraw 2026-12-31, replaces the caramel chute's kettle): a pipe comes in from one side, a brass
  // box with a cream dial whose red arrow points the way out (straight across, or down); the unused side is capped
  function switchPart(inS, outS) {
    const mir = inS === "E", down = outS === "S", O = A.O, C = A.C;
    let s = pipeS("M-48 10H-16", C.brass, 16);
    if (down) s += pipeS("M0 26V48", C.brass, 16); else s += pipeS("M16 10H48", C.brass, 16);
    s += `<rect x="-19" y="-9" width="38" height="38" rx="9" fill="${C.brass}" stroke="${O}" stroke-width="2.4"/>`;
    if (down) s += `<rect x="17" y="3" width="5" height="14" rx="2" fill="${C.brassD}" stroke="${O}" stroke-width="1.8"/>`;
    else s += `<rect x="-7" y="27" width="14" height="5" rx="2" fill="${C.brassD}" stroke="${O}" stroke-width="1.8"/>`;
    s += `<circle cx="0" cy="10" r="13" fill="${C.cream}" stroke="${O}" stroke-width="2.2"/>`;
    const arrow = `<path d="M-7 -3.2H2V-8L10 0L2 8V3.2H-7Z" fill="${C.red}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    s += `<g class="crank" transform="translate(0 10) rotate(${down ? 90 : 0})">${arrow}</g>`;
    const route = down ? [[-44, A.PY], [-4, A.PY], [0, 14], [0, 46]] : [[-44, A.PY], [44, A.PY]];
    return mir ? { svg: `<g transform="scale(-1 1)">${s}</g>`, route: route.map(([x, y]) => [-x, y]) } : { svg: s, route };
  }
  // the brass elbow without its red valve wheel (Jaime: the floating pink circles served no purpose)
  function elbowPart(outS) {
    const O = A.O, C = A.C;
    const col = (x, y, v) => (v ? `<rect x="${x - 11.5}" y="${y - 3.5}" width="23" height="7" rx="2" fill="${C.brassL}" stroke="${O}" stroke-width="2"/>` : `<rect x="${x - 3.5}" y="${y - 11.5}" width="7" height="23" rx="2" fill="${C.brassL}" stroke="${O}" stroke-width="2"/>`);
    const s = pipeS("M0 -48V-2Q0 10 12 10H48", C.brass, 19) + `<path d="M-5 -46V-4Q-5 4 2 6" fill="none" stroke="${C.brassD}" stroke-width="3" stroke-linecap="round"/>` + col(0, -34, true) + col(32, 10, false);
    const route = [[0, -46], [0, -2], [3, 7], [12, A.PY], [44, A.PY]];
    return outS === "W" ? { svg: `<g transform="scale(-1 1)">${s}</g>`, route: route.map(([x, y]) => [-x, y]) } : { svg: s, route };
  }
  // the gumball globe holds only this machine's colours
  function gumPart(inS, outS) {
    const p = A.part("gum", inS, outS), cols = L ? L.classes.filter((k) => A.COLS[k]) : [];
    if (!cols.length) return p;
    let k = 0;
    const svg = p.svg.replace(/(<g clip-path="url\(#gg\d+\)">)(.*?)(<\/g>)/, (m, a, mid, b) => a + mid.replace(/fill="#[0-9a-fA-F]{6}"/g, () => `fill="${A.COLS[cols[k++ % cols.length]][0]}"`) + b);
    return { svg, route: p.route };
  }
  const partSvg = (kind, inS, outS, ins) => (kind === "trough" ? switchPart(inS, outS) : kind === "lolly" ? joinPart(ins || inS, inS) : kind === "elbow" ? elbowPart(outS) : kind === "gum" ? gumPart(inS, outS) : A.part(kind, inS, outS));
  function partAt(i, out, inn) {
    const cell = L.cells[i];
    const p = cell.kind === "join" ? joinPart(cell.ins, inn || cell.ins[0]) : cell.kind === "trough" ? switchPart(cell.in, out) : cell.kind === "lolly" ? joinPart(cell.ins, cell.in) : cell.kind === "elbow" ? elbowPart(out) : cell.kind === "gum" ? gumPart(cell.in, out) : cell.kind === "hop" ? A.part("hop", out === "W" ? "E" : "W", out)
      : cell.kind === "sorter" ? A.part("sorter", "N", out, { side: cell.side, colour: cell.colour }) : A.part(cell.kind, cell.in, out);
    const x = G.cx(cell.c), y = G.cy(cell.r);
    return { svg: p.svg, x, y, route: p.route.map(([px, py]) => [x + px * SC, y + py * SC]) };
  }
  // which marbles are which colour: a sorting colour streams its glass marble; "other" (in a machine with a rainbow
  // jar) streams red, the glass colours this machine doesn't sort, and every special marble from the player's jar
  const GSKIN = { pink: "g-pink", blue: "g-blue", sun: "g-sun", green: "g-green", plum: "g-plum", orange: "g-orange" };
  function otherSkins() {
    const sorted = L.classes.filter((k) => k !== LV.OTHER), g = ["ruby"].concat(Object.keys(GSKIN).filter((k) => !sorted.includes(k)).map((k) => GSKIN[k]));
    const sp = openSkins().filter((s) => s !== "ruby"), out = [];
    for (let i = 0; i < Math.max(g.length, sp.length); i++) { if (g[i]) out.push(g[i]); if (sp[i]) out.push(sp[i]); }
    return out;
  }
  let OTHER_SKINS = [];
  const skinFor = (k) => (k === LV.OTHER ? OTHER_SKINS[skinI++ % OTHER_SKINS.length] : GSKIN[k]);

  // ---------------------------------------------------------------- the marbles' paths, one per colour
  function buildPath(k) {
    const fl = LV.flow(L, state, k), pts = [], start = {};
    const add = (q) => { const l = pts[pts.length - 1]; if (!l || Math.hypot(l[0] - q[0], l[1] - q[1]) > 0.01) pts.push(q); };
    fl.steps.forEach((st) => { const r = partAt(st.i, st.out, st.inn).route; start[st.i] = pts.length ? lenTo(pts) : 0; r.forEach(add); });
    let spillAt = Infinity, jar = null;
    if (fl.end.jar !== undefined) { jar = fl.end.jar; add([G.cx(jar), G.jarTop - 12]); }
    else {
      // off the machine: the marble rolls on a little, drops and fades (it comes back round from the sweet jar)
      const e = pts[pts.length - 1], o = fl.end.out;
      spillAt = lenTo(pts);
      if (o === "S") { add([e[0], e[1] + 30]); add([e[0], e[1] + 70]); }
      else { const s = o === "E" ? 1 : -1; add([e[0] + s * 14, e[1] + 3]); add([e[0] + s * 30, e[1] + 24]); add([e[0] + s * 38, e[1] + 66]); }
    }
    const p = mkPath(pts);
    return Object.assign(p, { start, spillAt, jar, steps: fl.steps, ok: jar !== null && LV.takes(L.jars[jar], k) });
  }
  function buildPaths() { paths = {}; L.classes.forEach((k) => { paths[k] = buildPath(k); }); }
  function lenTo(pts) { let s = 0; for (let k = 1; k < pts.length; k++) s += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]); return s; }
  function posOn(p, d) {
    if (d <= 0) return p.pts[0];
    let k = 1; while (k < p.cum.length - 1 && p.cum[k] < d) k++;
    const a = p.pts[k - 1], b = p.pts[k], seg = p.cum[k] - p.cum[k - 1] || 1, t = Math.min(1, (d - p.cum[k - 1]) / seg);
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  }
  const mkPath = (pts) => { const cum = [0]; for (let k = 1; k < pts.length; k++) cum.push(cum[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1])); return { pts, cum, total: cum[cum.length - 1] }; };
  const allOk = () => L.classes.every((k) => paths[k].ok) || LV.works(L, state);
  // the hint: the first gap set differently from the answer along the way of a colour that doesn't reach its jar
  function hintTarget() {
    for (const k of L.classes) {
      if (paths[k].ok) continue;
      const st = paths[k].steps.find((s) => L.cells[s.i].gap && state[s.i] !== L.cells[s.i].out);
      if (st) return st.i;
    }
    const i = L.cells.findIndex((c, q) => c.gap && state[q] !== c.out);
    return i;
  }

  // ---------------------------------------------------------------- drawing
  function drawBoard() {
    const svg = $("board");
    svg.setAttribute("viewBox", `0 0 ${G.bw} ${G.H}`);
    let back = A.frame(G.bw, G.bw);
    // a chute from each way out of the bottom row down into its jar
    jarCols().forEach((c) => { const x = G.cx(c); back += `<path d="M${x} ${G.bw - 20}V${G.jarTop - 6}" fill="none" stroke="${A.O}" stroke-width="20.4"/><path d="M${x} ${G.bw - 20}V${G.jarTop - 6}" fill="none" stroke="${A.C.brass}" stroke-width="16"/>` +
      `<path d="M${x - 16} ${G.jarTop - 20}H${x + 16}L${x + 9} ${G.jarTop - 4}H${x - 9}Z" fill="${A.C.brassL}" stroke="${A.O}" stroke-width="2" stroke-linejoin="round"/>`; });
    back += A.ledge(G.bw, G.ledgeY, [!(0 in L.jars), !((L.n - 1) in L.jars)]);
    G.jars = {}; jarCols().forEach((c) => { G.jars[c] = A.bigJar(G.cx(c), G.jarTop, L.jars[c]); });
    back += jarCols().map((c) => G.jars[c].back).join("");
    L.cells.forEach((c, i) => { if (c.gap || (L.hidden && c.kind !== "hop")) back += A.socket(G.cx(c.c), G.cy(c.r), U, i === hintGap && mode === "play"); });
    $("bg").innerHTML = back;
    let parts = "", ui = "";
    L.cells.forEach((c, i) => {
      const p = partAt(i, state[i]);
      parts += `<g class="part${c.gap ? " gap" : ""}" data-i="${i}" transform="translate(${f1(p.x)} ${f1(p.y)})"><g class="pbody"><g transform="scale(${f1(SC * 1000) / 1000})">${p.svg}</g></g>${c.gap ? `<rect class="hit" x="-50" y="-50" width="100" height="100" fill="transparent"/>` : ""}</g>`;
      if (c.gap && !L.hidden) ui += A.badge(p.x + U / 2 - 13, p.y - U / 2 + 13);
    });
    $("parts").innerHTML = parts;
    $("ui").innerHTML = ui;
    drawJars();
  }
  function drawJars() {
    let s = "";
    jarCols().forEach((c) => { jarIn[c].forEach((m) => { s += `<g transform="translate(${f1(m.x)} ${f1(m.y)})">${A.marble(m.skin, m.spin, 8)}</g>`; }); });
    $("jarMarbles").innerHTML = s;
    $("jarFront").innerHTML = jarCols().map((c) => G.jars[c].front).join("");
  }
  // the heap in the sweet jar: every colour this machine pours
  function heapSvg() {
    const h = L.cells[0], x = G.cx(h.c), y = G.cy(h.r), mir = h.out === "W" ? -1 : 1;
    const sk = L.classes.map((k) => (k === LV.OTHER ? null : GSKIN[k])).filter(Boolean).concat(L.rainbow ? OTHER_SKINS.slice(0, 4) : []);
    return A.HEAP.map(([hx, hy], k) => `<g transform="translate(${f1(x + mir * hx * SC)} ${f1(y + hy * SC)})">${A.marble(sk[k % sk.length], k * 50, 8)}</g>`).join("");
  }
  function drawMarbles() {
    let s = heapSvg();
    marbles.forEach((m) => {
      const p = m.leg || paths[m.k], [x, y] = posOn(p, m.d);
      let op = 1;
      if (!m.leg && m.d > p.spillAt) op = Math.max(0, 1 - (m.d - p.spillAt) / (p.total - p.spillAt + 1));
      s += `<g transform="translate(${f1(x)} ${f1(y)})"${op < 1 ? ` opacity="${op.toFixed(2)}"` : ""}>${A.marble(m.skin, m.spin, 8)}</g>`;
    });
    loose.forEach((m) => { s += `<g transform="translate(${f1(m.x)} ${f1(m.y)})" opacity="${Math.max(0, 1 - m.t / 0.8).toFixed(2)}">${A.marble(m.skin, m.spin, 8)}</g>`; });
    $("marbles").innerHTML = s;
  }

  // ---------------------------------------------------------------- opening a machine
  function openLevel(i) {
    endShow(true); clearTimeout(introT);
    lvI = i; L = LEVELS[i]; G = geom(L);
    S.last = L.id; save();
    state = LV.startState(L); hist = []; hintGap = -1;
    marbles = []; loose = []; spawnT = 0; skinI = 0; classI = 0;
    OTHER_SKINS = otherSkins();
    jarN = {}; jarRes = {}; jarIn = {}; jarCols().forEach((c) => { jarN[c] = 0; jarRes[c] = 0; jarIn[c] = []; });
    mode = "play";
    buildPaths();
    $("menu").hidden = true; $("play").hidden = false; $("arcadeBtn").hidden = true; $("backBtn").hidden = false;
    $("done").hidden = true; $("admireBack").hidden = true; $("tools").hidden = false;
    const fl = FLOORS.find((f) => f.id === L.floor);
    $("plateTag").textContent = `Test ${L.set}${L.num - LEVELS.findIndex((x) => x.set === L.set)} · ${fl.name.split(": ")[1]}`;
    drawBoard(); drawMarbles();
    tip();
    if (window.MR_MUSIC) MR_MUSIC.room("clock");
    introT = setTimeout(() => { if (!$("play").hidden && !S.seenHelp) { S.seenHelp = true; save(); openHelp(); } }, 250);
  }
  // tips for the first three machines only
  const TIPS = ["Turn the part so the marbles reach the jar.", "A sorter drum sends its colour out the side.", "The rainbow jar takes every colour."];
  function tip(t) { $("hintLine").textContent = t !== undefined ? t : L.tip || ""; }

  // ---------------------------------------------------------------- turning a gap
  function turnTo(i, to, record) {
    const was = state[i], old = paths;
    if (record) hist.push([i, was]);
    state[i] = to;
    buildPaths();
    // marbles already past this part fall out and fade; the ones before it roll on as they were
    marbles = marbles.filter((m) => {
      if (m.leg) return true;
      const p = old[m.k], cut = p.start[i] !== undefined ? p.start[i] : Infinity;
      if (m.d < cut) return true;
      const [x, y] = posOn(p, m.d);
      loose.push({ x, y, vx: (Math.random() - 0.5) * 60, vy: -40, t: 0, skin: m.skin, spin: m.spin });
      return false;
    });
    hintGap = -1;
    drawBoard();
    const g = $("parts").querySelector(`.part[data-i="${i}"] .pbody`);
    if (g && !calm()) { g.classList.remove("swing"); void g.getBBox(); g.classList.add("swing"); }
    SND.turn(1);
    hideHintBubble();
    if (false && allOk()) tip("That's it! Watch the marbles fill the jar.");
  }
  function tapGap(i) {
    if (mode !== "play") return;
    const c = L.cells[i];
    turnTo(i, c.choices[(c.choices.indexOf(state[i]) + 1) % c.choices.length], true);
  }
  $("board").addEventListener("click", (e) => {
    const g = e.target.closest(".part.gap");
    if (g) tapGap(+g.dataset.i);
  });
  $("undoBtn").addEventListener("click", () => {
    if (mode !== "play") return;
    const h = hist.pop();
    if (!h) { SND.nope(); toast("Nothing to undo yet"); return; }
    turnTo(h[0], h[1], false);
  });
  $("restartBtn").addEventListener("click", () => { if (mode === "play" || mode === "won") openLevel(lvI); });
  // a hint: the part to turn glows, with a bubble showing the way it should face (the glow is only ever the hint's)
  let hintT = 0;
  function hideHintBubble() { clearTimeout(hintT); $("hintFx").innerHTML = ""; if (hintGap >= 0 && mode === "play") { hintGap = -1; drawBoard(); } }
  $("hintBtn").addEventListener("click", () => {
    if (mode !== "play") return;
    const i = hintTarget();
    if (i < 0) { toast("It works! Watch the jars fill up."); return; }
    hideHintBubble();
    hintGap = i; drawBoard();
    const c = L.cells[i], x = G.cx(c.c), y = G.cy(c.r) - U / 2 - 8;
    const p = partSvg(c.kind, c.in, c.out, c.ins);
    const bx = Math.max(56, Math.min(G.bw - 56, x)), by = c.r === 0 ? G.cy(c.r) + U / 2 + 50 : y - 40;   // above the gap, or below it on the top row
    $("hintFx").innerHTML = `<g class="hint-bubble" transform="translate(${f1(bx)} ${f1(by)})"><rect x="-52" y="-46" width="104" height="92" rx="16" fill="${A.C.cream}" stroke="${A.O}" stroke-width="2.6"/>` +
      `<rect x="-36" y="-40" width="72" height="66" rx="10" fill="${A.C.socket}"/><g transform="translate(0 -7) scale(.68)">${p.svg}</g>` +
      `<text y="40" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="13" font-weight="600" fill="#5a4636">Turn it like this</text></g>`;
    SND.pick();
    hintT = setTimeout(hideHintBubble, 3600);
  });

  // ---------------------------------------------------------------- the stream (every frame)
  function frame(now) {
    const dt = Math.min(0.05, lastT ? (now - lastT) / 1000 : 0);
    lastT = now;
    if (L && !$("play").hidden && (mode === "play" || mode === "show")) {
      step(dt);
      drawMarbles();
    }
    requestAnimationFrame(frame);
  }
  function step(dt) {
    if (mode === "play") {
      spawnT -= dt;
      if (spawnT <= 0 && marbles.length < 90) {
        spawnT = EVERY;
        const k = L.classes[classI++ % L.classes.length];
        marbles.push({ d: 0, k, skin: skinFor(k), spin: 0 });
      }
    }
    const keep = [];
    marbles.forEach((m) => {
      m.d += SPEED * dt; m.spin = (m.spin + SPEED * dt * 6) % 360;
      if (m.leg) {
        if (m.d >= m.leg.total) { if (m.tip) tipOut(m, m.leg.pts[m.leg.pts.length - 1]); else landIn(m); return; }
        keep.push(m); return;
      }
      const p = paths[m.k];
      if (m.d >= p.total) {
        if (p.jar === null) return;   // rolled off the machine: back round to the sweet jar
        const c = p.jar, x = G.cx(c);
        if (p.ok && jarRes[c] < CAP) {
          const slot = A.jarSlots(x, G.jarTop)[jarRes[c]];
          jarRes[c]++;
          m.jar = c; m.slot = slot; m.leg = mkPath([[x, G.jarTop - 12], [x, G.jarTop + 6], slot]);
        } else {
          // the wrong colour (or a full jar): it bounces on the lid and tips back out
          m.tip = true; m.leg = mkPath([[x, G.jarTop - 12], [x, G.jarTop - 14]]);
        }
        m.d = 0;
      }
      keep.push(m);
    });
    marbles = keep;
    loose = loose.filter((m) => { m.t += dt; m.vy += 900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; return m.t < 0.8; });
  }
  function tipOut(m, at) {
    const s = (Math.round(at[0]) % 2 ? 1 : -1);
    loose.push({ x: at[0], y: at[1], vx: s * (70 + Math.random() * 40), vy: -230, t: 0, skin: m.skin, spin: m.spin });
    const t = performance.now();
    if (t - lastTip > 700 && mode === "play") { lastTip = t; SND.nope(); }
  }
  function landIn(m) {
    jarN[m.jar]++;
    jarIn[m.jar].push({ x: m.slot[0], y: m.slot[1], skin: m.skin, spin: m.spin });
    drawJars();
    const t = performance.now();
    if (t - lastClink > 110) { lastClink = t; SND.drop(); }
    if (mode === "play" && jarCols().every((c) => jarN[c] >= CAP)) won();
  }
  requestAnimationFrame(frame);

  // ---------------------------------------------------------------- the win show: one build to one finale
  function later(ms, f) { winTimers.push(setTimeout(f, ms)); }
  const GRACE = 1200;
  let showT0 = 0, winRes = null;
  const pastGrace = () => performance.now() - showT0 >= GRACE;
  function won() {
    const before = doneCount(), was = !!S.mm.done[L.id];
    S.mm.done[L.id] = 1;
    const openBefore = A.MARBLES.filter((m) => m.at === 0 || S.owned.includes(m.id) || before >= m.at).map((m) => m.id);
    save();
    winRes = { newMarble: was ? null : A.MARBLES.find((m) => !openBefore.includes(m.id) && marbleOpen(m)) || null };
    mode = "show"; showing = true; hideHintBubble(); tip("");
    drawBoard();
    showT0 = performance.now();
    later(GRACE, () => { if (showing) $("skipNote").hidden = false; });
    if (window.MR_MUSIC) MR_MUSIC.win();
    if (calm()) { later(700, () => finishShow(false)); return; }
    const cols = jarCols();
    // 1. each jar's lid hops and settles, one after another
    cols.forEach((c, j) => later(250 + j * 380, () => {
      const lid = $("jarFront").querySelectorAll(".jar-lid")[j]; if (lid) { lid.classList.remove("pop"); void lid.getBBox(); lid.classList.add("pop"); }
      SND.star(); burst(G.cx(c), G.jarTop - 4, 8);
    }));
    // 2. a wave runs through the machine, from the sweet jar outwards: each part bounces with a rising note
    const order = L.cells.map((c, i) => i), t2 = 450 + cols.length * 380, gap = Math.min(200, 2200 / order.length);
    order.forEach((i, k) => later(t2 + k * gap, () => {
      const g = $("parts").querySelector(`.part[data-i="${i}"] .pbody`);
      if (g) { g.classList.remove("swing", "bounce"); void g.getBBox(); g.classList.add("bounce"); }
      SND.bell(k);
    }));
    const t3 = t2 + order.length * gap + 250;
    // 3. the banner drops in and every jar sends up confetti
    later(t3, () => { banner(); cols.forEach((c) => burst(G.cx(c), G.jarTop + 20, 16)); SND.sparkle(); SND.winTune(6, 0.2); });
    // 4. the finale: the parts sway, the jars hop, one big burst from the middle of the machine
    later(t3 + 1300, () => {
      $("parts").querySelectorAll(".pbody").forEach((g) => g.classList.add("glad"));
      $("jarMarbles").classList.add("hop");
      burst(G.bw / 2, G.bw / 2, 34); SND.star(); SND.unlock(0.15);
    });
    later(t3 + 2900, () => finishShow(false));
  }
  const CONF = ["#e0566a", "#f2b84b", "#f4a7b3", "#fffaf3", "#e2b65c", "#9d82cf"];
  function burst(x, y, n) {
    if (calm()) return;
    let h = "";
    for (let k = 0; k < n; k++) {
      const a = (k / n) * Math.PI * 2 + 0.3, dist = 40 + (k * 37) % 60, dx = f1(Math.cos(a) * dist), dy = f1(Math.sin(a) * dist * 0.7 + 80 + (k * 23) % 50), c = CONF[k % CONF.length];
      const shape = k % 3 === 0 ? A.star(5, c) : k % 3 === 1 ? `<circle r="3.6" fill="${c}" stroke="#7a4e32" stroke-width="1"/>` : `<rect x="-4" y="-2.4" width="8" height="4.8" rx="1" fill="${c}" stroke="#7a4e32" stroke-width="1"/>`;
      h += `<g transform="translate(${f1(x)} ${f1(y)})"><g class="confetti" style="--dx:${dx}px;--dy:${dy}px;--rot:${(k % 2 ? 1 : -1) * (180 + k * 40)}deg;animation-delay:${(k % 4) * 0.04}s">${shape}</g></g>`;
    }
    $("fx").insertAdjacentHTML("beforeend", h);
  }
  function banner() {
    if (calm()) return;
    const x = G.bw / 2;
    $("fx").insertAdjacentHTML("beforeend", `<g transform="translate(${x} ${f1(G.bw * 0.42)})"><g class="win-banner"><path d="M-140 -15h-16l9 15l-9 15h16z M140 -15h16l-9 15l9 15h-16z" fill="${A.C.red}" stroke="#7a4e32" stroke-width="2" stroke-linejoin="round"/>` +
      `<rect x="-140" y="-19" width="280" height="38" rx="8" fill="#fffaf3" stroke="#7a4e32" stroke-width="2.6"/><text x="0" y="7" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="21" font-weight="600" fill="#c2405a">The machine works!</text>` +
      `<g transform="translate(-122 0)">${A.star(8)}</g><g transform="translate(122 0)">${A.star(8)}</g></g></g>`);
  }
  function finishShow(skipped) {
    if (!showing) return;
    winTimers.forEach(clearTimeout); winTimers = [];
    showing = false; $("skipNote").hidden = true;
    if (skipped) { SND.hush(); if (window.MR_MUSIC) MR_MUSIC.back(); }
    mode = "won";
    marbles = []; loose = [];
    $("fx").innerHTML = "";
    drawBoard(); drawMarbles();
    showCard();
  }
  function endShow(quiet) {
    winTimers.forEach(clearTimeout); winTimers = []; showing = false;
    if (!quiet) SND.hush();
    $("skipNote").hidden = true; $("fx").innerHTML = ""; $("jarMarbles").classList.remove("hop");
  }
  const nextIndex = () => {
    for (let j = lvI + 1; j < LEVELS.length; j++) if (flOpen(LEVELS[j].floor) && !S.mm.done[LEVELS[j].id]) return j;
    for (let j = 0; j < LEVELS.length; j++) if (flOpen(LEVELS[j].floor) && !S.mm.done[LEVELS[j].id]) return j;
    return lvI + 1 < LEVELS.length && flOpen(LEVELS[lvI + 1].floor) ? lvI + 1 : -1;
  };
  let cardAt = 0;
  function showCard() {
    $("tools").hidden = true; $("done").hidden = false; $("admireBack").hidden = true;
    $("doneTitle").textContent = `Machine ${L.num}: done!`;
    $("doneLine").textContent = "Every jar is full.";
    const r = winRes || {}, nw = $("doneNew");
    nw.hidden = !r.newMarble;
    nw.innerHTML = r.newMarble ? `<svg viewBox="-12 -12 24 24">${A.marble(r.newMarble.id, 0, 10)}</svg><span>A new marble for your jar: ${r.newMarble.name}! It pours through every machine now.</span>` : "";
    if (r.newMarble) SND.unlock(0.2);
    cardAt = performance.now();
    const nx = nextIndex();
    $("nextBtn").hidden = nx < 0;
    $("levelsBtn").classList.toggle("btn-main", nx < 0);
    setTimeout(() => (nx >= 0 ? $("nextBtn") : $("levelsBtn")).focus({ preventScroll: true }), 50);
  }
  function admire() { $("done").hidden = true; $("admireBack").hidden = false; }
  $("done").addEventListener("click", (e) => { if (performance.now() - cardAt < 380) { e.stopPropagation(); e.preventDefault(); } }, true);
  // a tap anywhere during the show skips to the end (after the 1.2 s grace)
  $("play").addEventListener("click", (e) => { if (showing) { e.stopPropagation(); e.preventDefault(); if (pastGrace()) finishShow(true); } }, true);
  $("play").addEventListener("pointerdown", (e) => { if (showing) { e.stopPropagation(); e.preventDefault(); } }, true);
  // a tap around the win card closes it to admire the machine, like the close button
  $("play").addEventListener("click", (e) => { if (mode === "won" && !$("done").hidden && !$("done").contains(e.target) && performance.now() - cardAt > 380) admire(); });
  $("nextBtn").addEventListener("click", () => { const nx = nextIndex(); if (nx >= 0) openLevel(nx); });
  $("againBtn").addEventListener("click", () => openLevel(lvI));
  $("levelsBtn").addEventListener("click", openMenu);
  $("doneX").addEventListener("click", admire);
  $("admireBack").addEventListener("click", () => { $("admireBack").hidden = true; $("done").hidden = false; });

  // ---------------------------------------------------------------- the machines menu
  const tick = `<svg viewBox="-8 -8 16 16"><circle r="6.5" fill="#8fdc9a" stroke="#7a4e32" stroke-width="1.6"/><path d="M-3 0l2 2.4l4 -4.4" fill="none" stroke="#7a4e32" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const PADLOCK = `<svg viewBox="-13 -16 26 30"><path d="M-7 -2V-7a7 7 0 0 1 14 0V-2" fill="none" stroke="#7a4e32" stroke-width="3.4"/><path d="M-7 -2V-7a7 7 0 0 1 14 0V-2" fill="none" stroke="#c9b59c" stroke-width="1.4"/><rect x="-11" y="-3" width="22" height="16" rx="4" fill="#e2b65c" stroke="#7a4e32" stroke-width="2.2"/><circle cy="4" r="2.4" fill="#7a4e32"/></svg>`;
  function nextToPlay() {
    const open = LEVELS.map((l, i) => i).filter((i) => flOpen(LEVELS[i].floor));
    const first = open.find((i) => !S.mm.done[LEVELS[i].id]);
    return first !== undefined ? first : Math.max(0, LEVELS.findIndex((l) => l.id === S.last));
  }
  function openMenu() {
    const wasShow = showing || mode === "won";
    endShow(); clearTimeout(introT); mode = "menu"; L = null;
    if (wasShow && window.MR_MUSIC) MR_MUSIC.back();
    $("play").hidden = true; $("menu").hidden = false; $("arcadeBtn").hidden = false; $("backBtn").hidden = true;
    $("plateTag").textContent = "test machines";
    if (window.MR_MUSIC) MR_MUSIC.room("clock");
    const nx = nextToPlay();
    $("chapters").innerHTML = FLOORS.map((f) => {
      const ls = LEVELS.filter((l) => l.floor === f.id), open = flOpen(f.id), d = flDone(f.id), prev = FLOORS.find((x) => x.id === f.id - 1);
      return `<section class="chapter${open ? "" : " locked"}"><div class="ch-head"><div class="ch-art">${A.floorIcon([1, 3, 2][f.id - 1])}</div><div><h2>${f.name}</h2><p>${d} of ${ls.length} done</p></div></div>` +
        `<div class="lv-grid">${ls.map((l) => {
          const i = LEVELS.indexOf(l), dn = S.mm.done[l.id];
          return `<button class="lv${dn ? " lv-done" : ""}${i === nx && open && !dn ? " next" : ""}" data-i="${i}"${open ? "" : " disabled"} aria-label="Machine ${l.num}${open ? "" : ", locked"}${dn ? ", done" : ""}"><b>${l.num}</b><span class="lv-marks">${dn ? tick : ""}</span></button>`;
        }).join("")}</div>` +
        (open ? "" : `<div class="ch-lock">${PADLOCK}<span>Finish ${f.need} machines on ${prev.name.replace(/^The /, "the ")} to open this floor. ${flDone(prev.id)} of ${f.need} so far.</span></div>`) + `</section>`;
    }).join("");
    $("goOnBtn").textContent = doneCount() ? `Play machine ${LEVELS[nx].num}` : "Play";
    $("goOnBtn").dataset.i = nx;
    drawJarButton();
  }
  function drawJarButton() {
    const open = A.MARBLES.filter(marbleOpen);
    $("jarArt").innerHTML = A.jar(open.map((m) => m.id));
    $("jarCount").textContent = `${open.length} of ${A.MARBLES.length} marbles`;
  }
  $("chapters").addEventListener("click", (e) => { const b = e.target.closest(".lv"); if (b && !b.disabled) openLevel(+b.dataset.i); });
  $("goOnBtn").addEventListener("click", () => openLevel(+$("goOnBtn").dataset.i || 0));
  $("backBtn").addEventListener("click", openMenu);

  // ---------------------------------------------------------------- the marble jar
  function openJar() {
    $("jarGrid").innerHTML = A.MARBLES.map((m) => {
      const open = marbleOpen(m);
      return `<button data-m="${m.id}" class="${open ? "" : "locked"}" aria-pressed="${S.marble === m.id}"${open ? "" : " aria-disabled=\"true\""}>` +
        `<svg viewBox="-12 -12 24 24">${open ? A.marble(m.id, 0, 10) : `<g opacity=".28">${A.marble(m.id, 0, 10)}</g><text y="4.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="13" font-weight="600" fill="#7a4e32">?</text>`}</svg>` +
        `${open ? m.name : "?"}${open ? "" : `<small>after ${m.at} machines</small>`}</button>`;
    }).join("");
    $("jarHero").innerHTML = `<svg viewBox="-30 -30 60 60">${A.jar(openSkins())}</svg>`;
    openSheet("jarBack");
  }
  $("jarBtn").addEventListener("click", openJar);
  $("jarGrid").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    const m = A.MARBLES.find((x) => x.id === b.dataset.m);
    if (!marbleOpen(m)) { SND.nope(); toast(`Finish ${m.at - doneCount()} more machine${m.at - doneCount() === 1 ? "" : "s"} for this one`); return; }
    S.marble = m.id; save(); SND.pick();
    $("jarGrid").querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", String(x.dataset.m === m.id)));
    $("plateOrn").innerHTML = `<svg viewBox="-11 -11 22 22">${A.marble(S.marble, 0, 10)}</svg>`;
  });
  ["jarX", "jarOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet($("jarBack"))));

  // ---------------------------------------------------------------- sheets: how to play, settings
  function openSheet(id) { $(id).hidden = false; const b = $(id).querySelector(".btn-main"); if (b) b.focus({ preventScroll: true }); }
  function closeSheet(el) { el.hidden = true; }
  function openHelp() {
    const g = A.part("gum", "N", "W").svg, g2 = A.part("gum", "N", "S").svg;
    $("demo").innerHTML = `<svg viewBox="0 0 300 120"><rect width="300" height="120" rx="12" fill="${A.C.board}"/>` +
      `<rect x="30" y="12" width="96" height="96" rx="14" fill="${A.C.socket}" stroke="${A.C.socketLine}" stroke-width="2" stroke-dasharray="7 5"/><g transform="translate(78 60)">${g}</g>` +
      `<path d="M140 60h22" stroke="#f3d792" stroke-width="4" stroke-linecap="round"/><path d="M158 52l9 8l-9 8" fill="none" stroke="#f3d792" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<rect x="180" y="12" width="96" height="96" rx="14" fill="${A.C.socket}" stroke="#ffd27a" stroke-width="3"/><g transform="translate(228 60)">${g2}</g></svg>`;
    openSheet("helpBack");
    const hs = $("helpBack").querySelector(".sheet"); if (hs) hs.scrollTop = 0;
  }
  $("helpBtn").addEventListener("click", openHelp);
  // How to play closes on a tap anywhere, on the card or around it (the house rule)
  $("helpBack").addEventListener("click", () => closeSheet($("helpBack")));
  $("setBtn").addEventListener("click", () => { drawSettings(); openSheet("setBack"); });
  ["setX", "setOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet($("setBack"))));
  document.querySelectorAll(".sheet-back").forEach((b) => b.addEventListener("click", (e) => { if (e.target === b) closeSheet(b); }));
  $("setHelp").addEventListener("click", () => { closeSheet($("setBack")); openHelp(); });
  function drawSettings() {
    $("soundRow").setAttribute("aria-checked", String(S.sound));
    $("musicRow").setAttribute("aria-checked", String(S.sound && MR_MUSIC.isOn()));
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
    if (mode !== "play") return;
    if (e.key === "u" || e.key === "U") $("undoBtn").click();
    else if (e.key === "h" || e.key === "H") $("hintBtn").click();
    else if (/^[1-9]$/.test(e.key)) { const gaps = L.cells.map((c, i) => (c.gap ? i : -1)).filter((i) => i >= 0), i = gaps[+e.key - 1]; if (i !== undefined) tapGap(i); }
  });

  // ---------------------------------------------------------------- start
  $("plateOrn").innerHTML = `<svg viewBox="-11 -11 22 22">${A.marble(S.marble, 0, 10)}</svg>`;
  const q = /[?&]machine=(\d+)/.exec(location.search);
  if (q && LEVELS[+q[1] - 1]) openLevel(+q[1] - 1); else openMenu();

  // for the pictures: jars part full of the right colours, and the stream already on its way
  function fillJars(n) {
    jarCols().forEach((c) => {
      const want = L.jars[c], ks = want === "rainbow" ? [LV.OTHER] : L.classes.filter((k) => LV.takes(want, k));
      jarN[c] = n; jarRes[c] = n;
      jarIn[c] = A.jarSlots(G.cx(c), G.jarTop).slice(0, n).map(([sx, sy], q) => ({ x: sx, y: sy, skin: skinFor(ks[q % ks.length]), spin: q * 40 }));
    });
  }
  function seed() {
    marbles = [];
    for (let t = 0; t < 7; t += EVERY) { const k = L.classes[classI++ % L.classes.length], d = SPEED * (7 - t); if (d < paths[k].total - 2) marbles.push({ d, k, skin: skinFor(k), spin: d }); }
  }
  // handles for the smoke robot, the pictures and the checks
  window.MARBLE = {
    state: () => JSON.parse(JSON.stringify(S)),
    // a machine fixed and nearly full: the last marbles land and the whole win show plays
    demoWin(n = 9) {
      S.seenHelp = true; save();
      openLevel(n - 1);
      state = LV.solvedState(L); buildPaths();
      fillJars(CAP - 2); seed();
      drawBoard(); drawMarbles();
    },
    // a machine part way: some gaps fixed, the jars part full, the stream running
    demoMid(n = 9, fixed = 1, fill = 0) {
      S.seenHelp = true; save();
      openLevel(n - 1);
      const gaps = L.cells.map((c, i) => (c.gap ? i : -1)).filter((i) => i >= 0);
      gaps.slice(0, fixed).forEach((i) => { state[i] = L.cells[i].out; });
      buildPaths(); fillJars(fill); seed();
      drawBoard(); drawMarbles();
    },
    // pretend machines are done (pictures of the menu and the jar)
    fakeDone(n) { LEVELS.slice(0, n).forEach((l) => { S.mm.done[l.id] = 1; }); save(); openMenu(); },
    // every machine must work with its answer, with no other setting of its gaps, and not at the start (strict throws)
    checkLevels(strict) {
      const fails = [];
      LEVELS.forEach((l) => {
        const gaps = l.cells.map((c, i) => (c.gap ? i : -1)).filter((i) => i >= 0);
        let n = 0;
        const rec = (k, st) => { if (k === gaps.length) { n += LV.works(l, st); return; } l.cells[gaps[k]].choices.forEach((o) => { const s2 = st.slice(); s2[gaps[k]] = o; rec(k + 1, s2); }); };
        rec(0, LV.solvedState(l));
        if (!LV.works(l, LV.solvedState(l))) fails.push(l.id + " (its answer doesn't work)");
        if (n !== 1) fails.push(l.id + ` (${n} settings work, not 1)`);
        if (LV.works(l, LV.startState(l))) fails.push(l.id + " (already works at the start)");
      });
      const res = { pass: LEVELS.length - new Set(fails.map((f) => f.split(" ")[0])).size, total: LEVELS.length, fails };
      if (strict && fails.length) throw new Error("Marble Machine machines not right: " + fails.join(", "));
      return res;
    },
    openMenu, openJar, openLevel: (n) => openLevel(n - 1), mode: () => mode, won: () => mode === "won" || mode === "show",
  };
})();
