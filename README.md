# Roly Poly Lanes

A cozy ten-pin bowling game for the Cozy Arcade. Pull back and let go to roll, ten frames, solo or taking turns with a friend.

![a strike](roll.gif)

## Run it
Serve the folder that holds this one (so `../dress-up/js/visit.js` can load the whole cast) with any static server and open this folder.
Without the closet next door it still plays, with three stand-in friends.

## What works
- Pull back and let go to roll, like a slingshot: press anywhere on the lane and drag back. The ball rolls the opposite way, a longer pull rolls faster, and a roll aimed wide curves back toward the middle. Mouse works too.
- A lane-view camera that follows the ball, pins that topple, slide and knock each other, gutters, a sweep bar and a fresh rack.
- Ten frames with real scoring (strikes, spares, the three-roll tenth), on a score screen.
- Solo, or taking turns with a friend from the closet (three quiet ways of bowling, a new one each game, never named). Tap to hurry the friend.
- A strike show, a spare show and an end-of-game show, each with tap to skip after 1.2 s. Kind words for gutter balls. Admire the lane afterwards.
- Keyboard: arrow keys slide the ball, space rolls it (shift for a faster roll).
- Saves after every roll (Carry on), sound, haptics (`buzz`), the house header, settings and How to play, an offline helper.
- The Retro Rollers look: royal blue party carpet, a painted mural wall, walnut panelling, a hanging score screen.
- A ball of their own for every friend.

## Where things live
- `js/physics.js`: the lane and pins. Every feel number is in the `K` block at the top.
- `js/alley.js`: all the drawing (canvas, flat fills, one outline). The look and the ball designs are tables.
- `js/game.js`: turns, scoring, the pull (`SWIPE` block), the friend (`STYLES`), the shows.
- `js/sound.js`: Teeny Golf's sound voice with bowling sounds.

## Not done yet
Artist drawings (everything is drawn in code for now), animated How to play pictures, a feel check on a real iPhone, loudness matching, share picture and arcade cover.
