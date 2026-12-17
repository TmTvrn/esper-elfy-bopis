#!/usr/bin/env python3
"""Contact sheets for BOPIS vendor production.

Single sheet:
    contact_sheet.py --title T --out sheet.png --cols N item.png[::label[::kind]] ...

    label  caption text; use a literal "\\n" for extra lines. Default: file name, W×H.
    kind   logo | pack | scene | other. Draws a thin coloured border (omit for none).

Options: --tile PX (image cell, default 420), --subtitle TEXT, --commit SHA,
--date YYYY-MM-DD. Images are letterboxed on #808080 at their own aspect ratio
(never stretched or cropped); images with real transparency sit on a checkerboard.
Sheets are capped at 2400 px wide: the tile shrinks to fit. Output is PNG.

Build every sheet for Astra's packaging references:
    contact_sheet.py --build-all [--refs DIR] [--dest DIR]

    Writes boards/<slug>.png (one per README board), groups/<group>.png (groups
    with 2+ images), all-index.png plus all-index-NN.png pages, index.html and
    manifest.json. Board membership comes from ../catalog/catalog.tsv when it has
    a board column, else from the references README tables.

Requires Python 3, Pillow and numpy.
"""
import argparse
import datetime as _dt
import html
import json
import os
import re
import subprocess
import sys
from functools import lru_cache

import numpy as np
from PIL import Image, ImageDraw, ImageFont

Image.MAX_IMAGE_PIXELS = None

SOURCE_COMMIT = "e24008f48592410534aa931adbf31e823b6afdbe"
MAX_W = 2400
BG = (236, 236, 233)
LETTERBOX = (128, 128, 128)
INK = (28, 28, 30)
MUTED = (92, 92, 98)
TITLE_BG = (32, 33, 38)
KIND_COLOURS = {
    "logo": (214, 64, 160),   # magenta
    "pack": (232, 150, 20),   # amber
    "scene": (40, 140, 220),  # blue
    "other": (120, 170, 60),  # green
}
FONT_DIR = "/usr/share/fonts/opentype/inter"

HERE = os.path.dirname(os.path.abspath(__file__))
VP = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(VP, *[".."] * 6))
DEFAULT_REFS = os.path.join(REPO, "art-source/shelf-atlas/display-lab/studies/astra/packaging/references")


@lru_cache(maxsize=None)
def font(size, weight="Regular", display=False):
    name = ("InterDisplay-" if display else "Inter-") + weight + ".otf"
    try:
        return ImageFont.truetype(os.path.join(FONT_DIR, name), size)
    except OSError:
        try:
            return ImageFont.truetype("DejaVuSans.ttf", size)
        except OSError:
            return ImageFont.load_default()


def text_w(f, s):
    return f.getlength(s)


def fit_text(f, s, width):
    """Truncate s with an ellipsis so it fits width."""
    if text_w(f, s) <= width:
        return s
    while s and text_w(f, s + "…") > width:
        s = s[:-1]
    return s.rstrip() + "…"


def wrap_text(f, s, width, max_lines):
    words, lines, cur = s.split(), [], ""
    for w in words:
        trial = (cur + " " + w).strip()
        if text_w(f, trial) <= width or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = w
    if cur:
        lines.append(cur)
    if len(lines) > max_lines:
        lines = lines[:max_lines]
        lines[-1] = fit_text(f, lines[-1] + " …", width) if text_w(f, lines[-1] + " …") > width else lines[-1] + " …"
    return [fit_text(f, ln, width) for ln in lines]


def checkerboard(w, h, sq=12):
    yy, xx = np.mgrid[0:h, 0:w]
    a = ((xx // sq + yy // sq) % 2).astype(np.uint8)
    arr = np.where(a[..., None] == 1, 200, 155).astype(np.uint8).repeat(3, axis=2)
    return Image.fromarray(arr, "RGB")


def load(path):
    """Return (image, (W, H), has_alpha)."""
    im = Image.open(path)
    size = im.size
    im.load()
    alpha = False
    if im.mode in ("RGBA", "LA", "PA") or (im.mode == "P" and "transparency" in im.info):
        im = im.convert("RGBA")
        lo = im.getchannel("A").getextrema()[0]
        alpha = lo < 250
    if not alpha:
        im = im.convert("RGB")
    return im, size, alpha


def place(im, alpha, cell):
    """Letterbox im into a square cell, preserving aspect ratio."""
    w, h = im.size
    s = min(cell / w, cell / h)
    nw, nh = max(1, round(w * s)), max(1, round(h * s))
    thumb = im.resize((nw, nh), Image.LANCZOS)
    tile = Image.new("RGB", (cell, cell), LETTERBOX)
    x, y = (cell - nw) // 2, (cell - nh) // 2
    if alpha:
        tile.paste(checkerboard(nw, nh, sq=max(4, cell // 40)), (x, y))
        tile.paste(thumb, (x, y), thumb)
    else:
        tile.paste(thumb, (x, y))
    return tile


def git_head():
    try:
        return subprocess.check_output(["git", "-C", REPO, "rev-parse", "HEAD"], text=True).strip()
    except Exception:
        return "unknown"


def make_sheet(items, title, out, cols, tile=420, subtitle="", commit=SOURCE_COMMIT,
               date=None, caption_lines=3, cap_size=None):
    """items: list of dicts with path, lines (list of str), kind (str or None).

    Returns (width, height) of the written PNG."""
    date = date or _dt.date.today().isoformat()
    cols = max(1, min(cols, len(items)))
    gap = max(8, tile // 22)
    margin = gap * 2
    tile = min(tile, (MAX_W - 2 * margin - (cols - 1) * gap) // cols)
    cap_size = cap_size or max(11, min(19, tile // 22))
    f_first = font(cap_size, "SemiBold")
    f_cap = font(cap_size, "Regular")
    line_h = round(cap_size * 1.32)
    cap_h = line_h * caption_lines + gap // 2 + 4
    rows = (len(items) + cols - 1) // cols
    t_size = 34 if tile >= 260 else 26
    bar_h = t_size + 30 + (24 if subtitle else 0)
    W = margin * 2 + cols * tile + (cols - 1) * gap
    H = bar_h + margin + rows * (tile + cap_h) + (rows - 1) * gap + margin
    sheet = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(sheet)

    d.rectangle([0, 0, W, bar_h], fill=TITLE_BG)
    ft = font(t_size, "SemiBold", display=True)
    meta = f"{date} · source {commit[:12]} · {len(items)} image{'s' if len(items) != 1 else ''}"
    fm = font(15, "Regular")
    mw = text_w(fm, meta)
    d.text((margin, 14), fit_text(ft, title, W - 2 * margin - mw - 20), font=ft, fill=(245, 245, 245))
    d.text((W - margin - mw, 14 + t_size - 17), meta, font=fm, fill=(190, 190, 196))
    if subtitle:
        d.text((margin, 14 + t_size + 8), fit_text(font(16, "Italic"), subtitle, W - 2 * margin),
               font=font(16, "Italic"), fill=(200, 200, 206))

    bw = max(2, tile // 140)
    for i, it in enumerate(items):
        r, c = divmod(i, cols)
        x = margin + c * (tile + gap)
        y = bar_h + margin + r * (tile + cap_h + gap)
        try:
            im, _, alpha = it.get("_img") or load(it["path"])
            sheet.paste(place(im, alpha, tile), (x, y))
        except Exception as e:  # unreadable source: draw a marked placeholder
            d.rectangle([x, y, x + tile, y + tile], fill=(90, 40, 40))
            d.text((x + 8, y + 8), "unreadable: " + type(e).__name__, font=f_cap, fill=(255, 220, 220))
        kind = it.get("kind")
        if kind in KIND_COLOURS:
            d.rectangle([x - bw, y - bw, x + tile + bw - 1, y + tile + bw - 1],
                        outline=KIND_COLOURS[kind], width=bw)
        ty = y + tile + gap // 2 + 2
        for j, ln in enumerate(it.get("lines", [])[:caption_lines]):
            f = f_first if j == 0 else f_cap
            d.text((x, ty + j * line_h), fit_text(f, ln, tile), font=f, fill=INK if j == 0 else MUTED)

    os.makedirs(os.path.dirname(os.path.abspath(out)) or ".", exist_ok=True)
    sheet.convert("RGB").save(out, quality=88, optimize=True, progressive=True) if out.lower().endswith((".jpg",".jpeg")) else sheet.save(out, optimize=True)
    return W, H


# ---------------------------------------------------------------- references

LOGO_WORDS = {"logo", "wordmark", "sign", "badge", "hangtag", "neon"}
PACK_WORDS = {"pack", "jar", "drop", "bag", "wrapper", "pouch", "can", "bottles", "blister",
              "case", "cup", "perfume", "gummy", "box", "tin", "loaf", "spread", "flakes",
              "drinks", "collection", "trio"}
SCENE_WORDS = {"scene", "stall", "poster", "path", "home", "line", "furniture", "panels",
               "mist", "bed", "mobile", "flight", "pour", "open"}


def kind_of(fname):
    stem = os.path.splitext(os.path.basename(fname))[0].lower()
    tokens = stem.split("-")
    if "logo" in tokens:      # e.g. buck-wild-logo-loaf
        return "logo"
    if "scene" in tokens:     # e.g. jelly-milk-scene-cup
        return "scene"
    word = tokens[-1]
    for k, words in (("logo", LOGO_WORDS), ("pack", PACK_WORDS), ("scene", SCENE_WORDS)):
        if word in words:
            return k
    return "other"


def slugify(s):
    s = s.lower().replace("&", "and").replace("’", "").replace("'", "")
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def md_link(cell):
    m = re.match(r"\s*\[(.*?)\]\((.*?)\)\s*$", cell)
    return (m.group(1), m.group(2)) if m else (cell.strip(), None)


def split_row(line):
    # cells can contain "|" only inside links; README tables do not, so plain split works
    return [c.strip() for c in line.strip().strip("|").split("|")]


def parse_readme(refs):
    boards = []
    cur = None
    for line in open(os.path.join(refs, "README.md"), encoding="utf-8"):
        line = line.rstrip("\n")
        if line.startswith("## "):
            cur = {"title": line[3:].strip(), "question": "", "rows": []}
            boards.append(cur)
        elif cur and line.startswith("**") and line.endswith("**") and not cur["question"]:
            cur["question"] = line.strip("*").strip()
        elif cur and line.startswith("| [") :
            cells = split_row(line)
            name, src = md_link(cells[0])
            use, prompt = md_link(cells[1]) if len(cells) > 1 else ("", None)
            cur["rows"].append({"file": src, "vendor": name, "use": use,
                                "look": cells[2] if len(cells) > 2 else ""})
    return boards


def boards_from_catalog(vp, boards_md):
    """Use catalog/catalog.tsv for membership when it has file + board columns.

    README rows come first in table order; catalog rows whose board matches add the
    rest of each board's groups (board_basis = group), labelled with the catalog's
    proposed brand and product. board_slug from catalog.tsv or boards.tsv names the sheet."""
    path = os.path.join(vp, "catalog", "catalog.tsv")
    if not os.path.exists(path):
        return boards_md, "README.md"
    lines = open(path, encoding="utf-8").read().splitlines()
    head = lines[0].split("\t")
    if "file" not in head or "board" not in head:
        return boards_md, "README.md"
    by_title = {b["title"]: b for b in boards_md}
    bt = os.path.join(vp, "catalog", "boards.tsv")
    if os.path.exists(bt):
        bl = open(bt, encoding="utf-8").read().splitlines()
        bh = bl[0].split("\t")
        for ln in bl[1:]:
            r = dict(zip(bh, ln.split("\t")))
            if r.get("title") in by_title and r.get("board_slug"):
                by_title[r["title"]]["slug"] = r["board_slug"]
    known = {(b["title"], r["file"]) for b in boards_md for r in b["rows"]}
    added = 0
    for ln in lines[1:]:
        r = dict(zip(head, ln.split("\t")))
        f = r["file"].split("references/", 1)[-1]
        titles = [t.strip() for t in re.split(r"[;|]", r.get("board", "")) if t.strip()]
        slugs = [t.strip() for t in re.split(r"[;|]", r.get("board_slug", "")) if t.strip()]
        for i, t in enumerate(titles):
            if t not in by_title:
                continue
            if len(slugs) == len(titles):
                by_title[t].setdefault("slug", slugs[i])
            if (t, f) in known:
                continue
            use = " · ".join(x for x in (r.get("proposed_brand"), r.get("proposed_product")) if x)
            by_title[t]["rows"].append({"file": f, "vendor": r.get("source_brand", ""),
                                        "use": (use + " (group)") if use else "group member",
                                        "look": ""})
            known.add((t, f))
            added += 1
    return boards_md, f"catalog/catalog.tsv (README rows plus {added} group members)"


def read_sources(refs):
    src = {}
    lines = open(os.path.join(refs, "sources.tsv"), encoding="utf-8").read().splitlines()
    head = lines[0].split("\t")
    for ln in lines[1:]:
        r = dict(zip(head, ln.split("\t")))
        src[r["file"]] = r
    return src


def build_all(refs, dest, date):
    refs, dest = os.path.abspath(refs), os.path.abspath(dest)
    sources = read_sources(refs)
    boards, membership = boards_from_catalog(VP, parse_readme(refs))
    files = sorted(sources)
    uses = {}
    for b in boards:
        for r in b["rows"]:
            if r["use"]:
                uses.setdefault(r["file"], r["use"])

    cache = {}

    def item(f, extra=None, short=False):
        if f not in cache:
            im, wh, alpha = load(os.path.join(refs, f))
            im.thumbnail((640, 640), Image.LANCZOS)  # keep memory low; tiles are <= 560
            cache[f] = (im, wh, alpha)
        im, (w, h), alpha = cache[f]
        k = kind_of(f)
        use = uses.get(f, "")
        if short:
            lines = [os.path.basename(f).rsplit(".", 1)[0], f"{w}×{h}"]
        else:
            g, base = f.split("/", 1)
            name = base if base.startswith(g) else f  # group is implied by the file name
            lines = [name, f"{w}×{h} · {k}" + (" · alpha" if alpha else ""), extra or use or "—"]
        return {"path": os.path.join(refs, f), "lines": lines, "kind": k, "_img": cache[f], "file": f}

    manifest = {"source_commit": SOURCE_COMMIT, "generated": date,
                "built_on": git_head(), "references": os.path.relpath(refs, REPO),
                "board_membership": membership, "tool": "tools/contact_sheet.py --build-all",
                "kind_colours": {k: "#%02x%02x%02x" % v for k, v in KIND_COLOURS.items()},
                "sheets": []}

    def record(rel, wh, kind, title, fl):
        manifest["sheets"].append({"path": rel, "kind": kind, "title": title,
                                   "width": wh[0], "height": wh[1], "sources": fl})
        print(f"{rel}  {wh[0]}×{wh[1]}  {len(fl)}", flush=True)

    # boards
    for b in boards:
        seen, its = set(), []
        for r in b["rows"]:
            if r["file"] in seen or r["file"] not in sources:
                continue
            seen.add(r["file"])
            label = " · ".join(x for x in (r["use"], r["vendor"] and f"ref {r['vendor']}") if x)
            its.append(item(r["file"], label))
        n = len(its)
        cols = 3 if n <= 6 else 4 if n <= 12 else 5 if n <= 20 else 6
        rel = f"boards/{b.get('slug') or slugify(b['title'])}.jpg"
        wh = make_sheet(its, b["title"], os.path.join(dest, rel), cols, tile=460,
                        subtitle=b["question"], date=date)
        record(rel, wh, "board", b["title"], [i["file"] for i in its])

    # groups
    groups = {}
    for f in files:
        groups.setdefault(f.split("/", 1)[0], []).append(f)
    for g, fl in sorted(groups.items()):
        if len(fl) < 2:
            continue
        its = [item(f) for f in fl]
        n = len(its)
        cols = n if n <= 4 else 4 if n <= 8 else 5
        rel = f"groups/{g}.jpg"
        wh = make_sheet(its, g, os.path.join(dest, rel), cols, tile=400, date=date)
        record(rel, wh, "group", g, fl)

    # one-page overview of all 305 (18 columns) and readable index pages
    its = [item(f, short=True) for f in files]
    wh = make_sheet(its, "All packaging references", os.path.join(dest, "all-index.jpg"), 20,
                    tile=110, date=date, caption_lines=1, cap_size=11)
    record("all-index.jpg", wh, "index", "All packaging references", files)
    per = 12 * 10
    pages = [files[i:i + per] for i in range(0, len(files), per)]
    for p, fl in enumerate(pages, 1):
        its = [item(f, short=True) for f in fl]
        rel = f"all-index-{p:02d}.jpg"
        title = f"All packaging references · page {p} of {len(pages)}"
        wh = make_sheet(its, title, os.path.join(dest, rel), 12, tile=180, date=date,
                        caption_lines=2, cap_size=13)
        record(rel, wh, "index", title, fl)

    for s in manifest["sheets"]:
        assert s["width"] <= MAX_W, s
        if s["kind"] == "index":
            assert s["height"] <= MAX_W, s

    with open(os.path.join(dest, "manifest.json"), "w", encoding="utf-8") as fh:
        json.dump(manifest, fh, indent=1, ensure_ascii=False)
        fh.write("\n")
    write_html(dest, manifest)


def write_html(dest, m):
    def links(kind):
        out = []
        for s in m["sheets"]:
            if s["kind"] == kind:
                out.append(f'<li><a href="{html.escape(s["path"])}">{html.escape(s["title"])}</a> '
                           f'<span>{len(s["sources"])} · {s["width"]}×{s["height"]}</span></li>')
        return "\n".join(out)

    legend = " ".join(f'<b style="border-color:{c}">{k}</b>' for k, c in m["kind_colours"].items())
    page = f"""<!doctype html>
<html lang="en"><meta charset="utf-8">
<title>BOPIS packaging contact sheets</title>
<style>
body{{font:15px/1.5 Inter,system-ui,sans-serif;max-width:60rem;margin:2rem auto;padding:0 1rem;color:#1c1c1e}}
h2{{margin-top:2rem}} ul{{columns:2;padding-left:1.2rem}} li span{{color:#777;font-size:13px}}
b{{border:3px solid;padding:0 .4rem;margin-right:.3rem;font-weight:500}} code{{font-size:13px}}
</style>
<h1>BOPIS packaging contact sheets</h1>
<p>Private study sheets of Astra's packaging references. Source commit <code>{m["source_commit"]}</code>,
generated {m["generated"]} with <code>{m["tool"]}</code>. Board membership from {html.escape(m["board_membership"])}.
Details in <a href="manifest.json">manifest.json</a>.</p>
<p>Border by inferred kind: {legend}. Checkerboard means the source has transparency. Gray is letterbox.</p>
<h2>Overview</h2>
<ul>
{links("index")}
</ul>
<h2>Boards</h2>
<ul>
{links("board")}
</ul>
<h2>Groups with two or more images</h2>
<ul>
{links("group")}
</ul>
</html>
"""
    with open(os.path.join(dest, "index.html"), "w", encoding="utf-8") as fh:
        fh.write(page)


def parse_item(arg):
    parts = arg.split("::")
    path = parts[0]
    label = parts[1] if len(parts) > 1 and parts[1] else None
    kind = parts[2] if len(parts) > 2 and parts[2] else None
    if label is None:
        try:
            w, h = Image.open(path).size
            label = f"{os.path.basename(path)}\\n{w}×{h}"
        except Exception:
            label = os.path.basename(path)
    return {"path": path, "lines": label.split("\\n"), "kind": kind}


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--title")
    ap.add_argument("--subtitle", default="")
    ap.add_argument("--out")
    ap.add_argument("--cols", type=int, default=4)
    ap.add_argument("--tile", type=int, default=420)
    ap.add_argument("--commit", default=SOURCE_COMMIT)
    ap.add_argument("--date", default=_dt.date.today().isoformat())
    ap.add_argument("--build-all", action="store_true")
    ap.add_argument("--refs", default=DEFAULT_REFS)
    ap.add_argument("--dest", default=os.path.join(VP, "contact-sheets"))
    ap.add_argument("items", nargs="*")
    a = ap.parse_args(argv)
    if a.build_all:
        build_all(a.refs, a.dest, a.date)
        return
    if not (a.title and a.out and a.items):
        ap.error("--title, --out and at least one item are required")
    wh = make_sheet([parse_item(x) for x in a.items], a.title, a.out, a.cols, tile=a.tile,
                    subtitle=a.subtitle, commit=a.commit, date=a.date)
    print(f"{a.out} {wh[0]}×{wh[1]}")


if __name__ == "__main__":
    main()
