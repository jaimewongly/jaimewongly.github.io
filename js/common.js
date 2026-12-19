// Shared look-and-feel and helpers used by every screen.

// The canvas is drawn at the screen's real pixel density so everything
// stays crisp on phones; the camera zoom lets the rest of the code work
// in ordinary CSS pixels.
const DPR = Math.min(window.devicePixelRatio || 1, 3);
const FONT = '"Fredoka", "Trebuchet MS", "Segoe UI", sans-serif';

const THEME = {
  bg: '#fff4e8',
  dot: '#ffe6d1',
  ink: '#4a3f55',
  inkSoft: '#9b8aa6',
  card: '#ffffff',
  cardEdge: '#f0e2d4',
  accent: '#ff6b8b',
  accentDark: '#e04f72',
  mint: '#7bd3c3',
  mintDark: '#4fb3a1',
  sun: '#ffd166',
  fill: '#4a3f55',
  board: '#fffdf9',
  band: '#fbefe3',
  hover: '#ffe7c2',
  grid: '#eadfd3',
  grid5: '#bba99b',
  xmark: '#b8a9c4',
  wrong: '#ff4d6d',
  wrongBg: '#ffe0e6',
};

function hex(s) { return parseInt(s.replace('#', ''), 16); }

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
  return scene.add.text(x, y, str, Object.assign({
    fontFamily: FONT,
    fontSize: Math.round(size) + 'px',
    color: color || THEME.ink,
    resolution: DPR,
  }, extra));
}

// Soft polka-dot background.
function drawBackground(scene) {
  const { w, h } = viewSize(scene);
  const g = scene.add.graphics();
  g.fillStyle(hex(THEME.bg)).fillRect(0, 0, w, h);
  g.fillStyle(hex(THEME.dot));
  const step = 34;
  for (let y = 0, row = 0; y < h + step; y += step, row++) {
    for (let x = (row % 2) * step / 2; x < w + step; x += step) {
      g.fillCircle(x, y, 3.2);
    }
  }
  return g;
}

// A rounded, slightly bouncy button.
function addButton(scene, x, y, w, h, label, opts = {}) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const t = addText(scene, 0, 0, label, opts.size || 16, opts.color || THEME.ink, { fontStyle: '600' })
    .setOrigin(0.5);
  const r = Math.min(h / 2, 16);
  c.draw = (fill, edge, textColor) => {
    g.clear();
    g.fillStyle(0x000000, 0.08).fillRoundedRect(-w / 2, -h / 2 + 3, w, h, r);
    g.fillStyle(hex(fill)).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(2, hex(edge), 1).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    if (textColor) t.setColor(textColor);
  };
  c.draw(opts.fill || THEME.card, opts.edge || THEME.cardEdge);
  c.add([g, t]);
  c.label = t;
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => scene.tweens.add({ targets: c, scale: 1.05, duration: 90 }));
  c.on('pointerout', () => scene.tweens.add({ targets: c, scale: 1, duration: 90 }));
  c.on('pointerdown', (p, lx, ly, ev) => {
    if (ev) ev.stopPropagation();
    c.setScale(0.94);
  });
  c.on('pointerup', (p, lx, ly, ev) => {
    if (ev) ev.stopPropagation();
    c.setScale(1);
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
