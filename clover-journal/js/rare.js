/* Clover Journal: the RARE SET of 20 specimens, and their botanical plates. Loaded by the game (the journal) and by the
 * museum's Clover Cabinet in the Conservatory (arcade/js/museum-clovers.js), so both draw them the same way.
 *   CLOVER_RARE.LIST            the 20, in plate order (PL. I to PL. XX)
 *   CLOVER_RARE.get(id)
 *   CLOVER_RARE.specimen(c, sp, x, y, s, opt)   the whole specimen: runner, roots, a side trefoil and the star
 *   CLOVER_RARE.plate(c, x, y, w, h, sp, o)     a plate card. o: { big, found: "2 Jan, the mill lawn" | null, serif }
 *   CLOVER_RARE.read()          the save's rare finds { id: { d, spot } } (read only, never throws)
 * Needs flora.js (window.FL). Save key: cloverjournal.v1 (the game's one save). */
window.CLOVER_RARE = (function () {
  "use strict";
  var INK = "#7a4e32", TAU = Math.PI * 2;
  var SERIF = "'Playfair Display', Georgia, 'Times New Roman', serif";
  var LIST = [
    { id: "five", name: "Five-leaf", latin: "Trifolium repens, quinquefoliate", n: 5, fig: "five leaflets, evenly set", line: "One in twenty thousand, they say." },
    { id: "six", name: "Six-leaf", latin: "T. repens, sexfoliate", n: 6, fig: "six leaflets round the crown", line: "Rarer still than the five." },
    { id: "seven", name: "Seven-leaf, the legend", latin: "T. repens, septemfoliate", n: 7, gold: 1, fig: "seven, the crown full", line: "The rarest leaf in any meadow." },
    { id: "varieg", name: "Variegated", latin: "T. repens f. variegata", n: 4, variant: "variegated", tint: "#86ad5a", mark: "#f4eccb", fig: "a leaflet, cream-streaked", line: "Cream streaks feather out from the base." },
    { id: "red", name: "Red-tinged", latin: "T. repens 'Sanguineum'", n: 4, tint: "#6f9a48", mark: "#a8323e", markW: 2.2, markA: .9, fig: "the wine-red chevron", line: "Its chevron runs the colour of claret." },
    { id: "purple", name: "Purple-leaf", latin: "T. repens 'Atropurpureum'", n: 4, variant: "purple", tint: "#5f8c45", mark: "#b98fb4", fig: "a plum heart, a green rim", line: "Dark at the heart, green at the edge." },
    { id: "golden", name: "Golden", latin: "T. repens 'Aureum'", n: 4, variant: "golden", tint: "#b9c75a", mark: "#f1e7a2", fig: "the gilded tip", line: "Each leaflet tipped in pale gold." },
    { id: "frost", name: "Silver-frosted", latin: "T. repens 'Argenteum'", n: 4, variant: "frost", tint: "#7f9f6e", mark: "#ffffff", fig: "a silvered leaflet", line: "Silvered as if by a late frost." },
    { id: "chevron", name: "Dark-chevron", latin: "T. repens 'Nigrescens'", n: 4, tint: "#79a24e", mark: "#3e5a2a", markW: 2, markA: .95, fig: "the dark watermark", line: "A bold dark chevron on every leaf." },
    { id: "heart", name: "Heart-leaved", latin: "T. repens, cordate form", n: 4, form: "heart", tint: "#74a24a", fig: "a leaflet, deeply notched", line: "Four small hearts on one stalk." },
    { id: "ruffle", name: "Ruffled", latin: "T. repens, crispate form", n: 4, form: "ruffle", tint: "#6f9d47", fig: "the crimped margin", line: "Every edge crimped like a pie crust." },
    { id: "tiny", name: "Tiny", latin: "T. repens, a pinhead", n: 4, scale: .45, fig: "shown twice life size", line: "Smaller than a fingernail." },
    { id: "giant", name: "Giant", latin: "T. repens, a lawn giant", n: 4, scale: 1.3, fig: "a leaflet, life size", line: "A lawn giant, broad as a palm." },
    { id: "long", name: "Long-stemmed", latin: "T. repens, reaching", n: 4, stem: 2, fig: "the long stalk", line: "It reached up above the blossoms." },
    { id: "twin", name: "Twin", latin: "two on one stem", n: 4, twin: 1, fig: "the shared stalk", line: "Two lucky heads from one runner." },
    { id: "flower", name: "In flower", latin: "a four-leaf with its own head", n: 4, bloom: 1, fig: "its own blossom", line: "A four-leaf with its own blossom." },
    { id: "pinkbl", name: "Under a pink blossom", latin: "found blushing", n: 4, under: "pink", fig: "the blossom over it", line: "Found hiding under a pink head." },
    { id: "butter", name: "Beside a buttercup", latin: "found in gold", n: 4, under: "butter", fig: "the buttercup beside it", line: "A buttercup stood guard over it." },
    { id: "dew", name: "Dew-drop", latin: "found at dawn", n: 4, drops: [[.55, -.2, .16], [-.35, .5, .12], [.1, -.75, .1], [-.7, -.3, .09]], fig: "a bead of dew", line: "Still wet with the morning's dew." },
    { id: "sleepy", name: "Sleepy", latin: "folded for the night", n: 4, fold: .85, fig: "a leaflet, folded", line: "Folded up for the night, as clover does." },
  ];
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  function get(id) { for (var i = 0; i < LIST.length; i++) if (LIST[i].id === id) return LIST[i]; return null; }
  function read() { try { var s = JSON.parse(localStorage.getItem("cloverjournal.v1") || "{}"); return (s && typeof s.rare === "object" && s.rare) || {}; } catch (e) { return {}; } }

  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function txt(c, s, x, y, font, col, al) { c.font = font; c.fillStyle = col || "#5c3b26"; c.textAlign = al || "center"; c.textBaseline = "middle"; c.fillText(s, x, y); }
  function grain(c, x, y, w, h, n, seed) { var r = FL.rng(seed || 9); for (var i = 0; i < n; i++) { c.fillStyle = r() < .5 ? "rgba(160,120,70,.05)" : "rgba(255,255,255,.18)"; c.beginPath(); c.arc(x + r() * w, y + r() * h, .6 + r() * 1.4, 0, TAU); c.fill(); } }

  // the field-drawing options for a rare clover growing in a patch (the game uses these)
  function look(sp) { return { variant: sp.variant, form: sp.form, mark: sp.mark, markW: sp.markW, markA: sp.markA, drops: sp.drops }; }

  function specimen(c, sp, x, y, s, opt) {
    opt = opt || {}; var R = FL.rng(31 + LIST.indexOf(sp)), rr = function (a, b) { return a + (b - a) * R(); };
    var sc = sp.scale || 1, S = s * sc, stemLen = s * (2.2 + (sp.stem ? 1.5 : 0)) * (sp.scale ? Math.max(.75, sc) : 1);
    var base = { x: x, y: y + stemLen * .55 }, o = { line: opt.line || 1.5, variant: sp.variant, form: sp.form, mark: sp.mark, markW: sp.markW, markA: sp.markA, veins: opt.veins, drops: sp.drops, stemCol: "#6f8a45", stemW: opt.stemW || 4 };
    if (opt.runner !== false) {   // the creeping runner along the soil line, rooting at its nodes
      var y0 = base.y, x0 = x - s * 1.8, x1 = x + s * 1.8;
      c.beginPath(); c.moveTo(x0, y0 + 4); c.bezierCurveTo(x0 + s, y0 - 6, x1 - s, y0 + 10, x1, y0 - 2); c.strokeStyle = INK; c.lineWidth = Math.max(2.6, s * .05); c.lineCap = "round"; c.stroke(); c.strokeStyle = "#8ea25c"; c.lineWidth = Math.max(1.3, s * .026); c.stroke();
      [x0 + s * .6, x, x1 - s * .5].forEach(function (nx) { c.strokeStyle = "rgba(122,78,50,.7)"; c.lineWidth = .9;
        for (var r = 0; r < 4; r++) { c.beginPath(); c.moveTo(nx, y0 + 3); c.quadraticCurveTo(nx + (r - 1.5) * s * .05, y0 + s * .12, nx + (r - 1.5) * s * .08 + rr(-2, 2), y0 + s * .18 + rr(0, s * .08)); c.stroke(); } });
      var side = { x: x1 - s * .5, y: y0 - s * .85, s: s * .42, rot: .4, n: 3, tint: sp.tint || "#7fa650", stemA: Math.PI * .5, stemLen: s * .85, seed: 77 };
      FL.clover(c, side, Object.assign({}, o, { line: Math.max(1, o.line * .8), veins: false, drops: null, stemW: Math.max(2.4, o.stemW * .7) }));
    }
    if (sp.under === "pink") { c.save(); c.translate(x - s * 1.05, y - s * .9); FL.blossom(c, s * .55, true, 5, { shadow: false }); c.restore(); }
    if (sp.under === "butter") { c.save(); c.translate(x - s * 1.15, y + s * .25); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(s * .1, s * .6, s * .4, stemLen * .55 + s * .2); c.strokeStyle = INK; c.lineWidth = Math.max(2.4, s * .045); c.stroke(); c.strokeStyle = "#6f8a45"; c.lineWidth = Math.max(1.2, s * .022); c.stroke(); FL.buttercup(c, s * .42, 4, { shadow: false }); c.restore(); }
    if (sp.bloom) { c.save(); c.beginPath(); c.moveTo(x + s * .2, base.y); c.quadraticCurveTo(x + s * .9, y, x + s * .85, y - s * 1.7); c.strokeStyle = INK; c.lineWidth = Math.max(2.4, s * .045); c.stroke(); c.strokeStyle = "#6f8a45"; c.lineWidth = Math.max(1.2, s * .022); c.stroke(); c.translate(x + s * .85, y - s * 1.8); FL.blossom(c, s * .5, false, 8, { shadow: false }); c.restore(); }
    var rot0 = -.35 + (sp.n === 5 ? .2 : 0), k = { x: x, y: y, s: S, rot: rot0, n: sp.n, tint: sp.tint || "#7fa650", stemA: Math.PI * .5 - rot0, stemLen: stemLen * .55, seed: 17, fold: sp.fold || 0 };
    if (sp.fold) { k.rot = -Math.PI / 2; k.stemA = Math.PI; }
    FL.clover(c, k, o);
    if (sp.twin) FL.clover(c, Object.assign({}, k, { x: x + s * .95, y: y + s * .5, s: S * .8, rot: .6, stemA: Math.PI * .72, stemLen: s * .9, seed: 23 }), o);
    if (sp.gold) { c.save(); c.strokeStyle = "#c49a48"; c.lineWidth = 1.2; c.setLineDash([2, 4]); c.beginPath(); c.arc(x, y, S * 1.55, 0, TAU); c.stroke(); c.restore(); }
  }
  function leader(c, x1, y1, x2, y2) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = "rgba(92,59,38,.6)"; c.lineWidth = .8; c.stroke(); }
  function ring(c, dx, dy, r, sp, s) {   // the detail: one leaflet enlarged in a ring
    c.beginPath(); c.arc(dx, dy, r, 0, TAU); c.fillStyle = "#fbf4e2"; c.fill(); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke();
    c.save(); c.beginPath(); c.arc(dx, dy, r - 1, 0, TAU); c.clip(); c.translate(dx - r * .86, dy + r * .1); c.rotate(-.35);
    if (sp.drops) { FL.clover(c, { x: 0, y: 0, s: s, rot: 0, n: 1, tint: sp.tint || "#7fa650", leaves: [{ ang: 0, len: s, wid: s * .52, fold: 0, seed: 91 }] }, { noStem: true, line: 1.6, drops: [[.55, 0, .22]] }); }
    else FL.clover(c, { x: 0, y: 0, s: s, rot: 0, n: 1, tint: sp.tint || "#7fa650", leaves: [{ ang: 0, len: s, wid: s * (sp.form === "heart" ? .6 : .52), fold: sp.fold ? .6 : 0, seed: 91 }] }, { variant: sp.variant, form: sp.form, mark: sp.mark, markW: sp.markW, markA: sp.markA, veins: true, noStem: true, line: 1.6 });
    c.restore();
  }

  // A plate. Small plates (the rare-set grid) vary their layout by plate number, so a page of six never repeats one look:
  // 0 centred, title top; 1 title at the foot, a detail ring top-right; 2 specimen left with a labelled leader; 3 a
  // wide wash with the runner low and a fig. number; all keep the number, the name and the found line.
  function plate(c, x, y, w, h, sp, o) {
    o = o || {}; var big = !!o.big, got = !!o.found || o.found === "", i = LIST.indexOf(sp), L = big ? -1 : i % 4;
    c.save();
    c.shadowColor = "rgba(60,40,20,.22)"; c.shadowBlur = 8; c.shadowOffsetY = 3;
    rrect(c, x, y, w, h, 4); c.fillStyle = got ? "#fbf4e2" : "#f1e8d2"; c.fill(); c.shadowColor = "transparent";
    c.lineWidth = 2; c.strokeStyle = INK; c.stroke();
    grain(c, x, y, w, h, big ? 500 : 110, 9 + i);
    c.lineWidth = 1.1; c.strokeRect(x + 7, y + 7, w - 14, h - 14); c.lineWidth = .6; c.strokeRect(x + 10, y + 10, w - 20, h - 20);
    [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]].forEach(function (p) { c.save(); c.translate(p[0], p[1]); c.rotate(Math.PI / 4); c.fillStyle = sp.gold && got ? "#e2b94e" : "#c49a48"; c.fillRect(-3, -3, 6, 6); c.strokeStyle = INK; c.lineWidth = .9; c.strokeRect(-3, -3, 6, 6); c.restore(); });
    var fs = big ? 1 : .8, titleY = L === 1 ? y + h - 52 : y + (big ? 56 : 44);
    txt(c, "PL. " + ROMAN[i], x + 18, y + 22 * fs + 4, "600 " + (11 * fs).toFixed(1) + "px " + SERIF, "#8a6a4a", "left");
    txt(c, (i + 1) + " of 20", x + w - 18, y + 22 * fs + 4, "600 " + (11 * fs).toFixed(1) + "px " + SERIF, "#8a6a4a", "right");
    if (!got) {   // not found yet: a dotted outline of a four-leaf, a question mark, no name (a little mystery)
      var qx = x + w / 2, qy = y + h * .5, qs = big ? 60 : 24;
      c.save(); c.translate(qx, qy); c.rotate(.3); c.setLineDash([2.5, 3]); c.strokeStyle = "rgba(122,78,50,.5)"; c.lineWidth = 1.1;
      for (var q = 0; q < 4; q++) { c.save(); c.rotate(q * Math.PI / 2 + .78); FL.leafletPath(c, qs, qs * .52); c.stroke(); c.restore(); } c.restore();
      txt(c, "?", qx, qy + 1, "italic 700 " + (big ? 44 : 22) + "px " + SERIF, "#a9875a");
      txt(c, i === 2 ? "the legend" : "not found yet", x + w / 2, y + h - (big ? 60 : 24), "italic 500 " + (big ? 14 : 10.5) + "px " + SERIF, "#8a6a4a");
      if (big) txt(c, i === 2 ? "It shows itself only to a well-kept journal." : "Keep sweeping: about one patch in twenty holds a rarity.", x + w / 2, y + h - 38, "italic 500 12px " + SERIF, "#a08a6a");
      c.restore(); return;
    }
    txt(c, sp.name.replace(", the legend", big ? ", the legend" : ""), x + w / 2, titleY, "italic 700 " + (big ? 27 : 16) + "px " + SERIF, "#4f6b2e");
    txt(c, sp.latin, x + w / 2, titleY + (big ? 26 : 17), "italic 500 " + (big ? 13 : 10) + "px " + SERIF, "#8a6a4a");
    var cx = x + w / 2, cy = y + h * (big ? .5 : .56), ss = big ? 80 : 30;
    if (L === 1) cy = y + h * .44;
    if (L === 2) cx = x + w * .42;
    if (L === 3) cy = y + h * .58;
    c.beginPath(); c.ellipse(cx, cy, w * (L === 3 ? .45 : .4), h * (big ? .26 : .25), 0, 0, TAU); c.fillStyle = sp.gold ? "rgba(232,200,110,.22)" : "rgba(170,195,130,.16)"; c.fill();
    specimen(c, sp, cx, cy - h * (big ? .02 : .05), L === 3 ? ss * .9 : ss, { veins: big, line: big ? 1.6 : 1.15, stemW: big ? 4.6 : 3.2, runner: L !== 1 });
    if (L === 1) { ring(c, x + w - 38, y + 70, 20, sp, 36); }
    if (L === 2) { leader(c, cx + 24, cy - 8, x + w - 34, cy - 30); txt(c, "fig. a", x + w - 28, cy - 38, "italic 500 10px " + SERIF, "#5c3b26"); }
    if (big) {
      var dx = x + w - 74, dy = y + 160;
      ring(c, dx, dy, 44, sp, 80);
      leader(c, dx - 30, dy + 32, cx + 50, cy - 90);
      txt(c, "fig. b  " + sp.fig, x + w - 26, dy + 58, "italic 500 10.5px " + SERIF, "#5c3b26", "right");
      txt(c, "fig. a", cx - 140, cy - 70, "italic 500 10.5px " + SERIF, "#5c3b26"); leader(c, cx - 124, cy - 64, cx - 58, cy - 34);
      txt(c, "fig. c  the runner, rooting at each node", cx, cy + 150, "italic 500 10.5px " + SERIF, "#5c3b26");
      // fig. d: what it grew under, drawn small at the foot of the plate
      var ux = x + 70, uy = y + h - 150, uk = o.under || "";
      c.save(); c.translate(ux, uy); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(6, 24, 3, 44); c.strokeStyle = INK; c.lineWidth = 3.6; c.lineCap = "round"; c.stroke(); c.strokeStyle = "#6f8a45"; c.lineWidth = 1.7; c.stroke();
      if (/buttercup/.test(uk) || sp.under === "butter") FL.buttercup(c, 20, 3, { shadow: false }); else if (/daisy/.test(uk)) FL.daisy(c, 22, 3, { shadow: false }); else FL.blossom(c, 24, /pink/.test(uk) || sp.under === "pink", 12, { shadow: false });
      c.restore();
      txt(c, "fig. d  " + (uk ? uk.replace(/^under (an? |its own )?/, "the ") + " it grew under" : "the blossom it grew under"), ux + 36, uy + 4, "italic 500 10.5px " + SERIF, "#5c3b26", "left");
      c.beginPath(); c.moveTo(x + 30, y + h - 84); c.lineTo(x + w - 30, y + h - 84); c.strokeStyle = "#d9c49a"; c.lineWidth = 1; c.stroke();
      txt(c, o.found ? "Found " + o.found + "." : "Pressed in the rare set.", cx, y + h - 66, "italic 500 13px " + SERIF, "#5c3b26");
      txt(c, sp.line, cx, y + h - 46, "italic 500 12px " + SERIF, "#8a6a4a");
      c.strokeStyle = INK; c.lineWidth = 1; c.beginPath(); c.moveTo(x + w - 96, y + h - 26); c.lineTo(x + w - 36, y + h - 26); for (var sb = 0; sb <= 4; sb++) { c.moveTo(x + w - 96 + sb * 15, y + h - 29); c.lineTo(x + w - 96 + sb * 15, y + h - 23); } c.stroke();
      txt(c, "0       1 cm", x + w - 66, y + h - 35, "500 8.5px " + SERIF, "#8a6a4a");
    } else {
      txt(c, o.found || "pressed", x + w / 2, L === 1 ? y + h - 22 : y + h - 24, "italic 500 10px " + SERIF, "#8a6a4a");
    }
    c.restore();
  }
  return { LIST: LIST, ROMAN: ROMAN, get: get, read: read, look: look, specimen: specimen, plate: plate, SERIF: SERIF };
})();
