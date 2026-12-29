// Fossil Hall (world 20): the town museum's dinosaur hall after closing, with Camel in an explorer's hat. Nine holes,
// one idea each: a dinosaur-footprint button that lowers a velvet rope, glass display cases to bank off, an ammonite
// shell to curl round into its middle, a long brachiosaurus neck, a rib cage to find the angle through, a sunken dig
// pit, two ropes and two buttons in a row, a stegosaurus tail swinging across the hall, and the Grand Hall under the
// big T. rex, roped off all round: the way in is between its feet.
// This world brings its own look (KIT_ART.addWorld), sounds and win, in this file.
(() => {
  'use strict';
  const W = (window.TG_WORLDS = window.TG_WORLDS || {});
  const { rect, arc, lane } = window.TG_SHAPES;
  const PI = Math.PI;

  // ---- pieces ----
  // a velvet rope across a gap from (ax, ay) to (bx, by): solid until its button is pressed (h.gates)
  const rope = (ax, ay, bx, by) => ({ ax, ay, bx, by, w: 3, kind: 'rope', e: 0.45 });
  // a display case's sliding glass front: solid until its button is pressed, then it slides away into the case's side
  const pane = (ax, ay, bx, by) => ({ ax, ay, bx, by, w: 3, kind: 'pane', e: 0.5 });
  // a dinosaur-footprint button on the floor: roll over it and the ropes it names drop (h.buttons; opens: gate indices)
  const print = (x, y, opens, r = 22) => ({ x: x - r, y: y - r, w: 2 * r, h: 2 * r, opens, cx: x, cy: y, r });
  // a rope rail that never opens (posts and rope, as a thin wall); the glow-up draws it from decor.ropes
  const rail = rect;
  // a glass display case (a solid block to bank off; decor.cases says what's inside it)
  const glass = rect;
  // a glass case turned at angle a round its middle (cx, cy), w x h: its glass faces are the banks
  const caseAt = (cx, cy, w, h, a) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]);
  // bumpers: a big bone lying on the floor (a, its angle), a leg bone's round knuckle, a fossil rock
  const bone = (x, y, a = 0, r = 14) => ({ x, y, r, kind: 'bone', feel: 'firm', a });
  const knuckle = (x, y, r = 9) => ({ x, y, r, kind: 'knuckle', feel: 'firm' });
  // a big springy vertebra on the floor at a bend (a kicker to bank off)
  const vert = (x, y, r = 12) => ({ x, y, r, kind: 'vert', feel: 'bouncy' });
  // the dinosaur's hip bone (pelvis) lying below its ribs: a round bumper, drawn as a wide bowl with two hip sockets
  const hip = (x, y, r = 14) => ({ x, y, r, kind: 'hip', feel: 'firm' });
  const trowel = (x, y, a = 0, r = 14) => ({ x, y, r, kind: 'trowel', feel: 'firm', a });
  const rock = (x, y, r = 13, f = 0) => ({ x, y, r, kind: 'rock', feel: 'firm', f });
  // a stegosaurus tail swinging from its hip at (x, y), its spiky tip the heavy end
  const tail = (x, y, len, o = {}) => ({ type: 'pendulum', kind: 'tail', x, y, len, rod: 8, bob: 13, amp: o.amp || 0.6, base: o.base != null ? o.base : PI, period: o.period || 3.6, phase: o.phase || 0, e: 0.5, bobE: 0.8 });
  // a sunken dig pit: it pulls a passing ball down towards its middle
  const pit = (x, y, r = 80, g = 120) => ({ x, y, r, g, pit: true });

  // ---- the look (all drawn here, flat fills and one brown outline) ----
  const OUT = '#7a4e32', TAU = PI * 2;
  const circ = (ctx, x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); };
  const C = { bone: '#f6ead2', bone2: '#e0cfb2', bone3: '#fffaf0', stone: '#efe2c8', stone2: '#e4d3b3', sand: '#e9cf9f', sand2: '#d9b983', sand3: '#f3e1bd',
    velvet: '#c8506a', velvet2: '#e07a90', brass: '#f5c84c', brass2: '#d9a845', glass: '#d6eef0', glass2: '#bfe0e4', wood: '#b77a4a', wood2: '#d29a66', wood3: '#93603a',
    khaki: '#e3cf9a', plum: '#8f7aa8', plum2: '#b3a1c8', teal: '#5fb3a6', cream: '#fff8e8', shell: '#ecd6a8', shell2: '#d8b97e', shell3: '#c9a26a', rock: '#c9b79a', rock2: '#b3a083' };

  // a cartoon bone from -L/2 to L/2 along x, w thick, knobs at each end
  function boneArt(ctx, L, w, px, col = C.bone) {
    const k = w * 0.62, e = L / 2;
    ctx.beginPath(); ctx.roundRect(-e, -w / 2, L, w, w / 2);
    for (const [x, y] of [[-e, -k], [-e, k], [e, -k], [e, k]]) { ctx.moveTo(x + k, y); ctx.arc(x, y, k, 0, TAU); }
    ctx.lineWidth = px(2.4) * 2; ctx.strokeStyle = OUT; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.fillStyle = col; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-e * 0.55, -w * 0.16); ctx.lineTo(e * 0.45, -w * 0.16); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.bone3; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-e * 0.4, w * 0.2); ctx.lineTo(e * 0.55, w * 0.2); ctx.lineWidth = px(1.4); ctx.strokeStyle = C.bone2; ctx.stroke();
  }
  // a little ammonite: a ribbed coil (r its radius)
  function ammo(ctx, x, y, r, px, col = C.shell) {
    circ(ctx, x, y, r); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; ctx.moveTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); ctx.lineTo(x + Math.cos(a + 0.18) * r * 0.9, y + Math.sin(a + 0.18) * r * 0.9); }
    ctx.lineWidth = px(1.1); ctx.strokeStyle = C.shell3; ctx.stroke();
    ctx.beginPath(); for (let k = 0; k <= 40; k++) { const t = k / 40, a = t * TAU * 1.5, rr = r * (0.1 + 0.42 * t); k ? ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr) : ctx.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    ctx.lineWidth = px(1.4); ctx.strokeStyle = '#a47546'; ctx.stroke();
  }
  // a trilobite seen from above (about 2r long)
  function trilo(ctx, x, y, r, px) {
    ctx.save(); ctx.translate(x, y);
    ctx.beginPath(); ctx.ellipse(0, 0, r * 0.72, r, 0, 0, TAU); ctx.fillStyle = '#c9a77c'; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -r * 0.62, r * 0.6, r * 0.36, 0, PI, TAU); ctx.fillStyle = '#b48d62'; ctx.fill(); ctx.stroke();
    ctx.beginPath(); for (let k = -2; k <= 3; k++) { const yy = k * r * 0.2; ctx.moveTo(-r * 0.62, yy); ctx.lineTo(r * 0.62, yy); } ctx.lineWidth = px(1.1); ctx.strokeStyle = '#9a7650'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.3); ctx.lineTo(-r * 0.2, r * 0.8); ctx.moveTo(r * 0.2, -r * 0.3); ctx.lineTo(r * 0.2, r * 0.8); ctx.stroke();
    ctx.restore();
  }
  // a three-toed dinosaur footprint, toes up (s: its size, about 1 = 20 units long)
  function footprint(ctx, x, y, s, fill, a = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = fill;
    ctx.beginPath(); ctx.ellipse(0, 4, 5.4, 6, 0, 0, TAU); ctx.fill();
    for (const [dx, rot] of [[-5.6, -0.42], [0, 0], [5.6, 0.42]]) { ctx.save(); ctx.translate(dx, -4); ctx.rotate(rot); ctx.beginPath(); ctx.ellipse(0, -2.5, 2.3, 5.6, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }
  // a brass stanchion seen from above: a round base and a knob
  function post(ctx, x, y, px) {
    circ(ctx, x, y, 7.5); ctx.fillStyle = C.brass2; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
    circ(ctx, x, y, 4.2); ctx.fillStyle = C.brass; ctx.fill(); ctx.lineWidth = px(1.4); ctx.stroke();
    circ(ctx, x - 1.4, y - 1.4, 1.3); ctx.fillStyle = C.cream; ctx.fill();
  }
  // a velvet rope from A to B, sagging a little to one side (sag: units of sag, sideways)
  function velvet(ctx, ax, ay, bx, by, sag, px) {
    const mx = (ax + bx) / 2, my = (ay + by) / 2, L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L, ny = (bx - ax) / L;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(mx + nx * sag, my + ny * sag, bx, by); ctx.lineCap = 'round';
    ctx.lineWidth = 7 + px(4); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 7; ctx.strokeStyle = C.velvet; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ax + (bx - ax) * 0.15, ay + (by - ay) * 0.15); ctx.quadraticCurveTo(mx + nx * (sag - 1.5), my + ny * (sag - 1.5), ax + (bx - ax) * 0.85, ay + (by - ay) * 0.85);
    ctx.lineWidth = 2; ctx.strokeStyle = C.velvet2; ctx.stroke();
  }
  // the gates (velvet ropes) and their posts: hooked across, or unhooked and lying coiled by one post
  function ropesArt(ctx, h, t, px) {
    for (const g of h.gates || []) {
      if (g.kind === 'pane') {   // the glass front: a pane in a thin wooden frame, sliding off to the right when it opens
        const k = g.open ? Math.min(1, (t - (g.openT || 0)) / 0.6) : 0, L = Math.hypot(g.bx - g.ax, g.by - g.ay), ux = (g.bx - g.ax) / L, uy = (g.by - g.ay) / L, sh = L * 0.92 * k;
        ctx.save(); ctx.beginPath(); ctx.rect(Math.min(g.ax, g.bx) - 2, Math.min(g.ay, g.by) - 8, Math.abs(g.bx - g.ax) + 4, Math.abs(g.by - g.ay) + 16); ctx.clip();
        ctx.translate(g.ax + ux * sh, g.ay + uy * sh); ctx.rotate(Math.atan2(uy, ux));
        ctx.beginPath(); ctx.roundRect(0, -4, L, 8, 2); ctx.fillStyle = C.glass; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(L * 0.15, -1); ctx.lineTo(L * 0.3, -1); ctx.moveTo(L * 0.4, -1); ctx.lineTo(L * 0.46, -1); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.cream; ctx.stroke();
        ctx.restore(); continue;
      }
      if (!g.open) {   // hooked across between its two posts, swagging in a deep curve (a rope to drop, not a wall), with tassels
        const Lg = Math.hypot(g.bx - g.ax, g.by - g.ay), sag = Math.min(16, 5 + Lg * 0.05);
        velvet(ctx, g.ax, g.ay, g.bx, g.by, sag, px);
        const mx = (g.ax + g.bx) / 2 - ((g.by - g.ay) / Lg) * sag * 0.5, my = (g.ay + g.by) / 2 + ((g.bx - g.ax) / Lg) * sag * 0.5;
        ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(mx, my + 7); ctx.lineWidth = px(2.4); ctx.strokeStyle = C.brass2; ctx.stroke(); circ(ctx, mx, my + 8, 2.4); ctx.fillStyle = C.brass; ctx.fill();
      }
      else {
        const k = Math.min(1, (t - (g.openT || 0)) / 0.5), L = Math.hypot(g.bx - g.ax, g.by - g.ay), ux = (g.bx - g.ax) / L, uy = (g.by - g.ay) / L;
        // the rope drops and swings back against its post
        const ex = g.ax + ux * L * (1 - k) * 0.9 - uy * 18 * k, ey = g.ay + uy * L * (1 - k) * 0.9 + ux * 18 * k;
        velvet(ctx, g.ax, g.ay, ex, ey, 6 * (1 - k) + 4, px);
      }
      post(ctx, g.ax, g.ay, px); post(ctx, g.bx, g.by, px);
    }
  }
  // the footprint buttons: a round stone plate with a big three-toed print; pressed, it sinks and the print turns teal
  function printsArt(ctx, h, t, px) {
    for (const q of h.buttons || []) {
      const down = q.down, x = q.cx, y = q.cy, r = q.r, sink = down ? Math.min(1, (t - (q.hitT || 0)) / 0.2) : 0;
      circ(ctx, x, y, r); ctx.fillStyle = down ? C.stone2 : '#f3e8d2'; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
      circ(ctx, x, y, r - 4); ctx.lineWidth = px(1.4); ctx.strokeStyle = down ? '#c9b48e' : C.stone2; ctx.stroke();
      footprint(ctx, x, y + 1 + sink, r / 15, down ? C.teal : '#c9a87c');
    }
  }

  const look = {
    // the cup: a brass exhibit ring with four rivets, set in a pale stone plate
    cup: { k: 'cup', hole: 26, draw(ctx, x, y, Cc, T, px) {
      circ(ctx, x, y, Cc + 10); ctx.fillStyle = '#f6ecd8'; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.stone2; ctx.stroke();
      circ(ctx, x, y, Cc + 5); ctx.lineWidth = 6 + px(4); ctx.strokeStyle = OUT; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = C.brass; ctx.stroke();
      for (let k = 0; k < 4; k++) { const a = PI / 4 + (k * PI) / 2; circ(ctx, x + Math.cos(a) * (Cc + 5), y + Math.sin(a) * (Cc + 5), 1.4); ctx.fillStyle = C.brass2; ctx.fill(); }
    } },
    bumpers: {
      bone: { k: null, d: 30, draw(ctx, c, r, T, px) { ctx.save(); ctx.rotate(c.a || 0); boneArt(ctx, r * 3.4, r * 1.1, px); ctx.restore(); } },
      knuckle: { k: null, d: 22, draw(ctx, c, r, T, px) {   // a bone stanchion: an upright bone seen from above, its knobbly end on a brass foot
        circ(ctx, 0, 0, r + 2); ctx.fillStyle = C.brass2; ctx.fill(); ctx.lineWidth = px(2); ctx.strokeStyle = OUT; ctx.stroke();
        for (const [dx, dy] of [[-0.32, -0.3], [0.32, -0.3], [0, 0.34]]) { circ(ctx, dx * r, dy * r, r * 0.52); ctx.fillStyle = C.bone; ctx.fill(); ctx.lineWidth = px(1.8); ctx.stroke(); }
        circ(ctx, 0, 0, r * 0.4); ctx.fillStyle = C.bone; ctx.fill();
        circ(ctx, -r * 0.4, -r * 0.42, r * 0.16); ctx.fillStyle = C.bone3; ctx.fill();
      } },
      vert: { k: null, d: 34, draw(ctx, c, r, T, px) {   // a vertebra seen from above: a round body, two long side wings that curve back, a tall spine
        ctx.lineWidth = px(2); ctx.strokeStyle = OUT;
        for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * r * 0.6, -r * 0.4); ctx.quadraticCurveTo(sd * r * 1.5, -r * 0.7, sd * r * 1.9, -r * 0.1); ctx.quadraticCurveTo(sd * r * 1.5, r * 0.1, sd * r * 0.6, r * 0.4); ctx.closePath(); ctx.fillStyle = C.bone2; ctx.fill(); ctx.stroke(); }
        ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.6); ctx.lineTo(0, -r * 1.7); ctx.lineTo(r * 0.3, -r * 0.6); ctx.closePath(); ctx.fillStyle = C.bone2; ctx.fill(); ctx.stroke();
        circ(ctx, 0, 0, r); ctx.fillStyle = C.bone; ctx.fill(); ctx.stroke();
        circ(ctx, 0, 0, r * 0.45); ctx.fillStyle = C.bone2; ctx.fill(); circ(ctx, -r * 0.35, -r * 0.4, r * 0.18); ctx.fillStyle = C.bone3; ctx.fill();
      } },
      hip: { k: null, d: 40, draw(ctx, c, r, T, px) {   // a pelvis seen from above: two wide wing blades, a bowl between, two round sockets
        ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT;
        ctx.beginPath(); ctx.moveTo(0, -r * 0.55); ctx.quadraticCurveTo(r * 0.9, -r * 1.25, r * 1.55, -r * 0.55); ctx.quadraticCurveTo(r * 1.7, r * 0.2, r * 0.9, r * 0.55); ctx.quadraticCurveTo(r * 0.4, r * 1.05, 0, r * 0.7);
        ctx.quadraticCurveTo(-r * 0.4, r * 1.05, -r * 0.9, r * 0.55); ctx.quadraticCurveTo(-r * 1.7, r * 0.2, -r * 1.55, -r * 0.55); ctx.quadraticCurveTo(-r * 0.9, -r * 1.25, 0, -r * 0.55); ctx.closePath();
        ctx.fillStyle = C.bone; ctx.fill(); ctx.stroke();
        for (const sd of [-1, 1]) {   // the two leg bones' stubs going down from the sockets
          ctx.beginPath(); ctx.roundRect(sd * r * 0.95 - r * 0.2, r * 0.3, r * 0.4, r * 0.95, r * 0.2); ctx.fillStyle = C.bone2; ctx.fill(); ctx.lineWidth = px(1.8); ctx.stroke();
          circ(ctx, sd * r * 0.95, r * 0.1, r * 0.16); ctx.fillStyle = C.bone2; ctx.fill(); ctx.lineWidth = px(1.4); ctx.stroke();
        }
        for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.roundRect(-r * 0.22, -r * 0.5 - (k + 1) * r * 0.42, r * 0.44, r * 0.36, r * 0.12); ctx.fillStyle = C.bone; ctx.fill(); ctx.lineWidth = px(1.8); ctx.stroke(); }   // the tail of the spine
        ctx.beginPath(); ctx.moveTo(-r * 1.2, -r * 0.5); ctx.quadraticCurveTo(-r * 0.8, -r * 0.9, -r * 0.35, -r * 0.6); ctx.lineWidth = px(1.4); ctx.strokeStyle = C.bone3; ctx.stroke();
      } },
      trowel: { k: null, d: 30, draw(ctx, c, r, T, px) {   // a big digging trowel left in the pit, and a brush beside it
        ctx.save(); ctx.rotate(c.a || 0);
        ctx.beginPath(); ctx.moveTo(-r * 1.2, 0); ctx.lineTo(-r * 0.1, -r * 0.75); ctx.lineTo(r * 0.35, 0); ctx.lineTo(-r * 0.1, r * 0.75); ctx.closePath(); ctx.fillStyle = '#c9cfd6'; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.lineTo(r * 0.1, 0); ctx.lineWidth = px(1.4); ctx.strokeStyle = '#eef1f4'; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(r * 0.35, -r * 0.18, r * 1.0, r * 0.36, r * 0.18); ctx.fillStyle = C.wood; ctx.fill(); ctx.lineWidth = px(2); ctx.stroke();
        ctx.restore();
      } },
      rock: { k: null, d: 28, draw(ctx, c, r, T, px) {   // a lump of rock with a fossil showing
        ctx.beginPath(); for (let i = 0; i <= 10; i++) { const a = (i / 10) * TAU, k = r * (0.93 + 0.08 * Math.sin(i * 2.3 + c.x)); i ? ctx.lineTo(Math.cos(a) * k, Math.sin(a) * k) : ctx.moveTo(Math.cos(a) * k, Math.sin(a) * k); }
        ctx.closePath(); ctx.fillStyle = C.rock; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        if (c.f) trilo(ctx, 0, 0, r * 0.5, px); else ammo(ctx, 0, 0, r * 0.52, px);
      } },
    },
    movers: {
      // the stegosaurus tail: a tapering tail with two rows of plates, and the four spikes at its tip (the bob)
      tail: { draw(ctx, m, p, T, px) {   // a fossil tail: a chain of bone vertebrae getting smaller, bone plates, bone spikes
        const L = m.len, n = 9;
        for (const k of [0.22, 0.42, 0.62]) for (const sd of [-1, 1]) {   // the plates along it
          const x = L * k, w = 8 * (1 - k * 0.5);
          ctx.beginPath(); ctx.moveTo(x - w, sd * 5); ctx.lineTo(x, sd * (13 + 7 * (1 - k))); ctx.lineTo(x + w, sd * 5); ctx.closePath(); ctx.fillStyle = C.bone2; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke();
        }
        for (const [dx, a] of [[-6, -2.2], [-6, 2.2], [4, -1.9], [4, 1.9]]) {   // the spikes
          ctx.save(); ctx.translate(L + dx, 0); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-4, 0); ctx.lineTo(0, -17); ctx.lineTo(4, 0); ctx.closePath();
          ctx.fillStyle = C.bone; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore();
        }
        for (let k = n - 1; k >= 0; k--) {   // the vertebrae, from the tip back to the hip
          const x = (L * (k + 0.5)) / n, w = 7.5 - k * 0.4;
          ctx.beginPath(); ctx.roundRect(x - L / n / 2 + 1, -w, L / n - 2, w * 2, 3); ctx.fillStyle = C.bone; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(x - 2, -w + 2.5); ctx.lineTo(x + 2, -w + 2.5); ctx.lineWidth = px(1.2); ctx.strokeStyle = C.bone3; ctx.stroke();
        }
        circ(ctx, L, 0, 8); ctx.fillStyle = C.bone; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        circ(ctx, L - 2, -2, 3); ctx.fillStyle = C.bone3; ctx.fill();
        circ(ctx, 0, 0, 12); ctx.fillStyle = C.stone2; ctx.fill(); ctx.lineWidth = px(2.2); ctx.stroke();   // the hip bolt in the wall
        circ(ctx, 0, 0, 5); ctx.fillStyle = C.brass; ctx.fill(); ctx.lineWidth = px(1.6); ctx.stroke();
      } },
    },
    static(ctx, h, px) {
      const d = h.decor || {};
      for (const s of h.slow || []) if (s.pit) {   // the dig pit: dug-out sand in rings going down, a string grid, a brush and a trowel
        circ(ctx, s.x, s.y, s.r + 4); ctx.fillStyle = C.sand2; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        for (const [k, col] of [[0.82, C.sand], [0.56, '#e1c391'], [0.3, C.sand2]]) { circ(ctx, s.x, s.y, s.r * k); ctx.fillStyle = col; ctx.fill(); }
        ctx.save(); circ(ctx, s.x, s.y, s.r + 2); ctx.clip();
        ctx.beginPath(); for (const o of [-0.5, 0, 0.5]) { ctx.moveTo(s.x + o * s.r, s.y - s.r); ctx.lineTo(s.x + o * s.r, s.y + s.r); ctx.moveTo(s.x - s.r, s.y + o * s.r); ctx.lineTo(s.x + s.r, s.y + o * s.r); }
        ctx.lineWidth = px(1.2); ctx.strokeStyle = 'rgba(255,248,232,.75)'; ctx.stroke(); ctx.restore();
        for (const a of [0, PI / 2, PI, PI * 1.5]) { const x = s.x + Math.cos(a + PI / 4) * (s.r + 4), y = s.y + Math.sin(a + PI / 4) * (s.r + 4); circ(ctx, x, y, 3.2); ctx.fillStyle = C.wood; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke(); }
      }
      if (d.coil) {   // the giant ammonite: a cream shell under its coil wall, its chamber lines curving out, a ridged lip at the mouth
        const [x, y, R] = d.coil;
        circ(ctx, x, y, R + 4); ctx.fillStyle = '#f4e4c2'; ctx.fill(); ctx.lineWidth = px(2.2); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); for (let k = 0; k < 22; k++) { const a = (k / 22) * TAU; for (let q = 0; q <= 6; q++) { const rr = R * (0.36 + (0.62 * q) / 6), aa = a + 0.12 * Math.sin(q * 1.4); q ? ctx.lineTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr) : ctx.moveTo(x + Math.cos(aa) * rr, y + Math.sin(aa) * rr); } }
        ctx.lineWidth = px(1.4); ctx.strokeStyle = '#e3cc9c'; ctx.stroke();
        circ(ctx, x, y, R * 0.36); ctx.fillStyle = '#ead5a8'; ctx.fill();
      }
      for (const q of h.slow || []) if (q.septum) {   // a chamber wall inside the shell: a low ridge the ball has to roll over
        ctx.beginPath(); ctx.roundRect(q.x - 2, q.y + 1, q.w + 4, q.h - 2, 5); ctx.fillStyle = '#e3cc9c'; ctx.fill(); ctx.lineWidth = px(1.8); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(q.x + 3, q.y + 4); ctx.lineTo(q.x + q.w - 3, q.y + 4); ctx.lineWidth = px(1.6); ctx.strokeStyle = C.cream; ctx.stroke();
      }
      if (d.neck) {   // the brachiosaurus's neck: its backbone inlaid down the middle of the lane, a skull round the cup
        const P = d.neck;
        for (let i = 0; i < P.length - 1; i++) {
          const [ax, ay] = P[i], [bx, by] = P[i + 1], L = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.round(L / 22)), a = Math.atan2(by - ay, bx - ax);
          for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; ctx.save(); ctx.translate(ax + (bx - ax) * t, ay + (by - ay) * t); ctx.rotate(a); ctx.beginPath(); ctx.roundRect(-7, -6, 14, 12, 4); ctx.fillStyle = '#e8dbc0'; ctx.fill(); ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(-13, -8); ctx.moveTo(-9, 0); ctx.lineTo(-13, 8); ctx.lineWidth = px(2); ctx.strokeStyle = '#e8dbc0'; ctx.stroke(); ctx.restore(); }
        }
      }
      if (d.skull) {   // the brachiosaurus skull inlaid in the floor round the cup: its domed brow, a big eye socket,
        // the nostril on top of the dome, the long snout and a jaw line with peg teeth (a: the way the snout points)
        const [x, y, a] = d.skull; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
        ctx.beginPath(); ctx.moveTo(-34, 8); ctx.quadraticCurveTo(-40, -22, -12, -30); ctx.quadraticCurveTo(6, -34, 14, -18); ctx.quadraticCurveTo(40, -16, 46, 2); ctx.quadraticCurveTo(46, 18, 26, 22); ctx.lineTo(-22, 26); ctx.quadraticCurveTo(-34, 24, -34, 8); ctx.closePath();
        ctx.fillStyle = '#f3e7cc'; ctx.fill(); ctx.lineWidth = px(2.4); ctx.strokeStyle = '#cdb68d'; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(-18, -10, 9, 8, 0, 0, TAU); ctx.fillStyle = '#d9c39b'; ctx.fill();
        ctx.beginPath(); ctx.ellipse(2, -26, 6, 3.5, 0.2, 0, TAU); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-28, 14); ctx.quadraticCurveTo(6, 18, 40, 8); ctx.lineWidth = px(2); ctx.stroke();
        ctx.beginPath(); for (let k = 0; k < 6; k++) { const tx = 4 + k * 6, ty = 14 - k * 0.9; ctx.moveTo(tx, ty - 3); ctx.lineTo(tx, ty + 3); } ctx.lineWidth = px(1.6); ctx.stroke();
        ctx.restore();
      }
      if (d.inlay) {   // a floor inlay round the cup: a darker stone ring with an ammonite and a fern
        const [x, y, r] = d.inlay; circ(ctx, x, y, r); ctx.lineWidth = px(3); ctx.strokeStyle = C.stone2; ctx.stroke();
        circ(ctx, x, y, r - 7); ctx.lineWidth = px(1.4); ctx.stroke();
      }
      for (const [x, y, a, s] of d.prints || []) footprint(ctx, x, y, s || 0.8, '#e0caa0', a);   // a trail of faint footprints in the floor
      if (d.label) {   // a little brass label by an exhibit
        const [x, y] = d.label; ctx.beginPath(); ctx.roundRect(x - 16, y - 6, 32, 12, 3); ctx.fillStyle = C.brass; ctx.fill(); ctx.lineWidth = px(1.6); ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x - 10, y - 1); ctx.lineTo(x + 10, y - 1); ctx.moveTo(x - 10, y + 2.5); ctx.lineTo(x + 4, y + 2.5); ctx.lineWidth = px(1); ctx.strokeStyle = C.wood3; ctx.stroke();
      }
    },
    live(ctx, S, px) { printsArt(ctx, S.h, S.t, px); },
    over(ctx, S, px) {
      ropesArt(ctx, S.h, S.t, px);
      const rx = S.h.decor && S.h.decor.rex;   // the big T. rex standing on its plinth at the back of the hall
      if (rx && SKEL && SKEL.complete && SKEL.naturalWidth) { const w = rx[2], hh = w * (130 / 240); ctx.drawImage(SKEL, rx[0] - w / 2, rx[1] - hh * (126 / 130), w, hh); }
    },
  };
  look.boneArt = boneArt; look.ammo = ammo; look.trilo = trilo; look.footprint = footprint; look.post = post; look.velvet = velvet;
  if (window.KIT_ART && KIT_ART.addWorld) KIT_ART.addWorld('fossil', {
    flag: '#5fb3a6', floor: '#efe2c8', floor2: '#f6ecd8', plank: '#e4d3b3', rail: '#c9a879', railHi: '#e4c99c', railLo: '#a8865a', bolt: '#f5c84c',
    block: '#a8865a', blockTop: '#c9a879', slope: '#e4d3b3', chevron: '#c9b48e', slow: '#d9b983', brass: '#f5c84c', brassIn: '#fff1c9',
    confetti: ['#f5c84c', '#5fb3a6', '#c8506a', '#fff8e8', '#b3a1c8'], floorStyle: 'paper',
  }, look);

  // ---- sounds: the hush of the empty hall, a far-off clock and soft footsteps; a little march for the win ----
  if (window.SND && SND.EXTRA) {
    SND.EXTRA.amb.fossil = { k: 1, play(v, LN, LI) {
      v.noise({ filter: 'lowpass', f: 320, dur: 2.2, vol: 0.012, attack: 1 });
      [0, 0.5].forEach((t) => v.tone({ at: 0.6 + t, f: 140, to: 110, dur: 0.06, vol: 0.016, type: 'triangle', lp: 600 }));
      v.bell({ at: 1.6, f: LN.G5, vol: 0.008, parts: LI.glock, len: 0.5, wet: 0.7 });
    } };
    SND.EXTRA.tune.fossil = (LN, LI) => ({ inst: 'glock', notes: [[LN.C5, 0], [LN.E5, 0.2], [LN.G5, 0.4], [LN.C6, 0.6], [LN.B5, 0.9], [LN.G5, 1.05], [LN.A5, 1.2], [LN.F5, 1.4], [LN.E5, 1.55], [LN.D5, 1.7], [LN.G5, 1.9], [LN.C6, 2.2]],
      chords: [[0, [LN.C4, LN.G4]], [0.9, [LN.G3, LN.D4]], [1.4, [LN.F3, LN.C4]], [2.2, [LN.C4, LN.E4, LN.G4]]],
      extra: (v) => { v.tone({ at: 2.4, f: 150, to: 70, dur: 0.6, vol: 0.05, type: 'sawtooth', lp: 500 }); } });   // and a friendly little roar
  }

  // ---- the world win: the big T. rex goes up. Nine bones land on the plinth one by one, each with its brass score
  // plaque, and the skeleton fills in from tail to head; then it does a happy stomp, ammonites and stars fly. ----
  const SKEL = typeof Image !== 'undefined' ? new Image() : null; if (SKEL) SKEL.src = 'img/fossil/fossil-skel-trex.svg';   // (the bench's workers have no Image)
  function win() {
    const ease = (x) => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3);
    const B0 = 1.0, GAP = 0.42, LINE = B0 + 9 * GAP + 0.35, FAN = LINE + 0.4, END = FAN + 3.6;
    return {
      END, FAN,
      cues: [
        ...Array.from({ length: 9 }, (_, i) => ['b' + i, B0 + i * GAP + 0.3, () => { window.SND.hit('knock', 360); window.SND.buzz(i === 8 ? 'medium' : 'light'); }]),
        ['stomp', LINE + 0.2, () => { window.SND.hit('thup', 500); window.SND.buzz('medium'); }],
        ['stomp2', LINE + 0.8, () => { window.SND.hit('thup', 500); window.SND.buzz('medium'); }],
      ],
      draw(ctx, Wd, H, t, st) {
        const s = Math.min(Wd / 360, 1.5), cx = Wd / 2;
        // the gallery: the plum wall, a stone floor with its skirting
        const fy = H * 0.7;
        ctx.fillStyle = '#efe2c8'; ctx.fillRect(0, fy, Wd, H - fy);
        ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(Wd, fy); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); for (let x = -20 + (Wd % 60) / 2; x < Wd; x += 60) { ctx.moveTo(x, fy); ctx.lineTo(x - 40, H); } ctx.lineWidth = 1.6; ctx.strokeStyle = '#e4d3b3'; ctx.stroke();
        for (const sd of [-1, 1]) {   // a gallery banner hanging either side: teal or red cloth with a cream ammonite, on a brass rod
          const bx = cx + sd * Math.min(Wd * 0.33, 150 * s), bw = 46 * s, bh = 92 * s, by = H * 0.06;
          ctx.beginPath(); ctx.moveTo(bx - bw * 0.4, 0); ctx.lineTo(bx - bw * 0.4, by); ctx.moveTo(bx + bw * 0.4, 0); ctx.lineTo(bx + bw * 0.4, by); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(bx - bw / 2, by); ctx.lineTo(bx + bw / 2, by); ctx.lineTo(bx + bw / 2, by + bh); ctx.lineTo(bx, by + bh - 12 * s); ctx.lineTo(bx - bw / 2, by + bh); ctx.closePath();
          ctx.fillStyle = sd < 0 ? C.teal : C.velvet; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
          ammo(ctx, bx, by + bh * 0.42, 13 * s, (n) => n, C.cream);
          ctx.beginPath(); ctx.roundRect(bx - bw / 2 - 5 * s, by - 3 * s, bw + 10 * s, 6 * s, 3); ctx.fillStyle = C.brass; ctx.fill(); ctx.lineWidth = 2; ctx.stroke();
        }
        st.sign(cx, H * 0.03 + (1 - ease(t / 0.9)) * -H * 0.4, Math.min(110, Wd * 0.28));
        // in front: a trail of footprints across the floor, a velvet rope on brass posts, a potted fern at each side
        for (let k = 0; k < 6; k++) footprint(ctx, Wd * (0.12 + k * 0.155), fy + (H - fy) * (0.78 - (k % 2) * 0.08), 0.9 * s, 'rgba(201,168,124,.55)', 1.5);
        const ry = fy + (H - fy) * 0.4, sc = (n) => n;
        for (let k = 0; k < 3; k++) { const ax = Wd * (0.12 + k * 0.38), bx = Wd * (0.12 + (k + 1) * 0.38); if (k < 2) velvet(ctx, ax, ry - 30 * s, bx, ry - 30 * s, -12 * s, sc); }
        for (let k = 0; k < 3; k++) { const x = Wd * (0.12 + k * 0.38); ctx.beginPath(); ctx.roundRect(x - 3 * s, ry - 34 * s, 6 * s, 34 * s, 2); ctx.fillStyle = C.brass2; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); circ(ctx, x, ry - 36 * s, 6 * s); ctx.fillStyle = C.brass; ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(x, ry, 12 * s, 4 * s, 0, 0, TAU); ctx.fillStyle = C.brass2; ctx.fill(); ctx.stroke(); }
        for (const [kx, k] of [[0.06, 1], [0.94, -1]]) {
          const X = Wd * kx, Y = H - 18 * s; ctx.save(); ctx.translate(X, Y); ctx.scale(s * 1.4, s * 1.4);
          for (const [a, L] of [[-1.1, 18], [-0.5, 22], [0, 24], [0.5, 22], [1.1, 18]]) { const ex = Math.sin(a) * L, ey = -26 - Math.cos(a) * L; ctx.beginPath(); ctx.moveTo(0, -26); ctx.quadraticCurveTo(ex * 0.4, ey + 4, ex, ey); ctx.lineWidth = 2.4; ctx.strokeStyle = '#5fa252'; ctx.stroke(); for (let q = 0.3; q < 1; q += 0.18) { ctx.beginPath(); ctx.ellipse(ex * q, -26 + (ey + 26) * q, 3.4, 1.6, a + 1.2, 0, TAU); ctx.fillStyle = '#7cbf6a'; ctx.fill(); } }
          ctx.beginPath(); ctx.moveTo(-9, -26); ctx.lineTo(9, -26); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fillStyle = '#c9785a'; ctx.fill(); ctx.lineWidth = 2 / s; ctx.strokeStyle = OUT; ctx.stroke(); ctx.restore();
        }
        // the plinth
        const pw = Math.min(Wd * 0.94, 350 * s), ph = 30 * s, px0 = cx - pw / 2, py = fy - 10 * s;
        ctx.beginPath(); ctx.roundRect(px0, py - ph, pw, ph + 14 * s, 6); ctx.fillStyle = '#d9c7a4'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = OUT; ctx.stroke();
        ctx.beginPath(); ctx.roundRect(px0 - 8 * s, py - ph - 8 * s, pw + 16 * s, 10 * s, 4); ctx.fillStyle = '#e8dcc2'; ctx.fill(); ctx.stroke();
        // the skeleton fills in from its tail (left) to its head as the bones arrive
        const sw = Math.min(Wd * 0.84, 320 * s), sh = sw * (130 / 240), sx = cx - sw / 2, sy = py - ph - 8 * s - sh * (126 / 130);
        const got = Math.max(0, Math.min(9, (t - B0) / GAP));
        const stomp = t > LINE ? Math.abs(Math.sin(Math.min(1, (t - LINE) / 1.2) * PI * 2)) * 10 * s : 0;
        if (SKEL && SKEL.complete && SKEL.naturalWidth) {
          ctx.save(); ctx.beginPath(); ctx.rect(sx - 20, 0, (sw + 40) * (got / 9), H); ctx.clip(); ctx.drawImage(SKEL, sx, sy - stomp, sw, sh); ctx.restore();
        }
        // nine bones fly in to the plinth, each leaving its brass plaque with the score
        const gap = pw / 9;
        for (let i = 0; i < 9; i++) {
          const t0 = B0 + i * GAP, p = (t - t0) / 0.32; if (p <= 0) continue;
          const x = px0 + gap * (i + 0.5), y = py - ph / 2 + 2 * s;
          if (p < 1) { const q = ease(p), bx = x + (i % 2 ? 1 : -1) * (1 - q) * Wd * 0.5, by = y - (1 - q) * H * 0.3; ctx.save(); ctx.translate(bx, by); ctx.rotate((1 - q) * 3); boneArt(ctx, 28 * s, 9 * s, (n) => n); ctx.restore(); continue; }
          const pq = p - 1; if (pq < 0.8 && !st.reduced) { const k = pq / 0.8; for (const dd of [-1, 1]) { circ(ctx, x + dd * (8 + 16 * k) * s, y - 6 * k * s, (4 + 3 * k) * s * (1 - k * 0.6)); ctx.fillStyle = `rgba(255,248,232,${0.85 * (1 - k)})`; ctx.fill(); } }
          st.token(x, y, i, Math.min(gap * 0.42, 17 * s));
        }
        // a little brass label under it all
        ctx.beginPath(); ctx.roundRect(cx - 46 * s, py + 12 * s, 92 * s, 18 * s, 4); ctx.fillStyle = C.brass; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke();
        footprint(ctx, cx, py + 21 * s, 0.55 * s, C.wood3);
        // ammonites and bones tumbling down after the stomp
        if (t > FAN && !st.reduced) for (let k = 0; k < 10; k++) {
          const q = (t - FAN - k * 0.12) / 2.4; if (q <= 0 || q > 1) continue;
          const x = Wd * ((k * 0.137 + 0.06) % 1), y = -30 + q * (fy + 20);
          ctx.save(); ctx.translate(x, y); ctx.rotate(q * 6 + k);
          if (k % 2) ammo(ctx, 0, 0, 10 * s, (n) => n); else boneArt(ctx, 22 * s, 7 * s, (n) => n);
          ctx.restore();
        }
      },
    };
  }

  W.fossil = {
    id: 'fossil', order: 20, name: 'Fossil Hall', mapName: 'Fossil Hall', tag: 'velvet ropes and dinosaur bones', caddie: 'camel', caddieLook: 'explorer', sign: 'fossil',
    header: 'img/fossil/fossil-header.svg',
    wall: { color: '#8f7aa8', deep: '#7a6693', img: 'img/fossil/fossil-wall.svg' },
    hello: 'Welcome to Fossil Hall! The museum is closed, so the dinosaurs are all ours. Camel will hold the flag.',
    ace: 'A hole in one! Dino-mite!', finish: 'Finish Fossil Hall', sinkVoice: 'clink', rail: 'stone',
    dropLines: ['Oops! Here it is again.'],
    confetti: ['star', 'dot', 'star', 'dot'],
    sounds: { rope: 'thup', pane: 'clink', button: 'clink', bone: 'knock', knuckle: 'knock', rock: 'knock', vert: 'knock', hip: 'knock', trowel: 'clink', hand: 'thup', bob: 'thup' },
    boardSound: 'knock', amb: 'fossil',
    win,
    holes: [
      // a velvet rope round the cup; the footprint on the floor drops it, so the hole in one rolls over the print first
      { name: 'Velvet Rope', par: 2, tee: [120, 530], cup: [180, 150], cadAt: [334, 160],
        tip: 'Roll over the dinosaur footprint and the velvet rope drops. Then the cup is open!',
        course: [[64, 64], [296, 64], [296, 576], [64, 576], [64, 440], [40, 440], [40, 380], [64, 380]],
        blocks: [rail(116, 104, 124, 200), rail(236, 104, 244, 200), rail(116, 96, 244, 104), rect(64, 300, 150, 350)],
        gates: [rope(120, 196, 240, 196)],
        buttons: [print(150, 420, [0])],
        decor: { ropes: [[116, 104, 124, 200], [236, 104, 244, 200], [116, 96, 244, 104]], prints: [[52, 430, -0.3, 0.7], [54, 394, -0.1, 0.7], [140, 486, -0.3], [124, 512, -0.4]], exhibits: [[64, 300, 150, 350, 'stego']] } },

      // glass display cases set at angles down the hall: their glass faces are mirrors to bank round to the cup
      { name: 'Display Cases', par: 2, tee: [180, 540], cup: [180, 126], cadAt: [334, 136],
        tip: 'The glass cases are set at angles. Bank off their faces to find a way round to the cup!',
        course: [[60, 100], [100, 60], [260, 60], [300, 100], [300, 580], [60, 580]],
        blocks: [caseAt(150, 200, 96, 32, 0), caseAt(130, 318, 84, 32, 0.55), caseAt(230, 318, 84, 32, -0.55), caseAt(180, 430, 64, 32, 0)],
        decor: { cases: [[150, 200, 96, 32, 0, 0], [130, 318, 84, 32, 0.55, 1], [230, 318, 84, 32, -0.55, 2], [180, 430, 64, 32, 0, 3]] } },

      // a giant ammonite shell: in at its mouth and ride its curl, round and round, down into the dip in its middle
      { name: 'Ammonite', par: 3, tee: [88, 556], cup: [180, 300], cadAt: [334, 300],
        tip: 'A giant ammonite! Putt into its mouth hard enough to ride the curl over the chamber wall and round to the middle.',
        course: rect(56, 72, 304, 584),
        blocks: [spiral(180, 300, 120, 52, 1.2, 9, PI)],
        wells: [{ x: 180, y: 300, r: 56, g: 200 }],
        slow: [{ x: 226, y: 294, w: 40, h: 12, fric: 900, drag: 3, septum: true }],
        decor: { coil: [180, 300, 120] } },

      // up the brachiosaurus's long neck to the skull at its head: two banks and a kick off a vertebra
      { name: 'Long Neck', par: 3, tee: [180, 540], cup: [204, 104], cadAt: [282, 92],
        tip: 'Up the long neck to the head: two banks, and a kick off the big vertebra at the last bend!',
        bumpers: [vert(120, 282, 12)],
        course: lane([[180, 572], [180, 470], [250, 390], [120, 270], [204, 104]], 80),
        decor: { neck: [[180, 572], [180, 470], [250, 390], [120, 270], [204, 104]], skull: [204, 104, -1.1] } },

      // a rib cage: the cup is inside, between the ribs; find the angle that slips between two of them
      { name: 'Rib Cage', par: 3, tee: [240, 540], cup: [138, 262], cadAt: [26, 270],
        tip: 'The cup is inside the rib cage. Find the angle that slips between two ribs!',
        course: rect(60, 60, 300, 580),
        blocks: [rect(175, 118, 185, 400)].concat(ribs(180, 150, 6, 44)),
        bumpers: [hip(220, 470, 14)],
        decor: { spine: [175, 118, 185, 400], ribs: ribLines(180, 150, 6, 44) } },

      // a sunken dig pit with a trowel left in it: skim its slope and it slings you round to the cup; go wide for a sure par
      { name: 'Dig Pit', par: 3, tee: [180, 540], cup: [180, 150], cadAt: [334, 160],
        tip: 'Skim the dig pit\'s slope and it slings you round to the cup. Go wide round it for a safe two!',
        course: rect(60, 60, 300, 580),
        wells: [{ x: 180, y: 330, r: 84, g: 130 }],
        slow: [{ x: 180, y: 330, r: 84, pit: true, fric: 160, drag: 0.9 }],
        bumpers: [trowel(180, 330, 0.5, 14), rock(96, 200, 13, 1), rock(266, 470, 12, 0)],
        decor: { inlay: [180, 150, 30] } },

      // the cup is in a glass case behind a rope: one footprint drops the rope, the other slides the case's glass front open
      { name: 'Rope and Glass', par: 3, tee: [120, 540], cup: [180, 130], cadAt: [334, 140],
        tip: 'The cup is in a glass case! One footprint drops the rope, the other slides the glass open.',
        course: rect(60, 60, 300, 580),
        blocks: [rail(130, 86, 138, 186), rail(222, 86, 230, 186), rail(130, 80, 230, 86)],
        gates: [rope(60, 300, 300, 300), pane(138, 184, 222, 184)],
        buttons: [print(196, 430, [0], 28), print(92, 240, [1], 24)],
        decor: { prints: [[150, 500, 0.4, 0.9], [168, 470, 0.4, 0.9], [92, 380, 0, 0.9], [84, 340, 0, 0.9], [258, 520, 0.3, 0.7], [276, 490, 0.3, 0.7]], panes: [[130, 86, 138, 186], [222, 86, 230, 186], [130, 80, 230, 86]] } },

      // a stegosaurus tail swings across the hall from its hip on the wall: time it, or let its spikes bat you on
      { name: 'Tail Swing', par: 3, tee: [180, 544], cup: [110, 150], cadAt: [26, 160],
        tip: 'A rope guards the cup\'s corner, so go round it past the swinging tail. Time it, or let the spikes bat you up!',
        course: rect(60, 60, 300, 580),
        blocks: [rect(200, 420, 300, 474), rail(60, 228, 176, 236)],
        movers: [tail(296, 240, 120, { base: PI, amp: 0.8, period: 3.6 })],
        decor: { exhibits: [[200, 420, 300, 474, 'trike']], ropes: [[60, 228, 176, 236]] } },

      // the finale under the big T. rex on its plinth, roped all round: the only way in is the gap between its two feet
      { name: 'Grand Hall', par: 3, tee: [250, 540], cup: [180, 186], cadAt: [26, 200],
        tip: 'The big T. rex is roped off all round. The only way in is between its feet!',
        course: rect(56, 56, 304, 580),
        blocks: [rect(90, 56, 270, 124), rail(82, 56, 90, 238), rail(270, 56, 278, 238), rail(82, 230, 164, 238), rail(196, 230, 278, 238), rect(56, 380, 136, 430)],
        bumpers: [knuckle(160, 234, 9), knuckle(200, 234, 9)],
        decor: { ropes: [[82, 56, 90, 238], [270, 56, 278, 238], [82, 230, 164, 238], [196, 230, 278, 238]], plinth: [[90, 56, 270, 124]], rex: [180, 126, 232], exhibits: [[56, 380, 136, 430, 'para']] } },
    ],
  };

  // a spiral wall (an ammonite's coil): its outer face starts at radius R0 at screen angle a0 and winds clockwise inward,
  // pitch units per turn, for `turns` turns, th thick. One outline: the outer face out, the inner face back.
  function spiral(cx, cy, R0, pitch, turns, th, a0) {
    const k = pitch / (2 * PI), n = Math.round(turns * 48), out = [], back = [];
    for (let i = 0; i <= n; i++) { const t = (turns * 2 * PI * i) / n, R = R0 - k * t, a = a0 + t; out.push([cx + Math.cos(a) * R, cy + Math.sin(a) * R]); back.push([cx + Math.cos(a) * (R - th), cy + Math.sin(a) * (R - th)]); }
    return out.concat(back.reverse());
  }
  // the rib cage's ribs: n pairs from the spine at (sx, y0), every gap units down, sloping out and down
  function ribLines(sx, y0, n, gap) {
    const out = [];
    for (let i = 0; i < n; i++) { const y = y0 + i * gap, L = 78 - Math.abs(i - 2.2) * 8; out.push([sx - 5, y, sx - 5 - L, y + 34], [sx + 5, y, sx + 5 + L, y + 34]); }
    return out;
  }
  function ribs(sx, y0, n, gap) {
    return ribLines(sx, y0, n, gap).map(([ax, ay, bx, by]) => {
      const L = Math.hypot(bx - ax, by - ay), nx = (-(by - ay) / L) * 4, ny = ((bx - ax) / L) * 4;
      return [[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]];
    });
  }
})();
