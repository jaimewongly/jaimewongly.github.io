/* Chess Pals: piece directions, round 3 (mockups; the picked one moves into js/art.js).
   Jaime: the round-2 pieces "look kind of like weird bald people". So: no plain round heads with faces.
   Four directions, each one function piece(type, side) -> svg string, in a 100x100 box standing on y = 94.
   House drawing method: every part is outlined at double width in brown, then all filled, so touching
   parts read as one silhouette with one outline. */
(function () {
  'use strict';
  const O = '#7a4e32';
  let uid = 0;
  const circ = (x, y, r) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`;
  const svg = (inner, extra = '') => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg"${extra}><ellipse cx="50" cy="95.5" rx="30" ry="3.4" fill="#000" opacity=".1"/>${inner}</svg>`;
  // one silhouette: outline all parts, then fill all parts
  const sil = (parts, fill, w = 9) => `<g stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" fill="${O}">${parts.map((d) => `<path d="${d}"/>`).join('')}</g><g fill="${fill}">${parts.map((d) => `<path d="${d}"/>`).join('')}</g>`;
  const line = (d, c = O, w = 3.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const dot = (x, y, r, c, ow = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${O}" stroke-width="${ow}"/>`;
  const scaleFromFoot = (s, inner) => `<g transform="translate(50,94) scale(${s}) translate(-50,-94)">${inner}</g>`;

  // ---------------- shared classic (Staunton) shapes ----------------
  const BASE = 'M18,87 C18,81 22,79 28,79 H72 C78,79 82,81 82,87 C82,92 79,94 74,94 H26 C21,94 18,92 18,87 Z';
  const COLLAR = 'M27,80 C27,74 37,72 50,72 C63,72 73,74 73,80 Z';
  const disc = (y, hw) => `M${50 - hw},${y} C${50 - hw},${y - 4} ${50 - hw * 0.5},${y - 6} 50,${y - 6} C${50 + hw * 0.5},${y - 6} ${50 + hw},${y - 4} ${50 + hw},${y} C${50 + hw},${y + 4} ${50 + hw * 0.5},${y + 5} 50,${y + 5} C${50 - hw * 0.5},${y + 5} ${50 - hw},${y + 4} ${50 - hw},${y} Z`;
  const stem = (top, tw, bw) => `M${50 - bw},75 C${50 - bw + 2},${top + 10} ${50 - tw - 1},${top + 4} ${50 - tw},${top} H${50 + tw} C${50 + tw + 1},${top + 4} ${50 + bw - 2},${top + 10} ${50 + bw},75 Z`;
  const C = {
    p: [BASE, COLLAR, stem(56, 5, 12), disc(57, 16), circ(50, 38, 15)],
    r: [BASE, COLLAR, 'M31,76 L34,46 H66 L69,76 Z', 'M28,47 V23 Q28,21 30,21 H37 Q39,21 39,23 V29 H45 V23 Q45,21 47,21 H53 Q55,21 55,23 V29 H61 V23 Q61,21 63,21 H70 Q72,21 72,23 V47 Z'],
    b: [BASE, COLLAR, stem(58, 5, 11), disc(59, 15), 'M50,15 C61,23 68,34 66,45 C64,53 58,56 50,56 C42,56 36,53 34,45 C32,34 39,23 50,15 Z', circ(50, 10, 5)],
    q: [BASE, COLLAR, stem(53, 6, 14), disc(55, 18), 'M33,52 L29,28 C37,32 44,34 50,34 C56,34 63,32 71,28 L67,52 Z', circ(50, 21, 6.5)],
    k: [BASE, COLLAR, stem(51, 6, 14), disc(53, 18), 'M34,50 L32,27 C40,30 45,31 50,31 C55,31 60,30 68,27 L66,50 Z', 'M33,28 C35,19 42,15 50,15 C58,15 65,19 67,28 C60,25 55,24 50,24 C45,24 40,25 33,28 Z', 'M46.5,1 H53.5 V5 H57.5 V11 H53.5 V16 H46.5 V11 H42.5 V5 H46.5 Z'],
    n: [BASE, COLLAR, 'M32,76 C31,66 34,59 40,53 C34,53 27,52 23,48 C18,44 19,37 24,33 C29,27 36,22 44,19 L46,9 C46,7 48,6 50,7 L56,15 C68,18 74,29 73,43 C72,57 69,68 68,76 Z'],
  };
  const SIDE = {
    classic: { w: { f: '#fffaf2', d: '#efdcc6' }, b: { f: '#a8714f', d: '#8a5a3e' } },
  };
  const knightDetails = (S, mane) =>
    `<path d="M59,17 C67,22 70,32 69,44 C68,56 66,67 65,75 L60,75 C61,64 63,54 63,44 C63,32 61,25 55,20 Z" fill="${mane || S.d}"/>` +
    `<path d="M24,33 C21,37 21,42 25,45 C28,48 33,48 37,47 C34,42 31,37 24,33 Z" fill="${S.d}"/>` +
    `<circle cx="27" cy="39" r="1.7" fill="${O}"/><ellipse cx="45" cy="29" rx="2.6" ry="3" fill="${O}"/>` +
    `<path d="M50,10 L54,15 L50,16 Z" fill="${S.d}"/>`;

  // ======== 1. CLASSIC: chunky Staunton silhouettes, no faces; cute from shape, colour and small details ========
  function classic(t, side) {
    const S = SIDE.classic[side];
    let o = '';
    const body = (parts) => sil(parts, S.f);
    if (t === 'p') return svg(scaleFromFoot(0.88, body(C.p) + `<path d="${COLLAR}" fill="${S.d}"/>` + `<path d="M40,32 C42,28 46,26 50,26" fill="none" stroke="#fff" stroke-opacity="${side === 'w' ? 0 : 0.35}" stroke-width="3" stroke-linecap="round"/>`));
    if (t === 'r') { o = body(C.r) + `<path d="${COLLAR}" fill="${S.d}"/>` + `<path d="M34,47 H66" stroke="${S.d}" stroke-width="4"/>` + `<path d="M45,76 V67 C45,63 55,63 55,67 V76 Z" fill="${S.d}"/>` + `<rect x="47.5" y="52" width="5" height="8" rx="2.5" fill="${S.d}"/>`; return svg(o); }
    if (t === 'b') { o = body(C.b) + `<path d="${COLLAR}" fill="${S.d}"/>` + line('M57,24 L46,37', O, 3.6) + `<path d="${disc(59, 15)}" fill="${S.d}"/>`; return svg(o); }
    if (t === 'q') {
      o = body(C.q) + `<path d="${COLLAR}" fill="${S.d}"/><path d="${disc(55, 18)}" fill="${S.d}"/>`;
      o += [[30, 27], [40, 32], [50, 34], [60, 32], [70, 27]].map(([x, y]) => dot(x, y, 4.2, '#ffd166')).join('');
      o += dot(50, 21, 4, '#ff8fb8');
      return svg(o);
    }
    if (t === 'k') {
      o = body(C.k) + `<path d="${COLLAR}" fill="${S.d}"/><path d="${disc(53, 18)}" fill="${S.d}"/>`;
      o += `<path d="M33,28 C35,19 42,15 50,15 C58,15 65,19 67,28 C60,25 55,24 50,24 C45,24 40,25 33,28 Z" fill="#ffd166"/>` + line('M33,28 C40,25 45,24 50,24 C55,24 60,25 67,28', O, 2.4);
      o += dot(50, 38, 3.6, '#ff8fb8', 2.2);
      return svg(o);
    }
    if (t === 'n') { o = body(C.n) + `<path d="${COLLAR}" fill="${S.d}"/>` + knightDetails(S); return svg(o); }
  }

  // ======== 2. LITTLE TOUCHES: the classic shapes, each with one tiny ornament ========
  const ORN = { w: { f: '#fffaf2', d: '#efdcc6' }, b: { f: '#8a8592', d: '#726c7d' } };
  function ornament(t, side) {
    const S = ORN[side];
    const body = (parts) => sil(parts, S.f);
    const bow = (x, y, s, c = '#ff8fb8', r = 0) => `<g transform="translate(${x},${y}) rotate(${r}) scale(${s})"><path d="M0,0 L-9,-6 C-12,-7 -13,6 -9,5 Z M0,0 L9,-6 C12,-7 13,6 9,5 Z" fill="${c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><circle r="3" fill="${c}" stroke="${O}" stroke-width="2.4"/></g>`;
    const flower = (x, y, s, c = '#ff9fbd') => `<g transform="translate(${x},${y}) scale(${s})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-5" rx="3.6" ry="5" transform="rotate(${a})" fill="${c}" stroke="${O}" stroke-width="2"/>`).join('')}<circle r="3" fill="#ffd166" stroke="${O}" stroke-width="2"/></g>`;
    let o = '';
    if (t === 'p') return svg(scaleFromFoot(0.88, body(C.p) + `<path d="${COLLAR}" fill="${S.d}"/>` + bow(60, 26, 0.95, '#ff8fb8', 18)));
    if (t === 'r') {
      o = line('M50,22 V4', O, 3) + `<path d="M51,5 L64,9 L51,14 Z" fill="#8fc6f0" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
      o += body(C.r) + `<path d="${COLLAR}" fill="${S.d}"/><path d="M34,47 H66" stroke="${S.d}" stroke-width="4"/><path d="M45,76 V67 C45,63 55,63 55,67 V76 Z" fill="${S.d}"/>`;
      return svg(o);
    }
    if (t === 'b') { o = body(C.b.slice(0, 5)) + `<path d="${COLLAR}" fill="${S.d}"/>` + line('M57,24 L46,37', O, 3.6) + flower(50, 11, 0.95, '#c3b0e8'); return svg(o); }
    if (t === 'q') {
      o = body(C.q.slice(0, 5)) + `<path d="${COLLAR}" fill="${S.d}"/><path d="${disc(55, 18)}" fill="${S.d}"/>`;
      o += [[30, 27], [40, 32], [50, 34], [60, 32], [70, 27]].map(([x, y]) => dot(x, y, 4.2, '#fff4f8')).join('');
      o += `<path d="M50,26 C43,21 44,14 48,15 C49,15.5 50,17 50,18 C50,17 51,15.5 52,15 C56,14 57,21 50,26 Z" fill="#ff8fb8" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
      return svg(o);
    }
    if (t === 'k') {
      o = body(C.k) + `<path d="${COLLAR}" fill="${S.d}"/><path d="${disc(53, 18)}" fill="${S.d}"/>`;
      o += `<path d="M33,28 C35,19 42,15 50,15 C58,15 65,19 67,28 C60,25 55,24 50,24 C45,24 40,25 33,28 Z" fill="#ffd166"/>` + line('M33,28 C40,25 45,24 50,24 C55,24 60,25 67,28', O, 2.4);
      o += `<path d="M45,40 h10" stroke="#9fd8b4" stroke-width="5" stroke-linecap="round"/>` + bow(50, 40, 0.75, '#9fd8b4');
      return svg(o);
    }
    if (t === 'n') { o = body(C.n) + `<path d="${COLLAR}" fill="${S.d}"/>` + knightDetails(S, side === 'w' ? '#ffc2d4' : '#5f5a6b') + flower(58, 15, 0.7, '#ffd166'); return svg(o); }
  }

  // ======== 3. WOODEN TOYS: rounded geometric blocks, like a painted wooden toy set ========
  const TOY = {
    w: { f: '#f5dcaa', b1: '#f6a3b8', b2: '#9fd8b4', d: '#e6c58c' },
    b: { f: '#9a6a4c', b1: '#ffd27a', b2: '#9cc9ef', d: '#845a3f' },
  };
  function toy(t, side) {
    const S = TOY[side], id = 'tc' + (++uid);
    const FOOT = 'M20,86 C20,81 33,79 50,79 C67,79 80,81 80,86 V88 C80,92 67,94 50,94 C33,94 20,92 20,88 Z';
    const CONE = 'M35,81 L43,54 H57 L65,81 Z';
    let parts, deco = '';
    if (t === 'p') { parts = [FOOT, CONE, circ(50, 42, 14)]; deco = `<rect x="20" y="66" width="60" height="6" fill="${S.b1}"/>`; }
    if (t === 'r') { parts = [FOOT, 'M31,81 V24 C31,22 32,21 34,21 H40 C42,21 42,22 42,24 V30 H45 V24 C45,22 46,21 48,21 H52 C54,21 55,22 55,24 V30 H58 V24 C58,22 58,21 60,21 H66 C68,21 69,22 69,24 V81 Z']; deco = `<rect x="20" y="40" width="60" height="7" fill="${S.b1}"/><rect x="20" y="62" width="60" height="7" fill="${S.b2}"/>`; }
    if (t === 'b') { parts = [FOOT, CONE, 'M50,16 C61,16 67,30 67,41 C67,51 59,58 50,58 C41,58 33,51 33,41 C33,30 39,16 50,16 Z', circ(50, 11, 5)]; deco = `<rect x="20" y="66" width="60" height="6" fill="${S.b2}"/><rect x="20" y="44" width="60" height="6" fill="${S.b1}"/>`; }
    if (t === 'q') { parts = [FOOT, CONE, circ(50, 42, 15), circ(36, 28, 5), circ(43, 24, 5), circ(50, 22, 5.4), circ(57, 24, 5), circ(64, 28, 5)]; deco = `<rect x="20" y="66" width="60" height="6" fill="${S.b1}"/><rect x="20" y="40" width="60" height="5" fill="${S.b2}"/>`; }
    if (t === 'k') { parts = [FOOT, CONE, 'M36,58 V30 C36,27 38,25 41,25 H59 C62,25 64,27 64,30 V58 Z', 'M46,3 C46,2 47,1 48,1 H52 C53,1 54,2 54,3 V8 H59 C60,8 61,9 61,10 V14 C61,15 60,16 59,16 H54 V25 H46 V16 H41 C40,16 39,15 39,14 V10 C39,9 40,8 41,8 H46 Z']; deco = `<rect x="20" y="66" width="60" height="6" fill="${S.b2}"/><rect x="20" y="38" width="60" height="7" fill="${S.b1}"/>`; }
    if (t === 'n') { parts = [FOOT, 'M36,81 V50 C36,40 40,33 46,29 L46,18 C46,16 48,15 50,16 L56,24 C64,28 68,38 68,50 V81 Z', 'M22,46 C22,40 26,37 32,37 H46 V55 H30 C25,55 22,52 22,46 Z']; deco = `<rect x="20" y="66" width="60" height="7" fill="${S.b1}"/><path d="M56,26 C63,32 66,40 66,50 V60 H61 V50 C61,42 59,35 53,30 Z" fill="${S.b2}"/>`; }
    let o = `<defs><clipPath id="${id}">${parts.map((d) => `<path d="${d}"/>`).join('')}</clipPath></defs>`;
    o += sil(parts, S.f, 8.5) + `<g clip-path="url(#${id})">${deco}<path d="M20,86 C20,90 33,92 50,92 C67,92 80,90 80,86" fill="none" stroke="${S.d}" stroke-width="3"/></g>`;
    if (t === 'b') o += line('M55,25 L46,36', O, 3.4);
    if (t === 'n') o += `<ellipse cx="44" cy="35" rx="2.6" ry="3" fill="${O}"/><circle cx="27" cy="45" r="1.7" fill="${O}"/>`;
    return svg(t === 'p' ? scaleFromFoot(0.9, o) : o);
  }

  // ======== 4. ANIMAL PIECES: the animal's shape makes the role; each keeps its classic cue ========
  // pawn = chick (round, small), knight = pony, bishop = bunny (ears make the mitre and its slit),
  // rook = bear peeking over a castle wall, queen = cat in a tiara, king = lion with a crown and cross.
  const ANI = {
    w: { base: '#fffaf2', bd: '#efdcc6', fur: '#fff6e8', fur2: '#ffe6c7' },
    b: { base: '#a8714f', bd: '#8a5a3e', fur: '#c48a62', fur2: '#a8714f' },
  };
  const CH = '#ffb0c0';
  const face = (x, y, dx, s = 1) => `<ellipse cx="${x - dx}" cy="${y}" rx="${2.4 * s}" ry="${2.8 * s}" fill="${O}"/><ellipse cx="${x + dx}" cy="${y}" rx="${2.4 * s}" ry="${2.8 * s}" fill="${O}"/>` +
    `<ellipse cx="${x - dx - 4.5 * s}" cy="${y + 5.5 * s}" rx="${3.6 * s}" ry="${2.2 * s}" fill="${CH}"/><ellipse cx="${x + dx + 4.5 * s}" cy="${y + 5.5 * s}" rx="${3.6 * s}" ry="${2.2 * s}" fill="${CH}"/>`;
  function animal(t, side) {
    const S = ANI[side];
    const foot = sil([BASE, COLLAR], S.base) + `<path d="${COLLAR}" fill="${S.bd}"/>`;
    let o = '';
    if (t === 'p') {
      const fur = side === 'w' ? '#fff1b8' : '#c07f45';
      o = foot + sil(['M33,77 C33,64 40,58 50,58 C60,58 67,64 67,77 Z', circ(50, 45, 16), 'M47,30 C45,23 49,21 51,25 C53,20 58,22 54,30 Z'], fur);
      o += `<path d="M36,72 C40,66 44,66 46,70" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
      o += face(50, 44, 7, 0.95) + `<path d="M47,48 L53,48 L50,53 Z" fill="#ffa94d" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
      return svg(scaleFromFoot(0.9, o));
    }
    if (t === 'n') {
      o = foot + sil([C.n[2], 'M44,18 L41,8 C41,6 43,5 44,7 L49,15 Z'], S.fur);
      o += `<path d="M59,17 C67,22 70,32 69,44 C68,56 66,67 65,75 L60,75 C61,64 63,54 63,44 C63,32 61,25 55,20 Z" fill="${side === 'w' ? '#ffb3c8' : '#7d5340'}"/>`;
      o += `<path d="M24,33 C21,37 21,42 25,45 C28,48 33,48 37,47 C34,42 31,37 24,33 Z" fill="${S.fur2}"/>`;
      o += `<ellipse cx="45" cy="29" rx="2.6" ry="3" fill="${O}"/><ellipse cx="39" cy="37" rx="3.8" ry="2.3" fill="${CH}"/><circle cx="27" cy="39" r="1.7" fill="${O}"/>`;
      return svg(o);
    }
    if (t === 'b') {
      const ears = ['M44,42 C38,30 39,14 46,8 C51,12 52,28 50,42 Z', 'M56,42 C62,30 61,14 54,8 C49,12 48,28 50,42 Z'];
      o = foot + sil([stem(60, 5, 11), disc(61, 15)], S.base) + `<path d="${disc(61, 15)}" fill="${S.bd}"/>`;
      o += sil([...ears, circ(50, 47, 14)], S.fur);
      o += `<path d="M45,34 C42,26 43,17 46,13 C48,18 48,27 48,34 Z M55,34 C58,26 57,17 54,13 C52,18 52,27 52,34 Z" fill="#ffc2d4"/>`;
      o += line('M50,31 L50,16', O, 2.6);
      o += face(50, 47, 6.5, 0.9) + `<path d="M48,51.5 L52,51.5 L50,53.6 Z" fill="#ff8fb0" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
      return svg(o);
    }
    if (t === 'r') {
      // the bear's head behind the wall, the tower in front
      o = foot;
      o += sil([circ(38, 21, 5.5), circ(62, 21, 5.5), circ(50, 30, 13)], side === 'w' ? '#f3d9b8' : '#b07a55');
      o += `<circle cx="38" cy="21" r="2.6" fill="${CH}"/><circle cx="62" cy="21" r="2.6" fill="${CH}"/>`;
      o += face(50, 29, 5.5, 0.85) + `<ellipse cx="50" cy="34" rx="2.4" ry="1.7" fill="${O}"/>`;
      o += sil(['M31,76 L34,46 H66 L69,76 Z', 'M28,47 V31 Q28,29 30,29 H38 Q40,29 40,31 V37 H60 V31 Q60,29 62,29 H70 Q72,29 72,31 V47 Z'], S.base);
      o += `<path d="M34,47 H66" stroke="${S.bd}" stroke-width="4"/><path d="M45,76 V67 C45,63 55,63 55,67 V76 Z" fill="${S.bd}"/>`;
      o += `<ellipse cx="34" cy="29.5" rx="4.6" ry="3.6" fill="${side === 'w' ? '#f3d9b8' : '#b07a55'}" stroke="${O}" stroke-width="2.4"/><ellipse cx="66" cy="29.5" rx="4.6" ry="3.6" fill="${side === 'w' ? '#f3d9b8' : '#b07a55'}" stroke="${O}" stroke-width="2.4"/>`;
      return svg(o);
    }
    if (t === 'q') {
      const ears = ['M35,40 L35,20 L47,31 Z', 'M65,40 L65,20 L53,31 Z'];
      o = foot + sil([stem(57, 6, 14), disc(58, 18)], S.base) + `<path d="${disc(58, 18)}" fill="${S.bd}"/>`;
      o += `<path d="M41,30 L43,18 L47,24 L50,15 L53,24 L57,18 L59,30 Z" fill="#ffd166" stroke="${O}" stroke-width="2.8" stroke-linejoin="round"/>`;
      o += [[43, 17], [50, 14], [57, 17]].map(([x, y]) => dot(x, y, 2.8, '#ff8fb8', 2)).join('');
      o += sil([...ears, 'M50,28 C61,28 67,35 67,43 C67,51 60,55 50,55 C40,55 33,51 33,43 C33,35 39,28 50,28 Z'], side === 'w' ? '#fffdf8' : '#b98a66');
      o += `<path d="M37,36 L37,26 L43,32 Z M63,36 L63,26 L57,32 Z" fill="#ffc2d4"/>`;
      o += face(50, 42, 7, 0.9) + `<path d="M48,46.5 L52,46.5 L50,48.6 Z" fill="#ff8fb0"/>` + line('M33,46 L26,45 M33,49 L27,51 M67,46 L74,45 M67,49 L73,51', O, 1.6);
      return svg(o);
    }
    if (t === 'k') {
      let mane = ''; const cx = 50, cy = 41, n = 12;
      for (let i = 0; i <= n; i++) {
        const a = (i / n) * Math.PI * 2, r = 17, P = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
        if (!i) { mane = `M${P[0].toFixed(1)},${P[1].toFixed(1)}`; continue; }
        const am = ((i - 0.5) / n) * Math.PI * 2, R = 21.5;
        mane += ` Q${(cx + R * Math.cos(am)).toFixed(1)},${(cy + R * Math.sin(am)).toFixed(1)} ${P[0].toFixed(1)},${P[1].toFixed(1)}`;
      }
      o = foot + sil([stem(57, 6, 14), disc(59, 18)], S.base) + `<path d="${disc(59, 18)}" fill="${S.bd}"/>`;
      o += sil([mane + 'Z'], side === 'w' ? '#ffc98a' : '#8a5a3e', 8);
      o += `<path d="M43,22 V12 L46.5,15.5 L50,10 L53.5,15.5 L57,12 V22 Z" fill="#ffd166" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
      o += `<path d="M48.6,2 H51.4 V4.6 H54 V7.4 H51.4 V10.5 H48.6 V7.4 H46 V4.6 H48.6 Z" fill="#ffd166" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
      o += sil([circ(50, 42, 12.5)], side === 'w' ? '#fff1d6' : '#c48a62', 7);
      o += face(50, 41, 5.5, 0.85) + `<path d="M47.6,45.5 L52.4,45.5 L50,48 Z" fill="#c9715a" stroke="${O}" stroke-width="1.4" stroke-linejoin="round"/>`;
      return svg(o);
    }
  }

  // ======== ROUND 4 (Jaime: Classic is the best set, but no yellow or pink details) ========
  // Plain two-tone: every detail is the piece's own colour, a shade darker (cream side) or lighter (cocoa side).
  // The cocoa is a step deeper than round 3 so it stands clear of the warm-wood board's dark squares.
  const PLAIN = {
    w: { f: '#fffaf2', d: '#ecd8c0', t: '#e2c9ad' },   // t = the detail tone
    b: { f: '#94603f', d: '#774a30', t: '#b98a66' },
  };
  const QPEARLS = [[30, 27], [40, 32], [50, 34], [60, 32], [70, 27]];
  const KBAND = 'M33,28 C35,19 42,15 50,15 C58,15 65,19 67,28 C60,25 55,24 50,24 C45,24 40,25 33,28 Z';
  function plainParts(t, S, parts) {
    const body = sil(parts[t], S.f);
    if (t === 'p') return body + `<path d="${COLLAR}" fill="${S.d}"/>`;
    if (t === 'r') return body + `<path d="${COLLAR}" fill="${S.d}"/><path d="M34,47 H66" stroke="${S.d}" stroke-width="4"/><path d="M45,76 V67 C45,63 55,63 55,67 V76 Z" fill="${S.d}"/><rect x="47.5" y="52" width="5" height="8" rx="2.5" fill="${S.d}"/>`;
    if (t === 'b') return body + `<path d="${COLLAR}" fill="${S.d}"/><path d="${disc(59, 15)}" fill="${S.d}"/>` + line('M57,24 L46,37', O, 3.6);
    if (t === 'q') return body + `<path d="${COLLAR}" fill="${S.d}"/><path d="${disc(55, 18)}" fill="${S.d}"/>` + QPEARLS.map(([x, y]) => dot(x, y, 4.2, S.t)).join('');
    if (t === 'k') return body + `<path d="${COLLAR}" fill="${S.d}"/><path d="${disc(53, 18)}" fill="${S.d}"/><path d="${KBAND}" fill="${S.t}"/>` + line('M33,28 C40,25 45,24 50,24 C55,24 60,25 67,28', O, 2.4) +
      `<path d="M50,16.5 L52.6,19.8 L50,23 L47.4,19.8 Z" fill="${S.f}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    if (t === 'n') return body + `<path d="${COLLAR}" fill="${S.d}"/>` + knightDetails(S, S.t);
  }
  // A · Classic, plain
  function plain(t, side) {
    const S = PLAIN[side], o = plainParts(t, S, C);
    return svg(t === 'p' ? scaleFromFoot(0.88, o) : o);
  }
  // B · Classic with the lion king, in the same two tones (mane = darker/lighter tone, crown and cross = body colour)
  function lionPlain(side) {
    const S = PLAIN[side];
    let mane = ''; const cx = 50, cy = 41, n = 12;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, r = 17, P = [cx + r * Math.cos(a), cy + r * Math.sin(a)];
      if (!i) { mane = `M${P[0].toFixed(1)},${P[1].toFixed(1)}`; continue; }
      const am = ((i - 0.5) / n) * Math.PI * 2, R = 21.5;
      mane += ` Q${(cx + R * Math.cos(am)).toFixed(1)},${(cy + R * Math.sin(am)).toFixed(1)} ${P[0].toFixed(1)},${P[1].toFixed(1)}`;
    }
    const maneC = side === 'w' ? S.t : S.d, faceC = side === 'w' ? S.f : S.t;
    let o = sil([BASE, COLLAR], S.f) + `<path d="${COLLAR}" fill="${S.d}"/>`;
    o += sil([stem(57, 6, 14), disc(59, 18)], S.f) + `<path d="${disc(59, 18)}" fill="${S.d}"/>`;
    o += sil([mane + 'Z'], maneC, 8);
    o += `<path d="M43,22 V12 L46.5,15.5 L50,10 L53.5,15.5 L57,12 V22 Z" fill="${S.f}" stroke="${O}" stroke-width="2.6" stroke-linejoin="round"/>`;
    o += `<path d="M48.6,2 H51.4 V4.6 H54 V7.4 H51.4 V10.5 H48.6 V7.4 H46 V4.6 H48.6 Z" fill="${S.f}" stroke="${O}" stroke-width="1.8" stroke-linejoin="round"/>`;
    o += sil([circ(50, 42, 12.5)], faceC, 7);
    o += `<ellipse cx="44.5" cy="41" rx="2.1" ry="2.5" fill="${O}"/><ellipse cx="55.5" cy="41" rx="2.1" ry="2.5" fill="${O}"/>`;
    o += `<ellipse cx="50" cy="47.6" rx="5.4" ry="3.6" fill="${side === 'w' ? S.d : S.f}" fill-opacity="${side === 'w' ? 1 : 0.45}"/>`;
    o += `<path d="M47.8,45.4 L52.2,45.4 L50,47.6 Z" fill="${O}" stroke="${O}" stroke-width="1.2" stroke-linejoin="round"/>`;
    o += line('M50,47.6 C49.6,49.6 47.6,50 46.6,49.2 M50,47.6 C50.4,49.6 52.4,50 53.4,49.2', O, 1.4);
    return svg(o);
  }
  function lion(t, side) { return t === 'k' ? lionPlain(side) : plain(t, side); }
  // C · Soft Staunton: the same set made rounder and chubbier, with bigger heads, rounded crenels, a round mitre
  // and a ball-tipped crown, drawn a little wider and lower with a thicker, softer outline.
  const CS = {
    p: [BASE, COLLAR, stem(58, 6, 13), disc(59, 17), circ(50, 39, 17)],
    r: [BASE, COLLAR, 'M30,76 C31,64 33,54 35,46 H65 C67,54 69,64 70,76 Z', 'M28,47 V27 C28,20 39,20 39,27 V30 H44 V27 C44,20 56,20 56,27 V30 H61 V27 C61,20 72,20 72,27 V47 Z'],
    b: [BASE, COLLAR, stem(60, 6, 12), disc(61, 16), 'M50,16 C63,22 70,34 68,45 C66,54 59,58 50,58 C41,58 34,54 32,45 C30,34 37,22 50,16 Z', circ(50, 11, 6)],
    q: [BASE, COLLAR, stem(55, 7, 15), disc(57, 19), 'M34,54 C31,46 29,38 29,29 C37,33 44,35 50,35 C56,35 63,33 71,29 C71,38 69,46 66,54 Z', circ(50, 22, 7.5)],
    k: [BASE, COLLAR, stem(53, 7, 15), disc(55, 19), 'M35,52 C33,44 32,36 32,28 C40,31 45,32 50,32 C55,32 60,31 68,28 C68,36 67,44 65,52 Z', 'M33,28 C35,19 42,15 50,15 C58,15 65,19 67,28 C60,25 55,24 50,24 C45,24 40,25 33,28 Z', 'M47,2 C47,1 48,0.5 50,0.5 C52,0.5 53,1 53,2 V5 H56 C57.5,5 58,6 58,8 C58,10 57.5,11 56,11 H53 V16 H47 V11 H44 C42.5,11 42,10 42,8 C42,6 42.5,5 44,5 H47 Z'],
    n: C.n,
  };
  function soft(t, side) {
    const S = PLAIN[side];
    let o = plainParts(t, S, CS).replace(/stroke-width="9"/g, 'stroke-width="10.5"');
    if (t === 'p') o = o.replace(/<path d="M40,32[^>]*>/, '');
    return svg(`<g transform="translate(50,94) scale(1.06,0.95) translate(-50,-94)">${t === 'p' ? scaleFromFoot(0.9, o) : o}</g>`);
  }

  window.Directions = {
    plain: { label: 'A · Classic, plain', note: 'Round-3 Classic with no yellow or pink. Crown band, cross jewel and queen pearls are the piece\'s own colour, one tone darker on cream and lighter on cocoa. Cocoa is a step deeper for the wood board.', piece: plain },
    lion: { label: 'B · Classic with the lion king', note: 'The plain set, with the lion as the king, in the same two tones: mane in the detail tone, crown and cross in the body colour, a tiny muzzle and dot eyes. No pink or gold.', piece: lion },
    soft: { label: 'C · Soft Staunton', note: 'The plain set made rounder: chubbier and a little lower, bigger heads, rounded crenels, a fuller mitre and ball-tipped crown, and a thicker, softer outline.', piece: soft },
    classic: { label: '1 · Classic shapes', note: 'Chunky Staunton silhouettes, no faces. Cute from shape and small details: gold crown and pink jewel, the bishop\'s slit, crenels and a little door.', piece: classic },
    ornament: { label: '2 · Little touches', note: 'The classic shapes, each with one tiny ornament: a bow on the pawn, a flag on the rook, a flower on the bishop and knight, a heart on the queen, a bow on the king.', piece: ornament },
    toy: { label: '3 · Wooden toys', note: 'Rounded geometric blocks with painted stripes, like a cosy wooden toy set. Birch and pink/mint vs walnut and butter/sky.', piece: toy },
    animal: { label: '4 · Animal pieces', note: 'The animal makes the role: chick pawn, pony knight, bunny bishop (ears form the mitre and its slit), bear peeking over the rook wall, cat queen in a tiara, lion king with crown and cross.', piece: animal },
  };
})();
