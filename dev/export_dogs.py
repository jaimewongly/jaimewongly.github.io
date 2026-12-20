"""Render the drawn dogs to PNG sprites in img/dogs/ (run with the local server on :8171).

Why: iPhone Safari sometimes drops the clip-paths inside the dogs' SVG data URLs, which spills the
markings out as square patches. PNGs draw the same everywhere. Re-run after any change to the dog art,
then bump ?v= in index.html.
"""
import subprocess, sys, os
from PIL import Image
CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "img", "dogs")
for dog in ["sheltie", "papillon", "shihpeke"]:
    for pose in ["sit", "happy", "sad"]:
        p = os.path.join(OUT, f"{dog}-{pose}.png")
        subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
                        "--window-size=512,512", f"--screenshot={p}", f"http://localhost:8171/dev/sprite-export.html?dog={dog}&pose={pose}"],
                       capture_output=True)
        im = Image.open(p).convert("RGBA")
        im.quantize(colors=128, method=Image.Quantize.FASTOCTREE).save(p, optimize=True)
        print(dog, pose, os.path.getsize(p))
