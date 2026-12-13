"""Lossless cache compression for the atlas source files only."""

from pathlib import Path
import gzip, json


def read_json(path):
    path = Path(path)
    if path.exists():
        return json.loads(path.read_bytes())
    with gzip.open(str(path) + ".gz") as f:
        return json.load(f)


def pack(path):
    dest = Path(str(path) + ".gz")
    if not path.exists() or dest.exists():
        return
    original = path.read_bytes()
    json.loads(original)
    dest.write_bytes(gzip.compress(original, compresslevel=5, mtime=0))
    if gzip.decompress(dest.read_bytes()) != original:
        raise IOError("Invalid compressed file")
    path.unlink()


if __name__ == "__main__":
    for line in Path("scripts/companies.txt").read_text().splitlines():
        cik = line.split("|")[0]
        for kind in ("address", "facts"):
            pack(Path(f"raw/{kind}{cik}.json"))
    for year in range(11, 27):
        pack(Path(f"raw/list{year}"))
