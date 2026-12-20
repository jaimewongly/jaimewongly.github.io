// Sock Drawer sounds: made on the fly with Web Audio, no files.
// Loudness follows the shared standard (hub notes: volume-standard.md): one master volume, a gentle
// compressor, then a safety limiter.
window.SD_AUDIO = (function () {
  let on = true, actx = null, audioStale = false, madeAt = 0;
  function outChain(c, input) {
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -30; comp.knee.value = 12; comp.ratio.value = 4;
    comp.attack.value = 0.003; comp.release.value = 0.2;
    const lim = c.createDynamicsCompressor();
    lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20;
    lim.attack.value = 0.001; lim.release.value = 0.1;
    input.connect(comp).connect(lim).connect(c.destination);
  }
  // master volume, tuned with the Sound Lab's volume check to the shared target
  const VOLUME = 0.174;
  // Phones pause audio when you leave the page, and iPhones sometimes leave it "running" but
  // silent. Browsers only let audio (re)start inside a real tap or key press (not a drag), so after
  // the page comes back, the next tap builds a fresh audio context and plays a silent blip.
  function makeAudio() {
    if (actx) { try { actx.close(); } catch (e) { /* ignore */ } }
    actx = new (window.AudioContext || window.webkitAudioContext)();
    actx.__out = actx.createGain(); actx.__out.gain.value = VOLUME; outChain(actx, actx.__out);
    const b = actx.createBuffer(1, 1, 22050), src = actx.createBufferSource();
    src.buffer = b; src.connect(actx.destination); src.start(0);
    audioStale = false; madeAt = Date.now();
  }
  function wakeAudio(fromGesture) {
    const fresh = actx && Date.now() - madeAt < 1000; // one tap fires several events: build once
    if (!actx || (fromGesture && !fresh && (audioStale || actx.state !== "running"))) makeAudio();
    if (actx.state !== "running") actx.resume().catch(() => {});
  }
  document.addEventListener("visibilitychange", () => { audioStale = true; });
  window.addEventListener("pageshow", () => { audioStale = true; });
  const unlock = () => { if (on) { try { wakeAudio(true); } catch (e) { /* ignore */ } } };
  ["touchend", "pointerup", "click", "keydown"].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));

  // a drag can't restart sound on a phone, so if a drag finds it asleep, say how to wake it
  let hinted = false, toastFn = null;
  function hintTap() {
    if (hinted || !toastFn) return;
    hinted = true; toastFn("🔊 Tap anywhere to bring the sound back");
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden) hinted = false; });

  function play(kind, opt = {}) {
    if (!on) return;
    if (actx && (audioStale || actx.state !== "running") && opt.drag) hintTap();
    try {
      wakeAudio(false);
      const t = actx.currentTime + 0.005, out = actx.__out;
      const tone = (f, start, dur, type, vol, f2) => {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = type || "sine"; o.frequency.setValueAtTime(f, t + start);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + start + dur);
        g.gain.setValueAtTime(0.0001, t + start);
        g.gain.exponentialRampToValueAtTime(vol, t + start + 0.01);
        g.gain.exponentialRampToValueAtTime(0.0001, t + start + dur);
        o.connect(g).connect(out); o.start(t + start); o.stop(t + start + dur + 0.03);
      };
      const tick = (start, vol, freq) => { // a short filtered noise click, like a wooden peg
        const len = Math.floor(actx.sampleRate * 0.03), b = actx.createBuffer(1, len, actx.sampleRate), d = b.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
        const s = actx.createBufferSource(), f = actx.createBiquadFilter(), g = actx.createGain();
        s.buffer = b; f.type = "bandpass"; f.frequency.value = freq || 2400; f.Q.value = 2.5; g.gain.value = vol;
        s.connect(f).connect(g).connect(out); s.start(t + start);
      };
      const step = opt.step || 0;
      if (kind === "sock") tone(392 * Math.pow(2, (step % 5) / 12), 0, 0.14, "triangle", 0.2 * (1 - (step % 5) * 0.05), 520 * Math.pow(2, (step % 5) / 12));
      else if (kind === "dot") tone(880, 0, 0.05, "sine", 0.07);
      else if (kind === "clear") tone(330, 0, 0.08, "sine", 0.07, 250);
      else if (kind === "pair") { tick(0, 0.9); tone(659, 0.02, 0.12, "triangle", 0.14); tone(988, 0.08, 0.16, "triangle", 0.12); }
      else if (kind === "drawer") { tone(784, 0, 0.18, "sine", 0.1); tone(1175, 0.07, 0.22, "sine", 0.08); }
      else if (kind === "oops") { tone(262, 0, 0.16, "triangle", 0.12, 233); tone(247, 0.13, 0.2, "triangle", 0.1, 208); }
      else if (kind === "hint") [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.16, "sine", 0.09));
      else if (kind === "undo") tone(440, 0, 0.08, "triangle", 0.08, 360);
      else if (kind === "clip") { tick(0, 0.8, 2000 + (step % 6) * 160); tone(587 * Math.pow(2, (step % 8) / 12), 0.01, 0.12, "triangle", 0.1); }
      else if (kind === "win") [523, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, i * 0.1, 0.32, "triangle", 0.15); tone(f / 2, i * 0.1, 0.32, "sine", 0.06); });
      else if (kind === "tap") tone(600, 0, 0.05, "sine", 0.06);
    } catch (e) { /* no sound, no problem */ }
  }
  return { play, setOn: (v) => { on = v; }, isOn: () => on, setToast: (f) => { toastFn = f; } };
})();
