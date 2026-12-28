"""Bake the Jazz Lounge stage for Jazz Jam: python jazz-jam/tools/bake_stage.py (needs Microsoft Edge).
Opens tools/bake.html headless, takes the drawing it prints, trims it and writes img/stage.svg."""
import html, os, re, subprocess, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
prof = tempfile.mkdtemp()
out = subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--user-data-dir=" + prof,
                      "--virtual-time-budget=6000", "--dump-dom", "file:///" + os.path.join(HERE, "bake.html").replace("\\", "/")],
                     capture_output=True, text=True, encoding="utf-8", timeout=90).stdout
svg = html.unescape(re.search(r'<pre id="out">(.*?)</pre>', out, re.S).group(1))
assert svg.startswith("<svg") and "jz-p" in svg, "no drawing"
svg = re.sub(r"\s*\n\s*", "\n", svg)
svg = svg.replace('<svg class="mu-bg"', '<svg xmlns="http://www.w3.org/2000/svg" class="jj-stage"', 1)
open(os.path.join(HERE, "..", "img", "stage.svg"), "w", encoding="utf-8", newline="\n").write(svg)
print("stage.svg", len(svg) // 1024, "KB")
