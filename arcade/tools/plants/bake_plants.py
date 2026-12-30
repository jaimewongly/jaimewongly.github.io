"""Bake every house plant drawing to pictures for the museum's Conservatory (2026-12-30).

The plant drawings (house/js/plants-*.js) are the SOURCE: some are huge SVG strings (up to ~1 MB), so the museum never
loads them. This turns each plant into two webp pictures and writes the room's index:
  arcade/img/plants/<id>.webp      the room's picture: the MINI drawing at 1.4 px a plant unit (sharp at 2-3x)
  arcade/img/plants/<id>-big.webp  the plaque's picture: the full drawing, up to 480 px wide, with no pot (as in the room)
  arcade/img/plants/<id>-bed.webp  the ROOM's picture, when it differs from the mini: no pot (the plant grows from the room's
                                   own ground: a low heap of loam, sand or moss), no water dish (pond plants stand in the
                                   room's one pond), no loose prop. index: bed (its hash), bedbox (its own box), soil [y, x0, x1]
                                   (the heap, box units from the bed box's top-left)
Every picture's box grows to hold the whole drawing where it reaches past its box (grow: how much on top, box units).
  arcade/js/museum-plants.js       window.MUSEUM_PLANTS: name, fact, zone, size, hang, the mini's box, a hash per picture
Run after adding or changing a plant:  python arcade/tools/plants/bake_plants.py   (headless Edge, port 33320 by default)
Then bump museum-plants.js's ?v in arcade/museum.html and the arcade sw.js CACHE as usual."""
import sys, os, json, base64, hashlib, pathlib, argparse
ROOT = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "tools" / "smoke"))
from cdp import Browser, find_browser

ap = argparse.ArgumentParser(); ap.add_argument("--port", type=int, default=33320); ap.add_argument("--only", default="")
a = ap.parse_args()
OUT = ROOT / "arcade" / "img" / "plants"; OUT.mkdir(parents=True, exist_ok=True)
b = Browser(find_browser(), port=a.port)
try:
    b.cmd("Page.navigate", url=(ROOT / "arcade" / "tools" / "plants" / "bake.html").as_uri())
    import time; time.sleep(2)
    info = b.js("window.info()")
    old_idx = {}
    try: old_idx = {x["id"]: x for x in json.loads((ROOT / "arcade" / "js" / "museum-plants.js").read_text(encoding="utf-8").split("=", 1)[1].rsplit(";", 1)[0])["list"]}
    except Exception: pass
    only = set(x for x in a.only.split(",") if x)
    out = []
    for p in info:
        rec = dict(p)
        for mini, suf, px, maxw in ((True, "", 1.4, 600), (False, "-big", 2.0, 480)):
            f = OUT / f"{p['id']}{suf}.webp"
            if only and p["id"] not in only and f.exists():
                data = f.read_bytes(); r = None
            else:
                # the plaque's picture matches the room (2026-12-30): no pot, growing from its heap of ground; pond plants
                # keep their water there (on a plaque there is no pond round them)
                bare = None if mini else b.js(f"window.bareOf({json.dumps(p['id'])})")
                bare = None if bare == "water" or p["id"] == "ghostorchid" else bare   # the ghost orchid keeps its own tree on its plaque
                r = b.js(f"window.bake({json.dumps(p['id'])}, {'true' if mini else 'false'}, {px}, {maxw}, {json.dumps(bare)})", timeout=120)
                data = base64.b64decode(r["url"].split(",", 1)[1]); f.write_bytes(data)
            h = hashlib.sha1(data).hexdigest()[:8]
            if mini:
                rec["box"] = r["box"] if r else None; rec["h"] = h
                if r and r.get("grow"): rec["grow"] = round(r["grow"], 1)
                elif not r and (old_idx.get(p["id"]) or {}).get("grow"): rec["grow"] = old_idx[p["id"]]["grow"]
            else:
                rec["hb"] = h
        # the room's own picture (2026-12-30 redesign): no pot, no water dish, the plant growing from the room's ground
        f = OUT / f"{p['id']}-bed.webp"
        if b.js(f"window.differs({json.dumps(p['id'])})"):
            bare = b.js(f"window.bareOf({json.dumps(p['id'])})")
            r = b.js(f"window.bake({json.dumps(p['id'])}, true, 1.4, 600, {json.dumps(bare)})", timeout=120)
            if not (only and p["id"] not in only and f.exists()):
                f.write_bytes(base64.b64decode(r["url"].split(",", 1)[1]))
            rec["bed"] = hashlib.sha1(f.read_bytes()).hexdigest()[:8]; rec["bedbox"] = [round(v, 1) for v in r["box"]]
            if r.get("soil"): rec["soil"] = r["soil"]
        elif f.exists(): f.unlink()
        out.append(rec); print(f"{p['id']:16} {p['zone']:7} {(OUT / (p['id'] + '.webp')).stat().st_size // 1024:4} KB  big {(OUT / (p['id'] + '-big.webp')).stat().st_size // 1024:4} KB", flush=True)
    old = {}
    js = ROOT / "arcade" / "js" / "museum-plants.js"
    if js.exists():   # keep boxes for plants not re-baked this run
        try: old = {x["id"]: x for x in json.loads(js.read_text(encoding="utf-8").split("=", 1)[1].rsplit(";", 1)[0])["list"]}
        except Exception: old = {}
    for r in out:
        if r["box"] is None: r["box"] = (old.get(r["id"]) or {}).get("box") or [200, 200]
        r["box"] = [round(v, 1) for v in r["box"]]
    body = json.dumps({"list": out}, ensure_ascii=False, separators=(",", ":")).replace('},{"id"', '},\n{"id"')
    js.write_text("/* GENERATED by arcade/tools/plants/bake_plants.py from house/js/plants-*.js: do not edit by hand. The Conservatory's\n"
                  " * plants (museum-conservatory.js): each one's words, zone, the mini drawing's box (plant units) and its pictures' hashes\n"
                  " * (img/plants/<id>.webp and <id>-big.webp). */\nwindow.MUSEUM_PLANTS = " + body + ";\n", encoding="utf-8", newline="\n")
    print(len(out), "plants baked")
finally:
    b.close()
