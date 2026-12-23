# Spider Solitaire

The classic patience game with a cozy, hand-drawn deck, made to play comfortably on an iPad (and on phones and computers too).

![Spider Solitaire](img/og.jpg)

## How to play

- Ten columns, 104 cards. Move a card onto one that is exactly one higher, in any suit.
- Cards of the same suit in order move together as a run.
- A full King-to-Ace run in one suit flies home. Bring all eight runs home to win.
- Tap the stock to deal a new row (each column needs a card first).
- Tap a card to send it to its best spot, or drag it. Undo and Hint are always there.

**Easy** uses one suit, **Medium** two, **Hard** four. **Daily** is the same two-suit deal for everyone each day.
Score starts at 500, loses 1 per move and gains 100 per finished run.

## The decks

One deck, drawn in code in `js/art.js` (flat fills, warm-brown outlines):

- **Suit Buddies:** the suit itself is the court card; Jacks wear a plain band, Queens a tiara and Kings a crown

(Meadow Friends, Bug Garden and Royal Pets were retired on 2026-12-23. A saved choice of one of them falls back to Suit Buddies.)

Plus four card backs, and a four-colour suit option that helps on Hard.
`tools/style-sheet.html` shows every deck at large and real size (`?four` for four-colour suits).

## Files

- `js/art.js`: all the art (cards, backs, Lacey the spider)
- `js/engine.js`: the rules, dealing, moves and hints
- `js/game.js`: the table, input, saving, win and settings
- `js/how.js`: the animated how-to-play pages
- `js/sound.js`: sound effects made with Web Audio, levelled to the house volume standard

Plain HTML, CSS and JavaScript; no build step.
