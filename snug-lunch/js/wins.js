// Snug Lunch: the win show. Every win is the feast (Jaime, 2026-12-24: "let's only keep the feast for everything"): long,
// showy and skippable. The lid-and-bow and picnic shows are still drawn here (the GIF tools can play them by id) but
// are no longer in WINS.list, so the game never picks them.
//
//   WINS.list                      [{ id, name }]
//   WINS.play(id, host, opts)      -> { done: Promise, skip(), seek(t) }
//     host   an empty full-screen element; everything is drawn inside it and removed at the end
//     opts   { friend, name, line, reduced, level, pack, pieces: [{ fp, food, r, x, y }], newPhoto, manual }
//            manual: no clock (the GIF tool calls seek(t) itself)
//
// House rules: flat fills, the one brown outline, no gradients (the sky excepted), glow, blur or filters; nothing
// flashes; only gentle transforms (bob, hop, sway, drift). Every show can be skipped, and under reduced motion a show
// is one calm still picture for about 2.5 seconds. The box and foods are drawn by ART at play time, so new food
// drawings show up here by themselves.
window.WINS = (() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg", O = "#7a4e32", CREAM = "#fffaf3", PINK = "#ffb0c0", YEL = "#ffd45e";
  const SPARK = "M12 2.8c.8 4.6 2.2 6.4 7.4 9.2-5.2 2.8-6.6 4.6-7.4 9.2-.8-4.6-2.2-6.4-7.4-9.2 5.2-2.8 6.6-4.6 7.4-9.2Z";   // the house sparkle
  const HEART = "M12 20.2C6 16.4 3.4 13.4 3.4 10a4.3 4.3 0 0 1 8.6-1.4A4.3 4.3 0 0 1 20.6 10c0 3.4-2.6 6.4-8.6 10.2Z";      // the house heart
  const CLOUD = "M-17 9C-26 9-26-3-16-3.5-16-13-3-15 1-8 6-14 18-11 16-2.5 25-2 25 9 17 9Z";                                  // Wobble Rock's cloud

  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, p) => a + (b - a) * p;
  const prog = (t, start, dur) => clamp((t - start) / dur);
  const outCubic = (p) => 1 - Math.pow(1 - p, 3);
  const inOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const outBack = (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  const bump = (t, start, dur) => { const p = (t - start) / dur; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI); };
  // Every show lasts the same whatever the size of the box (Jaime, 2026-12-24): the part that goes food by food takes
  // one fixed time, about what a four-food Easy box always took, so bigger boxes simply go through their foods faster.
  const EAT = 1.7, HOPS = 1.7, FLOAT_UP = 0.9, FLOAT_DOWN = 0.95;
  // sounds for those quick steps: the same sound is never cued twice within 70 ms, so a big box doesn't rattle
  const spaced = (S, min = 0.07) => { const last = {}; return (t, name) => { if (last[name] !== undefined && t - last[name] < min) return; last[name] = t; S.cue(t, name); }; };
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let x = Math.imul(a ^ (a >>> 15), 1 | a); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }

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
  // an <svg> string placed in a group at (x, y, w, h)
  function inner(parent, str, x, y, w, h) {
    const g = el(parent, "g");
    try { g.innerHTML = str || ""; } catch (e) { /* no picture */ }
    const s = g.firstElementChild;
    if (s && s.localName === "svg") { s.setAttribute("x", x); s.setAttribute("y", y); s.setAttribute("width", w); s.setAttribute("height", h); s.setAttribute("overflow", "visible"); }
    return g;
  }
  // the friend, placed by the house anchor: origin = between the feet; `tall` = drawn height of the 196-unit body
  let friendN = 0;
  function friendSprite(parent, key, tall) {
    const outer = el(parent, "g"), k = tall / 196, g = el(outer, "g", { transform: `scale(${k.toFixed(4)})` });
    const all = window.FRIEND_ART || {};
    let str = (window.WINS_ART && WINS_ART[key]) || all[key] || all.capy || "";
    const tag = "_wn" + (++friendN);
    str = str.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag);
    try { g.innerHTML = str; } catch (e) { /* no picture */ }
    const s = g.firstElementChild;
    if (s && s.localName === "svg") { s.setAttribute("x", -120); s.setAttribute("y", -280); s.setAttribute("width", 240); s.setAttribute("height", 290); s.setAttribute("overflow", "visible"); }
    return outer;
  }
  // a friend's square photo (for the polaroid at the end)
  function photoStr(key) {
    const all = window.FRIEND_ART || {};
    const str = (window.WINS_ART && WINS_ART[key]) || all[key] || all.capy || "";
    const tag = "_wp" + (++friendN);
    return str.replace(/(\bid="|url\(#|href="#)([\w-]+)/g, (m, a, b) => a + b + tag).replace(/(<svg\b[^>]*?\sviewBox=")[^"]*"/, '$1-12 -30 224 224"').replace("<svg", '<svg preserveAspectRatio="xMidYMin slice"');
  }

  // ---------- the box with its foods, each food its own group so it can hop ----------
  function boxSprite(S, parent, scale) {
    const A = window.ART, lv = S.opts.level, geo = A.boxGeom(lv);
    const outer = el(parent, "g"), g = el(outer, "g", { transform: `scale(${scale})` });
    inner(g, A.box(lv), geo.x, geo.y, geo.w, geo.h);
    const foods = (S.opts.pieces || []).map((p) => {
      const t = PZ.turned(p.fp, p.r), w = t.w * 100, h = t.h * 100, cx = p.x * 100 + w / 2, cy = p.y * 100 + h / 2;
      const n = el(g, "g");
      inner(n, A.piece(p.food, p.fp, p.r), -w / 2, -h / 2, w, h);
      put(n, cx, cy);
      return { n, cx, cy, w, h, cells: t.cells, order: p.y * 10 + p.x };
    }).sort((a, b) => a.order - b.order);
    // centre of the grid, in screen units
    const gw = lv.box.w * 100 * scale, gh = lv.box.h * 100 * scale;
    return { n: outer, foods, gw, gh, geo, scale };
  }
  function twinkles(parent, items) {
    items.forEach((it) => {
      it.n = el(parent, "g", { display: "none" }); it.n._off = true;
      const sw = (2 / (it.size || 1)).toFixed(2);
      if (it.kind === "heart") el(it.n, "path", { d: HEART, transform: "translate(-12 -12)", fill: it.fill || PINK, stroke: O, "stroke-width": sw, "stroke-linejoin": "round" });
      else el(it.n, "path", { d: SPARK, transform: "translate(-12 -12)", fill: it.fill || YEL, stroke: O, "stroke-width": sw, "stroke-linejoin": "round" });
    });
    return (t) => items.forEach((it) => {
      const p = (t - it.t) / it.life;
      if (p <= 0 || p >= 1) { fade(it.n, 0); return; }
      const sc = it.size * Math.min(1, Math.sin(p * Math.PI) * 1.7);
      fade(it.n, 1);
      put(it.n, it.x + (it.dx || 0) * outCubic(p), it.y + (it.dy || 0) * outCubic(p), (it.rot || 0) + p * (it.kind === "heart" ? 0 : 36) + (it.kind === "heart" ? Math.sin(p * 9) * 8 : 0), Math.max(0.02, sc));
    });
  }
  // confetti of little flat squares and rice-grain ovals in the pack's colours, falling and turning
  function confetti(parent, n, VW, VH, cols, t0, rnd) {
    const bits = [];
    for (let i = 0; i < n; i++) {
      const g = el(parent, "g", { display: "none" }); g._off = true;
      const c = cols[i % cols.length];
      if (i % 3 === 0) el(g, "ellipse", { rx: 6, ry: 3.6, fill: c, stroke: O, "stroke-width": 1.6 });
      else el(g, "rect", { x: -5, y: -5, width: 10, height: 10, rx: 2.5, fill: c, stroke: O, "stroke-width": 1.6 });
      bits.push({ g, x: rnd() * VW, t: t0 + rnd() * 1.6, sp: 120 + rnd() * 110, sway: 10 + rnd() * 20, ph: rnd() * 6, rot: rnd() * 360, vr: (rnd() - 0.5) * 300 });
    }
    return (t) => bits.forEach((b) => {
      const dt = t - b.t;
      if (dt <= 0) { fade(b.g, 0); return; }
      const y = -20 + dt * b.sp; if (y > VH + 20) { fade(b.g, 0); return; }
      fade(b.g, 1);
      put(b.g, b.x + Math.sin(dt * 2.2 + b.ph) * b.sway, y, b.rot + dt * b.vr, 1, 0.55 + 0.45 * Math.abs(Math.cos(dt * 3 + b.ph)));
    });
  }
  // a polaroid of the friend that drops in with a peg: their photo for the string
  function polaroid(parent, key) {
    const g = el(parent, "g");
    el(g, "rect", { x: -38, y: 0, width: 76, height: 90, rx: 5, fill: CREAM, stroke: O, "stroke-width": 2.6 });
    el(g, "rect", { x: -31, y: 7, width: 62, height: 62, fill: "#e6eef5", stroke: O, "stroke-width": 2.2 });
    const ph = inner(g, photoStr(key), -31, 7, 62, 62);
    const clipId = "wnclip" + (++friendN);
    const cp = el(el(g, "defs"), "clipPath", { id: clipId }); el(cp, "rect", { x: -31, y: 7, width: 62, height: 62 });
    ph.setAttribute("clip-path", `url(#${clipId})`);
    el(g, "rect", { x: -31, y: 7, width: 62, height: 62, fill: "none", stroke: O, "stroke-width": 2.2 });
    el(g, "rect", { x: -5, y: -10, width: 10, height: 20, rx: 3, fill: "#e9b97a", stroke: O, "stroke-width": 2.2 });
    return g;
  }
  // the speech bubble: words wrapped to fit, and a tail. tailDx moves the tail from the middle of the bubble so it can
  // point at the friend wherever the bubble has to sit; bubbleW() gives the width first so the caller can keep it on screen
  function wrap(text, maxW) {
    const words = String(text).split(" "), lines = []; let cur = "";
    const per = Math.max(12, Math.floor(maxW / 9.6));
    for (const w of words) { if ((cur + " " + w).trim().length > per) { lines.push(cur.trim()); cur = w; } else cur += " " + w; }
    if (cur.trim()) lines.push(cur.trim());
    return lines;
  }
  const bubbleW = (text, maxW) => { const lines = wrap(text, maxW); return Math.min(maxW, Math.max(...lines.map((l) => l.length)) * 9.4 + 28); };
  function bubble(parent, text, maxW, tailDx) {
    const g = el(parent, "g"), lines = wrap(text, maxW);
    const w = bubbleW(text, maxW), h = lines.length * 21 + 18, d = clamp(tailDx || 0, -w / 2 + 22, w / 2 - 22);
    // the tail leans toward the side it points to
    const lean = clamp((tailDx || 0) - d, -14, 14) * 0.5, r = 14, L = -w / 2, R = w / 2;
    // bubble and tail are one outline, so the tail joins the bottom edge with no gap, notch or second line
    el(g, "path", { d: `M${L + r} ${-h}H${R - r}A${r} ${r} 0 0 1 ${R} ${-h + r}V${-r}A${r} ${r} 0 0 1 ${R - r} 0H${d + 8}L${d - 2 + lean} 14L${d - 10} 0H${L + r}A${r} ${r} 0 0 1 ${L} ${-r}V${-h + r}A${r} ${r} 0 0 1 ${L + r} ${-h}Z`,
      fill: CREAM, stroke: O, "stroke-width": 2.6, "stroke-linejoin": "round" });
    lines.forEach((l, i) => { const t = el(g, "text", { x: 0, y: -h + 23 + i * 21, "text-anchor": "middle", "font-family": "Fredoka, system-ui, sans-serif", "font-size": 17, "font-weight": 500, fill: "#5a4636" }); t.textContent = l; });
    return g;
  }
  // a bubble over a friend's head: placed as near above the head as the screen allows, its tail on the head.
  // Returns { g, x, y } (where to put it); headX/headY = the point the tail should touch.
  const HEAD = 1.2;    // the top of a friend's head, as a share of their drawn height above the feet
  function headBubble(parent, text, maxW, VW, headX, headY) {
    const w = bubbleW(text, maxW), x = clamp(headX + w * 0.18, w / 2 + 8, VW - w / 2 - 8);
    return { g: bubble(parent, text, maxW, headX - x), x, y: headY - 14 };
  }

  // =====================================================================================================
  // 1. Lid and bow: the foods hop in turn, the lid comes down, a ribbon and bow, and the friend's happy dance
  // =====================================================================================================
  function lid(S) {
    const { VW, VH } = S, T = (window.ART.THEMES[S.opts.pack] || window.ART.THEMES.bento), rnd = rng(7);
    const back = S.layer();
    el(back, "rect", { x: 0, y: 0, width: VW, height: VH, fill: "#fcefd9" });
    // slow flat sun rays behind the box (soft wedges, no glow)
    const rays = el(back, "g");
    for (let i = 0; i < 12; i++) { const a0 = (i * 30) * Math.PI / 180, a1 = a0 + 0.26, R = Math.max(VW, VH);
      el(rays, "path", { d: `M0 0L${(Math.cos(a0) * R).toFixed(0)} ${(Math.sin(a0) * R).toFixed(0)}L${(Math.cos(a1) * R).toFixed(0)} ${(Math.sin(a1) * R).toFixed(0)}Z`, fill: i % 2 ? "#fbe3c4" : "#fff4e2" }); }
    const floorY = VH * 0.8;
    el(back, "rect", { x: 0, y: floorY, width: VW, height: VH - floorY, fill: "#e8b77e" });
    el(back, "rect", { x: 0, y: floorY, width: VW, height: 5, fill: O });
    const mid = S.layer(), top = S.layer();
    const lv = S.opts.level, geo = window.ART.boxGeom(lv);
    const scale = Math.min((VW * 0.74) / geo.w, (VH * 0.36) / geo.h);
    const B = boxSprite(S, mid, scale);
    const bx = VW / 2 - (geo.x + geo.w / 2) * scale, by = VH * 0.34 - (geo.y + geo.h / 2) * scale;
    // the lid: a rounded panel in the box colour with a little flower, then a ribbon and bow
    const lidG = el(mid, "g");
    const LW = geo.w * scale * 0.98, LH = geo.h * scale * 0.92;
    el(lidG, "rect", { x: -LW / 2, y: -LH / 2, width: LW, height: LH, rx: 26, fill: T.rim, stroke: O, "stroke-width": 3 });
    el(lidG, "rect", { x: -LW / 2 + 9, y: -LH / 2 + 9, width: LW - 18, height: LH - 18, rx: 19, fill: "none", stroke: T.rimLine || CREAM, "stroke-width": 2.5 });
    const ribbon = el(lidG, "g");
    el(ribbon, "rect", { x: -LW / 2, y: -9, width: LW, height: 18, fill: PINK, stroke: O, "stroke-width": 2.5 });
    el(ribbon, "rect", { x: -9, y: -LH / 2, width: 18, height: LH, fill: PINK, stroke: O, "stroke-width": 2.5 });
    const bow = el(lidG, "g");
    el(bow, "path", { d: "M0 0C-12 -22 -40 -26 -42 -8C-44 8 -18 10 0 0Z", fill: "#ff8fab", stroke: O, "stroke-width": 2.6, "stroke-linejoin": "round" });
    el(bow, "path", { d: "M0 0C12 -22 40 -26 42 -8C44 8 18 10 0 0Z", fill: "#ff8fab", stroke: O, "stroke-width": 2.6, "stroke-linejoin": "round" });
    el(bow, "path", { d: "M-4 4L-16 30L-6 27L-2 34L2 6Z M4 4L16 30L6 27L2 34L-2 6Z", fill: "#ff8fab", stroke: O, "stroke-width": 2.4, "stroke-linejoin": "round" });
    el(bow, "rect", { x: -9, y: -9, width: 18, height: 18, rx: 6, fill: "#ffb0c0", stroke: O, "stroke-width": 2.6 });
    const gcx = bx + (lv.box.w * 50) * scale, gcy = by + (lv.box.h * 50) * scale;
    const boxCx = bx + (geo.x + geo.w / 2) * scale, boxCy = by + (geo.y + geo.h / 2) * scale;
    // the friend, on the counter to the left (or below on a narrow screen), and their thank-you
    const tall = clamp(VH * 0.19, 110, 160), fx = Math.max(76, VW * 0.27), fy = floorY + 8;
    const fr = friendSprite(top, S.opts.friend, tall);
    const hb = headBubble(top, S.opts.line || "Thank you!", Math.min(260, VW * 0.62), VW, fx, fy - tall * HEAD), bub = hb.g;
    const pol = null;   // (no photo drop: new friends go into the Lunch photos album quietly)
    const n = B.foods.length, T0 = 0.6, step = HOPS / Math.max(1, n), cue = spaced(S);
    B.foods.forEach((f, i) => { f.t = T0 + i * step; cue(f.t, "place"); });
    const tLid = T0 + n * step + 0.5, tBow = tLid + 1.2, tFriend = tLid + 0.2, tParty = tBow + 0.5;
    S.cue(tLid + 0.55, "plop"); S.cue(tBow, "turn"); S.cue(tBow + 0.35, "chime"); S.cue(tParty, "win");
    if (pol) S.cue(tParty + 2.3, "pick");
    const sp = [];
    B.foods.forEach((f, i) => sp.push({ t: f.t + 0.08, life: 0.9, x: bx + f.cx * scale, y: by + f.cy * scale - 10, size: 0.9, kind: "spark", fill: i % 2 ? YEL : CREAM, dy: -26 }));
    for (let i = 0; i < 14; i++) sp.push({ t: tParty + i * 0.16, life: 1.4, x: boxCx + (rnd() - 0.5) * geo.w * scale * 1.3, y: boxCy + (rnd() - 0.5) * geo.h * scale * 1.2, size: 1 + rnd() * 0.7, kind: i % 3 ? "spark" : "heart", fill: i % 3 ? [YEL, CREAM][i % 2] : PINK, dy: -20 });
    for (let i = 0; i < 6; i++) sp.push({ t: tFriend + 1.4 + i * 0.5, life: 1.8, x: fx + (rnd() - 0.5) * 30, y: fy - tall * 1.1, size: 1.1, kind: "heart", fill: PINK, dy: -70, dx: (rnd() - 0.5) * 40 });
    const tw = twinkles(top, sp);
    const conf = confetti(top, 46, VW, VH, T.cols.concat([PINK, YEL]), tParty, rnd);
    const dur = tParty + (pol ? 5.6 : 4.8), tOff = dur - 2.2;
    S.cue(tOff, "chime");
    return {
      dur, still: tParty + 1.6,
      update(t) {
        put(rays, VW / 2, VH * 0.45, t * 6);
        const rise = outCubic(prog(t, 0, 0.6));
        put(B.n, bx, by + (1 - rise) * 60);
        B.foods.forEach((f) => { const h = bump(t, f.t, 0.42); put(f.n, f.cx, f.cy - h * 34, Math.sin((t - f.t) * 14) * 6 * h, 1 + h * 0.08, 1 - h * 0.05); });
        // the lid drops from above, squashes a touch, then sits
        const lp = prog(t, tLid, 0.6), land = bump(t, tLid + 0.55, 0.3);
        const off = inOut(prog(t, tOff, 1.1));
        if (t < tLid || off >= 1) fade(lidG, 0); else { fade(lidG, 1); put(lidG, boxCx + off * VW * 0.1, lerp(-LH, boxCy - 6, outCubic(lp)) + land * 4 - off * (boxCy + LH), off * 14, 1 + land * 0.03, 1 - land * 0.04); }
        fade(ribbon, t >= tBow - 0.3 ? 1 : 0); put(ribbon, 0, 0, 0, clamp(outBack(prog(t, tBow - 0.3, 0.4)), 0.01, 2), 1);
        const bp = prog(t, tBow, 0.5); if (t < tBow) fade(bow, 0); else { fade(bow, 1); put(bow, 0, 0, Math.sin(t * 3) * 3, Math.max(0.01, outBack(bp))); }
        // the friend: slides in, then a happy hop-hop-hop that keeps going softly
        const fp = outCubic(prog(t, tFriend, 0.8));
        const hop = t > tParty - 0.3 ? -Math.abs(Math.sin((t - tParty + 0.3) * Math.PI * 1.6)) * 18 : 0;
        put(fr, lerp(-120, fx, fp), fy + hop, Math.sin(t * 2.4) * 2);
        const bp2 = outBack(prog(t, tParty - 0.1, 0.5));
        if (t < tParty - 0.1) fade(bub, 0); else { fade(bub, 1); put(bub, hb.x, hb.y + hop, 0, Math.max(0.01, bp2)); }
        if (pol) { const pp = prog(t, tParty + 2.3, 0.9); if (t < tParty + 2.3) fade(pol, 0); else { fade(pol, 1); put(pol, VW - 58, lerp(-120, 40, outBack(pp)), -6 + Math.sin(t * 2) * 3); } }
        tw(t); conf(t);
      },
    };
  }

  // =====================================================================================================
  // 2. Picnic on the hill: the box on a blanket in the sun; every food floats up in a ring to show off, then
  //    settles back home in turn while the friend cheers
  // =====================================================================================================
  function picnic(S) {
    const { VW, VH } = S, T = (window.ART.THEMES[S.opts.pack] || window.ART.THEMES.bento), rnd = rng(23);
    const sky = S.layer();
    el(sky, "rect", { x: 0, y: 0, width: VW, height: VH, fill: "#cfe8f7" });
    const sun = el(sky, "g");
    for (let i = 0; i < 10; i++) el(sun, "rect", { x: -4, y: -62, width: 8, height: 18, rx: 4, fill: YEL, stroke: O, "stroke-width": 2.2, transform: `rotate(${i * 36})` });
    el(sun, "circle", { r: 36, fill: YEL, stroke: O, "stroke-width": 3 });
    const clouds = [0, 1, 2].map((i) => { const c = el(sky, "g"); el(c, "path", { d: CLOUD, fill: CREAM, stroke: O, "stroke-width": 1.4, transform: `scale(${1.6 + i * 0.4})` }); return { c, y: 60 + i * 52, sp: 9 + i * 5, x0: rnd() * VW }; });
    const hy = VH * 0.5;
    el(sky, "path", { d: `M-20 ${hy + 30} Q${VW * 0.3} ${hy - 50} ${VW * 0.62} ${hy + 4} T${VW + 20} ${hy - 10} V${VH + 20} H-20Z`, fill: "#b6e29c", stroke: O, "stroke-width": 3 });
    el(sky, "path", { d: `M-20 ${hy + 90} Q${VW * 0.5} ${hy + 40} ${VW + 20} ${hy + 100} V${VH + 20} H-20Z`, fill: "#aedc94" });
    // little flowers in the grass
    for (let i = 0; i < 9; i++) { const g = el(sky, "g", { transform: `translate(${(rnd() * VW).toFixed(0)} ${(hy + 60 + rnd() * (VH - hy - 80)).toFixed(0)})` });
      for (let k = 0; k < 5; k++) el(g, "circle", { cx: Math.cos(k * 1.257) * 5, cy: Math.sin(k * 1.257) * 5, r: 4, fill: [CREAM, PINK, YEL][i % 3], stroke: O, "stroke-width": 1.4 });
      el(g, "circle", { r: 3, fill: YEL, stroke: O, "stroke-width": 1.4 }); }
    const lv = S.opts.level, geo = window.ART.boxGeom(lv);
    const scale = Math.min((VW * 0.56) / geo.w, (VH * 0.3) / geo.h);
    const bw = geo.w * scale, bh = geo.h * scale, cx = VW * 0.58, cy = VH * 0.7;
    // the blanket: one plain colour with a scalloped edge (no gingham)
    const blanket = el(sky, "g", { transform: `translate(${cx} ${cy + 6}) rotate(-3)` });
    const BW = bw + 70, BH = bh + 50;
    let sc = `M${-BW / 2} ${-BH / 2}`;
    const nx = Math.max(6, Math.round(BW / 26)), ny = Math.max(4, Math.round(BH / 26));
    for (let i = 0; i < nx; i++) sc += `q${BW / nx / 2} -9 ${BW / nx} 0`;
    for (let i = 0; i < ny; i++) sc += `q9 ${BH / ny / 2} 0 ${BH / ny}`;
    for (let i = 0; i < nx; i++) sc += `q${-BW / nx / 2} 9 ${-BW / nx} 0`;
    for (let i = 0; i < ny; i++) sc += `q-9 ${-BH / ny / 2} 0 ${-BH / ny}`;
    el(blanket, "path", { d: sc + "Z", fill: "#ff9f8f", stroke: O, "stroke-width": 3, "stroke-linejoin": "round" });
    el(blanket, "rect", { x: -BW / 2 + 12, y: -BH / 2 + 12, width: BW - 24, height: BH - 24, rx: 10, fill: "none", stroke: CREAM, "stroke-width": 3, "stroke-dasharray": "10 8" });
    const mid = S.layer(), top = S.layer();
    const B = boxSprite(S, mid, scale);
    const bx = cx - (geo.x + geo.w / 2) * scale, by = cy - (geo.y + geo.h / 2) * scale;
    put(B.n, bx, by);
    // where each food floats to: a ring above the box
    const n = B.foods.length, R = Math.min(VW * 0.29, 150), ringCy = cy - bh / 2 - 46;
    const cue = spaced(S);
    B.foods.forEach((f, i) => {
      const a = Math.PI * (1.12 + (0.76 * i) / Math.max(1, n - 1));
      f.tx = (VW / 2 + Math.cos(a) * R - bx) / scale; f.ty = (ringCy + Math.sin(a) * R * 0.62 - by) / scale;
      f.up = 0.8 + i * FLOAT_UP / n; f.down = 5.6 + i * FLOAT_DOWN / n; f.ph = i * 0.8;
      cue(f.up, "pick"); cue(f.down + 0.55, "place");
    });
    const tall = clamp(VH * 0.19, 110, 160), fx = Math.max(62, Math.min(VW * 0.17, cx - bw / 2 - 30)), fy = cy + bh * 0.45;
    const fr = friendSprite(top, S.opts.friend, tall);
    const hb = headBubble(top, S.opts.line || "Thank you!", Math.min(260, VW * 0.62), VW, fx, fy - tall * HEAD), bub = hb.g;
    const pol = null;   // (no photo drop: new friends go into the Lunch photos album quietly)
    const tHome = 5.6 + FLOAT_DOWN + 0.6, tParty = tHome + 0.1;
    S.cue(0.2, "chime"); S.cue(tParty, "win");
    if (pol) S.cue(tParty + 2.2, "pick");
    const sp = [];
    B.foods.forEach((f, i) => sp.push({ t: f.up + 0.5, life: 1.1, x: bx + f.tx * scale, y: by + f.ty * scale - 16, size: 0.95, kind: "spark", fill: i % 2 ? YEL : CREAM, dy: -18 }));
    for (let i = 0; i < 16; i++) sp.push({ t: tParty + i * 0.15, life: 1.4, x: VW * (0.1 + 0.8 * rnd()), y: VH * (0.15 + 0.5 * rnd()), size: 1 + rnd() * 0.7, kind: i % 4 === 0 ? "heart" : "spark", fill: i % 4 === 0 ? PINK : [YEL, CREAM][i % 2] });
    for (let i = 0; i < 5; i++) sp.push({ t: 2.2 + i * 0.7, life: 1.8, x: fx + (rnd() - 0.5) * 24, y: fy - tall * 1.05, size: 1, kind: "heart", fill: PINK, dy: -60, dx: (rnd() - 0.5) * 36 });
    const tw = twinkles(top, sp);
    const conf = confetti(top, 40, VW, VH, T.cols.concat([PINK, YEL]), tParty + 0.2, rnd);
    const dur = tParty + (pol ? 5.2 : 4.2);
    return {
      dur, still: tParty + 1.4,
      update(t) {
        put(sun, VW - 70, lerp(150, 78, outCubic(prog(t, 0, 2))), t * 8);
        clouds.forEach((c) => put(c.c, ((c.x0 + t * c.sp) % (VW + 160)) - 80, c.y));
        B.foods.forEach((f) => {
          const u = inOut(prog(t, f.up, 0.9)), d = inOut(prog(t, f.down, 0.7));
          const p = u * (1 - d), bob = Math.sin(t * 2.6 + f.ph) * 7 * p;
          const x = lerp(f.cx, f.tx, p), y = lerp(f.cy, f.ty, p) + bob / scale - Math.sin(u * Math.PI) * 30 / scale * (1 - d) - Math.sin(d * Math.PI) * 24 / scale;
          const land = bump(t, f.down + 0.55, 0.25);
          put(f.n, x, y, Math.sin(t * 2 + f.ph) * 8 * p, 1 - 0.25 * p + land * 0.06, 1 - 0.25 * p - land * 0.06);
        });
        const hop = t > 0.9 ? -Math.abs(Math.sin((t - 0.9) * Math.PI * (t > tParty ? 1.7 : 0.9))) * (t > tParty ? 18 : 8) : 0;
        const fp = outCubic(prog(t, 0, 0.9));
        put(fr, lerp(-110, fx, fp), fy + hop, Math.sin(t * 2.2) * 2);
        const bp = outBack(prog(t, tParty - 0.1, 0.5));
        if (t < tParty - 0.1) fade(bub, 0); else { fade(bub, 1); put(bub, hb.x, hb.y + hop, 0, Math.max(0.01, bp)); }
        if (pol) { const pp = prog(t, tParty + 2.2, 0.9); if (t < tParty + 2.2) fade(pol, 0); else { fade(pol, 1); put(pol, 60, lerp(-120, 36, outBack(pp)), 5 + Math.sin(t * 2) * 3); } }
        tw(t); conf(t);
      },
    };
  }

  // =====================================================================================================
  // 3. The feast: "Yummy! Yummy! YUMMY!", then the friend dives in and eats the lot, chomp by chomp: bites come out of
  //    each food right where it sits, crumbs burst from every bite, "Yum!" bubbles, happy wiggles and puffs. Then
  //    an empty box, a happy sigh, a thank-you, hearts and confetti (and their photo, if it's their first lunch)
  // =====================================================================================================
  function feast(S) {
    const { VW, VH } = S, T = (window.ART.THEMES[S.opts.pack] || window.ART.THEMES.bento), rnd = rng(31);
    const back = S.layer();
    el(back, "rect", { x: 0, y: 0, width: VW, height: VH, fill: "#fcefd9" });
    // a soft wall pattern of little rounded dashes, then a wooden table
    for (let i = 0; i < 46; i++) { const x = Math.round(rnd() * VW), y = Math.round(rnd() * VH * 0.62);
      el(back, "rect", { x: x - 6, y: y - 2.5, width: 12, height: 5, rx: 2.5, fill: "#f1d9b4", transform: `rotate(${Math.round(rnd() * 180)} ${x} ${y})` }); }
    const lv = S.opts.level, geo = window.ART.boxGeom(lv);
    const scale = Math.min((VW * 0.6) / geo.w, (VH * 0.32) / geo.h);
    const bw = geo.w * scale, bh = geo.h * scale;
    const tableY = VH * 0.66;
    const bcx = Math.min(VW - bw / 2 - 10, VW * 0.66), bcy = tableY - bh * 0.32;
    el(back, "rect", { x: -10, y: tableY, width: VW + 20, height: VH - tableY + 10, fill: "#e8b77e", stroke: O, "stroke-width": 3 });
    el(back, "rect", { x: -10, y: tableY + 14, width: VW + 20, height: 4, fill: "#c99560" });
    const mid = S.layer(), crumbL = S.layer(), top = S.layer();
    const B = boxSprite(S, mid, scale);
    const bx = bcx - (geo.x + geo.w / 2) * scale, by = bcy - (geo.y + geo.h / 2) * scale;
    // the friend, big, on the left, leaning over the box to eat
    const tall = clamp(VH * 0.24, 140, 190), fx = Math.max(70, Math.min(VW * 0.2, bcx - bw / 2 - 50)), fy = tableY + tall * 0.42;
    const fr = friendSprite(top, S.opts.friend, tall);
    // timings: the friend bounces in, chants, dives in, then eats every food in the box, bite by bite
    const n = B.foods.length, tIn = 0.3, tChant = 1.0, tDive = 2.9, T0 = 3.4;
    // from the side nearest the friend, then on across the box
    const order = B.foods.slice().sort((p, q) => (p.cx - q.cx) || (p.cy - q.cy));
    const nb = (f) => clamp(f.cells.length, 2, 4);
    const total = order.reduce((a, f) => a + nb(f), 0), gap = EAT / Math.max(1, total + n * 0.6), cue = spaced(S);
    // the bites themselves (Cookie Box style): a big round bite with two little tooth scallops beside it, cut out of the
    // food with an SVG mask, starting from the food's left and working right; the food is gone after its last bite
    const BITE_AT = [Math.PI * 0.95, Math.PI * 1.35, Math.PI * 0.6, Math.PI * 1.1];
    const bites = [];
    let at = T0;
    order.forEach((f, i) => {
      const k = nb(f), cells = f.cells.slice().sort((p, q) => (p[0] - q[0]) || (p[1] - q[1]));
      const mid = "wnm" + (++friendN), g0 = f.n.firstElementChild;
      const mask = el(el(f.n, "defs"), "mask", { id: mid, maskUnits: "userSpaceOnUse", x: -f.w / 2 - 80, y: -f.h / 2 - 80, width: f.w + 160, height: f.h + 160 });
      el(mask, "rect", { x: -f.w / 2 - 80, y: -f.h / 2 - 80, width: f.w + 160, height: f.h + 160, fill: "#fff" });
      if (g0) g0.setAttribute("mask", `url(#${mid})`);
      f.bites = [];
      for (let j = 0; j < k; j++) {
        const [cx0, cy0] = cells[Math.min(cells.length - 1, Math.floor((j * cells.length) / k))];
        const th = BITE_AT[j % BITE_AT.length], ox = cx0 * 100 + 50 - f.w / 2, oy = cy0 * 100 + 50 - f.h / 2;
        const c = (ang, dist) => [ox + Math.cos(ang) * dist, oy + Math.sin(ang) * dist];
        const g = el(mask, "g", { fill: "#000", display: "none" }); g._off = true;
        const [x1, y1] = c(th, 30), [x2, y2] = c(th - 0.62, 34), [x3, y3] = c(th + 0.62, 34);
        el(g, "circle", { cx: x1.toFixed(1), cy: y1.toFixed(1), r: 40 });
        el(g, "circle", { cx: x2.toFixed(1), cy: y2.toFixed(1), r: 21 });
        el(g, "circle", { cx: x3.toFixed(1), cy: y3.toFixed(1), r: 21 });
        const b = { f, g, t: at, x: bx + (f.cx + x1) * scale, y: by + (f.cy + y1) * scale, food: i };
        f.bites.push(b); bites.push(b); cue(at, "chomp");
        at += gap;
      }
      f.t = f.bites[0].t; f.gone = at; at += gap * 0.6;
    });
    const tEnd = at + 0.2, tSigh = tEnd + 0.2, tThanks = tSigh + 0.9, tParty = tThanks + 0.2;
    S.cue(tChant, "squeak"); S.cue(tChant + 0.55, "squeak"); S.cue(tChant + 1.1, "squeak"); S.cue(tDive, "rise");
    S.cue(tSigh, "toot"); S.cue(tThanks, "chime"); S.cue(tParty, "win");
    // "Yummy!" x3, then the friend's "Yum! Yum! Yum!" as they eat, then the thank-you
    const words = [];
    // every bubble is the friend's: it sits over their head with its tail on it, and follows them as they hop and lean
    const say = (text, t, life, big) => { const hb = headBubble(top, text, big ? Math.min(280, VW * 0.66) : 190, VW, fx, fy - tall * HEAD); words.push({ g: hb.g, t, life, x: hb.x, y: hb.y }); };
    say("Yummy!", tChant, 0.55);
    say("Yummy! Yummy!", tChant + 0.55, 0.55);
    say("Yummy! Yummy! YUMMY!", tChant + 1.1, 1.2);
    // while they eat, the friend's own bubble (right above their head) builds up "Yum!", "Yum! Yum!", "Yum! Yum! Yum!"
    for (let k = 0, t0 = T0; t0 < tEnd - 0.15; k++, t0 += 0.42) say(["Yum!", "Yum! Yum!", "Yum! Yum! Yum!"][k % 3], t0, Math.min(0.5, tEnd + 0.1 - t0));
    say(S.opts.line || "Thank you!", tThanks, 99, true);
    // crumbs: lots of little flat bits in the pack's colours that burst out of each bite in every direction, then
    // settle on the table (drawn behind the friend, so none land on their face) and stay there. A few stick to their cheeks.
    // (they stay where they land, a happy mess, until the card; at most about 400 in all so phones stay smooth)
    const crumbs = [], many = S.opts.reduced ? 3 : Math.max(4, Math.min(14, Math.floor(400 / Math.max(1, bites.length))));
    bites.forEach((b, i) => {
      for (let k = 0; k < many; k++) {
        const g = el(crumbL, "g", { display: "none" }); g._off = true;
        const c = T.cols[(i * 5 + k) % T.cols.length], sz = 0.7 + rnd() * 0.7;
        if (k % 2) el(g, "ellipse", { rx: 4.2 * sz, ry: 2.8 * sz, fill: c, stroke: O, "stroke-width": 1.5 });
        else el(g, "rect", { x: -3.2 * sz, y: -3.2 * sz, width: 6.4 * sz, height: 6.4 * sz, rx: 1.6, fill: c, stroke: O, "stroke-width": 1.5 });
        const a = rnd() * Math.PI * 2, sp = 140 + rnd() * 320;
        crumbs.push({ g, t: b.t, x: b.x, y: b.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140, rot: rnd() * 360, vr: (rnd() - 0.5) * 700, floor: tableY + 6 + rnd() * (VH - tableY - 12) });
      }
    });
    const cheeks = el(fr, "g");
    const cheekBits = [];
    for (let k = 0; k < 4; k++) {
      const side = k % 2 ? 1 : -1, g = el(cheeks, "g", { display: "none" }); g._off = true;
      el(g, "ellipse", { rx: 3.6, ry: 2.6, fill: T.cols[(k * 3 + 1) % T.cols.length], stroke: O, "stroke-width": 1.4 });
      put(g, side * tall * (0.19 + 0.04 * (k >> 1)), -tall * (0.6 - 0.04 * (k >> 1)), k * 40);
      cheekBits.push({ g, t: bites.length ? bites[Math.min(bites.length - 1, Math.floor((k + 1) * bites.length / 5))].t : 0 });
    }
    const sp = [];
    for (let i = 0; i < 8; i++) sp.push({ t: tSigh + 0.2 + i * 0.32, life: 1.8, x: fx + (rnd() - 0.5) * 40, y: fy - tall * 0.9, size: 1.1, kind: "heart", fill: PINK, dy: -80, dx: (rnd() - 0.5) * 50 });
    for (let i = 0; i < 14; i++) sp.push({ t: tParty + i * 0.15, life: 1.4, x: bcx + (rnd() - 0.5) * bw * 1.2, y: bcy + (rnd() - 0.5) * bh, size: 1 + rnd() * 0.6, kind: i % 3 ? "spark" : "heart", fill: i % 3 ? [YEL, CREAM][i % 2] : PINK, dy: -22 });
    const tw = twinkles(top, sp);
    const conf = confetti(top, 46, VW, VH, T.cols.concat([PINK, YEL]), tParty, rnd);
    const dur = tParty + 4.2;
    return {
      dur, still: tThanks + 1.2,
      update(t) {
        put(B.n, bx, by + (1 - outCubic(prog(t, 0, 0.6))) * 50);
        // the friend: bounces in, hops on each "Yummy!", dives forward, then chomps (a squash and a wiggle at each bite)
        const inP = outCubic(prog(t, tIn, 0.6));
        let x = lerp(-140, fx, inP), y = fy, rot = Math.sin(t * 2.4) * 2, sx = 1, sy = 1;
        for (let k = 0; k < 3; k++) y -= bump(t, tChant + k * 0.55, 0.42) * (k === 2 ? 34 : 22);
        const dive = bump(t, tDive, 0.5);
        x += dive * 26; y -= dive * 30; rot += dive * 12;
        if (t > T0 - 0.2 && t < tEnd) {
          // leaning right in over the box, wiggling happily; a squash and a puff on every bite
          x += 8 * outCubic(prog(t, T0 - 0.2, 0.3)); rot += 9 + Math.sin(t * 9) * 3;
          // (quick bites overlap on a big box: the squash and the hop stay as big as one or two bites make them)
          let sq = 0, hp = 0; for (const b of bites) { sq += bump(t, b.t - 0.03, 0.2); hp += bump(t, b.t + 0.08, 0.22); }
          sq = Math.min(sq, 1.5); hp = Math.min(hp, 1.5); sy -= sq * 0.045; sx += sq * 0.04; y -= hp * 5;
        }
        // the happy sigh: a slow lean back, puffed out and round, and a gentle sway
        const sigh = bump(t, tSigh, 1.4);
        rot -= sigh * 8; sx += sigh * 0.07; sy += sigh * 0.03;
        if (t > tParty) y -= Math.abs(Math.sin((t - tParty) * Math.PI * 1.5)) * 14;
        put(fr, x, y, rot, sx, sy); const hdx = x - fx + Math.sin(rot * Math.PI / 180) * tall * 0.8, hdy = y - fy;
        // each food stays in its spot: a little wobble at every bite as the bites are cut out, then a pop and it's gone
        B.foods.forEach((f) => {
          if (!f.bites) { put(f.n, f.cx, f.cy); return; }
          f.bites.forEach((b) => fade(b.g, t >= b.t ? 1 : 0));
          if (t >= f.gone + 0.12) { fade(f.n, 0); return; }
          fade(f.n, 1);
          let wob = 0; for (const b of f.bites) wob += bump(t, b.t, 0.16); wob = Math.min(wob, 1.5);
          const pop = prog(t, f.gone, 0.12), k = 1 - pop;
          put(f.n, f.cx, f.cy - wob * 4, Math.sin(t * 40) * 4 * wob, Math.max(0.02, k * (1 + wob * 0.04)), Math.max(0.02, k * (1 - wob * 0.05)));
        });
        crumbs.forEach((c) => {
          const dt = t - c.t;
          if (dt <= 0) { fade(c.g, 0); return; }
          const yy = Math.min(c.floor, c.y + c.vy * dt + 420 * dt * dt), landed = yy >= c.floor;
          fade(c.g, 1);
          put(c.g, c.x + c.vx * Math.min(dt, 0.75), yy, landed ? c.rot : c.rot + dt * c.vr);
        });
        words.forEach((wd) => {
          const p = prog(t, wd.t, 0.3), out = prog(t, wd.t + wd.life - 0.25, 0.25);
          if (t < wd.t || out >= 1) { fade(wd.g, 0); return; }
          fade(wd.g, 1 - out);
          put(wd.g, wd.x + hdx, wd.y + hdy - out * 10, Math.sin((t - wd.t) * 6) * 2, Math.max(0.01, outBack(p)));
        });
        cheekBits.forEach((c) => fade(c.g, t >= c.t ? 1 : 0));
        tw(t); conf(t);
      },
    };
  }

  const SHOWS = { feast, lid, picnic };
  // the shows the game takes turns through: only the feast now. (It was feast, lid, feast, picnic; an old save's turn
  // counter is simply taken round this one-show list.)
  const list = [{ id: "feast", name: "The feast" }];

  function ensureCss() {
    if (document.getElementById("wins-css")) return;
    const st = document.createElement("style"); st.id = "wins-css";
    st.textContent = ".wn-root{position:absolute;inset:0;overflow:hidden;opacity:0;pointer-events:none}" +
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
    const cues = [];
    const S = { VW, VH, opts, layer: () => el(svg, "g"), cue: (t, name, ...args) => cues.push({ t, name, args }) };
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
    try { scene = (SHOWS[id] || SHOWS.lid)(S); scene.update(opts.reduced ? scene.still : 0); }
    catch (e) { if (window.console) console.error("wins:", e); finish(); return { done, skip, seek() {} }; }
    const seek = (t) => { scene.update(t); root.style.opacity = Math.min(prog(t, 0, 0.35), 1 - prog(t, scene.dur - 0.8, 0.8)).toFixed(3); };
    if (opts.manual) { root.style.opacity = "1"; return { done, skip, seek, dur: scene.dur, still: scene.still }; }
    if (opts.reduced) {
      // reduced motion: one calm still picture, a soft chime, then away
      root.className = "wn-root wn-calm";
      raf = requestAnimationFrame(() => { root.style.opacity = "1"; });
      sound({ name: "chime", args: [0] });
      timers.push(setTimeout(() => { root.style.opacity = "0"; }, 2500), setTimeout(finish, 2850));
      return { done, skip, seek };
    }
    cues.sort((a, b) => a.t - b.t);
    let t = 0, last = 0, ci = 0;
    const frame = (now) => {
      if (over) return;
      if (last) t += clamp((now - last) / 1000, 0, 0.1);    // a hidden tab pauses the show instead of jumping ahead
      last = now;
      while (ci < cues.length && cues[ci].t <= t) { if (t - cues[ci].t < 0.3) sound(cues[ci]); ci++; }
      try { seek(t); } catch (e) { if (window.console) console.error("wins:", e); finish(); return; }
      if (t >= scene.dur) { finish(); return; }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return { done, skip, seek };
  }

  return { list, play };
})();
