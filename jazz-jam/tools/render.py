"""Render Jazz Jam songs offline to WAV (and their chart as text), with one headless Edge.

    python jazz-jam/tools/render.py --out OUT --songs walking-home,heavy-velvet [--level 4] [--from 32 --beats 16]
    python jazz-jam/tools/render.py --out OUT --all            # every song in the set list
    python jazz-jam/tools/render.py --compare BEFORE AFTER     # are two render folders the same, file for file?
    python jazz-jam/tools/render.py --out OUT --songs claws-and-halos --scream fry --from 144 --beats 32 --level 4
    python jazz-jam/tools/render.py --out OUT --scream fry --alone   # the scream alone, its six kinds in turn

Each song gives OUT/<id>.wav (listen to it) and OUT/<id>.chart.txt (every bass note and band event). Renders use a
seeded Math.random, so an unchanged song renders the same chart, and the same audio to within the renderer's own run-to-run
noise (a few steps in 32768): render before a change, render after, then --compare. --root renders another checkout (e.g. a worktree of origin/main) for the "before".
Port: --port (default 24480, the browser takes the next one). Stops only the server and browser it started.
"""
import argparse, filecmp, json, os, subprocess, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HERE, "..", ".."))

SERVER = r'''
import functools, http.server, os, sys, urllib.parse
ROOT, OUT, PORT, TOOL = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, p):
        p = urllib.parse.urlparse(p).path
        if p == "/jazz-jam/tools/render.html": return TOOL   # always this checkout's own renderer
        return super().translate_path(p)
    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = os.path.basename(q["name"][0]); n = int(self.headers["Content-Length"])
        os.makedirs(OUT, exist_ok=True)
        with open(os.path.join(OUT, name), "wb") as f: f.write(self.rfile.read(n))
        self.send_response(200); self.end_headers(); self.wfile.write(b"ok")
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(("127.0.0.1", PORT), functools.partial(H, directory=ROOT)).serve_forever()
'''


NOISE = 16   # in 16-bit steps (-66 dB): two renders of the same code differ by up to about 6


def wav_diff(pa, pb):
    import array, wave
    def rd(p):
        with wave.open(p) as w: return array.array("h", w.readframes(w.getnframes()))
    x, y = rd(pa), rd(pb)
    if len(x) != len(y): return None
    return max((abs(i - j) for i, j in zip(x, y)), default=0)


def compare(a, b):
    names = sorted(set(os.listdir(a)) | set(os.listdir(b)))
    bad = 0
    for n in names:
        pa, pb = os.path.join(a, n), os.path.join(b, n)
        if not (os.path.exists(pa) and os.path.exists(pb)):
            print("only in one:", n); bad += 1; continue
        same = filecmp.cmp(pa, pb, shallow=False)
        note = ""
        if not same and n.endswith(".wav"):
            # the offline renderer is not bit-exact from run to run (the same code differs by a few steps in 32768),
            # so a WAV counts as the same when no sample moves more than NOISE
            d = wav_diff(pa, pb)
            same = d is not None and d <= NOISE
            note = f"  (largest sample difference {d} of 32767{', render noise' if same else ''})"
        print(("same     " if same else "DIFFERENT"), n + note)
        bad += not same
    print("all the same" if not bad else f"{bad} differ")
    return bad


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out"); ap.add_argument("--songs", default=""); ap.add_argument("--all", action="store_true")
    ap.add_argument("--level", type=int, default=0); ap.add_argument("--from", dest="frm", type=float, default=0)
    ap.add_argument("--beats", type=float, default=0); ap.add_argument("--root", default=REPO)
    ap.add_argument("--port", type=int, default=24480); ap.add_argument("--compare", nargs=2)
    ap.add_argument("--scream", default="", help="play this music.js SCREAMS entry instead of the pick line ('none': no screams)")
    ap.add_argument("--alone", action="store_true", help="render the scream alone (its six kinds) instead of songs")
    ap.add_argument("--name", default="", help="the output file name (one song, or --alone)")
    a = ap.parse_args()
    if a.compare: sys.exit(1 if compare(*a.compare) else 0)
    if not a.out: ap.error("--out is needed")
    sys.path.insert(0, os.path.join(REPO, "tools", "smoke")); import cdp
    out = os.path.abspath(a.out); os.makedirs(out, exist_ok=True)
    srv = subprocess.Popen([sys.executable, "-c", SERVER, os.path.abspath(a.root), out, str(a.port), os.path.join(HERE, "render.html")])
    b = None
    try:
        time.sleep(1)
        b = cdp.Browser(cdp.find_browser(), port=a.port + 1)
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{a.port}/jazz-jam/tools/render.html")
        for _ in range(150):
            try:
                if b.js("window.ready === true"): break
            except Exception: pass
            time.sleep(0.2)
        else: raise SystemExit("the renderer did not load: " + str(b.js("window.bootError || '(no error caught)'")))
        if a.scream and a.scream != "none" and a.scream not in b.js("JJ_MUSIC.screams"):
            raise SystemExit("no scream " + a.scream + "; music.js SCREAMS has " + ", ".join(b.js("JJ_MUSIC.screams")))
        ids = [None] if a.alone else b.js("JJ_SONGS.SONGS.map((s) => s.id)") if a.all else [s for s in a.songs.split(",") if s]
        for sid in ids:
            job = {"song": sid, "level": a.level, "from": a.frm, "alone": a.alone}
            if a.beats: job["beats"] = a.beats
            if a.scream: job["scream"] = a.scream
            if a.name: job["name"] = a.name
            print(json.dumps(b.js("go(" + json.dumps(job) + ")", timeout=900)), flush=True)
    finally:
        if b: b.close()
        srv.terminate(); srv.wait()


if __name__ == "__main__":
    main()
