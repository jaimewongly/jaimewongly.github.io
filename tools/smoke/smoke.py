"""The smoke robot: opens every Cozy Arcade game at three screen sizes and checks it still looks alive.

    python tools/smoke/smoke.py                  a full run  -> tools/smoke/out/<date>/report.md + screenshots
    python tools/smoke/smoke.py --only teeny-golf,masyu
    python tools/smoke/smoke.py --changed --sizes iphone
                                                 test the games whose folders this branch changed vs origin/main
                                                 (like --only; committed, uncommitted and new files all count)
    python tools/smoke/smoke.py --ref origin/main   test each game as it is on origin/main (a snapshot; folders untouched)
    python tools/smoke/smoke.py --save-baseline  also copy small screenshots into tools/smoke/baseline/
    python tools/smoke/smoke.py --compare        diff the newest run against the baseline
    python tools/smoke/smoke.py --covers         only the cover check (no browser): every game in games.js has its
                                                 covers.html recipe, theme, card colour, cover and share picture
                                                 (it also runs by itself whenever the arcade is tested)
    python tools/smoke/smoke.py --drift          only the drift checks (no browser): tools/check_house.py,
                                                 check_versions.py, check_launch.py, check_wins.py, check_collect.py
                                                 and check_props.py
                                                 (they also run by themselves on every run, as a report section)

The LAST line printed is always `SMOKE n/m passed (...)`, so callers can `tail -1` it.
Recommended default: `--sizes iphone` (about 25 s less per extra size) for any change that cannot alter layout
(JS logic, sound, colours inside a canvas). Run small + ipad (leave --sizes out) only when CSS or HTML layout changed.

It uses ONE headless browser for the whole run and one small local web server, and stops both when it ends.
Standard library only, plus Pillow for --save-baseline and --compare.
"""
import argparse, datetime, functools, http.server, io, json, os, re, shutil, subprocess, sys, tarfile, tempfile, threading, time, urllib.parse

HERE = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import cdp  # noqa: E402

SIZES = [("iphone", 390, 844, 2), ("small", 320, 568, 2), ("ipad", 1024, 1366, 2)]
SAMPLE_S = 4            # how long the runaway check watches a page
FRAME_AVG_MS = 50       # slower than this on average = runaway
NODE_GROWTH = 40        # the page must gain at least this many elements, growing at every sample, to count as runaway
FIXED_DAY = "2026-06-15T10:00:00"   # every page believes it is this moment, so daily puzzles and seasons hold still
SEED = 20261224
IGNORE_404 = ("/favicon.ico", "/__smoke_blank__")      # the browser asks for this by itself; the real site has none either

# Runs before any of the page's own code: a steady clock and steady dice, so two runs draw the same puzzle.
STEADY = """(() => {
  const R = Date, off = new R(%r).getTime() - R.now();
  function D(...a) { if (!new.target) return new R(R.now() + off).toString(); return a.length ? new R(...a) : new R(R.now() + off); }
  D.prototype = R.prototype; D.now = () => R.now() + off; D.parse = R.parse; D.UTC = R.UTC; window.Date = D;
  let s = %d;
  Math.random = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
})();""" % (FIXED_DAY, SEED)

# For forced-win pages only: shut the first-visit help so it cannot cover the show.
SHUT_EARLY = """(() => { const t0 = performance.now(); const iv = setInterval(() => {
  if (performance.now() - t0 > 1500) return clearInterval(iv);
  document.querySelectorAll('dialog[open]').forEach((d) => { try { d.close(); } catch (e) {} });
}, 50); })();"""

FRAMES_ON = "window.__smoke = { d: [], last: 0, on: true }; requestAnimationFrame(function f(t) { const S = window.__smoke; if (!S.on) return; if (S.last) S.d.push(t - S.last); S.last = t; requestAnimationFrame(f); }); 1"
FRAMES_OFF = "(() => { const S = window.__smoke; S.on = false; const d = S.d.slice().sort((a, b) => a - b); const n = d.length; return { n, avg: n ? d.reduce((a, b) => a + b, 0) / n : 0, p95: n ? d[Math.floor(n * 0.95)] : 0, max: n ? d[n - 1] : 0 }; })()"
NODES = "document.getElementsByTagName('*').length"
OVERFLOW = "Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0) - innerWidth"
OPEN_DIALOGS = "document.querySelectorAll('dialog[open]').length"
# Put away a first-visit help box the way a player would: its own close button, or Escape.
SHUT_DIALOGS = """(() => {
  document.querySelectorAll('[data-close]').forEach((b) => { if (b.offsetParent !== null) { try { b.click(); } catch (e) {} } });
  document.querySelectorAll('dialog[open]').forEach((d) => { try { const b = d.querySelector('[data-close], form[method=dialog] button, button'); b ? b.click() : d.close(); if (d.open) d.close(); } catch (e) {} });
  for (const t of [document.activeElement || document.body, document])
    for (const k of ['keydown', 'keyup']) t.dispatchEvent(new KeyboardEvent(k, { key: 'Escape', code: 'Escape', keyCode: 27, bubbles: true }));
  return 1; })()"""

# House rule (new-game-launch.md): a help sheet opens scrolled to the top. Finds an open sheet whose own or
# inner scroller overflows and is not at scrollTop 0; returns a short description of the first one, or "".
SHEET_SCROLL = """(() => {
  const open = [...document.querySelectorAll('dialog[open], [role=dialog]')].filter((d) => d.tagName === 'DIALOG' || d.offsetParent !== null);
  for (const d of open) for (const e of [d, ...d.querySelectorAll('*')])
    if (e.scrollTop > 0 && e.scrollHeight > e.clientHeight + 1) return (d.id || d.className || 'dialog') + ' opens scrolled to ' + Math.round(e.scrollTop) + ' px of ' + (e.scrollHeight - e.clientHeight);
  return '';
})()"""
# Then the same for the "?" button: open it, look once it has settled, leave the sheet shut again.
HELP_SCROLL = """new Promise((ok) => {
  const b = [...document.querySelectorAll('button[aria-label="How to play"]')].find((x) => x.offsetParent !== null); if (!b || b.offsetParent === null || b.disabled) return ok('none');
  try { b.click(); } catch (e) { return ok('none'); }
  setTimeout(() => ok(%s), 150);
})""" % SHEET_SCROLL


# --self-test adds this to a temporary copy of a game: one of each kind of trouble the robot should catch.
BREAK = """
<script>setTimeout(() => { throw new Error("smoke self-test: thrown on purpose"); }, 50);</script>
<img src="smoke-self-test-missing.png" alt="">
<div style="width:200vw;height:1px"></div>
<script>setInterval(() => { for (let i = 0; i < 30; i++) document.body.appendChild(document.createElement("i")); }, 100);</script>
"""
EXPECT = ["error(s)", "failed request", "sideways overflow", "elements keep growing"]


# ---------------------------------------------------------------- the game list and where each game lives
def read_config(path):
    cfg = {}
    if path and os.path.exists(path):
        with open(path, encoding="utf-8") as f:
            cfg = json.load(f)
    rel = lambda p: p if os.path.isabs(p) else os.path.normpath(os.path.join(REPO, p))
    cfg["code_dir"] = rel(cfg.get("code_dir", ".."))
    cfg["games_js"] = rel(cfg["games_js"]) if cfg.get("games_js") else None
    cfg.setdefault("port", 0); cfg.setdefault("cdp_port", 0)   # 0 = any free port, so two helpers never share one
    return cfg


def git(folder, *a):
    r = subprocess.run(["git", "-C", folder, *a], capture_output=True, text=True)
    return r.stdout.strip() if r.returncode == 0 else None


def find_folders(code_dir):
    """Every checkout in code_dir, keyed by its remote's repo name (the game's URL path). Folder names often differ."""
    out = {}
    if not os.path.isdir(code_dir):
        return out
    for name in sorted(os.listdir(code_dir)):
        d = os.path.join(code_dir, name)
        if os.path.isdir(os.path.join(d, ".git")):
            url = git(d, "remote", "get-url", "origin") or ""
            m = re.search(r"[:/]([^/:]+?)(?:\.git)?/?$", url)
            if m:
                out.setdefault(m.group(1), d)
    return out


def read_games(games_js):
    """The live games from the arcade's list: not hidden, not a greyed 'coming soon' tile."""
    src = open(games_js, encoding="utf-8").read()
    hid = re.search(r"ARCADE_HIDDEN\s*=\s*\[([^\]]*)\]", src)
    hidden = set(re.findall(r'"([^"]+)"', hid.group(1))) if hid else set()
    body = src[src.index("ARCADE_GAMES"):]
    hits = list(re.finditer(r'\bid:\s*"([^"]+)",\s*name:\s*"([^"]+)",\s*url:\s*"/([^"/]+)/"', body))
    games = []
    for i, m in enumerate(hits):
        chunk = body[m.end():hits[i + 1].start() if i + 1 < len(hits) else len(body)]
        soon = re.search(r"\bsoon:\s*(true|\"open\")", chunk.split("\n  //")[0])
        games.append(dict(id=m.group(1), name=m.group(2), path=m.group(3), hidden=m.group(1) in hidden, soon=bool(soon and soon.group(1) == "true")))
    return games


def snapshot(folder, ref, dest):
    """Copy the game exactly as it is at `ref` into dest, without touching the folder's own files or branch."""
    os.makedirs(dest, exist_ok=True)
    # autocrlf off: the bytes exactly as they are stored, which is what the web serves
    r = subprocess.run(["git", "-C", folder, "-c", "core.autocrlf=false", "-c", "core.eol=lf", "archive", "--format=tar", ref], capture_output=True)
    if r.returncode != 0:
        raise RuntimeError(r.stderr.decode("utf-8", "replace").strip())
    with tarfile.open(fileobj=io.BytesIO(r.stdout)) as t:
        t.extractall(dest, filter="data")
    return dest


# ---------------------------------------------------------------- one web server for every game
class Handler(http.server.SimpleHTTPRequestHandler):
    roots = {}

    def translate_path(self, path):
        p = urllib.parse.unquote(path.split("?", 1)[0].split("#", 1)[0])
        parts = [x for x in p.split("/") if x not in ("", ".", "..")]
        if parts and parts[0] in self.roots:
            return os.path.join(self.roots[parts[0]], *parts[1:])
        # anything else comes from the top of this repo, just as on the real site (shared folders such as /house/)
        if parts and not parts[0].startswith(".") and os.path.isdir(os.path.join(REPO, parts[0])):
            return os.path.join(REPO, *parts)
        return os.path.join(HERE, "__nothing_here__")

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


class Server(http.server.ThreadingHTTPServer):
    allow_reuse_address = False   # on Windows, "reuse" would let two programs answer on one port
    daemon_threads = True
    request_queue_size = 128      # a game asks for many files at once


def free_port():
    import socket
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def start_server(roots, port):
    Handler.roots = roots
    srv = Server(("127.0.0.1", port), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


# ---------------------------------------------------------------- looking for test hooks in a game's code
SKIP_DIRS = {"tools", "test", "tests", "node_modules", "vendor", "docs", "mock", "mocks", "mockups", ".git", "img", "audio", "sounds"}


def scan_hooks(folder):
    params, globs = set(), set()
    for base, dirs, files in os.walk(folder):
        dirs[:] = [d for d in dirs if d.lower() not in SKIP_DIRS and not d.startswith(("_", "."))]
        for fn in files:
            if not fn.endswith((".js", ".html")) or fn.endswith(".min.js"):
                continue
            try:
                src = open(os.path.join(base, fn), encoding="utf-8", errors="replace").read()
            except OSError:
                continue
            if len(src) > 3_000_000:
                continue
            params.update(re.findall(r"\[\?&\]\(?([A-Za-z]{2,})", src))
            names = set(re.findall(r"(?:const|let|var)\s+(\w+)\s*=\s*new URLSearchParams\(location\.search\)", src))
            params.update(re.findall(r"new URLSearchParams\(location\.search\)\.(?:get|has)\(\s*['\"](\w+)['\"]", src))
            for v in names:
                params.update(re.findall(r"\b%s\.(?:get|has)\(\s*['\"](\w+)['\"]" % re.escape(v), src))
            globs.update(re.findall(r"window\.(__\w+|\w*(?:[Dd]ebug|DEBUG|TEST)\w*)\s*=", src))
    return sorted(params), sorted(globs)


# ---------------------------------------------------------------- checking one page
class Checker:
    def __init__(self, browser, base, outdir):
        self.b, self.base, self.out = browser, base, outdir

    def _collect(self, st):
        for e in self.b.take_events():
            m, p = e["method"], e.get("params", {})
            if m == "Runtime.exceptionThrown":
                x = p["exceptionDetails"]
                st["errors"].append("uncaught: " + ((x.get("exception") or {}).get("description") or x.get("text", "?")).split("\n")[0][:200])
            elif m == "Runtime.consoleAPICalled" and p["type"] in ("error", "assert"):
                st["errors"].append("console: " + " ".join(str(a.get("value", a.get("description", ""))) for a in p["args"])[:200])
            elif m == "Log.entryAdded" and p["entry"]["level"] == "error" and p["entry"].get("source") != "network":
                st["errors"].append("log: " + p["entry"]["text"][:200])
            elif m == "Network.requestWillBeSent":
                st["open"][p["requestId"]] = p["request"]["url"]; st["quiet"] = time.time()
            elif m == "Network.responseReceived":
                r = p["response"]
                if r["status"] >= 400 and not urllib.parse.urlparse(r["url"]).path in IGNORE_404:
                    st["failed"].append(f"{r['status']} {self._short(r['url'])}")
            elif m == "Network.loadingFinished":
                st["open"].pop(p["requestId"], None); st["quiet"] = time.time()
            elif m == "Network.loadingFailed":
                url = st["open"].pop(p["requestId"], "?"); st["quiet"] = time.time()
                if not p.get("canceled") and p.get("errorText") not in ("net::ERR_ABORTED",):
                    st["failed"].append(f"{p.get('errorText', 'failed')} {self._short(url)}")
            elif m == "Page.loadEventFired":
                st["loaded"] = time.time()
            elif m == "Page.javascriptDialogOpening":
                st["errors"].append("alert box: " + p.get("message", "")[:120])
                try: self.b.cmd("Page.handleJavaScriptDialog", accept=True)
                except Exception: pass

    def _short(self, url):
        return url[len(self.base):] if url.startswith(self.base) else url[:120]

    def _wait(self, st, sec):
        end = time.time() + sec
        while time.time() < end:
            time.sleep(min(0.1, max(0, end - time.time()))); self.b.pump(); self._collect(st)

    def run(self, path, size, hook=None):
        sname, w, h, dpr = size
        b = self.b
        tag = f"{path}--{sname}" + (f"--{hook['name']}" if hook else "")
        st = dict(errors=[], failed=[], open={}, quiet=time.time(), loaded=None)
        res = dict(path=path, size=sname, hook=hook["name"] if hook else "", shots=[], why=[], nodes=[], frames=None, overflow=0)
        b.cmd("Page.navigate", url="about:blank"); time.sleep(0.15)
        b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=dpr, mobile=True)
        b.cmd("Emulation.setTouchEmulationEnabled", enabled=True, maxTouchPoints=5)
        b.cmd("Storage.clearDataForOrigin", origin=self.base.rstrip("/"), storageTypes="all")
        # belt and braces: an empty page on the same site, wiped by hand (a game may save as it is closed)
        b.cmd("Page.navigate", url=f"{self.base}/__smoke_blank__")
        for _ in range(100):   # only wipe once the empty page is really the one showing
            if b.js("(() => { try { if (location.pathname !== '/__smoke_blank__') return 0; localStorage.clear(); sessionStorage.clear(); return localStorage.length === 0 ? 1 : 0; } catch (e) { return 0; } })()"):
                break
            time.sleep(0.05)
        else:
            res["why"].append("the robot could not wipe saved data before this page")
        b.pump(); b.take_events()
        url = f"{self.base}/{path}/" + ((hook or {}).get("query") or "")
        save = (hook or {}).get("save")
        if save: hook = None
        extra = None
        def load(u):
            st["loaded"] = None
            b.cmd("Page.navigate", url=u)
            t0 = time.time()
            while not st["loaded"] and time.time() - t0 < 25:
                self._wait(st, 0.1)
            if not st["loaded"]:
                res["why"].append("the page never finished loading (25 s)")
            return st["loaded"] or time.time()

        def settle(loaded):
            # at least 1.5 s after load, then until the network has been quiet for half a second (10 s at most)
            self._wait(st, 1.5)
            while (st["open"] or time.time() - st["quiet"] < 0.5) and time.time() - loaded < 10:
                self._wait(st, 0.1)

        try:
            if hook:   # a first visit, with the help put away, so the show then plays on a second visit with nothing over it
                settle(load(f"{self.base}/{path}/")); b.js(SHUT_DIALOGS); self._wait(st, 0.4)
                extra = b.cmd("Page.addScriptToEvaluateOnNewDocument", source=SHUT_EARLY)["identifier"]
            if save:   # a player's saved progress, put in place before the game's own code runs
                load(f"{self.base}/__smoke_blank__"); st["failed"].clear()
                b.js("(() => { const d = %s; for (const k in d) localStorage.setItem(k, typeof d[k] === 'string' ? d[k] : JSON.stringify(d[k])); return 1; })()" % json.dumps(save))
            loaded = load(url)

            def shot(label):
                name = f"{tag}--{label}.jpg"
                b.shot(os.path.join(self.out, name)); res["shots"].append(name)

            def watch(marks):
                """Watch frames and element counts for the runaway check, taking screenshots at `marks` seconds."""
                b.js(FRAMES_ON); start = time.time(); res["nodes"].append(b.js(NODES))
                todo = sorted(marks.items()); last = max([SAMPLE_S] + [t for t, _ in todo]); sec = 1
                while True:
                    now = time.time() - start
                    if todo and now >= todo[0][0]:
                        shot(todo.pop(0)[1]); continue
                    if now >= sec:
                        res["nodes"].append(b.js(NODES)); sec += 1; continue
                    if now >= last and not todo:
                        break
                    time.sleep(0.03)
                res["frames"] = b.js(FRAMES_OFF)
                self._collect(st)

            if hook and not hook.get("js"):
                # the address itself starts the show: time the pictures from the moment the page loaded
                marks = {max(0.05, t - (time.time() - loaded)): f"{t}s" for t in hook["shots"]}
                watch(marks)
            else:
                settle(loaded)
                if hook:
                    b.js(SHUT_DIALOGS)
                    try:
                        b.js(hook["js"])
                    except Exception as e:
                        res["why"].append("the forced-win hook did not work: " + str(e).split("\n")[0][:160])
                    watch({t: f"{t}s" for t in hook["shots"]})
                elif save:
                    shot("start")
                    watch({})
                else:
                    shot("first")
                    watch({})
                    # sheets open at the top: the first-visit help as it stands, then the "?" button's sheet (same page, ~0.2 s)
                    bad = b.js(SHEET_SCROLL)
                    if not bad:
                        b.js(SHUT_DIALOGS); self._wait(st, 0.1)
                        bad = b.js(HELP_SCROLL)
                        if bad == "none": bad = ""
                    if bad: res["why"].append("help sheet not at the top: " + str(bad))
                    # a second visit: the first-visit help has been seen, so this pictures the game itself
                    b.js(SHUT_DIALOGS); self._wait(st, 0.4)
                    settle(load(url)); b.js(SHUT_DIALOGS); self._wait(st, 0.4); shot("again")
            self._wait(st, 0.1)
            res["overflow"] = b.js(OVERFLOW) or 0
            res["keys"] = b.js("(() => { try { return Object.keys(localStorage).sort(); } catch (e) { return []; } })()") or []
        finally:
            if extra:
                b.cmd("Page.removeScriptToEvaluateOnNewDocument", identifier=extra)
        # ---- the verdict ----
        uniq = lambda xs: list(dict.fromkeys(xs))
        errors, failed = uniq(st["errors"]), uniq(st["failed"])
        if errors: res["why"].append(f"{len(errors)} error(s): " + " | ".join(errors[:3]))
        if failed: res["why"].append(f"{len(failed)} failed request(s): " + " | ".join(failed[:4]))
        if res["overflow"] > 1: res["why"].append(f"sideways overflow: {res['overflow']} px wider than the screen")
        n, f = res["nodes"], res["frames"] or {}
        if len(n) >= 4 and all(b2 > a for a, b2 in zip(n, n[1:])) and n[-1] - n[0] >= NODE_GROWTH:
            res["why"].append(f"runaway: elements keep growing ({n[0]} -> {n[-1]} in {len(n) - 1} s)")
        if f.get("n", 0) and f["avg"] > FRAME_AVG_MS:
            res["why"].append(f"runaway: slow frames (average {f['avg']:.0f} ms, worst {f['max']:.0f} ms)")
        if not f.get("n", 0):
            res["why"].append("no frames were drawn while watching")
        res["errors"], res["failed"] = errors, failed
        res["ok"] = not res["why"]
        return res


def stored_keys(results):
    keys = {}
    for r in results:
        if not r["hook"]:
            keys[r["path"]] = sorted(set(keys.get(r["path"], [])) | set(r.get("keys", [])))
    return keys


# ---------------------------------------------------------------- the report
def write_report(outdir, meta, results, games, hooks, found):
    L = []
    fails = [r for r in results if not r["ok"]]
    shots = sum(len(r["shots"]) for r in results)
    L += [f"# Smoke run, {meta['date']}", "",
          f"- Games: **{meta['games']}** (the arcade itself included), at {len(SIZES)} sizes: " + ", ".join(f"{s[0]} {s[1]}x{s[2]}" for s in SIZES),
          f"- Pages checked: **{len(results)}**, screenshots: **{shots}**",
          f"- Passed: **{len(results) - len(fails)}**, failed: **{len(fails)}**",
          f"- Code tested: {meta['source']}",
          f"- Every page gets a clean slate (no saved progress), a steady clock ({FIXED_DAY}) and steady dice, so runs can be compared.", ""]
    if meta.get("notes"):
        L += ["## Notes", ""] + [f"- {n}" for n in meta["notes"]] + [""]
    L += ["## Failures", ""]
    if fails:
        L += ["| Game | Size | Screen | Why |", "|---|---|---|---|"]
        L += [f"| {r['path']} | {r['size']} | {r['hook'] or 'start'} | {'; '.join(r['why']).replace('|', '/')} |" for r in fails]
        if any("slow frames" in w for r in fails for w in r["why"]):
            L += ["", "About slow frames: the robot's browser draws without a graphics card, so a game that paints one big canvas can be slow at the iPad size here and fine on a real iPad. Check on a device before calling it a bug."]
    else:
        L += ["None."]
    L += ["", "## Every page", "", "| Game | Size | Screen | Result | Why | Elements | Frame ms (avg / worst) | Version |", "|---|---|---|---|---|---|---|---|"]
    for r in results:
        f = r["frames"] or {}
        n = r["nodes"]
        L.append(f"| {r['path']} | {r['size']} | {r['hook'] or 'start'} | {'pass' if r['ok'] else '**FAIL**'} | {'; '.join(r['why']).replace('|', '/')} | "
                 f"{(str(n[0]) + ' -> ' + str(n[-1])) if n else ''} | {f.get('avg', 0):.0f} / {f.get('max', 0):.0f} | {meta['shas'].get(r['path'], '')} |")
    L += ["", "## Forced wins and big shows", "", "| Game | Screen | How |", "|---|---|---|"]
    for g in games:
        for hk in hooks.get(g["path"], []):
            L.append(f"| {g['name']} ({g['path']}) | {hk['name']} | `{(hk.get('query') or '') + (' then ' if hk.get('query') and hk.get('js') else '') + (hk.get('js') or '')}` |")
    keys = stored_keys(results)
    L += ["", "## Stored key names", "", "What each game keeps in the browser after a first visit (names only). These must not change in the move.", "",
          "| Game | Keys |", "|---|---|"] + [f"| {p} | {', '.join('`' + k + '`' for k in ks) or 'none'} |" for p, ks in keys.items()]
    with open(os.path.join(outdir, "keys.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(keys, f, indent=1)
    todo = [g for g in games if g["path"] not in hooks and g["path"] != "arcade"]
    L += ["", f"## To do: games with no way to force a win ({len(todo)})", "",
          "The robot can only picture these games' start screens. Each needs a small test switch that plays its win.", "",
          "| Game | Path | Address switches found | Script hooks found |", "|---|---|---|---|"]
    for g in todo:
        p, gl = found.get(g["path"], ([], []))
        L.append(f"| {g['name']} | {g['path']} | {', '.join('?' + x for x in p) or 'none'} | {', '.join(gl) or 'none'} |")
    if meta.get("drift"):
        L += ["", "## Drift checks (static, no browser)", "",
              "The four read-only checks in `tools/` (docs/playbooks/DRIFT.md). They report; they never fail the run.", ""]
        for title, body in meta["drift"]:
            L += [f"### {title}", "", "```", body.rstrip(), "```", ""]
    L.append("")
    with open(os.path.join(outdir, "report.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(L))
    with open(os.path.join(outdir, "results.json"), "w", encoding="utf-8", newline="\n") as f:
        json.dump(dict(meta=meta, results=results), f, indent=1)


# ---------------------------------------------------------------- baseline and compare
def save_baseline(outdir, scale=0.5, quality=55, longest=900):
    from PIL import Image
    base = os.path.join(HERE, "baseline")
    os.makedirs(base, exist_ok=True)
    for fn in os.listdir(base):          # only ever our own pictures and report, one by one
        if fn.endswith(".jpg") or fn in ("report.md", "keys.json"):
            os.remove(os.path.join(base, fn))
    n = 0
    for fn in sorted(os.listdir(outdir)):
        if fn.endswith(".jpg"):
            im = Image.open(os.path.join(outdir, fn)).convert("RGB")
            k = min(scale, longest / max(im.size))   # half size, and never taller than `longest`, to keep the repo small
            im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
            im.save(os.path.join(base, fn), "JPEG", quality=quality, optimize=True); n += 1
    for fn in ("report.md", "keys.json"):
        shutil.copyfile(os.path.join(outdir, fn), os.path.join(base, fn))
    print(f"baseline: {n} pictures saved")


def compare(outdir, threshold):
    """List the screens whose pixels changed by more than `threshold` percent since the baseline."""
    from PIL import Image, ImageChops
    base = os.path.join(HERE, "baseline")
    rows, missing, new = [], [], []
    names = sorted(f for f in os.listdir(base) if f.endswith(".jpg"))
    for fn in names:
        p = os.path.join(outdir, fn)
        if not os.path.exists(p):
            missing.append(fn); continue
        a = Image.open(os.path.join(base, fn)).convert("RGB")
        b = Image.open(p).convert("RGB").resize(a.size, Image.LANCZOS)
        d = ImageChops.difference(a, b).convert("L").point(lambda v: 255 if v > 40 else 0)
        pct = 100.0 * d.histogram()[255] / (a.width * a.height)
        if pct > threshold:
            rows.append((pct, fn))
    new = sorted(f for f in os.listdir(outdir) if f.endswith(".jpg") and f not in set(names))
    rows.sort(reverse=True)
    L = [f"# Compared with the baseline", "", f"- Run: {os.path.basename(outdir)}", f"- Screens compared: {len(names) - len(missing)}",
         f"- Changed by more than {threshold:g}% of their pixels: **{len(rows)}**", ""]
    if rows:
        L += ["| Screen | Pixels changed |", "|---|---|"] + [f"| {fn} | {pct:.1f}% |" for pct, fn in rows] + [""]
    kb, kr = os.path.join(base, "keys.json"), os.path.join(outdir, "keys.json")
    if os.path.exists(kb) and os.path.exists(kr):
        old, cur = json.load(open(kb, encoding="utf-8")), json.load(open(kr, encoding="utf-8"))
        ch = [f"- **{p}**: gone {sorted(set(old[p]) - set(cur[p])) or 'none'}, new {sorted(set(cur[p]) - set(old[p])) or 'none'}" for p in sorted(set(old) & set(cur)) if set(old[p]) != set(cur[p])]
        L += ["## Stored key names", ""] + (ch or ["Unchanged in every game compared."]) + [""]
        changed_keys = len(ch)
    else:
        changed_keys = 0
    if missing: L += ["## In the baseline but not in this run", ""] + [f"- {m}" for m in missing] + [""]
    if new: L += ["## New in this run", ""] + [f"- {m}" for m in new] + [""]
    L += ["Games that are always moving (falling snow, bobbing friends) change a little on every run; look at the picture before worrying.", ""]
    with open(os.path.join(outdir, "compare.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(L))
    print("\n".join(L))
    return len(rows) + changed_keys


# ---------------------------------------------------------------- file-for-file proof
def list_files(folder):
    """What the web serves for a game: the files git tracks in its folder (every file, if it is not a checkout)."""
    out = git(folder, "ls-files", "-z", "--", ".") if os.path.isdir(folder) else None
    if out is not None and out != "" and git(folder, "rev-parse", "--show-toplevel"):
        return sorted(x for x in out.split("\0") if x)
    files = []
    for base, dirs, fs in os.walk(folder):
        dirs[:] = [d for d in dirs if d != ".git"]
        files += [os.path.relpath(os.path.join(base, f), folder).replace(os.sep, "/") for f in fs]
    return sorted(files)


def files_check(games, roots, against, outdir):
    """Hash every file each game serves here and compare with the same file at `against` (a site address or a folder)."""
    import hashlib, urllib.request, urllib.error
    from concurrent.futures import ThreadPoolExecutor
    web = against.startswith(("http://", "https://"))
    sha = lambda data: hashlib.sha256(data).hexdigest()

    def other(p, rel):
        if web:
            req = urllib.request.Request(against.rstrip("/") + "/" + p + "/" + urllib.parse.quote(rel), headers={"User-Agent": "smoke-robot", "Cache-Control": "no-cache"})
            for attempt in range(3):
                try:
                    with urllib.request.urlopen(req, timeout=30) as r:
                        return sha(r.read())
                except urllib.error.HTTPError as e:
                    if e.code == 404: return None
                except Exception:
                    pass
                time.sleep(1 + attempt)
            return "unreachable"
        f = os.path.join(against, p, rel)
        return sha(open(f, "rb").read()) if os.path.isfile(f) else None

    L, bad_total = ["# File-for-file check", "", f"- Compared with: {against if web else 'another folder'}", ""], 0
    rows = []
    for g in games:
        p = g["path"]; files = [f for f in list_files(roots[p]) if not f.startswith(".git")]
        mine = {f: sha(open(os.path.join(roots[p], f), "rb").read()) for f in files}
        with ThreadPoolExecutor(4) as ex:
            theirs = dict(zip(files, ex.map(lambda f: other(p, f), files)))
        diff = [f for f in files if theirs[f] not in (None, "unreachable") and theirs[f] != mine[f]]
        gone = [f for f in files if theirs[f] is None]
        if web:   # the old sites are built by Jekyll, which never serves names starting with a dot or an underscore
            gone = [f for f in gone if not any(part.startswith((".", "_")) for part in f.split("/"))]
        lost = [f for f in files if theirs[f] == "unreachable"]
        extra = []
        if not web and os.path.isdir(os.path.join(against, p)):
            extra = [f for f in list_files(os.path.join(against, p)) if f not in mine and not f.startswith(".git")]
        bad = len(diff) + len(gone) + len(lost) + len(extra); bad_total += bad
        rows.append(f"| {p} | {len(files)} | {'same' if not bad else '**DIFFERENT**'} | {len(diff)} | {len(gone)} | {len(extra)} | {len(lost)} |")
        detail = [f"  - differs: {f}" for f in diff[:20]] + [f"  - only here: {f}" for f in gone[:20]] + [f"  - only there: {f}" for f in extra[:20]] + [f"  - could not fetch: {f}" for f in lost[:20]]
        if detail: L += [f"- **{p}**"] + detail
        print(f"{p}: {len(files)} files, {'same' if not bad else f'{bad} different'}", flush=True)
    L += ["", "| Game | Files | Result | Differ | Only here | Only there | Could not fetch |", "|---|---|---|---|---|---|---|"] + rows + [""]
    if web: L += ["Files the site has but this folder lacks can't be seen from a site address; compare two folders for that.", ""]
    with open(os.path.join(outdir, "files.md"), "w", encoding="utf-8", newline="\n") as f:
        f.write("\n".join(L))
    print(f"files: {'every game is byte-for-byte the same' if not bad_total else str(bad_total) + ' file(s) differ'} -> files.md")
    return bad_total


def changed_games():
    """(game folder names, note): top-level folders with an index.html touched since this branch left origin/main,
    counting committed, uncommitted and new files."""
    base = git(REPO, "merge-base", "origin/main", "HEAD")
    if not base:
        raise SystemExit("--changed: can't find origin/main (run `git fetch origin`)")
    names = set((git(REPO, "diff", "--name-only", base) or "").splitlines()) | set((git(REPO, "ls-files", "--others", "--exclude-standard") or "").splitlines())
    tops = sorted({n.split("/")[0] for n in names if "/" in n})
    games = [t for t in tops if os.path.exists(os.path.join(REPO, t, "index.html"))]
    shared = [t for t in tops if t not in games and t in ("house",)]
    return games, ("shared folder changed: " + ", ".join(shared) + "; add the games that use it with --only") if shared else ""


def newest_run():
    out = os.path.join(HERE, "out")
    runs = sorted(d for d in os.listdir(out) if os.path.isdir(os.path.join(out, d))) if os.path.isdir(out) else []
    if not runs:
        raise SystemExit("No runs yet in tools/smoke/out/.")
    return os.path.join(out, runs[-1])


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--config", default=os.path.join(HERE, "smoke.config.json"))
    ap.add_argument("--only", help="comma-separated URL paths, e.g. teeny-golf,masyu")
    ap.add_argument("--sizes", help="comma-separated: iphone,small,ipad (default: all three). RECOMMENDED: --sizes iphone for any change that cannot alter layout (JS logic, sound, canvas colours); use all three only when CSS/HTML layout changed")
    ap.add_argument("--changed", action="store_true", help="test the games whose folders changed in this branch vs origin/main (added to --only if both are given)")
    ap.add_argument("--ref", help="test each game at this git ref (e.g. origin/main) from a snapshot")
    ap.add_argument("--include-hidden", action="store_true", help="also test games hidden from the arcade shelf")
    ap.add_argument("--no-hooks", action="store_true", help="skip the forced-win pages")
    ap.add_argument("--saves", default=os.path.join(HERE, "saves"), help="folder of save samples: <path>/<name>.json (default tools/smoke/saves)")
    ap.add_argument("--self-test", action="store_true", help="break a temporary copy of one game on purpose and prove the robot notices")
    ap.add_argument("--files", action="store_true", help="no browser: hash every file each game serves and compare with --against")
    ap.add_argument("--against", help="for --files: a site address (https://...) or a folder holding <path>/ for each game")
    ap.add_argument("--live", metavar="SITE", help="check the published site (e.g. https://jaimewongly.github.io): every game folder in this repo, phone size unless --sizes, no forced wins")
    ap.add_argument("--out", help="folder name under tools/smoke/out/ (default: today's date)")
    ap.add_argument("--save-baseline", action="store_true")
    ap.add_argument("--compare", nargs="?", const="", metavar="RUN", help="diff a run (default: the newest) against the baseline")
    ap.add_argument("--threshold", type=float, default=2.0, help="percent of pixels that may change (default 2)")
    ap.add_argument("--covers", action="store_true", help="only the cover check: arcade/tools/covers/check_covers.py (no browser)")
    ap.add_argument("--drift", action="store_true", help="only the four drift checks in tools/ (no browser); add --only to narrow")
    a = ap.parse_args()
    if a.covers:
        sys.exit(cover_check())
    if a.drift:
        for title, body in drift_checks(set(a.only.split(",")) if a.only else None):
            print(f"== {title}\n{body}")
        sys.exit(0)

    if a.compare is not None and not a.save_baseline and not a.only and not a.ref:
        run = os.path.join(HERE, "out", a.compare) if a.compare else newest_run()
        sys.exit(1 if compare(run, a.threshold) else 0)

    cfg = read_config(a.config)
    folders = find_folders(cfg["code_dir"])
    games_js = cfg["games_js"] or (os.path.join(REPO, "arcade", "js", "games.js") if os.path.exists(os.path.join(REPO, "arcade", "js", "games.js"))
                                   else os.path.join(folders.get("arcade", ""), "js", "games.js"))
    if not os.path.exists(games_js):
        raise SystemExit("Can't find the arcade's js/games.js. Set \"games_js\" in smoke.config.json.")
    games = [g for g in read_games(games_js) if not g["soon"] and (a.include_hidden or not g["hidden"])]
    games.append(dict(id="arcade", name="The arcade", path="arcade", hidden=False, soon=False))
    if a.live:   # the published site: every folder of this repo that holds a game, hidden ones too
        known = {g["path"]: g for g in read_games(games_js)}
        games = [known.get(d, dict(id=d, name=d, path=d, hidden=False, soon=False)) for d in sorted(os.listdir(REPO))
                 if d != "tools" and os.path.exists(os.path.join(REPO, d, "index.html"))]
        a.no_hooks = True; a.sizes = a.sizes or "iphone"; a.saves = os.path.join(HERE, "__no_saves__")
    if a.changed:
        ch, why = changed_games()
        print(f"--changed: {', '.join(ch) or 'no game folders changed'}" + (f"  ({why})" if why else ""), flush=True)
        if not ch and not a.only:
            print("SMOKE 0/0 passed (no changed games; nothing to test)")
            sys.exit(0)
        a.only = ",".join(([a.only] if a.only else []) + ch)
    if a.only:
        want = set(a.only.split(","))
        games = [g for g in games if g["path"] in want or g["id"] in want]
        # a new game not on the arcade shelf yet (the hub adds it at launch): --only <folder> still tests it
        games += [dict(id=d, name=d, path=d, hidden=True, soon=False) for d in sorted(want - {g["path"] for g in games} - {g["id"] for g in games})
                  if os.path.exists(os.path.join(REPO, d, "index.html"))]
    sizes = [s for s in SIZES if not a.sizes or s[0] in a.sizes.split(",")]
    with open(os.path.join(HERE, "hooks.json"), encoding="utf-8") as f:
        hooks = {k: v for k, v in json.load(f).items() if not k.startswith("_")}

    outdir = os.path.join(HERE, "out", a.out or datetime.date.today().isoformat() + ("-live" if a.live else ""))
    n, first = 1, outdir
    while os.path.isdir(outdir) and any(fn.startswith("robot") and fn.endswith(".pid") for fn in os.listdir(outdir)):
        n += 1; outdir = f"{first}-run{n}"   # another run is using that folder: take our own
    os.makedirs(outdir, exist_ok=True)
    with open(os.path.join(outdir, "robot.pid"), "w") as f:
        f.write(str(os.getpid()))
    notes, shas, roots = [], {}, {}
    if a.files and not a.ref:
        a.ref = "HEAD"   # fingerprints are of the committed files, never of a checkout with changed line endings
    snapdir = tempfile.mkdtemp(prefix="cozy-smoke-src-") if a.ref else None
    # every checkout is served (games borrow from each other, e.g. the dress-up closet); the ones under test may be snapshots
    for name, d in folders.items():
        if os.path.isdir(os.path.join(REPO, name)): continue   # this repo's own folder wins (the old frozen arcade checkout lacks today's files)
        roots[name] = d
    for g in games:
        p = g["path"]
        mono = os.path.join(REPO, p)
        if os.path.exists(os.path.join(mono, "index.html")):       # the game already lives in this repo
            roots[p] = mono; shas[p] = (git(REPO, "rev-parse", "--short", "HEAD") or "") + " (this repo)"
            if a.ref:   # this repo at that ref (a tag, a branch), not the working files
                roots[p] = snapshot(REPO, f"{a.ref}:{p}", os.path.join(snapdir, p))
                shas[p] = (git(REPO, "rev-parse", "--short", a.ref) or "") + " (this repo)"
        elif p in folders:
            d = folders[p]
            if a.ref:
                try:
                    roots[p] = snapshot(d, a.ref, os.path.join(snapdir, p)); shas[p] = git(d, "rev-parse", "--short", a.ref) or ""
                except Exception as e:
                    notes.append(f"{p}: could not snapshot {a.ref} ({e}); used the folder as it is"); shas[p] = (git(d, "rev-parse", "--short", "HEAD") or "") + " (folder)"
            else:
                dirty = git(d, "status", "--porcelain")
                shas[p] = (git(d, "rev-parse", "--short", "HEAD") or "") + ("+edits" if dirty else "")
                br = git(d, "branch", "--show-current")
                if br != "main" or dirty:
                    notes.append(f"{p}: folder is on branch '{br}'" + (" with unsaved edits" if dirty else ""))
        else:
            notes.append(f"{p}: no folder found for this game; skipped")
    if a.ref and "dress-up" in folders and "dress-up" not in [g["path"] for g in games]:
        pass  # borrowed files come from the folder as it is
    games = [g for g in games if g["path"] in roots]
    if a.files:
        if not a.against: raise SystemExit("--files needs --against (a site address or a folder)")
        games = [g for g in games if g["path"] in roots]
        try: bad = files_check(games, roots, a.against, outdir)
        finally:
            if snapdir: shutil.rmtree(snapdir, ignore_errors=True)
            try: os.remove(os.path.join(outdir, "robot.pid"))
            except OSError: pass
        sys.exit(1 if bad else 0)
    broken = None
    if a.self_test:   # one game, copied to a temp folder and broken four ways; the real folder is only read
        g = games[0]; games = [g]; sizes = sizes[:1]; a.no_hooks = True; a.out = a.out or "self-test"
        outdir = os.path.join(HERE, "out", a.out); os.makedirs(outdir, exist_ok=True)
        broken = tempfile.mkdtemp(prefix="cozy-smoke-broken-")
        dst = os.path.join(broken, g["path"])
        shutil.copytree(roots[g["path"]], dst, ignore=shutil.ignore_patterns(".git", "node_modules"))
        with open(os.path.join(dst, "index.html"), "a", encoding="utf-8") as f:
            f.write(BREAK)
        roots[g["path"]] = dst
    found = {g["path"]: scan_hooks(roots[g["path"]]) for g in games}
    covers_bad = 0
    if any(g["path"] == "arcade" for g in games) and not (a.live or a.ref or a.self_test):
        covers_bad = cover_check()   # a static check, before the browser starts
        if covers_bad: notes.append("COVER CHECK FAILED: see arcade/tools/covers/check_covers.py")
    drift = [] if (a.live or a.ref or a.self_test) else drift_checks({g["path"] for g in games} if a.only else None)

    srv = None if a.live else start_server(roots, cfg["port"])
    base = a.live.rstrip("/") if a.live else f"http://127.0.0.1:{srv.server_address[1]}"
    exe = cdp.find_browser(cfg.get("edge"))
    results, b = [], None
    def saves_for(p):   # saves/<path>/<name>.json: a copy of a player's localStorage, to prove old saves still load
        d = os.path.join(a.saves, p)
        out = []
        for fn in sorted(os.listdir(d)) if os.path.isdir(d) else []:
            if fn.endswith(".json"):
                with open(os.path.join(d, fn), encoding="utf-8") as f:
                    out.append(dict(name="saved-" + fn[:-5], save=json.load(f)))
        return out
    jobs = [(g, s, hk) for g in games for hk in [None] + saves_for(g["path"]) + ([] if a.no_hooks else hooks.get(g["path"], [])) for s in sizes]
    t_start = time.time()
    try:
        for i, (g, s, hk) in enumerate(jobs):
            for attempt in (1, 2):
                try:
                    if b is None:
                        b = cdp.Browser(exe, cfg["cdp_port"] or free_port())
                        b.cmd("Page.addScriptToEvaluateOnNewDocument", source=STEADY)
                        with open(os.path.join(outdir, "browser.pid"), "w") as f:
                            f.write(str(b.pid))
                    r = Checker(b, base, outdir).run(g["path"], s, hk)
                    break
                except Exception as e:   # the browser fell over: close it, start one fresh, try this page once more
                    try: b and b.close()
                    except Exception: pass
                    b = None
                    r = dict(path=g["path"], size=s[0], hook=hk["name"] if hk else "", shots=[], nodes=[], frames=None, overflow=0, errors=[], failed=[],
                             ok=False, why=[f"the robot could not check this page: {str(e)[:160]}"])
            results.append(r)
            print(f"[{i + 1}/{len(jobs)}] {g['path']} {s[0]} {r['hook'] or 'start'}: {'pass' if r['ok'] else 'FAIL ' + '; '.join(r['why'])}", flush=True)
        if any(g["path"] == "arcade" for g in games) and not a.self_test:   # the museum rooms must not go still (2026-12-28)
            try:
                if b is None: b = cdp.Browser(exe, cfg["cdp_port"] or free_port())
                r = museum_motion(b, base)
            except Exception as e:
                r = dict(path="arcade", size="iphone", hook="museum-motion", shots=[], nodes=[], frames=None, overflow=0, errors=[], failed=[],
                         ok=False, why=[f"the robot could not check the museum's motion: {str(e)[:160]}"])
            results.append(r)
            print(f"[museum] arcade museum-motion: {'pass' if r['ok'] else 'FAIL ' + '; '.join(r['why'])}", flush=True)
            try:
                if b is None: b = cdp.Browser(exe, cfg["cdp_port"] or free_port())
                r = board_papers(b, base)
            except Exception as e:
                r = dict(path="arcade", size="iphone", hook="board-papers", shots=[], nodes=[], frames=None, overflow=0, errors=[], failed=[],
                         ok=False, why=[f"the robot could not check the notice board: {str(e)[:160]}"])
            results.append(r)
            print(f"[board] arcade board-papers: {'pass' if r['ok'] else 'FAIL ' + '; '.join(r['why'])}", flush=True)
    finally:
        if b: b.close()
        if srv: srv.shutdown(); srv.server_close()
        if snapdir: shutil.rmtree(snapdir, ignore_errors=True)
        if broken: shutil.rmtree(broken, ignore_errors=True)
        for fn in ("robot.pid", "browser.pid"):
            try: os.remove(os.path.join(outdir, fn))
            except OSError: pass
    meta = dict(date=os.path.basename(outdir), games=len(games), shas=shas, notes=notes, minutes=round((time.time() - t_start) / 60, 1),
                source=f"the published site, {a.live}" if a.live else (f"each game at `{a.ref}` (snapshots; the folders were not touched)" if a.ref else "the game folders as they are"))
    if a.self_test:
        why = " ; ".join(results[0]["why"]) if results else ""
        missed = [e for e in EXPECT if e not in why]
        print("self-test on a broken copy of", games[0]["path"])
        for e in EXPECT: print("  ", "caught" if e not in missed else "MISSED", "-", e)
        print("SELF-TEST", "FAILED: the robot missed something" if missed else "PASSED: the robot caught every planted problem")
        sys.exit(1 if missed else 0)
    meta["drift"] = drift
    write_report(outdir, meta, results, games, hooks, found)
    for title, body in drift:
        print(body.strip().splitlines()[-1])   # the count line of each drift check
    print(f"done in {meta['minutes']} min: {sum(r['ok'] for r in results)}/{len(results)} passed -> {os.path.relpath(outdir, REPO)}")
    if a.save_baseline:
        save_baseline(outdir)
    if a.compare is not None:
        compare(outdir, a.threshold)
    if covers_bad:
        print("COVER CHECK FAILED (above): a game is missing its cover, theme, colour or share picture")
    bad = [r for r in results if not r["ok"]]
    print(f"SMOKE {len(results) - len(bad)}/{len(results)} passed ({len(games)} game(s), sizes {','.join(s[0] for s in sizes)}, {meta['minutes']} min"
          + (f"; FAILED: {', '.join(dict.fromkeys(r['path'] + ' ' + r['size'] + ' ' + (r['hook'] or 'start') for r in bad))}" if bad else "")
          + ("; COVER CHECK FAILED" if covers_bad else "") + ")")
    if covers_bad:
        sys.exit(1)


# ---------------------------------------------------------------- the museum rooms keep moving
# The Bug Zoo's beetles once went still without anyone noticing (2026-12-28). With every beetle found, at a phone size,
# each room below must have things moving on screen by themselves: the beetles in view of the Bug Zoo (at least half
# of them), and at least one thing in the Aquarium, the Cafe and the Jazz Lounge. (The Dinosaur Hall moves on a tap.)
# Each room is watched until enough has moved, for up to its own time: 1.2 s, but 13 s in the Cafe. Since the tall cafe
# (2026-12-31: the vitrine on the back wall, no pendant lamp or window) nothing there moves all the time on a cold-drink
# day: the guest sips every 12 s (mu-sip), and tea and cocoa steam, so the watch spans one whole sip.
MUSEUM_MOVING = """(async (sel, ms, want) => { const els = [...document.querySelectorAll(sel)].filter((e) => { const r = e.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; });
  const s = () => els.map((e) => { const c = getComputedStyle(e); return c.transform + "|" + c.opacity; }); const a = s(), moved = new Set(), t0 = Date.now(); want = want || Math.max(1, els.length >> 1);
  while (Date.now() - t0 < ms) { await new Promise((r) => setTimeout(r, Math.min(200, ms))); s().forEach((t, i) => { if (t !== a[i]) moved.add(i); }); if (moved.size >= want) break; }
  return [els.length, moved.size]; })"""


def museum_motion(b, base):
    res = dict(path="arcade", size="iphone", hook="museum-motion", shots=[], nodes=[], frames=None, overflow=0, errors=[], failed=[], why=[])
    b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=1, mobile=True)
    b.cmd("Page.navigate", url=f"{base}/__smoke_blank__"); time.sleep(1)
    b.js("""(async () => { const ids = (await fetch('/beetle-match/img/beetles.json').then((r) => r.json())).map((x) => x.id); localStorage.clear();
      localStorage.setItem('beetlematch.v1', JSON.stringify({ found: ids })); localStorage.setItem('cozy.museum.bugs', JSON.stringify({ shown: ids })); return ids.length; })()""")
    b.take_events()
    for room, sel, need, ms in (("bugzoo", ".bt-b:not(.locked) .mv", "half", 1200), ("aquarium", "#mu-scene *", 1, 1200), ("cafe", "#mu-scene *", 1, 13000), ("lounge", "#mu-scene *", 1, 1200)):
        b.cmd("Page.navigate", url=f"{base}/arcade/museum.html?smoke={room}#{room}"); time.sleep(3.5)
        n, moving = b.js(f"({MUSEUM_MOVING})({json.dumps(sel)}, {ms}, {0 if need == 'half' else need})", timeout=ms / 1000 + 30) or [0, 0]
        want = max(1, n // 2) if need == "half" else need
        if moving < want:
            res["why"].append(f"museum {room} has gone still: {moving} of {n} things on screen moved (want {want})")
        if not b.js("!!window.MUSEUM_MUSIC"):
            res["why"].append(f"museum {room}: js/museum-music.js stopped part way (no window.MUSEUM_MUSIC)")
        for e in b.take_events():
            if e.get("method") == "Runtime.exceptionThrown":
                x = e["params"]["exceptionDetails"]
                res["why"].append(f"museum {room}: uncaught " + ((x.get("exception") or {}).get("description") or x.get("text", "?")).split(chr(10))[0][:160])
    b.cmd("Page.navigate", url=f"{base}/__smoke_blank__"); time.sleep(0.3)
    b.js("(() => { try { localStorage.clear(); } catch (e) {} return 1; })()")
    b.take_events()
    res["ok"] = not res["why"]
    return res


# ---------------------------------------------------------------- the notice board shows every paper
# 13 papers on one day (2026-12-29) made one tall scroller and Jaime missed Clockwork Workshop's. On the live board
# (?board=show) and in Re-read the notices, page by page: every news paper (town.js NEW_NEWS) shows exactly once (in
# Re-read: every one dated on a day the re-read shows), with its own picture and heading. Since 2026-12-29 every notice
# is a small card: no page holds more than 4 (a phone), no big paper sits on a page, and no card's words spill out.
BOARD_WALK = """(() => { const b = document.getElementById('board'); if (!b) return null; const seen = [], why = [];
  for (let i = 0; i < 60; i++) { const cards = b.querySelectorAll('.nb-notes > .bn').length, big = b.querySelectorAll('.nb-notes > .bn-pal').length;
    if (cards > 4) why.push(`page ${i + 1} has ${cards} notices (4 fit a phone page)`); if (big) why.push(`page ${i + 1} has a big paper on it`);
    b.querySelectorAll('.nb-notes > .bn').forEach((x) => { const r = x.getBoundingClientRect(); x.querySelectorAll('b, small').forEach((t) => { const q = t.getBoundingClientRect();
      if (q.left < r.left - 1 || q.right > r.right + 1 || q.bottom > r.bottom + 1 || t.scrollHeight > t.clientHeight + 4) why.push(`page ${i + 1}: the words "${t.textContent}" spill out`); }); });
    b.querySelectorAll('.bn-news').forEach((x) => { seen.push({ id: x.dataset.news, head: (x.querySelector('b') || {}).textContent, img: x.querySelector('img') ? x.querySelector('img').getAttribute('src') : null }); });
    const n = b.querySelector('.nb-foot [data-bpage=next]:not([disabled])'); if (!n) break; n.click(); }
  b.querySelector('[data-bclose]').click(); return { seen, why }; })()"""


def board_papers(b, base):
    res = dict(path="arcade", size="iphone", hook="board-papers", shots=[], nodes=[], frames=None, overflow=0, errors=[], failed=[], why=[])
    b.cmd("Emulation.setDeviceMetricsOverride", width=390, height=844, deviceScaleFactor=1, mobile=True)
    b.cmd("Page.navigate", url=f"{base}/__smoke_blank__"); time.sleep(0.5)
    b.js("(() => { try { localStorage.clear(); } catch (e) {} return 1; })()")
    b.cmd("Page.navigate", url=f"{base}/arcade/town.html?board=show"); time.sleep(3)
    news = b.js("window.TOWN_NEWS || null")
    if not news:
        res["why"].append("town.js has no window.TOWN_NEWS"); res["ok"] = False; return res
    by = {n["id"]: n for n in news}
    def check(where, walk, want):
        if not walk: res["why"].append(f"{where}: the board did not open"); return
        res["why"].extend(f"{where}: {w}" for w in walk["why"])
        ids = [x["id"] for x in walk["seen"] if not str(x["id"]).startswith("auto-")]
        for i in want:
            if ids.count(i) != 1: res["why"].append(f"{where}: the {i} paper shows {ids.count(i)} times (want once)")
        for x in walk["seen"]:
            n = by.get(x["id"])
            if n and (x["img"] != n["img"] or x["head"] != n["head"]): res["why"].append(f"{where}: the {x['id']} paper has {x['img']} / {x['head']!r}, not its own")
    check("live board", b.js(BOARD_WALK), list(by))
    days = set(x for d in (b.js("window.townRereadNotes()") or []) for x in d.get("dates", [d["date"]]))
    b.js("(window.townReread(), 1)"); time.sleep(0.5)
    check("re-read", b.js(BOARD_WALK), [n["id"] for n in news if n["date"] in days])
    for e in b.take_events():
        if e.get("method") == "Runtime.exceptionThrown":
            x = e["params"]["exceptionDetails"]
            res["why"].append("board: uncaught " + ((x.get("exception") or {}).get("description") or x.get("text", "?")).split(chr(10))[0][:160])
    b.cmd("Page.navigate", url=f"{base}/__smoke_blank__"); time.sleep(0.3)
    b.js("(() => { try { localStorage.clear(); } catch (e) {} return 1; })()")
    b.take_events()
    res["ok"] = not res["why"]
    return res


def cover_check():
    """The house rule that no game's cover is forgotten (arcade/tools/covers/check_covers.py): 0 when it passes."""
    path = os.path.join(REPO, "arcade", "tools", "covers")
    if not os.path.exists(os.path.join(path, "check_covers.py")): return 0
    sys.path.insert(0, path)
    import check_covers
    return check_covers.check()


def drift_checks(only=None):
    """The drift checks (tools/check_*.py), run in this process with no browser: [(title, printed text)]."""
    import contextlib
    tools = os.path.join(REPO, "tools")
    if not os.path.exists(os.path.join(tools, "drift_lib.py")): return []
    sys.path.insert(0, tools)
    out = []
    for name, kw in (("check_house", {}), ("check_versions", {}), ("check_launch", {}), ("check_wins", {}), ("check_collect", {}), ("check_props", {})):
        buf = io.StringIO()
        try:
            mod = __import__(name)
            with contextlib.redirect_stdout(buf):
                mod.run(only, **kw)
        except Exception as e:   # a broken check is a note, never a stopped smoke run
            buf.write(f"{name} could not run: {e}\n")
        out.append((name, buf.getvalue()))
    return out


if __name__ == "__main__":
    main()
