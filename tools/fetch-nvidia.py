"""Fetch the public BOPIS model library without credentials."""
import hashlib
from pathlib import Path
import urllib.request
import tempfile
import zipfile

root = Path(__file__).resolve().parents[1] / "art-source/simready"
target = root / "NVIDIA"
tag = "bopis-nvidia-lean-v1"
digest = "a9f3baa1a8057a31989293337e0f8d2280801589f7b578706af0674449fcdc61"

if target.exists():
    raise SystemExit(f"Already present, leaving untouched: {target}")
root.mkdir(parents=True, exist_ok=True)
with tempfile.TemporaryDirectory(dir=root) as work:
    archive = Path(work) / (tag + ".zip")
    url = f"https://github.com/TmTvrn/esper-elfy-bopis/releases/download/{tag}/{archive.name}"
    sha = hashlib.sha256()
    with urllib.request.urlopen(url, timeout=120) as stream, archive.open("wb") as output:
        for block in iter(lambda: stream.read(1024 * 1024), b""):
            sha.update(block)
            output.write(block)
    if sha.hexdigest() != digest:
        raise SystemExit("NVIDIA archive checksum mismatch")
    with zipfile.ZipFile(archive) as library:
        library.extractall(work)
    (Path(work) / "NVIDIA").rename(target)
print(f"Installed verified NVIDIA CC BY 4.0 library in {target}")
