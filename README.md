# Moss & Pip

A cozy little top-down puzzle adventure for the browser, made with [Phaser 3](https://phaser.io/).
Moss the little moss shrub and Pip the floaty little chestnut have to bring the four festival lanterns home
from the burrows under Willowby Glade. Pip follows in your footsteps, and every puzzle is
about using that: swapping places, holding pressure plates, and splitting up where only one
of you can go.

**Play it:** https://jaimewongly.github.io/moss-and-pip/

![Moss and Pip in Willowby Glade](images/glade.jpg)

## How to play

- **Walk**: arrow keys or WASD (on a phone, the on-screen arrows). Hold to keep walking.
- **Swap**: walk into Pip to trade places.
- **Stay / Come**: Space (or the Stay button) tells Pip to hold its spot, and again to call Pip back.
- **R** restarts a room, **Esc** goes back to the glade.
- Pip can float over water. Moss is a thick little moss shrub, so thorns can't poke her (but Pip won't touch them).
- A plate holds its gate open only while someone stands on it. The Twin Gate needs both plates at once.
- Bring the lantern back to the round green door, with Pip beside you, to finish a room.

Progress is saved in your browser.

## How the follower works

This is the heart of the game, and it all lives in one file with lots of comments:
[`js/follower.js`](js/follower.js). It has no drawing code at all. It only works out where
Moss and Pip end up; the room scene ([`js/room.js`](js/room.js)) then plays the animations.

Everything is on a grid, and the game runs in **turns**: Moss tries to step, then Pip reacts,
then the gates update. There are just four rules:

1. **Trail.** When Moss steps, Pip steps into the square Moss *just left*. That single rule
   is the whole "follows your footsteps" effect: Pip walks the exact path you walked, one
   step behind, around every corner. (No pathfinding needed at all for normal following.)
2. **Swap.** If Moss walks *into* Pip, they trade squares. Without this, turning round in a
   1-wide corridor would trap you behind your own friend.
3. **Catch up.** Sometimes Pip can't take the trail square (Moss walked into thorns, say).
   Then Pip finds its *own* way to the nearest square next to Moss, using a breadth-first
   search: look at every square 1 step away, then every square 2 steps away, and so on,
   until one of them is next to Moss. Pip takes the first step of that route each turn.
   If there's no route at all, Pip just waits where it is, which is how Pip ends up
   "holding" a plate in Lily Pond without being told to.
4. **Stay.** The Stay button switches the trail off, so Pip holds its spot. Pressing it
   again switches catch-up back on and Pip walks over.

In code, one turn looks roughly like this (simplified from `Follow.step`):

```js
const from = moss's square, to = the square Moss wants;
if (Moss can't stand on `to`)            -> bump, and Pip may still catch up
else if (`to` is Pip's square)           -> swap them (if Pip may stand on `from`)
else {
  move Moss to `to`;
  if (Pip is next to `from` and may stand there) move Pip to `from`;   // trail
  else take one catch-up step;                                        // BFS
}
then: update plates and gates, check the lantern and the exit
```

Why does this work so much better than the usual "follow the player's position" code?
Because Pip never chases where Moss *is*, only where Moss *was*. Moving one square at a
time on a grid, and only reacting after Moss moves, means Pip can never cut corners, walk
through walls or get stuck on them, and it always looks like it's walking right behind you.
It's also the same trick old games used for party members: keep a list of the leader's
past positions, and each follower stands on an older one.

Because the rules are separate from the drawing, a little checker can test them too:
[`tools/solver.html`](tools/solver.html) tries every possible sequence of moves in each room
(using the real `follower.js`) and shows the shortest solution, plus whether the room can be
finished without using Stay or without swapping. Open it from a local server (below).

## How it's made

- All art is drawn in code, in [`js/art.js`](js/art.js). Moss and Pip are little grids of
  letters, one letter per pixel; the floor, walls, water and thorns are painted with a few
  shapes and random specks.
- Rooms are text maps in [`js/rooms.js`](js/rooms.js) (`#` wall, `~` water, `t` thorns,
  `a`/`A` a plate and its gate, `L` the lantern, `E` the exit...), so a new room is just a
  new little drawing.
- Sounds are made on the fly with the browser's Web Audio synthesizer, so there are no audio files.
- No build step: it's plain JavaScript files served as a static site.

## Running it locally

Any static web server works, for example:

```
python -m http.server 8153
```

then open http://localhost:8153 (and http://localhost:8153/tools/solver.html for the room checker).

## Credits

- [Phaser 3](https://phaser.io/) game framework (MIT licence), loaded from jsDelivr.
- [Fredoka](https://fonts.google.com/specimen/Fredoka) font (SIL Open Font Licence), from Google Fonts.
- Moss, Pip, Willowby Glade and all the pixel art are original, drawn in code for this game.
  No outside art packs are used.
