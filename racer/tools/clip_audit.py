"""Toot Toot Rally clip audit: finds baked pictures whose drawing runs off the top/left/right of their canvas (cut-off tree
tops, cloud puffs, roofs) in EVERY world, and sky bands that touch their own top edge (they show a flat cut as they sink).
  python racer/tools/clip_audit.py [--port 9270] [--sheet out.png] [--worlds JUNGLE,DESSERT] [--json out.json] [--all]
Serves the repo itself on --port, drives one headless Edge on --port+1 (tools/smoke/cdp.py), prints the suspects per
world and (with --sheet) saves a contact sheet of them, the cut edges marked in red. Look at each suspect: some are meant
to touch an edge (a ground strip, a wrapping tile, a fringe hanging from the top of the screen): once checked, add
them to KNOWN below with the reason, so the next run (say on a new course) lists only new suspects."""
import argparse, base64, functools, http.server, io, json, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser

# Pictures that touch an edge ON PURPOSE (reviewed in art round 3), so a run only shouts about new suspects. Each entry is
# world -> {name: why}; a name ending in * matches any suffix (cliff* = cliff0, cliff1...). --all shows them as well.
KNOWN = {
    "SEASIDE": {"boat*": "the water line under the boat", "buoy": "the water line", "carch": "clock tip, 1%", "tallship": "bowsprit rope, 1%"},
    "WEST": {"wtdeck": "trestle deck tiles", "wttrack": "track tiles", "wtmesa": "the mesa runs on", "cliff*": "cliff wall tiles",
             "wtportal": "the portal meets the mesa face", "rockarch": "its feet spread to the ground", "xsig": "bell rope, 2%",
             "wagon": "the wagon tongue", "archboard": "hangs on chains from above"},
    "FAIRGROUND": {"f_row*": "stall rows tile", "f_striker": "bell bracket (live puck uses its image px)", "f_helter": "flag tip, 1%", "f_carousel": "flag tip, 1%"},
    "MOUNTAIN": {"cwall*": "cliff wall tiles", "gondola": "cables run on", "liftcab*": "hangs off the cable", "glacier": "runs to the ground", "mpeak*": "runs to the ground"},
    "HIDEAWAY": {"hhroom": "the bedroom wall strip tiles round the room (its skirting board runs on)"},   # [hamster]
    "SKYWORLD": {"fall_*": "waterfall stream", "hpar": "parapet tiles", "gate": "walls run on", "citadel": "1-2%", "tower": "bridge tower post tops"},
    "TREETOP": {"sky#*": "trunk and canopy tiles hang from the top", "trunk": "the redwood trunk", "tower": "bridge tower", "nest": "sits on a branch",
                "branch": "branch tiles", "hall": "1-3%", "liftbasket": "hangs on its rope",
                "door": "hollow-trunk wall, fills its canvas", "ring": "hollow-trunk wall, fills its canvas"},
    "BREAKFAST": {"pkBowlFar": "the bowl's far wall (a wall kit, tiled by design)", "pkStack*": "pancake stack wall tiles (laid along the road)", "pkRim": "bowl rim wall tile", "pkArch": "the falls arches join arch to arch and meet the ground",
                  "pkCurt*": "the syrup curtain runs on from the overhang to the lake", "pkFallsFace": "the cliff runs on past the picture's sides and top"},   # PANCAKE
    "PASTA": {"penne": "a tube end", "pour*": "a sauce stream", "churn*": "the sauce river"},
    "DESSERT": {"mfence": "fence tiles", "frail": "rail tiles", "cake*": "cake wall panels tile side by side", "ctower": "clock tower tip, 2.5%"},
    "LIBRARY": {"libshelf*": "bookcase panels tile side by side", "libcol*": "the stair's column panels tile", "libpane*": "window bays tile side by side",
                "librib*": "the tunnel's book walls run on past the view", "librail": "the handrail runs on to the next baluster"},
    "JUNGLE": {"sky#4": "the canopy fringe hangs from the top", "uproad": "road tiles", "rootramp": "the root spans the road", "tbranch*": "grows out of the trunk", "bark*": "bark panels"},
    "MINE": {"sky#8": "the stalactite fringe hangs from the top", "pillar*": "crystal column panels tile"},
    "SNOWY": {"hill*": "hillside panels tile side by side up the spiral"},
    "TWINKLE": {"cyportal*": "the skybridge towers' wall faces", "cyring": "ring rail tiles", "cyprom": "promenade rail tiles", "cypar*": "parapet tiles",
                "cyrail": "spiral rail tiles", "cyviad": "viaduct arches tile", "cyrib*": "the glass tube's ribs reach the floor", "cybldg*": "the ground band under each building",
                "cyrailx": "its piers stand on the ground", "cygate": "its piers stand on the ground", "cypergola": "its posts stand on the ground"},
    "MOON": {},
    "BEANSTALK": {"podhang": "hangs from the stalk", "stalk*": "stalk panels tile", "leafover*": "its leaf stalk springs out of the beanstalk wall"},   # [beanstalk]
    "BADLANDS": {"hbcliff*": "cliff wall tiles", "hbrneck": "the clay mound runs to the ground", "hbrleg": "the clay mound runs to the ground", "hbhill*": "the hill stands on the ground (its foot is the bottom edge)"},   # HOODOO
    "VOLCANO": {"wave*": "the sea runs on under the breaker", "wfall": "the cliff runs on either side", "lhouse": "the islet's rocks spread to the edges",
                "vwall*": "the flank's rock panels tile side by side", "vo_pface": "the tunnel face tile (solid on purpose)"},
    "BLOSSOM": {"bwall*": "the temple wall runs on past the frame, 5%"},
    "PIRATE": {"pxrib*": "cave rib tiles", "pxhull": "the hull under the stern joins it at its top edge", "pxbulk*": "ship bulwark tiles", "pxfalls": "the cliff runs on", "pxsails": "the yards run past the sails",
               "pxlight": "the islet edge, 3-6%", "pxgang": "gangway rope rails run on", "pxwreck": "the wreck's bowsprit, 6%"},
    "MYROOM": {"sky#0": "the room's far wall runs up past the top of the screen (sized so its top never shows, even sunk)"},   # ROOM: Tiny in My Room
    "SEA": {"sky#6": "the surface shimmer runs off the top of the sea", "sky#7": "a sunbeam falls from the surface", "wreck": "its sand mound spreads to the edges, 0.5%"},
}
def known(world, k):
    for pat, why in KNOWN.get(world, {}).items():
        if (pat.endswith("*") and k.startswith(pat[:-1])) or pat == k: return why
    return None


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--port", type=int, default=9270); ap.add_argument("--sheet"); ap.add_argument("--worlds"); ap.add_argument("--json"); ap.add_argument("--all", action="store_true", help="also list the known by-design edge pictures")
    a = ap.parse_args()
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    H = functools.partial(Quiet, directory=ROOT)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
    b = Browser(find_browser(), port=a.port + 1)
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=844, height=390, deviceScaleFactor=1, mobile=False)
        b.cmd("Page.navigate", url=f"http://127.0.0.1:{a.port}/racer/index.html?track=garden")
        for _ in range(240):
            time.sleep(0.25)
            try:
                if b.js("window.__racer && __racer.state") not in (None, "loading"): break
            except Exception: pass
        b.js(open(os.path.join(HERE, "clip-audit.js"), encoding="utf-8").read())
        opts = {"worlds": a.worlds.split(",")} if a.worlds else {}
        raw = b.js(f"CLIP_AUDIT({json.dumps(opts)}).then((r) => JSON.stringify(r))", timeout=600)
        res = json.loads(raw)
    finally:
        b.close(); srv.shutdown()
    sus = []
    for world, r in res.items():
        if r.get("error"): print(world, "ERROR", r["error"]); continue
        items = [(k, v) for k, v in r["sprites"].items() if v["cut"]] + [(v["k"], v) for v in r["sky"] if v["cut"]]
        ok = [(k, v) for k, v in items if known(world, k)]
        if not a.all: items = [(k, v) for k, v in items if not known(world, k)]
        solid = [k for k, v in r["sprites"].items() if v["solid"]]
        print(f"{world}: {len(r['sprites'])} pictures, {len(r['sky'])} sky canvases, {len(items)} suspects" + (f" ({len(ok)} known, by design)" if ok and not a.all else "") + (f", skyError {r['skyError']}" if r.get("skyError") else ""))
        for k, v in sorted(items, key=lambda kv: -(kv[1]["top"] + kv[1]["left"] + kv[1]["right"])):
            print(f"   {k:<16} {v['w']}x{v['h']}  top {v['top']:.3f}  left {v['left']:.3f}  right {v['right']:.3f}  (bottom {v['bottom']:.3f})")
            sus.append((world, k, v))
        if solid: print("   solid (edge to edge, by design?):", ", ".join(solid))
    if a.sheet and sus:
        from PIL import Image, ImageDraw
        tiles = []
        for world, k, v in sus:
            im = Image.open(io.BytesIO(base64.b64decode(v["thumb"].split(",")[1]))).convert("RGB"); tiles.append((f"{world} {k}", im))
        cols = 5; rows = (len(tiles) + cols - 1) // cols; cw, ch = 240, 262
        sh = Image.new("RGB", (cols * cw, rows * ch), (250, 246, 240)); d = ImageDraw.Draw(sh)
        for i, (lab, im) in enumerate(tiles):
            x, y = (i % cols) * cw, (i // cols) * ch; sh.paste(im, (x + 10, y + 8)); d.text((x + 10, y + ch - 22), lab, fill=(90, 50, 30))
        sh.save(a.sheet); print("sheet", a.sheet)
    if a.json:
        for world, r in res.items():
            for v in list(r.get("sprites", {}).values()) + r.get("sky", []): v.pop("thumb", None)
        json.dump(res, open(a.json, "w"), indent=1)

if __name__ == "__main__":
    main()
