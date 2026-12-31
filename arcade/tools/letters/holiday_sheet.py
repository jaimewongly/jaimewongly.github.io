"""Holiday cards: capture the contact sheet (holiday_cards.html) and a big sheet of every front scene (card_scene_preview.html)
as pictures, for the art review and for Jaime. One headless browser, the repo served on --port (127.0.0.1).

    python arcade/tools/letters/holiday_sheet.py out/ [--inside card-hol-fools-jingles,card-hol-arcadeday-baba]

Writes out/holiday-cards.png (every front plus the opened ones) and out/holiday-scenes.png (each scene big, with its
friend and greeting, for a close look)."""
import argparse, base64, functools, http.server, os, sys, threading, time
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools", "smoke"))
from cdp import Browser, find_browser  # noqa: E402


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("out"); ap.add_argument("--port", type=int, default=9760)
    ap.add_argument("--inside", default="card-hol-fools-jingles,card-hol-arcadeday-baba,card-hol-lunar-lion")
    a = ap.parse_args()
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *x): pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", a.port), functools.partial(Quiet, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = f"http://127.0.0.1:{a.port}"
    b = Browser(find_browser(), port=a.port + 1)
    os.makedirs(a.out, exist_ok=True)

    def grab(url, path, w):
        b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=900, deviceScaleFactor=1, mobile=False)
        b.cmd("Page.navigate", url=url)
        for _ in range(200):
            time.sleep(0.15)
            try:
                if b.js("document.body && document.body.dataset.ready === '1'"): break
            except Exception: pass
        time.sleep(1.2)
        h = b.js("document.documentElement.scrollHeight")
        r = b.cmd("Page.captureScreenshot", format="png", clip=dict(x=0, y=0, width=w, height=h, scale=1), captureBeyondViewport=True, timeout=60)
        open(path, "wb").write(base64.b64decode(r["data"])); print("wrote", path, w, "x", h)
    try:
        grab(f"{base}/arcade/tools/letters/holiday_cards.html?inside={a.inside}", os.path.join(a.out, "holiday-cards.png"), 1556)
        ids = ",".join(__import__("re").findall(r'S\["(hol-[a-z-]+)"\]', open(os.path.join(HERE, "card-scenes-h.js"), encoding="utf-8").read()))
        b.js("1")
        grab(f"{base}/arcade/tools/letters/card_scene_preview.html?only={ids}", os.path.join(a.out, "holiday-scenes.png"), 1492)
        for e in b.take_events():
            if e.get("method") == "Runtime.exceptionThrown":
                print("PAGE ERROR", e["params"]["exceptionDetails"].get("exception", {}).get("description", "error")[:200])
    finally:
        b.close(); srv.shutdown()


if __name__ == "__main__":
    main()
