// Spend coins on kitchen upgrades, the side counter, cozy things and new toppings. (The decor shop, for looks,
// is in the kitchen between days: the Decor tab here points the way.)
// The shop is a supply shop: a chalkboard over the shelves, each thing for sale drawn big on its own shelf card,
// and a SOLD ribbon that pops onto what's been bought.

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
      this.load.svg(key, url, { width: Math.round(140 * R), height: Math.round(140 * R) });
    });
    // the Decor tab's before and after: the kitchen as it comes, and the same corner all done up
    const base = {}; DECOR.forEach(G => { base[G.id] = G.looks[0]; });
    const after = Object.assign({}, base);
    [['floor', 'mint'], ['wall', 'rose'], ['rug', 'hearts'], ['cloth', 'tomato'], ['counter', 'walnut'], ['board', 'navy'], ['sign', 'slice'], ['plant', 'tulips'], ['bulbs', 'pastel'], ['cups', 'gold']]
      .forEach(([g, l]) => { after[g] = DECOR.find(q => q.id === g).looks.find(x => x.id === l); });
    [['corner-before', base], ['corner-after', after]].forEach(([key, looks]) => {
      if (this.textures.exists(key)) return;
      const r = Math.min(2.5, R);
      this.load.svg(key, URL.createObjectURL(new Blob([PIZZA_ART.corner(looks, 'all')], { type: 'image/svg+xml' })), { width: Math.round(400 * r), height: Math.round(170 * r) });
    });
  }

  // The shop's own room: a warm wall with a tiled wainscot, a chalkboard sign hung over the shelves (the
  // heading is written on it in chalk) and, sideways, two hanging lamps.
  drawRoom(tx, ty) {
    const v = this.view, A = PIZZA_ART.C, g = this.add.graphics(), x0 = v.x - 4, x1 = v.x + v.w + 4, bot = v.y + v.h + 4;
    g.fillStyle(hex(A.wall)).fillRect(x0, v.y - 4, x1 - x0, bot - v.y + 4);
    // plaster flecks
    g.fillStyle(0xcd8462);
    for (let i = 0; i < 70; i++) { const fx = x0 + ((i * 397) % 1000) / 1000 * (x1 - x0), fy = v.y + ((i * 613) % 1000) / 1000 * (v.h); g.fillCircle(fx, fy, 3 + (i % 3)); }
    // the wainscot along the bottom: a rail and offset tiles
    const wy = bot - (this.portrait ? 120 : 70);
    g.fillStyle(hex(A.wallBand)).fillRect(x0, wy, x1 - x0, bot - wy);
    g.lineStyle(2.5, hex(A.tileLine));
    for (let y = wy + 34, r = 0; y < bot; y += 34, r++) g.lineBetween(x0, y, x1, y);
    for (let y = wy, r = 0; y < bot; y += 34, r++) for (let x = Math.floor(x0 / 80) * 80 + (r % 2) * 40; x < x1; x += 80) g.lineBetween(x, y + 2, x, y + 32);
    g.fillStyle(hex(A.woodLight)).fillRect(x0, wy - 10, x1 - x0, 12);
    g.lineStyle(3, OLN).lineBetween(x0, wy - 10, x1, wy - 10).lineBetween(x0, wy + 2, x1, wy + 2);
    // the chalkboard sign, hung on two cords
    const bw = 430, bh = 80, bx = tx - bw / 2, by = ty - bh / 2;
    g.lineStyle(3, hex(A.woodDark)).lineBetween(bx + 70, v.y - 4, bx + 70, by + 4).lineBetween(bx + bw - 70, v.y - 4, bx + bw - 70, by + 4);
    g.fillStyle(hex(A.woodDark)).fillRoundedRect(bx, by + 5, bw, bh, 14);
    g.fillStyle(hex(A.wood)).fillRoundedRect(bx, by, bw, bh, 14);
    g.lineStyle(LINE, OLN).strokeRoundedRect(bx, by, bw, bh, 14);
    g.fillStyle(0x5f9479).fillRoundedRect(bx + 10, by + 10, bw - 20, bh - 20, 7);
    g.lineStyle(3, OLN).strokeRoundedRect(bx + 10, by + 10, bw - 20, bh - 20, 7);
    // chalk doodles at the ends: a slice and a little star
    g.lineStyle(2.6, 0xdbeee2);
    g.strokeTriangle(bx + 26, by + 26, bx + 52, by + 30, bx + 36, by + 56);
    g.fillStyle(0xdbeee2).fillCircle(bx + 37, by + 34, 2.4).fillCircle(bx + 41, by + 43, 2.2);
    const sx = bx + bw - 38, sy = by + 40, pts = [];
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 6 : 13; pts.push({ x: sx + q * Math.cos(a), y: sy + q * Math.sin(a) }); }
    g.strokePoints(pts, true);
    g.fillStyle(0xfffaf3, 0.5).fillRoundedRect(bx + bw - 120, by + bh - 20, 30, 5, 2.5);   // a stub of chalk on the ledge
    // two hanging lamps either side of it (sideways only: on a tall screen the buttons are up there)
    if (!this.portrait) [bx - 150, bx + bw + 150].forEach(lx => {
      g.lineStyle(3, OLN).lineBetween(lx, v.y - 4, lx, 30);
      g.fillStyle(0xfff0c4, 0.7).fillCircle(lx, 66, 22);
      g.fillStyle(hex(A.mint)).fillTriangle(lx - 34, 62, lx + 34, 62, lx, 26);
      g.fillStyle(hex(A.mint)).fillRoundedRect(lx - 34, 52, 68, 12, 5);
      g.lineStyle(3, OLN).strokeTriangle(lx - 34, 62, lx + 34, 62, lx, 26);
      g.fillStyle(hex(A.butter)).fillCircle(lx, 66, 9); g.lineStyle(3, OLN).strokeCircle(lx, 66, 9);
    });
  }

  create() {
    const { portrait, W, H } = stageOf(this);
    this.W = W; this.H = H; this.portrait = portrait;
    fitCamera(this, W, H);
    fadeIn(this);
    const tx = portrait ? W / 2 : 640, ty = portrait ? 130 : 50;
    this.drawRoom(tx, ty);

    addButton(this, 84, 50, 138, 56, '‹ Back', { size: 26, onClick: () => goTo(this, this.back, this.backData) });
    this.pill = addCoinPill(this, W - 110, 50);
    addText(this, tx, ty + 1, 'Kitchen Shop', 44, '#fffaf3', { fontStyle: '600' }).setOrigin(0.5);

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
    // a wooden shelf under each row of cards, on two brackets
    const sh = this.add.graphics(), rows = Math.ceil(list.length / cols), A = PIZZA_ART.C;
    this.cards.add(sh);
    for (let r = 0; r < rows; r++) {
      const inRow = r === rows - 1 && odd ? odd : cols, rw = inRow * cw + (inRow - 1) * gap + 40, sx = W / 2 - rw / 2, sy = top + r * (ch + gap) + ch + 4;
      [sx + 40, sx + rw - 40].forEach(bx => { sh.fillStyle(hex(A.woodDark)).fillTriangle(bx - 10, sy + 10, bx + 10, sy + 10, bx, sy + 26); sh.lineStyle(3, OLN).strokeTriangle(bx - 10, sy + 10, bx + 10, sy + 10, bx, sy + 26); });
      sh.fillStyle(hex(A.wood)).fillRoundedRect(sx, sy, rw, 12, 4);
      sh.lineStyle(3, OLN).strokeRoundedRect(sx, sy, rw, 12, 4);
    }
    list.forEach((u, i) => {
      // (a last row that isn't full sits in the middle)
      const shift = odd && i >= list.length - odd ? (cols - odd) * (cw + gap) / 2 : 0;
      const x = left + shift + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap);
      this.card(u, x, y, cw, ch);
    });
  }

  // The Decor tab: the decor shop is in the kitchen itself, between days, so the looks can be tried on in place.
  decorCard() {
    const { W, portrait } = this, w = portrait ? 620 : 760, h = 370, x = W / 2 - w / 2, y = portrait ? 270 : 196;
    const g = this.add.graphics();
    drawCard(g, x, y, w, h, { r: 24 });
    this.cards.add(g);
    // the kitchen as it comes, an arrow, and the same corner made over
    const pw = portrait ? 250 : 300, ph = pw * 170 / 400, py = y + 22, gapX = portrait ? 34 : 40;
    [['corner-before', 'Before', W / 2 - gapX - pw / 2], ['corner-after', 'After', W / 2 + gapX + pw / 2]].forEach(([k, label, cx]) => {
      if (this.textures.exists(k)) this.cards.add(this.add.image(cx, py + ph / 2, k).setDisplaySize(pw, ph));
      const fr = this.add.graphics();
      fr.lineStyle(LINE, OLN).strokeRoundedRect(cx - pw / 2, py, pw, ph, 10);
      fr.fillStyle(label === 'After' ? hex(THEME.red) : 0xfffaf3).fillRoundedRect(cx - pw / 2 + 10, py + ph - 20, 94, 32, 12);
      fr.lineStyle(3, OLN).strokeRoundedRect(cx - pw / 2 + 10, py + ph - 20, 94, 32, 12);
      this.cards.add(fr);
      this.cards.add(addText(this, cx - pw / 2 + 57, py + ph - 4, label, 20, label === 'After' ? '#fffaf3' : THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    });
    const ar = this.add.graphics(), ay = py + ph / 2;
    ar.fillStyle(hex(THEME.sun)).fillPoints([{ x: W / 2 - 22, y: ay - 9 }, { x: W / 2 + 2, y: ay - 9 }, { x: W / 2 + 2, y: ay - 20 }, { x: W / 2 + 24, y: ay }, { x: W / 2 + 2, y: ay + 20 }, { x: W / 2 + 2, y: ay + 9 }, { x: W / 2 - 22, y: ay + 9 }], true);
    ar.lineStyle(3, OLN).strokePoints([{ x: W / 2 - 22, y: ay - 9 }, { x: W / 2 + 2, y: ay - 9 }, { x: W / 2 + 2, y: ay - 20 }, { x: W / 2 + 24, y: ay }, { x: W / 2 + 2, y: ay + 20 }, { x: W / 2 + 2, y: ay + 9 }, { x: W / 2 - 22, y: ay + 9 }], true);
    this.cards.add(ar);
    this.cards.add(addText(this, W / 2, y + 194, 'Make the pizzeria yours!', 32, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    this.cards.add(addText(this, W / 2, y + 244, 'Floors, walls, rugs, signs, plants, glasses, and hats and aprons for Lion.\nTry them on in the kitchen, between days.', 20, THEME.ink, { align: 'center', lineSpacing: 3 }).setOrigin(0.5));
    const run = Save.run();
    this.cards.add(addButton(this, W / 2, y + h - 40, 300, 58, 'Decorate ›', { size: 26, kind: 'go',
      onClick: () => goTo(this, 'Kitchen', { day: run.day, level: run.level, mode: 'upgrade', decor: { cat: 'floor', preview: null } }) }));
  }

  card(u, x, y, w, h) {
    const lvl = Save.level(u.id), max = u.prices.length;
    const done = lvl >= max;
    const g = this.add.graphics();
    drawCard(g, x, y, w, h, { fill: done ? '#f1f8e6' : THEME.card });
    // the thing itself, drawn big in a little display nook with a shelf to stand on
    const big = this.portrait ? 132 : 116, nh = this.portrait ? 136 : 104, A = PIZZA_ART.C;
    g.fillStyle(done ? 0xdcefc8 : 0xfdeccb).fillRoundedRect(x + 9, y + 9, 106, nh, 14);
    g.fillStyle(hex(A.woodLight)).fillRoundedRect(x + 9, y + nh - 4, 106, 13, { tl: 0, tr: 0, bl: 12, br: 12 });
    g.lineStyle(2.6, OLN, 0.55).lineBetween(x + 9, y + nh - 4, x + 115, y + nh - 4);
    g.lineStyle(2.6, OLN, 0.55).strokeRoundedRect(x + 9, y + 9, 106, nh, 14);
    const icon = this.add.image(x + 62, y + 9 + nh / 2 - 6, 'icon-' + u.id).setDisplaySize(big, big);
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
    if (done) { this.soldRibbon(u, x + w - 92, y + h - 38); return; }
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

  // A SOLD ribbon (or "On the menu!" for a topping) on a bought card. Just bought: it pops on.
  soldRibbon(u, x, y) {
    const c = this.add.container(x, y).setAngle(-7), g = this.add.graphics(), word = u.topping ? 'On the menu!' : 'SOLD';
    const rw = u.topping ? 178 : 150, rh = 44, red = hex(THEME.red), dark = 0x97412f;
    // the tails, then the band, with a stitched cream line
    [[-rw / 2 - 20, 1], [rw / 2 + 20, -1]].forEach(([tx, d]) => {
      const p = [{ x: tx + d * 34, y: -rh / 2 + 8 }, { x: tx, y: -rh / 2 + 8 }, { x: tx + d * 12, y: 4 + 8 }, { x: tx, y: rh / 2 + 8 }, { x: tx + d * 34, y: rh / 2 + 8 }];
      g.fillStyle(dark).fillPoints(p, true); g.lineStyle(3, OLN).strokePoints(p, true);
    });
    g.fillStyle(red).fillRoundedRect(-rw / 2, -rh / 2, rw, rh, 8);
    g.lineStyle(3, OLN).strokeRoundedRect(-rw / 2, -rh / 2, rw, rh, 8);
    g.lineStyle(2, 0xfffaf3, 0.8).strokeRoundedRect(-rw / 2 + 6, -rh / 2 + 6, rw - 12, rh - 12, 5);
    c.add([g, addText(this, 0, 0, word, u.topping ? 22 : 26, '#fffaf3', { fontStyle: '600' }).setOrigin(0.5)]);
    this.cards.add(c);
    if (this.justBought === u.id) {
      this.justBought = null;
      c.setScale(0.2).setAlpha(0);
      this.tweens.add({ targets: c, scale: 1, alpha: 1, angle: -7, duration: CALM ? 1 : 360, ease: 'Back.Out' });
      if (!CALM) sparkleBurst(this, x, y, 12, [THEME.sun, THEME.red, THEME.card], 90);
    }
  }

  buy(u, price, x, y) {
    if (!Save.buy(u.id, price)) return;
    if (Save.level(u.id) >= u.prices.length) this.justBought = u.id;
    Sfx.coin(0); Sfx.coin(1); Sfx.yay();
    this.pill.set(Save.coins);
    sparkleBurst(this, x, y, 16, [THEME.sun, THEME.red, THEME.mint, THEME.card], 110);
    this.time.delayedCall(250, () => this.drawCards());
  }
}
