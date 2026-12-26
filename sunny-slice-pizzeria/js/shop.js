// Spend coins on kitchen upgrades, the side counter, cozy things and new toppings. (The decor shop, for looks,
// is in the kitchen between days: the Decor tab here points the way.)

const SHOP_TABS = [['kitchen', 'Kitchen'], ['sides', 'Drinks & Sides'], ['cozy', 'Cozy'], ['menu', 'Toppings'], ['decor', 'Decor']];

class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  init(data) {
    this.back = (data && data.back) || 'Title'; this.backData = data && data.backData;
    this.tab = (data && data.tab) || 'kitchen';
  }
  restartData() { return { back: this.back, backData: this.backData, tab: this.tab }; }

  // shop icons, drawn from the same art as the kitchen (js/pizza-art.js)
  preload() {
    PIZZA_ART.preload(this);
    const R = PIZZA_ART.RES;
    UPGRADES.forEach(u => {
      const key = 'icon-' + u.id;
      if (this.textures.exists(key)) return;
      const url = URL.createObjectURL(new Blob([PIZZA_ART.icon(u.id)], { type: 'image/svg+xml' }));
      this.load.svg(key, url, { width: Math.round(100 * R), height: Math.round(100 * R) });
    });
    [['floor', 'mint'], ['rug', 'hearts'], ['sign', 'slice'], ['hat', 'cowboy'], ['plant', 'tulips']].forEach(([gid, lid]) => {
      const key = 'sw-' + gid + '-' + lid;
      if (this.textures.exists(key)) return;
      const look = DECOR.find(q => q.id === gid).looks.find(l => l.id === lid);
      this.load.svg(key, URL.createObjectURL(new Blob([PIZZA_ART.decorSwatch(gid, look)], { type: 'image/svg+xml' })), { width: Math.round(100 * R), height: Math.round(100 * R) });
    });
  }

  create() {
    const { portrait, W, H } = stageOf(this);
    this.W = W; this.H = H; this.portrait = portrait;
    fitCamera(this, W, H);
    fadeIn(this);
    drawWallpaper(this);

    addButton(this, 84, 50, 138, 56, '‹ Back', { size: 26, onClick: () => goTo(this, this.back, this.backData) });
    this.pill = addCoinPill(this, W - 110, 50);
    addText(this, portrait ? W / 2 : 640, portrait ? 130 : 50, 'Kitchen Shop', 48, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);

    // the tabs, in a row under the heading
    const tw = portrait ? [118, 150, 104, 124, 110] : [176, 230, 150, 176, 150], tg = portrait ? 8 : 14;
    const tl = W / 2 - (tw.reduce((a, b) => a + b, 0) + tg * (tw.length - 1)) / 2;
    this.tabs = SHOP_TABS.map(([id, label], i) => {
      const x = tl + tw.slice(0, i).reduce((a, b) => a + b + tg, 0) + tw[i] / 2;
      return addButton(this, x, portrait ? 200 : 124, tw[i], 54, label, { size: portrait ? 20 : 24, onClick: () => { this.tab = id; this.drawCards(); } });
    });
    this.cards = this.add.container(0, 0);
    this.drawCards();
  }

  drawCards() {
    this.cards.removeAll(true);
    this.tabs.forEach((b, i) => { const on = SHOP_TABS[i][0] === this.tab; b.look(on ? 'go' : 'plain'); });
    const { portrait, W } = this;
    if (this.tab === 'decor') return this.decorCard();
    const cols = portrait ? 2 : 3;
    const cw = portrait ? 332 : 392, ch = portrait ? 196 : 166, gap = portrait ? 16 : 14;
    const top = portrait ? 250 : 168;
    const left = (W - (cols * cw + (cols - 1) * gap)) / 2;
    const list = UPGRADES.filter(u => u.tab === this.tab), odd = list.length % cols;
    list.forEach((u, i) => {
      // (a last row that isn't full sits in the middle)
      const shift = odd && i >= list.length - odd ? (cols - odd) * (cw + gap) / 2 : 0;
      const x = left + shift + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap);
      this.card(u, x, y, cw, ch);
    });
  }

  // The Decor tab: the decor shop is in the kitchen itself, between days, so the looks can be tried on in place.
  decorCard() {
    const { W, portrait } = this, w = portrait ? 620 : 760, h = 330, x = W / 2 - w / 2, y = portrait ? 270 : 196;
    const g = this.add.graphics();
    drawCard(g, x, y, w, h, { r: 24 });
    this.cards.add(g);
    const pics = [['floor', 'mint'], ['rug', 'hearts'], ['sign', 'slice'], ['hat', 'cowboy'], ['plant', 'tulips']];
    pics.forEach(([gid, lid], i) => {
      const k = 'sw-' + gid + '-' + lid;
      if (this.textures.exists(k)) this.cards.add(this.add.image(W / 2 + (i - 2) * 118, y + 86, k).setDisplaySize(100, 100));
    });
    this.cards.add(addText(this, W / 2, y + 170, 'Make the pizzeria yours!', 32, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    this.cards.add(addText(this, W / 2, y + 214, 'Floors, walls, rugs, signs, plants, cups, and hats and aprons for Lion.\nTry them on in the kitchen, between days.', 20, THEME.ink, { align: 'center', lineSpacing: 3 }).setOrigin(0.5));
    const run = Save.run();
    this.cards.add(addButton(this, W / 2, y + h - 40, 300, 58, 'Decorate ›', { size: 26, kind: 'go',
      onClick: () => goTo(this, 'Kitchen', { day: run.day, level: run.level, mode: 'upgrade', decor: { cat: 'floor', preview: null } }) }));
  }

  card(u, x, y, w, h) {
    const lvl = Save.level(u.id), max = u.prices.length;
    const done = lvl >= max;
    const g = this.add.graphics();
    drawCard(g, x, y, w, h, { fill: done ? '#f1f8e6' : THEME.card });
    g.fillStyle(done ? 0xdcefc8 : 0xfdeccb).fillCircle(x + 62, y + 66, 50);
    const icon = this.add.image(x + 62, y + 66, 'icon-' + u.id).setDisplaySize(100, 100);
    const name = addText(this, x + 124, y + 16, u.name, 27, THEME.ink, { fontStyle: '600' });
    const desc = addText(this, x + 124, y + 52, u.desc[Math.min(lvl, max - 1)], 19, THEME.ink, { wordWrap: { width: w - 140 }, padding: { bottom: 4 } });
    this.cards.add([g, icon, name, desc]);   // everything on a card lives in the container, so a tab switch clears it all
    if (max > 1) {
      for (let i = 0; i < max; i++) {
        // level pips: little pizzas, filled in as the upgrade grows
        const px = x + 36 + i * 32, py = y + h - 36;
        g.fillStyle(i < lvl ? 0xffd466 : hex(THEME.card)).fillCircle(px, py, 11);
        g.lineStyle(3, OLN).strokeCircle(px, py, 11);
        if (i < lvl) g.fillStyle(0xe2594a).fillCircle(px - 3.5, py - 2.5, 2.6).fillCircle(px + 4, py + 0.5, 2.6).fillCircle(px - 1, py + 5, 2.4);
      }
    }
    if (done) {
      this.cards.add(addText(this, x + w - 24, y + h - 36, u.topping ? 'On the menu!' : 'Got it!', 23, THEME.greenInk, { fontStyle: '600' }).setOrigin(1, 0.5));
      return;
    }
    const price = u.prices[lvl];
    const afford = Save.coins >= price;
    const b = addButton(this, x + w - 92, y + h - 38, 156, 54, '', {
      kind: afford ? 'go' : 'off',
      onClick: () => this.buy(u, price, x + w - 92, y + h - 38),
    });
    b.add(addCoin(this, -42, -1, 32));
    b.label.setText(String(price)).setX(12);
    if (!afford) b.enabled = false;
    this.cards.add(b);
  }

  buy(u, price, x, y) {
    if (!Save.buy(u.id, price)) return;
    Sfx.coin(0); Sfx.coin(1); Sfx.yay();
    this.pill.set(Save.coins);
    sparkleBurst(this, x, y, 16, [THEME.sun, THEME.red, THEME.mint, THEME.card], 110);
    this.time.delayedCall(250, () => this.drawCards());
  }
}
