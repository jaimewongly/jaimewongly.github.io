/* Circuit Trace: all the art, drawn in code, in Jaime's house style (flat fills, one warm-brown
   outline, dot eyes, pink cheeks). Pads and traces draw on the board canvas;
   the little component friends are inline SVG (48 x 48 box). Every colour lives here, so a new
   look only has to change this file and style.css. */
window.Art = (() => {
  const OUT = '#7a4e32', BLUSH = '#ffb0c0', CREAM = '#fffaf2';
  const GOLD = '#f6c955', COPPER = '#f39a55', LIT = '#fff08a';
  // the board: deep green solder mask, two soft tones, and a faint silkscreen grid
  const PCB = { a: '#2f6f4d', b: '#2c6949', line: '#3f8460', silk: '#f4f0df', mask: '#245a3d' };

  // one colour per pair; it shows only on the drawn trace (the printed net letter is what tells pairs apart)
  const PAIRS = [
    ['Coral', '#ff7b7b'], ['Sky', '#5fa8f2'], ['Lilac', '#b48cf0'], ['Mint', '#5fd0a0'],
    ['Rose', '#ff8fc4'], ['Butter', '#ffdf5e'], ['Teal', '#34bcc2'], ['Plum', '#d064c4'],
    ['Leaf', '#a6d64a'], ['Ink', '#7f8ce6'], ['Peach', '#ffb487'], ['Cocoa', '#c98f62'],
  ];
  const SHAPES = ['heart', 'star', 'diamond', 'dot', 'triangle', 'square', 'plus', 'ring', 'drop', 'flower', 'bar', 'chevron'];

  function mix(a, b, t) {
    const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
  }
  const shade = (c) => mix(c, OUT, 0.3), tint = (c) => mix(c, '#ffffff', 0.42);

  function outlined(g, path, fill, lw) {
    g.lineJoin = 'round'; g.lineCap = 'round';
    g.beginPath(); path(); g.strokeStyle = OUT; g.lineWidth = lw * 2; g.stroke();
    g.fillStyle = fill; g.fill();
  }

  // ---------- small shapes: colour-help marks on the pads, and sparks ----------
  function heart(g, x, y, s, fill) {
    g.beginPath();
    g.moveTo(x, y + s * 0.9);
    g.bezierCurveTo(x - s * 1.3, y + s * 0.1, x - s * 1.0, y - s * 0.9, x, y - s * 0.35);
    g.bezierCurveTo(x + s * 1.0, y - s * 0.9, x + s * 1.3, y + s * 0.1, x, y + s * 0.9);
    g.closePath(); g.fillStyle = fill; g.fill();
  }
  function symbol(g, kind, x, y, s, color) {
    g.fillStyle = color; g.strokeStyle = color; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath();
    switch (kind) {
      case 'heart': heart(g, x, y + s * 0.05, s * 0.95, color); return;
      case 'star': for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? s * 0.48 : s * 1.1; g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.closePath(); g.fill(); return;
      case 'diamond': g.moveTo(x, y - s); g.lineTo(x + s * 0.8, y); g.lineTo(x, y + s); g.lineTo(x - s * 0.8, y); g.closePath(); g.fill(); return;
      case 'dot': g.arc(x, y, s * 0.8, 0, 7); g.fill(); return;
      case 'triangle': g.moveTo(x, y - s); g.lineTo(x + s, y + s * 0.75); g.lineTo(x - s, y + s * 0.75); g.closePath(); g.fill(); return;
      case 'square': g.rect(x - s * 0.72, y - s * 0.72, s * 1.44, s * 1.44); g.fill(); return;
      case 'plus': g.lineWidth = s * 0.6; g.moveTo(x - s * 0.85, y); g.lineTo(x + s * 0.85, y); g.moveTo(x, y - s * 0.85); g.lineTo(x, y + s * 0.85); g.stroke(); return;
      case 'ring': g.lineWidth = s * 0.45; g.arc(x, y, s * 0.68, 0, 7); g.stroke(); return;
      case 'drop': g.moveTo(x, y - s * 1.1); g.quadraticCurveTo(x + s * 0.95, y + s * 0.1, x, y + s * 0.85); g.quadraticCurveTo(x - s * 0.95, y + s * 0.1, x, y - s * 1.1); g.fill(); return;
      case 'flower': for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; g.moveTo(x + Math.cos(a) * s * 0.55 + s * 0.42, y + Math.sin(a) * s * 0.55); g.arc(x + Math.cos(a) * s * 0.55, y + Math.sin(a) * s * 0.55, s * 0.42, 0, 7); } g.fill(); return;
      case 'bar': g.lineWidth = s * 0.7; g.moveTo(x - s * 0.8, y); g.lineTo(x + s * 0.8, y); g.stroke(); return;
      case 'chevron': g.lineWidth = s * 0.5; g.moveTo(x - s * 0.85, y + s * 0.4); g.lineTo(x, y - s * 0.45); g.lineTo(x + s * 0.85, y + s * 0.4); g.stroke(); return;
    }
  }
  // a four-point spark (floats up when a pair joins)
  function spark(g, x, y, s, fill, lw) {
    const p = () => {
      g.moveTo(x, y - s);
      g.quadraticCurveTo(x + s * 0.18, y - s * 0.18, x + s, y);
      g.quadraticCurveTo(x + s * 0.18, y + s * 0.18, x, y + s);
      g.quadraticCurveTo(x - s * 0.18, y + s * 0.18, x - s, y);
      g.quadraticCurveTo(x - s * 0.18, y - s * 0.18, x, y - s);
      g.closePath();
    };
    if (lw) outlined(g, p, fill, lw); else { g.beginPath(); p(); g.fillStyle = fill; g.fill(); }
  }

  /* ---------- a plain gold pad with a drill hole, drawn at (x, y) with radius r (pixels) ----------
     Pairs are told apart by the little silkscreen net letter printed beside each pad (see NETS);
     colour only appears on a trace once it's drawn. lit: brighter gold once its pair is joined. */
  const NETS = 'ABCDEFGHJKLM';
  function pad(g, x, y, r, lit = false, lw = 1.6) {
    g.lineJoin = 'round';
    if (lit) { g.beginPath(); g.arc(x, y, r * 1.5, 0, 7); g.fillStyle = 'rgba(255, 236, 140, 0.4)'; g.fill(); }
    g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = lit ? '#ffe07a' : GOLD; g.fill();
    g.strokeStyle = OUT; g.lineWidth = lw; g.stroke();
    g.beginPath(); g.arc(x, y, r * 0.36, 0, 7); g.fillStyle = PCB.mask; g.fill();
    g.lineWidth = Math.max(1, lw * 0.75); g.stroke();
  }
  // the net letter, printed in silkscreen at the top-left corner of the pad's square
  function netLabel(g, k, x, y, cell) {
    const fs = Math.max(9, Math.round(cell * 0.28));
    g.font = `600 ${fs}px Fredoka, "Trebuchet MS", sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top';
    g.fillStyle = PCB.silk; g.globalAlpha = 0.92;
    g.fillText(NETS[k % NETS.length], x - cell * 0.46, y - cell * 0.48);
    g.globalAlpha = 1;
  }

  /* ---------- a copper trace through square centres (in pixels); `cell` sets the thickness ----------
     One brown outline, warm copper, a slim stripe of the pair's colour down the middle.
     lit (0..1): how far along the trace the power glow has run, from the first point */
  function trace(g, pts, color, cell, lit = 0) {
    if (pts.length < 2) return;
    const line = (P) => { g.beginPath(); P.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); };
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (lit > 0) { line(partOf(pts, lit)); g.strokeStyle = 'rgba(255, 236, 140, 0.42)'; g.lineWidth = cell * 0.66; g.stroke(); }   // a flat glow band round the lit part
    line(pts); g.strokeStyle = OUT; g.lineWidth = cell * 0.34; g.stroke();
    line(pts); g.strokeStyle = COPPER; g.lineWidth = cell * 0.23; g.stroke();
    if (lit > 0) {
      const part = partOf(pts, lit);
      line(part); g.strokeStyle = LIT; g.lineWidth = cell * 0.23; g.stroke();
      if (lit < 1) { const [x, y] = part[part.length - 1]; g.fillStyle = CREAM; g.beginPath(); g.arc(x, y, cell * 0.16, 0, 7); g.fill(); }
    }
    line(pts); g.strokeStyle = color; g.lineWidth = Math.max(1.5, cell * 0.06); g.stroke();
  }
  // the first t (0..1) of a polyline, by length
  function partOf(pts, t) {
    let total = 0; for (let i = 1; i < pts.length; i++) total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let left = total * Math.min(1, t); const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i], d = Math.hypot(bx - ax, by - ay);
      if (d >= left) { const f = d ? left / d : 0; out.push([ax + (bx - ax) * f, ay + (by - ay) * f]); return out; }
      out.push(pts[i]); left -= d;
    }
    return out;
  }

  /* ---------- the component friends (inline SVG, 48 box, ground at y 46) ----------
     state: { on: power is on (the win), sleepy } */
  const S = `stroke="${OUT}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"`;
  const s = (w) => `stroke="${OUT}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"`;
  const legs = (xs, y0, y1 = 47) => xs.map((x) => `<path d="M${x} ${y0}V${y1}" fill="none" ${s(2)}/>`).join('');
  const eyes = (x1, x2, y, mood) => {
    if (mood === 'sleepy') return `<path d="M${x1 - 2.2} ${y - 0.4}q2.2 2.4 4.4 0M${x2 - 2.2} ${y - 0.4}q2.2 2.4 4.4 0" fill="none" ${s(1.6)}/>`;
    if (mood === 'happy') return `<path d="M${x1 - 2.2} ${y + 0.8}q2.2-3 4.4 0M${x2 - 2.2} ${y + 0.8}q2.2-3 4.4 0" fill="none" ${s(1.6)}/>`;
    return `<g class="blink"><ellipse cx="${x1}" cy="${y}" rx="1.35" ry="2" fill="${OUT}"/><ellipse cx="${x2}" cy="${y}" rx="1.35" ry="2" fill="${OUT}"/></g>`;
  };
  const cheeks = (x1, x2, y) => `<ellipse cx="${x1}" cy="${y}" rx="2.2" ry="1.3" fill="${BLUSH}"/><ellipse cx="${x2}" cy="${y}" rx="2.2" ry="1.3" fill="${BLUSH}"/>`;
  const mouth = (x, y, mood) => mood === 'grin'
    ? `<path d="M${x - 3} ${y - 0.6}q3 4.6 6 0Z" fill="#e8687f" ${s(1.4)}/>`
    : mood === 'o' ? `<ellipse cx="${x}" cy="${y + 0.4}" rx="1.1" ry="1.4" fill="${OUT}"/>`
      : `<path d="M${x - 2.2} ${y - 0.4}q1.1 1.4 2.2 0q1.1 1.4 2.2 0" fill="none" ${s(1.4)}/>`;
  const wrap = (body, cls = '') => `<svg class="friend ${cls}" viewBox="6 3 36 45" aria-hidden="true">${body}</svg>`;

  const FRIENDS = {
    // R1: a sleepy resistor with colour bands; wakes up when the power comes on
    resistor: (st) => {
      const body = 'M9 23C9 17 15 16 17.5 19.5H30.5C33 16 39 17 39 23V35C39 41 33 42 30.5 38.5H17.5C15 42 9 41 9 35Z';
      const mood = st.on ? 'happy' : 'sleepy';
      return wrap(`<path d="M9 29H5V47M39 29H43V47" fill="none" ${S}/>` +
        `<path d="${body}" fill="#f3dcab" ${S}/>` +
        `<clipPath id="rclip"><path d="${body}"/></clipPath><g clip-path="url(#rclip)"><rect x="12" y="10" width="2.6" height="40" fill="#ff8a7a"/><rect x="33.4" y="10" width="2.6" height="40" fill="${GOLD}"/></g>` +
        eyes(21, 27, 28, mood) + cheeks(18.6, 29.4, 32) + mouth(24, 33.6, st.on ? 'grin' : 'small') +
        (st.on ? '' : `<path class="zz" d="M36 9h4l-4 4.4h4" fill="none" ${s(1.6)}/>`), 'resistor');
    },
    // D1, D2: little LEDs; pale when off, bright with a flat halo and a big grin when the power is on
    led: (st) => {
      const col = st.color || '#ff7f95', off = mix(col, '#ffffff', 0.62);
      // lit: two flat glow rings (no blur), and a cream ring that bursts outward once as it pops on
      const halo = st.on ? `<g class="halo"><circle cx="24" cy="22" r="24" fill="${mix(col, '#fffbe6', 0.78)}" opacity=".6"/><circle cx="24" cy="22" r="18.5" fill="${mix(col, '#fffbe6', 0.5)}"/></g>` : '';
      const flash = st.on ? `<circle class="flash" cx="24" cy="22" r="15" fill="none" stroke="#fffbe6" stroke-width="3" vector-effect="non-scaling-stroke"/>` : '';
      return wrap(halo + legs([20], 37, 47) + legs([28], 37, 45) +
        `<path d="M12.5 36V21C12.5 9.5 35.5 9.5 35.5 21V36Z" fill="${st.on ? col : off}" ${S}/>` +
        `<rect x="10.5" y="34" width="27" height="4.4" rx="1.6" fill="${st.on ? col : off}" ${S}/>` +
        eyes(20, 28, 22.5, st.on ? 'happy' : 'calm') + cheeks(16.6, 31.4, 27) + mouth(24, 28, st.on ? 'grin' : 'small') + flash, 'led' + (st.on ? ' lit' : ''));
    },
    // B1: a battery with a little power switch at its side (OFF until the circuit is complete)
    battery: (st) => wrap(
      `<rect x="20" y="7" width="8" height="5" rx="1.2" fill="${GOLD}" ${S}/>` +
      `<rect x="13" y="11" width="22" height="34" rx="5" fill="#c3a8f0" ${S}/>` +
      `<path d="M14 17.5H34V16C34 13 32 12 30 12H18C16 12 14 13 14 16Z" fill="#e2d4fa"/>` +
      `<path d="M24 13.2v3.6M22.2 15h3.6" fill="none" ${s(1.4)}/>` +
      eyes(20, 28, 26, st.on ? 'happy' : 'calm') + cheeks(17, 31, 30.5) + mouth(24, 31.4, st.on ? 'grin' : 'small') + legs([18, 30], 45, 47), 'battery'),
    // the power switch: a slide switch, knob left for OFF and right for ON
    switch: (st) => wrap(
      `<rect x="4" y="18" width="40" height="16" rx="5" fill="#fffaf2" ${S}/>` +
      `<rect class="knob" x="${st.on ? 25 : 7}" y="20.5" width="16" height="11" rx="3.4" fill="${st.on ? '#8fdc9a' : '#cfd8e3'}" ${S}/>` +
      legs([12, 24, 36], 34, 40), 'switch' + (st.on ? ' on' : '')),
    // U1: a friendly little chip with tiny legs and a pin-1 dot
    chip: (st) => wrap(
      [16, 23, 30].map((y) => `<path d="M6 ${y}H11M37 ${y}H42" fill="none" ${s(3.6)}/><path d="M6 ${y}H11M37 ${y}H42" fill="none" stroke="#e4e9f0" stroke-width="1.6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join('') +
      `<rect x="10" y="10" width="28" height="28" rx="4.5" fill="#a49dc4" ${S}/>` +
      `<circle cx="15" cy="15" r="1.8" fill="#857da8"/>` +
      eyes(20, 28, 22, st.on ? 'happy' : 'calm') + cheeks(16.6, 31.4, 26.6) + mouth(24, 27.4, st.on ? 'grin' : 'small') +
      `<path d="M16 38V43.5M24 38V43.5M32 38V43.5" fill="none" ${s(2)}/>`, 'chip'),
    // C2: a round capacitor can with a pale stripe
    cap: (st) => wrap(legs([20, 28], 42, 47) +
      `<rect x="13" y="10" width="22" height="33" rx="5" fill="#8fc6f0" ${S}/>` +
      `<path d="M29 10.6H31A3.8 3.8 0 0 1 34.4 14.4V38.6A3.8 3.8 0 0 1 31 42.4H29Z" fill="#d6ebfb"/>` +
      `<path d="M30.2 18v2.6M30.2 25v2.6M30.2 32v2.6" fill="none" stroke="#8fc6f0" stroke-width="1.6" stroke-linecap="round"/>` +
      eyes(18.6, 25.4, 24, st.on ? 'happy' : 'calm') + cheeks(15.8, 28.2, 28.6) + mouth(22, 29.6, st.on ? 'grin' : 'small'), 'cap'),
  };

  /* the crew along the top of the board, soldered in: every pin sits in a gold pad inside a silkscreen
     outline, and short copper traces join them in one series loop (switch, battery, resistor, chip,
     capacitor, two LEDs and a return line back to the switch). The loop lights up with the win.
     [kind, silkscreen label, the two pins in the loop (x in the 48 box), extra state] */
  const CREW = [
    ['switch', 'PWR', [12, 36]], ['battery', 'B1', [18, 30]], ['resistor', 'R1', [5, 43]], ['chip', 'U1', [16, 32]],
    ['cap', 'C2', [20, 28]], ['led', 'D1', [20, 28], { color: '#ff7f95' }], ['led', 'D2', [20, 28], { color: '#ffd24d' }],
  ];
  // on: the power is on (everything lit); switchOn: only the switch has flipped (the start of the win)
  // drawn 1:1 in a W x H pixel box (the parts shrink a little to fit a phone-width board), sitting on the bottom
  function crewSVG(W, H, on, switchOn = on) {
    const PW = Math.min(42, (W - 76) / CREW.length), PH = PW * 1.25, k = PW / 36, gap = (W - CREW.length * PW) / (CREW.length + 1);
    const top = Math.max(12, H - 17 - 44 * k);
    const pinY = top + 44 * k, retY = pinY + 11, gold = on ? '#ffe07a' : GOLD;
    const padAt = (x) => `<circle cx="${x}" cy="${pinY}" r="3.6" fill="${gold}" ${s(1.5)}/><circle cx="${x}" cy="${pinY}" r="1.1" fill="${OUT}"/>`;
    let parts = '', foot = '', labels = '', extra = '';
    const pins = CREW.map(([kind, label, pp, more], i) => {
      const x0 = gap + i * (PW + gap), px = pp.map((p) => x0 + (p - 6) * k);
      const st = Object.assign({ on: kind === 'switch' ? switchOn : on }, more);
      parts += `<g class="part part-${kind}" style="--d:${kind === 'led' && i === CREW.length - 1 ? 0.32 : 0}s">` + FRIENDS[kind](st).replace('<svg ', `<svg x="${x0.toFixed(1)}" y="${top}" width="${PW}" height="${PH}" overflow="visible" `) + '</g>';
      const l = Math.min(px[0], x0 + 4) - 5, r = Math.max(px[1], x0 + PW - 4) + 5;
      foot += `<rect x="${l.toFixed(1)}" y="${top + 2}" width="${(r - l).toFixed(1)}" height="${(pinY - top + 4).toFixed(1)}" rx="4" fill="none" stroke="${PCB.silk}" stroke-opacity=".3" stroke-width="1"/>`;
      labels += `<text x="${(x0 + PW / 2).toFixed(1)}" y="${top - 3}" text-anchor="middle" font-size="9" font-weight="600" letter-spacing=".8" fill="${PCB.silk}" fill-opacity=".85" font-family="Fredoka, sans-serif">${label}</text>`;
      // pins not in the loop are soldered too: the switch's middle pin, and flat pads under the chip's side legs
      if (kind === 'switch') extra += padAt(x0 + 18 * k);
      if (kind === 'chip') for (const y of [16, 23, 30]) for (const lx of [6, 42]) extra += `<rect x="${(x0 + (lx - 6) * k - 3).toFixed(1)}" y="${(top + (y - 3) * k - 2.2).toFixed(1)}" width="6" height="4.4" rx="1.2" fill="${gold}" ${s(1.2)}/>`;
      return px;
    });
    let d = '';
    for (let i = 0; i < pins.length - 1; i++) d += `M${pins[i][1].toFixed(1)} ${pinY}H${pins[i + 1][0].toFixed(1)}`;
    d += `M${pins[pins.length - 1][1].toFixed(1)} ${pinY}V${retY}H${pins[0][0].toFixed(1)}V${pinY}`;
    const cu = `<path d="${d}" fill="none" stroke="${OUT}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round"/><path class="loop" d="${d}" fill="none" stroke="${on ? LIT : COPPER}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<svg class="crewsvg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${labels}${foot}${cu}${parts}${extra}${pins.flat().map(padAt).join('')}</svg>`;
  }

  // draw something made in a `box`-unit square into a canvas element, crisp on any screen
  function paintCanvas(cv, cssSize, box, fn) {
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(cssSize * dpr);
    cv.style.width = cv.style.height = cssSize + 'px';
    const g = cv.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
    g.scale(cv.width / box, cv.height / box);
    fn(g);
  }

  return { OUT, CREAM, GOLD, COPPER, LIT, PCB, PAIRS, NETS, SHAPES, mix, shade, tint, pad, netLabel, trace, spark, symbol, FRIENDS, CREW, crewSVG, paintCanvas };
})();

/* The workbench under the board (phone glow-up G1, 2026-12-31): the buttons rest on an oak bench top, a desk lamp
   pools warm light at the left, a mug, a solder reel and a little multimeter sit at the right, and the tip line is a
   note tacked to the drawer front. W x H in CSS px; sy = the bench top's y. Only drawn where there is room. */
window.Art.desk = (W, H, sy, gapL, gapR) => {
  const O = '#7a4e32';
  const ol = (w = 1.8) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" aria-hidden="true">`;
  // the bench: a top with a front lip, an apron with two drawers and brass pulls, plank seams and a knot
  const ty = sy, fy = sy + 12;
  s += `<path d="M-4,${ty} H${W + 4} V${fy} H-4 Z" fill="#dcae78" ${ol(2)}/>`;
  s += `<path d="M-4,${ty + 3} H${W + 4}" stroke="#ecc898" stroke-width="2"/>`;
  s += `<path d="M${W * 0.3},${ty + 8} H${W * 0.55} M${W * 0.7},${ty + 6} H${W * 0.86}" stroke="#c4925c" stroke-width="1.3" stroke-linecap="round"/>`;
  s += `<path d="M-4,${fy} H${W + 4} V${H + 4} H-4 Z" fill="#a9c9a6" ${ol(2)}/>`;   // a painted bench: sage, with an oak top
  s += `<path d="M-4,${fy + 3} H${W + 4}" stroke="#8fb48c" stroke-width="3"/>`;
  const dw = Math.min(150, W * 0.36), dh = Math.min(56, H - fy - 14);
  if (dh > 22) {
    for (const cx of [W * 0.25, W * 0.75]) {
      s += `<rect x="${cx - dw / 2}" y="${fy + 10}" width="${dw}" height="${dh}" rx="4" fill="#bcd8b8" ${ol(1.6)}/>`;
      s += `<path d="M${cx - dw / 2 + 4},${fy + 13} H${cx + dw / 2 - 4}" stroke="#d3e6cf" stroke-width="1.6" stroke-linecap="round"/>`;
      s += `<path d="M${cx - dw / 2 + 4},${fy + 7 + dh} H${cx + dw / 2 - 4}" stroke="#8fb48c" stroke-width="1.6" stroke-linecap="round"/>`;
      s += `<rect x="${cx - 11}" y="${fy + 10 + dh * 0.62}" width="22" height="6" rx="3" fill="#e0bd72" ${ol(1.4)}/>`;
      s += `<circle cx="${cx - 7}" cy="${fy + 13 + dh * 0.62}" r="0.9" fill="${O}"/><circle cx="${cx + 7}" cy="${fy + 13 + dh * 0.62}" r="0.9" fill="${O}"/>`;
    }
    s += `<path d="M${W * 0.5 - 5},${fy + 14 + dh * 0.5} l4,-2 l3,3" fill="none" stroke="#8fb48c" stroke-width="1.3" stroke-linecap="round"/>`;   // a little chip in the paint
  }
  // left: a desk lamp (weighted base, two arm struts, a spring, a green shade) with its warm pool of light on the bench
  if (gapL >= 44) {
    const lx = Math.max(24, gapL * 0.5), by = ty + 6, k = Math.min(1, gapL / 70);
    s += `<ellipse cx="${lx + 14 * k}" cy="${ty + 6}" rx="${24 * k}" ry="4.5" fill="#fff0bf" opacity=".85"/>`;
    s += `<g transform="translate(${lx},${by}) scale(${k})">` +
      `<ellipse cx="0" cy="0" rx="13" ry="3.6" fill="#4f7a45" ${ol()}/><path d="M-11,-2 H11 V-6 C11,-9 -11,-9 -11,-6 Z" fill="#6e9a52" ${ol()}/><path d="M-7,-5.5 H4" stroke="#97b872" stroke-width="1.4" stroke-linecap="round"/>` +
      `<path d="M0,-7 L-6,-30 L10,-46" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M0,-7 L-6,-30 L10,-46" fill="none" stroke="#c9a050" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M-1,-12 l-3,2 l2,2 l-3,2 l2,2 l-3,2" fill="none" stroke="${O}" stroke-width="1" stroke-linecap="round"/>` +
      `<circle cx="-6" cy="-30" r="2.6" fill="#e0bd72" ${ol(1.4)}/>` +
      `<g transform="translate(10,-46) rotate(28)"><path d="M-4,-3 H4 L13,15 H-13 Z" fill="#6aa37a" ${ol()}/><path d="M-1,-1 L-7,12" stroke="#8cc09a" stroke-width="2" stroke-linecap="round"/><path d="M-12,15 Q0,20 12,15" fill="#fff3c4" ${ol(1.4)}/><circle cx="0" cy="-4" r="2.4" fill="#e0bd72" ${ol(1.2)}/></g></g>`;
  }
  // right: a mug of tea, a reel of solder wire and a small yellow multimeter
  if (gapR >= 44) {
    const k = Math.min(1, gapR / 70);
    if (window.HOUSE_PROPS) s += HOUSE_PROPS.svg('mug', { x: W - 20 * k - 4, y: ty + 7, size: 30 * k, variant: 2 });
    const mx = W - 78 * k, my = ty + 7;
    if (gapR >= 96) s += `<g transform="translate(${mx},${my}) scale(${k})">` +
      `<path d="M-9,0 V-22 C-9,-25 -7,-26 -5,-26 H5 C7,-26 9,-25 9,-22 V0 Z" fill="#f2c84b" ${ol()}/>` +
      `<rect x="-6" y="-23" width="12" height="7" rx="1.5" fill="#cfe3d2" ${ol(1.3)}/><path d="M-3,-19.5 h2 M1,-19.5 h2" stroke="#4f7a45" stroke-width="1.4" stroke-linecap="round"/>` +
      `<circle cx="0" cy="-9" r="4.2" fill="#fffaf2" ${ol(1.3)}/><path d="M0,-9 L2.4,-11.6" stroke="${O}" stroke-width="1.3" stroke-linecap="round"/>` +
      `<circle cx="-4.5" cy="-2.6" r="1.3" fill="#d9574a"/><circle cx="4.5" cy="-2.6" r="1.3" fill="#3a3a3a"/><path d="M-8,-1 H8" stroke="#d6a93a" stroke-width="1.2"/></g>`;
    if (gapR >= 62) {
      const sx = W - 50 * k;
      s += `<g transform="translate(${sx},${ty + 7}) scale(${k})"><ellipse cx="0" cy="-1" rx="9" ry="2.4" fill="#5a3e2a" opacity=".14"/>` +
        `<rect x="-8" y="-14" width="16" height="13" rx="2" fill="#d8dde0" ${ol(1.5)}/><path d="M-7,-11 H7 M-7,-8 H7 M-7,-5 H7" stroke="#aeb6bb" stroke-width="1.1"/>` +
        `<rect x="-10" y="-16" width="20" height="3" rx="1.2" fill="#d9574a" ${ol(1.3)}/><rect x="-10" y="-2" width="20" height="3" rx="1.2" fill="#d9574a" ${ol(1.3)}/>` +
        `<path d="M8,-8 C13,-9 14,-14 18,-15" fill="none" stroke="#aeb6bb" stroke-width="1.6" stroke-linecap="round"/></g>`;
    }
  }
  return s + `</svg>`;
};
