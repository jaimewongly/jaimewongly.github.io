// Illustrated kitchen art, drawn as SVG pictures in code and loaded into the game as images:
// the room, ovens, dough makers, tables, bins, trash, size buttons, pizzas, toppings and customers.
// ART.preload(scene) queues them all once; later scenes reuse the loaded images.

const ART = { RES: Math.min(3, Math.max(1.5, (window.devicePixelRatio || 1) * 1.25)) };

(function () {
  // ---------- small helpers ----------
  function shade(hexStr, amt) {
    const n = parseInt(hexStr.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const t = amt < 0 ? 0 : 255, p = Math.abs(amt);
    r = Math.round(r + (t - r) * p); g = Math.round(g + (t - g) * p); b = Math.round(b + (t - b) * p);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function rng(seed) { return () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  const f = n => +n.toFixed(1);
  const svg = (w, h, vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}">${body}</svg>`;
  const BLUR = (id, d) => `<filter id="${id}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${d}"/></filter>`;

  // ---------- toppings (viewBox -20 -20 40 40, about 15 across the middle) ----------
  const TOPPING_SVG = {
    pepperoni: () => `<defs><radialGradient id="g" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#f06a52"/><stop offset=".6" stop-color="#d8402f"/><stop offset="1" stop-color="#a92b20"/></radialGradient></defs>
      <circle r="15.5" cy="1.6" fill="#7a1c14" opacity=".35"/>
      <circle r="15" fill="url(#g)" stroke="#8a2218" stroke-width="1.4"/>
      <circle r="12" fill="none" stroke="#f07a62" stroke-opacity=".5" stroke-width="1.6"/>
      ${[[-6, -3, 2.2], [4, -7, 1.8], [7, 3, 2.4], [-3, 7, 2], [-8, 4, 1.5], [1, 1, 1.6]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.75}" fill="#f6a493" opacity=".85"/>`).join('')}
      <ellipse cx="-5" cy="-7" rx="6" ry="2.8" fill="#fff" opacity=".5" transform="rotate(-28 -5 -7)"/><circle cx="-9" cy="-2.5" r="1.3" fill="#fff" opacity=".8"/>`,
    mushroom: () => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7ead8"/><stop offset="1" stop-color="#dcc29e"/></linearGradient></defs>
      <path d="M-15,3 C-15,-9 -8,-14 0,-14 C8,-14 15,-9 15,3 C10,4 7,3 5.5,3 L6,12 C6,15 -6,15 -6,12 L-5.5,3 C-7,3 -10,4 -15,3Z" fill="url(#g)" stroke="#8a6446" stroke-width="1.4" stroke-linejoin="round"/>
      <path d="M-14.6,1.5 C-14.6,-9 -8,-13.4 0,-13.4 C8,-13.4 14.6,-9 14.6,1.5" fill="none" stroke="#a87650" stroke-width="2.8"/>
      ${[-11, -8.5, -6, 6, 8.5, 11].map(x => `<path d="M${x},2.6 l${x < 0 ? 0.8 : -0.8},2" stroke="#c39e74" stroke-width="1"/>`).join('')}
      <ellipse cx="-5" cy="-8" rx="4.5" ry="2" fill="#fff" opacity=".55"/>`,
    olive: () => `<defs><radialGradient id="g" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#6a5d75"/><stop offset=".55" stop-color="#3a3242"/><stop offset="1" stop-color="#1f1a25"/></radialGradient></defs>
      <path d="M0,-11 A11,11 0 1 1 0,11 A11,11 0 1 1 0,-11Z M0,-4.4 A4.4,4.4 0 1 0 0,4.4 A4.4,4.4 0 1 0 0,-4.4Z" fill="url(#g)" fill-rule="evenodd" stroke="#15111a" stroke-width="1.2"/>
      <circle r="5" fill="none" stroke="#7d6f86" stroke-opacity=".7" stroke-width="1.2"/>
      <path d="M-8,-3 A8.4,8.4 0 0 1 -2,-8.2" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" fill="none"/>`,
    pepper: () => {
      const pts = [];
      for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2, r = 12 * (1 + 0.12 * Math.cos(3 * a + 0.4)); pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
      const d = 'M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join(' L') + 'Z';
      return `<path d="${d}" fill="none" stroke="#1f6e2f" stroke-width="7.5" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#3fa24a" stroke-width="5" stroke-linejoin="round"/>
        <path d="${d}" fill="none" stroke="#a8e08f" stroke-width="1.5" transform="scale(.86)" stroke-linejoin="round"/>
        <path d="M-9,-6 A11,11 0 0 1 -1,-11.5" stroke="#fff" stroke-opacity=".7" stroke-width="1.8" stroke-linecap="round" fill="none"/>`;
    },
    pineapple: () => `<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0a0"/><stop offset=".5" stop-color="#ffd24d"/><stop offset="1" stop-color="#f0ad2a"/></linearGradient></defs>
      <path d="M-13,9 Q-14,-1 -6,-11 Q0,-15 6,-11 Q14,-1 13,9 Q0,13 -13,9Z" fill="url(#g)" stroke="#c8861a" stroke-width="1.4" stroke-linejoin="round"/>
      ${[-9, -4.5, 0, 4.5, 9].map(x => `<path d="M0,12 L${x},-8" stroke="#e39a1f" stroke-opacity=".5" stroke-width=".9"/>`).join('')}
      <ellipse cx="-3" cy="-7" rx="5" ry="2" fill="#fff" opacity=".55"/>`,
    basil: () => `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#63c46c"/><stop offset=".5" stop-color="#2e8b45"/><stop offset="1" stop-color="#1f6b35"/></linearGradient></defs>
      <path d="M-14,0 C-11,-8 3,-11 15,0 C3,11 -11,8 -14,0Z" fill="url(#g)" stroke="#1b5a2b" stroke-width="1.3" stroke-linejoin="round"/>
      <path d="M-14,0 Q0,-0.8 13,0" stroke="#a7e6a0" stroke-opacity=".8" stroke-width="1.1" fill="none"/>
      ${[-7, -1, 5].map(x => `<path d="M${x},-0.4 q3,-3 6,-4 M${x},0.4 q3,3 6,4" stroke="#a7e6a0" stroke-opacity=".6" stroke-width=".8" fill="none"/>`).join('')}
      <ellipse cx="-2" cy="-4.5" rx="6" ry="1.6" fill="#fff" opacity=".4" transform="rotate(-8 -2 -4.5)"/>
      <path d="M-14,0 L-18,1" stroke="#2c7a3c" stroke-width="1.6" stroke-linecap="round"/>`,
  };
  ART.toppingSVG = id => svg(64, 64, '-20 -20 40 40', TOPPING_SVG[id]());

  // ---------- pizza bases (viewBox -80 -80 160 160, radius 72) ----------
  // Same geometry as the game: whole = circle; half = flat side down; quarter = corner bottom-left.
  function shapePath(size, r) {
    if (size === 4) return `M0,${-r} A${r},${r} 0 1 1 0,${r} A${r},${r} 0 1 1 0,${-r}Z`;
    if (size === 2) { const cy = r * 0.32; return `M${-r},${f(cy)} A${r},${r} 0 0 1 ${r},${f(cy)}Z`; }
    const cx = -r * 0.42, cy = r * 0.42;
    return `M${f(cx)},${f(cy)} L${f(cx)},${f(cy - r)} A${r},${r} 0 0 1 ${f(cx + r)},${f(cy)}Z`;
  }
  function shapeCentre(size, r) {
    if (size === 2) return [0, r * 0.32];
    if (size === 1) return [-r * 0.42, r * 0.42];
    return [0, 0];
  }
  ART.pizzaSVG = function (size, baked) {
    const R = 72, [cx, cy] = shapeCentre(size, R);
    const inner = k => `transform="translate(${f(cx)} ${f(cy)}) scale(${k}) translate(${f(-cx)} ${f(-cy)})"`;
    const S = shapePath(size, R);
    const rnd = rng(size * 7 + (baked ? 3 : 1));
    let cheese = '';
    if (baked) {
      // melty cheese: browned spots and a few bubbles
      for (let i = 0; i < 14; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 56;
        cheese += `<ellipse cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" rx="${f(5 + rnd() * 7)}" ry="${f(4 + rnd() * 5)}" fill="url(#brown)"/>`;
      }
      for (let i = 0; i < 8; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 52, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d, r = 2.5 + rnd() * 3;
        cheese += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff3c2" opacity=".75"/><path d="M${f(x - r * 0.6)},${f(y - r * 0.2)} a${f(r * 0.7)},${f(r * 0.7)} 0 0 1 ${f(r * 0.9)},${f(-r * 0.5)}" stroke="#fff" stroke-width="1" fill="none" opacity=".9"/>`;
      }
      cheese += `<ellipse cx="${f(cx - 18)}" cy="${f(cy - 20)}" rx="30" ry="13" fill="#fff" opacity=".22" filter="url(#b6)"/>`;
    } else {
      // fresh shredded mozzarella
      for (let i = 0; i < 90; i++) {
        const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd()) * 56, x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
        const ang = rnd() * Math.PI, L = 5 + rnd() * 6, dx = Math.cos(ang) * L / 2, dy = Math.sin(ang) * L / 2;
        const col = ['#fff8dc', '#fff0b8', '#ffe8a0', '#fffbea'][i % 4];
        cheese += `<path d="M${f(x - dx + 0.6)},${f(y - dy + 1.2)} L${f(x + dx + 0.6)},${f(y + dy + 1.2)}" stroke="#c98f2a" stroke-opacity=".3" stroke-width="3.6" stroke-linecap="round"/><path d="M${f(x - dx)},${f(y - dy)} L${f(x + dx)},${f(y + dy)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
      }
    }
    let crustBits = '';
    const crustRnd = rng(size * 13 + 5);
    for (let i = 0; i < 10; i++) {
      const a = crustRnd() * Math.PI * 2, d = 64 + crustRnd() * 4;
      crustBits += baked
        ? `<ellipse cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" rx="${f(3 + crustRnd() * 3)}" ry="${f(2 + crustRnd() * 2)}" fill="#9c5a24" opacity=".45" filter="url(#b1)"/>`
        : `<circle cx="${f(cx + Math.cos(a) * d)}" cy="${f(cy + Math.sin(a) * d)}" r="${f(1 + crustRnd() * 1.4)}" fill="#fff" opacity=".7"/>`;
    }
    const body = `<defs>
        ${BLUR('b1', 1)}${BLUR('b3', 3)}${BLUR('b6', 6)}
        <radialGradient id="crust" cx="50%" cy="45%" r="55%"><stop offset=".75" stop-color="${baked ? '#f6cd84' : '#fbecd0'}"/><stop offset=".92" stop-color="${baked ? '#e6a557' : '#f4dbaf'}"/><stop offset="1" stop-color="${baked ? '#c27d36' : '#e3c08a'}"/></radialGradient>
        <radialGradient id="sauce" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="${baked ? '#d8432f' : '#e8513a'}"/><stop offset="1" stop-color="${baked ? '#a8291c' : '#c3301f'}"/></radialGradient>
        <radialGradient id="melt" cx="42%" cy="36%" r="62%"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#ffe08a"/><stop offset="1" stop-color="#f6bd4a"/></radialGradient>
        <radialGradient id="brown"><stop offset="0" stop-color="#b8682a" stop-opacity=".7"/><stop offset=".6" stop-color="#d18a3e" stop-opacity=".4"/><stop offset="1" stop-color="#e9a24f" stop-opacity="0"/></radialGradient>
        <clipPath id="cheeseClip"><path d="${S}" ${inner(0.8)}/></clipPath>
        <clipPath id="crustClip"><path d="${S}"/></clipPath>
      </defs>
      <path d="${S}" fill="#5a2a10" opacity=".28" transform="translate(0 5)" filter="url(#b3)"/>
      <path d="${S}" fill="url(#crust)" stroke="${baked ? '#a86428' : '#d4ad74'}" stroke-width="2.4" stroke-linejoin="round"/>
      <g clip-path="url(#crustClip)">${crustBits}
      <path d="M${f(cx - R * 0.6)},${f(cy - R * 0.62)} A${R * 0.86},${R * 0.86} 0 0 1 ${f(cx + R * 0.1)},${f(cy - R * 0.85)}" stroke="#fff" stroke-opacity=".45" stroke-width="4" stroke-linecap="round" fill="none"/></g>
      <path d="${S}" fill="url(#sauce)" ${inner(0.86)}/>
      ${baked
        ? `<path d="${S}" fill="url(#melt)" ${inner(0.8)} stroke="#e3a43a" stroke-opacity=".6" stroke-width="1.5"/>`
        : `<path d="${S}" fill="#f3e1b4" opacity=".35" ${inner(0.8)}/>`}
      <g clip-path="url(#cheeseClip)">${cheese}</g>`;
    return svg(200, 200, '-80 -80 160 160', body);
  };

  // ---------- customers (head radius 50; viewBox -80 -100 160 200) ----------
  // moods: wait, meh, grumpy, happy, wow
  ART.critterSVG = function (c, mood) {
    const R = 50, fur = c.fur, inner = c.inner, shirt = c.shirt;
    const ol = shade(fur, -0.55), dark = '#3a2a2e';
    const k = (n) => f(n * R);
    let s = `<defs>
      <radialGradient id="fur" cx="38%" cy="30%" r="75%"><stop offset="0" stop-color="${shade(fur, 0.35)}"/><stop offset=".65" stop-color="${fur}"/><stop offset="1" stop-color="${shade(fur, -0.12)}"/></radialGradient>
      <radialGradient id="inner" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${shade(inner, 0.3)}"/><stop offset="1" stop-color="${inner}"/></radialGradient>
      <linearGradient id="shirt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(shirt, 0.25)}"/><stop offset="1" stop-color="${shade(shirt, -0.12)}"/></linearGradient>
      <radialGradient id="eye" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#4a3a40"/><stop offset="1" stop-color="#1b1216"/></radialGradient>
      ${BLUR('b2', 2)}${BLUR('b4', 4)}
    </defs>`;
    const st = `stroke="${ol}" stroke-width="3" stroke-linejoin="round"`;
    // shirt / body
    s += `<rect x="${k(-1.05)}" y="${k(0.7)}" width="${k(2.1)}" height="${k(1.3)}" rx="${k(0.6)}" fill="url(#shirt)" ${st}/>
      <path d="M${k(-0.32)},${k(0.82)} L0,${k(1.08)} L${k(0.32)},${k(0.82)}" stroke="#fff" stroke-width="3.5" fill="none" stroke-linejoin="round" opacity=".9"/>`;
    // ears behind the head
    switch (c.kind) {
      case 'bunny':
        s += `<ellipse cx="${k(-0.42)}" cy="${k(-1.05)}" rx="${k(0.25)}" ry="${k(0.66)}" fill="url(#fur)" ${st} transform="rotate(-8 ${k(-0.42)} ${k(-1.05)})"/>
              <ellipse cx="${k(-0.42)}" cy="${k(-1.0)}" rx="${k(0.12)}" ry="${k(0.47)}" fill="url(#inner)" transform="rotate(-8 ${k(-0.42)} ${k(-1.05)})"/>
              <ellipse cx="${k(0.42)}" cy="${k(-1.05)}" rx="${k(0.25)}" ry="${k(0.66)}" fill="url(#fur)" ${st} transform="rotate(10 ${k(0.42)} ${k(-1.05)})"/>
              <ellipse cx="${k(0.42)}" cy="${k(-1.0)}" rx="${k(0.12)}" ry="${k(0.47)}" fill="url(#inner)" transform="rotate(10 ${k(0.42)} ${k(-1.05)})"/>`;
        break;
      case 'bear':
        s += [-1, 1].map(d => `<circle cx="${k(0.72 * d)}" cy="${k(-0.68)}" r="${k(0.36)}" fill="url(#fur)" ${st}/><circle cx="${k(0.72 * d)}" cy="${k(-0.66)}" r="${k(0.19)}" fill="url(#inner)"/>`).join('');
        break;
      case 'mouse':
        s += [-1, 1].map(d => `<circle cx="${k(0.82 * d)}" cy="${k(-0.62)}" r="${k(0.5)}" fill="url(#fur)" ${st}/><circle cx="${k(0.82 * d)}" cy="${k(-0.6)}" r="${k(0.31)}" fill="url(#inner)"/>`).join('');
        break;
      case 'cat': case 'fox': {
        const tall = c.kind === 'fox' ? 1.25 : 1;
        s += [-1, 1].map(d => `<path d="M${k(0.95 * d)},${k(-0.2)} Q${k(0.98 * d)},${k(-0.8 * tall)} ${k(0.8 * d)},${k(-1.15 * tall)} Q${k(0.5 * d)},${k(-1.0 * tall)} ${k(0.2 * d)},${k(-0.8)} Z" fill="url(#fur)" ${st}/>
          <path d="M${k(0.78 * d)},${k(-0.45)} Q${k(0.8 * d)},${k(-0.8 * tall)} ${k(0.74 * d)},${k(-0.98 * tall)} Q${k(0.52 * d)},${k(-0.88 * tall)} ${k(0.38 * d)},${k(-0.78)} Z" fill="url(#inner)"/>
          ${c.kind === 'fox' ? `<path d="M${k(0.8 * d)},${k(-1.15 * tall)} L${k(0.86 * d)},${k(-0.92 * tall)} L${k(0.64 * d)},${k(-1.04 * tall)} Z" fill="#4a3035"/>` : ''}`).join('');
        break;
      }
      case 'pig':
        s += [-1, 1].map(d => `<path d="M${k(0.9 * d)},${k(-0.35)} Q${k(1.0 * d)},${k(-0.9)} ${k(0.95 * d)},${k(-1.0)} Q${k(0.6 * d)},${k(-0.98)} ${k(0.3 * d)},${k(-0.88)} Z" fill="url(#inner)" ${st}/>`).join('');
        break;
      case 'frog':
        s += [-1, 1].map(d => `<circle cx="${k(0.48 * d)}" cy="${k(-0.75)}" r="${k(0.4)}" fill="url(#fur)" ${st}/>`).join('');
        break;
      case 'duck':
        s += `<path d="M${k(-0.1)},${k(-0.92)} q${k(-0.16)},${k(-0.32)} ${k(0.04)},${k(-0.5)} q${k(0.02)},${k(0.2)} ${k(0.16)},${k(0.12)} q${k(0.02)},${k(0.22)} ${k(-0.2)},${k(0.38)}Z" fill="url(#fur)" ${st}/>`;
        break;
    }
    // head
    s += `<circle r="${R}" fill="url(#fur)" ${st}/>
      <ellipse cx="${k(-0.32)}" cy="${k(-0.5)}" rx="${k(0.34)}" ry="${k(0.16)}" fill="#fff" opacity=".35" filter="url(#b2)"/>`;
    if (c.kind === 'fox') s += `<path d="M${k(-0.95)},${k(0.1)} Q${k(-0.5)},${k(0.95)} 0,${k(0.9)} Q${k(0.5)},${k(0.95)} ${k(0.95)},${k(0.1)} Q${k(0.4)},${k(0.3)} 0,${k(0.15)} Q${k(-0.4)},${k(0.3)} ${k(-0.95)},${k(0.1)}Z" fill="url(#inner)"/>`;
    if (c.kind === 'bear') s += `<ellipse cy="${k(0.38)}" rx="${k(0.4)}" ry="${k(0.28)}" fill="url(#inner)"/>`;
    if (c.kind === 'pig') s += `<ellipse cy="${k(0.26)}" rx="${k(0.27)}" ry="${k(0.18)}" fill="url(#inner)" ${st}/><ellipse cx="${k(-0.1)}" cy="${k(0.26)}" rx="${k(0.04)}" ry="${k(0.07)}" fill="#c75d77"/><ellipse cx="${k(0.1)}" cy="${k(0.26)}" rx="${k(0.04)}" ry="${k(0.07)}" fill="#c75d77"/>`;
    if (c.kind === 'cat') s += [-1, 1].map(d => `<path d="M${k(0.38 * d)},${k(0.24)} l${k(0.38 * d)},${k(-0.06)} M${k(0.38 * d)},${k(0.32)} l${k(0.36 * d)},${k(0.06)}" stroke="${ol}" stroke-width="1.6" opacity=".55"/>`).join('');
    // eyes
    const frog = c.kind === 'frog';
    const ey = frog ? k(-0.74) : k(-0.04), ex = frog ? 0.48 : 0.36;
    if (frog) s += [-1, 1].map(d => `<circle cx="${k(ex * d)}" cy="${ey}" r="${k(0.24)}" fill="#fff" stroke="${ol}" stroke-width="2"/>`).join('');
    if (mood === 'happy') {
      s += [-1, 1].map(d => `<path d="M${k(ex * d - 0.12)},${f(+ey + k(0.04))} q${k(0.12)},${k(-0.16)} ${k(0.24)},0" stroke="${dark}" stroke-width="3.6" stroke-linecap="round" fill="none"/>`).join('');
    } else if (mood === 'meh') {
      s += [-1, 1].map(d => `<ellipse cx="${k(ex * d)}" cy="${f(+ey + k(0.03))}" rx="${k(0.11)}" ry="${k(0.08)}" fill="url(#eye)"/><path d="M${k(ex * d - 0.15)},${f(+ey - k(0.04))} h${k(0.3)}" stroke="${shade(fur, -0.3)}" stroke-width="3" stroke-linecap="round"/>`).join('');
    } else {
      const big = mood === 'wow' ? 1.15 : 1;
      s += [-1, 1].map(d => `<ellipse cx="${k(ex * d)}" cy="${ey}" rx="${k(0.12 * big)}" ry="${k(0.15 * big)}" fill="url(#eye)"/>
        <circle cx="${k(ex * d + 0.045)}" cy="${f(+ey - k(0.06))}" r="${k(0.05)}" fill="#fff"/><circle cx="${k(ex * d - 0.04)}" cy="${f(+ey + k(0.06))}" r="${k(0.022)}" fill="#fff" opacity=".8"/>`).join('');
      if (mood === 'grumpy') s += [-1, 1].map(d => `<path d="M${k(ex * d + 0.18 * d)},${f(+ey - k(0.24))} L${k(ex * d - 0.12 * d)},${f(+ey - k(0.15))}" stroke="${dark}" stroke-width="3.4" stroke-linecap="round"/>`).join('');
    }
    // cheeks
    s += [-1, 1].map(d => `<ellipse cx="${k(0.6 * d)}" cy="${k(0.25)}" rx="${k(0.16)}" ry="${k(0.1)}" fill="${mood === 'grumpy' ? '#ff6a6a' : '#ff8fab'}" opacity="${mood === 'grumpy' ? 0.45 : 0.55}" filter="url(#b2)"/>`).join('');
    // nose / beak
    const my = 0.3;
    if (c.kind === 'duck') {
      s += `<ellipse cy="${k(my - 0.02)}" rx="${k(0.3)}" ry="${k(0.15)}" fill="#ff9e3d" stroke="#c46a1c" stroke-width="2"/><ellipse cy="${k(my + 0.07)}" rx="${k(0.24)}" ry="${k(0.07)}" fill="#e07d22"/><ellipse cx="${k(-0.08)}" cy="${k(my - 0.07)}" rx="${k(0.08)}" ry="${k(0.03)}" fill="#fff" opacity=".6"/>`;
    } else if (!frog && c.kind !== 'pig') {
      const pink = ['bunny', 'mouse', 'cat'].includes(c.kind);
      s += `<path d="M${k(-0.1)},${k(0.1)} Q0,${k(0.06)} ${k(0.1)},${k(0.1)} Q${k(0.05)},${k(0.2)} 0,${k(0.21)} Q${k(-0.05)},${k(0.2)} ${k(-0.1)},${k(0.1)}Z" fill="${pink ? '#ff8fab' : '#3a2a2e'}" stroke="${pink ? '#d86b88' : '#3a2a2e'}" stroke-width="1.5"/><ellipse cx="${k(-0.03)}" cy="${k(0.11)}" rx="${k(0.04)}" ry="${k(0.02)}" fill="#fff" opacity=".7"/>`;
    }
    // mouth
    if (c.kind !== 'duck') {
      const mY = c.kind === 'pig' ? my + 0.22 : my;
      const ms = `stroke="${dark}" stroke-width="3" stroke-linecap="round" fill="none"`;
      if (mood === 'wow' || mood === 'happy') s += `<path d="M${k(-0.15)},${k(mY - 0.02)} Q0,${k(mY + 0.24)} ${k(0.15)},${k(mY - 0.02)} Z" fill="#6b2a35" stroke="${dark}" stroke-width="2.4" stroke-linejoin="round"/><ellipse cy="${k(mY + 0.1)}" rx="${k(0.07)}" ry="${k(0.04)}" fill="#ff8fab"/>`;
      else if (mood === 'meh') s += `<path d="M${k(-0.1)},${k(mY + 0.06)} h${k(0.2)}" ${ms}/>`;
      else if (mood === 'grumpy') s += `<path d="M${k(-0.13)},${k(mY + 0.12)} Q0,${k(mY - 0.02)} ${k(0.13)},${k(mY + 0.12)}" ${ms}/>`;
      else s += `<path d="M${k(-0.14)},${k(mY)} q${k(0.07)},${k(0.09)} ${k(0.14)},0 q${k(0.07)},${k(0.09)} ${k(0.14)},0" ${ms}/>`;
    }
    return svg(160, 200, '-80 -100 160 200', s);
  };

  // The food critic's beret and monocle, laid over a customer (same viewBox).
  ART.criticSVG = () => svg(160, 200, '-80 -100 160 200', `
    <ellipse cx="-6" cy="-44" rx="44" ry="15" fill="#2f2a33" stroke="#15111a" stroke-width="2.5"/>
    <circle cx="-6" cy="-58" r="5" fill="#2f2a33"/><ellipse cx="-18" cy="-48" rx="16" ry="4" fill="#fff" opacity=".18"/>
    <circle cx="19" cy="-3" r="11" fill="#fff" fill-opacity=".25" stroke="#c9a227" stroke-width="3"/>
    <path d="M28,4 q8,16 -2,30" stroke="#c9a227" stroke-width="1.6" fill="none"/>`);

  // ---------- the room (1280 x 720 stage) ----------
  ART.roomSVG = function () {
    let tiles = '';
    for (let y = 306, r = 0; y < 720; y += 64, r++) for (let x = 0, c = 0; x < 1280; x += 64, c++) {
      if ((r + c) % 2) tiles += `<rect x="${x}" y="${y}" width="64" height="64" fill="#f1dcc3"/>`;
    }
    let subway = '';
    for (let y = 96, r = 0; y < 246; y += 22, r++) for (let x = 372 - (r % 2) * 22; x < 1080; x += 44) subway += `<rect x="${x + 1}" y="${y + 1}" width="42" height="20" rx="4" fill="url(#tile)" stroke="#e7ddd2" stroke-width="1"/>`;
    let stripes = '';
    for (let x = 0; x < 1280; x += 40) stripes += `<rect x="${x}" y="72" width="18" height="176" fill="#ffd5b0" opacity=".45"/>`;
    let panels = '';
    for (let x = 6; x < 1280; x += 90) panels += `<rect x="${x}" y="258" width="78" height="30" rx="6" fill="none" stroke="#b8743e" stroke-opacity=".45" stroke-width="2"/>`;
    let fringe = '';
    for (let y = 324; y < 700; y += 10) fringe += `<path d="M22,${y} h-8 M330,${y} h8" stroke="#e79b84" stroke-width="2.5" stroke-linecap="round"/>`;
    return svg(1280, 720, '0 0 1280 720', `<defs>
        <linearGradient id="wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9d2"/><stop offset="1" stop-color="#ffdcbc"/></linearGradient>
        <linearGradient id="floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f9ecdb"/><stop offset="1" stop-color="#f3dfc6"/></linearGradient>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3a76a"/><stop offset="1" stop-color="#c98a4f"/></linearGradient>
        <linearGradient id="tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f4efe9"/></linearGradient>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fd8ff"/><stop offset="1" stop-color="#e2f5ff"/></linearGradient>
        <radialGradient id="rug" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#ffd2bf"/><stop offset="1" stop-color="#f6b59d"/></radialGradient>
        <radialGradient id="shade" cx="50%" cy="0%" r="90%"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#5a3020" stop-opacity=".12"/></radialGradient>
        ${BLUR('b3', 3)}${BLUR('b8', 8)}
      </defs>
      <rect width="1280" height="306" fill="url(#wall)"/>${stripes}
      <rect x="362" y="88" width="726" height="164" rx="12" fill="#f6efe7" stroke="#e4d6c6" stroke-width="3"/>${subway}
      <rect y="246" width="1280" height="46" fill="url(#wood)"/>${panels}
      <rect y="242" width="1280" height="9" fill="#c27e45"/><rect y="242" width="1280" height="3" fill="#fff" opacity=".25"/>
      <rect y="292" width="1280" height="16" fill="#a8683a"/>
      <rect y="306" width="1280" height="414" fill="url(#floor)"/>${tiles}
      <rect y="306" width="1280" height="414" fill="url(#shade)"/>
      <rect y="306" width="1280" height="10" fill="#5a3020" opacity=".08"/>
      <!-- the door to the street -->
      <rect x="8" y="86" width="124" height="222" rx="20" fill="#9c6438"/>
      <rect x="16" y="94" width="108" height="212" rx="14" fill="#b57a4c"/>
      <rect x="26" y="104" width="88" height="140" rx="10" fill="url(#sky)" stroke="#8a5530" stroke-width="3"/>
      <circle cx="94" cy="128" r="11" fill="#ffd166"/><circle cx="94" cy="128" r="18" fill="#ffd166" opacity=".3"/>
      <path d="M26,214 q20,-22 44,-6 q22,-18 44,0 v36 h-88Z" fill="#8fd49a"/><path d="M26,228 h88 v16 h-88Z" fill="#cfc6bb"/>
      <path d="M40,130 q8,-8 18,-2 q8,-6 14,2 q-16,6 -32,0Z" fill="#fff" opacity=".9"/>
      <rect x="26" y="250" width="88" height="48" rx="8" fill="#a86f45" stroke="#8a5530" stroke-width="2"/>
      <circle cx="104" cy="200" r="5" fill="#ffd166" stroke="#8a5530" stroke-width="2"/>
      <!-- chalkboard menu -->
      <rect x="146" y="92" width="200" height="122" rx="12" fill="#a86f45"/>
      <rect x="154" y="100" width="184" height="106" rx="8" fill="#3f5b4a"/>
      <path d="M170,186 l22,-58 l22,58 Z" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2.5" stroke-linejoin="round"/>
      <circle cx="187" cy="164" r="4" fill="none" stroke="#ff9e9e" stroke-width="2"/><circle cx="198" cy="150" r="3.5" fill="none" stroke="#ff9e9e" stroke-width="2"/>
      <path d="M232,120 h88 M232,140 h70 M232,160 h80 M232,180 h56" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 6"/>
      <path d="M160,104 q-10,-26 36,-24" stroke="#8a5530" stroke-width="2" fill="none"/>
      <!-- shelf with jars above the dough makers -->
      <rect x="1104" y="150" width="170" height="10" rx="4" fill="#a86f45"/><rect x="1104" y="158" width="170" height="4" fill="#5a3020" opacity=".15"/>
      <rect x="1116" y="112" width="30" height="38" rx="8" fill="#fff" fill-opacity=".7" stroke="#d8cbbd" stroke-width="2"/><rect x="1116" y="104" width="30" height="10" rx="3" fill="#ef5b5b"/><rect x="1120" y="128" width="22" height="18" rx="5" fill="#d9412f" opacity=".85"/>
      <rect x="1158" y="98" width="34" height="52" rx="8" fill="#fff" fill-opacity=".7" stroke="#d8cbbd" stroke-width="2"/><rect x="1158" y="90" width="34" height="10" rx="3" fill="#7bd3b6"/><circle cx="1168" cy="132" r="5" fill="#3a3242"/><circle cx="1180" cy="122" r="5" fill="#3a3242"/><circle cx="1178" cy="138" r="5" fill="#3a3242"/>
      <rect x="1204" y="118" width="26" height="32" rx="7" fill="#fff" fill-opacity=".7" stroke="#d8cbbd" stroke-width="2"/><rect x="1204" y="110" width="26" height="9" rx="3" fill="#ffc94d"/><path d="M1210,140 l7,-14 l7,14Z" fill="#ffd24d"/>
      <path d="M1244,150 c-6,-30 18,-40 22,-24 c4,-16 -20,-18 -22,24Z" fill="#4fb36b"/><rect x="1238" y="132" width="26" height="18" rx="5" fill="#e58f65"/>
      <!-- the customers' waiting rug -->
      <rect x="22" y="314" width="308" height="396" rx="34" fill="#5a3020" opacity=".08" transform="translate(0 5)"/>
      <rect x="22" y="314" width="308" height="396" rx="34" fill="url(#rug)"/>
      <rect x="36" y="328" width="280" height="368" rx="24" fill="none" stroke="#fff3ea" stroke-width="5" stroke-dasharray="14 9"/>${fringe}`);
  };

  // ---------- stations ----------
  // An oven, 176 x 128 (plus a shadow). Its window matches the game's ovenWindow(): x 18..158, y 42..112.
  ART.ovenSVG = function (level) {
    const bodies = [['#f6977a', '#d9694c', '#a8452c'], ['#d9845a', '#b45e3a', '#7d3b22'], ['#c8d1da', '#8f9cab', '#5d6a79']];
    const [hi, mid, lo] = bodies[Math.min(level, 2)];
    let deco = '';
    if (level === 1) {
      for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) {
        const x = 6 + c * 20 - (r % 2) * 10, y = 116 - r * 0;
        if (r === 0 && x > 0 && x < 166) deco += `<rect x="${x}" y="${y}" width="17" height="8" rx="2" fill="#7d3b22" opacity=".25"/>`;
      }
    }
    if (level === 2) deco += [14, 162].map(x => [14, 116].map(y => `<circle cx="${x}" cy="${y}" r="3" fill="#e6ebf0" stroke="#5d6a79" stroke-width="1"/>`).join('')).join('');
    return svg(176 * ART.RES, 140 * ART.RES, '0 0 176 140', `<defs>
        <linearGradient id="body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${mid}"/><stop offset="1" stop-color="${lo}"/></linearGradient>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3434"/><stop offset="1" stop-color="#1e1414"/></linearGradient>
        <linearGradient id="panel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".05"/></linearGradient>
      </defs>
      <rect x="2" y="8" width="172" height="128" rx="22" fill="#5a3020" opacity=".18"/>
      <rect x="0" y="0" width="176" height="128" rx="22" fill="url(#body)" stroke="${lo}" stroke-width="2.5"/>
      <rect x="8" y="5" width="160" height="28" rx="12" fill="url(#panel)"/>
      ${deco}
      <circle cx="24" cy="20" r="8" fill="#fff8ee" stroke="${lo}" stroke-width="2"/><path d="M24,20 l0,-6" stroke="${lo}" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="46" cy="20" r="8" fill="#fff8ee" stroke="${lo}" stroke-width="2"/><path d="M46,20 l4,-4" stroke="${lo}" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="12" y="36" width="152" height="82" rx="16" fill="${lo}"/>
      <rect x="18" y="42" width="140" height="70" rx="11" fill="url(#glass)"/>
      <path d="M26,104 h124 M26,96 h124" stroke="#7a3a2a" stroke-width="2" opacity=".6"/>
      <path d="M24,50 q30,-6 60,0" stroke="#fff" stroke-opacity=".25" stroke-width="3" stroke-linecap="round" fill="none"/>
      <rect x="62" y="122" width="52" height="6" rx="3" fill="${lo}"/>`);
  };

  // A dough maker, 150 x 96. The fresh dough sits at (69, 54); the progress gauge at (127, 22).
  ART.makerSVG = () => svg(150 * ART.RES, 104 * ART.RES, '0 0 150 104', `<defs>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8e6d6"/><stop offset=".6" stop-color="#8fd0ba"/><stop offset="1" stop-color="#5fae95"/></linearGradient>
      <radialGradient id="plate" cx="50%" cy="40%" r="60%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e2efe9"/></radialGradient>
    </defs>
    <rect x="2" y="8" width="146" height="96" rx="18" fill="#2f5d4e" opacity=".18"/>
    <rect width="150" height="96" rx="18" fill="url(#b)" stroke="#4f9a82" stroke-width="2.5"/>
    <rect x="10" y="6" width="130" height="14" rx="7" fill="#fff" opacity=".35"/>
    <ellipse cx="69" cy="56" rx="54" ry="30" fill="#4f9a82" opacity=".35"/>
    <ellipse cx="69" cy="54" rx="52" ry="28" fill="url(#plate)" stroke="#9cc9b9" stroke-width="2"/>
    <circle cx="127" cy="22" r="16" fill="#fff" stroke="#4f9a82" stroke-width="2.5"/>
    <circle cx="138" cy="70" r="5" fill="#ffd166" stroke="#4f9a82" stroke-width="1.5"/><circle cx="138" cy="84" r="5" fill="#ef5b5b" stroke="#4f9a82" stroke-width="1.5"/>`);

  // A topping table, 226 x 126. The board for the pizza is centred at (58, 54).
  ART.tableSVG = () => {
    let grain = '';
    for (let x = 12; x < 220; x += 26) grain += `<rect x="${x}" y="2" width="2" height="106" fill="#b8763e" opacity=".18"/>`;
    return svg(226 * ART.RES, 132 * ART.RES, '0 0 226 132', `<defs>
      <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0bd84"/><stop offset="1" stop-color="#dc9b5e"/></linearGradient>
      <linearGradient id="front" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c98a4f"/><stop offset="1" stop-color="#a86f3d"/></linearGradient>
      <radialGradient id="board" cx="45%" cy="40%" r="60%"><stop offset="0" stop-color="#f9e3c3"/><stop offset="1" stop-color="#e8c695"/></radialGradient>
    </defs>
    <rect x="0" y="14" width="226" height="118" rx="18" fill="#5a3020" opacity=".15"/>
    <rect x="0" y="10" width="226" height="116" rx="18" fill="url(#front)"/>
    <rect x="0" y="0" width="226" height="110" rx="18" fill="url(#top)" stroke="#b8763e" stroke-width="2"/>
    ${grain}
    <rect x="10" y="5" width="206" height="9" rx="4" fill="#fff" opacity=".3"/>
    <circle cx="58" cy="58" r="47" fill="#a86f3d" opacity=".3"/>
    <circle cx="58" cy="54" r="47" fill="url(#board)" stroke="#c99a62" stroke-width="2.5"/>
    <path d="M24,38 a40,40 0 0 1 30,-22" stroke="#fff" stroke-opacity=".6" stroke-width="3" stroke-linecap="round" fill="none"/>`);
  };

  // A topping bin (the topping image goes on top of it).
  ART.binSVG = (w, h) => svg(w * ART.RES, (h + 4) * ART.RES, `0 0 ${w} ${h + 4}`, `<defs>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#e9eef5"/></linearGradient></defs>
    <rect x="1" y="4" width="${w - 2}" height="${h}" rx="10" fill="#5a3020" opacity=".15"/>
    <rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="10" fill="url(#b)" stroke="#9fb4cc" stroke-width="2"/>
    <rect x="5" y="4" width="${w - 10}" height="6" rx="3" fill="#fff" opacity=".9"/>`);

  // The trash bin, 78 x 104 (lid on top).
  ART.trashSVG = () => svg(78 * ART.RES, 112 * ART.RES, '0 0 78 112', `<defs>
      <linearGradient id="b" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c9d2db"/><stop offset=".5" stop-color="#dfe5ea"/><stop offset="1" stop-color="#9aa6b2"/></linearGradient></defs>
    <rect x="6" y="26" width="66" height="84" rx="12" fill="#3a3a3a" opacity=".15"/>
    <path d="M8,24 L70,24 L64,104 Q63,108 58,108 L20,108 Q15,108 14,104 Z" fill="url(#b)" stroke="#7b8794" stroke-width="2.5" stroke-linejoin="round"/>
    ${[26, 39, 52].map(x => `<path d="M${x},36 L${x + 1},96" stroke="#8f9aa6" stroke-width="3" stroke-linecap="round" opacity=".5"/>`).join('')}
    <rect x="2" y="12" width="74" height="16" rx="8" fill="#8f9aa6" stroke="#6b7684" stroke-width="2"/>
    <rect x="27" y="3" width="24" height="11" rx="5" fill="#6b7684"/>
    <circle cx="39" cy="66" r="14" fill="#fff" opacity=".85"/>
    <path d="M32,70 a8,8 0 1 1 13,-9 M45,61 l1,-6 M45,61 l-6,-1" stroke="#5fae7a" stroke-width="3" stroke-linecap="round" fill="none"/>`);

  // A size button (quarter / half / whole), 46 x 40.
  ART.sizeButtonSVG = (size) => svg(46 * ART.RES, 44 * ART.RES, '0 0 46 44', `<defs>
      <linearGradient id="b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eaf6f1"/></linearGradient></defs>
    <rect x="0" y="4" width="46" height="40" rx="11" fill="#2f5d4e" opacity=".18"/>
    <rect x="1" y="1" width="44" height="38" rx="11" fill="url(#b)" stroke="#4f9a82" stroke-width="2.5"/>
    <g transform="translate(23 ${size === 2 ? 17 : 20}) scale(.19)">
      <path d="${shapePath(size, 72)}" fill="#f2c27a" stroke="#b06f2e" stroke-width="8" stroke-linejoin="round"/>
      <path d="${shapePath(size, 72)}" fill="#e2533a" transform="translate(${f(shapeCentre(size, 72)[0])} ${f(shapeCentre(size, 72)[1])}) scale(.78) translate(${f(-shapeCentre(size, 72)[0])} ${f(-shapeCentre(size, 72)[1])})"/>
      <path d="${shapePath(size, 72)}" fill="#ffd65c" transform="translate(${f(shapeCentre(size, 72)[0])} ${f(shapeCentre(size, 72)[1])}) scale(.68) translate(${f(-shapeCentre(size, 72)[0])} ${f(-shapeCentre(size, 72)[1])})"/>
    </g>`);

  // ---------- loading ----------
  const MOODS = ['wait', 'meh', 'grumpy', 'happy', 'wow'];
  ART.critterKey = (c, mood) => 'critter-' + c.name + '-' + mood;

  ART.preload = function (scene) {
    const R = ART.RES;
    const add = (key, text, w, h) => {
      if (scene.textures.exists(key)) return;
      const url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
      scene.load.svg(key, url, { width: Math.round(w), height: Math.round(h) });
    };
    add('room', ART.roomSVG(), 1280 * R, 720 * R);
    [0, 1, 2].forEach(l => add('oven-' + l, ART.ovenSVG(l), 176 * R, 140 * R));
    add('maker', ART.makerSVG(), 150 * R, 104 * R);
    add('table', ART.tableSVG(), 226 * R, 132 * R);
    add('trash', ART.trashSVG(), 78 * R, 112 * R);
    add('bin-tall', ART.binSVG(40, 70), 40 * R, 74 * R);
    add('bin-short', ART.binSVG(36, 44), 36 * R, 48 * R);
    [1, 2, 4].forEach(s => add('sizebtn-' + s, ART.sizeButtonSVG(s), 46 * R, 44 * R));
    TOPPING_ORDER.forEach(id => add('top-' + id, ART.toppingSVG(id), 40 * R, 40 * R));
    [1, 2, 4].forEach(s => { add('pizza-' + s + '-raw', ART.pizzaSVG(s, false), 120 * R, 120 * R); add('pizza-' + s + '-baked', ART.pizzaSVG(s, true), 120 * R, 120 * R); });
    CUSTOMERS.forEach(c => MOODS.forEach(m => add(ART.critterKey(c, m), ART.critterSVG(c, m), 64 * R, 80 * R)));
    add('critic', ART.criticSVG(), 64 * R, 80 * R);
  };
})();
