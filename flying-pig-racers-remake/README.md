# Flying Pig Racers

A cute sky race for the browser. Steer Rosie, a little winged pig, and leave a cloud trail behind you. Bump into any trail (your own too), the edge of the sky or a grumpy storm cloud and you're out. Be the last pig flying to win the round!

**Play:** https://jaimewongly.github.io/flying-pig-racers-remake/

This is a remake of my first Unity game, [Flying Pig Racers](https://github.com/jaimewongly/flying-pig-racers), which was inspired by Faerie Cloud Racers from Neopets.

## How it plays
- **Racing:** every pig flies one tile at a time, like light cycles.
- **Rivals:** the rival pigs look a few tiles ahead and turn toward open sky. They're a little dozy in early rounds and get sneakier later on, but you can always beat them.
- **Rounds:** each round adds more sky obstacles (storm clouds, hot-air balloons, kites), and within a round the race keeps speeding up.
- **Hearts:** you get 3, and a tie doesn't cost one.
- **Rainbow trail:** Rosie gets one from round 5.
- **Saving:** your best score and best round are kept in your browser.

## Controls
- **Keyboard:** arrow keys or WASD to steer, P or Esc to pause, M to mute.
- **Phone:** swipe the sky or use the arrow pad.

## Made with
Plain HTML, CSS and JavaScript, with no build step. The art is all drawn in code on a canvas (`js/art.js`), in my flat retro chibi house style. The sounds are made live with the Web Audio API.

`tools/style-sheet.html` draws the character style sheet. `?shot&round=5&steps=45` shows a frozen mid-race scene, which is handy for screenshots.
