// The busy kitchen: customers line up, Chef Rory runs between the dough makers,
// topping tables and ovens, and you tap to give her a list of jobs.
// The kitchen is drawn with plain shapes for now; Rory is illustrated (js/rory.js).

const STAGE_W = 1280, STAGE_H = 720;

// Where everything lives on the 1280 x 720 stage.
const SPOTS = [250, 368, 486, 604].map(y => ({ x: 96, y }));          // customer heads
const OVENS = [470, 660, 850].map(x => ({ x, y: 172, w: 176, h: 128 }));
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
const RORY_HEIGHT = 214;           // how tall Rory stands on the stage, hat included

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

// Topping spots for each size, relative to the shape's circle centre (in radius units).
const TOP_SPOTS = {
  4: [[-0.42, -0.3], [0.3, -0.45], [0.46, 0.18], [-0.18, 0.44], [0.02, -0.02], [-0.55, 0.16]],
  2: [[-0.52, -0.3], [0, -0.58], [0.52, -0.3], [-0.2, -0.12], [0.24, -0.14]],
  1: [[0.34, -0.3], [0.66, -0.2], [0.2, -0.66], [0.55, -0.55]],
};

// Where a pizza shape's circle centre sits, relative to the middle of its picture (in radius units).
const SHAPE_CENTRE = { 4: [0, 0], 2: [0, 0.32], 1: [-0.42, 0.42] };

// A tiny heart for the patience row.
function drawMiniHeart(g, x, y, s, full) {
  g.fillStyle(full ? hex(THEME.red) : 0xe9d6cc);
  g.fillCircle(x - s * 0.5, y - s * 0.2, s * 0.55).fillCircle(x + s * 0.5, y - s * 0.2, s * 0.55);
  g.fillTriangle(x - s * 1.02, y, x + s * 1.02, y, x, y + s * 1.05);
}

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

  preload() { RORY.preload(this, Math.min(900, 200 * DPR * 2)); ART.preload(this); }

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
    this.hint = addText(this, 730, 90, '', 21, THEME.ink, { fontStyle: '600', stroke: '#ffffff', strokeThickness: 6 }).setOrigin(0.5).setDepth(10);

    this.clearBtn = addButton(this, 222, 686, 150, 46, '✕ Clear list', { size: 20, onClick: () => this.clearQueue() }).setDepth(11).setVisible(false);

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
    const v = this.view, g = this.add.graphics().setDepth(0);
    // the wall and floor reach past the stage edges, so wide screens have no gaps
    g.fillStyle(0xffe3c6).fillRect(v.x - 10, v.y - 10, v.w + 20, 320 - v.y);
    g.fillStyle(0xc98a4f).fillRect(v.x - 10, 246, v.w + 20, 46);
    g.fillStyle(0xa8683a).fillRect(v.x - 10, 292, v.w + 20, 16);
    g.fillStyle(0xf9ecdb).fillRect(v.x - 10, 306, v.w + 20, v.y + v.h - 296);
    // carry the floor's checkers past the stage edges too
    g.fillStyle(0xf1dcc3);
    for (let y = 306, r = 0; y < v.y + v.h; y += 64, r++) {
      for (let x = -64, c = -1; x > v.x - 74; x -= 64, c--) if ((r + c + 64) % 2) g.fillRect(x, y, 64, 64);
      for (let x = 1280, c = 20; x < v.x + v.w + 10; x += 64, c++) if ((r + c) % 2) g.fillRect(x, y, 64, 64);
      if (y + 64 > 720) for (let x = 0, c = 0; x < 1280; x += 64, c++) if ((r + c) % 2) g.fillRect(x, Math.max(y, 720), 64, y + 64 - Math.max(y, 720));
    }
    this.add.image(640, 360, 'room').setDisplaySize(1280, 720).setDepth(0);
    this.doorSign = addText(this, 70, 178, 'OPEN', 22, '#ffffff', { fontStyle: '600', backgroundColor: THEME.mintDark, padding: { x: 8, y: 2 } }).setOrigin(0.5).setDepth(1);

    if (Save.has('lights')) this.drawFairyLights();
    if (Save.has('chairs')) this.drawRadio();

    const empty = this.add.graphics().setDepth(1);
    const spare = (x, y, w, h, r) => empty.lineStyle(3, 0xe0c9b3, 0.9).strokeRoundedRect(x, y, w, h, r);
    // ovens (they look fancier as they get faster), the trash bin, dough makers
    const ovenLook = 'oven-' + Math.min(2, Save.level('ovenSpeed'));
    OVENS.forEach((o, i) => {
      if (i >= this.nOvens) return spare(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h, 22);
      this.add.image(o.x, o.y, ovenLook).setOrigin(0.5, 64 / 140).setDisplaySize(176, 140).setDepth(1);
    });
    this.add.image(TRASH.x, TRASH.y - 8, 'trash').setDisplaySize(78, 112).setDepth(1);
    MAKERS.forEach((m, i) => {
      if (i >= this.nMakers) return spare(m.x - m.w / 2, m.y - m.h / 2, m.w, m.h, 18);
      this.add.image(m.x, m.y, 'maker').setOrigin(0.5, 48 / 104).setDisplaySize(150, 104).setDepth(1);
    });
    // size buttons on each dough maker
    this.makers.forEach(m => {
      m.buttons = [1, 2, 4].map((size, k) => ({ size, x: m.x - 50 + k * 50, y: m.y + m.h / 2 + 22, w: 46, h: 40 }));
      m.buttons.forEach(b => this.add.image(b.x, b.y, 'sizebtn-' + b.size).setOrigin(0.5, 20 / 44).setDisplaySize(46, 44).setDepth(1));
    });

    // topping tables (in front of the chef), with a bin for each topping
    TABLES.forEach((t, i) => {
      if (i >= this.nTables) { this.add.graphics().setDepth(5).lineStyle(3, 0xe0c9b3, 0.9).strokeRoundedRect(t.x, t.y, t.w, t.h, 18); return; }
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
        // a little heap: a few pieces in the tall bins, one in the short ones
        const n = b.h > 60 ? 3 : 1, sz = b.h > 60 ? 34 : 32;
        for (let j = 0; j < n; j++) {
          const yy = n === 1 ? b.y : b.y - 18 + j * 18;
          this.add.image(b.x + (j === 1 ? 3 : -2), yy, 'top-' + b.id).setDisplaySize(sz, sz).setRotation(j * 2.1 + 0.3).setDepth(5.1);
        }
      });
    });
  }

  // A string of fairy lights along the top of the wall (decor from the shop).
  drawFairyLights() {
    const wire = this.add.graphics().setDepth(0.6), glow = this.add.graphics().setDepth(0.6);
    const cols = [0xffd166, 0xff8fab, 0x7bd3b6, 0xa0c4ff, 0xffa96b];
    const v = this.view, x0 = Math.max(v.x, -40) + 6, x1 = Math.min(v.x + v.w, 1320);
    let k = 0;
    for (let x = x0; x < x1; x += 96) {
      const mid = x + 48, sag = 22;
      wire.lineStyle(2, 0x7a5a3a, 0.8).beginPath();
      const pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push({ x: x + 96 * t, y: 78 + sag * 4 * t * (1 - t) }); }
      wire.strokePoints(pts);
      [0.25, 0.5, 0.75].forEach(t => {
        const bx = x + 96 * t, by = 78 + sag * 4 * t * (1 - t) + 7, c = cols[k++ % cols.length];
        glow.fillStyle(c, 0.35).fillCircle(bx, by, 10);
        wire.fillStyle(0x7a5a3a).fillRect(bx - 2.5, by - 9, 5, 4);
        wire.fillStyle(c).fillEllipse(bx, by, 9, 12);
        wire.fillStyle(0xffffff, 0.7).fillCircle(bx - 1.5, by - 2, 1.6);
      });
      void mid;
    }
    this.tweens.add({ targets: glow, alpha: 0.35, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  // The Cozy Radio (decor from the shop; its save id is still 'chairs'): it sits on the counter by the
  // door, between the chalkboard and the first oven, with little music notes drifting up from it.
  drawRadio() {
    const x = 364, y = 256;   // clear of the first order bubble, just in front of the first oven
    this.add.image(x, y, 'radio').setOrigin(0.5, 1).setDisplaySize(78, 68).setDepth(2.5);
    this.time.addEvent({ delay: 1400, loop: true, callback: () => {
      if (this.paused) return;
      const n = addText(this, x - 12 + Math.random() * 28, y - 58, Phaser.Utils.Array.GetRandom(['♪', '♫', '♪']), 22, '#7a5a3a').setOrigin(0.5).setDepth(2.6).setAlpha(0);
      this.tweens.add({ targets: n, y: n.y - 46, x: n.x + (Math.random() * 24 - 12), alpha: { from: 0.9, to: 0 }, duration: 2400, ease: 'Sine.Out', onComplete: () => n.destroy() });
    } });
  }

  // Between days: every station that can be upgraded shows a price tag. Tap one to buy it.
  buildUpgradeTags() {
    const tag = (id, x, y) => {
      const u = UPGRADES.find(q => q.id === id), lvl = Save.level(id);
      if (!u || lvl >= u.prices.length) return;
      const price = u.prices[lvl], afford = Save.coins >= price;
      const c = this.add.container(x, y).setDepth(12);
      const cap = addText(this, 0, -34, u.name, 19, THEME.ink, { fontStyle: '600', stroke: '#ffffff', strokeThickness: 6 }).setOrigin(0.5);
      const b = addButton(this, 0, 4, 124, 48, '', {
        fill: afford ? THEME.mint : '#f3e6da', edge: afford ? THEME.mintDark : THEME.cardEdge,
        onClick: () => this.buyHere(u, price, x, y),
      });
      const cg = this.add.graphics();
      drawCoin(cg, -34, 0, 13);
      b.add(cg);
      b.label.setText(String(price)).setX(12).setFontSize(26).setColor(afford ? '#ffffff' : THEME.inkSoft);
      if (!afford) b.enabled = false;
      c.add([cap, b]);
      if (afford) this.tweens.add({ targets: c, y: y - 5, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    };
    if (this.nOvens < 3) tag('oven', OVENS[this.nOvens].x, OVENS[this.nOvens].y + 4);
    tag('ovenSpeed', OVENS[0].x, OVENS[0].y + 14);
    if (this.nMakers < 3) tag('dough', MAKERS[this.nMakers].x, MAKERS[this.nMakers].y + 14);
    tag('doughSpeed', MAKERS[0].x, MAKERS[0].y + 14);
    if (this.nTables < 3) tag('table', TABLES[this.nTables].x + 113, TABLES[this.nTables].y + 66);
    tag('topSpeed', TABLES[0].x + 113, TABLES[0].y + 66);
    tag('shoes', 586, 470);
    tag('tray', 814, 470);
    tag('chairs', 356, 330);
    tag('lights', 246, 160);
    this.hint.setText('Tap a price tag to upgrade your kitchen!\nNew toppings and decor are in the Shop.').setPosition(700, 534).setAlign('center');
  }

  buyHere(u, price, x, y) {
    if (!Save.buy(u.id, price)) return;
    Sfx.coin(0); Sfx.coin(1); Sfx.yay();
    sparkleBurst(this, x, y, 18, [THEME.sun, THEME.red, THEME.mint, '#ffffff'], 120);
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
        TOP_SPOTS[p.size].forEach(([dx, dy], i) => {
          const t = this.add.image((ox + dx) * 72, (oy + dy) * 72, 'top-' + p.tops[i % p.tops.length]).setDisplaySize(42, 42).setRotation(i * 1.7);
          tops.push(t);
        });
        c.add(tops);
      }
      v = { c, raw, baked, tops, sig };
      this.pviews.set(key, v);
    }
    const L = look || { golden: 0, smoke: 0, burnt: false };
    v.baked.setAlpha(L.burnt ? 1 : L.golden);
    const tint = L.burnt ? 0x5a3a26 : L.smoke > 0 ? lerpColor(0xffffff, 0x9a8070, L.smoke) : 0xffffff;
    [v.raw, v.baked, ...v.tops].forEach(im => im.setTint(tint));
    v.c.setPosition(x, y).setScale(r / 72).setDepth(depth).setVisible(true);
    v.stamp = this.frameNo;
    return v;
  }

  // What a customer wants, shown in their order bubble.
  orderView(c, x, y) {
    const key = 'order' + c.id;
    let v = this.pviews.get(key);
    if (!v) {
      const box = this.add.container(0, 0);
      const base = this.add.image(32, -(c.size === 2 ? 2 : 0), 'pizza-' + c.size + '-baked').setDisplaySize(160 * 20 / 72, 160 * 20 / 72);
      box.add(base);
      c.tops.forEach((id, i) => box.add(this.add.image(82 + i * 40, 0, 'top-' + id).setDisplaySize(38, 38).setRotation(0.3)));
      v = { c: box, sig: '' };
      this.pviews.set(key, v);
    }
    v.c.setPosition(x, y).setDepth(7.5).setVisible(true);
    v.stamp = this.frameNo;
  }

  buildTopBar() {
    const g = this.add.graphics().setDepth(8);
    const v = this.view;
    g.fillStyle(0x000000, 0.06).fillRect(v.x - 10, 0, v.w + 20, 76);
    g.fillStyle(hex(THEME.card)).fillRect(v.x - 10, v.y - 10, v.w + 20, 82 - v.y);
    g.lineStyle(3, hex(THEME.cardEdge)).lineBetween(v.x - 10, 72, v.x + v.w + 10, 72);
    const up = this.mode === 'upgrade', dayName = this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN;
    addButton(this, 64, 36, 104, 50, up ? '‹ Days' : 'Menu', { size: 23, onClick: () => up ? goTo(this, 'Days') : this.showMenu() }).setDepth(11);
    let lx = 132;
    if (!up) {
      // a pause button, always in view
      const pb = addButton(this, 156, 36, 52, 50, '', { onClick: () => this.showMenu() }).setDepth(11);
      const pg = this.add.graphics();
      pg.fillStyle(hex(THEME.ink)).fillRoundedRect(-10, -11, 7, 22, 2).fillRoundedRect(3, -11, 7, 22, 2);
      pb.add(pg);
      lx = 196;
    }
    const label = up ? 'Get ready for ' + dayName : this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN + ' · ' + this.day.title;
    addText(this, lx, 36, label, 25, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5).setDepth(9);
    if (up) {
      addButton(this, 700, 36, 150, 50, 'Shop', { size: 23, fill: THEME.sun, edge: THEME.sunDark,
        onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: this.dayN, mode: 'upgrade' } }) }).setDepth(11);
      addButton(this, 910, 36, 240, 50, 'Start ' + dayName + ' ›', { size: 23, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
        onClick: () => goTo(this, 'Kitchen', { day: this.dayN }) }).setDepth(11);
    }
    // goal bar
    this.goalText = addText(this, 790, 36, '', 19, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    this.coinText = addText(this, 1214, 36, '0', 28, THEME.ink, { fontStyle: '600' }).setOrigin(1, 0.5).setDepth(10);
    const cg = this.add.graphics().setDepth(9);
    drawCoin(cg, 1130, 36, 17);
    this.streakText = addText(this, 1012, 36, '', 21, THEME.redDark, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    this.streakIcon = hiIcon(this, 986, 35, 'fire', 24).setDepth(10); this.streakIcon.wantVisible = false;
  }

  buildChef() {
    this.chef = { x: 700, y: 440, dir: 1, phase: 0, walking: false, say: null };
    this.chefC = this.add.container(this.chef.x, this.chef.y).setDepth(4);
    // Rory's picture: 360 picture-units tall, shown 190 stage pixels tall, feet at the container's origin
    this.roryScale = RORY_HEIGHT / RORY.H;
    this.rory = this.add.image(0, 0, 'rory-idle').setOrigin(0.5, (RORY.FEET - RORY.TOP) / RORY.H).setDisplaySize(RORY.W * this.roryScale, RORY_HEIGHT);
    this.chefC.add(this.rory);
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
    const S = SPOTS[spot];
    c.img = this.add.image(-12, 0, ART.critterKey(who, 'wait')).setDisplaySize(ART.CUST_W, ART.CUST_H).setOrigin(0.5, ART.CUST_OY);
    c.box = this.add.container(-60, S.y, [c.img]).setDepth(3 + spot * 0.01);   // lower in the line = in front
    if (critic) c.box.add(this.add.image(-12, 0, 'critic').setDisplaySize(ART.CUST_W, ART.CUST_H).setOrigin(0.5, ART.CUST_OY));
    this.drawCustomer(c);
    c.x = -60;
    this.customers.push(c);
    Sfx.bell();
    return true;
  }

  drawCustomer(c) {
    const key = ART.critterKey(c.who, c.mood);
    if (c.img.texture.key !== key) c.img.setTexture(key);
  }

  hearts(c) { return Phaser.Math.Clamp(Math.ceil(5 * (1 - c.waited / c.patience)), 0, 5); }

  setMood(c, mood) { if (c.mood !== mood) { c.mood = mood; this.drawCustomer(c); } }

  customerLeaves(c, happy) {
    c.state = 'leaving';
    this.spots[c.spot] = null;
    this.setMood(c, happy ? (this.hearts(c) >= 4 ? 'wow' : 'happy') : 'grumpy');
    const line = happy ? Phaser.Utils.Array.GetRandom(THANKS_LINES) : Phaser.Utils.Array.GetRandom(HUFF_LINES);
    this.say(SPOTS[c.spot].x + 60, SPOTS[c.spot].y - 46, line, happy ? THEME.mintDark : THEME.redDark);
    c.t = -0.7;   // a moment to say thanks (or hmph) before walking out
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
    if (list.length >= 9) { Sfx.nope(); this.chefSays('Slow down, I\'ve only got four paws!'); return; }
    this.queue.push(job);
    Sfx.click();
  }

  jobAt(x, y) {
    const inR = (r, px = 0) => x >= r.x - r.w / 2 - px && x <= r.x + r.w / 2 + px && y >= r.y - r.h / 2 - px && y <= r.y + r.h / 2 + px;
    // customers
    for (const c of this.customers) {
      if (c.state !== 'waiting' && c.state !== 'thinking') continue;
      const S = SPOTS[c.spot];
      if (x > 26 && x < 340 && y > S.y - 62 && y < S.y + 54) return this.job('serve', { c }, S.x + 36, S.y - 54);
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
    if (this.streak === 3) { this.say(640, 260, 'Hot streak!', THEME.red, 40); Sfx.yay(); }
    Sfx.coin(0); Sfx.coin(1);
    this.customerLeaves(c, true);
    void p;
  }

  // ---------- speech and little popups ----------

  say(x, y, str, color, size = 24) {
    const t = addText(this, x, y, str, size, color || THEME.ink, { fontStyle: '600', stroke: '#ffffff', strokeThickness: 6 }).setOrigin(0.5).setDepth(12);
    this.tweens.add({ targets: t, y: y - 40, alpha: 0, delay: 700, duration: 700, onComplete: () => t.destroy() });
  }

  chefSays(str) {
    if (this.chef.say) this.chef.say.destroy();
    const t = this.chef.say = addText(this, this.chef.x, this.chef.y - RORY_HEIGHT - 26, str, 20, THEME.ink, {
      fontStyle: '600', backgroundColor: '#ffffff', padding: { x: 10, y: 5 },
    }).setOrigin(0.5).setDepth(12);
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
    const o = this.overlay(560, 360);
    o.add(addText(this, 640, 240, this.dayN === 11 ? 'Free Play' : 'Day ' + this.dayN, 52, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 640, 296, d.title, 30, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 640, 352, d.tip, 22, THEME.inkSoft, { align: 'center', wordWrap: { width: 470 } }).setOrigin(0.5));
    o.add(addText(this, 640, 410, 'Goal: ' + d.goal + ' coins', 24, THEME.ink).setOrigin(0.5));
    o.add(addButton(this, 640, 476, 300, 70, 'Open the doors!', {
      size: 30, fill: THEME.red, edge: THEME.redDark, color: '#ffffff',
      onClick: () => { o.destroy(); this.paused = false; },
    }));
  }

  showMenu() {
    if (this.ended || this.paused) return;
    this.paused = true;
    Sfx.click();
    const o = this.menuO = this.overlay(420, 410);
    o.add(addText(this, 640, 204, 'Paused', 44, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addButton(this, 640, 278, 280, 62, 'Keep cooking', { size: 26, fill: THEME.mint, edge: THEME.mintDark, color: '#ffffff', onClick: () => this.resume() }));
    o.add(addButton(this, 640, 354, 280, 62, 'Restart day', { size: 26, onClick: () => goTo(this, 'Kitchen', { day: this.dayN }) }));
    o.add(addButton(this, 640, 430, 280, 62, 'Quit to days', { size: 26, onClick: () => goTo(this, 'Days') }));
    o.add(addMuteButton(this, 600, 508).setDepth(0));
    o.add(addMusicButton(this, 680, 508).setDepth(0));
  }

  resume() {
    if (this.menuO) { this.menuO.destroy(); this.menuO = null; }
    this.paused = false;
  }

  overlay(w, h) {
    const c = this.add.container(0, 0).setDepth(20);
    const g = this.add.graphics();
    const v = this.view;
    g.fillStyle(0x5a3d3a, 0.35).fillRect(v.x - 10, v.y - 10, v.w + 20, v.h + 20);
    drawCard(g, 640 - w / 2, 360 - h / 2, w, h, { r: 30 });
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
    const o = this.overlay(600, 470);
    o.add(addText(this, 640, 176, stars === 3 ? 'Great job, Chef Rory!' : stars === 2 ? 'Nice work!' : 'Phew, what a day!', 42, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    const sg = this.add.graphics();
    for (let i = 0; i < 3; i++) drawStar(sg, 580 + i * 60, 240, 24, i < stars);
    o.add(sg);
    const lines = [
      'Customers served: ' + this.served + (this.lost ? '   ·   left hungry: ' + this.lost : ''),
      'Coins earned: ' + this.earned + '   (goal ' + d.goal + ')',
      'Best hot streak: ' + this.bestStreak,
    ];
    o.add(addText(this, 640, 318, lines.join('\n'), 24, THEME.ink, { align: 'center', lineSpacing: 10 }).setOrigin(0.5));
    const nextN = this.dayN === 10 ? 11 : this.dayN === 11 ? 11 : this.dayN + 1;
    o.add(addButton(this, 640, 432, 300, 66, this.dayN >= 10 ? 'Play Free Play' : 'Next day ›', {
      size: 28, fill: THEME.red, edge: THEME.redDark, color: '#ffffff', onClick: () => goTo(this, 'Kitchen', { day: nextN, mode: 'upgrade' }),
    }));
    o.add(addButton(this, 548, 520, 170, 58, 'Shop', { size: 24, fill: THEME.sun, edge: THEME.sunDark, onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: nextN, mode: 'upgrade' } }) }));
    o.add(addButton(this, 732, 520, 170, 58, 'All days', { size: 24, onClick: () => goTo(this, 'Days') }));
    if (stars === 3) { Sfx.win(); confetti(this, [THEME.red, THEME.sun, THEME.mint, '#ffffff']); } else Sfx.yay();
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
        this.doorSign.setText('CLOSED').setBackgroundColor(THEME.redDark);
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
        if (c.x >= SPOTS[c.spot].x) { c.state = 'thinking'; c.t = 0; }
      } else if (c.state === 'leaving') {
        c.t += dt;
        if (c.t > 0) { c.x -= 300 * dt; c.box.x = c.x; }
        if (c.x < -90) { c.box.destroy(); this.customers = this.customers.filter(o => o !== c); }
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
    // pick Rory's picture: standing or a walking step, paws free or carrying
    const carrying = this.hands.length > 0;
    const step = Math.floor(ch.phase / Math.PI) % 2 === 0 ? 'A' : 'B';
    const key = 'rory-' + (carrying ? 'carry' : ch.walking ? 'walk' : 'idle') + (ch.walking ? step : '');
    if (this.rory.texture.key !== key && this.textures.exists(key)) this.rory.setTexture(key);
    this.rory.y = ch.walking ? -Math.abs(Math.sin(ch.phase)) * 4 : a && a.phase === 'work' ? -Math.abs(Math.sin(this.clock * 18)) * 3 : 0;
    if (ch.say && ch.say.active) ch.say.setPosition(ch.x, ch.y - RORY_HEIGHT - 26);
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
    const bt = this.bakeTime;
    this.frameNo++;

    // oven contents: pizzas side by side, four quarters wide
    for (const o of this.ovens) {
      const w = ovenWindow(o), unit = w.w / 4;
      const baking = o.pizzas.length > 0;
      g.fillStyle(0xff8a3d, baking ? 0.55 : 0.18).fillRoundedRect(w.x, w.y, w.w, w.h, 10);
      let ux = 0;
      for (const p of o.pizzas) {
        const cx = w.x + (ux + p.size / 2) * unit, cy = w.y + w.h / 2 + 2;
        const r = p.size === 4 ? 32 : p.size === 2 ? 32 : 30;
        const L = bakeLook(p, bt);
        this.pizzaView(p, p, cx, cy, r, L, 2.5);
        p.hit = { x: cx, y: cy, w: unit * p.size, h: w.h };
        // a little light above each pizza: red = baking, green = done, flashing when smoking
        const lightX = cx, lightY = o.y - o.h / 2 + 30;
        const flash = L.smoke > 0 && Math.floor(this.clock * 6) % 2 === 0;
        g.fillStyle(L.burnt ? 0x3a2a2a : L.done ? (flash ? 0xffffff : 0x4cd964) : 0xff5a5a).fillCircle(lightX + 18, lightY, 7);
        if (!L.done) {
          // bake progress ring
          g.lineStyle(4, 0xffffff, 0.9).beginPath();
          g.arc(lightX + 18, lightY, 11, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (p.cooked / bt), false);
          g.strokePath();
        }
        if (L.smoke > 0 || L.burnt) {
          const n = L.burnt ? 5 : 3;
          for (let i = 0; i < n; i++) {
            const t = (this.clock * 0.8 + i / n) % 1;
            f.fillStyle(0x6b6b6b, (1 - t) * (L.burnt ? 0.6 : 0.4)).fillCircle(cx + Math.sin(t * 6 + i) * 10, o.y - o.h / 2 - t * 50, 8 + t * 10);
          }
        }
        ux += p.size;
      }
    }

    // dough makers: progress ring and the ready base
    for (const m of this.makers) {
      if (m.making) {
        const k = m.making.t / m.making.total;
        g.fillStyle(0xffffff, 0.9).fillCircle(m.x + 52, m.y - 26, 15);
        g.fillStyle(0x5c9e88).beginPath(); g.slice(m.x + 52, m.y - 26, 15, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k, false).fillPath();
        g.fillStyle(0xffffff, 0.8).fillCircle(m.x - 6, m.y + 6, 20 + Math.sin(this.clock * 12) * 3);
      }
      if (m.ready) this.pizzaView(m.ready, m.ready, m.x - 6, m.y + 6, 30, bakeLook(m.ready, bt), 2.5);
    }

    // tables
    for (const t of this.tables) {
      if (t.pizza) this.pizzaView(t.pizza, t.pizza, t.x + 58, t.y + 54, 40, bakeLook(t.pizza, bt), 5.5);
    }

    // what Rory is holding, between his paws (a second pizza stacks on top)
    const rk = this.roryScale, ch = this.chef;
    this.hands.forEach((p, i) => {
      this.pizzaView(p, p, ch.x, ch.y + (194 - RORY.FEET) * rk - i * 20 + this.rory.y, 30, bakeLook(p, bt), this.chefC.depth + 0.5 + i * 0.01);
    });

    // customers' order bubbles and hearts
    for (const c of this.customers) {
      if (c.state === 'walking' || c.state === 'leaving') continue;
      const S = SPOTS[c.spot];
      const bx = 140, by = S.y - 44, bw = 190, bh = 64;
      f.fillStyle(0x000000, 0.08).fillRoundedRect(bx, by + 4, bw, bh, 18);
      f.fillStyle(0xffffff).fillRoundedRect(bx, by, bw, bh, 18);
      f.fillTriangle(bx + 2, by + 34, bx - 14, by + 46, bx + 14, by + 46);
      f.lineStyle(2.5, c.critic ? 0xc9a227 : hex(THEME.cardEdge)).strokeRoundedRect(bx, by, bw, bh, 18);
      if (c.state === 'thinking') {
        for (let i = 0; i < 3; i++) f.fillStyle(0xa3807a, (Math.floor(this.clock * 4) % 3) === i ? 1 : 0.35).fillCircle(bx + 70 + i * 24, by + bh / 2, 7);
        continue;
      }
      this.orderView(c, bx, by + bh / 2);
      const h = this.hearts(c);
      for (let i = 0; i < 5; i++) drawMiniHeart(f, bx + 22 + i * 22, by + bh + 14, 6.5, i < h);
      if (h <= 1 && Math.floor(this.clock * 3) % 2 === 0) f.lineStyle(3, hex(THEME.red), 0.8).strokeRoundedRect(bx - 3, by - 3, bw + 6, bh + 6, 20);
    }

    // a ring showing how far along the sprinkling is
    const a = this.cur;
    if (a && a.phase === 'work' && a.t) {
      const k2 = 1 - a.left / a.total, x = a.t.x + 58, y = a.t.y + 4;
      u.fillStyle(0xffffff).fillCircle(x, y, 15);
      u.fillStyle(hex(THEME.mint)).beginPath(); u.slice(x, y, 13, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k2, false); u.fillPath();
      u.lineStyle(2.5, hex(THEME.mintDark)).strokeCircle(x, y, 15);
    }

    // the chef's job list: numbered badges
    const list = this.jobList();
    const seen = {};
    list.forEach((a, i) => {
      const key = Math.round(a.bx) + ',' + Math.round(a.by);
      const k = seen[key] = (seen[key] || 0) + 1;
      const x = a.bx + (k - 1) * 20, y = a.by;
      u.fillStyle(0x000000, 0.15).fillCircle(x, y + 2, 15);
      u.fillStyle(a.waiting ? hex(THEME.sunDark) : 0x2d7fb8).fillCircle(x, y, 15);
      u.lineStyle(2.5, 0xffffff).strokeCircle(x, y, 15);
      let t = this.badgeTexts[i];
      if (!t) t = this.badgeTexts[i] = addText(this, 0, 0, '', 18, '#ffffff', { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
      t.setText(String(i + 1)).setPosition(x, y).setVisible(true);
      a.bx2 = x;
    });
    for (let i = list.length; i < this.badgeTexts.length; i++) this.badgeTexts[i].setVisible(false);
    this.clearBtn.setVisible(list.length > 1 && !this.ended);

    // top bar: clock, goal bar, coins, streak (between days: just your coins)
    if (this.mode === 'upgrade') { this.coinText.setText(String(Save.coins)); this.goalText.setText(''); }
    else {
    const d = this.day, k = Phaser.Math.Clamp(this.clock / d.dur, 0, 1);
    u.fillStyle(0xffffff).fillCircle(612, 36, 24);
    u.lineStyle(3, hex(THEME.cardEdge)).strokeCircle(612, 36, 24);
    if (k > 0) { u.fillStyle(this.doorClosed ? hex(THEME.redDark) : hex(THEME.sun)).beginPath(); u.slice(612, 36, 21, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k, false); u.fillPath(); }
    const gx = 660, gw = 260, gk = Phaser.Math.Clamp(this.earned / d.goal, 0, 1);
    u.fillStyle(0xf1e3d6).fillRoundedRect(gx, 22, gw, 28, 14);
    if (gk > 0) u.fillStyle(gk >= 1 ? hex(THEME.mint) : hex(THEME.sun)).fillRoundedRect(gx, 22, Math.max(28, gw * gk), 28, 14);
    this.goalText.setText('Goal ' + this.earned + ' / ' + d.goal);
    this.coinText.setText(String(this.earned));
    this.streakText.setText(this.streak >= 3 ? 'x' + this.streak : '');
    this.streakIcon.wantVisible = this.streak >= 3;
    if (this.streakIcon.texture.key !== '__WHITE') { this.streakIcon.setVisible(this.streak >= 3); this.streakIcon.x = this.streakText.x - this.streakText.width / 2 - 16; }
    }

    // clear away pizza pictures that weren't shown this frame (eaten, trashed, or left with a customer)
    for (const [key, v] of this.pviews) if (v.stamp !== this.frameNo) { v.c.destroy(); this.pviews.delete(key); }
  }
}
