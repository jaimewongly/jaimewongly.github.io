// The busy kitchen: customers line up, Chef Lion runs between the dough makers,
// topping tables and ovens, and you tap to give him a list of jobs.
// Everything is drawn in the arcade's house style: the kitchen from js/pizza-art.js,
// Lion and his customers (the arcade's cast) from js/pizza-cast.js.

const STAGE_W = 1280, STAGE_H = 720;

// Where everything lives on the 1280 x 720 stage (a phone held sideways shows it at about half
// size, so things to tap are made as big as the room allows).
// The kitchen is laid out wider than the other screens (1388 x 720): a phone held sideways has room
// to spare at the sides, and the things to tap need it.
// It's drawn from the mat's left edge (x 4) to the dough boards' right edge (x 1404); the camera fits
// that span with a margin either side, and pins the top bar to the top of the screen.
const ROOM_W = 1424, ROOM_MID = 704;
const WALL_Y = 258;                                                    // where the wall meets the floor
// where each customer in the line stands (their feet): a little to the left, then a little to the right
// (the friends are Lion's size, so the four places use the whole height of the mat, a step apart)
const SPOTS = [366, 480, 594, 708].map((y, i) => ({ x: i % 2 ? 98 : 68, y }));
const DOOR = { x: 296, y: 262 };                                       // where they come in
const BUBBLE = { x: 160, w: 192, h: 90 };                              // their order bubbles
const COUNTER_X = 356, SIDE_X = 1132;                                  // the counter's left end, and where it turns down the side
const LANE_Y = 420;                                                    // the lane the chef walks along
const OVENS = [540, 776, 1012].map(x => ({ x, y: 181, w: 232, h: 150 }));
// dough stations, one under the other down the side counter
// (each board is as wide as the counter allows and its three balls of dough sit BALL_GAP apart, so each
// one is a full-size thing to tap on a phone: 100 stage units is about 50 px)
const MAKERS = [344, 468, 592].map(y => ({ x: 1268, y, w: 272, h: 108 }));
const BALL_GAP = 100, MAKER_ROW = 124;                                 // ...and the boards are MAKER_ROW apart: a board's taps reach halfway to the next
const HELD_SEEN = 38, HELD_HIT = 52;                                   // a pizza in Lion's paws: how big it's drawn (its radius), and how far out a tap on it counts
const TABLES = [360, 612, 864].map(x => ({ x, y: 426, w: 250, h: 264 }));
const TRASH = { x: 1082, y: 330, w: 64, h: 92 };
// The warming rack, in the corner where the oven counter meets the dough counter: a little hot cupboard with
// two bays where anything Lion carries can wait (rolled dough, a topped pizza, a baked one; not a burnt one).
// Nothing changes on the rack: dough stays dough, and a baked pizza is out of the oven, so it never burns.
const PASS = { x: 1268, y: 235, w: 256, h: 96, slots: [1210, 1326], foot: 289 };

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

const UPRIGHT = window.matchMedia('(orientation: portrait) and (max-width: 1100px)');   // phones and iPads held upright (the turn-sideways screen shows)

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

function ovenWindow(o) { return { x: o.x - 97, y: o.y - 21, w: 194, h: 80 }; }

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
    // the day you're at in the run (a day and how busy it is can also be asked for by name: the test tools do)
    const run = Save.run();
    this.dayN = (data && data.day) || run.day;
    this.mode = (data && data.mode) || 'play';
    this.day = dayPlan((data && data.level) || (this.dayN === run.day ? run.level : this.dayN), this.dayN);
  }

  restartData() { return { day: this.dayN, level: this.day.level, mode: this.mode }; }

  preload() { PIZZA_ART.preload(this); PIZZA_CAST.preloadChef(this, 330 * Math.min(2.5, PIZZA_ART.RES)); }

  create() {
    this.fitRoom();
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
    this.makers = MAKERS.slice(0, this.nMakers).map(m => Object.assign({}, m));   // (each of a board's three places rolls and keeps its own dough: see m.cells)
    this.tables = TABLES.slice(0, this.nTables).map(t => Object.assign({ pizza: null }, t));
    this.pass = [null, null];   // what's waiting on the warming rack
    this.customers = [];
    this.spots = SPOTS.map(() => null);
    this.hands = [];
    this.queue = [];
    this.cur = null;
    this.pviews = new Map();   // pizza pictures on screen, by pizza
    this.frameNo = 0;

    this.buildRoom();
    const n0 = this.children.list.length;
    this.buildTopBar();
    this.pinTop(this.children.list.slice(n0));
    this.buildChef();

    this.dynBack = this.add.graphics().setDepth(2);
    this.dynMarks = this.add.graphics().setDepth(2.7);   // the marks on baking pizzas (over them)
    this.dynFront = this.add.graphics().setDepth(7);
    this.ui = this.add.graphics().setDepth(9);
    this.badgeTexts = [];
    // the how-to line for the first days: on the side counter at the end of the dough counter, clear of Lion
    // (or pinned to the counter front, once all three boards are in)
    this.hint = this.chip(OVENS[1].x, WALL_Y + 37, 20);
    if (this.nMakers < 3) { this.hint.wrap = 236; this.hint.setPosition(MAKERS[0].x, MAKERS[2].y + 6); }

    // "Clear list" sits beside the pause button, in place of the day's name, while there's a list to clear
    this.clearBtn = addButton(this, 196, 35, 176, 58, 'Clear list', { size: 22, onClick: () => this.clearQueue() }).setDepth(11).setVisible(false);
    this.clearBtn.add(addGlyph(this, -62, 0, 'cross', 24)); this.clearBtn.label.setX(14);
    this.clearBtn.input.hitArea.height += 14;   // its tap area hangs down below the bar, like the pause button's
    this.pinTop([this.clearBtn]);

    this.input.on('pointerdown', p => this.tap(p.worldX, p.worldY));
    // P, Esc or the space bar pause and unpause
    this.input.keyboard.on('keydown', e => {
      if (!['p', 'P', 'Escape', ' '].includes(e.key) || this.mode !== 'play' || this.ended) return;
      if (this.menuO) this.resume(); else this.showMenu();
    });
    if (this.mode === 'upgrade') this.buildUpgradeTags(); else this.showDayIntro();
  }

  onResize() { this.fitRoom(); }

  // Fit the kitchen to the screen's safe area (clear of the notch and the home bar): centred on what's drawn.
  // The top bar always sits at the top of the screen. On a taller screen than a phone's (an iPad), the
  // kitchen sits in the middle of the height under it, so the spare room is shared above and below
  // instead of all going to the floor.
  fitRoom() {
    const v = fitCamera(this, ROOM_W, STAGE_H), sf = this.safe;
    v.x += ROOM_MID - ROOM_W / 2;
    const spare = v.h - sf.t - sf.b - STAGE_H;   // phones have little or none: their kitchen stays at the top as before
    v.y = -sf.t - (spare > 150 ? spare / 2 : 0);
    this.cameras.main.setScroll(v.x, v.y);
    this.hudY = v.y + sf.t;   // where the top bar goes: the top of the safe area
    if (this.hud) this.hud.forEach(o => { if (o.scene) o.y = o.hudBase + this.hudY; });
    return v;
  }
  // the top bar's pieces follow the top of the screen (see fitRoom)
  pinTop(list) {
    this.hud = (this.hud || []).concat(list);
    list.forEach(o => { o.hudBase = o.y; o.y += this.hudY || 0; });
  }

  // ---------- building the room ----------

  buildRoom() {
    const v = this.view, g = this.add.graphics().setDepth(0), A = PIZZA_ART.C, up = this.mode === 'upgrade';
    const x0 = v.x - 10, ww = v.w + 20, x1 = x0 + ww, bottom = v.y + v.h + 10;
    // Flat bands, edge to edge (so wide phones have no gaps). The wall, with a tiled wainscot under a rail:
    g.fillStyle(hex(A.wall)).fillRect(x0, v.y - 10, ww, WALL_Y + 10 - v.y);
    g.fillStyle(hex(A.wallBand)).fillRect(x0, 164, ww, WALL_Y - 164);
    g.lineStyle(3, hex(A.tileLine)).lineBetween(x0, 210, x1, 210);
    for (let r = 0; r < 2; r++) for (let x = Math.floor(x0 / 96) * 96 + (r ? 48 : 0); x < x1; x += 96) g.lineBetween(x, 167 + r * 45, x, 209 + r * 46);
    g.fillStyle(hex(A.woodLight)).fillRect(x0, 154, ww, 11);
    g.lineStyle(3, OLN).lineBetween(x0, 154, x1, 154).lineBetween(x0, 165, x1, 165);
    // the floor: big quiet tiles, with a little tomato diamond where every other set of corners meets
    g.fillStyle(hex(A.floor)).fillRect(x0, WALL_Y, ww, bottom - WALL_Y);
    g.lineStyle(2.5, hex(A.floorLine));
    const T = 142, fx0 = Math.floor(x0 / T) * T + 20;
    for (let y = WALL_Y + T - 30; y < bottom; y += T) g.lineBetween(x0, y, x1, y);
    for (let x = fx0; x < x1; x += T) g.lineBetween(x, WALL_Y + 3, x, bottom);
    g.fillStyle(0xeea698);
    for (let x = fx0, i = 0; x < x1; x += T, i++) for (let y = WALL_Y + T - 30, j = 0; y < bottom; y += T, j++) {
      if ((i + j) % 2) continue;
      g.fillPoints([{ x, y: y - 9 }, { x: x + 9, y }, { x, y: y + 9 }, { x: x - 9, y }], true);
    }
    // the counter along the back wall, for the ovens: a top, and a front with a towel and a cutter hung on it
    g.fillStyle(hex(A.woodLight)).fillRect(COUNTER_X, WALL_Y, x1 - COUNTER_X, 20);
    g.fillStyle(hex(A.wood)).fillRect(COUNTER_X, WALL_Y + 20, SIDE_X - COUNTER_X, 32);
    g.lineStyle(3, hex(A.woodDark)).lineBetween(COUNTER_X, WALL_Y + 20, SIDE_X, WALL_Y + 20);
    // ...and round the corner, the dough counter down the right side: its top, a ledge and a darker front panel
    g.fillStyle(0xf3d6a6).fillRect(SIDE_X, WALL_Y + 20, x1 - SIDE_X, bottom - WALL_Y - 20);
    g.fillStyle(hex(A.wood)).fillRect(SIDE_X - 7, WALL_Y + 52, 7, bottom - WALL_Y - 52);
    g.lineStyle(LINE, OLN).lineBetween(x0, WALL_Y, x1, WALL_Y).lineBetween(COUNTER_X, WALL_Y + 52, SIDE_X - 7, WALL_Y + 52)
      .lineBetween(COUNTER_X, WALL_Y, COUNTER_X, WALL_Y + 52).lineBetween(SIDE_X - 7, WALL_Y + 52, SIDE_X - 7, bottom);
    g.lineStyle(3, hex(A.woodDark)).lineBetween(SIDE_X, WALL_Y + 53, SIDE_X, bottom);

    // the shop front: the menu, the sign, the door the customers come through, and the mat they queue on
    // (when favourite friends are pinned on the closet's Photo wall, their Polaroids hang on a string across the
    // top of the wall, over the menu board and the door; the board and the sign move down a little to make room)
    const res = Math.min(2.5, PIZZA_ART.RES);
    try { this.favShots = PIZZA_CAST.favourites(Math.round(72 * res)); } catch (e) { this.favShots = []; }
    const pics = this.favShots.length > 0, sx = 212, sy = pics ? 198 : 132;
    if (pics) this.add.image(100, 207, 'board').setDisplaySize(132, 97).setDepth(1);
    else this.add.image(100, 174, 'board').setDisplaySize(160, 118).setDepth(1);
    this.add.image(DOOR.x, WALL_Y, 'door').setOrigin(0.5, 1).setDisplaySize(112, 163).setDepth(1);
    this.signImg = this.add.image(sx, sy, 'sign-open').setDisplaySize(64, 39).setDepth(1).setVisible(!up);
    this.doorSign = addText(this, sx, sy + 5, 'OPEN', 14, THEME.greenInk, { fontStyle: '600' }).setOrigin(0.5).setDepth(1).setVisible(!up);
    this.add.image(4, 262, 'rug').setOrigin(0, 0).setDisplaySize(352, 446).setDepth(0.5);
    // the bin, on the floor at the end of the oven counter
    this.add.image(TRASH.x, TRASH.y, 'trash').setDisplaySize(60, 86).setDepth(1);
    // the tip jar, standing on the end of the counter: it fills up as the day's tips come in
    this.tips = 0;
    this.jar = this.add.image(385, WALL_Y + 17, 'jar-0').setOrigin(0.5, 1).setDisplaySize(42, 55).setDepth(2.4);
    // the corner by the dough counter: a shelf of jars (the Cozy Radio sits on it once it's bought), and pizza boxes below
    this.add.image(1253, 140, Save.has('chairs') ? 'shelf-radio' : up ? 'shelf-space' : 'shelf').setDisplaySize(176, 95).setDepth(1);
    if (!up) {
      // the warming rack stands here, under the shelf (between days it's put away, like the rest of this corner,
      // to make room for the price tags)
      this.add.image(PASS.x, PASS.foot, 'warmer').setOrigin(0.5, 1).setDisplaySize(PASS.w, PASS.h).setDepth(1);
    }
    this.drawPhotoString();

    if (Save.has('lights')) this.drawFairyLights(false);
    if (Save.has('chairs')) this.drawRadio();

    // An oven or table that isn't bought yet shows only between days, as a dashed slot (its price tag hangs inside).
    const slot = (key, x, y, w, h, depth) => { if (up) this.add.image(x, y, key).setDisplaySize(w, h).setDepth(depth); };
    // ovens (a firebox with flames slides in underneath as they get hotter)
    const tier = Math.min(2, Save.level('ovenSpeed'));
    const flames = [];
    OVENS.forEach((o, i) => {
      if (i >= this.nOvens) { if (i === this.nOvens) slot('slot-oven', o.x, o.y, o.w, o.h, 1); return; }
      this.ovenSkin = 'oven-' + tier;
      this.ovens[i].img = this.add.image(o.x, o.y, 'oven-' + tier).setOrigin(0.5, 97 / 186).setDisplaySize(232, 186).setDepth(1);
      (tier === 1 ? [-13, 13] : tier === 2 ? [-24, 0, 24] : []).forEach((dx, k) =>
        flames.push(this.add.image(o.x + dx, o.y + 83, 'flame-' + (k % 2)).setOrigin(0.5, 1).setDisplaySize(20, 28).setDepth(1.1)));
    });
    if (flames.length && !CALM) this.time.addEvent({ delay: 170, loop: true, callback: () => flames.forEach((f, k) => f.setTexture('flame-' + ((k + (this.flick = (this.flick || 0) + 1)) % 2 ? 1 : 0))) });
    // dough stations: a floury board each, with three balls of dough on it to tap (small, medium, large)
    MAKERS.forEach((m, i) => {
      if (i >= this.nMakers) {
        // until a board is bought for this place, kitchen things keep it: a mixing bowl, or tomatoes and flour
        // (the last place holds the how-to line on the first two days)
        // (between days, the next place to buy shows as a dashed slot instead, with its price tag inside)
        if (up && i === this.nMakers) this.add.image(m.x, m.y, 'slot-maker').setDisplaySize(m.w, m.h).setDepth(1);
        else if (i === 1) this.add.image(m.x - 8, m.y + 46, 'bowl').setOrigin(0.5, 1).setDisplaySize(150, 104).setDepth(1);
        else if (up || this.dayN > 2) {
          this.add.image(m.x - 44, m.y + 46, 'crate').setOrigin(0.5, 1).setDisplaySize(150, 104).setDepth(1);
          this.add.image(m.x + 76, m.y + 48, 'sack').setOrigin(0.5, 1).setDisplaySize(80, 99).setDepth(1.01);
        }
        return;
      }
      this.add.image(m.x, m.y, 'maker-wide').setOrigin(0.5, 52 / 114).setDisplaySize(m.w, 114).setDepth(1);
    });
    this.makers.forEach(m => {
      m.cells = [1, 2, 4].map((size, k) => ({ size, x: m.x + (k - 1) * BALL_GAP, y: m.y, making: null, ready: null }));
      m.cells.forEach((c) => {
        const s = PIZZA_ART.BALLS[c.size];
        c.ball = this.add.image(c.x, c.y - 12, 'ball-' + c.size).setDisplaySize(Math.round(64 * s), Math.round(54 * s)).setDepth(1.2);
        c.sx = c.ball.scaleX; c.sy = c.ball.scaleY;
        // a little picture of what it makes, under each ball (the same drawings as the menu board)
        const ps = c.size === 1 ? 46 : c.size === 2 ? 34 : 29;
        c.pip = this.add.image(c.x + (c.size === 1 ? 5 : 0), c.y + 32 + (c.size === 2 ? -5 : c.size === 1 ? -5 : 0), 'pizza-' + c.size + '-baked').setDisplaySize(ps, ps).setDepth(1.2);
      });
    });

    // topping tables (in front of the chef): the pizza board at the top, a tub for each topping you have below
    TABLES.forEach((t, i) => {
      if (i >= this.nTables) { if (i === this.nTables) slot('slot-table', t.x + t.w / 2, t.y + t.h / 2, t.w, t.h, 5); return; }
      this.add.image(t.x, t.y, 'table').setOrigin(0, 0).setDisplaySize(250, 276).setDepth(5);
    });
    this.tables.forEach(t => {
      // the tubs share the table out between them: two or three big ones in a row, or two rows once there are more
      const n = this.menu.length, rows = n <= 3 ? 1 : 2, cols = n <= 3 ? n : Math.ceil(n / 2);
      const cw = 240 / cols, ch = 168 / rows, big = cols === 2;
      const bw = big ? 114 : 74, bh = rows === 2 ? 78 : big ? 150 : 104;
      t.bins = this.menu.map((id, k) => {
        const c = k % cols, r = Math.floor(k / cols);
        // the whole cell is the button, out to the table's edge
        return { id, x: t.x + 5 + cw * (c + 0.5), y: t.y + 96 + ch * (r + 0.5), w: cw, h: ch };
      });
      t.bins.forEach(b => {
        this.add.image(b.x, b.y, 'bin-' + bw + 'x' + bh).setDisplaySize(bw, bh + 4).setDepth(5);
        // heaped up: a pile of pieces, the top one over the rim
        const s = big ? 50 : 37, tall = bh > 90;
        const heap = tall ? [[-0.2, 0.3, 0.4], [0.2, 0.27, -0.5], [-0.19, 0.06, -0.3], [0.2, 0.02, 0.5], [-0.14, -0.19, 0.2], [0.17, -0.24, -0.4], [0, -0.4, 0.3]]
          : [[-0.2, 0.2, 0.4], [0.2, 0.17, -0.5], [-0.15, -0.13, -0.3], [0.17, -0.2, 0.5]];
        heap.forEach(([dx, dy, rot]) => this.add.image(b.x + dx * bw, b.y + dy * bh, 'top-' + b.id).setDisplaySize(s, s).setRotation(rot).setDepth(5.1));
      });
    });
  }

  // The favourite friends from the closet's Photo wall, as Polaroids pegged to a string that runs across the
  // top of the wall, from the left edge over the menu board and the door to the first oven (nothing pinned
  // there: no string). Up to four hang at full size; a fifth makes them all a little smaller. They hang to
  // the left of the door and in the gap between the door and the oven, so the door's window, the sign, the
  // tip jar and the oven stay clear. They're only pictures; nothing here can be tapped.
  drawPhotoString() {
    const res = Math.min(2.5, PIZZA_ART.RES), shots = this.favShots || [];
    if (!shots.length) return;
    const n = shots.length, x0 = 2, x1 = 416, y0 = 82, sag = 5, size = n > 4 ? 60 : 66;
    const at = n === 1 ? [110] : n === 2 ? [62, 160] : n === 3 ? [37, 110, 183] : n === 4 ? [37, 110, 183, 386] : [32, 90, 148, 206, 387];
    const line = (x) => { const t = (x - x0) / (x1 - x0); return y0 + sag * 4 * t * (1 - t); };
    const g = this.add.graphics().setDepth(1.4);
    const pts = [];
    for (let i = 0; i <= 20; i++) { const x = x0 + (x1 - x0) * i / 20; pts.push({ x, y: line(x) }); }
    g.lineStyle(3, 0x9a6f4c).strokePoints(pts);
    [x0, x1].forEach(x => { g.fillStyle(0xb9855a).fillCircle(x, y0, 4.5); g.lineStyle(2.5, OLN).strokeCircle(x, y0, 4.5); });
    const tilt = [-3, 2.5, -2, 2, -2.5];
    shots.forEach((s, i) => {
      const x = at[i], y = line(x);
      const c = this.add.container(x, y).setDepth(1.45).setAngle(tilt[i]);
      const f = this.add.graphics(), w = size, h = size + 11, m = 5, top = 5;
      f.fillStyle(0xfffaf3).fillRoundedRect(-w / 2, top, w, h, 5);
      f.fillStyle(0xe6eef5).fillRect(-w / 2 + m, top + m, w - m * 2, w - m * 2);
      const key = 'fav-' + s.id + '-' + size;
      const im = this.add.image(0, top + m + (w - m * 2) / 2, '__WHITE').setVisible(false);
      PIZZA_CAST.texture(this, key, s.svg, Math.round((w - m * 2) * res), Math.round((w - m * 2) * res), () => { if (im.scene) im.setTexture(key).setDisplaySize(w - m * 2, w - m * 2).setVisible(true); });
      const o = this.add.graphics();
      o.lineStyle(2.5, OLN).strokeRect(-w / 2 + m, top + m, w - m * 2, w - m * 2).strokeRoundedRect(-w / 2, top, w, h, 5);
      // the peg it hangs by
      o.fillStyle(0xe9b97a).fillRoundedRect(-5.5, -7, 11, 21, 3.5); o.lineStyle(2.5, OLN).strokeRoundedRect(-5.5, -7, 11, 21, 3.5);
      c.add([f, im, o]);
    });
  }

  // A string of fairy lights along the top of the wall (decor from the shop): flat bulbs that take turns
  // to twinkle. It runs up to the first oven and starts again after the last one, so the chimneys and
  // their badges stay clear. ghost = the unlit string shown between days before it's bought.
  drawFairyLights(ghost) {
    const wire = this.add.graphics().setDepth(1.3).setAlpha(ghost ? 0.5 : 1);   // (in front of the door)
    const v = this.view, span = 236, y0 = 78;
    const lo = OVENS[0].x - 122, hi = OVENS[this.nOvens - 1].x + 122;
    const starts = [];
    for (let x = lo - span; x > v.x - span; x -= span) starts.push(x);
    for (let x = hi; x < v.x + v.w; x += span) starts.push(x);
    const bulbs = [];
    let k = 0;
    starts.sort((a, b) => a - b).forEach(x => {
      const sag = 7, pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push({ x: x + span * t, y: y0 + sag * 4 * t * (1 - t) }); }
      wire.lineStyle(3, OLN, 1).strokePoints(pts);
      [0.14, 0.32, 0.5, 0.68, 0.86].forEach(t => {
        const bx = x + span * t, by = y0 + sag * 4 * t * (1 - t) + 8;
        bulbs.push(this.add.image(bx, by, ghost ? 'bulb-off' : 'bulb-' + (k++ % 5)).setDisplaySize(13, 18).setDepth(1.31).setAlpha(ghost ? 0.6 : 1));
      });
    });
    // the two hooks it's tied off on
    [lo, hi].forEach(x => { wire.fillStyle(hex(PIZZA_ART.C.cream)).fillCircle(x, y0, 5); wire.lineStyle(3, OLN).strokeCircle(x, y0, 5); });
    if (CALM || ghost) return;
    let turn = 0;
    this.time.addEvent({ delay: 700, loop: true, callback: () => { turn++; bulbs.forEach((b, i) => { const on = (i + turn) % 3 === 0; b.setDisplaySize(on ? 16 : 13, on ? 22 : 18); }); } });
  }

  // The Cozy Radio (decor from the shop; its save id is still 'chairs'): it sits on the corner shelf,
  // with little music notes drifting up from it.
  drawRadio() {
    const x = 1300, y = 112;
    if (CALM) { this.add.image(x + 16, y - 6, 'note').setDisplaySize(18, 21).setDepth(2.6); return; }
    this.time.addEvent({ delay: 1500, loop: true, callback: () => {
      if (this.paused) return;
      const n = this.add.image(x - 14 + Math.random() * 30, y, 'note').setDisplaySize(18, 21).setDepth(2.6).setAlpha(0);
      this.tweens.add({ targets: n, y: n.y - 22, x: n.x + (Math.random() * 20 - 10), alpha: { from: 1, to: 0 }, duration: 2200, ease: 'Sine.Out', onComplete: () => n.destroy() });
    } });
  }

  // Between days: everything that can be upgraded gets a hanging price tag, each at its own fixed
  // place beside the thing it's for. Tap one to buy it.
  buildUpgradeTags() {
    const tag = (id, x, y, k = 1) => {
      const u = UPGRADES.find(q => q.id === id), lvl = Save.level(id);
      if (!u || lvl >= u.prices.length) return false;
      const price = u.prices[lvl], afford = Save.coins >= price;
      const c = this.add.container(x, y).setDepth(12).setScale(k);
      // a long name goes on two lines, at the same size as the rest, on a slightly longer tag
      const two = u.name.length > 15, i = u.name.lastIndexOf(' ');
      const im = this.add.image(0, 0, afford ? 'tag' : 'tag-off').setOrigin(0.5, 0).setDisplaySize(140, two ? 112 : 97);
      const name = addText(this, 0, two ? 56 : 46, two ? u.name.slice(0, i) + '\n' + u.name.slice(i + 1) : u.name, two ? 15.5 : u.name.length > 13 ? 15 : 16.5, THEME.ink, { fontStyle: '600', align: 'center', lineSpacing: -4 }).setOrigin(0.5);
      const pt = addText(this, 13, two ? 88 : 71, String(price), two ? 19 : 21, afford ? THEME.greenInk : THEME.inkSoft, { fontStyle: '600' }).setOrigin(0.5);
      const coin = addCoin(this, 13 - pt.width / 2 - (two ? 14 : 16), pt.y, two ? 20 : 24);
      if (!afford) coin.setAlpha(0.55);
      c.add([im, name, pt, coin]);
      const z = this.add.zone(x, y + 56 * k, 140 * k, 88 * k).setInteractive({ useHandCursor: afford }).setDepth(12);
      z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); if (afford) this.buyHere(u, price, x, y + 56 * k); else Sfx.nope(); });
      if (afford && !CALM) this.tweens.add({ targets: c, angle: { from: -2.5, to: 2.5 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      return true;
    };
    // hotter ovens: hung from the counter's edge, under the first oven. A new oven: in its empty place.
    tag('ovenSpeed', 446, WALL_Y + 44);
    if (this.nOvens < 3) tag('oven', OVENS[this.nOvens].x, OVENS[this.nOvens].y - 62);
    // speedy toppings: tied to the top edge of the first table, over its pizza board. A new table: in its empty place.
    tag('topSpeed', TABLES[0].x + 125, TABLES[0].y - 4);
    if (this.nTables < 3) tag('table', TABLES[this.nTables].x + 125, TABLES[this.nTables].y + 70);
    // speedy dough: where the pizza boxes usually sit, right above the first dough board (they're put away
    // for now). A new board: over the things that are keeping its place.
    tag('doughSpeed', 1192, 196, 0.86);
    if (this.nMakers < 3) tag('dough', MAKERS[this.nMakers].x, MAKERS[this.nMakers].y - 58);
    // the Cozy Radio's place is on the shelf; its tag hangs under the shelf
    if (!Save.has('chairs')) {
      this.add.image(1299, 133, 'ghost-radio').setDisplaySize(78, 68).setDepth(1.1);
      tag('chairs', 1312, 186, 0.86);
    }
    // the fairy lights: the unlit string is up along the wall, and its tag hangs from it in front of the door
    if (!Save.has('lights')) { this.drawFairyLights(true); tag('lights', DOOR.x, 86, (this.favShots || []).length ? 0.82 : 1); }   // (a little smaller when photos hang either side of the door)
    // Lion waits on the mat, with the serving tray and the running shoes set out beside him
    if (tag('tray', 262, 270)) this.add.image(262, 404, 'icon-tray').setDisplaySize(84, 84).setDepth(3);
    if (tag('shoes', 262, 448)) this.add.image(262, 582, 'icon-shoes').setDisplaySize(84, 84).setDepth(3);
    // one line of help, on the empty floor beside the Hotter Ovens tag
    this.hint.wrap = 0;
    this.hint.setPosition(760, 352);
    this.hint.setText('Tap a tag to upgrade. More in the Shop.');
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
    // a pizza that was just tapped, picked up or put down gives a little hop, so you see which one it was
    const age = p.popT == null ? 9 : this.clock - p.popT, pop = !CALM && age >= 0 && age < 0.26 ? Math.sin(Math.PI * age / 0.26) : 0;
    v.c.setPosition(x, y - 8 * pop).setScale(r / 72 * (1 + 0.18 * pop)).setDepth(depth).setVisible(true);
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
      const base = this.add.image(c.size === 1 ? 38 : 34, c.size === 2 ? 23 : c.size === 1 ? 24 : 29, 'pizza-' + c.size + '-baked').setDisplaySize(c.size === 1 ? 64 : 54, c.size === 1 ? 64 : 54);
      box.add(base);
      c.tops.forEach((id, i) => box.add(this.add.image(86 + i * 41, 29, 'top-' + id).setDisplaySize(42, 42).setRotation(0.3)));
      const hs = [0, 1, 2, 3, 4].map(i => this.add.image(27 + i * 27, 72, 'heart-full').setDisplaySize(25, 23.2));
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
    g.fillStyle(hex(THEME.card)).fillRect(v.x - 10, v.y - 10 - 400, v.w + 20, 82 - v.y + 400);   // (reaches well up, for the notch above it)
    g.lineStyle(LINE, OLN).lineBetween(v.x - 10, 72, v.x + v.w + 10, 72);
    const up = this.mode === 'upgrade', dayName = 'Day ' + this.dayN;
    let lx = 132;
    if (up) addButton(this, 68, 34, 112, 46, '‹ Home', { size: 23, onClick: () => goTo(this, 'Title') }).setDepth(11);
    else {
      // the pause button (it opens the menu): round, like the front page's buttons
      const pb = addButton(this, 42, 35, 62, 62, '', { round: true, onClick: () => this.showMenu() }).setDepth(11);
      pb.add(addGlyph(this, 0, 0, 'pause', 32));
      pb.input.hitArea.height += 14;   // the tap area hangs down below the bar: a full 44 px on a phone
      lx = 90;
    }
    const label = up ? 'Get ready for ' + dayName : 'Day ' + this.dayN + ' · ' + this.day.title;
    this.dayLabel = addText(this, lx, 35, label, 25, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5).setDepth(9);
    if (up) {
      addButton(this, 770, 34, 150, 46, 'Shop', { size: 23, kind: 'warm',
        onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: this.dayN, level: this.day.level, mode: 'upgrade' } }) }).setDepth(11);
      addButton(this, 980, 34, 240, 46, 'Start ' + dayName + ' ›', { size: 23, kind: 'go',
        onClick: () => goTo(this, 'Kitchen', { day: this.dayN, level: this.day.level }) }).setDepth(11);
    }
    this.goalText = addText(this, 884, 35, '', 19, THEME.ink, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    // the coins, in the same chip the front page uses
    g.fillStyle(hex(THEME.cardEdge)).fillRoundedRect(1226, 15, 150, 44, 22);
    g.fillStyle(hex(THEME.card)).fillRoundedRect(1226, 11, 150, 44, 22);
    g.lineStyle(3.5, OLN).strokeRoundedRect(1226, 11, 150, 44, 22);
    this.coinIcon = addCoin(this, 1252, 33, 36).setDepth(9);
    this.coinText = addText(this, 1276, 33, '0', 26, THEME.ink, { fontStyle: '600' }).setOrigin(0, 0.5).setDepth(10);
    this.streakText = addText(this, 1150, 35, '', 23, THEME.redDark, { fontStyle: '600' }).setOrigin(0.5).setDepth(10);
    this.streakIcon = hiIcon(this, 1110, 35, 'fire', 32).setDepth(10); this.streakIcon.wantVisible = false;
  }

  buildChef() {
    const up = this.mode === 'upgrade';
    // between days Lion waits on the queue mat, beside the things he could buy for himself
    this.chef = { x: up ? 96 : OVENS[1].x, y: up ? 560 : LANE_Y, dir: 1, phase: 0, walking: false, say: null };
    this.chefC = this.add.container(this.chef.x, this.chef.y).setDepth(4);
    // Lion's picture, feet at the container's origin
    const F = PIZZA_CAST.CHEF;
    this.lion = this.add.image(0, 0, PIZZA_CAST.chefKey('wait')).setOrigin(0.5, (F.feet - F.top) / F.h).setDisplaySize(F.w * CHEF_SCALE, F.h * CHEF_SCALE);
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
    // they come in through the door and walk over to their place on the mat (whoever is ahead in the
    // line is drawn in front, so the next one's ears tuck in behind them)
    c.box = this.add.container(DOOR.x, DOOR.y, [c.img]).setDepth(3.2 + spot * 0.01);   // (the one nearer the front of the room is drawn in front)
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
    this.say(BUBBLE.x + BUBBLE.w / 2, SPOTS[c.spot].y - 60, line, happy ? THEME.greenInk : THEME.redDark);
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
    // (a soft "nope": the pizza in his paws has nowhere to go back to)
    if (job.type === 'nope') { Sfx.nope(); Sfx.buzz('light'); this.chefSays(job.say); return; }
    if (list.length >= 9) { Sfx.nope(); this.chefSays('Slow down, I\'ve only got two paws!'); return; }
    this.queue.push(job);
    Sfx.click(); Sfx.buzz('select');   // a job asked for: the tap is felt, and each job buzzes once more when Lion does it
    this.cue(job);
  }

  // The thing that was tapped answers at once, so a tap that landed on the wrong one is seen straight away:
  // a ball of dough squashes and hops, and a pizza (on a board, a table or in Lion's paws) gives a little hop.
  cue(job) {
    if (job.type === 'dough') {
      const c = job.m.cells.find(q => q.size === job.size), b = c.ball;
      if (CALM) { b.setTint(0xffdf9a); this.time.delayedCall(280, () => { if (b.scene) b.clearTint(); }); return; }
      if (c.tw) c.tw.stop();
      b.setPosition(c.x, c.y - 12).setScale(c.sx * 1.2, c.sy * 0.8);
      c.tw = this.tweens.add({ targets: b, y: c.y - 26, scaleX: c.sx * 0.96, scaleY: c.sy * 1.12, duration: 110, ease: 'Sine.Out',
        onComplete: () => { c.tw = this.tweens.add({ targets: b, y: c.y - 12, scaleX: c.sx, scaleY: c.sy, duration: 150, ease: 'Bounce.Out' }); } });
      return;
    }
    const p = job.type === 'pickDough' ? this.cellOf(job.m, job.size).ready : job.type === 'table' ? job.t.pizza : job.type === 'putBack' ? job.p : job.type === 'pass' ? this.pass[job.k] : null;
    if (p) p.popT = this.clock;
  }

  jobAt(x, y) {
    const inR = (r, px = 0) => x >= r.x - r.w / 2 - px && x <= r.x + r.w / 2 + px && y >= r.y - r.h / 2 - px && y <= r.y + r.h / 2 + px;
    // customers: the customer or their order bubble
    for (const c of this.customers) {
      if (c.state !== 'waiting' && c.state !== 'thinking') continue;
      const S = SPOTS[c.spot];
      if (x > -60 && x < BUBBLE.x + BUBBLE.w + 4 && y > S.y - 104 && y <= S.y) return this.job('serve', { c }, BUBBLE.x + BUBBLE.w - 8, S.y - 93);
    }
    // Everything else. Things to tap have no gaps between them and may overlap a little, so a tap goes to
    // the NEAREST one it reaches (measured to the edge of what's drawn), not to the first one found.
    const found = [];
    const add = (r, prio, make) => found.push({ d: Math.hypot(Math.max(0, Math.abs(x - r.x) - r.w / 2), Math.max(0, Math.abs(y - r.y) - r.h / 2)), prio, c: Math.hypot(x - r.x, y - r.y), make });
    // a pizza in Lion's paws: tapping it puts it back where it came from
    for (const p of this.hands) {
      if (!p.held || Math.hypot(x - p.held.x, y - p.held.y) > HELD_HIT) continue;
      found.push({ d: Math.max(0, Math.hypot(x - p.held.x, y - p.held.y) - HELD_SEEN), prio: 1, c: Math.hypot(x - p.held.x, y - p.held.y), make: () => this.backJob(p) });
    }
    // ovens: a pizza inside, or the oven itself (which takes out whichever is most done)
    for (const o of this.ovens) {
      if (!inR(o, 8)) continue;
      const p = o.pizzas.find(q => q.hit && inR(q.hit, 0));
      add(o, 2, () => p ? this.job('takeOut', { o, p }, p.hit.x - p.hit.w / 2 + 17, o.y - 4) : this.job('oven', { o }, o.x - 46, o.y - 90));
    }
    if (inR(TRASH, 14)) add(TRASH, 2, () => this.job('trash', {}, TRASH.x, TRASH.y - 26));
    // the warming rack: its two bays, and all the corner around them (up to the shelf, out to the screen's edge)
    if (x >= SIDE_X - 4 && y >= 170 && y < PASS.foot) {
      const k = x < PASS.x ? 0 : 1;
      add({ x: PASS.slots[k], y: PASS.y, w: 124, h: PASS.h }, 2, () => this.job('pass', { k }, PASS.slots[k] - 40, PASS.y - 36));
    }
    // Dough stations: the whole board is three buttons, and its taps reach out past its edges: a little way
    // into the floor on the left, to the edge of the screen on the right, and halfway to the next board above
    // and below. Each of the three places is its own little station: a tap starts the size of dough nearest to
    // it, and once dough is on the way in that place (or asked for), the next tap on that place picks it up.
    // So all three sizes can be rolled one after another and wait there, ready.
    this.makers.forEach((m, i) => {
      const L = m.x - m.w / 2, R = m.x + m.w / 2, last = i === this.makers.length - 1;
      if (x < L - 22 || y < (i ? m.y - MAKER_ROW / 2 : PASS.foot) || y >= m.y + MAKER_ROW / 2 + (last ? 10 : 0)) return;
      const cell = m.cells.reduce((a, c) => Math.abs(x - c.x) < Math.abs(x - a.x) ? c : a), k = m.cells.indexOf(cell);
      const x0 = k === 0 ? L : cell.x - BALL_GAP / 2, x1 = k === 2 ? R : cell.x + BALL_GAP / 2;
      add({ x: (x0 + x1) / 2, y: m.y, w: x1 - x0, h: m.h }, 0, () => {
        const list = this.jobList();
        const here = (a) => a.m === m && (a.type === 'putBack' ? a.p.size : a.size) === cell.size;
        const pending = (cell.ready || cell.making ? 1 : 0) + list.filter(a => here(a) && (a.type === 'dough' || a.type === 'putBack')).length - list.filter(a => here(a) && a.type === 'pickDough').length;
        if (pending > 0) return this.job('pickDough', { m, size: cell.size }, cell.x - 27, m.y - 34);
        return this.job('dough', { m, size: cell.size }, cell.x + (k === 2 ? 20 : 27), m.y - 34);
      });
    });
    // tables: a topping tub (its whole cell), or the pizza board at the top
    for (const t of this.tables) {
      if (x < t.x - 8 || x > t.x + t.w + 8 || y < t.y - 10 || y > t.y + t.h + 19) continue;
      if (y >= t.y + 96) {
        // the nearest tub in the row and column tapped, so the gaps and the table's edges count too
        let best = null;
        for (const b of t.bins) if (!best || Math.abs(x - b.x) / b.w + Math.abs(y - b.y) / b.h < Math.abs(x - best.x) / best.w + Math.abs(y - best.y) / best.h) best = b;
        if (best) { add(best, 2, () => this.job('topping', { t, id: best.id }, best.x - best.w / 2 + 20, best.y - best.h / 2 + 18)); continue; }
      }
      add({ x: t.x + t.w / 2, y: t.y + 43, w: t.w, h: 106 }, 2, () => this.job('table', { t }, t.x + 44, t.y + 22));
    }
    if (!found.length) return null;
    found.sort((a, b) => a.d - b.d || a.prio - b.prio || a.c - b.c);
    return found[0].make();
  }

  // Where a pizza in Lion's paws goes back to: the place it was picked up from if that's free, or any other free
  // place of the same kind. Plain dough goes back on a dough board (or a table, if that's where it was);
  // dough with toppings goes back on a table. A baked pizza goes on the warming rack, and so does anything that
  // was picked up from the rack, or that has nowhere else free (a burnt one is for the bin).
  backSpot(p) {
    if (bakeLook(p, this.bakeTime).burnt) return null;
    const free = this.pass.indexOf(null), rack = free >= 0 ? { w: free } : null;
    if (p.from && p.from.w != null && !this.pass[p.from.w]) return { w: p.from.w };
    if (p.cooked > 0) return rack;
    const boards = this.makers.filter(m => { const c = this.cellOf(m, p.size); return !c.making && !c.ready; }), tables = this.tables.filter(t => !t.pizza);
    const f = p.from || {};
    if (f.t && tables.includes(f.t)) return { t: f.t };
    if (!p.tops.length) {
      if (f.m && boards.includes(f.m)) return { m: f.m };
      if (boards.length) return { m: boards[0] };
    }
    return tables.length ? { t: tables[0] } : rack;
  }

  // A board's place for one size of dough (each place rolls and keeps its own).
  cellOf(m, size) { return m.cells.find(c => c.size === size); }

  // The job of putting it back (or, with nowhere free, a soft "nope").
  backJob(p) {
    if (this.jobList().some(a => a.type === 'putBack' && a.p === p)) return null;
    const s = this.backSpot(p);
    if (!s) return { type: 'nope', say: p.cooked > 0 ? (bakeLook(p, this.bakeTime).burnt ? 'It\'s burnt: bin it!' : 'The warming rack is full!') : 'No free spot to put it back!' };
    return this.aimBack(this.job('putBack', { p }, 0, 0), s);
  }
  aimBack(a, s) {
    a.m = s.m || null; a.t = s.t || null; a.w = s.w != null ? s.w : null;
    if (a.w != null) { a.bx = PASS.slots[a.w] - 40; a.by = PASS.y - 36; }
    else if (a.m) { a.bx = a.m.cells.find(c => c.size === a.p.size).x + (a.p.size === 4 ? 20 : 27); a.by = a.m.y - 34; }
    else { a.bx = a.t.x + 44; a.by = a.t.y + 22; }
    return a;
  }

  job(type, data, bx, by) { return Object.assign({ type, bx, by, phase: 'walk' }, data); }

  // Where the chef stands to do a job: always in the lane between the counter and the tables.
  standFor(a) {
    switch (a.type) {
      case 'serve': return { x: 490, y: LANE_Y };
      case 'oven': case 'takeOut': return { x: a.o.x, y: LANE_Y };
      case 'trash': return { x: TRASH.x - 84, y: LANE_Y };
      case 'dough': case 'pickDough': case 'pass': return { x: 1010, y: LANE_Y };
      case 'putBack': return a.m || a.w != null ? { x: 1010, y: LANE_Y } : { x: OVENS[Math.max(0, this.tables.indexOf(a.t))].x, y: LANE_Y };
      // (he stands at a table in line with the oven behind it, so the walks stay as short as they were)
      case 'table': case 'topping': return { x: OVENS[Math.max(0, this.tables.indexOf(a.t))].x, y: LANE_Y };
    }
    return { x: this.chef.x, y: this.chef.y };
  }

  jobList() { return (this.cur ? [this.cur] : []).concat(this.queue); }

  cancelFrom(i) {
    const list = this.jobList();
    if (this.cur && i === 0) { this.cur = null; this.queue = []; }
    else this.queue = this.queue.slice(0, i - (this.cur ? 1 : 0));
    Sfx.swish(); Sfx.buzz('select');   // a badge tapped: those jobs are cancelled
    void list;
  }

  clearQueue() { this.cur = null; this.queue = []; Sfx.swish(); Sfx.buzz('select'); }

  // ---------- doing the jobs ----------

  // Try to do a job once the chef is standing at it. Returns 'done', 'wait' or a reason it failed.
  attempt(a) {
    const H = this.hands, full = H.length >= this.capacity;
    switch (a.type) {
      case 'dough': {
        const c = this.cellOf(a.m, a.size);
        if (c.making || c.ready) return c.ready ? 'Take the dough first!' : 'wait';
        c.making = { size: a.size, t: 0, total: DOUGH_TIME[a.size] * this.doughSpeed };
        Sfx.squish(); Sfx.buzz('light');   // dough starts
        return 'done';
      }
      case 'pickDough': {
        const c = this.cellOf(a.m, a.size);
        if (!c.ready) return c.making ? 'wait' : 'Pick a size first!';
        if (full) return 'My paws are full!';
        c.ready.from = { m: a.m }; c.ready.popT = this.clock;
        H.push(c.ready); c.ready = null;
        Sfx.plop(); Sfx.buzz('light');   // dough picked up
        return 'done';
      }
      case 'table': {
        const raw = H.find(p => p.cooked === 0);
        if (!a.t.pizza && raw) {
          a.t.pizza = raw; H.splice(H.indexOf(raw), 1);
          Sfx.plop(2); Sfx.buzz('light');   // dough set on the table
          return 'done';
        }
        if (a.t.pizza && !full) { a.t.pizza.from = { t: a.t }; a.t.pizza.popT = this.clock; H.push(a.t.pizza); a.t.pizza = null; Sfx.plop(4); Sfx.buzz('light'); return 'done'; }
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
        Sfx.sprinkle(); Sfx.buzz('light');   // a topping or the sauce lands (once, not while sprinkling)
        return 'done';
      }
      case 'oven': {
        const used = a.o.pizzas.reduce((n, p) => n + p.size, 0);
        const raw = H.find(p => p.cooked === 0 && used + p.size <= 4);
        if (raw) {
          H.splice(H.indexOf(raw), 1);
          raw.inOven = true;
          a.o.pizzas.push(raw);
          Sfx.sizzle(); Sfx.buzz('light');   // into the oven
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
      case 'putBack': {
        // back where it came from (or the nearest thing to it that's free by the time he gets there)
        if (!H.includes(a.p)) return 'done';
        const s = this.backSpot(a.p);
        if (!s) { Sfx.buzz('light'); return 'No free spot to put it back!'; }
        if ((s.m || null) !== a.m || (s.t || null) !== a.t || (s.w != null ? s.w : null) !== a.w) { this.aimBack(a, s); return 'walk'; }
        H.splice(H.indexOf(a.p), 1);
        if (a.w != null) this.pass[a.w] = a.p; else if (a.m) this.cellOf(a.m, a.p.size).ready = a.p; else a.t.pizza = a.p;
        a.p.popT = this.clock;
        Sfx.plop(1); Sfx.buzz('light');   // set back down: a soft plop and a light tap
        return 'done';
      }
      case 'pass': {
        // The warming rack. A tap on something there picks it up; a tap on an empty bay sets down what Lion is
        // carrying: dough, a topped pizza or a baked one (anything but a burnt one).
        // It's forgiving about which bay was tapped when only one thing could have been meant.
        const S = this.pass, o = 1 - a.k, bt = this.bakeTime;
        const mine = H.find(p => !bakeLook(p, bt).burnt);
        const take = (k) => { const p = S[k]; S[k] = null; p.from = { w: k }; p.popT = this.clock; H.push(p); Sfx.plop(3); Sfx.buzz('light'); return 'done'; };
        const put = (k) => { H.splice(H.indexOf(mine), 1); S[k] = mine; mine.popT = this.clock; Sfx.plop(2); Sfx.buzz('light'); return 'done'; };
        if (a.take) return S[a.k] && !full ? take(a.k) : 'done';   // (fetched on the way to a customer)
        if (S[a.k]) return !full ? take(a.k) : mine && !S[o] ? put(o) : 'My paws are full!';
        if (mine) return put(a.k);
        if (S[o] && !full) return take(o);
        return H.length ? 'It\'s burnt: that one\'s for the bin!' : 'Nothing to set down yet!';
      }
      case 'trash': {
        if (!H.length) return 'Nothing to throw away!';
        const burnt = H.find(p => bakeLook(p, this.bakeTime).burnt);
        H.splice(H.indexOf(burnt || H[0]), 1);
        Sfx.swish(); Sfx.buzz('light');   // into the bin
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
    p.popT = this.clock;
    Sfx.plop(3); Sfx.buzz('light');   // a pizza comes out of the oven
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
    this.say(BUBBLE.x + BUBBLE.w / 2, S.y - 96, '+' + total + (tip ? '  (' + tip + ' tip)' : ''), THEME.coinDark, 26);
    if (this.streak === 3) { this.say(OVENS[1].x, 350, 'Hot streak!', THEME.red, 40); Sfx.yay(); }
    Sfx.coin(0); Sfx.coin(1);
    // a pizza served: a light tap with the coins, a fuller one for a perfect, five-heart order (one buzz each, so a rush stays calm)
    Sfx.buzz(hearts >= 5 ? 'medium' : 'light');
    // a heart pops up over their head, and the tip flips into the jar
    if (!CALM) {
      const h = this.add.image(S.x, S.y - 122, 'heart-full').setDisplaySize(10, 9).setDepth(12);
      this.tweens.add({ targets: h, displayWidth: 48, displayHeight: 44.5, y: S.y - 142, duration: 260, ease: 'Back.Out',
        onComplete: () => this.tweens.add({ targets: h, alpha: 0, y: h.y - 16, delay: 260, duration: 260, onComplete: () => h.destroy() }) });
    }
    if (tip > 0) this.tipInJar(S.x + 56, S.y - 64, tip);
    this.customerLeaves(c, true);
    void p;
  }

  // A tip hops into the jar on the counter, and the jar fills up through the day (just for show).
  tipInJar(x, y, tip) {
    this.tips += tip;
    const level = this.tips >= 40 ? 3 : this.tips >= 16 ? 2 : 1;
    const land = () => {
      this.jar.setTexture('jar-' + level);
      Sfx.buzz('select');   // the tip coin drops into the jar
      if (!CALM) this.tweens.add({ targets: this.jar, scaleY: this.jar.scaleY * 0.9, duration: 80, yoyo: true });
    };
    if (CALM) return land();
    const coin = addCoin(this, x, y, 32).setDepth(12);
    this.tweens.add({ targets: coin, x: this.jar.x, duration: 460, ease: 'Sine.InOut' });
    this.tweens.add({ targets: coin, scaleX: { from: coin.scaleX, to: -coin.scaleX }, duration: 115, yoyo: true, repeat: 1 });
    this.tweens.add({ targets: coin, y: Math.min(y, this.jar.y) - 96, duration: 260, ease: 'Sine.Out', onComplete: () =>
      this.tweens.add({ targets: coin, y: this.jar.y - 50, duration: 200, ease: 'Sine.In', onComplete: () => { coin.destroy(); land(); } }) });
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
    this.say(BUBBLE.x + BUBBLE.w / 2, SPOTS[c.spot].y - 60, str, THEME.redDark, 22);
    Sfx.meh();
  }

  // ---------- the day ----------

  showDayIntro() {
    const d = this.day;
    const o = this.overlay(660, 360);
    o.add(addChef(this, 424, 500, 0.92, 'wait'));
    o.add(addText(this, 720, 232, 'Day ' + this.dayN, 52, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 720, 286, d.title, 30, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addText(this, 720, 346, balanced(d.tip, 40), 21, THEME.ink, { align: 'center', lineSpacing: 2 }).setOrigin(0.5));
    const best = Save.run().best || 0;
    const gt = addText(this, 734, 406, 'Goal: ' + d.goal + (best ? '   ·   Best day: ' + best : ''), 24, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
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
    o.add(addChef(this, 462, 520, 0.92, 'sleep'));
    [[556, 300, 26], [584, 268, 20], [604, 244, 15]].forEach(([x, y, s]) => o.add(addText(this, x, y, 'z', s, THEME.inkSoft, { fontStyle: '600' }).setOrigin(0.5)));
    o.add(addText(this, 760, 200, 'Paused', 44, THEME.ink, { fontStyle: '600' }).setOrigin(0.5));
    o.add(addButton(this, 760, 276, 280, 62, 'Keep cooking', { size: 26, kind: 'go', onClick: () => this.resume() }));
    o.add(addButton(this, 760, 354, 280, 62, 'Restart day', { size: 26, onClick: () => goTo(this, 'Kitchen', { day: this.dayN, level: this.day.level }) }));
    o.add(addButton(this, 760, 432, 280, 62, 'Home', { size: 26, onClick: () => goTo(this, 'Title') }));
    o.add(addMuteButton(this, 724, 510).setDepth(0));
    o.add(addMusicButton(this, 796, 510).setDepth(0));
  }

  resume() {
    if (this.menuO) { this.menuO.destroy(); this.menuO = null; }
    this.paused = false;
  }

  overlay(w, h) {
    // (the cards are laid out on a 1280 x 720 stage: slide that to the middle of the screen)
    const v = this.view, ox = v.x + v.w / 2 - 640, oy = v.y + v.h / 2 - 360;
    const c = this.add.container(ox, oy).setDepth(20);
    const g = this.add.graphics();
    // a cream veil keeps the room warm behind the card
    g.fillStyle(0xfffaf3, 0.62).fillRect(v.x - 10 - ox, v.y - 10 - oy, v.w + 20, v.h + 20);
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
    // the run moves on to tomorrow (saved now, so closing the game here carries on from the next day)
    const best0 = Save.run().best || 0, record = this.earned > best0 && this.earned > 0 && this.dayN === Save.run().day;
    if (this.dayN === Save.run().day) Save.endDay(stars >= 2, this.earned);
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
        this.tweens.add({ targets: st, displayWidth: sz, displayHeight: sz, delay: 350 + i * 380, duration: 340, ease: 'Back.Out', onStart: () => { st.setVisible(true); Sfx.coin(i); Sfx.buzz(stars === 3 && i === 2 ? 'success' : 'light'); } });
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
    stat(X + 176, 160, 'fire', 'best x' + this.bestStreak);
    // a day that fell well short of its goal costs nothing: tomorrow comes anyway, and it's a little quieter
    if (stars === 1) o.add(addText(this, X, 378, 'A tough one! Tomorrow will be a little quieter.', 19, THEME.inkSoft).setOrigin(0.5));
    else if (this.lost) o.add(addText(this, X, 378, this.lost + (this.lost === 1 ? ' customer' : ' customers') + ' left hungry', 19, THEME.inkSoft).setOrigin(0.5));
    // on to the shop (the kitchen with its price tags), and from there to tomorrow
    o.add(addButton(this, X, 438, 300, 64, 'Next day ›', {
      size: 28, kind: 'go', onClick: () => goTo(this, 'Kitchen', { mode: 'upgrade' }),
    }));
    o.add(addButton(this, X - 80, 522, 148, 54, 'Shop', { size: 24, kind: 'warm', onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { mode: 'upgrade' } }) }));
    o.add(addButton(this, X + 80, 522, 148, 54, 'Home', { size: 24, onClick: () => goTo(this, 'Title') }));
    if (record) {
      // a new best day: a ribbon on the card, and (once the stars are in) the pizza toss
      const rb = addText(this, X, 112, 'New record!', 24, THEME.card, { fontStyle: '600' }).setOrigin(0.5);
      const rg = this.add.graphics();
      rg.fillStyle(hex(THEME.redDark)).fillRoundedRect(X - rb.width / 2 - 22, 96, rb.width + 44, 40, 14);
      rg.fillStyle(hex(THEME.red)).fillRoundedRect(X - rb.width / 2 - 22, 92, rb.width + 44, 40, 14);
      rg.lineStyle(3.5, OLN).strokeRoundedRect(X - rb.width / 2 - 22, 92, rb.width + 44, 40, 14);
      o.add([rg, rb]);
      if (!CALM) this.time.delayedCall(350 + stars * 380 + 300, () => this.recordShow(best0, this.earned));
    }
    Sfx.buzz('medium');   // the day is done: the card comes up (then a tap for each star as it pops in)
    if (CALM && stars === 3) Sfx.buzz('success', 0.5);
    if (stars === 3) { Sfx.win(); confetti(this, [THEME.red, THEME.sun, THEME.mint, THEME.card, THEME.sky]); } else Sfx.yay();
    if (stars >= 2 && !CALM) this.tweens.add({ targets: chef, y: chef.y - 14, duration: 320, yoyo: true, repeat: -1, repeatDelay: 500, ease: 'Sine.Out' });
  }

  // A new best day (the most coins ever earned in one day). Over the end-of-day card: Lion tosses a giant
  // pizza right out of sight, toppings rain down on the whole kitchen, the record is chalked up on a big menu
  // board, and the pizza drops back into his paws. About five seconds; a tap anywhere skips it, and it ends
  // back on the card. Flat shapes only: nothing flashes or glows.
  recordShow(prev, now) {
    if (this.showO || !this.sys || !this.sys.isActive()) return;
    const v = this.view, ox = v.x + v.w / 2 - 640, oy = v.y + v.h / 2 - 360;
    const o = this.showO = this.add.container(ox, oy).setDepth(40);
    const tw = [], later = [];
    const T = (cfg) => { const t = this.tweens.add(cfg); tw.push(t); return t; };
    const at = (ms, fn) => later.push(this.time.delayedCall(ms, () => { if (this.showO === o) fn(); }));
    const close = () => {
      if (this.showO !== o) return;
      this.showO = null; later.forEach(e => e.remove(false)); tw.forEach(t => t.stop()); o.destroy();
    };
    const g = this.add.graphics();
    g.fillStyle(0xfdeccb, 0.96).fillRect(v.x - 10 - ox, v.y - 10 - oy, v.w + 20, v.h + 20);
    g.fillStyle(0xf8e2c8).fillRect(v.x - 10 - ox, 560, v.w + 20, v.h);
    g.lineStyle(LINE, OLN).lineBetween(v.x - 10 - ox, 560, v.x + v.w + 10 - ox, 560);
    const zone = this.add.zone(640, 360, v.w + 40, v.h + 40).setInteractive();
    zone.on('pointerdown', (p, lx, ly, ev) => ev.stopPropagation());
    zone.on('pointerup', () => { Sfx.click(); close(); });
    o.add([g, zone]);

    // the big menu board, where the record gets chalked up
    const BX = 890, BY = 300, BW = 420, BH = 250;
    const bg = this.add.graphics();
    bg.fillStyle(0x7a4e32).fillRoundedRect(BX - BW / 2 - 14, BY - BH / 2 - 14, BW + 28, BH + 28, 16);
    bg.fillStyle(0xb9855a).fillRoundedRect(BX - BW / 2 - 10, BY - BH / 2 - 10, BW + 20, BH + 20, 13);
    bg.fillStyle(0x3f7a63).fillRoundedRect(BX - BW / 2, BY - BH / 2, BW, BH, 8);
    bg.lineStyle(3.5, OLN).strokeRoundedRect(BX - BW / 2, BY - BH / 2, BW, BH, 8);
    o.add(bg);
    const head = addText(this, BX, BY - 82, '', 30, '#fffaf3', { fontStyle: '600' }).setOrigin(0.5);
    const num = addText(this, BX, BY + 6, '', 104, '#fffaf3', { fontStyle: '600' }).setOrigin(0.5);
    const foot = addText(this, BX, BY + 92, '', 24, '#fffaf3', { fontStyle: '600' }).setOrigin(0.5);
    o.add([head, num, foot]);

    // Lion, and the giant pizza in his paws
    const LX = 400, LY = 640;
    const lion = addChef(this, LX, LY, 1.25, 'happy'); o.add(lion);
    const pz = this.add.container(LX, LY - 66); o.add(pz);
    const R0 = 74;
    pz.add(this.add.image(0, 0, 'pizza-4-baked').setDisplaySize(R0 * 2 * 160 / 144, R0 * 2 * 160 / 144));
    const tops = this.menu.length ? this.menu : ['pepperoni', 'mushroom'];
    [[0, -0.52], [0.5, -0.16], [0.31, 0.43], [-0.31, 0.43], [-0.5, -0.16], [0, 0]].forEach(([dx, dy], i) =>
      pz.add(this.add.image(dx * R0, dy * R0, 'top-' + tops[i % tops.length]).setDisplaySize(R0 * 0.58, R0 * 0.58).setRotation((i % 3 - 1) * 0.3)));
    const paws = this.add.image(LX, LY - 50, 'chef-paws').setDisplaySize(120 * 1.25 * 1.22, 40 * 1.25 * 1.22); o.add(paws);

    // 1. wind up, and toss
    T({ targets: [lion, paws], y: '+=16', duration: 180, ease: 'Sine.Out', yoyo: true });
    T({ targets: pz, y: '+=16', duration: 180, ease: 'Sine.Out' });
    at(200, () => {
      Sfx.swish(); Sfx.buzz('medium');   // the toss
      T({ targets: pz, y: -260, angle: 720, scale: 1.5, duration: 520, ease: 'Cubic.Out' });
      T({ targets: [lion, paws], y: '-=34', duration: 180, ease: 'Sine.Out', yoyo: true });
    });
    // 2. it rains toppings (they tumble down past the board and settle out of sight)
    at(650, () => {
      for (let i = 0; i < 64; i++) {
        const s = Phaser.Math.Between(34, 54), x = v.x - ox + Math.random() * v.w;
        const im = this.add.image(x, -60 - Math.random() * 80, 'top-' + tops[i % tops.length]).setDisplaySize(s, s).setAngle(Math.random() * 360);
        o.add(im);
        T({ targets: im, y: 760, x: x + Phaser.Math.Between(-70, 70), angle: im.angle + Phaser.Math.Between(-400, 400),
          duration: Phaser.Math.Between(850, 1350), delay: i * 30, ease: 'Sine.In', onStart: () => { if (i % 6 === 0) Sfx.plop(i); } });
      }
    });
    // 3. the record, chalked up: the heading letter by letter, then the coins counting up
    const HEAD = 'BEST DAY EVER';
    for (let i = 1; i <= HEAD.length; i++) at(700 + i * 45, () => { head.setText(HEAD.slice(0, i)); if (HEAD[i - 1] !== ' ') Sfx.click(); });
    at(1350, () => {
      const c = { n: prev };
      T({ targets: c, n: now, duration: 1200, ease: 'Cubic.Out',
        onUpdate: () => { const k = Math.round(c.n); if (num.text !== String(k)) { num.setText(String(k)); if (k % 3 === 0) Sfx.coin(k % 4); } },
        onComplete: () => { num.setText(String(now)); Sfx.buzz('light'); Sfx.land(); T({ targets: num, scale: 1.18, duration: 160, yoyo: true, ease: 'Sine.Out' }); } });   // the new record lands on the board
    });
    at(2650, () => {
      foot.setText('Day ' + this.dayN + ' · ' + this.day.title);
      [[-1, -1], [1, -1]].forEach(([sx], i) => {
        const st = addStar(this, BX + sx * (BW / 2 + 4), BY - BH / 2 - 6, 76, true).setAngle(sx * 14); o.add(st);
        st.setDisplaySize(1, 1);
        T({ targets: st, displayWidth: 76, displayHeight: 76, delay: i * 130, duration: 260, ease: 'Back.Out', onStart: () => Sfx.coin(2 + i) });
      });
    });
    // 4. the pizza comes back down into his paws, and the sign drops in
    at(2900, () => {
      pz.setPosition(LX, -260).setScale(1.5);
      T({ targets: pz, y: LY - 66, angle: pz.angle + 360, scale: 1, duration: 360, ease: 'Quad.In',
        onComplete: () => {
          Sfx.win(); Sfx.buzz('heavy'); Sfx.buzz('success', 0.5);   // the catch, then the bell chord
          // the catch: the pizza squashes, Lion dips under it, then hops
          T({ targets: pz, scaleX: 1.2, scaleY: 0.82, duration: 90, yoyo: true });
          T({ targets: [lion, paws, pz], y: '+=14', duration: 90, yoyo: true,
            onComplete: () => T({ targets: [lion, paws, pz], y: '-=22', duration: 240, yoyo: true, repeat: -1, repeatDelay: 300, ease: 'Sine.Out' }) });
          // a quick burst of confetti
          const cols = [THEME.red, THEME.sun, THEME.mint, THEME.card, THEME.sky];
          for (let i = 0; i < 70; i++) {
            const cw = Phaser.Math.Between(9, 16), x = v.x - ox + Math.random() * v.w;
            const r = this.add.rectangle(x, -20 - Math.random() * 80, cw, cw * 0.6, hex(cols[i % cols.length])).setStrokeStyle(2, OLN).setAngle(Math.random() * 360);
            o.add(r);
            T({ targets: r, y: 760, x: x + Phaser.Math.Between(-90, 90), angle: r.angle + Phaser.Math.Between(-540, 540), duration: Phaser.Math.Between(800, 1400), delay: Math.random() * 250, ease: 'Sine.In' });
          }
        } });
    });
    at(3350, () => {
      const t = addText(this, 640, 0, 'NEW RECORD!', 54, THEME.card, { fontStyle: '600' }).setOrigin(0.5);
      const rg = this.add.graphics(), w = t.width + 80;
      rg.fillStyle(hex(THEME.redDark)).fillRoundedRect(640 - w / 2, -38, w, 84, 22);
      rg.fillStyle(hex(THEME.red)).fillRoundedRect(640 - w / 2, -44, w, 84, 22);
      rg.lineStyle(LINE, OLN).strokeRoundedRect(640 - w / 2, -44, w, 84, 22);
      const rib = this.add.container(0, -140, [rg, t]); o.add(rib);
      T({ targets: rib, y: 92, duration: 380, ease: 'Back.Out' });
      Sfx.yay();
    });
    // (a tap skips it at any time; left alone, it closes by itself)
    const hint = addText(this, v.x + v.w - ox - 24, v.y + v.h - oy - 22, 'tap to skip', 20, THEME.inkSoft).setOrigin(1, 0.5); o.add(hint);
    at(4000, () => hint.setText('tap to carry on'));
    at(7500, close);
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
    for (const m of this.makers) for (const c of m.cells) {
      if (c.making) {
        c.making.t += dt;
        if (c.making.t >= c.making.total) {
          c.ready = { id: this.nextId++, size: c.size, tops: [], cooked: 0 };
          c.making = null;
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
    if (!this.cur && this.queue.length) {
      this.cur = this.queue.shift();
      // Off to serve someone whose pizza is waiting on the warming rack (and not in his paws): he fetches it first.
      const s = this.cur;
      if (s.type === 'serve' && !s.fetched) {
        s.fetched = true;
        const good = (p) => p && this.matches(p, s.c) && p.cooked >= this.bakeTime && !bakeLook(p, this.bakeTime).burnt;
        const k = this.pass.findIndex(good);
        if (k >= 0 && !this.hands.some(good) && this.hands.length < this.capacity) {
          this.queue.unshift(s);
          this.cur = this.job('pass', { k, take: true }, PASS.slots[k] - 40, PASS.y - 36);
        }
      }
    }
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
        else if (r === 'walk') { a.phase = 'walk'; }   // (its place was taken on the way: off to the next free one)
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
    else if (this.makers.some(m => m.cells.some(c => c.ready))) h = 'Tap the fresh dough to pick it up.';
    else if (anyOven) h = 'Baking… you can start the next pizza meanwhile!';
    else if (waiting && !this.makers.some(m => m.cells.some(c => c.making))) h = 'Tap a ball of dough: the size they want (¼, ½ or whole).';
    if (this.hint.text !== h) this.hint.setText(h);
  }

  drawDynamic() {
    const g = this.dynBack, f = this.dynFront, u = this.ui, mk = this.dynMarks;
    g.clear(); f.clear(); u.clear(); mk.clear();
    const bt = this.bakeTime, CR = 0xfffaf3, RED = 0xe5534b, GREEN = 0x86cf6c;
    this.frameNo++;
    // a round timer: cream face, a pie that fills, the brown rim
    const dial = (gr, x, y, r, k, col) => {
      gr.fillStyle(CR).fillCircle(x, y, r);
      if (k > 0) { gr.fillStyle(col).beginPath(); gr.slice(x, y, r - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false); gr.fillPath(); }
      gr.lineStyle(3.5, OLN).strokeCircle(x, y, r);
    };
    // a dashed line round the inside of a rounded box
    const dashBox = (gr, x, y, w, h, r, col) => {
      gr.lineStyle(3.2, col);
      const run = (x0, y0, x1, y1) => {
        const len = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(len / 19)), step = len / n;
        for (let i = 0; i < n; i++) {
          const a = (i * step + step * 0.22) / len, b = (i * step + step * 0.78) / len;
          gr.lineBetween(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b);
        }
      };
      run(x + r, y, x + w - r, y); run(x + w, y + r, x + w, y + h - r); run(x + w - r, y + h, x + r, y + h); run(x, y + h - r, x, y + r);
      [[x + w - r, y + r, -90], [x + w - r, y + h - r, 0], [x + r, y + h - r, 90], [x + r, y + r, 180]].forEach(([cx, cy, a0]) => {
        gr.beginPath(); gr.arc(cx, cy, r, Phaser.Math.DegToRad(a0 + 20), Phaser.Math.DegToRad(a0 + 70)); gr.strokePath();
      });
    };

    // Ovens. The whole oven shows how it's doing: a dark window when empty, warm yellow while
    // baking, a green frame when something's ready, a red frame, a shake and a big "!" on the
    // chimney when something's about to burn, charcoal when it's all burnt. Pizzas sit side by side
    // (an oven holds four quarters), and each one carries its own mark.
    for (const o of this.ovens) {
      const looks = o.pizzas.map(p => bakeLook(p, bt));
      const any = o.pizzas.length > 0;
      const hot = looks.some(L => L.smoke > 0 && !L.burnt), allBurnt = any && looks.every(L => L.burnt);
      const ready = looks.some(L => L.done && L.smoke <= 0);
      const shake = hot && !CALM ? Math.sin(this.clock * 44) * 3.6 : 0;
      o.img.x = o.x + shake;
      // in a hurry the whole oven blinks pale tomato
      const skin = this.ovenSkin + (hot && (CALM || Math.floor(this.clock * 5) % 2 === 0) ? '-hot' : '');
      if (o.img.texture.key !== skin) o.img.setTexture(skin);
      const w = ovenWindow(o), unit = w.w / 4;
      w.x += shake;
      const frame = hot ? RED : ready ? GREEN : 0;
      const glass = !any ? 0x8d6f5e : allBurnt ? 0x5d4a44 : hot ? 0xf9a35f : 0xffcb62;
      g.fillStyle(frame || glass).fillRoundedRect(w.x, w.y, w.w, w.h, 10);
      if (frame) g.fillStyle(glass).fillRoundedRect(w.x + 7, w.y + 7, w.w - 14, w.h - 14, 5);
      // the baking stone, marked off in four places
      const sy = w.y + w.h - (frame ? 12 : 9), dark = !any || allBurnt;
      g.lineStyle(3, dark ? 0x6f5548 : 0xe9a23c).lineBetween(w.x + 12, sy, w.x + w.w - 12, sy);
      for (let k = 1; k < 4; k++) g.lineBetween(w.x + k * unit, sy - 5, w.x + k * unit, sy);
      g.lineStyle(3.5, OLN).strokeRoundedRect(w.x, w.y, w.w, w.h, 10);
      if (hot) {
        const big = CALM ? 37 : 35 + Math.abs(Math.sin(this.clock * 9)) * 5;
        this.fx('bang' + o.x, 'bang', o.x + shake, o.y - 84, 8.5).setDisplaySize(big, big);
      }
      let ux = 0;
      o.pizzas.forEach((p, i) => {
        const cx = w.x + (ux + p.size / 2) * unit, cy = w.y + w.h / 2 - 4;
        const r = p.size === 1 ? 47 : p.size === 2 ? 41 : 32;
        const L = looks[i];
        this.pizzaView(p, p, cx + (p.size === 1 ? -1 : 0), cy + (p.size === 2 ? 2 : p.size === 1 ? -1 : 0), r, L, 2.5);
        if (L.burnt) this.fx('sad' + p.id, 'burnt-face', cx + (p.size === 1 ? -6 : 0), cy + (p.size === 4 ? 0 : 8), 2.6).setDisplaySize(p.size === 1 ? 30 : 38, p.size === 1 ? 20.5 : 26);
        p.hit = { x: cx - shake, y: o.y, w: unit * p.size, h: o.h };
        // its own mark, on the pizza's top corner: a timer filling while it bakes, a green tick when
        // it's ready, a grey cross once it's burnt
        const dx = cx + unit * p.size / 2 - 17, dy = w.y + 17;
        if (L.burnt) {
          mk.fillStyle(0x8d7468).fillCircle(dx, dy, 12); mk.lineStyle(3.5, OLN).strokeCircle(dx, dy, 12);
          mk.lineStyle(3.5, CR).lineBetween(dx - 4.5, dy - 4.5, dx + 4.5, dy + 4.5).lineBetween(dx + 4.5, dy - 4.5, dx - 4.5, dy + 4.5);
        } else if (L.smoke > 0) {
          // (burning: the oven itself says so, with its one big "!")
        } else if (L.done) {
          const rr = 12.5 + Math.abs(Math.sin(this.clock * 5)) * 2;
          mk.fillStyle(GREEN).fillCircle(dx, dy, rr); mk.lineStyle(3.5, OLN).strokeCircle(dx, dy, rr);
          mk.lineStyle(3.8, CR).beginPath(); mk.moveTo(dx - 6, dy + 0.5); mk.lineTo(dx - 1.5, dy + 5); mk.lineTo(dx + 6, dy - 5); mk.strokePath();
        } else dial(mk, dx, dy, 12.5, p.cooked / bt, 0xeeb23c);
        // steam curls up off the oven over a ready pizza; smoke over one that's burning or burnt
        if (L.done) {
          const tex = L.burnt ? 'smoke-dark' : L.smoke > 0 ? 'smoke' : 'steam', n = L.burnt ? 2 : 1;
          for (let k = 0; k < n; k++) {
            const t = (this.clock * 0.7 + k / n + p.id * 0.37) % 1;
            this.fx('smk' + p.id + '-' + k, tex, cx - 14 + k * 15 + Math.sin(this.clock * 3 + p.id) * 2, o.y - 46 - t * 16, 7.2).setDisplaySize(17, 36).setAlpha(Math.min(1, (1 - t) * 1.8));
          }
        }
        ux += p.size;
      });
    }

    // Dough stations. The ball that was tapped is rolled out flat right where it sat (a puff of flour,
    // then its timer), and the finished base waits there to be picked up. Each place works on its own, so
    // the other two balls stay ready to tap.
    for (const m of this.makers) for (const at of m.cells) {
      const busy = at.making || at.ready;
      at.ball.setVisible(!busy); at.pip.setVisible(!busy);
      if (at.making) {
        const k = at.making.t / at.making.total, wob = CALM ? 0 : Math.sin(this.clock * 12) * 2.5;
        const rw = 44 + k * 22 + wob * 2, rh = 40 + k * 10 - wob * 2;
        g.fillStyle(0xf1d59c).fillEllipse(at.x, at.y - 4, rw, rh);
        g.lineStyle(4, OLN).strokeEllipse(at.x, at.y - 4, rw, rh);
        if (at.making.t < 0.3 && !CALM) {
          const q = at.making.t / 0.3;
          g.fillStyle(CR, 1 - q);
          [[-1, -0.5], [1, -0.4], [-0.7, 0.8], [0.8, 0.7], [0, -1]].forEach(([dx, dy]) => g.fillCircle(at.x + dx * (26 + q * 22), at.y + dy * (20 + q * 16), 8 - q * 3));
        }
        dial(g, at.x + (at.size === 4 ? 20 : 27), at.y - 30, 14, k, GREEN);
      }
      if (at.ready) this.pizzaView(at.ready, at.ready, at.x + (at.size === 1 ? -2 : 0), at.y - 4 + (at.size === 2 ? -6 : 0), 34, bakeLook(at.ready, bt), 2.5);
    }

    // the warming rack: whatever is waiting in each bay (drawn the way the ovens show theirs)
    this.pass.forEach((p, k) => {
      if (!p) return;
      const r = p.size === 1 ? 43 : p.size === 2 ? 39 : 29;
      this.pizzaView(p, p, PASS.slots[k] + (p.size === 1 ? -1 : 0), PASS.y + (p.size === 2 ? 3 : 0), r, bakeLook(p, bt), 2.5);
    });

    // tables
    for (const t of this.tables) {
      if (t.pizza) this.pizzaView(t.pizza, t.pizza, t.x + 125, t.y + 48 + (t.pizza.size === 2 ? -6 : 0), 37, bakeLook(t.pizza, bt), 5.5);
    }

    // What the chef is carrying: each pizza rides on a wooden peel, tipped well up at his side (the second
    // one, with the serving tray, goes out the other side). It's held the way the closet's friends hold their
    // things (its Star wand): the whole peel is drawn on top of him, with the rounded end of its handle lying
    // on his paw, a little past the paw's middle. Nothing else is drawn for the paw.
    // (The closet's paw spot for Lion is 66 out from his middle and 36 above his feet, in his drawing's units.)
    const ch = this.chef, dep = this.chefC.depth, py = ch.y - 36 * CHEF_SCALE + this.lion.y;
    this.hands.forEach((p, i) => {
      const s = i === 0 ? 1 : -1, gx = ch.x + s * 66 * CHEF_SCALE, tilt = 0.55, reach = 71;
      this.fx('peel' + i, 'peel', gx, py, dep + 0.4).setDisplaySize(128, 96).setFlipX(s > 0).setOrigin(s > 0 ? 9 / 128 : 119 / 128, 0.5).setRotation(-s * tilt);
      const bx = gx + s * reach * Math.cos(tilt), by = py - reach * Math.sin(tilt);
      this.pizzaView(p, p, bx + (p.size === 1 ? -3 : 0), by - (p.size === 2 ? 5 : 0), 35, bakeLook(p, bt), dep + 0.41);
      p.held = { x: bx, y: by };   // (where to tap it, to put it back)
    });

    // customers' order bubbles, with their patience hearts inside
    for (const c of this.customers) {
      if (c.state === 'walking' || c.state === 'leaving') continue;
      const S = SPOTS[c.spot];
      const h = this.hearts(c), urgent = c.state === 'waiting' && h <= 1;
      const bx = BUBBLE.x + (urgent && !CALM ? Math.sin(this.clock * 26) * 2 : 0), by = S.y - 100, bw = BUBBLE.w, bh = BUBBLE.h;
      // always cream with the house-brown outline (the critic's is butter); a late order gets a
      // dashed tomato line round the inside, and shivers
      const fill = c.critic ? 0xfff0c2 : CR;
      f.fillStyle(fill).fillRoundedRect(bx, by, bw, bh, 20);
      f.lineStyle(3.5, OLN).strokeRoundedRect(bx, by, bw, bh, 20);
      f.fillStyle(fill).fillTriangle(bx + 3, by + 26, bx - 13, by + 37, bx + 3, by + 48);
      f.lineStyle(3.5, OLN).lineBetween(bx, by + 26, bx - 13, by + 37).lineBetween(bx - 13, by + 37, bx, by + 48);
      if (urgent) dashBox(f, bx + 6, by + 6, bw - 12, bh - 12, 14, RED);
      if (c.state === 'thinking') {
        for (let i = 0; i < 3; i++) f.fillStyle(OLN, (Math.floor(this.clock * 4) % 3) === i ? 1 : 0.3).fillCircle(bx + 69 + i * 27, by + bh / 2, 7.5);
        continue;
      }
      this.orderView(c, bx + 2, by - 1, h);
    }

    // a ring showing how far along the sprinkling is
    const a = this.cur;
    if (a && a.phase === 'work' && a.t) dial(u, a.t.x + 206, a.t.y + 30, 17, 1 - a.left / a.total, GREEN);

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
    const clear = list.length > 1 && !this.ended;
    this.clearBtn.setVisible(clear);
    if (this.mode !== 'upgrade') this.dayLabel.setVisible(!clear);

    // top bar: clock, goal bar, coins, streak (between days: just your coins)
    if (this.mode === 'upgrade') { this.coinText.setText(String(Save.coins)); this.goalText.setText(''); this.streakIcon.setVisible(false); }
    else {
      const d = this.day, k = Phaser.Math.Clamp(this.clock / d.dur, 0, 1);
      const hy = this.hudY || 0;   // the top bar follows the top of the screen
      dial(u, 714, 36 + hy, 25, k, this.doorClosed ? RED : 0xffd166);
      u.fillStyle(OLN).fillCircle(714, 36 + hy, 3);
      const gx = 758, gw = 252, gk = Phaser.Math.Clamp(this.earned / d.goal, 0, 1);
      u.fillStyle(CR).fillRoundedRect(gx, 20 + hy, gw, 32, 16);
      if (gk > 0) u.fillStyle(gk >= 1 ? 0x9bd583 : 0xffd166).fillRoundedRect(gx, 20 + hy, Math.max(32, gw * gk), 32, 16);
      u.lineStyle(3.5, OLN).strokeRoundedRect(gx, 20 + hy, gw, 32, 16);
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
