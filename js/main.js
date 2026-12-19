// Starts the game once the font is ready.
(function () {
  function startGame() {
    document.getElementById('loading').remove();
    const game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game',
      backgroundColor: THEME.bg,
      pixelArt: true,
      disableContextMenu: true,
      scale: {
        mode: Phaser.Scale.NONE,
        width: Math.round(window.innerWidth * DPR),
        height: Math.round(window.innerHeight * DPR),
        zoom: 1 / DPR,
      },
      scene: [TitleScene, RoomScene, EndingScene],
    });
    window.game = game;

    // Re-lay out the current screen when the window changes size or the phone rotates.
    let timer = null;
    window.addEventListener('resize', () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        const w = Math.round(window.innerWidth * DPR), h = Math.round(window.innerHeight * DPR);
        game.scale.resize(w, h);
        game.canvas.style.width = window.innerWidth + 'px';
        game.canvas.style.height = window.innerHeight + 'px';
        game.scene.getScenes(true).forEach(s => s.scene.restart(s.restartData ? s.restartData() : undefined));
      }, 120);
    });
  }

  const fontReady = document.fonts
    ? Promise.race([
        Promise.all([document.fonts.load('400 20px "Fredoka"'), document.fonts.load('600 20px "Fredoka"')]),
        new Promise(r => setTimeout(r, 2500)),
      ])
    : Promise.resolve();
  fontReady.then(startGame, startGame);
})();
