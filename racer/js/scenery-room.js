// Toot Toot Rally: the world of Tiny in My Room (js/track-room.js). YOUR ROOM, YOUR TRACK: this world reads the
// player's own room from the arcade (My Room in the Cottage: arcade/js/room-cottage2.js, saved as cozy.rooms.v1 ->
// cottage2) and dresses the track in THEIR picks, drawn from the room's own pattern and palette definitions so it
// matches what they see in My Room: the quilt is the ground on the bed (and the bed's side seen from the floor), the
// wallpaper is the room's walls, the rug and the floor boards are the floor, the curtains hang at the window, the hat
// sits on the bedpost, the stuffy sits on the pillow, the corner pick forms the gate, the snack sits on the nightstand,
// the snack bowl is on the bed, the hamster sits by its house and the sock lies on the floor. Players who never
// visited the room get the room's defaults. Only the player's own picks are drawn and baked, so memory stays small.
// The room's files run here against a stand-in window (as js/tieins.js does), so nothing of theirs touches the race.
// Test override (tools only): ?myroom=sheets:indigo,wall:teal,... uses those picks instead of the saved ones.
// House style: flat fills, the house outline #7a4e32, no gradients, glow or shadowBlur. The prints lie still in the
// room: each strip of ground is filled with the print through a transform from the room's plan to the screen.
window.MYROOM = (() => {
  "use strict";
  const A = window.ART, O = A.O, rr = A.rr, fs = A.fs, circ = A.circ, ell = A.ell;
  const bake = (w, h, fn, res) => A.bake(w, h, fn, res || 2);
  const lerp = (a, b, p) => a + (b - a) * p, clamp = (v, a, b) => (v < a ? a : v > b ? b : v), mod = (v, m) => ((v % m) + m) % m;
  let seed = 11; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const FONT = "Fredoka, Nunito, system-ui, sans-serif";
  const CREAM = "#fffaf3", LINEN = "#efe4cc", LINEN2 = "#dccfae", PAPER = "#f5ecd6", INKS = "#5a3e2a";
  const OAK = ["#c48e58", "#a8743f", "#d8a874"], WALNUT = ["#8a5a3a", "#74482d", "#9e6c48"], BRASS = "#c9a050", BRASSD = "#a8823a", BRASSL = "#e2c178";
  const GOLD = "#ffd45e", GOLDM = "#f6b93f", GOLDD = "#e39a2e";
  let TR = null, SPR = null, WW = null, DPRn = 2, CW = 800, CH = 400, HH = 232, frame = 0;
  const BASE = new Float64Array(3);   // the canvas's own transform this frame (DPR and the shake): a, e, f

  // ======================================================================================================
  // 1. THE PLAYER'S ROOM: their saved picks, and the room's own drawings of them
  // ======================================================================================================
  const SLOTS = ["sheets", "wall", "curtains", "floor", "rug", "hat", "stuffy", "corner", "snack", "bedsnack", "sock", "hamster", "hambow", "hambowc", "garland"];
  const PK = { room: null, opt: {}, img: {}, ready: null, done: false, api: null, win: null };
  function savedPicks() {
    let saved = {};
    try { const all = JSON.parse(localStorage.getItem("cozy.rooms.v1") || "{}"); saved = (all && all.cottage2) || {}; } catch (e) { saved = {}; }
    try { const q = new URLSearchParams(location.search).get("myroom"); if (q) for (const kv of q.split(",")) { const [k, v] = kv.split(":"); if (k && v) saved[k] = v; } } catch (e) { /* no override */ }
    return saved;
  }
  async function loadRoom() {
    const urls = ["../arcade/js/rooms.js", "../stuffy-sort/js/plushies.js", "../hamster-tubes/js/art.js", "../house/js/props.js", "../arcade/js/room-cottage2.js"];
    let src; try { src = await Promise.all(urls.map((u) => fetch(u).then((r) => (r.ok ? r.text() : null)).catch(() => null))); } catch (e) { src = []; }
    const win = {}; win.window = win;
    const noop = () => {}, doc = { addEventListener: noop, removeEventListener: noop, hidden: false, createElement: (t) => document.createElement(t), querySelector: () => null, getElementById: () => null };
    // each file runs with the stand-in window as its globals (a file may use window.X or the bare name X, as the house
    // props do), the page's own globals behind it (Math, Image...); document and its listeners are stubs
    Object.assign(win, { document: doc, addEventListener: noop, removeEventListener: noop, localStorage: null, matchMedia: () => ({ matches: true, addEventListener: noop }) });
    const scope = new Proxy(win, { has: (t, k) => k in t, get: (t, k) => t[k], set: (t, k, v) => { t[k] = v; return true; } });
    for (let k = 0; k < urls.length; k++) {
      if (!src[k]) continue;
      try { new Function("__scope", "with (__scope) {\n" + src[k] + "\n}")(scope); } catch (e) { /* that drawing just isn't there */ }
    }
    PK.win = win;
    const R = win.COZY_ROOMS, room = R && R.get && R.get("cottage2");
    if (!room) return;
    PK.room = room;
    const saved = savedPicks();
    for (const sl of room.slots) {
      if (!SLOTS.includes(sl.id)) continue;
      const opts = sl.options || [];
      PK.opt[sl.id] = opts.find((o) => o.id === saved[sl.id]) || opts.find((o) => o.default) || opts[0];
    }
    const first = (id) => { const sl = room.slots.find((q) => q.id === id); return sl ? sl.options[0] : null; };
    PK.api = { pick: (id) => PK.opt[id] || first(id), uid: (p) => R.uid(p), plush: (id, bow) => R.plush(id, bow), cast: () => "", INK: R.INK, C: R.C, reduced: true, found: R.found, shelf: R.shelf, spot: R.spot };
    const jobs = [];
    const want = (name, svg, w, h) => { if (svg) jobs.push(A.svgImage(svg, w, h).then((im) => { if (im) PK.img[name] = im; })); };
    const tile = (id) => { const sl = room.slots.find((q) => q.id === id); try { return sl ? sl.tile(PK.opt[id], PK.api) : ""; } catch (e) { return ""; } };
    const box = (inner, vb) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb || "0 0 80 80"}">${inner}</svg>`;
    // the prints: the room's own pattern() for the quilt, the wallpaper and the curtains, one repeat each
    const CR = win.COTTAGE2_ROOM;
    const printOf = (opt, name, ppu) => {
      if (!CR || !CR.pattern || !opt) return;
      const id = "p" + name, pat = CR.pattern(id, opt, 1), w = +((/width="([\d.]+)"/.exec(pat) || [0, 20])[1]), h = +((/height="([\d.]+)"/.exec(pat) || [0, 20])[1]);
      PK[name + "Rep"] = [w, h];
      want(name, box(`<defs>${pat}</defs><rect width="${w}" height="${h}" fill="url(#${id})"/>`, `0 0 ${w} ${h}`), Math.round(w * ppu), Math.round(h * ppu));
    };
    printOf(PK.opt.sheets, "quilt", QPU * QPPP); printOf(PK.opt.wall, "wall", 16); printOf(PK.opt.curtains, "curtain", 12);
    // the rug: the room's own woven rug (rooms.js refined.rug), laid flat and seen from straight above
    const rugO = PK.opt.rug;
    if (rugO && R.refined && R.refined.rug) {
      const rw = RUGW, rh = RUGH;
      const svg = rugO.style === "braided" ? R.refined.rug({ style: "braided", cx: rw / 2, cy: rh / 2, rx: rw / 2 - 2, ry: rh / 2 - 2, cols: rugO.cols, n: 9 })
        : R.refined.rug({ style: rugO.style, cx: rw / 2, cy: rh / 2, wFar: rw - 4, wNear: rw - 4, h: rh - 4, depth: rh - 4, bw: rugO.bw || 14, n: 3, motif: rugO.motif, pal: rugO.pal });
      want("rug", box(svg.replace(/<g pointer-events="none">[\s\S]*?<\/g>/, ""), `0 0 ${rw} ${rh}`), Math.round(rw * RUGPX), Math.round(rh * RUGPX));
    }
    // the things: the room's own picker drawings (each an 80 x 80 tile), drawn big and cropped to the thing itself
    const VB = "-14 -14 108 108", big = (n) => Math.round(n * 108 / 80);   // room round each tile, so nothing is cut by its own edge
    want("hat", box(tile("hat"), VB), big(640), big(640));
    want("stuffy", box(tile("stuffy"), "-14 -14 108 120"), big(720), Math.round(big(720) * 120 / 108));   // room below too: the tile's feet run to its edge
    want("corner", box(tile("corner"), VB), big(720), big(720));
    // the cowboy boots are a pair drawn overlapping: each boot on its own (the other one's group taken out), one each side
    if (PK.opt.corner && PK.opt.corner.id === "boots") {
      const t = tile("corner"), cut = (str, at) => {   // str without the <g ...> element starting at index at
        let d = 0, i = at; const re = /<g\b|<\/g>/g; re.lastIndex = at;
        for (let m; (m = re.exec(str));) { d += m[0] === "</g>" ? -1 : 1; if (d === 0) { i = re.lastIndex; break; } }
        return str.slice(0, at) + str.slice(i);
      };
      const a = t.indexOf('<g transform="translate(-12 0)">'), b = t.indexOf('<g transform="translate(9 0)">');
      if (a >= 0 && b > a) { want("cornerA", box(cut(t, b), VB), big(720), big(720)); want("cornerB", box(cut(t, a), VB), big(720), big(720)); }
    }
    want("snack", box(tile("snack"), VB), big(640), big(640));
    { const o = PK.opt.bedsnack; const sl = room.slots.find((q) => q.id === "bedsnack"); let s = ""; try { if (o && o.id === "none") {   // no bed snack: a stack of books there instead (the room's own corner books), not a snack they didn't pick
        const cs = room.slots.find((q) => q.id === "corner"), bk = cs && cs.options.find((q) => q.id === "books"); s = bk ? cs.tile(bk, PK.api) : sl.tile(sl.options[0], PK.api);
      } else s = sl.tile(o, PK.api); } catch (e) { s = ""; } want("bowl", box(s, VB), big(640), big(640)); }
    // (the sock is drawn here, in its pick's colours: the room's sock has a face, and objects by the road never do)
    // the hamster: Hamster Tubes' own drawing of their pick, on its own (the tile's nested svg has no size of its own here)
    { const HA = win.ART, o = PK.opt.hamster; let s = ""; try { s = HA && HA.hamster ? HA.hamster(62, false, o ? o.k : undefined) : ""; } catch (e) { s = ""; }
      if (s) want("hamster", s.replace(/<svg class="ham" viewBox="-1 -2 62 46"[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 78 58">'), 520, 387); else want("hamster", box(tile("hamster"), VB), big(480), big(480)); }
    // (the hamster's house is drawn here, in Hamster Tubes' arched shape, in boards: see houseArt)
    // the cottage bedroom has no armchair: a little oak stool by the wall instead, with the house props' dried flowers
    // in their jug on it (house/js/props.js)
    { const HP = win.HOUSE_PROPS; let s = ""; try { s = HP && HP.svgDoc ? HP.svgDoc("dried-flowers", { size: 360, variant: 0 }) : ""; } catch (e) { s = ""; } if (s) want("dried", s, 360, 360); }
    await Promise.all(jobs);
  }
  PK.ready = loadRoom().catch(() => {}).then(() => { PK.done = true; sky = null; });
  // a drawing's own bounds (its clear edges trimmed; keepBottom: crop the bottom to the drawing too, so it stands on it)
  function cropped(img, pad) {
    const c = A.mk(img.width, img.height), g = c.getContext("2d"); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return c;
    pad = pad == null ? 6 : pad;
    const out = A.mk(x1 - x0 + 1 + pad * 2, y1 - y0 + 1 + pad); out.getContext("2d").drawImage(c, pad - x0, pad - y0); return out;
  }

  // ======================================================================================================
  // 2. THE PRINTS AS TEXTURES (each a repeat, with smaller copies for far away)
  // ======================================================================================================
  const QPU = 1.1, QPPP = 12;     // the quilt: road pieces per pattern unit, texture px per road piece
  const RUGW = 312, RUGH = 212, RUGPX = 4;   // the rug: its size in road pieces (the plan's rug), texture px per piece
  const TEX = {};   // name -> { mips: [canvas...], ppp: px per road piece at mips[0], avg, pat: [CanvasPattern per mip], ctx }
  function texOf(name, canvas, ppp, noRepeat) {
    const mips = [canvas]; let cur = canvas;
    while (cur.width > 64 && cur.height > 64 && mips.length < 6) { const n = A.mk(Math.ceil(cur.width / 2), Math.ceil(cur.height / 2)), q = n.getContext("2d"); q.imageSmoothingQuality = "high"; q.drawImage(cur, 0, 0, n.width, n.height); mips.push(n); cur = n; }
    const one = A.mk(1, 1), q = one.getContext("2d"); q.drawImage(canvas, 0, 0, 1, 1); const p = q.getImageData(0, 0, 1, 1).data;
    TEX[name] = { mips, ppp, avg: `rgb(${p[0]},${p[1]},${p[2]})`, pat: null, ctx: null, rep: noRepeat ? "no-repeat" : "repeat", ox: 0, oy: 0 };
    return TEX[name];
  }
  function patOf(g, t, lv) {
    if (t.ctx !== g) { t.ctx = g; t.pat = new Array(t.mips.length).fill(null); }
    return t.pat[lv] || (t.pat[lv] = g.createPattern(t.mips[lv], t.rep));
  }
  // a fabric's soft weave over a plain print (Jaime sends back plain, empty fills): tiny cross threads
  function weave(g, w, h, col, step) {
    g.fillStyle = col;
    for (let y = 0; y < h; y += step) for (let x = (y / step) % 2 ? step / 2 : 0; x < w; x += step) { g.fillRect(x, y, step * 0.42, 1.2); g.fillRect(x + step * 0.2, y + step * 0.3, 1.2, step * 0.36); }
  }
  // the quilt: the room's own print, quilted (a stitched diamond grid over it, the way a quilt is sewn), or a stand-in
  function quiltTex() {
    const im = PK.img.quilt, rep = PK.quiltRep || [46, 46], opt = PK.opt.sheets || { base: LINEN };
    const w = Math.round(rep[0] * QPU * QPPP), h = Math.round(rep[1] * QPU * QPPP);
    // two repeats each way, so the quilting lines and the print's repeat share one tile
    const c = A.mk(w * 2, h * 2), g = c.getContext("2d");
    if (im) { for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) g.drawImage(im, x * w, y * h, w, h); }
    else { g.fillStyle = opt.base || LINEN; g.fillRect(0, 0, w * 2, h * 2); }
    if (opt.kind === "plain") weave(g, w * 2, h * 2, "rgba(122,78,50,.08)", 14);
    // the quilting: a running stitch in a diamond grid, in a darker thread of the quilt's own ground
    const thread = opt.thread || A.shade(opt.base || LINEN, -0.28);
    g.strokeStyle = thread; g.globalAlpha = 0.55; g.lineWidth = 2.4; g.setLineDash([10, 9]); g.lineCap = "round";
    g.beginPath(); const W2 = w * 2, H2 = h * 2;
    for (let k = -2; k <= 2; k++) { g.moveTo(k * W2 / 2, 0); g.lineTo(k * W2 / 2 + W2, H2); g.moveTo(k * W2 / 2 + W2, 0); g.lineTo(k * W2 / 2, H2); }
    g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
    return texOf("quilt", c, QPPP);
  }
  // the floor: boards in the floor pick's own three woods, running across the room, with grain, knots and nail heads
  function floorTex(dark) {
    const f = PK.opt.floor || { a: OAK[0], b: OAK[1], c: OAK[2] }, ppp = 8, bw = 26 * ppp, bl = 150 * ppp, nb = 4;
    const c = A.mk(bl, bw * nb), g = c.getContext("2d"); seed = 41;
    for (let r = 0; r < nb; r++) {
      const y = r * bw, off = [0, 0.37, 0.71, 0.18][r] * bl, tone = [f.a, f.c, f.a, A.shade(f.a, -0.06)][r];
      g.fillStyle = tone; g.fillRect(0, y, bl, bw);
      for (let k = 0; k < 9; k++) { const gy = y + 10 + rnd() * (bw - 20), x0 = rnd() * bl, len = bl * (0.2 + rnd() * 0.4); g.strokeStyle = k % 3 ? f.b : A.shade(tone, 0.12); g.globalAlpha = 0.45; g.lineWidth = 2.6;
        g.beginPath(); g.moveTo(x0, gy); g.bezierCurveTo(x0 + len * 0.3, gy - 6, x0 + len * 0.7, gy + 6, x0 + len, gy); g.stroke(); g.beginPath(); g.moveTo(x0 + len - bl, gy); g.bezierCurveTo(x0 + len * 0.3 - bl, gy - 6, x0 + len * 0.7 - bl, gy + 6, x0 - bl + len, gy); g.stroke(); }
      g.globalAlpha = 1;
      if (r % 2 === 0) { const kx = mod(off + bl * 0.55, bl), ky = y + bw * 0.5; ell(g, kx, ky, 14, 7); g.fillStyle = f.b; g.fill(); ell(g, kx, ky, 6, 3); g.fillStyle = A.shade(f.b, -0.2); g.fill(); }
      g.fillStyle = f.b; g.fillRect(0, y + bw - 4, bl, 4);   // the seam between boards
      for (const ex of [off, mod(off + bl / 2, bl)]) { g.fillRect(ex - 2, y, 4, bw); circ(g, ex + 12, y + 18, 3.6); g.fillStyle = A.shade(f.b, -0.25); g.fill(); circ(g, ex + 12, y + bw - 20, 3.6); g.fill(); g.fillStyle = f.b; }
    }
    if (dark) { g.fillStyle = "rgba(70,42,24,.34)"; g.fillRect(0, 0, bl, bw * nb); }
    return texOf(dark ? "floorD" : "floor", c, ppp);
  }
  // the nightstand top: oak boards, the grain running along them
  function nightTex() {
    const ppp = 12, bw = 18 * ppp, bl = 80 * ppp, c = A.mk(bl, bw * 2), g = c.getContext("2d"); seed = 57;
    for (let r = 0; r < 2; r++) { g.fillStyle = r ? OAK[2] : "#d09a62"; g.fillRect(0, r * bw, bl, bw);
      for (let k = 0; k < 7; k++) { const gy = r * bw + 12 + rnd() * (bw - 24); g.strokeStyle = OAK[1]; g.globalAlpha = 0.5; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, gy); g.bezierCurveTo(bl * 0.3, gy - 8, bl * 0.6, gy + 8, bl, gy); g.stroke(); }
      g.globalAlpha = 1; g.fillStyle = OAK[1]; g.fillRect(0, r * bw + bw - 3, bl, 3); }
    return texOf("night", c, ppp);
  }
  // the hamster's bedding inside its house: soft paper bedding and curls of wood shavings
  function beddingTex() {
    const ppp = 12, s = 30 * ppp, c = A.mk(s, s), g = c.getContext("2d"); seed = 63;
    g.fillStyle = "#efe0c2"; g.fillRect(0, 0, s, s);
    for (let k = 0; k < 70; k++) { const x = rnd() * s, y = rnd() * s, r = 10 + rnd() * 16, a = rnd() * 6;
      g.strokeStyle = ["#e0c08e", "#d8b07c", "#f7ecd4", "#c99a64"][k % 4]; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r, a, a + 3.6); g.stroke(); }
    return texOf("bedding", c, ppp);
  }
  // the rug: the room's own woven rug, placed where the rug lies in the plan (outside it, nothing: the floor shows)
  function rugTex() {
    const im = PK.img.rug; if (!im) return null;
    const c = A.mk(im.width + 2, im.height + 2); c.getContext("2d").drawImage(im, 1, 1);
    const t = texOf("rug", c, RUGPX, true); const r = TR ? TR.ROOM.rug : [-140, -150, 172, 62]; t.ox = r[0] - 1 / RUGPX; t.oy = r[1] - 1 / RUGPX; return t;
  }
  // the room's walls: the wainscot (oak panels with a moulding) under the wallpaper, a skirting board at the foot
  const WAIN = 80, WALLTOP = 700;   // wainscot height and the wall's top, in road-height pieces
  function wainTex() {
    const ppp = 6, pw = 34 * ppp, h = WAIN * ppp, c = A.mk(pw * 2, h), g = c.getContext("2d");
    g.fillStyle = OAK[0]; g.fillRect(0, 0, pw * 2, h);
    for (let k = 0; k < 2; k++) { const x = k * pw; rr(g, x + 22, 40, pw - 44, h - 110, 6); g.fillStyle = OAK[2]; g.fill(); g.strokeStyle = OAK[1]; g.lineWidth = 6; g.stroke(); rr(g, x + 36, 54, pw - 72, h - 138, 4); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 3; g.stroke(); }
    g.fillStyle = OAK[1]; g.fillRect(0, 0, pw * 2, 16); g.fillStyle = WALNUT[0]; g.fillRect(0, 0, pw * 2, 7);   // the dado rail
    g.fillStyle = WALNUT[0]; g.fillRect(0, h - 42, pw * 2, 42); g.fillStyle = WALNUT[2]; g.fillRect(0, h - 42, pw * 2, 6);   // the skirting board
    return texOf("wain", c, ppp);
  }
  function wallTex() {
    const im = PK.img.wall, rep = PK.wallRep || [40, 40], opt = PK.opt.wall || { base: "#b9c4a0" }, ppp = 4, k = 1.3;   // pieces per pattern unit
    const w = Math.max(8, Math.round(rep[0] * k * ppp)), h = Math.max(8, Math.round(rep[1] * k * ppp)), c = A.mk(w, h), g = c.getContext("2d");
    if (im) g.drawImage(im, 0, 0, w, h); else { g.fillStyle = opt.base; g.fillRect(0, 0, w, h); }
    if (opt.kind === "plain") weave(g, w, h, "rgba(122,78,50,.07)", 10);
    return texOf("wall", c, ppp);
  }
  // the bed's side, seen from the floor: the quilt hanging down over the mattress, its hem, then the walnut frame
  // (the quilt texture is reused for the drape; the frame is drawn flat)

  // ======================================================================================================
  // 3. LAYING A PRINT ON THE GROUND: a strip of road, filled through the plan-to-screen transform
  // ======================================================================================================
  // Each strip (near to far) is cut across into chunks, each chunk into two triangles; a triangle's three corners are
  // put exactly where they belong on screen (plan -> screen), so neighbours meet without steps (affine texture mapping,
  // the chunks narrow enough that the bend of true perspective inside one can't be seen).
  const HWP = 6.5;   // road pieces in a half-width
  const RD = 1.13;   // the road with its binding, in half-widths (drawn over the ground, so no ground is laid under it)
  // (numbers handed between these drawing helpers go through typed arrays, not arguments: a fraction passed as an
  // argument is boxed, a new bit of garbage each call, and these run thousands of times a frame)
  const TF = new Float64Array(17), SA = new Float64Array(4);
  function triFill(g, pat) {
    const k = TF[0], ox = TF[1], oy = TF[2], sx0 = TF[3], sy0 = TF[4], px0 = TF[5], py0 = TF[6], sx1 = TF[7], sy1 = TF[8], px1 = TF[9], py1 = TF[10], sx2 = TF[11], sy2 = TF[12], px2 = TF[13], py2 = TF[14];
    // the plan triangle (p) to the screen triangle (s): M = S * P^-1
    const ux = px1 - px0, uy = py1 - py0, vx = px2 - px0, vy = py2 - py0, det = ux * vy - vx * uy; if (Math.abs(det) < 1e-9) return;
    const Ux = sx1 - sx0, Uy = sy1 - sy0, Vx = sx2 - sx0, Vy = sy2 - sy0;
    let a = (Ux * vy - Vx * uy) / det, c = (Vx * ux - Ux * vx) / det, b = (Uy * vy - Vy * uy) / det, d = (Vy * ux - Uy * vx) / det;
    let e = sx0 - (a * (px0 - ox) + c * (py0 - oy)), f = sy0 - (b * (px0 - ox) + d * (py0 - oy));
    a *= k; b *= k; c *= k; d *= k;
    // the triangle in whole device pixels, rounded outward so neighbours overlap (no hairline seams). Whole numbers on
    // purpose: a fraction handed to the canvas is a new boxed number each call (garbage, thousands of times a frame)
    const S0 = BASE[0], o1 = BASE[1], o2 = BASE[2];
    const X0 = sx0 * S0 + o1, Y0 = sy0 * S0 + o2, X1 = sx1 * S0 + o1, Y1 = sy1 * S0 + o2, X2 = sx2 * S0 + o1, Y2 = sy2 * S0 + o2;
    const mx = (X0 + X1 + X2) / 3, my = (Y0 + Y1 + Y2) / 3;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.beginPath(); g.moveTo(X0 > mx ? Math.ceil(X0) | 0 : Math.floor(X0) | 0, Y0 > my ? Math.ceil(Y0) | 0 : Math.floor(Y0) | 0);
    g.lineTo(X1 > mx ? Math.ceil(X1) | 0 : Math.floor(X1) | 0, Y1 > my ? Math.ceil(Y1) | 0 : Math.floor(Y1) | 0);
    g.lineTo(X2 > mx ? Math.ceil(X2) | 0 : Math.floor(X2) | 0, Y2 > my ? Math.ceil(Y2) | 0 : Math.floor(Y2) | 0); g.closePath();
    const S = BASE[0]; g.setTransform(a * S, b * S, c * S, d * S, e * S + BASE[1], f * S + BASE[2]); g.fillStyle = pat; g.fill();
  }
  // one strip, one texture, from ua to ub across (half-widths)
  // zoom < 1: the floor far below, seen from up high (it looks smaller, and slides by slower: scaled round the camera)
  let ZX = 0, ZY = 0, CAMY = 1000; const ZM = new Float64Array(1); ZM[0] = 1;   // ZM[0]: the zoom (a typed slot: set thousands of times a frame, never boxed)
  function stripTex(g, t) {
    const x1 = SG[0], y1 = SG[1], w1 = SG[2], c1x = SG[3], c1y = SG[4], x2 = SG[5], y2 = SG[6], w2 = SG[7], c2x = SG[8], c2y = SG[9], nx = SG[10], ny = SG[11], ua = SA[0], ub = SA[1];
    if (ub - ua < 0.01 || y1 - y2 < 0.05) return;
    const along = Math.hypot(c2x - c1x, c2y - c1y) || 0.01;
    const sh = w1 / HWP * DPRn, sv = (y1 - y2) * DPRn / along, spp = Math.min(sh, sv * 2.2) / ZM[0];   // device px per piece (the squeezed way: soft, not shimmering)
    let lv = 0; while (lv < t.mips.length - 1 && t.ppp / (1 << (lv + 1)) >= spp * 0.85) lv++;
    const rep = t.rep === "repeat";
    if (rep && t.ppp / (1 << lv) > spp * 5) {   // very far: just its colour
      g.fillStyle = t.avg; g.beginPath(); g.moveTo(x1 + ua * w1, y1 + 0.4); g.lineTo(x1 + ub * w1, y1 + 0.4); g.lineTo(x2 + ub * w2, y2 - 0.3); g.lineTo(x2 + ua * w2, y2 - 0.3); g.closePath(); g.fill(); return;
    }
    const pat = patOf(g, t, lv), Z = ZM[0], k = (1 << lv) / t.ppp / Z, H = HWP, ox = Z === 1 ? t.ox : ZX - (ZX - t.ox) / Z, oy = Z === 1 ? t.oy : ZY - (ZY - t.oy) / Z;
    // chunks across: narrow where the near and far widths differ most
    const n = clamp(Math.ceil((ub - ua) * (w1 - w2) / 12), 1, 16), du = (ub - ua) / n;
    g.save();
    for (let j = 0; j < n; j++) {
      const u0 = ua + j * du, u1 = u0 + du;
      const A0x = x1 + u0 * w1, B0x = x1 + u1 * w1, C0x = x2 + u1 * w2, D0x = x2 + u0 * w2;
      const pAx = c1x + u0 * H * nx, pAy = c1y + u0 * H * ny, pBx = c1x + u1 * H * nx, pBy = c1y + u1 * H * ny;
      const pCx = c2x + u1 * H * nx, pCy = c2y + u1 * H * ny, pDx = c2x + u0 * H * nx, pDy = c2y + u0 * H * ny;
      TF[0] = k; TF[1] = ox; TF[2] = oy;
      TF[3] = A0x; TF[4] = y1; TF[5] = pAx; TF[6] = pAy; TF[7] = B0x; TF[8] = y1; TF[9] = pBx; TF[10] = pBy; TF[11] = C0x; TF[12] = y2; TF[13] = pCx; TF[14] = pCy; triFill(g, pat);
      TF[7] = C0x; TF[8] = y2; TF[9] = pCx; TF[10] = pCy; TF[11] = D0x; TF[12] = y2; TF[13] = pDx; TF[14] = pDy; triFill(g, pat);
    }
    g.restore();
  }
  // a whole road piece's ground, cut into thinner strips near you (so the print stays true in perspective). L0: the
  // ground all across (the floor), L2: a no-repeat layer over it (the rug), L1: the surface you're on, from -a1 to b1
  const RANGES = new Float64Array(4); let NR = 0;
  const SG = new Float64Array(14);   // the strip being laid (near x, y, w, plan x, y; far the same; the normal; the screen's edges)
  const STP = new Float64Array(5);   // strip's lo, hi, cut from, cut to, zoom
  function strip(g, t) {
    if (!t) return; ZM[0] = STP[4] || 1;
    { const lo = Math.max(STP[0], SG[12]), hi = Math.min(STP[1], SG[13]), cutA = STP[2], cutB = STP[3];   // [lo, hi] without [cutA, cutB]
      NR = 0;
      if (hi <= cutA || lo >= cutB) { RANGES[0] = lo; RANGES[1] = hi; NR = 2; }
      else { if (lo < cutA) { RANGES[NR++] = lo; RANGES[NR++] = cutA; } if (hi > cutB) { RANGES[NR++] = cutB; RANGES[NR++] = hi; } } }
    for (let m = 0; m < NR; m += 2) { SA[0] = RANGES[m]; SA[1] = RANGES[m + 1]; stripTex(g, t); }
    ZM[0] = 1;
  }
  function groundPiece(g, s, p1, p2, W, L0, L1, a1, b1, L2, below) {
    const n2 = TR.segs[(s.i + 1) % TR.N], nx = -s.hy, ny = s.hx;
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y, w2 = p2.w;
    const dh = y1 - y2, n = dh > 8 ? Math.min(10, Math.ceil(dh / 8)) : 1;
    const uL = Math.max(-300, Math.min(-x1 / w1, -x2 / w2) - 0.3), uR = Math.min(300, Math.max((W - x1) / w1, (W - x2) / w2) + 0.3);
    if (uR <= uL) return;
    let px = x1, py = y1, pw = w1, pcx = s.px, pcy = s.py;
    for (let k = 1; k <= n; k++) {
      const f = k / n, lam = f * w1 / ((1 - f) * w2 + f * w1);
      const qx = lerp(x1, x2, lam), qy = lerp(y1, y2, lam), qw = lerp(w1, w2, lam), qcx = lerp(s.px, n2.px, f), qcy = lerp(s.py, n2.py, f);
      SG[0] = px; SG[1] = py; SG[2] = pw; SG[3] = pcx; SG[4] = pcy; SG[5] = qx; SG[6] = qy; SG[7] = qw; SG[8] = qcx; SG[9] = qcy; SG[10] = nx; SG[11] = ny; SG[12] = uL; SG[13] = uR;
      if (L1) {   // up on something: the floor far below beyond its edges, its own top between them (not under the road)
        STP[0] = uL; STP[1] = uR; STP[2] = -a1; STP[3] = b1; STP[4] = below || 1; strip(g, L0); strip(g, L2);
        STP[0] = -a1; STP[1] = b1; STP[2] = -RD; STP[3] = RD; STP[4] = 1; strip(g, L1);
      } else { STP[0] = uL; STP[1] = uR; STP[2] = -RD; STP[3] = RD; STP[4] = below || 1; strip(g, L0); strip(g, L2); }
      px = qx; py = qy; pw = qw; pcx = qcx; pcy = qcy;
    }
  }

  // ======================================================================================================
  // 4. THE ROAD: a linen ribbon laid across the room, its edges bound in the quilt's own colours, a running stitch
  // ======================================================================================================
  function poly(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function pair(g, x1, y1, w1, x2, y2, w2, a, b, col) {
    g.fillStyle = col; g.beginPath();
    g.moveTo(x1 - w1 * b, y1); g.lineTo(x1 - w1 * a, y1); g.lineTo(x2 - w2 * a, y2); g.lineTo(x2 - w2 * b, y2); g.closePath();
    g.moveTo(x1 + w1 * b, y1); g.lineTo(x1 + w1 * a, y1); g.lineTo(x2 + w2 * a, y2); g.lineTo(x2 + w2 * b, y2); g.closePath(); g.fill();
  }
  function band(g, x1, y1, w1, x2, y2, w2, a, b, col) { poly(g, x1 + a * w1, y1, x1 + b * w1, y1, x2 + b * w2, y2, x2 + a * w2, y2, col); }
  const KERB = [CREAM, "#c98478"], RIBBON = ["#f7eedb", "#f3e8d2"], STITCH = "#b86a5c";
  function setColours() {
    const q = PK.opt.sheets || {};
    KERB[1] = q.a || (q.q ? q.q[0] : "#c98478"); KERB[0] = q.kind === "seigaiha" || q.kind === "damask" ? "#efe4cc" : CREAM;
    STITCH_C = q.c || q.b || q.thread || A.shade(KERB[1], -0.2);
    // up on a pale quilt the ribbon takes a blush of the quilt's own colour, so it still stands out from the ground
    const lum = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) / 255; };
    const pale = lum(q.base || "#d4a843") > 0.72, tint = q.a || KERB[1];
    const mixc = (h1, h2, p) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), m = (s) => Math.round(lerp((a >> s) & 255, (b >> s) & 255, p)); return `rgb(${m(16)},${m(8)},${m(0)})`; };
    RIBBED[0] = pale ? mixc("#fffaf3", tint, 0.24) : "#f7eedb"; RIBBED[1] = pale ? mixc("#fffaf3", tint, 0.3) : "#f3e8d2";
  }
  let STITCH_C = STITCH; const RIBBED = ["#f7eedb", "#f3e8d2"];
  function ribbon(g, s, x1, y1, w1, x2, y2, w2, START, alpha) {
    const i = s.i, k2 = Math.floor(i / 2) % 2, dh = y1 - y2, o = Math.max(0.6 / Math.max(1, w1), 0.014);
    pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.13, KERB[k2]);           // the binding (purposeful kerbs, in the quilt's colours)
    pair(g, x1, y1, w1, x2, y2, w2, 1.13, 1.13 + o, O);
    const rb = s.surf === "quilt" || s.surf === "slide" ? RIBBED : RIBBON;
    poly(g, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, rb[Math.floor(i / 3) % 2]);
    if (i === START || i === START + 1) { window.SCENE.checker(g, i - START, x1, y1, w1, x2, y2, w2); return; }
    if (dh > 0.6) {
      if (i % 2 === 0) pair(g, x1, y1, w1, x2, y2, w2, 0.84, 0.885, STITCH_C);   // the running stitch along each edge
      if (mod(i, 6) < 3) band(g, x1, y1, w1, x2, y2, w2, -0.035, 0.035, STITCH_C);   // and down the middle
      if (dh > 2.2 && i % 9 === 0) { const xm = (x1 + x2) / 2, ym = (y1 + y2) / 2, wm = (w1 + w2) / 2; g.fillStyle = "rgba(122,78,50,.12)"; g.beginPath(); g.ellipse(xm - wm * 0.5, ym, wm * 0.06, dh * 0.32, 0, 0, Math.PI * 2); g.fill(); }   // a soft crease in the linen
    }
    void alpha;
  }

  // ======================================================================================================
  // 5. THE GROUND, PIECE BY PIECE
  // ======================================================================================================
  function segment(g, s, p1, p2, W, START) {
    if (!TEX.floor) return;
    const x1 = p1.x, y1 = p1.y, w1 = p1.w, x2 = p2.x, y2 = p2.y - 0.8, w2 = p2.w, z = s.surf;
    if (y1 - y2 < 0.05) return;
    const nearRug = s.nearRug, ry = s.p1.world.y, below = ry > 60 && CAMY > ry + 50 ? clamp((CAMY - ry) / CAMY, 0.08, 1) : 1;
    if (z === "floor") { groundPiece(g, s, p1, p2, W, TEX.floor, null, 0, 0, nearRug ? TEX.rug : null); ribbon(g, s, x1, y1, w1, x2, y2, w2, START); return; }
    if (z === "house") {   // inside the hamster's house: its soft bedding
      groundPiece(g, s, p1, p2, W, TEX.bedding, null, 0, 0, null);
      ribbon(g, s, x1, y1, w1, x2, y2, w2, START); return;
    }
    if (z === "tube") {   // up in the clear tube: the floor far below through it, the tube's curved floor, the ribbon
      groundPiece(g, s, p1, p2, W, TEX.floorD, null, 0, 0, nearRug ? TEX.rug : null, below);
      pair(g, x1, y1, w1, x2, y2, w2, 1.0, 1.42, "rgba(216,236,238,.62)");
      pair(g, x1, y1, w1, x2, y2, w2, 1.28, 1.34, "rgba(255,255,255,.7)");
      ribbon(g, s, x1, y1, w1, x2, y2, w2, START);
      poly(g, x1 - w1 * 1.42, y1, x1 + w1 * 1.42, y1, x2 + w2 * 1.42, y2, x2 - w2 * 1.42, y2, "rgba(214,236,240,.16)");   // the plastic over it all
      return;
    }
    // up on the nightstand, the quilt or the slipped quilt: the floor far below past its edges
    const L1 = z === "night" ? TEX.night : TEX.quilt;
    groundPiece(g, s, p1, p2, W, TEX.floorD, L1, s.edL, s.edR, s.nearRug ? TEX.rug : null, below);
    // the edges: the quilt's bound hem (or the nightstand's rounded edge), and its shade on the floor below
    for (let sd = -1; sd <= 1; sd += 2) {
      const e = sd < 0 ? s.edL : s.edR; if (e > 60) continue;
      const a = sd * e, o = Math.max(0.5 / Math.max(1, w1), 0.012);
      if (z === "night") { band(g, x1, y1, w1, x2, y2, w2, a - sd * 0.12, a, OAK[1]); band(g, x1, y1, w1, x2, y2, w2, a, a + sd * 0.5, "rgba(60,35,20,.25)"); }
      else { band(g, x1, y1, w1, x2, y2, w2, a - sd * 0.16, a, KERB[1]); band(g, x1, y1, w1, x2, y2, w2, a - sd * 0.08, a - sd * 0.06, CREAM); band(g, x1, y1, w1, x2, y2, w2, a, a + sd * 0.7, "rgba(60,35,20,.22)"); }
      band(g, x1, y1, w1, x2, y2, w2, a, a + sd * o * 1.6, O);
    }
    ribbon(g, s, x1, y1, w1, x2, y2, w2, START);
  }

  // ======================================================================================================
  // 6. THE BACKDROP: the room's far wall (their wallpaper over the oak wainscot, the window with their curtains, the
  //    pictures, a shelf, the wall clock telling the real time), and the furniture standing along it
  // ======================================================================================================
  let sky = null, alt = 0;
  function bakeSky(W, H, horizon, DPR) {
    const want = Math.max(1300, Math.round(W * 1.6));
    const wt = TEX.wall, tw0 = wt ? wt.mips[0].width / 2.2 : 60, n = Math.max(1, Math.round(want / tw0)), tw = want / n, w = Math.round(want);
    const sinkMax = H * 0.2, h = Math.round(horizon + sinkMax + 24), base = h - 4;
    const curt = PK.img.curtain, cRep = PK.curtainRep || [20, 20], copt = PK.opt.curtains || { base: LINEN };
    const clocks = [];
    const far = A.bake(w, h, (c) => {
      // the wallpaper (their pick), its repeat fitted to wrap round the room seamlessly
      if (wt) { const im = wt.mips[0], th = tw * im.height / im.width; for (let y = base - th * 60; y < base; y += th) for (let x = 0; x < w; x += tw) c.drawImage(im, x, y, tw + 0.5, th + 0.5); }
      else { c.fillStyle = "#b9c4a0"; c.fillRect(0, 0, w, h); }
      // the oak wainscot under it: panels, the dado rail, the skirting board
      const wh = Math.round(H * 0.16), wy = base - wh, pn = Math.max(4, Math.round(w / 110)), pw = w / pn;
      c.fillStyle = OAK[0]; c.fillRect(0, wy, w, wh);
      for (let k = 0; k < pn; k++) { rr(c, k * pw + 8, wy + 12, pw - 16, wh - 30, 3); c.fillStyle = OAK[2]; c.fill(); c.strokeStyle = OAK[1]; c.lineWidth = 2.4; c.stroke(); }
      c.fillStyle = WALNUT[0]; c.fillRect(0, wy - 3, w, 7); c.fillStyle = WALNUT[2]; c.fillRect(0, wy - 3, w, 2);
      c.fillStyle = WALNUT[0]; c.fillRect(0, base - 12, w, 12); c.fillStyle = "rgba(122,78,50,.8)"; c.fillRect(0, wy - 4, w, 1.2); c.fillRect(0, base - 12, w, 1.2);
      seed = 91;
      // the window, with their curtains drawn back either side on a brass rod, tie-backs, and the garden outside
      const wx = w * 0.24, ww = Math.min(w * 0.11, 150), wtop = base - H * 0.62, wbot = wy - H * 0.06;
      c.fillStyle = "#cfe8f2"; c.fillRect(wx - ww / 2, wtop, ww, wbot - wtop);
      c.fillStyle = "#e4f2f6"; for (let k = 0; k < 2; k++) { ell(c, wx - ww * 0.15 + k * ww * 0.3, wtop + (wbot - wtop) * (0.25 + k * 0.12), ww * 0.16, ww * 0.06); c.fill(); }
      c.beginPath(); c.moveTo(wx - ww / 2, wbot); c.quadraticCurveTo(wx - ww * 0.2, wbot - (wbot - wtop) * 0.34, wx + ww * 0.1, wbot - (wbot - wtop) * 0.22); c.quadraticCurveTo(wx + ww * 0.35, wbot - (wbot - wtop) * 0.36, wx + ww / 2, wbot - (wbot - wtop) * 0.2); c.lineTo(wx + ww / 2, wbot); c.closePath(); c.fillStyle = "#a9c98a"; c.fill();
      c.beginPath(); c.moveTo(wx - ww / 2, wbot); c.quadraticCurveTo(wx, wbot - (wbot - wtop) * 0.16, wx + ww / 2, wbot - (wbot - wtop) * 0.08); c.lineTo(wx + ww / 2, wbot); c.closePath(); c.fillStyle = "#8fb874"; c.fill();
      circ(c, wx + ww * 0.24, wtop + (wbot - wtop) * 0.2, ww * 0.09); c.fillStyle = "#fff3d6"; c.fill();
      c.strokeStyle = "#f5ecd6"; c.lineWidth = 6; c.strokeRect(wx - ww / 2, wtop, ww, wbot - wtop); c.beginPath(); c.moveTo(wx, wtop); c.lineTo(wx, wbot); c.moveTo(wx - ww / 2, (wtop + wbot) / 2); c.lineTo(wx + ww / 2, (wtop + wbot) / 2); c.lineWidth = 4; c.stroke();
      c.strokeStyle = O; c.lineWidth = 1.6; c.strokeRect(wx - ww / 2 - 3, wtop - 3, ww + 6, wbot - wtop + 6);
      rr(c, wx - ww / 2 - 10, wbot, ww + 20, 8, 2); fs(c, PAPER, 1.6);   // the sill
      // the curtains: their print, gathered in folds, tied back
      const cpat = curt ? c.createPattern(curt, "repeat") : null, ch = wbot - wtop + H * 0.05;
      for (const sd of [-1, 1]) {
        const cx0 = wx + sd * (ww / 2 + 4), cwid = ww * 0.42;
        c.beginPath(); c.moveTo(cx0 - sd * 6, wtop - 12); c.lineTo(cx0 + sd * cwid, wtop - 12); c.quadraticCurveTo(cx0 + sd * cwid * 0.7, wtop + ch * 0.55, cx0 + sd * cwid * 0.95, wtop + ch); c.lineTo(cx0 + sd * cwid * 0.3, wtop + ch); c.quadraticCurveTo(cx0 + sd * cwid * 0.25, wtop + ch * 0.62, cx0 - sd * 6, wtop + ch * 0.4); c.closePath();
        // (the cloth's own colour under the print, so a soft print stays a flat colour; a big repeat drawn small enough
        // that a few of its motifs fit on each curtain)
        if (cpat) { const ks = Math.min(0.55, cwid * 0.55 / curt.width); c.save(); c.clip(); c.fillStyle = copt.base || LINEN; c.fillRect(0, 0, w, h); c.scale(ks, ks); c.fillStyle = cpat; c.fillRect(0, 0, w / ks, h / ks); c.restore(); } else { c.fillStyle = copt.base || LINEN; c.fill(); }
        if (copt.kind === "plain") { c.save(); c.clip(); weave(c, w, h, "rgba(122,78,50,.08)", 6); c.restore(); }
        c.strokeStyle = O; c.lineWidth = 1.6; c.stroke();
        c.strokeStyle = "rgba(90,60,40,.28)"; c.lineWidth = 2; for (let f = 1; f < 4; f++) { const fx = cx0 + sd * cwid * f / 4; c.beginPath(); c.moveTo(fx, wtop - 8); c.quadraticCurveTo(fx - sd * 4, wtop + ch * 0.5, fx + sd * cwid * 0.18 * f / 4, wtop + ch - 2); c.stroke(); }
        rr(c, cx0 + sd * cwid * 0.18 - 7, wtop + ch * 0.55, 14, 6, 3); fs(c, BRASS, 1.2);   // the tie-back
      }
      c.fillStyle = BRASSD; c.fillRect(wx - ww / 2 - ww * 0.5, wtop - 16, ww * 2, 5); for (const sd of [-1, 1]) { circ(c, wx + sd * ww, wtop - 13.5, 5); fs(c, BRASS, 1.2); }
      // little linen bunting under the rod, in the quilt's colours
      { const q = PK.opt.sheets || {}, cols = [q.a || "#c98478", LINEN, q.b || "#7d8f55", q.c || "#a86a5c"]; c.strokeStyle = O; c.lineWidth = 1; c.beginPath(); c.moveTo(wx - ww * 0.5, wtop - 8); c.quadraticCurveTo(wx, wtop + 8, wx + ww * 0.5, wtop - 8); c.stroke();
        for (let k = 0; k < 7; k++) { const t = (k + 0.5) / 7, bx = lerp(wx - ww * 0.5, wx + ww * 0.5, t), by = wtop - 8 + 16 * t * (1 - t) * 2 * 0.5 + 2; c.beginPath(); c.moveTo(bx - 5, by); c.lineTo(bx + 5, by); c.lineTo(bx, by + 10); c.closePath(); fs(c, cols[k % 4], 0.9); } }
      // pictures on the wall: a little landscape, a pressed flower, an oval portrait frame, in oak, gilt and walnut
      const frameAt = (fx, fy, fw, fh, wood, kind) => {
        rr(c, fx - 3, fy - 3, fw + 6, fh + 6, kind === 2 ? fw / 2 : 2); fs(c, wood, 1.4);
        if (kind === 2) { ell(c, fx + fw / 2, fy + fh / 2, fw / 2 - 2, fh / 2 - 2); c.fillStyle = "#e6d8b8"; c.fill(); circ(c, fx + fw / 2, fy + fh * 0.42, fw * 0.16); c.fillStyle = "#c98478"; c.fill(); c.fillStyle = "#7d8f55"; c.fillRect(fx + fw * 0.47, fy + fh * 0.5, fw * 0.06, fh * 0.28); return; }
        c.fillStyle = kind === 1 ? "#efe4cc" : "#cfe3e6"; c.fillRect(fx + 2, fy + 2, fw - 4, fh - 4);
        if (kind === 0) { c.fillStyle = "#a9c98a"; c.beginPath(); c.moveTo(fx + 2, fy + fh - 2); c.quadraticCurveTo(fx + fw * 0.4, fy + fh * 0.4, fx + fw - 2, fy + fh * 0.62); c.lineTo(fx + fw - 2, fy + fh - 2); c.fill(); circ(c, fx + fw * 0.72, fy + fh * 0.3, fw * 0.08); c.fillStyle = "#fff3d6"; c.fill(); }
        else { c.strokeStyle = "#7d8f55"; c.lineWidth = 1.4; c.beginPath(); c.moveTo(fx + fw / 2, fy + fh - 6); c.lineTo(fx + fw / 2, fy + fh * 0.35); c.stroke(); for (let p = 0; p < 5; p++) { const a = p * 1.256; ell(c, fx + fw / 2 + Math.cos(a) * fw * 0.12, fy + fh * 0.32 + Math.sin(a) * fw * 0.12, fw * 0.08, fw * 0.08); c.fillStyle = "#d3a596"; c.fill(); } }
        c.strokeStyle = O; c.lineWidth = 1; c.strokeRect(fx + 2, fy + 2, fw - 4, fh - 4);
      };
      frameAt(w * 0.43, base - H * 0.5, 54, 40, BRASS, 0); frameAt(w * 0.47, base - H * 0.38, 30, 36, OAK[0], 1); frameAt(w * 0.8, base - H * 0.52, 34, 44, WALNUT[2], 2);
      // a wall shelf: little books, a jar of buttons, a potted plant
      { const sx = w * 0.62, sy = base - H * 0.42, sw = 120; c.fillStyle = WALNUT[0]; c.fillRect(sx, sy, sw, 7); c.strokeStyle = O; c.lineWidth = 1.2; c.strokeRect(sx, sy, sw, 7);
        let bx = sx + 6; for (let k = 0; k < 6; k++) { const bh = 20 + rnd() * 10, bw = 6 + rnd() * 4; c.fillStyle = ["#a86a5c", "#5e7590", "#b8803e", "#7d8f55", "#c98478", "#8a6a8a"][k]; c.fillRect(bx, sy - bh, bw, bh); c.strokeRect(bx, sy - bh, bw, bh); bx += bw + 1; }
        rr(c, sx + 64, sy - 22, 18, 22, 4); fs(c, "rgba(220,236,240,.9)", 1.2); for (let k = 0; k < 5; k++) { circ(c, sx + 68 + (k % 3) * 5, sy - 6 - Math.floor(k / 3) * 6, 2.4); c.fillStyle = ["#e6cc96", "#c98478", "#8fb8d8"][k % 3]; c.fill(); }
        rr(c, sx + 92, sy - 16, 18, 16, 3); fs(c, "#b06a4c", 1.2); for (let k = 0; k < 5; k++) { ell(c, sx + 101 + (k - 2) * 5, sy - 22 - Math.abs(k - 2) * -2, 4, 9, (k - 2) * 0.4); c.fillStyle = k % 2 ? "#6e9a52" : "#97b872"; c.fill(); } }
      // the wall clock (its hands drawn live: it tells the real time)
      // (prop audit) its wooden case: hung on a rose ribbon with a bow, a two-tone walnut surround, a little
      // pendulum box under it with a glass window and a brass bob (the dial and its hands are the kit's, drawn live)
      { const cx = w * 0.9, cy = base - H * 0.58, r = Math.max(14, H * 0.045), L = Math.max(1.4, r * 0.06);
        c.strokeStyle = O; c.lineWidth = Math.max(3, r * 0.14); c.beginPath(); c.moveTo(cx - r * 0.5, cy - r * 1.2); c.lineTo(cx, cy - r * 2); c.lineTo(cx + r * 0.5, cy - r * 1.2); c.stroke(); c.strokeStyle = "#c98478"; c.lineWidth = Math.max(1.6, r * 0.08); c.stroke();
        for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(cx, cy - r * 2); c.quadraticCurveTo(cx + sd * r * 0.5, cy - r * 2.5, cx + sd * r * 0.5, cy - r * 2.05); c.quadraticCurveTo(cx + sd * r * 0.3, cy - r * 1.9, cx, cy - r * 2); c.closePath(); fs(c, "#c98478", L); }
        circ(c, cx, cy - r * 2, r * 0.12); fs(c, "#a86a5c", L);
        rr(c, cx - r * 0.55, cy + r * 0.9, r * 1.1, r * 1.6, r * 0.2); fs(c, WALNUT[0], L); rr(c, cx - r * 0.36, cy + r * 1.3, r * 0.72, r * 1.0, r * 0.12); fs(c, "#e4ecec", L * 0.8);
        c.strokeStyle = BRASSD; c.lineWidth = Math.max(1.2, r * 0.06); c.beginPath(); c.moveTo(cx, cy + r * 1.3); c.lineTo(cx, cy + r * 1.95); c.stroke(); circ(c, cx, cy + r * 2.0, r * 0.16); fs(c, BRASS, L * 0.7);
        circ(c, cx, cy, r * 1.3); fs(c, WALNUT[0], L); c.beginPath(); c.arc(cx, cy, r * 1.15, Math.PI * 0.95, Math.PI * 1.75); c.strokeStyle = WALNUT[2]; c.lineWidth = r * 0.22; c.stroke();
        c.beginPath(); c.arc(cx, cy, r * 1.15, Math.PI * 0.05, Math.PI * 0.7); c.strokeStyle = WALNUT[1]; c.lineWidth = r * 0.22; c.stroke(); }
      clocks.push([w * 0.9, base - H * 0.58, Math.max(14, H * 0.045)]);
    }, 1);
    // nearer: the furniture along the far wall, a dresser with a mirror, a bookcase, a stool with dried flowers, a toy chest
    const near = A.bake(w, h, (c) => {
      seed = 73;
      const items = [[0.05, "case"], [0.36, "dresser"], [0.56, "stool"], [0.7, "chest"], [0.93, "case"]];
      for (const [fx, kind] of items) {
        const x = w * fx;
        if (kind === "dresser") { const dw = 150, dh = H * 0.2, top = base - dh; rr(c, x - dw / 2, top, dw, dh - 6, 4); fs(c, WALNUT[2], 1.6);
          for (let r = 0; r < 3; r++) for (let k = 0; k < 2; k++) { rr(c, x - dw / 2 + 8 + k * (dw / 2 - 4), top + 8 + r * (dh - 20) / 3, dw / 2 - 12, (dh - 20) / 3 - 6, 3); fs(c, WALNUT[0], 1.1); circ(c, x - dw / 4 + k * (dw / 2) - 2, top + 8 + r * (dh - 20) / 3 + (dh - 20) / 6 - 3, 3); fs(c, BRASS, 1); }
          c.fillStyle = WALNUT[1]; c.fillRect(x - dw / 2 + 4, base - 8, 8, 8); c.fillRect(x + dw / 2 - 12, base - 8, 8, 8);
          ell(c, x, top - 46, 34, 44); fs(c, BRASSL, 1.6); ell(c, x, top - 46, 28, 38); c.fillStyle = "#dfeaec"; c.fill(); c.fillStyle = "rgba(255,255,255,.6)"; c.fillRect(x - 14, top - 74, 5, 40);
          rr(c, x + 40, top - 26, 16, 26, 6); fs(c, "#8fb8d8", 1.2); for (let k = 0; k < 3; k++) { circ(c, x + 44 + k * 4, top - 32 - k * 3, 5); c.fillStyle = ["#e3b0a8", "#f5ecd6", "#d3a596"][k]; c.fill(); c.strokeStyle = O; c.lineWidth = 0.8; c.stroke(); } }
        if (kind === "case") { const cw = 120, chh = H * 0.34, top = base - chh; c.fillStyle = OAK[1]; c.fillRect(x - cw / 2, top, cw, chh); c.strokeStyle = O; c.lineWidth = 1.6; c.strokeRect(x - cw / 2, top, cw, chh);
          for (let r = 0; r < 4; r++) { const sy = top + 8 + r * (chh - 14) / 4, sh = (chh - 14) / 4; c.fillStyle = OAK[0]; c.fillRect(x - cw / 2 + 6, sy, cw - 12, sh - 4); let bx = x - cw / 2 + 8;
            while (bx < x + cw / 2 - 14) { const bw = 5 + rnd() * 6, bh = sh * (0.55 + rnd() * 0.35); c.fillStyle = ["#a86a5c", "#5e7590", "#b8803e", "#7d8f55", "#efe4cc", "#8a6a8a", "#c98478"][Math.floor(rnd() * 7)]; c.fillRect(bx, sy + sh - 4 - bh, bw, bh); c.strokeStyle = "rgba(122,78,50,.7)"; c.lineWidth = 0.8; c.strokeRect(bx, sy + sh - 4 - bh, bw, bh); bx += bw + 1; }
            c.fillStyle = OAK[1]; c.fillRect(x - cw / 2 + 6, sy + sh - 4, cw - 12, 4); } }
        if (kind === "stool") {   // a turned oak stool (round top, splayed legs, a rung), the dried flowers' jug on it
          const sw = 64, top = base - H * 0.085, im = PK.driedC;   // (cropped once, in bakePicks)
          for (const sd of [-1, 1]) { c.beginPath(); c.moveTo(x + sd * 18, top + 6); c.lineTo(x + sd * 28, base); c.lineTo(x + sd * 21, base); c.lineTo(x + sd * 12, top + 6); c.closePath(); c.fillStyle = OAK[1]; c.fill(); c.strokeStyle = O; c.lineWidth = 1.2; c.stroke(); }
          rr(c, x - 22, top + (base - top) * 0.55, 44, 5, 2); fs(c, OAK[1], 1);
          ell(c, x, top + 4, sw / 2, 7); fs(c, OAK[1], 1.4); ell(c, x, top, sw / 2, 7); fs(c, OAK[2], 1.4); ell(c, x - 8, top - 2, 10, 2); c.fillStyle = "rgba(255,255,255,.3)"; c.fill();
          if (im) { const ih = H * 0.16, iw = ih * im.width / im.height; c.drawImage(im, x - iw / 2, top + 2 - ih, iw, ih); }
          else { rr(c, x - 10, top - 26, 20, 26, 6); fs(c, "#c9a07a", 1.2); }
        }
        if (kind === "chest") { const cw = 90, chh = H * 0.1, top = base - chh; rr(c, x - cw / 2, top, cw, chh - 2, 4); fs(c, "#c98d5a", 1.6); c.fillStyle = "#a8743f"; c.fillRect(x - cw / 2, top + chh * 0.32, cw, 4); rr(c, x - 7, top + chh * 0.3, 14, 10, 2); fs(c, BRASS, 1);
          circ(c, x + cw * 0.3, top - 9, 10); fs(c, "#e5747f", 1.2); c.strokeStyle = "#fffaf3"; c.lineWidth = 2; c.beginPath(); c.arc(x + cw * 0.3, top - 9, 6, 0.4, 2.4); c.stroke(); rr(c, x - cw * 0.35, top - 14, 14, 14, 2); fs(c, "#8fb8d8", 1.1); words(c, "A", x - cw * 0.35 + 7, top - 7, 12, 10, O); }
      }
    }, 1.5);
    sky = { key: W + "x" + H + "x" + DPR + "x" + (PK.done ? 1 : 0), far, near, w, h, base, clocks, sinkMax, face: window.SCENE.kit.clockFace(60, BRASS) };
  }
  function words(g, text, cx, cy, maxW, size, col) {
    g.font = `600 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle";
    const w = g.measureText(text).width; if (w > maxW) { size *= maxW / w; g.font = `600 ${size}px ${FONT}`; }
    g.fillStyle = col || O; g.fillText(text, cx, cy + size * 0.04);
  }
  const px = (v, DPR) => Math.round(v * DPR) / DPR;
  function drawSky(g, W, H, horizon, skyX, t, DPR) {
    frame++; DPRn = DPR; CW = W; CH = H; HH = H - Math.round(H * 0.42); VFc = HH / (W / 2);
    { const m = g.getTransform(); BASE[0] = m.a; BASE[1] = m.e; BASE[2] = m.f; }
    if (!sky || sky.key !== W + "x" + H + "x" + DPR + "x" + (PK.done ? 1 : 0)) bakeSky(W, H, horizon, DPR);
    const R = window.__racer, me = R && R.player && R.player();
    if (me && TR) {
      const s = TR.at(me.z), up = clamp(s.p1.world.y / TR.NIGHT, 0, 1); alt += (up - alt) * 0.06;
      const f = mod(me.z, TR.SEG) / TR.SEG, n = TR.segs[(s.i + 1) % TR.N], wy = lerp(s.p1.world.y, s.p2.world.y, f);
      CAMY = wy + R.K.camH; ZX = lerp(s.px, n.px, f) - s.hy * me.x * HWP; ZY = lerp(s.py, n.py, f) + s.hx * me.x * HWP;
    }
    g.fillStyle = (TEX.floor && TEX.floor.avg) || OAK[0]; g.fillRect(-20, horizon - 2, W + 40, H - horizon + 22);
    const sink = alt * sky.sinkMax;
    for (let li = 0; li < 2; li++) {
      const L = li ? sky.near : sky.far, sp = li ? 0.16 : 0.07, off = px(mod(-skyX * sp, sky.w), DPR), y0 = horizon - sky.base + sink * (li ? 1.25 : 1);
      for (let k = -1; k <= 1; k++) {
        const ox = off + k * sky.w; if (ox > W || ox + sky.w < 0) continue;
        g.drawImage(L, ox, y0, sky.w, sky.h);
        if (!li) for (let c = 0; c < sky.clocks.length; c++) { const q = sky.clocks[c], X = ox + q[0]; if (X > -40 && X < W + 40) window.SCENE.kit.clock(g, sky.face, X, y0 + q[1], q[2]); }
      }
    }
  }
  function drawHaze() { }

  // ======================================================================================================
  // 7. THE PICTURES BY THE ROAD
  // ======================================================================================================
  // a cotton reel: a wooden spool, thread wound on it (a few colours), a loose end trailing to the floor
  function reel(v) {
    const col = [["#c98478", "#a86a5c"], ["#7d97b5", "#5f7a9c"], ["#97b872", "#6e9a52"]][v];
    return bake(220, 250, (g) => {
      ell(g, 110, 238, 92, 10); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      rr(g, 30, 196, 160, 40, 18); fs(g, OAK[0], 5); rr(g, 36, 200, 148, 10, 5); g.fillStyle = OAK[2]; g.fill();
      rr(g, 46, 40, 128, 160, 10); fs(g, col[0], 5);
      g.save(); rr(g, 46, 40, 128, 160, 10); g.clip(); g.strokeStyle = col[1]; g.lineWidth = 3; for (let y = 48; y < 200; y += 9) { g.beginPath(); g.moveTo(46, y); g.lineTo(174, y + 5); g.stroke(); }
      g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(64, 40, 16, 160); g.restore();
      rr(g, 30, 10, 160, 40, 18); fs(g, OAK[0], 5); ell(g, 110, 28, 60, 12); g.fillStyle = OAK[2]; g.fill(); ell(g, 110, 28, 14, 6); fs(g, OAK[1], 3);
      g.beginPath(); g.moveTo(170, 150); g.bezierCurveTo(206, 170, 182, 210, 214, 234); g.strokeStyle = O; g.lineWidth = 7; g.stroke(); g.strokeStyle = col[0]; g.lineWidth = 3.5; g.stroke();
    });
  }
  function marble(v) {
    const c = [["#8fb8d8", "#e5747f"], ["#97b872", "#e6cc96"]][v];
    return bake(140, 140, (g) => {
      ell(g, 70, 132, 46, 7); g.fillStyle = "rgba(90,60,40,.18)"; g.fill();
      circ(g, 70, 70, 58); g.fillStyle = "rgba(220,236,240,.85)"; g.fill();
      g.save(); circ(g, 70, 70, 58); g.clip(); g.fillStyle = c[0]; g.beginPath(); g.moveTo(20, 90); g.bezierCurveTo(50, 40, 80, 110, 125, 50); g.lineTo(125, 80); g.bezierCurveTo(80, 130, 50, 70, 20, 115); g.fill();
      g.fillStyle = c[1]; g.beginPath(); g.moveTo(30, 40); g.bezierCurveTo(60, 70, 90, 20, 115, 40); g.lineTo(112, 52); g.bezierCurveTo(90, 34, 60, 84, 32, 54); g.fill(); g.restore();
      circ(g, 70, 70, 58); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); ell(g, 48, 44, 14, 9, -0.6); g.fillStyle = "rgba(255,255,255,.8)"; g.fill();
    });
  }
  function block(v) {
    const L = ["A", "B"][v], face = ["#e5747f", "#8fb8d8"][v], side = ["#c95f6c", "#6f9cc4"][v];
    return bake(240, 236, (g) => {
      ell(g, 120, 226, 104, 9); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      g.beginPath(); g.moveTo(30, 60); g.lineTo(80, 20); g.lineTo(220, 20); g.lineTo(170, 60); g.closePath(); fs(g, "#f3e2bc", 5);
      g.beginPath(); g.moveTo(170, 60); g.lineTo(220, 20); g.lineTo(220, 180); g.lineTo(170, 222); g.closePath(); fs(g, side, 5);
      rr(g, 30, 60, 140, 162, 4); fs(g, "#f7ecd4", 5); rr(g, 44, 74, 112, 134, 6); fs(g, face, 4);
      words(g, L, 100, 144, 90, 110, CREAM); g.lineWidth = 3; g.strokeStyle = O; g.font = `600 110px ${FONT}`; g.strokeText(L, 100, 148);
      words(g, "*", 196, 104, 30, 50, "#f7ecd4");
    });
  }
  // a wax crayon lying on the floor: the wax showing at both ends (a lighter top, a darker underside), a paper wrapper
  // with zigzag bands near its ends and a little star label, its end peeled back in a curl, a worn cone tip
  function crayon(v) {
    const c = [["#e5747f", "#c95f6c"], ["#d4a843", "#b08a3a"]][v], CL = A.shade(c[0], 0.3), PW = A.shade(c[0], 0.55), PWD = A.shade(c[0], 0.32);
    return bake(420, 110, (g) => {
      ell(g, 205, 101, 186, 8); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      // the cone tip, worn flat at its point (the worn bevel a lighter facet)
      const cone = () => { g.beginPath(); g.moveTo(300, 38); g.lineTo(380, 56); g.quadraticCurveTo(392, 60, 392, 68); g.quadraticCurveTo(392, 76, 380, 80); g.lineTo(300, 96); g.closePath(); };
      cone(); g.fillStyle = c[0]; g.fill();
      g.save(); cone(); g.clip(); g.fillStyle = c[1]; g.beginPath(); g.moveTo(300, 72); g.lineTo(400, 68); g.lineTo(400, 100); g.lineTo(300, 100); g.fill();
      g.fillStyle = CL; g.beginPath(); g.moveTo(300, 38); g.lineTo(380, 56); g.lineTo(376, 61); g.lineTo(300, 48); g.fill(); g.restore();
      ell(g, 386, 68, 6, 11); g.fillStyle = CL; g.fill(); g.strokeStyle = c[1]; g.lineWidth = 2.4; g.stroke();
      cone(); fs(g, null, 5);
      // the wax body (the butt end a flat oval)
      rr(g, 30, 38, 280, 58, 4); g.fillStyle = c[0]; g.fill();
      g.fillStyle = c[1]; g.fillRect(30, 80, 280, 16); g.fillStyle = CL; g.fillRect(36, 42, 270, 9);
      rr(g, 30, 38, 280, 58, 4); fs(g, null, 5);
      ell(g, 34, 67, 9, 27); fs(g, c[1], 4); ell(g, 33, 60, 4, 11); g.fillStyle = CL; g.fill();
      // the paper wrapper (a touch proud of the wax), two zigzag bands, the star label
      rr(g, 72, 33, 210, 68, 5); g.fillStyle = PW; g.fill();
      g.fillStyle = PWD; g.fillRect(72, 84, 210, 17); g.fillStyle = CREAM; g.fillRect(76, 38, 202, 7);
      for (const x0 of [86, 250]) {
        g.fillStyle = c[1]; g.fillRect(x0, 33, 20, 68);
        g.beginPath(); for (let k = 0; k <= 8; k++) g.lineTo(x0 + (k % 2 ? 6 : 14), 33 + k * 8.5); g.strokeStyle = CREAM; g.lineWidth = 3.4; g.stroke();
      }
      ell(g, 178, 67, 42, 22); fs(g, CREAM, 3.4);
      A.star(g, 178, 67, 15, 7); g.fillStyle = c[0]; g.fill(); g.strokeStyle = c[1]; g.lineWidth = 2.4; g.stroke();
      rr(g, 72, 33, 210, 68, 5); fs(g, null, 4.6);
      // the wrapper's end by the tip, peeled up and curling back
      g.beginPath(); g.moveTo(268, 34); g.bezierCurveTo(270, 14, 292, 6, 302, 16); g.bezierCurveTo(310, 24, 298, 34, 290, 26); g.bezierCurveTo(286, 22, 290, 18, 294, 20); g.bezierCurveTo(286, 24, 284, 30, 282, 36); g.closePath(); fs(g, CREAM, 3.6);
      g.beginPath(); g.moveTo(282, 33); g.bezierCurveTo(284, 26, 286, 22, 292, 21); g.strokeStyle = PWD; g.lineWidth = 3; g.stroke();
    });
  }
  function thimble() {
    return bake(160, 170, (g) => {
      ell(g, 80, 160, 64, 8); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      g.beginPath(); g.moveTo(24, 150); g.lineTo(36, 40); g.quadraticCurveTo(80, 0, 124, 40); g.lineTo(136, 150); g.closePath(); fs(g, "#d9d4cc", 5);
      g.save(); g.clip(); g.fillStyle = "#b9b2a8"; for (let y = 34; y < 130; y += 14) for (let x = 30 + (y % 28 ? 7 : 0); x < 134; x += 14) { circ(g, x, y, 3.6); g.fill(); } g.fillStyle = "rgba(255,255,255,.4)"; g.fillRect(44, 30, 14, 120); g.restore();
      rr(g, 18, 136, 124, 20, 8); fs(g, "#cfc8bc", 4);
    });
  }
  function wool() {
    return bake(260, 200, (g) => {
      ell(g, 120, 190, 100, 9); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      g.beginPath(); g.moveTo(170, 160); g.bezierCurveTo(220, 170, 200, 196, 254, 190); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = "#b9a6dc"; g.lineWidth = 5; g.stroke();
      circ(g, 110, 104, 86); fs(g, "#b9a6dc", 5);
      g.save(); circ(g, 110, 104, 86); g.clip(); g.strokeStyle = "#9a86c4"; g.lineWidth = 4;
      for (let k = 0; k < 8; k++) { g.beginPath(); g.ellipse(110, 104, 90, 30 + k * 6, k * 0.4, 0, Math.PI * 2); g.stroke(); }
      g.strokeStyle = "#d8cdef"; g.lineWidth = 5; g.beginPath(); g.arc(90, 80, 50, 3.6, 4.8); g.stroke(); g.restore();
      circ(g, 110, 104, 86); g.strokeStyle = O; g.lineWidth = 5; g.stroke();
    });
  }
  function minibook() {
    return bake(300, 150, (g) => {
      ell(g, 150, 140, 136, 8); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      g.beginPath(); g.moveTo(20, 70); g.lineTo(220, 34); g.lineTo(290, 64); g.lineTo(90, 104); g.closePath(); fs(g, "#5e7590", 5);
      g.beginPath(); g.moveTo(20, 70); g.lineTo(90, 104); g.lineTo(90, 132); g.lineTo(20, 98); g.closePath(); fs(g, "#46586e", 5);
      g.beginPath(); g.moveTo(90, 104); g.lineTo(290, 64); g.lineTo(290, 92); g.lineTo(90, 132); g.closePath(); fs(g, "#efe4cc", 5);
      g.strokeStyle = "#d9cbaa"; g.lineWidth = 2; for (let k = 1; k < 4; k++) { g.beginPath(); g.moveTo(96, 104 + k * 7); g.lineTo(286, 64 + k * 7); g.stroke(); }
      g.beginPath(); g.moveTo(120, 64); g.lineTo(190, 52); g.strokeStyle = "#d4a843"; g.lineWidth = 6; g.stroke(); circ(g, 170, 72, 9); g.fillStyle = "#d4a843"; g.fill();
    });
  }
  // a sign card on a little stand (as the house signs, in linen)
  function sign(a, b) {
    return bake(300, 300, (g) => {
      ell(g, 150, 292, 70, 8); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      g.fillStyle = WALNUT[0]; g.fillRect(140, 170, 20, 124); g.strokeStyle = O; g.lineWidth = 4; g.strokeRect(140, 170, 20, 124);
      rr(g, 20, 20, 260, 170, 22); fs(g, LINEN, 6); rr(g, 34, 34, 232, 142, 14); g.strokeStyle = "#c98478"; g.lineWidth = 4; g.setLineDash([10, 8]); g.stroke(); g.setLineDash([]);
      words(g, a, 150, 88, 210, 46); words(g, b, 150, 140, 210, 30, "#a86a5c");
    });
  }
  // the start arch: a cotton reel either side, a yellow tape measure strung between them (its inch marks and numbers)
  function startArch() {
    return bake(1000, 560, (g) => {
      for (const x of [70, 930]) {
        ell(g, x, 552, 70, 8); g.fillStyle = "rgba(90,60,40,.18)"; g.fill();
        rr(g, x - 64, 500, 128, 50, 18); fs(g, OAK[0], 6); rr(g, x - 50, 120, 100, 384, 10); fs(g, x < 500 ? "#c98478" : "#7d97b5", 6);
        g.save(); rr(g, x - 50, 120, 100, 384, 10); g.clip(); g.strokeStyle = x < 500 ? "#a86a5c" : "#5f7a9c"; g.lineWidth = 3; for (let y = 126; y < 504; y += 10) { g.beginPath(); g.moveTo(x - 50, y); g.lineTo(x + 50, y + 5); g.stroke(); } g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(x - 36, 120, 14, 384); g.restore();
        rr(g, x - 64, 80, 128, 50, 18); fs(g, OAK[0], 6); ell(g, x, 100, 46, 12); g.fillStyle = OAK[2]; g.fill();
      }
      g.beginPath(); g.moveTo(90, 150); g.quadraticCurveTo(500, 196, 910, 150); g.lineTo(910, 250); g.quadraticCurveTo(500, 296, 90, 250); g.closePath(); fs(g, "#f2c94e", 6);
      g.strokeStyle = O; g.lineWidth = 3;
      for (let k = 0; k <= 40; k++) { const t = k / 40, x = lerp(90, 910, t), y = 150 + 46 * 4 * t * (1 - t) * 0.5 + 0 * t, L = k % 5 ? 14 : 28; g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x, y + 4 + L); g.stroke(); }
      g.fillStyle = O; g.font = `600 22px ${FONT}`; g.textAlign = "center";
      for (let k = 1; k < 8; k++) { const t = k / 8, x = lerp(90, 910, t), y = 150 + 46 * 4 * t * (1 - t) * 0.5; g.fillText(String(k), x, y + 56); }
      words(g, "START", 500, 232, 300, 54);
    });
  }
  // the bedside lamp: a turned brass base, a linen shade with a scalloped trim (lit: a soft warm pool inside)
  function lamp() {
    return bake(460, 780, (g) => {
      g.translate(20, 20);
      ell(g, 210, 748, 130, 12); g.fillStyle = "rgba(90,60,40,.18)"; g.fill();
      ell(g, 210, 724, 120, 26); fs(g, BRASSD, 6); rr(g, 100, 690, 220, 36, 16); fs(g, BRASS, 6);
      g.beginPath(); g.moveTo(186, 690); g.bezierCurveTo(150, 600, 270, 560, 230, 470); g.lineTo(190, 470); g.bezierCurveTo(150, 560, 270, 600, 234, 690); g.closePath(); fs(g, BRASS, 6);
      ell(g, 210, 420, 70, 64); fs(g, BRASSL, 6); g.fillStyle = "rgba(255,255,255,.45)"; ell(g, 180, 400, 16, 30, 0.3); g.fill();
      rr(g, 196, 280, 28, 110, 8); fs(g, BRASSD, 5);
      g.beginPath(); g.moveTo(90, 40); g.lineTo(330, 40); g.lineTo(400, 300); g.lineTo(20, 300); g.closePath(); fs(g, "#f3e7cc", 6);
      g.fillStyle = "rgba(255,226,150,.35)"; g.beginPath(); g.moveTo(130, 70); g.lineTo(290, 70); g.lineTo(340, 280); g.lineTo(80, 280); g.closePath(); g.fill();
      g.strokeStyle = "#e0cfa8"; g.lineWidth = 3; for (let k = 1; k < 6; k++) { g.beginPath(); g.moveTo(90 + k * 40, 42); g.lineTo(20 + k * 63, 298); g.stroke(); }
      g.beginPath(); for (let k = 0; k <= 12; k++) { const x = 20 + k * 31.7; g.arc(x + 15.8, 300, 15.8, Math.PI, 0, true); } g.fillStyle = "#c98478"; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke();
      rr(g, 84, 30, 252, 18, 8); fs(g, "#c98478", 5);
    });
  }
  // a little alarm clock (the real time on its face, drawn live), two bells and a handle on top
  function clockArt() {
    return bake(300, 330, (g) => {
      ell(g, 150, 320, 110, 9); g.fillStyle = "rgba(90,60,40,.18)"; g.fill();
      for (const x of [70, 230]) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x + (x < 150 ? -20 : 20), 324); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 5; g.stroke(); }
      for (const x of [62, 238]) { g.beginPath(); g.arc(x, 74, 46, Math.PI * 1.05, Math.PI * 1.95); g.closePath(); fs(g, BRASS, 6); }
      g.beginPath(); g.moveTo(110, 40); g.quadraticCurveTo(150, 0, 190, 40); g.strokeStyle = O; g.lineWidth = 10; g.stroke(); g.strokeStyle = BRASSD; g.lineWidth = 5; g.stroke();
      circ(g, 150, 186, 132); fs(g, "#8fb8d8", 7); circ(g, 150, 186, 110); fs(g, CREAM, 4);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; circ(g, 150 + Math.cos(a) * 92, 186 + Math.sin(a) * 92, k % 3 ? 4 : 7.5); g.fillStyle = k % 3 ? "#9a6e50" : O; g.fill(); }
    });
  }
  // a little potted plant (a jade) in a terracotta pot
  function pot() {
    return bake(300, 270, (g) => {
      g.translate(40, 10);
      ell(g, 110, 252, 76, 8); g.fillStyle = "rgba(90,60,40,.18)"; g.fill();
      for (let k = 0; k < 9; k++) { const a = -Math.PI / 2 + (k - 4) * 0.36, r = 70 + (k % 3) * 16, x = 110 + Math.cos(a) * r * 0.9, y = 140 + Math.sin(a) * r * 0.9; g.beginPath(); g.moveTo(110, 150); g.lineTo(x, y); g.strokeStyle = "#6e7a45"; g.lineWidth = 6; g.stroke(); ell(g, x, y, 22, 14, a); fs(g, k % 2 ? "#7d9a5a" : "#97b872", 4); }
      g.beginPath(); g.moveTo(40, 150); g.lineTo(180, 150); g.lineTo(162, 250); g.lineTo(58, 250); g.closePath(); fs(g, "#b06a4c", 6); rr(g, 30, 138, 160, 28, 8); fs(g, "#c97e5e", 5);
    });
  }
  // a pillow: soft linen, a piped edge, a quilted button in the middle (v1 slightly fatter, turned)
  function pillow(v) {
    const W0 = 900, H0 = 420;
    // (prop audit) puffed pointed corners with tassels, a print in the quilt's own colours (little flowers, or polka
    // dots), soft creases in a second tone, a piped seam, a tufted button
    const q = PK.opt.sheets || {}, accent = q.a || "#c98478", second = q.b || "#7d8f55", base = v ? "#f5ecd6" : "#f3e7d0", fold = "#e3d3b2", foldD = "#d4c09a";
    return bake(W0, H0, (g) => {
      ell(g, W0 / 2, H0 - 14, W0 * 0.43, 14); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      const C = [[96, 80], [804, 80], [820, 380], [80, 380]];
      // the corner tassels, behind the pillow (each a knot and a fringed fan pointing out from its corner)
      const AD = A.shade(accent, -0.2);
      for (let k = 0; k < 4; k++) {
        const [x, y] = C[k], dx = k === 0 || k === 3 ? -1 : 1, dy = k < 2 ? -0.7 : 0.2, n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n, px = -uy, py = ux;
        const kx = x + ux * 20, ky = y + uy * 20, L = k < 2 ? 46 : 36, tx = kx + ux * L, ty = ky + uy * L;
        g.beginPath(); g.moveTo(kx + px * 8, ky + py * 8); g.lineTo(tx + px * 22, ty + py * 22); g.quadraticCurveTo(tx + ux * 12, ty + uy * 12, tx - px * 22, ty - py * 22); g.lineTo(kx - px * 8, ky - py * 8); g.closePath(); fs(g, accent, 5);
        g.strokeStyle = AD; g.lineWidth = 3.4; for (const f of [-0.5, 0, 0.5]) { g.beginPath(); g.moveTo(kx + ux * 14 + px * f * 10, ky + uy * 14 + py * f * 10); g.lineTo(tx + px * f * 30, ty + py * f * 30); g.stroke(); }
        circ(g, kx, ky, 14); fs(g, AD, 5);
      }
      const p = () => { const [a, b, c, d] = C; g.beginPath(); g.moveTo(a[0], a[1]); g.bezierCurveTo(300, 30, 600, 30, b[0], b[1]); g.bezierCurveTo(892, 170, 896, 290, c[0], c[1]); g.bezierCurveTo(600, 418, 300, 418, d[0], d[1]); g.bezierCurveTo(4, 290, 8, 170, a[0], a[1]); g.closePath(); };
      p(); g.fillStyle = base; g.fill();
      g.save(); p(); g.clip();
      // the print
      if (v) { g.fillStyle = A.shade(second, 0.35); for (let y = 70, r = 0; y < H0; y += 58, r++) for (let x = r % 2 ? 50 : 22; x < W0; x += 56) { circ(g, x, y, 11); g.fill(); } }
      else for (let y = 74, r = 0; y < H0; y += 74, r++) for (let x = r % 2 ? 86 : 40; x < W0; x += 92) {
        g.fillStyle = A.shade(accent, 0.3); for (let pp = 0; pp < 5; pp++) { const a = pp * 1.2566 + r; ell(g, x + Math.cos(a) * 9, y + Math.sin(a) * 9, 8, 6, a); g.fill(); }
        circ(g, x, y, 5); g.fillStyle = "#e6b860"; g.fill();
        g.fillStyle = A.shade(second, 0.25); ell(g, x + 18, y + 14, 9, 4, 0.6); g.fill();
      }
      // soft folds: the lower side in shade, and creases pulled in to the button
      g.fillStyle = fold; g.beginPath(); g.moveTo(0, 330); g.bezierCurveTo(200, 300, 330, 350, 450, 320); g.bezierCurveTo(570, 350, 700, 300, W0, 330); g.lineTo(W0, H0); g.lineTo(0, H0); g.fill();
      for (const [x0, y0] of [[300, 150], [600, 150], [300, 290], [600, 290], [330, 220], [570, 220]]) {
        g.fillStyle = foldD; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo((x0 + 450) / 2, (y0 + 220) / 2 - 10, 450, 220); g.quadraticCurveTo((x0 + 450) / 2, (y0 + 220) / 2 + 12, x0 + (x0 < 450 ? 10 : -10), y0 + (y0 < 220 ? 12 : y0 > 220 ? -12 : 10)); g.closePath(); g.fill();
      }
      g.fillStyle = fold; ell(g, W0 / 2, 220, 46, 34); g.fill();
      // the piped seam: a cord just inside the edge (its inner side a darker line)
      p(); g.strokeStyle = A.shade(accent, -0.2); g.lineWidth = 40; g.stroke(); p(); g.strokeStyle = accent; g.lineWidth = 30; g.stroke();
      g.restore();
      p(); g.strokeStyle = O; g.lineWidth = 7; g.stroke();
      // the tufted button: a rim, a dish, four holes
      circ(g, W0 / 2, 220, 24); fs(g, accent, 5); circ(g, W0 / 2, 220, 15); g.fillStyle = A.shade(accent, -0.14); g.fill();
      for (const [x, y] of [[-5, -5], [5, -5], [-5, 5], [5, 5]]) { circ(g, W0 / 2 + x, 220 + y, 3); g.fillStyle = A.shade(accent, -0.45); g.fill(); }
    });
  }
  // a quilt roll: a soft ridge of the quilt rucked up, in its own print (v1 longer and lower)
  function roll(v) {
    const W0 = v ? 900 : 700, H0 = v ? 190 : 230, t = TEX.quilt;
    return bake(W0, H0, (g) => {
      const p = () => { g.beginPath(); g.moveTo(10, H0 - 6); g.bezierCurveTo(W0 * 0.12, H0 * 0.1, W0 * 0.38, 6, W0 * 0.55, 18); g.bezierCurveTo(W0 * 0.75, 30, W0 * 0.9, H0 * 0.3, W0 - 10, H0 - 6); g.closePath(); };
      p(); if (t) { g.save(); g.clip(); g.save(); g.scale(0.5, 0.5); g.fillStyle = g.createPattern(t.mips[0], "repeat"); g.fillRect(0, 0, W0 * 2, H0 * 2); g.restore(); g.fillStyle = "rgba(90,60,40,.12)"; g.fillRect(0, H0 * 0.6, W0, H0); g.restore(); } else { g.fillStyle = LINEN; g.fill(); }
      p(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.beginPath(); g.moveTo(W0 * 0.2, H0 * 0.5); g.bezierCurveTo(W0 * 0.35, H0 * 0.2, W0 * 0.55, H0 * 0.22, W0 * 0.7, H0 * 0.42); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 8; g.stroke();
    });
  }
  // popcorn (or the bowl's own snack) spilled on the quilt
  function spill(v) {
    const id = (PK.opt.bedsnack && PK.opt.bedsnack.id) || "popcorn";
    return bake(200, 140, (g) => {
      ell(g, 100, 132, 70, 7); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      if (id === "berries") { const b = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.2, y + r * 0.2, x - r, y - r * 0.9, x, y - r * 0.6); g.bezierCurveTo(x + r, y - r * 0.9, x + r * 1.2, y + r * 0.2, x, y + r); g.closePath(); fs(g, "#c4574f", 4); ell(g, x, y - r * 0.7, r * 0.6, r * 0.25); fs(g, "#7d9a5a", 3); }; b(70 + v * 20, 90, 34); if (v) b(140, 100, 24); return; }
      if (id === "cookies") {   // a thick choc chip cookie seen from 3/4 above (as the house props' cookie), crumbs by it
        const ck = (x, y, rx, ry) => {
          ell(g, x, y + ry * 0.32, rx, ry); fs(g, "#b57a42", 4.4); ell(g, x, y, rx, ry); fs(g, "#d9a45e", 4.4);
          g.beginPath(); g.ellipse(x, y, rx * 0.84, ry * 0.76, 0, Math.PI * 1.05, Math.PI * 1.7); g.strokeStyle = "#e9c084"; g.lineWidth = 5; g.stroke();
          for (const [dx, dy, s] of [[-0.42, -0.2, 1], [0.18, -0.34, 0.85], [0.4, 0.18, 1], [-0.1, 0.32, 0.9], [-0.02, -0.02, 0.7]]) {
            const cx = x + dx * rx, cy = y + dy * ry, q = rx * 0.13 * s;
            g.beginPath(); g.moveTo(cx - q, cy + q * 0.5); g.lineTo(cx - q * 0.4, cy - q * 0.8); g.lineTo(cx + q, cy - q * 0.3); g.lineTo(cx + q * 0.6, cy + q * 0.8); g.closePath(); g.fillStyle = "#5e3e2a"; g.fill();
            circ(g, cx - q * 0.2, cy - q * 0.2, q * 0.32); g.fillStyle = "#86593c"; g.fill();
          }
        };
        if (v === 2) { ck(62, 98, 40, 22); ck(134, 84, 36, 20); } else ck(92, 86, 50, 28);
        for (const [x, y, r] of [[150, 118, 5], [164, 110, 3.6], [36, 120, 4], [v === 2 ? 104 : 160, v === 2 ? 122 : 124, 3]]) { ell(g, x, y, r * 1.3, r); fs(g, "#d9a45e", 2.4); }
        return;
      }
      if (id === "crackers") { for (let k = 0; k <= v; k++) { const x = 70 + k * 50, y = 96 - k * 8; g.beginPath(); g.ellipse(x, y, 34, 18, 0, 0, Math.PI * 2); g.moveTo(x + 30, y); g.lineTo(x + 52, y - 16); g.lineTo(x + 52, y + 16); g.closePath(); fs(g, "#e0a858", 4); circ(g, x - 16, y - 4, 3.4); g.fillStyle = O; g.fill(); } return; }
      if (id === "candy") { for (let k = 0; k <= v; k++) { const x = 80 + k * 46, y = 96 - k * 10, c = ["#e5747f", "#8fb8d8", "#97b872"][(k + v) % 3]; g.beginPath(); g.moveTo(x - 46, y - 16); g.lineTo(x - 24, y); g.lineTo(x - 46, y + 16); g.closePath(); g.moveTo(x + 46, y - 16); g.lineTo(x + 24, y); g.lineTo(x + 46, y + 16); g.closePath(); fs(g, c, 3); ell(g, x, y, 26, 18); fs(g, c, 4); g.fillStyle = "rgba(255,255,255,.5)"; ell(g, x - 8, y - 6, 8, 4); g.fill(); } return; }
      // popcorn: knobbly puffed kernels, each a cluster of lumpy cream lobes round a butter-yellow middle that shows in
      // the creases between them (a lobe's own shade on its lower right), a little brown hull bit stuck on
      // (prop audit: they read as fried eggs) a butter-yellow kernel base at the bottom, a brown hull flake on it,
      // knobbly cream lobes puffed out above (each shaded on its lower right), butter flecks in the creases
      const LOBES = [[-0.62, 0.02, 0.4, 0.36], [-0.4, -0.44, 0.42, 0.38], [0.06, -0.68, 0.44, 0.38], [0.52, -0.4, 0.4, 0.38], [0.64, 0.08, 0.36, 0.34], [-0.04, -0.14, 0.46, 0.42], [-0.3, 0.24, 0.36, 0.32], [0.3, 0.2, 0.38, 0.32]];
      const kern = (x, y, r, rot, hull) => {
        g.save(); g.translate(x, y); g.rotate(rot * 0.35);
        const base = () => ell(g, 0, r * 0.5, r * 0.5, r * 0.32);
        base(); g.strokeStyle = O; g.lineWidth = 9; g.stroke();
        for (const l of LOBES) { ell(g, l[0] * r, l[1] * r, l[2] * r, l[3] * r); g.stroke(); }
        base(); g.fillStyle = "#f2c860"; g.fill();
        g.save(); base(); g.clip(); ell(g, 0, r * 0.74, r * 0.5, r * 0.2); g.fillStyle = "#e0a83e"; g.fill(); g.restore();
        for (const l of LOBES) {
          const a = l[2] * r, b = l[3] * r;
          g.save(); ell(g, l[0] * r, l[1] * r, a, b); g.clip(); g.fillStyle = "#e6d2a6"; g.fill();
          ell(g, l[0] * r - a * 0.18, l[1] * r - b * 0.2, a * 0.9, b * 0.84); g.fillStyle = CREAM; g.fill(); g.restore();
        }
        g.fillStyle = "#f2c860"; for (const [fx, fy, fr] of [[-0.22, -0.34, 0.07], [0.32, -0.12, 0.06], [-0.46, 0.14, 0.055]]) { ell(g, fx * r, fy * r, fr * r * 1.5, fr * r); g.fill(); }
        if (hull) { const hx = hull * r * 0.32, hy = r * 0.62; g.beginPath(); g.moveTo(hx - r * 0.22, hy); g.quadraticCurveTo(hx, hy - r * 0.3, hx + r * 0.24, hy - r * 0.04); g.quadraticCurveTo(hx, hy + r * 0.16, hx - r * 0.22, hy); g.closePath(); fs(g, "#a8743f", 3.4); }
        g.restore();
      };
      const speck = (x, y, s, col) => { ell(g, x, y, s * 1.3, s); fs(g, col, 2.6); };
      if (v === 0) { kern(96, 86, 46, 0.2, 1); speck(158, 118, 5, CREAM); speck(40, 120, 4, "#f2c860"); }
      else if (v === 1) { kern(64, 88, 38, -0.3, -1); kern(140, 96, 30, 0.9, 1); speck(104, 124, 4.5, CREAM); }
      else { kern(58, 96, 32, 0.5, 1); kern(140, 100, 30, -0.6, 0); kern(100, 58, 28, 1.6, -1); speck(176, 124, 4, CREAM); speck(24, 124, 3.6, "#f2c860"); }
    });
  }
  // an open picture book lying on the quilt
  function openBook() {
    return bake(700, 300, (g) => {
      ell(g, 350, 290, 320, 12); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      g.beginPath(); g.moveTo(20, 230); g.lineTo(110, 60); g.lineTo(350, 90); g.lineTo(590, 60); g.lineTo(680, 230); g.lineTo(350, 270); g.closePath(); fs(g, "#7d8f55", 7);
      g.beginPath(); g.moveTo(40, 220); g.lineTo(122, 70); g.quadraticCurveTo(250, 64, 350, 96); g.lineTo(350, 254); g.quadraticCurveTo(220, 228, 40, 220); g.closePath(); fs(g, PAPER, 5);
      g.beginPath(); g.moveTo(660, 220); g.lineTo(578, 70); g.quadraticCurveTo(450, 64, 350, 96); g.lineTo(350, 254); g.quadraticCurveTo(480, 228, 660, 220); g.closePath(); fs(g, PAPER, 5);
      g.fillStyle = "#cfe3e6"; g.beginPath(); g.moveTo(130, 100); g.lineTo(320, 118); g.lineTo(320, 190); g.lineTo(100, 180); g.closePath(); g.fill();
      g.fillStyle = "#a9c98a"; g.beginPath(); g.moveTo(100, 180); g.quadraticCurveTo(200, 130, 320, 160); g.lineTo(320, 190); g.closePath(); g.fill(); circ(g, 270, 130, 12); g.fillStyle = "#fff3d6"; g.fill();
      g.strokeStyle = "#d9cbaa"; g.lineWidth = 4; for (let k = 0; k < 5; k++) { g.beginPath(); g.moveTo(390, 110 + k * 24); g.lineTo(600, 100 + k * 26); g.stroke(); }
      circ(g, 520, 210, 18); g.fillStyle = "#c98478"; g.fill();
    });
  }
  // a bedpost: a turned walnut post with a ball finial (the hat pick hangs on it: bakePicks adds it)
  function postArt(withHat) {
    const im = withHat ? PK.img.hat && cropped(PK.img.hat, 4) : null;
    // (prop audit) a turned post (vase turnings, beads, a square plinth) in three walnut tones, a knitted scarf
    // hung over a peg, and a bigger hat on the ball finial
    const W0 = 460, H0 = 820, cx = 230, hw = im ? 440 : 0, hh = im ? hw * im.height / im.width : 0, top = 60 + hh * 0.7;
    const k = 0.6, q = PK.opt.sheets || {}, SC = q.b || "#7d97b5", SCD = A.shade(SC, -0.2), SCL = A.shade(SC, 0.25);
    // the turned profile: [y, half width]
    const PR = [[236, 34], [250, 62], [272, 62], [286, 40], [330, 46], [390, 66], [450, 46], [482, 44], [492, 70], [514, 70], [524, 44], [H0 - 150, 48], [H0 - 132, 72], [H0 - 112, 72], [H0 - 100, 54], [H0 - 92, 54]];
    const side = (g, a, b) => { g.beginPath(); for (const [y, w] of PR) g.lineTo(cx + w * a, y); for (let i = PR.length - 1; i >= 0; i--) g.lineTo(cx + PR[i][1] * b, PR[i][0]); g.closePath(); };
    return bake(Math.round(W0 * k), Math.round((H0 + top) * k), (g) => {
      g.scale(k, k); g.translate(0, top);
      ell(g, cx, H0 - 8, 130, 14); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      // the plinth
      rr(g, cx - 82, H0 - 96, 164, 84, 10); fs(g, WALNUT[0], 7); g.fillStyle = WALNUT[2]; g.fillRect(cx - 72, H0 - 88, 26, 68); g.fillStyle = WALNUT[1]; g.fillRect(cx + 46, H0 - 88, 26, 68);
      rr(g, cx - 82, H0 - 96, 164, 84, 10); fs(g, null, 7); rr(g, cx - 92, H0 - 30, 184, 22, 8); fs(g, WALNUT[1], 6);
      // the turned post: its light and dark sides follow the turning
      side(g, -1, 1); g.fillStyle = WALNUT[0]; g.fill(); side(g, -0.86, -0.4); g.fillStyle = WALNUT[2]; g.fill(); side(g, 0.52, 0.94); g.fillStyle = WALNUT[1]; g.fill();
      g.strokeStyle = WALNUT[1]; g.lineWidth = 5; for (const y of [250, 272, 492, 514, H0 - 132, H0 - 112]) { const w = PR.find((p) => p[0] === y)[1]; g.beginPath(); g.moveTo(cx - w + 6, y); g.lineTo(cx + w - 6, y); g.stroke(); }
      side(g, -1, 1); fs(g, null, 7);
      // the ball finial
      ell(g, cx, 170, 84, 84); fs(g, WALNUT[0], 7);
      g.save(); ell(g, cx, 170, 84, 84); g.clip(); circ(g, cx + 26, 196, 82); g.fillStyle = WALNUT[1]; g.fill(); circ(g, cx - 18, 150, 70); g.fillStyle = WALNUT[0]; g.fill(); g.restore();
      ell(g, cx - 34, 130, 18, 26, 0.5); g.fillStyle = WALNUT[2]; g.fill();
      ell(g, cx, 170, 84, 84); fs(g, null, 7);
      // a peg, and the scarf hung over it (both ends down, fringed, knit marks)
      rr(g, cx + 40, 394, 72, 24, 10); fs(g, WALNUT[2], 6); circ(g, cx + 112, 406, 18); fs(g, WALNUT[0], 6);
      const tail = (x0, x1, y1, wv) => { g.beginPath(); g.moveTo(x0 - 36, 392); g.bezierCurveTo(x0 - 40, 480, x1 - 40 + wv, y1 - 120, x1 - 34, y1); g.lineTo(x1 + 34, y1); g.bezierCurveTo(x1 + 40 + wv, y1 - 120, x0 + 40, 480, x0 + 36, 392); g.closePath(); };
      for (const [x1, y1, wv] of [[cx + 150, 650, 10], [cx + 64, 610, -14]]) {
        tail(cx + 96, x1, y1, wv); fs(g, SC, 6);
        g.strokeStyle = SCD; g.lineWidth = 4.5; for (let y = 430; y < y1 - 20; y += 34) { const t = (y - 392) / (y1 - 392), x = lerp(cx + 96, x1, t * t) ; g.beginPath(); g.moveTo(x - 16, y - 8); g.lineTo(x, y + 4); g.lineTo(x + 16, y - 8); g.stroke(); }
        g.fillStyle = SCL; g.fillRect(x1 - 30, y1 - 22, 60, 9);
        for (let f = 0; f < 5; f++) { const x = x1 - 26 + f * 13; g.beginPath(); g.moveTo(x, y1); g.lineTo(x + (f - 2) * 2, y1 + 30); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = SC; g.lineWidth = 4.5; g.stroke(); }
      }
      ell(g, cx + 96, 394, 44, 20); fs(g, SC, 6); g.strokeStyle = SCD; g.lineWidth = 4; g.beginPath(); g.moveTo(cx + 64, 394); g.quadraticCurveTo(cx + 96, 406, cx + 128, 394); g.stroke();
      if (im) g.drawImage(im, cx - hw / 2, 120 - hh * 0.62, hw, hh);
    });
  }
  // the tube's end at the nightstand: the clear tube's open end, a coloured collar
  // (rings are drawn live, round you)
  function houseArt() {
    // the hamster's house made a big front you drive into: the doorway cut through to the inside (the bedding), so the
    // road runs in under it
    // (prop audit) Hamster Tubes' house shape (an arch on straight walls, a round vent at the top), built of wooden
    // boards in two tones with grain and a lighter top edge, a cream eave trim along the arch
    return bake(1200, 1000, (g) => {   // (res 1.6: under the 2000 px limit)
      const hs = () => { g.beginPath(); g.moveTo(40, 1000); g.lineTo(40, 600); g.arc(600, 600, 560, Math.PI, 0); g.lineTo(1160, 1000); g.closePath(); };
      hs(); g.fillStyle = "#dcbca0"; g.fill();
      g.save(); hs(); g.clip();
      for (let k = 0; k < 11; k++) { const y = 1000 - (k + 1) * 92; g.fillStyle = k % 2 ? "#d4b090" : "#dcbca0"; g.fillRect(0, y, 1200, 92); g.fillStyle = "#e8d0b4"; g.fillRect(0, y + 4, 1200, 10); g.fillStyle = "#b8916c"; g.fillRect(0, y + 84, 1200, 8);
        g.strokeStyle = "#c4a07c"; g.lineWidth = 5; for (let j = 0; j < 3; j++) { const x = ((k * 397 + j * 523) % 1100) + 40; g.beginPath(); g.moveTo(x, y + 36 + j * 12); g.bezierCurveTo(x + 60, y + 26 + j * 12, x + 120, y + 52 + j * 12, x + 190, y + 40 + j * 12); g.stroke(); } }
      g.beginPath(); g.arc(600, 600, 548, Math.PI, 0); g.strokeStyle = "#f5ecd6"; g.lineWidth = 34; g.stroke(); g.beginPath(); g.arc(600, 600, 530, Math.PI, 0); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
      g.restore();
      hs(); g.strokeStyle = O; g.lineWidth = 12; g.stroke();
      // the round vent at the top (Hamster Tubes' cream knob), a cream frame round a dark hole
      circ(g, 600, 200, 62); fs(g, "#f5ecd6", 10); circ(g, 600, 200, 34); fs(g, "#6a4630", 6);
      // a little round window with a cream frame and a rose curtain, on the left of the door
      circ(g, 175, 640, 78); fs(g, "#cfe8f2", 10); g.save(); circ(g, 175, 640, 78); g.clip(); g.fillStyle = "#e5a0a0"; g.beginPath(); g.moveTo(97, 562); g.quadraticCurveTo(150, 640, 110, 720); g.lineTo(97, 720); g.fill(); g.beginPath(); g.moveTo(253, 562); g.quadraticCurveTo(200, 640, 240, 720); g.lineTo(253, 720); g.fill(); g.restore();
      circ(g, 175, 640, 78); g.strokeStyle = O; g.lineWidth = 30; g.stroke(); g.strokeStyle = "#f5ecd6"; g.lineWidth = 18; g.stroke();
      g.beginPath(); g.moveTo(175, 562); g.lineTo(175, 718); g.moveTo(97, 640); g.lineTo(253, 640); g.strokeStyle = "#f5ecd6"; g.lineWidth = 10; g.stroke();
      // the doorway, big enough for the road, dark inside with the bedding showing
      g.beginPath(); g.moveTo(330, 1000); g.lineTo(330, 640); g.arc(600, 640, 270, Math.PI, 0); g.lineTo(870, 1000); g.closePath();
      g.save(); g.globalCompositeOperation = "destination-out"; g.fill(); g.restore();
      // the door's wooden frame: arch blocks in two oak tones with a keystone, the wall's thickness a dark reveal inside
      g.beginPath(); g.moveTo(330, 1000); g.lineTo(330, 640); g.arc(600, 640, 270, Math.PI, 0); g.lineTo(870, 1000); g.strokeStyle = WALNUT[1]; g.lineWidth = 44; g.stroke();
      g.beginPath(); g.moveTo(306, 1000); g.lineTo(306, 640); g.arc(600, 640, 294, Math.PI, 0); g.lineTo(894, 1000); g.strokeStyle = O; g.lineWidth = 72; g.stroke(); g.strokeStyle = OAK[0]; g.lineWidth = 56; g.stroke();
      for (let k = 0; k <= 8; k++) { const a = Math.PI + k * Math.PI / 8, a2 = a + Math.PI / 16; g.beginPath(); g.arc(600, 640, 294, a, Math.min(a2, Math.PI * 2)); g.strokeStyle = k === 4 ? OAK[1] : OAK[2]; g.lineWidth = k === 4 ? 40 : 30; if (k % 2 === 0) g.stroke(); }
      for (const x of [306, 894]) for (let y = 690; y < 1000; y += 80) { g.fillStyle = OAK[2]; g.fillRect(x - 22, y, 44, 34); }
      g.beginPath(); g.moveTo(330, 1000); g.lineTo(330, 640); g.arc(600, 640, 270, Math.PI, 0); g.lineTo(870, 1000); g.strokeStyle = O; g.lineWidth = 10; g.stroke();
      // a thimble flowerpot by the door: a silver thimble upside down, two tulips and pointed leaves in it
      { const tx = 205, ty = 990;
        for (const [sx, h, col] of [[-26, 150, "#e5747f"], [24, 120, "#f2c94e"]]) { g.strokeStyle = O; g.lineWidth = 16; g.beginPath(); g.moveTo(tx + sx * 0.4, ty - 80); g.lineTo(tx + sx, ty - 80 - h); g.stroke(); g.strokeStyle = "#6e9a52"; g.lineWidth = 8; g.stroke();
          const fx = tx + sx, fy = ty - 80 - h; g.beginPath(); g.moveTo(fx - 26, fy - 30); g.lineTo(fx - 13, fy - 12); g.lineTo(fx, fy - 36); g.lineTo(fx + 13, fy - 12); g.lineTo(fx + 26, fy - 30); g.quadraticCurveTo(fx + 30, fy + 22, fx, fy + 22); g.quadraticCurveTo(fx - 30, fy + 22, fx - 26, fy - 30); g.closePath(); fs(g, col, 7);
          g.fillStyle = A.shade(col, -0.18); g.beginPath(); g.moveTo(fx + 4, fy - 8); g.lineTo(fx + 13, fy - 12); g.lineTo(fx + 24, fy - 26); g.quadraticCurveTo(fx + 26, fy + 14, fx + 4, fy + 18); g.closePath(); g.fill(); }
        for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(tx, ty - 84); g.quadraticCurveTo(tx + sd * 70, ty - 120, tx + sd * 78, ty - 170); g.quadraticCurveTo(tx + sd * 30, ty - 130, tx, ty - 84); g.closePath(); fs(g, sd < 0 ? "#7d9a5a" : "#97b872", 6); }
        g.beginPath(); g.moveTo(tx - 74, ty - 96); g.lineTo(tx + 74, ty - 96); g.lineTo(tx + 60, ty); g.lineTo(tx - 60, ty); g.closePath(); fs(g, "#d9d4cc", 8);
        g.save(); g.clip(); g.fillStyle = "#b9b2a8"; for (let y = ty - 66; y < ty; y += 22) for (let x = tx - 66 + ((y / 22) % 2 ? 11 : 0); x < tx + 70; x += 22) { circ(g, x, y, 5); g.fill(); } g.fillStyle = "#ebe7e0"; g.fillRect(tx - 56, ty - 92, 18, 92); g.restore();
        rr(g, tx - 82, ty - 112, 164, 26, 10); fs(g, "#cfc8bc", 7); }
      // the name on a little plank sign hung beside the door, low enough to read under the race's top bar
      { const nm = (PK.opt.hamster && PK.opt.hamster.name) || "Crumbs";
        // (hung by two little brass chains from a bracket on the house wall, clear of the doorway's trim)
        rr(g, 940, 440, 236, 26, 10); fs(g, WALNUT[2], 7); rr(g, 1150, 420, 26, 70, 8); fs(g, WALNUT[0], 6);
        for (const x of [965, 1115]) for (let y = 470; y < 524; y += 16) { const on = ((y - 470) / 16) % 2 === 0; ell(g, x, y + 8, on ? 7 : 3.5, 10); g.strokeStyle = O; g.lineWidth = 8; g.stroke(); g.strokeStyle = BRASS; g.lineWidth = 3.6; g.stroke(); }
        rr(g, 905, 520, 270, 150, 26); fs(g, "#f5ecd6", 10); rr(g, 922, 537, 236, 116, 16); g.strokeStyle = "rgba(122,78,50,.35)"; g.lineWidth = 5; g.stroke();
        words(g, nm + (nm.endsWith("s") ? "'" : "'s"), 1040, 595, 215, 84, O); }
    }, 1.6);
  }
  function tubeMouth() {   // where the tube leaves the back of the house: a round hole in the wooden back wall
    // (prop audit) wide planks in two tones with grain, knots and nail heads; the wall's thickness a dark reveal round
    // the hole; a chunky red collar with ridges and brass screws; sunflower seeds and sawdust spilled at its foot
    return bake(1200, 1000, (g) => {
      const PL = ["#c9a07a", "#bd936c"], ph = 125;
      for (let k = 0; k < 8; k++) {
        const y = k * ph; g.fillStyle = PL[k % 2]; g.fillRect(0, y, 1200, ph); g.fillStyle = "#d9b690"; g.fillRect(0, y + 4, 1200, 12); g.fillStyle = "#9e7550"; g.fillRect(0, y + ph - 8, 1200, 8);
        g.strokeStyle = "#ad8460"; g.lineWidth = 6;
        for (let j = 0; j < 4; j++) { const x = ((k * 331 + j * 467) % 1150) - 60, yy = y + 34 + ((k + j) % 3) * 24; g.beginPath(); g.moveTo(x, yy); g.bezierCurveTo(x + 90, yy - 14, x + 180, yy + 16, x + 300, yy); g.stroke(); }
        const kx = (k * 523 + 170) % 1100 + 50; ell(g, kx, y + 62, 22, 12); g.fillStyle = "#a07650"; g.fill(); ell(g, kx, y + 62, 9, 5); g.fillStyle = "#86603e"; g.fill();
        for (const nx of [40, 1160]) { circ(g, nx, y + 30, 8); g.fillStyle = "#8a6a4a"; g.fill(); circ(g, nx - 2, y + 28, 3.5); g.fillStyle = "#b89a78"; g.fill(); }
      }
      g.globalCompositeOperation = "destination-out"; circ(g, 600, 560, 420); g.fill(); g.globalCompositeOperation = "source-over";
      // the reveal: the wall's cut edge, dark, just inside the collar
      circ(g, 600, 560, 384); g.strokeStyle = "#6a4630"; g.lineWidth = 30; g.stroke();
      g.beginPath(); g.arc(600, 560, 384, Math.PI * 1.1, Math.PI * 1.6); g.strokeStyle = "#86603e"; g.lineWidth = 30; g.stroke();
      // the collar: three reds (a light upper left, a shaded lower right), ridges, brass screws
      circ(g, 600, 560, 422); g.strokeStyle = O; g.lineWidth = 70; g.stroke(); g.strokeStyle = "#e5747f"; g.lineWidth = 56; g.stroke();
      g.beginPath(); g.arc(600, 560, 432, Math.PI * 1.05, Math.PI * 1.7); g.strokeStyle = "#f29aa2"; g.lineWidth = 18; g.stroke();
      g.beginPath(); g.arc(600, 560, 410, Math.PI * 0.05, Math.PI * 0.75); g.strokeStyle = "#c95f6c"; g.lineWidth = 22; g.stroke();
      g.strokeStyle = "#c95f6c"; g.lineWidth = 6; for (let k = 0; k < 36; k++) { const a = k * Math.PI / 18; if (k % 6 === 3) continue; g.beginPath(); g.moveTo(600 + Math.cos(a) * 400, 560 + Math.sin(a) * 400); g.lineTo(600 + Math.cos(a) * 444, 560 + Math.sin(a) * 444); g.stroke(); }
      for (let k = 0; k < 6; k++) { const a = (k * 6 + 3) * Math.PI / 18, x = 600 + Math.cos(a) * 422, y = 560 + Math.sin(a) * 422; if (y > 980) continue; circ(g, x, y, 17); fs(g, BRASS, 6); g.beginPath(); g.moveTo(x - 9 * Math.cos(a + 0.8), y - 9 * Math.sin(a + 0.8)); g.lineTo(x + 9 * Math.cos(a + 0.8), y + 9 * Math.sin(a + 0.8)); g.strokeStyle = BRASSD; g.lineWidth = 5; g.stroke(); }
      circ(g, 600, 560, 384 - 15); g.strokeStyle = O; g.lineWidth = 8; g.stroke();
      // seeds and sawdust at the foot of the wall, either side of the collar
      const seed = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(s, s); g.beginPath(); g.moveTo(0, -30); g.bezierCurveTo(18, -22, 20, 12, 0, 30); g.bezierCurveTo(-20, 12, -18, -22, 0, -30); g.closePath(); fs(g, "#5e5048", 7 / s);
        g.strokeStyle = "#efe4cc"; g.lineWidth = 4; g.beginPath(); g.moveTo(-8, -16); g.quadraticCurveTo(-11, 4, -6, 22); g.moveTo(8, -16); g.quadraticCurveTo(11, 4, 6, 22); g.stroke(); g.restore(); };
      for (const [x, y, a, s] of [[118, 968, 1.2, 1], [176, 978, 1.9, 0.9], [146, 944, 0.4, 0.85], [1060, 970, -1.1, 1], [1112, 962, 2.6, 0.85]]) seed(x, y, a, s);
      for (const [x, y, r] of [[80, 984, 6], [214, 986, 5], [1020, 986, 6], [1150, 988, 5], [240, 970, 4]]) { ell(g, x, y, r * 1.6, r); fs(g, "#e8cfa4", 3); }
    }, 1);
  }

  // the sock lying by the bed, in their Sock pick's colours and pattern (as My Room has it) but drawn here with no face
  // (objects never have one): a ribbed cuff, a heel and a toe cap in the trim colour, a darned patch on the leg
  function sockArt() {
    const o = PK.opt.sock || { c: "#8fb8d8", t: "#efe4cc" }, C = o.c, T = o.t, CD = A.shade(C, -0.16), CL = A.shade(C, 0.24), TD = A.shade(T, -0.2), PAT = o.m === "heart" ? T : CREAM;
    return bake(170, 200, (g) => {
      ell(g, 98, 193, 66, 6); g.fillStyle = "rgba(90,60,40,.16)"; g.fill();
      const body = () => { g.beginPath(); g.moveTo(36, 40); g.lineTo(36, 150); g.bezierCurveTo(36, 176, 54, 190, 78, 190); g.lineTo(132, 190); g.bezierCurveTo(156, 190, 166, 176, 164, 160); g.bezierCurveTo(162, 142, 150, 132, 130, 128); g.bezierCurveTo(112, 124, 104, 114, 104, 98); g.lineTo(104, 40); g.closePath(); };
      body(); g.fillStyle = C; g.fill();
      g.save(); body(); g.clip();
      g.fillStyle = CL; g.fillRect(36, 40, 13, 118); g.fillStyle = CD; g.fillRect(36, 180, 140, 12); g.fillRect(92, 40, 12, 70);
      // the pattern on the foot
      const heart = (x, y, r) => { g.beginPath(); g.moveTo(x, y + r); g.bezierCurveTo(x - r * 1.6, y - r * 0.1, x - r * 0.9, y - r * 1.5, x, y - r * 0.5); g.bezierCurveTo(x + r * 0.9, y - r * 1.5, x + r * 1.6, y - r * 0.1, x, y + r); g.closePath(); g.fill(); };
      g.fillStyle = PAT; g.strokeStyle = PAT;
      if (o.m === "heart") { heart(74, 150, 9); heart(112, 168, 8); }
      else if (o.m === "dots") { g.lineWidth = 6; for (const y of [138, 160]) { g.beginPath(); for (let x = 30; x < 150; x += 14) g.lineTo(x, y + ((x / 14) % 2 ? 7 : -7)); g.stroke(); } }
      else if (o.m === "star") { for (const [x, y, r] of [[72, 146, 10], [110, 168, 9], [134, 150, 7]]) { A.star(g, x, y, r, r * 0.46); g.fill(); } }
      // the heel and the toe cap, in the trim colour
      g.fillStyle = T; g.beginPath(); g.moveTo(30, 146); g.bezierCurveTo(52, 146, 70, 162, 72, 196); g.lineTo(30, 196); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(140, 124); g.bezierCurveTo(128, 146, 128, 172, 138, 196); g.lineTo(172, 196); g.lineTo(172, 124); g.closePath(); g.fill();
      g.strokeStyle = TD; g.lineWidth = 3.4; g.beginPath(); g.moveTo(30, 146); g.bezierCurveTo(52, 146, 70, 162, 72, 196); g.moveTo(140, 124); g.bezierCurveTo(128, 146, 128, 172, 138, 196); g.stroke();
      g.restore();
      // a darned patch on the leg: a soft square in the trim colour, criss-cross darning and a running stitch
      rr(g, 54, 84, 32, 30, 6); g.fillStyle = T; g.fill();
      g.strokeStyle = TD; g.lineWidth = 3; g.beginPath(); for (let k = 0; k < 4; k++) { g.moveTo(60 + k * 7, 89); g.lineTo(60 + k * 7, 109); g.moveTo(59, 90 + k * 6); g.lineTo(81, 90 + k * 6); } g.stroke();
      g.setLineDash([5, 5]); rr(g, 50, 80, 40, 38, 8); g.strokeStyle = CD; g.lineWidth = 3; g.stroke(); g.setLineDash([]);
      body(); fs(g, null, 5);
      // the ribbed cuff, a touch wider than the leg, folded over
      rr(g, 30, 14, 80, 36, 8); g.fillStyle = T; g.fill();
      g.fillStyle = A.shade(T, 0.3); g.fillRect(34, 18, 72, 6); g.fillStyle = TD; g.fillRect(34, 40, 72, 6);
      g.strokeStyle = TD; g.lineWidth = 3.4; for (let x = 42; x < 106; x += 10) { g.beginPath(); g.moveTo(x, 22); g.lineTo(x, 42); g.stroke(); }
      rr(g, 30, 14, 80, 36, 8); fs(g, null, 5);
    });
  }

  // ======================================================================================================
  // 8. THE PICKS' OWN PICTURES (the hat, the stuffy, the corner, the snack, the bowl, the sock, the hamster, the house)
  // ======================================================================================================
  const PICKED = {};
  function bakePicks(SP) {
    const M = A.mips, I = PK.img;
    if (I.quilt && !PICKED.quilt) { quiltTex(); PICKED.quilt = 1; SP.rmroll0 = M(roll(0)); SP.rmroll1 = M(roll(1)); setColours(); for (let v = 0; v < 2; v++) SP["rmpillow" + v] = M(pillow(v)); }
    if (I.wall && !PICKED.wall) { wallTex(); PICKED.wall = 1; }
    if (I.rug && !PICKED.rug) { rugTex(); PICKED.rug = 1; }
    if (PK.opt.floor && !PICKED.floor) { floorTex(false); floorTex(true); PICKED.floor = 1; }
    if (I.dried && !PK.driedC) { PK.driedC = cropped(I.dried, 2); sky = null; }
    const one = (name, key, ww) => { if (I[name] && !PICKED[key]) { SP[key] = M(cropped(I[name], 4)); PICKED[key] = 1; if (ww) WW[key] = ww; } };
    one("stuffy", "rmstuffy"); one("snack", "rmsnack"); one("bowl", "rmbowl"); if (!PICKED.sock) { SP.rmsock = M(sockArt()); PICKED.sock = 1; } one("hamster", "rmhamster");
    if (I.hat && !PICKED.hat) { SP.rmhatpost = M(postArt(true)); PICKED.hat = 1; }
    if (!PICKED.house) { SP.rmhouse = M(houseArt()); PICKED.house = 1; }   // (again, for the hamster's own name)
    if (I.corner && !PICKED.corner) {   // the gate: the corner pick either side; a pair (the boots) is split, one each side
      const c = cropped(I.corner, 4), id = PK.opt.corner && PK.opt.corner.id;
      if (id === "boots" && I.cornerA && I.cornerB) { SP.rmgateL = M(cropped(I.cornerA, 4)); SP.rmgateR = M(cropped(I.cornerB, 4)); }
      else if (id === "boots") { const half = splitPair(c); SP.rmgateL = M(half[0]); SP.rmgateR = M(half[1]); }
      else { SP.rmgateL = M(c); SP.rmgateR = M(flipped(c)); }
      PICKED.corner = 1;
    }
  }
  function flipped(c) { const o = A.mk(c.width, c.height), g = o.getContext("2d"); g.translate(c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, 0); return o; }
  // a pair drawn side by side: cut at the clearest column near the middle (one boot each side)
  function splitPair(c) {
    const g = c.getContext("2d"), d = g.getImageData(0, 0, c.width, c.height).data; let best = c.width / 2, bn = 1e9;
    for (let x = Math.floor(c.width * 0.35); x < c.width * 0.65; x++) { let n = 0; for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 24) n++; if (n < bn) { bn = n; best = x; } }
    const a = A.mk(best + 2, c.height), b = A.mk(c.width - best + 2, c.height);
    a.getContext("2d").drawImage(c, 0, 0); b.getContext("2d").drawImage(c, -best + 2, 0);
    return [cropped(a, 4), cropped(b, 4)];
  }

  // ======================================================================================================
  // 9. WALLS ALONG THE ROAD: the room's walls (wainscot and wallpaper), the bed's side (the quilt hanging down over
  //    the walnut frame), the nightstand's side, the house's walls, the slipped quilt's drape. Each wall piece draws
  //    its stretch on to the next, from the floor (or from the road's height down) up to its top, the print laid on it
  // ======================================================================================================
  // texture-fill a quad: near column (xa, ya0 bottom, ya1 top) to far column (xb, yb0, yb1), the texture's along and
  // height (pieces) at the near column a0..a1, h0..h1; t: the texture (ppp)
  function wallFill(g, t, xa, ya0, ya1, xb, yb0, yb1, aa, ab, h0, h1) {
    if (!t || Math.abs(ya0 - ya1) < 0.5) return;
    const ov = xb > xa ? 0.5 : -0.5;   // a hair of overlap into the next column (no hairline seams)
    g.beginPath(); g.moveTo(xa - ov, ya0); g.lineTo(xb + ov, yb0); g.lineTo(xb + ov, yb1); g.lineTo(xa - ov, ya1); g.closePath();
    const sppv = Math.abs(ya0 - ya1) / Math.max(0.01, h1 - h0) * DPRn;
    let lv = 0; while (lv < t.mips.length - 1 && t.ppp / (1 << (lv + 1)) >= sppv * 0.9) lv++;
    if (t.ppp / (1 << lv) > sppv * 6) { g.fillStyle = t.avg; g.fill(); return; }
    const k = t.ppp / (1 << lv), dX = (ab - aa) * k;
    if (Math.abs(dX) < 1e-6) return;
    const a = (xb - xa) / dX, b = (yb0 - ya0) / dX, c = 0, d = (ya1 - ya0) / (-(h1 - h0) * k);
    const e = xa - a * aa * k - c * (-h0 * k), f = ya0 - b * aa * k - d * (-h0 * k);
    const s = BASE[0];
    g.save(); g.setTransform(a * s, b * s, c * s, d * s, e * s + BASE[1], f * s + BASE[2]); g.fillStyle = patOf(g, t, lv); g.fill(); g.restore();
  }
  // one stretch, from piece s (its p1) to piece n (its p1), at x half-widths out; in columns so the print stays true
  const CA = new Float64Array(6), CB = new Float64Array(6);   // a column: x, road y, scale, road height (units), along (pieces)
  function stretch(g, sp, s, n, kind, clip) {
    const P = s.p1.screen, Q = n.p1.screen; if (!P.scale || !Q.scale || s.p1.camera.z <= 1 || n.p1.camera.z <= 1) return;
    const xa = P.x + sp.x * P.w, xb = Q.x + n.__wx * Q.w; if ((xa < -60 && xb < -60) || (xa > CW + 60 && xb > CW + 60) || Q.y > P.y + 400) return;
    // along the wall: where the piece's ray met the wall (sp.al, plan units = pieces), so the print keeps its own
    // scale however the road runs to the wall; a corner between them (or no al) falls back to road pieces
    const di = mod(n.i - s.i, TR.N), useAl = sp.al != null && n.__al != null && Math.abs(n.__al - sp.al) <= di * 2.5 + 2;
    const cols = clamp(Math.ceil(Math.abs(xb - xa) / 22), 1, 10), a0 = useAl ? sp.al : s.i, a1 = useAl ? n.__al : s.i + di;
    const cl = clip != null && clip < CH; if (cl) { g.save(); g.beginPath(); g.rect(-20, -20, CW + 40, clip + 20); g.clip(); }
    CA[0] = xa; CA[1] = P.y; CA[2] = P.scale; CA[3] = s.p1.world.y; CA[4] = a0;
    for (let k = 1; k <= cols; k++) {
      const f = k / cols, lam = f * P.scale / ((1 - f) * Q.scale + f * P.scale);
      CB[0] = lerp(xa, xb, lam); CB[1] = lerp(P.y, Q.y, lam); CB[2] = 1 / lerp(1 / P.scale, 1 / Q.scale, f); CB[3] = lerp(s.p1.world.y, n.p1.world.y, f); CB[4] = lerp(a0, a1, f);
      layers(g, kind, sp, CA, CB);
      CA.set(CB);
    }
    if (cl) g.restore();
  }
  // the screen y of a height h (road-height pieces over the floor) at a column
  const colY = (C, h) => C[1] - C[2] * (h * 200 - C[3]) * HH;
  let VFc = 0.5;   // how tall a piece of height looks next to a piece across (so a print on a wall stays square)
  function layers(g, kind, sp, A0, B0) {
    const xa = A0[0], xb = B0[0], aa = A0[4], ab = B0[4], sa = A0[2], sb = B0[2], lwA = sa * 200 * HH;
    if (kind === "rmwall") {
      const y0a = colY(A0, 0), y0b = colY(B0, 0), y1a = colY(A0, WAIN), y1b = colY(B0, WAIN), y2a = Math.max(-40, colY(A0, WALLTOP)), y2b = Math.max(-40, colY(B0, WALLTOP));
      if (y0a < -40 && y0b < -40) return;
      wallFill(g, TEX.wain, xa, y0a, y1a, xb, y0b, y1b, aa, ab, 0, WAIN * VFc);
      if (y1a > -40 || y1b > -40) { const hTop = WAIN + (y1a - y2a) / (sa * 200 * HH); wallFill(g, TEX.wall, xa, y1a, y2a, xb, y1b, y2b, aa, ab, WAIN * VFc, hTop * VFc); }
      line(g, xa, y0a, xb, y0b, lwA * 0.12);
      return;
    }
    if (kind === "rmbedside" || kind === "rmnightside") {
      const bed = kind === "rmbedside", H1 = (bed ? TR.BED : TR.NIGHT) / 200;
      const y0a = colY(A0, 0), y0b = colY(B0, 0), yTa = colY(A0, H1), yTb = colY(B0, H1);
      if (bed) {
        // under the bed a shadowy gap, the walnut side rail, then the quilt hanging down over it to its bound hem
        const rail = H1 * 0.3, hem = H1 * 0.4, gap = rail * 0.45;
        const yGa = colY(A0, gap), yGb = colY(B0, gap), yRa = colY(A0, rail), yRb = colY(B0, rail), yHa = colY(A0, hem), yHb = colY(B0, hem);
        quad(g, xa, y0a, xb, y0b, xb, yGb, xa, yGa, "#4a3226");
        quad(g, xa, yGa, xb, yGb, xb, yRb, xa, yRa, WALNUT[0]);
        quad(g, xa, yRa, xb, yRb, xb, yHb, xa, yHa, WALNUT[2]);
        wallFill(g, TEX.quilt, xa, yHa, yTa, xb, yHb, yTb, aa, ab, hem * VFc, H1 * VFc);
        const hb = H1 * 0.05; quad(g, xa, yHa, xb, yHb, xb, colY(B0, hem + hb), xa, colY(A0, hem + hb), KERB[1]);   // the quilt's bound hem
        line(g, xa, yHa, xb, yHb, lwA * 0.1); line(g, xa, yRa, xb, yRb, lwA * 0.08); line(g, xa, yTa, xb, yTb, lwA * 0.1);
      } else {
        quad(g, xa, y0a, xb, y0b, xb, yTb, xa, yTa, OAK[0]);
        const d0a = colY(A0, H1 * 0.62), d0b = colY(B0, H1 * 0.62), d1a = colY(A0, H1 * 0.9), d1b = colY(B0, H1 * 0.9);
        quad(g, xa, d0a, xb, d0b, xb, d1b, xa, d1a, OAK[2]); line(g, xa, d0a, xb, d0b, lwA * 0.06); line(g, xa, d1a, xb, d1b, lwA * 0.06);
        line(g, xa, y0a, xb, y0b, lwA * 0.1); line(g, xa, yTa, xb, yTb, lwA * 0.1);
      }
      if (camAbove(H1)) topBand(g, sp, xa, yTa, xb, yTb, bed ? TEX.quilt : TEX.night);
      return;
    }
    if (kind === "rmhousewall") {   // inside the house: its wooden walls up to the roof
      const ya = A0[1], yb = B0[1], y1a = colY(A0, A0[3] / 200 + 34), y1b = colY(B0, B0[3] / 200 + 34);
      quad(g, xa, ya, xb, yb, xb, y1b, xa, y1a, "#c9a07a"); quad(g, xa, y1a, xb, y1b, xb, y1b + (yb - y1b) * 0.08, xa, y1a + (ya - y1a) * 0.08, "#b08560");
      for (let k = 1; k < 5; k++) { const h = k * 7, qa = colY(A0, A0[3] / 200 + h), qb = colY(B0, B0[3] / 200 + h); line(g, xa, qa, xb, qb, lwA * 0.03); }   // the planks
      if (Math.floor(A0[4]) % 4 === 0) { const qa = colY(A0, A0[3] / 200 + 30); line(g, xa, ya, xa, qa, lwA * 0.03); }
      line(g, xa, ya, xb, yb, lwA * 0.1); return;
    }
    if (kind === "rmdrape") {   // the slipped quilt hanging over its sides, down toward the floor below
      const hA = A0[3] / 200, hB = B0[3] / 200; if (hA < 1.5 && hB < 1.5) return;
      const ya = A0[1], yb = B0[1], ba = colY(A0, 0), bb = colY(B0, 0);   // right down to the rug
      wallFill(g, TEX.quilt, xa, ba, ya, xb, bb, yb, aa, ab, 0, hA * VFc);
      quad(g, xa, ba, xb, bb, xb, bb - (bb - yb) * 0.12, xa, ba - (ba - ya) * 0.12, KERB[1]);
      line(g, xa, ba, xb, bb, lwA * 0.08);
    }
  }
  function camAbove(h) { const R = window.__racer, me = R && R.player && R.player(); if (!me || !TR) return false; const s = TR.at(me.z); return s.p1.world.y + R.K.camH > h * 200 + 300; }
  // the top of the bed (or the nightstand) beyond its edge, seen from above as you climb: a band of its colour
  function topBand(g, sp, xa, ya, xb, yb, t) {
    if (!t) return; const sd = sp.x < 0 ? -1 : 1;
    g.fillStyle = t.avg; g.beginPath(); g.moveTo(xa, ya); g.lineTo(xb, yb); g.lineTo(sd < 0 ? -40 : CW + 40, yb); g.lineTo(sd < 0 ? -40 : CW + 40, ya); g.closePath(); g.fill();
  }
  function quad(g, x1, y1, x2, y2, x3, y3, x4, y4, col) { g.fillStyle = col; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineTo(x3, y3); g.lineTo(x4, y4); g.closePath(); g.fill(); }
  function line(g, x1, y1, x2, y2, w) { g.strokeStyle = O; g.lineWidth = Math.min(8, w); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); }

  // ======================================================================================================
  // 10. DRAWING THINGS BY THE ROAD (returns true if it drew the sprite itself)
  // ======================================================================================================
  const RINGC = ["#e5747f", "#8fb8d8", "#97b872", "#e6cc96", "#b9a6dc", "#f2a65a"];   // the tube's ring joints: lots of colours stuck together
  function special(g, sp, sx, sy, ww, clip, t, draw, SP, DPR) {
    const k = sp.kind; if (k.charCodeAt(0) !== 114 || k.charCodeAt(1) !== 109) return false;   // "rm..."
    DPRn = DPR;
    if (k === "rmwall" || k === "rmbedside" || k === "rmnightside" || k === "rmhousewall" || k === "rmdrape") {
      const s = TR.segs[sp.seg], nx = sp._nx; if (!nx) return true;
      const n = TR.segs[nx.seg]; n.__wx = nx.x; n.__al = nx.al; stretch(g, sp, s, n, k, clip); n.__wx = null; n.__al = null;
      return true;
    }
    if (k === "rmring") { ring(g, sp, sx, sy, ww, clip); return true; }
    if (k === "rmtubeend") { ring(g, sp, sx, sy, ww, clip, true); return true; }
    if (k === "rmgate") { const m = sp.sd < 0 ? SP.rmgateL : SP.rmgateR; if (m) draw(m, sx, sy, ww, clip); return true; }
    if (k === "rmclock") { draw(SP.rmclock, sx, sy, ww, clip); const u = ww / 300; if (sy - 186 * u > clip || ww < 8) return true; window.SCENE.kit.clock(g, CLKF, sx, sy - (330 - 186) * u, 104 * u); return true; }
    if (k === "rmstuffy" || k === "rmhamster") {   // a gentle breath (the stuffy) and a little bob and nose twitch (the hamster)
      const m = SP[k]; if (!m) return true; const q = k === "rmstuffy" ? 1 + Math.sin(t * 1.6) * 0.012 : 1 + Math.max(0, Math.sin(t * 5 + sp.seg)) * 0.03;
      g.save(); g.translate(sx, sy); g.scale(1, q); draw(m, 0, 0, ww, clip == null ? null : (clip - sy) / q); g.restore(); return true;
    }
    if (k === "rmpop" && PK.opt.bedsnack && PK.opt.bedsnack.id === "none") return true;   // no bed snack picked: no crumbs of one either
    if (sp._key === undefined) sp._key = k === "rmpop" || k === "rmroll" || k === "rmpillow" || k === "rmsign" ? k + (sp.v || 0) : k;   // once, not every frame
    const m = SP[sp._key];
    if (m) draw(m, sx, sy, ww, clip);
    return true;
  }
  // a ring joint of the clear tube, round you: a coloured collar, the tube's plastic between it and the next one
  function ring(g, sp, sx, sy, ww, clip, end) {
    const r = ww * 0.5, cy = sy - r * 0.98, c = RINGC[(sp.n || 0) % RINGC.length];
    if (r < 1.5) return;
    const lw = Math.max(1, r * 0.09);
    g.beginPath(); g.arc(sx, cy, r, 0, Math.PI * 2); g.strokeStyle = O; g.lineWidth = lw + Math.max(1, r * 0.03) * 2; g.stroke();
    g.strokeStyle = end ? BRASS : c; g.lineWidth = lw; g.stroke();
    if (r > 10) { g.beginPath(); g.arc(sx, cy, r * 0.97, Math.PI * 1.1, Math.PI * 1.45); g.strokeStyle = "rgba(255,255,255,.65)"; g.lineWidth = Math.max(1, lw * 0.3); g.stroke(); }
    if (end) { g.beginPath(); g.arc(sx, cy, r * 1.18, 0, Math.PI * 2); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = Math.max(1, r * 0.03); g.stroke(); }
  }

  // ======================================================================================================
  // 11. SET UP
  // ======================================================================================================
  let CLKF = null;
  const WALLKINDS = ["rmwall", "rmbedside", "rmnightside", "rmhousewall", "rmdrape"];
  function setTrack(T) {
    TR = T; alt = 0;
    // join each run of wall pieces (same kind, same side) to the next along the road
    for (const kind of WALLKINDS) for (const side of [-1, 1]) {
      let last = null;
      for (let i = 0; i < T.N; i++) for (const sp of T.segs[i].sprites) if (sp.kind === kind && Math.sign(sp.x) === side) { sp._nx = null; if (last && i - last.seg <= 6 && i > last.seg) last._nx = sp; last = sp; }
    }
    const r = T.ROOM.rug, m = 70;
    for (const s of T.segs) s.nearRug = s.px > r[0] - m && s.px < r[2] + m && s.py > r[1] - m && s.py < r[3] + m;
    setColours();
  }
  function obstacle() { }
  function fx() { }
  function card(w, h, SP) {
    return A.bake(w, h, (g) => {
      g.fillStyle = "#b9c4a0"; g.fillRect(0, 0, w, h); g.fillStyle = OAK[0]; g.fillRect(0, h * 0.36, w, h * 0.16); g.fillStyle = OAK[1]; g.fillRect(0, h * 0.5, w, h * 0.5);
      g.fillStyle = LINEN; g.beginPath(); g.moveTo(w * 0.42, h * 0.52); g.lineTo(w * 0.58, h * 0.52); g.lineTo(w * 0.9, h); g.lineTo(w * 0.1, h); g.fill();
      const s = SP.rmstuffy && SP.rmstuffy[0]; if (s) { const sw = w * 0.2; g.drawImage(s, w * 0.68, h * 0.6 - sw * s.height / s.width, sw, sw * s.height / s.width); }
    }, 2);
  }
  function bakeAll(SP, WORLD_W) {
    const M = A.mips; SPR = SP; WW = WORLD_W;
    for (const k in PICKED) delete PICKED[k];
    if (!TEX.floor) { floorTex(false); floorTex(true); }
    nightTex(); beddingTex(); wainTex();
    if (!TEX.quilt) quiltTex(); if (!TEX.wall) wallTex();
    for (let v = 0; v < 3; v++) { SP["rmreel" + v] = M(reel(v)); SP["rmpop" + v] = M(spill(v)); }
    for (let v = 0; v < 2; v++) { SP["rmmarble" + v] = M(marble(v)); SP["rmblock" + v] = M(block(v)); SP["rmcrayon" + v] = M(crayon(v)); SP["rmroll" + v] = M(roll(v)); SP["rmpillow" + v] = M(pillow(v)); }
    SP.rmthimble = M(thimble()); SP.rmwool = M(wool()); SP.rmminibook = M(minibook()); SP.rmstart = M(startArch());
    SP.rmlamp = M(lamp()); SP.rmclock = M(clockArt()); SP.rmcoaster = M(pot()); SP.rmopenbook = M(openBook());
    SP.rmsign0 = M(sign(((PK.opt.corner && PK.opt.corner.name) || "Boot") + " Gate", "drive between")); SP.rmsign1 = M(sign("Big leap!", "onto the quilt"));
    SP.rmsock = M(sockArt()); SP.rmhatpost = M(postArt(false)); SP.rmhouse = M(houseArt()); SP.rmtubemouth = M(tubeMouth());
    CLKF = window.SCENE.kit.clockFace(110, BRASS);
    Object.assign(WORLD_W, { rmstart: 3600, rmreel0: 900, rmreel1: 760, rmreel2: 820, rmmarble0: 520, rmmarble1: 460, rmblock0: 1100, rmblock1: 980, rmcrayon0: 1500, rmcrayon1: 1400,
      rmthimble: 560, rmwool: 1000, rmminibook: 1300, rmsock: 900, rmsign0: 900, rmsign1: 900, rmgate: 6000, rmhouse: 4800, rmhamster: 1500, rmtubemouth: 4800,
      rmring: 3900, rmtubeend: 3900, rmsnack: 3300, rmlamp: 5200, rmclock: 2000, rmcoaster: 1700, rmbowl: 4600, rmpillow: 10800, rmstuffy: 6800, rmhatpost: 4600,
      rmroll: 4200, rmpop: 900, rmopenbook: 5200, rmwall: 400, rmbedside: 400, rmnightside: 400, rmhousewall: 400, rmdrape: 400 });
    if (PK.done) bakePicks(SP);
  }
  // the world's lazy pieces: wait (a little) for the room's own drawings, then bake the player's picks
  async function warm(breathe) {
    if (!PK.done) await Promise.race([PK.ready, new Promise((r) => setTimeout(r, 6000))]);
    if (SPR) {
      const before = Object.assign({}, SPR); bakePicks(SPR);
      const fresh = {}; for (const k in SPR) if (SPR[k] !== before[k]) fresh[k] = SPR[k];
      if (window.SCENE && SCENE.vividAll && !/[?&]soft\b/.test(location.search)) SCENE.vividAll(fresh);   // the same colour lift as the rest
    }
    sky = null;
    if (breathe) await breathe();
  }

  // ---------- the golden button (this world's treasure), added to js/treasures.js's list from here ----------
  (function goldenButton() {
    const TZ = window.TREASURES; if (!TZ || TZ.KINDS.some((k) => k.id === "button")) return;
    TZ.KINDS.push({ id: "button", name: "Golden Buttons", one: "golden button", world: "Tiny in My Room", tracks: ["room"], pitch: 1.1 });
    const art = (g, L) => {   // a fat four-hole sewing button: a raised rim, a dished middle, the four holes, a shine
      circ(g, 50, 52, 38); g.fillStyle = GOLD; g.fill(); g.strokeStyle = O; g.lineWidth = L; g.stroke();
      circ(g, 50, 52, 27); g.fillStyle = GOLDM; g.fill(); g.strokeStyle = GOLDD; g.lineWidth = 2.6; g.stroke();
      for (const [x, y] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { circ(g, 50 + x, 52 + y, 5.4); g.fillStyle = "#b9741e"; g.fill(); g.strokeStyle = O; g.lineWidth = L * 0.45; g.stroke(); }
      g.beginPath(); g.moveTo(41, 43); g.lineTo(59, 61); g.moveTo(59, 43); g.lineTo(41, 61); g.strokeStyle = "#f5ecd6"; g.lineWidth = 2.6; g.stroke();
      ell(g, 33, 34, 7, 3.6, -0.7); g.fillStyle = "#fff6d8"; g.fill();
    };
    const draw0 = TZ.draw, bake0 = TZ.bake, road0 = TZ.road, icon0 = TZ.icon, hud0 = TZ.hud;
    const tw = (g, x, y, r, col) => { window.SCENE.parts.twinkle(g, x, y, r); g.fillStyle = col; g.fill(); g.strokeStyle = O; g.lineWidth = 2; g.stroke(); };
    TZ.draw = (g, id, s, o) => {
      if (id !== "button") return draw0(g, id, s, o);
      o = o || {}; const L = o.lw || 4.6; g.save(); g.scale(s / 100, s / 100); g.lineJoin = "round"; g.lineCap = "round";
      if (o.shadow !== false) { ell(g, 50, 94, 30, 4.6); g.fillStyle = "rgba(90,60,40,.16)"; g.fill(); }
      art(g, L); if (o.twinkle !== false && window.SCENE && SCENE.parts) { tw(g, 86, 20, 8.5, CREAM); tw(g, 77, 33, 4, CREAM); }
      g.restore();
    };
    const bk = (px, o) => { const c = A.mk(px * 2, px * 2), g = c.getContext("2d"); g.scale(2, 2); TZ.draw(g, "button", px, o); return c; };
    TZ.bake = (id, px, o) => (id === "button" ? bk(px, o) : bake0(id, px, o));
    let ROADB = null; TZ.road = (id) => (id !== "button" ? road0(id) : ROADB || (ROADB = A.mips(bk(130, { shadow: false }))));
    const IC = {}; TZ.icon = (id, px) => (id !== "button" ? icon0(id, px) : IC[px || 48] || (IC[px || 48] = bk(px || 48, { shadow: false, twinkle: false, lw: 6.5 }).toDataURL()));
    TZ.hud = (kind) => {
      if (kind.id !== "button") return hud0(kind);
      const pill = document.getElementById("jarPill"); if (!pill) return;
      const old = pill.querySelector("svg"); if (old) old.remove();
      let img = pill.querySelector("img.treasure"); if (!img) { img = document.createElement("img"); img.className = "treasure"; img.alt = ""; img.setAttribute("aria-hidden", "true"); pill.insertBefore(img, pill.firstChild); }
      img.src = TZ.icon("button", 48); pill.title = kind.name + ": each one nudges your top speed up a little";
    };
  })();

  return { bake: bakeAll, setTrack, sky: drawSky, haze: drawHaze, segment, special, obstacle, fx, card, warm, picks: PK, tex: TEX };
})();
