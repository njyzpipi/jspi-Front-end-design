"""Download CDB90 dataset from Zenodo into data/raw/cdb90/, and probe other sources."""
import json
import os
import urllib.request

BASE = r"C:\Users\23262\Desktop\前端设计"
RAW = os.path.join(BASE, "data", "raw", "cdb90")
os.makedirs(RAW, exist_ok=True)

UA = {"User-Agent": "ORBIT-data-pipeline/0.1 (research; non-commercial)", "Accept": "application/json"}

FILES = [
    "battles.csv",
    "sides.csv",
    "narratives.csv",
    "CODEBOOK.md",
    "README.md",
    "datapackage.json",
    "relational-csv.zip",
    "original-documentation.txt",
    "LICENSE.md",
]
RECORD = "23931975"

for name in FILES:
    url = f"https://zenodo.org/api/records/{RECORD}/files/{name}/content"
    dest = os.path.join(RAW, name)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": UA["User-Agent"]})
        with urllib.request.urlopen(req, timeout=60) as resp:
            data = resp.read()
        with open(dest, "wb") as fh:
            fh.write(data)
        print(f"OK  {name}  {len(data)} bytes -> {dest}")
    except Exception as exc:  # noqa: BLE001
        print(f"ERR {name}  {type(exc).__name__} {str(exc)[:160]}")

# Probe other candidate sources
print("\n=== OTHER SOURCE PROBES ===")
for url in (
    "https://web.archive.org/",
    "https://thewaratlas.co/data",
    "https://dumps.wikimedia.org/",
):
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 ORBIT/0.1"})
        with urllib.request.urlopen(req, timeout=20) as resp:
            body = resp.read(300)
            print(f"OK  {url}  status={resp.status}")
    except Exception as exc:  # noqa: BLE001
        print(f"ERR {url}  {type(exc).__name__} {str(exc)[:140]}")
