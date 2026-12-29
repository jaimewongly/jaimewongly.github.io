// candidate minimal fixes for a hole: small, one-element changes as patch code strings run on the raw hole
window.FIXGEN = function (wid, hi) {
  const h = TG_WORLDS[wid].holes[hi], out = [];
  const add = (label, code) => out.push({ label, code });
  (h.bumpers || []).forEach((b, j) => {
    if (b.hide) return;
    const nm = `${b.kind || 'bumper'} @${Math.round(b.x)},${Math.round(b.y)}`;
    for (const d of [-18, 18]) { add(`${nm} x${d > 0 ? '+' : ''}${d}`, `h.bumpers[${j}].x+=${d}`); add(`${nm} y${d > 0 ? '+' : ''}${d}`, `h.bumpers[${j}].y+=${d}`); }
    if (b.r > 10) add(`${nm} r-4`, `h.bumpers[${j}].r-=4`);
  });
  (h.sugar || []).forEach((q, j) => {
    const nm = `${q.k || 'block'} @${q.x},${q.y}`;
    if (q.w > q.h) { add(`${nm} 30 shorter`, `h.sugar[${j}].w-=30`); add(`${nm} x-18`, `h.sugar[${j}].x-=18`); add(`${nm} x+18`, `h.sugar[${j}].x+=18`); }
    else { add(`${nm} 30 shorter`, `h.sugar[${j}].h-=30`); add(`${nm} y-18`, `h.sugar[${j}].y-=18`); add(`${nm} y+18`, `h.sugar[${j}].y+=18`); }
  });
  (h.blocks || []).forEach((b, j) => {
    const xs = b.map((p) => p[0]), ys = b.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const nm = `wall ${x0}-${x1}@${y0}`;
    if (x1 - x0 > y1 - y0) {
      add(`${nm} left end +20`, `h.blocks[${j}]=h.blocks[${j}].map(([x,y])=>[x===${x0}?x+20:x,y])`);
      add(`${nm} right end -20`, `h.blocks[${j}]=h.blocks[${j}].map(([x,y])=>[x===${x1}?x-20:x,y])`);
    } else {
      add(`${nm} top +20`, `h.blocks[${j}]=h.blocks[${j}].map(([x,y])=>[x,y===${y0}?y+20:y])`);
      add(`${nm} bottom -20`, `h.blocks[${j}]=h.blocks[${j}].map(([x,y])=>[x,y===${y1}?y-20:y])`);
    }
  });
  (h.movers || []).forEach((m, j) => {
    const nm = `${m.kind || m.type}`;
    if (m.speed) add(`${nm} 25% slower`, `h.movers[${j}].speed*=0.75`);
    if (m.spin) add(`${nm} 25% slower spin`, `h.movers[${j}].spin*=0.75`);
    if (m.period && m.type !== 'platform') add(`${nm} 25% slower`, `h.movers[${j}].period*=1.33`);
    if (m.type === 'door') add(`door open longer`, `h.movers[${j}].open=Math.min(0.7,h.movers[${j}].open+0.15)`);
    if (m.type === 'orbit' && m.n > 1) add(`${nm} one fewer`, `h.movers[${j}].n-=1`);
  });
  (h.swirls || []).forEach((s, j) => { add(`swirl @${s.x},${s.y} smaller`, `h.swirls[${j}].r-=10`); add(`swirl @${s.x},${s.y} gentler`, `h.swirls[${j}].k=(h.swirls[${j}].k||260)*0.7;h.swirls[${j}].out=(h.swirls[${j}].out||90)*0.7`); });
  (h.slopes || []).forEach((s, j) => add(`slope @${s.x},${s.y} 30% gentler`, `h.slopes[${j}].ax*=0.7;h.slopes[${j}].ay*=0.7`));
  (h.slow || []).forEach((s, j) => { if (!s.r) { add(`slow bed @${s.x},${s.y} 20 narrower (left)`, `h.slow[${j}].x+=20;h.slow[${j}].w-=20`); add(`slow bed @${s.x},${s.y} 20 narrower (right)`, `h.slow[${j}].w-=20`); } });
  (h.wells || []).forEach((w, j) => { add(`well @${w.x},${w.y} 30% weaker`, `h.wells[${j}].g*=0.7`); add(`well @${w.x},${w.y} x+18`, `h.wells[${j}].x+=18`); add(`well @${w.x},${w.y} x-18`, `h.wells[${j}].x-=18`); });
  (h.bumpers || []).forEach((c, j) => { if (c.pulse) add(`dough @${c.x},${c.y} pulse slower`, `h.bumpers[${j}].pulse*=1.33`); if (c.period) add(`${c.kind} up less`, `h.bumpers[${j}].up=(h.bumpers[${j}].up||0.5)-0.15`); });
  (h.bridges || []).forEach((s, j) => { if (s.period) add(`bridge ${j} down longer`, `h.bridges[${j}].down=Math.min(0.9,(h.bridges[${j}].down||0.5)+0.15)`); });
  (h.boosts || []).forEach((q, j) => { add(`${q.turn ? 'turn wheel' : 'pad'} ${j} bigger`, `h.boosts[${j}].x-=5;h.boosts[${j}].y-=5;h.boosts[${j}].w+=10;h.boosts[${j}].h+=10`); });
  add('cup x-15', 'h.cup[0]-=15'); add('cup x+15', 'h.cup[0]+=15'); add('tee x-15', 'h.tee[0]-=15'); add('tee x+15', 'h.tee[0]+=15');
  return out;
};
