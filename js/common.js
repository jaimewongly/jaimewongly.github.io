// Shared look-and-feel and helpers used by every screen.

// The canvas is drawn at the screen's real pixel density so everything
// stays crisp on phones; the camera zoom lets the rest of the code work
// in ordinary CSS pixels.
const DPR = Math.min(window.devicePixelRatio || 1, 3);
const FONT = '"Fredoka", "Trebuchet MS", "Segoe UI", sans-serif';

// House colours (2026-12-21 refresh): the shared brown outline, cream paper and flat shadows.
const THEME = {
  bg: '#f2e4cf',
  dot: '#ffe6d1',
  ink: '#5a4636',
  inkSoft: '#8a7463',
  card: '#fffaf3',
  cardEdge: '#7a4e32',     // the house outline
  shadow: '#e3cdb4',       // flat shadow under cards and buttons
  accent: '#ec5f86',
  accentDark: '#c9476b',
  mint: '#7bd3c3',
  mintDark: '#3f9e8c',
  sun: '#ffd45e',
  fill: '#5a4636',
  board: '#fffdf9',
  band: '#f7ecde',
  hover: '#fff1c9',
  grid: '#eadccb',
  grid5: '#c7ab8f',
  xmark: '#c4ab96',
  wrong: '#e2475f',
  wrongBg: '#ffe0e6',
};

// Reduced motion: the win jumps straight to the finished picture (no particles or glides).
function calmMotion() { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); }
function hex(s) { return parseInt(s.replace('#', ''), 16); }

// Phaser also hears taps on the page parts laid over the canvas (buttons, sheets, the win card);
// only a tap that landed on the canvas itself counts.
function onCanvas(ptr) {
  const ev = ptr && ptr.event;
  return !ev || !window.game || ev.target === window.game.canvas;
}

function viewSize(scene) {
  return { w: scene.scale.width / DPR, h: scene.scale.height / DPR };
}

function setupCamera(scene) {
  const cam = scene.cameras.main;
  cam.setSize(scene.scale.width, scene.scale.height);
  cam.setOrigin(0, 0);
  cam.setZoom(DPR);
  cam.setScroll(0, 0);
}

function addText(scene, x, y, str, size, color, extra = {}) {
  // Text that sits straight on a patterned background passes { knock: true }: it gets a thin halo in the
  // background's base colour, so the pattern never shows through the letters.
  extra = Object.assign({}, extra);
  const knock = extra.knock && !extra.stroke && currentBackground().knock;
  delete extra.knock;
  if (knock) Object.assign(extra, { stroke: knock, strokeThickness: Math.max(6, Math.round(size * 0.45)) });
  return scene.add.text(x, y, str, Object.assign({
    fontFamily: FONT,
    fontSize: Math.round(size) + 'px',
    color: color || THEME.ink,
    resolution: DPR,
  }, extra));
}

// Background looks. Each one draws the whole screen behind the game.
// The choice is saved in the browser; the picker has a link to switch.
const BACKGROUNDS = [
  {
    // the default since 2026-12-21 (Jaime's pick): calm graph paper a shade darker than the board, so the board stands out
    id: 'paper', name: 'Graph Paper', knock: '#f2e4cf',
    draw(g, w, h) {
      g.fillStyle(0xf2e4cf).fillRect(0, 0, w, h);
      g.lineStyle(1, 0xe6d3b9, 1);
      for (let x = 18; x < w; x += 18) if (x % 90) g.lineBetween(x, 0, x, h);
      for (let y = 18; y < h; y += 18) if (y % 90) g.lineBetween(0, y, w, y);
      g.lineStyle(1.5, 0xdcc3a2, 1);
      for (let x = 90; x < w; x += 90) g.lineBetween(x, 0, x, h);
      for (let y = 90; y < h; y += 90) g.lineBetween(0, y, w, y);
    },
  },
  {
    // tiny cross-stitch flowers on soft mint (the default from 2026-12-20 to 2026-12-21)
    id: 'stitch', name: 'Cross-stitch Garden', knock: '#f3faf1',
    draw(g, w, h) {
      g.fillStyle(0xf3faf1).fillRect(0, 0, w, h);
      const X = (x, y, c) => { g.lineStyle(2, c, 0.8); g.lineBetween(x - 3, y - 3, x + 3, y + 3); g.lineBetween(x - 3, y + 3, x + 3, y - 3); };
      const petals = [0xff9fb5, 0xffbf6b, 0xb7a3ee];
      let row = 0;
      for (let y = 40; y < h + 40; y += 110, row++) {
        for (let x = (row % 2) * 60 + 40, k = 0; x < w + 40; x += 120, k++) {
          const c = petals[(k + row) % 3];
          X(x, y - 8, c); X(x - 8, y, c); X(x + 8, y, c); X(x, y + 8, c); X(x, y, 0xffd36b);
          X(x, y + 18, 0x8fcf8f); X(x - 6, y + 24, 0x8fcf8f); X(x, y + 26, 0x8fcf8f);
        }
      }
    },
  },
  {
    id: 'polka', name: 'Peach Polka',
    draw(g, w, h) {
      g.fillStyle(hex(THEME.bg)).fillRect(0, 0, w, h);
      g.fillStyle(hex(THEME.dot));
      const step = 34;
      for (let y = 0, row = 0; y < h + step; y += step, row++) {
        for (let x = (row % 2) * step / 2; x < w + step; x += step) g.fillCircle(x, y, 3.2);
      }
    },
  },
  {
    id: 'gingham', name: 'Picnic Gingham',
    draw(g, w, h) {
      g.fillStyle(0xfff6f6).fillRect(0, 0, w, h);
      const s = 26;
      g.fillStyle(0xffb5c2, 0.22);
      for (let x = 0; x < w; x += s * 2) g.fillRect(x, 0, s, h);
      for (let y = 0; y < h; y += s * 2) g.fillRect(0, y, w, s);
      // little stitches along the stripes
      g.fillStyle(0xffffff, 0.5);
      for (let x = s / 2; x < w; x += s * 2) for (let y = 4; y < h; y += 10) g.fillRect(x - 0.5, y, 1, 4);
    },
  },
  {
    id: 'twilight', name: 'Sleepy Twilight',
    draw(g, w, h) {
      g.fillGradientStyle(0xd9d2ff, 0xd9d2ff, 0xffe3ef, 0xffe3ef, 1).fillRect(0, 0, w, h);
      const rnd = new Phaser.Math.RandomDataGenerator(['twilight']);
      for (let i = 0; i < Math.round(w * h / 9000); i++) {
        const x = rnd.between(0, w), y = rnd.between(0, h * 0.85), r = rnd.realInRange(3, 7);
        g.fillStyle(0xffffff, rnd.realInRange(0.55, 0.95));
        g.fillPoints(starPoints(x, y, r, r * 0.35, 4), true);
      }
      // a sleepy crescent moon
      const mx = w - Math.min(90, w * 0.18), my = Math.min(80, h * 0.1);
      g.fillStyle(0xfff3c4).fillCircle(mx, my, 26);
      g.fillStyle(0xdcd3ff).fillCircle(mx + 11, my - 7, 23);
    },
  },
  {
    id: 'notebook', name: 'Mint Notebook',
    draw(g, w, h) {
      g.fillStyle(0xf8fcf9).fillRect(0, 0, w, h);
      g.lineStyle(1, 0xbfe6d8, 0.8);
      for (let x = 0; x < w; x += 22) g.lineBetween(x, 0, x, h);
      for (let y = 0; y < h; y += 22) g.lineBetween(0, y, w, y);
      g.lineStyle(2, 0xff9fb2, 0.7).lineBetween(34, 0, 34, h);
      // doodled hearts in the margins
      const rnd = new Phaser.Math.RandomDataGenerator(['notebook']);
      for (let i = 0; i < 10; i++) {
        const x = rnd.pick([rnd.between(8, 28), rnd.between(w - 40, w - 10)]), y = rnd.between(40, h - 20);
        g.fillStyle(rnd.pick([0xffc2d4, 0xbde0fe, 0xffe066]), 0.9);
        g.fillCircle(x - 3, y, 3.5).fillCircle(x + 3, y, 3.5).fillTriangle(x - 6.5, y + 1, x + 6.5, y + 1, x, y + 8);
      }
    },
  },
  {
    id: 'circus', name: 'Circus Stripes',
    draw(g, w, h) {
      g.fillStyle(0xfff4e0).fillRect(0, 0, w, h);
      const s = 36;
      g.fillStyle(0xffd6dc, 0.75);
      for (let x = 0; x < w; x += s * 2) g.fillRect(x, 0, s, h);
      // bunting flags along the top
      const colors = [0xff6b8b, 0xffd166, 0x7bd3c3, 0xa2d2ff];
      g.lineStyle(2, 0xc9a88f, 1).lineBetween(0, 6, w, 6);
      for (let x = 0, i = 0; x < w; x += 30, i++) {
        g.fillStyle(colors[i % colors.length]).fillTriangle(x + 3, 6, x + 27, 6, x + 15, 26);
      }
    },
  },
  {
    id: 'sky', name: 'Cloudy Day',
    draw(g, w, h) {
      g.fillGradientStyle(0xbfe6ff, 0xbfe6ff, 0xeaf7ff, 0xeaf7ff, 1).fillRect(0, 0, w, h);
      const rnd = new Phaser.Math.RandomDataGenerator(['sky']);
      for (let i = 0; i < Math.max(5, Math.round(w * h / 60000)); i++) {
        const x = rnd.between(-20, w), y = rnd.between(10, h), s = rnd.realInRange(0.7, 1.4);
        g.fillStyle(0xffffff, 0.9);
        g.fillCircle(x, y, 18 * s).fillCircle(x + 22 * s, y - 10 * s, 22 * s).fillCircle(x + 46 * s, y, 18 * s);
        g.fillRoundedRect(x - 4 * s, y, 54 * s, 18 * s, 9 * s);
      }
    },
  },
];

// A new key for the 2026-12-21 refresh, so everyone starts on the new default once; the menu still offers all of them.
const BG_KEY = 'pixelpals.background';
function currentBackground() {
  const id = localStorage.getItem(BG_KEY);
  return BACKGROUNDS.find(b => b.id === id) || BACKGROUNDS[0];
}

function drawBackground(scene) {
  const { w, h } = viewSize(scene);
  const g = scene.add.graphics();
  currentBackground().draw(g, w, h);
  return g;
}

// A rounded, slightly bouncy button.
// Make a small text link easy to tap: a hit box at least 44px tall with some room either side.
function tapArea(obj, padX = 10) {
  const h = Math.max(44, obj.height), dy = (h - obj.height) / 2;
  obj.setInteractive({
    hitArea: new Phaser.Geom.Rectangle(-padX, -dy, obj.width + padX * 2, h),
    hitAreaCallback: Phaser.Geom.Rectangle.Contains,
    useHandCursor: true,
  });
  return obj;
}

function addButton(scene, x, y, w, h, label, opts = {}) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const t = addText(scene, 0, 0, label, opts.size || 16, opts.color || THEME.ink, { fontStyle: '600' })
    .setOrigin(0.5);
  const r = Math.min(h / 2, 16);
  c.draw = (fill, edge, textColor) => {
    g.clear();
    g.fillStyle(hex(opts.shadow || THEME.shadow)).fillRoundedRect(-w / 2, -h / 2 + 3, w, h, r);
    g.fillStyle(hex(fill)).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(2, hex(edge), 1).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    if (textColor) t.setColor(textColor);
  };
  c.draw(opts.fill || THEME.card, opts.edge || THEME.cardEdge);
  c.add([g, t]);
  c.label = t;
  // Tap area at least 44px each way, even if the drawn button is a bit smaller.
  c.setSize(Math.max(w, 44), Math.max(h, 44));
  c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => scene.tweens.add({ targets: c, scale: 1.05, duration: 90 }));
  c.on('pointerout', () => scene.tweens.add({ targets: c, scale: 1, duration: 90 }));
  c.on('pointerdown', (p, lx, ly, ev) => {
    if (ev) ev.stopPropagation();
    c.pressed = onCanvas(p);
    c.setScale(0.94);
  });
  c.on('pointerup', (p, lx, ly, ev) => {
    if (ev) ev.stopPropagation();
    c.setScale(1);
    if (!c.pressed || !onCanvas(p)) return;
    c.pressed = false;
    Sfx.click();
    if (opts.onClick) opts.onClick();
  });
  return c;
}

// Draw a puzzle's finished picture with its real colours.
function drawPixelArt(g, puzzle, x, y, px) {
  puzzle.rows.forEach((row, r) => {
    [...row].forEach((ch, c) => {
      if (ch === '.') return;
      g.fillStyle(hex(puzzle.palette[ch]));
      g.fillRect(x + c * px, y + r * px, px + 0.6, px + 0.6);
    });
  });
}

function puzzleSize(p) { return { cols: p.rows[0].length, rows: p.rows.length }; }

function clueOf(line) {
  const runs = [];
  let n = 0;
  for (const v of line) {
    if (v) n++;
    else if (n) { runs.push(n); n = 0; }
  }
  if (n) runs.push(n);
  return runs.length ? runs : [0];
}

// Progress is kept in the browser's local storage.
const Store = {
  solved() {
    try { return JSON.parse(localStorage.getItem('pixelpals.solved') || '{}'); } catch (e) { return {}; }
  },
  isSolved(id) { return !!this.solved()[id]; },
  markSolved(id, mistakes) {
    const s = this.solved();
    const prev = s[id];
    s[id] = { mistakes: prev ? Math.min(prev.mistakes, mistakes) : mistakes };
    localStorage.setItem('pixelpals.solved', JSON.stringify(s));
  },
  loadBoard(id) {
    try { return JSON.parse(localStorage.getItem('pixelpals.board.' + id)); } catch (e) { return null; }
  },
  saveBoard(id, cells, mistakes) {
    localStorage.setItem('pixelpals.board.' + id, JSON.stringify({ cells, mistakes }));
  },
  clearBoard(id) { localStorage.removeItem('pixelpals.board.' + id); },
  resetAll() {
    Object.keys(localStorage)
      .filter(k => k.startsWith('pixelpals.') && k !== 'pixelpals.muted')
      .forEach(k => localStorage.removeItem(k));
  },
};

// Little floating star sparkles.
function starPoints(cx, cy, outer, inner, points = 5) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + i * Math.PI / points;
    pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad));
  }
  return pts;
}

function sparkleBurst(scene, x, y, count, colors, spread) {
  for (let i = 0; i < count; i++) {
    const g = scene.add.graphics({ x, y });
    const size = Phaser.Math.Between(5, 10);
    g.fillStyle(hex(Phaser.Utils.Array.GetRandom(colors)));
    g.fillPoints(starPoints(0, 0, size, size * 0.45), true);
    g.setDepth(50);
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const d = spread * (0.6 + Math.random() * 0.6);
    scene.tweens.add({
      targets: g,
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d,
      angle: Phaser.Math.Between(-180, 180),
      alpha: 0,
      scale: 0.3,
      duration: 900 + Math.random() * 400,
      ease: 'Cubic.Out',
      onComplete: () => g.destroy(),
    });
  }
}

function confetti(scene, colors) {
  const { w, h } = viewSize(scene);
  for (let i = 0; i < 80; i++) {
    const cw = Phaser.Math.Between(6, 11);
    const rect = scene.add.rectangle(Math.random() * w, -20 - Math.random() * 80, cw, cw * 0.6,
      hex(Phaser.Utils.Array.GetRandom(colors))).setDepth(60);
    rect.angle = Math.random() * 360;
    scene.tweens.add({
      targets: rect,
      y: h + 30,
      x: rect.x + Phaser.Math.Between(-80, 80),
      angle: rect.angle + Phaser.Math.Between(-540, 540),
      duration: Phaser.Math.Between(1800, 3400),
      delay: Math.random() * 500,
      ease: 'Sine.In',
      onComplete: () => rect.destroy(),
    });
  }
}
