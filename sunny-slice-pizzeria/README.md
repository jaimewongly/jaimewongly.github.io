# Sunny Slice Pizzeria

A busy pizza-kitchen game for the browser, made with [Phaser 3](https://phaser.io/).
Animal customers line up with their orders, the ovens beep, and every tap happens right away:
dough rolls, toppings sprinkle and pizzas hop from the board to the oven to the customer as fast as you
can tap. Chef Lion runs the kitchen from the middle of it all. Fast, happy service earns tips, and coins
buy a bigger, faster kitchen.

**Play it here: https://jaimewongly.github.io/sunny-slice-pizzeria/**

> This version is the "rush" rebuild, still drawn with plain shapes while the gameplay is tuned.
> The earlier cozy version (one pizza at a time, with spreading and slicing) is saved under the git tag `cozy-v1`.

## How to play

Every tap happens right away. Nobody walks anywhere and there's nothing to wait in line for:
tap something that's ready and it hops into Lion's paws, then tap where it goes.

1. **Orders**: each customer's bubble shows up to three things: a pizza (its size, quarter, half or whole,
   and the toppings they want), cups of lemonade and plates of breadsticks, in any mix.
   Their hearts slowly run out while they wait.
2. **Dough**: tap a ball of dough on a dough board and it starts rolling. When it's ready, tap it to pick it up.
   Each size rolls in its own place, so a board can have a quarter, a half and a whole on the go at once.
   Picked up the wrong one? Tap the dough in Lion's paws and it goes back where it came from.
3. **Toppings**: tap a table to put the dough down, then tap the topping tubs the customer asked for.
   Each topping takes a moment to sprinkle; the table gets on with it while you do something else.
4. **Bake**: tap the pizza to pick it up and tap an oven. An oven holds four quarters' worth.
   When it dings, tap the pizza to take it out. Wait too long and it smokes, beeps and burns.
   Not ready to serve it? Tap the warming rack in the corner to set down whatever Lion is holding: rolled dough,
   a topped pizza or a baked one (not a burnt one). It has two places, and nothing changes or burns there.
5. **Drinks and breadsticks**: the little cart by the counter has a drink machine and a breadstick oven.
   Tap the drink machine and it fills a cup by itself; tap the breadstick oven and the breadsticks bake and
   go onto a plate by themselves. Neither ever burns or spills, and they wait there until they're served.
6. **Serve**: tap the customer. Everything they asked for that's ready goes to them: the pizza from Lion's paws
   or the warming rack, and drinks and breadsticks from the cart (tapping a full machine also hands one to
   whoever has waited longest). A partly served customer gets a little patience back.
   The tip depends on how many hearts they have left. Wrong or burnt pizzas go in the bin.

Lion holds one pizza at a time (two with the serving tray).

Serve three happy customers in a row for a **Hot Streak** bonus. There are ten days, each busier
than the last (with rush hours and a picky food critic), then Free Play for a high score.
The first days bring things in a step at a time: day 1 is pizzas and drinks, day 2 adds toppings,
day 3 adds breadsticks, and from day 4 everything is on the menu.

### Kitchen Shop

More ovens, dough makers and topping tables, hotter ovens, speedy dough, speedy toppings,
an oven timer (pizzas take longer to burn), a serving tray (hold two pizzas), a cozy radio (customers
wait longer), fairy lights (bigger tips), more cups, quick pour, a bigger breadstick tray, speedy
breadsticks and new toppings: olives, green peppers, pineapple and basil.

### Decorating

Between days, tap **Decorate** to make the pizzeria yours with tips: floors, walls, rugs, a counter cloth,
the menu board, the OPEN sign, a shelf plant, the fairy lights, the cups and plates, and hats and aprons
for Chef Lion. Try anything on before buying it, and swap freely between the ones you own.

Progress (coins, upgrades and stars) is saved in your browser.

## How it's made

- Plain JavaScript files and no build step, served as a static site.
- [`js/rush.js`](js/rush.js) is the kitchen: stations, customers, what each tap does and the day clock.
- Days, toppings, customers and shop items are all listed in [`js/data.js`](js/data.js).
- All the art is drawn in code as SVG pictures: the kitchen, pizzas, toppings, drink machine, breadsticks and decor in [`js/pizza-art.js`](js/pizza-art.js), and Chef Lion and the animal customers in [`js/pizza-cast.js`](js/pizza-cast.js).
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
