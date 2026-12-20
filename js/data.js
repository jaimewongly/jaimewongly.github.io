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

// Customers are little animal friends. kind decides the ears and face.
const CUSTOMERS = [
  { name: 'Pip', kind: 'bunny', fur: '#fff3f6', inner: '#ffc2d4', shirt: '#a7d8ff' },
  { name: 'Bramble', kind: 'bear', fur: '#c48a5c', inner: '#e8b98f', shirt: '#9be3c6' },
  { name: 'Lily', kind: 'frog', fur: '#9adf7e', inner: '#c9f2b5', shirt: '#ffb3c7' },
  { name: 'Miso', kind: 'cat', fur: '#ffb86b', inner: '#ffd9b0', shirt: '#c7b8ff' },
  { name: 'Waddles', kind: 'duck', fur: '#ffe36b', inner: '#fff1a8', shirt: '#ff9e9e' },
  { name: 'Truffle', kind: 'pig', fur: '#ffc4cf', inner: '#ff9fb2', shirt: '#b5e48c' },
  { name: 'Coco', kind: 'mouse', fur: '#c9c3d6', inner: '#ffc2d4', shirt: '#ffd166' },
  { name: 'Juniper', kind: 'fox', fur: '#ff9452', inner: '#fff3e6', shirt: '#8fd3ff' },
  { name: 'Biscuit', kind: 'bear', fur: '#f2d3a0', inner: '#fff0d6', shirt: '#ffadad' },
  { name: 'Clover', kind: 'bunny', fur: '#d8c3a5', inner: '#ffd6e0', shirt: '#bdb2ff' },
  { name: 'Sprout', kind: 'frog', fur: '#7fd1b9', inner: '#c8f5e8', shirt: '#ffd6a5' },
  { name: 'Mochi', kind: 'cat', fur: '#f4f1ee', inner: '#ffc2d4', shirt: '#a0c4ff' },
];

// Pizza sizes, counted in quarters: a quarter, a half or a whole pizza.
const SIZE_NAMES = { 1: 'Quarter', 2: 'Half', 4: 'Whole' };
const SIZE_PRICE = { 1: 5, 2: 9, 4: 16 };
const DOUGH_TIME = { 1: 2, 2: 3, 4: 4 };   // seconds for the dough maker, before upgrades

// The ten days. dur = seconds the shop is open, every = seconds between customers,
// sizes = sizes people order, tops = how many toppings (min, max), patience = seconds of waiting.
const DAYS = [
  { n: 1, title: 'Grand Opening', dur: 75, every: [15, 19], sizes: [1], tops: [1, 1], patience: 80, goal: 35, tip: 'Tap ¼ on the dough maker to start the first pizza!' },
  { n: 2, title: 'Second Helpings', dur: 85, every: [12, 15], sizes: [1, 2], tops: [1, 1], patience: 65, goal: 75, tip: 'Tap several things in a row: Rory will do them in order.' },
  { n: 3, title: 'Lunch Crowd', dur: 95, every: [9, 12], sizes: [1, 2], tops: [1, 2], patience: 52, goal: 100, tip: 'An oven holds four quarters: bake two pizzas at once!' },
  { n: 4, title: 'Whole Pies', dur: 100, every: [8.5, 11], sizes: [1, 2, 4], tops: [1, 2], patience: 48, goal: 110, tip: 'Whole pizzas pay the most, but take the longest.' },
  { n: 5, title: 'Rush Hour', dur: 110, every: [7.5, 10], sizes: [1, 2, 4], tops: [1, 2], patience: 44, goal: 115, rush: true, tip: 'Halfway through, a crowd arrives. Get ready!' },
  { n: 6, title: 'Rainy Day', dur: 115, every: [7, 9.5], sizes: [2, 4], tops: [1, 3], patience: 42, goal: 125, tip: 'Rainy days mean bigger orders.' },
  { n: 7, title: 'Picnic Party', dur: 120, every: [6.5, 9], sizes: [1, 2, 4], tops: [2, 3], patience: 40, goal: 135, rush: true, tip: 'Happy customers in a row make a Hot Streak!' },
  { n: 8, title: 'The Food Critic', dur: 125, every: [6, 8.5], sizes: [1, 2, 4], tops: [1, 3], patience: 39, goal: 165, critic: true, tip: 'A food critic visits today: impatient, but tips big!' },
  { n: 9, title: 'Pizza Festival', dur: 135, every: [5.5, 7.5], sizes: [2, 4], tops: [2, 3], patience: 37, goal: 215, rush: true, tip: 'The whole town is hungry. Go go go!' },
  { n: 10, title: 'Big Cheese Day', dur: 145, every: [5, 7], sizes: [1, 2, 4], tops: [2, 3], patience: 36, goal: 220, rush: true, critic: true, tip: 'The busiest day of all. You\'ve got this, Rory!' },
];
// After day 10 you can keep playing Free Play days for a high score.
const FREE_PLAY = Object.assign({}, DAYS[9], { n: 11, title: 'Free Play', dur: 150, goal: 240, tip: 'Free Play: how much can you earn?' });

// Shop items. levels = how many times it can be bought; prices per level.
// tab: 'kitchen' (equipment), 'decor' (cozy things for customers) or 'menu' (toppings).
const UPGRADES = [
  { id: 'oven', tab: 'kitchen', name: 'More Ovens', icon: 'ovenplus', prices: [150, 400], desc: ['A second oven: bake more at once.', 'A third oven!'] },
  { id: 'ovenSpeed', tab: 'kitchen', name: 'Hotter Ovens', icon: 'ovenspeed', prices: [120, 300], desc: ['Quick ovens: bake in 6 seconds.', 'Super ovens: bake in 4.5 seconds.'] },
  { id: 'dough', tab: 'kitchen', name: 'More Dough Makers', icon: 'doughplus', prices: [120, 300], desc: ['A second dough maker.', 'A third dough maker!'] },
  { id: 'doughSpeed', tab: 'kitchen', name: 'Speedy Dough', icon: 'doughspeed', prices: [100, 250], desc: ['Dough comes out 30% faster.', 'Dough comes out twice as fast.'] },
  { id: 'table', tab: 'kitchen', name: 'More Tables', icon: 'table', prices: [100, 250], desc: ['A second topping table.', 'A third topping table!'] },
  { id: 'topSpeed', tab: 'kitchen', name: 'Speedy Toppings', icon: 'topspeed', prices: [90, 220], desc: ['Bigger scoops: topping is 35% faster.', 'Topping pro: topping is three times as fast.'] },
  { id: 'shoes', tab: 'kitchen', name: 'Chef Shoes', icon: 'shoes', prices: [175, 400], desc: ['Running shoes: walk 30% faster.', 'Roller skates: walk 60% faster!'] },
  { id: 'tray', tab: 'kitchen', name: 'Serving Tray', icon: 'tray', prices: [200], desc: ['Carry two pizzas at once.'] },
  { id: 'chairs', tab: 'decor', name: 'Cozy Radio', icon: 'radio', prices: [150], desc: ['Cozy tunes: customers wait 20% longer.'] },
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
