# Balance

A cozy physics game from Jaime's Cozy Arcade. Drag plain wooden blocks onto a stone in the water and stack them so nothing falls in before the count ends.

Play it at https://jaimewongly.github.io/balance/

- 12 hand-made puzzle levels built around pieces that only work one way: a notched block and a cup that hold a ball, a slot the T's stem drops into, an L that only locks one way, an X with a nest on top, ramps that chock a ball. Order matters, and most other placements topple. Progress saves on the device and it plays offline
- Drag to place; turn in 45 degree steps with the arrow buttons, a two-finger twist, the mouse wheel or Q and E
- A Twists picker with sample levels: quickly vanishing blocks, a lilac gravity block that flips gravity a moment after it is placed, and slippery ice
- `tools/check.js` proves every level can be won: it plays a recorded solution for each with the real physics, and can jiggle every placement to see how forgiving a level is. Its naive check drops every block unturned in tray order to make sure that does not win
- Levels are plain data in `js/levels.js`, so a world or chapter can add its own twist

Physics by [Matter.js](https://brm.io/matter-js/) 0.20.0 (MIT, kept in `js/vendor/`). Placeholder art: every picture is drawn in `js/art.js`, with colours at the top of `css/style.css`.
