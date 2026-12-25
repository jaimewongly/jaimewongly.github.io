# Sunny Slice Pizzeria

A busy pizza-kitchen game for the browser, made with [Phaser 3](https://phaser.io/).
Animal customers line up with their orders, the ovens beep, and you dash Chef Rory the lion
between the dough makers, topping tables and ovens to serve everyone before they lose patience.
Fast, happy service earns tips, and coins buy a bigger, faster kitchen.

**Play it here: https://jaimewongly.github.io/sunny-slice-pizzeria/**

> This version is the "rush" rebuild, still drawn with plain shapes while the gameplay is tuned.
> The earlier cozy version (one pizza at a time, with spreading and slicing) is saved under the git tag `cozy-v1`.

## How to play

Tap things and the chef does them in order. Each tap adds a numbered badge, and tapping a
badge cancels that job and everything after it.

1. **Orders**: each customer's bubble shows a size (quarter, half or whole) and the toppings they want.
   Their hearts slowly run out while they wait.
2. **Dough**: tap a size on a dough maker. The dough takes a few seconds; tap it when it's ready to pick it up.
   Each size rolls in its own place, so a board can have a quarter, a half and a whole on the go at once.
   Picked up the wrong one? Tap the dough in Lion's paws and he puts it back where it came from.
3. **Toppings**: tap a table to put the dough down, then tap the topping bins the customer asked for.
4. **Bake**: tap the pizza to pick it up and tap an oven. An oven holds four quarters' worth.
   When it dings, tap the pizza to take it out. Wait too long and it smokes, beeps and burns.
   Not ready to serve it? Tap the warming rack in the corner to set down whatever Lion is carrying: rolled dough,
   a topped pizza or a baked one (not a burnt one). It has two places, and nothing changes or burns there.
   Tap a customer and Lion fetches their baked pizza from the rack himself.
5. **Serve**: tap the customer. The tip depends on how many hearts they have left.
   Wrong or burnt pizzas go in the trash.

Serve three happy customers in a row for a **Hot Streak** bonus. There are ten days, each busier
than the last (with rush hours and a picky food critic), then Free Play for a high score.

### Kitchen Shop

More ovens, dough makers and topping tables, hotter ovens, speedy dough, chef shoes,
a serving tray (carry two pizzas), comfy chairs (customers wait longer), fairy lights
(bigger tips) and new toppings: olives, green peppers, pineapple and basil.

Progress (coins, upgrades and stars) is saved in your browser.

## How it's made

- Plain JavaScript files and no build step, served as a static site.
- [`js/rush.js`](js/rush.js) is the kitchen: stations, customers, the chef's job list and the day clock.
- Days, toppings, customers and shop items are all listed in [`js/data.js`](js/data.js).
- All the art is drawn in code as SVG pictures: Chef Rory in [`js/rory.js`](js/rory.js), and the kitchen, pizzas, toppings and customers in [`js/kitchen-art.js`](js/kitchen-art.js). The menus and shop still use simple shapes ([`js/art.js`](js/art.js)).
- Sounds are made on the fly with the browser's Web Audio synthesizer, so there are no audio files.
- The game is played sideways; phones held upright see a "turn your phone sideways" screen.

## Running it locally

Any static web server works, for example:

```
python -m http.server 8161
```

then open http://localhost:8161.

## Credits

- Game and characters by Jaime. Inspired by the pizza-shop games she loved growing up,
  with its own name, characters and art.
- [Phaser 3](https://phaser.io/) game framework (MIT licence), loaded from jsDelivr.
- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- No third-party art or sound files are used: everything is drawn or synthesized in code.
