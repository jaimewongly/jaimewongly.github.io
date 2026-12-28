// Soft little sounds made with the Web Audio API (no sound files).
// Follows the shared loudness standard (volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter for the peaks.
window.SND = (() => {
  "use strict";
  let ctx = null, master = null, on = true;
  const VOLUME = 0.0245;
  // the win sound ("Order Up!", js/winsound.js) plays into the master gain; WIN_GAIN matches its loudness
  const WIN_GAIN = 4.87;   // peak -11.6 dBFS, like the old win (-11.6); a cake place peaks -10.7
  let winH = null;
  function hush() { if (winH) { winH.stop(); winH = null; } }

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

  // one soft note: a sine with a quick rise and a gentle fall
  function note(freq, at = 0, len = 0.22, vol = 1, type = "sine") {
    const c = ensure(); if (!c) return;
    const t = c.currentTime + at, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len + 0.02);
  }

  // a soft breath of air: filtered noise that swells and fades (the gust that blows the win candle out)
  function breath(len = 0.3, vol = 0.3) {
    const c = ensure(); if (!c) return;
    const t = c.currentTime, n = Math.floor(c.sampleRate * len), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = buf; f.type = "bandpass"; f.Q.value = 0.7;
    f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(2200, t + len);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + len * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + len + 0.02);
  }

  // Haptics (iPhone app only; on the website window.cozyHaptic is missing and nothing happens).
  // A buzz fires when its note starts (notes start at currentTime + at). Buzzes follow their own
  // switch, not the sound switch, so they come before any "sound off" check.
  const OFFSET = 0;
  function buzz(kind, at = 0) {
    if (!window.cozyHaptic) return;
    const ms = Math.round((OFFSET + at) * 1000);
    if (ms <= 0) window.cozyHaptic(kind); else setTimeout(() => window.cozyHaptic(kind), ms);
  }

  // cake heights climb a soft major scale
  const SCALE = [0, 392, 440, 494, 523, 587, 659, 740];
  return {
    set(v) { on = !!v; if (!on) hush(); if (!on && ctx) ctx.suspend().catch(() => {}); if (on && ctx) ctx.resume().catch(() => {}); },
    unlock() { ensure(); },
    hush,   // a skipped win stops its tune
    // the win show (js/candle.js): the big cake lands with a squash, a soft, low "pomf"; then a little gust
    // blows its candle out. No buzz of their own (the show sends those).
    pomf() { note(150, 0, 0.16, 0.6); note(98, 0.01, 0.2, 0.3, "triangle"); },
    whoof() { breath(0.3, 1.54); },
    place(h) { buzz("light"); note(SCALE[h] || 523, 0, 0.2, 0.9, "triangle"); note((SCALE[h] || 523) * 2, 0.01, 0.12, 0.25); },
    pencil() { note(880, 0, 0.08, 0.35); },
    erase() { note(330, 0, 0.12, 0.5, "triangle"); },
    tick() { note(660, 0, 0.06, 0.521); },
    boop() { note(262, 0, 0.18, 0.945, "triangle"); note(247, 0.09, 0.2, 0.773, "triangle"); },
    happy() { buzz("light", 0.05); note(784, 0, 0.16, 0.5); note(988, 0.08, 0.2, 0.45); },
    // "Order Up!" (js/winsound.js, starts 10 ms in): the first ding, the marimba run, the brass ta-daaa, the last ding
    win() { [["medium", 0.05], ["light", 0.41], ["medium", 1.10], ["light", 1.96]].forEach(([k, at]) => buzz(k, at));
      const c = ensure(); if (!c) return; hush(); winH = WinSound.play(c, master, WIN_GAIN); },
    hush, buzz
  };
})();
