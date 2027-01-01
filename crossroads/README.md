# Stampede

(The folder and id stay `crossroads`; the game was called Beep Beep Crossing until 2027-01-02.)

A busy-trail ranch crossing: galloping horses (a bay, a palomino, an appaloosa and a black and white paint, plus a big slow Clydesdale and the odd bucking bronco) come down the dirt trails from every side of the ranch crossroads, past a stable, a windmill, a campfire, a saloon, a well and cacti in bloom. Swipe a horse the way it's running to rush it all the way across, or tap one to stop it. Two horses meeting in a crossing spooks the herd and ends the round, and your score is how many got across safely.

Play it here: https://jaimewongly.github.io/crossroads/

- Two layouts, each with its own best score: **One crossing** (a single crossroads where the grassy lanes are drawn in as trails when they open and the herd gets faster and thicker) and **Busy ranch** (new trails and crossings open as you go).
- A rushed horse never runs into the one ahead of it in its lane: it only speeds up while its lane is clear. Spooks only happen in crossings, from your timing.
- Horses left waiting too long lose patience and set off without looking, so you have to keep the herd flowing.
- Big horses are slow and heavy: they take a moment to stop.
- Sounds, all made in the browser: a soft nicker when you rush a horse (lower for the big ones), a short whinny from an impatient horse, a scuff of hooves, a low hoofbeat rumble and a startled whinny when the herd spooks. A new best plays a gallop and bell fanfare.
- A new best: a hot-air balloon tows a NEW BEST banner over the ranch while a herd gallops past the other way.

The name, the horses and the sky live in `js/theme.js` (the horses are baked once per coat into small sprites); the ranch scenery (tonal ground zones and little vignettes) is `js/ranch.js`, baked once into the ground picture, and the page colours in the variables at the top of `css/style.css`.

Part of Jaime's Cozy Arcade: https://jaimewongly.github.io/arcade/
