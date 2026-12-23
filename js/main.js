// Starts the game once the font is ready.
(function () {
  function startGame() {
    document.getElementById('loading').remove();
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: THEME.bg,
      antialias: true,
      disableContextMenu: true,
      input: { activePointers: 2 },
      scale: {
        mode: Phaser.Scale.NONE,
        width: Math.round(window.innerWidth * DPR),
        height: Math.round(window.innerHeight * DPR),
        zoom: 1 / DPR,
      },
      scene: [TitleScene, DaysScene, ShopScene, RushScene],
    });
    window.game = game;

    // Re-fit the current screen when the window changes size or the phone rotates.
    let timer = null;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const w = Math.round(window.innerWidth * DPR), h = Math.round(window.innerHeight * DPR);
        game.scale.resize(w, h);
        game.canvas.style.width = window.innerWidth + 'px';
        game.canvas.style.height = window.innerHeight + 'px';
        game.scene.getScenes(true).forEach(s => {
          // The kitchen keeps its layout (so a pizza in progress isn't lost) and just re-fits;
          // the menu screens are rebuilt for the new shape.
          if (s.onResize) s.onResize();
          else s.scene.restart(s.restartData ? s.restartData() : undefined);
        });
      }, 150);
    });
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
