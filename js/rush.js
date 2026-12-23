// The busy kitchen: customers line up, Chef Lion runs between the dough makers,
// topping tables and ovens, and you tap to give him a list of jobs.
// Everything is drawn in the arcade's house style: the kitchen from js/pizza-art.js,
// Lion and his customers (the arcade's cast) from js/pizza-cast.js.

const STAGE_W = 1280, STAGE_H = 720;

// Where everything lives on the 1280 x 720 stage.
const SPOTS = [227, 354, 481, 608].map(y => ({ x: 92, y }));          // customers' waiting spots (their feet are CUST_FEET below)
const OVENS = [486, 676, 866].map(x => ({ x, y: 172, w: 176, h: 128 }));
const MAKERS = [232, 402, 572].map(y => ({ x: 1188, y, w: 150, h: 96 }));
const TABLES = [392, 634, 876].map(x => ({ x, y: 580, w: 226, h: 126 }));
const TRASH = { x: 1012, y: 176, w: 78, h: 96 };

const BAKE_TIMES = [8, 6, 4.5];      // by Hotter Ovens level
const SMOKE_AFTER = 5;               // seconds after done: starts smoking
const BURN_AFTER = 9;                // seconds after done: burnt
const DOUGH_SPEED = [1, 0.7, 0.5];   // by Speedy Dough level
const WALK_SPEED = [300, 390, 480];  // by Chef Shoes level (stage px per second)
const TOP_TIME = [0.9, 0.6, 0.3];    // seconds to put on one topping, by Speedy Toppings level
const THINK_TIME = 1.3;
const CHEF_SCALE = 0.7, CUST_SCALE = 0.66;   // stage pixels per drawing unit: the cast are all one house-body size
const CHEF_TALL = 186;             // the chef's feet to the top of his hat, on the stage
const CUST_FEET = 104;             // a customer's feet, below their waiting spot
const CUST_MOODS = ['wait', 'meh', 'grumpy', 'happy', 'wow'];

const UPRIGHT = window.matchMedia('(orientation: portrait) and (max-width: 900px)');

function rand(a, b) { return a + Math.random() * (b - a); }

// ---------- drawing helpers ----------

function bakeLook(p, bakeTime) {
  const c = p.cooked;
  return {
    done: c >= bakeTime,
    smoke: Phaser.Math.Clamp((c - bakeTime - SMOKE_AFTER) / (BURN_AFTER - SMOKE_AFTER), 0, 1),
    burnt: c >= bakeTime + BURN_AFTER,
    golden: Phaser.Math.Clamp(c / bakeTime, 0, 1),
  };
}

// Where the topping pieces sit on each size, relative to the shape's circle centre (in radius
// units), and how big a piece is (in the pizza picture's own 160 units). Few, tidy pieces read
// better at phone size than a scatter: every ordered topping shows at least once.
const TOP_SPOTS = {
  4: { px: 42, at: [[0, -0.52], [0.5, -0.16], [0.31, 0.43], [-0.31, 0.43], [-0.5, -0.16], [0, 0]] },
  2: { px: 42, at: [[-0.48, -0.2], [0, -0.5], [0.48, -0.2]] },
  1: { px: 34, at: [[0.25, -0.6], [0.6, -0.25]] },
  '1x3': { px: 29, at: [[0.24, -0.62], [0.62, -0.24], [0.3, -0.28]] },
};
function topLayout(size, n) { return size === 1 && n >= 3 ? TOP_SPOTS['1x3'] : TOP_SPOTS[size]; }

// Where a pizza shape's circle centre sits, relative to the middle of its picture (in radius units).
const SHAPE_CENTRE = { 4: [0, 0], 2: [0, 0.32], 1: [-0.42, 0.42] };

function ovenWindow(o) { return { x: o.x - 70, y: o.y - 22, w: 140, h: 70 }; }

// ---------- the scene ----------

class RushScene extends Phaser.Scene {
  constructor() { super('Kitchen'); }

  init(data) {
    this.dayN = (data && data.day) || 1;
    this.mode = (data && data.mode) || 'play';
    this.day = this.dayN === 11 ? FREE_PLAY : DAYS[this.dayN - 1];
  }

  restartData() { return { day: this.dayN, mode: this.mode }; }

  preload() { PIZZA_ART.preload(this); PIZZA_CAST.preloadChef(this, 330 * Math.min(2.5, PIZZA_ART.RES)); }

  create() {
    fitCamera(this, STAGE_W, STAGE_H);
    fadeIn(this);

    // What this kitchen owns, from the shop.
    this.nOvens = 1 + Save.level('oven');
    this.nMakers = 1 + Save.level('dough');
    this.nTables = 1 + Save.level('table');
    this.bakeTime = BAKE_TIMES[Save.level('ovenSpeed')];
    this.doughSpeed = DOUGH_SPEED[Save.level('doughSpeed')];
    this.walkSpeed = WALK_SPEED[Save.level('shoes')];
    this.topTime = TOP_TIME[Save.level('topSpeed')];
    this.capacity = 1 + Save.level('tray');
    this.patienceMul = Save.has('chairs') ? 1.2 : 1;
    this.tipMul = Save.has('lights') ? 1.15 : 1;
    this.menu = unlockedToppings();

    // Game state.
    this.time0 = 0;
    this.clock = 0;
    this.paused = true;
    Music.setFast(false);
    this.doorClosed = false;
    this.ended = false;
    this.earned = 0;
    this.served = 0;
    this.lost = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.nextId = 1;
    this.nextSpawn = 1.2;
    this.criticDone = !this.day.critic;
    this.ovens = OVENS.slice(0, this.nOvens).map(o => Object.assign({ pizzas: [], beepT: 0 }, o));
    this.makers = MAKERS.slice(0, this.nMakers).map(m => Object.assign({ making: null, ready: null }, m));
    this.tables = TABLES.slice(0, this.nTables).map(t => Object.assign({ pizza: null }, t));
    this.customers = [];
    this.spots = SPOTS.map(() => null);
    this.hands = [];
    this.queue = [];
    this.cur = null;
    this.pviews = new Map();   // pizza pictures on screen, by pizza
    this.frameNo = 0;

    this.buildRoom();
    this.buildTopBar();
    this.buildChef();

    this.dynBack = this.add.graphics().setDepth(2);
    this.dynFront = this.add.graphics().setDepth(7);
    this.ui = this.add.graphics().setDepth(9);
    this.badgeTexts = [];
    this.hint = addText(this, 730, 90, '', 21, THEME.ink, { fontStyle: '600', stroke: THEME.card, strokeThickness: 7 }).setOrigin(0.5).setDepth(10);

    this.clearBtn = addButton(this, 236, 690, 160, 44, 'Clear list', { size: 20, onClick: () => this.clearQueue() }).setDepth(11).setVisible(false);
    this.clearBtn.add(addGlyph(this, -56, 0, 'cross', 22)); this.clearBtn.label.setX(12);

    this.input.on('pointerdown', p => this.tap(p.worldX, p.worldY));
    // P, Esc or the space bar pause and unpause
    this.input.keyboard.on('keydown', e => {
      if (!['p', 'P', 'Escape', ' '].includes(e.key) || this.mode !== 'play' || this.ended) return;
      if (this.menuO) this.resume(); else this.showMenu();
    });
    if (this.mode === 'upgrade') this.buildUpgradeTags(); else this.showDayIntro();
  }

  onResize() { fitCamera(this, STAGE_W, STAGE_H); }

  // ---------- building the room ----------

  buildRoom() {
    const v = this.view, g = this.add.graphics().setDepth(0), A = PIZZA_ART.C;
    const x0 = v.x - 10, ww = v.w + 20, bottom = v.y + v.h + 10;
    // flat bands, edge to edge (so wide phones have no gaps): wall, counter, floor
    g.fillStyle(hex(A.wall)).fillRect(x0, v.y - 10, ww, 250 - v.y);
    // the tiled splashback behind the ovens
    g.fillStyle(hex(A.wallBand)).fillRoundedRect(380, 92, 692, 152, 14);
    g.lineStyle(3, hex(A.tileLine));
    for (let y = 130; y < 240; y += 38) g.lineBetween(382, y, 1070, y);
    for (let r = 0, y = 92; y < 240; y += 38, r++) for (let x = 380 + (r % 2 ? 87 : 44); x < 1066; x += 87) g.lineBetween(x, y + 2, x, Math.min(y + 38, 242));
    g.fillStyle(hex(A.floor)).fillRect(x0, 300, ww, bottom - 300);
    g.lineStyle(3, hex(A.floorLine));
    for (let y = 394; y < bottom; y += 90) g.lineBetween(x0, y, x0 + ww, y);
    for (let x = Math.floor(x0 / 90) * 90 + 50; x < x0 + ww; x += 90) g.lineBetween(x, 306, x, bottom);
    g.fillStyle(hex(A.woodLight)).fillRect(x0, 240, ww, 24);
    g.fillStyle(hex(A.wood)).fillRect(x0, 264, ww, 40);
    g.lineStyle(3, hex(A.woodDark)).lineBetween(x0, 264, x0 + ww, 264);
    g.lineStyle(LINE, OLN).lineBetween(x0, 240, x0 + ww, 240).lineBetween(x0, 304, x0 + ww, 304);

    this.add.image(62, 202, 'door').setDisplaySize(106, 204).setDepth(1);
    // the OPEN / CLOSED sign hangs by the door, clear of the queue
    this.signImg = this.add.image(144, 98, 'sign-open').setDisplaySize(70, 42).setDepth(1);
    this.doorSign = addText(this, 144, 103, 'OPEN', 16, THEME.greenInk, { fontStyle: '600' }).setOrigin(0.5).setDepth(1);
    this.add.image(264, 148, 'board').setDisplaySize(172, 127).setDepth(1);
    this.add.image(1188, 128, Save.has('chairs') ? 'shelf-radio' : 'shelf').setDisplaySize(170, 92).setDepth(1);
    this.add.image(10, 316, 'rug').setOrigin(0, 0).setDisplaySize(330, 400).setDepth(0.5);
    // the tip jar on the counter by the queue: it fills up as the day's tips come in
    this.tips = 0;
    this.jar = this.add.image(374, 250, 'jar-0').setOrigin(0.5, 1).setDisplaySize(48, 63).setDepth(2.4);

    if (Save.has('lights')) this.drawFairyLights();
    if (Save.has('chairs')) this.drawRadio();

    const empty = this.add.graphics().setDepth(1);
    const spare = (x, y, w, h, r) => empty.lineStyle(3, 0xe4cc9f, 1).strokeRoundedRect(x, y, w, h, r);
    // ovens (they change colour as they get faster), the trash bin, dough makers
    const ovenLook = 'oven-' + Math.min(2, Save.level('ovenSpeed'));
    OVENS.forEach((o, i) => {
      if (i >= this.nOvens) return spare(o.x - o.w / 2 + 4, o.y - o.h / 2 + 4, o.w - 8, o.h - 8, 18);
      this.add.image(o.x, o.y, ovenLook).setOrigin(0.5, 64 / 140).setDisplaySize(176, 140).setDepth(1);
    });
    this.add.image(TRASH.x, TRASH.y - 8, 'trash').setDisplaySize(78, 112).setDepth(1);
    MAKERS.forEach((m, i) => {
      if (i >= this.nMakers) return spare(m.x - m.w / 2 + 4, m.y - m.h / 2 + 6, m.w - 8, m.h - 8, 18);
      this.add.image(m.x, m.y, 'maker').setOrigin(0.5, 48 / 104).setDisplaySize(150, 104).setDepth(1);
    });
    // size buttons on each dough maker
    this.makers.forEach(m => {
      m.buttons = [1, 2, 4].map((size, k) => ({ size, x: m.x - 50 + k * 50, y: m.y + m.h / 2 + 22, w: 46, h: 40 }));
      m.buttons.forEach(b => this.add.image(b.x, b.y, 'sizebtn-' + b.size).setOrigin(0.5, 20 / 44).setDisplaySize(46, 44).setDepth(1));
    });

    // topping tables (in front of the chef), with a tub for each topping
    TABLES.forEach((t, i) => {
      if (i >= this.nTables) { this.add.graphics().setDepth(5).lineStyle(3, 0xe9cfa6, 1).strokeRoundedRect(t.x + 4, t.y + 4, t.w - 8, t.h - 8, 16); return; }
      this.add.image(t.x, t.y, 'table').setOrigin(0, 0).setDisplaySize(226, 132).setDepth(5);
    });
    this.tables.forEach(t => {
      const rows = Math.ceil(this.menu.length / 3);
      t.bins = this.menu.map((id, k) => {
        const c = k % 3, r = Math.floor(k / 3);
        const bw = rows === 1 ? 40 : 36, bh = rows === 1 ? 70 : 44;
        return { id, x: t.x + 124 + c * 38, y: rows === 1 ? t.y + 54 : t.y + 30 + r * 50, w: bw, h: bh };
      });
      t.bins.forEach(b => {
        this.add.image(b.x - b.w / 2, b.y - b.h / 2, b.h > 60 ? 'bin-tall' : 'bin-short').setOrigin(0, 0).setDisplaySize(b.w, b.h + 4).setDepth(5);
        // a little heap: two pieces in the tall tubs, one in the short ones
        if (b.h > 60) {
          this.add.image(b.x, b.y - 14, 'top-' + b.id).setDisplaySize(31, 31).setRotation(0.5).setDepth(5.1);
          this.add.image(b.x, b.y + 15, 'top-' + b.id).setDisplaySize(31, 31).setRotation(-0.3).setDepth(5.1);
        } else this.add.image(b.x, b.y, 'top-' + b.id).setDisplaySize(31, 31).setRotation(0.3).setDepth(5.1);
      });
    });
  }

  // A string of fairy lights along the top of the wall (decor from the shop): flat bulbs that take turns to twinkle.
  drawFairyLights() {
    const wire = this.add.graphics().setDepth(0.6);
    const v = this.view, x0 = Math.max(v.x, -150) + 6, x1 = Math.min(v.x + v.w, 1430);
    const bulbs = [];
    let k = 0;
    for (let x = x0; x < x1; x += 96) {
      const sag = 18, pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push({ x: x + 96 * t, y: 80 + sag * 4 * t * (1 - t) }); }
      wire.lineStyle(3, OLN, 1).strokePoints(pts);
      [0.25, 0.5, 0.75].forEach(t => {
        const bx = x + 96 * t, by = 80 + sag * 4 * t * (1 - t) + 9;
        bulbs.push(this.add.image(bx, by, 'bulb-' + (k++ % 5)).setDisplaySize(15, 20).setDepth(0.61));
      });
    }
    if (CALM) return;
    let turn = 0;
    this.time.addEvent({ delay: 700, loop: true, callback: () => { turn++; bulbs.forEach((b, i) => { const on = (i + turn) % 3 === 0; b.setDisplaySize(on ? 18.5 : 15, on ? 24.5 : 20); }); } });
  }

  // The Cozy Radio (decor from the shop; its save id is still 'chairs'): it sits on the pantry shelf
  // above the dough makers, with little music notes drifting up from it.
  drawRadio() {
    const x = 1236, y = 150;
    if (CALM) return;
    this.time.addEvent({ delay: 1500, loop: true, callback: () => {
      if (this.paused) return;
      const n = this.add.image(x - 22 + Math.random() * 30, y - 52, 'note').setDisplaySize(20, 23).setDepth(2.6).setAlpha(0);
      this.tweens.add({ targets: n, y: n.y - 30, x: n.x + (Math.random() * 20 - 10), alpha: { from: 1, to: 0 }, duration: 2200, ease: 'Sine.Out', onComplete: () => n.destroy() });
    } });
  }

  // Between days: every station that can be upgraded shows a price tag. Tap one to buy it.
  buildUpgradeTags() {
    const tag = (id, x, y) => {
      const u = UPGRADES.find(q => q.id === id), lvl = Save.level(id);
      if (!u || lvl >= u.prices.length) return;
      const price = u.prices[lvl], afford = Save.coins >= price;
      const c = this.add.container(x, y).setDepth(12);
      const cap = addText(this, 0, -36, u.name, 19, THEME.ink, { fontStyle: '600', stroke: THEME.card, strokeThickness: 7 }).setOrigin(0.5);
      const b = addButton(this, 0, 4, 124, 46, '', { kind: afford ? 'go' : 'off', onClick: () => this.buyHere(u, price, x, y) });
      b.add(addCoin(this, -34, -1, 30));
      b.label.setText(String(price)).setX(14).setFontSize(25);
      if (!afford) b.enabled = false;
      c.add([cap, b]);
      if (afford && !CALM) this.tweens.add({ targets: c, y: y - 5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };
    if (this.nOvens < 3) tag('oven', OVENS[this.nOvens].x, OVENS[this.nOvens].y + 4);
    tag('ovenSpeed', OVENS[0].x, OVENS[0].y + 14);
    if (this.nMakers < 3) tag('dough', MAKERS[this.nMakers].x, MAKERS[this.nMakers].y + 14);
    tag('doughSpeed', MAKERS[0].x, MAKERS[0].y + 14);
    if (this.nTables < 3) tag('table', TABLES[this.nTables].x + 113, TABLES[this.nTables].y + 66);
    tag('topSpeed', TABLES[0].x + 113, TABLES[0].y + 66);
    tag('shoes', 586, 470);
    tag('tray', 814, 470);
    tag('chairs', 1188, 140);
    tag('lights', 264, 160);
    this.hint.setText('Tap a price tag to upgrade your kitchen!\nNew toppings and decor are in the Shop.').setPosition(700, 534).setAlign('center');
  }

  buyHere(u, price, x, y) {
    if (!Save.buy(u.id, price)) return;
    Sfx.coin(0); Sfx.coin(1); Sfx.yay();
    sparkleBurst(this, x, y, 18, [THEME.sun, THEME.red, THEME.mint, THEME.card], 120);
    this.time.delayedCall(450, () => this.scene.restart(this.restartData()));
  }

  // The picture of a pizza: its base (fresh dough fading to baked) with topping pictures on it.
  // Call it every frame a pizza should show; pictures not shown in a frame are cleared away.
  pizzaView(key, p, x, y, r, look, depth) {
    let v = this.pviews.get(key);
    const sig = p.size + ':' + p.tops.join(',');
    if (!v || v.sig !== sig) {
      if (v) v.c.destroy();
      const c = this.add.container(0, 0);
      const raw = this.add.image(0, 0, 'pizza-' + p.size + '-raw').setDisplaySize(160, 160);
      const baked = this.add.image(0, 0, 'pizza-' + p.size + '-baked').setDisplaySize(160, 160);
      c.add([raw, baked]);
      const tops = [];
      if (p.tops.length) {
        const [ox, oy] = SHAPE_CENTRE[p.size];
        const lay = topLayout(p.size, p.tops.length);
        lay.at.forEach(([dx, dy], i) => {
          const t = this.add.image((ox + dx) * 72, (oy + dy) * 72, 'top-' + p.tops[i % p.tops.length]).setDisplaySize(lay.px, lay.px).setRotation((i % 3 - 1) * 0.3);
          tops.push(t);
        });
        c.add(tops);
      }
      v = { c, raw, baked, tops, sig };
      this.pviews.set(key, v);
    }
    const L = look || { golden: 0, smoke: 0, burnt: false };
    v.baked.setAlpha(L.burnt ? 1 : L.golden);
    const tint = L.burnt ? 0x6b4a3a : L.smoke > 0 ? lerpColor(0xffffff, 0xb59a88, L.smoke) : 0xffffff;
    [v.raw, v.baked, ...v.tops].forEach(im => im.setTint(tint));
    v.c.setPosition(x, y).setScale(r / 72).setDepth(depth).setVisible(true);
    v.stamp = this.frameNo;
    return v;
  }

  // A small picture that's shown only while it's asked for each frame (smoke, the carrying peel...).
  fx(key, tex, x, y, depth) {
    let v = this.pviews.get(key);
    if (!v) { v = { c: this.add.image(0, 0, tex), sig: tex }; this.pviews.set(key, v); }
    if (v.sig !== tex) { v.c.setTexture(tex); v.sig = tex; }
    v.c.setPosition(x, y).setDepth(depth).setVisible(true);
    v.stamp = this.frameNo;
    return v.c;
  }

  // What a customer wants, shown in their order bubble, with their patience hearts underneath.
  orderView(c, x, y, hearts) {
    const key = 'order' + c.id;
    let v = this.pviews.get(key);
    if (!v) {
      const box = this.add.container(0, 0);
      const base = this.add.image(31, c.size === 2 ? -3 : c.size === 1 ? 1 : 0, 'pizza-' + c.size + '-baked').setDisplaySize(48, 48);
      box.add(base);
      c.tops.forEach((id, i) => box.add(this.add.image(76 + i * 36, 0, 'top-' + id).setDisplaySize(35, 35).setRotation(0.3)));
      const hs = [0, 1, 2, 3, 4].map(i => this.add.image(26 + i * 24, 46, 'heart-full').setDisplaySize(23, 21.5));
      box.add(hs);
      v = { c: box, sig: '', hs, n: 5 };
      this.pviews.set(key, v);
    }
    if (v.n !== hearts) { v.n = hearts; v.hs.forEach((h, i) => h.setTexture(i < hearts ? 'heart-full' : 'heart-empty')); }
    v.c.setPosition(x, y).setDepth(7.5).setVisible(true);
    v.stamp = this.frameNo;
  }

  buildTopBar() {
    const g = this.add.graphics().setDepth(8);
    const v = this.view;
    g.fillStyle(hex(THEME.card)).fillRect(v.x - 10, v.y - 10, v.w + 20, 82 - v.y);
    g.lineStyle(LINE, OLN).lineBetween(v.x - 10, 72, v.x + v.w + 10, 72);
    const up = this.mode === 'upgrade', dayName = this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN;
    addButton(this, 64, 34, 104, 46, up ? '‹ Days' : 'Menu', { size: 23, onClick: () => up ? goTo(this, 'Days') : this.showMenu() }).setDepth(11);
    let lx = 132;
    if (!up) {
      // a pause button, always in view
      const pb = addButton(this, 156, 34, 50, 46, '', { onClick: () => this.showMenu() }).setDepth(11);
      pb.add(addGlyph(this, 0, 0, 'pause', 30));
      lx = 198;
    }
    const label = up ? 'Get ready for ' + dayName : this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN + ' · ' + this.day.title;
    addText(this, lx, 35, label, 25, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5).setDepth(9);
    if (up) {
      addButton(this, 700, 34, 150, 46, 'Shop', { size: 23, kind: 'warm',
        onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: this.dayN, mode: 'upgrade' } }) }).setDepth(11);
      addButton(this, 910, 34, 240, 46, 'Start ' + dayName + ' ›', { size: 23, kind: 'go',
        onClick: () => goTo(this, 'Kitchen', { day: this.dayN }) }).setDepth(11);
    }
    // goal bar
    this.goalText = addText(this, 790, 35, '', 19, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    this.coinText = addText(this, 1214, 35, '0', 28, THEME.ink, { fontStyle: '600' }).setOrigin(1, 0.5).setDepth(10);
    this.coinIcon = addCoin(this, 1130, 36, 40).setDepth(9);
    this.streakText = addText(this, 1012, 35, '', 21, THEME.redDark, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    this.streakIcon = hiIcon(this, 986, 35, 'fire', 26).setDepth(10); this.streakIcon.wantVisible = false;
  }

  buildChef() {
    this.chef = { x: 700, y: 440, dir: 1, phase: 0, walking: false, say: null };
    this.chefC = this.add.container(this.chef.x, this.chef.y).setDepth(4);
    // Lion's picture, feet at the container's origin (the same size as his customers: one house body)
    const F = PIZZA_CAST.CHEF;
    this.lion = this.add.image(0, 0, 'chef-wait').setOrigin(0.5, (F.feet - F.top) / F.h).setDisplaySize(F.w * CHEF_SCALE, F.h * CHEF_SCALE);
    this.chefC.add(this.lion);
  }

  // ---------- customers ----------

  freeSpot() { return this.spots.findIndex(s => s === null); }

  spawnCustomer(critic) {
    const spot = this.freeSpot();
    if (spot < 0) return false;
    const present = this.customers.map(c => c.who.name);
    const pool = CUSTOMERS.filter(c => !present.includes(c.name));
    const who = Phaser.Utils.Array.GetRandom(pool.length ? pool : CUSTOMERS);
    const size = Phaser.Utils.Array.GetRandom(this.day.sizes);
    const nTops = Math.min(this.menu.length, Phaser.Math.Between(this.day.tops[0], this.day.tops[1]));
    const tops = Phaser.Utils.Array.Shuffle(this.menu.slice()).slice(0, nTops).sort((a, b) => TOPPING_ORDER.indexOf(a) - TOPPING_ORDER.indexOf(b));
    const c = {
      id: this.nextId++, who, spot, size, tops, critic: !!critic,
      state: 'walking', t: 0, waited: 0,
      patience: this.day.patience * this.patienceMul * (critic ? 0.65 : 1),
      mood: 'wait',
    };
    this.spots[spot] = c;
    const S = SPOTS[spot], B = PIZZA_CAST.BOX;
    c.img = this.add.image(0, CUST_FEET, '__WHITE').setVisible(false);
    c.box = this.add.container(-60, S.y, [c.img]).setDepth(3 + spot * 0.01);   // lower in the line = in front
    // their pictures (one per feeling) are drawn now, in whatever they're wearing from the closet
    const res = Math.min(2.5, PIZZA_ART.RES);
    CUST_MOODS.forEach(m => PIZZA_CAST.texture(this, this.custKey(c, m), PIZZA_CAST.svg(who.id, m, c.critic), B.w * CUST_SCALE * res, B.h * CUST_SCALE * res,
      () => { if (c.img.scene && m === c.mood) this.drawCustomer(c); }));
    this.drawCustomer(c);
    c.x = -60;
    this.customers.push(c);
    Sfx.bell();
    return true;
  }

  custKey(c, mood) { return 'cust-' + c.who.id + (c.critic ? '-critic-' : '-') + mood; }

  drawCustomer(c) {
    const key = this.custKey(c, c.mood), B = PIZZA_CAST.BOX;
    if (!this.textures.exists(key) || c.img.texture.key === key) return;
    c.img.setTexture(key).setOrigin(0.5, (B.feet - B.top) / B.h).setDisplaySize(B.w * CUST_SCALE, B.h * CUST_SCALE).setVisible(true);
  }

  hearts(c) { return Phaser.Math.Clamp(Math.ceil(5 * (1 - c.waited / c.patience)), 0, 5); }

  setMood(c, mood) { if (c.mood !== mood) { c.mood = mood; this.drawCustomer(c); } }

  customerLeaves(c, happy) {
    c.state = 'leaving';
    this.spots[c.spot] = null;
    this.setMood(c, happy ? (this.hearts(c) >= 4 ? 'wow' : 'happy') : 'grumpy');
    const line = happy ? Phaser.Utils.Array.GetRandom(THANKS_LINES) : Phaser.Utils.Array.GetRandom(HUFF_LINES);
    this.say(SPOTS[c.spot].x + 70, SPOTS[c.spot].y - 40, line, happy ? THEME.greenInk : THEME.redDark);
    c.t = -0.7;   // a moment to say thanks (or hmph) before walking out
    // a happy hop, or a cross little shake
    if (!CALM) {
      if (happy) this.tweens.add({ targets: c.img, y: CUST_FEET - 16, duration: 150, yoyo: true, repeat: 1, ease: 'Sine.Out' });
      else this.tweens.add({ targets: c.img, x: 5, duration: 60, yoyo: true, repeat: 4 });
    }
    // cancel any queued serving for this customer
    this.queue = this.queue.filter(a => !(a.type === 'serve' && a.c === c));
  }

  // ---------- tapping: turn a tap into a job for the chef ----------

  tap(x, y) {
    if (this.paused || this.ended) return;
    // 1. a badge: cancel that job and all after it
    const list = this.jobList();
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      if (Math.hypot(x - (b.bx2 || b.bx), y - b.by) < 22) { this.cancelFrom(i); return; }
    }
    const job = this.jobAt(x, y);
    if (!job) return;
    if (list.length >= 9) { Sfx.nope(); this.chefSays('Slow down, I\'ve only got two paws!'); return; }
    this.queue.push(job);
    Sfx.click();
  }

  jobAt(x, y) {
    const inR = (r, px = 0) => x >= r.x - r.w / 2 - px && x <= r.x + r.w / 2 + px && y >= r.y - r.h / 2 - px && y <= r.y + r.h / 2 + px;
    // customers
    for (const c of this.customers) {
      if (c.state !== 'waiting' && c.state !== 'thinking') continue;
      const S = SPOTS[c.spot];
      if (x > 26 && x < 352 && y > S.y - 52 && y < S.y + 72) return this.job('serve', { c }, 180, S.y - 16);
    }
    // ovens: a pizza inside, or the oven itself
    for (const o of this.ovens) {
      for (const p of o.pizzas) if (p.hit && inR(p.hit, 4)) return this.job('takeOut', { o, p }, p.hit.x, o.y - o.h / 2 - 4);
      if (inR(o, 6)) return this.job('oven', { o }, o.x, o.y - o.h / 2 - 4);
    }
    if (inR(TRASH, 8)) return this.job('trash', {}, TRASH.x, TRASH.y - TRASH.h / 2 - 14);
    // dough makers
    for (const m of this.makers) {
      for (const b of m.buttons) if (inR(b, 6)) return this.job('dough', { m, size: b.size }, b.x, b.y - 30);
      if (inR(m, 4)) return this.job('pickDough', { m }, m.x - 46, m.y - m.h / 2 - 4);
    }
    // tables: a topping bin, or the table itself
    for (const t of this.tables) {
      for (const b of t.bins) if (inR(b, 5)) return this.job('topping', { t, id: b.id }, b.x, b.y - b.h / 2 - 10);
      if (x >= t.x && x <= t.x + t.w && y >= t.y - 20 && y <= t.y + t.h) return this.job('table', { t }, t.x + 58, t.y - 6);
    }
    return null;
  }

  job(type, data, bx, by) { return Object.assign({ type, bx, by, phase: 'walk' }, data); }

  // Where the chef stands to do a job.
  standFor(a) {
    switch (a.type) {
      case 'serve': return { x: 380, y: Math.max(400, SPOTS[a.c.spot].y + 52) };
      case 'oven': case 'takeOut': return { x: a.o.x, y: 452 };
      case 'trash': return { x: TRASH.x, y: 452 };
      case 'dough': case 'pickDough': return { x: 1040, y: Phaser.Math.Clamp(a.m.y + 60, 370, 560) };
      case 'table': case 'topping': return { x: a.t.x + 112, y: 566 };
    }
    return { x: this.chef.x, y: this.chef.y };
  }

  jobList() { return (this.cur ? [this.cur] : []).concat(this.queue); }

  cancelFrom(i) {
    const list = this.jobList();
    if (this.cur && i === 0) { this.cur = null; this.queue = []; }
    else this.queue = this.queue.slice(0, i - (this.cur ? 1 : 0));
    Sfx.swish();
    void list;
  }

  clearQueue() { this.cur = null; this.queue = []; Sfx.swish(); }

  // ---------- doing the jobs ----------

  // Try to do a job once the chef is standing at it. Returns 'done', 'wait' or a reason it failed.
  attempt(a) {
    const H = this.hands, full = H.length >= this.capacity;
    switch (a.type) {
      case 'dough': {
        if (a.m.making || a.m.ready) return a.m.ready ? 'Take the dough first!' : 'wait';
        a.m.making = { size: a.size, t: 0, total: DOUGH_TIME[a.size] * this.doughSpeed };
        Sfx.squish();
        return 'done';
      }
      case 'pickDough': {
        if (!a.m.ready) return a.m.making ? 'wait' : 'Pick a size first!';
        if (full) return 'My paws are full!';
        H.push(a.m.ready); a.m.ready = null;
        Sfx.plop();
        return 'done';
      }
      case 'table': {
        const raw = H.find(p => p.cooked === 0);
        if (!a.t.pizza && raw) {
          a.t.pizza = raw; H.splice(H.indexOf(raw), 1);
          Sfx.plop(2);
          return 'done';
        }
        if (a.t.pizza && !full) { H.push(a.t.pizza); a.t.pizza = null; Sfx.plop(4); return 'done'; }
        if (a.t.pizza) return 'My paws are full!';
        return 'Bring some dough first!';
      }
      case 'topping': {
        const p = a.t.pizza;
        if (!p) return 'No pizza on this table!';
        if (!p.tops.includes(a.id)) {
          p.tops.push(a.id);
          p.tops.sort((x, y) => TOPPING_ORDER.indexOf(x) - TOPPING_ORDER.indexOf(y));
        }
        Sfx.sprinkle();
        return 'done';
      }
      case 'oven': {
        const used = a.o.pizzas.reduce((n, p) => n + p.size, 0);
        const raw = H.find(p => p.cooked === 0 && used + p.size <= 4);
        if (raw) {
          H.splice(H.indexOf(raw), 1);
          raw.inOven = true;
          a.o.pizzas.push(raw);
          Sfx.sizzle();
          return 'done';
        }
        if (H.some(p => p.cooked === 0)) return 'The oven is full!';
        if (!a.o.pizzas.length) return 'Nothing to bake!';
        if (full) return 'My paws are full!';
        const p = a.o.pizzas.slice().sort((x, y) => y.cooked - x.cooked)[0];
        if (p.cooked < this.bakeTime) return 'wait';
        this.takeOut(a.o, p);
        return 'done';
      }
      case 'takeOut': {
        if (!a.o.pizzas.includes(a.p)) return 'done';
        if (full) return 'My paws are full!';
        if (a.p.cooked < this.bakeTime) return 'wait';
        this.takeOut(a.o, a.p);
        return 'done';
      }
      case 'trash': {
        if (!H.length) return 'Nothing to throw away!';
        const burnt = H.find(p => bakeLook(p, this.bakeTime).burnt);
        H.splice(H.indexOf(burnt || H[0]), 1);
        Sfx.swish();
        return 'done';
      }
      case 'serve': {
        const c = a.c;
        if (c.state === 'leaving') return 'done';
        if (c.state !== 'waiting') return 'wait';
        if (!H.length) return 'My paws are empty!';
        const match = H.find(p => this.matches(p, c) && p.cooked >= this.bakeTime && !bakeLook(p, this.bakeTime).burnt);
        if (!match) {
          const p = H.find(q => this.matches(q, c)) || H[0];
          const L = bakeLook(p, this.bakeTime);
          this.customerSays(c, L.burnt ? 'Eww, burnt!' : p.cooked < this.bakeTime ? 'It\'s not baked!' : 'That\'s not my order!');
          return 'refused';
        }
        H.splice(H.indexOf(match), 1);
        this.servePizza(c, match);
        return 'done';
      }
    }
    return 'done';
  }

  takeOut(o, p) {
    o.pizzas.splice(o.pizzas.indexOf(p), 1);
    p.inOven = false;
    this.hands.push(p);
    Sfx.plop(3);
  }

  matches(p, c) {
    return p.size === c.size && p.tops.length === c.tops.length && c.tops.every(t => p.tops.includes(t));
  }

  servePizza(c, p) {
    const hearts = this.hearts(c);
    const price = SIZE_PRICE[c.size] + c.tops.length;
    let tip = Math.round(price * (hearts / 5) * this.tipMul * (c.critic ? 2 : 1));
    if (hearts >= 3) this.streak++; else this.streak = 0;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    const bonus = this.streak >= 3 ? Math.min(8, 2 * (this.streak - 2)) : 0;
    const total = price + tip + bonus;
    this.earned += total;
    this.served++;
    const S = SPOTS[c.spot];
    this.say(S.x + 150, S.y - 10, '+' + total + (tip ? '  (' + tip + ' tip)' : ''), THEME.coinDark, 26);
    if (this.streak === 3) { this.say(640, 330, 'Hot streak!', THEME.red, 40); Sfx.yay(); }
    Sfx.coin(0); Sfx.coin(1);
    if (tip > 0) this.tipInJar(S.x + 40, S.y + 30, tip);
    this.customerLeaves(c, true);
    void p;
  }

  // A tip hops into the jar on the counter, and the jar fills up through the day (just for show).
  tipInJar(x, y, tip) {
    this.tips += tip;
    const level = this.tips >= 40 ? 3 : this.tips >= 16 ? 2 : 1;
    const land = () => {
      this.jar.setTexture('jar-' + level);
      if (!CALM) this.tweens.add({ targets: this.jar, scaleY: this.jar.scaleY * 0.9, duration: 80, yoyo: true });
    };
    if (CALM) return land();
    const coin = addCoin(this, x, y, 30).setDepth(12);
    this.tweens.add({ targets: coin, x: this.jar.x, duration: 420, ease: 'Sine.InOut' });
    this.tweens.add({ targets: coin, y: this.jar.y - 78, duration: 240, ease: 'Sine.Out', onComplete: () =>
      this.tweens.add({ targets: coin, y: this.jar.y - 50, duration: 180, ease: 'Sine.In', onComplete: () => { coin.destroy(); land(); } }) });
  }

  // ---------- speech and little popups ----------

  say(x, y, str, color, size = 24) {
    const t = addText(this, x, y, str, size, color || THEME.ink, { fontStyle: '600', stroke: THEME.card, strokeThickness: 7 }).setOrigin(0.5).setDepth(12);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, delay: 700, duration: 700, onComplete: () => t.destroy() });
  }

  chefSays(str) {
    if (this.chef.say) this.chef.say.destroy();
    const t = this.chef.say = addSpeech(this, this.chef.x, this.chef.y - CHEF_TALL - 28, str, 20).setDepth(12);
    this.time.delayedCall(1300, () => { if (t.active) t.destroy(); if (this.chef.say === t) this.chef.say = null; });
  }

  customerSays(c, str) {
    const S = SPOTS[c.spot];
    this.say(S.x + 120, S.y - 60, str, THEME.redDark, 22);
    Sfx.meh();
  }

  // ---------- the day ----------

  showDayIntro() {
    const d = this.day;
    const o = this.overlay(640, 360);
    o.add(addChef(this, 430, 500, 0.92, 'wait'));
    o.add(addText(this, 716, 232, this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN, 52, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 716, 286, d.title, 30, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 716, 346, d.tip, 21, THEME.inkSoft, { align: 'center', wordWrap: { width: 380 } }).setOrigin(0.5));
    const gt = addText(this, 730, 404, 'Goal: ' + d.goal, 24, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
    o.add(gt); o.add(addCoin(this, gt.x - gt.width / 2 - 24, 404, 34));
    o.add(addButton(this, 716, 472, 300, 68, 'Open the doors!', {
      size: 30, kind: 'go',
      onClick: () => { o.destroy(); this.paused = false; },
    }));
  }

  showMenu() {
    if (this.ended || this.paused) return;
    this.paused = true;
    Sfx.click();
    const o = this.menuO = this.overlay(420, 420);
    o.add(addText(this, 640, 200, 'Paused', 44, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addButton(this, 640, 276, 280, 62, 'Keep cooking', { size: 26, kind: 'go', onClick: () => this.resume() }));
    o.add(addButton(this, 640, 354, 280, 62, 'Restart day', { size: 26, onClick: () => goTo(this, 'Kitchen', { day: this.dayN }) }));
    o.add(addButton(this, 640, 432, 280, 62, 'Quit to days', { size: 26, onClick: () => goTo(this, 'Days') }));
    o.add(addMuteButton(this, 604, 510).setDepth(0));
    o.add(addMusicButton(this, 676, 510).setDepth(0));
  }

  resume() {
    if (this.menuO) { this.menuO.destroy(); this.menuO = null; }
    this.paused = false;
  }

  overlay(w, h) {
    const c = this.add.container(0, 0).setDepth(20);
    const g = this.add.graphics();
    const v = this.view;
    g.fillStyle(OLN, 0.4).fillRect(v.x - 10, v.y - 10, v.w + 20, v.h + 20);
    drawCard(g, 640 - w / 2, 360 - h / 2, w, h, { r: 28, edge: '#cdbb98' });
    const blocker = this.add.zone(640, 360, v.w + 40, v.h + 40).setInteractive();
    blocker.on('pointerdown', (p, lx, ly, ev) => ev.stopPropagation());
    c.add([g, blocker]);
    return c;
  }

  endDay() {
    Music.setFast(false);
    this.ended = true;
    this.cur = null; this.queue = [];
    const d = this.day;
    const stars = this.earned >= d.goal ? 3 : this.earned >= d.goal * 0.6 ? 2 : 1;
    Save.addCoins(this.earned);
    Save.finishDay(this.dayN, stars, this.earned);
    const o = this.overlay(720, 470);
    const chef = addChef(this, 420, 548, 1.0, stars >= 2 ? 'happy' : 'wait', stars === 3 ? [4, ['pepperoni', 'basil', 'mushroom']] : null);
    o.add(chef);
    const X = 752;
    o.add(addText(this, X, 176, stars === 3 ? 'Great job, Chef Lion!' : stars === 2 ? 'Nice work!' : 'Phew, what a day!', 40, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    for (let i = 0; i < 3; i++) {
      const sz = i === 1 ? 70 : 62, st = addStar(this, X - 68 + i * 68, 244, sz, i < stars);
      o.add(st);
      if (i < stars && !CALM) { st.setDisplaySize(1, 1); this.tweens.add({ targets: st, displayWidth: sz, displayHeight: sz, delay: 250 + i * 220, duration: 320, ease: 'Back.Out' }); }
    }
    const lines = [
      'Customers served: ' + this.served + (this.lost ? '   ·   left hungry: ' + this.lost : ''),
      'Coins earned: ' + this.earned + '   (goal ' + d.goal + ')',
      'Best hot streak: ' + this.bestStreak,
    ];
    o.add(addText(this, X, 334, lines.join('\n'), 23, THEME.ink, { align: 'center', lineSpacing: 8 }).setOrigin(0.5));
    const nextN = this.dayN === 10 ? 11 : this.dayN === 11 ? 11 : this.dayN + 1;
    o.add(addButton(this, X, 438, 300, 64, this.dayN >= 10 ? 'Play Free Play' : 'Next day ›', {
      size: 28, kind: 'go', onClick: () => goTo(this, 'Kitchen', { day: nextN, mode: 'upgrade' }),
    }));
    o.add(addButton(this, X - 80, 520, 148, 54, 'Shop', { size: 24, kind: 'warm', onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: nextN, mode: 'upgrade' } }) }));
    o.add(addButton(this, X + 80, 520, 148, 54, 'All days', { size: 24, onClick: () => goTo(this, 'Days') }));
    if (stars === 3) { Sfx.win(); confetti(this, [THEME.red, THEME.sun, THEME.mint, THEME.card, THEME.sky]); } else Sfx.yay();
    if (stars >= 2 && !CALM) this.tweens.add({ targets: chef, y: chef.y - 14, duration: 320, yoyo: true, repeat: -1, repeatDelay: 500, ease: 'Sine.Out' });
  }

  // ---------- every frame ----------

  update(time, deltaMs) {
    // the kitchen waits while a phone is held upright (the "turn sideways" screen is showing)
    if (UPRIGHT.matches) return;
    if (this.paused || this.ended) { this.drawDynamic(); return; }
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.clock += dt;
    const d = this.day;
    // the music picks up a little during the rush-hour crowd and the last 15 seconds before closing
    Music.setFast((d.rush && this.clock > d.dur * 0.4 && this.clock < d.dur * 0.6) || (this.clock > d.dur - 15 && this.clock < d.dur));

    // new customers
    if (!this.doorClosed) {
      if (this.clock >= d.dur) {
        this.doorClosed = true;
        this.signImg.setTexture('sign-closed'); this.doorSign.setText('CLOSED').setColor(THEME.card).setFontSize(14);
        Sfx.bell();
      } else if (this.clock >= this.nextSpawn) {
        const critic = !this.criticDone && this.clock > d.dur * 0.35;
        if (this.spawnCustomer(critic)) {
          if (critic) this.criticDone = true;
          const rushing = d.rush && this.clock > d.dur * 0.4 && this.clock < d.dur * 0.6;
          this.nextSpawn = this.clock + rand(d.every[0], d.every[1]) * (rushing ? 0.5 : 1);
        } else this.nextSpawn = this.clock + 1;
      }
    } else if (!this.customers.length) {
      this.endDay();
      return;
    }

    // customers thinking and waiting
    for (const c of this.customers.slice()) {
      if (c.state === 'walking') {
        c.x = Math.min(SPOTS[c.spot].x, c.x + 240 * dt);
        c.box.x = c.x;
        c.img.setAngle(CALM ? 0 : Math.sin(this.clock * 13 + c.id) * 5);
        if (c.x >= SPOTS[c.spot].x) { c.state = 'thinking'; c.t = 0; c.img.setAngle(0); }
      } else if (c.state === 'leaving') {
        c.t += dt;
        if (c.t > 0) { c.x -= 300 * dt; c.box.x = c.x; c.img.setAngle(CALM ? 0 : Math.sin(this.clock * 13 + c.id) * 5); }
        if (c.x < -150) {
          c.box.destroy(); this.customers = this.customers.filter(o => o !== c);
          CUST_MOODS.forEach(m => { const k = this.custKey(c, m); if (this.textures.exists(k) && !this.customers.some(o => this.custKey(o, m) === k)) this.textures.remove(k); });
        }
      } else if (c.state === 'thinking') { c.t += dt; if (c.t >= THINK_TIME) c.state = 'waiting'; }
      else if (c.state === 'waiting') {
        c.waited += dt;
        const h = this.hearts(c);
        this.setMood(c, h >= 3 ? 'wait' : h >= 2 ? 'meh' : 'grumpy');
        if (c.waited >= c.patience) { this.lost++; this.streak = 0; Sfx.huff(); this.customerLeaves(c, false); }
      }
    }

    // dough makers
    for (const m of this.makers) {
      if (m.making) {
        m.making.t += dt;
        if (m.making.t >= m.making.total) {
          m.ready = { id: this.nextId++, size: m.making.size, tops: [], cooked: 0 };
          m.making = null;
          Sfx.plop(5);
        }
      }
    }

    // ovens
    for (const o of this.ovens) {
      let worst = -1;
      for (const p of o.pizzas) {
        const before = p.cooked;
        p.cooked += dt;
        if (before < this.bakeTime && p.cooked >= this.bakeTime) Sfx.ding();
        const L = bakeLook(p, this.bakeTime);
        if (L.smoke > 0 && !L.burnt) worst = Math.max(worst, L.smoke);
      }
      if (worst >= 0) {
        o.beepT -= dt;
        if (o.beepT <= 0) { Sfx.beep(worst > 0.5); o.beepT = 0.55 - worst * 0.35; }
      }
    }

    this.updateChef(dt);
    this.updateHint();
    this.drawDynamic();
  }

  updateChef(dt) {
    const ch = this.chef;
    if (!this.cur && this.queue.length) this.cur = this.queue.shift();
    const a = this.cur;
    ch.walking = false;
    if (a) {
      if (a.phase === 'walk') {
        const s = this.standFor(a);
        const dx = s.x - ch.x, dy = s.y - ch.y, dist = Math.hypot(dx, dy);
        const step = this.walkSpeed * dt;
        if (dist <= step) { ch.x = s.x; ch.y = s.y; a.phase = 'do'; }
        else {
          ch.x += dx / dist * step; ch.y += dy / dist * step;
          if (Math.abs(dx) > 4) ch.dir = dx > 0 ? 1 : -1;
          ch.walking = true;
          const before = ch.phase;
          ch.phase += dt * 14;
          if (Math.floor(before / Math.PI) !== Math.floor(ch.phase / Math.PI)) Sfx.step();
        }
      }
      if (a.phase === 'work') {
        a.left -= dt;
        if (a.left <= 0) { a.worked = true; a.phase = 'do'; }
      }
      if (a.phase === 'do' && a.type === 'topping' && !a.worked) {
        // sprinkling takes a moment (only if there's something to sprinkle on)
        const p = a.t.pizza;
        if (p && p.cooked === 0 && !p.tops.includes(a.id) && this.topTime > 0) { a.phase = 'work'; a.left = a.total = this.topTime; Sfx.sprinkle(); }
        else a.worked = true;
      }
      if (a.phase === 'do') {
        const r = this.attempt(a);
        if (r === 'wait') { a.waiting = true; }
        else {
          if (r !== 'done' && r !== 'refused') { this.chefSays(r); Sfx.nope(); }
          a.phase = 'pause'; a.pt = 0.22; a.waiting = false;
        }
      } else if (a.phase === 'pause') {
        a.pt -= dt;
        if (a.pt <= 0) this.cur = null;
      }
    }
    this.chefC.setPosition(ch.x, ch.y).setScale(ch.dir, 1);
    this.chefC.setDepth(ch.y > 566 ? 6 : 4);
    // Lion waddles as he walks (a hop and a tilt on each step) and bobs while he sprinkles
    this.lion.y = ch.walking ? -Math.abs(Math.sin(ch.phase)) * 6 : a && a.phase === 'work' ? -Math.abs(Math.sin(this.clock * 18)) * 3 : 0;
    this.lion.setAngle(ch.walking && !CALM ? Math.sin(ch.phase) * 4 : 0);
    if (ch.say && ch.say.active) ch.say.setPosition(ch.x, ch.y - CHEF_TALL - 28);
  }

  updateHint() {
    if (this.dayN > 2) return;
    let h = '';
    const waiting = this.customers.some(c => c.state === 'waiting');
    const H = this.hands;
    const anyOven = this.ovens.some(o => o.pizzas.length);
    const doneOven = this.ovens.some(o => o.pizzas.some(p => p.cooked >= this.bakeTime));
    const table = this.tables[0].pizza;
    if (H.some(p => p.cooked >= this.bakeTime)) h = 'Tap the customer to serve their pizza!';
    else if (doneOven) h = 'Ding! Tap the pizza in the oven to take it out.';
    else if (H.some(p => p.cooked === 0 && p.tops.length)) h = 'Now tap the oven to bake it.';
    else if (H.some(p => p.cooked === 0)) h = 'Tap a table to put the dough down.';
    else if (table && !table.tops.length) h = 'Tap the toppings the customer asked for.';
    else if (table) h = 'Tap the pizza to pick it up, then tap the oven.';
    else if (this.makers.some(m => m.ready)) h = 'Tap the fresh dough to pick it up.';
    else if (anyOven) h = 'Baking… you can start the next pizza meanwhile!';
    else if (waiting && !this.makers.some(m => m.making)) h = 'Tap the size they want on the dough maker (¼, ½ or whole).';
    if (this.hint.text !== h) this.hint.setText(h);
  }

  drawDynamic() {
    const g = this.dynBack, f = this.dynFront, u = this.ui;
    g.clear(); f.clear(); u.clear();
    const bt = this.bakeTime, CR = 0xfffaf3;
    this.frameNo++;
    // a round timer: cream face, a pie that fills, the brown rim
    const dial = (gr, x, y, r, k, col) => {
      gr.fillStyle(CR).fillCircle(x, y, r);
      if (k > 0) { gr.fillStyle(col).beginPath(); gr.slice(x, y, r - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false); gr.fillPath(); }
      gr.lineStyle(3.5, OLN).strokeCircle(x, y, r);
    };

    // ovens: the window lights up while baking, with pizzas side by side (an oven holds four quarters)
    for (const o of this.ovens) {
      const w = ovenWindow(o), unit = w.w / 4;
      const looks = o.pizzas.map(p => bakeLook(p, bt));
      const any = o.pizzas.length > 0;
      const hot = looks.some(L => L.smoke > 0 && !L.burnt), allBurnt = any && looks.every(L => L.burnt);
      g.fillStyle(!any ? 0xc7a488 : allBurnt ? 0x94705c : hot ? 0xf58d5e : 0xffbe55).fillRoundedRect(w.x, w.y, w.w, w.h, 10);
      // the baking stone: four places, the taken ones filled in
      const used = o.pizzas.reduce((n, p) => n + p.size, 0), cw = (w.w - 20) / 4;
      for (let k = 0; k < 4; k++) g.fillStyle(k < used ? 0xfffaf3 : 0x7a4e32, k < used ? 1 : 0.28).fillRoundedRect(w.x + 10 + k * cw + 2, w.y + w.h - 10, cw - 4, 4.5, 2.2);
      g.lineStyle(3.5, OLN).strokeRoundedRect(w.x, w.y, w.w, w.h, 10);
      let ux = 0;
      o.pizzas.forEach((p, i) => {
        const cx = w.x + (ux + p.size / 2) * unit, cy = w.y + w.h / 2 - 5;
        const r = p.size === 1 ? 27 : 29;
        const L = looks[i];
        this.pizzaView(p, p, cx + (p.size === 1 ? -1 : 0), cy + (p.size === 2 ? 2 : 0), r, L, 2.5);
        p.hit = { x: cx, y: cy, w: unit * p.size, h: w.h };
        // its timer in the display above: filling while it bakes, a green tick when ready, a red bang when burning
        const dx = cx, dy = o.y - 43;
        if (L.burnt) {
          g.fillStyle(0x94705c).fillCircle(dx, dy, 10); g.lineStyle(3.5, OLN).strokeCircle(dx, dy, 10);
          g.lineStyle(3.5, CR).lineBetween(dx - 4, dy - 4, dx + 4, dy + 4).lineBetween(dx + 4, dy - 4, dx - 4, dy + 4);
        } else if (L.smoke > 0) {
          const on = Math.floor(this.clock * 6) % 2 === 0, rr = on ? 11.5 : 10;
          g.fillStyle(on ? 0xe5534b : CR).fillCircle(dx, dy, rr); g.lineStyle(3.5, OLN).strokeCircle(dx, dy, rr);
          g.lineStyle(3.6, on ? CR : 0xe5534b).lineBetween(dx, dy - 5.5, dx, dy + 1); g.fillStyle(on ? CR : 0xe5534b).fillCircle(dx, dy + 5.5, 1.9);
        } else if (L.done) {
          const rr = 10.5 + Math.abs(Math.sin(this.clock * 5)) * 1.8;
          g.fillStyle(0x9bd583).fillCircle(dx, dy, rr); g.lineStyle(3.5, OLN).strokeCircle(dx, dy, rr);
          g.lineStyle(3.6, CR).beginPath(); g.moveTo(dx - 5, dy + 0.5); g.lineTo(dx - 1.5, dy + 4); g.lineTo(dx + 5, dy - 4); g.strokePath();
        } else dial(g, dx, dy, 10, p.cooked / bt, 0xeeb23c);
        if (L.smoke > 0 || L.burnt) {
          const n = L.burnt ? 3 : 2;
          for (let k = 0; k < n; k++) {
            const t = (this.clock * 0.7 + k / n) % 1;
            this.fx('smk' + p.id + '-' + k, L.burnt ? 'smoke-dark' : 'smoke', cx + (k - (n - 1) / 2) * 17, o.y - 52 - t * 22, 7.2).setDisplaySize(19, 40).setAlpha(Math.min(1, (1 - t) * 1.6));
          }
        }
        ux += p.size;
      });
    }

    // dough makers: the timer and the ready base
    for (const m of this.makers) {
      if (m.making) {
        const wob = Math.sin(this.clock * 12) * 2.5;
        g.fillStyle(0xf8e8c8).fillEllipse(m.x - 6, m.y + 6, 40 + wob * 2, 36 - wob * 2);
        g.lineStyle(3.5, OLN).strokeEllipse(m.x - 6, m.y + 6, 40 + wob * 2, 36 - wob * 2);
        dial(g, m.x + 52, m.y - 26, 12.5, m.making.t / m.making.total, 0x7cc46a);
      }
      if (m.ready) this.pizzaView(m.ready, m.ready, m.x - 6 + (m.ready.size === 1 ? -2 : 0), m.y + 6, 27, bakeLook(m.ready, bt), 2.5);
    }

    // tables
    for (const t of this.tables) {
      if (t.pizza) this.pizzaView(t.pizza, t.pizza, t.x + 58, t.y + 54, 36, bakeLook(t.pizza, bt), 5.5);
    }

    // what the chef is carrying: each pizza on a wooden peel, held in both paws (a second one stacks on top)
    const ch = this.chef, hy = ch.y - 44 * CHEF_SCALE + this.lion.y, dep = this.chefC.depth;
    this.hands.forEach((p, i) => {
      this.fx('peel' + i, 'peel', ch.x, hy - i * 20, dep + 0.4 + i * 0.02).setDisplaySize(72, 72);
      this.pizzaView(p, p, ch.x + (p.size === 1 ? -2 : 0), hy - i * 20 - (p.size === 2 ? 3 : 0), 26, bakeLook(p, bt), dep + 0.41 + i * 0.02);
    });
    if (this.hands.length) this.fx('paws', 'chef-paws', ch.x, hy, dep + 0.5).setDisplaySize(120 * CHEF_SCALE * 1.06, 40 * CHEF_SCALE * 1.06);

    // customers' order bubbles and hearts
    for (const c of this.customers) {
      if (c.state === 'walking' || c.state === 'leaving') continue;
      const S = SPOTS[c.spot];
      const bx = 172, by = S.y - 18, bw = 176, bh = 62;
      const h = this.hearts(c), urgent = c.state === 'waiting' && h <= 1 && Math.floor(this.clock * 3) % 2 === 0;
      const edge = urgent ? 0xe5534b : c.critic ? 0xeeb23c : OLN, lw = c.critic || urgent ? 4.5 : 3.5;
      f.fillStyle(CR).fillRoundedRect(bx, by, bw, bh, 18);
      f.lineStyle(lw, edge).strokeRoundedRect(bx, by, bw, bh, 18);
      f.fillStyle(CR).fillTriangle(bx + 3, by + 22, bx - 13, by + 32, bx + 3, by + 42);
      f.lineStyle(lw, edge).lineBetween(bx, by + 22, bx - 13, by + 32).lineBetween(bx - 13, by + 32, bx, by + 42);
      if (c.state === 'thinking') {
        for (let i = 0; i < 3; i++) f.fillStyle(OLN, (Math.floor(this.clock * 4) % 3) === i ? 1 : 0.3).fillCircle(bx + 68 + i * 24, by + bh / 2, 6.5);
        continue;
      }
      this.orderView(c, bx, by + bh / 2, h);
    }

    // a ring showing how far along the sprinkling is
    const a = this.cur;
    if (a && a.phase === 'work' && a.t) dial(u, a.t.x + 58, a.t.y + 4, 15, 1 - a.left / a.total, 0x9bd583);

    // the chef's job list: numbered badges
    const list = this.jobList();
    const seen = {};
    list.forEach((a, i) => {
      const key = Math.round(a.bx) + ',' + Math.round(a.by);
      const k = seen[key] = (seen[key] || 0) + 1;
      const x = a.bx + (k - 1) * 20, y = a.by;
      u.fillStyle(a.waiting ? 0xeeb23c : 0x6fa8dc).fillCircle(x, y, 15);
      u.lineStyle(3.5, OLN).strokeCircle(x, y, 15);
      let t = this.badgeTexts[i];
      if (!t) t = this.badgeTexts[i] = addText(this, 0, 0, '', 19, '#fffaf3', { fontStyle: '600', stroke: '#7a4e32', strokeThickness: 3 }).setOrigin(0.5).setDepth(10);
      t.setText(String(i + 1)).setPosition(x, y - 1).setVisible(true);
      a.bx2 = x;
    });
    for (let i = list.length; i < this.badgeTexts.length; i++) this.badgeTexts[i].setVisible(false);
    this.clearBtn.setVisible(list.length > 1 && !this.ended);

    // top bar: clock, goal bar, coins, streak (between days: just your coins)
    if (this.mode === 'upgrade') { this.coinText.setText(String(Save.coins)); this.goalText.setText(''); }
    else {
      const d = this.day, k = Phaser.Math.Clamp(this.clock / d.dur, 0, 1);
      dial(u, 612, 35, 21, k, this.doorClosed ? 0xe5534b : 0xffd166);
      u.fillStyle(OLN).fillCircle(612, 35, 2.6);
      const gx = 660, gw = 260, gk = Phaser.Math.Clamp(this.earned / d.goal, 0, 1);
      u.fillStyle(CR).fillRoundedRect(gx, 20, gw, 30, 15);
      if (gk > 0) u.fillStyle(gk >= 1 ? 0x9bd583 : 0xffd166).fillRoundedRect(gx, 20, Math.max(30, gw * gk), 30, 15);
      u.lineStyle(3.5, OLN).strokeRoundedRect(gx, 20, gw, 30, 15);
      this.goalText.setText('Goal ' + this.earned + ' / ' + d.goal);
      this.coinText.setText(String(this.earned));
      this.streakText.setText(this.streak >= 3 ? 'x' + this.streak : '');
      this.streakIcon.wantVisible = this.streak >= 3;
      if (this.streakIcon.texture.key !== '__WHITE') { this.streakIcon.setVisible(this.streak >= 3); this.streakIcon.x = this.streakText.x - this.streakText.width / 2 - 16; }
    }

    // clear away pictures that weren't shown this frame (eaten, trashed, or left with a customer)
    for (const [key, v] of this.pviews) if (v.stamp !== this.frameNo) { v.c.destroy(); this.pviews.delete(key); }
  }
}
