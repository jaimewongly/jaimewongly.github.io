// contact sheet: DRAW(items, cols, name) where item = { wid, hi, label, sub, path, patch, path2 }
window.DRAW = function (items, cols, name) {
  const S = 0.6, TW = 360 * S, TH = 600 * S + 46, rows = Math.ceil(items.length / cols);
  const cv = document.createElement('canvas'); cv.width = cols * TW; cv.height = rows * TH; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height);
  items.forEach((it, n) => {
    const ox = (n % cols) * TW, oy = Math.floor(n / cols) * TH, h = BENCH.getHole(it.wid, it.hi, it.patch);
    g.save(); g.translate(ox, oy); g.fillStyle = '#222'; g.font = 'bold 12px sans-serif'; g.fillText(it.label, 5, 15, TW - 10); g.font = '11px sans-serif'; g.fillStyle = it.subColor || '#444'; g.fillText(it.sub || '', 5, 31, TW - 10);
    g.translate(0, 40); g.beginPath(); g.rect(0, 0, TW, 600 * S); g.clip(); g.scale(S, S);
    const poly = (p, fill, stroke, lw) => { g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 2; g.stroke(); } };
    const circ = (x, y, r, fill, stroke) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 2; g.stroke(); } };
    g.fillStyle = '#e9eef2'; g.fillRect(0, 0, 360, 600);
    poly(h.course, '#9fd39a');
    for (const d of h.drops) poly(d, '#7fb3e8');
    for (const s of h.slow) s.r ? circ(s.x, s.y, s.r, '#d8c48a') : (g.fillStyle = '#d8c48a', g.fillRect(s.x, s.y, s.w, s.h));
    for (const s of h.bridges) { g.fillStyle = '#c7a26a'; g.fillRect(s.x, s.y, s.w, s.h); }
    for (const s of h.slopes) { g.fillStyle = 'rgba(120,90,200,.18)'; g.fillRect(s.x, s.y, s.w, s.h); }
    for (const w of h.wells) circ(w.x, w.y, w.r, w.g > 0 ? 'rgba(60,60,140,.13)' : 'rgba(200,120,0,.13)', 'rgba(60,60,140,.3)');
    for (const w of h.swirls) circ(w.x, w.y, w.r, 'rgba(255,150,200,.2)');
    for (const f of h.puffs) { g.save(); g.translate(f.x, f.y); if (f.radial) circ(0, 0, f.r, 'rgba(150,220,255,.3)'); else { g.rotate(f.ang || 0); g.fillStyle = 'rgba(150,220,255,.4)'; g.fillRect(0, -f.w, f.len, 2 * f.w); } g.restore(); }
    for (const r of h.ramps) { g.fillStyle = '#f2b84b'; g.fillRect(r.x, r.y, r.w, r.h); }
    for (const q of h.boosts) { g.fillStyle = q.turn ? '#f08a4b' : '#f5d04b'; g.fillRect(q.x, q.y, q.w, q.h); const cx = q.x + q.w / 2, cy = q.y + q.h / 2; g.strokeStyle = '#000'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(q.ang) * 22, cy + Math.sin(q.ang) * 22); g.stroke(); }
    for (const tn of h.tunnels) { circ(tn.ax, tn.ay, tn.r, '#8a5cc2'); circ(tn.bx, tn.by, tn.r, '#c9a8f0'); g.setLineDash([4, 4]); g.strokeStyle = '#8a5cc2'; g.beginPath(); g.moveTo(tn.ax, tn.ay); g.lineTo(tn.bx, tn.by); g.stroke(); g.setLineDash([]); }
    // rails (open sides dashed), blocks
    h.edges.forEach((e) => { g.strokeStyle = e.open ? 'rgba(0,0,0,.25)' : '#5a3d2b'; g.lineWidth = 3; g.setLineDash(e.open ? [5, 5] : []); g.beginPath(); g.moveTo(e[0], e[1]); g.lineTo(e[2], e[3]); g.stroke(); });
    g.setLineDash([]);
    for (const b of h.blocks) poly(b, '#a07c5c');
    for (const c of h.bumpers) circ(c.x, c.y, c.r, c.period ? 'rgba(220,80,80,.45)' : '#d9604f', '#7a2a20');
    const t0 = it.t0 || 0;
    for (const m of h.movers) {
      g.strokeStyle = '#3070c0'; g.lineWidth = 2;
      if (m.type === 'orbit') { circ(m.x, m.y, m.R, null, 'rgba(48,112,192,.5)'); for (const o of TG_PHYS.orbitAt(m, t0)) circ(o.x, o.y, m.r, 'rgba(48,112,192,.75)'); }
      else if (m.type === 'hand') { const p = TG_PHYS.handAt(m, t0); g.lineWidth = m.w * 2; g.beginPath(); g.moveTo(m.back ? m.x - Math.cos(p.a) * m.back : m.x, m.back ? m.y - Math.sin(p.a) * m.back : m.y); g.lineTo(p.ex, p.ey); g.stroke(); circ(m.x, m.y, m.len, null, 'rgba(48,112,192,.3)'); }
      else if (m.type === 'pendulum') { const p = TG_PHYS.pendAt(m, t0); g.lineWidth = m.rod * 2; g.beginPath(); g.moveTo(m.x, m.y); g.lineTo(p.bx, p.by); g.stroke(); circ(p.bx, p.by, m.bob, '#3070c0'); }
      else if (m.type === 'shuttle') { g.setLineDash([3, 3]); g.beginPath(); g.moveTo(m.ax, m.ay); g.lineTo(m.bx, m.by); g.stroke(); g.setLineDash([]); const p = TG_PHYS.shuttleAt(m, t0); g.lineWidth = m.r * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.x0, p.y0); g.lineTo(p.x1 + 0.01, p.y1); g.stroke(); g.lineCap = 'butt'; }
      else if (m.type === 'door') { g.setLineDash([3, 3]); g.beginPath(); g.moveTo(m.ax, m.ay); g.lineTo(m.bx, m.by); g.stroke(); g.setLineDash([]); }
      else if (m.type === 'platform') { if (m.r) circ(m.x, m.y, m.r, 'rgba(48,112,192,.2)', '#3070c0'); else { const p = TG_PHYS.platAt(m, t0); g.strokeRect(p.x - m.w / 2, p.y - m.h / 2, m.w, m.h); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(m.ax, m.ay); g.lineTo(m.bx, m.by); g.stroke(); g.setLineDash([]); } }
    }
    for (const d of h.doors || []) { g.strokeStyle = '#c0392b'; g.lineWidth = 4; g.setLineDash([6, 3]); g.beginPath(); g.moveTo(d.ax, d.ay); g.lineTo(d.bx, d.by); g.stroke(); g.setLineDash([]); const mx = (d.ax + d.bx) / 2, my = (d.ay + d.by) / 2; g.beginPath(); g.moveTo(mx, my); g.lineTo(mx + d.nx * 18, my + d.ny * 18); g.lineWidth = 2; g.stroke(); }
    for (const q of h.gates || []) { g.strokeStyle = '#8e44ad'; g.lineWidth = (q.w || 3) * 2; g.beginPath(); g.moveTo(q.ax, q.ay); g.lineTo(q.bx, q.by); g.stroke(); }
    for (const q of h.buttons || []) { g.fillStyle = '#f1c40f'; g.fillRect(q.x, q.y, q.w, q.h); }
    for (const w of h.devils || []) { circ(w.ax, w.ay, w.r, 'rgba(230,160,60,.18)'); circ(w.bx, w.by, w.r, 'rgba(230,160,60,.18)'); g.strokeStyle = '#d68910'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(w.ax, w.ay); g.lineTo(w.bx, w.by); g.stroke(); g.setLineDash([]); }
    circ(h.cup[0], h.cup[1], 13, '#111'); circ(h.tee[0], h.tee[1], 7, '#fff', '#000');
    const drawPath = (pth, col, w) => { if (!pth) return; g.strokeStyle = col; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); pth.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); };
    drawPath(it.path2, 'rgba(0,150,60,.9)', 3); drawPath(it.path, 'rgba(230,30,90,.95)', 3.5);
    g.restore();
    g.strokeStyle = '#999'; g.lineWidth = 1; g.strokeRect(ox + 0.5, oy + 0.5, TW - 1, TH - 1);
  });
  return fetch('/save?name=' + name, { method: 'POST', body: cv.toDataURL('image/png') }).then((r) => r.text());
};
