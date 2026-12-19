// Pick which day at the pizzeria to play.

class DaysScene extends Phaser.Scene {
  constructor() { super('Days'); }

  create() {
    const { portrait, W, H } = stageOf(this);
    fitCamera(this, W, H);
    fadeIn(this);
    drawWallpaper(this);

    addButton(this, 80, 50, 130, 60, '‹ Back', { size: 26, onClick: () => goTo(this, 'Title') });
    addCoinPill(this, W - 110, 50);
    addText(this, W / 2, portrait ? 130 : 52, 'Pick a day', 52, THEME.ink, { fontStyle: '600', stroke: '#ffffff', strokeThickness: 10 }).setOrigin(0.5);

    const items = DAYS.concat([FREE_PLAY]);
    const cols = portrait ? 2 : 4;
    const cw = portrait ? 310 : 280, ch = portrait ? 200 : 220, gap = 22;
    const top = portrait ? 200 : 110;
    const left = (W - (cols * cw + (cols - 1) * gap)) / 2;
    items.forEach((d, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = left + col * (cw + gap), y = top + row * (ch + gap);
      this.dayCard(d, x, y, cw, ch);
    });

    // The shop is also reachable from here.
    const sx = portrait ? left + cw + gap + cw / 2 : left + 3 * (cw + gap) + cw / 2;
    const sy = portrait ? top + 3 * (ch + gap) + ch / 2 : top + (ch + gap) + ch / 2;
    addButton(this, sx, sy, cw - 30, 90, 'Kitchen Shop', {
      size: 32, fill: THEME.sun, edge: THEME.sunDark, onClick: () => goTo(this, 'Shop', { back: 'Days' }),
    });
  }

  dayCard(d, x, y, w, h) {
    const open = d.n === 7 ? (Save.data.dayStars[6] || 0) > 0 : Save.isDayOpen(d.n);
    const g = this.add.graphics();
    drawCard(g, x, y, w, h, { fill: open ? THEME.card : '#f3e6da' });
    const stars = Save.data.dayStars[d.n] || 0;
    const label = d.n === 7 ? 'Free Play' : 'Day ' + d.n;
    addText(this, x + 22, y + 16, label, 34, open ? THEME.red : THEME.inkSoft, { fontStyle: '600' });
    addText(this, x + 22, y + 60, d.n === 7 ? 'Keep cooking forever!' : d.title, 24, open ? THEME.ink : THEME.inkSoft, { wordWrap: { width: w - 40 } });
    if (!open) {
      addText(this, x + w / 2, y + h - 48, '🔒 Finish day ' + (d.n === 7 ? 6 : d.n - 1) + ' first', 21, THEME.inkSoft).setOrigin(0.5);
      return;
    }
    addText(this, x + 22, y + h - 82, d.customers + ' customers · goal ' + d.goal, 21, THEME.inkSoft);
    if (d.n !== 7) for (let i = 0; i < 3; i++) drawStar(g, x + 40 + i * 44, y + h - 32, 17, i < stars);
    const zone = this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true });
    zone.on('pointerup', () => { Sfx.click(); goTo(this, 'Kitchen', { day: d.n }); });
    const play = this.add.graphics();
    play.fillStyle(hex(THEME.mint)).fillCircle(x + w - 44, y + h - 40, 26);
    play.fillStyle(0xffffff).fillTriangle(x + w - 52, y + h - 52, x + w - 52, y + h - 28, x + w - 32, y + h - 40);
    zone.on('pointerover', () => play.setAlpha(0.8));
    zone.on('pointerout', () => play.setAlpha(1));
  }
}
