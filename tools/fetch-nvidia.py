"""Fetch the private BOPIS model library with an authenticated GitHub CLI."""
import hashlib
from pathlib import Path
import subprocess
import tempfile
import zipfile

root = Path(__file__).resolve().parents[1] / "art-source/simready"
target = root / "NVIDIA"
tag = "bopis-nvidia-lean-v1"
digest = "f9aacadbd08f2d8982b755202e5d046a0d5d852c02907ff8ffb65685042363da"

if target.exists():
    raise SystemExit(f"Already present, leaving untouched: {target}")
root.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=root) as work:
    archive = Path(work) / (tag + ".zip")
    subprocess.run(["gh", "release", "download", tag, "--repo", "TmTvrn/esper-elfy-bopis",
                    "--pattern", archive.name, "--dir", work], check=True)
    sha = hashlib.sha256()
    with archive.open("rb") as stream:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            sha.update(block)
    if sha.hexdigest() != digest:
        raise SystemExit("NVIDIA archive checksum mismatch")
    with zipfile.ZipFile(archive) as library:
        library.extractall(work)
    (Path(work) / "NVIDIA").rename(target)
print(f"Installed verified NVIDIA CC BY 4.0 library in {target}")
