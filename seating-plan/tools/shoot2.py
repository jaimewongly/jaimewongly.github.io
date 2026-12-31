# usage: shoot.py root url_path out.png width height [waitjs]
import sys, time, threading, http.server, functools, base64, os
sys.path.insert(0, r"C:/Users/justi/code/cozy-arcade-home/tools/smoke")
import cdp
root, path, out, w, h = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5])
wait = sys.argv[6] if len(sys.argv) > 6 else "true"
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory=root)
H.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), H); port = srv.server_address[1]
threading.Thread(target=srv.serve_forever, daemon=True).start()
b = cdp.Browser(cdp.find_browser(), port=9391)
try:
    b.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=2, mobile=True)
    b.cmd("Page.navigate", url=f"http://127.0.0.1:{port}/{path}")
    for _ in range(60):
        time.sleep(0.5)
        try:
            if b.js(wait): break
        except Exception: pass
    time.sleep(1.5)
    time.sleep(1); print(b.js("JSON.stringify(window.__lay || {board: document.getElementById('board-wrap').getBoundingClientRect().width})"))
    r = b.cmd("Page.captureScreenshot", format="png", captureBeyondViewport=True)
    open(out, "wb").write(base64.b64decode(r["data"]))
finally:
    b.close(); srv.shutdown()
