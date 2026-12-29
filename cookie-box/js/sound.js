// Soft little sounds made with the Web Audio API (no sound files).
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true;
  const VOLUME = 0.0292;

  function ensure() {
    if (!on) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 4800;
      master = ctx.createGain(); master.gain.value = VOLUME;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.2;
      const lim = ctx.createDynamicsCompressor();
      lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = 0.001; lim.release.value = 0.1;
      master.connect(lp); lp.connect(comp).connect(lim).connect(ctx.destination);
    }
    if (ctx.state === "suspended") ctx.resume().catch(() => {});
    return ctx;
  }

  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but silent.
  // Audio may only (re)start inside a real tap or key press (touchend, click, keydown; pointerdown
  // and swipes don't count), so once the page has been hidden or reshown, the next real tap builds a
  // fresh audio context (with its master volume and the rest) and plays a silent blip to unlock it.
  // A context made in the last second is only resumed, so touchend + click don't build two.
  let audioStale = false;
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const stuckAudio = (c) => !!c && (audioStale || c.__houseStuck || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null;
    const c = ensure(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));

  // one soft note: a quick rise and a gentle fall
  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine", slide = 0) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }
  // a soft papery puff (filtered noise), for the lid and the doily
  function puff(at = 0, len = 0.12, vol = 0.5, freq = 1400) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, n = Math.floor(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = c.createBufferSource(), bp = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = 0.9;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    src.connect(bp).connect(g).connect(master); src.start(t);
  }

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (notes start at currentTime + at, so the lead-in is 0).
  // Buzzes follow their own switch, not the sound switch, so they sit before any early return.
  const OFFSET = 0;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  const WIN_GAIN = 2.79;
  let winH = null;
  const hush = () => { if (winH) { winH.stop(); winH = null; } };

  return {
    set(v) { on = !!v; if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) ctx.resume().catch(() => {}); },
    unlock() { ensure(); },
    tap() { note(660, 0, 0.06, 0.23); },   // the soft tap on a button that makes no sound of its own (HOUSE_KIT.tapSound)
    buzz,
    lift() { buzz("select"); note(587, 0, 0.09, 0.644, "sine", 1.25); },
    // a soft cookie thump as it lands on the doily: a low round knock and a little papery pat
    place() { buzz("light"); note(150, 0, 0.13, 0.85, "sine", 0.6); puff(0, 0.06, 0.45, 380); note(300, 0.005, 0.06, 0.18, "triangle", 0.7); },
    // the win show: the box's lid settles on (a soft, low tin "tup" with a tiny ring), then the bow pops on (a little pop).
    // No buzz of their own: the game sends those.
    lid(at = 0) { note(170, at, 0.14, 0.8, "sine", 0.6); puff(at, 0.07, 0.4, 420); note(1320, at + 0.005, 0.12, 0.07, "sine"); },
    bow(at = 0) { note(560, at, 0.09, 0.3, "sine", 1.5); puff(at, 0.03, 0.12, 2400); },
    // one bite: a crunchy crackle and a soft jaw thump
    chomp() { buzz("light"); puff(0, 0.05, 0.55, 2600); puff(0.04, 0.05, 0.4, 1900); puff(0.085, 0.04, 0.3, 2900); note(120, 0, 0.1, 0.55, "sine", 0.7); },
    yum() { note(523, 0, 0.14, 0.45, "triangle"); note(659, 0.1, 0.14, 0.45, "triangle"); note(880, 0.2, 0.24, 0.4, "triangle", 1.04); },
    call() { note(784, 0, 0.12, 0.4); note(988, 0.09, 0.18, 0.38); },
    swap() { buzz("light"); note(494, 0, 0.12, 0.55, "triangle"); note(659, 0.07, 0.14, 0.5, "triangle"); },
    back() { note(440, 0, 0.14, 0.45, "triangle", 0.8); },
    tick() { buzz("light", 0.05); note(784, 0, 0.14, 0.45); note(1175, 0.06, 0.18, 0.35); },
    boop() { note(262, 0, 0.18, 0.792, "triangle"); note(247, 0.09, 0.2, 0.634, "triangle"); },
    hint() { note(659, 0, 0.12, 0.4); note(880, 0.08, 0.16, 0.35); },
    bow() { [659, 784, 988, 1319].forEach((f, i) => note(f, i * 0.05, 0.16, 0.35)); },
    // an order is packed: "Ribbon Waltz", Jaime's Sound Lab pick (js/winsound.js; it stands for the old win run,
    // lid puff and bow sparkle together), played into master so the sound switch and volume apply
    // the box is packed: medium on the first note, then the waltz's ribbon swish (1.02 s) and its last chord
    // (2.04 s); 100 ms late at first, past the last cookie's own tap (0 ms) and its card tick (50 ms). The lid
    // and the bow buzz from the game (win() in js/game.js), in time with the box.
    win() { [["medium", 0.1], ["light", 1.02], ["medium", 2.04]].forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c) return; hush(); winH = WinSound.play(c, master, WIN_GAIN); },
    // stops the win sound (a new box starts)
    hush,
  };
})();
