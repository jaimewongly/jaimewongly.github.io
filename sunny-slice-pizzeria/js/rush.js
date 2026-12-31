// The busy kitchen: customers line up, and every tap happens right away. Tap a ball of dough and it starts
// rolling; tap something that's ready and it hops into Chef Lion's paws; tap where it goes (a table, an oven,
// the warming rack, a customer, the bin) and it's there. Lion stays put in the middle of his kitchen: nobody
// walks anywhere, and there's no list of jobs to wait for.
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
const LANE_Y = 420;                                                    // where the chef stands (his feet), between the counter and the tables
const OVENS = [540, 776, 1012].map(x => ({ x, y: 181, w: 232, h: 150 }));
const CHEF_X = OVENS[1].x + 4;                                          // where Lion stands (under the middle oven: see the side counters)
// dough stations, one under the other down the side counter
// (each board is as wide as the counter allows and its three balls of dough sit BALL_GAP apart, so each
// one is a full-size thing to tap on a phone: 100 stage units is about 50 px)
const MAKERS = [344, 468, 592].map(y => ({ x: 1268, y, w: 272, h: 108 }));
const BALL_GAP = 100, MAKER_ROW = 124;                                 // ...and the boards are MAKER_ROW apart: a board's taps reach halfway to the next
const HELD_SEEN = 38, HELD_HIT = 52;                                   // a pizza in Lion's paws: how big it's drawn (its radius), and how far out a tap on it counts
const TABLES = [360, 612, 864].map(x => ({ x, y: 426, w: 250, h: 264 }));
const TOP_REACH = 60;                                                  // a near miss on a tub this far (about 30 px on a phone) still counts, when it's for a table with a pizza
const TRASH = { x: 1090, y: 331, w: 68, h: 88 }, TRASH_PAD = 22;           // (its taps reach TRASH_PAD past the bin, as far as the drinks cart and the dough boards)
// The warming rack, in the corner where the oven counter meets the dough counter: a little hot cupboard with
// two bays where anything Lion carries can wait (rolled dough, a topped pizza, a baked one; not a burnt one).
// Nothing changes on the rack: dough stays dough, and a baked pizza is out of the oven, so it never burns.
const PASS = { x: 1268, y: 235, w: 256, h: 96, slots: [1210, 1326], foot: 289 };

// The side counters (2026-12-27, Jaime: the breadsticks were "really hard to click" with their plates stacked up
// into the first pizza oven, so the drink machine moved over to the right, by the dough boards, and the plates now
// sit beside the breadstick oven in a row, where they can be big).
//   - by the queue, under the first pizza oven: a cart with the breadstick oven at its right end and its plates
//     of breadsticks in a row on its left (two in front and, with three, one behind them in the middle);
//   - on the right, between Lion and the bin by the dough boards: the drink machine on its own little cart.
// Lion stands under the middle oven, so the pizzas in his paws stay clear of both carts.
// Things stand on a cart with their feet at CART_TOP; SK and SY carry the first design's units (cart top at
// y 400, drawn SIDE_K times bigger) into the room, for the carts' own heights.
const SIDE_K = 1.16, CART_TOP = 414;
const SY = (y) => CART_TOP + (y - 400) * SIDE_K, SK = (n) => n * SIDE_K;
const STAND = SY(401), CART_Y = 386;                                   // where the ovens' and the machine's feet are, and the carts' tops (40 deep)
const STICK_CART = { x0: 360, x1: 636 }, DRINK_CART = { x0: 923, x1: 1053 };
const SO = PIZZA_ART.STICK_OVEN;                                       // the breadstick oven's drawing: 102 x 116
const STICKS = { x: STICK_CART.x1 - 2 - SO.w / 2, y: STAND - SO.h / 2, w: SO.w, h: SO.h };
const STICK_WIN = { x: STICKS.x - SO.w / 2 + SO.win[0], y: STAND - SO.h + SO.win[1], w: SO.win[2], h: SO.win[3] };   // its window
const STICK_KNOB = { x: STICKS.x - SO.w / 2 + SO.knob[0], y: STAND - SO.h + SO.knob[1], r: SO.knob[2] + 2 };       // its timer
// the plates: in a row along the front of the cart, between the oven and the cart's left end, the first one by the
// oven; whichever was filled last is handed out first, and each one is drawn over the one to its left. The fewer
// plates the oven fills (the Plates upgrade), the bigger they are: one 96 x 60, two 88 x 55, three 80 x 50.
const PLATE_ROW = { x0: STICK_CART.x0 + 2, x1: STICKS.x - SO.w / 2 + 2, y: CART_Y + 18 };
const plateSpots = (n) => {
  const w = [96, 88, 80][n - 1], h = w * 0.625, step = n > 1 ? (PLATE_ROW.x1 - PLATE_ROW.x0 - w) / (n - 1) : 0;
  return [...Array(n)].map((_, i) => ({ x: n > 1 ? PLATE_ROW.x1 - w / 2 - i * step : (PLATE_ROW.x0 + PLATE_ROW.x1) / 2, y: PLATE_ROW.y + (h - 50) * 0.4, w, h }));
};
const DRINKS = { x: (DRINK_CART.x0 + DRINK_CART.x1) / 2, y: STAND - 59, w: 120, h: 118 };   // the drink machine (its kitchen drawing)
const CUP_K = 1.12, CUP_BOT = STAND - 12, CUP_W = 34 * CUP_K, CUP_H = 48 * CUP_K;   // the cups, a little bigger than the machine's drawing; they stand on its drip tray
const NOZZLE_Y = STAND - 118 + 68;                                     // where the lemonade comes out
// What a tap on the side counters reaches: the whole of each cart and everything on it, and SIDE_PAD past that.
const STICKS_HIT = { x: (STICK_CART.x0 + STICK_CART.x1) / 2, y: (STAND - SO.h + CART_Y + 42) / 2, w: STICK_CART.x1 - STICK_CART.x0, h: CART_Y + 42 - (STAND - SO.h) };
const DRINKS_HIT = { x: DRINKS.x, y: (STAND - 118 + CART_Y + 42) / 2, w: DRINK_CART.x1 - DRINK_CART.x0, h: CART_Y + 42 - (STAND - 118) };
const SIDE_PAD = 18;                                                   // how far past what's drawn a tap on them still counts
// The breadstick cart's own ground (2026-12-27, Jaime: the inner plates were "almost impossible" to tap): the cart
// and its plates sit just over the first toppings table's pizza board, whose taps used to win where the two
// overlapped (the board's middle is nearer), so the bottom half of each plate went to the table. A tap anywhere on
// the cart, its oven or its plates (down to STICKS_OWN.bottom, just below the biggest plates) is always for the
// breadsticks; only past that does the table's board get it.
const STICKS_OWN = { x0: STICK_CART.x0 - 6, x1: STICK_CART.x1 + 6, top: STAND - SO.h - 6, bottom: CART_Y + 54 };

const BAKE_TIMES = [7, 4.5, 2.5, 1.6]; // by Hotter Ovens level
let SMOKE_AFTER = 5;                 // seconds after done: starts smoking (twice as long with the Oven Timer)
let BURN_AFTER = 9;                  // seconds after done: burnt (twice as long with the Oven Timer)
const DOUGH_SPEED = [1, 0.7, 0.5, 0.34];   // by Speedy Dough level
const TOP_TIME = [0.45, 0.3, 0.15, 0.07];  // seconds to sprinkle one topping, by Speedy Toppings level (the table does it: nothing else waits)
const THINK_TIME = 1;
const FLY_TIME = 0.17;               // seconds a pizza takes to hop from one place to the next (just for show: it never holds up a tap)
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
// An arched mouth as points (for the ovens' fire-lit mouths): straight sides from the bottom up to the springline,
// then a half-ellipse over the top.
function archPts(cx, spring, rx, ry, bot, n = 24) {
  const pts = [{ x: cx - rx, y: bot }];
  for (let i = 0; i <= n; i++) { const t = Math.PI * i / n; pts.push({ x: cx - Math.cos(t) * rx, y: spring - Math.sin(t) * ry }); }
  pts.push({ x: cx + rx, y: bot });
  return pts;
}
// Flat fire tongues, as points: base y, half width, height, how many tongues (each a soft point, the tallest in
// the middle so the fire fills the dome's curve)
function firePts(cx, by, hw, h, n) {
  const pts = [{ x: cx - hw, y: by }], m = n * 8;
  for (let i = 0; i <= m; i++) {
    const x = -1 + 2 * i / m, u = (i % 8) / 8, k = Math.floor(i / 8), env = Math.sqrt(Math.max(0, 1 - x * x)) * (0.8 + 0.2 * Math.sin(k * 2.3 + 1));
    const tip = Math.pow(1 - Math.abs(2 * u - 1), 0.8);
    pts.push({ x: cx + x * hw, y: by - h * env * (0.45 + 0.55 * tip) });
  }
  pts.push({ x: cx + hw, y: by });
  return pts;
}
// A breadstick twist (as PIZZA_ART.stickBody draws it, simplified for the live oven): a capsule of dough in col,
// with its spiral; k (0-1) is how baked it is: the tips brown and the glaze glint shows once it's golden.
function twist(q, x, y, s, col, rot, k) {
  const c = Math.cos(rot), sn = Math.sin(rot), P = (a, b) => ({ x: x + (a * c - b * sn) * s, y: y + (a * sn + b * c) * s });
  const cap = [];
  for (let i = 0; i <= 10; i++) { const t = -Math.PI / 2 + Math.PI * i / 10; cap.push(P(20 + 6 * Math.cos(t), 6 * Math.sin(t))); }
  for (let i = 0; i <= 10; i++) { const t = Math.PI / 2 + Math.PI * i / 10; cap.push(P(-20 + 6 * Math.cos(t), 6 * Math.sin(t))); }
  q.fillStyle(col).fillPoints(cap, true);
  q.lineStyle(2, lerpColor(0xe6cfa2, 0xc98a3e, k));
  [-14, -5, 4, 13].forEach(xx => { const a = P(xx + 3, -5.5), b = P(xx - 3, 5.5); q.lineBetween(a.x, a.y, b.x, b.y); });
  if (k > 0.6) { q.lineStyle(1.8, 0xf6d99a); const a = P(-14, -3), b = P(13, -3); q.lineBetween(a.x, a.y, b.x, b.y); }
  q.lineStyle(2.4, OLN).strokePoints(cap, true);
}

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
    this.decorData = (data && data.decor) || null;   // the decor shop is open (between days): { cat, preview }
    this.demoDay = !!(data && data.demo);              // the smoke robot's forced win: a finished day with a new best, nothing saved
    this.day = dayPlan((data && data.level) || (this.dayN === run.day ? run.level : this.dayN), this.dayN);
  }

  restartData() { return { day: this.dayN, level: this.day.level, mode: this.mode, decor: this.decorData || undefined }; }

  preload() {
    // a look being tried on in the decor shop shows in the kitchen while it's open
    Object.keys(DECOR_PREVIEW).forEach(k => delete DECOR_PREVIEW[k]);
    if (this.decorData && this.decorData.preview) DECOR_PREVIEW[this.decorData.pcat || this.decorData.cat] = this.decorData.preview;
    PIZZA_ART.preload(this); PIZZA_CAST.preloadChef(this, 330 * Math.min(2.5, PIZZA_ART.RES));
    this.preloadDecor();
  }

  // The pictures the decor shop's looks need (only the ones in use), and its cards' pictures while it's open.
  preloadDecor() {
    const res = PIZZA_ART.RES, A = PIZZA_ART, rows = [];
    const add = (k, svg, w, h) => { if (!this.textures.exists(k)) rows.push([k, svg, w, h]); };
    const rug = decorLook('rug').id, board = decorLook('board').id, sign = decorLook('sign').id, cloth = decorLook('cloth').id;
    const plant = decorLook('plant').id, cups = decorLook('cups');
    if (rug !== 'sage') add('rug-' + rug, A.rugStyled(352, 446, rug), 352, 446);
    if (board !== 'chalk') add('board-' + board, A.boardStyled(board), 190, 140);
    if (sign !== 'plain') { add('sign-open-' + sign, A.signStyled(true, sign), 96, 64); add('sign-closed-' + sign, A.signStyled(false, sign), 96, 64); }
    const ct = decorLook('counter');
    if (ct.id !== 'sage') { add('cart-sticks-' + ct.id, A.cart(276, ct), 276, 84); add('cart-drinks-' + ct.id, A.cart(130, ct), 130, 84); add('warmer-' + ct.id, A.warmer(ct), 256, 100); }
    if (cloth !== 'none') add('cloth-' + cloth, A.cloth(SIDE_X - COUNTER_X, cloth), SIDE_X - COUNTER_X, 44);
    if (plant !== 'basil') ['radio', 'space', 'none'].forEach(r => add('shelf-' + r + '-' + plant, A.shelf(r === 'none' ? false : r === 'radio' ? true : 'space', plant), 170, 92));
    add('cup-' + cups.id, A.cup(cups, true), 34, 48);
    add('sticks-' + cups.id, A.sticksPlate(cups), 64, 40);
    decorLook('bulbs').cols.forEach(c => add('bulb-c' + c.slice(1), A.bulb(c), 16, 22));
    // the open group's cards: each look shown in its place in a little corner of the kitchen
    if (this.decorData) this.decorCards(this.decorData.cat, add);
    this.loadSvgs(rows);
  }

  // The pictures for one decor group's cards (each look in its place in a little corner of the kitchen).
  decorCards(cat, add) {
    const A = PIZZA_ART, G = DECOR.find(q => q.id === cat) || DECOR[0], V = A.CORNER_VIEW[G.id] || A.CORNER_VIEW.all;
    const base = {}; DECOR.forEach(q => { base[q.id] = q.looks[0]; });
    G.looks.forEach(l => {
      const k = 'cn-' + G.id + '-' + l.id;
      if (this.textures.exists(k)) return;
      let lion = null;
      try { if (G.chef) lion = PIZZA_CAST.chefDressed(G.id === 'hat' ? l.id : 'toque', G.id === 'apron' ? l : null); } catch (e) { lion = null; }
      add(k, A.corner(Object.assign({}, base, { [G.id]: l }), G.id, lion), V[2] * 1.3, V[3] * 1.3);
    });
  }
  loadSvgs(rows) {
    const res = PIZZA_ART.RES;
    rows.forEach(([key, text, w, h]) => this.load.svg(key, URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' })), { width: Math.round(w * res), height: Math.round(h * res) }));
  }

  create() {
    this.fitRoom();
    if (!this.decorData) fadeIn(this);

    // What this kitchen owns, from the shop.
    this.nOvens = 1 + Save.level('oven');
    this.nMakers = 1 + Save.level('dough');
    this.nTables = 1 + Save.level('table');
    this.bakeTime = BAKE_TIMES[Save.level('ovenSpeed')];
    this.doughSpeed = DOUGH_SPEED[Save.level('doughSpeed')];
    this.topTime = TOP_TIME[Save.level('topSpeed')];
    this.capacity = 1 + Save.level('tray');
    this.patienceMul = [1, 1.2, 1.35][Math.min(2, Save.level('chairs'))];
    this.tipMul = [1, 1.15, 1.3][Math.min(2, Save.level('lights'))];
    SMOKE_AFTER = Save.has('ovenBell') ? 10 : 5; BURN_AFTER = Save.has('ovenBell') ? 18 : 9;
    this.menu = unlockedToppings();
    // the side counter: the drink machine's cups, and the breadstick oven (from day 3) with its plates
    this.hasSticks = this.day.menu.sticks;
    this.nCups = 1 + Math.min(2, Save.level('cups'));
    this.pourTime = POUR_TIMES[Math.min(2, Save.level('pour'))];
    this.nPlates = 1 + Math.min(2, Save.level('plates'));
    this.stickTime = STICK_TIMES[Math.min(2, Save.level('stickSpeed'))];
    this.cups = this.cupSpots(this.nCups).map(x => ({ x, state: null, t: 0 }));   // state: null, 'pour' or 'ready'
    this.stick = { baking: null, ready: 0 };
    this.plates = plateSpots(this.nPlates);
    this.cupLook = decorLook('cups');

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
    this.tables = TABLES.slice(0, this.nTables).map(t => Object.assign({ pizza: null, work: [], grab: false }, t));   // (work = toppings being sprinkled; grab = pick it up when they're on)
    this.pass = [null, null];   // what's waiting on the warming rack
    this.customers = [];
    this.spots = SPOTS.map(() => null);
    this.hands = [];
    this.fliers = [];          // pizzas on their way to a customer or the bin (just for show)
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
    this.dynSide = this.add.graphics().setDepth(3.55);   // the side counter's cups and breadstick window
    this.ui = this.add.graphics().setDepth(9);
    // the how-to line for the first days: on the side counter at the end of the dough counter, clear of Lion
    // (or pinned to the counter front, once all three boards are in)
    this.hint = this.chip(OVENS[1].x, WALL_Y + 37, 20);
    if (this.nMakers < 3) { this.hint.wrap = 236; this.hint.setPosition(MAKERS[0].x, MAKERS[2].y + 6); }

    this.input.on('pointerdown', p => this.tap(p.worldX, p.worldY));
    // P, Esc or the space bar pause and unpause
    this.input.keyboard.on('keydown', e => {
      if (!['p', 'P', 'Escape', ' '].includes(e.key) || this.mode !== 'play' || this.ended || helpOpen()) return;
      if (this.menuO) this.resume(); else this.showMenu();
    });
    if (this.decorData) this.showDecor();
    else {
      if (this.mode === 'upgrade') this.buildUpgradeTags();
      else if (this.demoDay) this.time.delayedCall(300, () => { this.earned = Math.max(1, this.day.goal) + 12; this.served = 6; this.endDay(); });
      else this.showDayIntro();
      if (Save.data.news) this.showNews();
    }
  }

  onResize() { this.fitRoom(); rebakeGraphics(this); if (this.stamps && Math.abs(this.stampK - Math.max(1, this.cameras.main.zoom)) > 0.01) this.dropStamps(); }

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
    // (the wall and floor colours come from the decor shop)
    const WL = decorLook('wall'), FL = decorLook('floor');
    // Flat bands, edge to edge (so wide phones have no gaps). The wall, with a tiled wainscot under a rail:
    g.fillStyle(hex(WL.wall)).fillRect(x0, v.y - 10, ww, WALL_Y + 10 - v.y);
    // (2026-12-31 makeover: the ovens' fires are the room's light: two flat rings of warm light on the wall round each)
    if (WL.glow) OVENS.slice(0, this.nOvens).forEach(o => { g.fillStyle(hex(WL.glow[0])).fillEllipse(o.x, o.y - 30, 280, 250); g.fillStyle(hex(WL.glow[1])).fillEllipse(o.x, o.y - 30, 236, 200); });
    if (WL.id === 'butter') OVENS.slice(0, this.nOvens).forEach(o => { g.fillStyle(0xf4e5c6).fillEllipse(o.x, o.y - 30, 280, 250); g.fillStyle(0xf8ecd2).fillEllipse(o.x, o.y - 30, 236, 200); });
    g.fillStyle(hex(WL.band)).fillRect(x0, 164, ww, WALL_Y - 164);
    if (WL.id === 'butter') {
      // (2026-12-31 makeover: the first wall is cream plaster over a wainscot of square glazed terracotta tiles,
      // each with a little glaze glint)
      const TS = 31.33;
      g.lineStyle(2.5, hex(WL.tile));
      for (let y = 165 + TS; y < WALL_Y - 4; y += TS) g.lineBetween(x0, y, x1, y);
      for (let x = Math.floor(x0 / TS) * TS; x < x1; x += TS) g.lineBetween(x, 165, x, WALL_Y);
      g.lineStyle(2.5, 0xd88a62);
      for (let x = Math.floor(x0 / TS) * TS, i = 0; x < x1; x += TS, i++) { const y = 165 + (i % 3) * TS; g.lineBetween(x + 6, y + 7, x + 13, y + 7); }
    } else if (WL.dado) {
      drawOps(g, PIZZA_ART.dadoOps(WL, x0, x1, 165, WALL_Y));
    } else {
      g.lineStyle(3, hex(WL.tile)).lineBetween(x0, 210, x1, 210);
      for (let r = 0; r < 2; r++) for (let x = Math.floor(x0 / 96) * 96 + (r ? 48 : 0); x < x1; x += 96) g.lineBetween(x, 167 + r * 45, x, 209 + r * 46);
    }
    g.fillStyle(hex(A.woodLight)).fillRect(x0, 154, ww, 11);
    g.lineStyle(3, OLN).lineBetween(x0, 154, x1, 154).lineBetween(x0, 165, x1, 165);
    // the floor: big quiet tiles, with a little tomato diamond where every other set of corners meets
    const T = 142, fx0 = Math.floor(x0 / T) * T + 20;
    if (FL.style) drawOps(g, PIZZA_ART.floorOps(FL, x0, x1, WALL_Y, bottom, 1, fx0, WALL_Y + T - 30));
    else {
    g.fillStyle(hex(FL.floor)).fillRect(x0, WALL_Y, ww, bottom - WALL_Y);
    g.lineStyle(2.5, hex(FL.line));
    for (let y = WALL_Y + T - 30; y < bottom; y += T) g.lineBetween(x0, y, x1, y);
    for (let x = fx0; x < x1; x += T) g.lineBetween(x, WALL_Y + 3, x, bottom);
    g.fillStyle(hex(FL.dot));
    for (let x = fx0, i = 0; x < x1; x += T, i++) for (let y = WALL_Y + T - 30, j = 0; y < bottom; y += T, j++) {
      if ((i + j) % 2) continue;
      g.fillPoints([{ x, y: y - 9 }, { x: x + 9, y }, { x, y: y + 9 }, { x: x - 9, y }], true);
    }
    }
    // the counter along the back wall, for the ovens: a top, and a front with a towel and a cutter hung on it
    g.fillStyle(hex(A.woodLight)).fillRect(COUNTER_X, WALL_Y, x1 - COUNTER_X, 20);
    // (2026-12-31 makeover: a wood top over an olive-painted front, with little panels)
    const CT = decorLook('counter');   // (its colour from the decor shop: sage paint first)
    g.fillStyle(hex(CT.front)).fillRect(COUNTER_X, WALL_Y + 20, SIDE_X - COUNTER_X, 32);   // (second pass: a calmer sage)
    g.lineStyle(2.5, hex(CT.panel));
    for (let x = COUNTER_X + 14; x + 90 < SIDE_X; x += 104) g.strokeRoundedRect(x, WALL_Y + 26, 90, 20, 4);
    if (CT.vein) { g.lineStyle(2, hex(CT.vein)); for (let x = COUNTER_X + 14; x + 90 < SIDE_X; x += 104) g.lineBetween(x + 12, WALL_Y + 42, x + 40, WALL_Y + 31).lineBetween(x + 52, WALL_Y + 40, x + 78, WALL_Y + 30); }
    g.lineStyle(3, hex(A.woodDark)).lineBetween(COUNTER_X, WALL_Y + 20, SIDE_X, WALL_Y + 20);
    // ...and round the corner, the dough counter down the right side: a top of sage glazed tiles, and an olive front
    g.fillStyle(hex(CT.top)).fillRect(SIDE_X, WALL_Y + 20, x1 - SIDE_X, bottom - WALL_Y - 20);
    g.lineStyle(2.5, hex(CT.topLine));
    for (let y = WALL_Y + 20 + 62; y < bottom; y += 62) g.lineBetween(SIDE_X, y, x1, y);
    for (let x = SIDE_X + 62; x < x1; x += 62) g.lineBetween(x, WALL_Y + 22, x, bottom);
    g.fillStyle(hex(CT.front)).fillRect(SIDE_X - 7, WALL_Y + 52, 7, bottom - WALL_Y - 52);
    g.lineStyle(LINE, OLN).lineBetween(x0, WALL_Y, x1, WALL_Y).lineBetween(COUNTER_X, WALL_Y + 52, SIDE_X - 7, WALL_Y + 52)
      .lineBetween(COUNTER_X, WALL_Y, COUNTER_X, WALL_Y + 52).lineBetween(SIDE_X - 7, WALL_Y + 52, SIDE_X - 7, bottom);
    g.lineStyle(3, hex(A.woodDark)).lineBetween(SIDE_X, WALL_Y + 53, SIDE_X, bottom);
    // (the walls, floor and counters never change while the kitchen is open: kept as one picture, see bakeGraphics)
    bakeGraphics(this, g, { x: x0 - 2, y: v.y - 12, w: ww + 4, h: bottom - v.y + 14 });

    // the shop front: the menu, the sign, the door the customers come through, and the mat they queue on
    // (when favourite friends are pinned on the closet's Photo wall, their Polaroids hang on a string across the
    // top of the wall, over the menu board and the door; the board and the sign move down a little to make room)
    const res = Math.min(2.5, PIZZA_ART.RES);
    try { this.favShots = PIZZA_CAST.favourites(Math.round(72 * res)); } catch (e) { this.favShots = []; }
    const pics = this.favShots.length > 0, sx = 212, sy = pics ? 198 : 132;
    const board = decorLook('board').id, bkey = board === 'chalk' ? 'board' : 'board-' + board;
    if (pics) this.add.image(100, 207, bkey).setDisplaySize(132, 97).setDepth(1);
    else this.add.image(100, 174, bkey).setDisplaySize(160, 118).setDepth(1);
    this.add.image(DOOR.x, WALL_Y, 'door').setOrigin(0.5, 1).setDisplaySize(112, 163).setDepth(1);
    // the OPEN sign (a fancier one from the decor shop is a little bigger); between days it says nothing, unless
    // the decor shop is open, so the sign can be seen
    this.signStyle = decorLook('sign').id;
    const plainSign = this.signStyle === 'plain', showSign = !up || !!this.decorData;
    this.signImg = this.add.image(sx, sy + (plainSign ? 0 : 4), plainSign ? 'sign-open' : 'sign-open-' + this.signStyle).setDisplaySize(plainSign ? 64 : 80, plainSign ? 39 : 53).setDepth(1.02).setVisible(showSign);
    this.doorSign = addText(this, sx, sy + (plainSign ? 5 : 4 + PIZZA_ART.SIGN_TEXT_Y[this.signStyle]), 'OPEN', 14, THEME.greenInk, { fontStyle: '600' }).setOrigin(0.5).setDepth(1.03).setVisible(showSign);
    const rug = decorLook('rug').id;
    this.add.image(4, 262, rug === 'sage' ? 'rug' : 'rug-' + rug).setOrigin(0, 0).setDisplaySize(352, 446).setDepth(0.5);
    // a cloth along the oven counter's front, from the decor shop
    const cloth = decorLook('cloth').id;
    if (cloth !== 'none') this.add.image(COUNTER_X, WALL_Y + 17, 'cloth-' + cloth).setOrigin(0, 0).setDisplaySize(SIDE_X - COUNTER_X, 44).setDepth(0.9);
    // the bin, on the floor at the end of the oven counter
    this.add.image(TRASH.x, TRASH.y, 'trash').setDisplaySize(60, 86).setDepth(1);
    // the tip jar, standing on the end of the counter: it fills up as the day's tips come in
    this.tips = 0;
    this.jar = this.add.image(385, WALL_Y + 17, 'jar-0').setOrigin(0.5, 1).setDisplaySize(42, 55).setDepth(2.4);
    // the corner by the dough counter: a shelf of jars (the Cozy Radio sits on it once it's bought), and pizza boxes below
    const plant = decorLook('plant').id, shelf = Save.has('chairs') ? 'radio' : up ? 'space' : 'none';
    this.add.image(1253, 140, plant !== 'basil' ? 'shelf-' + shelf + '-' + plant : shelf === 'none' ? 'shelf' : 'shelf-' + shelf).setDisplaySize(176, 95).setDepth(1);
    // the warming rack stands here, under the shelf (between days too: the price tags for this corner hang in
    // front of it)
    this.add.image(PASS.x, PASS.foot, decorLook('counter').id === 'sage' ? 'warmer' : 'warmer-' + decorLook('counter').id).setOrigin(0.5, 1).setDisplaySize(PASS.w, PASS.h).setDepth(1);
    this.drawPhotoString();
    this.buildSides();

    if (Save.has('lights')) this.drawFairyLights(false);
    if (Save.has('chairs')) this.drawRadio();

    // An oven or table that isn't bought yet shows only between days, as a pencil plan of it taped up in its place
    // (its price tag hangs over it).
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
        // (between days, the next place to buy shows as a pencil plan instead, with its price tag over it)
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

  // The side counters: the cart by the queue with, from day 3, the breadstick oven and its plates (before then, a
  // crate of tomatoes and a sack of flour keep their places), and the drink machine's cart on the right (one cup spot
  // under each nozzle). They stand in front of the oven counter, behind the topping tables.
  buildSides() {
    const ct = decorLook('counter').id, cart = (key, c) => this.add.image((c.x0 + c.x1) / 2, CART_Y, ct === 'sage' ? key : key + '-' + ct).setOrigin(0.5, 0).setDisplaySize(c.x1 - c.x0, 84).setDepth(3.4);
    cart('cart-sticks', STICK_CART); cart('cart-drinks', DRINK_CART);
    this.drinkImg = this.add.image(DRINKS.x, STAND, 'drinks-' + this.nCups + '-k').setOrigin(0.5, 1).setDisplaySize(DRINKS.w, DRINKS.h).setDepth(3.5);
    this.drinkImg.bw = DRINKS.w; this.drinkImg.bh = DRINKS.h;
    if (this.hasSticks || this.mode === 'upgrade') {
      this.stickImg = this.add.image(STICKS.x, STAND, 'stickoven').setOrigin(0.5, 1).setDisplaySize(SO.w, SO.h).setDepth(3.5).setAlpha(this.hasSticks ? 1 : 0.45);
      this.stickImg.bw = SO.w; this.stickImg.bh = SO.h;
    } else {
      this.add.image(STICKS.x - 4, STAND + 1, 'crate').setOrigin(0.5, 1).setDisplaySize(SK(108), SK(75)).setDepth(3.5);
      this.add.image(PLATE_ROW.x0 + 40, STAND + 1, 'sack').setOrigin(0.5, 1).setDisplaySize(SK(56), SK(70)).setDepth(3.5);
    }
  }

  // Where the cups stand on the drink machine's drip tray (one under each nozzle), for 1, 2 or 3 cups.
  cupSpots(n) { return PIZZA_ART.CUP_X[n].map(dx => DRINKS.x + dx); }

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
    bakeGraphics(this, g, { x: x0 - 8, y: y0 - 8, w: x1 - x0 + 16, h: sag + 16 });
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
      bakeGraphics(this, f, { x: -w / 2 - 1, y: top - 1, w: w + 2, h: h + 2 });
      bakeGraphics(this, o, { x: -w / 2 - 2, y: -9, w: w + 4, h: top + h + 11 });
    });
  }

  // A string of fairy lights along the top of the wall (decor from the shop): flat bulbs that take turns
  // to twinkle. It runs up to the first oven and starts again after the last one, so the chimneys and
  // their badges stay clear. ghost = the unlit string shown between days before it's bought.
  drawFairyLights(ghost) {
    const wire = this.add.graphics().setDepth(1.3).setAlpha(ghost ? 0.5 : 1);   // (in front of the door)
    const v = this.view, span = 236, y0 = 78;
    const lo = OVENS[0].x - 122, hi = OVENS[this.nOvens - 1].x + 122, cols = decorLook('bulbs').cols;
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
        bulbs.push(this.add.image(bx, by, ghost ? 'bulb-off' : 'bulb-c' + cols[k++ % 5].slice(1)).setDisplaySize(13, 18).setDepth(1.31).setAlpha(ghost ? 0.6 : 1));
      });
    });
    // the two hooks it's tied off on
    [lo, hi].forEach(x => { wire.fillStyle(hex(PIZZA_ART.C.cream)).fillCircle(x, y0, 5); wire.lineStyle(3, OLN).strokeCircle(x, y0, 5); });
    const ends = starts.concat([lo, hi]);
    bakeGraphics(this, wire, { x: Math.min(...ends) - 8, y: y0 - 10, w: Math.max(hi, ...starts.map(x => x + span)) - Math.min(...ends) + 16, h: 26 });
    if (CALM || ghost) return;
    let turn = 0;
    this.time.addEvent({ delay: 700, loop: true, callback: () => { turn++; bulbs.forEach((b, i) => { const on = (i + turn) % 3 === 0; b.setDisplaySize(on ? 16 : 13, on ? 22 : 18); }); } });
  }

  // The Cozy Radio (decor from the shop; its save id is still 'chairs'): it sits on the corner shelf, and
  // while the music's playing little notes drift up from it every couple of seconds (it adds its own player
  // to the band: see Music in js/core.js). The first time the kitchen is seen with it, it says hello.
  drawRadio() {
    const x = 1300, y = 112;
    const note = (dx, delay) => {
      const n = this.add.image(x + dx, y, 'note').setDisplaySize(22, 25).setDepth(2.6).setAlpha(0);
      this.tweens.add({ targets: n, y: y - 34, x: n.x + (Math.random() * 24 - 12), alpha: { from: 1, to: 0 }, angle: { from: -8, to: 10 }, delay, duration: 2300, ease: 'Sine.Out', onComplete: () => n.destroy() });
    };
    if (CALM) this.add.image(x + 16, y - 6, 'note').setDisplaySize(18, 21).setDepth(2.6);
    else this.time.addEvent({ delay: 1900, loop: true, callback: () => {
      // (not while the game is paused, or with the music switched off; between days the kitchen is quiet but the band plays on)
      if ((this.paused && this.mode !== 'upgrade') || this.ended || !Music.on) return;
      note(-16 + Math.random() * 12, 0); note(4 + Math.random() * 12, 380);
    } });
    if (Save.data.radioHello) return;
    Save.data.radioHello = 1; Save.write();
    this.time.delayedCall(700, () => {
      if (!this.sys || !this.sys.isActive()) return;
      Sfx.yay(); Sfx.buzz('light');   // the radio comes on: a little chime and a light tap
      const c = this.chip(1262, 214, 23, THEME.greenInk).setDepth(13).setText('Cozy tunes on!');
      if (CALM) { this.time.delayedCall(2600, () => c.destroy()); return; }
      [-30, -12, 6, 24].forEach((dx, k) => note(dx, k * 140));
      c.setScale(0.6);
      this.tweens.add({ targets: c, scale: 1, duration: 240, ease: 'Back.Out' });
      this.tweens.add({ targets: c, y: c.y - 26, alpha: 0, delay: 2200, duration: 600, onComplete: () => c.destroy() });
    });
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
    // hotter ovens: hung from the counter's edge, under the middle oven (the side counter is under the first).
    // A new oven: in its empty place.
    tag('ovenSpeed', OVENS[1].x - 46, WALL_Y + 44);
    // the side counter: one tag on the drink machine and one on the breadstick oven, for the cheaper of each one's
    // two upgrades (the breadstick oven's only once it's in the kitchen)
    const next = (ids) => ids.map(id => UPGRADES.find(q => q.id === id)).filter(u => Save.level(u.id) < u.prices.length)
      .sort((a, b) => a.prices[Save.level(a.id)] - b.prices[Save.level(b.id)])[0];
    const dr = next(['cups', 'pour']); if (dr) tag(dr.id, DRINKS.x, STAND - DRINKS.h + 14, 0.86);
    const sk = this.hasSticks && next(['plates', 'stickSpeed']); if (sk) tag(sk.id, STICKS.x - 40, STAND - SO.h + 14, 0.86);
    if (this.nOvens < 3) tag('oven', OVENS[this.nOvens].x, OVENS[this.nOvens].y - 62);
    // speedy toppings: tied to the top edge of the first table, over its pizza board. A new table: in its empty place.
    tag('topSpeed', TABLES[0].x + 125, TABLES[0].y - 4);
    if (this.nTables < 3) tag('table', TABLES[this.nTables].x + 125, TABLES[this.nTables].y + 70);
    // speedy dough: in front of the warming rack, right above the first dough board. A new board: over the
    // things that are keeping its place.
    tag('doughSpeed', 1192, 196, 0.86);
    if (this.nMakers < 3) tag('dough', MAKERS[this.nMakers].x, MAKERS[this.nMakers].y - 58);
    // the Cozy Radio's place is on the shelf; its tag hangs under the shelf
    if (!Save.has('chairs')) {
      this.add.image(1299, 133, 'ghost-radio').setDisplaySize(78, 68).setDepth(1.1);
      tag('chairs', 1312, 186, 0.86);
    }
    // the fairy lights: the unlit string is up along the wall, and its tag hangs from it in front of the door
    if (!Save.has('lights')) { this.drawFairyLights(true); tag('lights', DOOR.x, 86, (this.favShots || []).length ? 0.82 : 1); }   // (a little smaller when photos hang either side of the door)
    // Lion waits on the mat, with the serving tray set out beside him
    if (tag('tray', 262, 270)) this.add.image(262, 404, 'icon-tray').setDisplaySize(84, 84).setDepth(3);
    // one line of help, on the empty floor under the Hotter Ovens tag (Lion's spot, while he waits on the mat)
    this.hint.wrap = 0;
    this.hint.setPosition(OVENS[1].x, 414);
    this.hint.setText('Tap a tag to upgrade.');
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
    // ...and one that has a new place hops over to it in a little arc (it's already there as far as taps go)
    if (!CALM && key === p) {
      if (p.at && Math.hypot(p.at.x - x, p.at.y - y) > 14) p.fly = { x: p.at.dx, y: p.at.dy, r: p.at.dr, t: this.clock };
      if (p.fly) {
        const k = (this.clock - p.fly.t) / FLY_TIME, F = p.fly;
        if (k >= 1 || k < 0) p.fly = null;
        else {
          const e = k * (2 - k), d = Math.hypot(x - F.x, y - F.y);
          x = F.x + (x - F.x) * e; y = F.y + (y - F.y) * e - Math.sin(Math.PI * k) * Math.min(44, d * 0.16);
          r = F.r + (r - F.r) * e; depth = Math.max(depth, 8.6);
        }
      }
      p.at = { x: arguments[2], y: arguments[3], dx: x, dy: y, dr: r };
    }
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

  // A still shape (an oven's window, an order bubble, a timer's face) shown as a kept picture instead of being re-drawn
  // from scratch every frame (see bakeGraphics in js/core.js): it's drawn once for each look it has (name), at the
  // screen's full sharpness, and after that only placed. draw(g, x, y) draws it with its own (0, 0) at x, y; box is
  // the room it takes round that spot. If a picture can't be kept, it's drawn on gr every frame as before.
  shape(id, name, box, draw, x, y, depth, gr) {
    if (!this.stamps) {
      this.stamps = new Map(); this.stampK = Math.max(1, this.cameras.main.zoom);
      this.events.once('shutdown', () => { this.dropStamps(); this.dropStamps(); });
    }
    let key = this.stamps.get(name);
    if (key === undefined) {
      const g = this.make.graphics({}, false);
      draw(g, 0, 0);
      key = bakeCanvas(this, g, box, this.stampK);
      g.destroy();
      this.stamps.set(name, key);
    }
    if (!key) { draw(gr, x, y); return null; }
    const im = this.fx(id, key, x, y, depth), k = this.stampK;
    return im.setScale(1 / k).setOrigin(-box.x * k / im.frame.width, -box.y * k / im.frame.height);
  }
  // The kept shapes are drawn again at the new sharpness after the screen changes size (the old pictures go once
  // nothing shows them any more: at the end of the next frame).
  dropStamps() {
    if (this.oldStamps) { this.oldStamps.forEach(k => { if (k && this.textures.exists(k)) this.textures.remove(k); }); this.oldStamps = null; }
    if (this.stamps) { this.oldStamps = [...this.stamps.values()]; this.stamps = null; }
  }

  // What a customer wants, shown in their order bubble, with their patience hearts underneath.
  // A pizza fills the top row (with its toppings beside it, big enough to read); drinks and plates of breadsticks
  // go in the top row when there's no pizza, or beside the hearts when there is. Whatever has been handed over
  // fades, with a green tick on it.
  orderView(c, x, y, hearts) {
    const key = 'order' + c.id, G = c.got || { pizza: false, drinks: 0, sticks: 0 };
    const sig = (G.pizza ? 1 : 0) + ':' + G.drinks + ':' + G.sticks;
    let v = this.pviews.get(key);
    if (v && v.sig !== sig) { v.c.destroy(); this.pviews.delete(key); v = null; }
    if (!v) {
      const box = this.add.container(0, 0), pizza = c.pizza !== false;
      const done = (im, on, tx, ty, ts) => { if (!on) return; im.setAlpha(0.38); box.add(this.add.image(tx, ty, 'tick').setDisplaySize(ts, ts)); };
      if (pizza) {
        const base = this.add.image(c.size === 1 ? 38 : 34, c.size === 2 ? 23 : c.size === 1 ? 24 : 29, 'pizza-' + c.size + '-baked').setDisplaySize(c.size === 1 ? 64 : 54, c.size === 1 ? 64 : 54);
        box.add(base);
        const tps = c.tops.map((id, i) => this.add.image(86 + i * 41, 29, 'top-' + id).setRotation(0.3).setDisplaySize(42, 42));
        box.add(tps);
        if (G.pizza) { tps.forEach(t => t.setAlpha(0.38)); done(base, true, 46, 36, 30); }
      }
      // the drinks and breadsticks, one picture each
      const extras = [];
      for (let i = 0; i < (c.drinks || 0); i++) extras.push(['cup-' + this.cupLook.id, 34, 48, i < G.drinks]);
      for (let i = 0; i < (c.sticks || 0); i++) extras.push(['sticks-' + this.cupLook.id, 64, 40, i < G.sticks]);
      const big = !pizza;
      extras.forEach(([tex, w, h, got], i) => {
        const s = (big ? 54 : 38) / Math.max(w, h);
        const ex = big ? 38 + i * 58 : 22 + i * 38, ey = big ? 30 : 71;
        const im = this.add.image(ex, ey, tex).setDisplaySize(w * s, h * s);
        box.add(im); done(im, got, ex + 9, ey + 8, big ? 26 : 22);
      });
      // patience hearts: full size, or a little smaller beside a pizza order's drinks and breadsticks
      const small = !big && extras.length > 0;
      const hs = [0, 1, 2, 3, 4].map(i => this.add.image(small ? 93 + i * 20.5 : 27 + i * 27, 72, 'heart-full').setDisplaySize(small ? 20 : 25, small ? 18.6 : 23.2));
      box.add(hs);
      v = { c: box, sig, hs, n: 5 };
      this.pviews.set(key, v);
      v.n = -1;
    }
    if (v.n !== hearts) {
      // a heart pops as it empties
      if (hearts < v.n && v.n >= 0 && !CALM) { const h = v.hs[hearts]; if (h) this.tweens.add({ targets: h, scale: h.scale * 1.5, duration: 110, yoyo: true }); }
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
    if (up) addButton(this, 68, 34, 112, 46, '‹ Home', { size: 23, onClick: () => { this.clearPreview(); goTo(this, 'Title'); } }).setDepth(11);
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
      addButton(this, 590, 34, 130, 46, 'Shop', { size: 23, kind: 'warm',
        onClick: () => goTo(this, 'Shop', { back: 'Kitchen', backData: { day: this.dayN, level: this.day.level, mode: 'upgrade' } }) }).setDepth(11);
      this.decorBtn = addButton(this, 760, 34, 180, 46, 'Decorate', { size: 23, kind: this.decorData ? 'go' : 'warm',
        onClick: () => this.decorData ? this.closeDecor() : this.openDecor('floor') }).setDepth(11);
      addButton(this, 980, 34, 240, 46, 'Start ' + dayName + ' ›', { size: 23, kind: 'go',
        onClick: () => { this.clearPreview(); goTo(this, 'Kitchen', { day: this.dayN, level: this.day.level }); } }).setDepth(11);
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
    bakeGraphics(this, g, { x: v.x - 12, y: v.y - 412, w: v.w + 24, h: 490 - v.y });
  }

  buildChef() {
    const up = this.mode === 'upgrade';
    // between days Lion waits on the queue mat, beside the things he could buy for himself
    this.chef = { x: up ? 96 : CHEF_X, y: up ? 560 : LANE_Y, say: null, mood: 'wait' };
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
    // The order: one, two or three things. Most have a pizza (never more than one); the rest are drinks and,
    // from day 3, plates of breadsticks, in any mix (three drinks is fine). The food critic always wants a pizza.
    const M = this.day.menu, wsum = M.weights.reduce((a, b) => a + b, 0);
    let roll = Math.random() * wsum, k = 1;
    for (let i = 0; i < M.weights.length; i++) { roll -= M.weights[i]; if (roll < 0) { k = i + 1; break; } }
    const pizza = !!critic || Math.random() < M.pizza;
    let drinks = 0, sticks = 0;
    for (let i = pizza ? 1 : 0; i < k; i++) { if (this.hasSticks && Math.random() < 0.45) sticks++; else drinks++; }
    const c = {
      id: this.nextId++, who, spot, size, tops, critic: !!critic, pizza, drinks, sticks,
      got: { pizza: false, drinks: 0, sticks: 0 },   // what's been handed over so far
      state: 'walking', t: 0, waited: 0,
      // a bigger order gets a little more patience
      patience: this.day.patience * this.patienceMul * (critic ? 0.65 : 1) * (1 + 0.2 * (k - 1)),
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
  }

  // ---------- tapping: every tap happens right away ----------

  tap(x, y) {
    if (this.paused || this.ended) return;
    const a = this.jobAt(x, y);
    if (!a) return;
    // (a soft "nope": the pizza in his paws has nowhere to go back to)
    if (a.type === 'nope') { Sfx.nope(); Sfx.buzz('light'); this.chefSays(a.say); return; }
    this.cue(a);
    this.reach(a.bx);
    const r = this.attempt(a);
    if (r === 'done' || r === 'refused') return;   // (done: it made its own sound and buzz)
    if (r[0] === '~') { Sfx.click(); Sfx.buzz('select'); this.chefSays(r.slice(1)); return; }   // not ready yet: a gentle word
    Sfx.nope(); Sfx.buzz('light'); this.chefSays(r);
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
    if (job.type === 'drink' || job.type === 'sticks') {
      const im = job.type === 'drink' ? this.drinkImg : this.stickImg;
      if (!im || CALM) return;
      if (im.tw) im.tw.stop();
      im.setDisplaySize(im.bw * 1.05, im.bh * 0.93);
      im.tw = this.tweens.add({ targets: im, displayWidth: im.bw, displayHeight: im.bh, duration: 180, ease: 'Back.Out' });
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
    if (inR(TRASH, TRASH_PAD)) add(TRASH, 2, () => this.job('trash', {}, TRASH.x, TRASH.y - 26));
    // the side counters: each cart is one big thing to tap, with everything on it (the breadstick oven and its
    // row of plates; the drink machine and its cups)
    if (inR(DRINKS_HIT, SIDE_PAD)) add(DRINKS_HIT, 2, () => this.job('drink', {}, DRINKS.x, DRINKS.y));
    if (this.hasSticks && inR(STICKS_HIT, SIDE_PAD)) {
      add(STICKS_HIT, 2, () => this.job('sticks', {}, STICKS.x, STICKS.y));
      if (x >= STICKS_OWN.x0 && x <= STICKS_OWN.x1 && y >= STICKS_OWN.top && y <= STICKS_OWN.bottom) found[found.length - 1].own = true;
    }
    // the warming rack: its two bays, and all the corner around them (up to the shelf, out to the screen's edge)
    if (x >= SIDE_X - 4 && y >= 170 && y < PASS.foot) {
      const k = x < PASS.x ? 0 : 1;
      add({ x: PASS.slots[k], y: PASS.y, w: 124, h: PASS.h }, 2, () => this.job('pass', { k }, PASS.slots[k] - 40, PASS.y - 36));
    }
    // Dough stations: the whole board is three buttons, and its taps reach out past its edges: a little way
    // into the floor on the left, to the edge of the screen on the right, and halfway to the next board above
    // and below. Each of the three places is its own little station: a tap starts the size of dough nearest to
    // it, and once the dough is rolled, the next tap on that place picks it up.
    // So all three sizes can be rolled one after another and wait there, ready.
    this.makers.forEach((m, i) => {
      const L = m.x - m.w / 2, R = m.x + m.w / 2, last = i === this.makers.length - 1;
      if (x < L - 22 || y < (i ? m.y - MAKER_ROW / 2 : PASS.foot) || y >= m.y + MAKER_ROW / 2 + (last ? 10 : 0)) return;
      const cell = m.cells.reduce((a, c) => Math.abs(x - c.x) < Math.abs(x - a.x) ? c : a), k = m.cells.indexOf(cell);
      const x0 = k === 0 ? L : cell.x - BALL_GAP / 2, x1 = k === 2 ? R : cell.x + BALL_GAP / 2;
      add({ x: (x0 + x1) / 2, y: m.y, w: x1 - x0, h: m.h }, 0, () => this.job(cell.ready ? 'pickDough' : 'dough', { m, size: cell.size }, cell.x, m.y));
    });
    // tables: a topping tub (its whole cell), or the pizza board at the top
    // (a tub's taps reach TOP_REACH out past the table's sides, into the next table, for the forgiving rule below)
    for (const t of this.tables) {
      if (x < t.x - TOP_REACH || x > t.x + t.w + TOP_REACH || y < t.y - 10 || y > t.y + t.h + 19) continue;
      if (y >= t.y + 96) {
        // the nearest tub in the row and column tapped, so the gaps and the table's edges count too
        let best = null;
        for (const b of t.bins) if (!best || Math.abs(x - b.x) / b.w + Math.abs(y - b.y) / b.h < Math.abs(x - best.x) / best.w + Math.abs(y - best.y) / best.h) best = b;
        if (best) {
          add(best, 2, () => this.job('topping', { t, id: best.id }, best.x - best.w / 2 + 20, best.y - best.h / 2 + 18));
          const f = found[found.length - 1];
          f.tub = t.pizza ? 'pizza' : 'empty';
          if (!t.pizza && (x < t.x - 8 || x > t.x + t.w + 8)) found.pop();   // (an empty table's tubs reach only as far out as before)
          continue;
        }
      }
      if (x >= t.x - 8 && x <= t.x + t.w + 8) { add({ x: t.x + t.w / 2, y: t.y + 43, w: t.w, h: 106 }, 2, () => this.job('table', { t }, t.x + 44, t.y + 22)); found[found.length - 1].tbl = true; }
    }
    if (!found.length) return null;
    found.sort((a, b) => a.d - b.d || a.prio - b.prio || a.c - b.c);
    // on the breadstick cart's own ground, the breadsticks win over the toppings table below it
    const own = found.find(f => f.own);
    if (own && (found[0].tbl || found[0].tub)) return own.make();
    // Forgiving toppings: tubs on a table with no pizza can't do anything, so a tap that lands on one of those
    // but is within TOP_REACH (about 30 px on a phone) of a tub on a table that has a pizza goes to that one.
    // "No pizza on this table!" is only for taps that are clearly on an empty table.
    if (found[0].tub === 'empty') {
      const near = found.find(f => f.tub === 'pizza' && f.d <= TOP_REACH);
      if (near) return near.make();
    }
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
    const s = this.backSpot(p);
    if (!s) return { type: 'nope', say: p.cooked > 0 ? (bakeLook(p, this.bakeTime).burnt ? 'It\'s burnt: bin it!' : 'The warming rack is full!') : 'No free spot to put it back!' };
    return this.job('putBack', { p, m: s.m || null, t: s.t || null, w: s.w != null ? s.w : null }, s.w != null ? PASS.slots[s.w] : s.m ? s.m.x : s.t.x + 125, 0);
  }

  // What a tap asks for: the kind of thing, what it's about, and where it is (bx: Lion leans that way).
  job(type, data, bx, by) { return Object.assign({ type, bx, by }, data); }

  // ---------- doing what was tapped ----------

  // Do it, now. Returns 'done', 'refused' (a customer said no), a line starting with '~' when the thing just
  // isn't ready yet (still rolling, still baking), or the reason it can't be done.
  attempt(a) {
    const H = this.hands, full = H.length >= this.capacity, bt = this.bakeTime;
    switch (a.type) {
      case 'dough': {
        const c = this.cellOf(a.m, a.size);
        if (c.making) return '~Still rolling!';
        c.making = { size: a.size, t: 0, total: DOUGH_TIME[a.size] * this.doughSpeed };
        Sfx.squish(); Sfx.buzz('light');   // dough starts
        return 'done';
      }
      case 'pickDough': {
        const c = this.cellOf(a.m, a.size);
        if (!c.ready) return '~Still rolling!';
        if (full) return 'My paws are full!';
        c.ready.from = { m: a.m }; c.ready.popT = this.clock;
        H.push(c.ready); c.ready = null;
        Sfx.plop(); Sfx.buzz('light');   // dough picked up
        return 'done';
      }
      case 'table': {
        const t = a.t, raw = H.find(p => p.cooked === 0);
        if (!t.pizza && raw) {
          t.pizza = raw; t.work = []; t.grab = false; H.splice(H.indexOf(raw), 1);
          raw.popT = this.clock;
          Sfx.plop(2); Sfx.buzz('light');   // dough set on the table
          return 'done';
        }
        if (!t.pizza) return H.length ? 'That one\'s baked already!' : 'Bring some dough first!';
        if (full) return 'My paws are full!';
        // still being sprinkled: it hops into his paws the moment the last topping is on
        if (t.work.length) { t.grab = true; Sfx.click(); Sfx.buzz('select'); return 'done'; }
        this.lift(t);
        return 'done';
      }
      case 'topping': {
        // The table sprinkles it on: a moment each, one after another, while you get on with something else.
        const t = a.t, p = t.pizza;
        if (!p) return 'No pizza on this table!';
        if (p.tops.includes(a.id) || t.work.some(w => w.id === a.id)) { Sfx.click(); Sfx.buzz('select'); return 'done'; }
        t.work.push({ id: a.id, left: this.topTime, total: this.topTime });
        Sfx.sprinkle(); Sfx.buzz('select');   // sprinkling starts (it buzzes once more as the topping lands)
        return 'done';
      }
      case 'takeOut': case 'oven': {
        const o = a.o, done = (p) => p.cooked >= bt;
        // a tap on a baked pizza takes that one out
        if (a.p && o.pizzas.includes(a.p) && done(a.p) && !full) { this.takeOut(o, a.p); return 'done'; }
        const used = o.pizzas.reduce((n, p) => n + p.size, 0);
        const raw = H.find(p => p.cooked === 0 && used + p.size <= 4);
        if (raw) {
          H.splice(H.indexOf(raw), 1);
          raw.inOven = true; raw.popT = this.clock;
          o.pizzas.push(raw);
          Sfx.ovenIn(); Sfx.buzz('light');   // into the oven: the door, and a warm whoosh
          return 'done';
        }
        // otherwise whichever is most done comes out
        const p = o.pizzas.slice().sort((x, y) => y.cooked - x.cooked)[0];
        if (p && done(p) && !full) { this.takeOut(o, p); return 'done'; }
        if (H.some(q => q.cooked === 0)) return 'The oven is full!';
        if (!p) return 'Nothing to bake!';
        if (!done(p)) return '~Still baking!';
        return 'My paws are full!';
      }
      case 'putBack': {
        // back where it came from (or the nearest thing to it that's free)
        H.splice(H.indexOf(a.p), 1);
        if (a.w != null) this.pass[a.w] = a.p; else if (a.m) this.cellOf(a.m, a.p.size).ready = a.p; else { a.t.pizza = a.p; a.t.work = []; a.t.grab = false; }
        a.p.popT = this.clock;
        Sfx.plop(1); Sfx.buzz('light');   // set back down: a soft plop and a light tap
        return 'done';
      }
      case 'pass': {
        // The warming rack. A tap on something there picks it up; a tap on an empty bay sets down what Lion is
        // carrying: dough, a topped pizza or a baked one (anything but a burnt one).
        // It's forgiving about which bay was tapped when only one thing could have been meant.
        const S = this.pass, o = 1 - a.k;
        const mine = H.find(p => !bakeLook(p, bt).burnt);
        const take = (k) => { const p = S[k]; S[k] = null; p.from = { w: k }; p.popT = this.clock; H.push(p); Sfx.plop(3); Sfx.buzz('light'); return 'done'; };
        const put = (k) => { H.splice(H.indexOf(mine), 1); S[k] = mine; mine.popT = this.clock; Sfx.plop(2); Sfx.buzz('light'); return 'done'; };
        if (S[a.k]) return !full ? take(a.k) : mine && !S[o] ? put(o) : 'My paws are full!';
        if (mine) return put(a.k);
        if (S[o] && !full) return take(o);
        return H.length ? 'It\'s burnt: that one\'s for the bin!' : 'Nothing to set down yet!';
      }
      case 'trash': {
        if (!H.length) return 'Nothing to throw away!';
        const p = H.find(q => bakeLook(q, bt).burnt) || H[0];
        H.splice(H.indexOf(p), 1);
        this.flyOff(p, TRASH.x, TRASH.y - 8, 15);
        Sfx.swish(); Sfx.buzz('light');   // into the bin
        return 'done';
      }
      case 'drink': {
        // The drink machine. A tap fills the next empty cup by itself (nothing ever spills).
        // A tap anywhere on it hands a full cup first, to whoever has waited longest for a drink (2026-12-27, the
        // breadsticks' rule: it used to serve only once EVERY cup was full, so a full cup could sit there while a
        // tap poured another). With no full cup, or no one waiting for a drink, a tap pours.
        if (this.cups.some(q => q.state === 'ready')) {
          const c = this.needer('drinks');
          if (c) { this.deliver(c, { drinks: true }); return 'done'; }
        }
        const free = this.cups.find(q => !q.state);
        if (free) { free.state = 'pour'; free.t = 0; Sfx.pour(); Sfx.buzz('light'); return 'done'; }
        return this.cups.some(q => q.state === 'pour') ? '~Still pouring!' : '~Every glass is full!';
      }
      case 'sticks': {
        // The breadstick oven. A tap bakes a tray: when it's done the breadsticks go onto plates by themselves (as
        // many plates as the tray fills) and wait there; they never burn.
        // A tap anywhere on the cart (the oven, its timer or any plate) hands over a ready plate first, to whoever
        // has waited longest for breadsticks, so exactly where it lands doesn't matter (2026-12-27, Jaime: only the
        // leftmost plate seemed to work. It was this rule, not the aim: a tap used to serve only while EVERY plate
        // was full, so after the first plate went, the next tap baked a new tray instead and the plates still
        // sitting there "didn't work"). With nothing ready, or no one waiting for breadsticks, a tap bakes.
        const S = this.stick;
        if (S.ready > 0) {
          const c = this.needer('sticks');
          if (c) { this.deliver(c, { sticks: true }); return 'done'; }
        }
        if (S.baking) return '~Still baking!';
        if (S.ready < this.nPlates) { S.baking = { t: 0, total: this.stickTime }; Sfx.trayIn(); Sfx.buzz('light'); return 'done'; }
        return '~Every plate is full!';
      }
      case 'serve': {
        // A tap on a customer hands over everything of theirs that's ready: their pizza (from Lion's paws or
        // straight off the warming rack), and their drinks and breadsticks straight from the side counter.
        const c = a.c;
        if (c.state !== 'waiting') return c.state === 'thinking' ? '~Still choosing!' : 'done';
        const wantPizza = c.pizza && !c.got.pizza;
        let refuse = null;
        if (wantPizza && !this.findPizza(c) && H.length) {
          const p = H.find(q => this.matches(q, c)) || H[0];
          const L = bakeLook(p, bt);
          refuse = L.burnt ? 'Eww, burnt!' : p.cooked < bt ? 'It\'s not baked!' : 'That\'s not my order!';
        }
        if (this.deliver(c, { pizza: true, drinks: true, sticks: true })) return 'done';
        if (refuse) { this.customerSays(c, refuse); Sfx.buzz('light'); return 'refused'; }
        // nothing of theirs is ready yet: say what's missing
        if (wantPizza) return 'My paws are empty!';
        if (c.got.drinks < c.drinks) return this.cups.some(q => q.state === 'pour') ? '~Their drink is pouring!' : 'Tap the lemonade jar first!';
        if (c.got.sticks < c.sticks) return this.stick.baking ? '~The breadsticks are baking!' : 'Bake some breadsticks first!';
        return 'done';
      }
    }
    return 'done';
  }

  // A pizza comes up off a table into Lion's paws.
  lift(t) {
    const p = t.pizza;
    p.from = { t }; p.popT = this.clock;
    this.hands.push(p); t.pizza = null; t.work = []; t.grab = false;
    Sfx.plop(4); Sfx.buzz('light');
  }

  // A pizza that's been served or binned hops over there before it goes (just for show).
  flyOff(p, x, y, r) { if (!CALM) this.fliers.push({ p, x, y, r, t: this.clock }); }

  // Lion leans towards whatever was just tapped.
  reach(x) { this.chef.lean = x < this.chef.x ? -1 : 1; this.chef.reachT = this.clock; }

  takeOut(o, p) {
    o.pizzas.splice(o.pizzas.indexOf(p), 1);
    p.inOven = false;
    this.hands.push(p);
    p.popT = this.clock;
    Sfx.ovenOut(); Sfx.buzz('light');   // a pizza comes out of the oven: the door, and a pop
  }

  matches(p, c) {
    return p.size === c.size && p.tops.length === c.tops.length && c.tops.every(t => p.tops.includes(t));
  }

  // A customer's pizza, ready to hand over: in Lion's paws, or on the warming rack.
  findPizza(c) {
    const bt = this.bakeTime, good = (p) => p && this.matches(p, c) && p.cooked >= bt && !bakeLook(p, bt).burnt;
    const h = this.hands.find(good);
    if (h) return { p: h, from: 'hands' };
    const k = this.pass.findIndex(good);
    return k >= 0 ? { p: this.pass[k], from: 'pass', k } : null;
  }

  // The waiting customer who has waited longest for a drink ('drinks') or breadsticks ('sticks').
  needer(kind) {
    return this.customers.filter(c => c.state === 'waiting' && c.got[kind] < c[kind]).sort((a, b) => b.waited / b.patience - a.waited / a.patience)[0] || null;
  }

  // Hand over what's ready of a customer's order (what: { pizza, drinks, sticks }). Each thing hops over to them
  // and gets ticked off their bubble; when everything's there they pay and go. Something handed over cheers them
  // up a little (their wait winds back a touch). Returns how many things went over.
  deliver(c, what) {
    const S = SPOTS[c.spot], tx = S.x + 44, ty = S.y - 62;
    let n = 0, gave = null;   // (gave: the last kind handed over, for its sound)
    if (what.pizza && c.pizza && !c.got.pizza) {
      const f = this.findPizza(c);
      if (f) {
        if (f.from === 'hands') this.hands.splice(this.hands.indexOf(f.p), 1); else this.pass[f.k] = null;
        this.flyOff(f.p, tx, ty, 22);
        c.got.pizza = true; n++; gave = 'pizza';
      }
    }
    if (what.drinks) while (c.got.drinks < c.drinks) {
      const cup = this.cups.find(q => q.state === 'ready');
      if (!cup) break;
      cup.state = null; c.got.drinks++; n++; gave = 'drink';
      this.hop('cup-' + this.cupLook.id, cup.x, CUP_BOT - CUP_H / 2, CUP_W, CUP_H, tx, ty, n);
    }
    if (what.sticks) while (c.got.sticks < c.sticks && this.stick.ready > 0) {
      this.stick.ready--; c.got.sticks++; n++; gave = 'sticks';
      const pl = this.plates[this.stick.ready];
      this.hop('sticks-' + this.cupLook.id, pl.x, pl.y, pl.w, pl.h, tx, ty, n);
    }
    if (!n) return 0;
    this.chef.happyT = this.clock + 0.6;   // Lion gives a happy hop
    if (c.got.pizza === !!c.pizza && c.got.drinks >= c.drinks && c.got.sticks >= c.sticks) this.servePizza(c);
    else {
      c.waited = Math.max(0, c.waited - c.patience * 0.08);
      // one sound for what went over (a whole order gets the coins instead)
      if (gave === 'sticks') Sfx.plate(); else if (gave === 'drink') Sfx.clink(); else Sfx.plop(2);
      Sfx.buzz('light');
    }
    return n;
  }

  // A drink or a plate of breadsticks hops from the side counter to a customer (just for show).
  hop(tex, x, y, w, h, tx, ty, i) {
    if (CALM) return;
    const im = this.add.image(x, y, tex).setDisplaySize(w, h).setDepth(8.6);
    this.tweens.add({ targets: im, x: tx + (i - 1) * 10, duration: 230, ease: 'Sine.InOut' });
    this.tweens.add({ targets: im, y: Math.min(y, ty) - 40, duration: 115, ease: 'Sine.Out', yoyo: false, onComplete: () =>
      this.tweens.add({ targets: im, y: ty, duration: 115, ease: 'Sine.In', onComplete: () => im.destroy() }) });
  }

  // The whole order is there: they pay and go.
  servePizza(c) {
    const hearts = this.hearts(c);
    const price = (c.pizza ? SIZE_PRICE[c.size] + c.tops.length : 0) + (c.drinks || 0) * DRINK_PRICE + (c.sticks || 0) * STICKS_PRICE;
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
  }

  // A tip hops into the jar on the counter, and the jar fills up through the day (just for show).
  tipInJar(x, y, tip) {
    this.tips += tip;
    const level = this.tips >= 40 ? 3 : this.tips >= 16 ? 2 : 1;
    const land = () => {
      this.jar.setTexture('jar-' + level);
      Sfx.tink(); Sfx.buzz('select');   // the tip coin drops into the jar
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

  // A pizzeria that was open before version 2 (the drink machine, the breadsticks, bigger orders and the decor
  // shop) gets this note once, the next time the kitchen opens. A tap anywhere puts it away.
  showNews() {
    Save.data.news = 0; Save.write();
    const v = this.view, ox = v.x + v.w / 2 - 640, oy = v.y + v.h / 2 - 360;
    const o = this.add.container(ox, oy).setDepth(30);
    const g = this.add.graphics();
    g.fillStyle(0xfffaf3, 0.62).fillRect(v.x - 10 - ox, v.y - 10 - oy, v.w + 20, v.h + 20);
    drawCard(g, 640 - 380, 360 - 250, 760, 500, { r: 28, edge: '#c9b48c', ledge: 8 });
    const zone = this.add.zone(640, 360, v.w + 40, v.h + 40).setInteractive();
    zone.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); Sfx.click(); o.destroy(); });
    o.add([g, zone]);
    o.add(addText(this, 640, 152, 'New at the pizzeria!', 44, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    const rows = [
      ['drinks-1', 132, 118, 'A lemonade jar: tap it, and it fills a glass by itself.'],
      ['stickoven', 112, 116, 'A breadstick oven (from day 3): tap it, and the\nbreadsticks bake and plate themselves. They never burn.'],
      ['order', 0, 0, 'Orders can be up to three things now. Tap the\ncustomer to hand over everything that\'s ready.'],
      ['decor', 0, 0, 'More upgrades in the Shop, and a Decor shop between\ndays (tap Decorate) to make the pizzeria yours!'],
    ];
    rows.forEach(([tex, w, h, str], i) => {
      const y = 228 + i * 78, x = 356;
      if (tex === 'order') { o.add(this.add.image(x - 22, y, 'pizza-2-baked').setDisplaySize(52, 52)); o.add(this.add.image(x + 18, y, 'cup-' + this.cupLook.id).setDisplaySize(30, 42)); o.add(this.add.image(x + 46, y + 4, 'sticks-' + this.cupLook.id).setDisplaySize(48, 30)); }
      else if (tex === 'decor') { o.add(this.add.image(x - 14, y, 'sign-open').setDisplaySize(70, 43)); o.add(this.add.image(x + 30, y - 4, 'bulb-c' + decorLook('bulbs').cols[0].slice(1)).setDisplaySize(18, 25)); o.add(this.add.image(x + 46, y + 2, 'bulb-c' + decorLook('bulbs').cols[1].slice(1)).setDisplaySize(18, 25)); }
      else { const k = 66 / Math.max(w, h); o.add(this.add.image(x, y, tex).setDisplaySize(w * k, h * k)); }
      o.add(addText(this, 430, y, str, 21, THEME.ink, { lineSpacing: 2 }).setOrigin(0, 0.5));
    });
    o.add(addText(this, 640, 566, 'tap anywhere to carry on', 20, THEME.inkSoft).setOrigin(0.5));
  }

  // ---------- the decor shop (between days, in the kitchen itself) ----------
  // A panel along the bottom of the screen: a chip for each group (floor, walls, rug...), and a card for each of
  // that group's looks. A tap on a card tries the look on in the kitchen above (nothing is bought); its button
  // buys it (and puts it in), or puts in one that's already bought. Lion's hat and apron show on Lion, who steps
  // into his kitchen while they're picked.
  openDecor(cat, preview) { this.scene.restart(Object.assign(this.restartData(), { decor: { cat, preview: preview || null } })); }
  // Another group's tab (2026-12-27, Jaime: the whole kitchen was redrawn on every tab, so everything moving in
  // it jumped back to its start): only the panel changes. The kitchen, its camera and whatever is moving in it
  // carry on, and a look being tried on stays on (pcat: the group it's from) until another card is tapped.
  decorTab(cat) {
    const D = this.decorData;
    if (!D || cat === D.cat || this.tabLoading) return;
    const rows = []; this.decorCards(cat, (k, svg, w, h) => rows.push([k, svg, w, h]));
    const show = () => {
      this.tabLoading = false;
      if (!this.sys.isActive() || this.decorData !== D) return;
      this.decorData = { cat, preview: D.preview, pcat: D.preview ? (D.pcat || D.cat) : undefined };
      if (this.decorO) this.decorO.destroy();
      this.showDecor(true);
    };
    if (!rows.length) return show();
    this.tabLoading = true;
    this.loadSvgs(rows);
    this.load.once('complete', show);
    this.load.start();
  }
  closeDecor() { this.clearPreview(); this.scene.restart(Object.assign(this.restartData(), { decor: undefined })); }
  clearPreview() { Object.keys(DECOR_PREVIEW).forEach(k => delete DECOR_PREVIEW[k]); }

  showDecor(again) {
    const D = this.decorData, G = DECOR.find(q => q.id === D.cat) || DECOR[0];
    const v = this.view, sf = this.safe, x0 = v.x + sf.l + 8, x1 = v.x + v.w - sf.r - 8, top = 432, bot = Math.min(v.y + v.h - sf.b - 6, 716);
    const o = this.decorO = this.add.container(0, 0).setDepth(25);
    const g = this.add.graphics();
    drawCard(g, x0, top, x1 - x0, bot - top - 6, { r: 24, edge: '#c9b48c' });
    const block = this.add.zone((x0 + x1) / 2, (top + bot) / 2, x1 - x0, bot - top).setInteractive();
    block.on('pointerdown', (p, lx, ly, ev) => ev.stopPropagation());
    o.add([g, block]);
    // Lion steps into his kitchen (clear of the panel), to show off a hat or an apron too
    if (!again) { this.chefC.setPosition(CHEF_X, LANE_Y); this.chef.x = CHEF_X; this.chef.y = LANE_Y; }
    // the group tabs, in two rows, with their full names
    const n = DECOR.length, per = Math.ceil(n / 2), gap = 8, cw = Math.min(190, (x1 - x0 - 24 - gap * (per - 1)) / per);
    DECOR.forEach((q, i) => {
      const r = i < per ? 0 : 1, k = r ? i - per : i, inRow = r ? n - per : per;
      const rx = (x0 + x1) / 2 - (inRow * cw + (inRow - 1) * gap) / 2;
      const b = addButton(this, rx + cw / 2 + k * (cw + gap), top + 30 + r * 46, cw, 40, q.name, { size: 19, kind: q.id === G.id ? 'go' : 'plain',
        onClick: () => { if (q.id !== G.id) this.decorTab(q.id); } });
      o.add(b);
    });
    // the looks: a card each, with the look in its place in a corner of the kitchen
    const L = G.looks, m = L.length, cg = 14, cardW = Math.min(300, (x1 - x0 - 24 - cg * (m - 1)) / m), cy = top + 104, cardH = bot - top - 104 - 16;
    const cx0 = (x0 + x1) / 2 - (m * cardW + (m - 1) * cg) / 2;
    const using = (Save.decorOn(G.id) || L[0].id), shown = (D.preview && (D.pcat || D.cat) === G.id ? D.preview : null) || using;
    const VW = (PIZZA_ART.CORNER_VIEW[G.id] || PIZZA_ART.CORNER_VIEW.all), asp = VW[2] / VW[3];
    L.forEach((look, i) => {
      const x = cx0 + i * (cardW + cg), own = Save.ownsDecor(G.id, look.id), on = look.id === using, trying = look.id === shown;
      const cg2 = this.add.graphics();
      drawCard(cg2, x, cy, cardW, cardH, { r: 18, fill: trying ? '#fff3cf' : THEME.card, line: trying ? 5 : LINE });
      const pw = Math.min(cardW - 18, (cardH - 62) * asp), ph = pw / asp, px = x + cardW / 2 - pw / 2, py = cy + 9;
      o.add(cg2);
      o.add(this.add.image(px, py, 'cn-' + G.id + '-' + look.id).setOrigin(0, 0).setDisplaySize(pw, ph));
      const fr = this.add.graphics();
      fr.lineStyle(3, OLN).strokeRoundedRect(px, py, pw, ph, 8);
      o.add(fr);
      const bw = Math.min(124, cardW * 0.46), tx = x + 12, ty = py + ph + (cy + cardH - py - ph) / 2;
      o.add(addText(this, tx, ty, look.name, 19, THEME.ink, { fontStyle: '600', wordWrap: { width: cardW - bw - 30 }, lineSpacing: -3 }).setOrigin(0, 0.5));
      // tap the card to try it on
      const z = this.add.zone(x + cardW / 2, cy + cardH / 2, cardW, cardH).setInteractive({ useHandCursor: true });
      z.on('pointerdown', (p, lx, ly, ev) => { ev.stopPropagation(); Sfx.click(); if (!trying) this.openDecor(G.id, look.id === using ? null : look.id); });
      o.add(z);
      const bx = x + cardW - 10 - bw / 2, by = ty;
      if (on) o.add(addText(this, bx, by, 'In use', 21, THEME.greenInk, { fontStyle: '600' }).setOrigin(0.5));
      else if (own) o.add(addButton(this, bx, by, bw, 42, 'Use', { size: 21, kind: 'go', onClick: () => { Save.useDecor(G.id, look.id); Sfx.yay(); this.openDecor(G.id); } }));
      else {
        const afford = Save.coins >= look.price;
        const b = addButton(this, bx, by, bw, 42, '', { size: 21, kind: afford ? 'warm' : 'off', onClick: () => {
          if (!Save.buyDecor(G.id, look.id, look.price)) return;
          Sfx.coin(0); Sfx.coin(1); Sfx.yay();
          sparkleBurst(this, bx, by, 16, [THEME.sun, THEME.red, THEME.mint, THEME.card], 110);
          this.time.delayedCall(380, () => this.openDecor(G.id));
        } });
        b.add(addCoin(this, -bw / 2 + 24, -1, 26));
        b.label.setText(String(look.price)).setX(12);
        if (!afford) b.enabled = false;
        o.add(b);
      }
    });
    // a word on what's being tried on
    if (D.preview && !again) {
      const look = L.find(l => l.id === D.preview);
      this.hint.wrap = 0; this.hint.setDepth(26).setPosition(912, 352).setText('Trying on: ' + (look ? look.name : ''));
    }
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
    o.add(addHelpButton(this, 688, 510).setDepth(0));
    o.add(addMuteButton(this, 760, 510).setDepth(0));
    o.add(addMusicButton(this, 832, 510).setDepth(0));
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
    const d = this.day;
    // how the day went, from the same numbers the old 1-3 stars used (no stars on show since 2026-12-30): 3 = goal
    // met, 2 = at least 60% of it, 1 = less. It still sets tomorrow's busyness, the chef's mood and the sounds.
    const stars = this.earned >= d.goal ? 3 : this.earned >= d.goal * 0.6 ? 2 : 1, met = stars === 3;
    const demo = this.demoDay;
    if (!demo) Save.addCoins(this.earned);
    // the run moves on to tomorrow (saved now, so closing the game here carries on from the next day)
    const best0 = Save.run().best || 0, record = demo || (this.earned > best0 && this.earned > 0 && this.dayN === Save.run().day);
    if (!demo && this.dayN === Save.run().day) Save.endDay(stars >= 2, this.earned);
    const o = this.overlay(800, 480);
    const chef = addChef(this, 392, 556, 1.0, stars >= 2 ? 'happy' : 'wait', stars === 3 ? [4, ['pepperoni', 'basil', 'mushroom']] : null);
    o.add(chef);
    const X = 760;
    o.add(addText(this, X, 170, met ? 'Goal met!' : 'What a day, Chef Lion!', 40, THEME.red, { fontStyle: '600' }).setOrigin(0.5));
    if (met) {
      // goal met: three gold coins pop in one at a time (where the stars used to)
      for (let i = 0; i < 3; i++) {
        const sz = i === 1 ? 70 : 60, cn = addCoin(this, X - 72 + i * 72, 240, sz);
        o.add(cn);
        if (!CALM) {
          cn.setDisplaySize(1, 1).setVisible(false);
          this.tweens.add({ targets: cn, displayWidth: sz, displayHeight: sz, delay: 350 + i * 380, duration: 340, ease: 'Back.Out', onStart: () => { cn.setVisible(true); Sfx.coin(i); Sfx.buzz(i === 2 ? 'success' : 'light'); } });
        }
      }
    } else {
      // not this time: a kind word instead, with the same little pop and coin sound for each part of the day
      const kind = addText(this, X, 240, 'Every pizza made someone smile.', 26, THEME.ink, { fontStyle: '600' }).setOrigin(0.5);
      o.add(kind);
      if (!CALM) {
        kind.setScale(0.2).setAlpha(0);
        this.tweens.add({ targets: kind, scale: 1, alpha: 1, delay: 350, duration: 340, ease: 'Back.Out', onStart: () => { Sfx.coin(0); Sfx.buzz('light'); } });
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
    if (stars === 1) o.add(addText(this, X, 378, 'Tomorrow will be a little quieter.', 19, THEME.inkSoft).setOrigin(0.5));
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
    Sfx.buzz('medium');   // the day is done: the card comes up (then a tap for each coin as it pops in)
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
    g.fillStyle(0xeedcbc, 0.96).fillRect(v.x - 10 - ox, v.y - 10 - oy, v.w + 20, v.h + 20);
    g.fillStyle(0xc99a6e).fillRect(v.x - 10 - ox, 560, v.w + 20, v.h);
    g.lineStyle(LINE, OLN).lineBetween(v.x - 10 - ox, 560, v.x + v.w + 10 - ox, 560);
    const zone = this.add.zone(640, 360, v.w + 40, v.h + 40).setInteractive();
    zone.on('pointerdown', (p, lx, ly, ev) => ev.stopPropagation());
    const GRACE = 1200, t0 = this.time.now;   // the house win skip: taps do nothing for the first 1.2 s
    zone.on('pointerup', () => { if (this.time.now - t0 < GRACE) return; Sfx.click(); close(); });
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
    const hint = addText(this, v.x + v.w - ox - 24, v.y + v.h - oy - 22, 'Tap to skip', 20, THEME.inkSoft).setOrigin(1, 0.5).setVisible(false); o.add(hint);
    at(GRACE, () => hint.setVisible(true));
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
        this.signImg.setTexture(this.signStyle === 'plain' ? 'sign-closed' : 'sign-closed-' + this.signStyle); this.doorSign.setText('CLOSED').setColor(THEME.card).setFontSize(this.signStyle === 'plain' ? 14 : 13);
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
          Sfx.plop(5); Sfx.buzz('light');   // dough is rolled
        }
      }
    }

    // the drink machine fills its cups, and the breadstick oven bakes (neither ever spills or burns)
    for (const q of this.cups) if (q.state === 'pour' && (q.t += dt) >= this.pourTime) { q.state = 'ready'; Sfx.ready(); Sfx.buzz('light'); }
    const SB = this.stick.baking;
    if (SB && (SB.t += dt) >= SB.total) { this.stick.baking = null; this.stick.ready = this.nPlates; Sfx.ready(); Sfx.buzz('light'); }

    // topping tables: a topping lands each time its sprinkling is done
    for (const t of this.tables) {
      const w = t.work[0];
      if (!w) continue;
      w.left -= dt;
      if (w.left > 0) continue;
      t.work.shift();
      const p = t.pizza;
      if (p && !p.tops.includes(w.id)) {
        p.tops.push(w.id);
        p.tops.sort((x, y) => TOPPING_ORDER.indexOf(x) - TOPPING_ORDER.indexOf(y));
        p.popT = this.clock;
        Sfx.sprinkle(); Sfx.buzz('light');   // a topping lands
      }
      // (the pizza was tapped while it was being sprinkled: up it comes)
      if (!t.work.length && t.grab) { t.grab = false; if (p && this.hands.length < this.capacity) this.lift(t); }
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
        if (o.beepT <= 0) { Sfx.beep(worst > 0.5); if (worst > 0.5) Sfx.buzz('light'); o.beepT = 0.55 - worst * 0.35; }
      }
    }

    this.updateChef();
    this.updateHint();
    this.drawDynamic();
  }

  // Lion stays where he is, with a little life in him: a calm bob, a lean towards whatever was just tapped,
  // a happy hop when someone's served, and a worried face (and a fidget) while something's about to burn.
  updateChef() {
    const ch = this.chef, t = this.clock;
    const worried = this.ovens.some(o => o.pizzas.some(p => { const L = bakeLook(p, this.bakeTime); return L.smoke > 0 && !L.burnt; }));
    const happy = t < (ch.happyT || 0);
    const mood = happy ? 'happy' : worried ? 'meh' : 'wait';
    if (mood !== ch.mood) { ch.mood = mood; this.lion.setTexture(PIZZA_CAST.chefKey(mood)); }
    if (CALM) return;
    const rt = t - (ch.reachT == null ? -9 : ch.reachT), reach = rt >= 0 && rt < 0.2 ? Math.sin(Math.PI * rt / 0.2) : 0;
    const hop = happy ? Math.abs(Math.sin((ch.happyT - t) * Math.PI / 0.3)) * 13 : 0;
    this.lion.y = -(Math.abs(Math.sin(t * 2.2)) * 2.5 + reach * 4 + hop);
    this.lion.x = worried && !happy ? Math.sin(t * 34) * 1.6 : 0;
    this.lion.setAngle(reach * (ch.lean || 1) * 5);
  }

  updateHint() {
    if (this.dayN > 3) return;
    let h = '';
    const waiting = this.customers.some(c => c.state === 'waiting');
    const H = this.hands, W = this.customers.filter(c => c.state === 'waiting');
    // the side counter first, when that's all someone is waiting for
    const wantsDrink = W.some(c => c.got.drinks < c.drinks), wantsSticks = W.some(c => c.got.sticks < c.sticks);
    const sideReady = W.some(c => (c.got.drinks < c.drinks && this.cups.some(q => q.state === 'ready')) || (c.got.sticks < c.sticks && this.stick.ready > 0));
    if (sideReady && !H.some(p => p.cooked >= this.bakeTime)) h = 'Tap the customer to hand it over!';
    else if (wantsDrink && !this.cups.some(q => q.state) && !H.length) h = 'Tap the lemonade jar: it pours by itself.';
    else if (wantsSticks && !this.stick.baking && !this.stick.ready && !H.length) h = 'Tap the little oven to bake breadsticks.';
    if (h) { if (this.hint.text !== h) this.hint.setText(h); return; }
    if (this.dayN > 2) { if (this.hint.text) this.hint.setText(''); return; }
    const anyOven = this.ovens.some(o => o.pizzas.length);
    const doneOven = this.ovens.some(o => o.pizzas.some(p => p.cooked >= this.bakeTime));
    const table = this.tables[0].pizza;
    if (H.some(p => p.cooked >= this.bakeTime)) h = 'Tap the customer to serve their pizza!';
    else if (doneOven) h = 'Ding! Tap the pizza in the oven to take it out.';
    else if (H.some(p => p.cooked === 0 && p.tops.length)) h = 'Now tap the oven to bake it.';
    else if (H.some(p => p.cooked === 0)) h = this.day.tops[1] ? 'Tap a table to put the dough down.' : 'Now tap the oven to bake it.';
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
    const bt = this.bakeTime, CR = 0xfffaf3, RED = 0xe2594a, GREEN = 0x8cbf6a;
    this.frameNo++;
    // a round timer: cream face, a pie that fills, the brown rim
    // (its face and rim are kept pictures, just under and just over the layer its pie is drawn on; id: which dial)
    const dial = (gr, x, y, r, k, col, id) => {
      const box = { x: -r - 3, y: -r - 3, w: 2 * r + 6, h: 2 * r + 6 };
      if (!id || !this.shape(id + 'f', 'dial-face' + r, box, (q, X, Y) => q.fillStyle(CR).fillCircle(X, Y, r), x, y, gr.depth - 0.001, gr)) gr.fillStyle(CR).fillCircle(x, y, r);
      if (k > 0) { gr.fillStyle(col).beginPath(); gr.slice(x, y, r - 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, k), false); gr.fillPath(); }
      if (!id || !this.shape(id + 'r', 'dial-rim' + r, box, (q, X, Y) => q.lineStyle(3.5, OLN).strokeCircle(X, Y, r), x, y, gr.depth + 0.001, gr)) gr.lineStyle(3.5, OLN).strokeCircle(x, y, r);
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
      const glass = !any ? 0x3f281e : allBurnt ? 0x5d4a44 : hot ? 0xf6a160 : 0xf8c463;
      const dark = !any || allBurnt;
      // (the mouth is a kept picture for each look it has)
      // (2026-12-31 second pass: an open arched mouth, not a box window. Its fire burns at the back, a green or red
      // ring round the arch says ready or burning, and the floor inside glows amber while it bakes.)
      this.shape('win' + o.x, 'mouth-' + frame + '-' + glass + '-' + dark, { x: -12, y: -40, w: w.w + 24, h: w.h + 46 }, (q, X, Y) => {
        const cx = X + w.w / 2, sp = Y + 18, by = Y + w.h;
        if (frame) q.fillStyle(frame).fillPoints(archPts(cx, sp, w.w / 2 + 6, 50, by + 2), true);
        q.fillStyle(glass).fillPoints(archPts(cx, sp, w.w / 2, 44, by), true);
        // the fire at the back, in three flat layers (dull embers once it's all burnt)
        const fire = dark && any ? [0x8a3e26, 0xa8482a, 0xc0603a] : [0xd86e2c, 0xf0a23e, 0xf8d27a];
        [[84, 40, 7], [64, 30, 5], [38, 18, 3]].forEach(([hw, h, n], k) => q.fillStyle(fire[k]).fillPoints(firePts(cx, Y + 22, hw, h, n), true));
        // the hearth floor, marked off in four places
        const sy = by - 9;
        q.lineStyle(3, dark ? 0x6f5548 : 0xe9a23c).lineBetween(X + 12, sy, X + w.w - 12, sy);
        for (let k = 1; k < 4; k++) q.lineBetween(X + k * unit, sy - 5, X + k * unit, sy);
        q.lineStyle(3.6, OLN).strokePoints(archPts(cx, sp, w.w / 2, 44, by), true);
        if (frame) q.lineStyle(3, OLN).strokePoints(archPts(cx, sp, w.w / 2 + 6, 50, by + 2), true);
      }, w.x, w.y, 2, g);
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
        } else dial(mk, dx, dy, 12.5, p.cooked / bt, 0xd89f3c, 'pd' + p.id);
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

    // The side counter. A cup being filled shows its lemonade rising under a little stream from its nozzle; a
    // full one has its lid and straw. The breadstick oven glows while it bakes (the sticks turn golden, with a
    // timer on its knob), and the plates it fills wait in a row beside it.
    const look = this.cupLook, up = this.mode === 'upgrade', sd = this.dynSide;
    sd.clear();
    this.cups.forEach((q, i) => {
      const cx = q.x, bot = CUP_BOT, X = (lx) => cx + (lx - 17) * CUP_K, Y = (ly) => bot + (ly - 48) * CUP_K;
      if (q.state === 'ready' || (up && i === 0)) { this.fx('cup' + i, 'cup-' + look.id, cx, bot - CUP_H / 2, 3.6).setDisplaySize(CUP_W, CUP_H); return; }
      if (q.state !== 'pour') return;
      // (2026-12-31 second pass: a glass tumbler; the lemonade rises in it, and the lemon and mint go on once it's full)
      const k = Math.min(1, q.t / this.pourTime), lvl = 43 - k * (43 - PIZZA_ART.LEMON_TOP);
      const gb = PIZZA_ART.GLASS_BODY.map(([a, b]) => ({ x: X(a), y: Y(b) })), ga = PIZZA_ART.glassAt;
      f.fillStyle(hex(PIZZA_ART.GLASS)).fillPoints(gb, true);
      if (k > 0) f.fillStyle(hex(PIZZA_ART.LEMONADE)).fillPoints([{ x: X(ga(lvl)[0] + 0.6), y: Y(lvl) }, { x: X(ga(lvl)[1] - 0.6), y: Y(lvl) }, { x: X(26.8), y: Y(43) }, { x: X(7.2), y: Y(43) }], true);
      f.fillStyle(0xd6e6dd).fillRect(X(7.5), Y(42), 19 * CUP_K, 4 * CUP_K);
      f.lineStyle(3, OLN).strokePoints(gb, true);
      // the stream, from the nozzle down into the cup
      const ny = NOZZLE_Y, wob = CALM ? 0 : Math.sin(this.clock * 30) * 0.8, sw = 2.6 * CUP_K;
      f.fillStyle(hex(PIZZA_ART.LEMONADE)).fillRect(cx - sw + wob, ny, 2 * sw, Y(lvl) - ny);
      f.lineStyle(2, OLN).lineBetween(cx - sw + wob, ny, cx - sw + wob, Y(lvl)).lineBetween(cx + sw + wob, ny, cx + sw + wob, Y(lvl));
    });
    if (this.stickImg && this.hasSticks) {
      const B = this.stick.baking, W = STICK_WIN;
      if (B) {
        const k = Math.min(1, B.t / B.total), shade = Math.round(k * 40), col = lerpColor(hex(PIZZA_ART.C.crustRaw), hex(PIZZA_ART.C.crust), shade / 40);
        // (a kept picture for each of 40 shades as the sticks turn golden)
        // (2026-12-31 second pass: the little brick oven's arched mouth, glowing, with three twists turning golden)
        const SM = PIZZA_ART.STICK_MOUTH, ox = W.x - SO.win[0], oy = W.y - SO.win[1];
        this.shape('stickwin', 'stickmouth-' + shade, { x: -6, y: -6, w: W.w + 12, h: W.h + 12 }, (q, X, Y) => {
          const cx = X - W.x + ox + (SM.x0 + SM.x1) / 2, Yl = (v) => Y - W.y + oy + v, Xl = (v) => X - W.x + ox + v;
          q.fillStyle(0xf8c463).fillPoints(archPts(cx, Yl(SM.spring), (SM.x1 - SM.x0) / 2, SM.spring - SM.top, Yl(SM.bot)), true);
          q.fillStyle(0xd86e2c).fillPoints(firePts(cx, Yl(44), 32, 20, 4), true);
          q.fillStyle(0xf0a23e).fillPoints(firePts(cx, Yl(44), 18, 11, 3), true);
          [[50, -3], [58, 2], [64, -1]].forEach(([yy, rot]) => twist(q, Xl(51), Yl(yy), 0.82, col, rot * Math.PI / 180, shade / 40));
          q.lineStyle(3.2, OLN).strokePoints(archPts(cx, Yl(SM.spring), (SM.x1 - SM.x0) / 2, SM.spring - SM.top, Yl(SM.bot)), true);
        }, W.x, W.y, 3.55, sd);
        dial(u, STICK_KNOB.x, STICK_KNOB.y, STICK_KNOB.r, k, GREEN, 'knob');
      }
      // the plates, in their row (each one over the one to its left)
      const shown = up ? 1 : this.stick.ready;
      for (let i = 0; i < shown; i++) { const q = this.plates[i]; this.fx('plate' + i, 'sticks-' + look.id, q.x, q.y, 3.62 - i * 0.01).setDisplaySize(q.w, q.h); }
    }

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
      // (a kept picture, just under the layer the thinking dots go on)
      this.shape('bub' + c.id, 'bubble-' + fill + '-' + urgent, { x: -17, y: -3, w: bw + 20, h: bh + 6 }, (q, X, Y) => {
        q.fillStyle(fill).fillRoundedRect(X, Y, bw, bh, 20);
        q.lineStyle(3.5, OLN).strokeRoundedRect(X, Y, bw, bh, 20);
        q.fillStyle(fill).fillTriangle(X + 3, Y + 26, X - 13, Y + 37, X + 3, Y + 48);
        q.lineStyle(3.5, OLN).lineBetween(X, Y + 26, X - 13, Y + 37).lineBetween(X - 13, Y + 37, X, Y + 48);
        if (urgent) dashBox(q, X + 6, Y + 6, bw - 12, bh - 12, 14, RED);
      }, bx, by, 6.99, f);
      if (c.state === 'thinking') {
        for (let i = 0; i < 3; i++) f.fillStyle(OLN, (Math.floor(this.clock * 4) % 3) === i ? 1 : 0.3).fillCircle(bx + 69 + i * 27, by + bh / 2, 7.5);
        continue;
      }
      this.orderView(c, bx + 2, by - 1, h);
    }

    // a ring on each table showing how far along the sprinkling is
    for (const t of this.tables) { const w = t.work[0]; if (w) dial(u, t.x + 206, t.y + 30, 17, 1 - w.left / w.total, GREEN, 'tw' + t.x); }

    // pizzas on their way to a customer or the bin
    this.fliers = this.fliers.filter(q => this.clock - q.t < FLY_TIME);
    for (const q of this.fliers) this.pizzaView(q.p, q.p, q.x, q.y, q.r, bakeLook(q.p, bt), 8.6);

    // top bar: clock, goal bar, coins, streak (between days: just your coins)
    if (this.mode === 'upgrade') { this.coinText.setText(String(Save.coins)); this.goalText.setText(''); this.streakIcon.setVisible(false); }
    else {
      const d = this.day, k = Phaser.Math.Clamp(this.clock / d.dur, 0, 1);
      const hy = this.hudY || 0;   // the top bar follows the top of the screen
      dial(u, 714, 36 + hy, 25, k, this.doorClosed ? RED : 0xf4c45a, 'clock');
      u.fillStyle(OLN).fillCircle(714, 36 + hy, 3);
      const gx = 758, gw = 252, gk = Phaser.Math.Clamp(this.earned / d.goal, 0, 1);
      const gb = { x: -3, y: -3, w: gw + 6, h: 38 };
      this.shape('goalbg', 'goal-bg', gb, (q, X, Y) => q.fillStyle(CR).fillRoundedRect(X, Y, gw, 32, 16), gx, 20 + hy, 8.999, u);
      if (gk > 0) u.fillStyle(gk >= 1 ? 0x9cbf7c : 0xf4c45a).fillRoundedRect(gx, 20 + hy, Math.max(32, gw * gk), 32, 16);
      this.shape('goalrim', 'goal-rim', gb, (q, X, Y) => q.lineStyle(3.5, OLN).strokeRoundedRect(X, Y, gw, 32, 16), gx, 20 + hy, 9.001, u);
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
    if (this.oldStamps) { this.oldStamps.forEach(k => { if (k && this.textures.exists(k)) this.textures.remove(k); }); this.oldStamps = null; }
  }
}

// tests and the smoke robot: a finished day with a new best day (the pizza toss), on the current day; nothing is saved
window.__pizza = {
  demoWin() {
    const s = window.game && game.scene && game.scene.getScenes(true)[0];
    if (!s) return 0;
    s.scene.start('Kitchen', { demo: true });
    return 1;
  },
};

// Paints a pattern's flat shapes (see PIZZA_ART.floorOps / dadoOps) on a Phaser graphics.
function drawOps(g, ops) {
  ops.forEach(q => {
    switch (q[0]) {
      case 'r': g.fillStyle(hex(q[5])).fillRect(q[1], q[2], q[3], q[4]); break;
      case 'p': { const pts = []; for (let i = 0; i < q[1].length; i += 2) pts.push({ x: q[1][i], y: q[1][i + 1] }); g.fillStyle(hex(q[2])).fillPoints(pts, true); break; }
      case 'c': g.fillStyle(hex(q[4])).fillCircle(q[1], q[2], q[3]); break;
      case 'l': g.lineStyle(q[5], hex(q[6])).lineBetween(q[1], q[2], q[3], q[4]); break;
      case 'rr': g.lineStyle(q[7], hex(q[6])).strokeRoundedRect(q[1], q[2], q[3], q[4], q[5]); break;
    }
  });
}
