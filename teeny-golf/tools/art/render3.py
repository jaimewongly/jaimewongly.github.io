# Batch 3 renderer: sheet pages to PNG with headless Edge. Needs the art folder served on port 9131 by a
# ThreadingHTTPServer with request_queue_size=256 (plain http.server drops requests). Usage: python render3.py batch3 harbour castle tea
import subprocess, sys, os, tempfile
from PIL import Image
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.dirname(HERE)
PROF = os.path.join(tempfile.gettempdir(), 'golf3-edge-prof')
base = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={PROF}', '--virtual-time-budget=20000']
for w in sys.argv[1:] or ['batch3', 'harbour', 'castle', 'tea']:
    tmp = os.path.join(tempfile.gettempdir(), f'_golf3_{w}.png'); out = os.path.join(ART, 'mock-batch3.png' if w == 'batch3' else f'contact-sheet-{w}.png')
    subprocess.run([EDGE, *base, '--force-device-scale-factor=2', '--window-size=390,7400', f'--screenshot={tmp}',
                    f'http://127.0.0.1:9131/_src/sheet-{w}.html'], check=True, capture_output=True, timeout=120)
    im = Image.open(tmp).convert('RGB')
    bg = im.getpixel((2, im.height - 2)); px = im.load(); y = im.height - 1
    while y > 0 and all(px[x, y] == bg for x in range(0, im.width, 3)): y -= 1
    im.crop((0, 0, im.width, min(im.height, y + 30))).save(out, optimize=True)
    os.remove(tmp); print(out, im.width, y + 30)
