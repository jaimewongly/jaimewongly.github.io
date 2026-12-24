"""Snug Lunch: does every lunch, at every size, reach its win and play the feast?

    python snug-lunch/tools/check_wins.py [boxes-per-size, default 12]

Opens the game in one headless browser (the smoke robot's own little driver), and for every lunch at Easy, Medium
and Hard packs the first boxes with the answer, then
  - steps the feast (and the two shows no longer in the rotation, lid and bow and the picnic, so they keep
    working for the GIF tools) from start to end by hand, moving and still, with a different friend each time:
    any error fails, and so does a show whose length differs between boxes (every size lasts the same; bigger
    boxes go through their foods faster);
  - checks the game's list of shows is the feast alone;
  - for one box of each size, plays the win for real, each from a different old turn counter: the feast must be
    on screen ("Yummy!") and the card must follow.
Stops its browser and web server when done. Exit code 1 if anything failed.
"""
import json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(REPO, "tools", "smoke"))
import cdp  # noqa: E402

N = int(sys.argv[1]) if len(sys.argv) > 1 else 12
PORT = 8731

STEP = """(() => {
  const out = { bad: [], durs: {} }, cast = Object.keys(window.WINS_ART || { capy: 1 }), ce = console.error; let errs = [];
  console.error = (...a) => errs.push(a.map(String).join(" "));
  const host = document.getElementById("winHost"); host.hidden = false;
  for (let i = 0; i < %(n)d; i++) {
    BENTO.S.friend = cast[(i * 7 + %(salt)d) %% cast.length];
    BENTO.startGame({ pack: %(pack)s, band: %(band)s, i, seed: 1000 + i * 77 });
    const G = BENTO.G; if (!G) { out.bad.push([i, "no box"]); continue; }
    G.lv.solution.forEach((s) => { const k = G.pieces.findIndex((p) => !p.on && p.fp === s.fp); if (k >= 0) Object.assign(G.pieces[k], { r: s.r, x: s.x, y: s.y, on: true }); });
    if (G.pieces.some((p) => !p.on)) out.bad.push([i, "the answer doesn't fill the box"]);
    for (const id of ["feast", "lid", "picnic"]) for (const reduced of [false, true]) {
      errs = []; host.innerHTML = "";
      try {
        const sh = WINS.play(id, host, { friend: G.friend, name: "x", line: "Thank you so much!", reduced, manual: true, level: G.lv, pack: G.pack, newPhoto: i %% 2 === 0,
          pieces: G.pieces.map((p) => ({ fp: p.fp, food: p.food, r: p.r, x: p.x, y: p.y })) });
        if (!sh.dur) errs.push("the show didn't start");
        else { for (let t = 0; t <= sh.dur + 0.2; t += 0.11) sh.seek(t); (out.durs[id] = out.durs[id] || []).push(+sh.dur.toFixed(2)); }
        sh.skip();
      } catch (e) { errs.push(String((e && e.stack) || e)); }
      if (errs.length) out.bad.push([i, id, reduced ? "still" : "moving", G.friend, errs.join(" | ").slice(0, 400)]);
    }
    BENTO.toMenu();
  }
  host.hidden = true; host.innerHTML = ""; console.error = ce;
  return JSON.stringify(out);
})()"""

LIVE = """(async () => {
  BENTO.S.friend = "capy"; BENTO.S.winIdx = %(w)d;
  BENTO.startGame({ pack: %(pack)s, band: %(band)s, i: 0 }); BENTO.fill(99);
  const t0 = performance.now(), host = document.getElementById("winHost"), card = document.getElementById("endCard");
  let seen = 0, feast = false;
  while (card.hidden && performance.now() - t0 < 30000) { if (!host.hidden) { seen = Math.max(seen, host.querySelectorAll("svg *").length); feast = feast || host.textContent.includes("Yummy!"); } await new Promise((r) => setTimeout(r, 100)); }
  const out = { won: BENTO.G.won, seen, feast, card: !card.hidden, secs: +((performance.now() - t0) / 1000).toFixed(1) };
  BENTO.toMenu(); return JSON.stringify(out);
})()"""


def main():
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=REPO,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    b = cdp.Browser(cdp.find_browser(), port=9391)
    bad = 0
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=1, mobile=True)
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{PORT}/snug-lunch/index.html")
        for _ in range(60):
            time.sleep(0.5)
            if b.js("!!(window.BENTO_READY && window.WINS && window.BENTO)"):
                break
        time.sleep(1.5)
        b.js('document.getElementById("help").open && document.getElementById("help").close(); 1')
        packs, bands = json.loads(b.js("JSON.stringify([PZ.PACKS, PZ.BANDS])"))
        durs = {}
        for pack in packs:
            for band in bands:
                r = json.loads(b.js(STEP % dict(n=N, salt=len(pack), pack=json.dumps(pack), band=json.dumps(band)), timeout=300))
                for k, v in r["durs"].items():
                    durs.setdefault(k, {}).setdefault(band, []).extend(v)
                bad += len(r["bad"])
                print(f"{pack:10} {band:7} {N} boxes:", "ok" if not r["bad"] else "FAILED " + json.dumps(r["bad"])[:1200], flush=True)
        print("\nHow long each show lasts, in seconds (shortest to longest over every box tried):")
        for show, per in durs.items():
            line = ", ".join(f"{band} {min(v):.2f} to {max(v):.2f}" for band, v in per.items())
            every = [x for v in per.values() for x in v]
            same = max(every) - min(every) < 0.05
            if not same:
                bad += 1
            print(f"  {show:7} {line}  {'(the same everywhere)' if same else 'NOT the same on every size'}")
        shows = json.loads(b.js("JSON.stringify(WINS.list.map((s) => s.id))"))
        if shows != ["feast"]:
            bad += 1
        print("\nThe game's shows:", shows, "ok" if shows == ["feast"] else "FAILED: should be the feast alone")
        print("\nThe real win, one box of each size (breakfast, Capy), from old turn counters 1, 2 and 3:")
        for w, band in enumerate(bands, 1):
            o = json.loads(b.js(LIVE % dict(w=w, pack=json.dumps("breakfast"), band=json.dumps(band)), timeout=60))
            ok = o["won"] and o["seen"] > 20 and o["feast"] and o["card"]
            bad += 0 if ok else 1
            print(f"  {band:7}", "ok" if ok else "FAILED", o, flush=True)
        errs = [e for e in b.take_events() if e["method"] == "Runtime.exceptionThrown"]
        if errs:
            bad += len(errs); print("errors on the page:", json.dumps(errs)[:1200])
    finally:
        b.close(); srv.terminate()
    print("\nall good" if not bad else f"\n{bad} problem(s)")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
