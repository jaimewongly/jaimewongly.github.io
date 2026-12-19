# Sunny Slice Pizzeria

A cozy pizza-shop cooking game for the browser, made with [Phaser 3](https://phaser.io/).
Cute animal customers come to the counter with an order ticket, and you make their pizza
from scratch: stretch the dough, spread the sauce and cheese, add the toppings, bake it
just right, slice it and serve it. Better pizzas and faster service earn bigger tips, and
coins buy kitchen upgrades.

**Play it here: https://jaimewongly.github.io/sunny-slice-pizzeria/**

![Making a pizza for Pip the bunny](images/screenshot-desktop.jpg)

## How to play

Each customer's ticket says what they want: the size, the toppings and how many of each,
how many slices, and whether they like it golden or extra crispy.

1. **Dough**: rub back and forth on the dough to stretch it out to the dotted circle.
   Too big? Tap *Squish it back*.
2. **Sauce**: drag across the pizza to spread the sauce, right up to the crust.
3. **Cheese**: same again with the cheese.
4. **Toppings**: pick a topping from the bins and tap the pizza to place it.
   The ticket counts them for you. *Undo* takes the last one off.
5. **Bake**: watch the oven meter and tap *Take it out!* when the needle is in the green zone.
6. **Slice**: swipe across the middle of the pizza. After the first cut, little white marks
   show where the other cuts go for even slices.

Then tap **Serve!** Every step gets up to three stars. The pizza pays more the better it is,
and the tip grows with quality and with how quickly you served it (watch the heart bar).

There are six days, each a little busier and fancier than the last, then Free Play.
Earn the day's coin goal for three stars.

### Kitchen Shop

Spend coins on:

- **Better Oven** (3 levels): a wider "just right" zone and gentler baking.
- **Big Ladle** (2 levels): spread sauce and cheese faster.
- **Comfy Counter** (2 levels): customers wait longer, so speed tips are easier.
- **New toppings**: olives, green peppers, pineapple and basil. Orders with them pay more.
- **Fairy Lights** and **Potted Plants**: cozy decor that shows in the shop window and adds to tips.

Progress (coins, upgrades and stars) is saved in your browser.

## How it's made

- Plain JavaScript files and no build step, served as a static site.
- Every picture is drawn in code with simple shapes: the customers, toppings, oven,
  shop front and Sunny the pizza-slice mascot. See [`js/art.js`](js/art.js).
- The pizza ([`js/pizza.js`](js/pizza.js)) keeps a grid of little squares to measure how much
  sauce and cheese covers it, and darkens the crust and cheese as it bakes.
- Days, toppings, customers and shop items are all listed in [`js/data.js`](js/data.js),
  so adding a new day or topping is a small edit there.
- Sounds are made on the fly with the browser's Web Audio synthesizer, so there are no audio files.
- The screen is laid out on a fixed stage (wide for computers, tall for phones) that zooms to fit.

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
