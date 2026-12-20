// Spend coins on kitchen upgrades and new toppings.

const SHOP_TABS = [['kitchen', 'Kitchen'], ['decor', 'Decor'], ['menu', 'Toppings']];

class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  init(data) { this.back = (data && data.back) || 'Title'; this.backData = data && data.backData; this.tab = (data && data.tab) || 'kitchen'; }
  restartData() { return { back: this.back, backData: this.backData, tab: this.tab }; }

  // shop icons, drawn in the same style as the kitchen (art v2)
  preload() {
    const R = ART.RES;
    UPGRADES.forEach(u => {
      const key = 'icon-' + u.id;
      if (this.textures.exists(key)) return;
      const url = URL.createObjectURL(new Blob([ART2.icon(u.id)], { type: 'image/svg+xml' }));
      this.load.svg(key, url, { width: Math.round(100 * R), height: Math.round(100 * R) });
    });
  }

  create() {
    const { portrait, W, H } = stageOf(this);
    this.W = W; this.H = H; this.portrait = portrait;
    fitCamera(this, W, H);
    fadeIn(this);
    drawWallpaper(this);

    addButton(this, 80, 50, 130, 60, '‹ Back', { size: 26, onClick: () => goTo(this, this.back, this.backData) });
    this.pill = addCoinPill(this, W - 110, 50);
    addText(this, portrait ? W / 2 : 340, portrait ? 130 : 50, 'Kitchen Shop', 50, THEME.ink, { fontStyle: '600', stroke: '#ffffff', strokeThickness: 10 }).setOrigin(0.5);

    this.tabs = SHOP_TABS.map(([id, label], i) =>
      addButton(this, (portrait ? W / 2 - 180 : 640) + i * (portrait ? 180 : 176), portrait ? 200 : 50, 164, 54, label, { size: 24, onClick: () => { this.tab = id; this.drawCards(); } }));
    this.cards = this.add.container(0, 0);
    this.drawCards();
  }

  drawCards() {
    this.cards.removeAll(true);
    this.tabs.forEach((b, i) => { const on = SHOP_TABS[i][0] === this.tab; b.draw(on ? THEME.red : THEME.card, on ? THEME.redDark : THEME.cardEdge, on ? '#ffffff' : THEME.ink); });
    const { portrait, W } = this;
    const cols = portrait ? 2 : 3;
    const cw = portrait ? 332 : 392, ch = portrait ? 196 : 180, gap = portrait ? 16 : 18;
    const top = portrait ? 250 : 108;
    const left = (W - (cols * cw + (cols - 1) * gap)) / 2;
    UPGRADES.filter(u => u.tab === this.tab).forEach((u, i) => {
      const x = left + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap);
      this.card(u, x, y, cw, ch);
    });
  }

  card(u, x, y, w, h) {
    const lvl = Save.level(u.id), max = u.prices.length;
    const done = lvl >= max;
    const g = this.add.graphics();
    drawCard(g, x, y, w, h, { fill: done ? '#effaf4' : THEME.card, edge: done ? THEME.mint : THEME.cardEdge });
    g.fillStyle(0xfff1e0).fillCircle(x + 62, y + 70, 48);
    const icon = this.add.image(x + 62, y + 70, 'icon-' + u.id).setDisplaySize(100, 100);
    const name = addText(this, x + 124, y + 16, u.name, 27, THEME.ink, { fontStyle: '600' });
    const desc = addText(this, x + 124, y + 52, u.desc[Math.min(lvl, max - 1)], 19, THEME.inkSoft, { wordWrap: { width: w - 140 }, padding: { bottom: 4 } });
    this.cards.add([g, icon, name, desc]);   // everything on a card lives in the container, so a tab switch clears it all
    if (max > 1) {
      for (let i = 0; i < max; i++) {
        g.fillStyle(i < lvl ? hex(THEME.mint) : 0xeadccc).fillCircle(x + 34 + i * 26, y + h - 36, 9);
      }
    }
    if (done) {
      this.cards.add(addText(this, x + w - 24, y + h - 36, u.topping ? 'On the menu!' : 'Got it!', 23, THEME.mintDark, { fontStyle: '600' }).setOrigin(1, 0.5));
      return;
    }
    const price = u.prices[lvl];
    const afford = Save.coins >= price;
    const b = addButton(this, x + w - 92, y + h - 38, 156, 54, '', {
      fill: afford ? THEME.mint : '#f3e6da', edge: afford ? THEME.mintDark : THEME.cardEdge,
      onClick: () => this.buy(u, price, x + w - 92, y + h - 38),
    });
    const bg = this.add.graphics();
    drawCoin(bg, -42, 0, 13);
    b.add(bg);
    b.label.setText(String(price)).setX(10).setColor(afford ? '#ffffff' : THEME.inkSoft);
    if (!afford) b.enabled = false;
    this.cards.add(b);
  }

  buy(u, price, x, y) {
    if (!Save.buy(u.id, price)) return;
    Sfx.coin(0); Sfx.coin(1); Sfx.yay();
    this.pill.set(Save.coins);
    sparkleBurst(this, x, y, 16, [THEME.sun, THEME.red, THEME.mint, '#ffffff'], 110);
    this.time.delayedCall(250, () => this.drawCards());
  }
}
