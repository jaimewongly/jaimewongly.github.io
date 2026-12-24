// Shared look-and-feel and helpers used by every screen.

// The canvas is drawn at the screen's real pixel density so everything stays
// crisp on phones; the camera zoom lets the rest of the code work in CSS pixels.
const DPR = Math.min(window.devicePixelRatio || 1, 3);
const FONT = '"Fredoka", "Trebuchet MS", "Segoe UI", sans-serif';

const THEME = {
  bg: '#f3ead8',
  ink: '#4a3a45',
  inkSoft: '#8f7d88',
  card: '#fffaf0',
  cardEdge: '#e8d9bf',
  accent: '#ff8a65',
  accentDark: '#e0684a',
  mint: '#86c06a',
  mintDark: '#5f9a4f',
  sun: '#ffd36e',
  night: '#2b2a4c',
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

// How far in from each edge the screen is safe to draw on: the iPhone notch and home bar (all 0 elsewhere).
function safeArea() {
  let el = document.getElementById('safe-probe');
  if (!el) {
    el = document.createElement('div'); el.id = 'safe-probe';
    el.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
      'padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
    document.body.appendChild(el);
  }
  const cs = getComputedStyle(el), px = (v) => parseFloat(v) || 0;
  return { t: px(cs.paddingTop), r: px(cs.paddingRight), b: px(cs.paddingBottom), l: px(cs.paddingLeft) };
}

// True on phones and tablets (or once someone has touched the screen).
let touchSeen = false;
window.addEventListener('touchstart', () => { touchSeen = true; }, { passive: true, once: true });
function isTouch() {
  return touchSeen || (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
}

// A rounded, slightly puffy button. opts: { color, edge, textColor, size, onDown, onUp }
function addButton(scene, x, y, w, h, label, opts = {}) {
  const color = opts.color || THEME.card;
  const edge = opts.edge || THEME.cardEdge;
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const draw = (pressed) => {
    g.clear();
    const off = pressed ? 2 : 0;
    g.fillStyle(hex(edge), 1);
    g.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, Math.min(14, h / 2));
    g.fillStyle(hex(color), 1);
    g.fillRoundedRect(-w / 2, -h / 2 + off, w, h - 1, Math.min(14, h / 2));
  };
  draw(false);
  const t = addText(scene, 0, 0, label, opts.size || Math.min(20, h * 0.45), opts.textColor || THEME.ink, { fontStyle: '600' })
    .setOrigin(0.5);
  c.add([g, t]);
  // opts.hitPad grows the tap area past the drawn button (for small HUD buttons on phones)
  const pad = opts.hitPad || { x: 0, y: 0 };
  c.setSize(w + pad.x * 2, h + 4 + pad.y * 2);
  c.setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => { draw(true); t.y = 2; if (opts.onDown) opts.onDown(); });
  const up = (fire) => () => {
    draw(false); t.y = 0;
    if (fire && opts.onUp) opts.onUp();
    if (opts.onRelease) opts.onRelease();
  };
  c.on('pointerup', up(true));
  c.on('pointerout', up(false));
  c.label = t;
  c.redraw = draw;
  return c;
}

// Saved progress: how many burrows are finished (0-4), plus "seen intro".
const Save = {
  get done() { return +(localStorage.getItem('mossandpip.done') || 0); },
  set done(n) { localStorage.setItem('mossandpip.done', String(n)); },
  get introSeen() { return localStorage.getItem('mossandpip.intro') === '1'; },
  set introSeen(v) { localStorage.setItem('mossandpip.intro', v ? '1' : '0'); },
  reset() { this.done = 0; this.introSeen = false; },
};

// Little burst of coloured squares (pixel confetti).
function sparkleBurst(scene, x, y, count, colors, spread, size = 4) {
  for (let i = 0; i < count; i++) {
    const r = scene.add.rectangle(x, y, size, size, hex(colors[i % colors.length])).setDepth(5000);
    const a = Math.random() * Math.PI * 2;
    const d = spread * (0.5 + Math.random() * 0.6);
    scene.tweens.add({
      targets: r, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d - spread * 0.3,
      alpha: 0, angle: 90, duration: 500 + Math.random() * 300, ease: 'Cubic.easeOut',
      onComplete: () => r.destroy(),
    });
  }
}

// A speech bubble above a point; replaces any earlier bubble from the same owner.
function speech(scene, owner, x, y, text, ms = 1700) {
  if (owner.bubble) owner.bubble.destroy();
  const t = addText(scene, 0, 0, text, 15, THEME.ink, { fontStyle: '600', align: 'center' }).setOrigin(0.5);
  const w = t.width + 18, h = t.height + 10;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.12); g.fillRoundedRect(-w / 2, -h + 2, w, h, 10);
  g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -h - 1, w, h, 10);
  g.fillTriangle(-5, -2, 5, -2, 0, 6);
  t.y = -h / 2 - 1;
  const { w: vw } = viewSize(scene);
  const bx = Phaser.Math.Clamp(x, w / 2 + 4, vw - w / 2 - 4);
  const c = scene.add.container(bx, y, [g, t]).setDepth(6000);
  g.x = 0; t.x = 0;
  // keep the little tail pointing at the speaker even when the bubble is nudged
  if (bx !== x) { g.clear(); g.fillStyle(0x000000, 0.12); g.fillRoundedRect(-w / 2, -h + 2, w, h, 10);
    g.fillStyle(0xffffff, 1); g.fillRoundedRect(-w / 2, -h - 1, w, h, 10);
    const tx = Phaser.Math.Clamp(x - bx, -w / 2 + 10, w / 2 - 10); g.fillTriangle(tx - 5, -2, tx + 5, -2, tx, 6); }
  c.setScale(0.6); c.alpha = 0;
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 140, ease: 'Back.easeOut' });
  scene.time.delayedCall(ms, () => {
    if (!c.active) return;
    scene.tweens.add({ targets: c, alpha: 0, y: y - 6, duration: 200, onComplete: () => c.destroy() });
  });
  owner.bubble = c;
  return c;
}
