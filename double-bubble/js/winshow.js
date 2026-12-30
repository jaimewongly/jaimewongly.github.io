/* Two by Two rework (mock): the two win shows. No paper confetti.
 *   Cupcakes: a three-tier cake stand pops up out of the tray, the cupcakes hop on from the bakery row, smallest first,
 *             and a cherry lands last with a bonk and a puff of sprinkles.
 *   Fish:     a treasure chest pops out of the sand and opens, the fish swim out one by one into a ring, the Whale Shark
 *             takes the middle, a bubble carries up a crown, pops, and the ring swims a lap of honour.
 * Everything is a Web Animation with its own delay, so the whole show can be paused and stepped (TBT_WIN.seek) for recording.
 * Flat shapes, one outline colour, no blur or glow. Ids are not used at all (no clips), so nothing can clash.
 *   TBT_WIN.play({ theme, arts, minis, board, title, text, buttons: [[label, cls, fn]], find })   find: an element for the card (the find strip)   TBT_WIN.clear()
 */
window.TBT_WIN = (() => {
  "use strict";
  const O = "#7a4e32";
  let layer = null, anims = [], cues = [], timers = [], onCue = null, skipper = null, chip = null;
  // sound cues: the game plays a note as each friend lands and the win tune at the big moment
  // ("hop" n: friend n lands or arrives; "open": the chest flies open; "pop": the crown's bubble pops; "finale")
  const cue = (at, name, n) => cues.push([at, name, n]);
  const el = (tag, css, html) => { const e = document.createElement(tag); if (css) e.style.cssText = css; if (html) e.innerHTML = html; return e; };
  function A(node, frames, delay, duration, easing = "linear", fill = "both") {
    const a = node.animate(frames, { delay, duration, easing, fill });
    anims.push(a);
    return a;
  }
  const POP = "cubic-bezier(.3,1.6,.5,1)";
  // a hop from (x0,y0) to (x1,y1) that peaks `up` above the higher end: sampled, so x and y share one animation
  function hopFrames(x0, y0, x1, y1, up, n = 12) {
    const top = Math.min(y0, y1) - up, out = [];
    // a parabola through the start, the peak and the end
    const a = y0 - top, b = y1 - top, tp = Math.sqrt(a) / (Math.sqrt(a) + Math.sqrt(b));
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = x0 + (x1 - x0) * t;
      const y = t < tp ? top + a * ((tp - t) / tp) ** 2 : top + b * ((t - tp) / (1 - tp)) ** 2;
      out.push({ translate: `${x.toFixed(1)}px ${y.toFixed(1)}px` });
    }
    return out;
  }
  // Every moving piece is two boxes: a wrapper that only travels (translate) and the drawing inside it, which only
  // grows, squashes, turns and fades. One element never mixes a translate animation with a separate scale or rotate
  // animation, and with no animation applied a piece is see-through (opacity 0) and parked where it ends up, never at
  // the stage's 0,0. On iPhones every cupcake ALSO showed in the board's top-left corner while the show played
  // (2026-12-29): that corner is where a piece sits when its travel isn't drawn. See docs/playbooks/wins.md.
  function mover(node, parent, rest) {
    const w = el("div", `position:absolute;left:0;top:0;width:0;height:0${rest ? ";translate:" + rest : ""}`);
    w.appendChild(node); parent.appendChild(w);
    return w;
  }
  // the same keyframes with only some properties (offsets and easings kept), to split one animation over two boxes
  const only = (frames, keys) => frames.map((f) => { const o = {}; for (const k in f) if (k === "offset" || k === "easing" || keys.includes(k)) o[k] = f[k]; return o; });
  function sprite(src, size, parent, rest) {
    const i = el("img", `position:absolute;left:0;top:0;width:${size}px;height:${size}px;margin:${-size / 2}px 0 0 ${-size / 2}px;pointer-events:none;opacity:0`);
    i.src = src; i.alt = ""; i.draggable = false;
    i.mover = mover(i, parent, rest);
    return i;
  }
  // little flat bits flying out from a point and falling (sprinkles, drops)
  function burst(parent, x, y, at, n, make, o = {}) {
    const dur = o.dur || 1900, g = o.g || 1500, T = dur / 1000;
    for (let i = 0; i < n; i++) {
      const r1 = ((i * 73) % 97) / 97, r2 = ((i * 41) % 89) / 89;
      const h = (k) => { const x = Math.sin((i + 1) * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };   // a scatter that is the same every time
      const ang = o.thrown ? -Math.PI * (0.08 + 0.84 * h(1)) : -Math.PI * (0.12 + 0.76 * (i + 0.5) / n) + (r1 - 0.5) * 0.3;
      const sp = o.thrown ? (o.sp || 330) * (0.3 + 1.1 * h(2) ** 0.8) : (o.sp || 330) * (0.55 + r2 * 0.75), late = (o.thrown ? h(3) : r1) * (o.spread || 160);
      const g1 = o.thrown ? g * (0.8 + 0.5 * h(5)) : g;
      const p = make(i); p.style.position = "absolute"; p.style.left = "0"; p.style.top = "0";
      const w = mover(p, parent); w.style.opacity = "0";   // the fall and fade on the wrapper, the spin on the piece
      const fr = [];
      // no fade: each piece keeps falling until it is well past the bottom of the screen
      for (let k = 0; k <= 14; k++) { const t = k / 14 * T; fr.push({ translate: `${(x + Math.cos(ang) * sp * t).toFixed(1)}px ${(y + Math.sin(ang) * sp * t + g1 * t * t / 2).toFixed(1)}px`, opacity: 1 }); }
      fr[0].opacity = 0; fr[1].opacity = 1;
      w.style.translate = fr[fr.length - 1].translate;
      A(w, fr, at + late, dur);
      A(p, [{ rotate: (o.thrown ? Math.round(h(6) * 360) : 0) + "deg" }, { rotate: (o.thrown ? Math.round((h(4) - 0.5) * 2200) : i % 2 ? 620 : -540) + "deg" }], at + late, dur);
    }
  }

  // ---------- the stage: a 360 x 360 box laid exactly over the board ----------
  function open(o) {
    clear();
    const r = o.board.getBoundingClientRect(), u = r.width / 360;
    layer = el("div", "position:fixed;inset:0;z-index:45;pointer-events:none;overflow:hidden");
    layer.className = "tbt-win";
    const scrim = el("div", `position:absolute;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:22px;box-sizing:border-box;border:3px solid ${O};background:${o.theme === "fish" ? "#d2eef5" : "#fff3d9"}`);
    layer.appendChild(scrim);
    A(scrim, [{ opacity: 0 }, { opacity: 0.93 }], 0, 300, "ease-out");
    const stage = el("div", `position:absolute;left:${r.left}px;top:${r.top}px;width:360px;height:360px;transform-origin:0 0;transform:scale(${u})`);
    const inner = el("div", "position:absolute;inset:0;transform-origin:50% 96%");
    stage.appendChild(inner); layer.appendChild(stage);
    document.body.appendChild(layer);
    const toStage = (node) => { const b = node.getBoundingClientRect(); return [(b.left + b.width / 2 - r.left) / u, (b.top + b.height / 2 - r.top) / u, b.width / u]; };
    return { r, u, stage, inner, toStage };
  }
  function card(o, at) {
    const c = el("div", `position:absolute;left:50%;bottom:max(14px, env(safe-area-inset-bottom));width:min(359px, 92vw);margin-left:calc(min(359px, 92vw) / -2);box-sizing:border-box;pointer-events:auto;
      background:#fffaf3;border:3px solid ${O};border-radius:18px;box-shadow:0 5px 0 #dfd2b6;padding:12px 14px 14px;text-align:center;color:${O}`);
    c.innerHTML = `<h2 style="margin:0 0 4px;font-size:22px">${o.title}</h2><p style="margin:0 0 10px;font-size:15px;line-height:1.3;color:#a07a5c">${o.text}</p><div class="btns" style="display:flex;gap:8px;justify-content:center"></div>`;
    for (const [label, cls, fn] of o.buttons) { const b = el("button"); b.className = "btn " + cls; b.textContent = label; b.onclick = fn; c.lastChild.appendChild(b); }
    if (o.find) { o.find.style.margin = "0 auto 10px"; c.insertBefore(o.find, c.lastChild); }   // the new find's strip (house/js/find-card.js): a tap opens its plaque
    c.classList.add("tbt-card"); layer.appendChild(c);
    A(c, [{ translate: "0 150%" }, { translate: "0 0" }], at, 450, POP);
    return c;
  }

  // ---------- cupcakes: the cake stand ----------
  const plate = (x, y, w, cls) => { // a plate with a scalloped doily under it; (x, y) is the middle of its top edge
    let sc = ""; const n = Math.round(w / 18), sw = (w - 8) / n;
    for (let i = 0; i < n; i++) sc += `<path d="M${(x - w / 2 + 4 + i * sw).toFixed(1)} ${y + 9} a${(sw / 2).toFixed(1)} 7 0 0 0 ${sw.toFixed(1)} 0 Z" fill="#fffaf3" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    return `<g class="${cls}">${sc}<rect x="${x - w / 2}" y="${y}" width="${w}" height="12" rx="6" fill="#bfe6d3" stroke="${O}" stroke-width="3"/><rect x="${x - w / 2 + 8}" y="${y + 3}" width="${w - 16}" height="2.6" rx="1.3" fill="#e2f5ea"/></g>`;
  };
  const pole = (y0, y1, cls) => `<g class="${cls}"><rect x="173" y="${y0}" width="14" height="${y1 - y0}" fill="#ffe08a" stroke="${O}" stroke-width="3"/><ellipse cx="180" cy="${(y0 + y1) / 2}" rx="12" ry="7" fill="#ffd45e" stroke="${O}" stroke-width="3"/></g>`;
  const CHERRY = `<svg viewBox="0 0 60 70" width="60" height="70" style="overflow:visible"><path d="M31 30 C32 18 38 9 50 5" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M46 3 C54 0 60 4 60 10 C53 12 48 9 46 3 Z" fill="#7cc46a" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M8 46 C8 30 20 26 30 28 C42 26 52 32 52 46 C52 60 42 68 30 68 C18 68 8 60 8 46 Z" fill="#ef5a5a" stroke="${O}" stroke-width="3"/><circle cx="20" cy="40" r="4" fill="#ffb3a8"/><circle cx="22" cy="48" r="2.6" fill="${O}"/><circle cx="38" cy="48" r="2.6" fill="${O}"/><ellipse cx="17" cy="54" rx="3.6" ry="2.3" fill="#ffb0c0"/><ellipse cx="43" cy="54" rx="3.6" ry="2.3" fill="#ffb0c0"/><path d="M27 52 Q30 55.5 33 52" fill="none" stroke="${O}" stroke-width="2" stroke-linecap="round"/></svg>`;
  function cupcakes(o) {
    const S = open(o), { inner } = S;
    const stand = el("div", "position:absolute;inset:0", `<svg viewBox="0 0 360 360" width="360" height="360" style="overflow:visible">
      <g class="t0"><path d="M118 350 C118 330 150 322 180 322 C210 322 242 330 242 350 Z" fill="#bfe6d3" stroke="${O}" stroke-width="3" stroke-linejoin="round"/></g>
      ${pole(300, 326, "t1")}${plate(180, 290, 328, "t1")}${pole(208, 290, "t2")}${plate(180, 198, 232, "t2")}${pole(120, 198, "t3")}${plate(180, 110, 124, "t3")}</svg>`);
    inner.appendChild(stand);
    ["t0", "t1", "t2", "t3"].forEach((c, i) => stand.querySelectorAll("." + c).forEach((g) => {
      g.style.transformBox = "fill-box"; g.style.transformOrigin = "50% 100%"; g.style.opacity = "0";
      A(g, [{ transform: "translateY(70px) scale(0.2)", opacity: 0 }, { opacity: 1, offset: 0.25 }, { transform: "none", opacity: 1 }], 250 + i * 190, 420, POP);
    }));
    // where each cupcake stands: [x, plate top, size]
    const spots = [];
    for (let i = 0; i < 6; i++) spots.push([180 - 127.5 + i * 51, 290, 62]);
    for (let i = 0; i < 4; i++) spots.push([180 - 81 + i * 54, 198, 66]);
    spots.push([180, 110, 100]);   // the drawn size at scale 1; each is divided by its own scale below
    const T0 = 1250, STEP = 235, HOP = 540;
    // Where each drawing's wrapper base and swirl tip sit inside its picture box. Every cupcake is drawn at its own
    // scale and lift (so it grows up the chain), which is why they sat at different depths in round 2. Read both
    // numbers from the drawing, give every cupcake on a tier the same drawn size, and rest its base on the plate.
    const geo = o.arts.map((src) => { const t = decodeURIComponent(src), k = +((/scale\(([\d.]+)\)/.exec(t) || [])[1] || 1), dy = +((/translate\(0 (-?[\d.]+)\)/.exec(t) || [])[1] || 0);
      return { k, base: (47 + (88.6 + dy - 50) * k + 14) / 114, tip: (47 + (17 + dy - 50) * k + 14) / 114 }; });
    let topY = 0, topSize = 0;
    o.arts.forEach((src, i) => {
      const g = geo[i], size = spots[i][2] / g.k, x1 = spots[i][0], py = spots[i][1], y1 = py + 1 - (g.base - 0.5) * size;
      if (i === 10) { topY = y1 + (g.tip - 0.5) * size; topSize = size; }
      const m = o.minis[i], from = m ? S.toStage(m) : [40 + i * 28, 420, 26];
      const s = sprite(src, size, inner, `${x1}px ${y1}px`), at = T0 + i * STEP, s0 = from[2] / size;
      A(s.mover, hopFrames(from[0], from[1], x1, y1, 46 + (i === 10 ? 30 : 0)), at, HOP);
      A(s, [{ scale: s0, opacity: 0 }, { scale: s0, opacity: 1, offset: 0.01 }, { scale: 1, opacity: 1 }], at, HOP, "ease-out");
      s.style.transformOrigin = `50% ${(g.base * 100).toFixed(1)}%`;
      A(s, [{ scale: "1.14 0.84" }, { scale: "0.95 1.07" }, { scale: "1 1" }], at + HOP, 260, "ease-out", "forwards");
      cue(at + HOP, "hop", i);
      // the little one in the bakery row hops away
      if (m) A(m.firstElementChild || m, [{ opacity: 1 }, { opacity: 0.18 }], at, 120);
    });
    // the cherry
    const TC = T0 + 10 * STEP + HOP + 330, FALL = 430, cx = 181.5, cy = topY - 20;   // centred on the cupcake, sitting on the tip of its swirl
    const ch = el("div", "position:absolute;left:0;top:0;width:60px;height:70px;margin:-35px 0 0 -30px;transform-origin:50% 90%", CHERRY);
    ch.firstChild.style.transform = "scale(0.82)"; ch.firstChild.style.transformOrigin = "50% 90%";
    const chw = mover(ch, inner, `${cx + 30}px -330px`), fall = [{ translate: `${cx + 30}px -330px`, rotate: "-40deg" }, { translate: `${cx}px ${cy}px`, rotate: "0deg" }];
    A(chw, only(fall, ["translate"]), TC, FALL, "cubic-bezier(.5,0,.9,.5)");
    A(ch, only(fall, ["rotate"]), TC, FALL, "cubic-bezier(.5,0,.9,.5)");
    A(ch, [{ scale: "1.25 0.7", rotate: "0deg" }, { scale: "0.92 1.1", rotate: "9deg" }, { scale: "1 1", rotate: "-6deg" }, { rotate: "4deg" }, { rotate: "0deg", scale: "1 1" }], TC + FALL, 700, "ease-out", "forwards");
    // the bonk: the whole stand squashes and springs back, cupcakes and all
    A(inner, [{ scale: "1 1" }, { scale: "1.05 0.9" }, { scale: "0.98 1.04" }, { scale: "1.01 0.99" }, { scale: "1 1" }], TC + FALL, 520, "ease-out");
    const COL = ["#ef5a5a", "#ffc83d", "#6fcf86", "#5fb4f0", "#ff9a5e", "#fffaf3"];
    burst(inner, cx, cy + 10, TC + FALL, 90, (i) => el("i", `width:8px;height:3.6px;margin:-2px 0 0 -4px;border-radius:2px;background:${COL[i % COL.length]};box-shadow:0 0 0 1.2px ${O}`), { sp: 360, spread: 260 });
    cue(TC + FALL - 450, "finale");   // the tune's party pop lands with the cherry
    card(o, TC + FALL + 1150);
    return TC + FALL + 1150 + 1300;
  }

  // ---------- fish: the treasure chest ----------
  const BUB = (d) => `<svg viewBox="0 0 40 40" width="${d}" height="${d}" style="overflow:visible"><circle cx="20" cy="20" r="17" fill="#eefaff" fill-opacity=".8" stroke="${O}" stroke-width="${(40 / d * 2).toFixed(1)}"/><path d="M11 17a10 10 0 0 1 7 -7" fill="none" stroke="#fff" stroke-width="${(40 / d * 2.4).toFixed(1)}" stroke-linecap="round"/></svg>`;
  const CROWN = `<svg viewBox="0 0 60 44" width="54" height="40" style="overflow:visible"><path d="M8 38 L4 10 L19 22 L30 4 L41 22 L56 10 L52 38 Z" fill="#ffd45e" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><rect x="8" y="30" width="44" height="9" rx="3" fill="#ffb347" stroke="${O}" stroke-width="3"/><circle cx="30" cy="22" r="4" fill="#ef5a5a" stroke="${O}" stroke-width="2"/><circle cx="4" cy="10" r="3.4" fill="#fffaf3" stroke="${O}" stroke-width="2"/><circle cx="30" cy="4" r="3.4" fill="#fffaf3" stroke="${O}" stroke-width="2"/><circle cx="56" cy="10" r="3.4" fill="#fffaf3" stroke="${O}" stroke-width="2"/></svg>`;
  function fish(o) {
    const S = open(o), { inner } = S;
    // sand and the chest (lid is its own piece, hinged at the back)
    const sand = el("div", "position:absolute;inset:0", `<svg viewBox="0 0 360 360" width="360" height="360"><path d="M0 334 Q60 320 120 330 T240 328 T360 332 L360 360 L0 360 Z" fill="#f4e6c4" stroke="${O}" stroke-width="2.5"/><circle cx="52" cy="346" r="4" fill="#e3d2a8"/><circle cx="300" cy="348" r="5" fill="#e3d2a8"/><path d="M270 332 C270 318 290 318 290 332 Z" fill="#ffd9c2" stroke="${O}" stroke-width="2.2"/></svg>`);
    sand.style.clipPath = "inset(0 round 19px)";
    inner.appendChild(sand);
    A(sand, [{ opacity: 0 }, { opacity: 1 }], 100, 250);
    const chest = el("div", "position:absolute;left:112px;top:248px;width:136px;height:100px;transform-origin:50% 100%");
    const heap = el("div", "position:absolute;left:0;top:0;width:136px;height:100px");
    chest.innerHTML = `<svg viewBox="0 0 136 100" width="136" height="100" style="overflow:visible">
      <g class="lid2"><path d="M12 50 C12 6 34 -8 68 -8 C102 -8 124 6 124 50 Z" fill="#a86f3c" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M24 50 C24 16 42 4 68 4 C94 4 112 16 112 50 Z" fill="#6b4630"/><path d="M33 50 L33 2 M103 50 L103 2" stroke="#ffd45e" stroke-width="7"/></g>
      <g class="in"><path d="M12 48 L124 48 L124 60 L12 60 Z" fill="#6b4630" stroke="${O}" stroke-width="3"/></g>
      <g class="lid"><path d="M10 50 C10 20 30 10 68 10 C106 10 126 20 126 50 Z" fill="#d99a5b" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><path d="M30 14 L30 50 M106 14 L106 50" stroke="${O}" stroke-width="3"/><path d="M33 13.5 L33 48.5 L41 48.5 L41 12 Z M95 12 L95 48.5 L103 48.5 L103 13.5 Z" fill="#ffd45e"/><path d="M38 12 L38 50 M98 12 L98 50" stroke="${O}" stroke-width="3" opacity="0"/></g></svg>`;
    chest.appendChild(heap);
    chest.insertAdjacentHTML("beforeend", `<svg viewBox="0 0 136 100" width="136" height="100" style="overflow:visible;position:absolute;left:0;top:0">
      <path d="M10 52 L126 52 L122 96 L14 96 Z" fill="#c98548" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M31.5 53.5 L40.5 53.5 L41.5 94.5 L33 94.5 Z M95.5 53.5 L104.5 53.5 L103 94.5 L94.5 94.5 Z" fill="#ffd45e"/><path d="M30 52 L31.5 96 M106 52 L104.5 96 M42 52 L43 96 M94 52 L93 96" stroke="${O}" stroke-width="2.4" fill="none"/>
      <rect x="58" y="48" width="20" height="22" rx="5" fill="#ffd45e" stroke="${O}" stroke-width="3"/><circle cx="68" cy="58" r="3" fill="${O}"/></svg>`);
    inner.appendChild(chest);
    A(chest, [{ translate: "0 90px", scale: "0.3", opacity: 0 }, { opacity: 1, offset: 0.2 }, { translate: "0 0", scale: "1", opacity: 1 }], 250, 480, POP);
    const lid = chest.querySelector(".lid"), inn = chest.querySelector(".in");
    const lid2 = chest.querySelector(".lid2");
    for (const g of [lid, lid2]) { g.style.transformBox = "view-box"; g.style.transformOrigin = "68px 50px"; }
    A(lid2, [{ scale: "1 0", opacity: 0 }, { scale: "1 0", opacity: 1, offset: 0.01 }, { scale: "1 1", opacity: 1 }], 980, 300, POP);
    A(inn, [{ opacity: 0 }, { opacity: 1 }], 980, 40);
    A(lid, [{ rotate: "0deg", scale: "1 1" }, { rotate: "-5deg", scale: "1 1", offset: 0.25 }, { rotate: "4deg", scale: "1 1", offset: 0.5 }, { rotate: "0deg", scale: "1 1", offset: 0.62 }, { rotate: "0deg", scale: "1 0" }], 700, 290, "ease-in");
    A(chest, [{ scale: "1 1" }, { scale: "1.06 0.92" }, { scale: "0.97 1.05" }, { scale: "1 1" }], 1050, 300, "ease-out", "forwards");
    // bubbles puff out as it opens, then keep trickling up
    const bub = (x, y, d, at, rise, dur, sway) => { const b = el("div", `position:absolute;left:0;top:0;margin:${-d / 2}px 0 0 ${-d / 2}px`, BUB(d)); b.style.opacity = "0"; inner.appendChild(b);
      A(b, [{ translate: `${x}px ${y}px`, scale: 0.2, opacity: 0 }, { translate: `${x + sway}px ${y - rise * 0.3}px`, scale: 1, opacity: 1, offset: 0.2 }, { translate: `${x - sway}px ${y - rise * 0.7}px`, opacity: 1, offset: 0.75 }, { translate: `${x}px ${y - rise}px`, scale: 1.25, opacity: 0 }], at, dur); return b; };
    for (let i = 0; i < 8; i++) bub(140 + i * 11, 292, 10 + (i * 7) % 12, 1080 + i * 45, 150 + (i * 37) % 120, 1100 + (i * 90) % 500, i % 2 ? 9 : -9);
    // coins burst out as the lid flies open
    // Sparkle Swap's own gems (its Brilliant set, already house style: brown outline, flat facets).
    const GK = ["red", "green", "blue", "orange"], gem = (k, d) => { const g = el("img", `width:${d}px;height:${d}px;margin:${-d / 2}px`); g.src = GEMS.url("v21", GK[k % GK.length]); g.alt = ""; return g; };
    const coin = (d) => el("i", `display:block;width:${d}px;height:${d}px;margin:${-d / 2}px;border-radius:50%;background:#ffd45e;box-shadow:inset 0 0 0 2.4px #ffb347, 0 0 0 2px ${O}`);
    // the heap: three rows, back to front, coins and gems taking turns so they overlap each other; the chest front covers the bottom row's feet
    [[26, 30, "c", 16], [44, 25, "g0", 22], [62, 22, "c", 17], [80, 25, "g2", 22], [98, 28, "c", 16], [110, 33, "g3", 18],
     [20, 40, "g1", 20], [36, 37, "c", 18], [54, 35, "g3", 24], [72, 36, "c", 18], [90, 37, "g0", 22], [108, 42, "c", 17],
     [28, 48, "c", 17], [46, 47, "g2", 22], [64, 48, "c", 18], [82, 47, "g1", 22], [100, 49, "c", 17], [116, 50, "g2", 16]].forEach(([x, y, kind, d]) => {
      const g = kind === "c" ? coin(d) : gem(+kind[1], d); g.style.position = "absolute"; g.style.left = x + "px"; g.style.top = y + "px"; heap.appendChild(g); });
    A(heap, [{ opacity: 0 }, { opacity: 1 }], 990, 40);
    // coins and gems fountain out as the lid flies open, and fall right off the bottom of the screen
    burst(inner, 180, 290, 1000, 56, (i) => (i * 7) % 5 < 2 ? gem(i, 16 + (i * 5) % 9) : coin(12 + (i * 3) % 8), { sp: 400, spread: 620, dur: 2300, thrown: true });
    cue(1000, "open");
    // the ring: ten friends round the Rainbowfish
    const CX = 180, CY = 142, RX = 138, RY = 104, T0 = 1450, STEP = 225, SWIM = 900, MX = 180, MY = 290;
    const ring = el("div", `position:absolute;left:0;top:0;width:0;height:0;translate:${CX}px ${CY}px`); inner.appendChild(ring);
    const LAP0 = T0 + 10 * STEP + SWIM + 1450, LAP = 2000;
    for (let i = 0; i < 10; i++) {
      const ang = -Math.PI / 2 - 2.15 + i * (4.3 / 9), size = 50 + i * 1.6, at = T0 + i * STEP;
      const tx = Math.cos(ang) * RX, ty = Math.sin(ang) * RY, fr = [];
      // out of the chest, up, and round to its place: a spiral that opens out
      for (let k = 0; k <= 14; k++) {
        const t = k / 14, e = 1 - (1 - t) ** 2, a = ang - (1 - e) * 2.2, rr = e;
        const x = (MX - CX) * (1 - e) + Math.cos(a) * RX * rr, y = (MY - CY) * (1 - e) ** 1.6 + Math.sin(a) * RY * rr;
        fr.push({ translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`, rotate: (Math.sin(t * 18) * 9 * (1 - t)).toFixed(1) + "deg" });
      }
      const s = sprite(o.arts[i], size, ring, `${tx.toFixed(1)}px ${ty.toFixed(1)}px`);
      A(s.mover, only(fr, ["translate"]), at, SWIM); A(s, only(fr, ["rotate"]), at, SWIM); cue(at + SWIM * 0.7, "hop", i);
      A(s, [{ scale: 0.15, opacity: 0 }, { scale: 0.45, opacity: 1, offset: 0.1 }, { scale: 1, opacity: 1 }], at, SWIM, "ease-out");
      // the lap of honour: round the ring once, staying upright, with a happy bob
      const lap = [];
      for (let k = 0; k <= 24; k++) { const t = k / 24, e = t * t * (3 - 2 * t), a = ang + e * Math.PI * 2; lap.push({ translate: `${(Math.cos(a) * RX).toFixed(1)}px ${(Math.sin(a) * RY - Math.abs(Math.sin(t * Math.PI * 6)) * 7).toFixed(1)}px` }); }
      A(s.mover, lap, LAP0, LAP, "linear", "forwards");
      void tx; void ty;
    }
    // the big one
    const big = sprite(o.arts[10], 128, inner), TB = T0 + 10 * STEP;
    big.style.transformOrigin = "50% 60%";
    const swim = [{ translate: `${MX}px ${MY}px`, rotate: "-20deg" }, { translate: `${MX - 50}px ${MY - 80}px`, rotate: "-12deg", offset: 0.4 }, { translate: `${CX + 30}px ${CY + 30}px`, rotate: "8deg", offset: 0.75 }, { translate: `${CX}px ${CY + 6}px`, rotate: "0deg" }];
    big.mover.style.translate = `${CX}px ${CY + 6}px`;
    A(big.mover, only(swim, ["translate"]), TB, SWIM + 200, "ease-in-out"); A(big, only(swim, ["rotate"]), TB, SWIM + 200, "ease-in-out");
    A(big, [{ scale: 0.15, opacity: 0 }, { scale: 0.4, opacity: 1, offset: 0.1 }, { scale: 1, opacity: 1 }], TB, SWIM + 200, "ease-out");
    // the crown comes up in a bubble, the bubble pops, the crown drops on with a bonk
    const TCR = TB + SWIM + 250, RISE = 900, hx = CX + 0.17 * 128, hy = CY + 6 - 0.26 * 128 - 3;   // on the Rainbow Fish's head (he faces right, side-on), just in front of his back fin
    const cb = el("div", "position:absolute;left:0;top:0;width:54px;height:40px;margin:-20px 0 0 -27px", CROWN); cb.style.opacity = "0";
    const bb = el("div", "position:absolute;left:0;top:0;margin:-39px 0 0 -39px", BUB(78)); bb.style.opacity = "0";
    const path = [{ translate: `${MX}px ${MY - 10}px` }, { translate: `${MX + 60}px ${MY - 80}px`, offset: 0.35 }, { translate: `${hx + 40}px ${hy - 10}px`, offset: 0.7 }, { translate: `${hx}px ${hy - 34}px` }];
    const cbw = mover(cb, inner, `${hx}px ${hy}px`), bbw = mover(bb, inner, `${hx}px ${hy - 34}px`);   // the travel on the wrappers
    A(cbw, path, TCR, RISE, "ease-in-out"); A(bbw, path, TCR, RISE, "ease-in-out");
    A(cb, [{ scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1 }], TCR, 300, "ease-out");
    A(bb, [{ scale: 0.2, opacity: 0 }, { scale: 1, opacity: 1 }], TCR, 300, "ease-out");
    A(bb, [{ scale: 1, opacity: 1 }, { scale: 1.35, opacity: 1, offset: 0.7 }, { scale: 1.5, opacity: 0 }], TCR + RISE + 120, 140, "ease-out", "forwards");
    const POPT = TCR + RISE + 260;
    burst(inner, hx, hy - 30, POPT - 40, 14, (i) => el("i", `width:${7 + i % 3 * 3}px;height:${7 + i % 3 * 3}px;margin:-5px;border-radius:50%;background:#eefaff;box-shadow:0 0 0 1.8px ${O}`));
    cue(POPT - 40, "pop");
    const drop = [{ translate: `${hx}px ${hy - 34}px`, rotate: "0deg" }, { translate: `${hx}px ${hy}px`, rotate: "-8deg" }];
    A(cbw, only(drop, ["translate"]), POPT, 200, "cubic-bezier(.5,0,.9,.5)", "forwards"); A(cb, only(drop, ["rotate"]), POPT, 200, "cubic-bezier(.5,0,.9,.5)", "forwards");
    A(cb, [{ rotate: "-8deg" }, { rotate: "8deg" }, { rotate: "-4deg" }, { rotate: "0deg" }], POPT + 200, 500, "ease-out", "forwards");
    A(big, [{ scale: "1 1" }, { scale: "1.12 0.84" }, { scale: "0.95 1.07" }, { scale: "1 1" }], POPT + 200, 420, "ease-out", "forwards");
    // party bubbles all over while the ring laps
    for (let i = 0; i < 16; i++) bub(20 + ((i * 83) % 320), 330, 12 + (i * 5) % 16, LAP0 - 200 + i * 120, 300, 1700 + (i * 130) % 600, i % 2 ? 12 : -12);
    cue(TB + SWIM, "hop", 10);
    cue(POPT + 200 - 1000, "finale");   // the tune's big bloop and chord land as the crown drops on
    card(o, LAP0 + 500);
    return LAP0 + LAP + 300;
  }

  function play(o) {
    anims = []; cues = []; onCue = o.onCue || null;
    const len = o.theme === "fish" ? fish(o) : cupcakes(o);
    const fire = (c) => { if (onCue) try { onCue(c[1], c[2]); } catch (e) { /* no sound, no problem */ } };
    // straight to the final picture, with the win tune and none of the little notes
    const finish = () => { anims.forEach((a) => { try { a.finish(); } catch (e) { /* already gone */ } }); const f = cues.find((c) => c[1] === "finale" && !c.done); stopCues(); if (f) fire(f); };
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return len; }
    cues.forEach((c) => timers.push(setTimeout(() => { c.done = true; fire(c); }, c[0])));
    // tap anywhere (or press a key) to skip to the end; the card's own buttons still work as buttons
    skipper = (e) => { if (e.target && e.target.closest && e.target.closest(".tbt-card")) return; if (e.type === "keydown" && !/^(Enter| |Escape)$/.test(e.key)) return; finish(); };
    // the house 1.2 s grace: the swipe that made the tile never skips the show; then the "Tap to skip" chip shows
    const GRACE = 1200;
    if (chip) chip.remove();
    chip = document.createElement("div"); chip.className = "skip-chip"; chip.textContent = "Tap to skip"; chip.hidden = true; document.body.appendChild(chip);
    timers.push(setTimeout(() => { if (skipper) { addEventListener("pointerdown", skipper, true); addEventListener("keydown", skipper, true); if (chip) chip.hidden = false; } }, Math.min(GRACE, len)));
    timers.push(setTimeout(stopCues, len));
    return len;
  }
  function stopCues() { timers.forEach(clearTimeout); timers = []; if (chip) { chip.remove(); chip = null; } if (skipper) { removeEventListener("pointerdown", skipper, true); removeEventListener("keydown", skipper, true); skipper = null; } }
  function clear() { stopCues(); if (layer) { layer.remove(); layer = null; } anims = []; document.querySelectorAll(".mini > *").forEach((m) => m.getAnimations().forEach((a) => a.cancel())); }
  // for recording: freeze the show at a moment
  function seek(ms) { anims.forEach((a) => { a.pause(); a.currentTime = ms; }); }
  // for the robot (tools/smoke/hooks.json): how many drawings would sit at the stage's top-left corner with no
  // animation drawn. A copy of the show carries no animations, so it shows exactly that resting state. Must be 0.
  function strays() {
    if (!layer) return -1;
    const copy = layer.cloneNode(true); copy.style.visibility = "hidden"; document.body.appendChild(copy);
    const o = copy.children[1].getBoundingClientRect();
    const seen = (n) => { let k = 1; for (; n && n !== copy; n = n.parentElement) k *= +getComputedStyle(n).opacity; return k > 0.05; };
    const n = [...copy.querySelectorAll("img, svg, i")].filter((e) => { const r = e.getBoundingClientRect();
      return r.width >= 6 && Math.hypot(r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top) < 30 && seen(e); }).length;
    copy.remove();
    return n;
  }
  return { play, clear, seek, strays };
})();
