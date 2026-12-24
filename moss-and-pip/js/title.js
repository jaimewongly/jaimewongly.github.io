// Title screen: the two friends bouncing on a grassy hill.

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  create() {
    if (window.HOUSE_KIT) HOUSE_KIT.showCorner(true);   // the arcade button shows on the title screen only
    setupCamera(this);
    makeArt(this);
    const { w, h } = viewSize(this);
    const k = Math.max(2, Math.floor(Math.min(w / 10, h / 9) * DPR / ART));
    const S = Math.min(k * ART / DPR, 96);
    const scale = S / ART;

    // grass tiles everywhere, with a few flowers
    const tile = Math.max(32, Math.floor(56 * DPR / ART) * ART / DPR);
    for (let y = 0; y < h + tile; y += tile) {
      for (let x = 0; x < w + tile; x += tile) {
        const v = (x / tile * 7 + y / tile * 13) | 0;
        this.add.image(x + tile / 2, y + tile / 2, v % 9 === 0 ? 'flowers' : `glade_floor${v % 4}`).setScale(tile / ART);
      }
    }
    this.add.rectangle(0, 0, w, h, 0xfff7e0, 0.25).setOrigin(0);

    // title card
    const cw = Math.min(w - 32, 460);
    const cy = h * 0.27;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.15).fillRoundedRect(w / 2 - cw / 2, cy - 70 + 6, cw, 140, 24);
    g.fillStyle(hex(THEME.card), 1).fillRoundedRect(w / 2 - cw / 2, cy - 70, cw, 140, 24);
    g.lineStyle(4, hex(THEME.cardEdge), 1).strokeRoundedRect(w / 2 - cw / 2, cy - 70, cw, 140, 24);
    addText(this, w / 2, cy - 14, 'Moss & Pip', Math.min(56, cw / 6.2), '#6b4a35', { fontStyle: '600', stroke: '#fbe6c6', strokeThickness: 6 })
      .setOrigin(0.5);
    addText(this, w / 2, cy + 36, 'a tiny lantern adventure', Math.min(22, cw / 18), THEME.inkSoft).setOrigin(0.5);

    // the friends
    const fy = h * 0.6;
    const moss = this.add.image(w / 2 - S * 0.7, fy, 'moss_down').setScale(scale);
    const pip = this.add.image(w / 2 + S * 0.7, fy - S * 0.1, 'pip_down').setScale(scale);
    this.add.image(moss.x, fy + S * 0.4, 'shadow').setScale(scale).setDepth(-1);
    this.add.image(pip.x, fy + S * 0.4, 'shadow').setScale(scale * 0.8).setDepth(-1);
    this.tweens.add({ targets: moss, y: fy - S * 0.15, duration: 380, yoyo: true, repeat: -1, ease: 'Quad.easeOut' });
    this.tweens.add({ targets: pip, y: fy - S * 0.3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const lantern = this.add.image(w / 2, fy - S * 1.3, 'lantern').setScale(scale * 0.8);
    this.tweens.add({ targets: lantern, angle: { from: -8, to: 8 }, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });

    // start
    const label = Save.done > 0 ? 'Continue' : 'Start';
    const by = Math.min(h - 60 - safeArea().b, fy + S * 1.4);
    addButton(this, w / 2, by, 180, 56, label, { color: '#ffe3a3', edge: '#e0b85c', size: 24, onUp: () => this.go() });
    if (Save.done > 0) {
      const r = addText(this, w / 2, by + 48, 'start over', 15, THEME.inkSoft).setOrigin(0.5).setInteractive({ useHandCursor: true });
      r.on('pointerup', () => { Save.reset(); Sfx.click(); this.scene.restart(); });
    }
    this.input.keyboard.once('keydown-ENTER', () => this.go());
    this.input.keyboard.once('keydown-SPACE', () => this.go());
    this.cameras.main.fadeIn(300, 243, 234, 216);
  }

  go() {
    if (this.going) return;
    this.going = true;
    Sfx.wake(); Sfx.click();
    this.cameras.main.fadeOut(250, 243, 234, 216);
    this.time.delayedCall(260, () => { this.going = false; this.scene.start('Room', { room: 0 }); });
  }
}
