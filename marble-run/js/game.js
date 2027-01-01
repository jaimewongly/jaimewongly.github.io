/* Marble Machine: the game (see README.md). Endless since 2026-12-31: no levels, a fresh machine every time.
 *
 * Fix the machine. Marbles in several colours pour out of the brass horn nonstop; tap a turnable part (a red
 * dispenser or a switch box, on a plum plate) to turn it. Every turn of every part leads somewhere real, so the
 * puzzle is tracing where each colour goes: sorter drums send their colour out of the side, and a part on the way of
 * two colours (a shared piece) moves both. A machine is done when every jar is full; the win is one long show.
 * Easy / Medium / Hard (js/gen.js, in js/worker.js; one machine is made ahead so a phone never waits).
 *
 * Saves in localStorage "marblerun.v1": { v: 4, sound, marble, owned: [marble ids], fixed: machines fixed (the old
 *   done count carries over), diff, boards: { easy: { m, st, t } }, ahead: { easy: machine }, bank: { easy: k },
 *   bestTimes: { easy: s }, seenHelp }. "marblerun.music" is the music.
 */
(function () {
  "use strict";
  const SAVE = "marblerun.v1";
  const A = MR_ART, LV = MR_LEVELS, GEN = window.MR_GEN, BANK = window.MR_BANK || {};
  const DIFFS = ["easy", "medium", "hard"], DIFF_NAME = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const $ = (id) => document.getElementById(id);
  const NS = "http://www.w3.org/2000/svg";
  const calm = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const f1 = (n) => Math.round(n * 10) / 10;
  const U = 100, F = 18, SC = U / 92;   // a cell is 100 units; the frame is 18; parts are drawn 92 high
  const CAP = 12, SPEED = 190, EVERY = 0.25;   // marbles a jar holds, how fast they roll, how often one pours
  const obj = (x) => x && typeof x === "object" && !Array.isArray(x);

  // ---------------------------------------------------------------- saving
  function load() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(SAVE)); } catch (e) { /* unreadable: start fresh */ }
    if (!obj(s)) s = {};
    if (s.v !== 4) {
      // an older save: keep the marbles, the settings and the count of machines fixed; drop any machine in progress
      let fixed = 0;
      if (s.v === 3) fixed = obj(s.mm) && obj(s.mm.done) ? Object.keys(s.mm.done).length : 0;
      else fixed = obj(s.done) ? Object.keys(s.done).length : 0;   // the first Marble Run (levels, then builds)
      const owned = Array.isArray(s.owned) ? s.owned : A.MARBLES.filter((m) => m.at <= fixed).map((m) => m.id);
      s = { v: 4, sound: s.sound, marble: s.marble, owned, fixed, seenHelp: !!s.seenHelp };
    }
    if (!Array.isArray(s.owned)) s.owned = [];
    s.owned = s.owned.filter((id) => A.MARBLES.some((m) => m.id === id));
    s.fixed = Math.max(0, Math.floor(+s.fixed || 0));
    if (!DIFFS.includes(s.diff)) s.diff = "easy";
    ["boards", "ahead", "bank", "bestTimes"].forEach((k) => { if (!obj(s[k])) s[k] = {}; });
    DIFFS.forEach((d) => {
      const b = s.boards[d];
      if (b && !(obj(b) && okMachine(b.m) && Array.isArray(b.st) && b.st.length === b.m.cells.length)) delete s.boards[d];
      if (s.ahead[d] && !okMachine(s.ahead[d])) delete s.ahead[d];
    });
    if (typeof s.sound !== "boolean") s.sound = true;
    if (!A.MARBLES.some((m) => m.id === s.marble)) s.marble = "ruby";
    return s;
  }
  function okMachine(m) { return obj(m) && Array.isArray(m.cells) && m.cells.length > 1 && obj(m.jars) && m.n >= 3 && m.n <= 6; }
  const S = load();
  function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) { /* private mode */ } }
  save();
  const doneCount = () => S.fixed;
  const marbleOpen = (m) => m.at === 0 || S.owned.includes(m.id) || doneCount() >= m.at;
  const openSkins = () => A.MARBLES.filter(marbleOpen).map((m) => m.id);
  if (!marbleOpen(A.MARBLES.find((m) => m.id === S.marble))) S.marble = "ruby";

  SND.set(S.sound);
  if (window.HOUSE_KIT) HOUSE_KIT.tapSound(() => SND.tap());

  // ---------------------------------------------------------------- the machine being played
  let L = null, state = [], hist = [], mode = "load";
  const LOOSE = 0.3;   // how long a leaving marble takes to shrink away
  let puffs = [];
  let paths = {}, marbles = [], loose = [], jarN = {}, jarRes = {}, jarIn = {}, spawnT = 0, skinI = 0, classI = 0, lastT = 0, lastClink = 0, lastTip = 0;
  let G = null, hintGap = -1;   // the board's geometry for this machine; the gap the hint is pointing at
  let winTimers = [], showing = false, introT = 0;
  const jarCols = () => Object.keys(L.jars).map(Number);

  function geom(l) {
    const n = l.n, bw = n * U + 2 * F, jarTop = bw + 44, ledgeY = jarTop + A.JAR_H;
    return { n, bw, H: ledgeY + 14, jarTop, ledgeY, cx: (c) => F + c * U + U / 2, cy: (r) => F + r * U + U / 2 };
  }
  // a part in its cell: the drawing and the marble's way through, in board units
  // the funnel: marbles from the left, right and/or top all drop out of the bottom
  const pipeS = (d, fill, w) => `<path d="${d}" fill="none" stroke="${A.O}" stroke-width="${w + 4.4}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${fill}" stroke-width="${w}" stroke-linejoin="round"/>`;
  // the brass rails with their small ruby clamps (no candy canes)
  const caneS = (d, x) => A.rail(d, [[x, A.PY]]);
  function joinPart(ins, inn) {
    let s = "";
    if (ins.includes("N")) s += pipeS("M0 -48V16", A.C.brass, 15);
    if (ins.includes("W")) s += caneS("M-48 10H-15", -32);
    if (ins.includes("E")) s += caneS("M48 10H15", 32);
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
    const crank = `<g class="crank" transform="translate(0 10) rotate(${down ? 90 : 0})">${arrow}</g>`;
    s += crank;
    const route = down ? [[-44, A.PY], [-4, A.PY], [0, 14], [0, 46]] : [[-44, A.PY], [44, A.PY]];
    // top: the arrow again, drawn over the marbles (drawBoard) so a marble waiting on the dial never hides it
    return mir ? { svg: `<g transform="scale(-1 1)">${s}</g>`, top: `<g transform="scale(-1 1)">${crank}</g>`, route: route.map(([x, y]) => [-x, y]) } : { svg: s, top: crank, route };
  }
  // the brass elbow without its red valve wheel (Jaime: the floating pink circles served no purpose)
  function elbowPart(outS) {
    const O = A.O, C = A.C;
    const col = (x, y, v) => (v ? `<rect x="${x - 11.5}" y="${y - 3.5}" width="23" height="7" rx="2" fill="${C.brassL}" stroke="${O}" stroke-width="2"/>` : `<rect x="${x - 3.5}" y="${y - 11.5}" width="7" height="23" rx="2" fill="${C.brassL}" stroke="${O}" stroke-width="2"/>`);
    const s = pipeS("M0 -48V-2Q0 10 12 10H48", C.brass, 19) + `<path d="M-5 -46V-4Q-5 4 2 6" fill="none" stroke="${C.brassD}" stroke-width="3" stroke-linecap="round"/>` + col(0, -34, true) + col(32, 10, false);
    const route = [[0, -46], [0, -2], [3, 7], [12, A.PY], [44, A.PY]];
    return outS === "W" ? { svg: `<g transform="scale(-1 1)">${s}</g>`, route: route.map(([x, y]) => [-x, y]) } : { svg: s, route };
  }
  // the dispenser's globe holds only this machine's colours
  function gumPart(inS, outS) {
    // small swirl marbles, the same look as the rolling ones
    const cols = L ? L.classes.filter((k) => A.COLS[k]) : [];
    return A.part("gum", inS, outS, cols.length ? { skins: cols.map((k) => "g-" + k) } : undefined);
  }
  const partSvg = (kind, inS, outS, ins) => (kind === "trough" ? switchPart(inS, outS) : kind === "lolly" ? joinPart(ins || inS, inS) : kind === "elbow" ? elbowPart(outS) : kind === "gum" ? gumPart(inS, outS) : A.part(kind, inS, outS));
  function partAt(i, out, inn) {
    const cell = L.cells[i];
    const p = cell.kind === "join" ? joinPart(cell.ins, inn || cell.ins[0]) : cell.kind === "trough" ? switchPart(cell.in, out) : cell.kind === "lolly" ? joinPart(cell.ins, cell.in) : cell.kind === "elbow" ? elbowPart(out) : cell.kind === "gum" ? gumPart(cell.in, out) : cell.kind === "hop" ? A.part("hop", out === "W" ? "E" : "W", out)
      : cell.kind === "sorter" ? A.part("sorter", "N", out, { side: cell.side, colour: cell.colour }) : A.part(cell.kind, cell.in, out);
    const x = G.cx(cell.c), y = G.cy(cell.r);
    return { svg: p.svg, top: p.top, x, y, route: p.route.map(([px, py]) => [x + px * SC, y + py * SC]) };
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
      // off the machine: the marble rolls on a little, drops and fades (it comes back round from the horn)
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
    svg.setAttribute("viewBox", `-8 -94 ${G.bw + 16} ${G.H + A.BASE + A.GROUND + 104}`);   // the awning's ends spill a little past the sides
    svg.setAttribute("preserveAspectRatio", "xMidYMax meet");   // the wagon stands down by the buttons; spare room is sky
    let back = A.wagon(G.bw, G.H, G.ledgeY);
    // a chute from each way out of the bottom row down into its jar
    jarCols().forEach((c) => { const x = G.cx(c); back += `<path d="M${x} ${G.bw - 20}V${G.jarTop - 6}" fill="none" stroke="${A.O}" stroke-width="20.4"/><path d="M${x} ${G.bw - 20}V${G.jarTop - 6}" fill="none" stroke="${A.C.brass}" stroke-width="16"/>` +
      `<path d="M${x - 16} ${G.jarTop - 20}H${x + 16}L${x + 9} ${G.jarTop - 4}H${x - 9}Z" fill="${A.C.brassL}" stroke="${A.O}" stroke-width="2" stroke-linejoin="round"/>`; });
    back += A.ledge(G.bw, G.ledgeY, [!(0 in L.jars), !((L.n - 1) in L.jars)]);
    G.jars = {}; jarCols().forEach((c) => { G.jars[c] = A.bigJar(G.cx(c), G.jarTop, L.jars[c]); });
    back += jarCols().map((c) => G.jars[c].back).join("");
    L.cells.forEach((c, i) => { if (c.gap) back += A.socket(G.cx(c.c), G.cy(c.r), U, i === hintGap && mode === "play"); });
    // one drawing per marble look this machine streams (four turns of its swirl), for the marbles at rest in the jars
    const looks = [...new Set(L.classes.filter((k) => k !== LV.OTHER).map((k) => GSKIN[k]).concat(L.rainbow ? OTHER_SKINS : []))];
    back += `<defs>${looks.map((sk) => [0, 1, 2, 3].map((q) => `<g id="jm-${sk}-${q}">${A.marble(sk, q * 90, 8)}</g>`).join("")).join("")}</defs>`;
    $("bg").innerHTML = back;
    let parts = "", ui = "";
    L.cells.forEach((c, i) => {
      const p = partAt(i, state[i]);
      parts += `<g class="part${c.gap ? " gap" : ""}" data-i="${i}" transform="translate(${f1(p.x)} ${f1(p.y)})"><g class="pbody"><g transform="scale(${f1(SC * 1000) / 1000})">${p.svg}</g></g>${c.gap ? `<rect class="hit" x="-50" y="-50" width="100" height="100" fill="transparent"/>` : ""}</g>`;
      // the switch box's arrow over the marbles; a hidden copy of the part keeps its box (and so its swing and bounce)
      // the same as the part's
      if (p.top) ui += `<g class="part-top" data-i="${i}" transform="translate(${f1(p.x)} ${f1(p.y)})"><g class="pbody"><g transform="scale(${f1(SC * 1000) / 1000})"><g visibility="hidden">${p.svg}</g>${p.top}</g></g></g>`;
      if (c.gap) ui += A.badge(p.x + U / 2 - 13, p.y - U / 2 + 13);
    });
    $("parts").innerHTML = parts;
    $("ui").innerHTML = ui;
    drawJars();
    paintBackdrop();
  }
  // the meadow behind the wagon: a sky, soft clouds, and the grass line at the wagon's sill wherever the board lands on
  // the screen (so it fits every size: phones, the small phone, iPad, sideways)
  const svgUrl = (w, h, body) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body}</svg>`)}")`;
  function paintBackdrop() {
    const svg = $("board"), m = svg.getScreenCTM && svg.getScreenCTM();
    if (!m || !G) return;
    const pt = svg.createSVGPoint(); pt.x = 0; pt.y = G.ledgeY;
    const gy = Math.round(pt.matrixTransform(m).y), W = A.W, H = innerHeight;
    const hills = svgUrl(1200, 90, `<path d="M0 90V52Q160 10 330 40Q480 64 640 30Q820 -4 980 36Q1100 60 1200 44V90Z" fill="${W.grass[0]}"/><path d="M0 90V70Q240 46 470 66Q700 84 900 58Q1060 40 1200 62V90Z" fill="${W.grass[1]}"/>`);
    // far off, very quiet: soft lilac hills and the tops of a few show tents
    const tent = (x, y, r) => `<path d="M${x - r} ${y}L${x} ${y - r * 0.9}L${x + r} ${y}Z" fill="${W.far}"/><path d="M${x} ${y - r * 0.9}V${y - r * 1.3}" stroke="${W.tent}" stroke-width="2"/><path d="M${x} ${y - r * 1.3}L${x + 8} ${y - r * 1.2}L${x} ${y - r * 1.1}Z" fill="${W.tent}"/>`;
    const far = svgUrl(1200, 110, `<path d="M0 110V70Q140 40 300 62Q460 82 600 52Q760 24 920 58Q1060 80 1200 60V110Z" fill="${W.tent}"/>` + tent(210, 64, 26) + tent(262, 66, 18) + tent(780, 50, 30) + tent(1010, 68, 20));
    const g = gy - 40;
    // the worn dirt track the wheels stand on, right across the screen
    const tp = svg.createSVGPoint(); tp.x = 0; tp.y = G.H + A.BASE + A.GROUND; const ty = Math.round(tp.matrixTransform(m).y), th = Math.max(8, Math.round(14 * m.a / 0.8));
    const track = `linear-gradient(transparent ${ty - th / 2 - 2}px, #d9b98f ${ty - th / 2 - 2}px, #d9b98f ${ty - th / 2}px, #e8cfae ${ty - th / 2}px, #e8cfae ${ty + th / 2}px, #d9b98f ${ty + th / 2}px, #d9b98f ${ty + th / 2 + 2}px, transparent ${ty + th / 2 + 2}px)`;
    // the sky art for this screen: a low warm setting sun behind the wagon, and twinkles only in open sky (none on the
    // title card, the chips, the buttons or the wagon)
    // clear of the title card, the buttons, the chips and the wagon's body (the sky around its bunting is open)
    const VW = innerWidth, keep = [...document.querySelectorAll(".hf-plate, .hf-btn, .diff-row, .hs-chip, .tools, .hint-line")].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
    const c0 = svg.createSVGPoint(); c0.x = -8; c0.y = -40; const c1 = svg.createSVGPoint(); c1.x = G.bw + 8; c1.y = G.H + A.BASE + A.GROUND;
    const p0 = c0.matrixTransform(m), p1 = c1.matrixTransform(m);
    keep.push({ left: p0.x, top: p0.y, right: p1.x, bottom: p1.y });
    const free = (x, y, r) => y > r + 2 && y < g - 60 && x > r && x < VW - r && keep.every((q) => x < q.left - r - 6 || x > q.right + r + 6 || y < q.top - r - 6 || y > q.bottom + r + 6);
    let art = `<circle cx="${Math.round(VW / 2)}" cy="${g - 18}" r="${Math.round(Math.min(VW * 0.32, 150))}" fill="${W.lamp}" opacity=".75"/>`;
    // a fixed scatter of spots over the sky (the same every time), the first 8 that are clear get a twinkle
    const put = [];
    for (let k = 0; k < 160 && put.length < 8; k++) {
      const x = Math.round(((k * 0.618034) % 1) * VW), y = Math.round(((k * 0.414214 + 0.13) % 1) * (g - 60)), r = k % 3 ? 9 : 11;
      if (free(x, y, r) && put.every(([a, b]) => Math.hypot(a - x, b - y) > 46)) put.push([x, y, r]);
    }
    put.forEach(([x, y, r]) => { art += `<path transform="translate(${x} ${y}) scale(${f1(r / 6)})" d="M0 -6L1.6 -1.6L6 0L1.6 1.6L0 6L-1.6 1.6L-6 0L-1.6 -1.6Z" fill="${W.star}" stroke="#7a4e32" stroke-width=".7" stroke-linejoin="round"/>`; });
    const sky = svgUrl(VW, Math.max(1, g), art);
    const b = document.body.style;
    b.backgroundColor = W.grass[1];
    b.backgroundImage = [track, hills, far, sky, `linear-gradient(${W.sky[0]}, ${W.sky[1]} ${Math.round(g * 0.6)}px, ${W.sky[2]} ${g - 30}px, ${W.grass[1]} ${g}px)`].join(",");
    b.backgroundRepeat = "no-repeat, repeat-x, repeat-x, no-repeat, no-repeat";
    b.backgroundSize = `100% 100%, 1200px 90px, 1200px 110px, ${VW}px ${Math.max(1, g)}px, 100% 100%`;
    b.backgroundPosition = `0 0, center ${gy - 100}px, 30% ${gy - 150}px, 0 0, 0 0`;
    const tc = document.querySelector('meta[name="theme-color"]'); if (tc) tc.content = W.sky[0];
  }
  addEventListener("resize", () => requestAnimationFrame(paintBackdrop));
  // a part's moving body, and its arrow on top if it has one
  const bodies = (i) => [...document.querySelectorAll(`#parts .part[data-i="${i}"] .pbody, #ui .part-top[data-i="${i}"] .pbody`)];
  function drawJars() {
    // the marbles at rest in the jars: a light <use> each of the drawings made with the board (jarDefs), so a filling
    // jar adds one element per marble
    let s = "";
    jarCols().forEach((c) => { jarIn[c].forEach((m) => {
      const q = Math.round(((m.spin % 360) + 360) % 360 / 90) % 4;
      s += `<use href="#jm-${m.skin}-${q}" x="${f1(m.x)}" y="${f1(m.y)}"/>`;
    }); });
    $("jarMarbles").innerHTML = s;
    $("jarFront").innerHTML = jarCols().map((c) => G.jars[c].front).join("");
  }
  // the heap in the horn: every colour this machine pours
  function heapSvg() {
    const h = L.cells[0], x = G.cx(h.c), y = G.cy(h.r), mir = h.out === "W" ? -1 : 1;
    const sk = L.classes.map((k) => (k === LV.OTHER ? null : GSKIN[k])).filter(Boolean).concat(L.rainbow ? OTHER_SKINS.slice(0, 4) : []);
    return A.HEAP.map(([hx, hy], k) => `<g transform="translate(${f1(x + mir * hx * SC)} ${f1(y + hy * SC)})">${A.marble(sk[k % sk.length], k * 50, MR_HEAP)}</g>`).join("");
  }
  // marble sizes: back to the smaller 8 on the board and in the hopper (Jaime, 2026-12-31: the 10.6 swirl marbles
  // looked too big); the swirl pattern stays, and the jars keep 8 too
  const MR_BOARD = 8, MR_HEAP = 8;
  function drawMarbles() {
    let s = heapSvg();
    marbles.forEach((m) => {
      const p = m.leg || paths[m.k], [x, y] = posOn(p, m.d);
      let op = 1;
      if (!m.leg && m.d > p.spillAt) op = Math.max(0, 1 - (m.d - p.spillAt) / (p.total - p.spillAt + 1));
      s += `<g transform="translate(${f1(x)} ${f1(y)})${op < 1 ? ` scale(${Math.max(0.05, op).toFixed(2)})` : ""}">${A.marble(m.skin, m.spin, MR_BOARD)}</g>`;
    });
    // a marble leaving (a wrong colour tipping out, or one knocked off by a turn) keeps its own colour and shrinks
    // away, then a tiny cream puff; it never fades dark over the board
    loose.forEach((m) => { s += `<g transform="translate(${f1(m.x)} ${f1(m.y)}) scale(${Math.max(0.05, 1 - m.t / LOOSE).toFixed(2)})">${A.marble(m.skin, m.spin, MR_BOARD)}</g>`; });
    puffs.forEach((p) => { const k = p.t / 0.22, d = 4 + k * 9; s += `<g opacity="${(1 - k).toFixed(2)}">${[-90, 30, 150].map((a) => `<circle cx="${f1(p.x + d * Math.cos(a * Math.PI / 180))}" cy="${f1(p.y + d * Math.sin(a * Math.PI / 180))}" r="${f1(2.6 - k)}" fill="${A.C.cream}" stroke="${A.O}" stroke-width="1"/>`).join("")}</g>`; });
    $("marbles").innerHTML = s;
  }


  // ---------------------------------------------------------------- making machines
  // Workers run on the web and in the iPhone app. If one can't start (or never says "ready"), machines are made on
  // the page instead, a little slower but never stuck. One machine per difficulty is made ahead and saved.
  let reqId = 0, worker = null;
  const waiting = new Map();
  try { worker = new Worker("js/worker.js?v=20261231showwagong"); } catch (e) { worker = null; }
  if (worker) {
    const w = worker;
    let ready = false, dead = false;
    const die = () => {
      if (dead) return;
      dead = true; clearTimeout(t);
      try { w.terminate(); } catch (e) { /* gone */ }
      worker = null;
      const jobs = [...waiting.values()]; waiting.clear(); jobs.forEach((f) => f());
    };
    const t = setTimeout(() => { if (!ready) die(); }, 10000);
    w.addEventListener("message", (e) => { if (e.data && e.data.ready) { ready = true; clearTimeout(t); } });
    w.addEventListener("error", die);
  }
  function makeMachine(diff, seed) {
    return new Promise((resolve) => {
      const local = () => setTimeout(() => resolve(GEN.make(diff, seed)), 30);
      if (!worker) return local();
      const id = ++reqId, w = worker;
      const onMsg = (e) => {
        if (e.data.id !== id) return;
        w.removeEventListener("message", onMsg); waiting.delete(id);
        resolve(e.data.machine);
      };
      waiting.set(id, () => { w.removeEventListener("message", onMsg); local(); });
      w.addEventListener("message", onMsg);
      w.postMessage({ id, diff, seed });
    });
  }
  const newSeed = () => (Math.random() * 2 ** 32) >>> 0;
  const aheadBusy = {};
  function makeAhead(diff) {
    if (S.ahead[diff] || aheadBusy[diff]) return;
    aheadBusy[diff] = true;
    makeMachine(diff, newSeed()).then((m) => { aheadBusy[diff] = false; if (m) { S.ahead[diff] = m; save(); } });
  }
  // the next machine for a difficulty: the one made ahead, or (only while none is ready) one from the little bank
  // made before release, or a fresh one made now; never the machine just played
  async function nextMachine(diff) {
    const cur = S.boards[diff] && S.boards[diff].m;
    let m = S.ahead[diff];
    if (m && cur && m.seed === cur.seed) m = null;
    delete S.ahead[diff];
    if (!m) {
      const bank = BANK[diff] || [];
      if (bank.length) { const k = (S.bank[diff] || 0) % bank.length; S.bank[diff] = k + 1; m = bank[k]; }
    }
    if (!m) m = await makeMachine(diff, newSeed());
    save();
    return m;
  }

  // ---------------------------------------------------------------- opening a machine
  let board = null;   // the saved board being played: { m, st, t }
  function openMachine(m, st, t) {
    endShow(true); clearTimeout(introT);
    board = { m, st: null, t: t || 0 };
    S.boards[m.diff || S.diff] = board;
    L = LV.fromMachine(m); G = geom(L);
    state = st && st.length === L.cells.length ? st.slice() : LV.startState(L);
    board.st = state;
    hist = []; hintGap = -1;
    marbles = []; loose = []; puffs = []; spawnT = 0; skinI = 0; classI = 0;
    OTHER_SKINS = otherSkins();
    jarN = {}; jarRes = {}; jarIn = {}; jarCols().forEach((c) => { jarN[c] = 0; jarRes[c] = 0; jarIn[c] = []; });
    mode = "play";
    buildPaths();
    $("loading").hidden = true;
    $("done").hidden = true; $("admireBack").hidden = true; $("tools").hidden = false;
    drawBoard(); drawMarbles();
    tip();
    save();
    clock.reset(board.t); clock.best = S.bestTimes[L.diff] || null; clock.start(board.t);
    if (window.MR_MUSIC) MR_MUSIC.room("clock");
    introT = setTimeout(() => { if (!S.seenHelp) { S.seenHelp = true; save(); openHelp(); } }, 250);
    makeAhead(S.diff);
  }
  let loadingFor = 0;
  // open a difficulty: its board as it was left, or a fresh machine
  async function openDiff(diff, fresh) {
    S.diff = diff; save(); syncPickers();
    const b = S.boards[diff];
    if (b && !fresh) { openMachine(b.m, b.st, b.t); return; }
    const tok = ++loadingFor;
    clock.stop();
    mode = "load"; $("loading").hidden = false; $("done").hidden = true; $("admireBack").hidden = true;
    const m = await nextMachine(diff);
    if (tok !== loadingFor || S.diff !== diff) return;
    if (!m) { $("loading").textContent = "Couldn't build a machine. Tap New to try again."; return; }
    openMachine(m, null, 0);
  }
  function restart() { if (!L) return; openMachine(board.m, null, clock.sec); }
  // tips for the first three machines only
  const TIPS = ["Turn the parts so each colour rolls into its own jar.", "A sorter drum sends its colour out of the side.", "Some parts carry two colours: get one home, then fix the other further down."];
  function tip(t) { $("hintLine").textContent = t !== undefined ? t : TIPS[S.fixed] || ""; }

  // ---------------------------------------------------------------- the pickers, New and the status strip
  function syncPickers() {
    document.querySelectorAll("#diffTabs button").forEach((b) => b.setAttribute("aria-checked", String(b.dataset.diff === S.diff)));
    if (window.HOUSE_STATUS) HOUSE_STATUS.chip($("fixedChip"), [["Fixed", S.fixed]]);
  }
  $("diffTabs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-diff]");
    if (!b || showing) return;
    if (b.dataset.diff === S.diff && mode !== "load") return;
    SND.pick();
    openDiff(b.dataset.diff, false);
  });
  // New asks first only when the machine has turns made on it
  $("newBtn").addEventListener("click", () => {
    if (showing) return;
    if (mode === "play" && hist.length) { openSheet("newBack"); return; }
    openDiff(S.diff, true);
  });
  $("newYes").addEventListener("click", () => { closeSheet($("newBack")); openDiff(S.diff, true); });
  $("newNo").addEventListener("click", () => closeSheet($("newBack")));
  const clock = HOUSE_CLOCK.make({ el: $("clock"), onTick: (s) => { if (board && mode === "play") { board.t = s; if (s % 5 === 0) save(); } } });

  // ---------------------------------------------------------------- turning a gap
  function turnTo(i, to, record) {
    const was = state[i], old = paths;
    if (record) hist.push([i, was]);
    state[i] = to;
    if (board) { board.st = state; save(); }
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
    if (!calm()) bodies(i).forEach((g) => { g.classList.remove("swing"); void g.getBBox(); g.classList.add("swing"); });
    SND.turn(1);
    hideHintBubble();
    if (S.fixed === 0 && allOk()) tip("That's it! Watch the marbles fill the jar.");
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
  $("restartBtn").addEventListener("click", () => { if (mode === "play" || mode === "won") restart(); });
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
        if (p.jar === null) return;   // rolled off the machine: back round to the horn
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
    loose = loose.filter((m) => { m.t += dt; m.vy += 900 * dt; m.x += m.vx * dt; m.y += m.vy * dt; if (m.t < LOOSE) return true; puffs.push({ x: m.x, y: m.y, t: 0 }); return false; });
    puffs = puffs.filter((p) => (p.t += dt) < 0.22);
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
    const before = doneCount();
    S.fixed++;
    const openBefore = A.MARBLES.filter((m) => m.at === 0 || S.owned.includes(m.id) || before >= m.at).map((m) => m.id);
    const secs = clock.stop(), prev = S.bestTimes[L.diff] || null;
    if (prev == null || secs < prev) S.bestTimes[L.diff] = secs;
    delete S.boards[L.diff];   // done: the next visit to this difficulty gets a fresh machine
    save(); syncPickers();
    winRes = { newMarble: A.MARBLES.find((m) => !openBefore.includes(m.id) && marbleOpen(m)) || null, secs, prev };
    clock.best = S.bestTimes[L.diff];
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
    // 2. a wave runs through the machine, from the horn outwards: each part bounces with a rising note
    const order = L.cells.map((c, i) => i), t2 = 450 + cols.length * 380, gap = Math.min(200, 2200 / order.length);
    order.forEach((i, k) => later(t2 + k * gap, () => {
      bodies(i).forEach((g) => { g.classList.remove("swing", "bounce"); void g.getBBox(); g.classList.add("bounce"); });
      SND.bell(k);
    }));
    const t3 = t2 + order.length * gap + 250;
    // 3. the banner drops in and every jar sends up confetti
    later(t3, () => { banner(); cols.forEach((c) => burst(G.cx(c), G.jarTop + 20, 16)); SND.sparkle(); SND.winTune(6, 0.2); });
    // 4. the finale: the parts sway, the jars hop, one big burst from the middle of the machine
    later(t3 + 1300, () => {
      document.querySelectorAll("#parts .pbody, #ui .pbody").forEach((g) => g.classList.add("glad"));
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
    marbles = []; loose = []; puffs = [];
    $("fx").innerHTML = "";
    drawBoard(); drawMarbles();
    showCard();
  }
  function endShow(quiet) {
    winTimers.forEach(clearTimeout); winTimers = []; showing = false;
    if (!quiet) SND.hush();
    $("skipNote").hidden = true; $("fx").innerHTML = ""; $("jarMarbles").classList.remove("hop");
  }
  let cardAt = 0;
  function showCard() {
    $("tools").hidden = true; $("done").hidden = false; $("admireBack").hidden = true;
    $("doneTitle").textContent = "The machine works!";
    $("doneLine").textContent = `Every jar is full. Machines fixed: ${S.fixed}.`;
    const r = winRes || {}, nw = $("doneNew");
    nw.hidden = !r.newMarble;
    nw.innerHTML = r.newMarble ? `<svg viewBox="-12 -12 24 24">${A.marble(r.newMarble.id, 0, 10)}</svg><span>A new marble for your jar: ${r.newMarble.name}! It pours through every machine now.</span>` : "";
    if (r.newMarble) SND.unlock(0.2);
    if (r.secs != null) HOUSE_CLOCK.bestLine($("doneBest"), r.secs, r.prev);
    cardAt = performance.now();
    setTimeout(() => $("nextBtn").focus({ preventScroll: true }), 50);
  }
  function admire() { $("done").hidden = true; $("admireBack").hidden = false; }
  $("done").addEventListener("click", (e) => { if (performance.now() - cardAt < 380) { e.stopPropagation(); e.preventDefault(); } }, true);
  // a tap anywhere during the show skips to the end (after the 1.2 s grace)
  $("play").addEventListener("click", (e) => { if (showing) { e.stopPropagation(); e.preventDefault(); if (pastGrace()) finishShow(true); } }, true);
  $("play").addEventListener("pointerdown", (e) => { if (showing) { e.stopPropagation(); e.preventDefault(); } }, true);
  // a tap around the win card closes it to admire the machine, like the close button
  $("play").addEventListener("click", (e) => { if (mode === "won" && !$("done").hidden && !$("done").contains(e.target) && performance.now() - cardAt > 380) admire(); });
  $("nextBtn").addEventListener("click", () => openDiff(S.diff, true));
  $("doneX").addEventListener("click", admire);
  $("admireBack").addEventListener("click", () => { $("admireBack").hidden = true; $("done").hidden = false; });

  // ---------------------------------------------------------------- the marble jar
  function openJar() {
    $("jarGrid").innerHTML = A.MARBLES.map((m) => {
      const open = marbleOpen(m);
      return `<button data-m="${m.id}" class="${open ? "" : "locked"}" aria-pressed="${S.marble === m.id}"${open ? "" : " aria-disabled=\"true\""}>` +
        `<svg viewBox="-12 -12 24 24">${open ? A.marble(m.id, 0, 10) : `<g opacity=".28">${A.marble(m.id, 0, 10)}</g><text y="4.5" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="13" font-weight="600" fill="#7a4e32">?</text>`}</svg>` +
        `${open ? m.name : "?"}${open ? "" : `<small>after ${m.at} machines</small>`}</button>`;
    }).join("");
    $("jarLead").textContent = `${A.MARBLES.filter(marbleOpen).length} of ${A.MARBLES.length} marbles. Every marble in your jar pours through the machines (the rainbow jar catches them). A new one joins every three machines you fix.`;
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
  });
  ["jarX", "jarOk"].forEach((id) => $(id).addEventListener("click", () => closeSheet($("jarBack"))));

  // ---------------------------------------------------------------- sheets: how to play, settings
  function openSheet(id) { $(id).hidden = false; const b = $(id).querySelector(".btn-main"); if (b) b.focus({ preventScroll: true }); }
  function closeSheet(el) { el.hidden = true; }
  function openHelp() {
    const g = switchPart("W", "E").svg, g2 = switchPart("W", "S").svg;
    $("demo").innerHTML = `<svg viewBox="0 0 300 120"><rect width="300" height="120" rx="12" fill="${A.C.board}"/>` +
      A.socket(78, 60, 102, false) + `<g transform="translate(78 60)">${g}</g>` +
      `<path d="M140 60h22" stroke="#f3d792" stroke-width="4" stroke-linecap="round"/><path d="M158 52l9 8l-9 8" fill="none" stroke="#f3d792" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>` +
      A.socket(228, 60, 102, true) + `<g transform="translate(228 60)">${g2}</g></svg>`;
    openSheet("helpBack");
    const hs = $("helpBack").querySelector(".sheet"); if (hs) hs.scrollTop = 0;
  }
  $("helpBtn").addEventListener("click", openHelp);
  // How to play closes on a tap anywhere, on the card or around it (the house rule)
  $("helpBack").addEventListener("click", () => closeSheet($("helpBack")));
  $("setBtn").addEventListener("click", () => { drawSettings(); openSheet("setBack"); });
  HOUSE_CLOCK.mountSwitch($("setHelp").parentNode, $("setHelp"));   // "Show the clock", one switch for the whole arcade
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
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (showing) { if (e.key === " " || e.key === "Enter" || e.key === "Escape") { e.preventDefault(); if (pastGrace()) finishShow(true); } return; }
    if (mode !== "play") return;
    if (e.key === "u" || e.key === "U") $("undoBtn").click();
    else if (e.key === "h" || e.key === "H") $("hintBtn").click();
    else if (/^[1-9]$/.test(e.key)) { const gaps = L.cells.map((c, i) => (c.gap ? i : -1)).filter((i) => i >= 0), i = gaps[+e.key - 1]; if (i !== undefined) tapGap(i); }
  });
  addEventListener("pagehide", () => { if (board && mode === "play") board.t = clock.sec; save(); });

  // ---------------------------------------------------------------- start
  $("plateOrn").innerHTML = `<svg viewBox="-12 -13 24 26">${A.pennant()}</svg>`;
  document.querySelector("#partShadow feDropShadow").setAttribute("flood-color", A.W.shadow);
  $("jarArt").innerHTML = A.jar(["ruby", "g-blue", "g-pink", "g-green", "g-plum"]);
  const bankOf = (n) => { const d = n <= 8 ? "easy" : n <= 16 ? "medium" : "hard", b = BANK[d] || []; return b[(n - 1) % Math.max(1, b.length)]; };
  const qm = /[?&]machine=(\d+)/.exec(location.search), qd = /[?&]diff=(easy|medium|hard)/.exec(location.search);
  syncPickers();
  if (qm && bankOf(+qm[1])) { S.diff = bankOf(+qm[1]).diff; syncPickers(); openMachine(bankOf(+qm[1])); }
  else openDiff(qd ? qd[1] : S.diff, false);

  // for the pictures: jars part full of the right colours, and the stream already on its way
  function fillJars(n) {
    jarCols().forEach((c) => {
      const want = L.jars[c], ks = L.classes.filter((k) => LV.takes(want, k));
      jarN[c] = n; jarRes[c] = n;
      jarIn[c] = A.jarSlots(G.cx(c), G.jarTop).slice(0, n).map(([sx, sy], q) => ({ x: sx, y: sy, skin: skinFor(ks[q % ks.length]), spin: q * 40 }));
    });
  }
  function seed() {
    marbles = [];
    for (let t = 0; t < 7; t += EVERY) { const k = L.classes[classI++ % L.classes.length], d = SPEED * (7 - t); if (d < paths[k].total - 2) marbles.push({ d, k, skin: skinFor(k), spin: d }); }
  }
  // handles for the smoke robot, the pictures and the checks. n picks a machine from the bank made before release:
  // 1-8 Easy, 9-16 Medium, 17-24 Hard.
  window.MARBLE = {
    state: () => JSON.parse(JSON.stringify(S)),
    // a machine fixed and nearly full: the last marbles land and the whole win show plays
    demoWin(n = 9) {
      S.seenHelp = true; save();
      const m = bankOf(n); S.diff = m.diff; syncPickers();
      openMachine(m);
      state = LV.solvedState(L); board.st = state; buildPaths();
      fillJars(CAP - 2); seed();
      drawBoard(); drawMarbles();
    },
    // a machine part way: some turns fixed, the jars part full, the stream running
    demoMid(n = 9, fixed = 1, fill = 0) {
      S.seenHelp = true; save();
      const m = bankOf(n); S.diff = m.diff; syncPickers();
      openMachine(m);
      const gaps = L.cells.map((c, i) => (c.gap ? i : -1)).filter((i) => i >= 0 && state[i] !== L.cells[i].out);
      gaps.slice(0, fixed).forEach((i) => { state[i] = L.cells[i].out; });
      buildPaths(); fillJars(fill); seed();
      drawBoard(); drawMarbles();
    },
    // pretend machines are fixed (pictures of the jar)
    fakeDone(n) { S.fixed = n; save(); syncPickers(); },
    // every bank machine (and the one open) has one answer, doesn't work at the start, is solved by reasoning and
    // has no dead ends (strict throws)
    checkLevels(strict) {
      const all = [].concat(...DIFFS.map((d) => BANK[d] || [])).concat(board ? [board.m] : []), fails = [];
      all.forEach((m, k) => {
        const c = GEN.check(m), l = LV.fromMachine(m);
        if (!c.one || !LV.works(l, LV.solvedState(l))) fails.push(`#${k + 1} ${m.diff} (not exactly one answer)`);
        if (c.startWorks || LV.works(l, LV.startState(l))) fails.push(`#${k + 1} ${m.diff} (works at the start)`);
        if (!c.reasoned) fails.push(`#${k + 1} ${m.diff} (needs guessing)`);
        if (c.dead) fails.push(`#${k + 1} ${m.diff} (a dead end)`);
      });
      const res = { pass: all.length - new Set(fails.map((f) => f.split(" ")[0])).size, total: all.length, fails };
      if (strict && fails.length) throw new Error("Marble Machine machines not right: " + fails.join(", "));
      return res;
    },
    gen: (diff, seed) => GEN.make(diff, seed),
    openDiff: (d) => openDiff(d, false), newMachine: () => openDiff(S.diff, true),
    openMenu() {}, openJar, openLevel: (n) => openMachine(bankOf(n)), mode: () => mode, won: () => mode === "won" || mode === "show",
  };
})();
