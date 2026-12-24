/* Carrot Patch (repo: carrot-patch) - sound candidates.
 * "Now" copies carrot-patch/js/game.js: the sfx object (dig, sign, unsign, win, lose), the sleepy-mole
 * reactions in react(), and the bunny tap. Its tone() starts at full volume (no fade-in) and the pitch
 * slides over the whole sound.
 */
(function () {
  "use strict";
  const { N, INST } = window.SL_SYNTH;

  // the game's tone(f, dur, type, vol, slide, delay)
  const tone = (v, f, dur, type, vol, slide, delay) => v.tone({ at: delay || 0, f, to: slide || undefined, glide: dur, dur, type: type || "sine", vol: vol || 0.07, attack: 0.001 });

  window.SoundLab.addGame({
    id: "carrot-patch",
    name: "Carrot Patch",
    emoji: "🥕",
    group: "puzzle",
    repo: "carrot-patch",
    accent: "#ff9a4d",
    accent2: "#7cc46a",
    blurb: "Minesweeper in a garden: dig up carrots, don't wake the moles. Today's sounds are simple little beeps, plus cute ones when you tap the sleepy moles after a win. No music.",
    events: [
      {
        id: "dig", name: "Dig", emoji: "🥕",
        note: "Plays on every dig, so it repeats a lot. A dig that opens a big area starts a little higher. Digging around a number plays one per square.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick falling beep", play: (v) => tone(v, 426, 0.08, "triangle", 0.07, 260) },
          { id: "soil-scoop", name: "Soil Scoop", desc: "A soft scoop of earth", play: (v) => {
            v.noise({ f: 1800, to: 900, dur: 0.08, vol: 0.12, q: 0.9, attack: 0.004 });
            v.tone({ f: 720, to: 480, dur: 0.07, vol: 0.05, attack: 0.003 });
          } },
          { id: "carrot-pluck", name: "Carrot Pluck", desc: "A springy 'pop' out of the ground", play: (v) => {
            v.tone({ f: 480, to: 1100, glide: 0.05, dur: 0.08, vol: 0.12, attack: 0.002 });
            v.noise({ f: 2800, dur: 0.02, vol: 0.05, q: 1.5, attack: 0.001 });
          } },
          { id: "spade-crunch", name: "Spade Crunch", desc: "A little crunchy dig with the spade", play: (v) => {
            v.noise({ f: 2400, to: 1500, dur: 0.04, vol: 0.12, q: 1.2, attack: 0.001 });
            v.noise({ at: 0.045, f: 2000, to: 1200, dur: 0.05, vol: 0.09, q: 1.2, attack: 0.001 });
          } },
        ],
      },
      {
        id: "sign", name: "Plant a 'shh' sign", emoji: "🪧",
        note: "Plays when you plant a sign on a mole. Also the 'hello' when you turn sound on.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two rising beeps", play: (v) => { tone(v, 760, 0.05, "sine", 0.06); tone(v, 1020, 0.06, "sine", 0.05, 0, 0.05); } },
          { id: "wood-sign", name: "Wooden Sign", desc: "Two taps pushing a little sign in", play: (v) => { v.bell({ f: N.G5, vol: 0.11, parts: INST.marimba, len: 0.35 }); v.bell({ at: 0.07, f: N.C6, vol: 0.1, parts: INST.marimba, len: 0.4 }); } },
          { id: "shh-bell", name: "Shh Bell", desc: "A whispery 'shh' and a tiny bell", play: (v) => {
            v.noise({ filter: "highpass", f: 3500, dur: 0.12, vol: 0.05, attack: 0.02 });
            v.bell({ at: 0.04, f: N.E6, vol: 0.05, parts: INST.glock, len: 0.4, wet: 0.25 });
          } },
          { id: "kalimba-sign", name: "Kalimba Sign", desc: "Two soft thumb-piano notes going up", play: (v) => { v.bell({ f: N.G5, vol: 0.09, parts: INST.kalimba, len: 0.4 }); v.bell({ at: 0.06, f: N.D6, vol: 0.08, parts: INST.kalimba, len: 0.45 }); } },
        ],
      },
      {
        id: "unsign", name: "Pull up a sign", emoji: "↩️",
        note: "Plays when you take a sign back out.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's short falling beep", play: (v) => tone(v, 600, 0.06, "sine", 0.05, 420) },
          { id: "sign-pull", name: "Sign Pull", desc: "A little wooden tug back out", play: (v) => { v.bell({ f: N.C6, vol: 0.09, parts: INST.marimba, len: 0.3 }); v.bell({ at: 0.06, f: N.G5, vol: 0.09, parts: INST.marimba, len: 0.35 }); } },
          { id: "soft-pop-out", name: "Soft Pop-Out", desc: "A gentle 'pop' out of the soil", play: (v) => { v.noise({ f: 2200, dur: 0.03, vol: 0.06, q: 1, attack: 0.002 }); v.tone({ f: 950, to: 620, glide: 0.05, dur: 0.07, vol: 0.06, attack: 0.002 }); } },
        ],
      },
      {
        id: "lose", name: "Woke a mole (game over)", emoji: "🐹",
        note: "Plays when you dig up a mole and the board shakes.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two low falling notes (soft on phones)", play: (v) => { tone(v, 330, 0.25, "triangle", 0.08, 150); tone(v, 200, 0.3, "sine", 0.06, 120, 0.18); } },
          { id: "grumpy-mole", name: "Grumpy Mole", desc: "A sleepy, grumbly little 'hrmph'", play: (v) => {
            v.tone({ f: 640, to: 420, glide: 0.25, dur: 0.3, vol: 0.1, type: "triangle", lp: 1600, attack: 0.02, vib: [18, 20] });
            v.noise({ at: 0.05, f: 1200, dur: 0.2, vol: 0.04, q: 1, attack: 0.04 });
          } },
          { id: "oh-no", name: "Oh-No Bloop", desc: "A soft, cartoon 'oh no' that slides down", play: (v) => {
            v.tone({ f: N.G5, dur: 0.14, vol: 0.09, type: "triangle", lp: 1500, attack: 0.01 });
            v.tone({ at: 0.17, f: N.E5, to: N.B4, glide: 0.35, dur: 0.42, vol: 0.09, type: "triangle", lp: 1500, attack: 0.01, vib: [6, 5] });
          } },
          { id: "sleepy-huff", name: "Sleepy Huff", desc: "A tired huff and slow falling bells", play: (v) => {
            v.noise({ filter: "highpass", f: 2000, dur: 0.3, vol: 0.06, attack: 0.05 });
            [N.E6, N.C6, N.A5].forEach((f, i) => v.bell({ at: 0.15 + i * 0.16, f, vol: 0.06, parts: INST.kalimba, wet: 0.3 }));
          } },
        ],
      },
      {
        id: "win", name: "Patch cleared (win)", emoji: "🎉",
        note: "Plays once when every carrot is dug up.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's four quick rising beeps", play: (v) => [523, 659, 784, 1047].forEach((f, i) => tone(v, f, 0.18, "triangle", 0.07, 0, i * 0.11)) },
          { id: "garden-glock", name: "Garden Glockenspiel", desc: "A bright, sunny little bell tune", play: (v) => [[N.C6, 0], [N.E6, 0.1], [N.G6, 0.2], [N.C7, 0.32], [N.G6, 0.46], [N.C7, 0.56]].forEach(([f, at]) => v.bell({ at, f, vol: 0.06, parts: INST.glock, wet: 0.3 })) },
          { id: "kalimba-harvest", name: "Kalimba Harvest", desc: "A warm thumb-piano run and a happy chord", play: (v) => { [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => v.bell({ at: i * 0.08, f, vol: 0.12, parts: INST.kalimba, wet: 0.3 })); [N.E5, N.G5, N.C6].forEach((f) => v.bell({ at: 0.4, f, vol: 0.09, parts: INST.kalimba, wet: 0.35 })); } },
          { id: "bunny-hop", name: "Bunny Hop Tune", desc: "Bouncy wooden notes with a little 'boing'", play: (v) => {
            [N.G5, N.C6, N.E6, N.G6].forEach((f, i) => v.bell({ at: i * 0.12, f, vol: 0.13, parts: INST.marimba, wet: 0.2 }));
            v.tone({ at: 0.52, f: 600, to: 1300, glide: 0.15, dur: 0.22, vol: 0.06, vib: [14, 30] });
          } },
        ],
      },
      {
        id: "bunny", name: "Tap the bunny", emoji: "🐰",
        note: "Plays when you tap the bunny and it hops.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's quick rising beep", play: (v) => tone(v, 880, 0.08, "sine", 0.05, 1200) },
          { id: "boing-hop", name: "Boing Hop", desc: "A springy little hop", play: (v) => v.tone({ f: 600, to: 1300, glide: 0.12, dur: 0.16, vol: 0.07, vib: [16, 30] }) },
          { id: "nose-boop", name: "Nose Boop", desc: "A tiny bell 'boop' on the nose", play: (v) => v.bell({ f: N.A6, vol: 0.05, parts: INST.glock, len: 0.4, wet: 0.2 }) },
        ],
      },
      {
        id: "stretch", name: "Mole stretches (yawn)", emoji: "🥱",
        note: "After a win, tapping a sleeping mole plays one of four reactions. This is the yawn.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's slow falling beep", play: (v) => tone(v, 520, 0.45, "sine", 0.04, 300) },
          { id: "big-yawn", name: "Big Yawn", desc: "A wobbly little 'yaaawn'", play: (v) => v.tone({ f: 780, to: 520, glide: 0.45, dur: 0.55, vol: 0.07, type: "triangle", lp: 1600, attack: 0.12, vib: [5, 8] }) },
          { id: "sleepy-sigh", name: "Sleepy Sigh", desc: "A soft breathy sigh", play: (v) => {
            v.noise({ f: 1500, to: 900, dur: 0.5, vol: 0.06, q: 0.8, attack: 0.15 });
            v.tone({ at: 0.05, f: 700, to: 560, dur: 0.4, vol: 0.03, attack: 0.1 });
          } },
        ],
      },
      {
        id: "snore", name: "Mole snores", emoji: "💤",
        note: "Another reaction when you tap a sleeping mole after a win.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two low snores (very quiet on phones)", play: (v) => { tone(v, 150, 0.32, "triangle", 0.05, 115); tone(v, 150, 0.32, "triangle", 0.04, 115, 0.55); } },
          { id: "snore-whistle", name: "Snore and Whistle", desc: "A snuffly snore and a whistle out", play: (v) => {
            v.noise({ f: 900, dur: 0.3, vol: 0.08, q: 1.5, attack: 0.1 });
            v.tone({ at: 0.4, f: 1100, to: 1500, glide: 0.3, dur: 0.35, vol: 0.04, attack: 0.08 });
          } },
          { id: "tiny-snores", name: "Tiny Snores", desc: "Two cute, buzzy little 'zzz' snores", play: (v) => [0, 0.55].forEach((at, i) => {
            v.tone({ at, f: 520 - i * 30, to: 420, dur: 0.32, vol: 0.06, type: "triangle", lp: 1400, attack: 0.08, vib: [28, 25] });
          }) },
        ],
      },
      {
        id: "wiggle", name: "Mole wiggles (heart)", emoji: "💗",
        note: "Another reaction when you tap a sleeping mole after a win.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's two quick high beeps", play: (v) => { tone(v, 950, 0.05, "sine", 0.04); tone(v, 1150, 0.06, "sine", 0.04, 0, 0.07); } },
          { id: "happy-wiggle", name: "Happy Wiggle", desc: "Three bouncy thumb-piano notes", play: (v) => [N.E6, N.G6, N.E6].forEach((f, i) => v.bell({ at: i * 0.07, f, vol: 0.06, parts: INST.kalimba, len: 0.4 })) },
          { id: "heart-twinkle", name: "Heart Twinkle", desc: "A sweet little twinkle", play: (v) => [N.E6, N.G6, N.C7].forEach((f, i) => v.bell({ at: i * 0.06, f, vol: 0.04, parts: INST.glock, len: 0.5, wet: 0.35 })) },
        ],
      },
      {
        id: "peek", name: "Mole peeks out (rare 'hi!')", emoji: "👋",
        note: "The rare reaction (about 1 in 8 taps): the mole pops up and waves.",
        candidates: [
          { id: "now", now: true, name: "Now", desc: "Today's 'whoop' up, then a slide down", play: (v) => { tone(v, 420, 0.14, "sine", 0.05, 880); tone(v, 700, 0.12, "sine", 0.04, 330, 0.9); } },
          { id: "peekaboo", name: "Peekaboo", desc: "A cheeky 'pop!' up and a little 'hi-i'", play: (v) => {
            v.tone({ f: 500, to: 1200, glide: 0.06, dur: 0.1, vol: 0.08, attack: 0.002 });
            v.tone({ at: 0.25, f: N.E6, dur: 0.1, vol: 0.05, type: "triangle", lp: 2500, attack: 0.01 });
            v.tone({ at: 0.36, f: N.C6, dur: 0.16, vol: 0.05, type: "triangle", lp: 2500, attack: 0.01 });
          } },
          { id: "hello-bells", name: "Hello Bells", desc: "A little wave of friendly bells", play: (v) => [N.G5, N.C6, N.E6, N.C6].forEach((f, i) => v.bell({ at: i * 0.09, f, vol: 0.06, parts: INST.glock, len: 0.5, wet: 0.3 })) },
        ],
      },
    ],
  });
})();
