"""Tiny Chrome DevTools client (Python standard library only): drives one headless Edge.

One browser, one tab, reused for every page. Events (console, network, page) are kept in
`self.events` as they arrive; call `pump()` or any command to read what is waiting.
"""
import base64, json, os, shutil, socket, struct, subprocess, tempfile, time, urllib.request

EDGE_GUESSES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/microsoft-edge", "/usr/bin/google-chrome", "/usr/bin/chromium",
]


def find_browser(path=None):
    for p in ([path] if path else []) + EDGE_GUESSES:
        if p and os.path.exists(p):
            return p
    raise SystemExit("No Edge or Chrome found. Set \"edge\" in smoke.config.json.")


class Browser:
    def __init__(self, exe, port=9377):
        self.port = port
        self.profile = tempfile.mkdtemp(prefix="cozy-smoke-")
        self.proc = subprocess.Popen(
            [exe, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run", "--mute-audio",
             "--no-default-browser-check", f"--remote-debugging-port={port}", "--remote-allow-origins=*",
             "--user-data-dir=" + self.profile, "--window-size=400,800", "about:blank"],
            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        self.pid = self.proc.pid
        tabs = None
        for _ in range(80):
            try:
                tabs = json.load(urllib.request.urlopen(f"http://127.0.0.1:{port}/json")); break
            except Exception:
                time.sleep(0.25)
        if not tabs:
            self.close(); raise RuntimeError("the browser did not start")
        ws = [t for t in tabs if t["type"] == "page"][0]["webSocketDebuggerUrl"]
        host, path = ws[5:].split("/", 1)
        self.s = socket.create_connection(("127.0.0.1", port)); self.buf = b""; self.n = 0; self.events = []
        key = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET /{path} HTTP/1.1\r\nHost: {host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        f"Sec-WebSocket-Key: {key}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        while b"\r\n\r\n" not in self.buf:
            self.buf += self.s.recv(4096)
        self.buf = self.buf.split(b"\r\n\r\n", 1)[1]
        for d in ("Page", "Runtime", "Network", "Log"):
            self.cmd(d + ".enable")

    # ---- websocket frames ----
    def _send(self, data):
        d = data.encode(); m = os.urandom(4); n = len(d)
        hdr = b"\x81" + (bytes([0x80 | n]) if n < 126 else b"\xfe" + struct.pack(">H", n) if n < 65536 else b"\xff" + struct.pack(">Q", n))
        self.s.sendall(hdr + m + bytes(b ^ m[i % 4] for i, b in enumerate(d)))

    def _need(self, n):
        while len(self.buf) < n:
            c = self.s.recv(1 << 20)
            if not c:
                raise IOError("the browser closed the connection")
            self.buf += c

    def _recv(self):
        out = b""
        while True:
            self._need(2); b0, b1 = self.buf[0], self.buf[1]; n = b1 & 0x7F; off = 2
            if n == 126: self._need(4); n = struct.unpack(">H", self.buf[2:4])[0]; off = 4
            elif n == 127: self._need(10); n = struct.unpack(">Q", self.buf[2:10])[0]; off = 10
            self._need(off + n); out += self.buf[off:off + n]; self.buf = self.buf[off + n:]
            if b0 & 0x80:
                return out.decode("utf-8", "replace")

    # ---- commands and events ----
    def cmd(self, method, timeout=30, **params):
        self.n += 1; me = self.n
        self._send(json.dumps(dict(id=me, method=method, params=params)))
        self.s.settimeout(timeout)
        try:
            while True:
                m = json.loads(self._recv())
                if "method" in m:
                    self.events.append(m)
                elif m.get("id") == me:
                    if "error" in m:
                        raise RuntimeError(f"{method}: {m['error'].get('message')}")
                    return m.get("result", {})
        finally:
            self.s.settimeout(None)

    def pump(self):
        """Read any waiting events (a cheap round trip)."""
        self.cmd("Runtime.evaluate", expression="1")

    def take_events(self):
        ev, self.events = self.events, []
        return ev

    def js(self, expr, timeout=30):
        r = self.cmd("Runtime.evaluate", timeout=timeout, expression=expr, awaitPromise=True, returnByValue=True)
        if "exceptionDetails" in r:
            x = r["exceptionDetails"]
            raise RuntimeError((x.get("exception") or {}).get("description") or x.get("text") or "script error")
        return r["result"].get("value")

    def shot(self, path, quality=85):
        r = self.cmd("Page.captureScreenshot", format="jpeg", quality=quality)
        with open(path, "wb") as f:
            f.write(base64.b64decode(r["data"]))

    def close(self):
        try: self.cmd("Browser.close", timeout=5)
        except Exception: pass
        try: self.s.close()
        except Exception: pass
        try: self.proc.wait(8)
        except Exception:
            try: self.proc.kill()   # only ever the one process this class started
            except Exception: pass
        time.sleep(0.5)
        shutil.rmtree(self.profile, ignore_errors=True)
