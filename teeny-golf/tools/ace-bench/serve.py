"""Static server for the ace bench: serves teeny-golf/ (so the pages load the live ../../js/ files) on 127.0.0.1;
POST /save?name=X writes the body to tools/ace-bench/out/X. Open http://127.0.0.1:<port>/tools/ace-bench/bench.html."""
import http.server, os, sys, urllib.parse, base64
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))   # teeny-golf/
OUT = os.path.join(HERE, "out")
os.makedirs(OUT, exist_ok=True)
os.chdir(ROOT)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_POST(self):
        q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
        name = os.path.basename(q["name"][0])
        n = int(self.headers.get("Content-Length", 0)); data = self.rfile.read(n)
        if name.endswith(".png") and data.startswith(b"data:"):
            data = base64.b64decode(data.split(b",", 1)[1])
        open(os.path.join(OUT, name), "ab" if "append" in q else "wb").write(data + (b"\n" if "append" in q else b""))
        self.send_response(200); self.send_header("Access-Control-Allow-Origin", "*"); self.end_headers(); self.wfile.write(b"ok")

http.server.ThreadingHTTPServer(("127.0.0.1", int(sys.argv[1]) if len(sys.argv) > 1 else 8765), H).serve_forever()
