// A stand-in AudioContext: really an OfflineAudioContext whose clock the harness moves by hand,
// so every event lands in its own time slot of one long silent render.
(function () {
  const SR = 48000, SECONDS = 260;
  window.__vt = 0; window.__acs = [];
  class FakeAC extends OfflineAudioContext {
    constructor() { super(2, SR * SECONDS, SR); window.__acs.push(this); }
    get currentTime() { return window.__vt; }
    get state() { return "running"; }
    resume() { return Promise.resolve(); }
    suspend() { return Promise.resolve(); }
    close() { return Promise.resolve(); }
  }
  window.AudioContext = window.webkitAudioContext = FakeAC;
})();
