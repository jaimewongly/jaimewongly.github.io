// Hoodoo Digs: the win show when a dinosaur is complete, about 11 seconds, skippable with a tap (game.js adds the
// 1.2 s grace and the "Tap to skip" chip).
//
//   WINS.play(host, { set, reduced }) -> { done: Promise, skip(), END }
//
// The story: a sunny badlands evening. The pieces drop in one at a time and land in place with a dusty thud, then a
// wooden museum sign pops up with the dinosaur's name, the skeleton gives two happy hops, and sparkles circle round.
// Then a big skull pops up out of the dirt and chatters its teeth (clack clack clack), and the skeleton's own jaw joins in.
// No friends (win shows and cards have none). Flat fills, the one brown outline, only gentle transforms.
// Under reduced motion it is one calm still picture for about 2.5 seconds.
window.WINS = (() => {
  "use strict";
  const O = "#7a4e32";
  const SPARK = "M12 2.8c.8 4.6 2.2 6.4 7.4 9.2-5.2 2.8-6.6 4.6-7.4 9.2-.8-4.6-2.2-6.4-7.4-9.2 5.2-2.8 6.6-4.6 7.4-9.2Z";
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const prog = (t, s, d) => clamp((t - s) / d);
  const outBack = (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  const inQuad = (p) => p * p;
  const bump = (t, s, d) => { const p = (t - s) / d; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI); };
  const END = 13, DROP0 = 0.7, GAP = 1.3;

  function play(host, o) {
    const W = host.clientWidth || window.innerWidth, H = host.clientHeight || window.innerHeight;
    const F = window.FOSSIL_FINDS, A = window.FOSSIL_ART, set = F.setOf(o.set) || F.SETS[0];
    const pieces = F.piecesOf(set.id).map((p) => p.id);
    // tail first, then legs and body, the skull last
    const rank = (id) => (/tail/.test(id) ? 0 : /legs/.test(id) ? 1 : /skull/.test(id) ? 3 : /neck/.test(id) ? 2.5 : 2);
    pieces.sort((a, b) => rank(a) - rank(b));
    host.innerHTML = "";
    const root = document.createElement("div"); root.className = "ws"; host.appendChild(root);
    root.innerHTML = A.badlands(W, H);
    // the skeleton's own box (the long-necked Brachiosaurus is taller than it is long): scaled to fit the screen
    const VB = A.skelBox ? A.skelBox(set.id) : [0, 0, 240, 130];
    const sw = Math.min(W * 0.92, 620, H * 0.56 * VB[2] / VB[3]), sh = sw * VB[3] / VB[2], sx = (W - sw) / 2, sy = H * 0.62 - sh * (121 - VB[1]) / VB[3];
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
    layers.forEach((_, i) => { for (let k = 0; k < 3; k++) { const p = document.createElement("div"); p.className = "ws-puff"; p.innerHTML = A.dust(); root.appendChild(p); puffs.push({ p, i, k }); } });
    // the grand ones (the Brachiosaurus) get a bigger sign, twice the sparkles, a third hop and a longer show
    const grand = !!set.grand;
    const sign = document.createElement("div"); sign.className = "ws-sign" + (grand ? " grand" : "");
    sign.innerHTML = `<b>${set.name}</b><span>${grand ? "the grandest find of all!" : "complete!"}</span>`;
    root.appendChild(sign);
    // the big chattering skull, rising out of the ground below the skeleton
    const chat = document.createElement("div"); chat.className = "ws-chat";
    chat.innerHTML = A.chatter(set.id);
    const box = (A.DINO[set.id] || A.DINO.trex).pieces.skull.box, cw = Math.min(W * 0.46, 230), ch = cw * box[3] / box[2];
    const cx = (W - cw) / 2, cy = Math.min(H - ch - 54, H * 0.66);
    chat.style.cssText = `left:${cx}px;top:${cy}px;width:${cw}px;height:${ch}px`;
    root.appendChild(chat);
    const jaws = [chat].map((el) => { const j = el.querySelector(".fd-jaw"); return j ? { j, hx: +j.dataset.hx, hy: +j.dataset.hy } : null; }).filter(Boolean);
    const sparks = [];
    for (let i = 0; i < (grand ? 24 : 12); i++) {
      const s = document.createElement("div"); s.className = "ws-spark";
      s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SPARK}" fill="${["#ffd45e", "#fffaf3", "#ffb0c0"][i % 3]}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
      root.appendChild(s); sparks.push(s);
    }
    const landAt = (i) => DROP0 + i * GAP + 0.55, allIn = landAt(pieces.length - 1), SIGN = allIn + 0.5, HOP = SIGN + 0.9;
    const CHAT = HOP + 1.3, CLACKS = 10, CL = 0.26;   // ten clacks, about four a second, in two bursts
    const ENDT = Math.max(END, CHAT + 4.6) + (grand ? 1.5 : 0);   // long enough for every piece, the clacks and a breath after
    const clackAt = (i) => CHAT + 0.5 + i * CL + (i >= 5 ? 0.55 : 0);
    const cues = o.reduced ? [] : pieces.map((_, i) => [landAt(i), "drop"]).concat([[SIGN, "sign"]], Array.from({ length: CLACKS }, (_, i) => [clackAt(i), "clack" + (i % 2)]))
      .sort((a, b) => a[0] - b[0]);

    function frame(t) {
      while (cues.length && t >= cues[0][0]) {
        const [, k] = cues.shift();
        if (k === "drop") { SND.drop(); SND.buzz("medium"); } else if (k === "sign") { if (grand) SND.chime(); else SND.buzz("light"); } else SND.clack(k === "clack1");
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
        const x = sx + sw * (0.3 + i * 0.13) + (k - 1) * 26 * (0.4 + a), y = sy + sh * 0.94 - a * 18;
        p.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${(0.6 + a).toFixed(2)})`;
      });
      const hop = o.reduced ? 0 : bump(t, HOP, 0.45) + bump(t, HOP + 0.55, 0.45) + (grand ? bump(t, HOP + 1.1, 0.5) * 1.3 : 0);
      stage.style.transform = `translateY(${(-hop * sh * 0.08).toFixed(1)}px)`;
      // the skull rises with a little overshoot, then its jaw snaps open and shut on every clack
      const up = o.reduced ? 1 : outBack(prog(t, CHAT, 0.6));
      let open = 0;
      if (!o.reduced) for (let i = 0; i < CLACKS; i++) { const a = t - (clackAt(i) - CL * 0.55); if (a > 0 && a < CL * 0.55) open = Math.max(open, Math.sin((a / (CL * 0.55)) * Math.PI)); }
      else open = 0.5;
      const shake = o.reduced ? 0 : open * Math.sin(t * 40) * 1.5;
      chat.style.opacity = up > 0.02 ? "1" : "0";
      chat.style.transform = `translateY(${((1 - up) * (H - cy + 20)).toFixed(1)}px) rotate(${shake.toFixed(2)}deg)`;
      jaws.forEach(({ j, hx, hy }) => j.setAttribute("transform", `rotate(${(open * 16).toFixed(2)} ${hx} ${hy})`));
      const sp = o.reduced ? 1 : outBack(prog(t, SIGN, 0.6));
      sign.style.transform = `translate(-50%, 0) scale(${sp.toFixed(3)})`;
      sign.style.top = `${grand ? Math.max(64, sy - 116) : Math.max(90, sy - 70)}px`;   // the tall ones get it higher, clear of the head
      sparks.forEach((s, k) => {
        const ring = grand && k % 2, a = (k / sparks.length) * Math.PI * 2 + t * (ring ? -0.35 : 0.5), rx = sw * (ring ? 0.68 : 0.55), ry = sh * (ring ? 0.88 : 0.7);
        const on = o.reduced ? 1 : clamp((t - SIGN) / 0.6), tw = o.reduced ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(t * 3 + k));
        s.style.transform = `translate(${(W / 2 + Math.cos(a) * rx - 12).toFixed(1)}px, ${(sy + sh * 0.5 + Math.sin(a) * ry - 12).toFixed(1)}px) scale(${(on * tw).toFixed(3)})`;
      });
    }

    let finish, raf = 0, start = 0, over = false, rt = 0;
    const done = new Promise((ok) => { finish = ok; });
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(rt); SND.hush(); frame(ENDT); finish(); };
    if (o.reduced) { frame(ENDT); SND.chime(); rt = setTimeout(end, 2500); }
    else {
      SND.tune(0.05);
      const loop = (now) => { if (!start) start = now; const t = (now - start) / 1000; frame(Math.min(t, ENDT)); if (t >= ENDT) end(); else raf = requestAnimationFrame(loop); };
      frame(0); raf = requestAnimationFrame(loop);
    }
    return { done, skip: end, END: ENDT };
  }
  return { play };
})();
