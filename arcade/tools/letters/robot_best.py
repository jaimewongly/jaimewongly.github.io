"""The robot test for the best letters (arcade/js/letters.js, kind "best"): fakes her new bests and opens the town.

    python arcade/tools/letters/robot_best.py

(needs Edge or Chrome; it serves the repo itself on a spare local port). Every letter but the best ones is marked as
already sent, so the next letter must be a best letter when a fresh best is in "cozy.bests.v1". It checks that:
  1. a puzzle time (Sock Drawer, 1:42 on "8×8 Tricky") brings a best letter with "1:42" filled in and no { } left;
  2. the same best never brings a second best letter (the game is marked in the letters' save; once every letter she
     can get has come, an ordinary letter may come round again: js/letters-loop.js);
  3. a bowling score (Roly Poly Lanes, 187) brings one with "187" filled in;
  4. a best older than a week, or no "cozy.bests.v1" at all, brings no best letter.
Exit 1 on any failure."""
import functools, http.server, json, os, socketserver, sys, threading, time
FIXED = int(time.mktime((2026, 12, 22, 12, 0, 0, 0, 0, -1)))   # the page's fixed clock (seconds)

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser  # noqa: E402

DAY = 86400000


def main():
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a):
            pass
    handler = functools.partial(Quiet, directory=ROOT)
    fails = []
    with socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler) as srv:   # threaded: a page asks for many files at once
        port = srv.server_address[1]
        base = f"http://127.0.0.1:{port}"
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        b = Browser(find_browser(), port=9463)
        try:
            b.cmd("Page.enable"); b.cmd("Runtime.enable")
            # the page's clock: fixed to Dec 22, 2026, noon (outside every holiday window, so no holiday card takes the slot)
            b.cmd("Page.addScriptToEvaluateOnNewDocument", source="""(() => { const RD = Date, off = %d - RD.now();
              function FD(...a) { if (!(this instanceof FD)) return new RD(RD.now() + off).toString(); return a.length ? new RD(...a) : new RD(RD.now() + off); }
              FD.prototype = RD.prototype; FD.now = () => RD.now() + off; FD.UTC = RD.UTC; FD.parse = RD.parse; window.Date = FD; })();""" % (FIXED * 1000))
            b.cmd("Page.navigate", url=base + "/arcade/town.html"); time.sleep(3)   # a warm-up visit: a cold first load can trip
            b.take_events()
            b.cmd("Page.navigate", url=base + "/arcade/sw.js"); time.sleep(1)
            # every letter's id, read once from the data file
            ids = b.js(f"""fetch("/arcade/js/letters-data.js").then(r => r.text()).then(src => {{
                (0, eval)(src); return window.LETTERS_DATA.L.map(l => [l.id, l.k]); }})""")
            plain = {i: 1 for i, k in ids if k != "best"}

            # this season's card already came (js/letters-cards.js seasonKey), so a season's card never takes the slot
            def season_key():
                t = time.localtime(FIXED); md = t.tm_mon * 100 + t.tm_mday
                sn = "spring" if 320 <= md <= 620 else "summer" if 621 <= md <= 921 else "autumn" if 922 <= md <= 1220 else "winter"
                return f"{t.tm_year - (1 if sn == 'winter' and t.tm_mon < 4 else 0)}-{sn}"

            def run(bests, sent_extra=None, state=None):
                now = FIXED * 1000
                st = state or {"v": 1, "next": 0, "wait": None, "read": [], "sent": dict(plain, **(sent_extra or {})), "cardSeason": season_key()}
                setup = "localStorage.clear();" + f"localStorage.setItem('cozy.letters.v1', {json.dumps(json.dumps(st))});"
                if bests is not None:
                    bb = {k: dict(v, at=now - v.pop("ago", 0)) for k, v in bests.items()}
                    setup += f"localStorage.setItem('cozy.bests.v1', {json.dumps(json.dumps(bb, ensure_ascii=False))});"
                b.js(setup)
                b.cmd("Page.navigate", url=base + "/arcade/town.html")
                for _ in range(40):
                    time.sleep(0.25)
                    try:
                        if b.js("!!(window.COZY_LETTERS && document.readyState === 'complete')"):
                            break
                    except Exception:
                        pass
                time.sleep(0.5)
                return b.js("JSON.parse(localStorage.getItem('cozy.letters.v1'))")

            # 1. a puzzle time
            s = run({"sock-drawer|8×8 Tricky": {"kind": "time", "value": 102, "label": "8×8 Tricky"}})
            w = (s or {}).get("wait") or {}
            if not w or not w.get("id", "").count("best"):
                fails.append(f"1: no best letter came for a Sock Drawer time (wait: {w})")
            elif "1:42" not in w.get("t", "") or "{" in w.get("t", ""):
                fails.append(f"1: the time isn't filled in: {w.get('t')}")
            else:
                print(f"PASS 1  {w['id']} ({w['f']}): {w['t']}")
            # 2. the same best again: nothing new
            if s:
                s2 = dict(s, wait=None, next=0, read=[w] if w else [])
                s2 = run({"sock-drawer|8×8 Tricky": {"kind": "time", "value": 102, "label": "8×8 Tricky", "ago": 60000}}, state=s2)
                if "best" in ((s2 or {}).get("wait") or {}).get("id", ""):   # an ordinary letter may come again now (the loop)
                    fails.append(f"2: a second letter came for the same best: {s2['wait'].get('id')}")
                else:
                    print("PASS 2  the same best brings no second letter")
            # 3. a bowling score
            s = run({"roly-poly-lanes|best": {"kind": "score", "value": 187}})
            w = (s or {}).get("wait") or {}
            if not w or "best" not in w.get("id", "") or "187" not in w.get("t", "") or "{" in w.get("t", ""):
                fails.append(f"3: no filled bowling best letter (wait: {w})")
            else:
                print(f"PASS 3  {w['id']} ({w['f']}): {w['t']}")
            # 4. too old, and no record at all
            s = run({"sock-drawer|8×8 Tricky": {"kind": "time", "value": 102, "label": "8×8 Tricky", "ago": 8 * DAY}})
            s0 = run(None)
            bw = lambda x: "best" in ((x or {}).get("wait") or {}).get("id", "")
            if bw(s) or bw(s0):
                fails.append("4: a letter came for a best older than a week, or with no bests record")
            else:
                print("PASS 4  nothing for an old best or a missing record")
            errs = [e for e in b.take_events() if e.get("method") == "Runtime.exceptionThrown"]
            for e in errs:
                fails.append("page error: " + json.dumps(e["params"]["exceptionDetails"].get("exception", {}).get("description", ""))[:300])
        finally:
            b.close()
            srv.shutdown()
    for f in fails:
        print("FAIL " + f)
    print("0 fail" if not fails else f"{len(fails)} fail")
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
