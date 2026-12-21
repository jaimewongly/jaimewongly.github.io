// The puzzle screen: clues, the grid, tools, and the big reveal.

// Square states.
const EMPTY = 0, FILLED = 1, MARKED = 2, WRONG = 3;

// Undo history and chosen tool survive a screen resize.
const UNDO = {};
const TOOL = { current: 'fill' };

class PlayScene extends Phaser.Scene {
  constructor() { super('Play'); }

  init(data) {
    this.index = data.index || 0;
    this.p = PUZZLES[this.index];
    this.showSolved = !!data.showSolved;
  }

  restartData() {
    this.endStroke();
    return { index: this.index, showSolved: this.solvedNow || this.showSolved };
  }

  create() {
    if (window.HOUSE_KIT) HOUSE_KIT.showCorner(false);   // the arcade button shows on the title screen only
    setupCamera(this);
    const p = this.p;
    this.R = p.rows.length;
    this.C = p.rows[0].length;
    this.sol = p.rows.map(row => [...row].map(ch => ch !== '.'));
    this.rowClues = this.sol.map(clueOf);
    this.colClues = [...Array(this.C)].map((_, c) => clueOf(this.sol.map(row => row[c])));
    this.need = this.sol.flat().filter(Boolean).length;

    const saved = Store.loadBoard(p.id);
    if (saved && saved.cells && saved.cells.length === this.R) {
      this.cells = saved.cells;
      this.mistakes = saved.mistakes || 0;
    } else {
      this.cells = [...Array(this.R)].map(() => Array(this.C).fill(EMPTY));
      this.mistakes = 0;
    }
    this.undo = UNDO[p.id] || (UNDO[p.id] = []);
    this.tool = TOOL.current;
    this.stroke = null;
    this.hover = null;
    this.locked = false;
    this.solvedNow = false;
    this.fillCount = 0;

    drawBackground(this);
    this.buildHeader();

    if (this.showSolved && Store.isSolved(p.id)) {
      this.locked = true;
      this.buildSolvedView(null);
      return;
    }

    this.layoutBoard();
    this.buildBoard();
    this.buildFooter();
    this.setupInput();
    this.refreshClues(false);
    this.drawBoard();
  }

  // ---------- Layout ----------

  layoutBoard() {
    const { w, h } = viewSize(this);
    this.W = w; this.H = h;
    this.headerH = 62;
    this.footerH = 86;
    const pad = 12;
    const showTip = this.index < 2;
    this.tipH = showTip ? 40 : 0;
    const availW = w - pad * 2;
    const availH = h - this.headerH - this.footerH - this.tipH - pad * 2;

    const k = 0.56; // clue font size compared to a square
    const maxRowChars = Math.max(...this.rowClues.map(c => c.join('  ').length));
    const maxColNums = Math.max(...this.colClues.map(c => c.length));
    const rw = maxRowChars * 0.6 * k + 0.7;
    const ch = maxColNums * 1.12 * k + 0.5;
    let cell = Math.min(availW / (this.C + rw), availH / (this.R + ch), this.C <= 5 ? 72 : 52);
    cell = Math.max(10, Math.floor(cell));
    this.cell = cell;
    this.fontSize = Math.max(9, Math.min(cell * k, 26));
    this.rowClueW = rw * cell;
    this.colClueH = ch * cell;
    const totalW = this.rowClueW + this.C * cell;
    const totalH = this.colClueH + this.R * cell;
    this.gx = Math.round((w - totalW) / 2 + this.rowClueW);
    this.gy = Math.round(this.headerH + pad + (availH - totalH) / 2 + this.colClueH);
  }

  // ---------- Header & footer ----------

  buildHeader() {
    const { w } = viewSize(this);
    const back = addButton(this, 58, 32, 92, 38, '‹ Puzzles', {
      size: 15, onClick: () => { this.endStroke(); this.scene.start('Select'); },
    });
    this.backBtn = back;
    const solved = Store.isSolved(this.p.id);
    const { cols, rows } = puzzleSize(this.p);
    this.titleText = addText(this, w / 2, 24, solved ? this.p.name : `Puzzle ${this.index + 1}`,
      Math.min(22, w * 0.05), THEME.ink, { knock: true, fontStyle: '600' }).setOrigin(0.5);
    this.subText = addText(this, w / 2, 46, `${cols} × ${rows}`, 13, THEME.inkSoft, { knock: true }).setOrigin(0.5);
    this.oopsText = addText(this, w - 16, 32, '', 15, THEME.inkSoft, { knock: true, fontStyle: '600' }).setOrigin(1, 0.5);
    this.updateOops();
  }

  updateOops() {
    if (this.showSolved && Store.isSolved(this.p.id)) { this.oopsText.setText(''); return; }
    this.oopsText.setText(this.mistakes ? `Oops × ${this.mistakes}` : 'No oops yet');
    this.oopsText.setColor(this.mistakes ? THEME.wrong : THEME.inkSoft);
  }

  buildFooter() {
    const { w, h } = viewSize(this);
    const y = h - this.footerH / 2 - 4;
    const small = w < 420;
    const tw = small ? 76 : 96, bh = 46;
    const ux = small ? 64 : 84, rxw = small ? 74 : 92;
    const gap = small ? 8 : 12;
    const total = tw * 2 + ux + rxw + gap * 3;
    let x = w / 2 - total / 2;

    this.fillBtn = addButton(this, x + tw / 2, y, tw, bh, '■ Fill', { size: 16, onClick: () => this.setTool('fill') });
    x += tw + gap;
    this.markBtn = addButton(this, x + tw / 2, y, tw, bh, '✕ Mark', { size: 16, onClick: () => this.setTool('mark') });
    x += tw + gap;
    this.undoBtn = addButton(this, x + ux / 2, y, ux, bh, 'Undo', { size: 15, onClick: () => this.doUndo() });
    x += ux + gap;
    let armed = false;
    const restart = addButton(this, x + rxw / 2, y, rxw, bh, 'Restart', {
      size: 15,
      onClick: () => {
        if (!armed) {
          armed = true;
          restart.label.setText('Sure?').setColor(THEME.wrong);
          this.time.delayedCall(2200, () => { armed = false; if (restart.active) restart.label.setText('Restart').setColor(THEME.ink); });
        } else {
          this.restartPuzzle();
        }
      },
    });
    this.footerObjs = [this.fillBtn, this.markBtn, this.undoBtn, restart];
    this.setTool(this.tool, true);

    if (this.tipH) {
      const tip = this.index === 0
        ? 'Numbers show how many squares in a row are filled. Gaps go between groups!'
        : 'Tip: drag to fill many squares. Right-click (or the ✕ button) marks a square as empty.';
      this.tip = addText(this, w / 2, h - this.footerH - this.tipH / 2 - 2, tip, 13, THEME.inkSoft, {
        align: 'center', knock: true, wordWrap: { width: Math.min(w - 32, 520) },
      }).setOrigin(0.5);
      this.footerObjs.push(this.tip);
    }
  }

  setTool(tool, quiet) {
    this.tool = tool;
    TOOL.current = tool;
    const on = (b) => b.draw(THEME.ink, THEME.ink, '#ffffff');
    const off = (b) => b.draw(THEME.card, THEME.cardEdge, THEME.ink);
    if (tool === 'fill') { on(this.fillBtn); off(this.markBtn); } else { on(this.markBtn); off(this.fillBtn); }
    if (!quiet) this.tweens.add({ targets: tool === 'fill' ? this.fillBtn : this.markBtn, scale: { from: 1.12, to: 1 }, duration: 160 });
  }

  // ---------- Board ----------

  buildBoard() {
    const { cell, gx, gy, R, C } = this;
    this.gCard = this.add.graphics();
    const m = 8;
    const x0 = gx - this.rowClueW - m, y0 = gy - this.colClueH - m;
    const bw = this.rowClueW + C * cell + m * 2, bh = this.colClueH + R * cell + m * 2;
    this.gCard.fillStyle(0x000000, 0.07).fillRoundedRect(x0, y0 + 6, bw, bh, 18);
    this.gCard.fillStyle(hex(THEME.card)).fillRoundedRect(x0, y0, bw, bh, 18);
    this.gCard.lineStyle(2, hex(THEME.cardEdge)).strokeRoundedRect(x0, y0, bw, bh, 18);

    this.gBands = this.add.graphics();
    this.gCells = this.add.graphics();
    this.gLines = this.add.graphics();
    this.drawLines();

    this.rowTexts = this.rowClues.map((clue, r) =>
      addText(this, gx - 7, gy + r * cell + cell / 2 + 1, clue.join('  '), this.fontSize, THEME.ink, { fontStyle: '600' })
        .setOrigin(1, 0.5));
    this.colTexts = this.colClues.map((clue, c) =>
      addText(this, gx + c * cell + cell / 2, gy - 5, clue.join('\n'), this.fontSize, THEME.ink, {
        fontStyle: '600', align: 'center', lineSpacing: -this.fontSize * 0.12,
      }).setOrigin(0.5, 1));
    this.rowDone = this.rowClues.map(() => false);
    this.colDone = this.colClues.map(() => false);
  }

  drawLines() {
    const { cell, gx, gy, R, C } = this;
    const g = this.gLines;
    g.clear();
    g.lineStyle(1, hex(THEME.grid), 1);
    for (let c = 1; c < C; c++) if (c % 5) g.lineBetween(gx + c * cell, gy, gx + c * cell, gy + R * cell);
    for (let r = 1; r < R; r++) if (r % 5) g.lineBetween(gx, gy + r * cell, gx + C * cell, gy + r * cell);
    g.lineStyle(2, hex(THEME.grid5), 1);
    for (let c = 5; c < C; c += 5) g.lineBetween(gx + c * cell, gy, gx + c * cell, gy + R * cell);
    for (let r = 5; r < R; r += 5) g.lineBetween(gx, gy + r * cell, gx + C * cell, gy + r * cell);
    g.lineStyle(2.5, hex(THEME.ink), 1).strokeRect(gx, gy, C * cell, R * cell);
  }

  drawBoard() {
    const { cell, gx, gy, R, C } = this;
    const b = this.gBands;
    b.clear();
    // Board paper and soft stripes behind the clues so they're easy to follow.
    b.fillStyle(hex(THEME.board)).fillRect(gx, gy, C * cell, R * cell);
    for (let r = 0; r < R; r++) if (r % 2) b.fillStyle(hex(THEME.band)).fillRect(gx - this.rowClueW, gy + r * cell, this.rowClueW, cell);
    for (let c = 0; c < C; c++) if (c % 2) b.fillStyle(hex(THEME.band)).fillRect(gx + c * cell, gy - this.colClueH, cell, this.colClueH);
    if (this.hover && !this.locked) {
      const { r, c } = this.hover;
      b.fillStyle(hex(THEME.hover), 0.8);
      b.fillRect(gx - this.rowClueW, gy + r * cell, this.rowClueW + C * cell, cell);
      b.fillRect(gx + c * cell, gy - this.colClueH, cell, this.colClueH + R * cell);
    }

    const g = this.gCells;
    g.clear();
    const inset = Math.max(1, cell * 0.06);
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const s = this.cells[r][c];
        const x = gx + c * cell, y = gy + r * cell;
        if (s === FILLED) {
          g.fillStyle(hex(THEME.fill)).fillRoundedRect(x + inset, y + inset, cell - inset * 2, cell - inset * 2, Math.min(4, cell * 0.15));
        } else if (s === MARKED || s === WRONG) {
          if (s === WRONG) g.fillStyle(hex(THEME.wrongBg)).fillRect(x + 1, y + 1, cell - 2, cell - 2);
          const q = cell * 0.3;
          g.lineStyle(Math.max(1.5, cell * 0.08), hex(s === WRONG ? THEME.wrong : THEME.xmark), 1);
          g.lineBetween(x + q, y + q, x + cell - q, y + cell - q);
          g.lineBetween(x + cell - q, y + q, x + q, y + cell - q);
        }
      }
    }
  }

  refreshClues(animate) {
    let newly = false;
    const filledIn = (cells) => cells.filter(s => s === FILLED).length;
    for (let r = 0; r < this.R; r++) {
      const done = filledIn(this.cells[r]) === this.rowClues[r].reduce((a, b) => a + b, 0);
      if (done !== this.rowDone[r]) {
        this.rowDone[r] = done;
        this.styleClue(this.rowTexts[r], done, animate);
        if (done) { newly = true; this.autoMarkRow(r); }
      }
    }
    for (let c = 0; c < this.C; c++) {
      const col = this.cells.map(row => row[c]);
      const done = filledIn(col) === this.colClues[c].reduce((a, b) => a + b, 0);
      if (done !== this.colDone[c]) {
        this.colDone[c] = done;
        this.styleClue(this.colTexts[c], done, animate);
        if (done) { newly = true; this.autoMarkCol(c); }
      }
    }
    if (newly && animate) Sfx.line();
  }

  styleClue(t, done, animate) {
    t.setColor(done ? THEME.inkSoft : THEME.ink);
    t.setAlpha(done ? 0.45 : 1);
    if (done && animate) {
      this.tweens.add({ targets: t, scale: { from: 1.35, to: 1 }, duration: 260, ease: 'Back.Out' });
    }
  }

  // When a line is finished, the leftover squares get marked automatically.
  autoMarkRow(r) {
    for (let c = 0; c < this.C; c++) if (this.cells[r][c] === EMPTY) this.setCell(r, c, MARKED);
  }
  autoMarkCol(c) {
    for (let r = 0; r < this.R; r++) if (this.cells[r][c] === EMPTY) this.setCell(r, c, MARKED);
  }

  setCell(r, c, s) {
    const prev = this.cells[r][c];
    if (prev === s) return;
    this.cells[r][c] = s;
    if (this.stroke) this.stroke.changes.push({ r, c, prev });
  }

  // ---------- Input ----------

  setupInput() {
    this.input.mouse && this.input.mouse.disableContextMenu();
    this.input.on('pointerdown', (p) => this.onDown(p));
    this.input.on('pointermove', (p) => this.onMove(p));
    this.input.on('pointerup', () => this.endStroke());
    this.input.on('pointerupoutside', () => this.endStroke());
    this.input.on('gameout', () => { this.hover = null; this.drawBoard(); });
    this.input.keyboard.on('keydown', (e) => {
      if (this.locked) return;
      const k = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && k === 'z') this.doUndo();
      else if (k === 'x' || k === ' ') this.setTool(this.tool === 'fill' ? 'mark' : 'fill');
      else if (k === 'f') this.setTool('fill');
    });
  }

  cellAt(p) {
    const c = Math.floor((p.worldX - this.gx) / this.cell);
    const r = Math.floor((p.worldY - this.gy) / this.cell);
    if (r < 0 || c < 0 || r >= this.R || c >= this.C) return null;
    return { r, c };
  }

  onDown(p) {
    if (this.locked) return;
    const cell = this.cellAt(p);
    if (!cell) return;
    this.hover = cell;
    Sfx.wake();
    const tool = (p.rightButtonDown && p.rightButtonDown()) ? 'mark' : this.tool;
    const s = this.cells[cell.r][cell.c];
    let action = null;
    if (s === EMPTY) action = tool === 'fill' ? 'fill' : 'mark';
    else if (s === MARKED) action = 'clear';
    if (!action) return;
    this.stroke = { action, from: s, start: cell, last: cell, axis: null, changes: [], steps: 0 };
    this.applyAt(cell.r, cell.c);
    this.afterChange();
  }

  onMove(p) {
    if (this.locked) return;
    const cell = this.cellAt(p);
    const hov = cell && (!this.hover || cell.r !== this.hover.r || cell.c !== this.hover.c);
    if (hov || (!cell && this.hover)) { this.hover = cell; if (!this.stroke) this.drawBoard(); }
    const st = this.stroke;
    if (!st || st.dead || !p.isDown) return;
    // Work out which square the drag is over, even slightly off the board.
    const c = Phaser.Math.Clamp(Math.floor((p.worldX - this.gx) / this.cell), 0, this.C - 1);
    const r = Phaser.Math.Clamp(Math.floor((p.worldY - this.gy) / this.cell), 0, this.R - 1);
    if (!st.axis) {
      if (r === st.start.r && c === st.start.c) return;
      st.axis = Math.abs(c - st.start.c) >= Math.abs(r - st.start.r) ? 'row' : 'col';
    }
    // A drag stays in one straight line, like a ruler.
    const target = st.axis === 'row' ? { r: st.start.r, c } : { r, c: st.start.c };
    if (target.r === st.last.r && target.c === st.last.c) return;
    const dr = Math.sign(target.r - st.last.r), dc = Math.sign(target.c - st.last.c);
    let cr = st.last.r, cc = st.last.c;
    while ((cr !== target.r || cc !== target.c) && !st.dead) {
      cr += dr; cc += dc;
      this.applyAt(cr, cc);
    }
    st.last = target;
    this.afterChange();
  }

  applyAt(r, c) {
    const st = this.stroke;
    if (this.cells[r][c] !== st.from) return;
    if (st.action === 'fill') {
      if (this.sol[r][c]) {
        this.setCell(r, c, FILLED);
        this.fillCount++;
        Sfx.fill(st.steps++);
        this.popRing(r, c, THEME.accent);
      } else {
        this.setCell(r, c, WRONG);
        this.mistakes++;
        this.updateOops();
        Sfx.oops();
        this.cameras.main.shake(140, 0.004);
        this.popRing(r, c, THEME.wrong);
        this.tweens.add({ targets: this.oopsText, scale: { from: 1.3, to: 1 }, duration: 250 });
        st.dead = true; // stop the drag so one slip isn't many mistakes
      }
    } else if (st.action === 'mark') {
      this.setCell(r, c, MARKED);
      if (st.steps++ % 2 === 0) Sfx.mark();
    } else {
      this.setCell(r, c, EMPTY);
      if (st.steps++ % 2 === 0) Sfx.clear();
    }
  }

  popRing(r, c, color) {
    const { cell, gx, gy } = this;
    const ring = this.add.rectangle(gx + c * cell + cell / 2, gy + r * cell + cell / 2, cell * 0.8, cell * 0.8)
      .setStrokeStyle(2, hex(color)).setDepth(5);
    this.tweens.add({ targets: ring, scale: 1.6, alpha: 0, duration: 280, ease: 'Cubic.Out', onComplete: () => ring.destroy() });
  }

  afterChange() {
    this.refreshClues(true);
    this.drawBoard();
    if (this.isComplete()) this.win();
  }

  endStroke() {
    const st = this.stroke;
    if (!st) return;
    this.stroke = null;
    if (st.changes.length) this.undo.push(st.changes);
    if (this.undo.length > 200) this.undo.shift();
    if (!this.solvedNow) Store.saveBoard(this.p.id, this.cells, this.mistakes);
  }

  doUndo() {
    if (this.locked) return;
    const changes = this.undo.pop();
    if (!changes) { this.tweens.add({ targets: this.undoBtn, x: { from: this.undoBtn.x - 4, to: this.undoBtn.x }, duration: 200, ease: 'Bounce.Out' }); return; }
    for (let i = changes.length - 1; i >= 0; i--) {
      const { r, c, prev } = changes[i];
      this.cells[r][c] = prev;
    }
    this.refreshClues(false);
    this.drawBoard();
    Store.saveBoard(this.p.id, this.cells, this.mistakes);
  }

  restartPuzzle() {
    Store.clearBoard(this.p.id);
    UNDO[this.p.id] = [];
    this.scene.restart({ index: this.index });
  }

  isComplete() {
    let n = 0;
    for (const row of this.cells) for (const s of row) if (s === FILLED) n++;
    return n === this.need;
  }

  // ---------- The reveal ----------

  win() {
    this.locked = true;
    this.solvedNow = true;
    this.endStroke();
    this.hover = null;
    const p = this.p;
    Store.markSolved(p.id, this.mistakes);
    Store.clearBoard(p.id);
    UNDO[p.id] = [];
    this.input.removeAllListeners('pointerdown');

    const { cell, gx, gy, R, C } = this;
    const fade = [...this.rowTexts, ...this.colTexts, ...this.footerObjs, this.oopsText];
    this.tweens.add({ targets: fade, alpha: 0, duration: 400 });
    this.drawBoard();

    // Each square flips into its real colour in a diagonal wave.
    const pic = this.add.container(gx + C * cell / 2, gy + R * cell / 2).setDepth(10);
    let maxDelay = 0, i = 0;
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const ch = p.rows[r][c];
        if (ch === '.') continue;
        const tile = this.add.rectangle(c * cell + cell / 2 - C * cell / 2, r * cell + cell / 2 - R * cell / 2,
          cell + 0.8, cell + 0.8, hex(p.palette[ch])).setScale(0);
        pic.add(tile);
        const delay = 250 + (r + c) * (C > 10 ? 32 : 45);
        maxDelay = Math.max(maxDelay, delay);
        const n = i++;
        this.tweens.add({
          targets: tile, scale: 1, duration: 300, delay, ease: 'Back.Out',
          onStart: () => { if (n % 3 === 0) Sfx.pop(r + c); },
        });
      }
    }
    // Grid lines and dark squares melt away underneath.
    this.tweens.add({ targets: [this.gLines, this.gCells, this.gBands], alpha: 0, duration: 500, delay: 250 + maxDelay * 0.5 });

    this.time.delayedCall(maxDelay + 450, () => {
      Sfx.win();
      sparkleBurst(this, pic.x, pic.y, 16, Object.values(p.palette).concat([THEME.sun, THEME.accent]), C * cell * 0.7);
      this.tweens.add({ targets: this.gCard, alpha: 0, duration: 350 });
      this.buildSolvedView(pic);
    });
  }

  // Shows the finished picture on a card. If `pic` is given it glides into place.
  buildSolvedView(pic) {
    const { w, h } = viewSize(this);
    const p = this.p;
    const { cols, rows } = puzzleSize(p);
    const headerH = 62;
    const S = Math.min(w * 0.72, (h - headerH) * 0.46, 360);
    const px = S / Math.max(cols, rows);
    const picW = cols * px, picH = rows * px;
    const cardPad = Math.max(16, S * 0.08);
    const cardW = picW + cardPad * 2;
    const cardH = picH + cardPad * 2;
    const cx = w / 2;
    const textBlock = 150;
    const top = headerH + Math.max(8, (h - headerH - cardH - textBlock) / 2);
    const cy = top + cardH / 2;

    this.titleText.setText(p.name);

    const card = this.add.graphics().setDepth(8);
    card.fillStyle(0x000000, 0.08).fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 8, cardW, cardH, 22);
    card.fillStyle(hex(THEME.card)).fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
    card.lineStyle(3, hex(THEME.mint)).strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);

    if (pic) {
      card.setAlpha(0);
      this.tweens.add({ targets: card, alpha: 1, duration: 500, delay: 150 });
      const currentSize = Math.max(this.C, this.R) * this.cell;
      this.tweens.add({ targets: pic, x: cx, y: cy, scale: S / currentSize, duration: 700, ease: 'Cubic.InOut' });
      this.time.delayedCall(250, () => confetti(this, Object.values(p.palette).concat([THEME.sun, THEME.accent, THEME.mint])));
    } else {
      const g = this.add.graphics().setDepth(10);
      drawPixelArt(g, p, cx - picW / 2, cy - picH / 2, px);
      this.tweens.add({ targets: g, y: { from: 6, to: 0 }, duration: 400, ease: 'Back.Out' });
    }

    // Gentle idle bob for the finished picture.
    const bobTarget = pic;
    if (bobTarget) {
      this.time.delayedCall(900, () => this.tweens.add({ targets: bobTarget, scale: bobTarget.scale * 1.03, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' }));
    }

    let y = cy + cardH / 2 + 26;
    const delay = pic ? 650 : 0;
    const items = [];
    items.push(addText(this, cx, y, p.name, Math.min(30, w * 0.075), THEME.accent, {
      fontStyle: '600', stroke: '#ffffff', strokeThickness: 6,
    }).setOrigin(0.5, 0));
    y += Math.min(30, w * 0.075) * 1.35;
    items.push(addText(this, cx, y, p.caption, 15, THEME.inkSoft, {
      align: 'center', knock: true, wordWrap: { width: Math.min(w - 40, 420) },
    }).setOrigin(0.5, 0));
    y += 44;
    const record = Store.solved()[p.id];
    const m = pic ? this.mistakes : (record ? record.mistakes : 0);
    items.push(addText(this, cx, y, m === 0 ? '★ Perfect! No oops at all ★' : `Solved with ${m} oops`, 14,
      m === 0 ? '#e0a400' : THEME.inkSoft, { knock: true, fontStyle: '600' }).setOrigin(0.5, 0));
    y += 40;

    const next = this.nextIndex();
    const bw = Math.min(150, (w - 48) / 2), bh = 46;
    const nextBtn = addButton(this, cx + bw / 2 + 6, y + bh / 2, bw, bh, next === null ? 'All done!' : 'Next  ›', {
      fill: THEME.accent, edge: THEME.accentDark, color: '#ffffff', size: 17,
      onClick: () => this.scene.start(next === null ? 'Select' : 'Play', next === null ? {} : { index: next }),
    });
    const againBtn = addButton(this, cx - bw / 2 - 6, y + bh / 2, bw, bh, 'Play again', {
      size: 16, onClick: () => this.restartPuzzle(),
    });
    items.push(nextBtn, againBtn);
    items.forEach((o, k) => {
      o.setDepth(20).setAlpha(0);
      this.tweens.add({ targets: o, alpha: 1, y: { from: o.y + 14, to: o.y }, duration: 380, delay: delay + k * 90, ease: 'Back.Out' });
    });
    this.tweens.add({ targets: nextBtn, scale: { from: 1, to: 1.06 }, duration: 700, yoyo: true, repeat: -1, delay: delay + 900, ease: 'Sine.InOut' });
  }

  // The next puzzle that hasn't been solved yet (or simply the next one).
  nextIndex() {
    const n = PUZZLES.length;
    for (let k = 1; k <= n; k++) {
      const i = (this.index + k) % n;
      if (!Store.isSolved(PUZZLES[i].id)) return i;
    }
    return this.index + 1 < n ? this.index + 1 : null;
  }
}
