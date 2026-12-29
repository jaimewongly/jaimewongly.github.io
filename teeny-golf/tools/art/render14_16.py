# Worlds 14 to 16: renders the sheet pages to PNG with headless Edge straight from the files (no server), then trims the bottom.
# Run: python render14_16.py [ski sea garden]      Its Edge profile is its own, so it never clashes with the other artists' renders.
import subprocess, sys, os, tempfile
from PIL import Image
EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
HERE = os.path.dirname(os.path.abspath(__file__)); ART = os.path.dirname(HERE)
PROF = os.path.join(tempfile.gettempdir(), 'golf-edge-prof-p5')
base = ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--allow-file-access-from-files', f'--user-data-dir={PROF}', '--virtual-time-budget=20000']
for w in sys.argv[1:] or ['ski', 'sea', 'garden']:
    tmp = os.path.join(tempfile.gettempdir(), f'_tmp5-{w}.png'); out = os.path.join(ART, f'contact-sheet-{w}.png')
    url = 'file:///' + os.path.join(HERE, f'sheet-{w}.html').replace('\\', '/')
    try:
        subprocess.run([EDGE, *base, '--force-device-scale-factor=2', '--window-size=390,7600', f'--screenshot={tmp}', url], capture_output=True, timeout=150)
    except subprocess.TimeoutExpired:
        pass                                   # Edge sometimes lingers after it has written the picture
    im = Image.open(tmp).convert('RGB')
    bg = im.getpixel((2, im.height - 2)); px = im.load(); y = im.height - 1
    while y > 0 and all(px[x, y] == bg for x in range(0, im.width, 3)): y -= 1
    im.crop((0, 0, im.width, min(im.height, y + 30))).save(out, optimize=True)
    os.remove(tmp); print(out, im.width, y + 30)
