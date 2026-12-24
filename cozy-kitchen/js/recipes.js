// Recipes: a list of mini-game steps plus how the finished dish looks.
window.RECIPES = (() => {
  const A = ART, P = A.P;
  // default sprinkles for the menu preview: a few on each tier, kept inside its outline
  const spr = (n) => A.tierBoxes(n, 0, 0, 1).flatMap((b, ti) => Array.from({ length: [8, 6, 4][ti] }, (_, i) => {
    const k = [8, 6, 4][ti];
    return { x: b.x + 10 + (b.w - 20) * (i + 0.5) / k, y: b.y + 16 + ((i * 7 + ti * 3) % 3) * 8, r: (i * 47 + ti * 30) % 180, c: A.SPRINKLE[(i + ti) % 6] };
  }));
  const POOL = ["tomato", "garlic", "basil", "onion", "carrot", "mushroom", "cheese", "salt", "peas", "potato", "celery"];
  const milk = { color: P.milk, cap: P.apronStripe, label: P.cool };

  function cakeArt(dish, score) {
    const n = dish.tiers || 3, sc = n === 3 ? 0.8 : 0.95, cx = 150, by = 214, boxes = A.tierBoxes(n, cx, by, sc), top = boxes[n - 1];
    const stepSc = STEPS.cakeSc(n), k = sc / stepSc;
    const sprinkles = (dish.sprinkles ? dish.sprinkles : spr(n).map(q => ({ ...q, x: q.x / stepSc, y: q.y / stepSc }))).map(q => ({ x: cx + q.x * stepSc * k, y: by + q.y * stepSc * k, r: q.r, c: q.c }));
    const ch = dish.cherry ? { x: cx + dish.cherry.x * stepSc * k, y: by + dish.cherry.y * stepSc * k } : { x: cx, y: top.y - 10 * sc };
    return A.cake(cx, by, { tiers: n, sc, frost: dish.frost || A.FROSTING[0], sprinkles, cherry: ch, tilt: score != null && score < 50 ? -4 : 0 });
  }

  return [
    {
      id: "cake", name: "Rainbow Layer Cake", blurb: "Pepper's signature cake. Crack, mix, bake, then decorate!",
      start(dish, level) { dish.tiers = level === 0 ? 2 : 3; },
      steps: [
        { type: "crack", title: "Crack the eggs", hint: "Hold to lift the egg, let go to knock it on the bowl. Not too hard, or splat!", p: { eggs: 2 } },
        { type: "pour", title: "Pour the milk", hint: "Hold to pour, and let go right at the dotted line.", p: milk },
        { type: "circle", title: "Mix the batter", hint: "Stir round and round. Keep the ring green: too fast and it splashes out!", p: { variant: "mix" } },
        { type: "timing", title: "Bake the cake", hint: "Watch it rise and turn golden, then take it out. Not too long!", p: { variant: "bake" } },
        { type: "frost", title: "Frost the cake", hint: "Pick a colour, then drag to cover every tier.", p: {} },
        { type: "sprinkle", title: "Sprinkles!", hint: "Tap each part of the cake for a pinch of sprinkles. Fill every spot, but don't pile it on!", p: {} },
        { type: "cherry", title: "The cherry on top", hint: "Tap to drop the cherry right in the middle.", p: {} }
      ],
      art: cakeArt,
      preview: () => cakeArt({ tiers: 3, frost: A.FROSTING[0] })
    },
    {
      id: "spaghetti", name: "Spaghetti & Meatballs", blurb: "Roll the meatballs and build the sauce in the right order.",
      steps: [
        { type: "pour", title: "Water for the pasta", hint: "Hold to pour the water, and let go at the line.", p: { color: "#bfe4f5", cap: "#5fb0d8", label: "#e3f3fb" } },
        { type: "chop", title: "Chop the onion", hint: "Tap fast! Quick taps make neat slices. Too slow leaves a chunk.", p: { veg: "onion" } },
        { type: "circle", title: "Roll the meatballs", hint: "Roll each one in circles until it's round. Too fast squashes it!", p: { variant: "roll" } },
        { type: "order", title: "Make the sauce", hint: "Add the ingredients in order. The next one is hiding: guess it early!", p: { items: ["tomato", "garlic", "basil", "salt"], pool: POOL } },
        { type: "simmer", title: "Simmer the sauce", hint: "Keep the needle in the green while the heat drifts.", p: {} }
      ],
      art: (dish) => A.spaghetti(150, 130, { round: dish.scores && dish.scores.circle != null ? Math.max(0.3, dish.scores.circle / 100) : 1 }),
      preview: () => A.spaghetti(150, 130)
    },
    {
      id: "pancakes", name: "Fluffy Pancake Stack", blurb: "Flip three pancakes at just the right moment.",
      steps: [
        { type: "crack", title: "Crack an egg", hint: "Hold to lift, let go to knock. Gently!", p: { eggs: 1 } },
        { type: "pour", title: "Pour the milk", hint: "Hold to pour, let go at the line.", p: milk },
        { type: "circle", title: "Whisk the batter", hint: "Round and round, nice and steady.", p: { variant: "mix" } },
        { type: "timing", title: "Flip the pancakes", hint: "Flip each one when the underside is golden.", p: { variant: "flip", count: 3 } },
        { type: "pour", title: "Syrup!", hint: "Syrup is thick: it keeps flowing after you let go. Stop early!", p: { color: "#d98a32", thick: true, cap: "#b8692a", label: P.gold } }
      ],
      art: (dish) => A.pancakes(150, 190, { cols: dish.pancakes && dish.pancakes.length ? dish.pancakes : [1, 1, 1] }),
      preview: () => A.pancakes(150, 190, { cols: [1, 0.96, 1.04] })
    },
    {
      id: "soup", name: "Garden Veggie Soup", blurb: "Chop, add the veggies in order and let it bubble.",
      steps: [
        { type: "chop", title: "Chop the carrot", hint: "Tap fast for neat little slices!", p: { veg: "carrot" } },
        { type: "order", title: "Add the veggies", hint: "Add them in order. Guess the hidden one early!", p: { items: ["potato", "peas", "mushroom", "celery"], pool: POOL, color: "#f6a25a" } },
        { type: "pour", title: "Pour the broth", hint: "Hold to pour, let go at the line.", p: { color: "#f6c27a", cap: P.leaf, label: "#fff2c4" } },
        { type: "simmer", title: "Let it bubble", hint: "Keep it simmering in the green.", p: { color: "#f6a25a", bubble: "#f8c07a" } }
      ],
      art: () => A.soup(150, 130),
      preview: () => A.soup(150, 130)
    }
  ];
})();
