// Chef Rory the lion, drawn as an SVG picture (one per pose) and loaded into the game as images.
// Box: 220 x 360, viewBox "0 -44 220 360"; his feet are at y = 308.

const RORY = {
  W: 220, H: 360, FEET: 308, TOP: -44,
  // [legs, arms] for each picture
  poses: {
    idle: ['stand', 'idle'], walkA: ['spread', 'swingA'], walkB: ['together', 'swingB'],
    carry: ['stand', 'carry'], carryA: ['spread', 'carry'], carryB: ['together', 'carry'],
  },
};

(function () {
  const OL = '#5b3b1f';
  function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  const DEFS = `<defs>
    <radialGradient id="fur" cx="40%" cy="32%" r="75%"><stop offset="0" stop-color="#f0bf55"/><stop offset=".6" stop-color="#dca23a"/><stop offset="1" stop-color="#c48a26"/></radialGradient>
    <linearGradient id="limb" x1="0" x2="1"><stop offset="0" stop-color="#e4ab42"/><stop offset=".55" stop-color="#d49a33"/><stop offset="1" stop-color="#b98022"/></linearGradient>
    <radialGradient id="mane" cx="50%" cy="45%" r="60%"><stop offset=".45" stop-color="#f6cf72"/><stop offset="1" stop-color="#e0a947"/></radialGradient>
    <radialGradient id="maneBack" cx="50%" cy="45%" r="60%"><stop offset=".4" stop-color="#e6b14e"/><stop offset="1" stop-color="#c78f2c"/></radialGradient>
    <linearGradient id="apron" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".7" stop-color="#f6f3ee"/><stop offset="1" stop-color="#e6e0d8"/></linearGradient>
    <linearGradient id="hat" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffffff"/><stop offset=".65" stop-color="#f7f4ef"/><stop offset="1" stop-color="#e3ddd5"/></linearGradient>
    <radialGradient id="muzzle" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#fffdf8"/><stop offset="1" stop-color="#efe5d4"/></radialGradient>
    <linearGradient id="scarf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0605a"/><stop offset="1" stop-color="#c63c3a"/></linearGradient>
    <filter id="soft" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
  </defs>`;

  function limb(x1, y1, cx, cy, x2, y2, w, paw) {
    return `<path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" stroke="${OL}" stroke-width="${w + 5}" stroke-linecap="round" fill="none"/>
      <path d="M${x1},${y1} Q${cx},${cy} ${x2},${y2}" stroke="url(#limb)" stroke-width="${w}" stroke-linecap="round" fill="none"/>
      <path d="M${x1 - 3},${y1 + 4} Q${cx - 3},${cy} ${x2 - 3},${y2 - 3}" stroke="#f3c868" stroke-opacity=".55" stroke-width="${w * 0.25}" stroke-linecap="round" fill="none"/>
      ${paw ? `<ellipse cx="${x2}" cy="${y2}" rx="${w * 0.62}" ry="${w * 0.55}" fill="#d9a038" stroke="${OL}" stroke-width="2.5"/>` : ''}`;
  }

  function maneTufts(cx, cy, rIn, rOut, n, seed, fill) {
    const R = rng(seed); let d = '';
    for (let i = 0; i < n; i++) {
      const a0 = (i / n) * Math.PI * 2, a1 = ((i + 0.5) / n) * Math.PI * 2 + (R() - 0.5) * 0.25, a2 = ((i + 1) / n) * Math.PI * 2;
      const ro = rOut * (0.9 + R() * 0.18);
      const p0 = [cx + Math.cos(a0) * rIn, cy + Math.sin(a0) * rIn * 0.95];
      const tip = [cx + Math.cos(a1) * ro, cy + Math.sin(a1) * ro * 0.95];
      const p2 = [cx + Math.cos(a2) * rIn, cy + Math.sin(a2) * rIn * 0.95];
      const bend = (R() - 0.5) * 16;
      if (i === 0) d += `M${p0[0].toFixed(1)},${p0[1].toFixed(1)}`;
      d += ` Q${(p0[0] + tip[0]) / 2 + bend},${(p0[1] + tip[1]) / 2 - 4} ${tip[0].toFixed(1)},${tip[1].toFixed(1)} Q${(tip[0] + p2[0]) / 2 - bend},${(tip[1] + p2[1]) / 2 + 3} ${p2[0].toFixed(1)},${p2[1].toFixed(1)}`;
    }
    return `<path d="${d}Z" fill="${fill}" stroke="${OL}" stroke-width="2.6" stroke-linejoin="round"/>`;
  }

  function maneStrands(cx, cy, seed) {
    const R = rng(seed); let s = '';
    for (let i = 0; i < 26; i++) {
      const a = R() * Math.PI * 2, r1 = 44 + R() * 8, r2 = 58 + R() * 12;
      s += `<path d="M${cx + Math.cos(a) * r1},${cy + Math.sin(a) * r1} Q${cx + Math.cos(a + 0.15) * (r1 + r2) / 2},${cy + Math.sin(a + 0.15) * (r1 + r2) / 2} ${cx + Math.cos(a + 0.05) * r2},${cy + Math.sin(a + 0.05) * r2}" stroke="${R() > 0.5 ? '#fbe2a0' : '#c99032'}" stroke-width="1.6" stroke-linecap="round" fill="none" opacity=".8"/>`;
    }
    // a few flyaway hairs: well loved and messy
    s += `<path d="M${cx - 30},${cy - 62} q-6,-14 4,-22" stroke="${OL}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
          <path d="M${cx + 52},${cy - 30} q16,-6 18,-18" stroke="${OL}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    return s;
  }

  function svg(legs, arms) {
    const hx = 110, hy = 98;
    let s = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="360" viewBox="0 -44 220 360">${DEFS}`;
    s += `<ellipse cx="110" cy="308" rx="${legs === 'spread' ? 56 : 48}" ry="9" fill="#5a3d3a" opacity=".16"/>`;
    // tail
    s += `<path d="M150,232 C188,236 196,206 184,188" stroke="${OL}" stroke-width="10" fill="none" stroke-linecap="round"/>
          <path d="M150,232 C188,236 196,206 184,188" stroke="#d49a33" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M184,190 q-10,-14 -2,-22 q2,10 10,8 q6,12 -8,14Z" fill="#e8b04d" stroke="${OL}" stroke-width="2.4" stroke-linejoin="round"/>`;
    // legs
    if (legs === 'spread') s += limb(96, 228, 82, 262, 72, 296, 26, true) + limb(126, 228, 140, 266, 146, 298, 26, true);
    else if (legs === 'together') s += limb(96, 228, 98, 262, 98, 290, 26, true) + limb(126, 228, 124, 264, 124, 298, 26, true);
    else s += limb(94, 228, 92, 266, 90, 298, 26, true) + limb(126, 228, 128, 266, 130, 298, 26, true);
    // back arm, behind the body, while walking
    if (arms === 'swingA') s += limb(142, 152, 160, 182, 160, 214, 20, true);
    // body
    s += `<path d="M80,148 C66,180 62,214 74,236 C90,250 130,250 146,236 C158,214 154,180 140,148 Z" fill="url(#fur)" stroke="${OL}" stroke-width="3"/>`;
    // apron: bib + skirt, crisp white
    s += `<path d="M90,154 L130,154 L132,190 C146,196 150,220 146,248 C128,256 92,256 74,248 C70,220 74,196 88,190 Z" fill="url(#apron)" stroke="#bdb5aa" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M88,192 L132,192" stroke="#d8d1c6" stroke-width="2"/>
          <path d="M72,196 q-10,4 -14,12 M148,196 q10,4 14,12" stroke="#e9e3da" stroke-width="3" stroke-linecap="round" fill="none"/>
          <rect x="98" y="214" width="26" height="20" rx="5" fill="none" stroke="#d1c9be" stroke-width="2"/>
          <path d="M104,166 l12,0 l-6,13 Z" fill="#ffd25e" stroke="#c9862a" stroke-width="1.4" stroke-linejoin="round"/><circle cx="108" cy="169" r="1.6" fill="#d8402f"/><circle cx="112.5" cy="170" r="1.4" fill="#d8402f"/>
          <path d="M96,156 q-2,40 -14,84" stroke="#fff" stroke-width="3" opacity=".7" fill="none"/>`;
    // front arms
    if (arms === 'carry') {
      s += limb(80, 152, 58, 176, 66, 196, 20, false) + limb(140, 152, 162, 176, 154, 196, 20, false);
      s += `<ellipse cx="62" cy="194" rx="12" ry="10" fill="#d9a038" stroke="${OL}" stroke-width="2.5"/><ellipse cx="158" cy="194" rx="12" ry="10" fill="#d9a038" stroke="${OL}" stroke-width="2.5"/>`;
    } else if (arms === 'swingA') {
      s += limb(80, 152, 62, 186, 70, 222, 20, true);
    } else if (arms === 'swingB') {
      s += limb(80, 152, 64, 192, 68, 232, 20, true) + limb(140, 152, 156, 192, 152, 232, 20, true);
    } else {
      // one long floppy arm hanging, one paw on the hip: a bit of swagger
      s += limb(80, 152, 60, 196, 64, 238, 20, true) + limb(140, 152, 172, 182, 150, 210, 20, true);
    }
    // mane (behind the head)
    s += maneTufts(hx, hy + 8, 48, 66, 30, 7, 'url(#maneBack)') + maneTufts(hx, hy + 4, 44, 58, 26, 11, 'url(#mane)') + maneStrands(hx, hy + 2, 3);
    // red kerchief under the chin
    s += `<path d="M82,134 Q110,148 138,134 L134,150 Q110,162 86,150 Z" fill="url(#scarf)" stroke="#8e2a28" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="M122,150 l14,18 l-17,-2 Z" fill="#e0504c" stroke="#8e2a28" stroke-width="2" stroke-linejoin="round"/>
          <circle cx="96" cy="146" r="1.6" fill="#fff" opacity=".8"/><circle cx="108" cy="151" r="1.6" fill="#fff" opacity=".8"/><circle cx="122" cy="148" r="1.6" fill="#fff" opacity=".8"/>`;
    // ears
    s += `<circle cx="${hx - 36}" cy="${hy - 32}" r="13" fill="url(#fur)" stroke="${OL}" stroke-width="2.6"/><circle cx="${hx - 36}" cy="${hy - 31}" r="7" fill="#f6d9a0"/>
          <circle cx="${hx + 36}" cy="${hy - 32}" r="13" fill="url(#fur)" stroke="${OL}" stroke-width="2.6"/><circle cx="${hx + 36}" cy="${hy - 31}" r="7" fill="#f6d9a0"/>`;
    // head
    s += `<ellipse cx="${hx}" cy="${hy}" rx="44" ry="40" fill="url(#fur)" stroke="${OL}" stroke-width="3"/>
          <ellipse cx="${hx - 16}" cy="${hy - 22}" rx="16" ry="7" fill="#fff" opacity=".25" filter="url(#soft)"/>`;
    // messy fringe peeking under the hat
    s += `<path d="M${hx - 26},${hy - 34} q6,14 14,4 q4,12 12,2 q6,10 14,-2 q6,8 12,-4" fill="#f2c763" stroke="${OL}" stroke-width="2.2" stroke-linejoin="round"/>`;
    // face: bead eyes, one cocky raised brow, cream muzzle, black nose, smirk
    // eyes are the house tall ovals, scaled from the old 4.2 bead (k = 4.2 / 6.2)
    const eye = (x, y, k = 4.2 / 6.2) => `<ellipse cx="${x}" cy="${+(y - k).toFixed(2)}" rx="${+(5.33 * k).toFixed(2)}" ry="${+(10.4 * k).toFixed(2)}" fill="#1d1715"/><circle cx="${+(x + 1.82 * k).toFixed(2)}" cy="${+(y - 5.68 * k).toFixed(2)}" r="${+(1.71 * k).toFixed(2)}" fill="#fff"/>`;
    s += `<path d="M${hx - 24},${hy - 12} q8,-4 14,0" stroke="#8a5a1c" stroke-width="3" stroke-linecap="round" fill="none"/>
          <path d="M${hx + 10},${hy - 12} q8,-7 15,-2" stroke="#8a5a1c" stroke-width="3" stroke-linecap="round" fill="none"/>
          ${eye(hx - 17, hy + 1)}
          ${eye(hx + 17, hy)}
          <ellipse cx="${hx + 2}" cy="${hy + 21}" rx="23" ry="16" fill="url(#muzzle)" stroke="#cdbfa8" stroke-width="2"/>
          <path d="M${hx - 6},${hy + 11} q8,-3 16,0 q0,7 -8,10 q-8,-3 -8,-10Z" fill="#1f1a17" stroke="#1f1a17" stroke-width="1.5" stroke-linejoin="round"/>
          <ellipse cx="${hx}" cy="${hy + 12.5}" rx="3" ry="1.3" fill="#fff" opacity=".6"/>
          <path d="M${hx + 2},${hy + 21} v4" stroke="#5a3d3a" stroke-width="2" stroke-linecap="round"/>
          <path d="M${hx - 8},${hy + 26} q8,4 12,0 q6,0 12,-7" stroke="#5a3d3a" stroke-width="2.4" stroke-linecap="round" fill="none"/>
          <circle cx="${hx - 10}" cy="${hy + 22}" r="1" fill="#b8a78c"/><circle cx="${hx - 13}" cy="${hy + 26}" r="1" fill="#b8a78c"/><circle cx="${hx + 15}" cy="${hy + 22}" r="1" fill="#b8a78c"/>`;
    // tall chef hat, tilted
    s += `<g transform="rotate(-9 ${hx} ${hy - 36})">
          <rect x="${hx - 30}" y="${hy - 52}" width="60" height="20" rx="6" fill="url(#hat)" stroke="#bdb5aa" stroke-width="2.4"/>
          <path d="M${hx - 28},${hy - 50} L${hx - 30},${hy - 92} C${hx - 50},${hy - 96} ${hx - 44},${hy - 128} ${hx - 22},${hy - 120} C${hx - 16},${hy - 140} ${hx + 16},${hy - 140} ${hx + 22},${hy - 120} C${hx + 44},${hy - 128} ${hx + 50},${hy - 96} ${hx + 30},${hy - 92} L${hx + 28},${hy - 50} Z" fill="url(#hat)" stroke="#bdb5aa" stroke-width="2.4" stroke-linejoin="round"/>
          <path d="M${hx - 12},${hy - 54} L${hx - 14},${hy - 96} M${hx + 10},${hy - 54} L${hx + 12},${hy - 96}" stroke="#e4ded5" stroke-width="2" fill="none"/>
          <path d="M${hx - 30},${hy - 108} q6,-12 18,-10" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>
          </g>`;
    return s + '</svg>';
  }

  RORY.svg = svg;

  // Queue every pose for loading in a scene's preload(), rasterized sharp enough for the screen.
  RORY.preload = function (scene, height) {
    const h = Math.round(height || 520), w = Math.round(h * RORY.W / RORY.H);
    for (const [key, [legs, arms]] of Object.entries(RORY.poses)) {
      if (scene.textures.exists('rory-' + key)) continue;
      const url = URL.createObjectURL(new Blob([svg(legs, arms)], { type: 'image/svg+xml' }));
      scene.load.svg('rory-' + key, url, { width: w, height: h });
    }
  };
})();
