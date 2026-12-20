"""Render the mascot dogs (dev/mascot/) as PNG sprites to PNG sprites in img/dogs/ (run with the local server on :8171).

Why: iPhone Safari sometimes drops the clip-paths inside the dogs' SVG data URLs, which spills the
markings out as square patches. PNGs draw the same everywhere. Re-run after any change to dev/mascot/dogs.js,
then bump ?v= in index.html.
"""
import subprocess, sys, os
from PIL import Image
CHROME = r"C:/Program Files/Google/Chrome/Application/chrome.exe"
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "..", "img", "dogs")
# the game's dog ids -> the mascot names in dev/mascot/dogs.js (Mabel's body, the house mascot template)
DOGS = {"sheltie": "sheba", "papillon": "jessie", "shihpeke": "oscar"}
for dog, m in DOGS.items():
    for frame in ["card", "boat"]:
        for pose in ["sit", "happy", "sad"]:
            name = f"{dog}-{pose}.png" if frame == "card" else f"{dog}-boat-{pose}.png"
            p = os.path.join(OUT, name)
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
                            "--window-size=512,512", f"--screenshot={p}", f"http://localhost:8171/dev/mascot/export.html?dog={m}&pose={pose}&frame={frame}"],
                           capture_output=True)
            im = Image.open(p).convert("RGBA")
            im.quantize(colors=128, method=Image.Quantize.FASTOCTREE).save(p, optimize=True)
            print(name, os.path.getsize(p))
