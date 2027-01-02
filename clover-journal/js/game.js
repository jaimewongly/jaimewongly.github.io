/* Clover Journal: the game. A clover patch is generated (endless: New patch, Easy / Medium / Hard), fallen blossoms are
 * scattered over it, you swipe to sweep them aside and tap the four-leaf clovers. Decoys (a neighbour's leaf peeking
 * in, a leaf nibbled in two, a folded leaf) get a gentle ink note. FAIRNESS: every leaf of a lucky clover shows at
 * least minVis of its sample points once the litter is swept (no other clover hides more than part of any leaf).
 * Beetles wander and never rest on a lucky clover, except when Hint sends the nearest one to sit on one.
 * About one patch in twenty holds a RARE specimen (js/rare.js); the seven-leaf only after fifteen others.
 * Save: localStorage "cloverjournal.v1" (one JSON; a damaged save is ignored). Test hooks: window.__x. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var Q = new URLSearchParams(location.search), INK = "#7a4e32", TAU = Math.PI * 2, SND = window.CJ_SOUND, RL = CLOVER_RARE.LIST, SERIF = CLOVER_RARE.SERIF;
  var REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var KEY = "cloverjournal.v1";

  // ---------------- the save ----------------
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY) || "null"); if (s && typeof s === "object") return s; } catch (e) { /* a damaged save: start fresh */ } return {}; }
  var S = load();
  S.v = 1; S.count = +S.count || 0; S.recent = Array.isArray(S.recent) ? S.recent : []; S.rare = S.rare && typeof S.rare === "object" ? S.rare : {};
  S.patches = +S.patches || 0; S.diff = ["easy", "medium", "hard"].indexOf(S.diff) >= 0 ? S.diff : "easy";
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* private mode: play on */ } }
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function today() { var d = new Date(); return d.getDate() + " " + MON[d.getMonth()]; }

  // ---------------- random ----------------
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var R = mulberry(1);
  function rr(a, b) { return a + (b - a) * R(); }
  function pick(a) { return a[(R() * a.length) | 0]; }

  var LK = { greens: ["#7fa650", "#6b9a45", "#8fb35a", "#5e8c42", "#79a04c", "#86a956"], mark: "#e4ebc4", stem: "#6f8a45" };
  var DIFF = {
    easy: { lucky: 3, gap: 1.75, litter: 40, decoys: { peek: 1, split: 1 }, foldLucky: 0, tuck: 0, minVis: 0.45, size: [19, 25], beetles: 2 },
    medium: { lucky: 4, gap: 1.38, litter: 58, decoys: { peek: 3, split: 2, fold: 1 }, foldLucky: 0.3, tuck: 1, minVis: 0.4, size: [17, 23], beetles: 2 },
    hard: { lucky: 5, gap: 1.12, litter: 78, decoys: { peek: 5, split: 4, fold: 2 }, foldLucky: 0.5, tuck: 2, minVis: 0.35, size: [15, 21], beetles: 3 },
  };
  var diff = S.diff;
  var SPOTS = ["the east meadow path", "by the stile", "the orchard edge", "under the hedge", "the old wall", "the mill lawn", "the brook bank", "the west field", "the churchyard", "the lane verge"];
  var UNDER = { blossomW: "under a white blossom", blossomP: "under a pink blossom", daisy: "under a daisy", buttercup: "under a buttercup", trefoil: "under its own leaves" };

  // ---------------- canvas ----------------
  var cv = $("field"), ctx = cv.getContext("2d");
  var W = 0, H = 0, DPR = 1, F = { x: 0, y: 0, w: 0, h: 0 };
  var under = document.createElement("canvas"), uctx = under.getContext("2d");
  var patch = null, found = [], win = null;
  function layout() {
    var r = cv.getBoundingClientRect();
    W = Math.max(200, Math.round(r.width)); H = Math.max(240, Math.round(r.height)); DPR = Math.min(2.5, window.devicePixelRatio || 1);
    cv.width = under.width = Math.round(W * DPR); cv.height = under.height = Math.round(H * DPR);
    F = { x: 20, y: 42, w: W - 40, h: H - 76 };
  }

  // ---------------- clover drawing ----------------
  function leafletPath(c, len, wid) { FL.leafletPath(c, len, wid); }
  function drawLeaflet(c, lf, tint) {
    var len = lf.len, wid = lf.wid * (1 - .55 * lf.fold);
    c.save(); c.rotate(lf.ang);
    if (lf.nib) { c.save(); c.beginPath(); c.rect(-len, -len * 2, len * 3, len * 4); c.arc(len * lf.nib.x, wid * lf.nib.y, len * lf.nib.r, 0, TAU, true); c.clip(); }
    leafletPath(c, len, wid); c.fillStyle = tint; c.fill();
    c.save(); leafletPath(c, len, wid); c.clip();
    if (lf.fold > 0.05) { c.fillStyle = "rgba(255,250,225,.28)"; c.fillRect(0, 0, len * 1.2, wid * 1.3); }
    c.strokeStyle = LK.mark; c.globalAlpha = .75; c.lineWidth = Math.max(1.2, len * .1); c.lineCap = "round";
    c.beginPath(); c.moveTo(len * .72, -wid * .62); c.quadraticCurveTo(len * .4, 0, len * .72, wid * .62); c.stroke(); c.restore();
    leafletPath(c, len, wid); c.strokeStyle = INK; c.lineWidth = 1.25; c.lineJoin = "round"; c.stroke();
    c.beginPath(); c.moveTo(len * .06, 0); c.lineTo(len * .78, 0); c.strokeStyle = "rgba(60,80,30,.45)"; c.lineWidth = .9; c.stroke();
    if (lf.fold > 0.05) { c.beginPath(); c.moveTo(0, 0); c.lineTo(len * .84, 0); c.strokeStyle = INK; c.lineWidth = 1.1; c.stroke(); }
    if (lf.nib) c.restore();
    c.restore();
  }
  function drawClover(c, k, opt) {
    opt = opt || {};
    if (k.rare) {   // a rare specimen paints its leaves its own way (flora.js)
      var sp = CLOVER_RARE.get(k.rare), o = Object.assign(CLOVER_RARE.look(sp), { line: 1.25, stemW: 3.6 });
      c.save(); if (opt.scale) { c.translate(k.x, k.y); c.scale(opt.scale, opt.scale); c.translate(-k.x, -k.y); }
      FL.clover(c, { x: k.x, y: k.y, s: k.s, rot: k.rot, leaves: k.leaves, tint: k.tint, stemA: k.stemA, stemLen: k.s * 1.35 * (sp.stem ? 1.6 : 1), stemBend: k.stemBend }, o);
      c.restore(); return;
    }
    c.save(); c.translate(k.x, k.y); c.rotate(k.rot); if (opt.scale) c.scale(opt.scale, opt.scale);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(k.stemA) * k.s * .7 + k.stemBend, Math.sin(k.stemA) * k.s * .7, Math.cos(k.stemA) * k.s * 1.35, Math.sin(k.stemA) * k.s * 1.35);
    c.strokeStyle = INK; c.lineWidth = 3.6; c.lineCap = "round"; c.stroke(); c.strokeStyle = LK.stem; c.lineWidth = 1.8; c.stroke();
    for (var i = 0; i < k.leaves.length; i++) drawLeaflet(c, k.leaves[i], k.tint);
    c.beginPath(); c.arc(0, 0, 1.6, 0, TAU); c.fillStyle = INK; c.fill();
    c.restore();
  }

  // ---------------- the litter (blossoms, daisies, buttercups, loose sprigs) ----------------
  var HALF = { blossomW: .5, blossomP: .5, daisy: .5, buttercup: .5, trefoil: .42 };
  function drawLitter(c, it) {
    var L = it.L;
    c.save(); c.globalAlpha = it.alpha;
    var lift = it.lift;
    if (lift > .02) { c.save(); c.translate(it.x + 2 + lift * 7, it.y + 3 + lift * 9); c.beginPath(); c.arc(0, 0, L * .42, 0, TAU); c.fillStyle = "rgba(60,40,20,.13)"; c.fill(); c.restore(); }
    c.translate(it.x, it.y); c.rotate(it.rot);
    var sc = 1 + lift * .1, squash = 1 - .35 * Math.abs(Math.sin(it.tumble)); c.scale(sc, sc * squash);
    c.rotate(it.sway || 0);
    if (lift < .02) { var sp = sprite(it); c.drawImage(sp.cv, -sp.R, -sp.R, sp.R * 2, sp.R * 2); c.restore(); return; }
    paintLitter(c, it, L, lift);
    c.restore();
  }
  // each blossom is drawn once into its own little picture (its shadow too) and stamped from then on: drawing every floret
  // of every blossom every frame was too slow on a phone
  function sprite(it) {
    if (it._sp) return it._sp;
    var R = it.L * (it.kind === "trefoil" ? 1.08 : .66), k = DPR, cv2 = document.createElement("canvas");
    cv2.width = cv2.height = Math.ceil(R * 2 * k); var g = cv2.getContext("2d"); g.setTransform(k, 0, 0, k, R * k, R * k);
    paintLitter(g, it, it.L, 0); it._sp = { cv: cv2, R: R }; return it._sp;
  }
  function paintLitter(c, it, L, lift) {
    if (it.kind === "blossomW" || it.kind === "blossomP") FL.blossom(c, L * .5, it.kind === "blossomP", it.seed, { shadow: lift < .02 });
    else if (it.kind === "daisy") FL.daisy(c, L * .5, it.seed, { shadow: lift < .02 });
    else if (it.kind === "buttercup") FL.buttercup(c, L * .5, it.seed, { shadow: lift < .02 });
    else FL.trefoil(c, L, it.seed);
  }
  function litterCovers(it, px, py, pad) { var a = it.L * .5 + (pad || 0), b = it.L * HALF[it.kind] * .92 + (pad || 0), dx = px - it.x, dy = py - it.y; return (dx * dx) / (a * a) + (dy * dy) / (b * b) <= 1; }

  // ---------------- generation ----------------
  function poisson(rect, r) {
    var cell = r / Math.SQRT2, gw = Math.ceil(rect.w / cell), gh = Math.ceil(rect.h / cell), grid = new Array(gw * gh), pts = [], act = [];
    function add(p) { pts.push(p); act.push(p); grid[((p[1] - rect.y) / cell | 0) * gw + ((p[0] - rect.x) / cell | 0)] = p; }
    add([rect.x + R() * rect.w, rect.y + R() * rect.h]);
    while (act.length) {
      var i = (R() * act.length) | 0, p = act[i], ok = false;
      for (var t = 0; t < 24; t++) {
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
  function makeClover(x, y, s, n) {
    var rot = R() * TAU, leaves = [], base = TAU / n;
    var small = n === 4 && R() < .5 ? (R() * 4) | 0 : -1;
    for (var i = 0; i < n; i++) { var len = s * rr(.9, 1.08) * (i === small ? .78 : 1); leaves.push({ ang: i * base + rr(-.13, .13), len: len, wid: len * rr(.46, .56), fold: 0, nib: null, seed: (R() * 1e5) | 0 }); }
    var k = { x: x, y: y, s: s, rot: rot, leaves: leaves, n: n, tint: pick(LK.greens), stemA: rr(0, TAU), stemBend: rr(-4, 4), kind: n >= 4 ? "lucky" : "plain", lucky: n >= 4, notes: [] };
    if (n === 4 && small >= 0) k.notes.push("one small leaf");
    if (R() < .18) { var lf = pick(leaves); lf.nib = { x: rr(.55, .8), y: R() < .5 ? -.75 : .75, r: rr(.14, .2) }; if (n === 4) k.notes.push("a nibbled leaf"); }
    return k;
  }
  function leafletSamples(k, lf) {
    var pts = [], wid = lf.wid * (1 - .55 * lf.fold), a = k.rot + lf.ang, c = Math.cos(a), s = Math.sin(a);
    [[.3, 0], [.5, -.35], [.5, .35], [.55, 0], [.75, -.45], [.75, .45], [.8, 0], [.4, -.2], [.4, .2]].forEach(function (q) { var lx = q[0] * lf.len, ly = q[1] * wid; pts.push([k.x + lx * c - ly * s, k.y + lx * s + ly * c]); });
    return pts;
  }
  function insideLeaflet(k, lf, px, py) {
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
  function leafVisibility(list, idx) {
    var k = list[idx], out = [];
    for (var i = 0; i < k.leaves.length; i++) { var sm = leafletSamples(k, k.leaves[i]), v = 0; for (var t = 0; t < sm.length; t++) if (!coveredByAbove(list, idx, sm[t][0], sm[t][1])) v++; out.push(v / sm.length); }
    return out;
  }
  function generate(seed, rareId) {
    R = mulberry(seed);
    var D = DIFF[diff], rect = { x: F.x + 8, y: F.y + 8, w: F.w - 16, h: F.h - 16 };
    var sMid = (D.size[0] + D.size[1]) / 2, pts = poisson(rect, sMid * D.gap * 1.35), list = [];
    for (var i = 0; i < pts.length; i++) list.push(makeClover(pts[i][0], pts[i][1], rr(D.size[0], D.size[1]), 3));
    for (var z = list.length - 1; z > 0; z--) { var jj = (R() * (z + 1)) | 0, tmp = list[z]; list[z] = list[jj]; list[jj] = tmp; }
    var luckyAt = [], order = list.map(function (_, i) { return i; }).sort(function () { return R() - .5; });
    for (var o = 0; o < order.length && luckyAt.length < D.lucky; o++) {
      var c = list[order[o]], far = luckyAt.every(function (q) { return Math.hypot(list[q].x - c.x, list[q].y - c.y) > rect.w * .22; });
      if (far && c.x > rect.x + 24 && c.x < rect.x + rect.w - 24 && c.y > rect.y + 24 && c.y < rect.y + rect.h - 24) luckyAt.push(order[o]);
    }
    luckyAt.forEach(function (idx, n) {
      var c = list[idx], sp = n === 0 && rareId ? CLOVER_RARE.get(rareId) : null;
      var s = c.s * rr(1, 1.08) * (sp && sp.scale ? Math.max(.7, Math.min(1.25, sp.scale)) : 1);
      var k = makeClover(c.x, c.y, s, sp ? sp.n : 4);
      if (sp) { k.rare = sp.id; k.notes = []; k.leaves.forEach(function (lf) { lf.nib = null; lf.fold = sp.fold ? .55 : 0; if (sp.form === "heart") lf.wid = lf.len * .6; }); if (sp.tint) k.tint = sp.tint; }
      else if (R() < D.foldLucky) { var lf = pick(k.leaves); lf.fold = rr(.55, .75); k.notes.push("one leaf folded"); }
      if (n < D.tuck && !sp) k.tuck = true;
      list[idx] = k;
    });
    var plain = list.map(function (k, i) { return i; }).filter(function (i) { return list[i].n === 3 && luckyAt.every(function (q) { return Math.hypot(list[q].x - list[i].x, list[q].y - list[i].y) > sMid * 2.6; }); }).sort(function () { return R() - .5; });
    var used = 0, extras = [];
    function next() { return plain[used++]; }
    for (var p = 0; p < (D.decoys.peek || 0); p++) {
      var di = next(); if (di == null) break; var k3 = list[di]; k3.kind = "peek";
      var g = k3.leaves; g[0].ang = 0; g[1].ang = TAU * .27 + rr(-.05, .05); g[2].ang = TAU * .54 + rr(-.05, .05);
      var gapA = k3.rot + TAU * .77, len = k3.s * rr(.92, 1.02);
      var nb = makeClover(k3.x + Math.cos(gapA) * len * 1.05, k3.y + Math.sin(gapA) * len * 1.05, len, 3); nb.kind = "plain";
      nb.rot = gapA + Math.PI; nb.leaves[0].ang = rr(-.06, .06); nb.leaves[0].len = len * .98; nb.leaves[1].ang = TAU / 3 + rr(-.1, .1); nb.leaves[2].ang = TAU * 2 / 3 + rr(-.1, .1);
      nb.tint = k3.tint; nb.stemA = nb.leaves[1].ang + .6;
      extras.push({ at: di, k: nb });
    }
    for (var q = 0; q < (D.decoys.split || 0); q++) {
      var si = next(); if (si == null) break; var ks = list[si]; ks.kind = "split";
      var L0 = ks.leaves[0]; ks.leaves.splice(0, 1, { ang: L0.ang - .24, len: L0.len * .94, wid: L0.wid * .5, fold: 0, nib: null }, { ang: L0.ang + .24, len: L0.len * .9, wid: L0.wid * .5, fold: 0, nib: null });
    }
    for (var f = 0; f < (D.decoys.fold || 0); f++) { var fi = next(); if (fi == null) break; list[fi].kind = "fold"; list[fi].leaves[1].fold = .6; }
    extras.sort(function (a, b) { return b.at - a.at; }).forEach(function (e) { list.splice(e.at, 0, e.k); });
    list.forEach(function (k) {
      if (k.lucky && k.tuck) { var lf = pick(k.leaves), a = k.rot + lf.ang, d = k.s * 1.25;
        var nb = makeClover(k.x + Math.cos(a) * d, k.y + Math.sin(a) * d, k.s * .95, 3); list.push(nb); k.notes.push("tucked under a neighbour"); }
    });
    var fixes = 0;
    for (var pass = 0; pass < 3; pass++) {
      for (var li = 0; li < list.length; li++) {
        if (!list[li].lucky) continue;
        var vis = leafVisibility(list, li), worst = Math.min.apply(null, vis);
        if (worst >= D.minVis) continue;
        fixes++; var k4 = list[li];
        if (pass === 0 && !k4.tuck) { list.splice(li, 1); list.push(k4); li--; continue; }
        for (var j = list.length - 1; j > li; j--) { var ob = list[j], hit = false;
          for (var m = 0; m < k4.leaves.length && !hit; m++) if (vis[m] < D.minVis) hit = leafletSamples(k4, k4.leaves[m]).some(function (pt) { return ob.leaves.some(function (lf) { return insideLeaflet(ob, lf, pt[0], pt[1]); }); });
          if (hit) { list.splice(j, 1); vis = leafVisibility(list, li); if (Math.min.apply(null, vis) >= D.minVis) break; } }
      }
    }
    var luckies = list.filter(function (k) { return k.lucky; });
    var report = luckies.map(function (k) { return leafVisibility(list, list.indexOf(k)).map(function (v) { return Math.round(v * 100); }); });
    var kinds = ["blossomW", "blossomW", "blossomW", "blossomW", "blossomP", "blossomP", "blossomP", "trefoil", "buttercup", "blossomW", "daisy"], litter = [];
    function leaf(x, y, kind) {
      var L = kind === "trefoil" ? rr(50, 64) : kind === "buttercup" ? rr(28, 34) : kind === "daisy" ? rr(30, 38) : rr(30, 48);
      litter.push({ kind: kind, x: x, y: y, L: L, rot: R() * TAU, vx: 0, vy: 0, w: 0, lift: 0, tumble: 0, tv: 0, alpha: 1, gone: false, seed: (R() * 1e6) | 0, sway: 0 });
    }
    luckies.forEach(function (k) { var sp = k.rare && CLOVER_RARE.get(k.rare), kind = sp && sp.under === "pink" ? "blossomP" : sp && sp.under === "butter" ? "buttercup" : pick(kinds); leaf(k.x + rr(-5, 5), k.y + rr(-5, 5), kind); k.under = kind; });
    var drifts = []; for (var dn = 0; dn < 4; dn++) drifts.push([rr(rect.x + rect.w * .15, rect.x + rect.w * .85), rect.y + rect.h * (dn + rr(.2, .8)) / 4, rr(50, 90)]);
    for (var n2 = 0; n2 < D.litter * 1.7; n2++) { var dr = pick(drifts), da = R() * TAU, dd = Math.pow(R(), .7) * dr[2];
      leaf(Math.max(rect.x, Math.min(rect.x + rect.w, dr[0] + Math.cos(da) * dd * 1.3)), Math.max(rect.y, Math.min(rect.y + rect.h, dr[1] + Math.sin(da) * dd)), pick(kinds)); }
    for (var sd = 0; sd < 14; sd++) leaf(rr(rect.x, rect.x + rect.w), rr(rect.y, rect.y + rect.h), pick(["buttercup", "blossomW", "blossomP"]));
    for (var zz = litter.length - 1; zz > 0; zz--) { var j2 = (R() * (zz + 1)) | 0, t2 = litter[zz]; litter[zz] = litter[j2]; litter[j2] = t2; }
    luckies.forEach(function (k) { var tries = 0; while (litter.filter(function (it) { return litterCovers(it, k.x, k.y, -2); }).length < 2 && tries++ < 5) leaf(k.x + rr(-8, 8), k.y + rr(-8, 8), pick(kinds)); });
    // the beetles: Beetle Match's own drawings, big enough to see among the clovers (Jaime 01-02: about 2.2x round 2)
    var bts = [], ids = FL.beetleIds.slice().sort(function () { return R() - .5; });
    for (var bi = 0; bi < D.beetles; bi++) bts.push({ id: ids[bi], x: rr(rect.x + 40, rect.x + rect.w - 40), y: rect.y + rect.h * (bi + .5) / D.beetles, a: R() * TAU, tx: 0, ty: 0, pause: rr(20, 90), step: 0, size: rr(80, 92) * Math.min(1, W / 360) });
    var decor = { blades: [], heads: [] };
    for (var bl = 0; bl < 60; bl++) decor.blades.push({ x: rr(rect.x - 6, rect.x + rect.w + 6), y: rr(rect.y, rect.y + rect.h + 6), h: rr(8, 20), a: rr(-.5, .5) });
    return { beetles: bts, rect: rect, clovers: list, litter: litter, lucky: luckies.length, fixes: fixes, vis: report, seed: seed, rare: rareId || null, decor: decor, fig: 20 + seed % 80 };
  }

  // ---------------- the board (a specimen plate on paper) ----------------
  function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function fern(c, x, y, len, ang, col) {
    c.save(); c.translate(x, y); c.rotate(ang); c.strokeStyle = col; c.fillStyle = col; c.lineCap = "round";
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * .5, -len * .06, len, 0); c.lineWidth = 1.4; c.stroke();
    for (var i = 1; i < 14; i++) { var t = i / 14, px = len * t, py = -len * .06 * 4 * t * (1 - t), pl = len * .17 * (1 - t * .75);
      [-1, 1].forEach(function (sd) { c.beginPath(); c.ellipse(px + pl * .35, py + sd * pl * .45, pl * .5, pl * .17, sd * .9 - .25 * sd, 0, TAU); c.fill(); }); }
    c.restore();
  }
  function drawBoard(c) {
    roundRect(c, 2, 2, W - 4, H - 6, 6); c.fillStyle = "#f8f0dc"; c.fill(); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke();
    c.strokeStyle = INK; c.lineWidth = 1.4; c.strokeRect(10, 10, W - 20, H - 22); c.lineWidth = .7; c.strokeRect(14, 14, W - 28, H - 30);
    [[14, 14], [W - 14, 14], [14, H - 16], [W - 14, H - 16]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(Math.PI / 4); c.fillStyle = "#c49a48"; c.fillRect(-3.5, -3.5, 7, 7); c.strokeStyle = INK; c.lineWidth = 1; c.strokeRect(-3.5, -3.5, 7, 7); c.restore(); });
    c.fillStyle = "#5c3b26"; c.textAlign = "center"; c.textBaseline = "middle";
    c.font = "600 11px " + SERIF; c.fillText("PL. " + (1 + S.patches % 60), 44, 27);
    c.font = "italic 600 14px " + SERIF; c.fillText("Trifolium repens", W / 2, 27);
    c.font = "600 11px " + SERIF; c.fillText("white clover", W - 50, 27);
    c.font = "italic 500 11px " + SERIF; c.fillStyle = "#8a6a4a";
    c.fillText("Fig. " + patch.fig + ". From " + SPOTS[patch.seed % SPOTS.length] + ", under clover blossoms.", W / 2, H - 27);
    fern(c, F.x + 6, F.y + F.h - 10, 90, -1.1, "rgba(111,138,69,.28)"); fern(c, F.x + F.w - 4, F.y + 12, 80, 2.1, "rgba(111,138,69,.25)");
    patch.decor.blades.forEach(function (b) { c.beginPath(); c.moveTo(b.x, b.y); c.quadraticCurveTo(b.x + b.a * 6, b.y - b.h * .6, b.x + b.a * b.h, b.y - b.h); c.strokeStyle = "rgba(111,138,69,.3)"; c.lineWidth = 1; c.stroke(); });
  }
  function bent(k) { return { x: k.x + Math.cos(k.bendA) * k.bend * 8, y: k.y + Math.sin(k.bendA) * k.bend * 8, s: k.s, rot: k.rot + k.bend * .5, leaves: k.leaves, tint: k.tint, stemA: k.stemA, stemBend: k.stemBend, rare: k.rare }; }
  function renderUnder() {
    uctx.setTransform(DPR, 0, 0, DPR, 0, 0); uctx.clearRect(0, 0, W, H);
    drawBoard(uctx);
    uctx.save(); uctx.beginPath(); uctx.rect(F.x - 5, F.y - 5, F.w + 10, F.h + 10); uctx.clip();
    patch.clovers.forEach(function (k) {
      if (k.lifted) return;
      if (k.found) {   // pressed where it grew: a soft paper halo, a thin ink ring and its number, until the win lifts it
        uctx.save(); uctx.beginPath(); uctx.arc(k.x, k.y, k.s * 1.5, 0, TAU); uctx.fillStyle = "rgba(251,245,228,.8)"; uctx.fill();
        uctx.setLineDash([2.5, 3]); uctx.strokeStyle = k.rare ? "rgba(196,154,72,.95)" : "rgba(92,59,38,.75)"; uctx.lineWidth = k.rare ? 1.6 : 1; uctx.stroke(); uctx.restore();
        drawClover(uctx, k, { scale: 1.08 });
        uctx.fillStyle = "#5c3b26"; uctx.font = "italic 600 10.5px " + SERIF; uctx.textAlign = "center"; uctx.fillText(k.label || "", k.x, k.y + k.s * 1.5 + 11); return; }
      drawClover(uctx, k.bend ? bent(k) : k);
    });
    uctx.fillStyle = "rgba(92,59,38,.75)"; uctx.font = "italic 500 10px " + SERIF; uctx.textAlign = "center";
    if (0) patch.clovers.filter(function (k, i) { return i % 11 === 3 && !k.found && !k.lucky && !found.some(function (f) { return Math.hypot(f.x - k.x, f.y - k.y) < 70; }); }).slice(0, 5).forEach(function (k, i) {
      var a = k.rot + k.stemA + Math.PI * .8, x1 = k.x + Math.cos(a) * k.s * 1.2, y1 = k.y + Math.sin(a) * k.s * 1.2, x2 = k.x + Math.cos(a) * k.s * 2.1, y2 = k.y + Math.sin(a) * k.s * 2.1;
      uctx.beginPath(); uctx.moveTo(x1, y1); uctx.lineTo(x2, y2); uctx.strokeStyle = "rgba(92,59,38,.6)"; uctx.lineWidth = .8; uctx.stroke();
      uctx.fillText("fig. " + (i * 7 + 3), x2 + Math.cos(a) * 9, y2 + Math.sin(a) * 6 + 3); });
    uctx.restore();
  }

  // ---------------- frame loop ----------------
  var anims = [], raf = 0, lastT = 0;
  function kick() { if (!raf && patch) { lastT = performance.now(); raf = requestAnimationFrame(frame); } }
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
    if (!REDUCED && patch.beetles.length && !document.hidden) { walk(dt); moving = true; }
    draw();
    if (moving) raf = requestAnimationFrame(frame);
  }
  // ---------------- the beetles ----------------
  var bendTick = 0;
  function clearOf(b) { return b.size * .5 + 26; }   // how far a beetle keeps from any lucky clover
  function luckyNear(x, y, r) { return patch.clovers.some(function (k) { return k.lucky && !k.found && Math.hypot(k.x - x, k.y - y) < r + k.s; }); }
  function newTarget(b) { var P = patch.rect, t = 0, x, y;
    do { var a = b.a + rr(-1.4, 1.4), d = rr(50, 130); x = b.x + Math.cos(a) * d; y = b.y + Math.sin(a) * d; t++; }
    while ((x < P.x + 20 || x > P.x + P.w - 20 || y < P.y + 20 || y > P.y + P.h - 20 || luckyNear(x, y, clearOf(b))) && t < 60);
    if (t >= 60) { x = b.x; y = b.y; b.pause = rr(60, 160); } b.tx = x; b.ty = y; }
  function walk(dt) {
    var changed = false;
    patch.beetles.forEach(function (b) {
      if (b.rest) { b.rest -= dt; if (b.rest <= 0) { b.rest = 0; b.hint = null; b.pause = 0; newTarget(b); } return; }
      if (b.pause > 0) { b.pause -= dt; if (b.pause <= 0) newTarget(b); return; }
      if (!b.tx && !b.hint) newTarget(b);
      var tx = b.hint ? b.hint.x : b.tx, ty = b.hint ? b.hint.y : b.ty;
      var dx = tx - b.x, dy = ty - b.y, d = Math.hypot(dx, dy);
      if (d < 3) { if (b.hint) { b.rest = b.hint.found ? 1 : 260; } else b.pause = rr(70, 260); return; }
      var want = Math.atan2(dy, dx), da = Math.atan2(Math.sin(want - b.a), Math.cos(want - b.a)); b.a += da * Math.min(1, (b.hint ? .1 : .06) * dt);
      var sp = (b.hint ? .9 : .4) * dt * (Math.abs(da) > 1 ? .4 : 1); b.x += Math.cos(b.a) * sp; b.y += Math.sin(b.a) * sp; b.step += .5 * dt;
      if (!b.hint) patch.clovers.forEach(function (k) { if (!k.lucky || k.found) return; var q = Math.hypot(b.x - k.x, b.y - k.y), keep = clearOf(b) + k.s * .6; if (q < keep) { b.x += (b.x - k.x) / q * 1.2 * dt; b.y += (b.y - k.y) / q * 1.2 * dt; b.tx = 0; } });
    });
    patch.litter.forEach(function (it) { if (it.gone) return; var near = patch.beetles.some(function (b) { return Math.hypot(b.x - it.x, b.y - it.y) < it.L * .5 + b.size * .4 && !b.rest && b.pause <= 0; });
      it.swayV = (it.swayV || 0) + (near ? .004 * Math.sin(performance.now() / 90 + it.seed) : 0) - (it.sway || 0) * .04; it.swayV *= .92; it.sway = (it.sway || 0) + it.swayV * dt; });
    patch.clovers.forEach(function (k) { if (k.found) return; var bb = null; patch.beetles.forEach(function (b) { if (!b.rest && Math.hypot(b.x - k.x, b.y - k.y) < k.s + b.size * .45) bb = b; });
      var target = bb ? .35 : 0; if (bb) k.bendA = Math.atan2(k.y - bb.y, k.x - bb.x);
      var nb = (k.bend || 0) + (target - (k.bend || 0)) * .12; if (Math.abs(nb - (k.bend || 0)) > .004) changed = true; k.bend = nb < .01 ? 0 : nb; });
    if (changed && ++bendTick % 3 === 0) renderUnder();
  }
  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(under, 0, 0);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(F.x - 6, F.y - 6, F.w + 12, F.h + 12); ctx.clip();
    patch.litter.forEach(function (it) { if (!it.gone) drawLitter(ctx, it); });
    patch.beetles.forEach(function (b) { if (!b.away) FL.beetle(ctx, b.id, b.x, b.y, b.size, b.a, b.step); });
    ctx.restore();
    anims.forEach(function (a) { if (a.draw) a.draw(ctx); });
  }

  // ---------------- input: sweep and tap ----------------
  var ptr = null, lastBuzz = 0;
  function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function segDist(px, py, ax, ay, bx, by) { var dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - (ax + dx * t), py - (ay + dy * t)); }
  function sweep(ax, ay, bx, by, ms) {
    var dx = bx - ax, dy = by - ay, sp = Math.hypot(dx, dy) / Math.max(8, ms) * 16.67;
    if (sp < .3) return 0;
    var ux = dx / (Math.hypot(dx, dy) || 1), uy = dy / (Math.hypot(dx, dy) || 1), moved = 0;
    for (var i = patch.litter.length - 1; i >= 0; i--) {
      var it = patch.litter[i]; if (it.gone) continue;
      var reach = 20 + it.L * .42, d = segDist(it.x, it.y, ax, ay, bx, by);
      if (d > reach) continue;
      var f = 1 - d / reach, push = Math.min(14, sp * .9) * f;
      it.vx += ux * push + (Math.random() - .5) * 1.2 * f; it.vy += uy * push + (Math.random() - .5) * 1.2 * f;
      var side = (it.x - ax) * uy - (it.y - ay) * ux;
      it.w += (side > 0 ? 1 : -1) * Math.min(.18, sp * .012) * f + (Math.random() - .5) * .04;
      it.lift = Math.min(1, it.lift + sp * .06 * f); it.tv += sp * .02 * f;
      moved += f;
    }
    if (moved > .2) { SND.rustle(Math.min(4, sp * .25 * Math.min(3, moved))); var now = performance.now(); if (now - lastBuzz > 160) { lastBuzz = now; SND.buzz("select"); } kick(); }
    return moved;
  }
  var hold = window.HOUSE_KIT && HOUSE_KIT.hold ? HOUSE_KIT.hold({ end: function () { ptr = null; } }) : null;
  cv.addEventListener("pointerdown", function (e) {
    if (!patch || patch.done) return;
    if (hold && hold.start(e) === false) return;
    try { cv.setPointerCapture(e.pointerId); } catch (x) { /* fine */ }
    SND.ctx();
    var p = pos(e); ptr = { id: e.pointerId, x0: p[0], y0: p[1], x: p[0], y: p[1], t0: performance.now(), t: performance.now(), dist: 0 };
  });
  cv.addEventListener("pointermove", function (e) {
    if (!ptr || e.pointerId !== ptr.id) return;
    var list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!list.length) list = [e];
    list.forEach(function (ev) { var p = pos(ev), now = ev.timeStamp || performance.now(), ms = Math.max(4, now - ptr.t);
      ptr.dist += Math.hypot(p[0] - ptr.x, p[1] - ptr.y);
      if (ptr.dist > 8) sweep(ptr.x, ptr.y, p[0], p[1], ms);
      ptr.x = p[0]; ptr.y = p[1]; ptr.t = now; });
  });
  function endPtr(e) {
    if (!ptr || e.pointerId !== ptr.id) return; var p = ptr; ptr = null; if (hold) hold.clear();
    if (p.dist < 10 && performance.now() - p.t0 < 500) tap(p.x0, p.y0);
  }
  cv.addEventListener("pointerup", endPtr);
  cv.addEventListener("pointercancel", function () { ptr = null; if (hold) hold.cancel(); });

  function litterAt(x, y) { for (var i = patch.litter.length - 1; i >= 0; i--) { var it = patch.litter[i]; if (!it.gone && it.alpha > .5 && litterCovers(it, x, y, -3)) return it; } return null; }
  function tap(x, y) {
    if (patch.done) return;
    var lit = litterAt(x, y);
    if (lit) { var a = Math.atan2(lit.y - y, lit.x - x) + (Math.random() - .5); lit.vx += Math.cos(a) * 5; lit.vy += Math.sin(a) * 5; lit.w += (Math.random() - .5) * .24; lit.lift = .8; lit.tv += .2; SND.rustle(1.2); SND.buzz("select"); kick(); return; }
    var best = null, bd = 1e9;
    patch.clovers.forEach(function (k) { if (k.found) return; var d = Math.hypot(k.x - x, k.y - y), reach = k.s * (k.lucky ? 1.35 : 1.05), bias = k.lucky ? 6 : 0; if (d < reach && d - bias < bd) { bd = d - bias; best = k; } });
    if (!best) return;
    if (best.lucky) collect(best);
    else { note(best.kind === "peek" ? "a neighbour's leaf, peeking in" : best.kind === "split" ? "one leaf, nibbled in two" : best.kind === "fold" ? "three leaves, one folded" : "three leaves", best.x, best.y - best.s * .6); SND.pip(); }
  }
  var noteTimer = 0;
  function note(text, x, y) {
    var n = $("note"); n.textContent = text; n.hidden = false; n.style.opacity = 1;
    n.style.left = Math.max(90, Math.min(W - 90, x)) + "px"; n.style.top = Math.max(40, y) + "px";
    clearTimeout(noteTimer); noteTimer = setTimeout(function () { n.style.opacity = 0; noteTimer = setTimeout(function () { n.hidden = true; }, 500); }, 1700);
  }
  function entryOf(k) {
    var under = UNDER[k.under] || "under the blossoms";
    return { n: S.count + 1, spot: SPOTS[(patch.seed + found.length * 3) % SPOTS.length], label: under + (k.notes[0] ? ", " + k.notes[0] : ""), tint: k.tint, rot: +(k.rot.toFixed(2)), d: today(),
      lv: k.leaves.map(function (lf) { return [+lf.ang.toFixed(2), +(lf.len / k.s).toFixed(2), +(lf.wid / k.s).toFixed(2), lf.fold ? +lf.fold.toFixed(2) : 0]; }) };
  }
  function collect(k, quiet) {
    k.found = true; found.push(k);
    patch.beetles.forEach(function (b) { if (b.hint === k) { b.hint = null; b.rest = 0; newTarget(b); } });
    if (k.rare) {
      var sp = CLOVER_RARE.get(k.rare), spot = SPOTS[(patch.seed + 5) % SPOTS.length];
      if (!S.rare[k.rare]) S.rare[k.rare] = { d: today(), spot: spot, under: UNDER[k.under] || "" };
      k.label = "PL. " + CLOVER_RARE.ROMAN[RL.indexOf(sp)];
      if (!quiet) { note("A rare find: " + sp.name.replace(", the legend", "") + "!", k.x, k.y - k.s * 1.7); SND.chime([784, 988, 1175, 1568, 1976], .11, .08); SND.buzz("medium"); }
    } else {
      var e = entryOf(k); S.count++; S.recent.push(e); if (S.recent.length > 120) S.recent.splice(0, S.recent.length - 120); if (!S.since) S.since = e.d;
      k.label = "No. " + e.n;
      if (!quiet) { note("No. " + e.n + ", " + e.label, k.x, k.y - k.s * 1.6); SND.chime([784, 988, 1175]); SND.buzz("light"); }
    }
    S.cur && (S.cur.found = found.map(function (f) { return patch.clovers.indexOf(f); }));
    save(); renderUnder();
    if (!quiet) { var t0 = performance.now(); anims.push({ step: function (t) { this.p = Math.min(1, (t - t0) / 700); return this.p < 1; },
      draw: function (c) { var p = this.p || 0; c.save(); c.globalAlpha = 1 - p; c.strokeStyle = k.rare ? "#c49a48" : INK; c.lineWidth = 1.4; c.beginPath(); c.arc(k.x, k.y, k.s * (1.2 + p * 1.2), 0, TAU); c.stroke(); c.restore(); } }); }
    kick(); status();
    if (found.length >= patch.lucky && !quiet) setTimeout(finish, 900);
  }

  // ---------------- the win: ONE continuous build, tap to skip after 1.2 s ----------------
  var GRACE = 1200;
  function finish() {
    if (patch.done) return;
    patch.done = true; S.patches++; S.cur = null; save();
    SND.chime([523, 659, 784, 1047, 1319], .13); SND.buzz("medium"); SND.breeze();
    var t0 = performance.now(), timers = [], skipped = false;
    win = { t0: t0, timers: timers };
    var later = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    // 1. a breeze from the left clears the last blossoms, the beetles amble off the page
    patch.litter.forEach(function (it) { if (it.gone) return; later((it.x - F.x) / F.w * 900 + Math.random() * 200, function () { it.vx += 17 + Math.random() * 8; it.vy += Math.random() * 3.5 - 3; it.w += (Math.random() - .5) * .3; it.lift = 1; it.tv += .25; kick(); }); });
    patch.beetles.forEach(function (b) { b.hint = { x: W + 80, y: b.y - 40, found: true }; b.rest = 0; b.pause = 0; });
    // 2. the pressed clovers lift one by one and arc into the Journal button (same total time at every difficulty)
    var jb = $("journalBtn").getBoundingClientRect(), cr = cv.getBoundingClientRect(), tx = jb.left + jb.width / 2 - cr.left, ty = jb.top - cr.top + 6;
    var step = 1100 / Math.max(1, found.length);
    found.forEach(function (k, i) { var s0 = t0 + 900 + i * step;
      anims.push({ step: function (t) { if (t < s0) return true; if (!k.lifted) { k.lifted = true; renderUnder(); if (i) SND.chime([1047 + i * 120], .1, .05); if (i && i % 2 === 0) SND.buzz("light"); } this.p = Math.min(1, (t - s0) / 1300); return this.p < 1; },
        draw: function (c) { if (!k.lifted) return; var p = this.p || 0, up = Math.min(1, p / .3), fly = Math.max(0, (p - .3) / .7), e = fly * fly * (3 - 2 * fly);
          var x = k.x + (tx - k.x) * e, y = k.y - up * 14 + (ty - k.y) * e - Math.sin(Math.PI * e) * 60, sc = 1.08 + up * .3 - e * .8;
          c.save(); c.globalAlpha = 1 - Math.max(0, (p - .9) / .1); c.beginPath(); c.arc(x, y, k.s * sc * 1.45, 0, TAU); c.fillStyle = "rgba(252,247,232,.92)"; c.fill(); c.strokeStyle = "rgba(196,154,72,.9)"; c.lineWidth = 1.6; c.stroke();
          drawClover(c, { x: x, y: y, s: k.s, rot: k.rot + e * 1.2, leaves: k.leaves, tint: k.tint, stemA: k.stemA, stemBend: k.stemBend, rare: k.rare }, { scale: sc }); c.restore(); } }); });
    later(900 + 1100 + 1300, function () { var b = $("journalBtn"); b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
    kick();
    var end = 900 + 1100 + 1300 + 500;
    later(end, function () { showCard(); });
    later(GRACE, function () { if (win && !win.card) $("skipChip").hidden = false; });
    function onSkip(e) {
      if (!win || win.card) return;
      if (e.type === "keydown" && ["Enter", " ", "Escape"].indexOf(e.key) < 0) return;
      if (performance.now() - t0 < GRACE) return;
      if (e.type === "keydown") e.preventDefault();
      skipped = true; timers.forEach(clearTimeout);
      patch.litter.forEach(function (it) { it.gone = true; }); found.forEach(function (k) { k.lifted = true; }); anims = []; patch.beetles.forEach(function (b) { b.away = true; });
      renderUnder(); draw(); showCard();
    }
    win.off = function () { removeEventListener("pointerdown", onSkip, true); removeEventListener("keydown", onSkip, true); };
    addEventListener("pointerdown", onSkip, true); addEventListener("keydown", onSkip, true);
  }
  function showCard() {
    if (!win || win.card) return; win.card = performance.now(); win.off(); $("skipChip").hidden = true;
    patch.beetles.forEach(function (b) { b.away = true; });
    var rare = found.filter(function (k) { return k.rare; })[0], ords = found.length - (rare ? 1 : 0);
    $("winTitle").textContent = rare ? "A rare patch" : "Patch pressed";
    $("winLine").textContent = (ords ? ords + " lucky clover" + (ords === 1 ? "" : "s") + " into the journal. " : "") || "The patch is pressed.";
    var wr = $("winRare"); wr.hidden = !rare;
    if (rare) { var sp = CLOVER_RARE.get(rare.rare); wr.textContent = "Plate " + CLOVER_RARE.ROMAN[RL.indexOf(sp)] + " of the rare set: " + sp.name.replace(", the legend", "") + ". " + Object.keys(S.rare).length + " of 20 found."; }
    var c = $("winPic"), d = Math.min(2.5, window.devicePixelRatio || 1); c.width = 160 * d; c.height = 110 * d; var x = c.getContext("2d"); x.scale(d, d);
    if (rare) CLOVER_RARE.specimen(x, CLOVER_RARE.get(rare.rare), 80, 44, 20, { line: 1.1, stemW: 3 });
    else { var k = found[found.length - 1]; if (k) CJ_JOURNAL.pressed(x, { lv: k.leaves.map(function (lf) { return [lf.ang, lf.len / k.s, lf.wid / k.s, lf.fold]; }), rot: k.rot, tint: k.tint, n: 1 }, 80, 50, 26); }
    $("win").hidden = false; $("backCard").hidden = true;
    SND.buzz("success");
    setTimeout(function () { $("winNext").focus({ preventScroll: true }); }, 50);
  }
  function closeCard() { $("win").hidden = true; $("backCard").hidden = false; }
  $("admireBtn").onclick = closeCard;
  $("win").addEventListener("click", function (e) { if (e.target.id === "win" && win && performance.now() - win.card > 400) closeCard(); });
  $("backCard").onclick = function () { $("win").hidden = false; $("backCard").hidden = true; };
  $("winNext").onclick = function () { newPatch(); };
  $("winJournal").onclick = function () { var r = found.filter(function (k) { return k.rare; })[0]; CJ_JOURNAL.open(S, r ? { plate: r.rare } : null); };

  function status() {
    $("prog").innerHTML = '<span class="hs-l">Found</span> <span class="hs-v">' + found.length + " of " + (patch ? patch.lucky : 0) + "</span>";
    $("jcount").innerHTML = '<span class="hs-l">Lucky finds</span> <span class="hs-v">' + S.count + "</span>";
  }

  // ---------------- hint: the nearest beetle strolls over and rests on a lucky clover ----------------
  $("hintBtn").onclick = function () {
    if (!patch || patch.done) return;
    var left = patch.clovers.filter(function (c) { return c.lucky && !c.found; }); if (!left.length) return;
    var taken = patch.beetles.filter(function (b) { return b.hint && !b.hint.found; });
    if (taken.length) { note("The beetle is resting on one", taken[0].x, taken[0].y - 30); return; }
    var best = null, bd = 1e9, bk = null;
    left.forEach(function (k) { patch.beetles.forEach(function (b) { var d = Math.hypot(b.x - k.x, b.y - k.y); if (d < bd) { bd = d; best = b; bk = k; } }); });
    if (!best) return;
    best.hint = bk; best.pause = 0; best.rest = 0; SND.buzz("select"); SND.chime([659, 880], .12, .05);
    if (REDUCED) { best.x = bk.x; best.y = bk.y; best.rest = 400; draw(); }
    kick();
  };

  // ---------------- new patch, difficulty, continue ----------------
  function pickRare() {
    var got = Object.keys(S.rare).length, open = RL.filter(function (sp) { return !S.rare[sp.id] && (sp.id !== "seven" || got - (S.rare.seven ? 1 : 0) >= 15); });
    if (Q.get("rare") && CLOVER_RARE.get(Q.get("rare"))) return Q.get("rare");
    return open.length && Math.random() < 1 / 20 ? open[(Math.random() * open.length) | 0].id : null;
  }
  function start(seed, rareId, keep) {
    if (win) { win.timers.forEach(clearTimeout); win.off(); win = null; }
    $("win").hidden = true; $("backCard").hidden = true; $("skipChip").hidden = true; $("note").hidden = true;
    found = []; anims = []; layout();
    patch = generate(seed, rareId);
    if (keep && keep.found) keep.found.forEach(function (i) { var k = patch.clovers[i]; if (k && k.lucky && !k.found) { patch.litter.forEach(function (it) { if (Math.hypot(it.x - k.x, it.y - k.y) < it.L * .5 + k.s * 1.4) it.gone = true; }); k.found = true; found.push(k);
      k.label = k.rare ? "PL. " + CLOVER_RARE.ROMAN[RL.indexOf(CLOVER_RARE.get(k.rare))] : ""; } });
    if (!keep) S.cur = { seed: seed, rare: rareId, diff: diff, w: W, h: H, found: [] };
    save(); renderUnder(); status(); draw(); kick();
    tipLine();
  }
  function newPatch() { start((Math.random() * 2147483646 | 0) + 1, pickRare()); }
  var segs = document.querySelectorAll("#diffSeg button");
  function setDiff(d) { diff = d; S.diff = d; segs.forEach(function (b) { b.setAttribute("aria-checked", b.dataset.d === d ? "true" : "false"); }); }
  segs.forEach(function (b) { b.onclick = function () { if (b.dataset.d === diff && patch && !patch.done) return; setDiff(b.dataset.d); newPatch(); }; });
  $("newBtn").onclick = newPatch;
  $("journalBtn").onclick = function () { CJ_JOURNAL.open(S); };
  function setSound(on) { S.sound = on ? 1 : 0; SND.set(on); var b = $("soundBtn"); b.setAttribute("aria-pressed", on ? "true" : "false"); b.setAttribute("aria-label", on ? "Sound on" : "Sound off"); b.classList.toggle("off", !on); }
  $("soundBtn").onclick = function () { setSound(!SND.on); save(); };
  var rsT = 0;
  addEventListener("resize", function () { clearTimeout(rsT); rsT = setTimeout(function () { if (!patch) return; var oldW = W, oldH = H; layout();
    if (Math.abs(oldW - W) + Math.abs(oldH - H) > 40 && !patch.done) {   // a turn of the phone: a fresh patch for the new shape (finds so far stay in the journal; an unfound rare stays)
      var rareLeft = patch.rare && !found.some(function (k) { return k.rare; }) ? patch.rare : null; start((Math.random() * 2147483646 | 0) + 1, rareLeft); }
    else { renderUnder(); draw(); } }, 160); });

  // ---------------- how to play (first visit, and the "?" button): opens at the TOP ----------------
  function howPic() {
    var c = $("howPic"), d = Math.min(2.5, window.devicePixelRatio || 1); c.width = 300 * d; c.height = 120 * d; var x = c.getContext("2d"); x.scale(d, d);
    x.fillStyle = "#f8f0dc"; x.fillRect(0, 0, 300, 120);
    FL.clover(x, { x: 70, y: 56, s: 19, rot: .3, n: 3, tint: "#6b9a45", seed: 3, stemLen: 26 }, { line: 1.2, stemW: 3 });
    FL.clover(x, { x: 150, y: 56, s: 20, rot: .7, n: 4, tint: "#7fa650", seed: 5, stemLen: 26 }, { line: 1.2, stemW: 3 });
    x.save(); x.translate(232, 58); FL.blossom(x, 22, true, 4); x.restore();
    x.font = "italic 500 12px " + SERIF; x.fillStyle = "#8a6a4a"; x.textAlign = "center"; x.fillText("three leaves", 70, 108); x.fillText("lucky: four", 150, 108); x.fillText("sweep these", 232, 108);
    x.beginPath(); x.arc(150, 56, 32, 0, TAU); x.setLineDash([3, 4]); x.strokeStyle = INK; x.lineWidth = 1.4; x.stroke();
  }
  function openHelp() { var h = $("help"); if (!h.open) h.showModal(); $("helpTitle").focus({ preventScroll: true }); h.scrollTop = 0; }
  $("helpBtn").onclick = openHelp;
  $("help").addEventListener("click", function () { $("help").close(); });
  function tipLine() { var t = $("tip"); t.hidden = S.patches >= 3; }

  // ---------------- the backdrop: sage paper, pressed ferns that sway, drifting seeds ----------------
  function backdrop() {
    var s = $("backdrop"), w = innerWidth, h = innerHeight, o = [], col = ["#b7c690", "#a8ba80", "#c4cf9e"];
    function frond(x, y, len, ang, c, cls) {
      var p = "M0 0 Q" + (len * .5) + " " + (-len * .05) + " " + len + " 0", lv = "";
      for (var i = 1; i < 12; i++) { var t = i / 12, px = len * t, pl = len * .16 * (1 - t * .7), cx = (px + pl * .3).toFixed(1);
        lv += '<ellipse cx="' + cx + '" cy="' + (-pl * .45).toFixed(1) + '" rx="' + (pl * .5).toFixed(1) + '" ry="' + (pl * .18).toFixed(1) + '" transform="rotate(-38 ' + cx + ' ' + (-pl * .45).toFixed(1) + ')"/>' +
          '<ellipse cx="' + cx + '" cy="' + (pl * .45).toFixed(1) + '" rx="' + (pl * .5).toFixed(1) + '" ry="' + (pl * .18).toFixed(1) + '" transform="rotate(38 ' + cx + ' ' + (pl * .45).toFixed(1) + ')"/>'; }
      return '<g transform="translate(' + x + ' ' + y + ') rotate(' + ang + ')"><g class="sway ' + cls + '" fill="' + c + '"><path d="' + p + '" stroke="' + c + '" stroke-width="2" fill="none"/>' + lv + '</g></g>';
    }
    o.push(frond(-10, h * .3, 120, -20, col[0], "a"), frond(w + 10, h * .62, 130, 200, col[1], "b"), frond(-8, h * .9, 110, -50, col[2], "c"), frond(w + 6, h * .16, 100, 160, col[2], "a"));
    o.push('<g class="drift" fill="' + col[1] + '" opacity=".7"><circle cx="' + (w * .12) + '" cy="' + (h * .55) + '" r="3"/><circle cx="' + (w * .9) + '" cy="' + (h * .4) + '" r="2.5"/><circle cx="' + (w * .82) + '" cy="' + (h * .92) + '" r="3"/><circle cx="' + (w * .06) + '" cy="' + (h * .12) + '" r="2"/></g>');
    s.setAttribute("viewBox", "0 0 " + w + " " + h); s.innerHTML = o.join("");
  }
  // the title-plate ornament (left, house rule): a four-leaf that sways
  $("orn").innerHTML = '<svg viewBox="-20 -20 40 40"><path d="M0 0 Q5 10 3 18" stroke="#7a4e32" stroke-width="3.4" fill="none" stroke-linecap="round"/><path d="M0 0 Q5 10 3 18" stroke="#6f8a45" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    [45, 135, 225, 315].map(function (a) { return '<path transform="rotate(' + a + ')" d="M0 0 C2.2 -4.8 7.4 -9.6 11 -6 C12.6 -4 12 -1 10 0 C12 1 12.6 4 11 6 C7.4 9.6 2.2 4.8 0 0Z" fill="#7fa650" stroke="#7a4e32" stroke-width="1.5" stroke-linejoin="round"/>'; }).join("") + "</svg>";

  // ---------------- start ----------------
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });
  addEventListener("pagehide", function () { ptr = null; });
  CJ_JOURNAL.init(); setDiff(diff); setSound(S.sound !== 0); backdrop(); addEventListener("resize", backdrop);
  var readyOk; var READY = new Promise(function (ok) { readyOk = ok; });
  Promise.all([document.fonts && document.fonts.ready ? document.fonts.ready.catch(function () {}) : Promise.resolve(), FL.loadBeetles("img/beetles/")]).then(function () {
    howPic();
    var c = S.cur; layout();
    if (Q.get("seed")) start(+Q.get("seed") || 7, pickRare());
    else if (c && c.seed && c.diff === diff && Math.abs((c.w || 0) - W) + Math.abs((c.h || 0) - H) < 40) start(c.seed, c.rare || null, { found: c.found || [] });
    else newPatch();
    if (!S.helpSeen && !Q.get("nohelp")) { S.helpSeen = 1; save(); openHelp(); }
    readyOk(1);
  });

  // ---------------- test hooks ----------------
  window.__x = {
    ready: READY, get patch() { return patch; }, get save() { return S; },
    sweepAll: function () { patch.litter.forEach(function (it) { it.gone = true; }); draw(); },
    sweepSome: function (frac, sd) { var r2 = mulberry(sd || 5); patch.litter.forEach(function (it) { if (r2() < frac) it.gone = true; else { it.x += (r2() - .5) * 30; it.y += (r2() - .5) * 30; } }); draw(); },
    findOne: function () { var k = patch.clovers.filter(function (c) { return c.lucky && !c.found; })[0]; if (k) { patch.litter.forEach(function (it) { if (Math.hypot(it.x - k.x, it.y - k.y) < it.L * .5 + k.s * 1.3) it.gone = true; }); collect(k); } return !!k; },
    demoWin: function () { var left = patch.clovers.filter(function (c) { return c.lucky && !c.found; }); left.forEach(function (k, i) { collect(k, i < left.length - 1); }); },
    rarePatch: function (id) { start(((Math.random() * 1e9) | 0) + 1, id || "varieg"); },
    hint: function () { $("hintBtn").click(); },
    walkN: function (n) { for (var i = 0; i < n; i++) walk(1); renderUnder(); draw(); },
    openJournal: function (w) { CJ_JOURNAL.open(S, w); }, journalGo: function (i) { CJ_JOURNAL.go(i); },
    giveRare: function (ids) { (ids || RL.map(function (s) { return s.id; })).forEach(function (id, i) { S.rare[id] = { d: (i % 28 + 1) + " Dec", spot: SPOTS[i % SPOTS.length], under: "under a white blossom" }; }); save(); },
    info: function () { return { seed: patch.seed, clovers: patch.clovers.length, lucky: patch.lucky, litter: patch.litter.length, fixes: patch.fixes, vis: patch.vis, rare: patch.rare,
      decoys: patch.clovers.filter(function (k) { return k.kind !== "plain" && k.kind !== "lucky"; }).map(function (k) { return k.kind; }) }; },
  };
})();
