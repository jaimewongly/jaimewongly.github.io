"""collect.py: does a real win give a museum collectible, and does the museum then show it? (2026-12-30)

    python tools/smoke/collect.py                 every giving game, then the "everything already collected" pass
    python tools/smoke/collect.py hanagrams,strata  just these games
    python tools/smoke/collect.py --no-full       skip the everything-collected pass

For each game that gives museum finds, in ONE headless browser and one local web server (both stopped at the end):
  1. wipes the site's saved data (that game's collection keys go with it);
  2. plays a win the way the game really saves one (the game's own test hooks; a plant game's ?demo= pages never
     save, so the win runs on a normal page);
  3. checks a new id landed in localStorage under the collection's key, and that the find showed (its card, strip or
     moment) with no uncaught errors;
  4. opens arcade/museum.html#<room>/all on the same site and checks the new find shows there as found, by name,
     and for the deep-sea friends also swimming in the aquarium room itself.
Then the same win with the whole collection already collected: no crash, nothing new saved, something sensible shown.
The read-only half is tools/check_collect.py. Results print as PASS / FAIL lines, plus tools/smoke/out/collect.json.
"""
import json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import cdp  # noqa: E402
from smoke import REPO, SHUT_DIALOGS, free_port, start_server  # noqa: E402

# poll(expr): resolves to the first truthy value of expr, or 0 after `sec` seconds
POLL = """((f, sec) => new Promise((ok) => { const t0 = Date.now(); (function go() { let v = 0; try { v = f(); } catch (e) { v = 0; }
  if (v) return ok(v); if (Date.now() - t0 > sec * 1000) return ok(0); setTimeout(go, 150); })(); }))"""
VISIBLE = "((sel) => [...document.querySelectorAll(sel)].some((e) => e.offsetParent !== null || getComputedStyle(e).position === 'fixed'))"

# the collection's ids as saved, from localStorage (runs in any page of the site)
IDS = {
    "plants": "(() => { const d = JSON.parse(localStorage.getItem('plants.found') || 'null'); return d && Array.isArray(d.found) ? d.found : []; })()",
    "beetles": "(() => { const d = JSON.parse(localStorage.getItem('beetlematch.v1') || 'null'); return d && Array.isArray(d.found) ? d.found : []; })()",
    "twobytwo": "(() => { const d = JSON.parse(localStorage.getItem('fins-frosting-v1') || 'null'); const f = d && d.settings && d.settings.found || {}; const o = []; for (let i = 1; i <= (f.fish || 0); i++) o.push('fish-' + i); for (let i = 1; i <= (f.cupcake || 0); i++) o.push('cupcake-' + i); return o; })()",
    "cupcakes": "(() => { const d = JSON.parse(localStorage.getItem('fins-frosting-v1') || 'null'); const f = d && d.settings && d.settings.found || {}; const o = []; for (let i = 1; i <= (f.cupcake || 0); i++) o.push('cupcake-' + i); return o; })()",
    "deep": "(() => { const d = JSON.parse(localStorage.getItem('trench-lights.found') || 'null'); return d && Array.isArray(d.found) ? d.found : []; })()",
    "strata": "(() => { const d = JSON.parse(localStorage.getItem('strata.found') || 'null'); return d && d.found && typeof d.found === 'object' ? Object.keys(d.found) : []; })()",
    "hoodoo": "(() => { const d = JSON.parse(localStorage.getItem('hoodoodigs.v1') || 'null'); return d && d.found && typeof d.found === 'object' ? Object.keys(d.found) : []; })()",
}

# the museum: the room, and (in the museum page) [{ id, name, found }] for the given saved ids
ROOM = {"plants": "conservatory", "beetles": "bugzoo", "twobytwo": "aquarium", "cupcakes": "cafe", "deep": "aquarium", "strata": "dinohall", "hoodoo": "dinohall"}
MUSEUM_ITEMS = {
    "plants": "(ids) => MUSEUM_DATA.shown('plant').filter((x) => ids.includes(x.id)).map((x) => ({ id: x.id, name: x.name, found: x.found }))",
    "beetles": "(ids) => MUSEUM_DATA.shown('beetle').filter((x) => ids.includes(x.id)).map((x) => ({ id: x.id, name: x.name, found: x.found }))",
    "twobytwo": "(ids) => { const f = MUSEUM_DATA.shown('fish'); return ids.filter((i) => /^fish-/.test(i)).map((i) => f[+i.slice(5) - 1]).filter(Boolean).map((x) => ({ id: x.id, name: x.name, found: x.found })); }",
    "cupcakes": "(ids) => { const f = MUSEUM_DATA.shown('cupcake'); return ids.filter((i) => /^cupcake-/.test(i)).map((i) => f[+i.slice(8) - 1]).filter(Boolean).map((x) => ({ id: x.id, name: x.name, found: x.found, cake: true })); }",
    "deep": "(ids) => MUSEUM_DATA.shown('deep').filter((x) => ids.includes(x.id)).map((x) => ({ id: x.id, name: x.name, found: x.found }))",
    "strata": "(ids) => MUSEUM_DATA.strata().filter((s) => s.pieces.some((p) => ids.includes(p.id))).map((s) => ({ id: s.id, name: s.name, found: s.pieces.filter((p) => ids.includes(p.id)).every((p) => p.found), strata: true }))",
    "hoodoo": "(ids) => MUSEUM_DATA.shown('fossil').filter((x) => ids.includes(x.id)).map((x) => ({ id: x.id, name: x.name, found: x.found }))",
}
# in the museum's #room/all list: is this item shown as found?
SHOWN_IN_LIST = """((it) => it.strata ? !!document.querySelector(`#mu-list .mu-strata-cell[data-strata="${it.id}"]:not(.locked)`)
  : [...document.querySelectorAll('#mu-list .mu-cell:not(.locked) b')].some((b) => b.textContent.trim() === it.name))"""

# every id there is, for the everything-collected pass (runs in the game's own page, after it has loaded)
ALL = {
    "plants": "Object.values(PLANT_REWARD.KIND).flat()",
    "beetles": "fetch('img/beetles.json').then((r) => r.json()).then((l) => l.map((b) => b.id))",
    "deep": "MUSEUM_DEEP.ready().map((e) => e.id)",
}

PLANT_WIN = "%s.demoWin()"
# Each game: path, collection, query, the win (an expression resolving truthy once the win is under way), the card
# that shows the find (a CSS selector, visible), the card when everything is already found, and seconds to wait.
GAMES = [
    dict(path="garden-strands", coll="plants", win=PLANT_WIN % "__gs", card=".fc-read", full_card=".fc-read"),
    dict(path="hanagrams", coll="plants", win=PLANT_WIN % "__hana", card=".fc-read", full_card=".fc-read"),
    dict(path="vine-weaver", coll="plants", win=PLANT_WIN % "__vine", card=".fc-read", full_card=".fc-read"),
    dict(path="sliding-vines", coll="plants", win=PLANT_WIN % "__vines", card=".fc-read", full_card=".fc-read"),
    dict(path="word-square", coll="plants", win=PLANT_WIN % "__square", card=".fc-read", full_card=".fc-read"),
    dict(path="beetle-match", coll="beetles",
         # every pair but one solved by the hook, then the last pair turned over by two real taps (demoWin's solve()
         # skips the "new this game" list, so its end card never shows the find strip)
         win="""(async () => { const B = window.BEETLE, w = (ms) => new Promise((ok) => setTimeout(ok, ms)); B.startGame();
           for (let i = 0; i < 100 && !(B.G && B.G.cards && !B.G.won); i++) await w(150);
           const left = () => B.G.slots.map((k, s) => [k, s]).filter(([k]) => !B.G.cards[k].by);
           B.solve(left().length / 2 - 1); await w(700); const [[k0, s0]] = left(), s1 = left().find(([k]) => k !== k0 && B.G.cards[k].b === B.G.cards[k0].b)[1];
           B.flipAt(s0); await w(500); B.flipAt(s1); return 1; })()""",
         card=".fc-strip", full_card="#endTitle", sec=40),
    # the real merge path: two 1024 tiles slid together make the 2048 (the win tile), the way a player makes it
    dict(path="double-bubble", coll="twobytwo",
         win="(FF_debug.set([10,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0]), FF_debug.move('left'), 1)", card=".fc-strip", full_card=".fc-strip",  sec=40,
         full_seed={"fins-frosting-v1": {"settings": {"theme": "fish", "found": {"fish": 13, "cupcake": 14}}}}),
    dict(path="double-bubble", coll="cupcakes",
         win="(document.querySelector('.theme-btn[data-theme=cupcake]').click(), FF_debug.set([10,10,0,0,0,0,0,0,0,0,0,0,0,0,0,0]), FF_debug.move('left'), 1)",
         card=".fc-strip", full_card=".fc-strip", sec=40,
         full_seed={"fins-frosting-v1": {"settings": {"theme": "cupcake", "found": {"fish": 13, "cupcake": 14}}}}),
    # Trench Lights' smoke win clears a ready-made board with no special bubble in it. Here the same board gets one
    # (hung under the lanterns), so clearing it collects the friend, the way the game's own rule does.
    dict(path="trench-lights", coll="deep", query="?nohelp",
         win="""(() => { const G = window.TL_GRID, land = G.land; let once = false;
           G.land = function (g, r, c, k) { if (!once) { once = true; if (g.rows[3] && g.rows[3][4] == null) g.rows[3][4] = 9; } return land.apply(this, arguments); };
           return __tl.demoWin(); })()""", card=".tlc-moment", full_card=".tlc-moment"),
    # Strata: real taps on the cliff until a fossil piece comes free (its find card shows)
    dict(path="strata", coll="strata",
         win="""(async () => { if (document.getElementById('help').open) document.getElementById('help').close();
           const f = document.getElementById('find'), n0 = __strata.state().found;   // until a piece comes free (a spare, once all are found)
           const w = (ms) => new Promise((ok) => setTimeout(ok, ms));
           // taps() only tries plain rock groups; when only a crystal or thunder block can move, tap that (as a player would)
           const any = async () => { for (let r = 0; r < 9; r++) for (let c = 0; c < 8; c++) if (__strata.group(r, c) > 0) { await __strata.tap(r, c); await w(900); return; } await w(900); };
           // (the card also shows "A new creature is buried in this layer" as a layer starts: that one doesn't count)
           const freed = () => __strata.state().found !== n0 || (!f.hidden && /spare/i.test(f.textContent));
           for (let i = 0; i < 80 && !freed(); i++) { const s0 = __strata.state().score; await __strata.taps(3); if (__strata.state().score === s0) await any(); }
           return 1; })()""",
         card="#find:not([hidden])", full_card="#find:not([hidden])", sec=6, full_js="""(async () => {
           const ids = STRATA_FINDS.collection().sets.flatMap((s) => s.pieces.map((p) => p.id)), f = {};
           ids.forEach((id, i) => { f[id] = { at: '2026-12-01', n: i }; }); __strata.setFound(f); return ids.length; })()"""),
    # Hoodoo Digs: a real dig, every find uncovered, then the dig ends and the finds are cleaned and kept
    dict(path="hoodoo-digs", coll="hoodoo",
         win="""(async () => { const H = window.HOODOO, w = (ms) => new Promise((ok) => setTimeout(ok, ms));
           H.S.seenHelp = true; H.start(); await w(900); const n = H.G.finds.length; for (let i = 0; i < n; i++) H.uncover(i);
           await w(300); H.endDig('done'); for (let i = 0; i < 60 && document.getElementById('endCard').offsetParent === null; i++) { try { H.skipClean(); } catch (e) {} await w(300); }
           return n; })()""", card="#endCard", full_card="#endCard", sec=4, full_js="""(() => {
           const c = FOSSIL_FINDS.collection(), ids = c.sets.flatMap((s) => s.pieces.map((p) => p.id)).concat(c.items.map((x) => x.id));
           ids.forEach((id) => { HOODOO.S.found[id] = { at: '2026-12-01', site: 'hoodoo' }; }); localStorage.setItem(FOSSIL_FINDS.KEY, JSON.stringify(HOODOO.S)); return ids.length; })()"""),
]


class Run:
    def __init__(self, b, base):
        self.b, self.base = b, base

    def errors(self):
        out = []
        for e in self.b.take_events():
            m, p = e.get("method"), e.get("params", {})
            if m == "Runtime.exceptionThrown":
                x = p["exceptionDetails"]
                out.append(((x.get("exception") or {}).get("description") or x.get("text", "?")).split("\n")[0][:180])
            elif m == "Runtime.consoleAPICalled" and p.get("type") == "error":
                out.append("console.error: " + " ".join(str(a.get("value", a.get("description", ""))) for a in p.get("args", []))[:180])
            elif m == "Network.responseReceived" and p["response"]["status"] >= 400 and "favicon" not in p["response"]["url"]:
                out.append(f"{p['response']['status']} {p['response']['url'].replace(self.base, '')}")
        return out

    def nav(self, url, settle=2.5):
        self.b.cmd("Page.navigate", url=url)
        t0 = time.time()
        while time.time() - t0 < 20:
            try:
                if self.b.js("document.readyState") == "complete": break
            except Exception:
                pass
            time.sleep(0.2)
        time.sleep(settle)

    def wipe(self, seed=None):
        b = self.b
        b.cmd("Page.navigate", url="about:blank"); time.sleep(0.1)
        b.cmd("Storage.clearDataForOrigin", origin=self.base, storageTypes="all")
        self.nav(f"{self.base}/__smoke_blank__", 0.2)
        b.js("(() => { localStorage.clear(); sessionStorage.clear(); return 1; })()")
        if seed:
            b.js("((d) => { for (const k in d) localStorage.setItem(k, JSON.stringify(d[k])); return 1; })(%s)" % json.dumps(seed))
        b.take_events()

    def game(self, g, full=False):
        b, coll = self.b, g["coll"]
        res = dict(game=g["path"], coll=coll, full=full, why=[], new=[], shown=[])
        self.wipe(g.get("full_seed") if full else None)
        url = f"{self.base}/{g['path']}/" + g.get("query", "")
        self.nav(url, 2.5)
        b.js(SHUT_DIALOGS); time.sleep(0.5)
        if full and not g.get("full_seed"):   # fill the collection, then load the page again so the game reads it
            if g.get("full_js"):
                n = b.js(g["full_js"], timeout=40)
            else:
                ids = b.js(ALL[coll], timeout=40) or []
                n = len(ids)
                seed = {"plants": lambda: {"plants.found": {"v": 1, "found": ids, "at": {}, "from": {}}},
                        "beetles": lambda: {"beetlematch.v1": {"found": ids, "fresh": []}},
                        "deep": lambda: {"trench-lights.found": {"v": 1, "found": ids, "at": {}, "fresh": [], "cur": None, "dry": 0, "met": 9}}}[coll]()
                b.js("((d) => { for (const k in d) localStorage.setItem(k, JSON.stringify(d[k])); return 1; })(%s)" % json.dumps(seed))
            if not n:
                res["why"].append("could not fill the collection for the everything-found pass")
            self.nav(url, 2.5); b.js(SHUT_DIALOGS); time.sleep(0.5)
        before = b.js(IDS[coll]) or []
        b.take_events()
        try:
            ok = b.js(f"Promise.resolve({g['win']})", timeout=90)
        except Exception as e:
            ok = 0; res["why"].append(f"the win hook threw: {str(e)[:160]}")
        if not ok:
            res["why"].append("the win hook did not start a win")
        card = b.js(f"{POLL}(() => {VISIBLE}({json.dumps(g['full_card' if full else 'card'])}), {g.get('sec', 14)})", timeout=60)
        time.sleep(1.0)
        after = b.js(IDS[coll]) or []
        res["new"] = [i for i in after if i not in before]
        res["count"] = [len(before), len(after)]
        res["card"] = bool(card)
        res["text"] = (b.js("document.body.innerText") or "")[:4000]
        errs = self.errors()
        if errs: res["why"] += [f"error: {e}" for e in errs[:4]]
        if not card: res["why"].append(f"the find's card never showed ({g['full_card' if full else 'card']})")
        if full:
            if res["new"]: res["why"].append(f"saved again though everything was found: {res['new'][:4]}")
        elif not res["new"]:
            res["why"].append(f"no new id saved (had {len(before)}, now {len(after)})")
        # the museum
        self.nav(f"{self.base}/arcade/museum.html#{ROOM[coll]}/all", 3.5)
        if coll == "beetles":
            b.js(f"{POLL}(() => MUSEUM_DATA.count('beetle').of && MUSEUM_DATA.shown('beetle').length, 8)")
        items = b.js(f"({MUSEUM_ITEMS[coll]})({json.dumps(res['new'] if not full else after)})") or []
        cnt = b.js(f"(() => {{ const c = MUSEUM_DATA.count({json.dumps({'plants': 'plant', 'beetles': 'beetle', 'twobytwo': 'fish', 'cupcakes': 'cupcake', 'deep': 'deep', 'strata': 'fossil', 'hoodoo': 'fossil'}[coll])}); return [c.got, c.of]; }})()")
        res["museum_count"] = cnt
        if not full:
            if res["new"] and not items:
                res["why"].append(f"museum has none of the new ids: {res['new'][:4]}")
            for it in items:
                if not it["found"]: res["why"].append(f"museum lists {it['id']} but not as found")
                elif not b.js(f"({SHOWN_IN_LIST})({json.dumps(it)})"): res["why"].append(f"museum list doesn't show {it['name']} as found")
                else: res["shown"].append(it["name"])
            if coll in ("plants", "beetles", "twobytwo", "cupcakes", "deep") and items and not any(it["name"].lower() in res["text"].lower() for it in items):
                res["note"] = "the find's name isn't in the game's win text (the card may show it as a picture)"
        elif coll in ("plants", "beetles", "deep") and cnt and cnt[0] != cnt[1]:
            res["why"].append(f"museum count {cnt[0]} of {cnt[1]} after collecting everything")
        # the room itself, and the deep friends swimming in the aquarium
        self.nav(f"{self.base}/arcade/museum.html#{ROOM[coll]}", 3.0)
        if coll == "deep" and not full:
            for i in res["new"]:
                if not b.js(f"!!document.querySelector('#mu-scene .aq-fish[data-id=\"{i}\"]:not(.locked)')"):
                    res["why"].append(f"{i} isn't swimming in the aquarium room")
        errs = self.errors()
        if errs: res["why"] += [f"museum error: {e}" for e in errs[:4]]
        res["ok"] = not res["why"]
        del res["text"]
        return res


def main():
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    only = set(args[0].split(",")) if args else None
    port = free_port()
    srv = start_server({}, port)
    base = f"http://127.0.0.1:{port}"
    b = cdp.Browser(cdp.find_browser(), port=free_port())
    out = []
    try:
        b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=1, mobile=True)
        r = Run(b, base)
        for full in ([False] if "--no-full" in sys.argv else [False, True]):
            print("-- " + ("everything already collected" if full else "a win gives a find"))
            for g in GAMES:
                if only and g["path"] not in only: continue
                try:
                    res = r.game(g, full)
                except Exception as e:
                    res = dict(game=g["path"], coll=g["coll"], full=full, ok=False, why=[f"robot error: {str(e)[:200]}"])
                out.append(res)
                got = f"new {res.get('new', [])[:3]}" if not full else f"count {res.get('count')}"
                print(f"{'PASS' if res['ok'] else 'FAIL'}  {g['path']:15} {g['coll']:9} {got}  museum {res.get('museum_count')}"
                      + (f"  shown: {', '.join(res.get('shown', [])[:3])}" if res.get("shown") else "")
                      + (f"  {'; '.join(res['why'])}" if res["why"] else "") + (f"  (note: {res['note']})" if res.get("note") else ""))
    finally:
        b.close(); srv.shutdown()
    os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
    with open(os.path.join(HERE, "out", "collect.json"), "w", encoding="utf-8") as f:
        json.dump(out, f, indent=1)
    bad = [x for x in out if not x["ok"]]
    print(f"collect: {len(out) - len(bad)} pass, {len(bad)} fail")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main())
