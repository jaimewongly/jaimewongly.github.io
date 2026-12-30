"""Strata review shots: serve the repo, open pages in one headless Edge, save PNGs, print console errors.

    python strata/tools/shot.py <path?query> <out.png> [--port 33100] [--w 390] [--h 844] [--full] [--js "..."] [--wait 1.5]
    several pages in one browser: --batch file.json   ([{"url": ..., "out": ..., "w":, "h":, "full":, "js":, "wait":, "touch":}])

<path> is from the repo root, e.g. strata/tools/bones.html?group=1. The server binds 127.0.0.1:<port>, Edge uses
<port>+1; both are stopped at the end (only the processes this script started).
"""
import argparse, base64, json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
import cdp  # noqa: E402


def take(b, port, job):
    w, h = int(job.get("w", 390)), int(job.get("h", 844))
    touch = bool(job.get("touch", w < 700))
    b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=touch)
    b.cmd("Emulation.setTouchEmulationEnabled", enabled=touch)
    b.take_events()
    b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{job['url'].lstrip('/')}")
    t0 = time.time()
    while time.time() - t0 < 12:
        try:
            if b.js("document.readyState") == "complete" and b.js("!!(document.fonts && document.fonts.status === 'loaded')"):
                break
        except Exception:
            pass
        time.sleep(0.2)
    time.sleep(float(job.get("wait", 1.0)))
    if job.get("js"):
        try:
            print("js ->", b.js(job["js"]))
        except Exception as e:
            print("js error:", e)
        time.sleep(float(job.get("after", 0.6)))
    params = dict(format="png")
    if job.get("full"):
        dims = b.js("[Math.max(document.documentElement.scrollWidth, document.body.scrollWidth), Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)]")
        params.update(captureBeyondViewport=True, clip=dict(x=0, y=0, width=dims[0], height=min(dims[1], 16000), scale=1))
    r = b.cmd("Page.captureScreenshot", timeout=60, **params)
    with open(job["out"], "wb") as f:
        f.write(base64.b64decode(r["data"]))
    errs = []
    for m in b.take_events():
        if m.get("method") == "Runtime.exceptionThrown":
            errs.append(m["params"]["exceptionDetails"].get("exception", {}).get("description", "exception"))
        elif m.get("method") == "Runtime.consoleAPICalled" and m["params"].get("type") == "error":
            errs.append(" ".join(str(a.get("value", a.get("description", ""))) for a in m["params"].get("args", [])))
        elif m.get("method") == "Log.entryAdded" and m["params"]["entry"].get("level") == "error":
            errs.append(m["params"]["entry"].get("text", ""))
    print(job["out"], "OK" if not errs else "ERRORS:\n  " + "\n  ".join(e[:300] for e in errs))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("url", nargs="?"); ap.add_argument("out", nargs="?")
    ap.add_argument("--port", type=int, default=33100); ap.add_argument("--w", type=int, default=390); ap.add_argument("--h", type=int, default=844)
    ap.add_argument("--full", action="store_true"); ap.add_argument("--js"); ap.add_argument("--wait", type=float, default=1.0)
    ap.add_argument("--batch")
    a = ap.parse_args()
    jobs = json.load(open(a.batch)) if a.batch else [dict(url=a.url, out=a.out, w=a.w, h=a.h, full=a.full, js=a.js, wait=a.wait)]
    srv = subprocess.Popen([sys.executable, "-m", "http.server", str(a.port), "--bind", "127.0.0.1"], cwd=ROOT,
                           stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    b = None
    try:
        time.sleep(0.8)
        b = cdp.Browser(cdp.find_browser(), port=a.port + 1)
        for d in ("Page", "Runtime", "Log"):
            b.cmd(d + ".enable")
        for j in jobs:
            take(b, a.port, j)
    finally:
        if b:
            b.close()
        srv.terminate()
        try: srv.wait(5)
        except Exception: srv.kill()


if __name__ == "__main__":
    main()
