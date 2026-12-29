"""Measure how hard each Teeny Golf hole in one is, on the live game code (../../js/). Headless, no game file changes.

    python tools/ace-bench/run_bench.py                         every hole (slow: about half an hour)
    python tools/ace-bench/run_bench.py --holes space:3,choc:4  just these (the hole number counts from 0)
    python tools/ace-bench/run_bench.py --quick                 lighter settings, for a first look
    then: python analyze.py   (from this folder) ranks them into out/rows.json

Writes out/base.json (one result per hole) and out/meta.json (each hole's name, par, tee, cup and part kinds).
Starts serve.py and one headless Edge or Chrome (via the smoke robot's cdp.py) on 127.0.0.1, and stops both.
"""
import argparse, json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(os.path.dirname(HERE)))
sys.path.insert(0, os.path.join(REPO, "tools", "smoke"))
import cdp  # noqa: E402


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--holes", help="wid:i,wid:i (i from 0); default every hole")
    ap.add_argument("--quick", action="store_true", help="phases 4, cand 20, samples 100 (the fix-search settings)")
    ap.add_argument("--fwd", type=float, help="only aims within this many degrees of the cup (the 'forward rate' run used 100)")
    ap.add_argument("--workers", type=int, default=4, help="web workers in the one browser (default 4)")
    ap.add_argument("--port", type=int, default=8765, help="the bench's web server port")
    ap.add_argument("--cdp-port", type=int, default=0, help="the browser's debugging port (default: port + 1)")
    ap.add_argument("--out", default="base.json", help="file name in out/ (default base.json)")
    ap.add_argument("--mode", default="measure", choices=["measure", "par", "tunnel"], help="measure: the ace bench; par: the par bench (an ordinary player's scores); tunnel: hard putts never cross a wall")
    ap.add_argument("--trials", type=int, default=10, help="par bench: rounds per hole")
    ap.add_argument("--pmax", type=float, help="the hardest putt to try (default the game's PH.PMAX; 1 = the old full ring)")
    a = ap.parse_args()
    opts = {"phases": 4, "cand": 20, "samples": 100} if a.quick else {}
    if a.fwd: opts["fwd"] = a.fwd
    if a.pmax: opts["pmax"] = a.pmax
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    srv = subprocess.Popen([sys.executable, os.path.join(HERE, "serve.py"), str(a.port)])
    b = None
    try:
        time.sleep(1)
        b = cdp.Browser(cdp.find_browser(None), a.cdp_port or a.port + 1)
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{a.port}/tools/ace-bench/bench.html")
        for _ in range(60):
            time.sleep(0.5)
            if b.js("!!(window.BENCH && window.JOBS && window.TG_WORLDS)"): break
        else:
            raise SystemExit("the bench page didn't load (is ../../js/physics.js there?)")
        meta = b.js("JSON.stringify(META())")
        with open(os.path.join(HERE, "out", "meta.json"), "w", encoding="utf-8") as f:
            f.write(meta)
        if a.mode == "par": opts["trials"] = a.trials
        n = b.js(f"window.__jobs = JOBS({json.dumps(a.holes)}, {json.dumps(opts)}).map((j) => ({{ ...j, mode: {json.dumps({'measure': 'measure', 'par': 'parBot', 'tunnel': 'tunnel'}[a.mode])} }})); window.__jobs.length")
        print(f"{n} hole(s), {a.workers} workers, settings {opts or 'full'}", flush=True)
        b.js(f"window.__done = null; RUN(window.__jobs, {a.workers}).then((r) => {{ window.__done = JSON.stringify(r); }}); 1")
        t0, last = time.time(), -1
        while True:
            time.sleep(2)
            done = b.js("window.STATUS ? window.STATUS.done : 0")
            if done != last:
                print(f"  {done}/{n}  {round(time.time() - t0)} s", flush=True); last = done
            if b.js("window.__done !== null"): break
        res = json.loads(b.js("window.__done", timeout=120))
        with open(os.path.join(HERE, "out", a.out), "w", encoding="utf-8") as f:
            json.dump(res, f)
        bad = [r for r in res if r.get("error")]
        ok = [r for r in res if not r.get("error")]
        if a.mode == "measure":
            for r in sorted(ok, key=lambda r: r["rate"])[:10]:
                print(f"  {r['wid']:8} {r['hi'] + 1}  {r['name'][:20]:20} ace rate {r['rate']:.2f}  window {r['area']}")
        elif a.mode == "par":
            for r in sorted(ok, key=lambda r: (r["wid"], r["hi"])):
                print(f"  {r['wid']:8} {r['hi'] + 1}  {r['name'][:20]:20} par {r['par']}  mean {r['mean']:.2f}  at or under par {r['parRate']:.0%}  aces {r['aces']}/{len(r['scores'])}  worst {r['worst']}")
        else:
            for r in sorted(ok, key=lambda r: -r["fails"])[:12]:
                print(f"  {r['wid']:8} {r['hi'] + 1}  {r['name'][:20]:20} {r['sims']} putts  {r['fails']} through a wall" + (f"  e.g. {r['bad'][:2]}" if r['bad'] else ""))
        print(f"wrote out/{a.out} and out/meta.json; {len(bad)} error(s)" + (": " + bad[0]["error"][:200] if bad else ""))
        sys.exit(1 if bad else 0)
    finally:
        if b: b.close()
        srv.terminate()


if __name__ == "__main__":
    main()
