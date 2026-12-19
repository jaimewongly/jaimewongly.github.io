// The kitchen: customers order, you make the pizza step by step, then serve it.

const STEPS = [
  { id: 'dough', name: 'Dough' },
  { id: 'sauce', name: 'Sauce' },
  { id: 'cheese', name: 'Cheese' },
  { id: 'toppings', name: 'Toppings' },
  { id: 'bake', name: 'Bake' },
  { id: 'slice', name: 'Slice' },
];

function starsFor(score) { return score >= 0.85 ? 3 : score >= 0.6 ? 2 : score >= 0.3 ? 1 : 0; }

class KitchenScene extends Phaser.Scene {
  constructor() { super('Kitchen'); }

  init(data) {
    this.dayN = (data && data.day) || 1;
    this.day = this.dayN <= DAYS.length ? DAYS[this.dayN - 1] : FREE_PLAY;
    this.custIdx = 0;
    this.dayCoins = 0;
    this.dayScores = [];
    this.lastCustomers = [];
    this.busy = true;
  }

  restartData() { return { day: this.dayN }; }

  onResize() {
    fitCamera(this, this.W, this.H);
    this.backdrop.destroy();
    this.backdrop = drawWallpaper(this).setDepth(-10);
    if (this.dim) this.dim.setPosition(this.view.x, this.view.y).setSize(this.view.w, this.view.h);
  }

  create() {
    const portrait = this.portrait = isPortrait(this);
    this.W = portrait ? 720 : 1280;
    this.H = portrait ? 1280 : 720;
    fitCamera(this, this.W, this.H);
    fadeIn(this);
    this.backdrop = drawWallpaper(this).setDepth(-10);

    this.L = portrait ? {
      menu: [74, 46], title: [150, 46], coins: [612, 46],
      counter: { x: 20, y: 92, w: 330, h: 300 }, head: [185, 270], headR: 54, counterTopY: 326,
      bubble: { x: 30, y: 104, w: 310, h: 60 },
      patience: { x: 36, y: 418, w: 298 },
      ticket: { x: 368, y: 92, w: 332, h: 346 },
      steps: { cx: 360, y: 484, w: 108, gap: 6, h: 50 },
      pizza: [360, 738], boardR: 192,
      hint: [360, 960],
      tools: { x: 20, y: 1004, w: 680, h: 166 },
      meter: { x: 90, y: 1072, w: 540, h: 46 },
      main: [360, 1222, 340, 78],
    } : {
      menu: [74, 42], title: [150, 42], coins: [1172, 42],
      counter: { x: 20, y: 84, w: 360, h: 326 }, head: [200, 282], headR: 58, counterTopY: 342,
      bubble: { x: 32, y: 96, w: 336, h: 60 },
      patience: { x: 40, y: 436, w: 320 },
      ticket: { x: 26, y: 468, w: 348, h: 236 },
      steps: { cx: 838, y: 112, w: 128, gap: 8, h: 50 },
      pizza: [680, 402], boardR: 192,
      hint: [680, 640],
      tools: { x: 950, y: 166, w: 310, h: 420 },
      meter: { x: 962, y: 360, w: 286, h: 44 },
      main: [1105, 652, 290, 76],
    };

    this.buildTopBar();
    this.buildCounter();
    this.buildSteps();
    this.buildWorkArea();

    this.input.on('pointerdown', p => this.pointer('down', p));
    this.input.on('pointermove', p => this.pointer('move', p));
    this.input.on('pointerup', p => this.pointer('up', p));
    this.input.on('pointerupoutside', p => this.pointer('up', p));

    this.showDayIntro();
  }

  // ---------- building the screen ----------

  buildTopBar() {
    const L = this.L;
    addButton(this, L.menu[0], L.menu[1], 112, 58, 'Menu', { size: 25, onClick: () => this.showMenu() });
    const label = this.dayN === 7 ? 'Free Play' : 'Day ' + this.dayN + ' · ' + this.day.title;
    this.titleText = addText(this, L.title[0], L.title[1] - 15, label, this.portrait ? 26 : 28, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5);
    this.countText = addText(this, L.title[0], L.title[1] + 17, '', 21, THEME.inkSoft).setOrigin(0, 0.5);
    this.pill = addCoinPill(this, L.coins[0], L.coins[1], { w: 180 });
  }

  buildCounter() {
    const L = this.L, C = L.counter;
    const back = this.add.graphics();
    drawCard(back, C.x - 6, C.y - 6, C.w + 12, C.h + 12, { r: 30 });
    drawCounterScene(back, C.x, C.y, C.w, C.h, Save.has('lights'), Save.has('plants'));
    this.critterG = this.add.graphics({ x: L.head[0], y: L.head[1] });
    const front = this.add.graphics();
    drawCounterTop(front, C.x + 10, L.counterTopY, C.w - 20);
    front.fillStyle(hex(THEME.woodDark)).fillRect(C.x + 14, L.counterTopY + 40, C.w - 28, C.y + C.h - L.counterTopY - 40);
    front.fillStyle(0xffffff, 0.18);
    for (let x = C.x + 40; x < C.x + C.w - 30; x += 60) front.fillRoundedRect(x, L.counterTopY + 50, 30, C.y + C.h - L.counterTopY - 60, 6);
    this.counterFront = front;

    // speech bubble
    const B = L.bubble;
    this.bubble = this.add.container(B.x + B.w / 2, B.y + B.h / 2).setAlpha(0);
    const bg = this.add.graphics();
    bg.fillStyle(0x000000, 0.08).fillRoundedRect(-B.w / 2, -B.h / 2 + 4, B.w, B.h, 20);
    bg.fillStyle(0xffffff).fillRoundedRect(-B.w / 2, -B.h / 2, B.w, B.h, 20);
    bg.fillTriangle(-10, B.h / 2 - 2, 14, B.h / 2 - 2, -2 + (L.head[0] - (B.x + B.w / 2)) * 0.3, B.h / 2 + 18);
    this.bubbleText = addText(this, 0, 0, '', 23, THEME.ink, { fontStyle: '600', align: 'center', wordWrap: { width: B.w - 30 } }).setOrigin(0.5);
    this.bubble.add([bg, this.bubbleText]);

    // patience
    const P = L.patience;
    const pg = this.add.graphics();
    pg.fillStyle(hex(THEME.red));
    drawHeart(pg, P.x + 14, P.y - 4, 13);
    this.patienceBg = this.add.graphics();
    this.patienceBg.fillStyle(0xffffff).fillRoundedRect(P.x + 36, P.y - 13, P.w - 36, 26, 13);
    this.patienceBg.lineStyle(3, hex(THEME.cardEdge)).strokeRoundedRect(P.x + 36, P.y - 13, P.w - 36, 26, 13);
    this.patienceBar = this.add.graphics();
    this.patienceFrac = 1;
  }

  buildSteps() {
    const S = this.L.steps;
    const total = STEPS.length * S.w + (STEPS.length - 1) * S.gap;
    this.stepChips = STEPS.map((st, i) => {
      const x = S.cx - total / 2 + i * (S.w + S.gap) + S.w / 2;
      const c = this.add.container(x, S.y);
      const g = this.add.graphics();
      const t = addText(this, 0, 0, (i + 1) + ' ' + st.name, this.portrait ? 20 : 22, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
      c.add([g, t]);
      c.g = g; c.t = t; c.st = st;
      return c;
    });
    this.drawSteps(-1);
  }

  drawSteps(cur) {
    const S = this.L.steps;
    this.stepChips.forEach((c, i) => {
      const g = c.g, w = S.w, h = S.h;
      g.clear();
      const state = i < cur ? 'done' : i === cur ? 'now' : 'next';
      const fill = state === 'done' ? THEME.mint : state === 'now' ? THEME.sun : THEME.card;
      const edge = state === 'done' ? THEME.mintDark : state === 'now' ? THEME.sunDark : THEME.cardEdge;
      g.fillStyle(0x000000, 0.07).fillRoundedRect(-w / 2, -h / 2 + 4, w, h, h / 2);
      g.fillStyle(hex(fill)).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      g.lineStyle(3, hex(edge)).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      c.t.setText(state === 'done' ? '✓ ' + c.st.name : c.st.name);
      c.t.setColor(state === 'done' ? '#ffffff' : state === 'now' ? THEME.ink : THEME.inkSoft);
      if (state === 'now') this.tweens.add({ targets: c, scale: { from: 1.12, to: 1 }, duration: 300, ease: 'Back.Out' });
    });
  }

  buildWorkArea() {
    const L = this.L, [px, py] = L.pizza, R = L.boardR;
    const board = this.board = this.add.graphics({ x: px, y: py }).setDepth(1);
    board.fillStyle(0x000000, 0.1).fillCircle(0, 10, R);
    board.fillStyle(hex(THEME.woodDark)).fillCircle(0, 4, R);
    board.fillStyle(hex(THEME.wood)).fillCircle(0, 0, R);
    board.lineStyle(2, hex(THEME.woodDark), 0.35);
    for (let r = R * 0.3; r < R; r += R * 0.17) { board.beginPath(); board.arc(0, 0, r, 0.4, 2.2); board.strokePath(); board.beginPath(); board.arc(0, 0, r + 6, 3.6, 5.2); board.strokePath(); }
    board.lineStyle(4, 0xffffff, 0.2);
    board.beginPath(); board.arc(0, 0, R - 8, Math.PI * 1.1, Math.PI * 1.6); board.strokePath();

    this.guideG = this.add.graphics({ x: px, y: py }).setDepth(6);
    this.trailG = this.add.graphics().setDepth(7);
    this.hint = addText(this, L.hint[0], L.hint[1], '', this.portrait ? 25 : 24, THEME.ink, {
      fontStyle: '600', align: 'center', wordWrap: { width: this.portrait ? 660 : 560 }, stroke: '#ffffff', strokeThickness: 6,
    }).setOrigin(0.5).setDepth(8);

    const M = L.main;
    this.mainBtn = addButton(this, M[0], M[1], M[2], M[3], 'Done ›', {
      size: 32, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
      onClick: () => { if (!this.busy) this.onMain(); },
    }).setDepth(9);
    this.mainBtn.setVisible(false);
    this.toolObjs = [];
  }

  setHint(s) {
    this.hint.setText(s);
    this.hint.setScale(0.9);
    this.tweens.add({ targets: this.hint, scale: 1, duration: 200, ease: 'Back.Out' });
  }

  setMain(label, enabled) {
    this.mainBtn.setVisible(true);
    this.mainBtn.label.setText(label);
    this.mainBtn.setEnabled(enabled);
  }

  addTool(obj) { this.toolObjs.push(obj); return obj; }
  clearTools() { this.toolObjs.forEach(o => o.destroy()); this.toolObjs = []; }

  // A labelled progress bar inside the tools area (used for sauce, cheese and bake).
  makeMeter(label) {
    const M = this.L.meter;
    const title = this.addTool(addText(this, M.x + M.w / 2, M.y - 34, label, 26, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    const bg = this.addTool(this.add.graphics());
    bg.fillStyle(0xffffff).fillRoundedRect(M.x, M.y, M.w, M.h, M.h / 2);
    bg.lineStyle(3, hex(THEME.cardEdge)).strokeRoundedRect(M.x, M.y, M.w, M.h, M.h / 2);
    const fill = this.addTool(this.add.graphics());
    const pct = this.addTool(addText(this, M.x + M.w / 2, M.y + M.h + 30, '0%', 30, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    return {
      title, pct,
      set: (v, color) => {
        fill.clear();
        const w = Math.max(M.h, (M.w - 8) * Phaser.Math.Clamp(v, 0, 1));
        fill.fillStyle(hex(color)).fillRoundedRect(M.x + 4, M.y + 4, w, M.h - 8, (M.h - 8) / 2);
        pct.setText(Math.round(v * 100) + '%');
      },
    };
  }

  // ---------- customers and orders ----------

  pickCustomer() {
    const pool = CUSTOMERS.filter(c => !this.lastCustomers.includes(c.name));
    const c = Phaser.Utils.Array.GetRandom(pool);
    this.lastCustomers.push(c.name);
    if (this.lastCustomers.length > 4) this.lastCustomers.shift();
    return c;
  }

  makeOrder() {
    const d = this.day;
    const tops = unlockedToppings();
    const nTypes = Math.min(tops.length, Phaser.Math.Between(d.toppingTypes[0], d.toppingTypes[1]));
    // newer toppings show up a bit more often, so buying them pays off
    const weighted = [];
    tops.forEach((t, i) => { for (let k = 0; k < (TOPPINGS[t].starter ? 1 : 2); k++) weighted.push(t); });
    const chosen = [];
    while (chosen.length < nTypes) {
      const t = Phaser.Utils.Array.GetRandom(weighted);
      if (!chosen.includes(t)) chosen.push(t);
    }
    const toppings = {};
    chosen.forEach(t => { toppings[t] = Phaser.Math.Between(d.counts[0], d.counts[1]); });
    const size = Phaser.Utils.Array.GetRandom(d.sizes);
    const order = {
      customer: this.pickCustomer(),
      size, toppings,
      slices: Phaser.Utils.Array.GetRandom(d.slices),
      crispy: Math.random() < d.crispy,
    };
    order.price = SIZES[size].price + chosen.reduce((s, t) => s + TOPPINGS[t].price, 0) + (order.crispy ? 1 : 0);
    return order;
  }

  setMood(mood) {
    if (this.mood === mood) return;
    this.mood = mood;
    this.critterG.clear();
    drawCritter(this.critterG, this.order.customer, mood, 0, 0, this.L.headR);
  }

  say(s, hold) {
    this.bubbleText.setText(s);
    this.tweens.killTweensOf(this.bubble);
    this.bubble.setAlpha(1).setScale(0.6);
    this.tweens.add({ targets: this.bubble, scale: 1, duration: 260, ease: 'Back.Out' });
    if (!hold) this.tweens.add({ targets: this.bubble, alpha: 0, delay: 2600, duration: 300 });
  }

  startCustomer() {
    if (this.custIdx >= this.day.customers) { this.endDay(); return; }
    this.order = this.makeOrder();
    this.scores = {};
    this.mood = null;
    this.countText.setText('Customer ' + (this.custIdx + 1) + ' of ' + this.day.customers);
    this.setMood('wait');
    this.critterG.setScale(0).setAlpha(1).setY(this.L.head[1] + 40);
    Sfx.bell();
    this.tweens.add({ targets: this.critterG, scale: 1, y: this.L.head[1], duration: 520, ease: 'Back.Out' });
    this.time.delayedCall(350, () => this.say(Phaser.Utils.Array.GetRandom(HELLO_LINES)));
    this.buildTicket();
    this.patienceMax = this.day.patience * (1 + 0.3 * Save.level('counter'));
    this.patienceLeft = this.patienceMax;
    this.patienceOn = true;
    this.patienceFrac = -1;

    if (this.pizza) this.pizza.destroy();
    const [px, py] = this.L.pizza;
    this.pizza = new Pizza(this, px, py).setDepth(5);
    this.pizza.setScale(0);
    this.tweens.add({ targets: this.pizza, scale: 1, duration: 400, ease: 'Back.Out', delay: 200 });
    this.stepIdx = -1;
    this.busy = false;
    this.nextStep();
  }

  buildTicket() {
    if (this.ticket) this.ticket.destroy();
    const T = this.L.ticket, o = this.order;
    const c = this.ticket = this.add.container(T.x, T.y);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.08).fillRoundedRect(0, 6, T.w, T.h, 14);
    g.fillStyle(hex(THEME.paper)).fillRoundedRect(0, 0, T.w, T.h, 14);
    g.fillStyle(hex(THEME.red)).fillRoundedRect(0, 0, T.w, 54, { tl: 14, tr: 14, bl: 0, br: 0 });
    // zig-zag paper edge at the bottom
    g.fillStyle(hex(THEME.paper));
    g.lineStyle(2, 0xf0dcc8);
    for (let x = 0; x < T.w; x += 20) g.fillTriangle(x, T.h - 2, x + 20, T.h - 2, x + 10, T.h + 8);
    // tape
    g.fillStyle(0xfff3a8, 0.85).fillRect(T.w / 2 - 40, -12, 80, 24);
    c.add(g);
    c.add(addText(this, 18, 27, o.customer.name + '\'s order', 26, '#ffffff', { fontStyle: '600' }).setOrigin(0, 0.5));
    const lines = [];
    const portrait = this.portrait;
    const lh = portrait ? 38 : 30;
    let y = 74;
    const line = (s, color) => {
      const t = addText(this, 18, y, s, portrait ? 24 : 23, color || THEME.ink).setOrigin(0, 0.5);
      c.add(t); lines.push(t); y += lh; return t;
    };
    line(SIZES[o.size].name + ' pizza · ' + o.slices + ' slices');
    line(o.crispy ? 'Bake it: extra crispy!' : 'Bake it: golden', o.crispy ? '#c9682c' : THEME.ink);
    this.ticketCounts = {};
    Object.entries(o.toppings).forEach(([id, n]) => {
      const ig = this.add.graphics();
      drawTopping(ig, id, 32, y, 0.9);
      c.add(ig);
      c.add(addText(this, 58, y, TOPPINGS[id].name, portrait ? 24 : 23, THEME.ink).setOrigin(0, 0.5));
      const cnt = addText(this, T.w - 18, y, '0 / ' + n, portrait ? 24 : 23, THEME.inkSoft, { fontStyle: '600' }).setOrigin(1, 0.5);
      c.add(cnt);
      this.ticketCounts[id] = cnt;
      y += portrait ? 40 : 32;
    });
    c.add(addText(this, T.w - 16, T.h - 22, 'pays ' + o.price + '+', 20, THEME.inkSoft).setOrigin(1, 0.5));
    c.setAngle(-2).setScale(0.8).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, angle: 0, duration: 380, ease: 'Back.Out', delay: 250 });
  }

  updateTicketCounts() {
    const have = {};
    this.pizza.toppings.forEach(t => { have[t.id] = (have[t.id] || 0) + 1; });
    Object.entries(this.order.toppings).forEach(([id, need]) => {
      const n = have[id] || 0;
      const t = this.ticketCounts[id];
      t.setText((n === need ? '✓ ' : '') + n + ' / ' + need);
      t.setColor(n === need ? THEME.mintDark : n > need ? THEME.red : THEME.inkSoft);
    });
  }

  // ---------- steps ----------

  nextStep() {
    this.stepIdx++;
    this.drawSteps(this.stepIdx);
    this.clearTools();
    this.guideG.clear();
    this.trailG.clear();
    this.handler = null;
    const st = STEPS[this.stepIdx].id;
    this['enter_' + st]();
  }

  onMain() {
    const st = STEPS[this.stepIdx].id;
    this['finish_' + st]();
  }

  pointer(kind, p) {
    if (this.busy || !this.handler) return;
    const fn = this.handler[kind];
    if (fn) fn.call(this, p.worldX, p.worldY, p);
  }

  local(x, y) { return { x: x - this.pizza.x, y: y - this.pizza.y }; }

  // 1. Dough: rub to stretch it out to the dotted circle.
  enter_dough() {
    const T = this.doughTarget = SIZES[this.order.size].r;
    this.setHint('Rub the dough to stretch it out to the dotted circle!');
    this.setMain('Done ›', false);
    this.drawDoughGuide();
    this.addTool(addButton(this, ...this.toolSpot(0), 220, 60, 'Squish it back', {
      size: 23, onClick: () => {
        if (this.busy) return;
        this.pizza.setRadius(62); this.drawDoughGuide(); this.setMain('Done ›', false); Sfx.squish();
      },
    }));
    let last = null, acc = 0;
    this.handler = {
      down(x, y) {
        const l = this.local(x, y);
        if (Math.hypot(l.x, l.y) < this.pizza.r + 70) last = { x, y };
      },
      move(x, y) {
        if (!last) return;
        const d = Math.hypot(x - last.x, y - last.y);
        last = { x, y };
        const grow = Math.min(d, 40) * 0.08;
        const r = Math.min(T * 1.3, this.pizza.r + grow);
        if (r === this.pizza.r) return;
        this.pizza.setRadius(r);
        acc += grow;
        if (acc > 9) { acc = 0; Sfx.squish(); }
        this.drawDoughGuide();
        if (r >= T * 0.8) this.mainBtn.setEnabled(true);
      },
      up() { last = null; },
    };
  }

  drawDoughGuide() {
    const g = this.guideG, T = this.doughTarget, r = this.pizza.r;
    g.clear();
    const close = Math.abs(r - T) / T <= 0.035;
    const color = close ? hex(THEME.mintDark) : r > T ? hex(THEME.red) : 0xffffff;
    g.lineStyle(5, color, 0.95);
    const n = 36;
    for (let i = 0; i < n; i++) {
      const a0 = i / n * Math.PI * 2, a1 = a0 + Math.PI / n;
      g.beginPath(); g.arc(0, 0, T, a0, a1); g.strokePath();
    }
    if (close) this.hint.setText('Perfect size! Tap Done.');
    else if (r > T * 1.035) this.hint.setText('Oops, a bit big! Tap Done, or squish it back.');
  }

  toolSpot(i) {
    // Where small tool buttons go: down the side (wide screens) or along the bottom (phones).
    const t = this.L.tools;
    if (this.portrait) return [t.x + t.w / 2, t.y + 40 + i * 70];
    return [t.x + t.w / 2, t.y + 60 + i * 80];
  }

  finish_dough() {
    const T = this.doughTarget, err = Math.abs(this.pizza.r - T) / T;
    this.scores.dough = Phaser.Math.Clamp(1 - Math.max(0, err - 0.035) * 5, 0, 1);
    this.pizza.prepareCells();
    this.nextStep();
  }

  // 2 & 3. Sauce and cheese: drag to paint them on.
  enter_sauce() { this.enterSpread('sauce'); }
  enter_cheese() { this.enterSpread('cheese'); }
  finish_sauce() { this.finishSpread('sauce'); }
  finish_cheese() { this.finishSpread('cheese'); }

  enterSpread(kind) {
    const brush = 28 + 9 * Save.level('ladle');
    const color = kind === 'sauce' ? THEME.red : THEME.sun;
    this.setHint(kind === 'sauce'
      ? 'Drag across the pizza to spread the sauce. Cover it all the way to the crust!'
      : 'Now sprinkle the cheese! Drag to cover the sauce.');
    this.setMain('Done ›', false);
    const meter = this.makeMeter(kind === 'sauce' ? 'Sauce' : 'Cheese');
    meter.set(0, color);
    // a little picture of the ladle / cheese bowl
    const pic = this.addTool(this.add.graphics());
    const M = this.L.meter;
    const px = this.portrait ? M.x - 40 : M.x + M.w / 2, py = this.portrait ? M.y + M.h / 2 : M.y - 110;
    if (kind === 'sauce') drawShopIcon(pic, 'ladle', px, py, this.portrait ? 0.7 : 1.1);
    else {
      const s = this.portrait ? 0.7 : 1.1;
      pic.fillStyle(0x9fd5f0).fillEllipse(px, py + 10 * s, 90 * s, 46 * s);
      pic.fillStyle(0xffd75e).fillEllipse(px, py - 2 * s, 76 * s, 30 * s);
      pic.fillStyle(0x9fd5f0).fillRect(px - 45 * s, py + 2 * s, 90 * s, 12 * s);
      pic.lineStyle(4 * s, 0xffe58a);
      for (let i = 0; i < 6; i++) pic.lineBetween(px - 26 * s + i * 10 * s, py - 6 * s, px - 20 * s + i * 10 * s, py - 14 * s);
    }
    let last = null, acc = 0;
    const paintAt = (x, y) => {
      const l = this.local(x, y);
      if (Math.hypot(l.x, l.y) > this.pizza.r + 24) return;
      const cov = this.pizza.paint(kind, l.x, l.y, brush);
      meter.set(Math.min(1, cov / 0.92), color);
      if (cov >= 0.45) this.mainBtn.setEnabled(true);
      if (cov >= 0.9 && !this.spreadDone) {
        this.spreadDone = true;
        this.setHint('Lovely! Tap Done.');
        sparkleBurst(this, this.pizza.x, this.pizza.y, 10, [THEME.sun, '#ffffff', color], this.pizza.r);
      }
      acc++;
      if (acc % 3 === 0) kind === 'sauce' ? Sfx.swish() : Sfx.sprinkle();
    };
    this.spreadDone = false;
    this.handler = {
      down(x, y) {
        const l = this.local(x, y);
        if (Math.hypot(l.x, l.y) > this.L.boardR + 60) return;
        last = { x, y };
        paintAt(x, y);
      },
      move(x, y) {
        if (!last) return;
        const d = Math.hypot(x - last.x, y - last.y), step = brush * 0.45;
        if (d < step) return;
        const n = Math.ceil(d / step);
        for (let i = 1; i <= n; i++) paintAt(last.x + (x - last.x) * i / n, last.y + (y - last.y) * i / n);
        last = { x, y };
      },
      up() { last = null; },
    };
  }

  finishSpread(kind) {
    const cov = this.pizza.coverage(kind);
    this.scores[kind] = Phaser.Math.Clamp((cov - 0.45) / 0.45, 0, 1);
    this.nextStep();
  }

  // 4. Toppings: pick one from a bin, tap the pizza to place it.
  enter_toppings() {
    this.setHint('Pick a topping, then tap the pizza to add it!');
    this.setMain('Done ›', false);
    const tops = unlockedToppings();
    const t = this.L.tools;
    const cols = this.portrait ? Math.min(6, tops.length) : 2;
    const bw = this.portrait ? Math.min(108, (t.w - (cols - 1) * 8) / cols) : 145, bh = this.portrait ? 100 : 104;
    const gap = 10;
    const startX = this.portrait ? t.x + (t.w - (cols * bw + (cols - 1) * 8)) / 2 : t.x + (t.w - (2 * bw + gap)) / 2;
    this.bins = {};
    tops.forEach((id, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      const x = startX + col * (bw + (this.portrait ? 8 : gap)) + bw / 2;
      const y = t.y + row * (bh + gap) + bh / 2;
      const c = this.addTool(this.add.container(x, y));
      const g = this.add.graphics();
      const name = addText(this, 0, bh / 2 - 20, TOPPINGS[id].name.replace('Green ', ''), this.portrait ? 18 : 20, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
      const ig = this.add.graphics();
      // a little pile in the bin
      [[-14, -6], [12, -10], [0, -22], [-2, 2], [16, 2]].forEach(([dx, dy], k) => drawTopping(ig, id, dx, dy - 4, 0.8, k * 1.3));
      c.add([g, ig, name]);
      c.g = g; c.bw = bw; c.bh = bh;
      c.setSize(bw, bh).setInteractive({ useHandCursor: true });
      c.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); this.selectTopping(id); Sfx.click(); });
      this.bins[id] = c;
    });
    const rows = Math.ceil(tops.length / cols);
    const ux = this.portrait ? t.x + t.w / 2 : t.x + t.w / 2;
    const uy = t.y + rows * (bh + gap) + 34;
    this.addTool(addButton(this, ux, uy, 180, 56, '↶ Undo', {
      size: 24, onClick: () => {
        if (this.busy || !this.pizza.toppings.length) return;
        this.pizza.removeLastTopping(); this.updateTicketCounts();
        if (!this.pizza.toppings.length) this.mainBtn.setEnabled(false);
      },
    }));
    // start with the first topping the customer asked for
    this.selectTopping(Object.keys(this.order.toppings)[0]);
    this.updateTicketCounts();

    let last = null, placed = 0;
    const place = (x, y) => {
      const l = this.local(x, y);
      const tp = this.pizza.addTopping(this.selected, l.x, l.y);
      if (!this.order.toppings[tp.id]) this.setHint(this.order.customer.name + ' didn\'t ask for ' + TOPPINGS[tp.id].name.toLowerCase() + '! Tap Undo to take it off.');
      Sfx.plop(placed++);
      this.updateTicketCounts();
      this.mainBtn.setEnabled(true);
      // little drop-in bounce
      const pop = this.add.graphics({ x: this.pizza.x + tp.x, y: this.pizza.y + tp.y }).setDepth(7);
      drawTopping(pop, tp.id, 0, 0, 1, tp.rot);
      pop.setScale(1.6).setAlpha(0.6);
      this.tweens.add({ targets: pop, scale: 1, alpha: 0, duration: 220, onComplete: () => pop.destroy() });
    };
    this.handler = {
      down(x, y) {
        const l = this.local(x, y);
        if (Math.hypot(l.x, l.y) > this.pizza.r + 10) return;
        place(x, y);
        last = { x, y };
      },
      move(x, y) {
        if (!last) return;
        if (Math.hypot(x - last.x, y - last.y) < 44) return;
        const l = this.local(x, y);
        if (Math.hypot(l.x, l.y) > this.pizza.r) return;
        place(x, y);
        last = { x, y };
      },
      up() { last = null; },
    };
  }

  selectTopping(id) {
    this.selected = id;
    Object.entries(this.bins).forEach(([k, c]) => {
      const on = k === id, w = c.bw, h = c.bh;
      c.g.clear();
      c.g.fillStyle(0x000000, 0.08).fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 18);
      c.g.fillStyle(on ? 0xfff3c4 : 0xffffff).fillRoundedRect(-w / 2, -h / 2, w, h, 18);
      c.g.lineStyle(on ? 5 : 3, on ? hex(THEME.sunDark) : hex(THEME.cardEdge)).strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
      c.setScale(on ? 1.05 : 1);
    });
  }

  finish_toppings() {
    const have = {};
    this.pizza.toppings.forEach(t => { have[t.id] = (have[t.id] || 0) + 1; });
    const need = this.order.toppings;
    const parts = Object.entries(need).map(([id, n]) => Phaser.Math.Clamp(1 - Math.abs((have[id] || 0) - n) / n, 0, 1));
    const wrong = Object.entries(have).filter(([id]) => !need[id]).reduce((s, [, n]) => s + n, 0);
    let score = parts.reduce((a, b) => a + b, 0) / parts.length - wrong * 0.1;
    // a small nudge for spreading them out: are all four quarters of the pizza used?
    const quads = new Set(this.pizza.toppings.map(t => (t.x > 0 ? 1 : 0) + (t.y > 0 ? 2 : 0)));
    if (this.pizza.toppings.length >= 4 && quads.size < 3) score -= 0.15;
    this.scores.toppings = Phaser.Math.Clamp(score, 0, 1);
    this.nextStep();
  }

  // 5. Bake: take it out when the needle is in the green zone.
  enter_bake() {
    const lvl = Save.level('oven');
    const o = this.order;
    this.zone = { c: o.crispy ? 0.74 : 0.6, hw: 0.065 + 0.025 * lvl };
    this.bakeTime = 6.5 + 1.2 * lvl;
    this.bakeV = 0;
    this.inZone = false;
    this.setHint(o.crispy ? 'Into the oven! This one likes it extra crispy, so wait a little longer.' : 'Into the oven! Take it out when the needle is in the green zone.');
    this.setMain('Take it out!', false);
    this.busy = true;

    const [px, py] = this.L.pizza;
    const ow = 440, oh = this.portrait ? 350 : 380;
    const oven = this.ovenG = this.add.graphics().setDepth(4);
    drawOven(oven, px, py, ow, oh, lvl, 0);
    const winY = py + 18;
    const glow = this.ovenGlow = this.add.graphics().setDepth(4.5).setAlpha(0);
    glow.fillStyle(0xff9a3d, 0.75).fillRoundedRect(px - ow * 0.36 + 8, winY - oh * 0.29 + 8, ow * 0.72 - 16, oh * 0.58 - 16, 20);
    const glass = this.ovenGlass = this.add.graphics().setDepth(6);
    glass.fillStyle(0xffffff, 0.12).fillPoints([
      new Phaser.Math.Vector2(px - ow * 0.3, winY + oh * 0.27), new Phaser.Math.Vector2(px - ow * 0.12, winY - oh * 0.27),
      new Phaser.Math.Vector2(px - ow * 0.02, winY - oh * 0.27), new Phaser.Math.Vector2(px - ow * 0.2, winY + oh * 0.27)], true);
    [oven, glow, glass].forEach(o2 => { o2.setAlpha(0); });
    this.tweens.add({ targets: [oven, glass], alpha: 1, duration: 300 });
    this.board.setAlpha(0.4);
    const s = Math.min(1, (oh * 0.58 - 26) / 2 / this.pizza.r);
    this.tweens.add({
      targets: this.pizza, y: winY, scale: s, duration: 550, ease: 'Cubic.InOut',
      onComplete: () => { this.baking = true; this.busy = false; this.mainBtn.setEnabled(true); Sfx.sizzle(); },
    });

    // the bake meter: raw -> golden -> burnt
    const M = this.L.meter;
    this.addTool(addText(this, M.x + M.w / 2, M.y - 62, 'Oven', 26, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    const bar = this.addTool(this.add.graphics());
    const tmp = new Pizza(this, -999, -999); tmp.setVisible(false);
    bar.fillStyle(0x000000, 0.08).fillRoundedRect(M.x, M.y + 4, M.w, M.h, M.h / 2);
    const n = 40;
    for (let i = 0; i < n; i++) {
      tmp.bake = i / (n - 1);
      bar.fillStyle(tmp.crustColor()).fillRect(M.x + 8 + i * (M.w - 16) / n, M.y + 4, (M.w - 16) / n + 1, M.h - 8);
    }
    tmp.destroy();
    const z0 = M.x + 8 + (this.zone.c - this.zone.hw) * (M.w - 16), z1 = M.x + 8 + (this.zone.c + this.zone.hw) * (M.w - 16);
    bar.lineStyle(5, hex(THEME.mintDark)).strokeRoundedRect(z0, M.y - 2, z1 - z0, M.h + 4, 8);
    bar.fillStyle(hex(THEME.mint), 0.35).fillRoundedRect(z0, M.y - 2, z1 - z0, M.h + 4, 8);
    bar.lineStyle(3, hex(THEME.cardEdge)).strokeRoundedRect(M.x, M.y, M.w, M.h, M.h / 2);
    this.addTool(addText(this, M.x + 6, M.y + M.h + 22, 'raw', 19, THEME.inkSoft).setOrigin(0, 0.5));
    this.addTool(addText(this, (z0 + z1) / 2, M.y - 20, 'just right', 19, THEME.mintDark, { fontStyle: '600' }).setOrigin(0.5));
    this.addTool(addText(this, M.x + M.w - 6, M.y + M.h + 22, 'burnt', 19, THEME.inkSoft).setOrigin(1, 0.5));
    const needle = this.needle = this.addTool(this.add.graphics());
    needle.fillStyle(hex(THEME.ink)).fillTriangle(-12, -20, 12, -20, 0, 0).fillRoundedRect(-3, -2, 6, M.h + 8, 3);
    needle.setPosition(M.x + 8, M.y - 2);
  }

  updateBake(dt) {
    const M = this.L.meter;
    this.bakeV = Math.min(1, this.bakeV + dt / this.bakeTime);
    const v = this.bakeV;
    this.pizza.setBake(v);
    this.ovenGlow.setAlpha(0.25 + 0.5 * Math.min(1, v * 2) + Math.sin(this.time.now / 120) * 0.05);
    this.needle.x = M.x + 8 + v * (M.w - 16);
    const inZone = Math.abs(v - this.zone.c) <= this.zone.hw;
    if (inZone && !this.inZone) {
      Sfx.ding();
      sparkleBurst(this, this.needle.x, M.y, 8, [THEME.mint, THEME.sun, '#ffffff'], 50);
      this.setHint('Now! Take it out!');
    }
    if (!inZone && this.inZone) this.setHint('Getting dark... quick!');
    this.inZone = inZone;
    if (Math.random() < dt * 0.6) Sfx.sizzle();
    if (v >= 1) {
      this.setHint('Oh no, a little burnt!');
      this.finish_bake();
    }
  }

  finish_bake() {
    if (!this.baking) return;
    this.baking = false;
    const d = Math.max(0, Math.abs(this.bakeV - this.zone.c) - this.zone.hw);
    this.scores.bake = Phaser.Math.Clamp(1 - d * 5, 0, 1);
    Sfx.ding();
    this.busy = true;
    this.mainBtn.setEnabled(false);
    const [px, py] = this.L.pizza;
    this.tweens.add({ targets: [this.ovenG, this.ovenGlow, this.ovenGlass], alpha: 0, duration: 350, delay: 250 });
    this.tweens.add({ targets: this.board, alpha: 1, duration: 350, delay: 250 });
    this.tweens.add({
      targets: this.pizza, x: px, y: py, scale: 1, duration: 550, ease: 'Cubic.InOut', delay: 150,
      onComplete: () => {
        [this.ovenG, this.ovenGlow, this.ovenGlass].forEach(o => o.destroy());
        // steam puffs
        for (let i = 0; i < 5; i++) {
          const s = this.add.graphics({ x: px - 60 + i * 30, y: py - 20 }).setDepth(7);
          s.fillStyle(0xffffff, 0.7).fillCircle(0, 0, 14).fillCircle(10, -8, 11);
          this.tweens.add({ targets: s, y: py - 150, alpha: 0, scale: 1.8, duration: 1100, delay: i * 90, onComplete: () => s.destroy() });
        }
        this.busy = false;
        this.nextStep();
      },
    });
  }

  // 6. Slice: swipe through the middle.
  enter_slice() {
    const n = this.order.slices, need = n / 2;
    this.setHint('Swipe across the middle of the pizza to cut it into ' + n + ' even slices.');
    this.setMain('Serve!', false);
    const cutsText = this.addTool(addText(this, ...this.toolSpot(this.portrait ? 0.15 : 0), 'Cuts: 0 / ' + need, 30, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    const sp = this.toolSpot(1);
    this.addTool(addButton(this, sp[0], sp[1] + (this.portrait ? 10 : 0), 200, 58, '↶ Undo cut', {
      size: 24, onClick: () => {
        if (this.busy || !this.pizza.cuts.length) return;
        this.pizza.cuts.pop(); this.pizza.drawCuts(); this.drawSliceGuide(); upd();
      },
    }));
    const upd = () => {
      cutsText.setText('Cuts: ' + this.pizza.cuts.length + ' / ' + need);
      this.mainBtn.setEnabled(this.pizza.cuts.length === need);
    };
    let start = null;
    const R = this.pizza.r;
    this.handler = {
      down(x, y) {
        if (this.pizza.cuts.length >= need) return;
        const l = this.local(x, y);
        if (Math.hypot(l.x, l.y) > this.L.boardR + 150) return;
        start = { x, y };
      },
      move(x, y) {
        if (!start) return;
        const g = this.trailG;
        g.clear();
        g.lineStyle(8, 0xffffff, 0.5).lineBetween(start.x, start.y, x, y);
        g.lineStyle(3, 0xb6bcc6, 1).lineBetween(start.x, start.y, x, y);
        g.fillStyle(0xb6bcc6).fillCircle(x, y, 14);
        g.fillStyle(0xffffff).fillCircle(x, y, 5);
      },
      up(x, y) {
        if (!start) return;
        this.trailG.clear();
        const a = this.local(start.x, start.y), b = this.local(x, y);
        start = null;
        const len = Math.hypot(b.x - a.x, b.y - a.y);
        if (len < R * 0.9) { if (len > 20) this.setHint('Make a longer swipe, right across the pizza!'); return; }
        // distance from the pizza's centre to the swipe line
        const dist = Math.abs(a.x * b.y - a.y * b.x) / len;
        if (dist > R * 0.35) { this.setHint('Cut through the middle of the pizza!'); Sfx.nope(); return; }
        let ang = Math.atan2(b.y - a.y, b.x - a.x);
        ang = ((ang % Math.PI) + Math.PI) % Math.PI;
        this.pizza.addCut(ang);
        Sfx.chop();
        this.cameras.main.shake(80, 0.002);
        this.drawSliceGuide();
        upd();
        if (this.pizza.cuts.length === need) {
          this.setHint('Sliced! Tap Serve!');
          sparkleBurst(this, this.pizza.x, this.pizza.y, 12, [THEME.sun, THEME.red, '#ffffff'], R);
        }
      },
    };
  }

  // After the first cut, faint marks on the board show where the other cuts would be even.
  drawSliceGuide() {
    const g = this.guideG;
    g.clear();
    const cuts = this.pizza.cuts, need = this.order.slices / 2;
    if (!cuts.length || cuts.length >= need) return;
    const R = this.L.boardR;
    for (let i = 1; i < need; i++) {
      const a = cuts[0] + i * Math.PI / need;
      [a, a + Math.PI].forEach(t => {
        g.lineStyle(6, 0xffffff, 0.8).lineBetween(Math.cos(t) * (R - 26), Math.sin(t) * (R - 26), Math.cos(t) * (R - 4), Math.sin(t) * (R - 4));
      });
    }
  }

  finish_slice() {
    const cuts = this.pizza.cuts.slice().sort((a, b) => a - b);
    const need = this.order.slices / 2, ideal = Math.PI / need;
    let err = 0;
    for (let i = 0; i < cuts.length; i++) {
      const gap = (i + 1 < cuts.length ? cuts[i + 1] : cuts[0] + Math.PI) - cuts[i];
      err += Math.abs(gap - ideal);
    }
    err /= cuts.length;
    this.scores.slice = cuts.length === 1 ? 1 : Phaser.Math.Clamp(1 - (err / ideal) * 1.8, 0, 1);
    this.serve();
  }

  // ---------- serving ----------

  serve() {
    this.busy = true;
    this.patienceOn = false;
    this.handler = null;
    this.clearTools();
    this.guideG.clear();
    this.mainBtn.setVisible(false);
    this.setHint('');
    this.drawSteps(STEPS.length);

    const vals = STEPS.map(s => this.scores[s.id] || 0);
    const q = vals.reduce((a, b) => a + b, 0) / vals.length;
    const o = this.order;
    const speed = this.patienceLeft / this.patienceMax;
    const decor = 1 + 0.1 * (Save.has('lights') ? 1 : 0) + 0.1 * (Save.has('plants') ? 1 : 0);
    const paid = Math.round(o.price * (0.5 + 0.5 * q));
    const tip = Math.round(o.price * 0.9 * Math.pow(q, 1.5) * (0.35 + 0.65 * speed) * decor);
    const total = paid + tip;
    const stars = q >= 0.85 ? 3 : q >= 0.65 ? 2 : 1;
    this.dayScores.push(q);

    // the pizza flies over to the customer
    const [hx, hy] = this.L.head;
    this.pizza.setDepth(20);
    this.tweens.add({
      targets: this.pizza, x: hx, y: hy + this.L.headR * 1.1, scale: 0.3, duration: 700, ease: 'Cubic.InOut',
      onComplete: () => {
        this.tweens.add({ targets: this.pizza, alpha: 0, scale: 0.2, duration: 250 });
        const mood = stars === 3 ? 'wow' : stars === 2 ? 'happy' : 'meh';
        this.setMood(mood);
        this.tweens.add({ targets: this.critterG, y: hy - 18, duration: 160, yoyo: true, repeat: stars === 3 ? 2 : 0 });
        this.say(Phaser.Utils.Array.GetRandom(stars === 3 ? HAPPY_LINES : stars === 2 ? OK_LINES : MEH_LINES), true);
        if (stars >= 2) { Sfx.yay(); sparkleBurst(this, hx, hy, 14, [THEME.sun, THEME.red, THEME.mint, '#ffffff'], 110); }
        else Sfx.meh();
        Save.addCoins(total);
        Save.data.served++; Save.write();
        this.dayCoins += total;
        this.flyCoins(hx, hy, Math.min(10, 3 + Math.round(total / 4)), () => this.pill.set(Save.coins));
        this.time.delayedCall(900, () => this.showResult(q, stars, paid, tip, speed));
      },
    });
  }

  flyCoins(x, y, n, done) {
    const tx = this.pill.x + this.pill.coinX, ty = this.pill.y;
    for (let i = 0; i < n; i++) {
      const g = this.add.graphics({ x: x + Phaser.Math.Between(-30, 30), y: y + Phaser.Math.Between(-20, 20) }).setDepth(70);
      drawCoin(g, 0, 0, 16);
      this.tweens.add({
        targets: g, x: tx, y: ty, duration: 650, delay: i * 70, ease: 'Cubic.In',
        onComplete: () => {
          g.destroy(); Sfx.coin(i % 4);
          this.tweens.add({ targets: this.pill, scale: { from: 1.12, to: 1 }, duration: 140 });
          if (i === n - 1 && done) done();
        },
      });
    }
  }

  // ---------- pop-up cards ----------

  modal(w, h) {
    const v = this.view;
    const dim = this.dim = this.add.rectangle(v.x, v.y, v.w, v.h, 0x5a3d3a, 0.35).setOrigin(0).setDepth(100).setInteractive();
    const c = this.add.container(this.W / 2, this.H / 2).setDepth(101);
    const g = this.add.graphics();
    drawCard(g, -w / 2, -h / 2, w, h, { r: 30 });
    c.add(g);
    c.setScale(0.7).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 300, ease: 'Back.Out' });
    c.close = (then) => {
      this.tweens.add({
        targets: [c, dim], alpha: 0, duration: 180,
        onComplete: () => { c.destroy(); dim.destroy(); if (this.dim === dim) this.dim = null; if (then) then(); },
      });
    };
    return c;
  }

  showResult(q, stars, paid, tip, speed) {
    const portrait = this.portrait;
    const w = portrait ? 620 : 560, h = 560;
    const c = this.modal(w, h);
    const g = this.add.graphics();
    c.add(g);
    const title = stars === 3 ? 'Perfect pizza!' : stars === 2 ? 'Yummy pizza!' : 'Pizza served!';
    c.add(addText(this, 0, -h / 2 + 46, title, 42, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    for (let i = 0; i < 3; i++) {
      const sg = this.add.graphics({ x: (i - 1) * 74, y: -h / 2 + 118 });
      drawStar(sg, 0, 0, 30, i < stars);
      c.add(sg);
      sg.setScale(0);
      this.tweens.add({ targets: sg, scale: 1, duration: 300, delay: 200 + i * 160, ease: 'Back.Out', onStart: () => { if (i < stars) Sfx.coin(i); } });
    }
    // how each step went
    STEPS.forEach((s, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = -w / 2 + 40 + col * (w / 2 - 20), y = -h / 2 + 190 + row * 50;
      c.add(addText(this, x, y, s.name, 25, THEME.ink).setOrigin(0, 0.5));
      const st = starsFor(this.scores[s.id] || 0);
      for (let k = 0; k < 3; k++) drawStar(g, x + 150 + k * 32, y, 13, k < st);
    });
    const y0 = -h / 2 + 350;
    g.lineStyle(2, hex(THEME.cardEdge)).lineBetween(-w / 2 + 30, y0 - 18, w / 2 - 30, y0 - 18);
    c.add(addText(this, -w / 2 + 40, y0 + 10, 'Pizza', 27, THEME.ink).setOrigin(0, 0.5));
    c.add(addText(this, w / 2 - 40, y0 + 10, String(paid), 27, THEME.ink, { fontStyle: '600' }).setOrigin(1, 0.5));
    const tipLabel = speed > 0.6 ? 'Tip (speedy!)' : 'Tip';
    c.add(addText(this, -w / 2 + 40, y0 + 52, tipLabel, 27, THEME.ink).setOrigin(0, 0.5));
    c.add(addText(this, w / 2 - 40, y0 + 52, '+' + tip, 27, THEME.mintDark, { fontStyle: '600' }).setOrigin(1, 0.5));
    drawCoin(g, w / 2 - 40 - String(paid).length * 16 - 26, y0 + 10, 13);
    drawCoin(g, w / 2 - 40 - String(tip).length * 16 - 42, y0 + 52, 13);
    const last = this.custIdx + 1 >= this.day.customers;
    c.add(addButton(this, 0, h / 2 - 60, 330, 74, last ? 'How did I do? ›' : 'Next customer ›', {
      size: 30, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
      onClick: () => c.close(() => this.leaveCustomer()),
    }));
  }

  leaveCustomer() {
    this.tweens.add({ targets: this.bubble, alpha: 0, duration: 200 });
    this.tweens.add({
      targets: this.critterG, scale: 0, y: this.L.head[1] + 40, duration: 300, ease: 'Back.In',
      onComplete: () => {
        this.custIdx++;
        this.tweens.add({ targets: this.ticket, alpha: 0, y: this.ticket.y - 30, duration: 250 });
        this.time.delayedCall(350, () => this.startCustomer());
      },
    });
  }

  showDayIntro() {
    const d = this.day;
    const c = this.modal(this.portrait ? 600 : 620, 420);
    const g = this.add.graphics();
    drawMascot(g, 0, -88, 0.62);
    c.add(g);
    c.add(addText(this, 0, 20, this.dayN === 7 ? 'Free Play' : 'Day ' + this.dayN + ': ' + d.title, 36, THEME.red, { fontStyle: '600', align: 'center', wordWrap: { width: 540 } }).setOrigin(0.5));
    c.add(addText(this, 0, 76, d.customers + ' hungry customers are coming.\nEarn ' + d.goal + ' coins for 3 stars!', 25, THEME.ink, { align: 'center' }).setOrigin(0.5));
    c.add(addButton(this, 0, 160, 260, 74, 'Let\'s cook!', {
      size: 32, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
      onClick: () => c.close(() => this.startCustomer()),
    }));
  }

  showMenu() {
    if (this.menuOpen) return;
    this.menuOpen = true;
    const wasBusy = this.busy;
    this.busy = true;
    const wasOn = this.patienceOn, wasBaking = this.baking;
    this.patienceOn = false; this.baking = false;
    const c = this.modal(480, 400);
    c.add(addText(this, 0, -130, 'Taking a break', 36, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    c.add(addText(this, 0, -78, 'Your coins are saved.', 24, THEME.inkSoft).setOrigin(0.5));
    c.add(addButton(this, 0, -2, 300, 68, 'Keep cooking', {
      size: 28, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
      onClick: () => c.close(() => { this.menuOpen = false; this.busy = wasBusy; this.patienceOn = wasOn; this.baking = wasBaking; }),
    }));
    c.add(addButton(this, 0, 84, 300, 64, 'Pick another day', { size: 26, onClick: () => goTo(this, 'Days') }));
    c.add(addMuteButton(this, 0, 160));
  }

  endDay() {
    this.busy = true;
    this.countText.setText('All done!');
    const d = this.day;
    const coins = this.dayCoins;
    const stars = coins >= d.goal ? 3 : coins >= d.goal * 0.7 ? 2 : 1;
    Save.finishDay(this.dayN, stars, coins);
    const c = this.modal(this.portrait ? 620 : 640, 540);
    const h = 540;
    c.add(addText(this, 0, -h / 2 + 50, (this.dayN === 7 ? 'Free Play' : 'Day ' + this.dayN) + ' done!', 46, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    for (let i = 0; i < 3; i++) {
      const sg = this.add.graphics({ x: (i - 1) * 90, y: -h / 2 + 135 });
      drawStar(sg, 0, 0, 38, i < stars);
      c.add(sg);
      sg.setScale(0);
      this.tweens.add({ targets: sg, scale: 1, duration: 320, delay: 300 + i * 200, ease: 'Back.Out', onStart: () => { if (i < stars) Sfx.coin(i * 2); } });
    }
    const g = this.add.graphics();
    c.add(g);
    drawCoin(g, -110, -h / 2 + 222, 22);
    c.add(addText(this, -76, -h / 2 + 222, coins + ' coins earned', 32, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5));
    c.add(addText(this, 0, -h / 2 + 272, coins >= d.goal ? 'You reached the goal of ' + d.goal + '!' : 'Goal: ' + d.goal + ' coins. So close!', 24, THEME.inkSoft).setOrigin(0.5));
    c.add(addText(this, 0, -h / 2 + 312, 'Spend coins in the Kitchen Shop on upgrades!', 22, THEME.inkSoft).setOrigin(0.5));
    const next = Math.min(7, this.dayN + 1);
    c.add(addButton(this, 0, h / 2 - 150, 340, 72, next === 7 && this.dayN !== 7 ? 'Free Play ›' : this.dayN === 7 ? 'Play again ›' : 'Day ' + next + ' ›', {
      size: 30, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
      onClick: () => goTo(this, 'Kitchen', { day: next }),
    }));
    c.add(addButton(this, -100, h / 2 - 62, 190, 62, 'Shop', {
      size: 26, fill: THEME.sun, edge: THEME.sunDark, onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: next } }),
    }));
    c.add(addButton(this, 100, h / 2 - 62, 190, 62, 'All days', { size: 26, onClick: () => goTo(this, 'Days') }));
    if (stars === 3) { this.time.delayedCall(500, () => { Sfx.win(); confetti(this, [THEME.red, THEME.sun, THEME.mint, '#ffffff', '#a7d8ff']); }); }
  }

  // ---------- every frame ----------

  update(time, delta) {
    const dt = Math.min(0.1, delta / 1000);
    if (this.baking) this.updateBake(dt);
    if (this.patienceOn) {
      this.patienceLeft = Math.max(0, this.patienceLeft - dt);
      const f = this.patienceLeft / this.patienceMax;
      if (Math.abs(f - this.patienceFrac) > 0.002) {
        this.patienceFrac = f;
        const P = this.L.patience, g = this.patienceBar;
        g.clear();
        const w = (P.w - 44) * f;
        if (w > 4) g.fillStyle(hex(f > 0.5 ? THEME.mint : f > 0.2 ? THEME.sun : THEME.red)).fillRoundedRect(P.x + 40, P.y - 9, Math.max(18, w), 18, 9);
        if (!this.busy) this.setMood(f > 0.5 ? 'wait' : f > 0.2 ? 'meh' : 'grumpy');
      }
    }
  }
}
