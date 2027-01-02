/* Cozy Arcade Museum: the Clover Cabinet, a display space in the Conservatory (2027-01-02; glow-up 2027-01-02 b).
 * A green-iron, brass-trimmed case under glass, like the glasshouse itself, holding the rare clovers found in Clover
 * Journal: 20 pressed specimens on herbarium cards, a "?" for each one not found yet, "N of 20" on the brass plaque.
 * The cards and the opened plate follow the museum's own plaque look (css/museum.css): the cream cells of the
 * collection books (warm-brown outline, the "?" pill, the name in the house's rounded bold), and the brass plaque card
 * (corner rosettes, the art in an ink-and-gold window, an eyebrow, the name, the cream "found" pill, the flourish, the
 * fact, "N of 20" between cream arrow buttons, the yellow Close). The botanist touches are the game's: the plate
 * numbers and the Latin in Playfair italic, the specimen on herbarium paper with its runner and a detail ring.
 * The drawings are the game's own (../clover-journal/js/flora.js and rare.js, CLOVER_RARE), read from its save
 * (cloverjournal.v1). Opened from the Conservatory (the lit cabinet by the pond, or "The Clover Cabinet" link), and by
 * museum.html?cabinet=1#conservatory (the game's journal links here). Sets window.MUSEUM_CLOVERS. */
(function () {
  "use strict";
  var INK = "#7a4e32", IRON = "#4f6f5f", IRON2 = "#3f5c4e", BRASS = "#e8c069", GOLD2 = "#b98a2c", TAU = Math.PI * 2;
  var dlg = null, grid = null, modal = null, at = -1, lastFocus = null;
  function ok() { return !!(window.CLOVER_RARE && window.FL); }
  function got() { return ok() ? CLOVER_RARE.read() : {}; }
  function count() { var r = got(), n = 0; (ok() ? CLOVER_RARE.LIST : []).forEach(function (sp) { if (r[sp.id]) n++; }); return { got: n, of: 20 }; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (ch) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]; }); }
  // a card's short name (the plate has the full one)
  var SHORT = { seven: "Seven-leaf", frost: "Silvered", chevron: "Chevron", long: "Long-stem", pinkbl: "Pink bloom", butter: "Buttercup", heart: "Heart-leaf", purple: "Purple-leaf" };
  function nmOf(sp) { return SHORT[sp.id] || sp.name; }
  var SERIF = "'Playfair Display', Georgia, serif";

  // ---------- the specimen, fitted to its box ----------
  // Each specimen is drawn once off screen to find how far its ink reaches, then drawn again, as vectors, scaled so it
  // fills the box (the tiny one stays small on purpose: it is the tiny one).
  var BOX = {};
  function reach(sp, runner) {
    var k = sp.id + (runner ? "r" : "");
    if (BOX[k]) return BOX[k];
    var N = 420, c = document.createElement("canvas"); c.width = N; c.height = N;
    var g = c.getContext("2d"); CLOVER_RARE.specimen(g, sp, 210, 200, 40, { runner: runner, line: 1.3, stemW: 3.4, veins: runner });
    var d = g.getImageData(0, 0, N, N).data, x0 = N, y0 = N, x1 = 0, y1 = 0;
    for (var y = 0; y < N; y += 2) for (var x = 0; x < N; x += 2) if (d[(y * N + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 <= x0) { x0 = 150; y0 = 150; x1 = 270; y1 = 270; }
    return (BOX[k] = { x: x0 - 2, y: y0 - 2, w: x1 - x0 + 4, h: y1 - y0 + 4 });
  }
  function fitSpecimen(c, sp, bx, by, bw, bh, fill, runner) {
    var b = reach(sp, runner), k = Math.min(bw * fill / b.w, bh * fill / b.h);
    if (sp.id === "tiny") k *= .62;
    c.save(); c.translate(bx + bw / 2, by + bh / 2); c.scale(k, k); c.translate(-(b.x + b.w / 2), -(b.y + b.h / 2));
    CLOVER_RARE.specimen(c, sp, 210, 200, 40, { runner: runner, line: 1.3, stemW: 3.4, veins: runner });
    c.restore();
  }
  // not found yet: a four-leaf's shape in one flat colour (as every museum book shows what is still to find); the legend
  // (the seven-leaf) keeps its secret, a plain four-leaf, inside a dotted gold ring
  function ghost(c, bx, by, bw, bh, legend) {
    var cx = bx + bw / 2, cy = by + bh / 2, s = Math.min(bw, bh) * .24;
    c.save(); c.translate(cx, cy); c.rotate(.3); c.fillStyle = legend ? "rgba(185,138,44,.34)" : "rgba(122,78,50,.2)";
    for (var q = 0; q < 4; q++) { c.save(); c.rotate(q * Math.PI / 2 + .78); FL.leafletPath(c, s * 1.5, s * .8); c.fill(); c.restore(); }
    c.restore();
    if (legend) { c.save(); c.strokeStyle = "#c49a48"; c.lineWidth = 1.6; c.setLineDash([2.5, 3.5]); c.beginPath(); c.arc(cx, cy, s * 1.85, 0, TAU); c.stroke(); c.restore(); }
  }
  function grain(c, w, h, n, seed) { var r = FL.rng(seed || 9); for (var i = 0; i < n; i++) { c.fillStyle = r() < .5 ? "rgba(160,120,70,.06)" : "rgba(255,255,255,.22)"; c.beginPath(); c.arc(r() * w, r() * h, .6 + r() * 1.3, 0, TAU); c.fill(); } }
  function sized(cv) {   // a canvas sized to its box at the screen's pixel density; returns its context in CSS pixels
    var r = cv.getBoundingClientRect(), d = Math.min(2.5, window.devicePixelRatio || 1), w = Math.max(1, r.width), h = Math.max(1, r.height);
    cv.width = Math.round(w * d); cv.height = Math.round(h * d); var c = cv.getContext("2d"); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, w, h);
    return { c: c, w: w, h: h };
  }

  // ---------- the cabinet: 20 herbarium cards in the iron case ----------
  function cards() {
    var R = got(), n = count().got;
    dlg.querySelector(".cc-plq small").innerHTML = n + " of 20 pressed<i> from Clover Journal</i>";
    grid.innerHTML = CLOVER_RARE.LIST.map(function (sp, i) {
      var have = !!R[sp.id], legend = sp.id === "seven";
      return '<button type="button" class="cc-c' + (have ? "" : " locked") + (legend && !have ? " legend" : "") + '" data-i="' + i + '" aria-label="' + (have ? esc(sp.name) : legend ? "The legend, not found yet" : "Not found yet") + '">' +
        '<span class="cc-no">' + CLOVER_RARE.ROMAN[i] + (legend && !have ? ' \u2726' : '') + '</span><span class="art"><canvas aria-hidden="true"></canvas>' + (have ? "" : '<span class="mu-q" aria-hidden="true">?</span>') + '</span>' +
        '<b>' + (have ? esc(nmOf(sp)) : legend ? "The legend" : "Not found") + '</b></button>';
    }).join("");
    paintCards();
  }
  function paintCards() {
    var R = got();
    grid.querySelectorAll(".cc-c").forEach(function (el) {
      var sp = CLOVER_RARE.LIST[+el.dataset.i], s = sized(el.querySelector("canvas"));
      if (R[sp.id]) fitSpecimen(s.c, sp, 0, 0, s.w, s.h, .96, false); else ghost(s.c, 0, 0, s.w, s.h, sp.id === "seven");
    });
    fitLabels();
  }
  function fitLabels() {   // one label size for the whole grid: the size the longest name fits at
    var bs = grid.querySelectorAll(".cc-c b"); if (!bs.length) return;
    var px = 13; bs.forEach(function (b) { b.style.fontSize = ""; }); 
    var room = bs[0].parentNode.clientWidth - 14;
    bs.forEach(function (b) { while (px > 9.5 && b.scrollWidth > room) { px -= .5; bs.forEach(function (q) { q.style.fontSize = px + "px"; }); } });
  }

  // ---------- the opened plate: the museum's plaque card ----------
  function plateHtml(i) {
    var sp = CLOVER_RARE.LIST[i], f = got()[sp.id], have = !!f, legend = sp.id === "seven", A = window.MUSEUM_ART, IC = (A && A.ICON) || {};
    var found = have ? "Found " + (f.d || "") + (f.spot ? ", " + f.spot : "") : "";
    return ["tl", "tr", "bl", "br"].map(function (k) { return '<i class="rz ' + k + '">' + (IC.rosette || "") + '</i>'; }).join("") +
      '<div class="art cc-pl' + (have ? "" : " locked") + '"><canvas aria-hidden="true"></canvas>' + (have ? "" : '<span class="mu-q" aria-hidden="true">?</span>') + '</div>' +
      '<p class="eyebrow">Plate ' + CLOVER_RARE.ROMAN[i] + ' \u00b7 Pressed rarity</p>' +
      '<h2 id="cc-pl-h">' + (have ? esc(sp.name.replace(", the legend", "")) : legend ? "The legend" : "Not found yet") + '</h2>' +
      (have ? '<p class="cc-lat">' + esc(sp.latin) + '</p><span class="from">' + esc(found.replace(/, $/, "")) + '</span>' : '<span class="from">' + (legend ? "The rarest of the set" : "Not pressed yet") + '</span>') +
      '<span class="flo">' + (IC.flourish || "") + '</span>' +
      '<p class="fact">' + esc(have ? sp.line + (f.under ? " It grew " + f.under.replace(/^grew /, "") + "." : "") : legend ? "The rarest leaf in any meadow. It shows itself only to a well-kept journal." : "Keep sweeping in Clover Journal: about one patch in twenty holds a rarity.") + '</p>' +
      '<div class="nav"><button type="button" data-step="-1" aria-label="Previous plate">' + (IC.back || "&lsaquo;") + '</button><span>' + (i + 1) + ' of 20</span><button type="button" data-step="1" aria-label="Next plate">' + (IC.next || "&rsaquo;") + '</button></div>' +
      '<button type="button" class="close" data-close>Close</button>';
  }
  function paintPlate() {
    var sp = CLOVER_RARE.LIST[at], have = !!got()[sp.id], cv = modal.querySelector(".cc-pl canvas"); if (!cv) return;
    var s = sized(cv), c = s.c;
    grain(c, s.w, s.h, 160, 9 + at);
    c.strokeStyle = "rgba(122,78,50,.45)"; c.lineWidth = .8; c.strokeRect(6.5, 6.5, s.w - 13, s.h - 13);
    if (!have) { ghost(c, s.w * .2, s.h * .2, s.w * .6, s.h * .6, sp.id === "seven"); return; }
    // the specimen on its sheet, runner and all; a detail ring top right (fig. b) and a little scale bar, as on the game's plate
    var ring = Math.min(34, s.h * .17);
    fitSpecimen(c, sp, 10, 14 + ring * .5, s.w - 20, s.h - 34 - ring * .5, .88, true);
    var dx = s.w - ring - 12, dy = ring + 12;
    c.beginPath(); c.arc(dx, dy, ring, 0, TAU); c.fillStyle = "#fbf4e2"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.stroke();
    c.save(); c.beginPath(); c.arc(dx, dy, ring - 1, 0, TAU); c.clip(); c.translate(dx - ring * .86, dy + ring * .1); c.rotate(-.35);
    var L = ring * 1.8;
    FL.clover(c, { x: 0, y: 0, s: L, rot: 0, n: 1, tint: sp.tint || "#7fa650", leaves: [{ ang: 0, len: L, wid: L * (sp.form === "heart" ? .6 : .52), fold: sp.fold ? .6 : 0, seed: 91 }] }, { variant: sp.variant, form: sp.form, mark: sp.mark, markW: sp.markW, markA: sp.markA, veins: true, noStem: true, line: 1.5, drops: sp.drops ? [[.55, 0, .22]] : null });
    c.restore();
    c.font = "italic 600 10.5px " + SERIF; c.fillStyle = "#5c3b26"; c.textAlign = "right"; c.textBaseline = "middle"; c.fillText("fig. b", dx - ring - 5, dy - ring * .45);
    c.textAlign = "left"; c.fillText("fig. a", 14, 20);
    c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(s.w - 70, s.h - 14); c.lineTo(s.w - 18, s.h - 14);
    for (var t = 0; t <= 4; t++) { c.moveTo(s.w - 70 + t * 13, s.h - 17); c.lineTo(s.w - 70 + t * 13, s.h - 11); } c.stroke();
    c.font = "500 8.5px " + SERIF; c.fillStyle = "#8a6a4a"; c.textAlign = "center"; c.fillText("1 cm", s.w - 44, s.h - 23);
  }
  function openPlate(i) {
    if (at < 0) lastFocus = document.activeElement;
    at = (i + 20) % 20; modal.hidden = false;
    var card = modal.querySelector(".mu-card"); card.innerHTML = plateHtml(at); card.scrollTop = 0; card.focus({ preventScroll: true });
    paintPlate();
  }
  function closePlate() { if (at < 0) return; at = -1; modal.hidden = true; modal.querySelector(".mu-card").innerHTML = ""; if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true }); }

  var GLASS = "data:image/svg+xml," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="65" height="85"><rect width="65" height="85" fill="#dceee9"/><path d="M0,0 H65 M0,0 V85" stroke="' + IRON + '" stroke-width="5" opacity=".55"/><path d="M0,0 H65 M0,0 V85" stroke="' + BRASS + '" stroke-width="1.4" opacity=".7"/></svg>');
  var CSS = ".cc-dlg{border:0;padding:0;margin:0;width:100vw;max-width:100vw;height:100%;max-height:100%;background:#dceee9 url(\"" + GLASS + "\");color:#7a4e32;display:none;flex-direction:column;align-items:center;overflow:hidden;font-family:var(--font)}" +
    ".cc-dlg[open]{display:flex}.cc-dlg::backdrop{background:#dceee9}" +
    ".cc-h{margin:calc(env(safe-area-inset-top) + 10px) 0 0;font:italic 700 24px " + SERIF.replace(/'/g, "'") + ";color:#4f6b2e;outline:none;text-align:center;background:#f6eed9;border:2.5px solid #7a4e32;border-radius:999px;padding:2px 18px 4px;box-shadow:0 3px 0 #7a4e32}" +
    ".cc-stage{flex:1;min-height:0;width:100%;max-width:520px;display:flex;flex-direction:column;padding:10px 8px 0}" +
    // the case: green iron, an arched top, a cream backboard; the brass plaque (the museum's own, .mu-brass) at its head
    ".cc-case{flex:1;min-height:0;display:flex;flex-direction:column;background:" + IRON + ";border:3px solid #7a4e32;border-radius:50% 50% 12px 12px / 46px 46px 12px 12px;padding:22px 9px 9px;position:relative;box-shadow:0 4px 0 #7a4e32}" +
    ".cc-case::before{content:'';position:absolute;left:50%;top:5px;width:34px;height:17px;margin-left:-17px;border-radius:17px 17px 0 0;background:" + BRASS + ";border:2px solid #7a4e32;border-bottom:0}" +
    ".cc-back-board{flex:1;min-height:0;display:flex;flex-direction:column;background:#f6eed9;border:2.5px solid #7a4e32;border-radius:10px;padding:8px 7px 6px}" +
    ".cc-dlg .mu-brass{width:100%;margin:0 0 8px;cursor:default;min-height:0;padding:6px 12px}.cc-dlg .mu-brass:active{transform:none;box-shadow:0 3px 0 var(--ink)}" +
    ".cc-dlg .mu-brass .t{text-align:center}.cc-plq svg{width:22px;height:22px;flex:none}" +
    ".cc-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(5,1fr);gap:6px}" +
    // a card: the museum book's cream cell, a herbarium sheet inside it
    ".cc-c{min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;padding:4px 3px 4px;border-radius:12px;background:#fffdf8;border:2.5px solid #7a4e32;cursor:pointer;position:relative;font:inherit;color:inherit}" +
    ".cc-c:active{transform:translateY(2px)}.cc-c.locked{background:#efe6cf}.cc-c.legend{background:#f3e2ae;border:3px solid #b98a2c;box-shadow:inset 0 0 0 1.5px #e8c069}.cc-c.legend .cc-no{color:#8a5f1c;font-weight:700}" +
    ".cc-c .art{flex:1;min-height:0;width:100%;position:relative;display:block;margin-top:9px}.cc-c canvas{position:absolute;inset:0;width:100%;height:100%;display:block}" +
    ".cc-c .mu-q{min-width:22px;height:22px;line-height:18px;border-radius:11px;font-size:14px;border-width:2px}" +
    ".cc-c b{flex:none;max-width:calc(100% - 8px);font-size:13px;font-weight:900;line-height:1.1;white-space:nowrap;margin-top:1px}.cc-c.locked b{color:var(--soft);font-weight:800}.cc-c.legend b{color:" + GOLD2 + "}" +
    ".cc-no{position:absolute;left:6px;top:3px;font:italic 600 10px " + SERIF + ";color:#a9875a;z-index:1}" +
    ".cc-tip{flex:none;margin:6px 0 0;text-align:center;font-size:12.5px;font-weight:800;color:var(--soft)}" +
    ".cc-legs{flex:none;display:flex;justify-content:space-between;padding:0 26px;height:14px}.cc-legs i{width:12px;height:14px;background:" + IRON2 + ";border:2.5px solid #7a4e32;border-top:0;border-radius:0 0 4px 4px}" +
    ".cc-btns{display:flex;gap:12px;align-items:center;justify-content:center;padding:8px 12px calc(env(safe-area-inset-bottom) + 12px)}" +
    ".cc-back{font:900 15px var(--font);color:#7a4e32;background:#fffdf8;border:2.5px solid #7a4e32;border-radius:22px;padding:0 18px;box-shadow:0 3px 0 #7a4e32;min-height:44px;cursor:pointer}.cc-back:active{transform:translateY(3px);box-shadow:none}" +
    ".cc-play{font:900 14px var(--font);color:#fffdf8;background:#4f6f5f;border:2.5px solid #7a4e32;border-radius:22px;padding:0 16px;min-height:44px;display:inline-flex;align-items:center;box-shadow:0 3px 0 #7a4e32}.cc-play:active{transform:translateY(3px);box-shadow:none}" +
    // the plate: the museum's plaque card (.mu-card) over a dimmed page, its art window taller for a whole specimen
    ".cc-modal{position:fixed;inset:0;z-index:3;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(122,78,50,.45);overflow-y:auto}" +
    ".cc-modal .mu-card .art.cc-pl{height:min(250px,34vh);background:#fbf4e2}.cc-modal .mu-card .art.cc-pl canvas{position:absolute;inset:0;width:100%;height:100%}" +
    ".cc-modal .mu-card .art.cc-pl.locked{background:#efe6cf}" +
    ".cc-lat{margin:2px 0 0;font:italic 600 14px " + SERIF + ";color:#6b4a2a}" +
    ".cc-back,.cc-play{white-space:nowrap}@media (max-width:350px){.cc-w{display:none}.cc-back{padding:0 16px;font-size:14px}.cc-play{font-size:12.5px}.cc-btns{gap:8px;padding-left:6px;padding-right:6px}}" +
    "@media (max-height:700px){.cc-h{font-size:20px;margin-top:calc(env(safe-area-inset-top) + 6px)}.cc-stage{padding-top:6px}.cc-case{padding:18px 6px 6px}.cc-back-board{padding:5px 5px 5px}.cc-dlg .mu-brass{margin-bottom:5px;padding:3px 10px}.cc-tip,.cc-legs{display:none}.cc-grid{gap:4px}.cc-c{padding:2px 2px 3px;border-width:2px;border-radius:10px}.cc-c .art{margin-top:6px}.cc-no{font-size:8.5px;top:1px;left:4px}.cc-c .mu-q{min-width:17px;height:17px;line-height:13px;font-size:11px;border-width:1.5px}.cc-btns{padding:6px 10px calc(env(safe-area-inset-bottom) + 8px)}}" +
    "@media (min-width:560px){.cc-c b{font-size:15px}.cc-modal .mu-card .art.cc-pl{height:min(300px,36vh)}}" +
    // the cabinet in the Conservatory: its little clover sways, gently
    "@keyframes cc-sway{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}}.cv-cab .cc-sway{transform-box:fill-box;transform-origin:50% 100%;animation:cc-sway 4.5s ease-in-out infinite}" +
    "@media (prefers-reduced-motion:reduce){.cv-cab .cc-sway{animation:none}}";
  function build() {
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var IC = (window.MUSEUM_ART && MUSEUM_ART.ICON) || {};
    dlg = document.createElement("dialog"); dlg.className = "cc-dlg"; dlg.setAttribute("aria-labelledby", "cc-h");
    dlg.innerHTML = '<h2 id="cc-h" class="cc-h" tabindex="-1">The Clover Cabinet</h2>' +
      '<div class="cc-stage"><div class="cc-case"><div class="cc-back-board"><div class="mu-brass cc-plq">' + LEAF4 + '<span class="t">Rare clovers<small></small></span></div>' +
      '<div class="cc-grid"></div><p class="cc-tip">Tap a specimen for its plate</p></div></div><div class="cc-legs"><i></i><i></i></div></div>' +
      '<div class="cc-btns"><a class="cc-play" href="../clover-journal/">Play Clover Journal</a><button type="button" class="cc-back">Back<span class="cc-w"> to the glasshouse</span></button></div>' +
      '<div class="cc-modal" hidden><div class="mu-card" tabindex="-1" role="document" aria-labelledby="cc-pl-h"></div></div>';
    document.body.appendChild(dlg); grid = dlg.querySelector(".cc-grid"); modal = dlg.querySelector(".cc-modal");
    dlg.querySelector(".cc-back").onclick = function () { dlg.close(); };
    grid.addEventListener("click", function (e) {
      var b = e.target.closest(".cc-c"); if (!b) return;
      openPlate(+b.dataset.i); try { if (window.cozyHaptic) window.cozyHaptic("select"); } catch (q) { /* fine */ }
    });
    modal.addEventListener("click", function (e) {
      var s = e.target.closest("[data-step]");
      if (s) { openPlate(at + +s.dataset.step); return; }
      if (e.target.closest("[data-close]") || e.target === modal) closePlate();
    });
    dlg.addEventListener("cancel", function (e) { if (at >= 0) { e.preventDefault(); closePlate(); } });
    dlg.addEventListener("close", function () { closePlate(); });
    addEventListener("resize", function () { if (dlg.open) { paintCards(); if (at >= 0) paintPlate(); } });
  }
  function open() {
    if (!ok()) return;
    if (!dlg) build();
    if (!dlg.open) dlg.showModal();
    dlg.querySelector(".cc-h").focus({ preventScroll: true }); dlg.scrollTop = 0;
    cards();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (dlg.open) fitLabels(); });
  }
  // the brass plaque's little picture: a four-leaf, pressed
  var LEAF4 = '<svg viewBox="-14 -14 28 28" aria-hidden="true">' + [45, 135, 225, 315].map(function (a) { return '<path transform="rotate(' + a + ') scale(.95)" d="M0 0 C2.2 -4.8 7.4 -9.6 11 -6 C12.6 -4 12 -1 10 0 C12 1 12.6 4 11 6 C7.4 9.6 2.2 4.8 0 0Z" fill="#7fa650" stroke="' + INK + '" stroke-width="1.8"/>'; }).join("") + '</svg>';
  // the cabinet in the Conservatory: a little lit display case on the bank, a four-leaf in its window, a brass nameplate
  var ICON = '<svg viewBox="0 0 64 84" aria-hidden="true">' +
    '<path d="M6,24 Q32,-2 58,24 V70 H6Z" fill="' + IRON + '" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/>' +
    '<path d="M12,27 Q32,7 52,27 V64 H12Z" fill="#fff3c8" stroke="' + INK + '" stroke-width="1.8"/>' +
    '<path d="M32,12 V64 M12,44 H52" stroke="' + IRON + '" stroke-width="2.2" opacity=".9"/>' +
    '<g class="cc-sway"><path d="M22,58 Q21,50 23,44" fill="none" stroke="#6f8a45" stroke-width="2.2" stroke-linecap="round"/>' +
    [45, 135, 225, 315].map(function (a) { return '<path transform="translate(23 40) rotate(' + a + ') scale(.6)" d="M0 0 C2.2 -4.8 7.4 -9.6 11 -6 C12.6 -4 12 -1 10 0 C12 1 12.6 4 11 6 C7.4 9.6 2.2 4.8 0 0Z" fill="#7fa650" stroke="' + INK + '" stroke-width="2"/>'; }).join("") + '</g>' +
    '<rect x="35" y="31" width="13" height="10" rx="1.2" fill="#fffdf8" stroke="' + INK + '" stroke-width="1.2"/><rect x="35" y="48" width="13" height="10" rx="1.2" fill="#fffdf8" stroke="' + INK + '" stroke-width="1.2"/><path d="M38,36 h7 M38,53 h7" stroke="#7fa650" stroke-width="2.2" stroke-linecap="round"/>' +
    '<rect x="2" y="68" width="60" height="15" rx="3" fill="' + BRASS + '" stroke="' + INK + '" stroke-width="2.2"/>' +
    '<text x="32" y="78.6" text-anchor="middle" font-family="ui-rounded, \'SF Pro Rounded\', Nunito, \'Segoe UI\', system-ui, sans-serif" font-size="8.4" font-weight="900" letter-spacing=".5" fill="' + INK + '">CLOVERS</text></svg>';
  // museum.html?cabinet=1#conservatory (the game's journal links here) opens the cabinet over the glasshouse
  if (/[?&]cabinet=1/.test(location.search)) addEventListener("load", function () { setTimeout(function () { if (/conservatory/.test(location.hash)) open(); }, 300); });
  window.MUSEUM_CLOVERS = { open: open, count: count, ICON: ICON, get on() { return !!(dlg && dlg.open); } };
})();
