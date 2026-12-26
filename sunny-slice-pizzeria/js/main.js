// Starts the game once the font is ready.
(function () {
  // The screen's real size, from the page's own layout. On an iPhone (the installed app, and the App Store app)
  // innerWidth and innerHeight can keep the OLD way round after the phone turns, even after a refresh, while the page
  // itself is laid out right: sizing the kitchen by them left it off-centre or cut off (Jaime, 2026-12-25; the racer's fix).
  function measure() {
    const r = document.getElementById('game').getBoundingClientRect(), de = document.documentElement;
    let w = r.width, h = r.height;
    if (!(w > 0 && h > 0)) { w = de.clientWidth || window.innerWidth; h = de.clientHeight || window.innerHeight; }
    return [Math.round(w), Math.round(h)];
  }
  function startGame() {
    document.getElementById('loading').remove();
    const [w0, h0] = measure();
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: THEME.bg,
      antialias: true,
      disableContextMenu: true,
      input: { activePointers: 2 },
      scale: {
        mode: Phaser.Scale.NONE,
        width: Math.round(w0 * DPR),
        height: Math.round(h0 * DPR),
        zoom: 1 / DPR,
      },
      scene: [TitleScene, ShopScene, RushScene],
    });
    window.game = game;

    // Re-fit the current screen when the window changes size or the phone rotates. After a turn the size can settle
    // late (and on iOS the first resize can still carry the old size), so it measures now and twice more.
    let cw = w0, ch = h0, timer = null, later = [];
    function refit() {
      const [w, h] = measure();
      if (w === cw && h === ch) return;
      cw = w; ch = h;
      game.scale.resize(Math.round(w * DPR), Math.round(h * DPR));
      game.canvas.style.width = w + 'px';
      game.canvas.style.height = h + 'px';
      game.scene.getScenes(true).forEach(s => {
        // The kitchen keeps its layout (so a pizza in progress isn't lost) and just re-fits;
        // the menu screens are rebuilt for the new shape.
        if (s.onResize) s.onResize();
        else s.scene.restart(s.restartData ? s.restartData() : undefined);
      });
    }
    function refitSoon() {
      clearTimeout(timer); timer = setTimeout(refit, 150);
      later.forEach(clearTimeout); later = [400, 1200].map(ms => setTimeout(refit, ms));
    }
    window.addEventListener('resize', refitSoon);
    window.addEventListener('orientationchange', refitSoon);
    window.addEventListener('pageshow', refitSoon);
    if (window.visualViewport) visualViewport.addEventListener('resize', refitSoon);
    if (screen.orientation && screen.orientation.addEventListener) screen.orientation.addEventListener('change', refitSoon);
    refitSoon();   // the phone may have turned while the oven was warming up
    document.addEventListener('pointerdown', () => { Sfx.wake(); Music.start(); }, { once: true });
  }

  const fontReady = document.fonts
    ? Promise.race([
        Promise.all([document.fonts.load('400 20px "Fredoka"'), document.fonts.load('600 20px "Fredoka"')]),
        new Promise(r => setTimeout(r, 2500)),
      ])
    : Promise.resolve();
  // The cast's drawings come first (Lion and his customers), then the font, then the game.
  const go = () => { CUSTOMERS.length = 0; PIZZA_CAST.customers.forEach(c => CUSTOMERS.push(c)); startGame(); };
  Promise.all([fontReady.catch(() => {}), PIZZA_CAST.ready]).then(go, go);
})();
