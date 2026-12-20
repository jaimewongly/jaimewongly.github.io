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
  // bump when the pictures change, so phones fetch the new ones instead of their cached copies
  v: 3,
  // Today these are the mascot dogs (dev/mascot/, on Mabel's body) rendered by dev/export_dogs.py.
  dogs: {
    sheltie: { sit: "sheltie-sit.png", happy: "sheltie-happy.png", sad: "sheltie-sad.png", "boat-sit": "sheltie-boat-sit.png", "boat-happy": "sheltie-boat-happy.png", "boat-sad": "sheltie-boat-sad.png" },
    papillon: { sit: "papillon-sit.png", happy: "papillon-happy.png", sad: "papillon-sad.png", "boat-sit": "papillon-boat-sit.png", "boat-happy": "papillon-boat-happy.png", "boat-sad": "papillon-boat-sad.png" },
    shihpeke: { sit: "shihpeke-sit.png", happy: "shihpeke-happy.png", sad: "shihpeke-sad.png", "boat-sit": "shihpeke-boat-sit.png", "boat-happy": "shihpeke-boat-happy.png", "boat-sad": "shihpeke-boat-sad.png" },
  },
};
