#!/usr/bin/env python3
"""Proposed physical sizes (game mm) for every extracted pack face.

usage:
  face_specs.py [--root VP_ROOT] [--queue queue.json] [--min-score 0.6]

Reads every derivatives/faces/<job>/face.png + face.json (and face-N.png/json),
matches the job to derivatives/shelf/plan.tsv, works out which side of the
package box each image is, scales the image into that side keeping its aspect,
and writes derivatives/faces/face-specs.tsv and face-specs.md. Re-runnable:
new job folders are picked up on every run. Nothing else is touched.

Matching: plan rows on the queue board (board_slug) are scored against the
queue title, the job id slug and the reference filename stem in each queue
card ("board/<ref>.png/<job>"), using difflib ratios on normalised text
against plan product_line and source. Score >= --min-score -> matched; else
the board's typical (median) package is proposed and the row is `proposed`.

Face role (from face.json face/method/notes): front (W x H, default),
back (W x H), top (W x D: lid print, cap top, drawer lid), side (D x H),
wrap (cylinder unwrap: arc length from tmax_deg, else half circumference),
detail (logo, plate, header, tag, sticker...: contained inside the front),
or an explicit "NN x NN mm" in the method. The image is contain-fitted to
the target rectangle; aspect_flag marks > 10% aspect difference.
Texel target 0.6 px/mm (derivatives/game/CONVENTIONS.md, >= 600 px/m).
"""
import argparse, csv, difflib, glob, json, math, os, re, statistics
from collections import defaultdict
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DEF_ROOT = os.path.dirname(HERE)
DEF_QUEUE = os.environ.get("VP_QUEUE", os.path.join(DEF_ROOT, *[".."] * 6, "coordination/vendor/queue/queue.json"))  # --queue overrides
TEXEL_MIN = 0.6

FAMILY = {
    "N1": "Crystal and horror collectibles (N1)",
    "N2": "Ooze, slime and water (N2)",
}
FAMILY_ORDER = ["N1", "N2"]

SPLIT_GRINS_NOTE = (
    "Split Grins cradle (Cabinet 13): use coordination/local-astra.md sizes, game mm. "
    "Each carton 658.67 W on a 677.67 pitch; upper row 735 H, lower row 667 H; cap 610 D; "
    "only 20 mm clear above the carton. Keep the hanger inside the outline and leave room "
    "for the seal flange, folded edges and base. Subject to Astra's fit review "
    "(studies/astra-kit/fit.html)."
)

STOP = {"logo", "scene", "png", "jpg", "the", "and", "pack", "of", "a", "kit", "set"}


def norm(s):
    s = (s or "").lower().replace("’", "").replace("'", "")
    s = re.sub(r"[^a-z0-9]+", " ", s)
    return " ".join(w for w in s.split() if w not in STOP)


def ratio(a, b):
    a, b = norm(a), norm(b)
    if not a or not b:
        return 0.0
    r = difflib.SequenceMatcher(None, a, b).ratio()
    ta, tb = set(a.split()), set(b.split())
    tok = len(ta & tb) / max(1, min(len(ta), len(tb)))
    return max(r, 0.95 * tok if tok >= 1 else 0.8 * tok)


def parse_mm(s):
    m = re.match(r"^\s*(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)x(\d+(?:\.\d+)?)", s or "")
    return tuple(float(x) for x in m.groups()) if m else None


def fmt(v):
    return ("%.2f" % v).rstrip("0").rstrip(".")


def load_plan(root):
    rows = []
    with open(os.path.join(root, "derivatives/shelf/plan.tsv"), newline="") as f:
        for r in csv.DictReader(f, delimiter="\t"):
            r["_mm"] = parse_mm(r.get("package_mm_WxHxD", ""))
            rows.append(r)
    return rows


def board_typical(plan, board):
    rows = [r for r in plan if r["board_slug"] == board and r["_mm"]]
    if not rows:
        rows = [r for r in plan if r["_mm"]]
    fmts = defaultdict(int)
    for r in rows:
        fmts[r["package_format"]] += 1
    top = max(fmts, key=fmts.get)
    sel = [r["_mm"] for r in rows if r["package_format"] == top]
    mm = tuple(round(statistics.median(x[i] for x in sel)) for i in range(3))
    return top, mm, len(rows)


def match(task, title, job, plan, min_score):
    board = task.get("board", "")
    keys = [title, task.get("title", ""), job.split("/")[-1].replace("-", " ")]
    for c in task.get("cards", []):
        parts = c.split("/")
        if len(parts) >= 2:
            keys.append(os.path.splitext(parts[1])[0].replace("-", " "))
    keys = [k for k in keys if k]

    def score(r):
        best = 0.0
        for k in keys:
            for field in (r["product_line"], r["source"], r["source"] + " " + r["product_line"]):
                best = max(best, ratio(k, field))
        return best

    same = [r for r in plan if r["board_slug"] == board]
    cands = [(score(r), r) for r in same]
    best = max(cands, key=lambda x: x[0]) if cands else (0.0, None)
    if best[0] < min_score:
        other = [(score(r) * 0.9, r) for r in plan if r["board_slug"] != board]
        if other:
            o = max(other, key=lambda x: x[0])
            if o[0] > best[0]:
                best = o
    return best


DETAIL = re.compile(
    r"\b(logo|wordmark|emblem|name ?plate|plate|plaque|hang tag|tag|header|rail|patch|"
    r"sticker|badge|catalog|product art|photo panel|trading card|card cradle front|mark|lid band|band)\b")


def role_of(d, n):
    # face label + method only: free-text notes mention neighbouring panels ("around back panel").
    text = " ".join(str(d.get(k, "")) for k in ("face", "method")).lower()
    m = re.search(r"(\d+(?:\.\d+)?)\s*x\s*(\d+(?:\.\d+)?)\s*mm", text)
    if m:
        return "explicit", (float(m.group(1)), float(m.group(2)))
    if re.search(r"lid print|cap top|drawer-box lid|box lid", text):
        return "top", None
    if re.search(r"side flap|side panel|side face", text):
        return "side", None
    if re.search(r"back panel|back face", text):
        return "back", None
    if re.search(r"unwrap|wrap label", text):
        return "wrap", None
    if n > 1 and DETAIL.search(text):
        return "detail", None
    if n == 1 and re.search(r"^emblem|wordmark|\blogo$|emblem panel", str(d.get("face", "")).lower()):
        return "detail", None
    return "front", None


def contain(aspect, W, H):
    """Fit an image of aspect (w/h) inside W x H mm."""
    if W / H > aspect:
        return H * aspect, H
    return W, W / aspect


def face_mm(role, explicit, aspect, pkg, fmt_, d):
    W, H, D = pkg
    if role == "explicit":
        return explicit, explicit[0] / explicit[1], "explicit size in face.json"
    if role == "top":
        tgt = (W, D)
    elif role == "side":
        tgt = (D, H)
    elif role == "wrap":
        tmax = (d.get("cylinder") or {}).get("tmax_deg") or 90
        arc = W * math.radians(tmax)  # R * 2 * tmax
        w, h = arc, arc / aspect
        if h > H:
            w, h = H * aspect, H
        return (w, h), arc / H, "wrap arc +/-%g deg on %s dia" % (tmax, fmt(W))
    else:
        tgt = (W, H)
    w, h = contain(aspect, *tgt)
    return (w, h), tgt[0] / tgt[1], "%s %sx%s" % (role, fmt(tgt[0]), fmt(tgt[1]))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", default=DEF_ROOT)
    ap.add_argument("--queue", default=DEF_QUEUE)
    ap.add_argument("--min-score", type=float, default=0.6)
    a = ap.parse_args()

    plan = load_plan(a.root)
    tasks = {t["id"]: t for t in json.load(open(a.queue))["tasks"]}
    faces_dir = os.path.join(a.root, "derivatives/faces")

    out = []
    for jd in sorted(glob.glob(os.path.join(faces_dir, "*/"))):
        folder = os.path.basename(jd.rstrip("/"))
        if folder.startswith(("_", ".")):
            continue
        if not (os.path.exists(os.path.join(jd, "face.png")) and os.path.exists(os.path.join(jd, "face.json"))):
            continue
        job = folder.replace("__", "/")
        task = tasks.get(job, {})
        fj = json.load(open(os.path.join(jd, "face.json")))
        title = task.get("title") or fj.get("title", "")
        score, prow = match(task, title, job, plan, a.min_score) if task or title else (0.0, None)
        board = task.get("board") or (fj.get("placement") or {}).get("board", "")

        if prow is not None and score >= a.min_score and prow["_mm"]:
            status, pkg_fmt, pkg = "matched", prow["package_format"], prow["_mm"]
            basis = "plan: %s / %s" % (prow["source"], prow["product_line"])
        elif prow is not None and score >= a.min_score:
            # matched a plan row with no package size (loose display): propose from board.
            pkg_fmt, pkg, n = board_typical(plan, board)
            status = "proposed"
            basis = "plan row %s / %s has no package size (%s); board typical %s of %d" % (
                prow["source"], prow["product_line"], prow["package_format"], pkg_fmt, n)
        else:
            pkg_fmt, pkg, n = board_typical(plan, board)
            status = "proposed"
            basis = "no plan match; board '%s' typical %s (median of %d)" % (board, pkg_fmt, n)

        files = sorted(glob.glob(os.path.join(jd, "face*.png")),
                       key=lambda p: (0 if os.path.basename(p) == "face.png" else
                                      int(re.sub(r"\D", "", os.path.basename(p)) or 0)))
        for fp in files:
            name = os.path.basename(fp)
            jp = fp[:-4] + ".json"
            d = json.load(open(jp)) if os.path.exists(jp) else {}
            n = 1 if name == "face.png" else int(re.sub(r"\D", "", name) or 0)
            with Image.open(fp) as im:
                pw, ph = im.size
            aspect = pw / ph
            role, explicit = role_of(d, n)
            (mw, mh), tgt_aspect, tgt_note = face_mm(role, explicit, aspect, pkg, pkg_fmt, d)
            if role in ("detail", "explicit", "wrap"):
                flag = "n/a"
            else:
                diff = abs(aspect / tgt_aspect - 1)
                flag = "ok" if diff <= 0.10 else "MISMATCH %+.0f%%" % (100 * (aspect / tgt_aspect - 1))
            if role == "wrap" and pkg_fmt not in ("can", "jar", "bottle"):
                tgt_note += "; plan format is %s, not a cylinder: check the plan" % pkg_fmt
            dens = pw / mw
            out.append({
                "job_id": job,
                "title": title,
                "board": board,
                "owner": task.get("owner", ""),
                "face_file": name,
                "face_label": str(d.get("face", ""))[:80],
                "px_WxH": "%dx%d" % (pw, ph),
                "aspect": "%.3f" % aspect,
                "face_role": role,
                "package_format": pkg_fmt,
                "package_mm_WxHxD": "x".join(fmt(v) for v in pkg),
                "face_mm_WxH": "%sx%s" % (fmt(round(mw, 1)), fmt(round(mh, 1))),
                "target": tgt_note,
                "aspect_flag": flag,
                "px_per_mm": "%.2f" % dens,
                "texel_ok": "yes" if dens >= TEXEL_MIN else "no",
                "fixture_id": prow["fixture_id"] if (prow is not None and score >= a.min_score) else "",
                "slot_mm": prow["slot_mm"] if (prow is not None and score >= a.min_score) else "",
                "match_score": "%.2f" % score,
                "status": status,
                "basis": basis,
            })

    cols = list(out[0].keys()) if out else []
    tsv = os.path.join(faces_dir, "face-specs.tsv")
    with open(tsv, "w", newline="") as f:
        w = csv.DictWriter(f, fieldnames=cols, delimiter="\t", lineterminator="\n")
        w.writeheader()
        w.writerows(out)
    write_md(os.path.join(faces_dir, "face-specs.md"), out, tasks)
    jobs = {r["job_id"] for r in out}
    m = {r["job_id"] for r in out if r["status"] == "matched"}
    print("rows %d, jobs %d, matched jobs %d, proposed jobs %d" % (len(out), len(jobs), len(m), len(jobs - m)))


def write_md(path, rows, tasks):
    jobs = {r["job_id"] for r in rows}
    matched = {r["job_id"] for r in rows if r["status"] == "matched"}
    low = sum(1 for r in rows if r["texel_ok"] == "no")
    mism = sum(1 for r in rows if r["aspect_flag"].startswith("MISMATCH"))
    L = []
    L.append("# Pack face specs (proposed game millimetres)\n")
    L.append("Generated by `tools/face_specs.py` from `derivatives/faces/*/face*.png` and "
             "`derivatives/shelf/plan.tsv`. Re-run it after new face jobs land; do not edit by hand. "
             "Full columns are in `face-specs.tsv`.\n")
    L.append("**Status.** %d faces across %d jobs: %d jobs matched to a plan row, %d proposed. "
             "%d faces below the 0.6 px/mm texel target, %d with an aspect mismatch above 10%%.\n"
             % (len(rows), len(jobs), len(matched), len(jobs - matched), low, mism))
    L.append("## How to read it\n")
    L.append("- **package_mm_WxHxD** is the box (W across the shelf, H tall, D deep). `matched` rows take it "
             "from the shelf plan; `proposed` rows use the board's most common format at its median size. "
             "Neon can use proposed sizes in the interim; Astra owns the final numbers.")
    L.append("- **face_role**: `front` W x H (default); `back` W x H; `top` W x D (lid print, cap top); "
             "`side` D x H; `wrap` a cylinder unwrap, arc length from the unwrap angle on the tin diameter; "
             "`detail` a logo, plate, header, tag or sticker, shown at its largest size inside the front "
             "(place and scale it freely); `explicit` a size stated in face.json (the 63 x 88 mm card).")
    L.append("- **face_mm_WxH** contain-fits the image in that rectangle, keeping its pixel aspect. "
             "`MISMATCH` means the image aspect is more than 10% off the box face: either the plan size "
             "or the face crop needs a look before modelling.")
    L.append("- **px_per_mm** is face px width / face mm width. Target >= 0.6 (CONVENTIONS.md box faces).")
    L.append("- **match_score** 0-1, fuzzy match of queue title, job slug and reference stem against "
             "plan source and product line.\n")
    L.append("## Split Grins cradle\n")
    L.append(SPLIT_GRINS_NOTE + " Plan rows on Cabinet 13 carry 659x735x610 (upper row); "
             "the lower row is 659x667x610.\n")

    groups = defaultdict(list)
    for r in rows:
        groups[r["owner"] or "?"].append(r)
    order = [o for o in FAMILY_ORDER if o in groups] + sorted(o for o in groups if o not in FAMILY_ORDER)
    hdr = ("| job | face | role | px | package | face mm | px/mm | aspect | fixture | status (score) |\n"
           "|---|---|---|---|---|---|---|---|---|---|")
    for o in order:
        rs = sorted(groups[o], key=lambda r: (r["board"], r["job_id"], int(re.sub(r"\D", "", r["face_file"]) or 1)))
        boards = sorted({r["board"] for r in rs})
        name = FAMILY.get(o, "%s (%s)" % (o, ", ".join(boards)))
        L.append("## %s\n" % name)
        L.append(hdr)
        for r in rs:
            fx = r["fixture_id"] or "-"
            L.append("| %s<br>%s | %s | %s | %s | %s %s | **%s** | %s%s | %s | %s | %s (%s) |" % (
                r["job_id"], r["title"].replace("|", "/"), r["face_file"], r["face_role"], r["px_WxH"],
                r["package_format"], r["package_mm_WxHxD"], r["face_mm_WxH"], r["px_per_mm"],
                "" if r["texel_ok"] == "yes" else " low", r["aspect_flag"], fx, r["status"], r["match_score"]))
        L.append("")
    open(path, "w").write("\n".join(L) + "\n")


if __name__ == "__main__":
    main()
