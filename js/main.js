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
    let timer = null, again = null;
    const relayout = () => game.scene.getScenes(true).forEach(s => s.scene.restart(s.restartData ? s.restartData() : undefined));
    window.addEventListener('resize', () => {
      clearTimeout(timer); clearTimeout(again);
      // a turned phone can report its notch on the old side for a moment: look once more when it has settled
      again = setTimeout(() => {
        const a = safeArea();
        if (game.scene.getScenes(true).some(s => s.sa && (s.sa.t !== a.t || s.sa.b !== a.b || s.sa.l !== a.l || s.sa.r !== a.r))) relayout();
      }, 700);
      timer = setTimeout(() => {
        const w = Math.round(window.innerWidth * DPR), h = Math.round(window.innerHeight * DPR);
        game.scale.resize(w, h);
        game.canvas.style.width = window.innerWidth + 'px';
        game.canvas.style.height = window.innerHeight + 'px';
        relayout();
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
