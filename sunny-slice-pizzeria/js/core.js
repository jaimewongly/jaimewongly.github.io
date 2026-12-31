// Shared look-and-feel, screen fitting, sounds and saving.

// The canvas is drawn at the screen's real pixel density so everything stays
// crisp on phones. Every screen is laid out on a fixed "design" stage
// (1280x720 sideways, 720x1280 upright) and the camera zooms it to fit.
const DPR = Math.min(window.devicePixelRatio || 1, 3);
const FONT = '"Fredoka", "Trebuchet MS", "Segoe UI", sans-serif';

// The arcade's house colours: one warm brown outline, cream cards, calm warm fills.
const THEME = {
  // (2026-12-30 glow-up: an evening pizzeria in terracotta, cream and basil, warm and bright)
  bg: '#eedcbc',
  dot: '#e2caa2',
  ink: '#7a4e32',
  inkSoft: '#a98263',
  ol: '#7a4e32',
  card: '#fffaf3',
  cardEdge: '#dfd2b6',      // the flat ledge under cards and buttons
  cardOff: '#f3e6cf',
  red: '#b9523a',           // terracotta
  redDark: '#97412f',
  title: '#8f3a31',         // the oxblood of the shop sign's name
  mint: '#9cbf7c',          // the house "go" colour: basil
  mintDark: '#7fa363',
  greenInk: '#4a6a39',
  sun: '#f4c45a',
  sunDark: '#d89f3c',
  wood: '#e8b77e',
  woodDark: '#c99560',
  paper: '#fffaf3',
  coin: '#f4c45a',
  coinDark: '#c98a1f',
  sky: '#9cc9ea',
};
// Button looks: fill, ledge, text.
const BTN = {
  plain: { fill: '#fffaf3', edge: '#dfd2b6', color: '#7a4e32' },
  go: { fill: '#f2bd55', edge: '#cf9536', color: '#6b4426' },      // warm golden sand
  warm: { fill: '#f6e6c6', edge: '#dcc39a', color: '#7a4e32' },    // cream
  off: { fill: '#f3e6cf', edge: '#dfd2b6', color: '#a98263' },
};
const OLN = 0x7a4e32;       // the outline, as a number for drawing
const LINE = 4;             // outline width on the 1280 x 720 stage (about 2 px on a phone held sideways)
const CALM = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function hex(s) { return parseInt(s.replace('#', ''), 16); }

function lerpColor(a, b, t) {
  t = Math.max(0, Math.min(1, t));
  const ar = (a >> 16) & 255, ag = (a >> 8) & 255, ab = a & 255;
  const br = (b >> 16) & 255, bg = (b >> 8) & 255, bb = b & 255;
  return (Math.round(ar + (br - ar) * t) << 16) | (Math.round(ag + (bg - ag) * t) << 8) | Math.round(ab + (bb - ab) * t);
}

function isPortrait(scene) {
  return scene.scale.width < scene.scale.height;
}

// The screen's safe area in CSS px: what the notch, rounded corners and home bar leave clear
// (on a phone held sideways the notch is on the left or right). All zero on a plain computer.
function safeInsets() {
  let p = document.getElementById('safe-probe');
  if (!p) {
    p = document.createElement('div'); p.id = 'safe-probe';
    p.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
      'padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)';
    document.body.appendChild(p);
  }
  const cs = getComputedStyle(p), n = (v) => parseFloat(v) || 0;
  return { t: n(cs.paddingTop), r: n(cs.paddingRight), b: n(cs.paddingBottom), l: n(cs.paddingLeft) };
}

// Fit the design stage (dw x dh) into the window's safe area and centre it there.
// Returns the visible world rectangle (the whole screen), which can be larger than the stage;
// scene.safe is the safe part of it, in stage units.
function fitCamera(scene, dw, dh) {
  const w = scene.scale.width / DPR, h = scene.scale.height / DPR, S = safeInsets();
  const sw = Math.max(1, w - S.l - S.r), sh = Math.max(1, h - S.t - S.b);
  const s = Math.min(sw / dw, sh / dh);
  const cam = scene.cameras.main;
  cam.setSize(scene.scale.width, scene.scale.height);
  cam.setOrigin(0, 0);
  cam.setZoom(DPR * s);
  const offX = S.l + (sw - dw * s) / 2, offY = S.t + (sh - dh * s) / 2;
  cam.setScroll(-offX / s, -offY / s);
  scene.stageScale = s;
  scene.view = { x: -offX / s, y: -offY / s, w: w / s, h: h / s };
  scene.safe = { t: S.t / s, r: S.r / s, b: S.b / s, l: S.l / s };
  return scene.view;
}

function textRes(scene) { return Math.max(1, Math.min(4, DPR * (scene.stageScale || 1))); }

function addText(scene, x, y, str, size, color, extra = {}) {
  return scene.add.text(x, y, str, Object.assign({
    fontFamily: FONT,
    fontSize: Math.round(size) + 'px',
    color: color || THEME.ink,
    resolution: textRes(scene),
  }, extra));
}

// Still drawings (the kitchen's walls and floor, the top bar, a string of lights) cost the phone nothing once they're a
// picture: their shapes are drawn once onto a canvas at the screen's full sharpness and that one picture is shown
// instead of thousands of shapes re-drawn every frame (Pixel Pals' fix). The shapes are kept, hidden, so the picture
// can be drawn again sharp after the screen changes size. b = the drawing's box, in its own units.
let bakeCam = null, bakeN = 0;
// Draws g's shapes into a new picture (texture) at k picture pixels per unit; its key, or null if it can't be kept.
function bakeCanvas(scene, g, b, k) {
  const W = Math.ceil(b.w * k), H = Math.ceil(b.h * k);
  const r = scene.sys.game.renderer, max = r.getMaxTextureSize ? r.getMaxTextureSize() : 4096;
  if (W < 1 || H < 1 || W > max || H > max || !g.renderCanvas) return null;   // too big to keep as one picture
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const ctx = cv.getContext('2d');
  if (!bakeCam) bakeCam = new Phaser.Cameras.Scene2D.Camera(0, 0, W, H);
  bakeCam.setScene(scene);
  const sx = g.x, sy = g.y, rot = g.rotation;
  g.setScale(k).setPosition(0, 0).setRotation(0);
  bakeCam.scrollX = b.x * k; bakeCam.scrollY = b.y * k;
  g.renderCanvas(r, g, bakeCam, null, ctx, false);
  g.setScale(1).setPosition(sx, sy).setRotation(rot);
  const key = 'baked-' + (++bakeN);
  scene.textures.addCanvas(key, cv);
  return key;
}
function bakeGraphics(scene, g, b, img) {
  const k = Math.max(1, scene.cameras.main.zoom), key = bakeCanvas(scene, g, b, k);
  if (!key) { g.setVisible(true); if (img) img.setVisible(false); return img || null; }   // leave the shapes
  g.setVisible(false);
  if (!scene.bakedList) {
    scene.bakedList = [];
    scene.events.once('shutdown', () => { scene.bakedList.forEach(e => { if (e.img.texture && scene.textures.exists(e.img.texture.key)) scene.textures.remove(e.img.texture.key); }); scene.bakedList = null; });
  }
  if (img) {
    const old = img.texture && img.texture.key;
    img.setTexture(key).setScale(1 / k).setVisible(true);
    if (old && old.startsWith('baked-') && scene.textures.exists(old)) scene.textures.remove(old);
  } else {
    img = scene.add.image(g.x + b.x, g.y + b.y, key).setOrigin(0).setScale(1 / k).setDepth(g.depth).setScrollFactor(g.scrollFactorX, g.scrollFactorY);
    const box = g.parentContainer;
    if (box) { box.remove(img); box.addAt(img, box.getIndex(g)); }
    scene.bakedList.push({ g, b, img, k });
  }
  return img;
}
// After the screen changes size: draw the pictures again if they'd now look soft (or are needlessly big).
function rebakeGraphics(scene) {
  const k = Math.max(1, scene.cameras.main.zoom);
  (scene.bakedList || []).forEach(e => { if (e.img.scene && Math.abs(e.k - k) > 0.01) { e.k = k; bakeGraphics(scene, e.g, e.b, e.img); } });
}

// A house button: cream (or a colour), the brown outline, and a flat ledge underneath.
// opts.kind: 'plain', 'go' (green), 'warm' (butter) or 'off'; opts.fill / edge / color override it.
function addButton(scene, x, y, w, h, label, opts = {}) {
  const K = BTN[opts.kind || 'plain'];
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const t = addText(scene, 0, -1, label, opts.size || 26, opts.color || K.color, { fontStyle: '600', align: 'center' })
    .setOrigin(0.5);
  const r = opts.round ? h / 2 : Math.min(h / 2, 18);
  c.enabled = true;
  c.draw = (fill, edge, textColor) => {
    c.fillColor = fill; c.edgeColor = edge;
    g.clear();
    g.fillStyle(hex(edge)).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, r);
    g.fillStyle(hex(fill)).fillRoundedRect(-w / 2, -h / 2, w, h, r);
    g.lineStyle(LINE, OLN, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    if (textColor) t.setColor(textColor);
  };
  c.look = (kind) => { const B = BTN[kind]; c.draw(B.fill, B.edge, B.color); return c; };
  c.draw(opts.fill || K.fill, opts.edge || K.edge, opts.color || K.color);
  c.add([g, t]);
  c.label = t;
  c.bg = g;
  // On a phone the stage is shrunk to fit, so make the tap area at least 44 screen pixels
  // each way even when the drawn button is smaller.
  const minHit = 44 / (scene.stageScale || 1);
  c.setSize(Math.max(w, minHit), Math.max(h, minHit));
  c.setInteractive({ useHandCursor: true });
  c.setEnabled = (on) => {
    c.enabled = on;
    c.setAlpha(on ? 1 : 0.5);
    return c;
  };
  c.on('pointerover', () => { if (c.enabled && !CALM) scene.tweens.add({ targets: c, scale: 1.04, duration: 90 }); });
  c.on('pointerout', () => scene.tweens.add({ targets: c, scale: 1, duration: 90 }));
  c.on('pointerdown', (p, lx, ly, ev) => {
    if (ev) ev.stopPropagation();
    if (c.enabled) c.setScale(0.95);
  });
  c.on('pointerup', (p, lx, ly, ev) => {
    if (ev) ev.stopPropagation();
    c.setScale(1);
    if (!c.enabled) { Sfx.nope(); return; }
    Sfx.click();
    if (opts.onClick) opts.onClick();
  });
  return c;
}

// A house card: cream, outlined, on a flat ledge.
function drawCard(g, x, y, w, h, opts = {}) {
  const r = opts.r || 20;
  g.fillStyle(hex(opts.edge || THEME.cardEdge)).fillRoundedRect(x, y + (opts.ledge || 6), w, h, r);
  if (opts.ledge) g.lineStyle(opts.line || LINE, OLN, 1).strokeRoundedRect(x, y + opts.ledge, w, h, r);
  g.fillStyle(hex(opts.fill || THEME.card)).fillRoundedRect(x, y, w, h, r);
  g.lineStyle(opts.line || LINE, OLN, 1).strokeRoundedRect(x, y, w, h, r);
}

// The menus' backdrop: warm butter with a calm scatter of dots.
function drawWallpaper(scene) {
  const v = scene.view;
  const g = scene.add.graphics();
  g.fillStyle(hex(THEME.bg)).fillRect(v.x - 2, v.y - 2, v.w + 4, v.h + 4);
  g.fillStyle(hex(THEME.dot));
  const s = 56;
  for (let y = Math.floor(v.y / s) * s, r = Math.floor(v.y / s); y < v.y + v.h + s; y += s, r++) {
    for (let x = Math.floor(v.x / s) * s + (r % 2 ? s / 2 : 0); x < v.x + v.w + s; x += s) g.fillCircle(x, y, 4);
  }
  return g;
}

function starPoints(cx, cy, outer, inner, points = 5) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const rad = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + i * Math.PI / points;
    pts.push(new Phaser.Math.Vector2(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad));
  }
  return pts;
}

// Drawn pictures from js/pizza-art.js: a star (gold or empty), a coin, a button glyph.
function addStar(scene, x, y, size, filled) { return scene.add.image(x, y, filled ? 'star-full' : 'star-empty').setDisplaySize(size, size); }
function addCoin(scene, x, y, size) { return scene.add.image(x, y, 'coin').setDisplaySize(size, size); }
function addGlyph(scene, x, y, name, size) { return scene.add.image(x, y, 'glyph-' + name).setDisplaySize(size, size); }

// A speech bubble with words in it (the chef's little remarks).
function addSpeech(scene, x, y, str, size = 20) {
  const c = scene.add.container(x, y);
  const t = addText(scene, 0, 0, str, size, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
  const w = t.width + 28, h = t.height + 14, g = scene.add.graphics();
  g.fillStyle(hex(THEME.card)).fillRoundedRect(-w / 2, -h / 2, w, h, 14);
  g.lineStyle(3.5, OLN).strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
  g.fillStyle(hex(THEME.card)).fillTriangle(-9, h / 2 - 2, 9, h / 2 - 2, 0, h / 2 + 11);
  g.lineStyle(3.5, OLN).lineBetween(-9, h / 2, 0, h / 2 + 11).lineBetween(9, h / 2, 0, h / 2 + 11);
  c.add([g, t]);
  return c;
}

function sparkleBurst(scene, x, y, count, colors, spread) {
  for (let i = 0; i < count; i++) {
    const g = scene.add.graphics({ x, y });
    const size = Phaser.Math.Between(7, 14);
    g.fillStyle(hex(Phaser.Utils.Array.GetRandom(colors)));
    g.fillPoints(starPoints(0, 0, size, size * 0.45), true);
    g.lineStyle(2.5, OLN).strokePoints(starPoints(0, 0, size, size * 0.45), true);
    g.setDepth(80);
    const a = (i / count) * Math.PI * 2 + Math.random() * 0.4;
    const d = spread * (0.6 + Math.random() * 0.6);
    scene.tweens.add({
      targets: g, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d,
      angle: Phaser.Math.Between(-180, 180), alpha: 0, scale: 0.3,
      duration: 800 + Math.random() * 400, ease: 'Cubic.Out',
      onComplete: () => g.destroy(),
    });
  }
}

function confetti(scene, colors) {
  const v = scene.view;
  if (CALM) return;
  for (let i = 0; i < 90; i++) {
    const cw = Phaser.Math.Between(9, 16);
    const rect = scene.add.rectangle(v.x + Math.random() * v.w, v.y - 20 - Math.random() * 100, cw, cw * 0.6,
      hex(Phaser.Utils.Array.GetRandom(colors))).setDepth(90).setStrokeStyle(2, OLN);
    rect.angle = Math.random() * 360;
    scene.tweens.add({
      targets: rect, y: v.y + v.h + 30, x: rect.x + Phaser.Math.Between(-100, 100),
      angle: rect.angle + Phaser.Math.Between(-540, 540),
      duration: Phaser.Math.Between(1800, 3400), delay: Math.random() * 500, ease: 'Sine.In',
      onComplete: () => rect.destroy(),
    });
  }
}

// A tiny copy of the Sound Lab's voice (sound-lab js/synth.js), so the sounds picked there play
// here exactly as they were heard: v.tone / v.noise / v.bell, a small soft room for the "wet"
// echo, note names N and bell recipes INST. Everything goes into dest (the master volume), so
// volume, mute and the limiter still apply. The room and noise are made once per audio context
// and made again for a new one (phones rebuild the audio context after waking).
const labVoice = (() => {
  const kits = new WeakMap();
  function kit(c, dest) {
    let K = kits.get(c);
    if (K && K.dest === dest) return K;
    const len = Math.floor(c.sampleRate * 1.4), ir = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
    }
    const verb = c.createConvolver(), tone = c.createBiquadFilter(), room = c.createGain();
    verb.buffer = ir; tone.type = "lowpass"; tone.frequency.value = 5000;
    room.connect(tone).connect(verb).connect(dest);
    const noise = c.createBuffer(1, c.sampleRate, c.sampleRate), nd = noise.getChannelData(0);
    for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    K = { dest, room, noise };
    kits.set(c, K);
    return K;
  }
  // soft exponential envelope
  function env(g, t, attack, dur, vol) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(vol, 0.0002), t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.01));
  }
  function filters(c, node, o) {
    let last = node;
    if (o.lp) { const f = c.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = o.lp; f.Q.value = o.lpq || 0.5; last.connect(f); last = f; }
    if (o.hp) { const f = c.createBiquadFilter(); f.type = "highpass"; f.frequency.value = o.hp; f.Q.value = 0.5; last.connect(f); last = f; }
    return last;
  }
  // a voice that starts at t0; level scales the whole sound (its loudness match)
  function voice(c, dest, t0, level) {
    const K = kit(c, dest), dry = c.createGain(), wet = c.createGain();
    dry.gain.value = wet.gain.value = level == null ? 1 : level;
    dry.connect(dest); wet.connect(K.room);
    const out = (g, w) => { g.connect(dry); if (w) { const s = c.createGain(); s.gain.value = w; g.connect(s).connect(wet); } };
    const v = {
      tone(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.2, osc = c.createOscillator(), g = c.createGain();
        osc.type = o.type || "sine";
        osc.frequency.setValueAtTime(o.f, t);
        if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur * 0.8));
        if (o.detune) osc.detune.value = o.detune;
        if (o.vib) { // a little wobble: [rate Hz, depth Hz]
          const lfo = c.createOscillator(), lg = c.createGain();
          lfo.frequency.value = o.vib[0]; lg.gain.value = o.vib[1];
          lfo.connect(lg).connect(osc.frequency);
          lfo.start(t); lfo.stop(t + dur + 0.05);
        }
        env(g, t, o.attack || 0.006, dur, o.vol || 0.1);
        filters(c, osc, o).connect(g);
        out(g, o.wet);
        osc.start(t); osc.stop(t + dur + 0.05);
      },
      // a burst of filtered noise whose filter sweeps from f to `to`
      noise(o) {
        const t = t0 + (o.at || 0), dur = o.dur || 0.1;
        const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
        src.buffer = K.noise;
        src.playbackRate.value = o.rate || 1;
        f.type = o.filter || "bandpass";
        f.frequency.setValueAtTime(o.f || 1000, t);
        if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + (o.glide || dur));
        f.Q.value = o.q || 1;
        env(g, t, o.attack || 0.004, dur, o.vol || 0.1);
        src.connect(f).connect(g);
        out(g, o.wet);
        src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
      },
      // a few sine partials, each with its own fade: [ratio, loudness, seconds]
      bell(o) {
        for (const [ratio, amp, decay] of (o.parts || [[1, 1, 1]])) {
          if (o.f * ratio > 16000) continue;
          v.tone({ at: o.at, f: o.f * ratio, dur: decay * (o.len || 1), vol: (o.vol || 0.1) * amp, attack: o.attack || 0.003, wet: o.wet, lp: o.lp });
        }
      },
    };
    return v;
  }
  voice.N = {};
  ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"].forEach((n, i) => {
    for (let oct = 2; oct <= 8; oct++) voice.N[n + oct] = 440 * Math.pow(2, (i - 9) / 12 + (oct - 4));
  });
  voice.INST = {
    glock: [[1, 1, 0.9], [2.76, 0.35, 0.25], [5.4, 0.15, 0.08]],
    kalimba: [[1, 1, 0.7], [5.95, 0.22, 0.07], [3.01, 0.06, 0.12]],
    marimba: [[1, 1, 0.45], [3.93, 0.3, 0.07], [9.2, 0.06, 0.025]],
    softBell: [[1, 1, 1.6], [2.0, 0.45, 0.9], [2.99, 0.25, 0.5], [4.16, 0.12, 0.3]],
    musicBox: [[1, 1, 1.1], [3.98, 0.12, 0.25], [6.2, 0.06, 0.09]],
    triangle: [[1, 1, 0.9], [2.92, 0.35, 0.5], [4.71, 0.18, 0.3], [6.8, 0.08, 0.15]],
  };
  return voice;
})();

// Tiny sound effects made with the browser's built-in synthesizer, so the game needs no audio files.
const Sfx = {
  ctx: null,
  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (the Sound Lab notes start 0.01 s after they're asked for).
  // Buzzes follow their own switch, not the mute button, so the game calls Sfx.buzz beside its sounds.
  // (2026-12-27: buzzes are throttled like the sounds, so a busy moment never piles them up: none starts within
  // 0.06 s of the last one, and at most three a half second.)
  _buzzT: [],
  buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const now = performance.now() / 1000 + at;
    this._buzzT = this._buzzT.filter((t) => Math.abs(now - t) < 0.5);
    if (this._buzzT.some((t) => Math.abs(now - t) < 0.06) || this._buzzT.length >= 3) return;
    this._buzzT.push(now);
    const ms = Math.round((0.01 + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  },
  muted: localStorage.getItem('sunnyslice.muted') === '1',
  wake(fromGesture) {
    const c0 = this.ctx;
    if (c0 && (fromGesture ? (Sfx._stale || c0.__houseStuck || c0.state !== 'running') && performance.now() - (c0.__born || 0) > 1000 : c0.state === 'closed')) {
      var replay = !!Music.timer;
      if (replay) { clearInterval(Music.timer); Music.timer = null; }
      Music.out = null;
      try { this.ctx.close().catch(() => {}); } catch (e) { /* ignore */ }
      this.ctx = null; this._bus = null;
    }
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.ctx.__born = performance.now();
      const b = this.ctx.createBuffer(1, 1, 22050), s = this.ctx.createBufferSource();
      s.buffer = b; s.connect(this.ctx.destination); s.start(0);
    }
    if (fromGesture) Sfx._stale = false;
    if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
    if (replay) Music.start();
  },

  // Everything plays through one master volume, a gentle compressor so fanfares never get harsh,
  // and a safety limiter for the peaks: the loudness standard shared by all the games
  // (hub notes: volume-standard.md).
  volume: 0.363,
  bus() {
    if (!this._bus) {
      const c = this.ctx;
      const comp = c.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
      comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = c.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
      lim.attack.value = 0.001; lim.release.value = 0.1;
      this._bus = c.createGain();
      this._bus.gain.value = this.volume;
      this._bus.connect(comp).connect(lim).connect(c.destination);
    }
    return this._bus;
  },

  setMuted(m) { this.muted = m; localStorage.setItem('sunnyslice.muted', m ? '1' : '0'); },
  tone(freq, dur, { type = 'sine', vol = 0.12, delay = 0, slideTo = null } = {}) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain).connect(this.bus());
    osc.start(t);
    osc.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.05, delay = 0, freq = 1200) {
    if (this.muted) return;
    this.wake();
    if (!this.ctx) return;
    const t = this.ctx.currentTime + delay;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filt = this.ctx.createBiquadFilter();
    filt.type = 'bandpass'; filt.frequency.value = freq;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filt).connect(gain).connect(this.bus());
    src.start(t);
  },
  // No pile-ups (2026-12-27): in a busy kitchen many things happen in one moment (three toppings land, two cups
  // fill), so the same sound never starts twice within GATE_GAP s, and no more than three sounds start within
  // 0.12 s; anything past that is simply skipped. The big shows (yay, win) always play.
  _last: {}, _recent: [],
  gate(name, gap = 0.07) {
    if (name === 'yay' || name === 'win') return true;
    const now = performance.now() / 1000;
    if (this._last[name] != null && now - this._last[name] < gap) return false;
    this._recent = this._recent.filter((t) => now - t < 0.12);
    if (this._recent.length >= 3) return false;
    this._last[name] = now; this._recent.push(now);
    return true;
  },
  // plays a Sound Lab recipe (sound-lab js/games/sunny-slice-pizzeria.js) through the master volume;
  // level matches it to the loudness of the sound it replaced (Sfx.LAB)
  lab(name, fn) {
    if (this.muted || !this.gate(name)) return;
    this.wake();
    if (!this.ctx) return;
    fn(labVoice(this.ctx, this.bus(), this.ctx.currentTime + 0.01, this.LAB[name]));
  },
  // (2026-12-27, Jaime: "the only sound effect is the background music": the kitchen's sounds were all there, but
  // most sat well under the music, and the low sine plops can't be heard at all on a phone's little speaker. So
  // every piece of equipment now has its own sound, pitched where a phone can play it, about twice the music's
  // loudness; the oven's ding, the coins and the shows stay on top.)
  LAB: { click: 0.75, nope: 0.9, squish: 4.2, sprinkle: 3.2, sizzle: 0.61, ding: 0.67, beep: 1.6, bell: 0.52, coin: 0.75, yay: 0.59, meh: 0.83, win: 0.363,
         plop: 3, ovenIn: 1.7, ovenOut: 0.62, trayIn: 2.4, plate: 0.85, clink: 1.4, pour: 1.1, ready: 0.9, swish: 1.1, tink: 1 },
  // a bright little cash-register coin (used by Coins in the Jar and Kitchen Party)
  _ching(v, at, f, vol) { v.bell({ at, f, vol: vol || 0.05, parts: [[1, 1, 0.3], [2.4, 0.5, 0.15], [4.1, 0.25, 0.08]] }); },
  // Soft Tick (a house sound): a tiny wooden tick
  click() { this.lab('click', (v) => v.tone({ f: 1200, dur: 0.035, vol: 0.08, type: 'triangle', lp: 3200, attack: 0.002 })); },
  // Soft Boop (a house sound): a round little "boop" going down
  nope() { this.lab('nope', (v) => v.tone({ f: 620, to: 470, glide: 0.12, dur: 0.16, vol: 0.12, type: 'triangle', lp: 1800, attack: 0.01 })); },
  // Knead Knead: two squishy presses (the pitch still wobbles a little each time)
  squish() {
    const k = (180 + Math.random() * 60) / 210;
    this.lab('squish', (v) => [0, 0.1].forEach((at) => v.noise({ at, f: 900 * k, to: 2200 * k, dur: 0.08, vol: 0.1, q: 3, attack: 0.01 })));
  },
  // Into the Bin: the lid's soft thunk and a little whoosh
  swish() { this.lab('swish', (v) => { v.noise({ f: 2600, to: 1100, dur: 0.14, vol: 0.1, q: 1.2, attack: 0.01 }); v.tone({ at: 0.07, f: 560, to: 400, dur: 0.09, vol: 0.09, type: 'triangle', lp: 1800 }); }); },
  // Shake Shake: a little shaker, three soft grains
  sprinkle() { this.lab('sprinkle', (v) => [0, 0.04, 0.08].forEach((at, i) => v.noise({ at, f: 4500 - i * 400, dur: 0.035, vol: 0.08, q: 2, attack: 0.002 }))); },
  // Little Pop: something picked up or set down (dough, a pizza, the warming rack); i nudges the pitch
  plop(i = 0) { this.lab('plop', (v) => { v.tone({ f: 760 + (i % 6) * 45, to: 500, glide: 0.07, dur: 0.1, vol: 0.12, type: 'triangle', lp: 3600, attack: 0.003 }); v.noise({ f: 2600, dur: 0.02, vol: 0.04, q: 2 }); }); },
  // Oven Door In: the door's soft clunk, then the warm whoosh as the pizza slides in
  ovenIn() { this.lab('ovenIn', (v) => { v.noise({ f: 1500, dur: 0.035, vol: 0.09, q: 1.5 }); v.tone({ f: 380, to: 280, dur: 0.08, vol: 0.09, type: 'triangle', lp: 1600 }); v.noise({ at: 0.05, f: 800, to: 2600, glide: 0.2, dur: 0.25, vol: 0.09, q: 1, attack: 0.04 }); }); },
  // Oven Door Out: the clunk, and the pizza pops out onto the peel
  ovenOut() { this.lab('ovenOut', (v) => { v.noise({ f: 1500, dur: 0.035, vol: 0.09, q: 1.5 }); v.tone({ f: 380, to: 280, dur: 0.08, vol: 0.08, type: 'triangle', lp: 1600 }); v.tone({ at: 0.07, f: 880, to: 600, glide: 0.07, dur: 0.1, vol: 0.11, type: 'triangle', lp: 3600 }); }); },
  // Tray In: a breadstick tray clinks into the little oven, with a small whoosh
  trayIn() { this.lab('trayIn', (v) => { v.bell({ f: labVoice.N.A6, vol: 0.05, parts: [[1, 1, 0.14], [2.7, 0.4, 0.06]] }); v.noise({ at: 0.03, f: 900, to: 2200, glide: 0.16, dur: 0.18, vol: 0.07, q: 1, attack: 0.03 }); }); },
  // Plate Slide: a plate of breadsticks slides over the counter to a customer
  plate() { this.lab('plate', (v) => { v.noise({ f: 1300, to: 2800, glide: 0.12, dur: 0.13, vol: 0.08, q: 1.2, attack: 0.02 }); v.tone({ at: 0.1, f: 700, to: 560, dur: 0.08, vol: 0.09, type: 'triangle', lp: 3000 }); }); },
  // Cup Clink: a full cup is handed over
  clink() { const N = labVoice.N; this.lab('clink', (v) => { v.bell({ f: N.C7, vol: 0.05, parts: [[1, 1, 0.18], [2.4, 0.3, 0.08]] }); v.bell({ at: 0.05, f: N.E7, vol: 0.035, parts: [[1, 1, 0.14]] }); }); },
  // Tip Tink: a tip coin drops into the jar
  tink() { const N = labVoice.N; this.lab('tink', (v) => { this._ching(v, 0, N.D7, 0.04); this._ching(v, 0.06, N.Gb7, 0.025); }); },
  // the new record landing on the menu board (record show): a soft chalky tok and a tiny ding on top
  land() { this.noise(0.04, 0.04, 0, 1500); this.tone(480, 0.08, { type: 'triangle', vol: 0.07, slideTo: 340 }); this.tone(1319, 0.16, { type: 'sine', vol: 0.03, delay: 0.03 }); },
  chop() { this.noise(0.12, 0.08, 0, 2200); this.tone(140, 0.08, { type: 'triangle', vol: 0.06 }); },
  // Oven Timer: a little timer bell, ding-ding
  ding() { this.lab('ding', (v) => [0, 0.13].forEach((at) => v.bell({ at, f: labVoice.N.E6, vol: 0.06, parts: labVoice.INST.triangle, len: 0.45, wet: 0.2 }))); },
  // Shop Door Bell: the jingly bell over a shop door
  bell() { const N = labVoice.N; this.lab('bell', (v) => [0, 0.06, 0.12].forEach((at, i) => v.bell({ at, f: [N.A6, N.E6, N.A6][i], vol: 0.045, parts: labVoice.INST.triangle, len: 0.4, wet: 0.25 }))); },
  // Oven Whoosh: a warm puff as the pizza slides in
  sizzle() { this.lab('sizzle', (v) => { v.noise({ f: 800, to: 2600, glide: 0.2, dur: 0.25, vol: 0.09, q: 1, attack: 0.04 }); v.noise({ at: 0.1, filter: 'highpass', f: 5000, dur: 0.25, vol: 0.03, attack: 0.03 }); }); },
  // Coins in the Jar: two coins landing in a tip jar. The game calls coin(0) then coin(1);
  // the jar plays its whole sound on coin(0), so coin(1) stays quiet.
  coin(i = 0) {
    if (i) return;
    const N = labVoice.N;
    this.lab('coin', (v) => { this._ching(v, 0, N.A6, 0.05); this._ching(v, 0.07, N.D7, 0.04); this._ching(v, 0.13, N.A6, 0.025); });
  },
  // Bell Whoop: a glittery bell run with a sparkle
  yay() { const N = labVoice.N; this.lab('yay', (v) => [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.06, parts: labVoice.INST.glock, len: 0.5, wet: 0.3 }))); },
  // Hmm-Nope: a bendy, unimpressed "hmm"
  meh() { const N = labVoice.N; this.lab('meh', (v) => v.tone({ f: N.A5, to: N.E5, glide: 0.25, dur: 0.3, vol: 0.07, type: 'triangle', lp: 2000, attack: 0.02, vib: [6, 8] })); },
  // Worried Bell: a little hurry-up bell, higher when it's getting worse
  beep(hi) { this.lab('beep', (v) => v.bell({ f: hi ? labVoice.N.F6 : labVoice.N.D6, vol: 0.06, parts: labVoice.INST.glock, len: 0.15 })); },
  // the drink machine: a soft glug-glug as a cup starts to fill
  pour() { this.lab('pour', (v) => { [0, 0.1, 0.2].forEach((at, i) => v.tone({ at, f: 560 - i * 40, to: 760 - i * 40, glide: 0.07, dur: 0.08, vol: 0.09, type: 'triangle', lp: 2600 })); v.noise({ f: 1500, dur: 0.32, vol: 0.035, q: 0.8, attack: 0.03 }); }); },
  // a cup is full, or the breadsticks are on their plates: two little pops going up
  ready() { this.lab('ready', (v) => { v.tone({ f: 660, dur: 0.06, vol: 0.08, type: 'triangle', lp: 3600 }); v.tone({ at: 0.07, f: 880, dur: 0.08, vol: 0.08, type: 'triangle', lp: 3600 }); }); },
  step() { this.tone(240 + Math.random() * 40, 0.04, { type: 'sine', vol: 0.025 }); },
  huff() { this.tone(300, 0.2, { type: 'sawtooth', vol: 0.03, slideTo: 150 }); },
  // Kitchen Party: a ching, a run, and a big bell chord
  win() {
    const N = labVoice.N, INST = labVoice.INST;
    this.lab('win', (v) => {
      this._ching(v, 0, N.E7);
      [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: 0.08 + i * 0.08, f, vol: 0.1, parts: INST.kalimba, wet: 0.3 }));
      [N.E6, N.G6, N.C7].forEach((f) => v.bell({ at: 0.5, f, vol: 0.05, parts: INST.softBell, wet: 0.4 }));
    });
  },
};

// Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
// Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
// and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
// fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
// (Sfx.wake() without true, from game code, only makes or resumes.) A context made in the last second is only resumed, so touchend + click don't build two.
Sfx._stale = false;
document.addEventListener('visibilitychange', () => { Sfx._stale = true; });
window.addEventListener('pageshow', () => { Sfx._stale = true; });
['touchend', 'click', 'keydown'].forEach((ev) => document.addEventListener(ev, () => Sfx.wake(true), { capture: true, passive: true }));

// Saved progress: coins, upgrades and stars, kept in the browser.
const Save = {
  key: 'sunnyslice.rush',
  data: null,
  defaults() {
    return { coins: 0, upgrades: {}, dayStars: {}, bestCoins: {}, served: 0 };
  },
  load() {
    try { this.data = Object.assign(this.defaults(), JSON.parse(localStorage.getItem(this.key) || '{}')); }
    catch (e) { this.data = this.defaults(); }
    // The Chef Shoes left the shop when the walking did (every tap happens right away now): anyone who had
    // bought them gets their coins back, once.
    const up = this.data.upgrades || (this.data.upgrades = {});
    if (up.shoes) {
      this.data.coins = (+this.data.coins || 0) + (up.shoes >= 2 ? 575 : 175);
      delete up.shoes;
      try { this.write(); } catch (e) { /* storage is off: they're simply not in the shop */ }
    }
    // Version 2 (2026-12-25) brought the drink machine, the breadstick oven, orders of up to three things and the
    // decor shop. Nothing old changes: days, coins and upgrades stay just as they were. A pizzeria that was already
    // open gets a little "New at the pizzeria!" note the next time it opens (see RushScene.showNews).
    if (!(this.data.v >= 2)) {
      const d = this.data, old = (d.run && d.run.day > 1) || d.coins > 0 || Object.keys(up).length > 0;
      d.v = 2;
      if (old) d.news = 1;
      try { this.write(); } catch (e) { /* storage is off */ }
    }
    if (!this.data.decor || typeof this.data.decor !== 'object') this.data.decor = {};
    const dc = this.data.decor;
    if (!dc.own || typeof dc.own !== 'object') dc.own = {};
    if (!dc.on || typeof dc.on !== 'object') dc.on = {};
    return this.data;
  },
  // The decor shop: own = { 'group.look': 1 } for what's been bought, on = { group: look } for what's in use.
  // (Each group's first look is free and always owned, and so is any look priced 0: the pizzeria's looks from
  // before the 2026-12-30 glow-up stay free to pick.)
  decorOn(group) { const d = this.data && this.data.decor; return d && d.on ? d.on[group] : undefined; },
  ownsDecor(group, look) {
    const G = DECOR.find(g => g.id === group);
    const L = G && G.looks.find(l => l.id === look);
    return !!G && (G.looks[0].id === look || (!!L && L.price === 0) || !!((this.data.decor || {}).own || {})[group + '.' + look]);
  },
  buyDecor(group, look, price) {
    if (this.ownsDecor(group, look)) return true;
    if (this.data.coins < price) return false;
    this.data.coins -= price;
    if (!this.data.decor) this.data.decor = { own: {}, on: {} };
    this.data.decor.own[group + '.' + look] = 1;
    this.data.decor.on[group] = look;
    this.write();
    return true;
  },
  useDecor(group, look) {
    if (!this.ownsDecor(group, look)) return false;
    this.data.decor.on[group] = look;
    this.write();
    return true;
  },
  write() { localStorage.setItem(this.key, JSON.stringify(this.data)); },
  get coins() { return this.data.coins; },
  addCoins(n) { this.data.coins += n; this.write(); },
  level(id) { return this.data.upgrades[id] || 0; },
  has(id) { return this.level(id) > 0; },
  buy(id, price) {
    if (this.data.coins < price) return false;
    this.data.coins -= price;
    this.data.upgrades[id] = this.level(id) + 1;
    this.write();
    return true;
  },
  // The run: { day, level, best }. day = the day to play next; level = how busy it is (see dayPlan);
  // best = the most coins earned in one day (the record). A save from when the game had ten separate days carries
  // on from the day after the last one finished there (its coins and upgrades are kept as they are).
  run() {
    const d = this.data;
    if (!d.run || !(d.run.day >= 1)) {
      let n = 0;
      for (const k in d.dayStars || {}) if (d.dayStars[k] > 0) n = Math.max(n, Math.min(10, +k || 0));
      let best = 0;
      for (const k in d.bestCoins || {}) best = Math.max(best, +d.bestCoins[k] || 0);
      d.run = { day: n + 1, level: n + 1, best };
    }
    return d.run;
  },
  // A day is done. Tomorrow always comes. It's a little busier than today if today went fine (at least 60%
  // of the coin goal; the old two or three stars) and a little quieter if it didn't, so nobody gets stuck
  // against days that are too much for their kitchen.
  endDay(fine, coins) {
    const r = this.run();
    r.day += 1;
    r.level = fine ? Math.min(r.level + 1, r.day) : Math.max(1, r.level - 1);
    r.best = Math.max(r.best || 0, coins);
    this.write();
  },
  // Start over: a brand new pizzeria (day 1, no coins, nothing bought).
  reset() { this.data = this.defaults(); this.data.v = 2; this.data.decor = { own: {}, on: {} }; this.write(); },
};
Save.load();

// A little coin icon.
// Coin counter pill: returns { container, set(n) }.
function addCoinPill(scene, x, y, opts = {}) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const w = opts.w || 170, h = 56;
  g.fillStyle(hex(THEME.cardEdge)).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, h / 2);
  g.fillStyle(hex(THEME.card)).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  g.lineStyle(LINE, OLN).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
  const coin = addCoin(scene, -w / 2 + 30, 0, 40);
  const t = addText(scene, -w / 2 + 58, -1, String(Save.coins), 30, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5);
  c.add([g, coin, t]);
  c.coinX = -w / 2 + 30;
  c.set = (n) => { t.setText(String(n)); };
  return c;
}

// Background music: an original, gentle bossa-style loop played live by the browser's synthesizer
// (soft electric piano chords, a walking bass, a vibraphone tune and a brushed shaker).
// It has its own on/off switch, separate from the sound effects, and plays quietly.
const Music = {
  on: localStorage.getItem('sunnyslice.music') !== '0',
  fast: false,
  bpm: 108,
  timer: null,
  step: 0,
  next: 0,
  out: null,
  level: 0.115, // music volume under the effects (loudness standard)
  radioTrim: 0.8, // ...and with the Cozy Radio's extra players in, the whole band is trimmed to the same loudness
  radio() { return typeof Save !== 'undefined' && Save.has('chairs'); },
  setOn(v) {
    this.on = v;
    localStorage.setItem('sunnyslice.music', v ? '1' : '0');
    if (v) this.start(); else this.stop();
  },
  // A touch quicker during rush hour and at closing time.
  setFast(f) { this.fast = f; },
  start() {
    if (!this.on || this.timer) return;
    Sfx.wake();
    const ctx = Sfx.ctx;
    if (!ctx) return;
    if (!this.out) {
      const warm = ctx.createBiquadFilter();
      warm.type = 'lowpass'; warm.frequency.value = 3200;
      this.out = ctx.createGain();
      this.out.connect(warm).connect(Sfx.bus());
    }
    const t = ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setValueAtTime(0.0001, t);
    this.wasRadio = this.radio();
    this.out.gain.exponentialRampToValueAtTime(this.level * (this.wasRadio ? this.radioTrim : 1), t + 1.5);
    this.next = t + 0.1;
    this.timer = setInterval(() => this.tick(), 60);
  },
  stop() {
    if (!this.timer) return;
    clearInterval(this.timer);
    this.timer = null;
    const ctx = Sfx.ctx, t = ctx.currentTime;
    this.out.gain.cancelScheduledValues(t);
    this.out.gain.setValueAtTime(this.out.gain.value, t);
    this.out.gain.linearRampToValueAtTime(0, t + 0.3);
  },
  tick() {
    const ctx = Sfx.ctx;
    if (document.hidden) { this.next = ctx.currentTime + 0.1; return; }
    if (this.next < ctx.currentTime) this.next = ctx.currentTime + 0.05;
    while (this.next < ctx.currentTime + 0.25) {
      this.play(this.step, this.next);
      this.next += 60 / (this.bpm * (this.fast ? 1.12 : 1)) / 2;   // eighth notes
      this.step = (this.step + 1) % 128;
    }
  },
  note(m, t, dur, { type = 'sine', vol = 0.1, attack = 0.01, detune = 0 } = {}) {
    const ctx = Sfx.ctx;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.value = 440 * Math.pow(2, (m - 69) / 12);
    o.detune.value = detune;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.out);
    o.start(t); o.stop(t + dur + 0.05);
  },
  shaker(t, vol) {
    const ctx = Sfx.ctx;
    if (!this.noiseBuf) {
      const len = Math.floor(ctx.sampleRate * 0.08);
      this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    }
    const src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = this.noiseBuf;
    f.type = 'highpass'; f.frequency.value = 6000;
    g.gain.value = vol;
    src.connect(f).connect(g).connect(this.out);
    src.start(t);
  },
  // Fmaj7 · Dm7 · Gm7 · C7, two bars each... then a little turnaround on the last time round.
  CHORDS: [[41, [57, 60, 64, 67]], [38, [57, 60, 62, 65]], [43, [58, 62, 65, 69]], [36, [58, 62, 64, 67]],
           [41, [57, 60, 64, 67]], [45, [57, 60, 64, 67]], [43, [58, 62, 65, 69]], [36, [58, 62, 64, 69]]],
  // The tune: 16 bars of 8 eighth notes (0 = rest).
  TUNE: [
    [72, 0, 69, 0, 72, 74, 0, 0], [77, 0, 74, 0, 72, 0, 69, 0], [70, 0, 74, 0, 77, 0, 74, 72], [76, 0, 0, 72, 0, 0, 0, 0],
    [72, 0, 69, 0, 72, 74, 0, 77], [76, 0, 72, 0, 69, 0, 0, 0], [70, 0, 72, 74, 0, 77, 0, 74], [72, 0, 0, 0, 0, 0, 0, 0],
    [0, 0, 81, 79, 77, 0, 76, 77], [74, 0, 0, 72, 74, 0, 77, 0], [79, 0, 77, 74, 70, 0, 74, 0], [72, 0, 76, 0, 79, 0, 0, 0],
    [0, 0, 81, 79, 77, 0, 76, 74], [72, 0, 0, 69, 72, 0, 76, 0], [74, 0, 70, 0, 67, 0, 70, 0], [72, 0, 0, 0, 0, 0, 0, 0],
  ],
  // The Cozy Radio's own player: a mellow reed (a little accordion) that answers the tune from underneath.
  // 8 bars of 8 eighth notes (0 = rest): long, easy notes, so the band sounds fuller without getting busier.
  RADIO: [
    [65, 0, 0, 0, 69, 0, 0, 0], [65, 0, 0, 0, 62, 0, 0, 64], [65, 0, 0, 0, 70, 0, 0, 0], [64, 0, 0, 0, 67, 0, 70, 0],
    [69, 0, 0, 0, 65, 0, 0, 0], [64, 0, 0, 0, 69, 0, 0, 0], [70, 0, 0, 0, 65, 0, 62, 0], [64, 0, 0, 0, 0, 0, 0, 0],
  ],
  play(step, t) {
    const bar = Math.floor(step / 8), i = step % 8, beat = 60 / (this.bpm * (this.fast ? 1.12 : 1)) / 2;
    const radio = this.radio();
    if (radio !== this.wasRadio) { this.wasRadio = radio; this.out.gain.setTargetAtTime(this.level * (radio ? this.radioTrim : 1), t, 0.4); }
    const [root, chord] = this.CHORDS[bar % 8];
    // bass: root, fifth, root, fifth (the bossa "boom ... ba-boom")
    if (i === 0 || i === 4) this.note(root, t, beat * 2.6, { type: 'triangle', vol: 0.22 });
    if (i === 3 || i === 7) this.note(root + 7, t, beat * 1.2, { type: 'triangle', vol: 0.15 });
    // soft electric piano chords on the off-beats
    const comp = bar % 2 ? [2, 5] : [0, 3, 6];
    if (comp.includes(i)) chord.forEach((m, k) => {
      this.note(m, t + k * 0.008, beat * 1.6, { vol: 0.035, attack: 0.012 });
      this.note(m + 12, t + k * 0.008, beat * 0.8, { type: 'triangle', vol: 0.008, detune: 6 });
    });
    // With the Cozy Radio bought, the band gets clearly fuller: a warm pad holds each chord, and the radio's reed
    // plays its own slow line under the tune.
    if (radio) {
      if (i === 0) chord.forEach((m, k) => {
        this.note(m - 12 * (k === 0), t, beat * 7.6, { vol: 0.03, attack: 0.3 });
        this.note(m, t, beat * 7.6, { type: 'triangle', vol: 0.012, attack: 0.45, detune: -7 });
      });
      const r = this.RADIO[bar % 8][i];
      if (r) {
        let len = 1; while (i + len < 8 && !this.RADIO[bar % 8][i + len]) len++;
        const dur = beat * Math.min(len, 4) * 0.95;
        this.note(r, t, dur, { type: 'square', vol: 0.03, attack: 0.05, detune: -6 });
        this.note(r, t, dur, { type: 'square', vol: 0.03, attack: 0.05, detune: 6 });
        this.note(r, t, dur, { type: 'triangle', vol: 0.07, attack: 0.04 });
      }
    }
    // the tune, on a vibraphone-ish bell
    const m = this.TUNE[bar % 16][i];
    if (m) { this.note(m, t, beat * 3.2, { vol: 0.07, attack: 0.006 }); this.note(m + 12, t, beat * 1.2, { vol: 0.012, detune: 4 }); }
    // brushed shaker on every eighth, a soft rim click on the bossa spots
    this.shaker(t, i % 2 ? 0.05 : 0.09);
    if ((bar % 2 === 0 && (i === 0 || i === 3 || i === 6)) || (bar % 2 === 1 && (i === 2 || i === 4))) this.note(84, t, 0.04, { type: 'square', vol: 0.012 });
  },
};

// Drawn house icons (js/house-icons.js) as Phaser textures, in place of emoji.
const HI_IMG = {};
function hiIcon(scene, x, y, name, px) {
  const key = 'hi-' + name;
  let im = HI_IMG[name];
  if (!im) { im = HI_IMG[name] = new Image(); im.src = HOUSE_ICONS.url(name, 128); }
  const s = scene.add.image(x, y, '__WHITE').setVisible(false);
  const put = () => {
    if (!s.scene) return;
    if (!scene.textures.exists(key)) scene.textures.addImage(key, im);
    s.setTexture(key).setDisplaySize(px, px).setVisible(s.wantVisible !== false);
  };
  s.swap = (n) => { name = n; const k2 = 'hi-' + n; let i2 = HI_IMG[n]; if (!i2) { i2 = HI_IMG[n] = new Image(); i2.src = HOUSE_ICONS.url(n, 128); }
    const go = () => { if (!s.scene) return; if (!scene.textures.exists(k2)) scene.textures.addImage(k2, i2); s.setTexture(k2).setDisplaySize(px, px); };
    if (i2.complete && i2.naturalWidth) go(); else i2.addEventListener('load', go, { once: true }); };
  if (im.complete && im.naturalWidth) put(); else im.addEventListener('load', put, { once: true });
  return s;
}
['music', 'sound', 'sound-off', 'lock', 'fire', 'arcade'].forEach((n) => { HI_IMG[n] = new Image(); HI_IMG[n].src = HOUSE_ICONS.url(n, 128); });

// How to play: the house sheet in index.html (#help), opened by a round "?" button. A tap anywhere closes it.
function openHelp() { const d = document.getElementById('help'); if (!d || d.open) return; d.showModal(); d.scrollTop = 0; }
(function () { const d = document.getElementById('help'); if (d) d.addEventListener('click', () => d.close()); })();
function helpOpen() { const d = document.getElementById('help'); return !!(d && d.open); }
function addHelpButton(scene, x, y) {
  return addButton(scene, x, y, 56, 56, '?', { round: true, size: 32, onClick: openHelp });
}

// Back to the arcade: the same little cabinet button every one of Jaime's games has, top-left.
function addArcadeButton(scene, x, y) {
  const b = addButton(scene, x, y, 56, 56, '', { round: true, onClick: () => { location.href = 'https://jaimewongly.github.io/arcade/'; } });
  b.add(hiIcon(scene, 0, 0, 'arcade', 34));
  return b;
}

function addMusicButton(scene, x, y) {
  const b = addButton(scene, x, y, 56, 56, '', {
    round: true,
    onClick: () => { Music.setOn(!Music.on); ic.setAlpha(Music.on ? 1 : 0.35); },
  });
  const ic = hiIcon(scene, 0, 0, 'music', 32).setAlpha(Music.on ? 1 : 0.3);
  b.add(ic);
  return b;
}

function addMuteButton(scene, x, y) {
  const b = addButton(scene, x, y, 56, 56, '', {
    round: true,
    onClick: () => {
      Sfx.setMuted(!Sfx.muted);
      ic.swap(Sfx.muted ? 'sound-off' : 'sound');
    },
  });
  const ic = hiIcon(scene, 0, 0, Sfx.muted ? 'sound-off' : 'sound', 32);
  b.add(ic);
  return b;
}

// Fade between screens.
function goTo(scene, key, data) {
  scene.input.enabled = false;
  scene.cameras.main.fadeOut(220, 253, 236, 203);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}

function fadeIn(scene) { scene.cameras.main.fadeIn(220, 253, 236, 203); }
