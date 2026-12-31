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
  tile: '#9a6a48',         // a filled square: a cocoa tile's face
  tileEdge: '#5a3823',     // its outline and bottom ledge
  board: '#fffaf0',
  band: '#f7ecde',
  hover: '#fff1c9',
  grid: '#eadccb',
  grid5: '#c7ab8f',
  xmark: '#d2b79f',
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
  const style = Object.assign({
    fontFamily: FONT,
    fontSize: Math.round(size) + 'px',
    color: color || THEME.ink,
    resolution: DPR,
  }, extra);
  // speed: the font's height is measured once per size and weight, not again for every one of the wall's labels
  const mk = (style.fontStyle || '') + '|' + style.fontSize + '|' + style.fontFamily;
  if (TEXT_METRICS[mk] && !style.metrics) style.metrics = TEXT_METRICS[mk];
  const t = scene.add.text(x, y, str, style);
  if (!TEXT_METRICS[mk] && t.style.metrics && (!document.fonts || document.fonts.check(`${style.fontStyle || ''} ${style.fontSize} Fredoka`))) {
    TEXT_METRICS[mk] = Object.assign({}, t.style.metrics);
  }
  return t;
}
const TEXT_METRICS = {};

// Background looks. Each one draws the whole screen behind the game.
// The choice is saved in the browser; the picker has a link to switch.
const BACKGROUNDS = [
  {
    // the artist's studio (Mr. Picky's glow-up, 2026-12-25): a warm, softly mottled plaster wall
    id: 'studio', name: 'Artist\'s Studio', knock: '#f3e2c9',
    // (pass 2): a soft plaster wall with a sunny window, a beam of daylight, a wainscot and a skirting board
    draw(g, w, h) {
      g.fillStyle(0xf3e2c9).fillRect(0, 0, w, h);
      // (phone glow-up G1, 2026-12-31) a painter's wallpaper: small tonal pixel flowers on a half-drop, a rose
      // one and a sage one in turn, so the wall above the chair rail reads as papered, not bare plaster
      const S = 2.2, step = 44;
      for (let r = 0, yy = 10; yy < h; r++, yy += step * 0.8) {
        for (let xx = (r % 2 ? step / 2 : 0) + 8; xx < w + step; xx += step) {
          const rose = ((xx / step | 0) + r) % 2 === 0;
          g.fillStyle(rose ? 0xf0d3c0 : 0xe4dcbc);
          g.fillRect(xx - S / 2, yy - S * 1.5, S, S).fillRect(xx - S * 1.5, yy - S / 2, S, S).fillRect(xx + S / 2, yy - S / 2, S, S).fillRect(xx - S / 2, yy + S / 2, S, S);
          g.fillStyle(0xf8ead4).fillRect(xx - S / 2, yy - S / 2, S, S);
          g.fillStyle(0xe7d6b6).fillRect(xx + S * 1.6, yy + S * 1.6, S * 0.8, S * 0.8);
        }
      }
      // the window, high on the wall, with a beam of daylight falling across
      const u = Math.max(0.8, Math.min(1.5, Math.min(w, h) / 390));
      const ww = 92 * u, wh = 112 * u, wx = w - ww - Math.max(14, w * 0.06), wy = Math.max(70, h * 0.09);
      g.fillStyle(0xfff7e6, 0.45).fillPoints([[wx, wy + wh], [wx + ww, wy + wh * 0.6], [wx + ww * 0.2 - w * 0.5, h * 0.92], [wx - w * 0.62, h * 0.8]]
        .map(([x, y]) => new Phaser.Math.Vector2(x, y)), true);
      g.fillStyle(0xe7d2b2).fillRoundedRect(wx - 7 * u, wy - 7 * u, ww + 14 * u, wh + 14 * u, 6 * u);
      g.lineStyle(2, 0xc9a57f).strokeRoundedRect(wx - 7 * u, wy - 7 * u, ww + 14 * u, wh + 14 * u, 6 * u);
      g.fillStyle(0xd8eef6).fillRect(wx, wy, ww, wh);
      g.fillStyle(0xeaf6fa).fillRect(wx, wy + wh * 0.62, ww, wh * 0.38);
      g.fillStyle(0xc8e3b0).fillEllipse(wx + ww * 0.3, wy + wh, ww * 0.9, wh * 0.36).fillEllipse(wx + ww * 0.85, wy + wh, ww * 0.8, wh * 0.26);
      g.fillStyle(0xfffaf3).fillEllipse(wx + ww * 0.3, wy + wh * 0.26, ww * 0.34, wh * 0.1).fillEllipse(wx + ww * 0.42, wy + wh * 0.22, ww * 0.22, wh * 0.1);
      g.lineStyle(5 * u, 0xe7d2b2).lineBetween(wx + ww / 2, wy, wx + ww / 2, wy + wh).lineBetween(wx, wy + wh * 0.5, wx + ww, wy + wh * 0.5);
      g.lineStyle(2, 0xc9a57f).strokeRect(wx, wy, ww, wh);
      g.fillStyle(0xe7d2b2).fillRoundedRect(wx - 12 * u, wy + wh + 4 * u, ww + 24 * u, 8 * u, 3 * u);
      g.lineStyle(2, 0xc9a57f).strokeRoundedRect(wx - 12 * u, wy + wh + 4 * u, ww + 24 * u, 8 * u, 3 * u);
      // the wainscot: soft panels under a chair rail, then the skirting board
      const ry = Math.round(h * 0.74), sk = Math.round(h - 18 * u);
      g.fillStyle(0xead4b3).fillRect(0, ry, w, h - ry);
      const pn = Math.max(2, Math.round(w / 130)), pw = w / pn;
      for (let k = 0; k < pn; k++) {
        g.lineStyle(2, 0xdcc19b).strokeRoundedRect(k * pw + 12 * u, ry + 16 * u, pw - 24 * u, sk - ry - 30 * u, 4 * u);
        g.lineStyle(1.5, 0xf3e2c9, 0.8).lineBetween(k * pw + 14 * u, sk - 12 * u, k * pw + pw - 14 * u, sk - 12 * u);
      }
      g.fillStyle(0xe0c49d).fillRect(0, ry - 3 * u, w, 9 * u);
      g.lineStyle(2, 0xc9a57f).lineBetween(0, ry - 3 * u, w, ry - 3 * u).lineBetween(0, ry + 6 * u, w, ry + 6 * u);
      g.fillStyle(0xd6b48a).fillRect(0, sk, w, h - sk);
      g.lineStyle(2, 0xc09a6e).lineBetween(0, sk, w, sk);
    },
  },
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
  const bg = currentBackground();
  const g = scene.add.graphics();
  bg.draw(g, w, h);
  // the wall never moves: drawn once into a picture, kept for the next visit, instead of thousands of shapes every frame
  return bakeGraphics(scene, `pp-bg-${bg.id}-${Math.round(w)}x${Math.round(h)}`, [g], 0, 0, w, h);
}

// Still drawings (the wall, a card's frame and picture) cost the phone nothing once they are a picture: draw the
// shapes once onto a canvas at the screen's full sharpness (the browser smooths every edge, as before) and show
// that one picture instead. Pictures are kept by name, so coming back to a screen reuses them.
let bakeCam = null;
function bakeGraphics(scene, key, list, x, y, w, h) {
  const W = Math.ceil(w * DPR), H = Math.ceil(h * DPR);
  const renderer = scene.sys.game.renderer;
  const maxSide = renderer.getMaxTextureSize ? renderer.getMaxTextureSize() : 4096;
  if (W < 1 || H < 1 || W > maxSide || H > maxSide || !list[0].renderCanvas) {   // too big to keep as one picture: leave the shapes
    if (list.length === 1) return list[0];
    const c = scene.add.container(0, 0, list); return c;
  }
  if (!scene.textures.exists(key)) {
    const cv = document.createElement('canvas');   // drawn first, then handed over once (one upload to the graphics chip)
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    if (!bakeCam) bakeCam = new Phaser.Cameras.Scene2D.Camera(0, 0, W, H);
    bakeCam.setScene(scene);
    list.forEach((g) => {
      const sx = g.x, sy = g.y;
      g.setScale(DPR).setPosition(sx * DPR, sy * DPR);
      bakeCam.scrollX = x * DPR; bakeCam.scrollY = y * DPR;
      g.renderCanvas(renderer, g, bakeCam, null, ctx, false);
      g.setScale(1).setPosition(sx, sy);
    });
    scene.textures.addCanvas(key, cv);
  }
  list.forEach((g) => g.destroy());
  return scene.add.image(x, y, key).setOrigin(0).setScale(1 / DPR);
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
    let s = null;
    try { s = JSON.parse(localStorage.getItem('pixelpals.solved') || '{}'); } catch (e) { /* damaged: start fresh */ }
    return s && typeof s === 'object' && !Array.isArray(s) ? s : {};
  },
  isSolved(id) { return !!this.solved()[id]; },
  markSolved(id, mistakes) {
    const s = this.solved();
    const prev = s[id];
    s[id] = { mistakes: prev ? Math.min(prev.mistakes, mistakes) : mistakes };
    localStorage.setItem('pixelpals.solved', JSON.stringify(s));
  },
  // a half-done board, but only if it still fits its picture: one saved for an old size (the 15x15s became
  // 10x10s, 2026-12-30) or a damaged one is thrown away, so the puzzle starts fresh; its solved flag stays
  loadBoard(id) {
    let b = null;
    try { b = JSON.parse(localStorage.getItem('pixelpals.board.' + id)); } catch (e) { this.clearBoard(id); return null; }
    if (!b) return null;
    const p = PUZZLES.find(q => q.id === id);
    const fits = p && Array.isArray(b.cells) && b.cells.length === p.rows.length &&
      b.cells.every(row => Array.isArray(row) && row.length === p.rows[0].length);
    if (!fits) { this.clearBoard(id); return null; }
    return b;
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

// ---------- the artist's studio (Mr. Picky's glow-up, 2026-12-25) ----------
// Drawn shapes shared by the picker and the puzzle screen: wood, a gold frame, a drape cloth, desk props and
// Mabel the painter. Positions and tap areas never depend on them.
const WOOD = { face: 0xc98d5e, lite: 0xdcab7e, dark: 0xa56f45, grain: 0x9a6640 };
const GOLD = { face: 0xe2b65c, lite: 0xf7dd94, dark: 0xb98a35, boss: 0xf3cf7a };
const spline = (pts, n = 24) => new Phaser.Curves.Spline(pts).getPoints(n);

// a plank of wood with grain along its length
function woodRect(g, x, y, w, h, r = 3, edge = true) {
  const along = w >= h;
  g.fillStyle(WOOD.face).fillRoundedRect(x, y, w, h, r);
  g.lineStyle(Math.max(1, Math.min(w, h) * 0.12), WOOD.grain, 0.55);
  const n = Math.min(w, h) > 9 ? 2 : 1;
  for (let k = 1; k <= n; k++) {
    const f = k / (n + 1);
    if (along) g.lineBetween(x + w * 0.06, y + h * f, x + w * (0.55 + 0.3 * f), y + h * f);
    else g.lineBetween(x + w * f, y + h * 0.06, x + w * f, y + h * (0.55 + 0.3 * f));
  }
  g.lineStyle(Math.max(1, Math.min(w, h) * 0.14), WOOD.lite, 0.8);
  if (along) g.lineBetween(x + r + 1, y + Math.max(1.5, h * 0.18), x + w * 0.4, y + Math.max(1.5, h * 0.18));
  else g.lineBetween(x + Math.max(1.5, w * 0.18), y + r + 1, x + Math.max(1.5, w * 0.18), y + h * 0.4);
  if (edge) g.lineStyle(2, hex(THEME.cardEdge)).strokeRoundedRect(x, y, w, h, r);
}

// a gold picture frame with a cream mat; returns the opening
function drawGoldFrame(g, x, y, w, h, t, shadow = true) {
  if (shadow) g.fillStyle(hex(THEME.shadow)).fillRect(x, y + 4, w, h);
  g.fillStyle(GOLD.face).fillRect(x, y, w, h);
  g.lineStyle(Math.max(1, t * 0.16), GOLD.lite, 1);
  g.lineBetween(x + t * 0.3, y + t * 0.3, x + w - t * 0.3, y + t * 0.3);
  g.lineBetween(x + t * 0.3, y + t * 0.3, x + t * 0.3, y + h - t * 0.3);
  g.lineStyle(Math.max(1, t * 0.14), GOLD.dark, 1).strokeRect(x + t * 0.55, y + t * 0.55, w - t * 1.1, h - t * 1.1);
  const br = Math.max(1.6, t * 0.3);
  for (const [bx, by] of [[x + t / 2, y + t / 2], [x + w - t / 2, y + t / 2], [x + t / 2, y + h - t / 2], [x + w - t / 2, y + h - t / 2]]) {
    g.fillStyle(GOLD.boss).fillCircle(bx, by, br); g.lineStyle(1, GOLD.dark, 1).strokeCircle(bx, by, br);
  }
  g.lineStyle(2, hex(THEME.cardEdge)).strokeRect(x, y, w, h);
  g.fillStyle(0xfffaf3).fillRect(x + t, y + t, w - 2 * t, h - 2 * t);
  g.lineStyle(1.5, GOLD.dark, 1).strokeRect(x + t, y + t, w - 2 * t, h - 2 * t);
  return { x: x + t, y: y + t, w: w - 2 * t, h: h - 2 * t };
}

// a plain wooden picture frame with a cream mat (an unsolved puzzle waits in it); returns the opening
function drawWoodFrame(g, x, y, w, h, t) {
  g.fillStyle(hex(THEME.shadow)).fillRect(x, y + 4, w, h);
  g.fillStyle(WOOD.face).fillRect(x, y, w, h);
  g.lineStyle(Math.max(1, t * 0.16), WOOD.lite, 1);
  g.lineBetween(x + t * 0.3, y + t * 0.3, x + w - t * 0.3, y + t * 0.3);
  g.lineBetween(x + t * 0.3, y + t * 0.3, x + t * 0.3, y + h - t * 0.3);
  g.lineStyle(Math.max(1, t * 0.12), WOOD.grain, 0.6);
  g.lineBetween(x + w * 0.2, y + h - t * 0.5, x + w * 0.62, y + h - t * 0.5);
  g.lineBetween(x + w - t * 0.5, y + h * 0.25, x + w - t * 0.5, y + h * 0.6);
  g.lineStyle(2, hex(THEME.cardEdge)).strokeRect(x, y, w, h);
  g.fillStyle(hex(THEME.band)).fillRect(x + t, y + t, w - 2 * t, h - 2 * t);
  g.lineStyle(1.5, WOOD.dark, 1).strokeRect(x + t, y + t, w - 2 * t, h - 2 * t);
  return { x: x + t, y: y + t, w: w - 2 * t, h: h - 2 * t };
}

// a cloth draped over a picture that's still to find (phone glow-up G1, 2026-12-31): three swags along the bottom
// showing a strip of blank canvas, fold lines in a darker tone, a light crease on each swag, a brass rod and a tassel
const DRAPES = [[0xf3c2cc, 0xdc98a8, 0xfbe0e5], [0xbfe3d6, 0x8fc6b3, 0xdff3ec], [0xf8dc9a, 0xdcb466, 0xfdeec6], [0xd6cbef, 0xb0a1d9, 0xebe5f8]];
function drawDrape(g, x, y, w, h, n) {
  const [face, fold, lite] = DRAPES[n % DRAPES.length], V = (a, b) => new Phaser.Math.Vector2(a, b);
  const lw = Math.max(1.2, w * 0.014), base = y + h * 0.7, dip = h * 0.17;
  g.fillStyle(0xfffaf0).fillRect(x, y, w, h);   // the blank canvas peeking out under the cloth
  g.lineStyle(1, hex(THEME.grid), 1).lineBetween(x + w * 0.18, y + h * 0.9, x + w * 0.5, y + h * 0.9);
  const pts = [V(x - 1, y), V(x + w + 1, y)];
  const N = 36;
  for (let k = N; k >= 0; k--) {
    const f = k / N, seg = (f * 3) % 1;
    pts.push(V(x + w * f + (k === N ? 1 : k === 0 ? -1 : 0), base + dip * Math.sin(Math.PI * seg)));
  }
  g.fillStyle(face).fillPoints(pts, true);
  // folds: from the rod down to where two swags meet, and a light crease down the middle of each swag
  for (const f of [1 / 3, 2 / 3]) {
    g.lineStyle(lw, fold, 1).beginPath().moveTo(x + w * (f - 0.04), y + 2).lineTo(x + w * f, base - 1).strokePath();
  }
  for (const f of [1 / 6, 1 / 2, 5 / 6]) {
    g.lineStyle(lw * 1.2, lite, 1).beginPath().moveTo(x + w * (f - 0.02), y + h * 0.12).lineTo(x + w * f, base + dip * 0.7).strokePath();
  }
  g.lineStyle(Math.max(1.3, w * 0.016), hex(THEME.cardEdge), 1).strokePoints(pts, true);
  // the brass rod across the top with a knob at each end, and a tassel in the middle
  const rh = Math.max(3, h * 0.05);
  g.fillStyle(GOLD.face).fillRoundedRect(x - 3, y - rh / 2, w + 6, rh, rh / 2);
  g.lineStyle(1.2, hex(THEME.cardEdge), 1).strokeRoundedRect(x - 3, y - rh / 2, w + 6, rh, rh / 2);
  for (const kx of [x - 3, x + w + 3]) { g.fillStyle(GOLD.boss).fillCircle(kx, y, rh * 0.75); g.lineStyle(1.1, hex(THEME.cardEdge), 1).strokeCircle(kx, y, rh * 0.75); }
  const tx = x + w / 2, ty = base + dip * 0.15, tr = Math.max(2.4, w * 0.035);
  g.lineStyle(1.2, GOLD.dark, 1).lineBetween(tx, y + rh, tx, ty);
  g.fillStyle(GOLD.face).fillCircle(tx, ty, tr); g.lineStyle(1.1, hex(THEME.cardEdge), 1).strokeCircle(tx, ty, tr);
  g.fillStyle(GOLD.face).fillTriangle(tx - tr, ty + tr * 0.6, tx + tr, ty + tr * 0.6, tx, ty + tr * 3);
  g.lineStyle(1.1, hex(THEME.cardEdge), 1).strokeTriangle(tx - tr, ty + tr * 0.6, tx + tr, ty + tr * 0.6, tx, ty + tr * 3);
}

// a small name plate under a frame: brass for a found picture, cream card for one still to find
function drawPlate(g, cx, cy, w, h, brass) {
  g.fillStyle(hex(THEME.shadow)).fillRoundedRect(cx - w / 2, cy - h / 2 + 2, w, h, 4);
  g.fillStyle(brass ? 0xf1d896 : 0xfffaf0).fillRoundedRect(cx - w / 2, cy - h / 2, w, h, 4);
  g.lineStyle(1.5, brass ? GOLD.dark : hex(THEME.cardEdge)).strokeRoundedRect(cx - w / 2, cy - h / 2, w, h, 4);
  g.fillStyle(brass ? GOLD.dark : WOOD.dark).fillCircle(cx - w / 2 + 4, cy, 1.3).fillCircle(cx + w / 2 - 4, cy, 1.3);
}

// desk props standing on a line: a paint palette, a jar of brushes and a pencil cup (s: their height)
function drawPalette(g, cx, by, s) {
  const w = s * 1.25, h = s * 0.62, y = by - h;
  const pts = spline([cx - w * 0.5, y + h * 0.5, cx - w * 0.3, y + h * 0.02, cx + w * 0.2, y, cx + w * 0.5, y + h * 0.35, cx + w * 0.38, y + h * 0.8,
    cx + w * 0.12, y + h * 0.72, cx, y + h, cx - w * 0.35, y + h * 0.95, cx - w * 0.5, y + h * 0.5], 48);
  g.fillStyle(hex(THEME.shadow)).fillPoints(pts.map(p => new Phaser.Math.Vector2(p.x, p.y + 3)), true);
  g.fillStyle(0xe8c49a).fillPoints(pts, true);
  g.lineStyle(2, hex(THEME.cardEdge)).strokePoints(pts, true);
  g.fillStyle(hex(THEME.bg)).fillEllipse(cx + w * 0.16, y + h * 0.5, w * 0.13, h * 0.2);
  g.lineStyle(1.6, hex(THEME.cardEdge)).strokeEllipse(cx + w * 0.16, y + h * 0.5, w * 0.13, h * 0.2);
  [[-0.32, 0.45, 0xec5f86], [-0.16, 0.24, 0xffd45e], [0.04, 0.2, 0x7bd3c3], [0.3, 0.32, 0x8fb8ee], [-0.22, 0.72, 0xb59be6]].forEach(([dx, dy, c]) => {
    g.fillStyle(c).fillEllipse(cx + w * dx, y + h * dy, w * 0.13, h * 0.2);
    g.fillStyle(0xffffff, 0.6).fillCircle(cx + w * dx - w * 0.02, y + h * dy - h * 0.03, Math.max(1, w * 0.016));
  });
}
function drawBrushJar(g, cx, by, s) {
  const w = s * 0.5, h = s * 0.55, y = by - h;
  const brushes = [[-0.22, -0.95, 0xec5f86, -0.12], [0.02, -1.1, 0x7bd3c3, 0.02], [0.24, -0.9, 0xffd45e, 0.14]];
  for (const [dx, len, tip, lean] of brushes) {
    const x0 = cx + w * dx, x1 = x0 + lean * s, y1 = y + h * len * 0.9;
    g.lineStyle(Math.max(2, s * 0.06), 0x8d5c3a, 1).lineBetween(x0, y + h * 0.4, x1, y1);
    g.fillStyle(0xcfd3d6).fillRect(x1 - s * 0.035, y1 - s * 0.02, s * 0.07, s * 0.08);
    g.fillStyle(tip).fillEllipse(x1, y1 - s * 0.06, s * 0.08, s * 0.14);
    g.lineStyle(1.2, hex(THEME.cardEdge)).strokeEllipse(x1, y1 - s * 0.06, s * 0.08, s * 0.14);
  }
  g.fillStyle(hex(THEME.shadow)).fillRoundedRect(cx - w / 2, y + 3, w, h, w * 0.18);
  g.fillStyle(0xdff1ef, 0.92).fillRoundedRect(cx - w / 2, y, w, h, w * 0.18);
  g.fillStyle(0xb8dcd8, 0.9).fillRoundedRect(cx - w / 2 + 2, y + h * 0.5, w - 4, h * 0.48, w * 0.14);
  g.lineStyle(Math.max(1.5, w * 0.08), 0xffffff, 0.8).lineBetween(cx - w * 0.3, y + h * 0.15, cx - w * 0.3, y + h * 0.45);
  g.lineStyle(2, hex(THEME.cardEdge)).strokeRoundedRect(cx - w / 2, y, w, h, w * 0.18);
  g.fillStyle(0xeef8f7).fillRoundedRect(cx - w / 2 - 2, y - 3, w + 4, 5, 2);
  g.lineStyle(1.6, hex(THEME.cardEdge)).strokeRoundedRect(cx - w / 2 - 2, y - 3, w + 4, 5, 2);
}
// Mabel the mouse, Pixel Pals' painter: her own drawing (from Parcel Post) with a red beret and a paintbrush
// instead of the postal cap and satchel. viewBox 0 0 220 250.
function mabelPainterSVG() {
  const O = '#7a4e32', FUR = '#efe3d6', INNER = '#ffbccb', SW = 5, UP = 6, HU = `transform="translate(0,-${UP})"`;
  const earL = 'M58,72 C30,74 14,54 20,34 C26,14 52,8 68,22 C80,33 80,52 74,64 Z';
  const earR = 'M142,72 C170,74 186,54 180,34 C174,14 148,8 132,22 C120,33 120,52 126,64 Z';
  const head = 'M100,52 C146,52 172,74 172,112 C172,150 142,168 100,168 C58,168 28,150 28,112 C28,74 54,52 100,52 Z';
  const body = 'M70,158 C60,182 56,206 60,222 C63,236 90,238 96,230 L104,230 C110,238 137,236 140,222 C144,206 140,182 130,158 Z';
  const armR = 'M116,159 C134,157 150,167 160,181 C166,190 172,196 170,204 C168,212 158,214 154,208 C150,203 146,196 140,190 Z';
  const armL = 'M84,159 C66,157 50,167 40,181 C34,190 28,196 30,204 C32,212 42,214 46,208 C50,203 54,196 60,190 Z';
  const tail = 'M60,214 C32,222 14,206 22,188 C26,178 16,170 8,176';
  const parts = [[earL, 1], [earR, 1], [body], [armL], [armR], [head, 1]];
  const P = ([d, up]) => `<path d="${d}"${up ? ' ' + HU : ''}/>`;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-10 -6 220 256" width="440" height="512">`;
  s += `<ellipse cx="100" cy="238" rx="52" ry="7" fill="#000" opacity=".08"/>`;
  s += `<path d="${tail}" fill="none" stroke="${O}" stroke-width="${SW + 4.5}" stroke-linecap="round"/><path d="${tail}" fill="none" stroke="${INNER}" stroke-width="4.5" stroke-linecap="round"/>`;
  // the brush, held up in her right paw, behind the paw
  s += `<path d="M166,202 L196,124" stroke="${O}" stroke-width="10" stroke-linecap="round"/><path d="M166,202 L196,124" stroke="#a8724a" stroke-width="5" stroke-linecap="round"/>`;
  s += `<rect x="189" y="112" width="12" height="14" rx="2" transform="rotate(21 195 119)" fill="#cfd3d6" stroke="${O}" stroke-width="3"/>`;
  s += `<path d="M198,112 C204,100 200,90 196,86 C190,92 188,102 192,110 Z" transform="rotate(21 195 105)" fill="#ec5f86" stroke="${O}" stroke-width="3" stroke-linejoin="round"/>`;
  s += `<g stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" fill="${O}">` + parts.map(P).join('') + `</g>`;
  s += `<g fill="${FUR}">` + parts.map(P).join('') + `</g>`;
  s += `<g ${HU}><path d="M58,64 C40,64 30,52 34,40 C38,28 54,26 62,34 C68,41 68,54 64,60 Z" fill="${INNER}"/><path d="M142,64 C160,64 170,52 166,40 C162,28 146,26 138,34 C132,41 132,54 136,60 Z" fill="${INNER}"/></g>`;
  // a painter's smock: a round belly bib with a couple of paint dabs
  s += `<clipPath id="mbp"><path d="${body}"/></clipPath><g clip-path="url(#mbp)"><ellipse cx="100" cy="204" rx="26" ry="26" fill="#fffaf3"/>` +
    `<circle cx="91" cy="200" r="4" fill="#7bd3c3"/><circle cx="108" cy="212" r="3.4" fill="#ffd45e"/><circle cx="104" cy="194" r="2.6" fill="#ec5f86"/></g>`;
  s += `<path d="${head}" fill="${FUR}" ${HU}/>`;
  s += `<clipPath id="mbo"><path d="M-60,-60 H260 V320 H-60 Z ${head.replace(/(-?[\d.]+),(-?[\d.]+)/g, (_, x, y) => `${x},${+(y - UP).toFixed(1)}`)}" clip-rule="evenodd"/></clipPath><clipPath id="mbl"><rect x="-60" y="120" width="320" height="200"/></clipPath>`;
  s += `<g clip-path="url(#mbo)"><g clip-path="url(#mbl)"><path d="${head}" fill="none" stroke="${O}" stroke-width="${SW * 2}" stroke-linejoin="round" ${HU}/></g></g>`;
  s += `<g ${HU}>`;
  s += [78, 122].map(x => `<ellipse cx="${x}" cy="86" rx="6.5" ry="3.6" fill="#fffaf2"/>`).join('');
  s += `<path d="M74.02,106.19 L66.09,103.14 M125.98,106.19 L133.91,103.14" stroke="${O}" stroke-width="2.6" stroke-linecap="round"/>`;
  s += `<ellipse cx="78" cy="112" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="78" cy="112" rx="5.33" ry="10.4" fill="${O}"/><ellipse cx="122" cy="112" rx="8" ry="13" fill="#fffaf2"/><ellipse cx="122" cy="112" rx="5.33" ry="10.4" fill="${O}"/>`;
  s += `<circle cx="79.82" cy="107.32" r="1.71" fill="#fff"/><circle cx="123.82" cy="107.32" r="1.71" fill="#fff"/>`;
  s += `<ellipse cx="60" cy="132" rx="11" ry="6.5" fill="#ffb0c0"/><ellipse cx="140" cy="132" rx="11" ry="6.5" fill="#ffb0c0"/>`;
  s += `<path d="M94,122 Q100,118 106,122 Q104,128 100,130 Q96,128 94,122 Z" fill="#ff7f9c" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/>`;
  s += `<path d="M91,134 Q95.5,139 100,134 Q104.5,139 109,134" fill="none" stroke="${O}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>`;
  s += `<path d="M48,122 L24,117 M45,130 L20,131 M152,122 L176,117 M155,130 L180,131" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
  s += `<circle cx="134" cy="146" r="3.2" fill="#8fb8ee"/>`;   // a dab of paint on her cheek
  // a red beret, tipped to one side, with its little stalk
  s += `<path d="M98,40 C102,30 108,30 108,38" fill="none" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M98,40 C102,30 108,30 108,38" fill="none" stroke="#e2475f" stroke-width="3" stroke-linecap="round"/>`;
  s += `<path d="M52,70 C46,50 74,36 104,38 C134,40 156,52 148,66 C140,76 64,80 52,70 Z" fill="#e2475f" stroke="${O}" stroke-width="${SW}" stroke-linejoin="round"/>`;
  s += `<path d="M70,52 C84,44 104,43 118,46" fill="none" stroke="#f47b8d" stroke-width="4" stroke-linecap="round"/>`;
  s += `</g></svg>`;
  return s;
}
// her texture, made once per game
function ensureMabel(scene, cb) {
  if (scene.textures.exists('mabel')) { cb(); return; }
  const done = () => { if (scene.sys && scene.sys.isActive()) cb(); };
  scene.textures.once('addtexture-mabel', done);
  if (!ensureMabel.asked) { ensureMabel.asked = true; scene.textures.addBase64('mabel', 'data:image/svg+xml;base64,' + btoa(mabelPainterSVG())); }
}
