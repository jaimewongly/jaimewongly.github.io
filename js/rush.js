// The busy kitchen: customers line up, Chef Lion runs between the dough makers,
// topping tables and ovens, and you tap to give him a list of jobs.
// Everything is drawn in the arcade's house style: the kitchen from js/pizza-art.js,
// Lion and his customers (the arcade's cast) from js/pizza-cast.js.

const STAGE_W = 1280, STAGE_H = 720;

// Where everything lives on the 1280 x 720 stage (a phone held sideways shows it at about half
// size, so things to tap are made as big as the room allows).
const SPOTS = [362, 477, 592, 707].map(y => ({ x: 88, y }));           // where each customer in the line stands (their feet)
const DOOR = { x: 62, y: 240 };                                        // where they come in
const BUBBLE = { x: 170, w: 180, h: 92 };                              // their order bubbles
const COUNTER_X = 356, SIDE_X = 1036;                                  // the counter's left end, and where it turns down the side
const LANE_Y = 438;                                                    // the runner the chef walks along
const OVENS = [506, 708, 910].map(x => ({ x, y: 173, w: 196, h: 142 }));
// dough stations on the side counter: the first two beside the runner, the third up in the corner
const MAKERS = [290, 446, 134].map(y => ({ x: 1160, y, w: 236, h: 76 }));
const TABLES = [360, 584, 808].map(x => ({ x, y: 452, w: 220, h: 264 }));
const TRASH = { x: 1004, y: 356, w: 64, h: 92 };

const BAKE_TIMES = [8, 6, 4.5];      // by Hotter Ovens level
const SMOKE_AFTER = 5;               // seconds after done: starts smoking
const BURN_AFTER = 9;                // seconds after done: burnt
const DOUGH_SPEED = [1, 0.7, 0.5];   // by Speedy Dough level
const WALK_SPEED = [300, 390, 480];  // by Chef Shoes level (stage px per second)
const TOP_TIME = [0.9, 0.6, 0.3];    // seconds to put on one topping, by Speedy Toppings level
const THINK_TIME = 1.3;
const CHEF_SCALE = 0.7, CUST_SCALE = 0.6;   // stage pixels per drawing unit: the cast are all one house-body size
const CHEF_TALL = 178;             // the chef's feet to the top of his hat, on the stage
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

function ovenWindow(o) { return { x: o.x - 76, y: o.y - 15, w: 152, h: 60 }; }

// Break a line of words in two near the middle, so a short last word is never left on its own.
function balanced(str, max) {
  if (str.length <= max) return str;
  let best = -1;
  for (let i = 0; i < str.length; i++) if (str[i] === ' ' && (best < 0 || Math.abs(i - str.length / 2) < Math.abs(best - str.length / 2))) best = i;
  return best < 0 ? str : str.slice(0, best) + '\n' + str.slice(best + 1);
}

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
    this.hint = this.chip(696, 284, 20);   // the how-to line for the first days, pinned to the counter front

    this.clearBtn = addButton(this, 520, 34, 156, 46, 'Clear list', { size: 20, onClick: () => this.clearQueue() }).setDepth(11).setVisible(false);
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
    const v = this.view, g = this.add.graphics().setDepth(0), A = PIZZA_ART.C, up = this.mode === 'upgrade';
    const x0 = v.x - 10, ww = v.w + 20, x1 = x0 + ww, bottom = v.y + v.h + 10;
    // Flat bands, edge to edge (so wide phones have no gaps). The wall, with a tiled wainscot under a rail:
    g.fillStyle(hex(A.wall)).fillRect(x0, v.y - 10, ww, 250 - v.y);
    g.fillStyle(hex(A.wallBand)).fillRect(x0, 156, ww, 84);
    g.lineStyle(3, hex(A.tileLine)).lineBetween(x0, 198, x1, 198);
    for (let r = 0; r < 2; r++) for (let x = Math.floor(x0 / 92) * 92 + (r ? 46 : 0); x < x1; x += 92) g.lineBetween(x, 159 + r * 41, x, 197 + r * 42);
    g.fillStyle(hex(A.woodLight)).fillRect(x0, 146, ww, 11);
    g.lineStyle(3, OLN).lineBetween(x0, 146, x1, 146).lineBetween(x0, 157, x1, 157);
    // the floor: big quiet tiles
    g.fillStyle(hex(A.floor)).fillRect(x0, 240, ww, bottom - 240);
    g.lineStyle(3, hex(A.floorLine));
    for (let y = 360; y < bottom; y += 120) g.lineBetween(x0, y, x1, y);
    for (let x = Math.floor(x0 / 120) * 120 + 60; x < x1; x += 120) g.lineBetween(x, 243, x, bottom);
    // the counter: along the back wall for the ovens, then round the corner and down the right side for the dough
    g.fillStyle(hex(A.woodLight)).fillRect(COUNTER_X, 240, x1 - COUNTER_X, 24);
    g.fillStyle(hex(A.wood)).fillRect(COUNTER_X, 264, SIDE_X - COUNTER_X, 40);
    g.fillStyle(hex(A.woodLight)).fillRect(SIDE_X, 264, x1 - SIDE_X, bottom - 264);
    g.fillStyle(hex(A.wood)).fillRect(SIDE_X, 304, 13, bottom - 304);
    g.lineStyle(3, hex(A.woodDark)).lineBetween(COUNTER_X, 264, SIDE_X, 264).lineBetween(SIDE_X + 13, 304, SIDE_X + 13, bottom);
    g.lineStyle(LINE, OLN).lineBetween(x0, 240, x1, 240).lineBetween(COUNTER_X, 304, SIDE_X, 304)
      .lineBetween(COUNTER_X, 240, COUNTER_X, 304).lineBetween(SIDE_X, 304, SIDE_X, bottom);

    // the shop front: the door the customers come through, the sign, the menu and the mat they queue on
    this.add.image(DOOR.x, 240, 'door').setOrigin(0.5, 1).setDisplaySize(110, 160).setDepth(1);
    this.signImg = this.add.image(151, 128, 'sign-open').setDisplaySize(70, 42).setDepth(1);
    this.doorSign = addText(this, 151, 133, 'OPEN', 16, THEME.greenInk, { fontStyle: '600' }).setOrigin(0.5).setDepth(1);
    this.add.image(268, 170, 'board').setDisplaySize(160, 118).setDepth(1);
    this.add.image(4, 260, 'rug').setOrigin(0, 0).setDisplaySize(346, 458).setDepth(0.5);
    // the runner Lion walks along, and the bin at the end of it
    this.add.image(700, 384, 'runner').setDisplaySize(612, 128).setDepth(0.5);
    this.add.image(TRASH.x, TRASH.y, 'trash').setDisplaySize(64, 92).setDepth(1);
    // the tip jar on the end of the counter: it fills up as the day's tips come in
    this.tips = 0;
    this.jar = this.add.image(382, 261, 'jar-0').setOrigin(0.5, 1).setDisplaySize(44, 58).setDepth(2.4);

    if (Save.has('lights')) this.drawFairyLights();
    // the far end of the side counter: pizza boxes, sauce and basil, or the Cozy Radio
    if (Save.has('chairs') || !up) this.add.image(1160, 644, Save.has('chairs') ? 'pantry-radio' : 'pantry').setDisplaySize(236, 150).setDepth(1);
    if (Save.has('chairs')) this.drawRadio();

    // A place that isn't bought yet: a dashed slot (with a green "+" between days).
    const slot = (key, x, y, w, h, oy, depth) => {
      this.add.image(x, y, key).setOrigin(0.5, oy).setDisplaySize(w, h).setDepth(depth).setAlpha(up ? 1 : 0.7);
      if (up) this.add.image(x + w / 2 - 20, y - h * oy + 20, 'plus').setDisplaySize(40, 40).setDepth(depth + 0.1);
    };
    // ovens (flames show in the firebox as they get hotter)
    const ovenLook = 'oven-' + Math.min(2, Save.level('ovenSpeed'));
    OVENS.forEach((o, i) => {
      if (i >= this.nOvens) return slot('ghost-oven', o.x, o.y, 196, 172, 91 / 172, 1);
      this.ovens[i].img = this.add.image(o.x, o.y, ovenLook).setOrigin(0.5, 91 / 172).setDisplaySize(196, 172).setDepth(1);
    });
    // dough stations: a floury board each, with three big size buttons under it
    MAKERS.forEach((m, i) => {
      if (i >= this.nMakers) {
        // the corner keeps its shelf of jars until a third station is wanted there
        if (i === 2 && !(up && this.nMakers === 2)) { this.add.image(m.x, 158, 'shelf').setDisplaySize(170, 92).setDepth(1); return; }
        return slot('ghost-maker', m.x, m.y, 236, 84, 38 / 84, 1);
      }
      this.add.image(m.x, m.y, 'maker').setOrigin(0.5, 38 / 84).setDisplaySize(236, 84).setDepth(1);
    });
    this.makers.forEach(m => {
      m.buttons = [1, 2, 4].map((size, k) => ({ size, x: m.x - 78 + k * 78, y: m.y + 78, w: 76, h: 68 }));
      if (!up) m.buttons.forEach(b => this.add.image(b.x, b.y, 'sizebtn-' + b.size).setOrigin(0.5, 32 / 72).setDisplaySize(78, 72).setDepth(1));
    });

    // topping tables (in front of the chef): the pizza board at the top, a tub for each topping below
    TABLES.forEach((t, i) => {
      if (i >= this.nTables) return slot('ghost-table', t.x + 110, t.y, 220, 264, 0, 5);
      this.add.image(t.x, t.y, 'table').setOrigin(0, 0).setDisplaySize(220, 264).setDepth(5);
    });
    this.tables.forEach(t => {
      const rows = Math.ceil(this.menu.length / 3), cols = Math.min(3, this.menu.length);
      t.bins = this.menu.map((id, k) => {
        const c = k % 3, r = Math.floor(k / 3);
        return { id, x: t.x + 110 + (c - (cols - 1) / 2) * 70, y: rows === 1 ? t.y + 180 : t.y + 142 + r * 76, w: 68, h: rows === 1 ? 148 : 74 };
      });
      t.bins.forEach(b => {
        const tall = b.h > 100;
        this.add.image(b.x, b.y, tall ? 'bin-tall' : 'bin-short').setDisplaySize(64, tall ? 144 : 72).setDepth(5);
        // heaped up: a pile of pieces, the top one over the rim
        const heap = tall ? [[-11, 46, 0.4], [11, 42, -0.5], [-10, 14, -0.3], [11, 8, 0.5], [-9, -20, 0.2], [10, -28, -0.4], [0, -54, 0.3]]
          : [[-12, 15, 0.4], [12, 13, -0.5], [-9, -9, -0.3], [11, -14, 0.5]];
        heap.forEach(([dx, dy, rot]) => this.add.image(b.x + dx, b.y + dy, 'top-' + b.id).setDisplaySize(36, 36).setRotation(rot).setDepth(5.1));
      });
    });
  }

  // A string of fairy lights along the top of the wall (decor from the shop): flat bulbs that take turns
  // to twinkle. It hangs from hooks above each oven, high enough to clear the sign and the menu.
  drawFairyLights() {
    const wire = this.add.graphics().setDepth(0.6);
    const v = this.view, span = OVENS[1].x - OVENS[0].x;
    const bulbs = [];
    let k = 0;
    for (let x = OVENS[0].x - span * Math.ceil((OVENS[0].x - v.x) / span); x < v.x + v.w; x += span) {
      const sag = 10, pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push({ x: x + span * t, y: 77 + sag * 4 * t * (1 - t) }); }
      wire.lineStyle(3, OLN, 1).strokePoints(pts);
      [0.2, 0.4, 0.6, 0.8].forEach(t => {
        const bx = x + span * t, by = 77 + sag * 4 * t * (1 - t) + 8;
        bulbs.push(this.add.image(bx, by, 'bulb-' + (k++ % 5)).setDisplaySize(13, 18).setDepth(0.61));
      });
    }
    if (CALM) return;
    let turn = 0;
    this.time.addEvent({ delay: 700, loop: true, callback: () => { turn++; bulbs.forEach((b, i) => { const on = (i + turn) % 3 === 0; b.setDisplaySize(on ? 16 : 13, on ? 22 : 18); }); } });
  }

  // The Cozy Radio (decor from the shop; its save id is still 'chairs'): it sits at the end of the side
  // counter, with little music notes drifting up from it.
  drawRadio() {
    const x = 1204, y = 610;
    if (CALM) return;
    this.time.addEvent({ delay: 1500, loop: true, callback: () => {
      if (this.paused) return;
      const n = this.add.image(x - 22 + Math.random() * 30, y, 'note').setDisplaySize(20, 23).setDepth(2.6).setAlpha(0);
      this.tweens.add({ targets: n, y: n.y - 30, x: n.x + (Math.random() * 20 - 10), alpha: { from: 1, to: 0 }, duration: 2200, ease: 'Sine.Out', onComplete: () => n.destroy() });
    } });
  }

  // Between days: everything that can be upgraded gets a hanging price tag beside it. Tap one to buy it.
  buildUpgradeTags() {
    const tag = (id, x, y) => {
      const u = UPGRADES.find(q => q.id === id), lvl = Save.level(id);
      if (!u || lvl >= u.prices.length) return;
      const price = u.prices[lvl], afford = Save.coins >= price;
      const c = this.add.container(x, y).setDepth(12);
      const im = this.add.image(0, 0, afford ? 'tag' : 'tag-off').setOrigin(0.5, 0).setDisplaySize(172, 112);
      const name = addText(this, 0, 55, u.name, u.name.length > 14 ? 17 : 19, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
      const pt = addText(this, 15, 85, String(price), 24, afford ? THEME.greenInk : THEME.inkSoft, { fontStyle: '600' }).setOrigin(0.5);
      const coin = addCoin(this, 15 - pt.width / 2 - 18, 85, 28);
      if (!afford) coin.setAlpha(0.55);
      c.add([im, name, pt, coin]);
      const z = this.add.zone(x, y + 66, 172, 92).setInteractive({ useHandCursor: afford }).setDepth(12);
      z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); if (afford) this.buyHere(u, price, x, y + 60); else Sfx.nope(); });
      if (afford && !CALM) this.tweens.add({ targets: c, angle: { from: -2.5, to: 2.5 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };
    // an oven's tag hangs under it; a new oven's tag hangs in its empty slot
    tag('ovenSpeed', OVENS[0].x - 12, 248);
    if (this.nOvens < 3) tag('oven', OVENS[this.nOvens].x, 116);
    // the dough station's size buttons are put away between days, and the tags hang in their place
    tag('doughSpeed', MAKERS[0].x, MAKERS[0].y + 28);
    if (this.nMakers < 3) tag('dough', MAKERS[this.nMakers].x, MAKERS[this.nMakers].y + 28);
    tag('topSpeed', TABLES[0].x + 110, 446);   // set out on the table's empty pizza board
    if (this.nTables < 3) tag('table', TABLES[this.nTables].x + 110, TABLES[this.nTables].y + 70);
    // the running shoes and the serving tray wait on the runner, by Lion
    this.add.image(680, 410, 'icon-tray').setDisplaySize(88, 88).setDepth(3);
    tag('tray', 680, 262);
    this.add.image(944, 410, 'icon-shoes').setDisplaySize(88, 88).setDepth(3);
    tag('shoes', 958, 262);
    // decor: the radio's place on the side counter, and the lights along the wall
    if (!Save.has('chairs')) {
      this.add.image(1226, 606, 'ghost-radio').setDisplaySize(104, 91).setDepth(1);
      this.add.image(1264, 572, 'plus').setDisplaySize(36, 36).setDepth(1.1);
      tag('chairs', 1128, 606);
    }
    tag('lights', 178, 262);
    this.hint.wrap = 300;
    this.hint.setPosition(178, 520);
    this.hint.setText('Tap a price tag to upgrade your kitchen! New toppings and decor are in the Shop.');
  }

  buyHere(u, price, x, y) {
    if (!Save.buy(u.id, price)) return;
    Sfx.coin(0); Sfx.coin(1); Sfx.yay();
    sparkleBurst(this, x, y, 18, [THEME.sun, THEME.red, THEME.mint, THEME.card], 120);
    this.time.delayedCall(450, () => this.scene.restart(this.restartData()));
  }

  // A little cream note (the hint line, popups): chip.setText('') hides it.
  chip(x, y, size, color) {
    const c = this.add.container(x, y).setDepth(10);
    const g = this.add.graphics(), t = addText(this, 0, 0, '', size, color || THEME.ink, { fontStyle: '600', align: 'center' }).setOrigin(0.5);
    c.add([g, t]);
    c.text = ''; c.wrap = 0;
    c.setText = (str) => {
      c.text = str;
      t.setWordWrapWidth(c.wrap || null).setText(str);
      g.clear();
      c.setVisible(!!str);
      if (!str) return c;
      const w = t.width + 30, h = t.height + 14, r = Math.min(h / 2, 18);
      g.fillStyle(hex(THEME.cardEdge)).fillRoundedRect(-w / 2, -h / 2 + 4, w, h, r);
      g.fillStyle(hex(THEME.card)).fillRoundedRect(-w / 2, -h / 2, w, h, r);
      g.lineStyle(3.5, OLN).strokeRoundedRect(-w / 2, -h / 2, w, h, r);
      return c;
    };
    return c.setVisible(false);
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
      const base = this.add.image(33, c.size === 2 ? 26 : c.size === 1 ? 31 : 30, 'pizza-' + c.size + '-baked').setDisplaySize(50, 50);
      box.add(base);
      c.tops.forEach((id, i) => box.add(this.add.image(80 + i * 36, 30, 'top-' + id).setDisplaySize(36, 36).setRotation(0.3)));
      const hs = [0, 1, 2, 3, 4].map(i => this.add.image(29 + i * 30, 71, 'heart-full').setDisplaySize(35, 32.5));
      box.add(hs);
      v = { c: box, sig: '', hs, n: 5 };
      this.pviews.set(key, v);
    }
    if (v.n !== hearts) {
      // a heart pops as it empties
      if (hearts < v.n && !CALM) { const h = v.hs[hearts]; if (h) this.tweens.add({ targets: h, scale: h.scale * 1.5, duration: 110, yoyo: true }); }
      v.n = hearts; v.hs.forEach((h, i) => h.setTexture(i < hearts ? 'heart-full' : 'heart-empty'));
    }
    v.c.setPosition(x, y).setDepth(7.5).setVisible(true);
    v.stamp = this.frameNo;
  }

  buildTopBar() {
    const g = this.add.graphics().setDepth(8);
    const v = this.view;
    g.fillStyle(hex(THEME.card)).fillRect(v.x - 10, v.y - 10, v.w + 20, 82 - v.y);
    g.lineStyle(LINE, OLN).lineBetween(v.x - 10, 72, v.x + v.w + 10, 72);
    const up = this.mode === 'upgrade', dayName = this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN;
    let lx = 132;
    if (up) addButton(this, 64, 34, 104, 46, '‹ Days', { size: 23, onClick: () => goTo(this, 'Days') }).setDepth(11);
    else {
      // the pause button (it opens the menu), always in view
      const pb = addButton(this, 52, 34, 68, 46, '', { onClick: () => this.showMenu() }).setDepth(11);
      pb.add(addGlyph(this, 0, 0, 'pause', 30));
      lx = 102;
    }
    const label = up ? 'Get ready for ' + dayName : this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN + ' · ' + this.day.title;
    addText(this, lx, 35, label, 25, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5).setDepth(9);
    if (up) {
      addButton(this, 700, 34, 150, 46, 'Shop', { size: 23, kind: 'warm',
        onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: this.dayN, mode: 'upgrade' } }) }).setDepth(11);
      addButton(this, 910, 34, 240, 46, 'Start ' + dayName + ' ›', { size: 23, kind: 'go',
        onClick: () => goTo(this, 'Kitchen', { day: this.dayN }) }).setDepth(11);
    }
    this.goalText = addText(this, 822, 35, '', 19, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    // the coins, in the same chip the front page uses
    g.fillStyle(hex(THEME.cardEdge)).fillRoundedRect(1118, 15, 150, 44, 22);
    g.fillStyle(hex(THEME.card)).fillRoundedRect(1118, 11, 150, 44, 22);
    g.lineStyle(3.5, OLN).strokeRoundedRect(1118, 11, 150, 44, 22);
    this.coinIcon = addCoin(this, 1144, 33, 36).setDepth(9);
    this.coinText = addText(this, 1168, 33, '0', 26, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5).setDepth(10);
    this.streakText = addText(this, 1062, 35, '', 23, THEME.redDark, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    this.streakIcon = hiIcon(this, 1022, 35, 'fire', 32).setDepth(10); this.streakIcon.wantVisible = false;
  }

  buildChef() {
    const up = this.mode === 'upgrade';
    this.chef = { x: up ? 822 : 704, y: LANE_Y, dir: 1, phase: 0, walking: false, say: null };
    this.chefC = this.add.container(this.chef.x, this.chef.y).setDepth(4);
    // Lion's picture, feet at the container's origin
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
    const B = PIZZA_CAST.BOX;
    c.img = this.add.image(0, 0, '__WHITE').setVisible(false);
    // they come in through the door and walk down the mat to their place (lower in the line = in front)
    c.box = this.add.container(DOOR.x, DOOR.y, [c.img]).setDepth(3 + spot * 0.01);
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

  // Where a customer is on the way between the door and their place: q = 0 at the door, 1 in line.
  placeCustomer(c, q) {
    const S = SPOTS[c.spot];
    c.box.setPosition(DOOR.x + (S.x - DOOR.x) * q, DOOR.y + (S.y - DOOR.y) * q);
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
    this.say(BUBBLE.x + BUBBLE.w / 2, SPOTS[c.spot].y - 62, line, happy ? THEME.greenInk : THEME.redDark);
    c.t = -0.7;   // a moment to say thanks (or hmph) before walking out
    c.img.setPosition(0, 0);
    // a happy hop, or a cross little shake
    if (!CALM) {
      if (happy) this.tweens.add({ targets: c.img, y: -16, duration: 150, yoyo: true, repeat: 1, ease: 'Sine.Out' });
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
    // customers: the customer or their order bubble
    for (const c of this.customers) {
      if (c.state !== 'waiting' && c.state !== 'thinking') continue;
      const S = SPOTS[c.spot];
      if (x > 0 && x < BUBBLE.x + BUBBLE.w + 6 && y > S.y - 114 && y <= S.y + 1) return this.job('serve', { c }, BUBBLE.x + BUBBLE.w - 6, S.y - 104);
    }
    // ovens: a pizza inside, or the oven itself (which takes out whichever is most done)
    for (const o of this.ovens) {
      for (const p of o.pizzas) if (p.hit && inR(p.hit, 2)) return this.job('takeOut', { o, p }, p.hit.x, o.y - 22);
      if (inR(o, 8)) return this.job('oven', { o }, o.x - 82, o.y - 64);
    }
    if (inR(TRASH, 12)) return this.job('trash', {}, TRASH.x + 22, TRASH.y - 40);
    // dough stations: a size button, or the board itself
    for (const m of this.makers) {
      for (const b of m.buttons) if (inR(b, 1)) return this.job('dough', { m, size: b.size }, b.x + 26, b.y - 26);
      if (inR(m, 2)) return this.job('pickDough', { m }, m.x + 100, m.y - 30);
    }
    // tables: a topping tub, or the table itself
    for (const t of this.tables) {
      for (const b of t.bins) if (inR(b, 1)) return this.job('topping', { t, id: b.id }, b.x + 22, b.y - b.h / 2 + 12);
      if (x >= t.x && x <= t.x + t.w && y >= t.y - 12 && y <= t.y + t.h) return this.job('table', { t }, t.x + 168, t.y + 14);
    }
    return null;
  }

  job(type, data, bx, by) { return Object.assign({ type, bx, by, phase: 'walk' }, data); }

  // Where the chef stands to do a job: always on his runner, in front of the thing.
  standFor(a) {
    switch (a.type) {
      case 'serve': return { x: 440, y: LANE_Y };
      case 'oven': case 'takeOut': return { x: a.o.x, y: LANE_Y };
      case 'trash': return { x: TRASH.x - 78, y: LANE_Y };
      case 'dough': case 'pickDough': return { x: 958, y: Phaser.Math.Clamp(a.m.y + 120, 392, LANE_Y) };
      case 'table': case 'topping': return { x: a.t.x + 110, y: LANE_Y };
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
    this.say(BUBBLE.x + BUBBLE.w / 2, S.y - 100, '+' + total + (tip ? '  (' + tip + ' tip)' : ''), THEME.coinDark, 26);
    if (this.streak === 3) { this.say(700, 350, 'Hot streak!', THEME.red, 40); Sfx.yay(); }
    Sfx.coin(0); Sfx.coin(1);
    // a heart pops up over their head, and the tip flips into the jar
    if (!CALM) {
      const h = this.add.image(S.x, S.y - 150, 'heart-full').setDisplaySize(10, 9).setDepth(12);
      this.tweens.add({ targets: h, displayWidth: 56, displayHeight: 52, y: S.y - 176, duration: 260, ease: 'Back.Out',
        onComplete: () => this.tweens.add({ targets: h, alpha: 0, y: h.y - 16, delay: 260, duration: 260, onComplete: () => h.destroy() }) });
    }
    if (tip > 0) this.tipInJar(S.x + 60, S.y - 70, tip);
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
    const coin = addCoin(this, x, y, 32).setDepth(12);
    this.tweens.add({ targets: coin, x: this.jar.x, duration: 460, ease: 'Sine.InOut' });
    this.tweens.add({ targets: coin, scaleX: { from: coin.scaleX, to: -coin.scaleX }, duration: 115, yoyo: true, repeat: 1 });
    this.tweens.add({ targets: coin, y: Math.min(y, this.jar.y) - 96, duration: 260, ease: 'Sine.Out', onComplete: () =>
      this.tweens.add({ targets: coin, y: this.jar.y - 46, duration: 200, ease: 'Sine.In', onComplete: () => { coin.destroy(); land(); } }) });
  }

  // ---------- speech and little popups ----------

  say(x, y, str, color, size = 24) {
    const c = this.chip(x, y, size, color).setDepth(12).setText(str);
    this.tweens.add({ targets: c, y: y - 40, alpha: 0, delay: 700, duration: 700, onComplete: () => c.destroy() });
  }

  chefSays(str) {
    if (this.chef.say) this.chef.say.destroy();
    const t = this.chef.say = addSpeech(this, this.chef.x, this.chef.y - CHEF_TALL - 26, str, 20).setDepth(12);
    this.time.delayedCall(1300, () => { if (t.active) t.destroy(); if (this.chef.say === t) this.chef.say = null; });
  }

  customerSays(c, str) {
    this.say(BUBBLE.x + BUBBLE.w / 2, SPOTS[c.spot].y - 62, str, THEME.redDark, 22);
    Sfx.meh();
  }

  // ---------- the day ----------

  showDayIntro() {
    const d = this.day;
    const o = this.overlay(660, 360);
    o.add(addChef(this, 424, 500, 0.92, 'wait'));
    o.add(addText(this, 720, 232, this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN, 52, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 720, 286, d.title, 30, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 720, 346, balanced(d.tip, 40), 21, THEME.ink, { align: 'center', lineSpacing: 2 }).setOrigin(0.5));
    const gt = addText(this, 734, 406, 'Goal: ' + d.goal, 24, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
    o.add(gt); o.add(addCoin(this, gt.x - gt.width / 2 - 24, 406, 34));
    o.add(addButton(this, 720, 474, 300, 68, 'Open the doors!', {
      size: 30, kind: 'go',
      onClick: () => { o.destroy(); this.paused = false; },
    }));
  }

  showMenu() {
    if (this.ended || this.paused) return;
    this.paused = true;
    Sfx.click();
    const o = this.menuO = this.overlay(640, 420);
    // Lion takes forty winks while the kitchen waits
    o.add(addChef(this, 462, 520, 0.92, 'happy'));
    [[556, 300, 26], [584, 268, 20], [604, 244, 15]].forEach(([x, y, s]) => o.add(addText(this, x, y, 'z', s, THEME.inkSoft, { fontStyle: '600' }).setOrigin(0.5)));
    o.add(addText(this, 760, 200, 'Paused', 44, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addButton(this, 760, 276, 280, 62, 'Keep cooking', { size: 26, kind: 'go', onClick: () => this.resume() }));
    o.add(addButton(this, 760, 354, 280, 62, 'Restart day', { size: 26, onClick: () => goTo(this, 'Kitchen', { day: this.dayN }) }));
    o.add(addButton(this, 760, 432, 280, 62, 'Quit to days', { size: 26, onClick: () => goTo(this, 'Days') }));
    o.add(addMuteButton(this, 724, 510).setDepth(0));
    o.add(addMusicButton(this, 796, 510).setDepth(0));
  }

  resume() {
    if (this.menuO) { this.menuO.destroy(); this.menuO = null; }
    this.paused = false;
  }

  overlay(w, h) {
    const c = this.add.container(0, 0).setDepth(20);
    const g = this.add.graphics();
    const v = this.view;
    // a cream veil keeps the room warm behind the card
    g.fillStyle(0xfffaf3, 0.62).fillRect(v.x - 10, v.y - 10, v.w + 20, v.h + 20);
    drawCard(g, 640 - w / 2, 360 - h / 2, w, h, { r: 28, edge: '#c9b48c', ledge: 8 });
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
    const o = this.overlay(800, 480);
    const chef = addChef(this, 392, 556, 1.0, stars >= 2 ? 'happy' : 'wait', stars === 3 ? [4, ['pepperoni', 'basil', 'mushroom']] : null);
    o.add(chef);
    const X = 760;
    o.add(addText(this, X, 170, stars === 3 ? 'Great job, Chef Lion!' : stars === 2 ? 'Nice work!' : 'Phew, what a day!', 40, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    // the stars pop in one at a time
    for (let i = 0; i < 3; i++) {
      const sz = i === 1 ? 74 : 64, st = addStar(this, X - 72 + i * 72, 240, sz, i < stars);
      o.add(st);
      if (i < stars && !CALM) {
        st.setDisplaySize(1, 1).setVisible(false);
        this.tweens.add({ targets: st, displayWidth: sz, displayHeight: sz, delay: 350 + i * 380, duration: 340, ease: 'Back.Out', onStart: () => { st.setVisible(true); Sfx.coin(i); } });
      }
    }
    // the day in three chips: customers, coins, best streak
    const chipG = this.add.graphics(); o.add(chipG);
    const stat = (x, w, icon, str) => {
      chipG.fillStyle(hex(THEME.bg)).fillRoundedRect(x - w / 2, 306, w, 50, 25);
      chipG.lineStyle(3.5, OLN).strokeRoundedRect(x - w / 2, 306, w, 50, 25);
      const t = addText(this, x + 17, 330, str, 22, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
      const ix = x + 17 - t.width / 2 - 22;
      o.add(t);
      o.add(icon === 'fire' ? hiIcon(this, ix, 331, 'fire', 30) : icon === 'coin' ? addCoin(this, ix, 331, 32) : this.add.image(ix, 332, 'heart-full').setDisplaySize(34, 31.5));
    };
    stat(X - 176, 160, 'heart', this.served + ' served');
    stat(X, 176, 'coin', this.earned + ' / ' + d.goal);
    stat(X + 176, 160, 'fire', 'streak ' + this.bestStreak);
    if (this.lost) o.add(addText(this, X, 378, this.lost + (this.lost === 1 ? ' customer' : ' customers') + ' left hungry', 19, THEME.inkSoft).setOrigin(0.5));
    const nextN = this.dayN === 10 ? 11 : this.dayN === 11 ? 11 : this.dayN + 1;
    o.add(addButton(this, X, 438, 300, 64, this.dayN >= 10 ? 'Play Free Play' : 'Next day ›', {
      size: 28, kind: 'go', onClick: () => goTo(this, 'Kitchen', { day: nextN, mode: 'upgrade' }),
    }));
    o.add(addButton(this, X - 80, 522, 148, 54, 'Shop', { size: 24, kind: 'warm', onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: nextN, mode: 'upgrade' } }) }));
    o.add(addButton(this, X + 80, 522, 148, 54, 'All days', { size: 24, onClick: () => goTo(this, 'Days') }));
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
        this.placeCustomer(c, (c.x + 60) / (SPOTS[c.spot].x + 60));
        c.img.setAngle(CALM ? 0 : Math.sin(this.clock * 13 + c.id) * 5);
        if (c.x >= SPOTS[c.spot].x) { c.state = 'thinking'; c.t = 0; c.img.setAngle(0); }
      } else if (c.state === 'leaving') {
        c.t += dt;
        if (c.t > 0) {
          c.x -= 300 * dt;
          const q = Math.min(1, (SPOTS[c.spot].x - c.x) / (SPOTS[c.spot].x + 150));
          this.placeCustomer(c, 1 - q);
          c.box.setDepth(2.9).setAlpha(q > 0.8 ? (1 - q) / 0.2 : 1);
          c.img.setAngle(CALM ? 0 : Math.sin(this.clock * 13 + c.id) * 5);
        }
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
      // waiting has a little life in it: a calm bob, a quicker foot tap when worried, a cross shake when fed up
      if (!CALM && (c.state === 'waiting' || c.state === 'thinking')) {
        const m = c.mood, ph = this.clock + c.id * 0.7;
        c.img.y = m === 'grumpy' ? 0 : -Math.abs(Math.sin(ph * (m === 'meh' ? 6 : 2.2))) * (m === 'meh' ? 4 : 2.5);
        c.img.x = m === 'grumpy' && (ph * 0.9) % 1 < 0.4 ? Math.sin(ph * 40) * 3 : 0;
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
    // Lion waddles as he walks (a hop and a tilt on each step) and bobs while he sprinkles
    this.lion.y = ch.walking ? -Math.abs(Math.sin(ch.phase)) * 7 : a && a.phase === 'work' ? -Math.abs(Math.sin(this.clock * 18)) * 3 : 0;
    this.lion.setAngle(ch.walking && !CALM ? Math.sin(ch.phase) * 4 : 0);
    if (ch.say && ch.say.active) ch.say.setPosition(ch.x, ch.y - CHEF_TALL - 26);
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
    else if (waiting && !this.makers.some(m => m.making)) h = 'Tap the size they want under the dough board (¼, ½ or whole).';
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

    // Ovens. The whole oven shows how it's doing: a dark window when empty, warm yellow while
    // baking, a green frame when something's ready, a red frame and a shake when something's
    // about to burn, charcoal when it's all burnt. Pizzas sit side by side (an oven holds four quarters).
    for (const o of this.ovens) {
      const looks = o.pizzas.map(p => bakeLook(p, bt));
      const any = o.pizzas.length > 0;
      const hot = looks.some(L => L.smoke > 0 && !L.burnt), allBurnt = any && looks.every(L => L.burnt);
      const ready = looks.some(L => L.done && L.smoke <= 0);
      const shake = hot && !CALM ? Math.sin(this.clock * 44) * 2.4 : 0;
      o.img.x = o.x + shake;
      const w = ovenWindow(o), unit = w.w / 4;
      w.x += shake;
      const frame = hot ? 0xe5534b : ready ? 0x86cf6c : 0;
      const glass = !any ? 0x8d6f5e : allBurnt ? 0x5d4a44 : hot ? 0xf9a35f : 0xffcb62;
      g.fillStyle(frame || glass).fillRoundedRect(w.x, w.y, w.w, w.h, 10);
      if (frame) g.fillStyle(glass).fillRoundedRect(w.x + 7, w.y + 7, w.w - 14, w.h - 14, 5);
      // the baking stone, marked off in four places
      const sy = w.y + w.h - (frame ? 12 : 9), dark = !any || allBurnt;
      g.lineStyle(3, dark ? 0x6f5548 : 0xe9a23c).lineBetween(w.x + 12, sy, w.x + w.w - 12, sy);
      for (let k = 1; k < 4; k++) g.lineBetween(w.x + k * unit, sy - 4, w.x + k * unit, sy);
      g.lineStyle(3.5, OLN).strokeRoundedRect(w.x, w.y, w.w, w.h, 10);
      let ux = 0;
      o.pizzas.forEach((p, i) => {
        const cx = w.x + (ux + p.size / 2) * unit, cy = w.y + w.h / 2 - 3;
        const r = p.size === 1 ? 26 : p.size === 2 ? 28 : 25;
        const L = looks[i];
        this.pizzaView(p, p, cx + (p.size === 1 ? -1 : 0), cy + (p.size === 2 ? 1 : 0), r, L, 2.5);
        if (L.burnt) this.fx('sad' + p.id, 'burnt-face', cx + (p.size === 1 ? -5 : 0), cy + (p.size === 4 ? 0 : 6), 2.6).setDisplaySize(p.size === 1 ? 22 : 30, p.size === 1 ? 15 : 20.5);
        p.hit = { x: cx - shake, y: o.y, w: unit * p.size, h: o.h };
        // its timer in the display between the knobs: filling while it bakes, a green tick when ready, a red bang when burning
        const dx = cx, dy = o.y - 52;
        if (L.burnt) {
          g.fillStyle(0x8d7468).fillCircle(dx, dy, 11); g.lineStyle(3.5, OLN).strokeCircle(dx, dy, 11);
          g.lineStyle(3.5, CR).lineBetween(dx - 4, dy - 4, dx + 4, dy + 4).lineBetween(dx + 4, dy - 4, dx - 4, dy + 4);
        } else if (L.smoke > 0) {
          const on = Math.floor(this.clock * 6) % 2 === 0, rr = on ? 13 : 11;
          g.fillStyle(on ? 0xe5534b : CR).fillCircle(dx, dy, rr); g.lineStyle(3.5, OLN).strokeCircle(dx, dy, rr);
          g.lineStyle(3.8, on ? CR : 0xe5534b).lineBetween(dx, dy - 6, dx, dy + 1); g.fillStyle(on ? CR : 0xe5534b).fillCircle(dx, dy + 6, 2);
        } else if (L.done) {
          const rr = 11.5 + Math.abs(Math.sin(this.clock * 5)) * 2;
          g.fillStyle(0x86cf6c).fillCircle(dx, dy, rr); g.lineStyle(3.5, OLN).strokeCircle(dx, dy, rr);
          g.lineStyle(3.8, CR).beginPath(); g.moveTo(dx - 5.5, dy + 0.5); g.lineTo(dx - 1.5, dy + 4.5); g.lineTo(dx + 5.5, dy - 4.5); g.strokePath();
        } else dial(g, dx, dy, 11.5, p.cooked / bt, 0xeeb23c);
        // steam curls off a ready pizza; smoke off one that's burning or burnt
        if (L.done) {
          const tex = L.burnt ? 'smoke-dark' : L.smoke > 0 ? 'smoke' : 'steam', n = L.burnt ? 2 : 1;
          for (let k = 0; k < n; k++) {
            const t = (this.clock * 0.7 + k / n + p.id * 0.37) % 1;
            this.fx('smk' + p.id + '-' + k, tex, cx + 19 + k * 13 + Math.sin(this.clock * 3 + p.id) * 2, o.y - 62 - t * 16, 7.2).setDisplaySize(17, 36).setAlpha(Math.min(1, (1 - t) * 1.8));
          }
        }
        ux += p.size;
      });
    }

    // dough stations: the dough being worked (with its timer), then the base ready to pick up
    for (const m of this.makers) {
      if (m.making) {
        const wob = Math.sin(this.clock * 12) * 2.5;
        g.fillStyle(0xfaecd0).fillEllipse(m.x - 6, m.y + 1, 46 + wob * 2, 38 - wob * 2);
        g.lineStyle(3.5, OLN).strokeEllipse(m.x - 6, m.y + 1, 46 + wob * 2, 38 - wob * 2);
        dial(g, m.x + 40, m.y - 17, 13, m.making.t / m.making.total, 0x86cf6c);
      }
      if (m.ready) this.pizzaView(m.ready, m.ready, m.x - 6 + (m.ready.size === 1 ? -2 : 0), m.y + (m.ready.size === 2 ? -3 : 0), 30, bakeLook(m.ready, bt), 2.5);
    }

    // tables
    for (const t of this.tables) {
      if (t.pizza) this.pizzaView(t.pizza, t.pizza, t.x + 110, t.y + 52 + (t.pizza.size === 2 ? -6 : 0), 40, bakeLook(t.pizza, bt), 5.5);
    }

    // What the chef is carrying: each pizza on a wooden peel held out to one side, so his apron
    // still shows (the second one, with the serving tray, goes out the other side).
    const ch = this.chef, dep = this.chefC.depth, py = ch.y - 58 + this.lion.y;
    this.hands.forEach((p, i) => {
      const s = i === 0 ? 1 : -1, px = ch.x + s * 92;
      this.fx('peel' + i, 'peel', px - s * 25, py, dep + 0.4).setDisplaySize(150, 100).setFlipX(s > 0);
      this.pizzaView(p, p, px + (p.size === 1 ? -3 : 0), py - (p.size === 2 ? 5 : 0), 36, bakeLook(p, bt), dep + 0.41);
      this.fx('paw' + i, 'chef-paw', ch.x + s * 34, py + 1, dep + 0.5).setDisplaySize(30, 27);
    });

    // customers' order bubbles, with their patience hearts inside
    for (const c of this.customers) {
      if (c.state === 'walking' || c.state === 'leaving') continue;
      const S = SPOTS[c.spot];
      const h = this.hearts(c), urgent = c.state === 'waiting' && h <= 1;
      const bx = BUBBLE.x + (urgent && !CALM ? Math.sin(this.clock * 26) * 2 : 0), by = S.y - 110, bw = BUBBLE.w, bh = BUBBLE.h;
      // the outline is always the house brown: a late order turns the bubble pale tomato, the critic's is butter
      const fill = urgent ? 0xfbd3ca : c.critic ? 0xfff0c2 : CR;
      f.fillStyle(fill).fillRoundedRect(bx, by, bw, bh, 20);
      f.lineStyle(3.5, OLN).strokeRoundedRect(bx, by, bw, bh, 20);
      f.fillStyle(fill).fillTriangle(bx + 3, by + 26, bx - 13, by + 37, bx + 3, by + 48);
      f.lineStyle(3.5, OLN).lineBetween(bx, by + 26, bx - 13, by + 37).lineBetween(bx - 13, by + 37, bx, by + 48);
      if (c.state === 'thinking') {
        for (let i = 0; i < 3; i++) f.fillStyle(OLN, (Math.floor(this.clock * 4) % 3) === i ? 1 : 0.3).fillCircle(bx + 62 + i * 27, by + bh / 2, 7.5);
        continue;
      }
      this.orderView(c, bx, by, h);
    }

    // a ring showing how far along the sprinkling is
    const a = this.cur;
    if (a && a.phase === 'work' && a.t) dial(u, a.t.x + 186, a.t.y + 26, 17, 1 - a.left / a.total, 0x86cf6c);

    // the chef's job list: numbered badges (blue, or butter while he's waiting on something)
    const list = this.jobList();
    const seen = {};
    list.forEach((a, i) => {
      const key = Math.round(a.bx) + ',' + Math.round(a.by);
      const k = seen[key] = (seen[key] || 0) + 1;
      const x = a.bx + (k - 1) * 22, y = a.by;
      u.fillStyle(a.waiting ? 0xffd166 : 0x9cc9ea).fillCircle(x, y, 16);
      u.lineStyle(3.5, OLN).strokeCircle(x, y, 16);
      let t = this.badgeTexts[i];
      if (!t) t = this.badgeTexts[i] = addText(this, 0, 0, '', 21, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
      t.setText(String(i + 1)).setPosition(x, y - 1).setVisible(true);
      a.bx2 = x;
    });
    for (let i = list.length; i < this.badgeTexts.length; i++) this.badgeTexts[i].setVisible(false);
    this.clearBtn.setVisible(list.length > 1 && !this.ended);

    // top bar: clock, goal bar, coins, streak (between days: just your coins)
    if (this.mode === 'upgrade') { this.coinText.setText(String(Save.coins)); this.goalText.setText(''); }
    else {
      const d = this.day, k = Phaser.Math.Clamp(this.clock / d.dur, 0, 1);
      dial(u, 652, 36, 25, k, this.doorClosed ? 0xe5534b : 0xffd166);
      u.fillStyle(OLN).fillCircle(652, 36, 3);
      const gx = 696, gw = 252, gk = Phaser.Math.Clamp(this.earned / d.goal, 0, 1);
      u.fillStyle(CR).fillRoundedRect(gx, 20, gw, 32, 16);
      if (gk > 0) u.fillStyle(gk >= 1 ? 0x9bd583 : 0xffd166).fillRoundedRect(gx, 20, Math.max(32, gw * gk), 32, 16);
      u.lineStyle(3.5, OLN).strokeRoundedRect(gx, 20, gw, 32, 16);
      this.goalText.setText('Goal ' + this.earned + ' / ' + d.goal);
      this.coinText.setText(String(this.earned));
      // the streak flame grows (and wiggles) as the streak climbs
      const on = this.streak >= 3, big = 30 + Math.min(6, this.streak - 3) * 2.5;
      this.streakText.setText(on ? 'x' + this.streak : '');
      this.streakIcon.wantVisible = on;
      if (this.streakIcon.texture.key !== '__WHITE') {
        this.streakIcon.setVisible(on).setDisplaySize(big, big).setAngle(on && !CALM ? Math.sin(this.clock * 7) * 7 : 0);
        this.streakIcon.x = this.streakText.x - this.streakText.width / 2 - big / 2 - 4;
      }
    }

    // clear away pictures that weren't shown this frame (eaten, trashed, or left with a customer)
    for (const [key, v] of this.pviews) if (v.stamp !== this.frameNo) { v.c.destroy(); this.pviews.delete(key); }
  }
}
