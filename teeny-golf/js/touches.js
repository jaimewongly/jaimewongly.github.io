// Teeny Golf delight touches: little things on the floor that react, just for fun, when the ball rolls over them.
// They never change the ball's roll. Each world has its own kind (bubbles that pop, fireflies that glow, cogs that
// spin...). A few per hole, placed on open floor away from the parts, the tee and the cup (the same spots every visit).
window.TG_TOUCH = (() => {
  'use strict';
  const OUT = '#7a4e32', TAU = Math.PI * 2;
  // world -> the kinds it uses. sound: a SND.hit voice ('note' plays a scale note); regrow: seconds until it's back
  const KIND = {
    bubble: { sound: 'pop', regrow: 6 }, puff: { sound: 'poof', regrow: 6 }, star: { sound: 'ting' }, gear: { sound: 'clink' },
    ticket: { sound: 'paper' }, sprinkle: { sound: 'ting' }, coin: { sound: 'clink' }, leaves: { sound: 'paper' }, sugar: { sound: 'ting' },
    confetti: { sound: 'pop' }, flower: { sound: 'note' }, firefly: { sound: 'ting' }, note: { sound: 'note' }, shell: { sound: 'ting' },
  };
  const WORLD = {
    clock: [['gear']], train: [['ticket']], choc: [['sprinkle']], castle: [['coin']], tree: [['leaves'], ['firefly']], space: [['star']],
    tea: [['sugar']], harbour: [['bubble', '#bfe6f7'], ['shell']], fair: [['confetti']], bakery: [['puff', '#fffaf0']], dimsum: [['puff', '#ffffff']],
    toys: [['confetti'], ['star']], sky: [['puff', '#ffffff']], ski: [['puff', '#f4fbff']], sea: [['bubble', '#c9ecfa']], garden: [['flower'], ['bubble', '#cdeefc']],
    market: [['firefly']], music: [['note']],
  };
  const R = 9;   // how close the ball must pass (plus its own size)

  // ---- placing: free floor only ----
  const segD = (px, py, ax, ay, bx, by) => { const P = window.TG_PHYS; const [qx, qy] = P.segClosest(px, py, ax, ay, bx, by); return Math.hypot(px - qx, py - qy); };
  function free(h, x, y) {
    const P = window.TG_PHYS;
    if (!P.inPoly(h.course, x, y)) return false;
    for (const e of h.edges) if (segD(x, y, e[0], e[1], e[2], e[3]) < 22) return false;
    if (Math.hypot(x - h.tee[0], y - h.tee[1]) < 44 || Math.hypot(x - h.cup[0], y - h.cup[1]) < 44) return false;
    for (const c of h.bumpers) if (Math.hypot(x - c.x, y - c.y) < c.r + 18) return false;
    const inR = (q, m) => x > q.x - m && x < q.x + q.w + m && y > q.y - m && y < q.y + q.h + m;
    for (const d of h.drops) if (P.inPoly(d, x, y)) return false;
    for (const list of [h.slow, h.slopes, h.bridges, h.tiles, h.boosts]) for (const q of list) if (q.r ? Math.hypot(x - q.x, y - q.y) < q.r + 12 : inR(q, 12)) return false;
    for (const w of [...h.wells, ...h.swirls]) if (Math.hypot(x - w.x, y - w.y) < w.r + 8) return false;
    for (const t of h.tunnels) if (Math.hypot(x - t.ax, y - t.ay) < t.r + 20 || Math.hypot(x - t.bx, y - t.by) < t.r + 20) return false;
    for (const f of h.puffs) if (Math.hypot(x - f.x, y - f.y) < (f.len || f.r || 60) + 10) return false;
    for (const m of h.movers) {
      if (m.type === 'hand' || m.type === 'pendulum') { if (Math.hypot(x - m.x, y - m.y) < m.len + (m.bob || 10) + 10) return false; }
      else if (m.type === 'orbit') { if (Math.abs(Math.hypot(x - m.x, y - m.y) - m.R) < m.r + 14) return false; }
      else if (m.type === 'platform' && m.r) { if (Math.hypot(x - m.x, y - m.y) < m.r + 10) return false; }
      else if (m.type === 'platform') { if (segD(x, y, m.ax, m.ay, m.bx, m.by) < Math.max(m.w, m.h) / 2 + 10) return false; }
      else if (m.type === 'shuttle') { if (segD(x, y, m.ax, m.ay, m.bx, m.by) < (m.len || 0) / 2 + m.r + 14) return false; }
      else if (m.type === 'door') { if (segD(x, y, m.ax, m.ay, m.bx, m.by) < m.w + 14) return false; }
    }
    for (const pr of ((h.decor && h.decor.props) || [])) if (Math.hypot(x - pr.x, y - pr.y) < 30) return false;
    return true;
  }
  function place(h, wid, hi) {
    if (h.touches) return h.touches;
    const kinds = WORLD[wid] || [['star']], out = [];
    let seed = (hi + 1) * 7919 + wid.length * 131 + wid.charCodeAt(0);
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const want = h.touchN != null ? h.touchN : 3;
    for (let k = 0; k < 400 && out.length < want; k++) {
      const x = 40 + rnd() * 280, y = 60 + rnd() * 500;
      if (!free(h, x, y) || out.some((o) => Math.hypot(o.x - x, o.y - y) < 70)) continue;
      const [kind, col] = kinds[out.length % kinds.length];
      out.push({ k: kind, col, x, y, ph: rnd() * TAU, hitT: -99, gone: false, on: false });
    }
    return (h.touches = out);
  }

  // ---- reacting ----
  function check(h, b, t) {
    const hits = [];
    if (!h.touches) return hits;
    const moving = b.vx || b.vy;
    for (const o of h.touches) {
      const on = Math.hypot(b.x - o.x, b.y - o.y) < R + 7;
      if (on && !o.on && moving && !o.gone) {
        o.hitT = t; hits.push(o);
        if (KIND[o.k].regrow) o.gone = true;
      }
      if (o.gone && t - o.hitT > KIND[o.k].regrow) o.gone = false;
      o.on = on;
    }
    return hits;
  }
  const soundOf = (o) => KIND[o.k].sound;

  // ---- drawing (flat house style: plain fills, one brown outline) ----
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  function star5(ctx, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r * 0.48 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.closePath(); }
  function piece(ctx, o, t, px, red) {
    const age = t - o.hitT, k = age >= 0 && age < 1.2 ? 1 - age / 1.2 : 0, line = px(1.6);
    ctx.save(); ctx.translate(o.x, o.y); ctx.lineWidth = line; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const bob = red ? 0 : Math.sin(t * 1.6 + o.ph);
    switch (o.k) {
      case 'bubble': case 'puff': {
        if (o.gone) {   // popped: a ring and droplets, then it grows back slowly
          if (age < 0.5) { const u = age / 0.5; ctx.globalAlpha = 1 - u; circ(ctx, 0, 0, 7 + u * 12); ctx.strokeStyle = o.k === 'bubble' ? '#6aa9d8' : '#d8cfc2'; ctx.stroke();
            for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + o.ph; circ(ctx, Math.cos(a) * (8 + u * 16), Math.sin(a) * (8 + u * 16), 2.2 * (1 - u) + 0.6); ctx.fillStyle = o.col; ctx.fill(); } }
          break;
        }
        const grow = Math.min(1, Math.max(0, t - o.hitT - KIND[o.k].regrow)), s = 0.4 + 0.6 * grow;
        ctx.scale(s, s);
        if (o.k === 'bubble') {
          circ(ctx, 0, bob * 1.2, 7); ctx.fillStyle = o.col; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = '#6aa9d8'; ctx.stroke();
          ctx.beginPath(); ctx.arc(-2, bob * 1.2 - 2, 3.2, Math.PI * 1.1, Math.PI * 1.6); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = px(1.8); ctx.stroke();
          circ(ctx, 9, -5 + bob, 2.6); ctx.fillStyle = o.col; ctx.fill(); ctx.strokeStyle = '#6aa9d8'; ctx.lineWidth = line; ctx.stroke();
        } else {
          [[-5, 1, 5.5], [4, 2, 6], [0, -3, 6.5]].forEach(([x, y, r]) => { circ(ctx, x, y, r); ctx.fillStyle = o.col; ctx.fill(); ctx.strokeStyle = 'rgba(122,78,50,.45)'; ctx.stroke(); });
          [[-5, 1, 5.5], [4, 2, 6], [0, -3, 6.5]].forEach(([x, y, r]) => { circ(ctx, x, y, r - line); ctx.fillStyle = o.col; ctx.fill(); });
        }
        break;
      }
      case 'star': case 'sugar': {
        const s = 1 + 0.6 * k * Math.sin(Math.min(1, age / 0.25) * Math.PI) + 0.25 * k;
        if (k > 0) { ctx.save(); ctx.rotate(age * 2); ctx.strokeStyle = `rgba(255,214,107,${k})`; ctx.lineWidth = px(2); for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 9 + 4 * (1 - k)); ctx.lineTo(0, 14 + 6 * (1 - k)); ctx.stroke(); } ctx.restore(); }
        ctx.scale(s, s);
        if (o.k === 'star') { star5(ctx, 6.5); ctx.fillStyle = k > 0 ? '#ffe28a' : '#f6d36b'; ctx.fill(); ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(5, 0); ctx.lineTo(0, 6); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fillStyle = '#fffdf8'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.strokeStyle = '#e6dccc'; ctx.stroke(); }
        break;
      }
      case 'gear': {
        ctx.rotate(o.ph + (k > 0 ? (1 - k * k) * 9 : 0));
        ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, r = i % 2 ? 6 : 8.2; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.closePath();
        ctx.fillStyle = '#d8a64a'; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, 2.4); ctx.fillStyle = '#9a6a2e'; ctx.fill(); ctx.stroke();
        break;
      }
      case 'ticket': case 'leaves': {
        const hop = k > 0 ? Math.sin(Math.min(1, age / 0.6) * Math.PI) * 8 : 0, wob = k * Math.sin(age * 18) * 0.5;
        ctx.translate(0, -hop); ctx.rotate(o.ph * 0.3 + wob);
        if (o.k === 'ticket') { ctx.beginPath(); ctx.roundRect(-8, -5, 16, 10, 2); ctx.fillStyle = '#fff1c9'; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(3, -4); ctx.lineTo(3, 4); ctx.setLineDash([1.5, 1.8]); ctx.stroke(); ctx.setLineDash([]); circ(ctx, -3, 0, 1.6); ctx.fillStyle = '#e8694f'; ctx.fill(); }
        else [[-4, 1, -0.6, '#e0a24a'], [4, 2, 0.7, '#c9673f'], [0, -3, 0.1, '#9bc86a']].forEach(([x, y, a, c], i) => {
          ctx.save(); ctx.translate(x + (k > 0 ? Math.cos(i * 2.1) * (1 - k) * 14 : 0), y + (k > 0 ? Math.sin(i * 2.1) * (1 - k) * 10 : 0)); ctx.rotate(a + wob * 2);
          ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3, 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); ctx.stroke(); ctx.restore(); });
        break;
      }
      case 'sprinkle': case 'confetti': {
        const C = o.k === 'sprinkle' ? ['#ff9bb5', '#fff1d6', '#8fc8ee', '#f6d36b', '#9bd583'] : ['#ff7f66', '#f6d36b', '#8fc8ee', '#b99be8', '#9bd583'];
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * TAU + o.ph, d = k > 0 ? 5 + (1 - k) * 22 : 5, lift = k > 0 ? Math.sin((1 - k) * Math.PI) * 10 : 0;
          ctx.save(); ctx.translate(Math.cos(a) * d, Math.sin(a) * d - lift); ctx.rotate(a * 2 + (k > 0 ? age * 8 : 0));
          ctx.beginPath(); if (o.k === 'sprinkle') ctx.roundRect(-3.5, -1.3, 7, 2.6, 1.3); else ctx.rect(-2.6, -2, 5.2, 4);
          ctx.fillStyle = C[i]; ctx.fill(); ctx.lineWidth = px(1); ctx.stroke(); ctx.restore();
        }
        break;
      }
      case 'coin': case 'shell': {
        const hop = k > 0 ? Math.sin(Math.min(1, age / 0.5) * Math.PI) * 9 : 0;
        ctx.translate(0, -hop);
        if (o.k === 'coin') { circ(ctx, 0, 0, 6.5); ctx.fillStyle = '#f6c94e'; ctx.fill(); ctx.stroke(); circ(ctx, 0, 0, 3.6); ctx.strokeStyle = '#c9952e'; ctx.stroke(); }
        else { ctx.beginPath(); ctx.moveTo(0, 6); for (let i = 0; i <= 6; i++) { const a = Math.PI + (i / 6) * Math.PI; ctx.lineTo(Math.cos(a) * 7, -1 + Math.sin(a) * 7); } ctx.closePath(); ctx.fillStyle = '#ffd9c7'; ctx.fill(); ctx.stroke();
          for (const a of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(0, 5); ctx.lineTo(Math.sin(a) * 6, -6 + Math.abs(a) * 2); ctx.strokeStyle = '#e8a58c'; ctx.stroke(); } }
        if (k > 0) { ctx.strokeStyle = `rgba(255,236,160,${k})`; ctx.lineWidth = px(2); for (let i = 0; i < 3; i++) { const a = -Math.PI / 2 + (i - 1) * 0.7; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10); ctx.lineTo(Math.cos(a) * 15, Math.sin(a) * 15); ctx.stroke(); } }
        break;
      }
      case 'flower': {
        const sway = (red ? 0 : Math.sin(t * 1.4 + o.ph) * 0.08) + k * Math.sin(age * 14) * 0.45;
        ctx.rotate(sway);
        for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; circ(ctx, Math.cos(a) * 4.6, Math.sin(a) * 4.6, 3.6); ctx.fillStyle = '#ffb3c4'; ctx.fill(); ctx.stroke(); }
        circ(ctx, 0, 0, 2.8); ctx.fillStyle = '#f6d36b'; ctx.fill(); ctx.stroke();
        if (k > 0) for (let i = 0; i < 2; i++) { ctx.save(); ctx.translate((i ? 1 : -1) * (6 + (1 - k) * 14), -(1 - k) * 12); ctx.rotate(age * 5); ctx.beginPath(); ctx.ellipse(0, 0, 3, 2, 0, 0, TAU); ctx.fillStyle = '#ffb3c4'; ctx.globalAlpha = k; ctx.fill(); ctx.restore(); }
        break;
      }
      case 'firefly': {
        const glow = 0.35 + 0.25 * (red ? 0.5 : (Math.sin(t * 2.2 + o.ph) + 1) / 2) + 0.4 * k, rise = k > 0 ? Math.sin((1 - k) * Math.PI) * 16 : 0;
        ctx.translate(Math.sin(t * 0.9 + o.ph) * (red ? 0 : 2), -rise + bob * 1.5);
        circ(ctx, 0, 0, 9 + 6 * k); ctx.fillStyle = `rgba(255,236,140,${glow * 0.45})`; ctx.fill();
        circ(ctx, 0, 0, 3.2); ctx.fillStyle = '#fff3b0'; ctx.fill(); ctx.lineWidth = px(1.2); ctx.stroke();
        break;
      }
      case 'note': {
        const rise = k > 0 ? (1 - k) * 18 : 0;
        const one = (x, y, a) => { ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(-2, 4, 3.6, 2.7, -0.4, 0, TAU); ctx.fillStyle = '#5b4a7a'; ctx.fill(); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(1.4, 3.4); ctx.lineTo(1.4, -7); ctx.quadraticCurveTo(4, -4, 6, -2); ctx.lineWidth = px(1.8); ctx.strokeStyle = '#5b4a7a'; ctx.stroke(); ctx.restore(); };
        one(0, bob - rise * 0.3, 1);
        if (k > 0) one(8 + (1 - k) * 6, -6 - rise, k);
        break;
      }
    }
    ctx.restore();
  }
  // ---- floor pieces shared by every world: bounce pads and jump ramps (the music room draws its own xylophone bars) ----
  const PAD = { fill: '#ffb35c', deep: '#e0853a', lit: '#ffe2a8' };
  function floor(ctx, S, px, red) {
    const h = S.h; if (!h) return;
    const t = S.t;
    for (const q of h.boosts) {
      if (S.wid === 'music' && !q.turn) continue;   // the music room draws its own xylophone bars
      const cx = q.x + q.w / 2, cy = q.y + q.h / 2, age = t - (q.hitT != null ? q.hitT : -99), k = age >= 0 && age < 0.5 ? 1 - age / 0.5 : 0;
      const sq = 1 + 0.16 * k * Math.sin(age * 30);
      if (q.turn) {   // a turn wheel: a round teal pad, a ring of dots slowly turning, a fat arrow showing where it sends you
        const R = q.w / 2 + 2, sp = red ? 0 : t * 1.4;
        ctx.save(); ctx.translate(cx, cy); ctx.scale(sq, sq);
        ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
        ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fillStyle = '#3f9a8f'; ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.arc(0, 0, R - 3, 0, Math.PI * 2); ctx.fillStyle = k > 0 ? '#bdeee4' : '#7fd0c2'; ctx.fill();
        ctx.fillStyle = '#fffaf0';
        for (let i = 0; i < 8; i++) { const a = sp + i * Math.PI / 4; ctx.globalAlpha = 0.5 + 0.06 * i; ctx.beginPath(); ctx.arc(Math.cos(a) * (R - 6.5), Math.sin(a) * (R - 6.5), 1.7, 0, Math.PI * 2); ctx.fill(); }
        ctx.globalAlpha = 1; ctx.rotate(q.ang);
        ctx.beginPath(); ctx.moveTo(-7, -3.2); ctx.lineTo(2, -3.2); ctx.lineTo(2, -7.5); ctx.lineTo(10, 0); ctx.lineTo(2, 7.5); ctx.lineTo(2, 3.2); ctx.lineTo(-7, 3.2); ctx.closePath();
        ctx.fillStyle = '#fffaf0'; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
        ctx.restore(); continue;
      }
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(q.ang); ctx.scale(sq, 1 / sq);
      ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.roundRect(-q.w / 2, -q.h / 2, q.w, q.h, 9); ctx.fillStyle = PAD.deep; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.roundRect(-q.w / 2 + 3, -q.h / 2 + 3, q.w - 6, q.h - 8, 7); ctx.fillStyle = k > 0 ? PAD.lit : PAD.fill; ctx.fill();
      const o = red ? 0 : (t * 18) % 9;
      ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = px(2.6);
      for (let i = -1; i <= 1; i++) { const x = i * 9 + o - 3; if (x > q.w / 2 - 6) continue; ctx.globalAlpha = 0.55 + 0.15 * (i + 1); ctx.beginPath(); ctx.moveTo(x - 4, -7); ctx.lineTo(x + 2, 0); ctx.lineTo(x - 4, 7); ctx.stroke(); }
      ctx.globalAlpha = 1; ctx.restore();
    }
    for (const r of h.ramps) {
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2, along = Math.abs(Math.cos(r.ang)) > 0.7, L = along ? r.w : r.h, Wd = along ? r.h : r.w;
      const age = t - (r.hitT != null ? r.hitT : -99), k = age >= 0 && age < 0.4 ? 1 - age / 0.4 : 0;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.round(r.ang / (Math.PI / 2)) * (Math.PI / 2));
      ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
      // the ramp: a wooden wedge rising toward its lip, planks across, the lip edge a lighter strip
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(-L / 2 + 3, -Wd / 2 + 3, L, Wd);
      ctx.beginPath(); ctx.roundRect(-L / 2, -Wd / 2, L, Wd, 5); ctx.fillStyle = r.fill || '#d9a066'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = r.hi || '#ecc28a'; ctx.fillRect(-L / 2 + L * 0.5, -Wd / 2 + 2, L * 0.5 - 2, Wd - 4);
      ctx.strokeStyle = 'rgba(122,78,50,.45)'; ctx.lineWidth = px(1.4);
      for (let x = -L / 2 + L / 4; x < L / 2 - 2; x += L / 4) { ctx.beginPath(); ctx.moveTo(x, -Wd / 2 + 2); ctx.lineTo(x, Wd / 2 - 2); ctx.stroke(); }
      ctx.beginPath(); ctx.roundRect(L / 2 - 7, -Wd / 2, 7, Wd, 3); ctx.fillStyle = k > 0 ? '#fff4cf' : '#f6d36b'; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
      ctx.strokeStyle = '#fffaf0'; ctx.lineWidth = px(2.4); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-L / 2 + 8, -6); ctx.lineTo(-L / 2 + 14, 0); ctx.lineTo(-L / 2 + 8, 6); ctx.stroke();
      ctx.restore();
    }
  }
  function draw(ctx, S, px, red) {
    const h = S.h; if (!h || !h.touches) return;
    for (const o of h.touches) piece(ctx, o, S.t, px, red);
  }
  return { place, check, draw, floor, soundOf, KIND, WORLD, free };
})();
