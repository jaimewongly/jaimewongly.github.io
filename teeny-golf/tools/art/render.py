# Renders the sheet pages to PNG with headless Edge (served on port 8996 from the art folder), then trims the bottom.
import subprocess, sys, os, tempfile
from PIL import Image
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.dirname(HERE)
PROF = os.path.join(tempfile.gettempdir(), 'golf-edge-prof')
base = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', f'--user-data-dir={PROF}', '--virtual-time-budget=20000']
for w in sys.argv[1:] or ['course', 'cast', 'screens']:
    tmp = os.path.join(HERE, '_tmp.png'); out = os.path.join(ART, 'mock-batch2.png' if w == 'batch2' else f'contact-sheet-{w}.png')
    subprocess.run([EDGE, *base, '--force-device-scale-factor=2', '--window-size=390,5600', f'--screenshot={tmp}',
                    f'http://127.0.0.1:8996/_src/sheet-{w}.html'], check=True, capture_output=True, timeout=120)
    im = Image.open(tmp).convert('RGB')
    bg = im.getpixel((2, im.height - 2)); px = im.load(); y = im.height - 1
    while y > 0 and all(px[x, y] == bg for x in range(0, im.width, 3)): y -= 1
    im.crop((0, 0, im.width, min(im.height, y + 30))).save(out, optimize=True)
    os.remove(tmp); print(out, im.width, y + 30)
