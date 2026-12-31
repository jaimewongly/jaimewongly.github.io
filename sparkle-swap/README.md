# Sparkle Swap

A calm, classic gem-matching game. Swap two neighbouring gems to line up three or more of a kind. Matched gems clear, new ones fall in, and cascades chain. There are no timers and no ads. Made with an iPad in mind.

- **Relax**: no timer and no move limit. The board ends when no moves are left; a new best score gets the win show.
- **Levels**: 30 levels with target scores. If you run out of moves, you can always have 5 more, free. No stars: a finished level just gets a check.
- **Daily**: the same seeded board for everyone each day, 30 moves.

Tap one gem then its neighbour, or slide a gem onto its neighbour. A hint glows after a pause. Every gem has its own shape as well as its own colour. Four gem sets live in Settings.

## Files
- `js/gems.js`: all the art (gem sets, sparkles, title ornament, backdrop), drawn as inline SVG in code.
- `js/engine.js`: the rules (board, matches, cascades, shuffles, seeded randomness), with no drawing.
- `js/sound.js`: Web Audio sounds, with no sound files, levelled to the house volume standard.
- `js/game.js`: the screen, input, animation, modes and saving.
- `stylesheet.html`: the gem style sheet (every set at 3x, at real size, on a board and in greyscale).

Plain HTML, CSS and JS, with no build step. To serve it locally: `python -m http.server 8263`.
