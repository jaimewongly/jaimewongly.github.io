// Everything the game is made of: toppings, customers, days and shop items.

const TOPPINGS = {
  pepperoni: { name: 'Pepperoni', price: 2, starter: true },
  mushroom: { name: 'Mushroom', price: 2, starter: true },
  olive: { name: 'Olive', price: 3, shop: 'olive' },
  pepper: { name: 'Green Pepper', price: 3, shop: 'pepper' },
  pineapple: { name: 'Pineapple', price: 4, shop: 'pineapple' },
  basil: { name: 'Basil', price: 4, shop: 'basil' },
};
const TOPPING_ORDER = ['pepperoni', 'mushroom', 'olive', 'pepper', 'pineapple', 'basil'];

function unlockedToppings() {
  return TOPPING_ORDER.filter(id => TOPPINGS[id].starter || Save.has(TOPPINGS[id].shop));
}

// Customers are the arcade's cast (everyone but Lion, who's the chef). The list is filled in when the
// game starts, from the Dress-Up Closet's drawings (js/pizza-cast.js): [{ id, name }].
const CUSTOMERS = [];

// Pizza sizes, counted in quarters: a quarter, a half or a whole pizza.
const SIZE_NAMES = { 1: 'Quarter', 2: 'Half', 4: 'Whole' };
const SIZE_PRICE = { 1: 5, 2: 9, 4: 16 };
const DOUGH_TIME = { 1: 1.5, 2: 2.2, 4: 3 };   // seconds for the dough maker, before upgrades

// The days. There's one pizzeria and one run of days: every day is a little busier than the one before,
// up to day 16, and from there each day is as busy as the last. dayPlan(level, n) is day n, as busy as
// `level` (they're the same number unless a day went badly: see Save.endDay).
//   dur = seconds the shop is open, every = seconds between customers, sizes = sizes people order (a size
//   listed twice is ordered twice as often), tops = how many toppings (min, max), patience = seconds of
//   waiting, goal = coins for three stars, rush = a crowd arrives halfway, critic = the food critic visits.
const LEVEL_OFF = 16;
// The first four days bring the kitchen in a piece at a time (quicker than most cooking games do): day 1 is plain
// pizzas and drinks, day 2 adds toppings, day 3 the breadsticks, and from day 4 orders can be up to three things.
const TUTOR_TIPS = ['Tap ¼ on the dough maker for a pizza, and the lemonade jar for a drink!',
  'New today: toppings! Set the dough on a table, then tap what they asked for.',
  'New today: breadsticks! Tap the little oven: they plate themselves.',
  'From today, an order can be up to three things. Tap the customer to hand over all that\'s ready!'];
const DAY_TIPS = ['Happy customers in a row make a Hot Streak!', 'New toppings from the shop make orders pay more.',
  'Keep an eye on the ovens: a burnt pizza goes in the bin.', 'Dough and pizzas can wait on the warming rack: nothing burns there.', 'A little busier than yesterday. You\'ve got this, Lion!',
  'Every tap happens right away: roll the next dough while one bakes!', 'An oven holds four quarters: bake two pizzas at once!',
  'Pour drinks before they\'re asked for: a full glass waits happily.', 'Breadsticks never burn: keep the little oven going.'];
const DAY_NAMES = ['Lunch Crowd', 'Rainy Day', 'Picnic Party', 'Market Day', 'Sunny Saturday', 'Movie Night', 'Game Night', 'Garden Party', 'Sleepover Supper', 'Harvest Fair'];

// Drinks and breadsticks: what they pay, and how long they take (before upgrades).
const DRINK_PRICE = 3, STICKS_PRICE = 4;
const POUR_TIMES = [2.6, 1.8, 1.1];       // seconds to fill a cup, by Quick Pour level
const STICK_TIMES = [6, 4.2, 2.8];        // seconds to bake a tray of breadsticks, by Speedy Breadsticks level

// What a day's orders can hold, by the day you're on (n) and how busy it is (level):
// drinks every day, toppings from day 2, breadsticks from day 3; up to two things on days 1-3, up to three after.
function dayMenu(level, n) {
  const L = Math.max(1, Math.round(level) || 1);
  const items = n <= 3 ? [1, 2] : [1, 3];
  // how often an order has 1, 2 or 3 things in it
  const weights = n <= 3 ? [0.6, 0.4, 0] : L <= 7 ? [0.35, 0.4, 0.25] : [0.25, 0.4, 0.35];
  return { drinks: true, toppings: n >= 2, sticks: n >= 3, items, weights, pizza: 0.8 };
}

function dayPlan(level, n) {
  const L = Math.max(1, Math.round(level) || 1), k = L - 1, r1 = (x) => Math.round(x * 10) / 10;
  n = n || L;
  const menu = dayMenu(L, n);
  // bigger orders come a little further apart
  const items = menu.weights.reduce((a, w, i) => a + w * (i + 1), 0);
  const mid = Math.max(5, 10 * Math.pow(0.945, k)) * (1 + 0.1 * (items - 1));
  const p = {
    n, level: L, menu,
    dur: Math.min(150, 75 + 5 * k),
    every: [r1(mid * 0.87), r1(mid * 1.13)],
    sizes: L === 1 ? [1] : L <= 3 ? [1, 2] : L <= 9 ? [1, 2, 4] : [1, 2, 2, 4, 4],
    tops: !menu.toppings ? [0, 0] : L <= 2 ? [1, 1] : L <= 5 ? [1, 2] : L <= 9 ? [1, 3] : [2, 3],
    patience: Math.round(Math.max(34, 64 * Math.pow(0.95, k))),
    rush: L >= 5 && L % 3 === 2,
    critic: L >= 10 && L % 5 === 0,
  };
  // the goal: a share of what a full day's customers would pay with good tips (most of it on day 1, a bit over
  // half later on). An order pays its price (a pizza's size and one for each topping, plus each drink and each
  // plate of breadsticks), about as much again as a tip when it's quick, and a little more on a Hot Streak.
  const pizza = p.sizes.reduce((a, s) => a + SIZE_PRICE[s], 0) / p.sizes.length + (p.tops[0] + p.tops[1]) / 2;
  const pizzas = Math.min(1, menu.pizza), extras = items - pizzas, side = menu.sticks ? (DRINK_PRICE + STICKS_PRICE) / 2 : DRINK_PRICE;
  const price = pizzas * pizza + extras * side;
  p.goal = Math.max(35, Math.round(p.dur / mid * (p.rush ? 1.1 : 1) * (price * 1.6 + 4) * Math.max(0.6, 0.8 - 0.02 * k) / 5) * 5);
  p.title = L === 1 && n === 1 ? 'Grand Opening' : n === 2 ? 'Second Helpings' : p.critic && p.rush ? 'Big Cheese Day' : p.critic ? 'The Food Critic'
    : p.rush ? (L % 2 ? 'Rush Hour' : 'Pizza Festival') : DAY_NAMES[n % DAY_NAMES.length];
  p.tip = n <= 4 ? TUTOR_TIPS[n - 1] : p.critic ? 'A food critic visits today: impatient, but tips big!'
    : p.rush ? 'Halfway through, a crowd arrives. Get ready!' : DAY_TIPS[n % DAY_TIPS.length];
  return p;
}

// Shop items. levels = how many times it can be bought; prices per level.
// tab: 'kitchen' (equipment), 'sides' (the drink machine and the breadstick oven), 'cozy' (cozy things for
// customers) or 'menu' (toppings). (The ovens, dough boards and tables stop at three: the kitchen is full.)
const UPGRADES = [
  { id: 'oven', tab: 'kitchen', name: 'More Ovens', icon: 'ovenplus', prices: [150, 400], desc: ['A second oven: bake more at once.', 'A third oven!'] },
  { id: 'ovenSpeed', tab: 'kitchen', name: 'Hotter Ovens', icon: 'ovenspeed', prices: [120, 300, 700], desc: ['Quick ovens: bake in 4.5 seconds.', 'Super ovens: bake in 2.5 seconds.', 'Blazing ovens: bake in 1.6 seconds!'] },
  { id: 'ovenBell', tab: 'kitchen', name: 'Oven Timer', icon: 'ovenbell', prices: [350], desc: ['A baked pizza waits twice as long before it burns.'] },
  { id: 'dough', tab: 'kitchen', name: 'More Dough Makers', icon: 'doughplus', prices: [120, 300], desc: ['A second dough maker.', 'A third dough maker!'] },
  { id: 'doughSpeed', tab: 'kitchen', name: 'Speedy Dough', icon: 'doughspeed', prices: [100, 250, 550], desc: ['Dough comes out 30% faster.', 'Dough comes out twice as fast.', 'Dough comes out three times as fast!'] },
  { id: 'table', tab: 'kitchen', name: 'More Tables', icon: 'table', prices: [100, 250], desc: ['A second topping table.', 'A third topping table!'] },
  { id: 'topSpeed', tab: 'kitchen', name: 'Speedy Toppings', icon: 'topspeed', prices: [90, 220, 500], desc: ['Bigger scoops: topping is 35% faster.', 'Topping pro: topping is three times as fast.', 'Topping star: toppings land almost at once!'] },
  { id: 'tray', tab: 'kitchen', name: 'Serving Tray', icon: 'tray', prices: [200], desc: ['Carry two pizzas at once.'] },
  { id: 'cups', tab: 'sides', name: 'More Glasses', icon: 'cups', prices: [150, 400], desc: ['A second glass under the lemonade jar.', 'A third glass!'] },
  { id: 'pour', tab: 'sides', name: 'Quick Pour', icon: 'pour', prices: [120, 350], desc: ['Drinks pour 30% faster.', 'Drinks pour more than twice as fast.'] },
  { id: 'plates', tab: 'sides', name: 'Breadstick Tray', icon: 'plates', prices: [180, 450], desc: ['A bigger tray: each bake fills two plates.', 'The biggest tray: each bake fills three plates!'] },
  { id: 'stickSpeed', tab: 'sides', name: 'Speedy Breadsticks', icon: 'stickspeed', prices: [140, 380], desc: ['Breadsticks bake 30% faster.', 'Breadsticks bake twice as fast.'] },
  { id: 'chairs', tab: 'cozy', name: 'Cozy Radio', icon: 'radio', prices: [150, 400], desc: ['Cozy tunes: a fuller band plays, and customers wait 20% longer.', 'Comfy tunes: customers wait 35% longer.'] },
  { id: 'lights', tab: 'cozy', name: 'Fairy Lights', icon: 'lights', prices: [120, 450], desc: ['Cozy decor: tips are 15% bigger.', 'Twinkly decor: tips are 30% bigger.'] },
  { id: 'olive', tab: 'menu', name: 'Olives', icon: 'olive', prices: [80], topping: true, desc: ['New topping! Orders with it pay more.'] },
  { id: 'pepper', tab: 'menu', name: 'Green Peppers', icon: 'pepper', prices: [100], topping: true, desc: ['New topping! Orders with it pay more.'] },
  { id: 'pineapple', tab: 'menu', name: 'Pineapple', icon: 'pineapple', prices: [140], topping: true, desc: ['New topping! A fancy (and famous) choice.'] },
  { id: 'basil', tab: 'menu', name: 'Fresh Basil', icon: 'basil', prices: [180], topping: true, desc: ['New topping! The fanciest one.'] },
];

// The decor shop: things that make the pizzeria yours. They only change how it looks (nothing plays any
// differently), they're bought once with the day's coins, and anything bought can be swapped in and out freely.
// The first look in each group is the one the pizzeria always had, and it's free.
// look ids are short and stay the same forever (they're saved).
const DECOR = [
  { id: 'floor', name: 'Floor', chip: 'Floor', looks: [
    { id: 'peach', name: 'Stone tiles', price: 0, floor: '#e8dbbf', line: '#d3c29e', dot: '#a3ad7c' },   // (2026-12-31 makeover: calm stone, so the pizzas carry the colour; second pass: paler cream)
    { id: 'walnut', name: 'Walnut tiles', price: 0, floor: '#b9845a', line: '#a3714b', dot: '#f3c86a' },
    { id: 'mint', name: 'Green terrazzo', price: 250, style: 'terrazzo', floor: '#7d9f86', line: '#6a8c75', dot: '#efe2c2', chips: ['#efe2c2', '#efe2c2', '#e6d3ae', '#e6d3ae', '#c46a43', '#5b7d66', '#5b7d66', '#d9a441'] },
    { id: 'sky', name: 'Blue majolica', price: 250, style: 'majolica', floor: '#efe2c4', line: '#d4c3a0', ink: '#4f7db0', dot: '#e0a646' },
    { id: 'lilac', name: 'Plum herringbone', price: 300, style: 'herring', floor: '#a88a9b', line: '#977888', dot: '#efe2c2', planks: ['#ad8fa0', '#a68897', '#b296a6', '#aa8c9c'] },   // (2026-12-31: a lighter, calmer plum behind the counters)
  ] },
  { id: 'wall', name: 'Walls', chip: 'Walls', looks: [
    { id: 'butter', name: 'Plaster and terracotta', price: 0, wall: '#f0e2c5', band: '#c46a43', tile: '#a5532f' },   // (2026-12-31: cream plaster over glazed terracotta tiles)
    { id: 'sage', name: 'Sage and green tile', price: 0, wall: '#b9c39c', band: '#7f9c70', tile: '#68855c', glint: '#a2bd8f', dado: 'glaze', glow: ['#c3cba8', '#ccd3b3'] },
    { id: 'rose', name: 'Dusty rose and brick', price: 300, wall: '#d7a194', band: '#e0c9a6', tile: '#b8603f', bricks: ['#b8603f', '#c46a43', '#a9553a', '#bd6646'], dado: 'brick', glow: ['#ddae9f', '#e3baab'] },
    { id: 'mint', name: 'Olive plaster', price: 300, wall: '#a5a66d', band: '#efe2c2', tile: '#8c9a62', dot: '#c46a43', dado: 'panel', glow: ['#afb07a', '#b8b987'] },
    { id: 'sky', name: 'Mediterranean blue', price: 300, wall: '#6f96bd', band: '#f0e4c8', tile: '#4f7db0', line: '#c9b99a', dot: '#e0a646', dado: 'azulejo', glow: ['#7ea2c4', '#8daecc'] },
  ] },
  { id: 'rug', name: 'Rug', chip: 'Rug', looks: [
    { id: 'sage', name: 'Basil rug', price: 0 },
    { id: 'apricot', name: 'Woven jute', price: 0 },
    { id: 'dots', name: 'Terracotta kilim', price: 200 },
    { id: 'hearts', name: 'Indigo flatweave', price: 250 },
    { id: 'flowers', name: 'Saffron kilim', price: 300 },
  ] },
  { id: 'cloth', name: 'Counter cloth', chip: 'Cloth', looks: [
    { id: 'none', name: 'Plain sage', price: 0 },   // (2026-12-31: the counter front is sage-painted now, not bare wood)
    { id: 'tomato', name: 'Tomato scallops', price: 200 },
    { id: 'mint', name: 'Olive sprigs', price: 250 },
    { id: 'lace', name: 'Cream lace', price: 300 },
  ] },
  // (2026-12-31, Jaime: "can somebody customize the counter color as well?") The oven counter's painted front, the
  // dough counter's tiled top and the side carts. front / panel: the front and its panel mouldings; top / topLine:
  // the dough counter's tiles. (Old saves have no pick here, so they get the first: the sage it always was.)
  { id: 'counter', name: 'Counter', chip: 'Counter', looks: [
    { id: 'sage', name: 'Sage paint', price: 0, front: '#9aa982', panel: '#848f6a', top: '#b7bf94', topLine: '#a0a97c' },
    { id: 'walnut', name: 'Walnut', price: 250, front: '#8d5d3b', panel: '#6e4428', top: '#cfae86', topLine: '#b8946a' },
    { id: 'marble', name: 'Cream marble', price: 300, front: '#e2d5ba', panel: '#c4b18c', top: '#ebe1cb', topLine: '#d2c2a0', vein: '#c9b896' },
    { id: 'terracotta', name: 'Terracotta', price: 250, front: '#c46a43', panel: '#a5532f', top: '#dfa47f', topLine: '#c98862' },
    { id: 'navy', name: 'Navy blue', price: 300, front: '#3f5a80', panel: '#2e4567', top: '#e3d8bf', topLine: '#c9b99a' },
  ] },
  { id: 'board', name: 'Menu board', chip: 'Menu', looks: [
    { id: 'chalk', name: 'Green chalk', price: 0 },
    { id: 'navy', name: 'Night chalk', price: 200 },
    { id: 'cream', name: 'Cream card', price: 250 },
    { id: 'rose', name: 'Wine board', price: 250 },
  ] },
  { id: 'sign', name: 'Sign', chip: 'Sign', looks: [
    { id: 'plain', name: 'Little sign', price: 0 },
    { id: 'star', name: 'Gold star', price: 250 },
    { id: 'slice', name: 'Pizza slice', price: 350 },
    { id: 'heart', name: 'Big heart', price: 300 },
  ] },
  { id: 'plant', name: 'Plants', chip: 'Plants', looks: [
    { id: 'basil', name: 'Basil pot', price: 0 },
    { id: 'fern', name: 'Fern', price: 200 },
    { id: 'tulips', name: 'Tulips', price: 250 },
    { id: 'lemon', name: 'Lemon tree', price: 400 },
  ] },
  { id: 'bulbs', name: 'Light colours', chip: 'Lights', looks: [
    { id: 'rainbow', name: 'Amber glow', price: 0, cols: ['#f2c66a', '#f6d68a', '#eab452', '#f6d68a', '#f2c66a'] },
    { id: 'bright', name: 'Market colours', price: 0, cols: ['#d9573f', '#f2c25a', '#8fa65e', '#5b82b8', '#e8894a'] },
    { id: 'gold', name: 'Warm gold', price: 200, cols: ['#ffd166', '#f6c35a', '#ffe19a', '#f6a05a', '#ffd166'] },
    { id: 'pastel', name: 'Amber and terracotta', price: 250, cols: ['#d98552', '#f2c66a', '#c4623e', '#f6d68a', '#e0a646'] },
    { id: 'pizza', name: 'Pizza party', price: 250, cols: ['#e5534b', '#ffd466', '#7fa85a', '#ffd466', '#e5534b'] },
  ] },
  { id: 'cups', name: 'Glasses & plates', chip: 'Glasses', looks: [
    { id: 'cream', name: 'Cream', price: 0, cup: '#fffaf3', band: '#c2553a', plate: '#fffaf3', rim: '#c2553a' },
    { id: 'sky', name: 'Cobalt', price: 200, cup: '#e4e8ef', band: '#3f64a3', plate: '#f1ede3', rim: '#3f64a3' },
    { id: 'mint', name: 'Olive', price: 200, cup: '#ebebd8', band: '#7d8c4c', plate: '#f3eedf', rim: '#7d8c4c' },
    { id: 'gold', name: 'Gold rim', price: 350, cup: '#fff4d6', band: '#eeb23c', plate: '#fffaf0', rim: '#eeb23c' },
  ] },
  { id: 'hat', name: 'Lion\'s hat', chip: 'Hat', chef: true, looks: [
    { id: 'toque', name: 'Chef\'s hat', price: 0 },
    { id: 'tall', name: 'Tall star hat', price: 300 },
    { id: 'beret', name: 'Beret', price: 300 },
    { id: 'bandana', name: 'Bandana', price: 250 },
    { id: 'cowboy', name: 'Cowboy hat', price: 400 },
  ] },
  { id: 'apron', name: 'Lion\'s apron', chip: 'Apron', chef: true, looks: [
    { id: 'cream', name: 'Cream', price: 0, fill: '#fffaf3', trim: '#dfd2b6', heart: '#e5534b' },
    { id: 'tomato', name: 'Tomato', price: 250, fill: '#d9634e', trim: '#a83c2e', heart: '#fffaf3' },
    { id: 'mint', name: 'Olive', price: 250, fill: '#a9b07a', trim: '#7d8c4c', heart: '#e5534b' },
    { id: 'sky', name: 'Saffron', price: 250, fill: '#e5b45a', trim: '#b98234', heart: '#c9433c' },
    { id: 'denim', name: 'Denim', price: 350, fill: '#7f9fc6', trim: '#5f7fa8', heart: '#ffd166' },
  ] },
];
// The look in use for a group (or the free first one), as its data. DECOR_PREVIEW holds a look being tried on in
// the decor shop (shown, not bought).
const DECOR_PREVIEW = {};
function decorLook(group) {
  const G = DECOR.find(g => g.id === group);
  const id = DECOR_PREVIEW[group] || (typeof Save !== 'undefined' && Save.decorOn(group)) || G.looks[0].id;
  return G.looks.find(l => l.id === id) || G.looks[0];
}

const HAPPY_LINES = ['Yum! Perfect!', 'Wow, just like I dreamed!', 'Best pizza in town!', 'Mmm, so cheesy!', 'You\'re a pizza star!'];
const OK_LINES = ['Pretty tasty, thanks!', 'Yum, not bad at all!', 'Nice, thank you!', 'Mmm, good pizza!'];
const MEH_LINES = ['Hmm... it\'s pizza!', 'A little wobbly, but thanks!', 'Interesting pizza...', 'I\'ll still eat it!'];
const HELLO_LINES = ['Hi! I\'m so hungry!', 'One pizza, please!', 'Hello! Here\'s my order!', 'Smells amazing in here!', 'Pizza time!'];
const THANKS_LINES = ['Thanks!', 'Yum!', 'Perfect!', 'Mmm!', 'Smells great!', 'Wow, fast!'];
const HUFF_LINES = ['Hmph!', 'Too slow!', 'I\'m leaving!', 'Never mind!'];
