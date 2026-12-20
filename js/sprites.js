/* Let's Go Fishing! - optional dog pictures.
 * The dogs are drawn in code (js/art.js). To use image files instead, put transparent PNGs in img/dogs/
 * and list them below. Any pose that isn't listed keeps the drawn version, so dogs can be swapped one at a time.
 *
 * Poses per dog: "sit", "happy", "sad" (used in the pet picker, the HUD button and the boat).
 * Optional boat poses: "boat-sit", "boat-happy", "boat-sad". If a dog has any boat pose, the boat uses those
 * (missing ones fall back to "boat-sit"); otherwise the boat uses the normal poses.
 * Every picture is a square, framed like the drawn dogs: see lgf-dog-sprite-spec.md in the hub notes.
 *
 * Example:
 *   sheltie: { sit: "sheltie-sit.png", happy: "sheltie-happy.png", sad: "sheltie-sad.png" },
 */
window.LGF_SPRITES = {
  dir: "img/dogs/",
  // Today these are the drawn dogs rendered by dev/export_dogs.py (iPhone Safari mangles their SVG clip-paths).
  dogs: {
    sheltie: { sit: "sheltie-sit.png", happy: "sheltie-happy.png", sad: "sheltie-sad.png" },
    papillon: { sit: "papillon-sit.png", happy: "papillon-happy.png", sad: "papillon-sad.png" },
    shihpeke: { sit: "shihpeke-sit.png", happy: "shihpeke-happy.png", sad: "shihpeke-sad.png" },
  },
};
