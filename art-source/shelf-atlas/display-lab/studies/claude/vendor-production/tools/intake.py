#!/usr/bin/env python3
"""Record new masters delivered on another branch into masters/intake.tsv.

Usage:
    vp/bin/python tools/intake.py --branch origin/neon/vendor-art [--since SHA]
        [--path art-source/shelf-atlas/display-lab/studies/neon/vendor-art]
        [--producer neon|astra] [--dry-run] [--out masters/intake.tsv]

What it does:
  * Fetches nothing. Run `git fetch origin <branch>` yourself first.
  * Lists PNG/JPG files under --path at --branch with `git ls-tree -r`.
    With --since, only files added or modified between SHA and --branch
    (`git diff --diff-filter=AM`).
  * Reads each blob with `git show`. Git LFS pointers are resolved from the
    local LFS object store or a matching working-tree file; the LFS oid is the
    sha256 of the content, so sha256 is always known. Width and height are read
    with Pillow only when the bytes are present locally; otherwise the row gets
    status `pointer-only` (run `git lfs fetch` / `git lfs pull` and re-run).
  * Fills brand, product, board and prompt_path from a sibling `<stem>.json`
    (keys brand, product, board, prompt) or a sibling `<stem>.txt` prompt, then
    falls back to matching path parts against catalog/catalog.tsv groups and
    catalog/brands.tsv proposed brands.
  * Appends rows whose (master_path, sha256) is not already in the TSV.
    --dry-run prints the rows to stdout and writes nothing.

routed_to is a first guess from the file name (see ROUTES); the lead edits it.
"""
import argparse
import csv
import hashlib
import io
import json
import re
import subprocess
import sys
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = None
HERE = Path(__file__).resolve().parent.parent  # vendor-production/
COLS = ["master_path", "producer", "source_commit", "brand", "product", "board", "width", "height",
        "sha256", "prompt_path", "routed_to", "status"]
EXTS = (".png", ".jpg", ".jpeg")
# keyword in file name -> workers. First match wins; default last.
ROUTES = [
    (r"logo|mark|wordmark|monogram", "logos;type;cutouts"),
    (r"letter|type|lockup", "type;logos"),
    (r"dieline|flat|wrap|unfold", "flats;game"),
    (r"texture|material|finish|swatch", "flats;game"),
    (r"pack|box|carton|blister|can|jar|bottle|pouch|tin|bag|wrapper", "cutouts;flats;game;shelf"),
    (r"merch|shirt|tee|cap|charm|pin|sticker|tote", "merch;cutouts"),
    (r"shelf|planogram|display|endcap|sign|stall", "shelf;game"),
    (r"scene|ad|poster|campaign", "cutouts;shelf;merch"),
]
DEFAULT_ROUTE = "cutouts;catalogs"
LFS_RE = re.compile(rb"^version https://git-lfs.github.com/spec/v1\noid sha256:([0-9a-f]{64})\nsize (\d+)")


def git(repo, *args, binary=False):
    out = subprocess.run(["git", "-C", str(repo), *args], capture_output=True, check=True)
    return out.stdout if binary else out.stdout.decode("utf-8", "replace")


def load_tsv(p):
    if not p.exists():
        return []
    with open(p, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f, delimiter="\t"))


def route(name):
    n = name.lower()
    for pat, workers in ROUTES:
        if re.search(r"(^|[^a-z])(" + pat + r")", n):
            return workers
    return DEFAULT_ROUTE


def resolve_bytes(repo, branch, path):
    """Return (bytes or None, sha256, size, how)."""
    blob = git(repo, "show", f"{branch}:{path}", binary=True)
    m = LFS_RE.match(blob)
    if not m:
        return blob, hashlib.sha256(blob).hexdigest(), len(blob), "git"
    oid, size = m.group(1).decode(), int(m.group(2))
    gitdir = Path(git(repo, "rev-parse", "--git-common-dir").strip())
    if not gitdir.is_absolute():
        gitdir = repo / gitdir
    obj = gitdir / "lfs" / "objects" / oid[:2] / oid[2:4] / oid
    for cand in (obj, repo / path):
        if cand.exists() and cand.stat().st_size == size:
            data = cand.read_bytes()
            if LFS_RE.match(data[:200]) is None and hashlib.sha256(data).hexdigest() == oid:
                return data, oid, size, "lfs-local"
    return None, oid, size, "pointer-only"


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--branch", required=True, help="ref to read, e.g. origin/neon/vendor-art")
    ap.add_argument("--since", help="only files added/modified after this commit")
    ap.add_argument("--path", default="art-source/shelf-atlas/display-lab/studies/neon/vendor-art")
    ap.add_argument("--producer", default=None, help="neon or astra (default: guessed from path)")
    ap.add_argument("--out", default=str(HERE / "masters" / "intake.tsv"))
    ap.add_argument("--dry-run", action="store_true")
    ap.add_argument("--limit", type=int, default=0, help="stop after N new rows (testing)")
    a = ap.parse_args()

    repo = Path(git(HERE, "rev-parse", "--show-toplevel").strip())
    prefix = a.path.rstrip("/")
    producer = a.producer or ("astra" if "/astra/" in prefix + "/" else "neon")

    try:
        git(repo, "rev-parse", "--verify", "--quiet", a.branch + "^{commit}")
    except subprocess.CalledProcessError:
        sys.exit(f"intake: ref {a.branch!r} not found locally; run `git fetch origin <branch>` first (this tool fetches nothing)")
    tree = {}
    for ln in git(repo, "ls-tree", "-r", "--full-tree", a.branch, "--", prefix).splitlines():
        meta, p = ln.split("\t", 1)
        tree[p] = meta.split()[2]
    if a.since:
        changed = set(git(repo, "diff", "--name-only", "--diff-filter=AM", a.since, a.branch, "--", prefix).split("\n"))
        files = [p for p in tree if p in changed]
    else:
        files = list(tree)
    files = sorted(p for p in files if p.lower().endswith(EXTS))

    catalog = load_tsv(HERE / "catalog" / "catalog.tsv")
    groups = {r["group"]: r for r in catalog}
    brands = load_tsv(HERE / "catalog" / "brands.tsv")

    out = Path(a.out)
    existing = load_tsv(out)
    seen = {(r["master_path"], r["sha256"]) for r in existing}
    new_rows = []
    for p in files:
        data, sha, size, how = resolve_bytes(repo, a.branch, p)
        if (p, sha) in seen:
            continue
        w = h = ""
        status = "new"
        if data is not None:
            try:
                with Image.open(io.BytesIO(data)) as im:
                    w, h = im.size
            except Exception as e:  # noqa: BLE001
                status = f"unreadable:{type(e).__name__}"
        else:
            status = "pointer-only"
        stem = p.rsplit(".", 1)[0]
        brand = product = board = prompt = ""
        if f"{stem}.json" in tree:
            try:
                meta = json.loads(git(repo, "show", f"{a.branch}:{stem}.json"))
                brand, product = meta.get("brand", ""), meta.get("product", "")
                board, prompt = meta.get("board", ""), meta.get("prompt", meta.get("prompt_path", ""))
            except (json.JSONDecodeError, AttributeError):
                pass
        if not prompt and f"{stem}.txt" in tree:
            prompt = f"{stem}.txt"
        parts = re.split(r"[/_.]", p.lower())
        slugs = set(parts) | {seg for seg in p.lower().split("/")}
        if not board:
            g = next((g for g in groups if g in slugs or any(s.startswith(g + "-") for s in slugs)), None)
            if g:
                board = groups[g]["board_slug"].split(";")[0].strip()
                brand = brand or groups[g]["source_brand"]
        if not product or not brand or not prompt:
            low = p.lower()
            for b in brands:
                key = re.sub(r"[^a-z0-9]+", "-", b["proposed_brand"].lower()).strip("-")
                if key and len(key) >= 4 and key in low:
                    brand = b["proposed_brand"]
                    product = product or b["proposed_product"]
                    board = board or b["board_slug"].split(";")[0].strip()
                    prompt = prompt or b["prompt_path"].split(";")[0].strip()
                    break
        commit = git(repo, "log", "-1", "--format=%H", a.branch, "--", p).strip()
        new_rows.append({"master_path": p, "producer": producer, "source_commit": commit, "brand": brand,
                         "product": product, "board": board, "width": w, "height": h, "sha256": sha,
                         "prompt_path": prompt, "routed_to": route(Path(p).name), "status": status})
        seen.add((p, sha))
        if a.limit and len(new_rows) >= a.limit:
            break

    if a.dry_run:
        wr = csv.DictWriter(sys.stdout, COLS, delimiter="\t", lineterminator="\n")
        wr.writeheader()
        wr.writerows(new_rows)
    else:
        write_header = not out.exists() or out.stat().st_size == 0
        with open(out, "a", encoding="utf-8", newline="") as f:
            wr = csv.DictWriter(f, COLS, delimiter="\t", lineterminator="\n")
            if write_header:
                wr.writeheader()
            wr.writerows(new_rows)
    print(f"# {len(files)} image files under {prefix} at {a.branch}"
          f"{' since ' + a.since if a.since else ''}; {len(new_rows)} new"
          f"{' (dry run, nothing written)' if a.dry_run else ' appended to ' + str(out)}", file=sys.stderr)


if __name__ == "__main__":
    main()
