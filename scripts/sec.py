from cache import read_json
from pathlib import Path
import subprocess, time, os, json

for line in Path("scripts/companies.txt").read_text().splitlines():
    cik, name, path = line.split("|")
    for prefix, key in [("submissions", "address"), ("api/xbrl/companyfacts", "facts")]:
        target = Path(f"raw/{key}{cik}.json")
        if not target.exists() and not Path(str(target) + ".gz").exists():
            time.sleep(0.45)
            subprocess.run(
                [
                    "curl",
                    "-fLsS",
                    "--retry",
                    "2",
                    "--max-time",
                    "35",
                    "-A",
                    os.environ["SEC_AGENT"],
                    "https://data.sec.gov/" + prefix + "/CIK" + cik.zfill(10) + ".json",
                    "-o",
                    str(target),
                ],
                check=True,
            )
    if target.exists() or Path(str(target) + ".gz").exists():
        a = read_json(f"raw/address{cik}.json")
        print(name, a["name"], a["addresses"]["business"]["city"], flush=True)
