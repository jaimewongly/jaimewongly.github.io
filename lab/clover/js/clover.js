/* The Clover Journal (lab prototype).
 * A clover patch is generated from parameters, fallen leaves are scattered over it, you swipe to sweep them
 * aside and tap the four-leaf clovers. Every lucky clover passes a fairness check: each of its four leaves is at
 * least partly visible once the litter is swept (no other clover hides more than part of any leaf).
 * ?look=plate (a specimen plate on paper) or ?look=meadow (a meadow patch tipped into the open journal).
 * ?seed=N fixes the patch. window.__lab has test hooks (sweepAll, sweepSome, findOne). No saves. */
(function () {
  "use strict";
  var Q = new URLSearchParams(location.search);
  var LOOK = Q.get("look") === "meadow" ? "meadow" : "plate";   // plate won the Picky review
  document.body.classList.add("look-" + LOOK);
  var INK = "#7a4e32", TAU = Math.PI * 2;
  var REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------- random ----------------
  var seed = (Q.get("seed") | 0) || ((Math.random() * 1e9) | 0);
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = mulberry(seed);
  function rr(a, b) { return a + (b - a) * R(); }
  function pick(a) { return a[(R() * a.length) | 0]; }

  // ---------------- looks ----------------
  var LOOKS = {
    plate: { greens: ["#7fa650", "#6b9a45", "#8fb35a", "#5e8c42", "#79a04c", "#86a956"], mark: "#e4ebc4", stem: "#6f8a45",
      litter: ["#d99a3e", "#c8702f", "#b5532e", "#e0b654", "#a9713c", "#c98a5a", "#a99a4a", "#d4a86a", "#b86a4a"] },
    meadow: { greens: ["#86bd4f", "#74ad45", "#95c65a", "#6aa040", "#a0c862", "#7db84c"], mark: "#e6f1c8", stem: "#5e8f36",
      litter: ["#e0a040", "#d07433", "#bb5530", "#e8bf55", "#b07a3e", "#d39560", "#c4a85a", "#e2b070", "#c0603e"] },
  };
  var LK = LOOKS[LOOK];
  var DIFF = {
    easy: { lucky: 3, gap: 1.75, litter: 40, decoys: { peek: 1, split: 1 }, foldLucky: 0, tuck: 0, minVis: 0.45, size: [19, 25] },
    medium: { lucky: 4, gap: 1.38, litter: 58, decoys: { peek: 3, split: 2, fold: 1 }, foldLucky: 0.3, tuck: 1, minVis: 0.4, size: [17, 23] },
    hard: { lucky: 5, gap: 1.12, litter: 78, decoys: { peek: 5, split: 4, fold: 2 }, foldLucky: 0.5, tuck: 2, minVis: 0.35, size: [15, 21] },
  };
  var diff = Q.get("d") in DIFF ? Q.get("d") : "easy";

  // ---------------- canvas ----------------
  var cv = document.getElementById("field"), ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1, F = { x: 0, y: 0, w: 0, h: 0 };   // F = the play field inside the board
  var under = document.createElement("canvas"), uctx = under.getContext("2d");   // board + clovers, redrawn rarely
  var patch = null, found = [], journal = [], hintRing = null, sweeping = false;

  function layout() {
    var r = cv.getBoundingClientRect();
    W = Math.round(r.width); H = Math.round(r.height); DPR = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = under.width = Math.round(W * DPR); cv.height = under.height = Math.round(H * DPR);
    if (LOOK === "plate") F = { x: 20, y: 42, w: W - 40, h: H - 76 };
    else F = { x: 26, y: 40, w: W - 48, h: H - 76 };
  }

  // ---------------- shapes ----------------
  // one clover leaflet (obcordate, a notch at the tip), base at 0,0 pointing +x; len along, wid = half width
  function leafletPath(c, len, wid) {
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(len * .18, -wid * .5, len * .6, -wid * 1.05, len * .92, -wid * .66);
    c.bezierCurveTo(len * 1.05, -wid * .45, len * 1.0, -wid * .1, len * .84, 0);
    c.bezierCurveTo(len * 1.0, wid * .1, len * 1.05, wid * .45, len * .92, wid * .66);
    c.bezierCurveTo(len * .6, wid * 1.05, len * .18, wid * .5, 0, 0); c.closePath();
  }
  function drawLeaflet(c, lf, tint, look) {
    var len = lf.len, wid = lf.wid * (1 - .55 * lf.fold);
    c.save(); c.rotate(lf.ang);
    if (lf.nib) {   // a bite out of one edge
      c.save(); c.beginPath(); c.rect(-len, -len * 2, len * 3, len * 4); c.arc(len * lf.nib.x, wid * lf.nib.y, len * lf.nib.r, 0, TAU, true); c.clip();
    }
    leafletPath(c, len, wid); c.fillStyle = tint; c.fill();
    if (lf.fold > 0.05) {   // the folded half shows its paler underside
      c.save(); leafletPath(c, len, wid); c.clip(); c.fillStyle = "rgba(255,250,225,.28)"; c.fillRect(0, 0, len * 1.2, wid * 1.3); c.restore();
    }
    // the pale chevron watermark of white clover
    c.save(); leafletPath(c, len, wid); c.clip();
    c.strokeStyle = LK.mark; c.globalAlpha = .75; c.lineWidth = Math.max(1.2, len * .1); c.lineCap = "round";
    c.beginPath(); c.moveTo(len * .72, -wid * .62); c.quadraticCurveTo(len * .4, 0, len * .72, wid * .62); c.stroke(); c.restore();
    leafletPath(c, len, wid); c.strokeStyle = INK; c.lineWidth = look.line; c.lineJoin = "round"; c.stroke();
    c.beginPath(); c.moveTo(len * .06, 0); c.lineTo(len * .78, 0); c.strokeStyle = "rgba(60,80,30,.45)"; c.lineWidth = .9; c.stroke();
    if (lf.fold > 0.05) { c.beginPath(); c.moveTo(0, 0); c.lineTo(len * .84, 0); c.strokeStyle = INK; c.lineWidth = look.line * .9; c.stroke(); }
    if (lf.nib) c.restore();
    c.restore();
  }
  function drawClover(c, k, opt) {
    opt = opt || {}; var look = { line: opt.line || 1.25 };
    c.save(); c.translate(k.x, k.y); c.rotate(k.rot); if (opt.scale) c.scale(opt.scale, opt.scale);
    if (!opt.noStem) {
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(k.stemA) * k.s * .7 + k.stemBend, Math.sin(k.stemA) * k.s * .7, Math.cos(k.stemA) * k.s * 1.35, Math.sin(k.stemA) * k.s * 1.35);
      c.strokeStyle = INK; c.lineWidth = 3.6; c.lineCap = "round"; c.stroke(); c.strokeStyle = LK.stem; c.lineWidth = 1.8; c.stroke();
    }
    for (var i = 0; i < k.leaves.length; i++) drawLeaflet(c, k.leaves[i], k.tint, look);
    c.beginPath(); c.arc(0, 0, 1.6, 0, TAU); c.fillStyle = INK; c.fill();
    c.restore();
  }

  // fallen leaves (litter): unit length 1 along +x from the stalk; a list of points
  function profileShape(fn, n, jag) {
    var top = [], bot = [];
    for (var i = 0; i <= n; i++) { var x = i / n, w = fn(x); var j = jag && i % 2 ? jag : 0; top.push([x, -(w + j)]); bot.push([x, w + j]); }
    return top.concat(bot.reverse());
  }
  var SHAPES = {
    oak: { pts: profileShape(function (x) { return .3 * Math.pow(Math.sin(Math.PI * Math.min(1, x * 1.02)), .7) * (.62 + .38 * Math.pow(Math.abs(Math.cos(Math.PI * x * 3.5)), .6)); }, 56), half: .3, veins: "pinnate" },
    birch: { pts: profileShape(function (x) { return .3 * Math.pow(Math.sin(Math.PI * Math.pow(x, .85)), .8); }, 34, .018), half: .28, veins: "pinnate" },
    beech: { pts: profileShape(function (x) { return .25 * Math.pow(Math.sin(Math.PI * Math.pow(x, .9)), .75); }, 30), half: .25, veins: "parallel" },
    maple: { pts: (function () { var p = []; for (var i = 0; i <= 90; i++) { var t = i / 90 * TAU; var r = .5 * (.42 + .58 * Math.pow(Math.abs(Math.cos(t * 2.5)), 1.3)); if (Math.abs(Math.cos(t / 2)) < .2) r *= .5; p.push([.5 + Math.cos(t) * r, Math.sin(t) * r * .95]); } return p; })(), half: .45, veins: "palm" },
    ginkgo: { pts: (function () { var p = [[0, 0]]; for (var i = 0; i <= 30; i++) { var a = -.75 + 1.5 * i / 30; var r = .95 - (Math.abs(a) < .08 ? .16 * (1 - Math.abs(a) / .08) : 0) + .04 * Math.sin(i * 1.7); p.push([Math.cos(a) * r, Math.sin(a) * r]); } return p; })(), half: .4, veins: "fan" },
    samara: { pts: profileShape(function (x) { return x < .22 ? .12 * Math.sin(Math.PI * x / .22) : .16 * Math.pow(Math.sin(Math.PI * (x - .12) / .88), .7) * (x < .5 ? .8 + .4 * x : 1); }, 30), half: .14, veins: "seed", small: 1 },
    petal: { pts: profileShape(function (x) { return .36 * Math.pow(Math.sin(Math.PI * x), .6); }, 24), half: .34, veins: "none", small: 1 },
  };
  function shapePath(c, sh, L) { var p = sh.pts; c.beginPath(); c.moveTo(p[0][0] * L, p[0][1] * L); for (var i = 1; i < p.length; i++) c.lineTo(p[i][0] * L, p[i][1] * L); c.closePath(); }
  function drawLitter(c, it) {
    var sh = SHAPES[it.kind], L = it.L;
    c.save(); c.globalAlpha = it.alpha;
    var lift = it.lift;
    if (lift > .02) {   // a flat shadow under a leaf in the air
      c.save(); c.translate(it.x + 2 + lift * 7, it.y + 3 + lift * 9); c.rotate(it.rot); c.translate(-L * .5, 0); shapePath(c, sh, L); c.fillStyle = "rgba(60,40,20,.15)"; c.fill(); c.restore();
    }
    c.translate(it.x, it.y); c.rotate(it.rot);
    var sc = 1 + lift * .1, squash = 1 - .35 * Math.abs(Math.sin(it.tumble)); c.scale(sc, sc * squash);
    c.translate(-L * .5, 0);
    if (it.kind !== "petal") { c.beginPath(); c.moveTo(-L * .16, it.stalkBend); c.quadraticCurveTo(-L * .06, 0, 0, 0); c.strokeStyle = INK; c.lineWidth = 2.2; c.lineCap = "round"; c.stroke(); }
    shapePath(c, sh, L); c.fillStyle = it.col; c.fill();
    if (it.blot) { c.save(); shapePath(c, sh, L); c.clip(); c.fillStyle = it.blot; c.beginPath(); c.ellipse(L * it.bx, L * it.by, L * .22, L * .14, it.ba, 0, TAU); c.fill(); c.restore(); }
    c.strokeStyle = "rgba(90,50,25,.5)"; c.lineWidth = 1; c.lineCap = "round"; c.beginPath();
    if (sh.veins === "pinnate" || sh.veins === "parallel") {
      c.moveTo(0, 0); c.lineTo(L * .9, 0);
      var n = sh.veins === "parallel" ? 6 : 4;
      for (var i = 1; i <= n; i++) { var x = i / (n + 1); var hw = sh.half * L * .8 * Math.sin(Math.PI * x); c.moveTo(L * x, 0); c.lineTo(L * (x + .12), -hw); c.moveTo(L * x, 0); c.lineTo(L * (x + .12), hw); }
    } else if (sh.veins === "palm") { for (var a = -2; a <= 2; a++) { var an = a * .62; c.moveTo(L * .12, 0); c.lineTo(L * (.5 + Math.cos(an) * .38), Math.sin(an) * L * .36); } }
    else if (sh.veins === "fan") { for (var b = -3; b <= 3; b++) { var bn = b * .2; c.moveTo(0, 0); c.lineTo(Math.cos(bn) * L * .85, Math.sin(bn) * L * .85); } }
    else if (sh.veins === "seed") { c.moveTo(L * .2, 0); c.quadraticCurveTo(L * .6, -L * .05, L * .95, -L * .02); }
    c.stroke();
    if (sh.veins === "seed") { c.beginPath(); c.ellipse(L * .11, 0, L * .11, L * .09, 0, 0, TAU); c.fillStyle = "#a9773e"; c.fill(); }
    shapePath(c, sh, L); c.strokeStyle = INK; c.lineWidth = 1.3; c.lineJoin = "round"; c.stroke();
    c.restore();
  }
  // the litter piece's cover ellipse in world space: centre is it.x,it.y (the drawing is centred there)
  function litterCovers(it, px, py, pad) {
    var sh = SHAPES[it.kind], dx = px - it.x, dy = py - it.y, c = Math.cos(-it.rot), s = Math.sin(-it.rot);
    var lx = dx * c - dy * s, ly = dx * s + dy * c;
    var a = it.L * (it.kind === "ginkgo" ? .46 : .5) + (pad || 0), b = it.L * sh.half * .92 + (pad || 0);
    var ox = it.kind === "ginkgo" ? it.L * .05 : 0;
    return ((lx - ox) * (lx - ox)) / (a * a) + (ly * ly) / (b * b) <= 1;
  }

  // ---------------- generation ----------------
  function poisson(rect, r, tries) {
    var cell = r / Math.SQRT2, gw = Math.ceil(rect.w / cell), gh = Math.ceil(rect.h / cell), grid = new Array(gw * gh), pts = [], act = [];
    function add(p) { pts.push(p); act.push(p); grid[((p[1] - rect.y) / cell | 0) * gw + ((p[0] - rect.x) / cell | 0)] = p; }
    add([rect.x + R() * rect.w, rect.y + R() * rect.h]);
    while (act.length) {
      var i = (R() * act.length) | 0, p = act[i], ok = false;
      for (var t = 0; t < (tries || 24); t++) {
        var a = R() * TAU, d = r * (1 + R()), q = [p[0] + Math.cos(a) * d, p[1] + Math.sin(a) * d];
        if (q[0] < rect.x || q[1] < rect.y || q[0] >= rect.x + rect.w || q[1] >= rect.y + rect.h) continue;
        var gx = (q[0] - rect.x) / cell | 0, gy = (q[1] - rect.y) / cell | 0, far = true;
        for (var y = Math.max(0, gy - 2); y <= Math.min(gh - 1, gy + 2) && far; y++) for (var x = Math.max(0, gx - 2); x <= Math.min(gw - 1, gx + 2); x++) {
          var o = grid[y * gw + x]; if (o && (o[0] - q[0]) * (o[0] - q[0]) + (o[1] - q[1]) * (o[1] - q[1]) < r * r) { far = false; break; }
        }
        if (far) { add(q); ok = true; break; }
      }
      if (!ok) act.splice(i, 1);
    }
    return pts;
  }
  function makeClover(x, y, s, n, D) {
    var rot = R() * TAU, leaves = [], base = n === 4 ? TAU / 4 : TAU / 3;
    var small = n === 4 && R() < .5 ? (R() * 4) | 0 : -1;
    for (var i = 0; i < n; i++) {
      var len = s * rr(.9, 1.08) * (i === small ? .78 : 1);
      leaves.push({ ang: i * base + rr(-.13, .13), len: len, wid: len * rr(.46, .56), fold: 0, nib: null });
    }
    var k = { x: x, y: y, s: s, rot: rot, leaves: leaves, n: n, tint: pick(LK.greens), stemA: rr(0, TAU), stemBend: rr(-4, 4), kind: n === 4 ? "lucky" : "plain", notes: [] };
    if (n === 4 && small >= 0) k.notes.push("one small leaf");
    if (R() < .18) { var lf = pick(leaves); lf.nib = { x: rr(.55, .8), y: R() < .5 ? -.75 : .75, r: rr(.14, .2) }; if (n === 4) k.notes.push("a nibbled leaf"); }
    return k;
  }
  // points inside a leaflet, in world space, for the visibility check
  function leafletSamples(k, lf) {
    var pts = [], wid = lf.wid * (1 - .55 * lf.fold), a = k.rot + lf.ang, c = Math.cos(a), s = Math.sin(a);
    [[.3, 0], [.5, -.35], [.5, .35], [.55, 0], [.75, -.45], [.75, .45], [.8, 0], [.4, -.2], [.4, .2]].forEach(function (q) {
      var lx = q[0] * lf.len, ly = q[1] * wid; pts.push([k.x + lx * c - ly * s, k.y + lx * s + ly * c]);
    });
    return pts;
  }
  function insideLeaflet(k, lf, px, py) {   // ellipse approximation of a leaflet
    var a = k.rot + lf.ang, c = Math.cos(-a), s = Math.sin(-a), dx = px - k.x, dy = py - k.y;
    var lx = dx * c - dy * s, ly = dx * s + dy * c, wid = lf.wid * (1 - .55 * lf.fold);
    var ex = (lx - lf.len * .52) / (lf.len * .5), ey = ly / (wid * .8);
    return ex * ex + ey * ey <= 1;
  }
  function coveredByAbove(list, idx, px, py) {
    for (var j = idx + 1; j < list.length; j++) { var o = list[j]; if (Math.abs(o.x - px) > o.s * 1.2 || Math.abs(o.y - py) > o.s * 1.2) continue;
      for (var m = 0; m < o.leaves.length; m++) if (insideLeaflet(o, o.leaves[m], px, py)) return true; }
    return false;
  }
  // FAIRNESS: every leaf of the lucky clover must show at least minVis of its sample points
  function leafVisibility(list, idx) {
    var k = list[idx], out = [];
    for (var i = 0; i < k.leaves.length; i++) {
      var sm = leafletSamples(k, k.leaves[i]), v = 0;
      for (var t = 0; t < sm.length; t++) if (!coveredByAbove(list, idx, sm[t][0], sm[t][1])) v++;
      out.push(v / sm.length);
    }
    return out;
  }
  function generate() {
    var D = DIFF[diff], rect = { x: F.x + 8, y: F.y + 8, w: F.w - 16, h: F.h - 16 };
    var sMid = (D.size[0] + D.size[1]) / 2, pts = poisson(rect, sMid * D.gap * 1.35), list = [];
    for (var i = 0; i < pts.length; i++) list.push(makeClover(pts[i][0], pts[i][1], rr(D.size[0], D.size[1]), 3, D));
    // shuffle z order
    for (var z = list.length - 1; z > 0; z--) { var jj = (R() * (z + 1)) | 0, tmp = list[z]; list[z] = list[jj]; list[jj] = tmp; }
    // choose lucky spots anywhere, kept apart from each other
    var luckyAt = [], order = list.map(function (_, i) { return i; }).sort(function () { return R() - .5; });
    for (var o = 0; o < order.length && luckyAt.length < D.lucky; o++) {
      var c = list[order[o]], far = luckyAt.every(function (q) { return Math.hypot(list[q].x - c.x, list[q].y - c.y) > rect.w * .22; });
      if (far) luckyAt.push(order[o]);
    }
    luckyAt.forEach(function (idx, n) {
      var c = list[idx], k = makeClover(c.x, c.y, c.s * rr(1, 1.08), 4, D);
      if (R() < D.foldLucky) { var lf = pick(k.leaves); lf.fold = rr(.55, .75); k.notes.push("one leaf folded"); }
      if (n < D.tuck) k.tuck = true;
      list[idx] = k;
    });
    // DECOYS on plain clovers away from the lucky ones
    var plain = list.map(function (k, i) { return i; }).filter(function (i) { return list[i].n === 3 && luckyAt.every(function (q) { return Math.hypot(list[q].x - list[i].x, list[q].y - list[i].y) > sMid * 2.6; }); }).sort(function () { return R() - .5; });
    var used = 0, extras = [];
    function next() { return plain[used++]; }
    for (var p = 0; p < (D.decoys.peek || 0); p++) {   // a three-leaf with a neighbour's leaf poking into its gap
      var di = next(); if (di == null) break; var k3 = list[di]; k3.kind = "peek";
      var g = k3.leaves; g[0].ang = 0; g[1].ang = TAU * .27 + rr(-.05, .05); g[2].ang = TAU * .54 + rr(-.05, .05);   // a wide gap near 3/4 turn
      var gapA = k3.rot + TAU * .77, len = k3.s * rr(.92, 1.02);
      var nx = k3.x + Math.cos(gapA) * len * 1.05, ny = k3.y + Math.sin(gapA) * len * 1.05;
      var nb = makeClover(nx, ny, len, 3, D); nb.kind = "plain";
      nb.rot = gapA + Math.PI; nb.leaves[0].ang = rr(-.06, .06); nb.leaves[0].len = len * .98; nb.leaves[1].ang = TAU / 3 + rr(-.1, .1); nb.leaves[2].ang = TAU * 2 / 3 + rr(-.1, .1);
      nb.tint = k3.tint; nb.stemA = nb.leaves[1].ang + .6;
      extras.push({ at: di, k: nb });   // drawn just before the decoy, so the decoy sits on top
    }
    for (var q = 0; q < (D.decoys.split || 0); q++) {   // a nibbled/split leaf reads as two
      var si = next(); if (si == null) break; var ks = list[si]; ks.kind = "split";
      var L0 = ks.leaves[0]; ks.leaves.splice(0, 1,
        { ang: L0.ang - .24, len: L0.len * .94, wid: L0.wid * .5, fold: 0, nib: null },
        { ang: L0.ang + .24, len: L0.len * .9, wid: L0.wid * .5, fold: 0, nib: null });
    }
    for (var f = 0; f < (D.decoys.fold || 0); f++) {   // a three-leaf with leaves fanned so a fold hides nothing
      var fi = next(); if (fi == null) break; list[fi].kind = "fold"; list[fi].leaves[1].fold = .6;
    }
    extras.sort(function (a, b) { return b.at - a.at; }).forEach(function (e) { list.splice(e.at, 0, e.k); });
    // tucked lucky ones: a neighbour on top covering part of one leaf
    list.forEach(function (k, idx) {
      if (k.n === 4 && k.tuck) { var lf = pick(k.leaves), a = k.rot + lf.ang, d = k.s * 1.25;
        var nb = makeClover(k.x + Math.cos(a) * d, k.y + Math.sin(a) * d, k.s * .95, 3, D); nb.tuckOver = true; list.push(nb); k.notes.push("tucked under a neighbour"); }
    });
    // FAIRNESS CHECK: fix any lucky clover with a leaf hidden too much (bring it up the pile, then drop the hiders)
    var fixes = 0;
    for (var pass = 0; pass < 3; pass++) {
      for (var li = 0; li < list.length; li++) {
        if (list[li].n !== 4) continue;
        var vis = leafVisibility(list, li), worst = Math.min.apply(null, vis);
        if (worst >= D.minVis) continue;
        fixes++;
        var k4 = list[li];
        if (pass === 0 && !k4.tuck) { list.splice(li, 1); list.push(k4); li--; continue; }   // to the top of the pile
        // else move the clovers above it that cover a poorly seen leaf out of the way
        for (var j = list.length - 1; j > li; j--) { var o = list[j], hit = false;
          for (var m = 0; m < 4 && !hit; m++) if (vis[m] < D.minVis) hit = leafletSamples(k4, k4.leaves[m]).some(function (pt) { return o.leaves.some(function (lf) { return insideLeaflet(o, lf, pt[0], pt[1]); }); });
          if (hit) { list.splice(j, 1); vis = leafVisibility(list, li); if (Math.min.apply(null, vis) >= D.minVis) break; } }
      }
    }
    var luckies = list.filter(function (k) { return k.n === 4; });
    var report = luckies.map(function (k) { return leafVisibility(list, list.indexOf(k)).map(function (v) { return Math.round(v * 100); }); });
    // LITTER: fallen leaves, seeds and petals, with at least one leaf over every lucky clover
    var kinds = ["oak", "oak", "birch", "beech", "maple", "maple", "ginkgo"], litter = [];
    function leaf(x, y, kind) {
      var sh = SHAPES[kind], L = sh.small ? rr(18, 26) : rr(32, 66) * (kind === "maple" ? 1.1 : 1);
      var col = kind === "petal" ? pick(["#f0a27e", "#f2c752", "#f4e4c0", "#ea8c6c"]) : pick(LK.litter);
      litter.push({ kind: kind, x: x, y: y, L: L, rot: R() * TAU, col: col, vx: 0, vy: 0, w: 0, lift: 0, tumble: 0, tv: 0, alpha: 1, gone: false,
        stalkBend: rr(-3, 3), blot: R() < .5 ? "rgba(120,60,20,.18)" : null, bx: rr(.3, .7), by: rr(-.1, .1), ba: R() * 3 });
    }
    luckies.forEach(function (k) { var kind = pick(kinds); leaf(k.x + rr(-5, 5), k.y + rr(-5, 5), kind); k.under = kind; });
    var drifts = []; for (var dn = 0; dn < 4; dn++) drifts.push([rr(rect.x + rect.w * .15, rect.x + rect.w * .85), rect.y + rect.h * (dn + rr(.2, .8)) / 4, rr(50, 90)]);
    for (var n = 0; n < D.litter; n++) { var dr = pick(drifts), da = R() * TAU, dd = Math.pow(R(), .7) * dr[2];
      leaf(Math.max(rect.x, Math.min(rect.x + rect.w, dr[0] + Math.cos(da) * dd * 1.3)), Math.max(rect.y, Math.min(rect.y + rect.h, dr[1] + Math.sin(da) * dd)), pick(kinds)); }
    for (var hn = 0; hn < 3; hn++) { leaf(pick(drifts)[0] + rr(-20, 20), pick(drifts)[1] + rr(-20, 20), pick(["oak", "maple"])); litter[litter.length - 1].L *= 1.45; }
    for (var sd = 0; sd < 10; sd++) leaf(rr(rect.x, rect.x + rect.w), rr(rect.y, rect.y + rect.h), pick(["samara", "samara", "petal", "petal", "petal"]));
    for (var zz = litter.length - 1; zz > 0; zz--) { var j2 = (R() * (zz + 1)) | 0, t2 = litter[zz]; litter[zz] = litter[j2]; litter[j2] = t2; }
    // cover the rest of each lucky clover: more leaves until its middle is hidden
    luckies.forEach(function (k) { var tries = 0; while (litter.filter(function (it) { return litterCovers(it, k.x, k.y, -2); }).length < 2 && tries++ < 3) leaf(k.x + rr(-8, 8), k.y + rr(-8, 8), pick(kinds)); });
    return { clovers: list, litter: litter, lucky: luckies.length, fixes: fixes, vis: report, seed: seed, decor: makeDecor(rect) };
  }
  function makeDecor(rect) {   // the look's own scenery inside the board (drawn under the clovers)
    var d = { blades: [], heads: [], numbers: [], mottle: [] };
    for (var i = 0; i < (LOOK === "meadow" ? 190 : 60); i++) d.blades.push({ x: rr(rect.x - 6, rect.x + rect.w + 6), y: rr(rect.y, rect.y + rect.h + 6), h: rr(8, 20), a: rr(-.5, .5), c: pick(["#5e8a34", "#4d7a2c", "#79a447", "#8db45a", "#6a9a3c"]) });
    for (var j = 0; j < 7; j++) d.heads.push({ x: rr(rect.x, rect.x + rect.w), y: rr(rect.y, rect.y + rect.h), r: rr(6, 8), pink: R() < .35 });
    for (var m = 0; m < 26; m++) d.mottle.push({ x: rr(rect.x, rect.x + rect.w), y: rr(rect.y, rect.y + rect.h), rx: rr(20, 50), ry: rr(12, 30), a: R() * 3 });
    for (var n = 0; n < 7; n++) d.numbers.push({ x: rr(rect.x + 10, rect.x + rect.w - 10), y: rr(rect.y + 10, rect.y + rect.h - 10), n: 1 + ((R() * 40) | 0) });
    return d;
  }

  // ---------------- the board ----------------
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fern(c, x, y, len, ang, col) {   // a pressed fern frond in ink and sage
    c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = col; c.fillStyle = col; c.lineCap = "round";
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -len * .06, len, 0); c.lineWidth = 1.4; c.stroke();
    for (var i = 1; i < 14; i++) { var t = i / 14, px = len * t, py = -len * .06 * 4 * t * (1 - t), pl = len * .17 * (1 - t * .75);
      [-1, 1].forEach(function (sd) { c.beginPath(); c.ellipse(px + pl * .35, py + sd * pl * .45, pl * .5, pl * .17, sd * .9 - .25 * sd, 0, TAU); c.fill(); }); }
    c.restore();
  }
  function drawBoard(c) {
    var D = patch.decor;
    if (LOOK === "plate") {
      roundRect(c, 2, 2, W - 4, H - 6, 6); c.fillStyle = "#f8f0dc"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
      c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(10, 10, W - 20, H - 22); c.lineWidth = .7; c.strokeRect(14, 14, W - 28, H - 30);
      // corner fleurons
      [[14, 14], [W - 14, 14], [14, H - 16], [W - 14, H - 16]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(Math.PI / 4); c.fillStyle = "#c49a48"; c.fillRect(-3.5, -3.5, 7, 7); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(-3.5, -3.5, 7, 7); c.restore(); });
      c.fillStyle = "#5c3b26"; c.textAlign = "center"; c.textBaseline = "middle";
      c.font = "600 11px 'Playfair Display', Georgia, serif"; c.fillText("PL. IV", 44, 27);
      c.font = "italic 600 14px 'Playfair Display', Georgia, serif"; c.fillText("Trifolium repens", W / 2, 27);
      c.font = "600 11px 'Playfair Display', Georgia, serif"; c.fillText("white clover", W - 50, 27);
      c.font = "italic 500 11px 'Playfair Display', Georgia, serif"; c.fillStyle = "#8a6a4a";
      c.fillText("Fig. " + patch.clovers.length + ". From the east meadow path, under fallen leaves.", W / 2, H - 21);
      // pressed ferns and grass in faint ink under the clovers
      fern(c, F.x + 6, F.y + F.h - 10, 90, -1.1, "rgba(111,138,69,.28)"); fern(c, F.x + F.w - 4, F.y + 12, 80, 2.1, "rgba(111,138,69,.25)");
      D.blades.forEach(function (b) { c.beginPath(); c.moveTo(b.x, b.y); c.quadraticCurveTo(b.x + b.a * 6, b.y - b.h * .6, b.x + b.a * b.h, b.y - b.h); c.strokeStyle = "rgba(111,138,69,.3)"; c.lineWidth = 1; c.stroke(); });
      D.heads.forEach(function (h) { c.beginPath(); c.moveTo(h.x, h.y); c.quadraticCurveTo(h.x + 4, h.y + 10, h.x + 2, h.y + 18); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
        for (var k = 0; k < 16; k++) { var a = k * 2.4, r = h.r * Math.sqrt(k / 16); c.beginPath(); c.ellipse(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 2.6, 1.7, a, 0, TAU); c.fillStyle = h.pink ? "#f1c9c6" : "#fffaf0"; c.fill(); c.strokeStyle = "rgba(122,78,50,.7)"; c.lineWidth = .7; c.stroke(); } });
      c.strokeStyle = INK; c.lineWidth = 1.1; c.beginPath(); c.moveTo(W - 92, H - 34); c.lineTo(W - 32, H - 34); for (var sb = 0; sb <= 4; sb++) { c.moveTo(W - 92 + sb * 15, H - 37); c.lineTo(W - 92 + sb * 15, H - 31); } c.stroke();
    } else {
      // the open journal page with a meadow patch tipped in
      roundRect(c, 6, 4, W - 8, H - 8, 10); c.fillStyle = "#e6d6b0"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();   // page stack
      roundRect(c, 2, 2, W - 10, H - 10, 10); c.fillStyle = "#fbf4e2"; c.fill(); c.stroke();
      c.fillStyle = "rgba(200,170,110,.18)"; c.fillRect(4, 4, 10, H - 14);   // the gutter
      c.fillStyle = "#5c3b26"; c.textBaseline = "middle"; c.textAlign = "left";
      c.font = "italic 600 14px 'Playfair Display', Georgia, serif"; c.fillText("East meadow, 1 Jan.", 24, 21);
      c.textAlign = "right"; c.font = "italic 500 12px 'Playfair Display', Georgia, serif"; c.fillStyle = "#8a6a4a"; c.fillText("mild, a little wind", W - 24, 21);
      // the meadow window, deckled edge
      var x0 = F.x - 6, y0 = F.y - 6, w0 = F.w + 12, h0 = F.h + 12;
      c.save(); c.beginPath(); var n = 0;
      for (var i = 0; i <= 60; i++) { var t = i / 60; c.lineTo(x0 + w0 * t, y0 + Math.sin(i * 2.3) * 1.3); }
      for (i = 0; i <= 80; i++) { t = i / 80; c.lineTo(x0 + w0 + Math.sin(i * 1.9) * 1.3, y0 + h0 * t); }
      for (i = 0; i <= 60; i++) { t = i / 60; c.lineTo(x0 + w0 * (1 - t), y0 + h0 + Math.sin(i * 2.7) * 1.3); }
      for (i = 0; i <= 80; i++) { t = i / 80; c.lineTo(x0 + Math.sin(i * 2.1) * 1.3, y0 + h0 * (1 - t)); }
      c.closePath(); c.fillStyle = "#5f8a35"; c.fill(); c.lineWidth = 2; c.strokeStyle = INK; c.stroke(); c.clip();
      D.mottle.forEach(function (m) { c.beginPath(); c.ellipse(m.x, m.y, m.rx, m.ry, m.a, 0, TAU); c.fillStyle = n++ % 2 ? "rgba(70,110,40,.35)" : "rgba(140,170,80,.18)"; c.fill(); });
      D.blades.forEach(function (b) { c.beginPath(); c.moveTo(b.x - 1.6, b.y); c.quadraticCurveTo(b.x + b.a * 5, b.y - b.h * .6, b.x + b.a * b.h, b.y - b.h); c.quadraticCurveTo(b.x + b.a * 5 + 1.2, b.y - b.h * .55, b.x + 1.6, b.y); c.fillStyle = b.c; c.fill(); });
      D.heads.forEach(function (h) {   // white clover flower heads
        for (var k = 0; k < 14; k++) { var a = k * 2.4, r = h.r * Math.sqrt(k / 14); c.beginPath(); c.ellipse(h.x + Math.cos(a) * r, h.y + Math.sin(a) * r, 2.4, 1.6, a, 0, TAU); c.fillStyle = h.pink ? "#f3d2d0" : "#fbf6e8"; c.fill(); c.strokeStyle = "rgba(122,78,50,.55)"; c.lineWidth = .7; c.stroke(); }
      });
      c.restore();
      // photo corners and the foot of the page
      [[x0, y0, 0], [x0 + w0, y0, 1], [x0 + w0, y0 + h0, 2], [x0, y0 + h0, 3]].forEach(function (p) {
        c.save(); c.translate(p[0], p[1]); c.rotate(p[2] * Math.PI / 2); c.beginPath(); c.moveTo(-5, -5); c.lineTo(19, -5); c.lineTo(-5, 19); c.closePath(); c.fillStyle = "#c49a48"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.5; c.stroke(); c.restore(); });
      c.textAlign = "left"; c.fillStyle = "#8a6a4a"; c.font = "italic 500 11.5px 'Playfair Display', Georgia, serif";
      c.fillText("Trifolium repens, a square foot of it", 24, H - 22);
      c.strokeStyle = INK; c.lineWidth = 1.2; c.beginPath(); c.moveTo(W - 86, H - 22); c.lineTo(W - 30, H - 22); c.moveTo(W - 86, H - 26); c.lineTo(W - 86, H - 18); c.moveTo(W - 58, H - 25); c.lineTo(W - 58, H - 19); c.moveTo(W - 30, H - 26); c.lineTo(W - 30, H - 18); c.stroke();
      c.textAlign = "center"; c.font = "500 9px Fredoka, sans-serif"; c.fillText("0      5 cm", W - 58, H - 31);
    }
  }
  function renderUnder() {
    uctx.setTransform(DPR, 0, 0, DPR, 0, 0); uctx.clearRect(0, 0, W, H);
    drawBoard(uctx);
    uctx.save();
    uctx.beginPath(); uctx.rect(F.x - 5, F.y - 5, F.w + 10, F.h + 10); uctx.clip();
    patch.clovers.forEach(function (k) { if (!k.found) drawClover(uctx, k); });
    if (LOOK === "plate") { uctx.fillStyle = "rgba(92,59,38,.75)"; uctx.font = "italic 500 10px 'Playfair Display', Georgia, serif"; uctx.textAlign = "center";
      patch.clovers.filter(function (k, i) { return i % 11 === 3 && !k.found; }).slice(0, 6).forEach(function (k, i) {
        var a = k.rot + k.stemA + Math.PI * .8, x1 = k.x + Math.cos(a) * k.s * 1.2, y1 = k.y + Math.sin(a) * k.s * 1.2, x2 = k.x + Math.cos(a) * k.s * 2.1, y2 = k.y + Math.sin(a) * k.s * 2.1;
        uctx.beginPath(); uctx.moveTo(x1, y1); uctx.lineTo(x2, y2); uctx.strokeStyle = "rgba(92,59,38,.6)"; uctx.lineWidth = .8; uctx.stroke();
        uctx.fillText("fig. " + (i * 7 + 3), x2 + Math.cos(a) * 9, y2 + Math.sin(a) * 6 + 3); }); }
    uctx.restore();
  }

  // ---------------- frame loop ----------------
  var anims = [], raf = 0, lastT = 0;
  function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
  function frame(t) {
    raf = 0; var dt = Math.min(3, (t - lastT) / 16.67); lastT = t; var moving = false;
    patch.litter.forEach(function (it) {
      if (it.gone) return;
      if (Math.abs(it.vx) + Math.abs(it.vy) + Math.abs(it.w) + it.lift > .02 || it.alpha < 1) {
        moving = true;
        it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.w * dt; it.tumble += it.tv * dt;
        var fr = Math.pow(it.lift > .3 ? .93 : .88, dt); it.vx *= fr; it.vy *= fr; it.w *= Math.pow(.9, dt); it.tv *= Math.pow(.9, dt); it.lift *= Math.pow(.92, dt);
        var out = it.x < F.x - it.L * .3 || it.x > F.x + F.w + it.L * .3 || it.y < F.y - it.L * .3 || it.y > F.y + F.h + it.L * .3;
        if (out) { it.alpha -= .07 * dt; if (it.alpha <= 0) it.gone = true; }
      }
    });
    anims = anims.filter(function (a) { return a.step(t); }); if (anims.length) moving = true;
    draw();
    if (moving) raf = requestAnimationFrame(frame);
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(under, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(F.x - 6, F.y - 6, F.w + 12, F.h + 12); ctx.clip();
    patch.litter.forEach(function (it) { if (!it.gone) drawLitter(ctx, it); });
    ctx.restore();
    if (hintRing) { ctx.save(); ctx.strokeStyle = INK; ctx.globalAlpha = hintRing.a; ctx.setLineDash([4, 5]); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(hintRing.x, hintRing.y, hintRing.r, 0, TAU); ctx.stroke(); ctx.restore(); }
    anims.forEach(function (a) { if (a.draw) a.draw(ctx); });
  }

  // ---------------- sound and haptics ----------------
  var AC = null, soundOn = true, noiseBuf = null, lastRustle = 0, lastBuzz = 0;
  function buzz(kind) { if (window.cozyHaptic) { try { window.cozyHaptic(kind); } catch (e) { /* the app only */ } } }
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); var n = AC.sampleRate * .5; noiseBuf = AC.createBuffer(1, n, AC.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } catch (e) { AC = null; } }
    if (AC && AC.state === "suspended") AC.resume(); return AC;
  }
  function rustle(amount) {   // a soft dry rustle, louder for a faster sweep
    if (!soundOn) return; var a = ac(); if (!a) return; var now = a.currentTime; if (now - lastRustle < .06) return; lastRustle = now;
    var src = a.createBufferSource(); src.buffer = noiseBuf; src.playbackRate.value = .8 + Math.random() * .5;
    var bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 2600 + Math.random() * 2400; bp.Q.value = .8;
    var hp = a.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 900;
    var g = a.createGain(), vol = Math.min(.22, .04 + amount * .05), dur = .12 + Math.random() * .12;
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(vol, now + .015); g.gain.exponentialRampToValueAtTime(.001, now + dur);
    src.connect(bp); bp.connect(hp); hp.connect(g); g.connect(a.destination); src.start(now, Math.random() * .3, dur + .05);
  }
  function chime(notes, gap) {
    if (!soundOn) return; var a = ac(); if (!a) return; var now = a.currentTime;
    notes.forEach(function (f, i) { var o = a.createOscillator(), g = a.createGain(); o.type = "triangle"; o.frequency.value = f; var t0 = now + i * (gap || .09);
      g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(.09, t0 + .01); g.gain.exponentialRampToValueAtTime(.001, t0 + .7); o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + .75); });
  }

  // ---------------- input: sweep and tap ----------------
  var ptr = null;
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function segDist(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - (ax + dx * t), py - (ay + dy * t)); }
  function sweep(ax, ay, bx, by, ms) {
    var dx = bx - ax, dy = by - ay, sp = Math.hypot(dx, dy) / Math.max(8, ms) * 16.67;   // px per frame
    if (sp < .3) return 0;
    var ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1), moved = 0;
    for (var i = patch.litter.length - 1; i >= 0; i--) {
      var it = patch.litter[i]; if (it.gone) continue;
      var reach = 20 + it.L * .42, d = segDist(it.x, it.y, ax, ay, bx, by);
      if (d > reach) continue;
      var f = 1 - d / reach, push = Math.min(14, sp * .9) * f;
      it.vx += ux * push + rr(-.6, .6) * f; it.vy += uy * push + rr(-.6, .6) * f;
      var side = (it.x - ax) * uy - (it.y - ay) * ux;   // which side of the stroke: spin away from it
      it.w += (side > 0 ? 1 : -1) * Math.min(.18, sp * .012) * f + rr(-.02, .02);
      it.lift = Math.min(1, it.lift + sp * .06 * f); it.tv += sp * .02 * f;
      moved += f;
    }
    if (moved > .2) { rustle(Math.min(4, sp * .25 * Math.min(3, moved))); var now = performance.now(); if (now - lastBuzz > 150) { lastBuzz = now; buzz("select"); } kick(); }
    return moved;
  }
  cv.addEventListener("pointerdown", function (e) {
    if (!patch || patch.done) return; cv.setPointerCapture(e.pointerId); ac();
    var p = pos(e); ptr = { id: e.pointerId, x0: p[0], y0: p[1], x: p[0], y: p[1], t0: performance.now(), t: performance.now(), dist: 0 };
  });
  cv.addEventListener("pointermove", function (e) {
    if (!ptr || e.pointerId !== ptr.id) return;
    var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!list.length) list = [e];
    list.forEach(function (ev) { var p = pos(ev), now = ev.timeStamp || performance.now(); var ms = Math.max(4, now - ptr.t);
      ptr.dist += Math.hypot(p[0] - ptr.x, p[1] - ptr.y);
      if (ptr.dist > 8) sweep(ptr.x, ptr.y, p[0], p[1], ms);
      ptr.x = p[0]; ptr.y = p[1]; ptr.t = now; });
  });
  function endPtr(e) {
    if (!ptr || e.pointerId !== ptr.id) return; var p = ptr; ptr = null;
    if (p.dist < 10 && performance.now() - p.t0 < 450) tap(p.x0, p.y0);
  }
  cv.addEventListener("pointerup", endPtr); cv.addEventListener("pointercancel", function () { ptr = null; });

  function litterAt(x, y) { for (var i = patch.litter.length - 1; i >= 0; i--) { var it = patch.litter[i]; if (!it.gone && litterCovers(it, x, y, -3)) return it; } return null; }
  function tap(x, y) {
    var lit = litterAt(x, y);
    if (lit) {   // a tap on a leaf flicks it a little way
      var a = Math.atan2(lit.y - y, lit.x - x) + rr(-.5, .5); lit.vx += Math.cos(a) * 5 + rr(-1, 1); lit.vy += Math.sin(a) * 5; lit.w += rr(-.12, .12); lit.lift = .8; lit.tv += .2; rustle(1.2); buzz("select"); kick(); return;
    }
    var best = null, bd = 1e9;
    patch.clovers.forEach(function (k) { if (k.found) return; var d = Math.hypot(k.x - x, k.y - y); var reach = k.s * (k.n === 4 ? 1.3 : 1.05); if (d < reach && d - (k.n === 4 ? 6 : 0) < bd) { bd = d - (k.n === 4 ? 6 : 0); best = k; } });
    if (!best) return;
    if (best.n === 4) collect(best);
    else {
      var say = best.kind === "peek" ? "a neighbour's leaf, peeking in" : best.kind === "split" ? "one leaf, nibbled in two" : best.kind === "fold" ? "three leaves, one folded" : "three leaves";
      note(say, best.x, best.y - best.s * .6); wobble(best);
    }
  }
  function wobble(k) { var t0 = performance.now(); anims.push({ step: function (t) { return t - t0 < 380; } }); kick(); }
  var noteTimer = 0;
  function note(text, x, y) {
    var n = document.getElementById("note"); n.textContent = text; n.hidden = false; n.style.opacity = 1;
    n.style.left = Math.max(80, Math.min(W - 80, x)) + "px"; n.style.top = Math.max(30, y) + "px";
    clearTimeout(noteTimer); noteTimer = setTimeout(function () { n.style.opacity = 0; noteTimer = setTimeout(function () { n.hidden = true; }, 500); }, 1400);
  }
  function collect(k) {
    k.found = true; found.push(k); renderUnder(); hintRing = null;
    var under = { oak: "an oak leaf", birch: "a birch leaf", beech: "a beech leaf", maple: "a maple leaf", ginkgo: "a ginkgo leaf" }[k.under] || "a fallen leaf";
    var spots = ["east meadow path", "by the stile", "the orchard edge", "under the hedge", "the old wall", "the mill lawn", "the brook bank", "the west field"];
    var entry = { n: journal.length + 1, k: k, spot: spots[(patch.seed + journal.length * 3) % spots.length], label: "under " + under + (k.notes[0] ? "; " + k.notes[0] : ""), under: k.under, diff: diff, fresh: true };
    journal.push(entry);
    chime([784, 988, 1175]); buzz("light");
    var t0 = performance.now(), jb = document.getElementById("journal-btn").getBoundingClientRect(), cr = cv.getBoundingClientRect();
    var tx = jb.left + jb.width / 2 - cr.left, ty = jb.top - cr.top;
    anims.push({ step: function (t) { this.p = Math.min(1, (t - t0) / 1100); return this.p < 1; },
      draw: function (c) { var p = this.p || 0, up = Math.min(1, p / .35), fly = Math.max(0, (p - .35) / .65), e = fly * fly * (3 - 2 * fly);
        var x = k.x + (tx - k.x) * e, y = k.y - up * 10 + (ty - k.y) * e - Math.sin(Math.PI * e) * 40;
        c.save(); c.globalAlpha = 1 - Math.max(0, (p - .85) / .15); drawClover(c, { x: x, y: y, s: k.s, rot: k.rot + e * 1.5, leaves: k.leaves, tint: k.tint, stemA: k.stemA, stemBend: k.stemBend }, { scale: 1 + up * .35 - e * .6 }); c.restore(); } });
    kick(); status();
    note("No. " + entry.n + ", " + entry.label, k.x, k.y - k.s);
    if (found.length >= patch.lucky) setTimeout(finish, 900);
  }
  function finish() {   // a breeze carries every leaf off the patch, then the card
    patch.done = true; chime([523, 659, 784, 1047, 1319], .13); buzz("medium");
    var dir = R() < .5 ? 1 : -1;
    patch.litter.forEach(function (it, i) { if (it.gone) return; setTimeout(function () { it.vx += dir * rr(7, 12); it.vy += rr(-3, 1); it.w += rr(-.2, .2); it.lift = 1; it.tv += .4; kick(); }, (dir > 0 ? (it.x - F.x) : (F.x + F.w - it.x)) / F.w * 900 + rr(0, 200)); });
    setTimeout(function () { buzz("success"); document.getElementById("done-s").textContent = patch.lucky + " lucky clovers pressed into the journal"; document.getElementById("done").hidden = false; }, 1900);
  }
  function status() {
    document.getElementById("prog").textContent = "Found " + found.length + " of " + (patch ? patch.lucky : 0);
    document.getElementById("jcount").textContent = "Journal " + journal.length;
  }

  // ---------------- journal ----------------
  function openJournal() {
    var g = document.getElementById("jgrid"); g.innerHTML = "";
    document.getElementById("jempty").hidden = journal.length > 0;
    journal.forEach(function (e) {
      var cell = document.createElement("div"); cell.className = "jcell" + (e.fresh ? " fresh" : ""); e.fresh = false;
      var c = document.createElement("canvas"), d = Math.min(2.5, window.devicePixelRatio || 1); c.width = c.height = 96 * d; var x = c.getContext("2d"); x.scale(d, d);
      var k = e.k, sc = (26 + (e.n * 7) % 9) / k.s;
      if (e.under && SHAPES[e.under]) drawLitter(x, { kind: e.under, x: 70, y: 70, L: 40, rot: -0.6 + (e.n % 3) * .4, col: LK.litter[e.n % LK.litter.length], lift: 0, tumble: 0, alpha: .9, stalkBend: 1, blot: null });
      drawClover(x, { x: 48, y: 46, s: k.s, rot: k.rot, leaves: k.leaves, tint: k.tint, stemA: k.stemA, stemBend: k.stemBend }, { scale: sc, line: 1.1 });
      // a strip of tape over the stem
      x.save(); x.translate(48 + Math.cos(k.rot + k.stemA) * 30, 46 + Math.sin(k.rot + k.stemA) * 30); x.rotate(k.rot + k.stemA + Math.PI / 2); x.fillStyle = "rgba(233,214,160,.85)"; x.fillRect(-10, -4, 20, 8); x.restore();
      cell.appendChild(c);
      var n = document.createElement("div"); n.className = "jn"; n.textContent = "No. " + e.n; cell.appendChild(n);
      var sp = document.createElement("div"); sp.className = "js"; sp.textContent = e.spot; cell.appendChild(sp);
      var l = document.createElement("div"); l.className = "jl"; l.textContent = e.label; cell.appendChild(l);
      g.appendChild(cell);
    });
    var dlg = document.getElementById("journal"); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    var pg = dlg.querySelector(".jpage"); pg.scrollTop = 0;
  }
  document.getElementById("journal-btn").onclick = openJournal;
  document.getElementById("done-journal").onclick = openJournal;
  document.getElementById("jclose").onclick = function () { document.getElementById("journal").close(); };

  // ---------------- hint, new, difficulty ----------------
  document.getElementById("hint-btn").onclick = function () {
    var k = patch.clovers.filter(function (c) { return c.n === 4 && !c.found; })[0]; if (!k) return;
    hintRing = { x: k.x + rr(-14, 14), y: k.y + rr(-14, 14), r: k.s * 3.2, a: .8 };
    patch.litter.forEach(function (it) { if (!it.gone && Math.hypot(it.x - k.x, it.y - k.y) < k.s * 2) { it.lift = .5; it.w += rr(-.03, .03); } });
    kick();
  };
  function newPatch() {
    document.getElementById("done").hidden = true; found = []; hintRing = null; layout();
    R = mulberry(seed); patch = generate(); seed = (seed * 16807 + 11) % 2147483647 || 7;
    renderUnder(); status(); draw();
  }
  document.getElementById("new-btn").onclick = newPatch; document.getElementById("done-next").onclick = newPatch;
  var segs = document.querySelectorAll("#diff button");
  function setDiff(d) { diff = d; segs.forEach(function (b) { b.setAttribute("aria-checked", b.dataset.d === d ? "true" : "false"); }); }
  segs.forEach(function (b) { b.onclick = function () { setDiff(b.dataset.d); newPatch(); }; });
  document.getElementById("sound-btn").onclick = function () { soundOn = !soundOn; this.textContent = soundOn ? "Sound on" : "Sound off"; this.setAttribute("aria-pressed", soundOn); };
  window.addEventListener("resize", function () { if (!patch) return; var oldW = W, oldH = H; layout(); if (Math.abs(oldW - W) + Math.abs(oldH - H) > 40) newPatch(); else { renderUnder(); draw(); } });

  // ---------------- the backdrop (soft moving ferns and seeds around the page) ----------------
  function backdrop() {
    var s = document.getElementById("backdrop"), w = innerWidth, h = innerHeight, o = [];
    var col = LOOK === "plate" ? ["#b7c690", "#a8ba80", "#c4cf9e"] : ["#9fbf78", "#8fb26a", "#b1cc8a"];
    function frond(x, y, len, ang, c, cls) {
      var p = "M0 0 Q" + (len * .5) + " " + (-len * .05) + " " + len + " 0", leaves = "";
      for (var i = 1; i < 12; i++) { var t = i / 12, px = len * t, pl = len * .16 * (1 - t * .7);
        leaves += '<ellipse cx="' + (px + pl * .3).toFixed(1) + '" cy="' + (-pl * .45).toFixed(1) + '" rx="' + (pl * .5).toFixed(1) + '" ry="' + (pl * .18).toFixed(1) + '" transform="rotate(-38 ' + (px + pl * .3).toFixed(1) + ' ' + (-pl * .45).toFixed(1) + ')"/>' +
          '<ellipse cx="' + (px + pl * .3).toFixed(1) + '" cy="' + (pl * .45).toFixed(1) + '" rx="' + (pl * .5).toFixed(1) + '" ry="' + (pl * .18).toFixed(1) + '" transform="rotate(38 ' + (px + pl * .3).toFixed(1) + ' ' + (pl * .45).toFixed(1) + ')"/>'; }
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"><g class="sway ' + cls + '" fill="' + c + '"><path d="' + p + '" stroke="' + c + '" stroke-width="2" fill="none"/>' + leaves + '</g></g>';
    }
    o.push(frond(-10, h * .3, 120, -20, col[0], "a"), frond(w + 10, h * .62, 130, 200, col[1], "b"), frond(-8, h * .9, 110, -50, col[2], "c"), frond(w + 6, h * .16, 100, 160, col[2], "a"));
    o.push('<g class="drift" fill="' + col[1] + '" opacity=".7"><circle cx="' + (w * .12) + '" cy="' + (h * .55) + '" r="3"/><circle cx="' + (w * .9) + '" cy="' + (h * .4) + '" r="2.5"/><circle cx="' + (w * .82) + '" cy="' + (h * .92) + '" r="3"/><circle cx="' + (w * .06) + '" cy="' + (h * .12) + '" r="2"/></g>');
    s.setAttribute("viewBox", "0 0 " + w + " " + h); s.innerHTML = o.join("");
  }

  // ---------------- start + test hooks ----------------
  setDiff(diff); backdrop();
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(function () { newPatch(); });
  window.__lab = {
    get patch() { return patch; },
    sweepAll: function () { patch.litter.forEach(function (it) { it.gone = true; }); draw(); },
    sweepSome: function (frac, seedN) { var r2 = mulberry(seedN || 5); patch.litter.forEach(function (it) { if (r2() < frac) { it.x += (r2() < .5 ? -1 : 1) * F.w; it.gone = true; } else { it.x += (r2() - .5) * 30; it.y += (r2() - .5) * 30; } }); draw(); },
    stroke: function (ax, ay, bx, by, steps) { steps = steps || 12; for (var i = 0; i < steps; i++) sweep(ax + (bx - ax) * i / steps, ay + (by - ay) * i / steps, ax + (bx - ax) * (i + 1) / steps, ay + (by - ay) * (i + 1) / steps, 14); },
    findOne: function () { var k = patch.clovers.filter(function (c) { return c.n === 4 && !c.found; })[0]; if (k) collect(k); return !!k; },
    tapAt: tap, openJournal: openJournal, newPatch: newPatch, setDiff: setDiff,
    info: function () { return { seed: patch.seed, clovers: patch.clovers.length, lucky: patch.lucky, litter: patch.litter.length, fixes: patch.fixes, vis: patch.vis,
      decoys: patch.clovers.filter(function (k) { return k.kind !== "plain" && k.kind !== "lucky"; }).map(function (k) { return k.kind; }) }; },
  };
})();
