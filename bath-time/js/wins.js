// Ducks Ahoy!: the win shows. Four long, showy, skippable treats, picked in turn by game.js.
//
//   WINS.list                      [{ id, name }]
//   WINS.play(id, host, opts)      -> { done: Promise, skip() }
//     host   an empty full-screen element; everything is drawn inside it and removed at the end
//     opts   { friend: 'pip' | 'capy' | 'gator', name, reduced, fleet: [{ len, look }], ducks }
//
// House rules: flat fills, the one brown outline, no gradients, glow, blur or filters; nothing flashes or strobes;
// only gentle transforms (bob, hop, sway, drift). Every show can be skipped (skip()), and under reduced motion a
// show is one calm still picture for about 2.5 seconds. The toys are drawn by ART.* at play time, so a redraw of
// art.js shows up here by itself; only the scenery (water, pier, bunting, bubbles, puffs, confetti) is drawn here.
window.WINS = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const WOOD = "#c99560", WOOD_L = "#f9dfb0", PINK = "#ffb0c0";
  const SPARK = "M12 2.8c.8 4.6 2.2 6.4 7.4 9.2-5.2 2.8-6.6 4.6-7.4 9.2-.8-4.6-2.2-6.4-7.4-9.2 5.2-2.8 6.6-4.6 7.4-9.2Z";   // the house sparkle
  const CLOUD = "M-17 9C-26 9-26-3-16-3.5-16-13-3-15 1-8 6-14 18-11 16-2.5 25-2 25 9 17 9Z";                                  // one smooth bumpy shape, flat bottom
  const DEFAULT_FLEET = [{ len: 4, look: 0 }, { len: 3, look: 1 }, { len: 3, look: 2 }, { len: 2, look: 3 }];

  // ---------- little maths ----------
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, start, dur) => clamp((t - start) / dur);
  const outCubic = (p) => 1 - Math.pow(1 - p, 3);
  const inOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const outBack = (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  const bump = (t, start, dur) => { const p = (t - start) / dur; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI); };
  const hopY = (t, start, rate, amp) => (t < start ? 0 : -Math.abs(Math.sin((t - start) * Math.PI * rate)) * amp);
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
  const star5 = (r, ri = r * 0.5) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? ri : r; d += (i ? "L" : "M") + (q * Math.cos(a)).toFixed(2) + " " + (q * Math.sin(a)).toFixed(2); } return d + "Z"; };

  // ---------- SVG helpers ----------
  function el(parent, tag, attrs) { const n = document.createElementNS(NS, tag); if (attrs) for (const k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function put(n, x, y, rot, sx, sy) {
    let s = `translate(${x.toFixed(1)} ${y.toFixed(1)})`;
    if (rot) s += ` rotate(${rot.toFixed(1)})`;
    if (sx !== undefined && (sx !== 1 || (sy !== undefined && sy !== 1))) s += ` scale(${sx.toFixed(3)} ${(sy === undefined ? sx : sy).toFixed(3)})`;
    n.setAttribute("transform", s);
  }
  function fade(n, o) {
    if (o <= 0.01) { if (!n._off) { n._off = true; n.setAttribute("display", "none"); } return false; }
    if (n._off) { n._off = false; n.removeAttribute("display"); }
    n.setAttribute("opacity", o >= 0.99 ? "1" : o.toFixed(2));
    return true;
  }
  // keep outlines near the house weights when a toy is drawn bigger or smaller than its board size
  function fixStroke(root, scale) {
    const k = clamp(scale, 0.9, 1.3) / scale;
    if (Math.abs(k - 1) < 0.03) return;
    root.querySelectorAll("[stroke-width]").forEach((n) => { const w = parseFloat(n.getAttribute("stroke-width")); if (w > 0) n.setAttribute("stroke-width", (w * k).toFixed(2)); });
  }
  // one ART picture (an <svg> string), centred on the group's origin and drawn at `scale`
  function sprite(parent, str, scale) {
    const outer = el(parent, "g"), inner = el(outer, "g", { transform: `scale(${scale})` });
    let w = 40, h = 40;
    try { inner.innerHTML = str || ""; } catch (e) { /* no picture */ }
    const s = inner.firstElementChild;
    if (s && s.localName === "svg") {
      const vb = (s.getAttribute("viewBox") || "0 0 40 40").trim().split(/[\s,]+/).map(Number);
      w = vb[2] || 40; h = vb[3] || 40;
      s.setAttribute("class", "wn-art"); s.setAttribute("overflow", "visible");
      s.setAttribute("x", -w / 2); s.setAttribute("y", -h / 2); s.setAttribute("width", w); s.setAttribute("height", h);
    }
    fixStroke(inner, scale);
    outer._w = w * scale; outer._h = h * scale;
    return outer;
  }
  // the friend, placed by the house anchor: origin = between the feet (x = 100, y = 240 in the 200-wide drawing)
  let friendN = 0;
  // where a friend stands on the pier: far enough in that their whole drawing frame (240 wide, 112 tall in the show)
  // stays on screen, so a wide friend's tail (Skunky, Hazel) or a teapot spout (Rosie) is never cut off (Jaime)
  const PIER_X = 120 * 1.16 * 112 / 196 + 4;   // 1.16: Skunky and Hazel are drawn that much bigger (see the style guide)
  function friendSprite(parent, key, tall) {
    const outer = el(parent, "g"), k = tall / 196, inner = el(outer, "g", { transform: `scale(${k.toFixed(4)})` });
    const all = window.FRIEND_ART || {};
    let str = (window.WINS_ART && WINS_ART[key]) || all[key] || all.pip || all.capy || "";   // their saved closet outfit when game.js has one
    const tag = "_wn" + (++friendN);
    str = str.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag);   // ids stay unique per drawing
    try { inner.innerHTML = str; } catch (e) { /* no picture */ }
    const s = inner.firstElementChild;
    if (s && s.localName === "svg") {
      s.setAttribute("x", -120); s.setAttribute("y", -280); s.setAttribute("width", 240); s.setAttribute("height", 290);
      s.setAttribute("overflow", "visible"); s.setAttribute("class", "wn-art");
    }
    return outer;
  }

  // ---------- scenery ----------
  function waveD(x0, x1, amp, half) { let d = `M${x0} 0`, up = true; for (let x = x0; x < x1; x += half) { d += `q${half / 2} ${up ? -amp : amp} ${half} 0`; up = !up; } return d; }
  function water(S, parent, fill, depth, foam = true) {
    const n = el(parent, "g"), d = waveD(-120, S.VW + 120, 5, 30);
    el(n, "path", { d: d + `V${depth}H-120Z`, fill });
    if (foam) el(n, "path", { d, fill: "none", stroke: "#fff", "stroke-width": 3.2, "stroke-linecap": "round" });
    return n;
  }
  function ripples(S, parent, count, x0, x1, y0, y1, rnd) {
    const n = el(parent, "g", { fill: "none", stroke: "#fff", "stroke-width": 2.4, "stroke-linecap": "round", opacity: 0.75 });
    for (let i = 0; i < count; i++) { const x = lerp(x0, x1, (i + 0.2 + rnd() * 0.6) / count), y = lerp(y0, y1, rnd()), w = 7 + rnd() * 6; el(n, "path", { d: `M${(x - w).toFixed(1)} ${y.toFixed(1)}q${w.toFixed(1)} 5 ${(2 * w).toFixed(1)} 0` }); }
    return n;
  }
  // a little wooden pier coming in from the left edge; origin = the left end of the deck top
  function pier(S, parent, w) {
    const n = el(parent, "g", { stroke: S.O, "stroke-width": 2.4, "stroke-linejoin": "round", "stroke-linecap": "round" });
    [w - 30, w - 84].forEach((x) => {
      el(n, "rect", { x, y: 6, width: 13, height: 52, rx: 4, fill: WOOD });
      el(n, "path", { d: `M${x - 6} 58q12.5 6 25 0`, fill: "none", stroke: "#fff", "stroke-width": 2.6 });
    });
    el(n, "rect", { x: -30, y: 0, width: w + 30, height: 15, rx: 5, fill: WOOD_L });
    for (let x = 22; x < w - 10; x += 30) el(n, "path", { d: `M${x} 3.5v8`, fill: "none", stroke: WOOD, "stroke-width": 2 });
    return n;
  }
  function cloud(S, parent, scale, fill) {
    const n = el(parent, "g");
    el(n, "path", { d: CLOUD, transform: `scale(${scale})`, fill: fill || S.P.cream, stroke: S.O, "stroke-width": (2.4 / scale).toFixed(2), "stroke-linejoin": "round" });
    return n;
  }
  // a string of bunting between two points; sway(t, amount) swings the little flags
  function bunting(S, parent, x1, y1, x2, y2, sag, size = 1) {
    const n = el(parent, "g"), cx = (x1 + x2) / 2, cy = (y1 + y2) / 2 + sag * 2, cols = S.flagCols;
    const count = Math.max(5, Math.round(Math.hypot(x2 - x1, y2 - y1) / (37 * size))), flags = [];
    for (let i = 0; i < count; i++) {
      const p = (i + 0.5) / count, q = 1 - p;
      const x = q * q * x1 + 2 * q * p * cx + p * p * x2, y = q * q * y1 + 2 * q * p * cy + p * p * y2;
      const ang = (Math.atan2(2 * q * (cy - y1) + 2 * p * (y2 - cy), 2 * q * (cx - x1) + 2 * p * (x2 - cx)) * 180) / Math.PI;
      const f = el(n, "g");
      el(f, "path", { d: `M${-10.5 * size} -1H${10.5 * size}L0 ${23 * size}Z`, fill: cols[i % cols.length], stroke: S.O, "stroke-width": 2, "stroke-linejoin": "round" });
      flags.push({ f, x, y, ang, ph: i * 0.9 });
    }
    el(n, "path", { d: `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, fill: "none", stroke: S.O, "stroke-width": 2.6, "stroke-linecap": "round" });
    const sway = (t, amt) => flags.forEach((fl) => put(fl.f, fl.x, fl.y, fl.ang + Math.sin(t * 1.7 + fl.ph) * amt));
    sway(0, 0);
    return { n, sway };
  }
  // twinkles: house sparkles and stars that grow, turn a little and shrink away (never a flash)
  function twinkles(S, parent, items) {
    items.forEach((it) => {
      it.n = el(parent, "g", { display: "none" }); it.n._off = true;
      const sw = (2 / (it.size || 1)).toFixed(2);
      if (it.kind === "star") el(it.n, "path", { d: star5(9.5), fill: it.fill || S.P.cream, stroke: S.O, "stroke-width": sw, "stroke-linejoin": "round" });
      else el(it.n, "path", { d: SPARK, transform: "translate(-12 -12)", fill: it.fill || S.P.duck, stroke: S.O, "stroke-width": sw, "stroke-linejoin": "round" });
    });
    return (t) => items.forEach((it) => {
      const p = (t - it.t) / it.life;
      if (p <= 0 || p >= 1) { fade(it.n, 0); return; }
      const sc = it.size * Math.min(1, Math.sin(p * Math.PI) * 1.7);
      fade(it.n, 1);
      put(it.n, it.x + (it.dx || 0) * outCubic(p), it.y + (it.dy || 0) * outCubic(p) + (it.fall || 0) * p * p, (it.rot || 0) + p * 36, Math.max(0.02, sc));
    });
  }
  // cream steam puffs: rise, grow a little, then fade softly
  function puffs(S, parent, items) {
    items.forEach((it) => { it.n = cloud(S, parent, it.size || 1); fade(it.n, 0); });
    return (t) => items.forEach((it) => {
      const p = (t - it.t) / (it.life || 1.5);
      if (p <= 0 || p >= 1) { fade(it.n, 0); return; }
      fade(it.n, p < 0.6 ? 1 : 1 - (p - 0.6) / 0.4);
      put(it.n, it.x + (it.dx || 0) * p, it.y - (it.rise || 46) * outCubic(p), 0, 0.45 + 0.65 * outCubic(Math.min(1, p * 1.6)));
    });
  }
  // splash rings on the water: a flat white oval line that widens and fades
  function rings(S, parent, items) {
    items.forEach((it) => { it.n = el(parent, "ellipse", { cx: 0, cy: 0, rx: 10, ry: 4, fill: "none", stroke: "#fff", "stroke-width": 2.6, display: "none" }); it.n._off = true; });
    return (t) => items.forEach((it) => {
      const p = (t - it.t) / (it.life || 0.75);
      if (p <= 0 || p >= 1) { fade(it.n, 0); return; }
      const rx = (it.r || 14) * (0.5 + 1.3 * outCubic(p));
      fade(it.n, 1 - p * p);
      it.n.setAttribute("rx", rx.toFixed(1)); it.n.setAttribute("ry", (rx * 0.34).toFixed(1));
      it.n.setAttribute("cx", it.x.toFixed(1)); it.n.setAttribute("cy", it.y.toFixed(1));
    });
  }
  // a small side-view boat for the horn show; origin = middle of the waterline. Returns { n, funnel, top }
  function sideBoat(S, parent, len, look, U) {
    const k = U / 38, L = len * 38, h = L / 2, col = S.P.hulls[look % S.P.hulls.length], O = S.O;
    const outer = el(parent, "g"), n = el(outer, "g", { transform: `scale(${k.toFixed(3)})`, stroke: O, "stroke-width": (2.5 / k).toFixed(2), "stroke-linejoin": "round", "stroke-linecap": "round" });
    const cw = L * 0.44, cx = -L * 0.06, cabX = cx - cw / 2;
    el(n, "path", { d: `M${-h + 9} -16V-46`, fill: "none" });                                              // the little mast at the stern
    el(n, "path", { d: `M${-h + 9} -46l17 6-17 6Z`, fill: S.P.duck });
    const funnel = el(n, "g", { transform: `translate(${cx} -38)` });
    el(funnel, "rect", { x: -8, y: -20, width: 16, height: 24, rx: 3, fill: S.P.float });
    el(funnel, "rect", { x: -10.5, y: -24, width: 21, height: 8, rx: 3.5, fill: S.P.cream });
    el(n, "rect", { x: cabX, y: -38, width: cw, height: 26, rx: 6, fill: S.P.cream });
    const wn = Math.max(1, len - 1);
    for (let i = 0; i < wn; i++) el(n, "circle", { cx: cabX + (cw * (i + 0.5)) / wn, cy: -27, r: 5.2, fill: S.P.glass, "stroke-width": (1.9 / k).toFixed(2) });
    el(n, "path", { d: `M${-h} -17H${h}Q${h - 3} 2 ${h - 22} 12H${-h + 15}Q${-h + 2} 6 ${-h} -17Z`, fill: col });
    return { n: outer, funnel, fx: cx, fxk: cx * k, top: -64 * k };
  }

  // =====================================================================================================
  // 1. Harbour parade
  // =====================================================================================================
  function parade(S) {
    const { VW, VH, P, O } = S, rnd = rng(11), y0 = Math.round(VH * 0.42);
    const fleet = S.fleet, nd = S.ducks;
    const bun = bunting(S, S.layer(), -20, y0 - 208, VW + 20, y0 - 192, 24);
    const sea = S.layer();
    water(S, sea, P.water, VH + 80);
    const rip = ripples(S, sea, Math.round(VW / 30), 0, VW, 30, VH - y0 - 10, rnd);
    const wakeL = el(sea, "g"), boatL = el(sea, "g");
    const shore = S.layer(), pr = pier(S, shore, 122), fr = friendSprite(shore, S.opts.friend, 112);
    const top = S.layer();

    const wake = (node, half, small) => el(node, "path", { d: small ? `M${-half - 3} 4h-9M${-half - 5} 11h-7` : `M${-half - 3} -11l-15 -7M${-half - 3} 11l-15 7M${-half - 9} 0h-17`, fill: "none", stroke: "#fff", "stroke-width": small ? 2.4 : 3, "stroke-linecap": "round" });
    // first pass: the whole fleet in single file along the far lane, ducks paddling behind
    const sFar = 1, yFar = Math.round((VH - y0) * 0.4), T0 = 0.9, T1 = 6.6, far = [], waveY = (x) => Math.sin(x / 70) * 26, waveR = (x) => (Math.atan(Math.cos(x / 70) * (26 / 70)) * 180) / Math.PI;
    let off = 0;
    fleet.forEach((b) => { const n = sprite(boatL, S.art.boat(b.len, b.look), sFar); n._wake = wake(n, n._w / 2); far.push({ n, off: off + n._w / 2, duck: false }); off += n._w + 26; });
    for (let i = 0; i < nd; i++) { const n = sprite(boatL, S.art.duck(), 1.2); n._wake = wake(n, 15, true); far.push({ n, off: off + 24, duck: true, ph: i * 1.7 }); off += 54; }
    const total = off, speed = (VW + total + 60) / (T1 - T0);
    const tootAt = far.filter((f) => !f.duck).map((f) => T0 + (VW * 0.3 + 30 + f.off) / speed);
    // second pass: each boat glides to its own berth, big and close
    const sNear = clamp(VW / 290, 1.25, 1.5), lane = (i) => 124 + (i * (VH - y0 - 180)) / Math.max(1, fleet.length - 1);
    const spread = Math.min(VW, 760), xs = [-0.04, 0.1, -0.1, 0.08];
    const near = fleet.map((b, i) => {
      const n = sprite(boatL, S.art.boat(b.len, b.look), sNear); n._wake = wake(n, n._w / 2);
      return { n, x: VW / 2 + xs[i % 4] * spread, y: lane(i), t: 5.9 + i * 0.4, w: n._w, ph: i * 1.3 };
    });
    const dNear = [];
    for (let i = 0; i < nd; i++) {
      const b = near[(near.length - 1 - i * 1 + near.length * 4) % near.length] || { x: VW / 2, y: 200, w: 0 };
      const right = i % 2 === 1, n = sprite(boatL, S.art.duck(), 1.5); n._wake = wake(n, 17, true);
      dNear.push({ n, right, x: b.x + (right ? 1 : -1) * (b.w / 2 + 38), y: b.y + 3, t: 7.7 + i * 0.35, ph: i * 2.1 });
    }
    // steam puffs: one where each boat toots on the first pass, then the finale
    const fin = [9.4, 9.85, 9.85, 10.3], pf = [];
    far.filter((f) => !f.duck).forEach((f, i) => pf.push({ t: tootAt[i], x: VW * 0.3, y: y0 + yFar + waveY(VW * 0.3) - 18, size: 1.1, dx: -16 }));
    near.forEach((b, i) => { const py = y0 + b.y - 20; pf.push({ t: fin[i % 4], x: b.x, y: py, size: 1.15 }); pf.push({ t: fin[i % 4] + 0.25, x: b.x + 14, y: py - 4, size: 0.85 }); pf.push({ t: 11.1, x: b.x - 6, y: py, size: 1 }); });
    const puffU = puffs(S, top, pf);
    const tw = [];
    for (let i = 0; i < 16; i++) tw.push({ t: 9.3 + i * 0.17 + rnd() * 0.1, life: 1.2, x: VW * (0.08 + 0.84 * rnd()), y: y0 - 150 + rnd() * (VH - y0 + 110), size: 1.1 + rnd() * 0.8, kind: i % 3 === 2 ? "star" : "sparkle", fill: i % 3 === 2 ? [P.cream, PINK][i % 2] : P.duck });
    const twU = twinkles(S, top, tw);
    const hops = tootAt.concat([9.4, 9.85]);

    tootAt.forEach((t) => S.cue(t, "toot"));
    S.cue(0.25, "splash"); S.cue(9.4, "toot"); S.cue(9.85, "toot"); S.cue(10.35, "win"); S.cue(11.1, "toot");
    S.cue(8.0, "squeak"); S.cue(8.5, "squeak");

    return {
      dur: 13, still: 10.75,
      update(t) {
        const up = outCubic(prog(t, 0, 1.1));
        put(sea, 0, y0 + (1 - up) * (VH - y0 + 40));
        put(rip, Math.sin(t * 0.8) * 9, 0);
        put(bun.n, 0, -(1 - outBack(prog(t, 0.3, 0.9))) * (y0 + 40)); bun.sway(t, 7);
        const sl = outCubic(prog(t, 0.15, 0.9));
        put(pr, -(1 - sl) * 190, y0 - 22);
        let hop = hopY(t, 9.2, 1.7, 13) * (1 - prog(t, 11.9, 0.5));
        hops.forEach((h) => { hop -= bump(t, h, 0.42) * 14; });
        put(fr, PIER_X - (1 - sl) * 190, y0 - 22 + Math.min(0, hop) + Math.sin(t * 2.3) * 1.2, Math.sin(t * 2.1) * 1.6);
        const head = lerp(-30, VW + total + 30, prog(t, T0, T1 - T0));
        far.forEach((f) => {
          const x = head - f.off;
          if (x < -160 || x > VW + 160 || t < T0) { fade(f.n, 0); return; }
          fade(f.n, 1);
          if (f.duck) put(f.n, x, yFar + waveY(x) + 2 - Math.abs(Math.sin(t * 5 + f.ph)) * 5, Math.sin(t * 5 + f.ph) * 7);
          else put(f.n, x, yFar + waveY(x), waveR(x));
        });
        near.forEach((b, i) => {
          if (t < b.t) { fade(b.n, 0); return; }
          fade(b.n, 1);
          const p = prog(t, b.t, 2.4), x = lerp(-b.w / 2 - 20, b.x, outCubic(p));
          const toot = bump(t, fin[i % 4], 0.4) + bump(t, 11.1, 0.4);
          put(b.n, x, b.y + Math.sin(t * 2 + b.ph) * 2.2 - toot * 5, Math.sin(t * 1.5 + b.ph) * 1.7, 1 + toot * 0.04, 1 - toot * 0.05);
          b.n._wake.setAttribute("opacity", clamp((1 - p) * 2.2).toFixed(2));
        });
        dNear.forEach((d) => {
          if (t < d.t) { fade(d.n, 0); return; }
          fade(d.n, 1);
          const p = prog(t, d.t, 1.9), from = d.right ? VW + 40 : -40, x = lerp(from, d.x, outCubic(p));
          const pad = (1 - p) * Math.abs(Math.sin(t * 6 + d.ph)) * 6 + bump(t, 11.1, 0.4) * 8 + bump(t, 10.35, 0.4) * 8;
          put(d.n, x, d.y - pad + Math.sin(t * 2.4 + d.ph) * 2, Math.sin(t * 2.2 + d.ph) * 5 * (d.right ? -1 : 1), d.right ? -1 : 1, 1);
          d.n._wake.setAttribute("opacity", clamp((1 - p) * 2.2).toFixed(2));
        });
        puffU(t); twU(t);
      },
    };
  }

  // =====================================================================================================
  // 2. Duck shower
  // =====================================================================================================
  function shower(S) {
    const { VW, VH, P } = S, rnd = rng(23), y0 = Math.round(VH * 0.63);
    const sky = S.layer();
    const clouds = [[0.2, 58, 2.5], [0.56, 34, 3], [0.86, 70, 2.3]].map(([fx, y, sc], i) => ({ n: cloud(S, sky, sc), x: VW * fx, y, ph: i * 2 }));
    const shore = S.layer(), pr = pier(S, shore, 118), fr = friendSprite(shore, S.opts.friend, 112);
    const sea = S.layer();
    water(S, sea, P.water, VH + 80);
    const rip = ripples(S, sea, Math.round(VW / 44), 0, VW, 150, VH - y0 - 8, rnd);
    const ringL = el(sea, "g"), duckL = el(sea, "g"), top = S.layer();

    const raftW = Math.min(VW, 680), left = (VW - raftW) / 2, ducks = [], rg = [], fall = 0.85;
    const rows = clamp(Math.floor((VH - y0 - 40) / 33), 5, 8);
    for (let r = 0; r < rows; r++) {
      const sc = 1 + r * 0.07, step = 44 * sc, n = Math.floor((raftW - 16) / step);
      const start = left + (raftW - (n - 1) * step) / 2;
      for (let k = 0; k < n; k++) ducks.push({ sc, x: start + k * step + (rnd() - 0.5) * 12, y: 14 + r * 31 + (rnd() - 0.5) * 6, flip: rnd() < 0.5 ? -1 : 1, tilt: (rnd() - 0.5) * 70, ph: rnd() * 6.3, r });
    }
    const N = ducks.length, order = ducks.map((d, i) => i);
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    order.forEach((di, k) => { ducks[di].t0 = 0.9 + 5.9 * Math.pow(k / (N - 1), 0.85); });
    let lastPlop = 0;
    ducks.slice().sort((a, b) => a.t0 - b.t0).forEach((d, k) => {
      d.tl = d.t0 + fall;
      if (k % 3 === 0 && d.tl - lastPlop > 0.3) { S.cue(d.tl, "plop"); lastPlop = d.tl; }
    });
    ducks.forEach((d) => { d.n = sprite(duckL, S.art.duck(), d.sc); fade(d.n, 0); rg.push({ t: d.tl, x: d.x, y: d.y + 15 * d.sc, r: 15 * d.sc }); });
    // the big duck
    const BS = 4.2, bx = VW / 2, by = 30 + rows * 15, big = sprite(duckL, S.art.duck(), BS), TR = 7.4;
    rg.push({ t: TR + 0.75, x: bx, y: by + 50, r: 68, life: 1.1 }, { t: TR + 1.0, x: bx, y: by + 50, r: 48, life: 1.1 });
    const ringU = rings(S, ringL, rg);
    const tw = [];
    for (let i = 0; i < 12; i++) { const a = -Math.PI * (0.08 + 0.84 * ((i * 5) % 12) / 11), rr = 96 + rnd() * 30; tw.push({ t: 9.05 + i * 0.16, life: 1.25, x: bx + Math.cos(a) * rr * 1.15, y: y0 + by - 12 + Math.sin(a) * rr, size: 1.2 + rnd() * 0.8, kind: i % 3 === 1 ? "star" : "sparkle", fill: i % 3 === 1 ? [P.cream, PINK][i % 2] : P.duck }); }
    const twU = twinkles(S, top, tw);
    const SQ = [9.05, 9.65, 10.6];
    S.cue(0.25, "splash"); S.cue(TR, "rise"); S.cue(TR + 0.8, "splash"); SQ.forEach((t) => S.cue(t, "squeak")); S.cue(10.0, "win");

    return {
      dur: 12.6, still: 10.25,
      update(t) {
        const up = outCubic(prog(t, 0, 1.1));
        put(sea, 0, y0 + (1 - up) * (VH - y0 + 40));
        put(rip, Math.sin(t * 0.8) * 9, 0);
        clouds.forEach((c) => put(c.n, c.x + Math.sin(t * 0.5 + c.ph) * 7, c.y - (1 - outCubic(prog(t, 0.1, 0.9))) * 190 + Math.sin(t * 1.1 + c.ph) * 2));
        const sl = outCubic(prog(t, 0.15, 0.9));
        put(pr, -(1 - sl) * 190, y0 - 22);
        const hop = hopY(t, 1.2, 1.1, 7) * (t < 8.6 ? 1 : 0) + hopY(t, 8.6, 1.7, 14) * (1 - prog(t, 11.5, 0.5));
        put(fr, PIER_X - (1 - sl) * 190, y0 - 22 + hop, Math.sin(t * 2.1) * 1.8);
        const e = outCubic(prog(t, TR + 0.1, 1.0));
        ducks.forEach((d) => {
          if (t < d.t0) { fade(d.n, 0); return; }
          fade(d.n, 1);
          const p = (t - d.t0) / fall;
          if (p < 1) { put(d.n, d.x, lerp(-y0 - 50, d.y, p * p), d.tilt * (1 - p), d.flip, 1); return; }
          const q = t - d.tl, sq = 0.24 * Math.exp(-q * 6) * Math.cos(q * 15);
          const dx = d.x - bx, near = Math.max(0, 1 - Math.abs(dx) / 135) * Math.max(0, 1 - Math.abs(d.y - by) / 110);
          const cheer = bump(t, 10.0 + (d.x / VW) * 0.5, 0.45) * 7;
          put(d.n, d.x + (dx < 0 ? -1 : 1) * near * 74 * e, d.y + Math.sin(t * 2.1 + d.ph) * 2.4 - cheer + near * e * 5, Math.sin(t * 1.6 + d.ph) * 5, d.flip * (1 + sq * 0.6), 1 - sq);
        });
        if (t < TR) fade(big, 0); else {
          fade(big, 1);
          const p = prog(t, TR, 1.35);
          let sq = 0; SQ.forEach((s) => { sq += bump(t, s, 0.32); });
          put(big, bx, lerp(VH - y0 + 110, by, outBack(p)) + Math.sin(t * 1.9) * 3 * p + sq * 6, Math.sin(t * 1.4) * 3 * p, 1 + sq * 0.09, 1 - sq * 0.12);
        }
        ringU(t); twU(t);
      },
    };
  }

  // =====================================================================================================
  // 3. Bubble bath
  // =====================================================================================================
  function bath(S) {
    const { VW, VH, P, O } = S, rnd = rng(37), fleet = S.fleet;
    const sudD = (bw, amps) => { let d = "M-80 0", i = 0; for (let x = -80; x < VW + 80; x += bw) { const a = amps[i++ % amps.length]; d += `c${bw * 0.1} ${-a} ${bw * 0.9} ${-a} ${bw} 0`; } return d + `V260H-80Z`; };
    const backL = S.layer(), back = el(backL, "path", { d: sudD(74, [34, 24, 40, 28, 36]), fill: "#ffffff", stroke: O, "stroke-width": 2.5, "stroke-linejoin": "round" });
    const bubL = S.layer(), frL = S.layer(), frontL = S.layer();
    const front = el(frontL, "path", { d: sudD(58, [26, 34, 22, 30]), fill: P.cream, stroke: O, "stroke-width": 2.5, "stroke-linejoin": "round" });
    const top = S.layer();
    const sudY = VH - 92;

    const shell = (parent, r) => {
      el(parent, "circle", { r, fill: "none", stroke: O, "stroke-width": 2.5 });
      el(parent, "path", { d: `M${(-0.66 * r).toFixed(1)} ${(-0.3 * r).toFixed(1)}A${(0.73 * r).toFixed(1)} ${(0.73 * r).toFixed(1)} 0 0 1 ${(-0.3 * r).toFixed(1)} ${(-0.66 * r).toFixed(1)}`, fill: "none", stroke: "#fff", "stroke-width": Math.max(2.6, r * 0.085).toFixed(1), "stroke-linecap": "round" });
      el(parent, "circle", { cx: (0.5 * r).toFixed(1), cy: (0.52 * r).toFixed(1), r: Math.max(1.6, r * 0.05).toFixed(1), fill: "#fff" });
    };
    const popMarks = (r) => {
      const n = el(top, "g", { stroke: O, "stroke-width": 2.3, "stroke-linecap": "round", fill: "none", display: "none" }); n._off = true;
      for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + 0.5, c = Math.cos(a), s = Math.sin(a), r1 = r * 0.92, r2 = r1 + 5 + r * 0.08; el(n, "path", { d: `M${(c * r1).toFixed(1)} ${(s * r1).toFixed(1)}L${(c * r2).toFixed(1)} ${(s * r2).toFixed(1)}` }); }
      return n;
    };

    const nB = clamp(Math.round((VW / 400) * 17), 17, 30), bubs = [], tw = [];
    const cargoSeq = ["duck", null, "boat", "duck", null, "boat", null, "duck"];
    const slots = []; for (let i = 0; i < nB; i++) slots.push(i);
    for (let i = nB - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [slots[i], slots[j]] = [slots[j], slots[i]]; }
    let boatI = 0, sndI = 0, pipI = 0;
    for (let i = 0; i < nB; i++) {
      const kind = cargoSeq[i % cargoSeq.length], t0 = 0.5 + (i * 5.2) / (nB - 1);
      const b = { t0, kind, ph: rnd() * 6.3 };
      const n = el(bubL, "g"), sh = el(n, "g");
      if (kind === "boat") {
        const f = fleet[boatI++ % fleet.length]; b.r = 44 + f.len * 3.5;
        el(sh, "circle", { r: b.r, fill: "#fff", "fill-opacity": 0.6 });
        b.cargo = sprite(n, S.art.boat(f.len, f.look), Math.min(0.85, (b.r * 1.56) / (f.len * 40))); b.tilt = -12;
      } else if (kind === "duck") {
        b.r = 34 + rnd() * 9;
        el(sh, "circle", { r: b.r, fill: "#fff", "fill-opacity": 0.6 });
        b.cargo = sprite(n, S.art.duck(), b.r / 27); b.tilt = 0; b.flip = rnd() < 0.4 ? -1 : 1;
      } else { b.r = 13 + rnd() * 15; el(sh, "circle", { r: b.r, fill: "#fff", "fill-opacity": 0.6 }); }
      const sh2 = el(n, "g"); shell(sh2, b.r);
      b.n = n; b.sh = sh; b.sh2 = sh2; fade(n, 0);
      b.x = clamp(((slots[i] + 0.5) / nB) * VW + (rnd() - 0.5) * 20, b.r + 8, VW - b.r - 8);
      b.popY = VH * (0.14 + rnd() * 0.36);
      b.tp = t0 + 2.5 + rnd() * 1.1; b.v = (sudY + 20 - b.popY) / (b.tp - t0);
      b.pop = popMarks(b.r);
      const m = kind ? 3 : 1;
      for (let k = 0; k < m; k++) { const a = -Math.PI / 2 + (k - (m - 1) / 2) * 1.5 + (rnd() - 0.5) * 0.5; tw.push({ t: b.tp + 0.02, life: 1.15, x: b.x, y: b.popY, dx: Math.cos(a) * (b.r + 20), dy: Math.sin(a) * (b.r + 20), fall: 16, size: kind ? 0.95 + rnd() * 0.5 : 0.75, kind: k === 1 ? "star" : "sparkle", fill: k === 1 ? [P.cream, PINK][i % 2] : P.duck }); }
      if (kind) { S.cue(b.tp, sndI++ % 3 === 2 ? "chime" : "plop", 0); }
      else S.cue(b.tp, "pip", pipI++);   // an empty bubble pops too: a tiny soap-bubble pip
      bubs.push(b);
    }
    // the friend's big bubble
    const FT = 6.5, FP = 9.7, R = 78, fx = VW / 2, fyC = Math.round(VH * 0.38);
    const fb = el(frL, "g"), fbFill = el(fb, "circle", { r: R, fill: "#fff", "fill-opacity": 0.6 });
    const fr = friendSprite(frL, S.opts.friend, 108);
    const fsh = el(frL, "g"); shell(fsh, R);
    const fpop = popMarks(R);
    for (let k = 0; k < 9; k++) { const a = (k / 9) * Math.PI * 2 - 1.2; tw.push({ t: FP + 0.02 + (k % 3) * 0.12, life: 1.5, x: fx, y: fyC, dx: Math.cos(a) * (R + 36), dy: Math.sin(a) * (R + 30), fall: 22, size: 1.2 + rnd() * 0.7, kind: k % 3 === 1 ? "star" : "sparkle", fill: k % 3 === 1 ? [P.cream, PINK][k % 2] : P.duck }); }
    const landY = VH - 66, dropD = landY - (fyC + 54), G = 1500, dropT = Math.sqrt((2 * dropD) / G), LT = FP + dropT;
    const minis = [];
    const nM = clamp(Math.round(VW / 17), 22, 44);
    for (let k = 0; k < nM; k++) { const r = 7 + rnd() * 15, n = el(bubL, "g"); el(n, "circle", { r, fill: "#fff", "fill-opacity": 0.6 }); shell(n, r); fade(n, 0); const x = ((k + 0.5) / nM) * VW + (rnd() - 0.5) * 14; minis.push({ n, x, t: LT + 0.05 + (Math.abs(x - fx) / VW) * 1.1 + rnd() * 0.2, v: 95 + rnd() * 90, life: 1.5 + rnd() * 0.9, ph: rnd() * 6 }); }
    if (S.opts.reduced) tw.slice(-9).forEach((it) => { it.t -= 0.75; it.dx *= 1.4; it.dy *= 1.4; it.fall = 0; });
    const twU = twinkles(S, top, S.opts.reduced ? tw.slice(-9) : tw);
    S.cue(0.3, "shuffle"); S.cue(FT, "rise"); S.cue(FP, "chime", 0); S.cue(LT, "splash"); S.cue(LT + 0.25, "win"); S.cue(3.2, "shuffle");

    return {
      dur: 13, still: 9.6,
      update(t) {
        const up = outCubic(prog(t, 0, 1.0)), dn = (1 - up) * 170;
        put(backL, Math.sin(t * 0.6) * 7, sudY - 12 + dn + Math.sin(t * 1.3) * 2);
        put(frontL, -Math.sin(t * 0.7) * 8, sudY + 26 + dn + Math.sin(t * 1.5 + 1) * 2.5);
        bubs.forEach((b) => {
          if (S.opts.reduced) {    // the still picture: toys floating in their bubbles, nothing popping or falling
            fade(b.pop, 0);
            const y = b.popY + (b.ph - 3) * 8, clear = Math.hypot(b.x - fx, y - fyC) > b.r + R + 14 && y < sudY - b.r - 30;
            if (fade(b.n, clear ? 1 : 0)) { put(b.n, b.x, y); if (b.cargo) put(b.cargo, 0, 0, b.tilt || 0, b.flip || 1, 1); }
            return;
          }
          if (t < b.t0) { fade(b.n, 0); fade(b.pop, 0); return; }
          const grow = outBack(prog(t, b.t0, 0.5));
          const x = b.x + Math.sin(t * 1.25 + b.ph) * 9;
          if (t < b.tp) {
            fade(b.n, 1); fade(b.pop, 0); fade(b.sh, 1); fade(b.sh2, 1);
            const y = sudY + 20 - b.v * (t - b.t0), wob = Math.sin(t * 3.1 + b.ph) * 0.03;
            put(b.n, x, y, 0, grow * (1 + wob), grow * (1 - wob));
            if (b.cargo) put(b.cargo, 0, Math.sin(t * 2.2 + b.ph) * 2, (b.tilt || 0) + Math.sin(t * 1.7 + b.ph) * 6, b.flip || 1, 1);
            return;
          }
          const q = t - b.tp, pp = q / 0.34;
          // the pop: the shell lets go softly and its toy drops back into the suds
          const so = 1 - prog(q, 0, 0.14); fade(b.sh, so); fade(b.sh2, so);
          put(b.n, b._x === undefined ? (b._x = x) : b._x, b.popY);
          if (pp < 1) { fade(b.pop, 1 - pp * pp); put(b.pop, b._x, b.popY, 0, 1 + 0.12 * outCubic(pp)); } else fade(b.pop, 0);
          if (b.cargo) {
            const y = 0.5 * 950 * q * q - 60 * q;
            if (b.popY + y > sudY + 70) fade(b.n, 0); else { fade(b.n, 1); put(b.cargo, 0, y, (b.tilt || 0) + q * 70 * (b.flip || 1), b.flip || 1, 1); }
          } else if (so <= 0) fade(b.n, 0);
        });
        // the friend rides the biggest bubble up, it pops, and down they plop into the suds
        if (t < FT) { fade(fb, 0); fade(fr, 0); fade(fsh, 0); fade(fpop, 0); } else {
          const rise = inOut(prog(t, FT, 2.1)), bx = fx + Math.sin(t * 1.1) * 8 * rise, byy = lerp(VH + 30, fyC, rise) + Math.sin(t * 1.8) * 4;
          const q = t - FP;
          if (q < 0) {
            fade(fb, 1); fade(fsh, 1); fade(fr, 1); fade(fpop, 0);
            const wob = Math.sin(t * 2.8) * 0.025;
            put(fb, bx, byy, 0, 1 + wob, 1 - wob); put(fsh, bx, byy, 0, 1 + wob, 1 - wob);
            put(fr, bx, byy + 54, Math.sin(t * 1.6) * 4);
          } else {
            const so = 1 - prog(q, 0, 0.14), pp = q / 0.5;
            fade(fb, so); fade(fsh, so);
            if (pp < 1) { fade(fpop, 1 - pp * pp); put(fpop, fx + Math.sin(FP * 1.1) * 8, fyC + Math.sin(FP * 1.8) * 4, 0, 1 + 0.12 * outCubic(pp)); } else fade(fpop, 0);
            fade(fr, 1);
            const x0 = fx + Math.sin(FP * 1.1) * 8;
            if (q < dropT) put(fr, lerp(x0, fx, q / dropT), fyC + 54 + 0.5 * G * q * q, Math.sin(q * 9) * 4);
            else {
              const l = t - LT, sq = 0.16 * Math.exp(-l * 5) * Math.cos(l * 13);
              put(fr, fx, landY + hopY(t, LT + 0.5, 1.6, 13) * (1 - prog(t, 12, 0.5)) + Math.sin(t * 2) * 1.5, Math.sin(t * 2.1) * 2, 1 + sq, 1 - sq);
            }
          }
        }
        minis.forEach((m) => {
          const p = (t - m.t) / m.life;
          if (p <= 0 || p >= 1) { fade(m.n, 0); return; }
          fade(m.n, p < 0.75 ? 1 : 1 - (p - 0.75) / 0.25);
          put(m.n, m.x + Math.sin(t * 2 + m.ph) * 5, sudY + 10 - m.v * (t - m.t), 0, Math.min(1, p * 5));
        });
        twU(t);
      },
    };
  }

  // =====================================================================================================
  // 4. Bunting and horns
  // =====================================================================================================
  function horns(S) {
    const { VW, VH, P, O } = S, rnd = rng(53), fleet = S.fleet, y0 = Math.round(VH * 0.67);
    const bl = S.layer();
    const strings = [
      { b: bunting(S, bl, -24, 26, VW + 24, 58, 30), ax: -24, ay: 26, dir: -1, t: 0.25 },
      { b: bunting(S, bl, -24, 128, VW + 24, 84, 34), ax: VW + 24, ay: 84, dir: 1, t: 0.6 },
      { b: bunting(S, bl, -24, 176, VW + 24, 204, 26, 0.82), ax: -24, ay: 176, dir: -1, t: 0.95 },
    ];
    const shore = S.layer(), pr = pier(S, shore, 112), fr = friendSprite(shore, S.opts.friend, 112);
    const rowA = S.layer(), bandA = water(S, S.layer(), P.water, VH);
    const rowB = S.layer(), bandB = water(S, S.layer(), P.water2 || P.water, VH);
    const rowC = S.layer(), bandC = water(S, S.layer(), P.water, VH);
    ripples(S, bandC, Math.round(VW / 60), 0, VW, 26, Math.max(40, VH - y0 - 190), rnd);
    const top = S.layer(), conf = S.layer(), spark = S.layer();

    const B = Math.min(VW, 560), left = (VW - B) / 2, rest = fleet.slice(1);
    const sumLen = rest.reduce((a, b) => a + b.len, 0) || 1, gap = 14;
    const U = clamp((B - 20 - gap * Math.max(0, rest.length - 1)) / sumLen, 26, 46);
    const boats = [];
    if (fleet[0]) { const s = sideBoat(S, rowA, fleet[0].len, fleet[0].look, U); boats.push(Object.assign(s, { x: Math.max(left + B * 0.67, 118 + (fleet[0].len * U) / 2 + 6), y: y0 - 8, from: 1, t: 1.0, ph: 0 })); }
    let x = left + (B - (sumLen * U + gap * Math.max(0, rest.length - 1))) / 2;
    rest.forEach((f, i) => { const s = sideBoat(S, rowB, f.len, f.look, U); boats.push(Object.assign(s, { x: x + (f.len * U) / 2, y: y0 + 76, from: -1, t: 1.3 + i * 0.3, ph: 1 + i * 1.4 })); x += f.len * U + gap; });
    const ducks = [];
    for (let i = 0; i < S.ducks; i++) ducks.push({ n: sprite(rowC, S.art.duck(), 1.35), x: VW / 2 + (i % 2 ? 1 : -1) * B * (0.2 + 0.07 * Math.floor(i / 2)) + 14, y: y0 + 146, flip: i % 2 ? -1 : 1, ph: i * 2.2 });

    // who toots when (boat indexes), and the puffs that come out of the funnels
    const nb = boats.length || 1;
    const toots = [[3.0, [0]], [3.75, [1 % nb]], [4.5, [2 % nb]], [5.25, [3 % nb]], [6.3, [0, 2 % nb]], [7.1, [1 % nb, 3 % nb]], [8.4, boats.map((b, i) => i)], [10.2, boats.map((b, i) => i)]];
    const pf = [];
    toots.forEach(([t, who]) => { who.forEach((bi) => { const b = boats[bi]; if (!b) return; pf.push({ t, x: b.x + b.fxk, y: b.y + b.top, size: 1.1, dx: 10, rise: 58, life: 1.7 }); pf.push({ t: t + 0.24, x: b.x + b.fxk + 4, y: b.y + b.top, size: 0.72, dx: 22, rise: 44, life: 1.5 }); }); S.cue(t, "toot"); });
    const puffU = puffs(S, top, pf);
    const tootOf = (bi, t) => { let v = 0; toots.forEach(([tt, who]) => { if (who.indexOf(bi) >= 0) v += bump(t, tt, 0.42); }); return v; };
    const anyToot = (t) => { let v = 0; toots.forEach(([tt]) => { v += bump(t, tt, 0.42); }); return Math.min(1, v); };

    // paper confetti: little flags and slips that drift down slowly, swaying (no flipping, no flicker)
    const nC = clamp(Math.round((VW / 400) * 30), 30, 64), cf = [];
    for (let i = 0; i < nC; i++) {
      const col = S.flagCols[i % S.flagCols.length], n = el(conf, "g", { display: "none" }); n._off = true;
      if (i % 3 === 0) el(n, "path", { d: "M-6.5 -6H6.5L0 8Z", fill: col, stroke: O, "stroke-width": 1.7, "stroke-linejoin": "round" });
      else if (i % 3 === 1) el(n, "rect", { x: -4.5, y: -6.5, width: 9, height: 13, rx: 2.2, fill: col, stroke: O, "stroke-width": 1.7 });
      else el(n, "path", { d: "M-7 -4.5H7L3.5 0 7 4.5H-7Z", fill: col, stroke: O, "stroke-width": 1.7, "stroke-linejoin": "round" });
      cf.push({ n, x: ((i * 0.618 + rnd() * 0.05) % 1) * VW, t: 1.5 + rnd() * 6.4, v: 44 + rnd() * 34, amp: 12 + rnd() * 16, f: 0.7 + rnd() * 0.6, ph: rnd() * 6.3, rot: (rnd() - 0.5) * 50 });
    }
    const tw = [];
    for (let i = 0; i < 10; i++) tw.push({ t: 8.4 + i * 0.2 + rnd() * 0.1, life: 1.25, x: VW * (0.1 + 0.8 * rnd()), y: 230 + rnd() * Math.max(40, y0 - 380), size: 1.2 + rnd() * 0.8, kind: i % 3 === 2 ? "star" : "sparkle", fill: i % 3 === 2 ? [P.cream, PINK][i % 2] : P.duck });
    const twU = twinkles(S, spark, tw);
    S.cue(0.3, "chime", 0); S.cue(8.95, "win");

    return {
      dur: 12.4, still: 8.85,
      update(t) {
        strings.forEach((s) => {
          const q = t - s.t, a = q < 0 ? 46 : 46 * Math.exp(-2.1 * q) * Math.cos(2.5 * q);
          s.b.n.setAttribute("transform", `rotate(${(s.dir * a).toFixed(2)} ${s.ax} ${s.ay})`);
          s.b.sway(t, 6 + Math.abs(a) * 0.5);
        });
        const up = outCubic(prog(t, 0.2, 1.1)), dn = (1 - up) * (VH - y0 + 60);
        put(bandA, Math.sin(t * 0.8) * 10, y0 + dn);
        put(bandB, -Math.sin(t * 0.7 + 1) * 12, y0 + 84 + dn * 1.1);
        put(bandC, Math.sin(t * 0.9 + 2) * 10, y0 + 166 + dn * 1.2);
        const sl = outCubic(prog(t, 0.5, 0.9));
        put(pr, -(1 - sl) * 190, y0 - 26);
        const hop = hopY(t, 2.2, 1.25, 8) * (1 - anyToot(t)) - anyToot(t) * 15;
        put(fr, PIER_X - (1 - sl) * 190, y0 - 26 + hop * (1 - prog(t, 11.4, 0.5)), Math.sin(t * 2.1) * 2);
        boats.forEach((b, i) => {
          const p = outCubic(prog(t, b.t, 1.7)), tt = tootOf(i, t);
          const x = lerp(b.from > 0 ? VW + 110 : -110, b.x, p);
          put(b.n, x, b.y + Math.sin(t * 1.9 + b.ph) * 2.6 - tt * 4, Math.sin(t * 1.4 + b.ph) * 2.2);
          put(b.funnel, b.fx, -38, 0, 1 + tt * 0.14, 1 - tt * 0.16);
        });
        ducks.forEach((d) => {
          const p = outCubic(prog(t, 1.8 + d.ph * 0.2, 1.4));
          put(d.n, lerp(d.flip > 0 ? -40 : VW + 40, d.x, p), d.y + Math.sin(t * 2.3 + d.ph) * 2.5 - anyToot(t) * 9 + dn * 0, Math.sin(t * 1.8 + d.ph) * 5, d.flip, 1);
        });
        cf.forEach((c) => {
          const q = t - c.t, y = -16 + c.v * q;
          if (q < 0 || y > VH + 20) { fade(c.n, 0); return; }
          fade(c.n, 1);
          put(c.n, c.x + Math.sin(q * c.f + c.ph) * c.amp, y, c.rot + Math.sin(q * c.f * 1.3 + c.ph) * 24);
        });
        puffU(t); twU(t);
      },
    };
  }

  // =====================================================================================================
  // the player
  // =====================================================================================================
  const SHOWS = { parade, shower, bath, horns };
  const list = [
    { id: "parade", name: "Harbour parade" },
    { id: "shower", name: "Duck shower" },
    { id: "bath", name: "Bubble bath" },
    { id: "horns", name: "Bunting and horns" },
  ];

  function ensureCss() {
    if (document.getElementById("wins-css")) return;
    const st = document.createElement("style"); st.id = "wins-css";
    st.textContent = ".wn-root{position:absolute;inset:0;overflow:hidden;background:rgba(255,250,243,.22);opacity:0;pointer-events:none}" +
      ".wn-svg{position:absolute;left:0;top:0;width:100%;height:100%;display:block;overflow:hidden}" +
      ".wn-root.wn-quick{transition:opacity .15s linear}.wn-root.wn-calm{transition:opacity .35s ease}";
    document.head.appendChild(st);
  }

  function play(id, host, opts) {
    opts = opts || {};
    ensureCss();
    let resolve; const done = new Promise((r) => { resolve = r; });
    let over = false, raf = 0; const timers = [];
    const W = host.clientWidth || window.innerWidth || 390, H = host.clientHeight || window.innerHeight || 700;
    const px = Math.min(W / 400, H / 620), VW = W / px, VH = H / px;    // drawing units: at least 400 wide and 620 tall
    const root = document.createElement("div"); root.className = "wn-root"; root.setAttribute("aria-hidden", "true");
    const svg = el(root, "svg", { class: "wn-svg", viewBox: `0 0 ${VW.toFixed(1)} ${VH.toFixed(1)}`, preserveAspectRatio: "xMidYMid slice" });
    host.appendChild(root);

    const A = window.ART || {}, P = Object.assign({ duck: "#ffd45e", cream: "#fffaf3", water: "#86d2dc", water2: "#8fd6df", float: "#ff8a7a", glass: "#bfe3f5", hulls: ["#ff9f8f", "#9fd6a0", "#ffcf6e", "#b9a8e6"] }, A.PAL || {});
    if (!P.hulls || !P.hulls.length) P.hulls = ["#ff9f8f", "#9fd6a0", "#ffcf6e", "#b9a8e6"];
    const safe = (fn) => (...a) => { try { return typeof A[fn] === "function" ? A[fn](...a) : ""; } catch (e) { return ""; } };
    const cues = [];
    const fleet = (Array.isArray(opts.fleet) && opts.fleet.length ? opts.fleet : DEFAULT_FLEET).map((b) => ({ len: clamp(Math.round(b.len) || 2, 1, 5), look: b.look | 0 }));
    const S = {
      VW, VH, opts, P, O: A.O || "#7a4e32", fleet, ducks: clamp(opts.ducks === undefined ? 2 : opts.ducks | 0, 0, 6),
      art: { boat: safe("boat"), duck: safe("duck") },
      flagCols: P.hulls.slice(0, 4).concat([P.duck, P.cream]),
      layer: () => el(svg, "g"),
      cue: (t, name, ...args) => cues.push({ t, name, args }),
    };
    const sound = (c) => { try { const s = window.SND; if (s && typeof s[c.name] === "function") s[c.name](...c.args); } catch (e) { /* quiet */ } };

    function finish() { if (over) return; over = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); root.remove(); resolve(); }
    function skip() {
      if (over) return; over = true;
      cancelAnimationFrame(raf); timers.forEach(clearTimeout);
      root.className = "wn-root wn-quick"; root.style.opacity = "0";
      setTimeout(() => root.remove(), 170);
      resolve();
    }

    let scene;
    try { scene = (SHOWS[id] || SHOWS.parade)(S); scene.update(opts.reduced ? scene.still : 0); }
    catch (e) { if (window.console) console.error("wins:", e); finish(); return { done, skip }; }

    if (opts.reduced) {
      // reduced motion: one calm still picture, a soft chime, then away
      root.className = "wn-root wn-calm";
      raf = requestAnimationFrame(() => { root.style.opacity = "1"; });
      sound({ name: "chime", args: [0] });
      timers.push(setTimeout(() => { root.style.opacity = "0"; }, 2500), setTimeout(finish, 2850));
      return { done, skip };
    }

    cues.sort((a, b) => a.t - b.t);
    let t = 0, last = 0, ci = 0;
    const frame = (now) => {
      if (over) return;
      if (last) t += clamp((now - last) / 1000, 0, 0.1);    // a hidden tab pauses the show instead of jumping ahead
      last = now;
      while (ci < cues.length && cues[ci].t <= t) { if (t - cues[ci].t < 0.3) sound(cues[ci]); ci++; }
      try { scene.update(t); } catch (e) { if (window.console) console.error("wins:", e); finish(); return; }
      root.style.opacity = Math.min(prog(t, 0, 0.35), 1 - prog(t, scene.dur - 0.8, 0.8)).toFixed(3);
      if (t >= scene.dur) { finish(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return { done, skip };
  }

  return { list, play };
})();
