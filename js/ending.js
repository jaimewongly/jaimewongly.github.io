// The ending: the lanterns float up into the night sky.

class EndingScene extends Phaser.Scene {
  constructor() { super('Ending'); }

  create() {
    setupCamera(this);
    makeArt(this);
    const { w, h } = viewSize(this);
    this.vw = w; this.vh = h;
    const k = Math.max(2, Math.floor(Math.min(w / 9, h / 9) * DPR / ART));
    const S = Math.min(k * ART / DPR, 80);
    const scale = S / ART;

    // night sky
    const sky = this.add.graphics();
    const bands = ['#2b2a4c', '#35335a', '#3f3c66', '#4b4572', '#5a507c'];
    bands.forEach((c, i) => sky.fillStyle(hex(c), 1).fillRect(0, (h * i) / bands.length, w, h / bands.length + 1));
    for (let i = 0; i < 70; i++) {
      const s = this.add.rectangle(Math.random() * w, Math.random() * h * 0.7, 2, 2, 0xfff6d0, 0.5 + Math.random() * 0.5);
      this.tweens.add({ targets: s, alpha: 0.15, duration: 600 + Math.random() * 1400, yoyo: true, repeat: -1 });
    }
    // hill
    const hill = this.add.graphics();
    hill.fillStyle(hex('#3f6b47'), 1).fillEllipse(w / 2, h + h * 0.05, w * 1.6, h * 0.5);
    hill.fillStyle(hex('#4f8457'), 1).fillEllipse(w / 2, h + h * 0.12, w * 1.4, h * 0.45);

    // the tree, lit up
    const ty = h * 0.8;
    const tree = this.add.image(w / 2, ty, 'tree').setOrigin(0.5, 1).setScale(scale * 1.5).setTint(0xb8c6e6);
    // the tree's own four lanterns, glowing
    [[-1.05, -2.0], [1.05, -2.1], [-0.45, -2.85], [0.55, -2.65]].forEach(([dx, dy], i) => {
      const x = w / 2 + dx * S * 1.3, y = ty + dy * S * 1.3;
      this.add.image(x, y, 'glow').setScale(scale * 0.6);
      const l = this.add.image(x, y, 'lantern').setScale(scale * 0.95);
      this.tweens.add({ targets: l, angle: { from: -5, to: 5 }, duration: 1300 + i * 150, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    });
    void tree;

    // the friends sitting together
    const fy = h * 0.84;
    this.add.image(w / 2 - S * 0.6, fy, 'moss_up').setScale(scale);
    const pip = this.add.image(w / 2 + S * 0.55, fy - S * 0.1, 'pip_up').setScale(scale);
    this.tweens.add({ targets: pip, y: fy - S * 0.25, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // lanterns rising
    const releaseLantern = (i, x0) => {
      const l = this.add.image(x0, h * 0.72, 'lantern').setScale(scale * 0.9);
      const gl = this.add.image(x0, h * 0.72, 'glow').setScale(scale * 0.8).setAlpha(0.9);
      const dur = 7000 + i * 600;
      this.tweens.add({ targets: [l, gl], y: -S * 2, duration: dur, ease: 'Sine.easeIn', onComplete: () => { l.destroy(); gl.destroy(); } });
      this.tweens.add({ targets: [l, gl], x: x0 + (i % 2 ? 1 : -1) * S * 0.8, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.tweens.add({ targets: l, angle: { from: -6, to: 6 }, duration: 900, yoyo: true, repeat: -1 });
    };
    [0, 1, 2, 3].forEach(i => this.time.delayedCall(600 + i * 700, () => {
      Sfx.tone(784 + i * 131, 0.3, { type: 'sine', vol: 0.06 });
      releaseLantern(i, w / 2 + (i - 1.5) * S * 1.3);
    }));
    // then lots of village lanterns
    this.time.addEvent({ delay: 650, repeat: -1, startAt: 0, callback: () => releaseLantern(Math.floor(Math.random() * 8), Math.random() * w) });

    const lines = [
      'Four little lights drift up over Willowby Glade.',
      'Moss: "We did it, Pip. You were with me every single step."',
      'Pip: "Every step! ...Well, sometimes I was in front."',
      'Moss: "That\'s what friends are for. Taking turns."',
    ];
    const txt = addText(this, w / 2, h * 0.2, '', w < 420 ? 19 : 24, '#fff6d0', { align: 'center', stroke: '#2b2a4c', strokeThickness: 5, wordWrap: { width: Math.min(w - 40, 560) } })
      .setOrigin(0.5);
    lines.forEach((line, i) => this.time.delayedCall(1800 + i * 3200, () => {
      this.tweens.add({ targets: txt, alpha: 0, duration: 250, onComplete: () => {
        txt.setText(line);
        this.tweens.add({ targets: txt, alpha: 1, duration: 400 });
      } });
    }));
    this.time.delayedCall(1800 + lines.length * 3200 + 400, () => this.finale());
    this.cameras.main.fadeIn(900, 43, 42, 76);
    this.input.on('pointerdown', () => { if (!this.finished) this.finale(); });
    this.input.keyboard.on('keydown', (e) => { if (!this.finished && ['Space', 'Enter'].includes(e.code)) this.finale(); });
  }

  finale() {
    if (this.finished) return;
    this.finished = true;
    const { vw: w, vh: h } = this;
    Sfx.win();
    this.children.list.filter(c => c.type === 'Text').forEach(t => this.tweens.add({ targets: t, alpha: 0, duration: 300 }));
    const end = addText(this, w / 2, h * 0.16, 'The End', Math.min(54, w / 7), '#ffd36e', { fontStyle: '600', stroke: '#2b2a4c', strokeThickness: 6 }).setOrigin(0.5).setAlpha(0);
    const thanks = addText(this, w / 2, h * 0.16 + Math.min(54, w / 7) * 0.9, 'Thanks for playing!', Math.min(22, w / 18), '#fff6d0').setOrigin(0.5).setAlpha(0);
    this.tweens.add({ targets: [end, thanks], alpha: 1, duration: 800, delay: 300 });
    this.time.delayedCall(900, () => {
      addButton(this, w / 2, h * 0.16 + Math.min(54, w / 7) * 0.9 + 56, 200, 50, 'Back to the glade', {
        color: '#ffe3a3', edge: '#e0b85c', size: 19,
        onUp: () => { Sfx.click(); this.cameras.main.fadeOut(300, 243, 234, 216); this.time.delayedCall(320, () => this.scene.start('Room', { room: 0, from: 0 })); },
      });
    });
  }
}
