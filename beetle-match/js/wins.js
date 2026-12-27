// Beetle Match: the win show, about 13 seconds, skippable with a tap (game.js adds the short grace and the chip).
//
//   WINS.play(host, opts) -> { done: Promise, skip(), seek(t) }
//     opts { beetles: [ids], friend: svg string, name, line, reduced, manual }
//     manual: no clock (the GIF tool calls seek(t) itself)
//
// The story: the beetles you found march in along a meadow to a little chiptune parade, turn and hop in a wave,
// then one by one their wings pop open and they fly up into a ring in the sky. (No friend pops up any more.)
// House rules: flat fills, the one brown outline, only gentle transforms. Under reduced motion it is one calm still
// picture for about 2.5 seconds.
window.WINS = (() => {
  "use strict";
  const O = "#7a4e32";
  const SPARK = "M12 2.8c.8 4.6 2.2 6.4 7.4 9.2-5.2 2.8-6.6 4.6-7.4 9.2-.8-4.6-2.2-6.4-7.4-9.2 5.2-2.8 6.6-4.6 7.4-9.2Z";
  const CLOUD = "M-17 9C-26 9-26-3-16-3.5-16-13-3-15 1-8 6-14 18-11 16-2.5 25-2 25 9 17 9Z";
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const prog = (t, s, d) => clamp((t - s) / d);
  const outCubic = (p) => 1 - Math.pow(1 - p, 3);
  const inOut = (p) => (p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2);
  const outBack = (p) => 1 + 2.4 * Math.pow(p - 1, 3) + 1.4 * Math.pow(p - 1, 2);
  const bump = (t, s, d) => { const p = (t - s) / d; return p <= 0 || p >= 1 ? 0 : Math.sin(p * Math.PI); };
  const END = 13.2, FLY0 = 6.8, FLY1 = 10.0, PAL = 10.5;
  const PAL_UP = 0.6 * (1 - 1.4 / 2.4);   // when outBack first reaches the top: the friend is all the way up, 0.25 s into the 0.6 s pop

  function play(host, o) {
    const W = host.clientWidth || window.innerWidth, H = host.clientHeight || window.innerHeight;
    const ids = (o.beetles || []).slice(0, 30), N = Math.max(1, ids.length);
    host.innerHTML = "";
    const root = document.createElement("div"); root.className = "ws"; host.appendChild(root);
    // the meadow: sky, two clouds, a soft hill
    root.innerHTML = `<svg class="ws-bg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="${W}" height="${H}" fill="#cfe8f5"/>
      <g class="ws-cloud" transform="translate(${W * 0.22} ${H * 0.14}) scale(${Math.max(1.4, W / 260)})"><path d="${CLOUD}" fill="#fffaf3" stroke="${O}" stroke-width="1.4"/></g>
      <g class="ws-cloud c2" transform="translate(${W * 0.8} ${H * 0.24}) scale(${Math.max(1.1, W / 330)})"><path d="${CLOUD}" fill="#fffaf3" stroke="${O}" stroke-width="1.6"/></g>
      <path d="M0 ${H * 0.66} Q${W * 0.3} ${H * 0.6} ${W * 0.55} ${H * 0.65} T${W} ${H * 0.63} V${H} H0Z" fill="#9bd583" stroke="${O}" stroke-width="3"/>
      <path d="M0 ${H * 0.8} Q${W * 0.4} ${H * 0.75} ${W} ${H * 0.8} V${H} H0Z" fill="#8bc873"/>
    </svg>`;
    const sparks = [];
    for (let i = 0; i < 10; i++) {
      const s = document.createElement("div"); s.className = "ws-spark";
      s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${SPARK}" fill="${["#ffd45e", "#fffaf3", "#ffb0c0"][i % 3]}" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/></svg>`;
      root.appendChild(s); sparks.push(s);
    }
    // sizes: big enough to admire; up to four rows of beetles on the meadow
    const perRow = Math.min(N, W < 520 ? 4 : W < 900 ? 6 : 8), nRows = Math.ceil(N / perRow);
    const size = clamp(Math.min((W * 0.9) / (perRow * 1.02), (H * 0.3) / (nRows * 0.82 + 0.2), 130), 36, 130);
    const ground = H * 0.68;
    const ringR = Math.min(W * 0.36, H * 0.22), cx = W / 2, cy = H * 0.33;
    const ringS = Math.min(1, (2 * Math.PI * ringR) / N / (size * 1.08));   // beetles shrink a little to fit the ring
    const bs = ids.map((id, i) => {
      const row = Math.floor(i / perRow), col = i % perRow, inRow = row < nRows - 1 ? perRow : N - row * perRow;
      const step = size * 1.02, x = cx - (step * (inRow - 1)) / 2 + col * step, y = ground + row * size * 0.82;
      const el = document.createElement("div"); el.className = "ws-b"; el.style.width = el.style.height = size + "px";
      el.innerHTML = `<div class="ws-w">${ART.wings()}</div><div class="ws-body">${ART.beetle(id)}</div>`;
      root.appendChild(el);
      return { el, wing: el.firstChild, x, y, i, a: (i / N) * Math.PI * 2 - Math.PI / 2 };
    });
    // a friend pops up with a speech bubble only when one is passed in (the game no longer does: Jaime, 2026-12-28)
    const pal = o.friend ? document.createElement("div") : null, palH = Math.min(H * 0.3, 240);
    if (pal) {
      pal.className = "ws-pal";
      pal.innerHTML = `<div class="ws-pal-art">${o.friend}</div><div class="ws-say">${String(o.line || "").replace(/[<>&]/g, "")}</div>`;
      root.appendChild(pal); pal.style.setProperty("--ph", palH + "px");
    }

    let flapped = new Set();
    // haptics on the show's own moments (the tune's beats buzz in SND.march): the first beetle lifts off, the friend is up
    const cues = o.reduced || o.manual ? [] : [[FLY0, "light"], [PAL + PAL_UP, "medium"]];   // (the second buzz stays on the show's beat)
    function frame(t) {
      while (cues.length && t >= cues[0][0]) SND.buzz(cues.shift()[1]);
      root.style.opacity = String(o.reduced ? 1 : clamp(t / 0.5));
      for (const b of bs) {
        const { el, wing, i } = b;
        let x, y, rot = 0, sc = 1, wingS = 0;
        const fs = FLY0 + i * ((FLY1 - FLY0 - 1.4) / N), fp = inOut(prog(t, fs, 1.4));
        const spin = Math.max(0, t - FLY1) * 0.35, ra = b.a + spin;
        const rx = cx + Math.cos(ra) * ringR, ry = cy + Math.sin(ra) * ringR;
        if (t < fs) {
          // march in from the left, heads to the right, with a little waddle; then face up and hop in a wave
          const wp = outCubic(prog(t, 0.3 + i * 0.12, 4.2));
          x = b.x - (1 - wp) * (W * 1.05 + b.x * 0.2); y = b.y - Math.abs(Math.sin(t * 9 + i)) * size * 0.06 * (wp < 1 ? 1 : 0);
          const turn = inOut(prog(t, 4.9 + i * 0.03, 0.5));
          rot = 90 * (1 - turn) + (wp < 1 ? Math.sin(t * 14 + i) * 6 : 0);
          y -= bump(t, 5.5 + i * 0.07, 0.42) * size * 0.45;
          wingS = clamp((t - (fs - 0.3)) / 0.3);
        } else {
          // fly: a curve up from the ground into the ring, wings whirring
          const qx = b.x, qy = b.y - H * 0.45;
          x = (1 - fp) * (1 - fp) * b.x + 2 * (1 - fp) * fp * qx + fp * fp * rx;
          y = (1 - fp) * (1 - fp) * b.y + 2 * (1 - fp) * fp * qy + fp * fp * ry;
          y += Math.sin(t * 3 + i) * size * 0.06;
          rot = Math.sin(t * 2 + i) * 8;
          sc = (1 + (ringS - 1) * fp) * (1 + bump(t, fs, 1.4) * 0.25);
          wingS = 1;
          if (!flapped.has(i) && !o.manual && i % 2 === 0) { flapped.add(i); SND.flap(); }
        }
        if (o.reduced) { x = rx; y = ry; rot = 0; sc = ringS; wingS = 1; }
        el.style.transform = `translate(${(x - size / 2).toFixed(1)}px, ${(y - size / 2).toFixed(1)}px) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
        const flap = o.reduced ? 1 : 0.55 + 0.45 * Math.abs(Math.sin(t * 22 + i));
        wing.style.transform = `scale(${(wingS * flap * 1.5).toFixed(3)}, ${(wingS * 1.3).toFixed(3)})`;
        wing.style.opacity = wingS > 0.02 ? "1" : "0";
      }
      // the friend pops up from the bottom with a speech bubble
      if (pal) {
        const pp = o.reduced ? 1 : outBack(prog(t, PAL, 0.6));
        pal.style.transform = `translate(-50%, ${((1 - pp) * (palH + 60)).toFixed(1)}px)`;
        pal.classList.toggle("talk", o.reduced || t > PAL + 0.4);
      }
      sparks.forEach((s, k) => {
        const a = (k / sparks.length) * Math.PI * 2 + t * 0.4, r = ringR * (1.25 + 0.12 * Math.sin(t * 2 + k));
        const on = o.reduced ? 1 : clamp((t - FLY1 + 0.5) / 0.6);
        const tw = o.reduced ? 1 : 0.6 + 0.4 * Math.abs(Math.sin(t * 3 + k));
        s.style.transform = `translate(${(cx + Math.cos(a) * r - 12).toFixed(1)}px, ${(cy + Math.sin(a) * r - 12).toFixed(1)}px) scale(${(on * tw).toFixed(3)})`;
      });
    }

    let done, finish, raf = 0, start = 0, over = false;
    done = new Promise((ok) => { finish = ok; });
    const end = () => { if (over) return; over = true; cancelAnimationFrame(raf); clearTimeout(rt); SND.hush(); finish(); };
    let rt = 0;
    if (o.reduced) { frame(END); SND.chime(); rt = setTimeout(end, 2500); }
    else if (!o.manual) {
      SND.march(0.05);
      const loop = (now) => { if (!start) start = now; const t = (now - start) / 1000; frame(Math.min(t, END)); if (t >= END) end(); else raf = requestAnimationFrame(loop); };
      raf = requestAnimationFrame(loop);
    } else frame(0);
    return { done, skip: end, seek: (t) => frame(t), END };
  }
  return { play };
})();
