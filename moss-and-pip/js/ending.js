// The ending: a quiet, wordless night under the lantern tree (about 10 seconds).
// Pip floats up and lights the last lantern, the glade glows warmer lantern by lantern,
// fireflies drift up, and the two friends sit and watch. Then "The End" and Play again.
// A tap, click or key skips straight to the end.

class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }

  create() {
    if (window.HOUSE_KIT) HOUSE_KIT.showCorner(false);   // the arcade button shows on the title screen only
    setupCamera(this);
    makeArt(this);
    this.finished = false;
    this.fireflyTimer = null;
    const { w, h } = viewSize(this);
    this.vw = w; this.vh = h;
    // tile size: same as before on wide screens, a bit bigger on tall phone screens
    const fit = Math.min(Math.max(w / 9, Math.min(w / 6.5, h / 12)), h / 9);
    const k = Math.max(2, Math.floor(fit * DPR / ART));
    const S = this.S = Math.min(k * ART / DPR, 80);
    const scale = this.sc = S / ART;

    // night sky with twinkling stars
    const sky = this.add.graphics();
    const bands = ['#2b2a4c', '#35335a', '#3f3c66', '#4b4572', '#5a507c'];
    bands.forEach((c, i) => sky.fillStyle(hex(c), 1).fillRect(0, (h * i) / bands.length, w, h / bands.length + 1));
    for (let i = 0; i < 70; i++) {
      const s = this.add.rectangle(Math.random() * w, Math.random() * h * 0.7, 2, 2, 0xfff6d0, 0.5 + Math.random() * 0.5);
      this.tweens.add({ targets: s, alpha: 0.15, duration: 600 + Math.random() * 1400, yoyo: true, repeat: -1 });
    }
    // the glade's hill
    const hill = this.add.graphics();
    hill.fillStyle(hex('#3f6b47'), 1).fillEllipse(w / 2, h + h * 0.05, w * 1.6, h * 0.5);
    hill.fillStyle(hex('#4f8457'), 1).fillEllipse(w / 2, h + h * 0.12, w * 1.4, h * 0.45);
    // a warm wash that fades in as the glade lights up
    this.warmth = this.add.rectangle(w / 2, h / 2, w, h, 0xffc870, 1).setAlpha(0).setBlendMode(Phaser.BlendModes.ADD);

    // the tree: a cool night version, with a warm version on top that fades in
    const ty = this.treeY = h * 0.8;
    this.add.image(w / 2, ty, 'tree').setOrigin(0.5, 1).setScale(scale * 1.5).setTint(0xb8c6e6);
    this.warmTree = this.add.image(w / 2, ty, 'tree').setOrigin(0.5, 1).setScale(scale * 1.5).setTint(0xffe2b0).setAlpha(0);

    // the tree's four lanterns: three already lit, the top one still dark
    this.treeLanterns = [[-1.05, -2.0], [1.05, -2.1], [0.55, -2.65], [-0.45, -2.85]].map(([dx, dy], i) => {
      const x = w / 2 + dx * S * 1.3, y = ty + dy * S * 1.3;
      const lit = i < 3;
      const glow = this.add.image(x, y, 'glow').setScale(scale * 0.6).setAlpha(lit ? 0.55 : 0);
      const lan = this.add.image(x, y, lit ? 'lantern' : 'lantern_off').setScale(scale * 0.95);
      this.tweens.add({ targets: lan, angle: { from: -5, to: 5 }, duration: 1300 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return { x, y, glow, lan };
    });

    // little lanterns around the glade, dark for now; they light up one by one, middle first
    this.groundLights = [-3.2, -2.2, 2.2, 3.2, -4.3, 4.3].map((dx, i) => {
      const x = w / 2 + dx * S * Math.min(1, w / (S * 9.5)), y = h * (0.86 + (i >= 4 ? 0.04 : 0.0) + (Math.abs(dx) > 3 ? 0.02 : 0));
      const glow = this.add.image(x, y, 'glow').setScale(scale * 0.5).setAlpha(0);
      const lan = this.add.image(x, y, 'lantern_off').setScale(scale * 0.6);
      return { glow, lan };
    });

    // Moss and Pip sitting side by side under the tree, looking out at us
    const fy = this.friendY = h * 0.86;
    this.mossX = w / 2 - S * 0.55; this.pipX = w / 2 + S * 0.55;
    this.moss = this.add.image(this.mossX, fy, 'moss_down').setScale(scale).setOrigin(0.5, 0.75);
    this.pip = this.add.image(this.pipX, fy - S * 0.12, 'pip_down').setScale(scale).setOrigin(0.5, 0.75);
    this.pipBob = this.tweens.add({ targets: this.pip, y: fy - S * 0.24, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // the timeline
    this.timeline = [];
    const at = (ms, fn) => this.timeline.push(this.time.delayedCall(ms, fn));
    at(1100, () => this.pipFliesUp());
    at(2900, () => this.lightLast());
    at(3300, () => this.glowSpreads());
    at(3500, () => this.pipComesBack());
    at(3200, () => this.startFireflies());
    at(6000, () => this.mossBlink());
    at(7200, () => this.mossHop());
    at(9400, () => this.finale());

    this.cameras.main.fadeIn(1200, 43, 42, 76);
    // skip with a tap, click or key
    this.input.on('pointerdown', () => this.skip());
    this.input.keyboard.on('keydown', () => this.skip());
  }

  // Pip floats up to the dark lantern at the top of the tree.
  pipFliesUp() {
    const t = this.treeLanterns[3];
    this.pipBob.pause();
    this.pip.setTexture('pip_up');
    this.tweens.add({ targets: this.pip, x: t.x + this.S * 0.45, y: t.y + this.S * 0.55, duration: 1700, ease: 'Sine.easeInOut' });
  }

  lightLast(instant) {
    const t = this.treeLanterns[3];
    t.lan.setTexture('lantern');
    if (instant) { t.glow.setAlpha(0.55); return; }
    Sfx.lantern();
    t.glow.setAlpha(0.9).setScale(this.sc * 0.2);
    this.tweens.add({ targets: t.glow, scale: this.sc * 0.6, alpha: 0.55, duration: 700, ease: 'Quad.easeOut' });
    sparkleBurst(this, t.x, t.y, 12, ['#ffd36e', '#fff6d0'], this.S * 1.2, Math.max(2, this.S / 9));
  }

  // The whole glade warms up: tree lanterns brighten, then the little lanterns, one by one.
  glowSpreads(instant) {
    const lights = [...this.treeLanterns.map(t => t.glow), ...this.groundLights.map(g => g.glow)];
    lights.forEach((glow, i) => {
      const g = this.groundLights[i - 4];
      const go = () => {
        if (g) g.lan.setTexture('lantern');
        if (instant) { glow.setAlpha(0.8).setScale(this.sc * (g ? 0.55 : 0.75)); return; }
        if (g) Sfx.gladeLight(i - 4);
        this.tweens.add({ targets: glow, alpha: 0.8, scale: this.sc * (g ? 0.55 : 0.75), duration: 600, ease: 'Sine.easeOut' });
      };
      if (instant) go(); else this.time.delayedCall(i * 260, go);
    });
    if (instant) { this.warmth.setAlpha(0.1); this.warmTree.setAlpha(0.6); return; }
    this.tweens.add({ targets: this.warmth, alpha: 0.1, duration: 2600, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: this.warmTree, alpha: 0.6, duration: 2600, ease: 'Sine.easeInOut' });
  }

  // Pip drifts back down beside Moss and turns to face us again.
  pipComesBack(instant) {
    const done = () => { this.pip.setTexture('pip_down'); this.pipBob.resume(); };
    if (instant) { this.tweens.killTweensOf(this.pip); this.pip.setPosition(this.pipX, this.friendY - this.S * 0.12); this.pipBob = this.tweens.add({ targets: this.pip, y: this.friendY - this.S * 0.24, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' }); this.pip.setTexture('pip_down'); return; }
    this.pip.setTexture('pip_down');
    this.tweens.add({ targets: this.pip, x: this.pipX, y: this.friendY - this.S * 0.12, duration: 1500, ease: 'Sine.easeInOut', onComplete: done });
  }

  startFireflies() {
    if (!this.fireflyTimer) this.fireflyTimer = this.time.addEvent({ delay: 220, loop: true, callback: () => this.firefly() });
  }

  firefly() {
    const { vw: w, vh: h } = this;
    const x = Math.random() * w, y = h * (0.7 + Math.random() * 0.3);
    // a bright dot with a tiny soft glow around it
    const dot = this.add.circle(0, 0, Math.max(1.5, this.S / 20), 0xfff2a0, 1);
    const halo = this.add.image(0, 0, 'glow').setScale(this.sc * 0.14).setTint(0xfff0a0).setBlendMode(Phaser.BlendModes.ADD);
    const f = this.add.container(x, y, [halo, dot]).setAlpha(0);
    const life = 3500 + Math.random() * 2500;
    this.tweens.add({ targets: f, y: y - h * (0.25 + Math.random() * 0.3), x: x + (Math.random() - 0.5) * this.S * 2, duration: life, ease: 'Sine.easeOut', onComplete: () => f.destroy() });
    this.tweens.add({ targets: f, alpha: { from: 0, to: 0.9 }, duration: 500 + Math.random() * 500, yoyo: true, repeat: Math.floor(life / 1200) });
  }

  mossBlink() {
    this.moss.setTexture('moss_down_blink');
    this.time.delayedCall(140, () => this.moss.setTexture('moss_down'));
  }

  // One small happy hop.
  mossHop() {
    this.moss.setTexture('moss_down_happy');
    const y = this.friendY, s = this.sc;
    this.tweens.chain({ targets: this.moss, tweens: [
      { scaleX: s * 1.08, scaleY: s * 0.9, duration: 100, ease: 'Quad.easeOut' },
      { y: y - this.S * 0.16, scaleX: s * 0.96, scaleY: s * 1.05, duration: 180, ease: 'Quad.easeOut' },
      { y, scaleX: s, scaleY: s, duration: 180, ease: 'Quad.easeIn' },
      { scaleX: s * 1.1, scaleY: s * 0.88, duration: 90, yoyo: true },
    ], onComplete: () => this.time.delayedCall(500, () => this.moss.setTexture('moss_down')) });
  }

  // Jump to the finished scene: everything lit, both friends home, then the end card.
  skip() {
    if (this.finished) return;
    this.timeline.forEach(e => e.remove(false));    // cancel the steps that haven't happened yet
    this.tweens.killTweensOf([this.warmth, this.warmTree, ...this.treeLanterns.map(t => t.glow), ...this.groundLights.map(g => g.glow)]);
    this.cameras.main.resetFX(); this.cameras.main.setAlpha(1);
    this.lightLast(true);
    this.glowSpreads(true);
    this.pipComesBack(true);
    this.startFireflies();
    this.finale();
  }

  finale() {
    if (this.finished) return;
    this.finished = true;
    const { vw: w, vh: h } = this;
    const size = Math.min(54, w / 7);
    // the night slowly dims, then "The End" appears in the middle
    const dim = this.add.rectangle(w / 2, h / 2, w, h, 0x1c1b33, 1).setAlpha(0);
    this.tweens.add({ targets: dim, alpha: 0.55, duration: 1600, ease: 'Sine.easeInOut' });
    const ey = h * 0.42;
    const end = addText(this, w / 2, ey, 'The End', size, '#ffd36e', { fontStyle: '600', stroke: '#2b2a4c', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: end, alpha: 1, duration: 1400, delay: 500, ease: 'Sine.easeInOut' });
    this.time.delayedCall(1900, () => {
      const btn = addButton(this, w / 2, ey + size * 0.95 + 28, 170, 48, 'Play again', {
        color: '#ffe3a3', edge: '#e0b85c', size: 19,
        onUp: () => { Sfx.click(); Save.reset(); this.cameras.main.fadeOut(500, 243, 234, 216); this.time.delayedCall(520, () => this.scene.start('Title')); },
      });
      btn.setAlpha(0);
      this.tweens.add({ targets: btn, alpha: 1, duration: 700 });
    });
  }
}
