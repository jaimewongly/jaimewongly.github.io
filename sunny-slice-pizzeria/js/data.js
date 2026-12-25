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
const TUTOR_TIPS = ['Tap ¼ on the dough maker to start the first pizza!', 'Every tap happens right away: roll the next dough while one bakes!',
  'An oven holds four quarters: bake two pizzas at once!', 'Whole pizzas pay the most, but take the longest.'];
const DAY_TIPS = ['Happy customers in a row make a Hot Streak!', 'New toppings from the shop make orders pay more.',
  'Keep an eye on the ovens: a burnt pizza goes in the bin.', 'Dough and pizzas can wait on the warming rack: nothing burns there.', 'A little busier than yesterday. You\'ve got this, Lion!'];
const DAY_NAMES = ['Lunch Crowd', 'Rainy Day', 'Picnic Party', 'Market Day', 'Sunny Saturday', 'Movie Night', 'Game Night', 'Garden Party', 'Sleepover Supper', 'Harvest Fair'];
function dayPlan(level, n) {
  const L = Math.max(1, Math.round(level) || 1), k = L - 1, r1 = (x) => Math.round(x * 10) / 10;
  n = n || L;
  const mid = Math.max(5, 10 * Math.pow(0.945, k));
  const p = {
    n, level: L,
    dur: Math.min(150, 75 + 5 * k),
    every: [r1(mid * 0.87), r1(mid * 1.13)],
    sizes: L === 1 ? [1] : L <= 3 ? [1, 2] : L <= 9 ? [1, 2, 4] : [1, 2, 2, 4, 4],
    tops: L <= 2 ? [1, 1] : L <= 5 ? [1, 2] : L <= 9 ? [1, 3] : [2, 3],
    patience: Math.round(Math.max(34, 64 * Math.pow(0.95, k))),
    rush: L >= 5 && L % 3 === 2,
    critic: L >= 10 && L % 5 === 0,
  };
  // the goal: a share of what a full day's customers would pay with good tips (most of it on day 1, a bit over
  // half later on). An order pays its price (the size, plus one for each topping), about as much again as a tip
  // when it's quick, and a little more on a Hot Streak.
  const price = p.sizes.reduce((a, s) => a + SIZE_PRICE[s], 0) / p.sizes.length + (p.tops[0] + p.tops[1]) / 2;
  p.goal = Math.max(35, Math.round(p.dur / mid * (p.rush ? 1.1 : 1) * (price * 1.6 + 4) * Math.max(0.6, 0.8 - 0.02 * k) / 5) * 5);
  p.title = L === 1 ? 'Grand Opening' : L === 2 ? 'Second Helpings' : p.critic && p.rush ? 'Big Cheese Day' : p.critic ? 'The Food Critic'
    : p.rush ? (L % 2 ? 'Rush Hour' : 'Pizza Festival') : DAY_NAMES[n % DAY_NAMES.length];
  p.tip = L <= 4 ? TUTOR_TIPS[L - 1] : p.critic ? 'A food critic visits today: impatient, but tips big!'
    : p.rush ? 'Halfway through, a crowd arrives. Get ready!' : DAY_TIPS[n % DAY_TIPS.length];
  return p;
}

// Shop items. levels = how many times it can be bought; prices per level.
// tab: 'kitchen' (equipment), 'decor' (cozy things for customers) or 'menu' (toppings).
const UPGRADES = [
  { id: 'oven', tab: 'kitchen', name: 'More Ovens', icon: 'ovenplus', prices: [150, 400], desc: ['A second oven: bake more at once.', 'A third oven!'] },
  { id: 'ovenSpeed', tab: 'kitchen', name: 'Hotter Ovens', icon: 'ovenspeed', prices: [120, 300], desc: ['Quick ovens: bake in 4.5 seconds.', 'Super ovens: bake in 2.5 seconds.'] },
  { id: 'dough', tab: 'kitchen', name: 'More Dough Makers', icon: 'doughplus', prices: [120, 300], desc: ['A second dough maker.', 'A third dough maker!'] },
  { id: 'doughSpeed', tab: 'kitchen', name: 'Speedy Dough', icon: 'doughspeed', prices: [100, 250], desc: ['Dough comes out 30% faster.', 'Dough comes out twice as fast.'] },
  { id: 'table', tab: 'kitchen', name: 'More Tables', icon: 'table', prices: [100, 250], desc: ['A second topping table.', 'A third topping table!'] },
  { id: 'topSpeed', tab: 'kitchen', name: 'Speedy Toppings', icon: 'topspeed', prices: [90, 220], desc: ['Bigger scoops: topping is 35% faster.', 'Topping pro: topping is three times as fast.'] },
  { id: 'tray', tab: 'kitchen', name: 'Serving Tray', icon: 'tray', prices: [200], desc: ['Carry two pizzas at once.'] },
  { id: 'chairs', tab: 'decor', name: 'Cozy Radio', icon: 'radio', prices: [150], desc: ['Cozy tunes: a fuller band plays, and customers wait 20% longer.'] },
  { id: 'lights', tab: 'decor', name: 'Fairy Lights', icon: 'lights', prices: [120], desc: ['Cozy decor: tips are 15% bigger.'] },
  { id: 'olive', tab: 'menu', name: 'Olives', icon: 'olive', prices: [80], topping: true, desc: ['New topping! Orders with it pay more.'] },
  { id: 'pepper', tab: 'menu', name: 'Green Peppers', icon: 'pepper', prices: [100], topping: true, desc: ['New topping! Orders with it pay more.'] },
  { id: 'pineapple', tab: 'menu', name: 'Pineapple', icon: 'pineapple', prices: [140], topping: true, desc: ['New topping! A fancy (and famous) choice.'] },
  { id: 'basil', tab: 'menu', name: 'Fresh Basil', icon: 'basil', prices: [180], topping: true, desc: ['New topping! The fanciest one.'] },
];

const HAPPY_LINES = ['Yum! Perfect!', 'Wow, just like I dreamed!', 'Best pizza in town!', 'Mmm, so cheesy!', 'You\'re a pizza star!'];
const OK_LINES = ['Pretty tasty, thanks!', 'Yum, not bad at all!', 'Nice, thank you!', 'Mmm, good pizza!'];
const MEH_LINES = ['Hmm... it\'s pizza!', 'A little wobbly, but thanks!', 'Interesting pizza...', 'I\'ll still eat it!'];
const HELLO_LINES = ['Hi! I\'m so hungry!', 'One pizza, please!', 'Hello! Here\'s my order!', 'Smells amazing in here!', 'Pizza time!'];
const THANKS_LINES = ['Thanks!', 'Yum!', 'Perfect!', 'Mmm!', 'Smells great!', 'Wow, fast!'];
const HUFF_LINES = ['Hmph!', 'Too slow!', 'I\'m leaving!', 'Never mind!'];
