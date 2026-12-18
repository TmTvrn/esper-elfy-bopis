#!/usr/bin/env python3
"""Build the vendor-production reference catalog from Astra's packaging references.

Usage (from the repository root or anywhere inside it):
    vp/bin/python tools/build_catalog.py [--repo PATH] [--commit SHA]

Reads, never writes, these inputs:
    studies/astra/packaging/references/{sources.tsv,aliases.tsv,README.md,boards.html,index.html}
    studies/astra/packaging/references/<group>/<file>   (actual image bytes, via Pillow)
    studies/astra/packaging/prompts/**.txt              (existence check only)
    docs/bopis-brand-direction.md, bopis-brand-notes.md,
    docs/bopis-idea-checklist.md, bopis-floor-plan-revisions.md

Writes into studies/claude/vendor-production/catalog/:
    catalog.tsv, catalog.json   one row per reference image (305 expected)
    boards.tsv                  one row per department board (32 expected)
    brands.tsv                  one row per proposed vendor brand + product
    anomalies.tsv               every mismatch or missing link found

Deterministic: same inputs give byte-identical outputs (no timestamps).
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
from collections import OrderedDict, defaultdict
from pathlib import Path

from PIL import Image

Image.MAX_IMAGE_PIXELS = None

REF_COMMIT = "e24008f48592410534aa931adbf31e823b6afdbe"
LAB = Path("art-source/shelf-atlas/display-lab")
PKG = LAB / "studies/astra/packaging"
REFS = PKG / "references"
PROMPTS = PKG / "prompts"
OUT = LAB / "studies/claude/vendor-production/catalog"
DOCS = {
    "direction": Path("docs/bopis-brand-direction.md"),
    "notes": Path("docs/bopis-brand-notes.md"),
    "checklist": Path("docs/bopis-idea-checklist.md"),
    "floor": Path("docs/bopis-floor-plan-revisions.md"),
}

# Kind rules, by the first part of the file stem after "<group>-".
PACK_STEMS = {"pack", "can", "jar", "drop", "wrapper", "pouch", "flakes", "spread", "line",
              "flight", "nectar", "ribbed", "smooth", "open", "paper", "neon", "hangtag",
              "collection", "sun"}
MODEL_STEMS = {"baton", "duet", "lens", "spindle", "tempo", "trio", "cuff", "flower", "mobile",
               "pin", "rings", "drum", "fan", "case", "mouth"}
MOCKUP_STEMS = {"sign", "stall", "poster", "pour"}

KEEP_RE = re.compile(r"\b(keep|keeps|kept|preserve|retain|exception|steven (likes|wants|sees|saw|suggested|paired|asked|singled)|use steven)", re.I)
REJECT_RE = re.compile(r"\b(reject\w*|skip|replace|drop|omit|avoid|remove|discard|leave out|dislike\w*|rather than|instead of|not the|no )", re.I)
NAME_SUFFIXES = [" Custom Landscaping", " Landscaping", " Junk Removal", " Automotive", " Garage Door",
                 " Ice Cream", " Moving", " Lawn Care", " Lawn and Garden", " Trailer Rentals and Lawn",
                 " Studio", " Provisions", " Outdoors", " Commercial Cleaning", " Spice Company",
                 " Remodeling", " Gardens", " Sprinkler", " reference", " study", " · materials",
                 " Learning Goods", " Auto Transport", " Bike Works", " Electric", " Camp Goods", " JC",
                 " Runes", " Tile", " Floor"]


def norm(s):
    return s.replace("\u2019", "'").replace("\u2018", "'")


def sentences(text):
    text = re.sub(r"\[([^\]]+)\]\([^)]*\)", r"\1", text)  # strip markdown links
    text = text.replace("**", "")
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9“\"*])", text.strip())
    return [p.strip() for p in parts if p.strip()]


def aliases(name):
    out = {name}
    base = name
    if base.startswith("The "):
        out.add(base[4:])
    for suf in NAME_SUFFIXES:
        if base.endswith(suf):
            out.add(base[: -len(suf)])
            if base.startswith("The "):
                out.add(base[4 : -len(suf)])
    return {a for a in out if len(a) >= 3}


def mentions(alias_set, text):
    t = norm(text)
    for a in alias_set:
        if re.search(r"(?<![\w])" + re.escape(norm(a)) + r"(?![\w])", t):
            return True
    return False


def md_table_rows(lines):
    for ln in lines:
        if ln.startswith("| ") and not ln.startswith("| ---"):
            cells = [c.strip() for c in ln.strip().strip("|").split(" | ")]
            yield cells


def link(cell):
    m = re.search(r"\[([^\]]+)\]\(([^)]+)\)", cell)
    return (m.group(1), m.group(2)) if m else (cell, "")


def js_array(html, name):
    m = re.search(r"const " + name + r" = (\[.*?\]);\n", html, re.S)
    return json.loads(m.group(1))


def kind_of(group, stem):
    if group == "steven-casteel":
        return "material"
    head = stem.split("-")[0]
    if head == "logo":
        return "logo"
    if head == "scene":
        return "scene"
    if head in PACK_STEMS:
        return "pack"
    if head in MODEL_STEMS:
        return "model"
    if head in MOCKUP_STEMS:
        return "mockup"
    return "unknown"


def write_tsv(path, cols, rows):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write("\t".join(cols) + "\n")
        for r in rows:
            f.write("\t".join(str(r.get(c, "")).replace("\t", " ").replace("\n", " ") for c in cols) + "\n")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repo", default=None)
    ap.add_argument("--commit", default=REF_COMMIT)
    a = ap.parse_args()
    repo = Path(a.repo) if a.repo else Path(subprocess.check_output(
        ["git", "rev-parse", "--show-toplevel"], text=True, cwd=Path(__file__).parent).strip())
    R = lambda p: repo / p
    anomalies = []

    def flag(kind, subject, detail):
        anomalies.append({"kind": kind, "subject": subject, "detail": detail})

    # ---------- sources and aliases
    def read_tsv(p):
        lines = R(p).read_text(encoding="utf-8").splitlines()
        cols = lines[0].split("\t")
        return [dict(zip(cols, l.split("\t"))) for l in lines[1:] if l.strip()]

    sources = OrderedDict((r["file"], r) for r in read_tsv(REFS / "sources.tsv"))
    alias_rows = read_tsv(REFS / "aliases.tsv")
    alias_map = defaultdict(list)
    for r in alias_rows:
        alias_map[r["file"]].append(r["source"])
        if r["file"] not in sources:
            flag("alias_without_source", r["file"], "aliases.tsv names a file absent from sources.tsv")
        elif r["sha256"] != sources[r["file"]]["sha256"]:
            flag("alias_sha_mismatch", r["file"], "aliases.tsv sha differs from sources.tsv")

    disk = sorted(str(p.relative_to(R(REFS))) for p in R(REFS).glob("*/*")
                  if p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".gif"))
    for f in disk:
        if f not in sources:
            flag("on_disk_not_in_sources", f, "image file not listed in sources.tsv")
    for f in sources:
        if not R(REFS / f).exists():
            flag("source_missing_on_disk", f, "sources.tsv row has no file on disk")

    # ---------- boards: README (titles, tables) + boards.html (slugs, structured items)
    readme = R(REFS / "README.md").read_text(encoding="utf-8").splitlines()
    readme_boards, cur = [], None
    for ln in readme:
        if ln.startswith("## "):
            cur = {"title": ln[3:].strip(), "scene": "", "question": "", "rows": []}
            readme_boards.append(cur)
        elif cur is not None and ln.startswith("**") and ln.endswith("**"):
            cur["question"] = ln.strip("*").strip()
        elif cur is not None and ln.startswith("| ["):
            cur["rows"].append([c.strip() for c in ln.strip().strip("|").split(" | ")])
        elif cur is not None and ln.strip() and not ln.startswith("|") and not cur["scene"]:
            cur["scene"] = ln.strip()
    boards_html = js_array(R(REFS / "boards.html").read_text(encoding="utf-8"), "boards")
    brands_idx = js_array(R(REFS / "index.html").read_text(encoding="utf-8"), "brands")
    if len(readme_boards) != len(boards_html):
        flag("board_count_mismatch", "README.md/boards.html", f"{len(readme_boards)} vs {len(boards_html)}")

    group_info = {b["id"]: b for b in brands_idx}
    uses = defaultdict(list)  # file -> list of board uses
    board_rows = []
    for i, (rb, hb) in enumerate(zip(readme_boards, boards_html)):
        if norm(rb["title"]) != norm(hb["title"]):
            flag("board_title_mismatch", hb["id"], f"README '{rb['title']}' vs boards.html '{hb['title']}'")
        if len(rb["rows"]) != len(hb["items"]):
            flag("board_item_count_mismatch", hb["id"], f"README {len(rb['rows'])} vs boards.html {len(hb['items'])}")
        board_files, board_groups, board_brands = [], [], []
        for j, row in enumerate(rb["rows"]):
            label, fpath = link(row[0])
            use_text, ppath = link(row[1])
            look = row[2] if len(row) > 2 else ""
            item = hb["items"][j] if j < len(hb["items"]) else {}
            hfile = f"{item.get('id')}/{item.get('id')}-{item.get('key')}" if item else ""
            if hfile and hfile != fpath:
                flag("board_item_file_mismatch", hb["id"], f"README {fpath} vs boards.html {hfile}")
            if item and norm(item.get("hook", "")) != norm(look):
                flag("board_item_text_mismatch", f"{hb['id']}:{fpath}", "README 'What to look for' differs from boards.html hook")
            if item and item.get("draft") and ("../prompts/" + item["draft"]) != ppath:
                flag("board_item_prompt_mismatch", f"{hb['id']}:{fpath}", f"README {ppath} vs boards.html {item['draft']}")
            prompt_rel = str(PROMPTS / ppath.replace("../prompts/", "")) if ppath else ""
            if prompt_rel and not R(prompt_rel).exists():
                flag("prompt_missing", prompt_rel, f"linked from board {hb['id']} for {fpath}")
            if not R(REFS / fpath).exists():
                flag("board_ref_missing_file", fpath, f"board {hb['id']} references a file not on disk")
            if fpath not in sources:
                flag("board_ref_not_in_sources", fpath, f"board {hb['id']}")
            if " · " in use_text:
                pb, pp = use_text.split(" · ", 1)
            else:
                pb, pp = use_text, (item.get("finish", "") if item else "")
            u = {"board": rb["title"], "board_slug": hb["id"], "source_label": label,
                 "proposed_brand": pb.strip(), "proposed_product": pp.strip(),
                 "prompt_path": prompt_rel, "look_for": look,
                 "finish_target": item.get("target", "") if item else ""}
            uses[fpath].append(u)
            board_files.append(fpath)
            g = fpath.split("/")[0]
            if g not in board_groups:
                board_groups.append(g)
            if u["proposed_brand"] not in board_brands:
                board_brands.append(u["proposed_brand"])
        board_rows.append({"order": i + 1, "board_slug": hb["id"], "title": rb["title"],
                           "scene": rb["scene"], "question": rb["question"],
                           "files": board_files, "groups": board_groups, "brands": board_brands})

    # ---------- docs
    notes_lines = R(DOCS["notes"]).read_text(encoding="utf-8").splitlines()
    notes = {}
    for cells in md_table_rows(notes_lines):
        if len(cells) < 4 or cells[0] == "Brand":
            continue
        name, href = link(cells[0])
        m = re.search(r"references/([^/)]+)/?$", href)
        if not m:
            continue
        g = m.group(1)
        notes[g] = {"name": name, "area": cells[1], "direction": cells[2],
                    "study": cells[3], "drafts": cells[4] if len(cells) > 4 else ""}
    for g in group_info:
        if g not in notes:
            flag("group_missing_in_brand_notes", g, "no row in docs/bopis-brand-notes.md")
    for g in notes:
        if g not in group_info:
            flag("brand_notes_unknown_group", g, "brand-notes row links to a group absent from index.html")

    direction_text = R(DOCS["direction"]).read_text(encoding="utf-8")
    areas = []
    in_tab = False
    for ln in direction_text.splitlines():
        if ln.startswith("## Where the ideas belong"):
            in_tab = True
            continue
        if in_tab and ln.startswith("## "):
            break
        if in_tab and ln.startswith("| ") and not ln.startswith("| ---") and not ln.startswith("| Area"):
            c = [x.strip() for x in ln.strip().strip("|").split(" | ")]
            areas.append({"area": c[0], "text": c[1]})
    doc_sents = []
    for key in ("direction", "floor", "checklist"):
        txt = R(DOCS[key]).read_text(encoding="utf-8")
        for para in txt.split("\n"):
            if para.startswith("|") and "---" in para:
                continue
            for s in sentences(para.replace(" | ", ". ").strip("| ")):
                doc_sents.append((key, s))

    group_aliases = {g: aliases(b["name"]) | ({notes[g]["name"]} if g in notes else set())
                     for g, b in group_info.items()}

    # ---------- per-file catalog
    rows = []
    for f in disk + [s for s in sources if s not in disk]:
        p = R(REFS / f)
        group, fname = f.split("/", 1)
        stem, ext = fname.rsplit(".", 1)
        sub = stem[len(group) + 1:] if stem.startswith(group + "-") else stem
        src = sources.get(f, {})
        row = OrderedDict()
        row["id"] = f"{group}/{stem}"
        row["group"] = group
        row["file"] = f
        row["ext"] = ext.lower()
        if p.exists():
            data = p.read_bytes()
            sha = hashlib.sha256(data).hexdigest()
            with Image.open(p) as im:
                w, h, fmt, mode = im.width, im.height, im.format, im.mode
                has_alpha = mode in ("RGBA", "LA", "PA") or (mode == "P" and "transparency" in im.info)
                alpha_used = False
                if has_alpha:
                    al = im.convert("RGBA").getchannel("A")
                    alpha_used = al.getextrema()[0] < 255
            row.update(width=w, height=h, bytes=len(data), sha256=sha, true_format=fmt.lower(), mode=mode,
                       has_alpha="yes" if has_alpha else "no", alpha_used="yes" if alpha_used else "no")
        else:
            row.update(width="", height="", bytes="", sha256="", true_format="missing", mode="",
                       has_alpha="", alpha_used="")
        row["ext_matches_format"] = "yes" if row["true_format"] in ({"jpg": "jpeg", "jpeg": "jpeg"}.get(row["ext"], row["ext"]),) else "no"
        if row["ext_matches_format"] == "no":
            flag("extension_format_mismatch", f, f".{row['ext']} holds {row['true_format']} data")
        row["sources_sha256"] = src.get("sha256", "")
        row["sha256_ok"] = "yes" if src and src.get("sha256") == row["sha256"] else "no"
        if src and row["sha256"] and src["sha256"] != row["sha256"]:
            flag("sha256_mismatch", f, f"sources.tsv {src['sha256']} vs bytes {row['sha256']}")
        if src and row["width"] != "":
            px = f"{row['width']}×{row['height']}"
            if src.get("pixels") != px:
                flag("pixels_mismatch", f, f"sources.tsv {src.get('pixels')} vs bytes {px}")
            if src.get("bytes") != str(row["bytes"]):
                flag("bytes_mismatch", f, f"sources.tsv {src.get('bytes')} vs disk {row['bytes']}")
        row["original_source_path"] = src.get("source", "")
        oext = row["original_source_path"].rsplit(".", 1)[-1].lower() if "." in row["original_source_path"] else ""
        row["original_ext"] = oext
        row["original_ext_differs"] = "yes" if oext and {"jpeg": "jpg"}.get(oext, oext) != row["ext"] else "no"
        row["alias_source_paths"] = " || ".join(alias_map.get(f, []))
        row["selection"] = src.get("selection", "")
        gi = group_info.get(group, {})
        row["source_brand"] = gi.get("name", "")
        u = uses.get(f, [])
        row["board_refs"] = len(u)
        if u:
            row["board"] = "; ".join(OrderedDict.fromkeys(x["board"] for x in u))
            row["board_slug"] = "; ".join(OrderedDict.fromkeys(x["board_slug"] for x in u))
            row["board_basis"] = "item"
        else:
            slug = gi.get("board", "")
            row["board_slug"] = slug
            row["board"] = next((b["title"] for b in board_rows if b["board_slug"] == slug), "")
            row["board_basis"] = "group" if slug else ""
        row["proposed_brand"] = " || ".join(x["proposed_brand"] for x in u)
        row["proposed_product"] = " || ".join(x["proposed_product"] for x in u)
        row["prompt_path"] = " || ".join(OrderedDict.fromkeys(x["prompt_path"] for x in u if x["prompt_path"]))
        row["look_for"] = " || ".join(x["look_for"] for x in u)
        row["finish_target"] = " || ".join(x["finish_target"] for x in u if x["finish_target"])
        row["group_prompt_paths"] = " || ".join(str(PROMPTS / d) for d in gi.get("drafts", []) or [])
        row["notes_area"] = notes.get(group, {}).get("area", "")
        row["kind"] = kind_of(group, sub)
        if row["kind"] == "unknown":
            flag("kind_unknown", f, f"stem '{sub}' has no kind rule")
        row["reference_commit"] = a.commit
        rows.append(row)
        if gi and not any(x[0] == sub for x in gi.get("files", [])):
            flag("file_not_in_index_html", f, "index.html brand entry does not list this stem")

    referenced = {f for f in uses}
    unreferenced = [r["file"] for r in rows if r["file"] not in referenced]

    # draft prompts that no board links and no group lists
    all_prompts = sorted(str(p.relative_to(repo)) for p in R(PROMPTS).rglob("*.txt"))
    linked_prompts = {x["prompt_path"] for us in uses.values() for x in us} | \
                     {str(PROMPTS / d) for b in brands_idx for d in (b.get("drafts") or [])}
    unlinked_prompts = [p for p in all_prompts if p not in linked_prompts]
    for b in brands_idx:
        for d in b.get("drafts") or []:
            if not R(PROMPTS / d).exists():
                flag("prompt_missing", str(PROMPTS / d), f"listed in index.html for group {b['id']}")

    cols = list(rows[0].keys())
    write_tsv(R(OUT / "catalog.tsv"), cols, rows)

    # ---------- boards.tsv
    for b in board_rows:
        names = set()
        for g in b["groups"]:
            names |= group_aliases.get(g, set())
        names |= {x for x in b["brands"] if len(x) >= 3}
        b["direction_areas"] = "; ".join(ar["area"] for ar in areas if mentions(names, ar["text"]))
        b["notes_areas"] = "; ".join(OrderedDict.fromkeys(notes[g]["area"] for g in b["groups"] if g in notes))
        b["source_count"] = len(b["files"])
        b["unique_files"] = len(set(b["files"]))
        b["group_count"] = len(b["groups"])
        b["groups_on_board_by_index"] = "; ".join(g for g, gi in group_info.items() if gi["board"] == b["board_slug"])
    bcols = ["order", "board_slug", "title", "question", "scene", "source_count", "unique_files", "group_count",
             "groups", "brands", "direction_areas", "notes_areas", "groups_on_board_by_index"]
    write_tsv(R(OUT / "boards.tsv"), bcols,
              [dict(b, groups="; ".join(b["groups"]), brands="; ".join(b["brands"])) for b in board_rows])

    # ---------- brands.tsv
    bp = OrderedDict()
    for b in board_rows:
        for f in b["files"]:
            for x in uses[f]:
                if x["board_slug"] != b["board_slug"]:
                    continue
                key = (x["proposed_brand"], x["proposed_product"])
                e = bp.setdefault(key, {"proposed_brand": key[0], "proposed_product": key[1],
                                        "boards": [], "board_slugs": [], "reference_ids": [],
                                        "source_groups": [], "source_labels": [], "prompt_paths": [],
                                        "key_visual_cue": [], "finish_target": []})
                for k, v in (("boards", x["board"]), ("board_slugs", x["board_slug"]),
                             ("reference_ids", f.rsplit(".", 1)[0]), ("source_groups", f.split("/")[0]),
                             ("source_labels", x["source_label"]), ("prompt_paths", x["prompt_path"]),
                             ("key_visual_cue", x["look_for"]), ("finish_target", x["finish_target"])):
                    if v and v not in e[k]:
                        e[k].append(v)
    brows = []
    for e in bp.values():
        keep, reject, ment, areas_n = [], [], [], []
        names = set(aliases(e["proposed_brand"]))
        for g in e["source_groups"]:
            if g == "steven-casteel":
                continue  # the material source; notes for the destination come via finish_target
            names |= group_aliases.get(g, set())
            n = notes.get(g)
            if n:
                areas_n.append(n["area"])
                for s in sentences(n["direction"]) + sentences(n["study"]):
                    if KEEP_RE.search(s):
                        keep.append(f"[notes:{g}] {s}")
                    if REJECT_RE.search(s):
                        reject.append(f"[notes:{g}] {s}")
        for t in e["finish_target"]:
            n = notes.get(t)
            if n:
                areas_n.append(n["area"])
            names |= group_aliases.get(t, set())
        for key, s in doc_sents:
            if mentions(names, s):
                ment.append(f"[{key}] {s}")
                if KEEP_RE.search(s):
                    keep.append(f"[{key}] {s}")
                if REJECT_RE.search(s):
                    reject.append(f"[{key}] {s}")
        dedup = lambda L: list(OrderedDict.fromkeys(L))
        brows.append({
            "proposed_brand": e["proposed_brand"], "proposed_product": e["proposed_product"],
            "board": "; ".join(e["boards"]), "board_slug": "; ".join(e["board_slugs"]),
            "reference_ids": "; ".join(e["reference_ids"]), "source_groups": "; ".join(e["source_groups"]),
            "source_labels": "; ".join(e["source_labels"]), "finish_target": "; ".join(e["finish_target"]),
            "prompt_path": "; ".join(e["prompt_paths"]), "notes_area": "; ".join(dedup(areas_n)),
            "key_visual_cue": " || ".join(e["key_visual_cue"]),
            "steven_keep": " || ".join(dedup(keep)), "steven_reject_or_replace": " || ".join(dedup(reject)),
            "doc_mentions": " || ".join(dedup(ment)),
        })
    brcols = ["proposed_brand", "proposed_product", "board", "board_slug", "reference_ids", "source_groups",
              "source_labels", "finish_target", "prompt_path", "notes_area", "key_visual_cue", "steven_keep",
              "steven_reject_or_replace", "doc_mentions"]
    write_tsv(R(OUT / "brands.tsv"), brcols, brows)

    write_tsv(R(OUT / "anomalies.tsv"), ["kind", "subject", "detail"], anomalies)

    def count(key):
        c = defaultdict(int)
        for r in rows:
            c[r[key]] += 1
        return dict(sorted(c.items()))

    summary = OrderedDict(
        reference_commit=a.commit,
        references_path=str(REFS),
        images_on_disk=len(disk), sources_rows=len(sources), alias_rows=len(alias_rows),
        groups=len({r["group"] for r in rows}), boards=len(board_rows),
        board_items=sum(len(b["files"]) for b in board_rows),
        files_on_boards=len(referenced), files_not_on_boards=len(unreferenced),
        proposed_brand_products=len(brows),
        prompts_total=len(all_prompts), prompts_unlinked=len(unlinked_prompts),
        kind=count("kind"), true_format=count("true_format"), has_alpha=count("has_alpha"),
        alpha_used=count("alpha_used"), sha256_ok=count("sha256_ok"),
        original_ext_differs=count("original_ext_differs"), board_basis=count("board_basis"),
        anomaly_counts={k: sum(1 for x in anomalies if x["kind"] == k) for k in sorted({x["kind"] for x in anomalies})},
    )
    doc = OrderedDict(summary=summary, columns=cols, images=rows,
                      unreferenced_images=unreferenced,
                      board_refs_missing_file=[x["subject"] for x in anomalies if x["kind"] == "board_ref_missing_file"],
                      unlinked_prompts=unlinked_prompts, anomalies=anomalies)
    with open(R(OUT / "catalog.json"), "w", encoding="utf-8", newline="\n") as fjs:
        json.dump(doc, fjs, ensure_ascii=False, indent=1)
        fjs.write("\n")
    json.dump(summary, sys.stdout, ensure_ascii=False, indent=1)
    print()


if __name__ == "__main__":
    main()
