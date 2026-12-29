"""Bump Teeny Golf's version before a push: every ?v=tgN tag, the offline cache name, and the offline file list.
Run from anywhere: python tools/bump.py"""
import glob, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
sw = open("sw.js", encoding="utf-8").read()
n = int(re.search(r'const CACHE = PREFIX \+ "(\d+)";', sw).group(1)) + 1
files = ["index.html", "sw.js"] + glob.glob("css/*.css") + glob.glob("js/**/*.js", recursive=True)
for f in files:
    s = open(f, encoding="utf-8", newline="").read()
    t = re.sub(r"\?v=tg\d+", f"?v=tg{n}", s)
    if t != s:
        open(f, "w", encoding="utf-8", newline="").write(t)
# the shared house files the page loads (../house/...): SHELL keeps them too
house = sorted(set(re.findall(r'(?:src|href)="(\.\./house/[^"?#]+)', open("index.html", encoding="utf-8").read())))
code = ["./", "index.html"] + house + sorted(glob.glob("css/*.css")) + sorted(glob.glob("js/**/*.js", recursive=True)) + ["../dress-up/js/visit.js"]
imgs = sorted(glob.glob("img/**/*.svg", recursive=True))
shell = "const SHELL = [ " + ", ".join(f'"{x}"' for x in (p.replace(os.sep, "/") for p in code)) + ",\n  " + ", ".join(f'"{x}"' for x in (p.replace(os.sep, "/") for p in imgs)) + " ];"
sw = open("sw.js", encoding="utf-8", newline="").read()
sw = re.sub(r"const SHELL = \[.*?\];", lambda m: shell, sw, flags=re.S)
sw = re.sub(r'const CACHE = PREFIX \+ "\d+";', f'const CACHE = PREFIX + "{n}";', sw)
open("sw.js", "w", encoding="utf-8", newline="").write(sw)
print("version", n)
