"""Bake the Jazz Lounge stage for Jazz Jam, one drawing per band look: python jazz-jam/tools/bake_stage.py [look,...]
(needs Microsoft Edge). Opens tools/bake.html headless, takes the drawings it prints, trims them and writes
img/stage.svg (the jazz look) and img/stage-<look>.svg (every other look in tools/genre-art.js)."""
import html, os, re, subprocess, sys, tempfile
HERE = os.path.dirname(os.path.abspath(__file__))
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
prof = tempfile.mkdtemp()
url = "file:///" + os.path.join(HERE, "bake.html").replace("\\", "/") + ("?look=" + sys.argv[1] if len(sys.argv) > 1 else "")
out = subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--user-data-dir=" + prof,
                      "--virtual-time-budget=15000", "--dump-dom", url],
                     capture_output=True, text=True, encoding="utf-8", timeout=180).stdout
found = re.findall(r'<pre data-look="([a-z]+)">(.*?)</pre>', out, re.S)
assert found, "no drawings"
for look, body in found:
    svg = html.unescape(body)
    assert svg.startswith("<svg") and "jz-p" in svg, "no drawing for " + look
    svg = re.sub(r"\s*\n\s*", "\n", svg)
    svg = svg.replace('<svg class="mu-bg"', '<svg xmlns="http://www.w3.org/2000/svg" class="jj-stage"', 1)
    name = "stage.svg" if look == "jazz" else "stage-" + look + ".svg"
    open(os.path.join(HERE, "..", "img", name), "w", encoding="utf-8", newline="\n").write(svg)
    print(name, len(svg) // 1024, "KB")
