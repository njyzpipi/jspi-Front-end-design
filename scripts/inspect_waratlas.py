# -*- coding: utf-8 -*-
"""Inspect The War Atlas schema + sample rows (UTF-8 output)."""
import os, io, csv, json, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WA = os.path.join(ROOT, "data", "raw", "waratlas")
log = io.StringIO()
def w(*a):
    log.write(" ".join(str(x) for x in a) + "\n")

def head(name, n=6):
    p = os.path.join(WA, name)
    with open(p, encoding="utf-8", newline="") as f:
        r = csv.reader(f)
        rows = list(r)
    w(f"===== {name}  ({len(rows)-1} data rows) =====")
    if rows:
        w("COLS:", rows[0])
        for row in rows[1:1+n]:
            w("  ", row)

head("wars.csv", 4)
head("factions.csv", 6)
head("battles.csv", 4)
head("battle_forces.csv", 4)
head("battle_casualties.csv", 4)
head("commanders.csv", 4)

# manifest
w("\n===== manifest.json =====")
with open(os.path.join(WA, "manifest.json"), encoding="utf-8") as f:
    w(json.dumps(json.load(f), indent=2, ensure_ascii=False)[:1500])

# battles.json structure (first battle)
w("\n===== battles.json first item =====")
with open(os.path.join(WA, "battles.json"), encoding="utf-8") as f:
    data = json.load(f)
w("type:", type(data).__name__, "len:", len(data) if hasattr(data, "__len__") else "?")
if isinstance(data, list):
    w(json.dumps(data[0], indent=2, ensure_ascii=False)[:2500])
elif isinstance(data, dict):
    k = list(data.keys())[:5]
    w("keys:", k)
    w(json.dumps(data[k[0]], indent=2, ensure_ascii=False)[:2000])

with open(os.path.join(ROOT, "data", "raw", "_inspect", "waratlas_schema.txt"), "w", encoding="utf-8") as f:
    f.write(log.getvalue())
print("done")
