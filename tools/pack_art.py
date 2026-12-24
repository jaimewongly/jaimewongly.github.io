"""Pack the game's drawings into one file, img/art-pack.json, so the game opens with one download instead of one per beetle.

    python tools/pack_art.py           write img/art-pack.json
    python tools/pack_art.py --check   say whether the pack matches the drawings (exit 1 if not)

Run it after adding or changing any drawing listed in img/beetles.json or img/covers.json (beetles, hiding spots, ground
tiles). The game still works without it: a drawing that is not in the pack is fetched on its own, so a new beetle shows
up either way, but a CHANGED drawing keeps its old look until the pack is written again.
"""
import json
import pathlib
import re
import sys

IMG = pathlib.Path(__file__).resolve().parent.parent / "img"
OK = re.compile(r"^[a-z0-9/_-]+\.svg$", re.I)


def paths():
    out = []

    def add(items, folder):
        for x in items if isinstance(items, list) else []:
            o = {"id": x} if isinstance(x, str) else x
            if isinstance(o, dict) and isinstance(o.get("id"), str):
                p = o["svg"] if isinstance(o.get("svg"), str) else f"{folder}/{o['id']}.svg"
                if OK.match(p) and ".." not in p and p not in out:
                    out.append(p)

    j = json.loads((IMG / "beetles.json").read_text(encoding="utf-8"))
    add(j if isinstance(j, list) else j.get("beetles"), "beetles")
    c = json.loads((IMG / "covers.json").read_text(encoding="utf-8"))
    add(c.get("covers"), "covers")
    add(c.get("tiles"), "tiles")
    return out


def build():
    svg = {}
    for p in paths():
        f = IMG / p
        if f.is_file():
            svg[p] = f.read_text(encoding="utf-8").replace("\r\n", "\n").strip()
        else:
            print("missing drawing:", p)
    return json.dumps({"svg": svg}, ensure_ascii=False, separators=(",", ":")) + "\n"


def main():
    dst = IMG / "art-pack.json"
    new = build()
    if "--check" in sys.argv:
        same = dst.is_file() and dst.read_text(encoding="utf-8") == new
        print("art-pack.json is up to date" if same else "art-pack.json is OUT OF DATE: run python tools/pack_art.py")
        sys.exit(0 if same else 1)
    dst.write_bytes(new.encode("utf-8"))
    print(f"wrote img/art-pack.json: {len(json.loads(new)['svg'])} drawings, {len(new.encode('utf-8')) // 1024} kB")


if __name__ == "__main__":
    main()
