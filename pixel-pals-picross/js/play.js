// The puzzle screen: clues, the grid, tools, and the big reveal.

// Square states.
const EMPTY = 0, FILLED = 1, MARKED = 2, WRONG = 3;
/* Tips: first 3 games only (house rule, handbook style-guide.md "Tips: first 3 games only").
   Copied, not shared. KEY must start with one of this game's saves: prefixes in arcade/js/games.js so
   Move my progress carries it. SEL picks the static tip element(s). Call firstTips.done(id) once per game
   that ends: won, or left unfinished for a new one (the id stops one game counting twice).
   After the 3rd, the tip fades out once; on later loads it's hidden from the start. visibility, not
   display, so nothing around it moves. */
const firstTips = (function (KEY, SEL) {
  const LIMIT = 3;
  let last = null;
  const count = () => { try { return +localStorage.getItem(KEY) || 0; } catch (e) { return 0; } };
  function hide(fade) {
    if (!SEL) return;   // no element to hide: the static text is just not written once firstTips.on is false
    document.querySelectorAll(SEL).forEach((el) => {
      if (!fade) { el.style.visibility = "hidden"; return; }
      el.style.transition = "opacity .9s ease";
      el.style.opacity = "0";
      setTimeout(() => { if (el.matches(SEL)) el.style.visibility = "hidden"; else el.style.opacity = ""; }, 950);   // a feedback line came in meanwhile: keep it
    });
  }
  if (count() >= LIMIT) hide(false);
  return {
    get on() { return count() < LIMIT; },
    done(id) {
      if (id !== undefined && id === last) return;
      last = id;
      const n = count();
      if (n >= LIMIT) return;
      try { localStorage.setItem(KEY, String(n + 1)); } catch (e) {}
      if (n + 1 >= LIMIT) hide(true);
    },
  };
})("pixelpals.tips", null);

// Line logic for Hint. clue: run lengths ([0] for an empty line); known: 1 filled, 0 empty, -1 unknown.
// Returns which squares can be filled and which can be empty in some arrangement that fits, or null if none fits.
function solveLine(clue, known) {
  const runs = clue.length === 1 && clue[0] === 0 ? [] : clue;
  const n = known.length, m = runs.length;
  const memo = new Map();
  // can squares i.. be finished with runs k..?
  const fits = (i, k) => {
    if (i >= n) return k === m;
    const key = i * 64 + k;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    if (known[i] !== 1 && fits(i + 1, k)) ok = true;
    if (!ok && k < m && placeable(i, runs[k]) && fits(i + runs[k] + 1, k + 1)) ok = true;
    memo.set(key, ok);
    return ok;
  };
  const placeable = (i, len) => {
    if (i + len > n) return false;
    for (let j = i; j < i + len; j++) if (known[j] === 0) return false;
    return i + len === n || known[i + len] !== 1;
  };
  if (!fits(0, 0)) return null;
  const fill = Array(n).fill(false), empty = Array(n).fill(false);
  const seen = new Set();
  const walk = (i, k) => {
    if (i >= n) return;
    const key = i * 64 + k;
    if (seen.has(key)) return;
    seen.add(key);
    if (known[i] !== 1 && fits(i + 1, k)) { empty[i] = true; walk(i + 1, k); }
    if (k < m && placeable(i, runs[k]) && fits(i + runs[k] + 1, k + 1)) {
      for (let j = i; j < i + runs[k]; j++) fill[j] = true;
      if (i + runs[k] < n) empty[i + runs[k]] = true;
      walk(i + runs[k] + 1, k + 1);
    }
  };
  walk(0, 0);
  return { fill, empty };
}

// Undo history and chosen tool survive a screen resize.
const UNDO = {};
const TOOL = { current: 'fill' };

class PlayScene extends Phaser.Scene {
  constructor() { super('Play'); }

  init(data) {
    this.index = data.index || 0;
    this.p = PUZZLES[this.index];
    this.showSolved = !!data.showSolved;
    // set when the screen was turned or resized in the middle of a win show: the win card is still owed
    this.owedCard = data.winCard || null;
    this.fwUntil = 0;
  }

  restartData() {
    this.endStroke();
    // A resize restarts this scene, which stops a win show that is still playing (its timers go with the scene).
    // The puzzle is already marked solved, so the new scene is told the win card hasn't been shown yet and shows it.
    const mid = this.solvedNow && !this.winCardUp;
    const fw = this.fwUntil && this.time.now < this.fwUntil;   // an owed card's fireworks were still going
    const owed = mid ? { mistakes: this.mistakes, landed: !!this.winLanded } : fw ? { fireworks: true } : null;
    return { index: this.index, showSolved: this.solvedNow || this.showSolved, winCard: owed };
  }

  create() {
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
    const solvedView = this.showSolved && Store.isSolved(p.id);
    const { cols, rows } = puzzleSize(p);
    HUD.showPlay(this, {
      title: Store.isSolved(p.id) ? p.name : `Puzzle ${this.index + 1}`,
      size: `${cols}×${rows}`, solvedView,
    });

    if (solvedView) {
      this.locked = true;
      const owed = this.owedCard;
      this.buildSolvedView(null, false, !!(owed && !owed.fireworks));
      if (owed) this.finishWin(owed);
      return;
    }

    // The first two puzzles carry a little tip under the buttons (set before layout: it takes room).
    if (!firstTips.on) { /* tips are for the first 3 games only */ }
    else if (this.index === 0) HUD.setTip('Each number is a run of filled squares in that line. Runs have at least one gap between them.');
    else if (this.index === 1) HUD.setTip('Tip: drag to fill a whole run at once. Mark (or right-click) puts a little x where nothing goes.');
    this.layoutBoard();
    this.buildBoard();
    this.setTool(this.tool, true);
    this.setupInput();
    this.refreshClues(false);
    this.drawBoard();
  }

  // ---------- Layout ----------

  layoutBoard() {
    const { w, h } = viewSize(this);
    this.W = w; this.H = h;
    // The house frame and puzzle bar sit above, the tools below: the board gets the room between.
    this.headerH = HUD.topBottom();
    const bottom = HUD.footTop();
    const pad = 14;
    const availW = w - pad * 2;
    const availH = bottom - this.headerH - pad * 2;

    const k = 0.56; // clue font size compared to a square
    const maxRowChars = Math.max(...this.rowClues.map(c => c.join('  ').length));
    const maxColNums = Math.max(...this.colClues.map(c => c.length));
    const rw = maxRowChars * 0.6 * k + 0.7;
    const ch = maxColNums * 1.12 * k + 0.5;
    // a tablet (iPad) lets the squares grow well past phone size
    const tablet = window.matchMedia('(min-width: 700px) and (min-height: 700px)').matches;
    let cell = Math.min(availW / (this.C + rw), availH / (this.R + ch), this.C <= 5 ? (tablet ? 120 : 72) : (tablet ? 88 : 52));
    cell = Math.max(10, Math.floor(cell));
    this.cell = cell;
    this.fontSize = Math.max(9, Math.min(cell * k, tablet ? 36 : 26));
    this.rowClueW = rw * cell;
    this.colClueH = ch * cell;
    const totalW = this.rowClueW + this.C * cell;
    const totalH = this.colClueH + this.R * cell;
    this.gx = Math.round((w - totalW) / 2 + this.rowClueW);
    this.gy = Math.round(this.headerH + pad + (availH - totalH) / 2 + this.colClueH);
  }

  // ---------- Bars (page elements, see hud.js) ----------

  goBack() { if (!this.locked && this.p && this.cells && this.cells.some((row) => row.some((s) => s !== EMPTY))) firstTips.done(this.p.id); this.endStroke(); HUD.hideWin(); this.scene.start('Select'); }

  updateOops(bump) { HUD.setOops(this.mistakes, bump); }

  setTool(tool) {
    this.tool = tool;
    TOOL.current = tool;
    HUD.setTool(tool);
  }

  // ---------- Board ----------

  buildBoard() {
    const { cell, gx, gy, R, C } = this;
    const m = 8;
    const x0 = gx - this.rowClueW - m, y0 = gy - this.colClueH - m;
    const bw = this.rowClueW + C * cell + m * 2, bh = this.colClueH + R * cell + m * 2;
    this.buildStudio(x0, y0, bw, bh);
    // the board is a canvas in a wooden frame on the easel, held by two clips (same footprint as the old card)
    this.gCard = this.add.graphics();
    const F = 5;
    this.gCard.fillStyle(hex(THEME.shadow)).fillRoundedRect(x0, y0 + 4, bw, bh, 10);
    woodRect(this.gCard, x0, y0, bw, bh, 10, false);
    this.gCard.fillStyle(hex(THEME.card)).fillRoundedRect(x0 + F, y0 + F, bw - 2 * F, bh - 2 * F, 5);
    this.gCard.fillStyle(0xefe2cf).fillRect(x0 + F, y0 + bh - F - 2, bw - 2 * F, 2);
    this.gCard.lineStyle(1.5, 0xa56f45).strokeRoundedRect(x0 + F, y0 + F, bw - 2 * F, bh - 2 * F, 5);
    this.gCard.lineStyle(2.5, hex(THEME.cardEdge)).strokeRoundedRect(x0, y0, bw, bh, 10);
    for (const fx of [0.22, 0.78]) {
      const cx = x0 + bw * fx;
      this.gCard.fillStyle(0xd8d3cb).fillRoundedRect(cx - 9, y0 - 5, 18, 11, 3);
      this.gCard.lineStyle(2, hex(THEME.cardEdge)).strokeRoundedRect(cx - 9, y0 - 5, 18, 11, 3);
      this.gCard.fillStyle(0xf4f1ec).fillRect(cx - 6, y0 - 3, 8, 2);
      this.gCard.fillStyle(0x9c948a).fillCircle(cx, y0 + 2.5, 1.6);
    }
    this.studio.push(this.gCard);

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

  // The studio around the board (Mr. Picky's glow-up): an easel behind it, a ledge under it, and below, on a
  // floorboard line, a little stool beside the easel's left leg with the palette and the brush jar on it, and Mabel the
  // painter standing clear of the right leg. Nothing overlaps the legs. Art only: nothing here is tappable.
  buildStudio(x0, y0, bw, bh) {
    const { w } = viewSize(this);
    const foot = HUD.footTop(), top = this.headerH;
    this.studio = [];
    const e = this.add.graphics();
    const cx = x0 + bw / 2, legTop = y0 + bh * 0.25;
    const leg = (xa, ya, xb, yb, wd, col) => {
      const a = Math.atan2(yb - ya, xb - xa) + Math.PI / 2, dx = Math.cos(a) * wd / 2, dy = Math.sin(a) * wd / 2;
      const pts = [[xa - dx, ya - dy], [xa + dx, ya + dy], [xb + dx, yb + dy], [xb - dx, yb - dy]].map(([x, y]) => new Phaser.Math.Vector2(x, y));
      e.fillStyle(col).fillPoints(pts, true); e.lineStyle(2, hex(THEME.cardEdge)).strokePoints(pts, true);
    };
    const gap = foot - (y0 + bh + 10), room = gap >= 52, floorY = foot - 6;
    const bottom = room ? floorY : foot + 30, spread = room ? 0.2 : 0.36;
    if (room) {                                                                // the floorboards the easel stands on
      const f = this.add.graphics();
      const vh = viewSize(this).h;
      f.fillStyle(0xdcb88e).fillRect(0, floorY - 4, w, vh - floorY + 4);
      f.lineStyle(2, hex(THEME.cardEdge)).lineBetween(0, floorY - 4, w, floorY - 4);
      f.lineStyle(1.5, 0xc79f74, 1);
      for (let k = 1, y = floorY - 4 + 14; y < vh; k++, y += 14 + k * 2) {   // boards a little wider as they come nearer
        f.lineBetween(0, y, w, y);
        for (let x = (k * 57) % 110; x < w; x += 110) f.lineBetween(x, y, x, Math.min(vh, y + 14 + (k + 1) * 2));
      }
      this.children.moveBelow(f, e);                                          // behind the legs
      this.studio.push(f);
    }
    leg(cx, legTop, cx, bottom, 10, WOOD.dark);                               // the back leg
    leg(cx - bw * 0.12, legTop, cx - bw * spread, bottom, 12, WOOD.face);      // the front legs, splayed
    leg(cx + bw * 0.12, legTop, cx + bw * spread, bottom, 12, WOOD.face);
    const mastTop = Math.max(top + 4, y0 - 30);
    if (y0 - mastTop > 8) {                                                    // the mast and its top clamp
      woodRect(e, cx - 5, mastTop, 10, y0 - mastTop + 6, 3);
      woodRect(e, cx - 11, y0 - 8, 22, 9, 3);
    }
    this.studio.push(e);
    // the ledge the canvas rests on (drawn over the board's bottom margin, in front)
    const ledge = this.add.graphics().setDepth(2);
    woodRect(ledge, x0 - 10, y0 + bh - 3, bw + 20, 11, 3);
    this.studio.push(ledge);
    // the stool and Mabel, if there is room below the ledge: each in the clear space beside a leg
    if (room) {
      const s = Math.min(gap - 8, 86), by = floorY;
      const legL = cx - bw * spread - 8, legR = cx + bw * spread + 8;          // the legs' outer edges at the floor
      const d = this.add.graphics().setDepth(2);
      const sw = Math.min(s * 1.05, legL - 8), sx = Math.max(4 + sw / 2, legL - 4 - sw / 2), sh = s * 0.4, st = by - sh;
      // a little wooden stool: two legs, a rung, a round-edged seat
      woodRect(d, sx - sw * 0.38, st + 4, 7, sh - 4, 2); woodRect(d, sx + sw * 0.38 - 7, st + 4, 7, sh - 4, 2);
      woodRect(d, sx - sw * 0.38, st + sh * 0.55, sw * 0.76, 5, 2);
      woodRect(d, sx - sw / 2, st - 2, sw, 8, 3);
      const ps = Math.min(s * 0.62, sw * 0.62);
      drawPalette(d, sx - sw * 0.18, st - 1, ps * 0.85);
      drawBrushJar(d, sx + sw * 0.3, st - 1, ps);
      this.studio.push(d);
      const mh = s * 0.95, mw = mh * 220 / 256, mx = Math.min(w - 4 - mw / 2, Math.max(legR + mw / 2, x0 + bw - mw / 2));
      const place = () => {
        const im = this.add.image(mx, by + 2, 'mabel').setOrigin(0.5, 1).setDepth(3);
        im.setDisplaySize(mw, mh);
        if (this.studioGone) im.setAlpha(0);
        this.studio.push(im);
        if (!calmMotion()) this.tweens.add({ targets: im, angle: { from: -2, to: 2 }, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      };
      ensureMabel(this, place);
    }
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
    g.lineStyle(2.5, hex(THEME.cardEdge), 1).strokeRoundedRect(gx - 1, gy - 1, C * cell + 2, R * cell + 2, 4);
  }

  drawBoard() {
    const { cell, gx, gy, R, C } = this;
    const b = this.gBands;
    b.clear();
    // Board paper and soft stripes behind the clues so they're easy to follow.
    b.fillStyle(hex(THEME.board)).fillRect(gx, gy, C * cell, R * cell);
    // each clue on its own little paper tab, pinned to the canvas (alternate tabs a shade apart, as the bands were)
    const PINS = [THEME.accent, THEME.mint, THEME.sun], pr = Math.max(1.6, Math.min(3, cell * 0.08));
    for (let c = 0; c < C; c++) {
      const tx = gx + c * cell + 1.5, ty = gy - this.colClueH - 2, tw = cell - 3, th = this.colClueH - 1;
      b.fillStyle(hex(THEME.shadow)).fillRect(tx + 1, ty + 2, tw, th);
      b.fillStyle(c % 2 ? 0xf7ecde : 0xfffdf6).fillRect(tx, ty, tw, th);
      b.lineStyle(1, 0xe0cdb5).strokeRect(tx, ty, tw, th);
      b.fillStyle(hex(PINS[c % 3])).fillCircle(tx + tw / 2, ty + pr + 1, pr);
    }
    for (let r = 0; r < R; r++) {
      const tx = gx - this.rowClueW - 2, ty = gy + r * cell + 1.5, tw = this.rowClueW - 1, th = cell - 3;
      b.fillStyle(hex(THEME.shadow)).fillRect(tx + 1, ty + 2, tw, th);
      b.fillStyle(r % 2 ? 0xf7ecde : 0xfffdf6).fillRect(tx, ty, tw, th);
      b.lineStyle(1, 0xe0cdb5).strokeRect(tx, ty, tw, th);
      b.fillStyle(hex(PINS[r % 3])).fillCircle(tx + pr + 1.5, ty + th / 2, pr);
    }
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
          // art: a chunky cocoa tile. The house outline all round, a flat face, and a darker ledge along the bottom
          const w = cell - inset * 2, rad = Math.min(5, cell * 0.2), ow = Math.max(1.5, Math.min(2, cell * 0.08)), ledge = Math.max(1.5, cell * 0.11);
          g.fillStyle(hex(THEME.tileEdge)).fillRoundedRect(x + inset, y + inset, w, w, rad);
          g.fillStyle(hex(THEME.tile)).fillRoundedRect(x + inset + ow, y + inset + ow, w - ow * 2, w - ow * 2 - ledge, Math.max(1, rad - ow));
          // painted: two lighter brush strokes, a darker bristle line and a glint of wet paint
          const fx = x + inset + ow, fy = y + inset + ow, fw = w - ow * 2, fh = w - ow * 2 - ledge, v = ((r * 31 + c * 17) % 7) / 7;
          if (cell >= 12) {
            g.fillStyle(0xae7a54, 0.95).fillRoundedRect(fx + fw * (0.1 + v * 0.06), fy + fh * (0.2 + v * 0.08), fw * 0.7, Math.max(1.5, fh * 0.13), Math.max(0.7, fh * 0.06));
            g.fillStyle(0xa87350, 0.9).fillRoundedRect(fx + fw * 0.22, fy + fh * (0.58 + v * 0.06), fw * (0.62 - v * 0.1), Math.max(1.2, fh * 0.1), Math.max(0.6, fh * 0.05));
            g.lineStyle(Math.max(1, cell * 0.035), 0x84573a, 0.7).lineBetween(fx + fw * 0.14, fy + fh * 0.46, fx + fw * (0.66 + v * 0.2), fy + fh * 0.46);
          }
          g.fillStyle(0xe0b48a, 0.95).fillCircle(fx + fw * 0.2, fy + fh * 0.2, Math.max(1, cell * 0.06));
        } else if (s === MARKED || s === WRONG) {
          if (s === WRONG) g.fillStyle(hex(THEME.wrongBg)).fillRect(x + 1, y + 1, cell - 2, cell - 2);
          const q = cell * 0.32;
          if (s === WRONG) {
            g.lineStyle(Math.max(2, cell * 0.1), hex(THEME.wrong), 1);
            g.lineBetween(x + q, y + q, x + cell - q, y + cell - q);
            g.lineBetween(x + cell - q, y + q, x + q, y + cell - q);
          } else {   // a light pencil x: graphite, with a faint second pass
            g.lineStyle(Math.max(1.4, cell * 0.065), 0xa29a93, 0.95);
            g.lineBetween(x + q, y + q, x + cell - q, y + cell - q);
            g.lineBetween(x + cell - q, y + q, x + q, y + cell - q);
            g.lineStyle(Math.max(1, cell * 0.035), 0xa29a93, 0.4);
            g.lineBetween(x + q + 1, y + q - 0.5, x + cell - q + 0.5, y + cell - q + 1);
          }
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
    if (newly && animate) { Sfx.line(); Sfx.buzz('light', 0.045); }   // a row or column done (after the square's tick)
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
      else if (k === 'h') this.hint();
    });
  }

  cellAt(p) {
    const c = Math.floor((p.worldX - this.gx) / this.cell);
    const r = Math.floor((p.worldY - this.gy) / this.cell);
    if (r < 0 || c < 0 || r >= this.R || c >= this.C) return null;
    return { r, c };
  }

  onDown(p) {
    if (this.locked || !onCanvas(p)) return;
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
        Sfx.fill(st.steps++); Sfx.buzz('select');
        this.popRing(r, c, THEME.accent);
      } else {
        this.setCell(r, c, WRONG);
        this.mistakes++;
        this.updateOops(true);
        Sfx.oops();
        this.cameras.main.shake(140, 0.004);
        this.popRing(r, c, THEME.wrong);
        st.dead = true; // stop the drag so one slip isn't many mistakes
      }
    } else if (st.action === 'mark') {
      this.setCell(r, c, MARKED);
      if (st.steps++ % 2 === 0) Sfx.mark();
      Sfx.buzz('select');
    } else {
      this.setCell(r, c, EMPTY);
      if (st.steps++ % 2 === 0) Sfx.clear();
      Sfx.buzz('select');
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
    if (!changes) { HUD.nudge('undo-btn'); return; }
    for (let i = changes.length - 1; i >= 0; i--) {
      const { r, c, prev } = changes[i];
      this.cells[r][c] = prev;
    }
    Sfx.buzz('light');
    this.refreshClues(false);
    this.drawBoard();
    Store.saveBoard(this.p.id, this.cells, this.mistakes);
  }

  // ---------- Hint ----------

  // A mistake first: an x sitting on a square of the picture gets filled in, with a kind word.
  // (A wrong fill never lingers: it turns into a red x the moment it is tapped.)
  // Otherwise it fills one square the player can be sure of: one that line logic forces from what's
  // on the board, using only marks that are right. It never counts as an oops.
  hint() {
    if (this.locked) return;
    this.endStroke();
    const { R, C } = this;
    // What's known: 1 filled, 0 empty, -1 not yet. A wrong mark is ignored, so a slip never blocks a hint.
    const know = this.cells.map((row, r) => row.map((s, c) => s === FILLED ? 1 : (s === WRONG || (s === MARKED && !this.sol[r][c])) ? 0 : -1));
    let pick = null, why = null, slip = false;
    for (let r = 0; r < R && !pick; r++) for (let c = 0; c < C && !pick; c++) if (this.cells[r][c] === MARKED && this.sol[r][c]) { pick = { r, c }; slip = true; }
    for (let pass = 0; pass < 60 && !pick; pass++) {
      let changed = false;
      const lines = [];
      for (let r = 0; r < R; r++) lines.push({ kind: 'row', i: r, clue: this.rowClues[r], get: (k) => know[r][k], set: (k, v) => { know[r][k] = v; }, at: (k) => [r, k], n: C });
      for (let c = 0; c < C; c++) lines.push({ kind: 'column', i: c, clue: this.colClues[c], get: (k) => know[k][c], set: (k, v) => { know[k][c] = v; }, at: (k) => [k, c], n: R });
      for (const L of lines) {
        const cur = [...Array(L.n)].map((_, k) => L.get(k));
        const res = solveLine(L.clue, cur);
        if (!res) continue;
        for (let k = 0; k < L.n; k++) {
          if (cur[k] !== -1) continue;
          if (res.fill[k] && !res.empty[k]) {
            L.set(k, 1); changed = true;
            const [r, c] = L.at(k);
            if (this.cells[r][c] === EMPTY || this.cells[r][c] === MARKED) { pick = { r, c }; why = pass === 0 ? L : null; break; }
          } else if (res.empty[k] && !res.fill[k]) { L.set(k, 0); changed = true; }
        }
        if (pick) break;
      }
      if (!changed) break;
    }
    if (!pick) {   // not reachable by line logic: any square of the picture still to fill
      for (let r = 0; r < R && !pick; r++) for (let c = 0; c < C && !pick; c++) if (this.sol[r][c] && this.cells[r][c] !== FILLED) pick = { r, c };
    }
    if (!pick) return;
    const { r, c } = pick;
    this.stroke = { action: 'hint', changes: [], steps: 0 };
    this.setCell(r, c, FILLED);
    Sfx.fill(2); Sfx.buzz('select');
    this.popRing(r, c, THEME.mint);
    this.time.delayedCall(140, () => this.popRing(r, c, THEME.mint));
    HUD.setTip(slip ? 'Hint: this x was sitting on a picture square, so it is filled in now.' : why ? `Hint: ${why.kind} ${why.i + 1} (${why.clue.join(' ')}) has to fill this square.` : 'Hint: this square has to be filled.');
    this.afterChange();   // lines it finishes get their x's inside the same undo step
    this.endStroke();
  }

  restartPuzzle() {
    Sfx.buzz('light');
    Store.clearBoard(this.p.id);
    // mid-puzzle, the whole clear is one undo step, so Undo brings the board back (a solved picture's Play again starts afresh)
    const back = [];
    if (!this.locked) this.cells.forEach((row, r) => row.forEach((s, c) => { if (s !== EMPTY) back.push({ r, c, prev: s }); }));
    if (back.length) this.undo.push(back);
    else UNDO[this.p.id] = [];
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
    firstTips.done(this.p.id);
    this.winCardUp = false; this.winLanded = false;
    Sfx.buzz('medium', 0.1);   // the solve (after the last square's tick and its line's tap)
    this.endStroke();
    this.hover = null;
    const p = this.p;
    Store.markSolved(p.id, this.mistakes);
    Store.clearBoard(p.id);
    UNDO[p.id] = [];
    this.input.removeAllListeners('pointerdown');

    const { cell, gx, gy, R, C } = this;
    const calm = calmMotion();
    const fade = [...this.rowTexts, ...this.colTexts];
    if (calm) fade.forEach((t) => t.setAlpha(0));
    else this.tweens.add({ targets: fade, alpha: 0, duration: 400 });
    HUD.hideFoot();
    this.drawBoard();
    this.studioGone = true;
    const studio = (this.studio || []).filter((o) => o !== this.gCard);
    if (calm) studio.forEach((o) => o.setAlpha(0));
    else this.tweens.add({ targets: studio, alpha: 0, duration: 500 });

    // Each square flips into its real colour in a diagonal wave.
    const pic = this.add.container(gx + C * cell / 2, gy + R * cell / 2).setDepth(10);
    let maxDelay = 0, i = 0;
    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        const ch = p.rows[r][c];
        if (ch === '.') continue;
        const tile = this.add.rectangle(c * cell + cell / 2 - C * cell / 2, r * cell + cell / 2 - R * cell / 2,
          cell + 0.8, cell + 0.8, hex(p.palette[ch])).setScale(calm ? 1 : 0);
        pic.add(tile);
        if (calm) continue;
        // the wave crosses every size in the same time (as on 5x5): bigger pictures flip a little quicker
        const delay = 250 + (r + c) * (360 / Math.max(1, R + C - 2));
        maxDelay = Math.max(maxDelay, delay);
        const n = i++;
        this.tweens.add({
          targets: tile, scale: 1, duration: 300, delay, ease: 'Back.Out',
          onStart: () => { if (n % 3 === 0) Sfx.pop(r + c); },
        });
      }
    }
    // Grid lines and dark squares melt away underneath.
    if (calm) [this.gLines, this.gCells, this.gBands].forEach((o) => o.setAlpha(0));
    else this.tweens.add({ targets: [this.gLines, this.gCells, this.gBands], alpha: 0, duration: 500, delay: 250 + maxDelay * 0.5 });

    // The picture lands on its card (still = at once, for reduced motion or a skip).
    let landed = false, cardUp = false;
    const land = (still) => {
      landed = true; this.winLanded = true;
      Sfx.win();
      if (still) this.gCard.setAlpha(0);
      else {
        sparkleBurst(this, pic.x, pic.y, 16, Object.values(p.palette).concat([THEME.sun, THEME.accent]), C * cell * 0.7);
        this.tweens.add({ targets: this.gCard, alpha: 0, duration: 350 });
      }
      this.buildSolvedView(pic, still);
    };
    // then the gentle card: the finished pal hops out of the picture
    const next = this.nextIndex();
    const showCard = () => {
      if (cardUp) return;
      cardUp = true; this.winCardUp = true;
      Sfx.buzz('success', calm ? 0.7 : 0);   // the very end (calm: after the fanfare, past the throttle)
      if (this.winSkipOff) this.winSkipOff();
      HUD.showWin(p, this.mistakes, next, {
        onNext: () => this.scene.start(next === null ? 'Select' : 'Play', next === null ? {} : { index: next }),
        onAdmire: () => this.revealSolved && this.revealSolved(),
      });
    };
    if (calm) { land(true); showCard(); return; }

    this.time.delayedCall(maxDelay + 450, () => {
      land(false);
      const peak = this.pixelFireworks();
      this.time.delayedCall(peak, showCard); // the card waits for the fireworks to peak
    });

    // Tap-to-skip: a tap or key anywhere during the show settles the picture on its card and brings the card now.
    const tiles = pic.list.slice();
    this.armSkip(() => {
      this.tweens.killAll();
      this.time.removeAllEvents();
      this.children.list.filter((o) => o.depth >= 50).forEach((o) => o.destroy()); // sparkles and firework pixels
      fade.forEach((t) => t.setAlpha(0));
      tiles.forEach((t) => t.setScale(1));
      [this.gLines, this.gCells, this.gBands].forEach((o) => o.setAlpha(0));
      if (!landed) land(true);
      else {
        const { cx, cy, scale } = this.picHome;
        pic.setPosition(cx, cy).setScale(scale);
        this.solvedCard.setAlpha(1);
        this.gCard.setAlpha(0);
      }
      this.tweens.add({ targets: pic, scale: pic.scale * 1.03, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      showCard();
    });
  }

  // The end of a win show that a resize cut short (see restartData): the picture is already on its card in the
  // new layout, so the fireworks go off and the win card comes straight away.
  finishWin(owed) {
    const p = this.p, calm = calmMotion();
    if (!calm) { const peak = this.pixelFireworks(); this.fwUntil = this.time.now + peak; }
    if (owed.fireworks) return;   // the card is already up: only its fireworks were cut short
    if (!owed.landed) Sfx.win();
    this.mistakes = owed.mistakes || 0;
    this.winCardUp = true;
    Sfx.buzz('success', calm ? 0.7 : 0);
    const next = this.nextIndex();
    HUD.showWin(p, this.mistakes, next, {
      onNext: () => this.scene.start(next === null ? 'Select' : 'Play', next === null ? {} : { index: next }),
      onAdmire: () => this.revealSolved && this.revealSolved(),
    });
  }

  // Listens for a tap or key anywhere on the page until the card shows (or the scene ends), then calls onSkip
  // and swallows the click that follows the tap, so it can't land on the card. Taps count only after a 1.2 s
  // grace (so the square that finished the picture never skips it), with the house "Tap to skip" chip.
  armSkip(onSkip) {
    const GRACE = 1200, t0 = performance.now();
    const chip = document.createElement('div'); chip.className = 'skip-chip'; chip.textContent = 'Tap to skip';
    chip.hidden = true; document.body.appendChild(chip);
    const chipT = setTimeout(() => { chip.hidden = false; }, GRACE);
    const eat = (e) => { e.stopPropagation(); e.preventDefault(); };
    const go = (e) => {
      if (e.type === 'keydown' && !['Enter', ' ', 'Escape'].includes(e.key)) return;
      if (performance.now() - t0 < GRACE) return;
      off();
      e.preventDefault();
      if (e.type === 'pointerdown') {
        window.addEventListener('click', eat, { capture: true, once: true });
        setTimeout(() => window.removeEventListener('click', eat, true), 600);
      }
      onSkip();
    };
    const off = () => {
      clearTimeout(chipT); chip.remove();
      window.removeEventListener('pointerdown', go, true);
      window.removeEventListener('keydown', go, true);
      this.winSkipOff = null;
    };
    window.addEventListener('pointerdown', go, true);
    window.addEventListener('keydown', go, true);
    this.winSkipOff = off;
    this.events.once('shutdown', off);
  }

  // The win's fireworks, in the finished picture's own colours: first the picture's squares burst out
  // as pixels where it lands, then pixel rockets climb and pop into bigger copies of the picture that
  // spread out, droop and fade. Returns when the show peaks (ms from now), for the card.
  pixelFireworks() {
    const { w, h } = viewSize(this);
    const p = this.p, { cx, cy, S } = this.picHome;
    const big = Math.max(this.C, this.R), sqPx = S / big;
    const squares = []; // every coloured square: its offset from the picture's middle (in squares) and its colour
    p.rows.forEach((row, r) => [...row].forEach((ch, c) => {
      if (ch !== '.') squares.push([c + 0.5 - this.C / 2, r + 0.5 - this.R / 2, hex(p.palette[ch])]);
    }));
    const some = (n) => (squares.length <= n ? squares : Phaser.Utils.Array.Shuffle(squares.slice()).slice(0, n));
    // one pixel: flies from (x0, y0) by (vx, vy) easing out, falls a little, then fades
    const pixel = (x0, y0, size, col, vx, vy, drop, dur, delay) => {
      const px = this.add.rectangle(x0, y0, size, size, col).setDepth(60).setVisible(false);
      this.tweens.addCounter({
        from: 0, to: 1, duration: dur, delay,
        onStart: () => px.setVisible(true),
        onUpdate: (tw) => {
          const t = tw.getValue(), e = 1 - Math.pow(1 - t, 3);
          px.setPosition(x0 + vx * e, y0 + vy * e + drop * t * t);
          px.setAlpha(t < 0.6 ? 1 : 1 - (t - 0.6) / 0.4);
          px.setScale(1 - 0.35 * t);
        },
        onComplete: () => px.destroy(),
      });
    };
    // 1) the picture bursts: a pixel flies out of every square, straight out from the middle
    const main = 700; // the glide onto the card ends here
    const mainSize = Math.max(8, Math.min(sqPx * 0.6, 30));
    const copies = squares.length < 40 ? 2 : 1;
    some(150).forEach(([dx, dy, col], i) => {
      for (let k = 0; k < copies; k++) {
        const len = Math.hypot(dx, dy);
        const a = (len > 0.01 ? Math.atan2(dy, dx) : Math.random() * Math.PI * 2) + (Math.random() - 0.5) * (k ? 0.9 : 0.35);
        const d = Math.min(w, h) * (0.28 + Math.random() * 0.22) * (k ? 0.65 : 1) * (0.55 + 0.45 * Math.min(1, (len * 2) / big + 0.3));
        pixel(cx + dx * sqPx, cy + dy * sqPx, mainSize * (k ? 0.7 : 1), col, Math.cos(a) * d, Math.sin(a) * d, 90, 1300 + Math.random() * 400, main + Math.random() * 60);
      }
    });
    this.time.delayedCall(main, () => { Sfx.pop(4); Sfx.buzz('medium'); });   // the picture lands on its card and bursts
    // 2) rockets climb from the bottom and pop into a picture made of pixels that grows outward
    //    They pop in the open sky around the picture's card (below it on a phone, beside it on a wide screen).
    const top = HUD.topBottom(), half = S / 2 + 24;
    const room = { above: cy - half - top, below: h - (cy + half), side: w / 2 - half };
    let spots = [];
    if (room.side >= 170) {
      const l = (w / 2 - half) / 2, r = w - l;
      spots.push([l, top + (h - top) * 0.3], [r, top + (h - top) * 0.36], [l, top + (h - top) * 0.72], [r, top + (h - top) * 0.68]);
    }
    if (room.below >= 150) {
      const b = cy + half, H = room.below;
      spots.push([w * 0.27, b + H * 0.38], [w * 0.73, b + H * 0.32], [w * 0.5, b + H * 0.66]);
    }
    if (room.above >= 110) spots.push([w * 0.2, top + room.above * 0.5], [w * 0.8, top + room.above * 0.45]);
    if (spots.length < 3) spots.push([w * 0.25, cy - S * 0.25], [w * 0.75, cy - S * 0.3], [w * 0.5, cy + S * 0.3]);
    spots = spots.slice(0, 5);
    const shellSize = Math.max(9, Math.min(14, w / 30));
    const reach = Math.min(w, h, 700) * 0.3;
    const rings = squares.length < 40 ? [1, 0.7, 0.4] : squares.length < 100 ? [1, 0.6] : [1];
    let last = main;
    spots.forEach(([x, y], n) => {
      const at = 850 + n * 220, climb = 420;
      last = at + climb;
      const rocket = this.add.rectangle(x + (Math.random() - 0.5) * 40, h + 10, shellSize, shellSize, hex(THEME.sun)).setDepth(60).setVisible(false);
      this.tweens.add({
        targets: rocket, x, y, duration: climb, delay: at, ease: 'Cubic.Out',
        onStart: () => rocket.setVisible(true),
        onUpdate: () => { if (Math.random() < 0.5) pixel(rocket.x, rocket.y, shellSize * 0.6, hex(THEME.sun), 0, 6, 10, 350, 0); },
        onComplete: () => {
          rocket.destroy();
          Sfx.pop(n * 2); Sfx.buzz('light');   // a rocket pops
          for (const [dx, dy, col] of some(90)) {
            for (const k of rings) {
              const f = (2 * reach * k) / big, j = shellSize * 0.6;
              pixel(x + dx * 3, y + dy * 3, shellSize, col, dx * f + (Math.random() - 0.5) * j, dy * f + (Math.random() - 0.5) * j, 70, 1300 + Math.random() * 300, 0);
            }
          }
        },
      });
    });
    return last + 200;
  }

  // Shows the finished picture on a card. If `pic` is given it glides into place.
  // `hold`: the win card is about to cover this view, so its words and buttons wait for "Admire it".
  buildSolvedView(pic, still, hold) {
    const { w, h } = viewSize(this);
    const p = this.p;
    const { cols, rows } = puzzleSize(p);
    const headerH = HUD.topBottom();
    // the name, caption, oops line and buttons take about TEXT_H; the stacked layout has always centred on 150
    const TEXT_H = 210, textBlock = 150;
    // a short, wide screen (a phone on its side) can't fit the card above the words and buttons:
    // then the card goes on the left and the words and buttons on the right, so Next is always on screen
    const side = h - headerH < 2.2 * TEXT_H && w >= 1.4 * h;
    const S = side ? Math.max(60, Math.min(w * 0.4, (h - headerH - 24) / 1.16, 360))
      : Math.min(w * 0.72, (h - headerH) * 0.46, 360);
    const px = S / Math.max(cols, rows);
    const picW = cols * px, picH = rows * px;
    const cardPad = Math.max(16, S * 0.08);
    const cardW = picW + cardPad * 2;
    const cardH = picH + cardPad * 2;
    const cx = side ? w * 0.3 : w / 2;
    // beside the card: the words and buttons share the room to its right, so nothing overlaps it
    const right = cx + cardW / 2 + 12;
    const tx = side ? (right + w) / 2 : cx, tw = side ? Math.min(w - right - 12, 420) : Math.min(w - 40, 420);
    const top = side ? headerH + Math.max(8, (h - headerH - cardH) / 2)
      : headerH + Math.max(8, (h - headerH - cardH - textBlock) / 2);
    const cy = top + cardH / 2;

    HUD.setTitle(p.name);

    const card = this.add.graphics().setDepth(8);   // the finished picture hangs in a gold frame
    drawGoldFrame(card, cx - cardW / 2, cy - cardH / 2, cardW, cardH, cardPad * 0.62);

    const calm = still || calmMotion();
    this.picHome = { cx, cy, S, scale: pic ? S / (Math.max(this.C, this.R) * this.cell) : 1 };
    this.solvedCard = card;
    if (pic && calm) {
      pic.setPosition(cx, cy).setScale(S / (Math.max(this.C, this.R) * this.cell));
    } else if (pic) {
      card.setAlpha(0);
      this.tweens.add({ targets: card, alpha: 1, duration: 500, delay: 150 });
      const currentSize = Math.max(this.C, this.R) * this.cell;
      this.tweens.add({ targets: pic, x: cx, y: cy, scale: S / currentSize, duration: 700, ease: 'Cubic.InOut' });
    } else {
      const g = this.add.graphics().setDepth(10);
      drawPixelArt(g, p, cx - picW / 2, cy - picH / 2, px);
      this.tweens.add({ targets: g, y: { from: 6, to: 0 }, duration: 400, ease: 'Back.Out' });
    }

    // Gentle idle bob for the finished picture.
    const bobTarget = pic;
    if (bobTarget && !calm) {
      this.time.delayedCall(900, () => this.tweens.add({ targets: bobTarget, scale: bobTarget.scale * 1.03, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.InOut' }));
    }

    let y = side ? headerH + Math.max(8, (h - headerH - TEXT_H) / 2) + 10 : cy + cardH / 2 + 26;
    const delay = pic ? 650 : 0;
    const items = [];
    items.push(addText(this, tx, y, p.name, Math.min(30, w * 0.075), THEME.accent, {
      fontStyle: '600', knock: true,
    }).setOrigin(0.5, 0));
    y += Math.min(30, w * 0.075) * 1.35;
    items.push(addText(this, tx, y, p.caption, 15, THEME.inkSoft, {
      align: 'center', knock: true, wordWrap: { width: tw },
    }).setOrigin(0.5, 0));
    y += 44;
    // the same happy line for every solve, oops or not (Jaime, 2026-12-30)
    items.push(addText(this, tx, y, 'Solved it!', 14,
      '#9a6c00', { knock: true, fontStyle: '600' }).setOrigin(0.5, 0));
    y += 40;

    const next = this.nextIndex();
    const bw = Math.min(150, side ? (tw - 12) / 2 : (w - 48) / 2), bh = 46;
    const nextBtn = addButton(this, tx + bw / 2 + 6, y + bh / 2, bw, bh, next === null ? 'All done!' : 'Next  ›', {
      fill: THEME.accent, edge: THEME.cardEdge, shadow: THEME.accentDark, color: '#ffffff', size: 17,
      onClick: () => this.scene.start(next === null ? 'Select' : 'Play', next === null ? {} : { index: next }),
    });
    const againBtn = addButton(this, tx - bw / 2 - 6, y + bh / 2, bw, bh, 'Play again', {
      size: 16, onClick: () => this.restartPuzzle(),
    });
    items.push(nextBtn, againBtn);
    items.forEach((o) => o.setDepth(20).setAlpha(0));
    // After a win the card covers this view, so its words and buttons wait for "Admire it".
    this.revealSolved = () => {
      this.revealSolved = null;
      const d = pic ? 0 : delay;
      if (calm) { items.forEach((o) => o.setAlpha(1)); return; }
      items.forEach((o, k) => {
        this.tweens.add({ targets: o, alpha: 1, y: { from: o.y + 14, to: o.y }, duration: 380, delay: d + k * 90, ease: 'Back.Out' });
      });
      this.tweens.add({ targets: nextBtn, scale: { from: 1, to: 1.06 }, duration: 700, yoyo: true, repeat: -1, delay: d + 900, ease: 'Sine.InOut' });
    };
    if (!pic && !hold) this.revealSolved();
  }

  // The next puzzle that hasn't been solved yet (or simply the next one).
  nextIndex() {
    const n = PUZZLES.length;
    for (let k = 1; k <= n; k++) {
      const i = (this.index + k) % n;
      if (!Store.isSolved(PUZZLES[i].id)) return i;
    }
    return (this.index + 1) % n;   // every one solved: simply the next in order, so they can be played again
  }
}

// for the smoke robot (tools/smoke/hooks.json): open the first puzzle if need be, then fill in its picture
window.__picross = {
  solveIt() {
    const play = () => window.game && window.game.scene.getScene('Play');
    const solve = () => {
      const s = play(); if (!s || !s.scene.isActive() || s.locked || !s.sol) return 0;
      for (let r = 0; r < s.R; r++) for (let c = 0; c < s.C; c++) s.cells[r][c] = s.sol[r][c] ? FILLED : MARKED;
      s.afterChange(); return 1;
    };
    if (play() && play().scene.isActive()) return solve();
    window.game.scene.getScenes(true).forEach((x) => x.scene.stop()); window.game.scene.start('Play', { index: 0 });
    return new Promise((ok) => setTimeout(() => ok(solve()), 700));
  },
};
