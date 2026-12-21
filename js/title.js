// The front door: logo, Sunny the mascot, and the way in.

function stageOf(scene) {
  const portrait = isPortrait(scene);
  return { portrait, W: portrait ? 720 : 1280, H: portrait ? 1280 : 720 };
}

class TitleScene extends Phaser.Scene {
  constructor() { super('Title'); }

  preload() { RORY.preload(this, Math.min(900, 200 * DPR * 2)); }

  create() {
    const { portrait, W, H } = stageOf(this);
    fitCamera(this, W, H);
    fadeIn(this);
    drawWallpaper(this);

    // floating toppings in the background
    const ids = TOPPING_ORDER;
    for (let i = 0; i < 14; i++) {
      const g = this.add.graphics();
      drawTopping(g, ids[i % ids.length], 0, 0, 1.6, Math.random() * 6);
      g.setPosition(Phaser.Math.Between(40, W - 40), Phaser.Math.Between(40, H - 40)).setAlpha(0.35);
      this.tweens.add({ targets: g, y: g.y - 20, angle: Phaser.Math.Between(-30, 30), duration: 2400 + Math.random() * 2000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }

    const mx = portrait ? W / 2 : 300, my = portrait ? 400 : 360;
    // a sunny glow behind Sunny
    const glow = this.add.graphics({ x: mx, y: my + 10 });
    this.tweens.add({ targets: glow, angle: 360, duration: 40000, repeat: -1 });
    glow.fillStyle(0xffffff, 0.5).fillCircle(0, 0, 190);
    glow.fillStyle(0xfff3c4, 0.8).fillCircle(0, 0, 150);
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * Math.PI * 2;
      glow.fillStyle(0xffd166, 0.4).fillTriangle(
        Math.cos(a - 0.12) * 160, Math.sin(a - 0.12) * 160,
        Math.cos(a + 0.12) * 160, Math.sin(a + 0.12) * 160,
        Math.cos(a) * 215, Math.sin(a) * 215);
    }

    const sunny = this.add.graphics();
    drawMascot(sunny, 0, 0, 1.45);
    sunny.setPosition(mx, my);
    this.tweens.add({ targets: sunny, y: my - 14, angle: 4, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Chef Rory, leaning in next to Sunny
    if (this.textures.exists('rory-idle')) {
      const rx = portrait ? W / 2 + 230 : mx + 215, ry = portrait ? my + 250 : my + 250;
      const rory = this.add.image(rx, ry, 'rory-idle').setOrigin(0.5, (RORY.FEET - RORY.TOP) / RORY.H);
      rory.setDisplaySize(RORY.W * 300 / RORY.H, 300);
      this.tweens.add({ targets: rory, angle: 3, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }

    // logo
    const lx = portrait ? W / 2 : 880, ly = portrait ? 720 : 200;
    const t1 = addText(this, lx, ly, 'Sunny Slice', portrait ? 92 : 96, THEME.red, { fontStyle: '600', stroke: '#ffffff', strokeThickness: 14 }).setOrigin(0.5);
    t1.setShadow(0, 6, 'rgba(90,61,58,0.25)', 0, true, true);
    const t2 = addText(this, lx, ly + (portrait ? 82 : 86), 'P I Z Z E R I A', portrait ? 40 : 42, THEME.ink, { fontStyle: '600', stroke: '#ffffff', strokeThickness: 8 }).setOrigin(0.5);
    addText(this, lx, ly + (portrait ? 140 : 146), 'Run the busiest pizza kitchen in town!', 26, THEME.inkSoft).setOrigin(0.5);
    this.tweens.add({ targets: t1, scale: 1.04, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    const by = portrait ? 960 : 470;
    addButton(this, lx, by, 340, 88, 'Open the shop!', {
      size: 36, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
      onClick: () => goTo(this, 'Days'),
    });
    addButton(this, lx, by + 108, 340, 74, 'Kitchen Shop', {
      size: 30, fill: THEME.sun, edge: THEME.sunDark,
      onClick: () => goTo(this, 'Shop', { back: 'Title' }),
    });

    addCoinPill(this, W - 110, 50);
    addArcadeButton(this, 50, 50);
    addMuteButton(this, 120, 50);
    addMusicButton(this, 190, 50);
    addText(this, W / 2, H - 28, 'Made by Jaime', 20, THEME.inkSoft).setOrigin(0.5);
  }
}
