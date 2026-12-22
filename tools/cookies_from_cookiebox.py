"""Borrows three cookies from Cookie Box (code/cookie-box/js/cookies.js, its own flat house-style art) and
writes them as plain SVG strings to js/cookies-art.js, for the cookie plate on the bookshelf.
Runs cookies.js in headless Edge, so Cookie Box itself is never edited. Usage: python tools/cookies_from_cookiebox.py"""
import os, re, html, json, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
EDGE = r"C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
WANT = {"biscuit": "Art.cookie('round',{size:60,dough:'cocoa'})",
        "sprinkle": "Art.design('sprinkle-scallop',60)",
        "dipped": "Art.design('chocDip-heart',60)"}
page = ('<!doctype html><body><pre id="o"></pre><script src="file:///C:/Users/justi/code/cookie-box/js/cookies.js"></script>'
        '<script>const o={};' + "".join(f"o[{json.dumps(k)}]={v};" for k, v in WANT.items()) +
        'document.getElementById("o").textContent=JSON.stringify(o);</script></body>')
d = tempfile.mkdtemp(); p = os.path.join(d, "ck.html"); open(p, "w", encoding="utf-8").write(page)
dom = subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--virtual-time-budget=3000",
                      "--dump-dom", "file:///" + p.replace("\\", "/")], capture_output=True, text=True, encoding="utf-8", timeout=60).stdout
got = json.loads(html.unescape(re.search(r'<pre id="o">(.*?)</pre>', dom, re.S).group(1)))
out = {}
for k, svg in got.items():
    inner = re.sub(r"^<svg[^>]*>|</svg>$", "", svg)                      # keep the body; viewBox is -60 -60 120 120
    inner = re.sub(r"-?\d+\.\d{2,}", lambda m: f"{float(m.group()):.1f}".rstrip("0").rstrip("."), inner)
    out[k] = inner
js = ("/* Three cookies borrowed from Cookie Box (its own art, made by tools/cookies_from_cookiebox.py; do not edit by hand).\n"
      "   Each is the inside of an SVG with viewBox -60 -60 120 120. */\nwindow.COOKIES = " + json.dumps(out) + ";\n")
open(os.path.join(ROOT, "js", "cookies-art.js"), "w", encoding="utf-8").write(js)
print({k: len(v) for k, v in out.items()})
