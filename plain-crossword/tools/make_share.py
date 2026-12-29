# retired: use arcade/tools/og/make_og.py or arcade/tools/covers
"""Builds the square arcade tile (img/tile.jpg, 480x480) from tools/tile.html, then the standard
1200x630 share picture (og-image.jpg) with the arcade's own make_og.py (not edited; imported).
Usage: python tools/make_share.py"""
import os, sys, subprocess
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
sys.path.insert(0, r"C:/Users/justi/code/arcade/tools/og")
import make_og

NAME = "Comfy Clues"
BLURB = "Cozy crosswords with everyday words. No trivia, ever."

png = os.path.join(HERE, "tile.png")
subprocess.run([make_og.EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                "--window-size=480,480", "--virtual-time-budget=4000", "--allow-file-access-from-files", "--screenshot=" + png,
                "file:///" + os.path.join(HERE, "tile.html").replace("\\", "/")], check=True, capture_output=True, timeout=60)
tile = os.path.join(ROOT, "img", "tile.jpg")
Image.open(png).convert("RGB").save(tile, quality=90); os.remove(png)

out = os.path.join(HERE, "og-out"); os.makedirs(out, exist_ok=True)
im = make_og.render(dict(id="comfy-clues", name=NAME, img=tile, blurb=BLURB), out)
im.save(os.path.join(ROOT, "og-image.jpg"), quality=88)
print("ok", tile, os.path.join(ROOT, "og-image.jpg"))
