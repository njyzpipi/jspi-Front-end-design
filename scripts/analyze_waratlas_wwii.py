# -*- coding: utf-8 -*-
"""Analyze War Atlas WWII coverage: eras, wars, battles per war."""
import os, io, csv, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WA = os.path.join(ROOT, "data", "raw", "waratlas")
log = io.StringIO()
def w(*a):
    log.write(" ".join(str(x) for x in a) + "\n")

def read_csv(name):
    with open(os.path.join(WA, name), encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))

wars = read_csv("wars.csv")
battles = read_csv("battles.csv")
forces = read_csv("battle_forces.csv")
cas = read_csv("battle_casualties.csv")
commanders = read_csv("commanders.csv")
factions = read_csv("factions.csv")

# era distribution
from collections import Counter, defaultdict
era = Counter(x["era_slug"] for x in wars)
w("=== era_slug counts ===")
for k, v in era.most_common():
    w(f"  {v:4d}  {k}")

# wars with 'world war' / ww / sino / 1937-1945 in title
w("\n=== wars matching WWII keywords ===")
kw = ["world war ii", "wwii", "world war", "sino-japanese", "pacific war", "spanish civil", "winter war", "continuation war", "1939", "1940", "1941", "1942", "1943", "1944", "1945"]
seen = set()
for x in wars:
    t = x["title"].lower()
    for k in kw:
        if k in t and x["slug"] not in seen:
            seen.add(x["slug"])
            w(f"  {x['slug']:45s} | {x['title']:55s} | era={x['era_slug']:20s} | {x['start_year']}-{x['end_year']}")
            break

# battles per war for the wwii slug specifically + related
w("\n=== battles per selected war (era wwii / world-war-ii) ===")
# find all era slugs that look like wwii
wwii_eras = [k for k in era if "world" in k.lower() or "ww" in k.lower() or "pacific" in k.lower()]
w("wwii-like eras:", wwii_eras)
wwii_wars = [x for x in wars if x["era_slug"] in wwii_eras]
w(f"\nwars belonging to those eras ({len(wwii_wars)})")
battle_by_war = Counter(x["war_slug"] for x in battles)
for x in wwii_wars:
    w(f"  {battle_by_war.get(x['slug'],0):4d}  {x['slug']}  |  {x['title']}  |  {x['start_year']}-{x['end_year']}")

# ALSO count for any war whose years overlap 1937-1945
w("\n=== ALL wars overlapping 1936-1945 (with battle counts) ===")
overlap = []
for x in wars:
    try:
        s, e = int(x["start_year"]), int(x["end_year"])
    except (ValueError, TypeError):
        continue
    if e >= 1936 and s <= 1945:
        overlap.append((x["slug"], x["title"], x["start_year"], x["end_year"], battle_by_war.get(x["slug"], 0)))
overlap.sort(key=lambda r: -r[4])
for slug, title, s, e, n in overlap:
    w(f"  {n:4d}  {slug:50s} | {title:50s} | {s}-{e}")

with open(os.path.join(ROOT, "data", "raw", "_inspect", "waratlas_wwii.txt"), "w", encoding="utf-8") as f:
    f.write(log.getvalue())
print("done")
