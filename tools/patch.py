"""CRLF-safe find/replace. Matches with the file's own line endings, keeps encoding and BOM, writes bytes.

  python tools/patch.py FILE --old-file a.txt --new-file b.txt [--count N] [--dry]
  python tools/patch.py FILE --old "text" --new "text"
  python tools/patch.py FILE --edits edits.json        (JSON list of {"old": .., "new": ..}, applied in order, all or nothing)
Exactly N matches are required (default 1). On a miss the 3 closest line windows are printed and the exit code is 1.
"""
import argparse, difflib, json, sys


def read_text(p):
    with open(p, "rb") as f:
        return f.read().decode("utf-8")


def file_eol(t):
    crlf = t.count("\r\n"); lf = t.count("\n") - crlf
    return "\r\n" if crlf > lf else "\n"


def norm(s, eol):
    return s.replace("\r\n", "\n").replace("\r", "\n").replace("\n", eol)


def closest(text, old, eol, n=3):
    lines = text.split(eol); k = max(1, old.count(eol) + 1)
    want = old.split(eol)
    scored = []
    for i in range(0, max(1, len(lines) - k + 1)):
        win = lines[i:i + k]
        scored.append((difflib.SequenceMatcher(None, "\n".join(win), "\n".join(want)).ratio(), i))
    scored.sort(reverse=True)
    out = []
    for r, i in scored[:n]:
        out.append(f"  lines {i + 1}-{i + k} (similarity {r:.2f}):\n" + "\n".join("    | " + l for l in lines[i:i + k]))
    return "\n".join(out)


def apply(text, edits, count, eol):
    for n, (old, new) in enumerate(edits, 1):
        old, new = norm(old, eol), norm(new, eol)
        if not old:
            raise ValueError(f"edit {n}: empty old text")
        found = text.count(old)
        if found != count:
            msg = f"edit {n}: expected {count} match(es), found {found}."
            if found == 0:
                msg += " Closest windows:\n" + closest(text, old, eol)
            raise ValueError(msg)
        text = text.replace(old, new)
    return text


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("file")
    ap.add_argument("--old"); ap.add_argument("--new")
    ap.add_argument("--old-file"); ap.add_argument("--new-file")
    ap.add_argument("--edits", help="JSON file: list of {old, new}")
    ap.add_argument("--count", type=int, default=1)
    ap.add_argument("--dry", action="store_true")
    a = ap.parse_args()
    raw = open(a.file, "rb").read()
    bom = raw.startswith(b"\xef\xbb\xbf")
    text = raw[3:].decode("utf-8") if bom else raw.decode("utf-8")
    eol = file_eol(text)
    if a.edits:
        edits = [(e["old"], e["new"]) for e in json.load(open(a.edits, encoding="utf-8-sig"))]
    else:
        old = read_text(a.old_file) if a.old_file else a.old
        new = read_text(a.new_file) if a.new_file else a.new
        if old is None or new is None:
            ap.error("give --old/--new, --old-file/--new-file, or --edits")
        if old.startswith("\ufeff"): old = old[1:]
        if new.startswith("\ufeff"): new = new[1:]
        edits = [(old, new)]
    try:
        out = apply(text, edits, a.count, eol)
    except ValueError as e:
        print("patch.py: " + str(e), file=sys.stderr)
        return 1
    if a.dry:
        print(f"dry run ok: {len(edits)} edit(s) would apply to {a.file} ({'CRLF' if eol == chr(13)+chr(10) else 'LF'})")
        return 0
    with open(a.file, "wb") as f:
        f.write((b"\xef\xbb\xbf" if bom else b"") + out.encode("utf-8"))
    print(f"patched {a.file}: {len(edits)} edit(s) ({'CRLF' if eol == chr(13)+chr(10) else 'LF'})")
    return 0


if __name__ == "__main__":
    sys.exit(main())
