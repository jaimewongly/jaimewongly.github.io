// All the pixel art, drawn in code onto little 16x16 canvases.
// Characters are written as letter grids (each letter is a colour);
// ground tiles are painted with a few simple shapes and random specks.

const ART = 16;   // every tile and character is 16x16 art pixels

// Predictable random numbers, so the speckles look the same every time.
function seeded(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

function makeTex(scene, key, w, h, draw) {
  if (scene.textures.exists(key)) return;
  const tex = scene.textures.createCanvas(key, w, h);
  const ctx = tex.getContext();
  const p = {
    px(x, y, c) { ctx.fillStyle = c; ctx.fillRect(x, y, 1, 1); },
    rect(x, y, rw, rh, c) { ctx.fillStyle = c; ctx.fillRect(x, y, rw, rh); },
    // filled circle made of whole pixels
    disc(cx, cy, r, c) {
      ctx.fillStyle = c;
      for (let y = Math.floor(cy - r); y <= cy + r; y++)
        for (let x = Math.floor(cx - r); x <= cx + r; x++)
          if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) ctx.fillRect(x, y, 1, 1);
    },
    grid(rows, pal, ox = 0, oy = 0) {
      rows.forEach((row, y) => [...row].forEach((ch, x) => {
        if (pal[ch]) { ctx.fillStyle = pal[ch]; ctx.fillRect(ox + x, oy + y, 1, 1); }
      }));
    },
  };
  draw(p, ctx);
  tex.refresh();
}

// Rows written as the left half only; the right half is a mirror image.
function mirrorRows(halves) {
  return halves.map(h => h + [...h].reverse().join(''));
}

// ---------- The friends ----------

// Moss: a little round shrub creature. Only her eyes, nose and blush peek out of the moss,
// with two tiny flowers on top. (Jaime's pick, "Little bush", now called a shrub.)
const MOSS_PAL = {
  o: '#41703b', m: '#7cc25e', M: '#5e9e4b', L: '#a9de80',             // moss: outline, mid, dark, light
  k: '#4b3226', l: '#6b4a35', n: '#3b2626',                            // base, feet, nose
  e: '#2a1f2e', w: '#ffffff', E: '#7a68b8', p: '#f7a1b6',             // eyes (glint, sparkle) and blush
  r: '#ff8fb1', y: '#ffd84a', W: '#fffaf2',                            // flowers
};
const MOSS = {
  down: [
    '.....oo..oo.....',
    '...oorLooLmWo...',
    '..omryrLmmWyWo..',
    '.omLmrmmmLmmLmo.',
    '.oLMmmLmmmMmMmo.',
    'omMmmmmLmLmmmMmo',
    'ommLmmLmmmmMmMmo',
    'ommmwemmmmwemmmo',
    '.omMeemmmmeeMmo.',
    'oLmmeEmmmmeEmmmo',
    'omppmmmmmmmmppmo',
    '.ommmLmnnLmmmMo.',
    '..ommmmMmmmMmo..',
    '...okkkkkkkko...',
    '....ll....ll....',
    '................',
  ],
  up: [
    '.....oo..oo.....',
    '...oWmLooLroo...',
    '..oWyWmmLryrmo..',
    '.omLmmLmmmrmLmo.',
    '.omMmMmmmLmmMLo.',
    'omMmmmLmLmmmmMmo',
    'omMmMmmmmLmmLmmo',
    'ommmmmMmmmmmmmmo',
    '.omMmmmmMmmmMmo.',
    'ommmmmmmmLmmmmLo',
    'ommmMmmmmmmmmmmo',
    '.oMmmmLmmmLLmmo.',
    '..omMmmmMmmmmo..',
    '...okkkkkkkko...',
    '....ll....ll....',
    '................',
  ],
  right: [
    '.....oo..oo.....',
    '...oorLooLmWo...',
    '..omryrLmmWyWo..',
    '.omLmrmmmLmmLmo.',
    '.oLMmmLmmmMmMmo.',
    'omMmmmmLmLmmmMmo',
    'ommLmmLmmmmMmMmo',
    'ommmmMmmmmmwemmo',
    '.omMmmmmmmmeemo.',
    'oLmmLmmmmmmeEmmo',
    'ommmmmmmmmppmmno',
    '.ommmLmmmLmmmMo.',
    '..ommmmMmmmMmo..',
    '...okkkkkkkko...',
    '......ll....ll..',
    '................',
  ],
};
// Where her eyes are in each view, as [x, y, width, height]; used to make the blink and happy faces.
const MOSS_EYES = { down: [[4, 7, 2, 3], [10, 7, 2, 3]], right: [[11, 7, 2, 3]] };

// Turns a Moss grid into a blinking face (a closed line) or a happy face (little ^ arches).
function mossFace(rows, eyes, kind) {
  const g = rows.map(r => [...r]);
  const set = (x, y, c) => { if ('mMLewE'.includes(g[y][x])) g[y][x] = c; };   // never over outline or blush
  for (const [x, y, w, h] of eyes) {
    for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) g[y + j][x + i] = 'm';
    if (kind === 'blink') { set(x, y + h - 1, 'e'); set(x + 1, y + h - 1, 'e'); }
    else { const t = y + 1; set(x - 1, t, 'e'); set(x, t - 1, 'e'); set(x + 1, t - 1, 'e'); set(x + 2, t, 'e'); }
  }
  return g.map(r => r.join(''));
}

// Pip: a glossy little chestnut with a leaf sprout, who floats just above the ground.
// (Jaime's pick, "Glossy chestnut".)
const PIP_PAL = {
  k: '#4a2416', c: '#9a4f2c', C: '#b86a3e', d: '#7a3a20', h: '#ffd9b8',   // shell: outline, body, light, shade, gloss
  b: '#e8c896', B: '#d4ae78',                                              // pale rough bottom
  e: '#1a1016', w: '#ffffff', p: '#ff8fa8', m: '#ffc0b0',                 // eyes, blush, mouth
  s: '#5a3a22', l: '#8fd46f', L: '#4f9a4a',                                // stem and leaf
};
const PIP = {
  down: [
    '........ll......',
    '.......slL......',
    '.......s........',
    '......kkkk......',
    '.....kcccck.....',
    '....khccccCk....',
    '...khccccccCk...',
    '..kCccccccccCk..',
    '.kccweccccwecck.',
    '.kcceecccceecck.',
    '.kcpcccmmcccdck.',
    '.kdccccccccdddk.',
    '..kbBbbbbbbBbk..',
    '...kbbbbbbbbk...',
    '....kkkkkkkk....',
    '................',
  ],
  up: [
    '......ll........',
    '......Lls.......',
    '........s.......',
    '......kkkk......',
    '.....kcccck.....',
    '....kCcccchk....',
    '...kCcccccchk...',
    '..kCccccccccCk..',
    '.kcdcccccccccck.',
    '.kcccccccccccck.',
    '.kddcccccccccck.',
    '.kdddccccccccdk.',
    '..kbBbbbbbbBbk..',
    '...kbbbbbbbbk...',
    '....kkkkkkkk....',
    '................',
  ],
  right: [
    '........ll......',
    '.......slL......',
    '.......s........',
    '......kkkk......',
    '.....kcccck.....',
    '....kChcccCk....',
    '...kChcccccCk...',
    '..kCccccccccCk..',
    '.kccccccccwecck.',
    '.kcccccccceecck.',
    '.kcccccccpccdmk.',
    '.kdccccccccdddk.',
    '..kbBbbbbbbBbk..',
    '...kbbbbbbbbk...',
    '....kkkkkkkk....',
    '................',
  ],
};

const LANTERN_ROWS = [
  '................',
  '.......kk.......',
  '......k..k......',
  '.....kkkkkk.....',
  '....krrrrrrk....',
  '...krryyyyrrk...',
  '...kryyhyyyrk...',
  '...kryhhyyyrk...',
  '...kryyyyyyrk...',
  '...krryyyyrrk...',
  '....krrrrrrk....',
  '.....kkkkkk.....',
  '.......kk.......',
  '.......rr.......',
  '.......r........',
  '................',
];
const LANTERN_PAL = { k: '#7a3b2e', r: '#ff7a59', y: '#ffd36e', h: '#fff6d0' };
const LANTERN_OFF_PAL = { k: '#5b4a52', r: '#9d8d96', y: '#c9bcc2', h: '#ddd2d6' };

const GROUP_COLORS = { A: '#ff8fab', B: '#6fb4ff', C: '#b48cff', D: '#ffb050' };

// ---------- Ground tiles ----------

const LOOKS = {
  glade: {
    floor: '#a9dc8b', speck1: '#96cf77', speck2: '#bfe7a2', blade: '#7dba62',
    wallTop: '#68ae67', wallLeaf1: '#579b58', wallLeaf2: '#80c47c', wallFace: '#477f4a', wallFace2: '#3b6c3e',
  },
  burrow: {
    floor: '#efdcb8', speck1: '#e2c9a0', speck2: '#f7ead0', blade: '#cdb08a',
    wallTop: '#b08a63', wallLeaf1: '#9a7452', wallLeaf2: '#c29d74', wallFace: '#7d5c40', wallFace2: '#6a4c34',
  },
};

function paintFloor(p, look, seed) {
  const r = seeded(seed);
  p.rect(0, 0, 16, 16, look.floor);
  for (let i = 0; i < 7; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), look.speck1);
  for (let i = 0; i < 4; i++) p.px(Math.floor(r() * 16), Math.floor(r() * 16), look.speck2);
  for (let i = 0; i < 2; i++) {               // little grass blades / pebbles
    const x = 1 + Math.floor(r() * 13), y = 2 + Math.floor(r() * 12);
    p.px(x, y, look.blade); p.px(x + 1, y - 1, look.blade); p.px(x + 2, y, look.blade);
  }
}

function makeArt(scene) {
  // Characters: down/up/right (left is right flipped).
  for (const d of ['down', 'up', 'right']) {
    makeTex(scene, 'moss_' + d, 16, 16, p => p.grid(MOSS[d], MOSS_PAL));
    makeTex(scene, 'pip_' + d, 16, 16, p => p.grid(PIP[d], PIP_PAL));
  }
  // Moss also gets a blink and a happy face for the down and side views.
  for (const d of ['down', 'right']) for (const kind of ['blink', 'happy'])
    makeTex(scene, `moss_${d}_${kind}`, 16, 16, p => p.grid(mossFace(MOSS[d], MOSS_EYES[d], kind), MOSS_PAL));
  makeTex(scene, 'lantern', 16, 16, p => p.grid(LANTERN_ROWS, LANTERN_PAL));
  makeTex(scene, 'lantern_off', 16, 16, p => p.grid(LANTERN_ROWS, LANTERN_OFF_PAL));
  makeTex(scene, 'shadow', 16, 6, p => {
    for (let x = 3; x < 13; x++) p.rect(x, 1, 1, 4, 'rgba(60,40,40,0.28)');
    p.rect(2, 2, 12, 2, 'rgba(60,40,40,0.28)');
  });
  // The "staying" badge: a tiny pink pin that floats over Pip.
  makeTex(scene, 'pin', 8, 10, p => p.grid([
    '..kkkk..', '.kppppk.', 'kpphpppk', 'kpppppk.', '.kppppk.', '..kppk..', '...kk...', '...kk...', '...k....', '........',
  ].map(r => r.padEnd(8, '.')), { k: '#7a3049', p: '#ff7aa2', h: '#ffffff' }));

  for (const [name, look] of Object.entries(LOOKS)) {
    for (let v = 0; v < 4; v++) makeTex(scene, `${name}_floor${v}`, 16, 16, p => paintFloor(p, look, v * 97 + (name === 'glade' ? 1 : 7)));
    // Wall seen from above. "_front" also has the side face showing at the bottom.
    for (const front of [false, true]) {
      makeTex(scene, `${name}_wall${front ? '_front' : ''}`, 16, 16, p => {
        const r = seeded(front ? 31 : 17);
        p.rect(0, 0, 16, 16, look.wallTop);
        for (let i = 0; i < 14; i++) p.px(Math.floor(r() * 16), Math.floor(r() * (front ? 10 : 16)), look.wallLeaf1);
        for (let i = 0; i < 8; i++) p.px(Math.floor(r() * 16), Math.floor(r() * (front ? 10 : 16)), look.wallLeaf2);
        if (front) {
          p.rect(0, 10, 16, 6, look.wallFace);
          p.rect(0, 10, 16, 1, look.wallFace2);
          for (let x = 2; x < 16; x += 5) p.rect(x, 12, 1, 3, look.wallFace2);
        }
      });
    }
    // Thorns: brambles over the floor.
    makeTex(scene, `${name}_thorns`, 16, 16, p => {
      paintFloor(p, look, 555);
      const vine = '#7b4a6b', thorn = '#e0607e', leaf = '#6aa65a';
      [[1, 12, 14, 3], [2, 4, 13, 9]].forEach(([x0, y0, x1, y1]) => {
        for (let t = 0; t <= 1; t += 0.06) {
          const x = Math.round(x0 + (x1 - x0) * t), y = Math.round(y0 + (y1 - y0) * t + Math.sin(t * 9) * 1.5);
          p.px(x, y, vine); p.px(x, y + 1, '#5e3552');
        }
      });
      [[3, 10], [7, 8], [11, 5], [5, 5], [9, 9], [12, 11], [2, 6], [8, 3], [13, 8], [4, 14], [10, 12]].forEach(([x, y]) => { p.px(x, y, thorn); p.px(x, y - 1, '#ffb3c4'); });
      [[6, 10], [10, 6]].forEach(([x, y]) => { p.px(x, y, leaf); p.px(x + 1, y, leaf); });
    });
    // Pressure plates, raised and pressed, for each colour.
    for (const [g, col] of Object.entries(GROUP_COLORS)) {
      for (const down of [false, true]) {
        makeTex(scene, `${name}_plate_${g}${down ? '_down' : ''}`, 16, 16, p => {
          paintFloor(p, look, 77);
          p.disc(8, 8.5, 6.5, '#6d5a52');
          p.disc(8, down ? 8.5 : 7.5, 5.5, down ? '#a8968c' : '#d8c8bc');
          p.disc(8, down ? 8.5 : 7.5, 3.2, col);
          if (!down) { p.px(6, 5, '#ffffff'); p.px(7, 5, '#ffffff'); }
        });
      }
      // Gates: bars when shut, just two posts when open.
      makeTex(scene, `${name}_gate_${g}`, 16, 16, p => {
        paintFloor(p, look, 91);
        p.rect(0, 2, 16, 13, '#5e4b4f');
        for (let x = 1; x < 16; x += 3) p.rect(x, 3, 2, 11, '#a89aa0');
        p.rect(0, 7, 16, 2, col);
        p.rect(0, 2, 16, 1, '#3d3035');
        p.rect(0, 14, 16, 1, '#3d3035');
      });
      makeTex(scene, `${name}_gate_${g}_open`, 16, 16, p => {
        paintFloor(p, look, 91);
        p.rect(0, 2, 2, 13, '#5e4b4f'); p.rect(14, 2, 2, 13, '#5e4b4f');
        p.rect(0, 7, 2, 2, col); p.rect(14, 7, 2, 2, col);
      });
    }
  }

  // Water, two frames that the room swaps between.
  for (let f = 0; f < 2; f++) {
    makeTex(scene, 'water' + f, 16, 16, p => {
      p.rect(0, 0, 16, 16, '#7cc7ea');
      const r = seeded(5 + f);
      for (let i = 0; i < 3; i++) {
        const x = Math.floor(r() * 11), y = 2 + Math.floor(r() * 12);
        p.rect(x + f, y, 4, 1, '#b6e4f7');
      }
      p.px(3 + f * 6, 4 + f * 5, '#e6f7ff');
    });
  }
  // A lily pad to sit on top of some water tiles in the glade pond.
  makeTex(scene, 'lily', 16, 16, p => {
    p.disc(8, 8, 4.5, '#5fae5a'); p.disc(8, 8, 3.5, '#79c56c');
    p.rect(8, 4, 1, 4, '#7cc7ea'); p.px(9, 4, '#7cc7ea');
    p.px(6, 7, '#ffb7c9'); p.px(7, 6, '#ffb7c9'); p.px(7, 7, '#ffffff');
  });

  // Flowers and bushes for the glade.
  makeTex(scene, 'flowers', 16, 16, p => {
    paintFloor(p, LOOKS.glade, 3);
    [[3, 4, '#ff9fbf'], [11, 3, '#ffffff'], [7, 10, '#ffd36e'], [12, 12, '#ff9fbf'], [3, 12, '#c7a6ff']].forEach(([x, y, c]) => {
      p.px(x, y - 1, c); p.px(x - 1, y, c); p.px(x + 1, y, c); p.px(x, y + 1, c); p.px(x, y, '#ffe27a');
    });
  });
  makeTex(scene, 'bush', 16, 16, p => {
    paintFloor(p, LOOKS.glade, 9);
    p.rect(3, 13, 10, 2, 'rgba(40,70,40,0.3)');
    p.disc(8, 8.5, 6.5, '#3f7a45');
    p.disc(8, 7.5, 6, '#5fa463');
    p.disc(6, 6, 2.5, '#76bb72');
    [[5, 9], [10, 6], [9, 10]].forEach(([x, y]) => { p.px(x, y, '#e8506e'); p.px(x + 1, y, '#c43a59'); });
  });

  // A round green door: the burrow entrances and the way home.
  for (const [key, look, locked] of [['door', 'glade', false], ['door_locked', 'glade', true], ['exit', 'burrow', false]]) {
    makeTex(scene, key, 16, 16, p => {
      paintFloor(p, LOOKS[look], 13);
      p.disc(8, 9, 7.5, '#8a6748');                        // earthy mound
      p.disc(8, 9, 6.5, '#a98058');
      p.disc(8, 10, 5, '#3f2e28');                         // doorway
      p.rect(3, 10, 11, 5, '#3f2e28');
      p.disc(8, 10, 4.2, locked ? '#6d5f58' : '#69b36a');  // door
      p.rect(4, 10, 9, 5, locked ? '#6d5f58' : '#69b36a');
      p.rect(8, 6, 1, 9, locked ? '#584b46' : '#4f9a4f');
      p.px(10, 11, '#ffd36e');                             // knob
      if (locked) { p.rect(2, 9, 13, 2, '#c99a5e'); p.rect(2, 12, 13, 2, '#c99a5e'); }
    });
  }

  // The tree path in the glade: a ring of stones that glows when ready.
  for (const lit of [false, true]) {
    makeTex(scene, 'treegate' + (lit ? '_lit' : ''), 16, 16, p => {
      paintFloor(p, LOOKS.glade, 21);
      if (lit) p.disc(8, 8, 7, 'rgba(255,230,140,0.7)');
      for (let a = 0; a < 8; a++) {
        const x = 8 + Math.cos(a * Math.PI / 4) * 5, y = 8 + Math.sin(a * Math.PI / 4) * 5;
        p.disc(x, y, 1.6, lit ? '#fff4c8' : '#c9c0b4');
      }
    });
  }

  // The big lantern tree (drawn over a 3x2 block of the glade, spilling upward).
  makeTex(scene, 'tree', 64, 64, p => {
    p.rect(27, 36, 10, 24, '#8a5a3c');                     // trunk
    p.rect(29, 36, 3, 24, '#a3704c');
    p.rect(22, 56, 6, 4, '#8a5a3c'); p.rect(36, 56, 6, 4, '#8a5a3c');
    p.disc(32, 22, 20, '#3f7a45');                         // canopy
    p.disc(18, 30, 12, '#3f7a45'); p.disc(46, 30, 12, '#3f7a45');
    p.disc(32, 20, 18, '#5fa463');
    p.disc(19, 28, 10, '#5fa463'); p.disc(45, 28, 10, '#5fa463');
    p.disc(26, 13, 7, '#7cc27a'); p.disc(14, 25, 4, '#7cc27a'); p.disc(40, 16, 4, '#7cc27a');
    const r = seeded(4);
    for (let i = 0; i < 40; i++) {
      const x = 6 + Math.floor(r() * 52), y = 4 + Math.floor(r() * 36);
      if ((x - 32) ** 2 / 26 ** 2 + (y - 24) ** 2 / 18 ** 2 < 1) p.px(x, y, '#4d8f52');
    }
  });
  // soft round glow (a smooth gradient, the one non-pixel thing in the game)
  makeTex(scene, 'glow', 64, 64, (p, ctx) => {
    const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
    g.addColorStop(0, 'rgba(255,220,130,0.75)');
    g.addColorStop(0.5, 'rgba(255,200,110,0.25)');
    g.addColorStop(1, 'rgba(255,200,110,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, 64, 64);
  });
}
