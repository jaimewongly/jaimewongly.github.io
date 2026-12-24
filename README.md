# Cozy Bowling (prototype)

A playable prototype of a cozy ten-pin bowling game for the Cozy Arcade. Local only: not published, no remote.

![a strike](roll.gif)

## Run it
Serve the folder that holds this one (so `../dress-up/js/visit.js` can load the whole cast) with any static server and open `bowling-proto/`.
Without the closet next door it still plays, with three stand-in friends.

## What works
- Swipe up to roll: slide the ball sideways first, swipe speed sets the roll, swipe direction sets the aim, a curled swipe adds spin. Mouse works too.
- A lane-view camera that follows the ball, pins that topple, slide and knock each other, gutters, a sweep bar and a fresh rack.
- Ten frames with real scoring (strikes, spares, the three-roll tenth), on a score screen.
- Solo, or taking turns with a friend from the closet (three quiet ways of bowling, a new one each game, never named). Tap to hurry the friend.
- A strike show, a spare show and an end-of-game show, each with tap to skip after 1.2 s. Kind words for gutter balls.
- Saves after every roll (Carry on), sound, haptics (`buzz`), the house header, settings and How to play, an offline helper.
- Three alley looks to compare, in Settings (prototype only).

## Where things live
- `js/physics.js`: the lane and pins. Every feel number is in the `K` block at the top.
- `js/alley.js`: all the drawing (canvas, flat fills, one outline). The looks and ball designs are tables at the top.
- `js/game.js`: turns, scoring, the swipe (`SWIPE` block), the friend (`STYLES`), the shows.
- `js/sound.js`: Teeny Golf's sound voice with bowling sounds.
- `tools/mockup.html`: draws the three alley looks side by side for the mock-up picture.

## Not done yet
Artist drawings (everything is drawn in code), animated How to play pictures, friend bodies at the lane, keyboard rolling, the app's safe-area check on a real iPhone, loudness matching.
