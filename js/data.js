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

const SIZES = {
  S: { name: 'Small', r: 128, price: 8 },
  M: { name: 'Medium', r: 150, price: 10 },
  L: { name: 'Large', r: 172, price: 12 },
};

// Each day gets a bit busier and the orders a bit fancier.
const DAYS = [
  { n: 1, title: 'Grand Opening', customers: 3, toppingTypes: [1, 1], counts: [3, 5], slices: [4], sizes: ['M'], crispy: 0, patience: 95, goal: 45 },
  { n: 2, title: 'Busy Tuesday', customers: 4, toppingTypes: [1, 2], counts: [3, 6], slices: [4, 6], sizes: ['S', 'M'], crispy: 0, patience: 90, goal: 70 },
  { n: 3, title: 'Rainy Day Cravings', customers: 4, toppingTypes: [1, 2], counts: [4, 6], slices: [4, 6], sizes: ['M', 'L'], crispy: 0.3, patience: 85, goal: 80 },
  { n: 4, title: 'Picnic Rush', customers: 5, toppingTypes: [2, 2], counts: [3, 6], slices: [6, 8], sizes: ['S', 'M', 'L'], crispy: 0.3, patience: 80, goal: 110 },
  { n: 5, title: 'Pizza Festival', customers: 5, toppingTypes: [2, 3], counts: [3, 6], slices: [4, 6, 8], sizes: ['M', 'L'], crispy: 0.4, patience: 80, goal: 130 },
  { n: 6, title: 'The Food Critic', customers: 6, toppingTypes: [2, 3], counts: [4, 7], slices: [6, 8], sizes: ['S', 'M', 'L'], crispy: 0.5, patience: 72, goal: 165 },
];
// After day 6 you can keep playing "Free Play" days at day 6 difficulty.
const FREE_PLAY = Object.assign({}, DAYS[5], { n: 7, title: 'Free Play', customers: 5, goal: 140 });

// Shop items. levels = how many times it can be bought; prices per level.
const UPGRADES = [
  { id: 'oven', name: 'Better Oven', icon: 'oven', prices: [60, 130, 220],
    desc: ['Brick oven: a wider "just right" zone.', 'Stone oven: even wider, and it bakes gentler.', 'Golden oven: hard to get wrong!'] },
  { id: 'ladle', name: 'Big Ladle', icon: 'ladle', prices: [50, 110],
    desc: ['Spread sauce and cheese faster.', 'The biggest ladle in town.'] },
  { id: 'counter', name: 'Comfy Counter', icon: 'counter', prices: [70, 150],
    desc: ['Cushy seats: customers wait longer, so speed tips grow.', 'Free lemonade: even more patience.'] },
  { id: 'olive', name: 'Olives', icon: 'olive', prices: [40], topping: true, desc: ['New topping! Orders with it pay more.'] },
  { id: 'pepper', name: 'Green Peppers', icon: 'pepper', prices: [60], topping: true, desc: ['New topping! Orders with it pay more.'] },
  { id: 'pineapple', name: 'Pineapple', icon: 'pineapple', prices: [90], topping: true, desc: ['New topping! A fancy (and famous) choice.'] },
  { id: 'basil', name: 'Fresh Basil', icon: 'basil', prices: [120], topping: true, desc: ['New topping! The fanciest one.'] },
  { id: 'lights', name: 'Fairy Lights', icon: 'lights', prices: [80], desc: ['Cozy decor. Customers tip 10% more.'] },
  { id: 'plants', name: 'Potted Plants', icon: 'plants', prices: [100], desc: ['More cozy decor. Another 10% on tips.'] },
];

const HAPPY_LINES = ['Yum! Perfect!', 'Wow, just like I dreamed!', 'Best pizza in town!', 'Mmm, so cheesy!', 'You\'re a pizza star!'];
const OK_LINES = ['Pretty tasty, thanks!', 'Yum, not bad at all!', 'Nice, thank you!', 'Mmm, good pizza!'];
const MEH_LINES = ['Hmm... it\'s pizza!', 'A little wobbly, but thanks!', 'Interesting pizza...', 'I\'ll still eat it!'];
const HELLO_LINES = ['Hi! I\'m so hungry!', 'One pizza, please!', 'Hello! Here\'s my order!', 'Smells amazing in here!', 'Pizza time!'];
