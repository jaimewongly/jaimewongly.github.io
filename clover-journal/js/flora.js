/* Clover Journal: the shared drawings (the game and the museum's Clover Cabinet load this file) (canvas 2D). Flat fills, the house brown line #7a4e32, no gloss.
 *   FL.clover(c, k, opt)       a clover (3 to 7 leaflets), the game's own leaflet shape, with rare-variant paint (opt.variant)
 *   FL.blossom(c, r, pink, seed)  a white-clover pom-pom head: a globe of little pea-flower florets, the older ones drooping
 *   FL.daisy(c, r, seed)       a lawn daisy (Bellis): two rings of pink-tipped rays round a domed yellow disc
 *   FL.buttercup(c, r, seed)   five cupped petals with darker throats, a ring of stamens, a green carpel boss
 *   FL.trefoil(c, L, seed)     a loose three-leaf sprig (litter), paler and larger than the growing clovers
 *   FL.loadBeetles(base), FL.beetle(...)  the Beetle Match drawings as images (img/beetles/*.svg)
 */
window.FL = (function () {
  "use strict";
  var INK = "#7a4e32", TAU = Math.PI * 2;
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ---------- clover leaflets ----------
  function leafletPath(c, len, wid, form) {
    var notch = form === "heart" ? .7 : .84, lobe = form === "heart" ? 1.18 : 1.05;
    c.beginPath(); c.moveTo(0, 0);
    if (form === "ruffle") {   // the plain outline, sampled and rippled along its normal
      var seg = [[0,0, len*.18,-wid*.5, len*.6,-wid*1.05, len*.92,-wid*.66], [len*.92,-wid*.66, len*1.05,-wid*.45, len,-wid*.1, len*.84,0],
        [len*.84,0, len,wid*.1, len*1.05,wid*.45, len*.92,wid*.66], [len*.92,wid*.66, len*.6,wid*1.05, len*.18,wid*.5, 0,0]], P = [];
      seg.forEach(function (q) { for (var i = 0; i < 24; i++) { var t = i / 24, u = 1 - t;
        P.push([u*u*u*q[0] + 3*u*u*t*q[2] + 3*u*t*t*q[4] + t*t*t*q[6], u*u*u*q[1] + 3*u*u*t*q[3] + 3*u*t*t*q[5] + t*t*t*q[7]]); } });
      for (var j = 0; j < P.length; j++) { var p0 = P[(j + P.length - 1) % P.length], p1 = P[(j + 1) % P.length], dx = p1[0] - p0[0], dy = p1[1] - p0[1], dl = Math.hypot(dx, dy) || 1;
        var fade = Math.min(1, j / 10, (P.length - j) / 10), rip = Math.sin(j * 1.05) * len * .045 * fade;
        c.lineTo(P[j][0] - dy / dl * rip, P[j][1] + dx / dl * rip); }
      c.closePath(); return;
    }
    c.bezierCurveTo(len * .18, -wid * .5, len * .6, -wid * lobe, len * .92, -wid * .66);
    c.bezierCurveTo(len * 1.05, -wid * .45, len * 1.0, -wid * .1, len * notch, 0);
    c.bezierCurveTo(len * 1.0, wid * .1, len * 1.05, wid * .45, len * .92, wid * .66);
    c.bezierCurveTo(len * .6, wid * lobe, len * .18, wid * .5, 0, 0); c.closePath();
  }
  function leaflet(c, lf, tint, o) {
    var len = lf.len, wid = lf.wid * (1 - .55 * (lf.fold || 0)), form = o.form, V = o.variant || "";
    c.save(); c.rotate(lf.ang);
    leafletPath(c, len, wid, form); c.fillStyle = tint; c.fill();
    c.save(); leafletPath(c, len, wid, form); c.clip();
    if (V === "purple") {   // purple heart, a green rim
      c.fillStyle = "#5e3f63"; c.beginPath(); c.ellipse(len * .5, 0, len * .42, wid * .62, 0, 0, TAU); c.fill();
    }
    if (V === "variegated") {   // cream streaks feathering out from the base, each leaflet its own
      var r = rng(lf.seed || 7);
      for (var s = 0; s < 6; s++) {   // tapered feathers, pointed at both ends, fanning along the veins
        var yb = (r() - .5) * wid * .3, yt = (r() - .5) * wid * 1.15, xt = len * (.55 + r() * .35), w = wid * (.06 + r() * .12);
        c.beginPath(); c.moveTo(len * (.08 + r() * .1), yb);
        c.quadraticCurveTo(len * .4, (yb + yt) / 2 - w, xt, yt); c.quadraticCurveTo(len * .4, (yb + yt) / 2 + w, len * (.08 + r() * .1), yb);
        c.fillStyle = s % 2 ? "#f4eccb" : "#ebe3b4"; c.fill();
      }
      // a cream margin on one side of the leaflet
      c.beginPath(); c.moveTo(len * .25, -wid * .9); c.quadraticCurveTo(len * .7, -wid * .55, len * 1.1, -wid * .1); c.lineTo(len * 1.2, -wid * 1.3); c.closePath(); c.fillStyle = "#f4eccb"; if (r() < .6) c.fill();
    }
    if (V === "frost") { c.fillStyle = "#eef1e6"; c.globalAlpha = .9; c.beginPath(); c.ellipse(len * .55, 0, len * .34, wid * .5, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
    if (V === "golden") { c.fillStyle = "#e8d46a"; c.beginPath(); c.ellipse(len * .78, 0, len * .32, wid * .9, 0, 0, TAU); c.fill(); }
    // the chevron watermark of white clover (its colour is the variety)
    var mark = o.mark || "#e4ebc4", mw = o.markW || 1;
    c.strokeStyle = mark; c.globalAlpha = o.markA || .8; c.lineWidth = Math.max(1.2, len * .1 * mw); c.lineCap = "round";
    c.beginPath(); c.moveTo(len * .72, -wid * .62); c.quadraticCurveTo(len * .4, 0, len * .72, wid * .62); c.stroke(); c.globalAlpha = 1;
    if (lf.fold > .05) { c.fillStyle = "rgba(255,250,225,.28)"; c.fillRect(0, 0, len * 1.2, wid * 1.3); }
    if (o.veins) {   // fine side veins for the big plate drawings
      c.strokeStyle = "rgba(60,80,30,.32)"; c.lineWidth = .8; c.beginPath();
      for (var v = 1; v <= 5; v++) { var x = len * v / 6.2; c.moveTo(x, 0); c.quadraticCurveTo(x + len * .1, -wid * .3, x + len * .16, -wid * .62 * Math.sin(Math.PI * (v / 6.2 + .08))); c.moveTo(x, 0); c.quadraticCurveTo(x + len * .1, wid * .3, x + len * .16, wid * .62 * Math.sin(Math.PI * (v / 6.2 + .08))); }
      c.stroke();
    }
    c.restore();
    leafletPath(c, len, wid, form); c.strokeStyle = INK; c.lineWidth = o.line || 1.25; c.lineJoin = "round"; c.stroke();
    c.beginPath(); c.moveTo(len * .06, 0); c.lineTo(len * .8, 0); c.strokeStyle = "rgba(60,80,30,.45)"; c.lineWidth = .9; c.stroke();
    if (lf.fold > .05) { c.beginPath(); c.moveTo(0, 0); c.lineTo(len * .84, 0); c.strokeStyle = INK; c.lineWidth = (o.line || 1.25) * .9; c.stroke(); }
    c.restore();
  }
  // k: { x, y, s, rot, n, tint, stemA, stemLen, leaves? } ; opt: { line, variant, form, mark, noStem, stemCol, veins, drops }
  function clover(c, k, opt) {
    opt = opt || {};
    var leaves = k.leaves;
    if (!leaves) { leaves = []; var r = rng(k.seed || 3); var base = TAU / k.n;
      for (var i = 0; i < k.n; i++) { var len = k.s * (.92 + r() * .14) * (k.small === i ? .8 : 1); leaves.push({ ang: i * base + (r() - .5) * .22, len: len, wid: len * (opt.form === "heart" ? .6 : .5 + r() * .06), fold: k.fold || 0, seed: (k.seed || 3) * 31 + i }); } }
    c.save(); c.translate(k.x, k.y); c.rotate(k.rot || 0);
    if (!opt.noStem) {
      var sl = k.stemLen || k.s * 1.35, a = k.stemA == null ? Math.PI * .5 : k.stemA, b = k.stemBend || 0;
      c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * sl * .5 + b, Math.sin(a) * sl * .5, Math.cos(a) * sl, Math.sin(a) * sl);
      c.strokeStyle = INK; c.lineWidth = opt.stemW || 3.6; c.lineCap = "round"; c.stroke(); c.strokeStyle = opt.stemCol || "#6f8a45"; c.lineWidth = (opt.stemW || 3.6) * .5; c.stroke();
    }
    for (var j = 0; j < leaves.length; j++) leaflet(c, leaves[j], k.tint || "#7fa650", opt);
    c.beginPath(); c.arc(0, 0, Math.max(1.6, k.s * .06), 0, TAU); c.fillStyle = INK; c.fill();
    if (opt.drops) opt.drops.forEach(function (d) { drop(c, d[0] * k.s, d[1] * k.s, d[2] * k.s); });
    c.restore();
    return leaves;
  }
  function drop(c, x, y, r) {   // a dew drop: pale water, ink rim, a dot of light (no streak)
    c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = "rgba(214,238,242,.92)"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1; c.stroke();
    c.beginPath(); c.arc(x + r * .25, y + r * .35, r * .55, 0, Math.PI); c.strokeStyle = "rgba(122,160,170,.6)"; c.lineWidth = .9; c.stroke();
    c.beginPath(); c.arc(x - r * .35, y - r * .35, r * .22, 0, TAU); c.fillStyle = "#fff"; c.fill();
  }

  // ---------- the pom-pom blossom (Trifolium repens flower head), drawn for PHONE size ----------
  // Round 2 review (Jaime, 2027-01-02): the 64-floret head read as blurry at 1x. Now a bold dome: one clear ink outline,
  // a ring of 12 big florets pointing out, 6 inside, 3 buds in the middle, three tones (white, cream, pink or blush tips),
  // and 4 drooping older florets under it. Still a clover head, but readable on a 390 px screen.
  function floretPath(c, L, w) {
    c.beginPath(); c.moveTo(0, -w * .55);
    c.bezierCurveTo(L * .45, -w * 1.05, L * .95, -w * .95, L, 0);
    c.bezierCurveTo(L * .95, w * .95, L * .45, w * 1.05, 0, w * .55); c.closePath();
  }
  // col null: only the outline (the bold silhouette pass); line: the floret's own soft line colour
  function floret(c, x, y, a, L, w, col, tip, lw, line) {
    c.save(); c.translate(x, y); c.rotate(a); floretPath(c, L, w);
    if (!col) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = "round"; c.stroke(); c.restore(); return; }
    c.fillStyle = col; c.fill();
    if (tip) { c.save(); c.clip(); c.fillStyle = tip; c.beginPath(); c.ellipse(L * .95, 0, L * .3, w * 1.2, 0, 0, TAU); c.fill(); c.restore(); }
    floretPath(c, L, w); c.strokeStyle = line || INK; c.lineWidth = lw; c.lineJoin = "round"; c.stroke();
    c.restore();
  }
  function blossom(c, r, pink, seed, opt) {
    opt = opt || {}; var R = rng(seed || 11), lw = Math.max(.9, r * .06);
    var white = pink ? "#fbe6ea" : "#fffcf4", cream = pink ? "#f1c3cf" : "#eee3c6", tip = pink ? "#e48aa2" : "#f4ead4", old = pink ? "#d9a3a0" : "#d6bd93";
    var soft = pink ? "rgba(170,90,100,.55)" : "rgba(150,110,80,.5)";
    if (opt.shadow !== false) { c.beginPath(); c.ellipse(r * .1, r * .16, r * .98, r * .9, 0, 0, TAU); c.fillStyle = "rgba(70,50,25,.13)"; c.fill(); }
    var off = R() * TAU, outer = [];
    for (var i = 0; i < 12; i++) outer.push(off + i / 12 * TAU + (R() - .5) * .1);
    // the older florets hang under the head and brown, as real white clover does
    for (var d = 0; d < 4; d++) { var a = Math.PI * .5 + (d - 1.5) * .42 + (R() - .5) * .12;
      floret(c, Math.cos(a) * r * .42, Math.sin(a) * r * .42, a, r * .62, r * .2, old, null, lw * .85); }
    // ONE bold outline round the whole head: the outer florets stroked thick first, then filled over, so only the
    // scalloped silhouette keeps its ink
    outer.forEach(function (oa) { floret(c, Math.cos(oa) * r * .36, Math.sin(oa) * r * .36, oa, r * .6, r * .21, null, null, lw * 2.3); });
    c.beginPath(); c.arc(0, 0, r * .8, 0, TAU); c.fillStyle = cream; c.fill();
    outer.forEach(function (oa) { floret(c, Math.cos(oa) * r * .36, Math.sin(oa) * r * .36, oa, r * .6, r * .21, white, tip, lw * .7, soft); });
    // inside it, soft-lined florets in two more rings, set between the last, so it reads as one full dome
    for (var j = 0; j < 8; j++) { var ma = off + (j + .5) / 8 * TAU;
      floret(c, Math.cos(ma) * r * .16, Math.sin(ma) * r * .16, ma, r * .48, r * .2, cream, pink ? tip : null, lw * .7, soft); }
    for (var q = 0; q < 5; q++) { var ia = off + q / 5 * TAU + .3;
      floret(c, Math.cos(ia) * r * .02, Math.sin(ia) * r * .02, ia, r * .32, r * .17, white, null, lw * .65, soft); }
  }
  // ---------- the lawn daisy (kept simple for phone size: one ring of 13 rays, a plain domed disc) ----------
  function petal(c, a, r0, L, w, fill, tip, lw) {
    c.save(); c.rotate(a);
    c.beginPath(); c.moveTo(r0, 0); c.bezierCurveTo(r0 + L * .3, -w, r0 + L * .9, -w * 1.05, r0 + L, -w * .2); c.quadraticCurveTo(r0 + L * 1.04, 0, r0 + L, w * .2);
    c.bezierCurveTo(r0 + L * .9, w * 1.05, r0 + L * .3, w, r0, 0); c.closePath(); c.fillStyle = fill; c.fill();
    if (tip) { c.save(); c.clip(); c.fillStyle = tip; c.fillRect(r0 + L * .8, -w * 1.2, L * .3, w * 2.4); c.restore(); }
    c.strokeStyle = INK; c.lineWidth = lw; c.stroke();
    c.restore();
  }
  function daisy(c, r, seed, opt) {
    opt = opt || {}; var R = rng(seed || 5), lw = Math.max(.85, r * .05);
    if (opt.shadow !== false) { c.beginPath(); c.ellipse(r * .1, r * .2, r * 1.02, r * .95, 0, 0, TAU); c.fillStyle = "rgba(70,50,25,.12)"; c.fill(); }
    var n = 13, off = R() * TAU;
    for (var i = 0; i < n; i++) petal(c, off + i / n * TAU + (R() - .5) * .08, r * .2, r * (.78 + R() * .1), r * .17, "#fffcf6", i % 3 ? "#f3b8c3" : null, lw);
    c.beginPath(); c.arc(0, 0, r * .32, 0, TAU); c.fillStyle = "#f2c23e"; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * 1.1; c.stroke();
    c.beginPath(); c.arc(r * .05, r * .06, r * .2, 0, TAU); c.fillStyle = "#e3a12a"; c.fill();
    c.beginPath(); c.arc(-r * .07, -r * .07, r * .11, 0, TAU); c.fillStyle = "#f8da6e"; c.fill();
  }

  // ---------- the buttercup: five clear cupped petals round a visible green-and-gold centre ----------
  function buttercup(c, r, seed, opt) {
    opt = opt || {}; var R = rng(seed || 9), lw = Math.max(.9, r * .06);
    if (opt.shadow !== false) { c.beginPath(); c.ellipse(r * .1, r * .2, r * 1.0, r * .95, 0, 0, TAU); c.fillStyle = "rgba(70,50,25,.13)"; c.fill(); }
    var off = R() * TAU;
    for (var i = 0; i < 5; i++) {
      c.save(); c.rotate(off + i / 5 * TAU);
      // one broad round petal, its base tucked under the centre
      var pp = function () { c.beginPath(); c.moveTo(r * .14, -r * .16);
        c.bezierCurveTo(r * .3, -r * .5, r * .96, -r * .56, r * .98, 0);
        c.bezierCurveTo(r * .96, r * .56, r * .3, r * .5, r * .14, r * .16); c.closePath(); };
      pp();
      c.fillStyle = "#f6c92e"; c.fill();
      // the cup: a deeper gold at the base, a pale rim where the petal curls up toward you
      c.save(); c.clip(); c.fillStyle = "#e0a020"; c.beginPath(); c.ellipse(r * .2, 0, r * .3, r * .36, 0, 0, TAU); c.fill();
      c.strokeStyle = "#fbe596"; c.lineWidth = r * .09; c.lineCap = "round"; c.beginPath(); c.arc(r * .34, 0, r * .56, -.75, .75); c.stroke(); c.restore();
      pp(); c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = "round"; c.stroke();
      c.restore();
    }
    // the centre: a ring of stamens round a green boss
    c.beginPath(); c.arc(0, 0, r * .3, 0, TAU); c.fillStyle = "#e89a1c"; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * .9; c.stroke();
    for (var k = 0; k < 9; k++) { var a = off + k / 9 * TAU; c.beginPath(); c.arc(Math.cos(a) * r * .22, Math.sin(a) * r * .22, r * .06, 0, TAU); c.fillStyle = "#fbd961"; c.fill(); }
    c.beginPath(); c.arc(0, 0, r * .13, 0, TAU); c.fillStyle = "#9dbc55"; c.fill(); c.strokeStyle = INK; c.lineWidth = lw * .8; c.stroke();
  }

  // ---------- a loose three-leaf sprig (litter) ----------
  function trefoil(c, L, seed) {
    var R = rng(seed || 13);
    c.beginPath(); c.ellipse(2, 3, L * .5, L * .42, 0, 0, TAU); c.fillStyle = "rgba(70,50,25,.1)"; c.fill();
    var k = { x: 0, y: 0, s: L * .42, rot: R() * TAU, n: 3, tint: ["#a9c97a", "#b3cf86", "#9fc270"][R() * 3 | 0], stemA: R() * TAU, stemLen: L * .62, stemBend: (R() - .5) * 8, seed: seed };
    clover(c, k, { mark: "#eef3d4", line: 1.2, stemCol: "#8aa858" });
  }

  // ---------- beetles (the Beetle Match artist's drawings, as images) ----------
  var BEETLE_IDS = ["ladybird", "golden", "jewel", "scarab", "tortoise", "rosalia", "tiger", "firefly", "rainbow-scarab", "malachite"], IMGS = {}, readyP = null;
  function loadBeetles(base) {
    if (readyP) return readyP;
    readyP = Promise.all(BEETLE_IDS.map(function (id) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { IMGS[id] = im; ok(); }; im.onerror = ok; im.src = (base || "img/beetles/") + id + ".svg"; }); }));
    return readyP;
  }
  function beetle(c, id, x, y, size, heading, step) {
    var im = IMGS[id]; if (!im) return;
    c.save(); c.translate(x, y); c.rotate(heading + Math.PI / 2);   // the art is head-up
    c.beginPath(); c.ellipse(size * .04, size * .07, size * .3, size * .38, 0, 0, TAU); c.fillStyle = "rgba(60,40,20,.18)"; c.fill();
    var wob = Math.sin(step || 0) * .05; c.rotate(wob);
    c.drawImage(im, -size / 2, -size / 2, size, size); c.restore();
  }

  return { INK: INK, rng: rng, clover: clover, leafletPath: leafletPath, blossom: blossom, daisy: daisy, buttercup: buttercup, trefoil: trefoil, drop: drop,
    beetle: beetle, beetleIds: BEETLE_IDS, loadBeetles: loadBeetles };
})();
