"""check_eol.py: did a changed file flip its line endings? Some files are CRLF (letters.js, town-season.js,
town-holiday.js, arcade/sw.js, games.js, town.html and ~60 more), the rest LF. .gitattributes says `* -text`, so git
keeps every byte as written: when a tool rewrites a CRLF file as LF, every line changes and the next merge
conflicts the whole file. This catches that.

    python tools/check_eol.py                compare changed files with the merge base of origin/main
    python tools/check_eol.py --base <ref>   compare with another ref
    python tools/check_eol.py --fix          put flipped files back to the base's line endings (only the endings change)

FAIL  a file that was all CRLF is now (partly) LF, or one that was all LF now has CRLF.
Files that were mixed, are new, or are binary are skipped. tools/merge_helper.py runs this with --fix before
merging main. Exit code 1 if anything is (still) flipped.
"""
import os, subprocess, sys

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def git(*a, raw=False):
    r = subprocess.run(["git", "-C", REPO, *a], capture_output=True)
    if r.returncode != 0:
        return None
    return r.stdout if raw else r.stdout.decode("utf-8", "replace")


def style(b):
    if b is None or b"\0" in b[:8000]:
        return None
    crlf = b.count(b"\r\n")
    lf = b.count(b"\n") - crlf
    if crlf and lf:
        return "mixed"
    return "crlf" if crlf else "lf" if lf else None


def to_style(b, s):
    lf = b.replace(b"\r\n", b"\n")
    return lf.replace(b"\n", b"\r\n") if s == "crlf" else lf


def changed(base):
    files = set((git("diff", "--name-only", base) or "").split("\n"))
    return sorted(f for f in files if f and os.path.isfile(os.path.join(REPO, f)))


def run(base=None, fix=False, quiet=False):
    base = base or (git("merge-base", "HEAD", "origin/main") or "origin/main").strip()
    flipped, fixed = [], []
    for f in changed(base):
        was = style(git("show", f"{base}:{f}", raw=True))
        if was not in ("crlf", "lf"):
            continue
        path = os.path.join(REPO, f)
        with open(path, "rb") as fh:
            data = fh.read()
        now = style(data)
        if now is None or now == was:
            continue
        if fix:
            with open(path, "wb") as fh:
                fh.write(to_style(data, was))
            fixed.append(f"{f} ({now} -> {was})")
        else:
            flipped.append(f"{f} (was {was}, now {now})")
    if not quiet:
        for x in fixed:
            print(f"FIXED  {x}")
        for x in flipped:
            print(f"FAIL   {x}")
        print(f"check_eol: {len(flipped)} flipped" + (f", {len(fixed)} put back" if fix else "")
              + f" (compared with {base[:10]})")
    return flipped, fixed


if __name__ == "__main__":
    base = sys.argv[sys.argv.index("--base") + 1] if "--base" in sys.argv else None
    flipped, _ = run(base, "--fix" in sys.argv)
    sys.exit(1 if flipped else 0)
