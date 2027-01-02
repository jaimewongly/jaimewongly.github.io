"""Render arcade covers from covers.html (the one cover tool) with headless Edge.

  python arcade/tools/covers/render_covers.py all             every shown game in games.js -> arcade/img/<id>.jpg
  python arcade/tools/covers/render_covers.py marble-run ...  just these
  python arcade/tools/covers/render_covers.py --sq-boards ids    the SQUARE card views in SQ_BOARDS -> boards/sq-<id>.png
  python arcade/tools/covers/render_covers.py --boards [ids]  first re-capture the boards drawn live by a game's own
                                                              tools/cover-board.html (Trail Ride, Ducks Ahoy!) and the
                                                              ones taken from a game itself (Pocket Parlour); with ids,
                                                              only those games' boards
  --out DIR   write the covers somewhere else (to look before replacing)     --port N   (default 20610; the browser uses N+1)

Serves the repo on 127.0.0.1, so covers.html reads every game's real code (?code=). Then run
arcade/tools/og/make_og.py --install and arcade/tools/covers/check_covers.py.
"""
import base64, functools, http.server, os, sys, threading, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(REPO, "tools", "smoke")); sys.path.insert(0, HERE)
import cdp
from check_covers import games

# boards a game draws live with its own code: the page, and the element to capture
LIVE_BOARDS = {"trail-ride": ("trail-ride/tools/cover-board.html", "#board"), "bath-time": ("bath-time/tools/cover-board.html", "#board"), "orbit-cipher": ("orbit-cipher/tools/cover-board.html", "#board"), "turtle-tilt": ("turtle-tilt/tools/cover-board.html", "#board"), "rain-garden": ("rain-garden/tools/cover-board.html", "#board"), "shunting-yard": ("shunting-yard/tools/cover-board.html", "#board"), "raindrop-run": ("raindrop-run/tools/cover-board.html", "#board"), "sliding-vines": ("sliding-vines/tools/cover-board.html", "#board"), "word-square": ("word-square/tools/cover-board.html", "#board"), "garden-strands": ("garden-strands/tools/cover-board.html", "#board"), "just-a-splash": ("just-a-splash/tools/cover-board.html", "#board"), "trench-lights": ("trench-lights/tools/cover-board.html", "#board"), "hanagrams": ("hanagrams/tools/cover-board.html", "#board"), "vine-weaver": ("vine-weaver/tools/cover-board.html", "#board"), "seating-plan": ("seating-plan/tools/cover-board.html", "#board"), "weigh-in": ("arcade/tools/covers/weigh-in-board.html", "#board"), "icing-on-top": ("arcade/tools/covers/icing-on-top-board.html", "#board"), "galaxies": ("arcade/tools/covers/galaxies-board.html", "#board")}
LANDSCAPE = {"juice-junction": (844, 390), "sunny-slice": (844, 390)}
# boards taken from the game itself on a phone (390 x 844, 3x) through its own picture-capture switches (localhost only):
# the page, the set-up script, and a script returning the board's [x, y, w, h] on the page
GAME_BOARDS = {
    # Flea Market (Tile Garden until 2027-01-02): the Medium stall part cleared, fifteen pairs left (it can still be won), the
    # bottom left sold so the friend stands on the stall's floor. Box number -> the find in it
    "tile-garden": ("tile-garden/?layout=medium", """(() => { const m = {"3":"gnome","4":"robot","5":"rocking-horse","7":"teapot","33":"cowboy-hat","47":"fur-coat","10":"phone","13":"phone","37":"boot","55":"nesting-doll","51":"teapot","17":"pineapple","53":"typewriter","43":"snow-globe","23":"skate","27":"cuckoo","28":"flamingo","29":"cowboy-hat","8":"pineapple","39":"typewriter","42":"nesting-doll","16":"gnome","21":"boot","50":"fur-coat","14":"snow-globe","22":"skate","38":"rocking-horse","34":"robot","15":"flamingo","9":"cuckoo"}, id = Object.fromEntries(FINDS.map((f, i) => [f.id, i])), G = __tg.G; G.alive = G.alive.map((_, i) => i in m); G.kinds = G.kinds.map((_, i) => i in m ? id[m[i]] : 0); __tg.redraw(); return true; })()""", "[0, 222, 390, 418]"),
    # Tide Peekers: the beach mid-round, five creatures up, nobody in the pools the friend stands by
    "mole-pop": ("mole-pop/", """(() => { __mp.pose([[0, 'octopus'], [2, 'star'], [4, 'urchin'], [5, 'gold'], [7, 'crab']]); document.getElementById('sign').style.display = 'none'; return true; })()""",
                 "(() => { const r = document.getElementById('stage').getBoundingClientRect(); return [r.x + 3, r.y + 3, r.width - 6, r.height - 6]; })()"),
    # Clover Journal (2027-01-02): the specimen plate part swept (seed 42), one four-leaf pressed, the beetles wandering
    "clover-journal": ("clover-journal/?nohelp=1&seed=42", """(() => { localStorage.removeItem("cloverjournal.v1"); return __x.ready.then(() => { __x.sweepSome(.5, 3); __x.findOne(); document.getElementById("note").hidden = true; return true; }); })()""",
     """(() => { const r = document.getElementById('field').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()"""),
    # Castles in the Sky (2027-01-02, the Little Constellations reskin): a 7x7 part-built kingdom, a few castles done
    # (flags up, gold shields), shot with its sunset sky and mountains behind (the board has no frame of its own)
    "little-constellations": ("little-constellations/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close());
      if (HashiApp.game.puzzle.w !== 7) { document.querySelector('[data-size="7"]').click(); for (let i = 0; i < 40 && (HashiApp.game.puzzle.w !== 7 || !document.getElementById('loading').hidden); i++) await w(200); }
      await w(500); const A = HashiApp, gm = A.game, g = A.graph; const h = Hashi.hint(g, gm.counts.map(() => 0));
      let s = 5; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; h.answer.forEach((c, k) => { gm.counts[k] = c && rnd() < .8 ? c : 0; });
      Theme.onChange(); const bd = document.getElementById('buddy'); if (bd) bd.hidden = true; document.querySelectorAll('.typhoon, #typhoon, [id^=typhoon], [class*=typhoon]').forEach((e) => { e.hidden = true; e.style.display = 'none'; }); return true; })()""",
     """(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x - 6, r.y - 10, r.width + 12, r.height + 16]; })()""",
     """localStorage.setItem('hashi-bridges.v1', JSON.stringify({size: 7, diff: 'medium', seenHow: true, games: {}, best: {}}))"""),
    # Tartlet (2027-01-02, the Parcel Post reskin): a fresh 5x5 tart with all but two fruit slices cut, the patchwork showing
    "parcel-post": ("parcel-post/", """(() => { document.getElementById('help').hidden = true; __pp.solveIt(2); return true; })()""",
     """(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()"""),
    # Pyrotechnics (2027-01-01): a Medium small board (seed 5) half loaded, in chain order: the gold outlines are the mortars the
    # chain reaches so far, the big match lit up at the start
    "pyrotechnics": ("pyrotechnics/?nohelp&seed=5&size=small&diff=medium", """(() => { __pyro.demoMid(); return true; })()""",
     """(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()"""),
    # Juice Junction (2026-12-31, redone): the whole board with the three juice barrels and their taps on its left edge (the game
    # is landscape, so a phone on its side, 844 x 390), a fixed seed and a hand-laid board: red and yellow meet at a tee and pour on
    # as one ORANGE network, blue runs on its own below (glasses held still so nothing is served while it is shot)
    "juice-junction": ("juice-junction/?nohelp", """(() => { let q = 12; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; const j = __jj; j.demoMid(); const G = j.G; G.taps = ['red','yellow','blue']; G.cups = 16; G.reserve = {}; G.resRoute = {}; const ord = ['purple', 'orange', 'blue']; G.slots.forEach((c, s) => { if (c) { c.order = ord[s]; c.stale = false; c.pat = c.patMax * 0.7; c.mood = 'wait'; c.route = null; c.plan = null; } }); const P = {}; const set = (r, c, kind, rot) => { const t = G.grid[r * 8 + c]; t.kind = kind; t.rot = rot; t.sludge = false; P[r * 8 + c] = 1; };  set(0,0,'straight',1); set(0,1,'straight',1); set(0,2,'elbow',2); set(1,2,'straight',0); set(2,0,'straight',1); set(2,1,'straight',1); set(2,2,'tee',3); set(2,3,'elbow',3); set(1,3,'elbow',1); set(1,4,'straight',1); set(1,5,'elbow',2); set(2,5,'elbow',0); set(2,6,'straight',1); set(2,7,'straight',1);  set(4,0,'straight',1); set(4,1,'straight',1); set(4,2,'straight',1); set(4,3,'elbow',3); set(3,3,'elbow',1); set(3,4,'straight',1); set(3,5,'elbow',2); set(4,5,'elbow',0); set(4,6,'straight',1); set(4,7,'straight',1); G.grid.forEach((t, i) => { t.turnAt = -9; t.popAt = -9; }); j.settle(); j.settle(); G.slots.forEach((c) => { if (c) { c.stale = true; c.mood = 'wait'; } });  return JSON.stringify(G.slots.map((c) => c && c.order)); })()""",
     """[40, 44, 612, 338]"""),
    # Marble Machine (endless, 2026-12-31): bank machine 10 (a Medium one), two turns fixed, the jars part full, the marbles
    # streaming; the whole machine with its jars on the slim ledge
    "marble-run": ("marble-run/?machine=10", """(() => { MARBLE.fakeDone(9); MARBLE.demoMid(10, 2, 7); document.getElementById('helpBack').hidden = true; document.getElementById('hintLine').textContent = ''; return true; })()""",
     """(() => { const r = document.getElementById('bg').getBoundingClientRect(); return [r.x - 4, r.y - 4, r.width + 8, r.height + 8]; })()"""),
    # Cookie Box (glow-up 2026-12-31; re-take the same day, Jaime: fuller and bigger): the folded bakery box on a Hard
    # order, seven of nine cookies packed (hints), two doilies still to fill; cut tight round the box so it fills the cover
    # (the order card, friend and display case are set aside for the picture; a fixed order: Math.random held)
    "cookie-box": ("cookie-box/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); let q = 7; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; document.querySelector('#opts [data-opt="hard"]').click(); await w(900);
      document.getElementById('card').style.display = 'none'; document.getElementById('counter').style.display = 'none'; await w(500);
      for (let i = 0; i < 7; i++) { document.getElementById('hint-btn').click(); await w(700); } await w(800); document.getElementById('hint').textContent = ''; return true; })()""",
     """(() => { const a = document.getElementById('box').getBoundingClientRect(); return [a.left - 10, a.top - 10, a.width + 20, a.height + 20]; })()"""),
    # Cake Stacks (glow-up 2026-12-31): the oak display table, piped edge to pink valance, a Medium 4x4 nine cakes in
    "cake-stacks": ("cake-stacks/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); let q = 7; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      document.querySelector('#sizes [data-n="4"]').click(); await w(400); document.querySelector('#diffs [data-d="medium"]').click(); await w(400);
      document.getElementById('new-btn').click(); await w(900); for (let i = 0; i < 9; i++) { document.getElementById('hint-btn').click(); await w(250); }
      await w(600); document.querySelectorAll('.pick, .off').forEach(e => e.classList.remove('pick', 'off')); document.getElementById('hint').textContent = ''; return true; })()""",
     """(() => { const b = document.getElementById('board').getBoundingClientRect(); return [8, b.top - 6, 374, b.height + 28]; })()"""),
    # Lofty (glow-up 2026-12-31): the wicker basket rim with its sandbags, an Easy 6x6 sky with eight squares to go
    "balloon-heights": ("balloon-heights/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); let q = 11; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      document.querySelector('#sizes [data-n="6"]').click(); await w(400); document.querySelector('#diffs [data-d="easy"]').click(); await w(400);
      document.getElementById('new-btn').click(); await w(900); for (let i = 0; i < 14; i++) { document.getElementById('hint-btn').click(); await w(250); }
      await w(600); document.querySelectorAll('.pick, .off').forEach(e => e.classList.remove('pick', 'off')); document.getElementById('hint').textContent = ''; return true; })()""",
     """(() => { const a = document.getElementById('board-wrap').getBoundingClientRect(); return [0, a.top, 390, a.height]; })()"""),
    # Two by Two (glow-up 2026-12-31): the Sea Friends rope crate of glassy rock pools, a tidy late game (a set save)
    "double-bubble": ("double-bubble/", """(() => { document.querySelectorAll('.how, .toast').forEach(e => e.hidden = true); return true; })()""",
     """(() => { const a = document.getElementById('board').getBoundingClientRect(); return [a.left - 3, a.top - 3, a.width + 6, a.height + 6]; })()""",
     """localStorage.setItem('fins-frosting-v1', JSON.stringify({ settings: { theme: 'fish', best: 0, sound: false, found: { fish: 11, cupcake: 11 } }, state: { tiles: [{"level":1,"r":0,"c":3},{"level":1,"r":1,"c":0},{"level":2,"r":1,"c":2},{"level":2,"r":2,"c":0},{"level":3,"r":2,"c":1},{"level":4,"r":2,"c":2},{"level":5,"r":2,"c":3},{"level":9,"r":3,"c":0},{"level":8,"r":3,"c":1},{"level":7,"r":3,"c":2},{"level":6,"r":3,"c":3}], score: 5120, won: true, keepGoing: true }, history: [] }))"""),
    # Strata (2026-12-30; the endless dig 2026-12-31): a fresh Medium dig in the Ice Age's bold rocks with three rows risen,
    # one crumble in (a fossil, specials and the dashed bedrock line)
    "strata": ("strata/", """(async () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); __strata.bg('eras'); let q = +(new URLSearchParams(location.search).get('seed') || 11); Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; __strata.fresh(); await __strata.rise(3); await __strata.taps(1);
      document.querySelectorAll('.tip, .hint, .pts, .hand, .hot, .crack, .run, .find, .rowchip, .era-card, .gout, .gprev').forEach(e => e.remove()); return true; })()""",
     """(() => { const r = document.getElementById('cliff').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; })()"""),
    # Fish Tanks (glow-up 3, 2026-12-31): an 8x8 Easy board mid-solve (seven tanks filled, a few Air marks, three to go) on
    # the pale butter wall, and the walnut shelf with the fern, net, flake tin, lit tank and air pump lifted up under the
    # board (the Water/Air switch, the buttons and the status line hidden for the picture); a fixed puzzle from a set seed
    "fish-tanks": ("fish-tanks/", """(async () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.activeElement && document.activeElement.blur();
      document.querySelector('.tools').style.visibility = 'hidden'; document.getElementById('status').style.visibility = 'hidden';
      const P = document.querySelector('.sea-bg .ps-props'), S = document.querySelector('.sea-bg .ps-shelf2'), w = document.getElementById('boardWrap').getBoundingClientRect();
      const h = P.getBoundingClientRect().height, top = Math.round(w.bottom + 52), sh = top + h - 15;
      P.style.bottom = (innerHeight - top - h) + 'px'; S.style.bottom = (innerHeight - sh - 20) + 'px';
      window.__clip = [0, w.top - 4, document.documentElement.clientWidth, sh + 20 - (w.top - 4)]; return true; })()""",
     """window.__clip""",
     """(() => {  const N = 8, d = "easy", p = TankGen.generate(N, d, 20261231);  const regions = [...Array(N)].map((_, r) => p.r.slice(r * N, r * N + N).split(""));  const b = new TankGen.Board(regions), res = TankGen.solve(b, b.targets(p.rows, p.cols));  const sol = {}; for (const [t, i] of b.idx) sol[t] = res.levels[i];  const tanks = {}; regions.forEach((row, r) => row.forEach((t, c) => { (tanks[t] ||= { bot: r, cells: [] }); tanks[t].bot = Math.max(tanks[t].bot, r); tanks[t].cells.push([r, c]); }));  const ids = Object.keys(tanks).sort(), lv = {}, air = [];  const leave = new Set(ids.filter((_, i) => i % 3 === 1));  for (const t of ids) {   lv[t] = leave.has(t) ? tanks[t].bot + 1 : sol[t];   if (!leave.has(t)) for (const [r, c] of tanks[t].cells) if (r < sol[t] && (r + c) % 2 === 0) air.push(r + "," + c);  }  const k = N + "-" + d;  const save = { seenHow: true, size: String(N), diff: d, colours: true, endless: { [k]: { cur: p, n: 12 } }, progress: { ["endless-" + k]: { lv, air, t: 214 } }, ready: {} };  localStorage.setItem("fishtanks.v1", JSON.stringify(save));  return [ids.length, [...leave].join("")]; })()"""),
    # Hamster Tubes (glow-up 2026-12-31): a tidy Easy board two tiles from done in the game's own room, from the
    # status strip down to the dresser top: the shelf with the seed jar, books, the framed sunflower and
    # the pea shoots (Carley's photo moves to the cover's wall, covers.html, so the phone shelf's middle crop keeps her), the honey-wood cage, and the wheel and seed sack on the dresser (a fixed puzzle: Math.random held)
    "hamster-tubes": ("hamster-tubes/", """(async () => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); Math.random = () => 0.3;
      document.getElementById('new-btn').click(); await new Promise(r => setTimeout(r, 1500));
      const p = __tubes.puz, TB = window.Tubes, cells = [...document.querySelectorAll('#board .cell')], leave = [3, 15, 22];
      for (let i = 0; i < p.sol.length; i++) { if (i === p.bowl || leave.includes(i)) continue;
        let k = 0; while (k < 4 && TB.rot(p.start[i], k) !== p.sol[i]) k++;
        for (let j = 0; j < k; j++) { const r = cells[i].getBoundingClientRect(), o = { bubbles: true, clientX: r.x + 5, clientY: r.y + 5, pointerId: 1, button: 0 };
          cells[i].dispatchEvent(new PointerEvent('pointerdown', o)); cells[i].dispatchEvent(new PointerEvent('pointerup', o)); } }
      await new Promise(r => setTimeout(r, 900)); document.activeElement && document.activeElement.blur();
      const ph = document.getElementById('ht-photo'); if (ph) ph.remove(); return true; })()""",
     """(() => { const s = document.querySelector('.hs-strip').getBoundingClientRect(), z = window.__zoomRegions.filter((q) => q.label !== 'Carley photo');
      const y0 = s.bottom + 4, y1 = Math.max(...z.map((q) => q.y + q.h)) - 2; return [0, y0, document.documentElement.clientWidth, y1 - y0]; })()"""),
    # Pocket Parlour (2026-12-29, Jaime: the whole table, pockets and rails, not cut off): the upright phone table mid-game
    "billiards": ("billiards/", """(() => { __bl.startClear(15); document.querySelectorAll('dialog[open]').forEach(d => d.close());
      const T = __bl.T, at = {0: [.22, .55], 1: [.55, .28], 3: [.62, .7], 5: [.78, .3], 6: [.86, .52], 8: [.6, .42], 9: [.66, .52], 11: [.47, .8], 12: [.35, .22]};
      __bl.pose(Object.entries(at).map(([n, [x, y]]) => [+n, T.W * x, T.H * y]), null);
      const c = __bl.G.balls[0], t = __bl.G.balls.find((b) => b.n === 3);
      __bl.aimAt(Math.atan2(t.y - c.y, t.x - c.x) * 180 / Math.PI, 0.55); return true; })()""",
     """(() => { const T = __bl.T, R = 60, cv = document.getElementById('cv').getBoundingClientRect(), a = __bl.map(-R, -R), z = __bl.map(T.W + R, T.H + R);
      return [Math.min(a[0], z[0]) + cv.left, Math.min(a[1], z[1]) + cv.top, Math.abs(z[0] - a[0]), Math.abs(z[1] - a[1])]; })()"""),
}
# SQUARE card views (Jaime 2027-01-02, the square cards): a square shot from the game for games whose board capture has no
# good square (a tall or wide board, or an action game's best moment). Same fields as GAME_BOARDS (page, set-up script or
# "", a script returning [x, y, w, h], optional save script); the rect is made square round its centre (so a tall board
# takes in the game's own surroundings at its sides) and written to boards/sq-<id>.png. Run: render_covers.py --sq-boards <id>
# then square/make_squares.py <id>. The covers and share pictures never use these.
SQVIEW = {"dress-up": (1180, 1100), "tile-garden": (460, 844)} | {i: (600, 844) for i in ("hive-five", "stained-glass", "hamster-tubes", "marble-run", "clover-journal", "pyrotechnics", "raindrop-run", "vine-weaver", "galaxies", "jazz-jam", "word-square")}   # a square view's phone size when it isn't 390 x 844 (a wider page lets a tall board show its own surroundings)
def R(sel, pad=0):
    return "(() => { const r = document.querySelector('%s').getBoundingClientRect(); return [r.x - %d, r.y - %d, r.width + %d, r.height + %d]; })()" % (sel, pad, pad, 2 * pad, 2 * pad)
SQ_BOARDS = {
    # Flea Market: the same part-cleared stall, filling the square from the string of bulbs to the counter
    "tile-garden": ("tile-garden/?layout=medium", GAME_BOARDS["tile-garden"][1], "[0, 204, 460, 460]"),
    # Sunny Slice: the kitchen without its own Lion (he is the card's friend, and two lions read as a mistake)
    "sunny-slice": ("sunny-slice-pizzeria/?shot=kitchen", "(() => { game.scene.getScenes(true).forEach(s => { if (s.chefC) s.chefC.setVisible(false); if (s.hands) s.hands.length = 0; }); return true; })()", "[250, 68, 320, 320]"),
    # Little Pinball: the carousel half of the table filling the square, ball in play
    "little-pinball": ("little-pinball/", """(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); __pb.manual = true; __pb.place(236, 330); __pb.draw(); return true; })()""", "[34, 268, 326, 326]"),
    # Tide Peekers: the sea and two rows of pools filling the square, dry sand where the friend stands
    "mole-pop": ("mole-pop/", """(() => { __mp.pose([[1, 'urchin'], [2, 'star'], [4, 'octopus'], [5, 'gold']]); document.querySelectorAll('.mp-cell').forEach((c, i) => { if (i === 0 || i === 3) c.style.display = 'none'; }); document.querySelector('.tp-light').style.display = 'none'; document.getElementById('sign').style.display = 'none'; return true; })()""", "[16, 246, 358, 358]"),
    # Jazz Jam: the band on its stage. The card's friend is Lion with his bass, so the stage's own Lion steps off, and so does
    # Luigi, who would be hidden behind him
    "jazz-jam": ("jazz-jam/?nohelp", """(() => { const s = document.querySelector('#stage svg'), q = (w) => s.querySelector('.jz-p[data-who="' + w + '"]');
      q('lion').style.display = 'none'; q('luigi').style.display = 'none'; s.querySelectorAll('.jz-solo[data-c="lion"], .jz-solo[data-c="luigi"]').forEach((e) => { e.style.display = 'none'; }); return true; })()""", "(() => { const r = document.querySelector('#stage svg').getBoundingClientRect(), h = r.height - 6; return [r.x + r.width * 0.25, r.y + 3, h, h]; })()"),
    # Word Square Garden: a few loose letters planted, no whole words (Jaime: "STEW / WIPE" read strangely)
    "word-square": ("word-square/tools/cover-board.html?scatter=1", "", R('#board', -14)),
    # Dress-Up Closet: nine different outfits from the rack, on Tumble, close up (body wear, not a wall of his own heads)
    "dress-up": ("dress-up/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)), hit = (s, t) => { const e = [...document.querySelectorAll(s)].find(e => e.textContent.trim().endsWith(t)); if (e) e.click(); };
      hit('button', "Let's dress up"); await w(400); hit('.tab', 'Outfit'); await w(500);
      const want = ['Overalls, tomato', 'Sundress, butter', 'Varsity jacket, teal', 'Cardigan, coral', 'Pinafore, berry', 'Red-striped tee, denim', 'Smock dress, sky', 'Patissier apron', 'Vest, mustard'];
      const all = [...document.querySelectorAll('.tile')], keep = want.map(t => all.find(e => e.textContent.includes(t))).filter(Boolean), box = all[0].parentElement;
      all.forEach(e => { if (!keep.includes(e)) e.style.display = 'none'; }); keep.forEach(e => box.appendChild(e));
      box.id = 'sqbox'; box.style.cssText += ';display:grid;grid-template-columns:repeat(3,128px);gap:10px;width:404px;max-height:none;overflow:visible';
      keep.forEach(e => [...e.children].forEach(c => { if (!c.querySelector('svg') && c.tagName !== 'svg') c.style.display = 'none'; }));
      scrollTo(0, 0); await w(500); return true; })()""",
     "(() => { const b = [...document.querySelectorAll('#sqbox .tile')].filter(e => e.offsetWidth).map(e => e.getBoundingClientRect()), x = Math.min(...b.map(r => r.left)), y = Math.min(...b.map(r => r.top)), X = Math.max(...b.map(r => r.right)), Y = Math.max(...b.map(r => r.bottom)); return [x - 5, y - 5, X - x + 10, Y - y + 10]; })()"),
    # Many Monsters: a puzzle with orange and lawn bottom left, so the purple Grave Wraith stands out
    "galaxies": ("arcade/tools/covers/galaxies-board.html?seed=7", "", R('#board', -11)),
    "juice-junction": ("juice-junction/?nohelp", GAME_BOARDS["juice-junction"][1] + ";document.querySelector('header.hf').style.visibility='hidden'", "[454, 0, 390, 390]"),
    "hive-five": ("hive-five/", "(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); __hive.demoMid(); return true; })()", "(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x + r.width / 2 - 186, r.y + 20, 372, r.height - 20]; })()"),
    "stained-glass": ("stained-glass/?demo=mid&seed=23&diff=hard&size=large", "1", R('#board-wrap')),
    # Best in Show (weigh-in): both scales on the page, most beetles weighed in, two left to find
    "weigh-in": ("weigh-in/?nohelp=1", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); const hc = document.getElementById('how-close'); if (hc) hc.click(); const hm = document.getElementById('how-modal'); if (hm) hm.hidden = true; await w(400); let q = 3; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; document.getElementById('new-btn').click(); await w(900);
      const W = __weigh, p = W.game.puzzle, ord = p.order.slice(0, p.order.length - 1); for (const i of ord) { W.pick(i); await w(60); W.setVal(p.w[i]); await w(60); }
      W.pick(p.order[p.order.length - 1]); await w(900); return true; })()""",
     """(() => { const r = document.getElementById('shelf').getBoundingClientRect(); return [r.x, r.y - 10, r.width, r.width]; })()"""),
    # Merry Rounds (carousel): the rainbow with its sky and bunting, a few hint swipes in (not scrambled, not done)
    "carousel": ("carousel/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); const m = document.getElementById('help'); if (m) m.hidden = true;
      document.querySelector('#diffs [data-diff="hard"]').click(); await w(500); document.getElementById('new-btn').click(); await w(1200);
      for (let i = 0; i < 4; i++) { const mv = __merry.hintMove(); if (!mv) break; __merry.request(mv[0], mv[1]); await w(1100); } document.getElementById('hint').textContent = ''; return true; })()""",
     """(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x - 14, r.y, r.width + 28, r.height]; })()"""),
    # Lantern Festival: the festival street's lantern wall, a 7x7 Easy yard with a few lanterns hung (hints), lit squares glowing
    "lantern-festival": ("lantern-festival/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); const h = document.getElementById('how'); if (h) { h.hidden = true; h.style.display = 'none'; }
      let q = 5; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; };
      for (let i = 0; i < 6; i++) { document.getElementById('hintBtn').click(); await w(1300); } await w(800); const t = document.getElementById('tip'); if (t) t.hidden = true; return true; })()""",
     """(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x - 6, r.y - 6, r.width + 12, r.height + 12]; })()"""),
    # Choo-Choo Circuit: a 5x5 Easy loop, track half laid (hints), the whole board on its wooden frame
    "slitherlink": ("slitherlink/", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close()); const h = document.getElementById('help'); if (h) h.hidden = true;
      for (let i = 0; i < 13; i++) { document.getElementById('hint-btn').click(); await w(500); } await w(800); document.getElementById('hint').textContent = ''; return true; })()""",
     """(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x - 8, r.y - 8, r.width + 16, r.height + 16]; })()"""),
    # Four's Company: Puzzle #1, the "___ Cat" group found (its coloured row on top), two words of the next picked
    "fours-company": ("fours-company/#1", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); let q = 9; Math.random = () => { q = (q * 16807) % 2147483647; return q / 2147483647; }; const hc = document.getElementById('helpClose'); if (hc) hc.click(); await w(400);
      const tap = async (ws) => { for (const x of ws) { const t = document.querySelector('.tile[data-word="' + x + '"]'); if (t) t.click(); await w(250); } };
      await tap(['ALLEY', 'TOM', 'COOL', 'FAT']); document.getElementById('submitBtn').click(); await w(2200);
      await tap(['FIRE BREATHING', 'CLOWN']); await w(600); document.getElementById('toast').hidden = true; for (const e of document.querySelectorAll('body *')) if (/^\\s*Mistakes left/i.test(e.textContent) && e.textContent.length < 60) e.style.visibility = 'hidden'; return true; })()""",
     """(() => { const r = document.getElementById('board').getBoundingClientRect(); return [r.x, r.y - 6, r.width, r.width]; })()""",
     """localStorage.setItem('fours-company-seen-help', '1')"""),
    # Trench Lights: the mid-dive moment (Easy, seed 7, the demo the board capture uses): the lantern-jelly field across the top,
    # the coelacanth drifting to the right of the square (the friend stands left), the aim dots rising
    "trench-lights": ("trench-lights/?nohelp&demo=mid", """(() => { const f = __tl.S.fishBg; if (f) { f.x = 272; f.y = 535; f.s = 0.8; } return true; })()""",
     """[0, 214, 390, 390]"""),
    # Teeny Golf: Space hole 6 (the L-shaped course past the crater to the rocket), one stroke in, the ball out in the open room
    # heading for the rocket's hole; the square takes the top room and its corner (the rest of the course runs off below)
    "teeny-golf": ("teeny-golf/?nohelp", """(async () => { const w = (ms) => new Promise(r => setTimeout(r, ms)); document.querySelectorAll('dialog[open]').forEach(d => d.close());
      __tg.startWorld('space'); await w(900); document.querySelectorAll('dialog[open]').forEach(d => d.close()); __tg.loadHole(5, { x: 150, y: 118, strokes: 1 }); await w(1200); return true; })()""",
     """(() => { const r = document.getElementById('cv').getBoundingClientRect(); return [r.x, r.y, r.width, r.width]; })()"""),
}

for _i in ("hamster-tubes", "marble-run", "clover-journal", "pyrotechnics"): SQ_BOARDS[_i] = GAME_BOARDS[_i]
SQ_BOARDS["hamster-tubes"] = SQ_BOARDS["hamster-tubes"][:2] + (R('#board', 40),)   # the cover's own mid-game set-up; the square is taken round the board's centre on a wider page
SQ_BOARDS["raindrop-run"] = ("raindrop-run/?demo=mid&seed=1&size=small&diff=medium&nohelp", "(() => { document.querySelectorAll('.modal, dialog').forEach(d => { d.hidden = true; if (d.open) d.close(); }); __rain.letItRain(); return true; })()", R('#board-wrap'))
SQ_BOARDS["vine-weaver"] = ("vine-weaver/", "(() => { const h = document.getElementById('help'); if (h && h.open) h.close(); const s = __vine.state(); __vine.play(s.sol.slice(0, Math.round(s.sol.length * 0.66))); document.querySelectorAll('.say, #legend').forEach(e => { e.style.visibility = 'hidden'; }); return true; })()", R('#boardWrap'))


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def end_headers(self):
        self.send_header("Cache-Control", "no-store"); super().end_headers()


def wait_ready(b, secs=20):
    t0 = time.time()
    while time.time() - t0 < secs:
        time.sleep(0.3)
        try:
            if b.js("document.title") == "ready": return True
        except Exception: pass
    return False


def errors(b):
    b.pump(); out = []
    for m in b.take_events():
        if m.get("method") == "Runtime.exceptionThrown": out.append(m["params"]["exceptionDetails"].get("exception", {}).get("description", "")[:200])
        elif m.get("method") == "Log.entryAdded" and m["params"]["entry"]["level"] == "error" and not m["params"]["entry"].get("url", "").endswith("favicon.ico"): out.append(m["params"]["entry"]["text"][:120] + " " + m["params"]["entry"].get("url", "")[-90:])
    return out


def main():
    a = sys.argv[1:]
    out = os.path.join(REPO, "arcade", "img"); port = 20610; ids = []
    if "--out" in a: i = a.index("--out"); out = a[i + 1]; del a[i:i + 2]
    if "--port" in a: i = a.index("--port"); port = int(a[i + 1]); del a[i:i + 2]
    boards = "--boards" in a; a = [x for x in a if x != "--boards"]
    sqb = "--sq-boards" in a; a = [x for x in a if x != "--sq-boards"]
    for x in a: ids += [g["id"] for g in games() if not g["hidden"]] if x == "all" else x.split(",")
    os.makedirs(out, exist_ok=True)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=REPO))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = cdp.Browser(cdp.find_browser(), port=port + 1)
    bad = 0
    try:
        b.cmd("Page.enable"); b.cmd("Runtime.enable"); b.cmd("Log.enable")
        if boards:
            b.cmd("Emulation.setDeviceMetricsOverride", width=900, height=900, deviceScaleFactor=2, mobile=False)
            b.cmd("Emulation.setDefaultBackgroundColorOverride", color={"r": 0, "g": 0, "b": 0, "a": 0})
            for id, (page, sel) in LIVE_BOARDS.items():
                if ids and id not in ids: continue   # with ids named, only their boards are re-captured
                b.take_events(); b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{page}")
                ok = wait_ready(b); time.sleep(0.8)
                r = b.js(f"(() => {{ const r = document.querySelector('{sel}').getBoundingClientRect(); return [r.x, r.y, r.width, r.height]; }})()")
                shot = b.cmd("Page.captureScreenshot", format="png", clip={"x": r[0], "y": r[1], "width": r[2], "height": r[3], "scale": 1})
                open(os.path.join(HERE, "boards", id + ".png"), "wb").write(base64.b64decode(shot["data"]))
                e = errors(b); print("board", id, "ok" if ok and not e else (e or "not ready"), flush=True)
            b.cmd("Emulation.setDefaultBackgroundColorOverride")
            for id, (page, setup, rect, *pre) in GAME_BOARDS.items():
                if ids and id not in ids: continue
                vw, vh = LANDSCAPE.get(id, (390, 844))   # a landscape game is shot on its side
                b.cmd("Emulation.setDeviceMetricsOverride", width=vw, height=vh, deviceScaleFactor=3, mobile=True)
                b.take_events(); b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{page}")
                time.sleep(4)
                if pre:   # an optional 4th script: sets the game's save up, then the page is loaded again to open it
                    b.js(pre[0]); b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{page}"); time.sleep(4)
                b.js(setup); time.sleep(1.5)
                r = b.js(rect)
                shot = b.cmd("Page.captureScreenshot", format="png", clip={"x": r[0], "y": r[1], "width": r[2], "height": r[3], "scale": 1})
                open(os.path.join(HERE, "boards", id + ".png"), "wb").write(base64.b64decode(shot["data"]))
                e = errors(b); print("board", id, "ok" if not e else e, flush=True)
        if sqb:   # the SQUARE card views (boards/sq-<id>.png, used by square/make_squares.py instead of the board)
            for id, (page, setup, rect, *pre) in SQ_BOARDS.items():
                if ids and id not in ids: continue
                vw, vh = SQVIEW.get(id) or LANDSCAPE.get(id, (390, 844))
                b.cmd("Emulation.setDeviceMetricsOverride", width=vw, height=vh, deviceScaleFactor=3, mobile=True)
                b.take_events(); b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{page}")
                time.sleep(4)
                if pre:
                    b.js(pre[0]); b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{page}"); time.sleep(4)
                if setup: b.js(setup); time.sleep(1.5)
                x, y, w, h = b.js(rect)
                s = max(w, h); x, y = x + w / 2 - s / 2, y + h / 2 - s / 2   # made square round the rect's centre
                if os.environ.get('SQFREE'): x, y, s = x + (s - w) / 2, y + (s - h) / 2, None   # debug: the rect as given
                if s: x = max(0, min(x, vw - s)); y = max(0, min(y, vh - s)); s = min(s, vw, vh)
                shot = b.cmd("Page.captureScreenshot", format="png", clip={"x": x, "y": y, "width": s or w, "height": s or h, "scale": 1})
                open(os.path.join(HERE, "boards", "sq-" + id + ".png"), "wb").write(base64.b64decode(shot["data"]))
                e = errors(b); print("square view", id, "ok" if not e else e, flush=True)
            if not boards: ids = []   # --sq-boards alone: only the square views, no covers
        if boards:   # the boards now match the games' current look: stamp them for check_covers' stale warning
            try:
                import check_covers
                check_covers.stamp([i for i in (ids or list(LIVE_BOARDS) + list(GAME_BOARDS)) if i in LIVE_BOARDS or i in GAME_BOARDS])
            except Exception as ex: print("stamp skipped:", ex)
        b.cmd("Emulation.setDeviceMetricsOverride", width=480, height=480, deviceScaleFactor=1, mobile=False)
        for id in ids:
            b.take_events()
            b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/arcade/tools/covers/covers.html?c={id}&code=http://127.0.0.1:{port}/")
            ok = wait_ready(b); time.sleep(1.2)
            e = errors(b)
            shot = b.cmd("Page.captureScreenshot", format="jpeg", quality=90)
            open(os.path.join(out, id + ".jpg"), "wb").write(base64.b64decode(shot["data"]))
            if e or not ok: bad += 1
            print(id, "ok" if ok and not e else (e or "not ready"), flush=True)
    finally:
        b.close(); srv.shutdown()
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
