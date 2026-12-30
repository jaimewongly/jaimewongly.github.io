// Strata: the win show when a creature's skeleton is complete, about 11 to 13 seconds, skippable with a tap (game.js adds
// the 1.2 s grace and the "Tap to skip" chip). Built from Hoodoo Digs' show (hoodoo-digs/js/wins.js).
//
//   STRATA_WIN.play(host, { set, backdrop, reduced }) -> { done: Promise, skip(), END }
//
// The story: in the lantern-lit dig, the pieces drop in one at a time and land with a dusty thud, a wooden sign pops up
// with the creature's name and its era, the skeleton gives two happy hops while sparkles circle, then its skull pops up
// big and clacks its jaw (if it has one). Every piece is built once (a fixed pool); each frame only moves them.
// No friends. Under reduced motion it is one calm still picture for about 2.5 seconds.
window.STRATA_WIN = (() => {
  "use strict";
  const O = "#7a4e32";
  const SPARK = "M12 2.8c.8 4.6 2.2 6.4 7.4 9.2-5.2 2.8-6.6 4.6-7.4 9.2-.8-4.6-2.2-6.4-7.4-9.2 5.2-2.8 6.6-4.6 7.4-9.2Z";
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const prog = (t, s, d) => clamp((t - s) / d);
  const outBack = (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  const inQuad = (p) => p * p;
  const bump = (t, s, d) => { const p = (t - s) / d; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI); };
  const END = 12.5, DROP0 = 0.7;

  function play(host, o) {
    const W = host.clientWidth || window.innerWidth, H = host.clientHeight || window.innerHeight;
    const F = window.STRATA_FINDS, A = window.STRATA_ART, S = window.STRATA_SCENE, set = F.BY[o.set] || F.LIST[0];
    const pieces = set.pieces.map((p) => p.id);
    const rank = (id) => (/tail/.test(id) ? 0 : /legs|flippers/.test(id) ? 1 : /skull/.test(id) ? 3 : /neck|tusks|antlers/.test(id) ? 2.5 : 2);
    pieces.sort((a, b) => rank(a) - rank(b));
    const GAP = pieces.length > 4 ? 1.05 : 1.3;   // five pieces step a little faster, so every show is about the same length
    host.innerHTML = "";
    const root = document.createElement("div"); root.className = "ws"; host.appendChild(root);
    root.innerHTML = `<div class="ws-bg">${S.backdrop(o.backdrop || "cave", W, H)}</div>`;
    const VB = A.skelBox(set.id);
    const sw = Math.min(W * 0.92, 640, H * 0.5 * VB[2] / VB[3]), sh = sw * VB[3] / VB[2], sx = (W - sw) / 2;
    const toe = (A.DEFS[set.id] && A.DEFS[set.id].toe) || 126;
    const floating = set.pose === "swim" || set.pose === "fly";
    const sy = floating ? H * 0.5 - sh / 2 : H * 0.66 - sh * (toe - VB[1]) / VB[3];
    // a flat stage under it: a dug floor, or for swimmers and fliers, two brass museum rods
    const floor = document.createElement("div"); floor.className = "ws-floor";
    floor.style.cssText = floating ? `left:0;top:${sy + sh + 30}px` : `left:0;top:${sy + sh * (toe - VB[1]) / VB[3] - 6}px`;
    root.appendChild(floor);
    const stage = document.createElement("div"); stage.className = "ws-skel";
    stage.style.cssText = `left:${sx}px;top:${sy}px;width:${sw}px;height:${sh}px`;
    stage.innerHTML = `<svg class="ws-ghost" viewBox="${VB.join(" ")}" overflow="visible">${pieces.map((id) => A.piece(id, true)).join("")}</svg>`;
    root.appendChild(stage);
    const layers = pieces.map((id) => {
      const el = document.createElement("div"); el.className = "ws-piece";
      el.innerHTML = `<svg viewBox="${VB.join(" ")}" overflow="visible">${A.piece(id)}</svg>`;
      stage.appendChild(el); return el;
    });
    const puffs = [];
    layers.forEach((_, i) => { for (let k = 0; k < 3; k++) { const p = document.createElement("div"); p.className = "ws-puff"; p.innerHTML = `<svg viewBox="-12 -12 24 24"><path d="M-9 3C-11 -2 -6 -6 -2 -4C0 -9 8 -8 8 -2C12 -1 11 6 6 6H-6C-8 6 -9 5 -9 3Z" fill="#f3e3c4" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/></svg>`; root.appendChild(p); puffs.push({ p, i, k }); } });
    const sign = document.createElement("div"); sign.className = "ws-sign";
    sign.innerHTML = `<b>${set.name}</b><span>${F.eraOf(set.era).name} · complete!</span>`;
    root.appendChild(sign);
    // the big skull, rising from below
    const chat = document.createElement("div"); chat.className = "ws-chat";
    chat.innerHTML = A.chatter(set.id);
    const skullBox = A.box(set.id + "-" + (set.pieces.some((p) => p.part === "skull") ? "skull" : set.pieces[0].part));
    const cw = Math.min(W * 0.44, 220, (H * 0.24) * skullBox[2] / skullBox[3]), ch = cw * skullBox[3] / skullBox[2];
    const cx = (W - cw) / 2, cy = Math.min(H - ch - 64, sy + sh + 40);
    chat.style.cssText = `left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px`;
    root.appendChild(chat);
    const jaw = chat.querySelector(".fd-jaw"), hx = jaw ? +jaw.dataset.hx : 0, hy = jaw ? +jaw.dataset.hy : 0;
    const sparks = [];
    for (let i = 0; i < 14; i++) {
      const s = document.createElement("div"); s.className = "ws-spark";
      s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SPARK}" fill="${["#ffd45e", "#fffaf3", "#ffb0c0"][i % 3]}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
      root.appendChild(s); sparks.push(s);
    }
    const landAt = (i) => DROP0 + i * GAP + 0.55, allIn = landAt(pieces.length - 1), SIGN = allIn + 0.5, HOP = SIGN + 0.9;
    const CHAT = HOP + 1.3, CLACKS = jaw ? 10 : 0, CL = 0.26;
    const ENDT = Math.max(END, CHAT + 4.4);
    const clackAt = (i) => CHAT + 0.5 + i * CL + (i >= 5 ? 0.55 : 0);
    const cues = o.reduced ? [] : pieces.map((_, i) => [landAt(i), "drop"]).concat([[SIGN, "sign"]], Array.from({ length: CLACKS }, (_, i) => [clackAt(i), "clack" + (i % 2)]))
      .sort((a, b) => a[0] - b[0]);
    let buzzes = 0, lastBuzz = -1;
    const strong = (t) => { if (buzzes < 5 && t - lastBuzz > 0.25) { buzzes++; lastBuzz = t; SND.buzz("medium"); } };

    function frame(t) {
      while (cues.length && t >= cues[0][0]) {
        const [at, k] = cues.shift();
        if (k === "drop") { SND.drop(); strong(at); } else if (k === "sign") { strong(at); } else SND.clack(k === "clack1");
      }
      root.style.opacity = String(o.reduced ? 1 : clamp(t / 0.5));
      layers.forEach((el, i) => {
        const s0 = DROP0 + i * GAP, p = o.reduced ? 1 : prog(t, s0, 0.55);
        const y = (1 - inQuad(p)) * -(sy + sh + 40) - bump(t, s0 + 0.55, 0.3) * -6;
        el.style.opacity = p > 0 ? "1" : "0";
        el.style.transform = `translateY(${y.toFixed(1)}px)`;
      });
      puffs.forEach(({ p, i, k }) => {
        const a = o.reduced ? 0 : prog(t, landAt(i), 0.8), on = a > 0 && a < 1;
        p.style.opacity = on ? String(1 - a) : "0";
        const x = sx + sw * (0.3 + i * 0.12) + (k - 1) * 26 * (0.4 + a), y = sy + sh * 0.9 - a * 18;
        p.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.6 + a).toFixed(2)})`;
      });
      const hop = o.reduced ? 0 : bump(t, HOP, 0.45) + bump(t, HOP + 0.55, 0.45);
      stage.style.transform = `translateY(${(-hop * sh * 0.08).toFixed(1)}px)`;
      const up = o.reduced ? 1 : outBack(prog(t, CHAT, 0.6));
      let open = 0;
      if (!o.reduced) for (let i = 0; i < CLACKS; i++) { const a = t - (clackAt(i) - CL * 0.55); if (a > 0 && a < CL * 0.55) open = Math.max(open, Math.sin((a / (CL * 0.55)) * Math.PI)); }
      const shake = o.reduced ? 0 : open * Math.sin(t * 40) * 1.5;
      chat.style.opacity = up > 0.02 ? "1" : "0";
      chat.style.transform = `translateY(${((1 - up) * (H - cy + 20)).toFixed(1)}px) rotate(${shake.toFixed(2)}deg)`;
      if (jaw) jaw.setAttribute("transform", `rotate(${(open * 16).toFixed(2)} ${hx} ${hy})`);
      const sp = o.reduced ? 1 : outBack(prog(t, SIGN, 0.6));
      sign.style.transform = `translate(-50%, 0) scale(${sp.toFixed(3)})`;
      sign.style.top = `${Math.max(84, sy - 92)}px`;
      sparks.forEach((s, k) => {
        const a = (k / sparks.length) * Math.PI * 2 + t * 0.5, rx = sw * 0.56, ry = sh * 0.72;
        const on = o.reduced ? 1 : clamp((t - SIGN) / 0.6), tw = o.reduced ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(t * 3 + k));
        s.style.transform = `translate(${(W / 2 + Math.cos(a) * rx - 12).toFixed(1)}px, ${(sy + sh * 0.5 + Math.sin(a) * ry - 12).toFixed(1)}px) scale(${(on * tw).toFixed(3)})`;
      });
    }

    let finish, raf = 0, start = 0, over = false, rt = 0;
    const done = new Promise((ok) => { finish = ok; });
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(rt); SND.hush(); frame(ENDT); SND.buzz("success"); finish(); };
    if (o.reduced) { frame(ENDT); SND.chime(); rt = setTimeout(end, 2500); }
    else {
      SND.tune(0.05); SND.buzz("medium");
      const loop = (now) => { if (!start) start = now; const t = (now - start) / 1000; frame(Math.min(t, ENDT)); if (t >= ENDT) end(); else raf = requestAnimationFrame(loop); };
      frame(0); raf = requestAnimationFrame(loop);
    }
    return { done, skip: end, END: ENDT };
  }
  return { play };
})();
