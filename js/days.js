// Pick which day at the pizzeria to play.

class DaysScene extends Phaser.Scene {
  constructor() { super('Days'); }

  preload() { PIZZA_ART.preload(this); }

  create() {
    const { portrait, W } = stageOf(this);
    fitCamera(this, W, portrait ? 1280 : 720);
    fadeIn(this);
    drawWallpaper(this);

    addButton(this, 84, 50, 138, 56, '‹ Back', { size: 26, onClick: () => goTo(this, 'Title') });
    addCoinPill(this, W - 110, 50);
    addText(this, W / 2, portrait ? 130 : 50, 'Pick a day', 50, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);

    const items = DAYS.concat([FREE_PLAY]);
    const cols = portrait ? 2 : 4;
    const cw = portrait ? 310 : 280, ch = portrait ? 150 : 176, gap = portrait ? 14 : 18;
    const top = portrait ? 190 : 102;
    const left = (W - (cols * cw + (cols - 1) * gap)) / 2;
    items.forEach((d, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = left + col * (cw + gap), y = top + row * (ch + gap);
      this.dayCard(d, x, y, cw, ch);
    });

    // The shop is also reachable from here.
    const sx = left + (cols - 1) * (cw + gap) + cw / 2;
    const sy = top + Math.floor(items.length / cols) * (ch + gap) + ch / 2;
    addButton(this, sx, sy, cw - 30, 84, 'Kitchen Shop', { size: 32, kind: 'warm', onClick: () => goTo(this, 'Shop', { back: 'Days' }) });
  }

  dayCard(d, x, y, w, h) {
    const open = Save.isDayOpen(d.n);
    const g = this.add.graphics();
    drawCard(g, x, y, w, h, { fill: open ? THEME.card : THEME.cardOff });
    const stars = Save.data.dayStars[d.n] || 0;
    const label = d.n === 11 ? 'Free Play' : 'Day ' + d.n;
    addText(this, x + 22, y + 14, label, 34, open ? THEME.red : THEME.inkSoft, { fontStyle: '600' });
    addText(this, x + 22, y + 56, d.n === 11 ? 'Go for a high score!' : d.title, 23, open ? THEME.ink : THEME.inkSoft, { wordWrap: { width: w - 40 } });
    if (!open) {
      const lk = addText(this, x + w / 2 + 14, y + h - 48, 'Finish day ' + (d.n - 1) + ' first', 21, THEME.inkSoft).setOrigin(0.5);
      hiIcon(this, lk.x - lk.width / 2 - 18, y + h - 49, 'lock', 26);
      return;
    }
    addText(this, x + 22, y + h - 78, d.n === 11 ? 'Best: ' + (Save.data.bestCoins[11] || 0) + ' coins' : 'Goal: ' + d.goal + ' coins', 20, THEME.inkSoft);
    if (d.n !== 11) for (let i = 0; i < 3; i++) addStar(this, x + 40 + i * 42, y + h - 32, 40, i < stars);
    const zone = this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive({ useHandCursor: true });
    zone.on('pointerup', () => { Sfx.click(); goTo(this, 'Kitchen', { day: d.n }); });
    const play = this.add.graphics();
    play.fillStyle(hex(THEME.mintDark)).fillCircle(x + w - 42, y + h - 34, 25);
    play.fillStyle(hex(THEME.mint)).fillCircle(x + w - 42, y + h - 38, 25);
    play.lineStyle(LINE, OLN).strokeCircle(x + w - 42, y + h - 38, 25);
    addGlyph(this, x + w - 40, y + h - 38, 'play-light', 30);
    zone.on('pointerover', () => { play.setAlpha(0.85); });
    zone.on('pointerout', () => { play.setAlpha(1); });
  }
}
