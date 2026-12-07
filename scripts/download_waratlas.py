# -*- coding: utf-8 -*-
"""Download full The War Atlas open dataset (CC BY 4.0) from thewaratlas.co/downloads/"""
import os, io, urllib.request, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "raw", "waratlas")
os.makedirs(OUT, exist_ok=True)

FILES = [
    "battles.csv",
    "battle_forces.csv",
    "battle_casualties.csv",
    "wars.csv",
    "commanders.csv",
    "factions.csv",
    "sources.csv",
    "battles.json",
    "manifest.json",
]

BASE = "https://thewaratlas.co/downloads/"
log = io.StringIO()

for name in FILES:
    url = BASE + name
    dst = os.path.join(OUT, name)
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "ORBIT-research/1.0"})
        with urllib.request.urlopen(req, timeout=60) as r:
            data = r.read()
        with open(dst, "wb") as f:
            f.write(data)
        log.write(f"OK  {name}  {len(data)} bytes\n")
    except Exception as e:
        log.write(f"FAIL {name}  {e}\n")
    time.sleep(0.3)

with open(os.path.join(OUT, "_download.log"), "w", encoding="utf-8") as f:
    f.write(log.getvalue())
print(log.getvalue())
print("saved to", OUT)
