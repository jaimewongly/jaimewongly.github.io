// Cozy Kitchen mini-games. Each one draws into a 390x400 stage and calls ctx.finish(score 0..100).
// ctx: d (0 Easy, 1 Chef, 2 Master), p (step params), dish (shared dish state),
//      set(layer, svg) for layers back/mid/front, zone(html), $(sel), frame(fn(dt)),
//      press({down,up}), drag({down,move,up}), key(fn), toStage(x,y), zoneCenter(), say(text), finish(score).
window.STEPS = (() => {
  const A = ART, P = A.P, O = A.O, s = A.s;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const lerp = (a, b, f) => a + (b - a) * f;
  const avg = (a) => a.reduce((x, y) => x + y, 0) / Math.max(1, a.length);
  const bar = (label) => `<div class="tbar"><i style="width:100%"></i></div>${label || ""}`;
  const setBar = (ctx, f) => { const i = ctx.$(".tbar i"); if (i) { i.style.width = (clamp(f, 0, 1) * 100).toFixed(1) + "%"; i.classList.toggle("low", f < 0.25); } };
  const cakeSc = (n) => (n === 3 ? 1.06 : 1.18);
  const CAKE_X = 195, CAKE_Y = 322;
  // A timing score: 100 inside the sweet spot, falling off with distance.
  const timeScore = (diff, sweet, k) => diff <= sweet ? 100 : clamp(100 - (diff - sweet) * k, 10, 100);

  // ---------------- crack the egg ----------------
  function crack(ctx) {
    const d = ctx.d, n = ctx.p.eggs || 2, lo = 0.42, hi = 0.72 - 0.05 * d, mid = (lo + hi) / 2, rate = 0.75 + 0.25 * d;
    let i = 0, p = 0, phase = "ready", t = 0, cracks = 0, from = 0, scores = [], splats = [], openedAt = 0;
    ctx.zone(`<div class="big">Hold to lift the egg</div><div class="sm">let go to knock it on the bowl · or hold Space</div>`);
    ctx.set("mid", A.bowlSide(170, 262, 240));
    const barY = 70, barH = 230, bx = 342;
    const meter = () => {
      const y = (v) => barY + barH * (1 - v);
      return `<path d="M${bx - 15} ${barY} H${bx + 15} V${barY + barH} H${bx - 15} Z" fill="${P.cool}"/>
        <path d="M${bx - 15} ${y(hi)} H${bx + 15} V${y(lo)} H${bx - 15} Z" fill="${P.mint}"/>
        <path d="M${bx - 15} ${barY} H${bx + 15} V${y(hi)} H${bx - 15} Z" fill="${P.hot}"/>
        <path d="M${bx - 15} ${barY} H${bx + 15} V${barY + barH} H${bx - 15} Z" fill="none" ${s(3.4)}/>
        <path d="M${bx - 24} ${y(p)} H${bx + 24}" stroke="${O}" stroke-width="6" stroke-linecap="round"/>
        <text x="${bx}" y="${barY - 10}" text-anchor="middle" class="svgt">too hard</text>`;
    };
    const shellL = "M0 -40 C-20 -40 -32 -14 -32 6 C-32 26 -18 38 0 38 L-6 22 L4 10 L-6 -2 L4 -16 L-4 -28 Z";
    const shellR = "M0 -40 C20 -40 32 -14 32 6 C32 26 18 38 0 38 L-6 22 L4 10 L-6 -2 L4 -16 L-4 -28 Z";
    function draw() {
      let g = "";
      splats.forEach(q => g += A.blob(q.x, q.y, 26, 1.3, q.seed, "#fffaf0") + A.blob(q.x + 4, q.y - 2, 11, 0.5, q.seed + 1, P.yolk));
      const ex = 170;
      if (phase === "open") {
        const f = clamp(t / 0.5, 0, 1);
        g += `<g transform="translate(${ex - 28 * f} ${190 - 10 * f}) rotate(${-30 * f})"><path d="${shellL}" fill="${P.egg}" ${s(3.4)}/></g>`;
        g += `<g transform="translate(${ex + 28 * f} ${190 - 10 * f}) rotate(${30 * f}) scale(-1 1)"><path d="${shellL}" fill="${P.egg}" ${s(3.4)}/></g>`;
        if (f < 1) g += `<ellipse cx="${ex}" cy="${200 + 70 * f}" rx="18" ry="14" fill="#fffaf0" ${s(2.4)}/><circle cx="${ex}" cy="${200 + 70 * f}" r="9" fill="${P.yolk}" ${s(2.4)}/>`;
      } else if (phase === "splat") {
        // the egg is gone; the splat is drawn above
      } else {
        let y = 190 - p * 100;
        if (phase === "knock") y = lerp(190 - from * 100, 216, clamp(t / 0.12, 0, 1));
        g += A.egg(ex, y, 1, cracks);
      }
      // egg counter
      for (let k = 0; k < n; k++) g += k < i || (k === i && phase === "open")
        ? `<g transform="translate(${28 + k * 34} 28)"><ellipse rx="14" ry="10" fill="#fffaf0" ${s(2.4)}/><circle r="6" fill="${P.yolk}"/></g>`
        : A.egg(28 + k * 34, 28, 0.36, 0);
      ctx.set("front", g + meter());
    }
    function next() {
      i++; p = 0; cracks = 0; phase = "ready"; t = 0;
      if (i >= n) ctx.finish(avg(scores));
    }
    function knock() {
      if (from > hi) {
        scores.push(15); splats.push({ x: rnd(110, 250), y: rnd(330, 380), seed: rnd(0, 9) });
        ctx.play("splat"); ctx.say(["Splat! Too hard!", "Whoa, gentle!"][i % 2], "worried"); phase = "splat"; t = 0; return;
      }
      if (from >= lo) {
        scores.push(cracks === 0 ? (Math.abs(from - mid) < (hi - lo) * 0.25 ? 100 : 88) : 76);
        ctx.play("crack"); setTimeout(() => ctx.play("plip"), 250); phase = "open"; t = 0;
        if (cracks === 0) ctx.say("Nice clean crack!", "happy");
        return;
      }
      cracks++; ctx.play("knock");
      if (cracks >= 2) { scores.push(62); ctx.play("crack"); phase = "open"; t = 0; return; }
      ctx.say("A little harder!"); phase = "ready"; p = 0;
    }
    ctx.press({
      down() { if (phase === "ready") { phase = "lift"; p = 0; } },
      up() { if (phase === "lift") { from = p; phase = "knock"; t = 0; } }
    });
    ctx.frame((dt) => {
      t += dt;
      if (phase === "lift") { p += rate * dt; if (p >= 1) { p = 1; from = 1.01; phase = "knock"; t = 0; } }
      else if (phase === "knock" && t >= 0.12) knock();
      else if ((phase === "open" && t >= 0.75) || (phase === "splat" && t >= 0.9)) next();
      draw();
    });
    draw();
  }

  // ---------------- pour to the line ----------------
  function pour(ctx) {
    const d = ctx.d, c = ctx.p.color || P.milk, thick = !!ctx.p.thick;
    const R = 0.3 + 0.06 * d, lag = thick ? 0.34 + 0.1 * d : 0.07 + 0.04 * d, T = rnd(0.55, 0.8);
    const top = 140, bot = 370, H = bot - top - 10, x0 = 96, x1 = 256;
    let L = 0, rate = 0, held = 0, phase = "idle", t = 0, glugT = 0, spilled = false;
    ctx.zone(`<div class="holdbtn"><i></i><span>Hold to pour</span></div><div class="sm">let go at the dotted line · or hold Space</div>`);
    const jug = `<path d="M${x0} ${top} H${x1} V${bot - 14} C${x1} ${bot - 4} ${x1 - 8} ${bot} ${x1 - 16} ${bot} H${x0 + 16} C${x0 + 8} ${bot} ${x0} ${bot - 4} ${x0} ${bot - 14} Z" fill="none" ${s(4)}/>
      <path d="M${x1} ${top + 30} C${x1 + 40} ${top + 30} ${x1 + 40} ${top + 120} ${x1} ${top + 120}" fill="none" ${s(7)}/>
      ${[0.25, 0.5, 0.75].map(f => `<path d="M${x0} ${bot - 10 - H * f} h16" ${s(2.6)}/>`).join("")}`;
    const lineY = bot - 10 - H * T;
    ctx.set("back", `<path d="M${x0} ${top} H${x1} V${bot - 14} C${x1} ${bot - 4} ${x1 - 8} ${bot} ${x1 - 16} ${bot} H${x0 + 16} C${x0 + 8} ${bot} ${x0} ${bot - 4} ${x0} ${bot - 14} Z" fill="#eef8fb"/>`);
    function draw() {
      const ly = bot - 10 - H * Math.min(L, 1.02);
      let g = `<path d="M${x0 + 3} ${ly} H${x1 - 3} V${bot - 14} C${x1 - 3} ${bot - 6} ${x1 - 10} ${bot - 3} ${x1 - 16} ${bot - 3} H${x0 + 16} C${x0 + 10} ${bot - 3} ${x0 + 3} ${bot - 6} ${x0 + 3} ${bot - 14} Z" fill="${c}"/>`;
      if (L > 0.005) g += `<path d="M${x0 + 3} ${ly} H${x1 - 3}" stroke="${O}" stroke-width="2.4"/>`;
      g += jug + `<path d="M${x0 - 10} ${lineY} H${x1 + 10}" stroke="${O}" stroke-width="3.4" stroke-dasharray="10 8" stroke-linecap="round"/>
        <path d="M${x1 + 34} ${lineY - 10} L${x1 + 22} ${lineY} L${x1 + 34} ${lineY + 10} Z" fill="${P.gold}" ${s(2.6)}/><text x="${x1 + 40}" y="${lineY + 6}" class="svgt">line</text>`;
      const tilt = phase === "pour" || rate > 0.01 ? -48 : -18;
      if (rate > 0.004) {
        const w = 3 + 9 * clamp(rate / R, 0, 1);
        g += `<path d="M206 86 C200 120 196 ${ly - 60} 192 ${ly}" fill="none" stroke="${O}" stroke-width="${w + 5}" stroke-linecap="round"/><path d="M206 86 C200 120 196 ${ly - 60} 192 ${ly}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
      }
      g += `<g transform="translate(216 40) rotate(${tilt})"><path d="M0 0 H56 V84 H0 Z" fill="${thick ? "#ffe1a8" : "#ffffff"}" ${s(3.6)}/><path d="M0 0 L10 -16 H46 L56 0 Z" fill="${ctx.p.cap || P.apronStripe}" ${s(3.4)}/>
        <path d="M0 30 H56 V58 H0 Z" fill="${ctx.p.label || P.cool}"/><path d="M0 0 H56 V84 H0 Z" fill="none" ${s(3.6)}/></g>`;
      if (spilled) g += A.blob(150, 386, 40, 0.8, 3, c);
      ctx.set("front", g);
    }
    ctx.press({
      down() { if (phase === "idle") { phase = "pour"; held = 0; ctx.$(".holdbtn").classList.add("on"); } },
      up() { if (phase === "pour") { phase = "drain"; ctx.$(".holdbtn").classList.remove("on"); } }
    });
    ctx.frame((dt) => {
      if (phase === "pour") { held += dt; rate = Math.min(1, held / 0.45) * R; }
      else if (phase === "drain") { rate *= Math.exp(-dt / lag); if (rate < 0.004) { rate = 0; phase = "settle"; t = 0; } }
      else if (phase === "settle") { t += dt; if (t > 0.45) { phase = "done"; const diff = Math.abs(L - T); ctx.finish(spilled ? 15 : timeScore(diff, 0.015, 420)); } }
      L += rate * dt;
      if (L > 1) { L = 1; if (!spilled) { spilled = true; ctx.play("spill"); ctx.say("It's overflowing!", "worried"); } if (phase === "pour") phase = "drain"; }
      const hb = ctx.$(".holdbtn i"); if (hb) hb.style.width = (Math.min(L / T, 1) * 100) + "%";
      glugT -= dt; if (rate > 0.05 && glugT <= 0) { ctx.play("glug", L); glugT = 0.13; }
      draw();
    });
    draw();
  }

  // ---------------- circles: mix / roll ----------------
  function circle(ctx) {
    const d = ctx.d, roll = ctx.p.variant === "roll", count = roll ? 3 : 1;
    const need = roll ? 2.2 + 0.4 * d : 5 + d, lo = 0.45, hi = 1.6 - 0.25 * d, fast = hi + 0.5;
    const C = { x: 195, y: 205 };
    let center = C, lastA = null, acc = 0, w = 0, quiet = 0, prog = 0, ball = 0, theta = 0, active = 0, credit = 0, spills = 0, cool = 0, drops = [], squash = 0, swishAcc = 0, done = false;
    const batter = ctx.p.color || "#fff0c8";
    const lumps = Array.from({ length: 9 }, (_, k) => ({ a: k * 0.7 + rnd(0, 0.5), r: rnd(30, 90), th: rnd(0.15, 0.9) }));
    ctx.zone(`<div class="big">${roll ? "Roll it round and round" : "Stir round and round"}</div><div class="sm">circle on the ${roll ? "meatball" : "bowl"} or down here · keep the ring green</div>`);
    if (roll) ctx.set("back", `<circle cx="${C.x}" cy="${C.y}" r="140" fill="${P.woodLight}" ${s(4)}/><circle cx="${C.x}" cy="${C.y}" r="116" fill="none" stroke="#efcf9c" stroke-width="4"/>`);
    else ctx.set("back", `<circle cx="${C.x}" cy="${C.y}" r="140" fill="${P.bowl}" ${s(4)}/><circle cx="${C.x}" cy="${C.y}" r="118" fill="${batter}" ${s(3.4)}/>`);
    function draw() {
      const sp = Math.abs(w) / (Math.PI * 2);
      const ring = sp < 0.15 ? "#efe3d2" : sp < lo ? P.cool : sp <= hi ? P.mint : P.hot;
      let g = `<circle cx="${C.x}" cy="${C.y}" r="156" fill="none" stroke="${ring}" stroke-width="10"/>`;
      const total = roll ? (ball + prog) / count : prog;
      const ang = total * Math.PI * 2;
      if (total > 0.001) {
        const x = C.x + 168 * Math.sin(Math.min(ang, 6.28)), y = C.y - 168 * Math.cos(Math.min(ang, 6.28));
        g += `<path d="M${C.x} ${C.y - 168} A168 168 0 ${ang > Math.PI ? 1 : 0} 1 ${x.toFixed(1)} ${y.toFixed(1)}" fill="none" stroke="${P.gold}" stroke-width="8" stroke-linecap="round"/>`;
      }
      drops.forEach(q => g += A.blob(q.x, q.y, q.r, 0.7, q.seed, batter));
      if (roll) {
        for (let k = 0; k < ball; k++) g += A.blob(30 + k * 40, 30, 15, 0, k, "#b56a4c");
        if (ball < count) {
          const sy = 1 - 0.3 * squash;
          g += `<g transform="translate(${C.x} ${C.y}) rotate(${(theta * 57.3).toFixed(1)}) scale(1 ${sy})">${A.blob(0, 0, 52, 1 - prog, ball + 1, P.meat)}<path d="M-20 -14 C-10 -22 4 -22 12 -16 M-4 14 C6 10 16 12 22 18" fill="none" stroke="#f0a88a" stroke-width="4" stroke-linecap="round"/></g>`;
        }
      } else {
        lumps.forEach(l => { if (prog < l.th) { const a = l.a + theta * 0.6; g += A.blob(C.x + l.r * Math.cos(a), C.y + l.r * Math.sin(a), 8, 0.6, l.a, "#f2dcaa"); } });
        g += `<path d="M${C.x} ${C.y} m-60 0 a60 60 0 1 1 120 0 a40 40 0 1 1 -80 0 a20 20 0 1 1 40 0" fill="none" stroke="#f2dcaa" stroke-width="5" stroke-linecap="round" transform="rotate(${(theta * 57.3).toFixed(1)} ${C.x} ${C.y})"/>`;
        const sa = theta, hx = C.x + 70 * Math.cos(sa), hy = C.y + 70 * Math.sin(sa);
        g += `<g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${(sa * 57.3 + 90).toFixed(1)})"><path d="M-5 -10 L-6 -110 C-6 -116 6 -116 6 -110 L5 -10 Z" fill="${P.wood}" ${s(3)}/><ellipse cx="0" cy="0" rx="16" ry="22" fill="${P.wood}" ${s(3.2)}/></g>`;
      }
      ctx.set("front", g);
    }
    ctx.drag({
      down(pt) { center = pt.x <= 390 && pt.y <= 400 ? C : ctx.zoneCenter(); lastA = null; },
      move(pt) {
        const dx = pt.x - center.x, dy = pt.y - center.y;
        if (dx * dx + dy * dy < 14 * 14) { lastA = null; return; }
        const a = Math.atan2(dy, dx);
        if (lastA != null) { let da = a - lastA; if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2; acc += da; }
        lastA = a; quiet = 0;
      },
      up() { lastA = null; }
    });
    ctx.frame((dt) => {
      if (done || dt <= 0) { draw(); return; }
      quiet += dt;
      const om = quiet > 0.15 ? 0 : acc / dt;
      w += (om - w) * Math.min(1, dt * 6);
      theta += acc; swishAcc += Math.abs(acc);
      prog += Math.abs(acc) / (Math.PI * 2) / need; acc = 0;
      if (swishAcc > Math.PI / 2) { swishAcc = 0; ctx.play("swish"); }
      const sp = Math.abs(w) / (Math.PI * 2);
      cool -= dt; squash = Math.max(0, squash - dt * 3);
      if (sp > 0.15) { active += dt; credit += dt * (sp < lo ? 0.6 : sp <= hi ? 1 : sp <= fast ? 0.75 : 0.3); }
      if (sp > fast && cool <= 0) {
        cool = 0.45; spills++;
        if (roll) { squash = 1; ctx.play("spill"); ctx.say("Too fast, it's squashing!", "worried"); }
        else { const a = rnd(0, 6.28), r = rnd(150, 180); drops.push({ x: C.x + r * Math.cos(a), y: C.y + r * Math.sin(a), r: rnd(9, 15), seed: rnd(0, 9) }); ctx.play("spill"); ctx.say("Careful, it's splashing!", "worried"); }
      }
      if (prog >= 1) {
        if (roll) { ball++; prog = 0; ctx.play("plop"); if (ball < count) ctx.say(["One!", "Two!"][ball - 1] || "Nice!", "happy"); }
        if (!roll || ball >= count) { done = true; const sc = active > 0 ? 100 * credit / active * 1.08 : 60; ctx.finish(clamp(sc - spills * 9, 15, 100)); }
      }
      draw();
    });
    draw();
  }

  // ---------------- timing: bake / flip ----------------
  function timing(ctx) {
    const d = ctx.d, flip = ctx.p.variant === "flip", count = flip ? (ctx.p.count || 3) : 1;
    const win = 0.09 - 0.02 * d, base = flip ? 3.2 - 0.6 * d : 5 - d;
    let k = 0, t = 0, speed = 1 / (base * rnd(0.88, 1.12)), phase = "cook", at = 0, flipT = 0, dinged = false, scores = [];
    ctx.dish.pancakes = [];
    ctx.zone(`<div class="bigbtn">${flip ? "Flip!" : "Take it out!"}</div><div class="sm">${flip ? "flip when the underside is golden" : "when it's golden"} · tap or Space</div>`);
    const bx0 = 70, bx1 = 320, by = 356, tMax = 1.3, X = (v) => bx0 + (bx1 - bx0) * clamp(v / tMax, 0, 1);
    const barSvg = () => `<path d="M${bx0} ${by} H${bx1} V${by + 18} H${bx0} Z" fill="#f3e6d6"/>${d < 2 ? `<path d="M${X(1 - win)} ${by} H${X(1 + win)} V${by + 18} H${X(1 - win)} Z" fill="${P.gold}"/>` : ""}
      <path d="M${X(1.18)} ${by} H${bx1} V${by + 18} H${X(1.18)} Z" fill="${P.hot}"/><path d="M${bx0} ${by} H${bx1} V${by + 18} H${bx0} Z" fill="none" ${s(3)}/>
      <path d="M${X(t)} ${by - 4} l-8 -12 h16 Z" fill="${O}"/>`;
    if (!flip) ctx.set("back", `<path d="M55 40 H335 V340 H55 Z" fill="${P.stove}" ${s(4)}/><path d="M55 40 H335 V86 H55 Z" fill="${P.woodLight}" ${s(4)}/>
      <circle cx="94" cy="63" r="12" fill="${P.stove}" ${s(3)}/><circle cx="134" cy="63" r="12" fill="${P.stove}" ${s(3)}/><path d="M94 55 V63 M134 55 V63" ${s(3)}/>
      <path d="M150 316 H240" ${s(8)}/>`);
    else ctx.set("back", `<path d="M300 200 H384 C390 200 390 222 384 222 H300 Z" fill="${P.wood}" ${s(3.6)}/><circle cx="180" cy="211" r="136" fill="#8a96a8" ${s(4)}/><circle cx="180" cy="211" r="118" fill="#a9b4c4"/>`);
    function draw() {
      let g = "";
      if (!flip) {
        const light = t > 0.05 ? "#ffd99a" : "#e9c99a";
        g += `<path d="M86 108 H304 V292 H86 Z" fill="${light}" ${s(3.4)}/><path d="M92 250 H298" stroke="${P.steelDark}" stroke-width="5"/>`;
        const h = 22 + 50 * clamp(t, 0, 1);
        g += `<path d="M124 248 C124 ${248 - h} 266 ${248 - h} 266 248 Z" fill="${A.done(t)}" ${s(3.4)}/><path d="M118 244 H272 L264 276 H126 Z" fill="${P.steel}" ${s(3.4)}/>`;
        if (t > 1.12) g += A.steam(170, 150) + A.steam(220, 146);
        if (phase === "out") g = `<path d="M86 108 H304 V292 H86 Z" fill="#e9c99a" ${s(3.4)}/>`;
        g += barSvg();
      } else {
        const sc = phase === "flip" ? Math.cos(Math.PI * clamp(flipT / 0.35, 0, 1)) : 1;
        const showTop = phase === "flip" && flipT > 0.175 ? A.done(t) : phase === "rest" ? A.done(t) : "#fff0c8";
        g += `<g transform="translate(180 211) scale(1 ${Math.abs(sc).toFixed(3)}) translate(-180 -211)"><circle cx="180" cy="211" r="86" fill="${showTop}" ${s(3.6)}/>`;
        if (phase === "cook" && t > 0.45) for (let b = 0; b < Math.min(9, Math.floor((t - 0.45) * 14)); b++) { const a = b * 2.4, r = 20 + (b * 17) % 56; g += `<circle cx="${180 + r * Math.cos(a)}" cy="${211 + r * Math.sin(a)}" r="4" fill="none" stroke="#e8c98a" stroke-width="2.4"/>`; }
        g += `</g>`;
        g += `<path d="M262 120 L248 146" ${s(3)}/><circle cx="300" cy="74" r="50" fill="#fffdf8" ${s(3.4)}/><circle cx="300" cy="74" r="34" fill="${A.done(phase === "cook" ? t : 0)}" ${s(3)}/><text x="300" y="140" text-anchor="middle" class="svgt">underside</text>`;
        for (let i = 0; i < count; i++) g += `<circle cx="${26 + i * 30}" cy="26" r="11" fill="${i < k ? A.done(ctx.dish.pancakes[i]) : "#f3e6d6"}" ${s(2.4)}/>`;
        g += barSvg();
      }
      ctx.set("front", g);
    }
    function take() {
      const diff = Math.abs(t - 1), sc = t >= tMax ? 10 : timeScore(diff, win * 0.4, 330);
      scores.push(sc);
      if (flip) { ctx.dish.pancakes.push(t); ctx.play("flip"); phase = "flip"; flipT = 0; }
      else { ctx.dish.bake = t; ctx.play("tap"); phase = "out"; at = 0; }
      if (t < 0.8) ctx.say("Hmm, still a bit pale!", "worried"); else if (t > 1.15) ctx.say("Oh no, a bit too toasty!", "worried"); else ctx.say("Golden!", "happy");
    }
    ctx.press({ down() { if (phase === "cook") take(); } });
    ctx.frame((dt) => {
      if (phase === "cook") {
        t += speed * dt;
        if (!dinged && d === 0 && t >= 1 - win) { dinged = true; ctx.play("ding"); }
        if (t >= tMax) { t = tMax; take(); }
      } else if (phase === "flip") { flipT += dt; if (flipT >= 0.35) { phase = "rest"; at = 0; } }
      else { at += dt; if (at >= 0.6) {
        k++;
        if (k >= count) { phase = "done"; ctx.finish(avg(scores)); return; }
        t = 0; speed = 1 / (base * rnd(0.88, 1.12)); phase = "cook"; dinged = false;
      } }
      draw();
    });
    draw();
  }

  // ---------------- frost the cake ----------------
  function frost(ctx) {
    const d = ctx.d, n = ctx.dish.tiers, sc = cakeSc(n), boxes = A.tierBoxes(n, CAKE_X, CAKE_Y, sc);
    const T = 9 - 1.5 * d, R = 22;
    let phase = "pick", left = T, col = null, samples = [], covered = 0, paintT = 0, last = null;
    boxes.forEach(b => { for (let x = b.x + 6; x < b.x + b.w - 4; x += 9) for (let y = b.y + 5; y < b.y + b.h - 3; y += 9) samples.push({ x, y, on: false }); });
    ctx.set("back", A.cake(CAKE_X, CAKE_Y, { tiers: n, sc }));
    const clip = "fr" + Math.random().toString(36).slice(2, 7);
    ctx.set("mid", `<clipPath id="${clip}">${boxes.map(b => `<path d="${A.rr(b)}"/>`).join("")}</clipPath><g class="paint" clip-path="url(#${clip})"></g><g class="outl">${boxes.map(b => `<path d="${A.rr(b)}" fill="none" ${s(3.6)}/>`).join("")}</g>`);
    ctx.zone(`<div class="big">Pick a frosting</div><div class="swatches">${A.FROSTING.map((f, i) => `<button class="swatch" data-i="${i}" style="background:${f.c}" aria-label="${f.name}"></button>`).join("")}</div><div class="sm">tap a colour (or 1 to 5)</div>`);
    const pick = (i) => {
      if (phase !== "pick") return;
      col = A.FROSTING[i]; ctx.dish.frost = col; phase = "paint"; ctx.play("tap");
      ctx.zone(`${bar()}<div class="big">Drag to frost every tier</div><div class="sm">cover it all before the time runs out</div>`);
    };
    ctx.zoneClick(".swatch", (b) => pick(+b.dataset.i));
    ctx.key((e, down) => { if (down && /^[1-5]$/.test(e.key)) pick(+e.key - 1); });
    const paintG = () => ctx.svg.querySelector(".paint");
    function dab(pt) {
      const g = paintG(); if (!g) return;
      const pts = last ? [[(last.x + pt.x) / 2, (last.y + pt.y) / 2], [pt.x, pt.y]] : [[pt.x, pt.y]];
      pts.forEach(([x, y]) => {
        const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        c.setAttribute("cx", x); c.setAttribute("cy", y); c.setAttribute("r", R); c.setAttribute("fill", col.c); g.appendChild(c);
        samples.forEach(q => { if (!q.on && (q.x - x) ** 2 + (q.y - y) ** 2 < R * R) { q.on = true; covered++; } });
      });
      last = pt;
      ctx.set("front", `<g transform="translate(${pt.x} ${pt.y}) rotate(-35) translate(0 -104)">${A.spatula(0, 0)}</g>`);
      paintT -= 1; if (paintT <= 0) { ctx.play("paint"); paintT = 4; }
    }
    ctx.drag({ down(pt) { if (phase === "paint") { last = null; dab(pt); } }, move(pt) { if (phase === "paint") dab(pt); }, up() { last = null; ctx.set("front", ""); } });
    ctx.frame((dt) => {
      if (phase !== "paint") return;
      left -= dt; setBar(ctx, left / T);
      const cov = covered / samples.length;
      if (cov >= 0.985 || left <= 0) {
        phase = "done";
        ctx.set("back", A.cake(CAKE_X, CAKE_Y, { tiers: n, sc, frost: col })); ctx.set("mid", ""); ctx.set("front", "");
        ctx.dish.coverage = cov;
        ctx.finish(clamp((cov - 0.3) / 0.65 * 100, 10, 100));
      }
    });
  }

  // ---------------- sprinkles ----------------
  // Tap a part of the cake for a pinch of sprinkles. Each part (zone) wants `need` pinches; more than
  // `max` is "too much". The pips under each zone show how it's going. Sprinkles land inside the tier
  // they were tapped on, inset from its edges, so none ever sit off the cake.
  function sprinkle(ctx) {
    const d = ctx.d, n = ctx.dish.tiers, sc = cakeSc(n), boxes = A.tierBoxes(n, CAKE_X, CAKE_Y, sc);
    const need = [2, 3, 4][d] || 3, max = need + 2, T = [16, 14, 12][d] || 12, PER = d === 2 ? 3 : 4; // one spare tap allowed on every level
    const SPLIT = [3, 2, 1], zones = [];
    boxes.forEach((b, ti) => { const k = SPLIT[ti], w = b.w / k; for (let j = 0; j < k; j++) zones.push({ x: b.x + j * w, w, b, v: 0, flash: 0 }); });
    let left = T, landed = [], falling = [], started = false, done = false, endT = -1, sel = 0, shake = 0, shX = 330, shY = 90;
    ctx.set("back", A.cake(CAKE_X, CAKE_Y, { tiers: n, sc, frost: ctx.dish.frost || A.FROSTING[0] }));
    ctx.zone(`${bar()}<div class="big">Tap the cake to sprinkle</div><div class="sm">${need} pinches on every part · ${max} or more is too much</div>`);
    const PIP = 4.2, pipY = (z) => z.b.y + z.b.h - 11 * sc;
    function draw() {
      let g = "";
      zones.forEach((z, i) => { // faint dashed dividers between the parts of a tier
        if (i && zones[i - 1].b === z.b) g += `<path d="M${z.x} ${z.b.y + 22 * sc} V${z.b.y + z.b.h - 6}" stroke="${O}" stroke-width="1.6" stroke-dasharray="3 5" opacity=".28"/>`;
      });
      landed.forEach(q => g += A.sprinkle(q.x, q.y, q.r, q.c));
      falling.forEach(q => g += A.sprinkle(q.x, q.y, q.r, q.c));
      zones.forEach((z, i) => {
        const cx = z.x + z.w / 2, y = pipY(z), over = z.v >= max, ok = z.v >= need && !over;
        if (over) g += `<g transform="translate(${cx} ${y})"><rect x="-30" y="-9" width="60" height="18" rx="9" fill="${P.hot}" ${s(2.4)}/><text y="4.5" text-anchor="middle" class="svgt" style="font-size:11px;fill:#fff">too much</text></g>`;
        else {
          const tot = need, x0 = cx - (tot - 1) * 6.5;
          if (ok) g += `<rect x="${x0 - 9}" y="${y - 8}" width="${(tot - 1) * 13 + 18}" height="16" rx="8" fill="${P.mint}" ${s(2.2)}/>`;
          for (let k = 0; k < tot; k++) g += `<circle cx="${x0 + k * 13}" cy="${y}" r="${PIP}" fill="${k < z.v ? P.gold : "#fffdf8"}" ${s(2)}/>`;
        }
        if (z.flash > 0) g += `<rect x="${z.x + 3}" y="${z.b.y + 3}" width="${z.w - 6}" height="${z.b.h - 6}" rx="10" fill="#fff" opacity="${(z.flash * 1.4).toFixed(2)}"/>`;
        if (i === sel && kbd) g += `<rect x="${z.x + 2}" y="${z.b.y + 2}" width="${z.w - 4}" height="${z.b.h - 4}" rx="10" fill="none" stroke="${O}" stroke-width="2.4" stroke-dasharray="6 5"/>`;
      });
      const tilt = shake > 0 ? 28 + Math.sin(shake * 60) * 12 : 0;
      g += `<g transform="translate(${shX} ${shY}) rotate(${tilt})"><path d="M-16 -30 H16 V18 C16 23 13 26 9 26 H-9 C-13 26 -16 23 -16 18 Z" fill="#fffdf8" ${s(3)}/><path d="M-16 -30 H16 V-18 H-16 Z" fill="#ff9fb8" ${s(2.6)}/><path d="M-9 26 H9 V33 H-9 Z" fill="#b9c2cf" ${s(2.6)}/><path d="M-9 -6 H9 V9 H-9 Z" fill="${P.cool}"/></g>`;
      ctx.set("front", g);
    }
    let kbd = false;
    function pinch(i) {
      if (done || i < 0) return;
      const z = zones[i]; started = true; z.v++; z.flash = 0.25; sel = i;
      shX = z.x + z.w / 2 + 14; shY = z.b.y - 34; shake = 0.25;
      const b = z.b, ins = 8, lo = Math.max(z.x, b.x) + ins, hi = Math.min(z.x + z.w, b.x + b.w) - ins;
      const yTop = b.y + 14 * sc, yBot = pipY(z) - 10;
      for (let k = 0; k < PER; k++) {
        const land = rnd(yTop, yBot);
        falling.push({ x: rnd(lo, hi), y: Math.max(b.y + 6, land - 22), land, r: rnd(0, 180), c: A.SPRINKLE[Math.floor(rnd(0, 6))], v: rnd(220, 300) });
      }
      ctx.play("rattle");
      if (z.v === max) { ctx.play("wrong"); ctx.say("Whoa, that spot has too much!", "worried"); }
      else if (z.v === need) ctx.play("tap");
      if (zones.every(q => q.v >= need)) endT = 0.6;
    }
    const zoneAt = (pt) => zones.findIndex(z => pt.x >= z.x && pt.x < z.x + z.w && pt.y >= z.b.y - 14 && pt.y <= z.b.y + z.b.h + 6);
    ctx.drag({ down(pt) { kbd = false; pinch(zoneAt(pt)); } });
    ctx.key((e, isDown) => {
      if (!isDown) return;
      if (e.key === "ArrowRight" || e.key === "ArrowUp") { kbd = true; sel = (sel + 1) % zones.length; }
      else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { kbd = true; sel = (sel + zones.length - 1) % zones.length; }
      else if (e.key === "Enter" || e.key === " ") { kbd = true; pinch(sel); }
    });
    ctx.frame((dt) => {
      if (done) return;
      if (started) { left -= dt; setBar(ctx, left / T); }
      shake = Math.max(0, shake - dt);
      zones.forEach(z => z.flash = Math.max(0, z.flash - dt));
      falling = falling.filter(q => { q.y += q.v * dt; if (q.y < q.land) return true; q.y = q.land; landed.push(q); return false; });
      if (endT > 0) endT = Math.max(0, endT - dt);
      if (left <= 0 || (endT === 0 && !falling.length)) {
        done = true; falling.forEach(q => { q.y = q.land; landed.push(q); }); falling = [];
        const per = zones.map(z => z.v >= max ? 0.3 : Math.min(1, z.v / need));
        ctx.dish.sprinkles = landed.slice(-90).map(q => ({ x: (q.x - CAKE_X) / sc, y: (q.y - CAKE_Y) / sc, r: q.r, c: q.c }));
        draw();
        ctx.finish(clamp(avg(per) * 100, 10, 100));
        return;
      }
      draw();
    });
    draw();
  }

  // ---------------- the cherry on top ----------------
  function cherry(ctx) {
    const d = ctx.d, n = ctx.dish.tiers, sc = cakeSc(n), boxes = A.tierBoxes(n, CAKE_X, CAKE_Y, sc), top = boxes[n - 1];
    const period = 1.9 - 0.4 * d;
    let t = rnd(0, 1), x = CAKE_X, phase = "swing", cy = 70, vy = 0, at = 0, dx = 0;
    const sp = (ctx.dish.sprinkles || []).map(q => ({ x: CAKE_X + q.x * sc, y: CAKE_Y + q.y * sc, r: q.r, c: q.c }));
    ctx.set("back", A.cake(CAKE_X, CAKE_Y, { tiers: n, sc, frost: ctx.dish.frost || A.FROSTING[0], sprinkles: sp }));
    ctx.zone(`<div class="bigbtn">Drop!</div><div class="sm">drop the cherry right in the middle · tap or Space</div>`);
    function draw() {
      let g = `<path d="M${CAKE_X} ${top.y - 2} v-10" stroke="${O}" stroke-width="2.4" stroke-dasharray="3 4" opacity=".5"/>`;
      if (phase === "swing") g += `<g transform="translate(${x} 40)"><path d="M-18 -30 C-18 -40 18 -40 18 -30 L14 6 C10 14 -10 14 -14 6 Z" fill="${P.pandaCream}" ${s(3.4)}/></g>`;
      g += A.cherry(x, cy, sc);
      ctx.set("front", g);
    }
    ctx.press({ down() { if (phase === "swing") { phase = "fall"; ctx.play("tap"); } } });
    ctx.frame((dt) => {
      if (phase === "swing") { t += dt / period; x = CAKE_X + 125 * Math.sin(t * Math.PI * 2); cy = 70; }
      else if (phase === "fall") {
        vy += 1400 * dt; cy += vy * dt;
        dx = Math.abs(x - CAKE_X);
        const restY = dx < top.w / 2 - 4 ? top.y - 10 * sc : boxes.find(b => Math.abs(x - CAKE_X) < b.w / 2 - 4) ? boxes.find(b => Math.abs(x - CAKE_X) < b.w / 2 - 4).y - 10 * sc : CAKE_Y + 30;
        if (cy >= restY) { cy = restY; phase = "land"; at = 0; ctx.play("boing");
          ctx.dish.cherry = { x: (x - CAKE_X) / sc, y: (cy - CAKE_Y) / sc };
          if (dx < 8) ctx.say("Right in the middle!", "happy"); else if (dx > top.w / 2) ctx.say("Whoops, it rolled off the top!", "worried");
        }
      } else if (phase === "land") { at += dt; if (at > 0.5) { phase = "done"; ctx.finish(dx > top.w / 2 - 4 ? 15 : timeScore(dx, 7, 1.6)); } }
      draw();
    });
    draw();
  }

  // ---------------- chop (Cooking Mama style) ----------------
  const VEG = {
    carrot: { x0: 40, x1: 348, fill: "#ff9a4d", d: "M40 230 C40 212 56 204 80 204 L338 222 C346 223 348 236 338 238 L80 256 C56 256 40 248 40 230 Z", extra: `<path d="M44 222 C30 210 26 200 30 192 C40 196 46 206 48 216 Z M42 236 C28 236 20 242 18 250 C28 252 38 246 44 240 Z" fill="${P.leaf}" ${s(2.6)}/>` },
    onion: { x0: 64, x1: 326, fill: "#e6b8e8", d: "M64 262 C64 196 118 166 195 166 C272 166 326 196 326 262 Z", extra: `<path d="M98 262 C98 214 140 192 195 192 C250 192 292 214 292 262 M134 262 C134 232 160 218 195 218 C230 218 256 232 256 262" fill="none" stroke="#c98bcd" stroke-width="3"/>` },
    celery: { x0: 40, x1: 350, fill: "#c4e7a6", d: "M52 208 H338 C346 208 350 214 350 222 V240 C350 248 346 254 338 254 H52 C44 254 40 248 40 240 V222 C40 214 44 208 52 208 Z", extra: `<path d="M48 220 H344 M48 240 H344" stroke="#8ec46e" stroke-width="3"/>` }
  };
  function chop(ctx) {
    const d = ctx.d, v = VEG[ctx.p.veg || "carrot"], n = 8 + 2 * d, per = 0.27 - 0.04 * d, T = n * per + 0.6;
    const cuts = Array.from({ length: n }, (_, i) => v.x0 + (v.x1 - v.x0) * (i + 1) / (n + 1));
    let k = 0, left = T, started = false, phase = "chop", knifeY = 0, at = 0;
    const uid = Math.random().toString(36).slice(2, 7);
    ctx.set("back", A.board(22, 150, 346, 150));
    ctx.zone(`${bar()}<div class="big">Tap fast to chop!</div><div class="sm">quick taps = neat slices · too slow leaves a big chunk</div>`);
    function draw() {
      const bounds = [v.x0 - 30, ...cuts.slice(0, k), v.x1 + 30];
      let g = `<defs><clipPath id="vs${uid}"><path d="${v.d}"/></clipPath>`;
      for (let j = 0; j < bounds.length - 1; j++) g += `<clipPath id="p${uid}${j}"><rect x="${bounds[j]}" y="0" width="${bounds[j + 1] - bounds[j]}" height="400"/></clipPath>`;
      g += `</defs>`;
      for (let j = 0; j < bounds.length - 1; j++) {
        const off = (j - (bounds.length - 2) / 2) * 5, chunk = phase !== "chop" && j === bounds.length - 2 && k < n;
        g += `<g transform="translate(${off} ${chunk ? 4 : 0}) ${chunk ? `rotate(-4 ${bounds[j]} 230)` : ""}"><g clip-path="url(#p${uid}${j})"><path d="${v.d}" fill="${v.fill}" ${s(3.6)}/>${v.extra}
          <g clip-path="url(#vs${uid})">${j > 0 ? `<path d="M${bounds[j] + 1.5} 150 V300" stroke="${O}" stroke-width="3.4"/>` : ""}${j < bounds.length - 2 ? `<path d="M${bounds[j + 1] - 1.5} 150 V300" stroke="${O}" stroke-width="3.4"/>` : ""}</g></g></g>`;
      }
      cuts.slice(k).forEach(x => g += `<path d="M${x} 176 V286" stroke="${O}" stroke-width="2.4" stroke-dasharray="6 7" stroke-linecap="round" opacity=".5"/>`);
      if (phase === "chop") { const kx = k < n ? cuts[k] : v.x1; g += `<g transform="translate(${kx} ${150 + knifeY}) rotate(-90)">${A.knife(0, -11, 0)}</g>`; }
      ctx.set("front", g);
    }
    ctx.press({ down() {
      if (phase !== "chop") return;
      started = true; k++; knifeY = 60; ctx.play("chop");
      if (k >= n) { phase = "end"; at = 0; ctx.say("Super neat!", "happy"); }
    } });
    ctx.frame((dt) => {
      knifeY = Math.max(0, knifeY - dt * 500);
      if (phase === "chop" && started) {
        left -= dt; setBar(ctx, left / T);
        if (left <= 0) { phase = "end"; at = 0; ctx.say(k >= n * 0.75 ? "Almost! One chunky bit." : "Oh, a big chunky bit!", "worried"); }
      } else if (phase === "end") { at += dt; if (at > 0.7) { phase = "done"; ctx.finish(clamp(100 * k / n, 10, 100)); } }
      draw();
    });
    draw();
  }

  // ---------------- mind the heat ----------------
  function simmer(ctx) {
    const d = ctx.d, D = 8 + d, half = 0.12 - 0.02 * d, mid = 0.52;
    let h = 0.3, t = 0, inZ = 0, drift = 0, gustT = rnd(1.4, 2.4), gust = 0, gustLeft = 0, hold = 0, dragX = null, h0 = 0, done = false;
    const loopS = ctx.loop(1800, 0.6);
    ctx.zone(`<div class="heat"><button class="hbtn minus" data-v="-1">−</button><div class="knob"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="${P.woodLight}" ${s(4)}/><circle cx="60" cy="60" r="38" fill="${P.stove}" ${s(3)}/><path class="kn" d="M60 60 L60 26" ${s(6)}/></svg></div><button class="hbtn plus" data-v="1">+</button></div><div class="sm">hold − / + or drag the knob · arrow keys · <b class="left">0:08</b></div>`);
    ctx.zoneHold(".hbtn", (b, on) => { hold = on ? +b.dataset.v : 0; });
    ctx.key((e, down) => { if (e.key === "ArrowLeft" || e.key === "ArrowDown") hold = down ? -1 : (hold === -1 ? 0 : hold); if (e.key === "ArrowRight" || e.key === "ArrowUp") hold = down ? 1 : (hold === 1 ? 0 : hold); });
    ctx.drag({ down(pt) { if (pt.x > 390 || pt.y > 400) { dragX = pt.x; h0 = h; } }, move(pt) { if (dragX != null) h = clamp(h0 + (pt.x - dragX) / 220, 0, 1); }, up() { dragX = null; } });
    const ga = (v) => Math.PI * (1 - v);
    const arc = (a0, a1, c) => { const r = 120, cx = 195, cy = 340, pt = (v) => [cx + r * Math.cos(ga(v)), cy - r * Math.sin(ga(v))]; const [x0, y0] = pt(a0), [x1, y1] = pt(a1); return `<path d="M${x0} ${y0} A${r} ${r} 0 0 1 ${x1} ${y1}" fill="none" stroke="${c}" stroke-width="26"/>`; };
    ctx.set("back", arc(0, mid - half, P.cool) + arc(mid - half, mid + half, P.mint) + arc(mid + half, 1, P.hot) +
      `<path d="M75 340 A120 120 0 0 1 315 340 M49 340 A146 146 0 0 1 341 340 M49 340 H75 M315 340 H341" fill="none" ${s(3.4)}/>
       <text x="60" y="362" class="svgt">cool</text><text x="304" y="362" class="svgt">hot!</text>`);
    function draw() {
      let g = A.flame(195, 168, 70 + 70 * h) + A.potFront(122, 64, 146, 96, ctx.p.color || P.sauce);
      const nb = Math.round(h * 6);
      for (let b = 0; b < nb; b++) g += A.bubble(140 + ((b * 37) % 110), 58, 4 + (b % 3) * 2.5, ctx.p.bubble || "#ec7a58");
      if (h > 0.4) g += A.steam(160, 34) + A.steam(226, 30);
      if (h > mid + half) g += A.steam(194, 26);
      const a = ga(h);
      g += `<path d="M195 340 L${195 + 112 * Math.cos(a)} ${340 - 112 * Math.sin(a)}" stroke="${O}" stroke-width="7" stroke-linecap="round"/><circle cx="195" cy="340" r="13" fill="${P.panda}" ${s(3.4)}/>`;
      g += `<text x="195" y="${184}" text-anchor="middle" class="svgt">simmer</text>`;
      ctx.set("front", g);
      const kn = ctx.$(".kn"); if (kn) kn.setAttribute("transform", `rotate(${(h - 0.5) * 240} 60 60)`);
      const l = ctx.$(".left"); if (l) l.textContent = "0:0" + Math.max(0, Math.ceil(D - t));
    }
    ctx.frame((dt) => {
      if (done) return;
      t += dt;
      drift += rnd(-0.6, 0.6) * dt; drift = clamp(drift, -0.1 - 0.03 * d, 0.1 + 0.03 * d);
      gustT -= dt;
      if (gustT <= 0) { gust = (Math.random() < 0.5 ? -1 : 1) * (0.22 + 0.06 * d); gustLeft = 0.45; gustT = rnd(2.4, 3.6) - 0.5 * d; ctx.say(gust > 0 ? "It's boiling up!" : "The flame's dropping!", "worried"); }
      let dh = drift * dt + hold * 0.55 * dt;
      if (gustLeft > 0) { const f = Math.min(dt, gustLeft); dh += gust * f / 0.45; gustLeft -= f; }
      if (dragX == null) h = clamp(h + dh, 0, 1); else h = clamp(h + dh - hold * 0.55 * dt, 0, 1);
      const off = Math.abs(h - mid);
      inZ += dt * (off <= half ? 1 : off <= half + 0.05 ? 0.5 : 0);
      loopS.set(0.04 + 0.2 * h, 900 + 2600 * h);
      if (t >= D) { done = true; loopS.stop(); ctx.finish(clamp(inZ / D * 110, 10, 100)); }
      draw();
    });
    ctx.cleanup(() => loopS.stop());
    draw();
  }

  // ---------------- add in order ----------------
  function order(ctx) {
    const d = ctx.d, items = ctx.p.items, pool = ctx.p.pool, size = Math.min(items.length + 1 + d, 7);
    const tray = [...items, ...pool.filter(x => !items.includes(x)).sort(() => Math.random() - 0.5)].slice(0, Math.max(size, items.length));
    tray.sort(() => Math.random() - 0.5);
    let i = 0, blocks = [], revealT = 0, wrong = 0, scores = [], used = new Set(), done = false;
    const reveal = 0.42 - 0.06 * d;
    const newBlocks = () => { blocks = Array.from({ length: 16 }, (_, k) => k).sort(() => Math.random() - 0.5); revealT = 0.6; wrong = 0; };
    newBlocks();
    ctx.zone(`<div class="sm">What goes in next? Guess early!</div><div class="tray">${tray.map((nm, k) => `<button class="ing" data-n="${nm}" aria-label="ingredient ${k + 1}"><svg viewBox="0 0 100 100">${A.icon(nm, 50, 50, 92)}</svg><b>${k + 1}</b></button>`).join("")}</div>`);
    function draw() {
      let g = `<path d="M92 26 H298 C304 26 308 30 308 36 V232 C308 238 304 242 298 242 H92 C86 242 82 238 82 232 V36 C82 30 86 26 92 26 Z" fill="#fffdf8" ${s(4)}/>`;
      if (i < items.length) {
        g += A.icon(items[i], 195, 134, 180);
        blocks.forEach(k => { const x = 87 + (k % 4) * 54, y = 31 + Math.floor(k / 4) * 53; g += `<path d="M${x} ${y} h52 v51 h-52 Z" fill="${(k + Math.floor(k / 4)) % 2 ? P.woodLight : "#f3d2a2"}" stroke="${O}" stroke-width="2"/>`; });
      }
      g += `<path d="M82 26 H308 V242 H82 Z" fill="none" ${s(4)}/><text x="195" y="18" text-anchor="middle" class="svgt">ingredient ${Math.min(i + 1, items.length)} of ${items.length}</text>`;
      g += A.potWith(120, 314, 150, 74, ctx.p.color || P.sauce, items.slice(0, i), items.length);
      ctx.set("front", g);
    }
    function choose(nm, btn) {
      if (done || i >= items.length || used.has(nm)) return;
      if (nm === items[i]) {
        scores.push(clamp(55 + 45 * (blocks.length / 16) - wrong * 20, 20, 100));
        used.add(nm); btn.classList.add("used"); ctx.play("plop");
        if (blocks.length >= 10) ctx.say("Wow, you guessed it early!", "happy");
        i++; newBlocks();
        if (i >= items.length) { done = true; setTimeout(() => ctx.finish(avg(scores)), 450); }
      } else { wrong++; ctx.play("wrong"); btn.classList.remove("shake"); void btn.offsetWidth; btn.classList.add("shake"); ctx.say("Not that one yet!", "worried"); }
    }
    ctx.zoneClick(".ing", (b) => choose(b.dataset.n, b));
    ctx.key((e, down) => { if (!down) return; const k = +e.key; if (k >= 1 && k <= tray.length) { const b = ctx.$$(".ing")[k - 1]; choose(b.dataset.n, b); } });
    ctx.frame((dt) => {
      if (done || i >= items.length) return draw();
      revealT -= dt;
      if (revealT <= 0 && blocks.length) { blocks.pop(); revealT = reveal; }
      draw();
    });
    draw();
  }

  return { crack, pour, circle, timing, frost, sprinkle, cherry, chop, simmer, order, CAKE_X, CAKE_Y, cakeSc };
})();
