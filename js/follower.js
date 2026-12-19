// follower.js: the "partner follows you" rules for Moss & Pip.
//
// This file has NO drawing code. It only decides where Moss and Pip end up.
// The room scene asks it "the player pressed Right, what happens?", gets back
// a little report ({ moved, swapped, pipMoved, ... }) and then plays the
// animations for it. Keeping the rules separate from the drawing is what makes
// the follower easy to reason about (and lets tools/solver.html test every
// room automatically using exactly the same rules).
//
// The four ideas, in the order the code below uses them:
//
//   1. TRAIL   When Moss steps, Pip steps into the square Moss just left.
//              That one rule is the whole "follows your footsteps" effect:
//              Pip always walks the exact path Moss walked, one step behind.
//
//   2. SWAP    If Moss walks into Pip, they trade squares. Without this, Pip
//              would block you forever in a 1-wide corridor when you turn round.
//
//   3. CATCH UP If Pip can't take the trail square (say Moss walked through
//              thorns, which Pip can't touch), Pip finds its OWN way back to
//              Moss with a breadth-first search, one square per turn.
//
//   4. STAY    The Stay button tells Pip to stop following and hold its spot
//              (handy for keeping a pressure plate pressed). Press it again
//              and Pip comes back using the catch-up search.
//
// A "turn" is: Moss tries to move, then Pip reacts, then gates update.
// When the player stands still, the scene calls Follow.idle() a few times a
// second so Pip can keep catching up even while Moss waits.

const DIRS = {
  up:    { x: 0,  y: -1 },
  down:  { x: 0,  y: 1 },
  left:  { x: -1, y: 0 },
  right: { x: 1,  y: 0 },
};
const DIR_NAMES = ['up', 'down', 'left', 'right'];

const Follow = {
  // ---------- Small helpers ----------

  same(a, b) { return a.x === b.x && a.y === b.y; },

  // True when two squares touch side by side (not diagonally).
  adjacent(a, b) { return Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1; },

  // Which way you'd face to go from square a to the neighbouring square b.
  dirBetween(a, b) {
    if (b.x > a.x) return 'right';
    if (b.x < a.x) return 'left';
    if (b.y > a.y) return 'down';
    return 'up';
  },

  // A fresh copy of the starting state of a room.
  //   moss, pip : { x, y, dir }
  //   staying   : true while Pip is holding its spot
  //   lantern   : true once this room's lantern has been picked up
  //   latched   : gates that have opened for good
  newState(room) {
    const s = {
      moss: { x: room.start.x, y: room.start.y, dir: 'down' },
      pip: { x: room.pipStart.x, y: room.pipStart.y, dir: 'down' },
      staying: false,
      lantern: !room.lantern,           // rooms without a lantern count as "got it"
      latched: {},
      open: {},
    };
    this.updateGates(room, s);
    return s;
  },

  // ---------- Who may stand where ----------

  // The single place that knows the tile rules. `who` is 'moss' or 'pip'.
  // Returns null if the square is fine, or a short reason word if not
  // (the scene turns that word into a speech bubble).
  blockedReason(room, state, who, x, y) {
    if (x < 0 || y < 0 || x >= room.w || y >= room.h) return 'wall';
    const t = room.grid[y][x];
    if (room.isBlocked && room.isBlocked(x, y)) return 'locked';
    if ('#oTk'.includes(t)) return 'wall';                 // walls, bushes, the big tree, signs
    if (t === '~' && who === 'moss') return 'water';       // Pip floats, Moss can't swim
    if (t === 't' && who === 'pip') return 'thorns';       // Moss's spines don't mind thorns
    if (t >= 'A' && t <= 'D' && !state.open[t]) return 'gate';
    return null;
  },

  canEnter(room, state, who, x, y) {
    return this.blockedReason(room, state, who, x, y) === null;
  },

  // ---------- Pressure plates and gates ----------

  // A gate (capital letter) is open while EVERY plate with the matching small
  // letter has someone standing on it. Gates listed in room.latch stay open
  // for good once they've opened. A gate never closes on someone standing in it.
  updateGates(room, state) {
    const opened = [];
    for (const g of room.gateGroups) {
      const plates = room.plates.filter(p => p.g === g.toLowerCase());
      const allPressed = plates.length > 0 && plates.every(p =>
        this.same(p, state.moss) || this.same(p, state.pip));
      const someoneInGate = room.gates.some(d => d.g === g &&
        (this.same(d, state.moss) || this.same(d, state.pip)));
      const was = !!state.open[g];
      if (allPressed && room.latch.includes(g)) state.latched[g] = true;
      state.open[g] = allPressed || !!state.latched[g] || someoneInGate;
      if (state.open[g] && !was) opened.push(g);
    }
    return opened;
  },

  // ---------- 3. CATCH UP: Pip finds its own way back ----------

  // Breadth-first search from Pip's square, over squares Pip can stand on,
  // to the nearest square that is right next to Moss. Returns Pip's FIRST
  // step along that shortest path, or null if Pip is already next to Moss or
  // there's no way through. (BFS = check all squares 1 step away, then all
  // squares 2 steps away, and so on; the first goal found is the closest.)
  catchUpStep(room, state) {
    const { moss, pip } = state;
    if (this.adjacent(moss, pip)) return null;
    const key = (x, y) => y * room.w + x;
    const cameFrom = new Map([[key(pip.x, pip.y), null]]);
    let frontier = [{ x: pip.x, y: pip.y }];
    while (frontier.length) {
      const next = [];
      for (const sq of frontier) {
        for (const d of DIR_NAMES) {
          const nx = sq.x + DIRS[d].x, ny = sq.y + DIRS[d].y;
          const k = key(nx, ny);
          if (cameFrom.has(k)) continue;
          if (nx === moss.x && ny === moss.y) continue;            // can't walk through Moss
          if (!this.canEnter(room, state, 'pip', nx, ny)) continue;
          cameFrom.set(k, sq);
          const here = { x: nx, y: ny };
          if (this.adjacent(here, moss)) {
            // Found the closest square next to Moss: walk the trail back
            // to find which square Pip should step onto first.
            let step = here;
            while (!this.same(cameFrom.get(key(step.x, step.y)), pip)) {
              step = cameFrom.get(key(step.x, step.y));
            }
            return step;
          }
          next.push(here);
        }
      }
      frontier = next;
    }
    return null;
  },

  // Moves Pip one catch-up step if it's following and not already beside Moss.
  // Fills in report.pipMoved / pipFrom when Pip moves.
  pipCatchUp(room, state, report) {
    if (state.staying) return;
    const step = this.catchUpStep(room, state);
    if (!step) {
      // Lost: Pip can't reach Moss at all right now.
      if (!this.adjacent(state.moss, state.pip)) report.pipStuck = true;
      return;
    }
    report.pipFrom = { x: state.pip.x, y: state.pip.y };
    state.pip.dir = this.dirBetween(state.pip, step);
    state.pip.x = step.x;
    state.pip.y = step.y;
    report.pipMoved = true;
  },

  // ---------- One turn: Moss tries to step in a direction ----------

  step(room, state, dirName) {
    const d = DIRS[dirName];
    const { moss, pip } = state;
    const from = { x: moss.x, y: moss.y };
    const to = { x: moss.x + d.x, y: moss.y + d.y };
    const report = { dir: dirName, mossFrom: from };
    moss.dir = dirName;                       // turn to face that way even if we can't go

    const reason = this.blockedReason(room, state, 'moss', to.x, to.y);
    if (reason) {
      report.bumped = reason;
      this.pipCatchUp(room, state, report);   // Moss bonked a wall; Pip can still catch up
      return this.finishTurn(room, state, report);
    }

    // ---- 2. SWAP: Moss walked into Pip ----
    if (this.same(to, pip)) {
      if (state.staying) { report.bumped = 'staying'; return this.finishTurn(room, state, report); }
      // Pip has to be allowed on Moss's square (no swapping Pip into thorns).
      const pipReason = this.blockedReason(room, state, 'pip', from.x, from.y);
      if (pipReason) { report.bumped = 'pip-' + pipReason; return this.finishTurn(room, state, report); }
      moss.x = to.x; moss.y = to.y;
      pip.x = from.x; pip.y = from.y;
      pip.dir = this.dirBetween(to, from);
      report.moved = true;
      report.swapped = true;
      report.pipMoved = true;
      report.pipFrom = { x: to.x, y: to.y };
      return this.finishTurn(room, state, report);
    }

    // Ordinary step.
    moss.x = to.x; moss.y = to.y;
    report.moved = true;

    // ---- 1. TRAIL: Pip steps into the square Moss just left ----
    // Pip was right behind Moss, so the old square is next to Pip. If Pip may
    // stand there, it simply steps in: that's the "follows your footsteps" rule.
    if (!state.staying) {
      if (this.adjacent(pip, from) && this.canEnter(room, state, 'pip', from.x, from.y)) {
        report.pipFrom = { x: pip.x, y: pip.y };
        pip.dir = this.dirBetween(pip, from);
        pip.x = from.x; pip.y = from.y;
        report.pipMoved = true;
      } else {
        // ---- 3. CATCH UP: the trail square is off limits, so Pip goes its own way ----
        this.pipCatchUp(room, state, report);
      }
    }
    return this.finishTurn(room, state, report);
  },

  // ---------- 4. STAY / COME ----------

  toggleStay(room, state) {
    state.staying = !state.staying;
    const report = { toggled: true, staying: state.staying };
    if (!state.staying) this.pipCatchUp(room, state, report);
    return this.finishTurn(room, state, report);
  },

  // Called while the player isn't pressing anything, so Pip keeps catching up.
  idle(room, state) {
    const report = { idle: true };
    this.pipCatchUp(room, state, report);
    return this.finishTurn(room, state, report);
  },

  // ---------- End of every turn: plates, lantern, exit ----------

  finishTurn(room, state, report) {
    report.opened = this.updateGates(room, state);
    // Pick up the lantern (either friend can grab it).
    if (!state.lantern && room.lantern &&
        (this.same(state.moss, room.lantern) || this.same(state.pip, room.lantern))) {
      state.lantern = true;
      report.gotLantern = true;
    }
    // Reaching the exit only counts with the lantern AND Pip right there too.
    if (room.exit && this.same(state.moss, room.exit)) {
      if (!state.lantern) report.exitNeeds = 'lantern';
      else if (!this.adjacent(state.moss, state.pip)) report.exitNeeds = 'pip';
      else report.complete = true;
    }
    return report;
  },
};

// Turns a room's text map into the data the rules use.
//   #  wall          .  floor        ,  grass        ~  water (Pip only)
//   t  thorns (Moss only)            o  bush (wall)  f  flowers (floor)
//   a-d  pressure plates             A-D  gates opened by the matching plates
//   E  exit          L  lantern      @  Moss starts  p  Pip starts
//   1-4  burrow doors in the glade   T  the big lantern tree   G  tree path
//   k  signpost
function parseRoom(def) {
  const rows = def.map;
  const room = {
    id: def.id, name: def.name, hint: def.hint,
    w: rows[0].length, h: rows.length,
    grid: [], plates: [], gates: [], gateGroups: [], entrances: [],
    latch: def.latch || '', lantern: null, exit: null, treeGate: null,
  };
  rows.forEach((line, y) => {
    let out = '';
    [...line].forEach((ch, x) => {
      let base = ch;
      if (ch === '@') { room.start = { x, y }; base = def.floor || '.'; }
      else if (ch === 'p') { room.pipStart = { x, y }; base = def.floor || '.'; }
      else if (ch === 'L') { room.lantern = { x, y }; base = def.floor || '.'; }
      else if (ch === 'E') room.exit = { x, y };
      else if (ch === 'G') room.treeGate = { x, y };
      else if (ch >= 'a' && ch <= 'd') room.plates.push({ x, y, g: ch });
      else if (ch >= 'A' && ch <= 'D') {
        room.gates.push({ x, y, g: ch });
        if (!room.gateGroups.includes(ch)) room.gateGroups.push(ch);
      } else if (ch >= '1' && ch <= '9') room.entrances.push({ x, y, n: +ch });
      out += base;
    });
    room.grid.push(out);
  });
  return room;
}

if (typeof module !== 'undefined') module.exports = { Follow, parseRoom, DIRS, DIR_NAMES };
