"""Package the private shot references unchanged, or inspect a native return."""
import argparse
import hashlib
import io
import re
import zipfile
from pathlib import Path

from PIL import Image

PARK = Path(__file__).resolve().parent
ROOT = PARK.parents[2]
PRODUCTION = ROOT / "art-source/shelf-atlas/display-lab/studies/astra/production"


def measure(data):
    if data.startswith(b"version https://git-lfs"):
        raise ValueError("Git LFS pointer. Hydrate this reference first.")
    with Image.open(io.BytesIO(data)) as pic:
        width, height = pic.size
        kind = pic.format
        pic.verify()
    return width, height, kind, hashlib.sha256(data).hexdigest()


def pack(destination):
    text = (PARK / "neon-shots.md").read_text(encoding="utf-8")
    intro, jobs = text.split("## Setups in order")
    direction = re.search(r"^> (.+)$", intro, re.M)[1]
    sections = jobs.split("## Return to the group")[0].split("### ")[1:]
    files = {}
    ledger = ["attachment\twidth\theight\tformat\tsha256\trepository_path"]

    def include(folder, link):
        src = (PARK / link).resolve()
        if not (src.parent == PARK or src == PARK / "study/terrace.jpg"
                or src.parent in {PRODUCTION / "store", PRODUCTION / "series/retail"}):
            raise ValueError(f"Review reference folder before including {link}")
        name = f"{folder}/{src.name}"
        if name in files:
            raise ValueError(f"Duplicate reference {name}")
        files[name] = src.read_bytes()
        metadata = measure(files[name])
        ledger.append("\t".join(map(str, (name, *metadata, src.relative_to(ROOT)))))
        return src.name

    if len(sections) != 8:
        raise ValueError("Review the eight shots in neon-shots.md")
    include("style", "tidekeeper.png")
    for order, section in enumerate(sections, start=1):
        title, links, prompt = section.strip().split("\n\n")
        number, zone, slug = title.split(" · ")
        if not (number == str(order) and re.fullmatch(zone.lower() + r"-[a-z-]+", slug)):
            raise ValueError(title)
        folder = f"{order:02}-{slug}"
        refs = re.findall(r"\[([^]]+)\]\(([^)]+)\)", links)
        if not 2 <= len(refs) <= 3 or not prompt.startswith("> "):
            raise ValueError(f"Check the shot instructions for {title}")
        captions = [include(folder, path) + " — " + name for name, path in refs]
        files[folder + "/prompt.txt"] = "\n\n".join(
            [direction, "Attached references in order\n" + "\n".join(captions), prompt[2:] + "\n"]
        ).encode()
    files["README.md"] = text.encode()
    files["references.tsv"] = ("\n".join(ledger) + "\n").encode()
    with zipfile.ZipFile(destination, "x", compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in files.items():
            archive.writestr(name, data)
    print(f"{len(sections)} prompts and {len(ledger)-1} unmodified reference files in {destination}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    task = parser.add_mutually_exclusive_group(required=True)
    task.add_argument("--pack", type=Path, metavar="NEW_ZIP")
    task.add_argument("--inspect", nargs="+", type=Path, metavar="IMAGE")
    args = parser.parse_args()
    if args.pack:
        pack(args.pack)
    else:
        print("file\twidth\theight\tformat\tsha256")
        for file in args.inspect:
            print(file, *measure(file.read_bytes()), sep="\t")
