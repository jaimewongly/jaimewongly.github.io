// Tiny synth sounds made with Web Audio, so there are no sound files.
window.Sound = (function () {
  let ctx = null;
  let on = localStorage.getItem("bento.sound") !== "off";

  function ac() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, start, dur, type = "sine", vol = 0.16) {
    const c = ac();
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.value = freq;
    const t = c.currentTime + start;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  function play(name) {
    if (!on) return;
    try {
      if (name === "place") tone(660, 0, 0.12, "triangle", 0.12);
      else if (name === "note") tone(990, 0, 0.06, "sine", 0.06);
      else if (name === "erase") tone(300, 0, 0.1, "triangle", 0.1);
      else if (name === "bad") { tone(220, 0, 0.16, "square", 0.05); tone(208, 0.08, 0.16, "square", 0.05); }
      else if (name === "cage") { tone(784, 0, 0.12, "triangle"); tone(1047, 0.08, 0.18, "triangle"); }
      else if (name === "stitch") {
        // little plucks as the patches stitch together
        [392, 440, 494, 523, 587, 659, 698, 784, 880, 988].forEach((f, i) => tone(f, i * 0.13, 0.09, "triangle", 0.07));
      }
      else if (name === "win") {
        [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.11, 0.25, "triangle", 0.14));
      }
    } catch (e) { /* audio not available */ }
  }

  return {
    play,
    get on() { return on; },
    toggle() { on = !on; localStorage.setItem("bento.sound", on ? "on" : "off"); if (on) play("place"); return on; },
  };
})();
