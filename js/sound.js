// Tiny synth sounds made with Web Audio, so there are no sound files.
// Kept soft and low for long sessions: a wooden-button "tok" for numbers, a quieter
// pencil tap for notes, a felt brush for erasing, and a warm chime only when a cage is done.
// Every tap gets a little random pitch, so repeating it never grates.
window.Sound = (function () {
  let ctx = null, master = null, noiseBuf = null;
  let on = localStorage.getItem("bento.sound") !== "off"; // remembered between visits

  // master volume, tuned to the shared loudness target (see the note above)
  const VOLUME = 0.4766;
  // The loudness standard shared by all the games (hub notes: volume-standard.md): one master
  // volume, a gentle compressor so fanfares never get harsh, then a safety limiter for the peaks.
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }

  function ac() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      // one gentle low-pass over everything takes the edge off
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass"; lp.frequency.value = 3200;
      master = ctx.createGain(); master.gain.value = VOLUME;
      master.connect(lp); outChain(ctx, lp);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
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
  const stuckAudio = (c) => !!c && (audioStale || c.state !== "running") && performance.now() - (c.__born || 0) > 1000;
  function unlockBlip(c) {
    c.__born = performance.now(); audioStale = false;
    const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
    s.buffer = b; s.connect(c.destination); s.start(0);
  }
  function revive() {
    if (!on) return;
    if (ctx && !stuckAudio(ctx)) { audioStale = false; return; }
    if (ctx) { try { ctx.close().catch(() => {}); } catch (e) { /* ignore */ } }
    ctx = null; master = null; noiseBuf = null;
    const c = ac(); if (c) unlockBlip(c);
  }
  ["touchend", "click", "keydown"].forEach((ev) => document.addEventListener(ev, revive, { capture: true, passive: true }));
  const jitter = (amt) => 1 + (Math.random() * 2 - 1) * amt;

  function env(g, t, vol, attack, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  // a soft sine with an optional downward pitch drop (the "body" of a tap)
  function tone(freq, start, dur, vol, drop = 1, attack = 0.004) {
    const c = ac();
    const o = c.createOscillator(), g = c.createGain();
    const t = c.currentTime + start;
    o.type = "sine";
    o.frequency.setValueAtTime(freq, t);
    if (drop !== 1) o.frequency.exponentialRampToValueAtTime(freq * drop, t + dur);
    env(g, t, vol, attack, dur);
    o.connect(g).connect(master);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // a puff of filtered noise (the "texture": wood, felt, pencil)
  function hush(start, dur, vol, type, freq, q = 0.8) {
    const c = ac();
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    const t = c.currentTime + start;
    s.buffer = noiseBuf;
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    env(g, t, vol, 0.002, dur);
    s.connect(f).connect(g).connect(master);
    s.start(t, Math.random() * 0.1); s.stop(t + dur + 0.05);
  }

  // a warm bell-ish note: sine plus a quiet octave, slow soft attack
  function chime(freq, start, dur, vol) {
    tone(freq, start, dur, vol, 1, 0.02);
    tone(freq * 2, start, dur * 0.6, vol * 0.18, 1, 0.02);
  }

  function play(name) {
    if (!on) return;
    try {
      if (name === "place") {
        // wooden button: low thump + a tiny click of grain
        const j = jitter(0.06);
        tone(210 * j, 0, 0.07, 0.11, 0.7);
        hush(0, 0.025, 0.035, "bandpass", 1400 * j, 1.2);
      }
      else if (name === "note") {
        // pencil tap: barely there
        hush(0, 0.018, 0.022, "bandpass", 2300 * jitter(0.08), 1.5);
        tone(420 * jitter(0.06), 0, 0.03, 0.025, 0.8);
      }
      else if (name === "erase") hush(0, 0.09, 0.03, "lowpass", 700 * jitter(0.1));
      else if (name === "bad") tone(150 * jitter(0.04), 0, 0.12, 0.07, 0.85); // a soft low "hm", not a buzzer
      else if (name === "cage") { chime(523, 0, 0.55, 0.06); chime(784, 0.09, 0.7, 0.05); }
      else if (name === "stitch") {
        // little soft plucks as the patches stitch together
        [392, 440, 494, 523, 587, 659, 698, 784].forEach((f, i) => tone(f, i * 0.15, 0.16, 0.035, 0.98, 0.008));
      }
      else if (name === "win") {
        // trimmed to stay within ~11 dB of the taps (loudness standard)
        [523, 659, 784, 1047].forEach((f, i) => chime(f, i * 0.16, 1.1, 0.048));
        chime(784, 0.75, 1.4, 0.035); chime(1047, 0.75, 1.4, 0.028);
      }
    } catch (e) { /* audio not available */ }
  }

  return {
    play,
    get on() { return on; },
    toggle() { on = !on; localStorage.setItem("bento.sound", on ? "on" : "off"); if (on) play("place"); return on; },
  };
})();
