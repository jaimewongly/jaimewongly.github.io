"""Toot Toot Rally TRACK CHECK: every lesson we learned the hard way, checked by machine, in one command.
  python racer/tools/track_check.py                       # every track, every check
  python racer/tools/track_check.py --tracks town,garden  # just these tracks
  python racer/tools/track_check.py --quick               # skip the slow ones (frame cost, races, pause test)
  python racer/tools/track_check.py --only layout,items   # just these checks (see CHECKS below)
  python racer/tools/track_check.py --json out.json       # everything measured, for the record
Serves the repo itself on --port (127.0.0.1) and drives ONE headless Edge on --port+1 (tools/smoke/cdp.py), closed at
the end. Prints PASS / WARN / FAIL per check per track and a summary; exits 1 if anything FAILs.
The rules, the reasons (the commits that fixed each problem) and the manual checks that go with these are in
racer/docs/NEW-TRACK-CHECKLIST.md; the order to build a track in is racer/docs/NEW-TRACK-RECIPE.md.
In the page: track-check.js (layout, draw order, items, frame cost, races, pause), clip-audit.js (pictures cut off at
their canvas edge, with clip_audit.py's KNOWN list) and sound-check.html (loudness and tunes)."""
import argparse, functools, http.server, json, os, re, statistics, subprocess, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); RACER = os.path.dirname(HERE); ROOT = os.path.dirname(RACER)
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke")); sys.path.insert(0, HERE)
from cdp import Browser, find_browser
from clip_audit import known as clip_known

CHECKS = ["static", "sound", "layout", "clip", "order", "items", "perf", "race", "pause"]
SLOW = {"perf", "race", "pause"}

# ---------- the limits (each one is explained in NEW-TRACK-CHECKLIST.md) ----------
LIM = dict(
    on_road=0.92,            # a plain roadside picture's opaque part stays outside the road: |x| over 0.92 road half-widths (in track-check.js; the kerb is 0.92-1.0)
    float_frac=0.05,         # a picture with more than 5% (and 4 px) clear rows under its drawing floats above the ground
    start_back=12, start_ahead=40, first_parcel=40,   # the grid (10 pieces behind the line) and the run to the first parcels
    max_curve=6.5, max_slope=0.6, max_crest=0.2,      # tightest bend; steepest piece and sharpest change of slope (outside jumps)
    jump_air=(0.25, 3.0),    # a jump's flight time at top speed (s)
    world_mb=200, max_side=2000,   # a world's baked pictures (all mips) and the biggest canvas side
    vis=0.5, contrast=20,    # an item must show at least half its pixels from somewhere on the way in, and stand out from what's behind it
    frame_ms=16.7,           # mean script ms per drawn frame (2 steps + 1 draw) with the CPU slowed --cpu (2) times: one 60 fps frame
    frame_p95=25.0,          #   (the 20 courses: about 8 to 15 ms; the garden, the heaviest, about 15)
    garbage_kb=520.0,        # KB of garbage per drawn frame (sampled heap profile, collected objects included; the 20 courses: about 300 to 450)
    race_s=(80.0, 135.0),    # the reference driver's whole race (3 laps, a 7-lap oval or a journey's 3 legs)
    runout_extra=300,        # a journey's road past the finish: the draw distance (K.draw) plus this (about 5 s at top speed)
    ref_place=(1.2, 3.8),    # the reference driver's mean place (the house sims: about 2.1 over every course)
    ref_gap=(-6.0, 6.0),     # the reference driver's mean gap to the winner (or, when it won, to second): seconds
    pause_long=0,            # frames over 200 ms in the 7 s after a 5.5 s pause
    main_db=(-33.5, -30.5), over_main=11.0, peak_db=-1.0,   # the house loudness standard (handbook style-guide)
    music_vs_ref=3.0,        # every race tune within 3 dB (loudest 100 ms) of the garden tune, which is mixed under the effects on purpose
    bpm=(100, 172), lift=(6, 10), swing=(0.5, 0.66),
)
# By-design exceptions, reviewed by a person: track id -> {check: {name: why}}. A name ending in * matches any suffix.
KNOWN = {
}


def rd(p): return open(p, encoding="utf-8").read()


def git_time(path):
    try: return int(subprocess.run(["git", "log", "-1", "--format=%ct", "--", path], cwd=ROOT, capture_output=True, text=True).stdout.strip() or 0)
    except Exception: return 0


def known(tid, check, name):
    for pat, why in KNOWN.get(tid, {}).get(check, {}).items():
        if (pat.endswith("*") and name.startswith(pat[:-1])) or pat == name: return why
    return None


class Report:
    def __init__(self): self.rows = []; self.data = {}
    def add(self, tid, check, verdict, msg): self.rows.append((tid, check, verdict, msg))
    def ok(self, tid, check, cond, msg_ok, msg_bad, warn=False):
        self.add(tid, check, "PASS" if cond else ("WARN" if warn else "FAIL"), msg_ok if cond else msg_bad)


# ---------- the tracks, from the files ----------
def find_tracks():
    out = []
    for f in sorted(os.listdir(os.path.join(RACER, "js"))):
        if not re.match(r"track(-\w+)?\.js$", f): continue
        m = re.search(r'const T = \{ id: "(\w+)", theme: "(\w+)", song: "(\w+)"', rd(os.path.join(RACER, "js", f)))
        if m: out.append(dict(id=m[1], theme=m[2], song=m[3], file=f, scenery=f.replace("track", "scenery")))
    return out


def songs_info():
    """song id -> (bpm, liftBpm, swing, file). The three built into music.js, then one per music-*.js (MUSIC.add)."""
    info = {}
    m0 = rd(os.path.join(RACER, "js", "music.js"))
    for name, bpm, lift, sw in re.findall(r"const (\w+) = \{\s*bpm: (\d+), liftBpm: (\d+), swing: ([\d.]+), race: true", m0):
        info[{"RACE": "race"}.get(name, name.lower())] = (int(bpm), int(lift), float(sw), "music.js")
    for f in os.listdir(os.path.join(RACER, "js")):
        if not re.match(r"music-\w+\.js$", f): continue
        s = rd(os.path.join(RACER, "js", f)); a = re.search(r'(?:MUSIC|M)\.add\("(\w+)"', s); b = re.search(r"bpm: (\d+), liftBpm: (\d+), swing: ([\d.]+)", s)
        if a and b: info[a[1]] = (int(b[1]), int(b[2]), float(b[3]), f)
    return info


def static_checks(rep, tracks):
    idx = rd(os.path.join(RACER, "index.html")); sw = rd(os.path.join(RACER, "sw.js"))
    scripts = re.findall(r'<script src="([^"?]+)(?:\?v=([^"]+))?"', idx)
    order = [s for s, _ in scripts]
    vtags = {v for s, v in scripts if s.startswith("js/")}
    shell = set(re.findall(r'"([^"]+)"', sw.split("const SHELL", 1)[1].split("];", 1)[0]))
    rep.ok("all", "static", len(vtags) == 1, f"one version tag on every racer script ({vtags.pop() if len(vtags) == 1 else ''})", f"racer scripts carry different ?v= tags: {sorted(vtags)}")
    miss = [s for s in order if s.startswith("js/") and s not in shell]
    rep.ok("all", "static", not miss, "every racer script is kept offline (sw.js SHELL)", f"not in sw.js SHELL (breaks offline): {miss}")
    borrowed = re.findall(r'"(\.\./[^"]+)"', sw.split("const BORROWED", 1)[1].split("]", 1)[0])
    gone = [p for p in borrowed if not os.path.exists(os.path.normpath(os.path.join(RACER, p)))]
    rep.ok("all", "static", not gone, f"all {len(borrowed)} borrowed tie-in files exist", f"tie-in files missing: {gone}")
    spots = set(re.findall(r'^\s+"(\w+)": \(', rd(os.path.join(HERE, "card_shots.py")), re.M))
    songs = songs_info()
    gi = order.index("js/game.js") if "js/game.js" in order else 10 ** 6
    for t in tracks:
        tid = t["id"]
        for f in (t["file"], t["scenery"]):
            p = "js/" + f
            rep.ok(tid, "static", p in order and order.index(p) < gi, f"{p} loads before game.js", f"{p} is not loaded before game.js in index.html")
        card = os.path.join(RACER, "img", "cards", tid + ".webp")
        rep.ok(tid, "static", os.path.exists(card) and tid in spots and f"img/cards/{tid}.webp" in shell, "card picture, card spot and offline copy",
               f"card: picture {'ok' if os.path.exists(card) else 'MISSING'}, SPOTS entry {'ok' if tid in spots else 'MISSING'}, sw.js {'ok' if f'img/cards/{tid}.webp' in shell else 'MISSING'}")
        if os.path.exists(card):
            ct, at = git_time(card), max(git_time(os.path.join(RACER, "js", t["file"])), git_time(os.path.join(RACER, "js", t["scenery"])))
            if t["scenery"] == "scenery.js": at = git_time(os.path.join(RACER, "js", t["file"]))   # the shared scenery.js changes for everyone
            n = subprocess.run(["git", "rev-list", "--count", f"--since={ct}", "HEAD", "--", f"racer/js/{t['file']}", f"racer/js/{t['scenery']}"], cwd=ROOT, capture_output=True, text=True).stdout.strip() if ct < at else "0"
            rep.add(tid, "static", "PASS", f"card baked {time.strftime('%Y-%m-%d %H:%M', time.localtime(ct))}; {n} later commits to its track/scenery files (re-bake after an art pass: card_shots.py --only {tid})")
        s = songs.get(t["song"])
        if not s: rep.add(tid, "static", "FAIL", f"song '{t['song']}' is not registered (MUSIC.add) in any music file"); continue
        bpm, lift, swing, f = s
        okb = LIM["bpm"][0] <= bpm <= LIM["bpm"][1] and LIM["lift"][0] <= lift - bpm <= LIM["lift"][1] and LIM["swing"][0] <= swing <= LIM["swing"][1]
        rep.ok(tid, "static", okb, f"tune '{t['song']}' {bpm} bpm, lift +{lift - bpm}, swing {swing}", f"tune '{t['song']}' ({f}) {bpm} bpm, lift +{lift - bpm}, swing {swing}: outside {LIM['bpm']} bpm / lift {LIM['lift']} / swing {LIM['swing']}")
        mf = "js/" + f
        if f != "music.js": rep.ok(tid, "static", mf in order and order.index(mf) < gi, f"{mf} loads before game.js", f"{mf} is not loaded before game.js")


# ---------- the browser ----------
def serve(port):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
        def handle(self):
            try: super().handle()
            except (ConnectionError, OSError): pass   # the browser hung up mid-file: nothing to report
        def end_headers(self): self.send_header("Cache-Control", "no-store"); super().end_headers()
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start(); return srv


def wait(b, expr, n=400):
    for _ in range(n):
        time.sleep(0.25)
        try:
            if b.js(expr): return True
        except Exception: pass
    return False


def js_errors(b):
    out = []
    for e in b.take_events():
        if e.get("method") == "Runtime.exceptionThrown": out.append(((e["params"].get("exceptionDetails") or {}).get("exception") or {}).get("description", "error")[:200])
    return out


def sound_check(b, port, rep, tracks):
    b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/racer/tools/sound-check.html")
    if not wait(b, "!!(window.SOUND_CHECK && window.SND && window.MUSIC)", 80): rep.add("all", "sound", "FAIL", "the sound check page did not load"); return None
    for f in sorted(os.listdir(os.path.join(RACER, "js"))):
        if re.match(r"music-\w+\.js$", f): b.js(f"new Promise((ok, no) => {{ const s = document.createElement('script'); s.src = '../js/{f}'; s.onload = ok; s.onerror = no; document.body.appendChild(s); }})")
    songs = sorted({t["song"] for t in tracks} | {"race"})
    res = json.loads(b.js(f"SOUND_CHECK({json.dumps(songs)})", timeout=600))
    main = next((r for r in res["res"] if r["tag"] == "main"), None)
    if res["errors"]: rep.add("all", "sound", "FAIL", f"errors while playing: {res['errors'][:5]}")
    if main:
        rep.ok("all", "sound", LIM["main_db"][0] <= main["loud"] <= LIM["main_db"][1], f"main sound (treasure chime) {main['loud']} (target -32)", f"main sound (treasure chime) {main['loud']}, the house target is -32 within ~1")
        loud = [r for r in res["res"] if r["loud"] > main["loud"] + LIM["over_main"]]
        rep.ok("all", "sound", not loud, f"every sound within +{LIM['over_main']:.0f} dB of the main one", "more than 11 dB over the main sound: " + ", ".join(f"{r['name']} {r['loud']}" for r in loud))
        hot = [r for r in res["res"] if r["peak"] > LIM["peak_db"]]
        rep.ok("all", "sound", not hot, "every peak under -1 dBFS", "peaks over -1 dBFS: " + ", ".join(f"{r['name']} {r['peak']}" for r in hot))
        quiet = [r for r in res["res"] if r["tag"] != "bed" and r["loud"] < main["loud"] - 18]
        rep.ok("all", "sound", not quiet, "no sound lost under the rest (all within 18 dB below the main one)", "very quiet (over 18 dB under the main sound): " + ", ".join(f"{r['name']} {r['loud']}" for r in quiet), warn=True)
    ref = next((m for m in res["music"] if m["id"] == "race" and "error" not in m), None)
    for t in tracks:
        m = next((m for m in res["music"] if m["id"] == t["song"]), None)
        if not m or "error" in m: rep.add(t["id"], "sound", "FAIL", f"tune '{t['song']}' did not render: {m and m.get('error')}"); continue
        if ref:
            d = m["loud"] - ref["loud"]
            rep.ok(t["id"], "sound", abs(d) <= LIM["music_vs_ref"] and m["peak"] <= LIM["peak_db"] and (not main or m["loud"] < main["loud"]),
                   f"tune {m['loud']} loudest / {m['avg']} avg ({d:+.1f} dB vs the garden tune), under the effects",
                   f"tune {m['loud']} loudest / {m['avg']} avg / peak {m['peak']}: {d:+.1f} dB vs the garden tune (keep within {LIM['music_vs_ref']}), and under the main sound")
    return res


def heap_run(b, expr, timeout=900):
    """Run expr while the sampling heap profiler counts every allocation (collected ones too). Returns (value, bytes)."""
    b.cmd("HeapProfiler.enable"); b.cmd("HeapProfiler.collectGarbage")
    b.cmd("HeapProfiler.startSampling", samplingInterval=8192, includeObjectsCollectedByMajorGC=True, includeObjectsCollectedByMinorGC=True)
    try: val = b.js(expr, timeout=timeout)
    finally:
        prof = b.cmd("HeapProfiler.stopSampling", timeout=120)["profile"]
    tot = 0; stack = [prof["head"]]
    while stack:
        n = stack.pop(); tot += n.get("selfSize", 0); stack.extend(n.get("children", []))
    return val, tot


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--tracks", default="all"); ap.add_argument("--only"); ap.add_argument("--skip"); ap.add_argument("--quick", action="store_true")
    ap.add_argument("--races", type=int, default=3); ap.add_argument("--cpu", type=float, default=2.0); ap.add_argument("--port", type=int, default=9280)
    ap.add_argument("--json"); ap.add_argument("--verbose", "-v", action="store_true")
    a = ap.parse_args()
    checks = [c for c in CHECKS if (not a.only or c in a.only.split(",")) and (not a.skip or c not in a.skip.split(",")) and not (a.quick and c in SLOW)]
    tracks = find_tracks()
    if a.tracks != "all":
        want = a.tracks.split(","); tracks = [t for t in tracks if t["id"] in want]
        if not tracks: raise SystemExit(f"no such track: {a.tracks}")
    rep = Report()
    if "static" in checks: static_checks(rep, tracks)
    browser_checks = [c for c in checks if c != "static"]
    if browser_checks:
        srv = serve(a.port); b = Browser(find_browser(), port=a.port + 1)
        try:
            b.cmd("Emulation.setDeviceMetricsOverride", width=844, height=390, deviceScaleFactor=2, mobile=False)
            if "sound" in checks: rep.data["sound"] = sound_check(b, a.port, rep, tracks)
            rest = [c for c in browser_checks if c != "sound"]
            if rest:
                b.cmd("Page.navigate", url=f"http://127.0.0.1:{a.port}/racer/index.html?track=garden")
                if not wait(b, "window.__racer && __racer.state && __racer.state !== 'loading'"): raise SystemExit("the racer did not load")
                for f in ("track-check.js", "clip-audit.js"): b.js(rd(os.path.join(HERE, f)))
                js_errors(b)
                for t in tracks:
                    t0 = time.time(); run_track(b, a, rep, t, rest)
                    errs = js_errors(b)
                    rep.ok(t["id"], "errors", not errs, "no script errors", f"script errors: {errs[:3]}")
                    print(f"  ... {t['id']} checked in {time.time() - t0:.0f} s", flush=True)
        finally:
            b.close(); srv.shutdown()
    # ---------- the report ----------
    print()
    by = {}
    for tid, check, v, msg in rep.rows: by.setdefault(tid, []).append((check, v, msg))
    worst = {}
    for tid, rows in by.items():
        fails = sum(1 for r in rows if r[1] == "FAIL"); warns = sum(1 for r in rows if r[1] == "WARN")
        worst[tid] = "FAIL" if fails else "WARN" if warns else "PASS"
        print(f"== {tid}: {worst[tid]}" + (f" ({fails} fail, {warns} warn)" if fails or warns else ""))
        for check, v, msg in rows:
            if v != "PASS" or a.verbose: print(f"   {v:<4} {check:<7} {msg}")
    print("\nSUMMARY  " + "  ".join(f"{t}:{v}" for t, v in worst.items()))
    if a.json:
        json.dump({"rows": rep.rows, "data": rep.data}, open(a.json, "w"), indent=1)
    sys.exit(1 if "FAIL" in worst.values() else 0)


def run_track(b, a, rep, t, checks):
    tid = t["id"]; D = rep.data.setdefault(tid, {})
    J = lambda expr, timeout=600: json.loads(b.js(f"Promise.resolve({expr}).then((r) => JSON.stringify(r))", timeout=timeout))
    if "layout" in checks or "clip" in checks or "order" in checks:
        L = D["layout"] = J(f"TRACK_CHECK.layout({json.dumps(tid)})")
        if "layout" in checks: layout_verdicts(rep, tid, L)
        if "clip" in checks:
            w = L["world"]
            r = J(f"CLIP_AUDIT({{worlds: [{json.dumps(w)}]}})").get(w, {})
            used = set(r.get("sprites", {}))
            cut = [(k, v) for k, v in r.get("sprites", {}).items() if v["cut"]] + [(v["k"], v) for v in r.get("sky", []) if v["cut"]]
            new = [k for k, v in cut if not clip_known(w, k)]
            rep.ok(tid, "clip", not new and not r.get("error"), f"{len(used)} pictures, none cut off at a canvas edge (beyond clip_audit.py KNOWN)",
                   f"cut off at a canvas edge: {new[:12]}{' ...' if len(new) > 12 else ''} {r.get('error') or ''} (python racer/tools/clip_audit.py --worlds {w} --sheet s.png)")
    if "order" in checks:
        O = D["order"] = D["layout"]["order"] if "layout" in D else J(f"TRACK_CHECK.order({json.dumps(tid)})")
        inv = {k: v for k, v in O["inversions"].items() if not known(tid, "order", k)}
        rep.ok(tid, "order", not inv, f"far-to-near draw order holds ({O['draws']} pictures at {O['spots']} spots)",
               "a farther picture drawn over a nearer one: " + "; ".join(f"{k} x{v['n']} (seg {v['segs']})" for k, v in list(inv.items())[:6]))
    if "items" in checks:
        I = D["items"] = J(f"TRACK_CHECK.items({json.dumps(tid)})")
        for kind, what in (("parcels", "parcel row"), ("sweets", "treasure line"), ("jelly", "jelly ahead")):
            lst = I[kind]; hid = [x for x in lst if x["vis"] is not None and x["vis"] < LIM["vis"] and not known(tid, "items", f"{kind}@{x['seg']}")]
            none = [x for x in lst if x["vis"] is None]
            rep.ok(tid, "items", not hid, f"every {what} shows ({len(lst)} looked at; least {min([x['vis'] for x in lst if x['vis'] is not None] or [0])})",
                   f"{what}s hidden or faint: " + ", ".join(f"seg {x['seg']} shows {x['vis']}" for x in hid[:6]))
            low = [x for x in lst if x["vis"] is not None and x["contrast"] < LIM["contrast"]]
            rep.ok(tid, "items", not low, f"{what}s stand out (contrast >= {LIM['contrast']})", f"{what}s low contrast: " + ", ".join(f"seg {x['seg']} {x['contrast']}" for x in low[:6]), warn=True)
            if none and kind != "sweets": rep.add(tid, "items", "WARN", f"{len(none)} {what}s drew nothing at all from where we looked")
    if "perf" in checks:
        J(f"TRACK_CHECK.warm({json.dumps(tid)})")
        b.cmd("Emulation.setCPUThrottlingRate", rate=a.cpu)
        try:
            P, by = heap_run(b, f"TRACK_CHECK.perf({json.dumps(tid)}).then((r) => JSON.stringify(r))")
        finally:
            b.cmd("Emulation.setCPUThrottlingRate", rate=1)
        P = json.loads(P); P["garbageKB"] = round(by / 1024 / max(1, P["frames"]), 1); D["perf"] = P
        rep.ok(tid, "perf", P["mean"] <= LIM["frame_ms"] and P["p95"] <= LIM["frame_p95"], f"frame {P['mean']} ms mean, {P['p95']} p95 at CPU {a.cpu:g}x",
               f"frame {P['mean']} ms mean / {P['p95']} p95 / {P['max']} max at CPU {a.cpu:g}x (limit {LIM['frame_ms']} mean, {LIM['frame_p95']} p95)")
        rep.ok(tid, "perf", P["garbageKB"] <= LIM["garbage_kb"], f"garbage {P['garbageKB']} KB a frame", f"garbage {P['garbageKB']} KB a frame (limit {LIM['garbage_kb']}): heat on old phones")
    if "race" in checks:
        Rr = D["race"] = J(f"TRACK_CHECK.race({json.dumps(tid)}, {a.races})", timeout=900)["races"]
        stuck = sum(r["stuck"] for r in Rr)
        rep.ok(tid, "race", stuck == 0 and all(r["refT"] for r in Rr), f"nobody got stuck in {len(Rr)} races ({[r['finished'] for r in Rr]} of 8 home before the results)",
               f"stuck karts: {stuck} times a kart didn't move 3 pieces in 6 s; reference finished: {[bool(r['refT']) for r in Rr]}")
        fin = [r for r in Rr if r["refT"]]
        sh = J("window.__racer.shape ? window.__racer.shape() : null") or {}; laps, legs = sh.get("laps") or 3, sh.get("legs")
        if fin:
            rt = statistics.mean(r["refT"] for r in fin); pl = statistics.mean(r["place"] for r in Rr); gp = statistics.mean([r["gap"] for r in fin if r["gap"] is not None] or [0])
            rep.ok(tid, "race", LIM["race_s"][0] <= rt <= LIM["race_s"][1], f"race {rt:.1f} s ({rt / laps:.1f} s a {'leg' if legs else 'lap'})", f"race {rt:.1f} s, outside {LIM['race_s']} s")
            rep.ok(tid, "race", LIM["ref_gap"][0] <= gp <= LIM["ref_gap"][1], f"reference driver: gap to the winner (or second) {gp:+.1f} s",
                   f"balance: the reference driver's mean gap {gp:+.1f} s (keep {LIM['ref_gap']})")
            rep.ok(tid, "race", LIM["ref_place"][0] <= pl <= LIM["ref_place"][1], f"reference driver: mean place {pl:.1f}",
                   f"the reference driver's mean place {pl:.1f} over {len(Rr)} races (keep {LIM['ref_place']}): run --races 10 to be sure", warn=True)
            if laps > 3 and not legs:   # a many-lap oval: how many friends get lapped (the point of it)
                rep.add(tid, "race", "INFO", f"lapped a race: by the reference driver {[r.get('lappedByRef', 0) for r in Rr]}, by the winner {[r.get('lappedByWinner', 0) for r in Rr]}; places {[r['place'] for r in Rr]}")
            ch = statistics.mean(r["course"] for r in Rr)
            rep.ok(tid, "race", ch <= 1.0, f"hits from the course {ch:.1f} a race", f"the course itself hits the reference driver {ch:.1f} times a race (verge rule: keep it under 1)", warn=True)
    if "pause" in checks:
        Pz = D["pause"] = J(f"TRACK_CHECK.pauseTest({json.dumps(tid)})", timeout=120)
        rep.ok(tid, "pause", Pz["long"] <= LIM["pause_long"], f"no freezes after a pause (worst frame {Pz['worst']} ms)", f"{Pz['long']} frames over 200 ms after a pause (worst {Pz['worst']} ms)")


def layout_verdicts(rep, tid, L):
    def kinds(d, check):
        return {k: v for k, v in d.items() if not known(tid, check, k)}
    onr = kinds(L["onRoad"], "onRoad")
    rep.ok(tid, "layout", not onr, "no roadside picture pokes onto the road", "on the road: " + ", ".join(f"{k} x{v['n']} (inner {v['inner']}, seg {v['segs']})" for k, v in list(onr.items())[:8]))
    fl = kinds(L["floating"], "floating")
    rep.ok(tid, "layout", not fl, "every picture used stands on its bottom edge", "floating (clear rows under the drawing): " + ", ".join(f"{k} {v['gapPx']}px/{v['gapFrac']}" for k, v in list(fl.items())[:10]))
    od = kinds(L["overDrop"], "overDrop")
    rep.ok(tid, "layout", not od, "nothing stands out past a bridge's edge or over a gap", "standing past a bridge deck's edge or over a gap: " + ", ".join(f"{k} x{v['n']} (seg {v['segs']})" for k, v in list(od.items())[:8]), warn=True)
    nw = kinds(L["noWidth"], "noWidth")
    if nw: rep.add(tid, "layout", "WARN", "pictures with no WORLD_W width (drawn 600 wide): " + ", ".join(list(nw)[:10]))
    s = L["start"]
    good = s["maxCurve"] == 0 and s["maxSlope"] <= 0.02 and s["onRoadProps"] == 0 and s["firstParcel"] >= LIM["first_parcel"] and (s["firstJump"] is None or s["firstJump"] >= LIM["start_ahead"]) and not s["obstaclesNear"]
    rep.ok(tid, "layout", good, f"start grid straight, flat and clear; first parcels {s['firstParcel']} pieces on", f"start: bend {s['maxCurve']}, slope {s['maxSlope']}, props on road {s['onRoadProps']}, first parcels at {s['firstParcel']}, first jump {s['firstJump']}, obstacles {s['obstaclesNear']}")
    g = L["geo"]
    if L.get("legs"):   # a journey (cup 7): the route is open; its run-out past the finish hides the wrap back to the start
        need = L["draw"] + LIM["runout_extra"]
        rep.ok(tid, "layout", g["maxCurve"] <= LIM["max_curve"] and L["runout"] >= need, f"bends <= {g['maxCurve']}; journey of {len(L['legs'])} legs, run-out {L['runout']} pieces past the finish",
               f"geometry: tightest bend {g['maxCurve']} (<= {LIM['max_curve']}), run-out past the finish {L['runout']} pieces (>= {need}: the draw distance plus about 5 s of driving)")
    else:
        rep.ok(tid, "layout", g["maxCurve"] <= LIM["max_curve"] and g["heightGap"] < 5, f"bends <= {g['maxCurve']}, the loop closes in height ({g['heightGap']})",
               f"geometry: tightest bend {g['maxCurve']} (<= {LIM['max_curve']}), height step at the line {g['heightGap']} (< 5)")
    rep.ok(tid, "layout", g["maxSlope"] <= LIM["max_slope"] and g["maxCrest"] <= LIM["max_crest"], f"slopes <= {g['maxSlope']}, crests <= {g['maxCrest']} (outside jumps)",
           f"steep or sharp outside a jump: slope {g['maxSlope']} at seg {g['slopeAt']} (<= {LIM['max_slope']}), change of slope {g['maxCrest']} at seg {g['crestAt']} (<= {LIM['max_crest']}): the road ahead hides or the camera dips; check by driving it", warn=True)
    for j in L["jumps"]:
        lo_t, hi_t = LIM["jump_air"]; hi_t = hi_t if not j["gravity"] else 99   # a low-gravity world (the moon) floats on purpose
        okj = not j["top"]["gap"] and not j["lo"]["gap"] and lo_t <= j["top"]["t"] <= hi_t
        rep.ok(tid, "layout", okj, f"jump at {j['seg']}: {j['top']['t']} s / {j['top']['over']} pieces at top speed, lands on road",
               f"jump at {j['seg']}: at top speed {j['top']}, slowest {j['lo']} (must land on road, {lo_t}-{hi_t} s in the air)")
        if j["hi"]["gap"]: rep.add(tid, "layout", "WARN", f"jump at {j['seg']}: with a full boost it lands on a gap at seg {j['hi']['land']} ({j['hi']['over']} pieces on): it hops again, check it reads well")
    it = L["items"]
    laps = L.get("laps") or 3   # parcel rows: 3 a lap on a 3-lap course; a journey, 3 in every leg; a many-lap oval, 7 a race (1 a lap)
    rows_ok = all(n >= 3 for n in it["legRows"]) if it.get("legRows") else it["parcelRows"] * laps >= 7 and it["parcelRows"] >= 1
    rep.ok(tid, "layout", it["parcelsOff"] == 0 and it["parcelsOnGap"] == 0 and it["sweetsOnGap"] == 0 and rows_ok,
           f"{it['parcelRows']} parcel rows" + (f" (by leg {it['legRows']})" if it.get("legRows") else f" x {laps} laps") + f" and {it['sweets']} treasures on the road", f"items: {it}")
    mm = L["mem"]
    rep.ok(tid, "layout", (mm["worldMB"] <= LIM["world_mb"]) and mm["maxSide"] <= LIM["max_side"], f"world bake {mm['worldMB']} MB, biggest canvas {mm['maxSide']} px",
           f"world bake {mm['worldMB']} MB (<= {LIM['world_mb']}), biggest canvas {mm['maxSide']} px ({mm['maxName']}, <= {LIM['max_side']}): iPhones close the page")


if __name__ == "__main__":
    main()
