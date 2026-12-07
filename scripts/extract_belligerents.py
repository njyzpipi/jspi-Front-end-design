# -*- coding: utf-8 -*-
"""Extract all unique belligerent/actor/side names from both datasets for building country map."""
import os, io, csv, json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WA = os.path.join(ROOT, "data", "raw", "waratlas")
CDB = os.path.join(ROOT, "data", "raw", "cdb90")
log = io.StringIO()
def w(*a):
    log.write(" ".join(str(x) for x in a) + "\n")

def read_csv(path, name):
    with open(os.path.join(path, name), encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))

# War Atlas sides
sides = set()
for r in read_csv(WA, "battle_forces.csv"):
    sides.add(r["side"])
for r in read_csv(WA, "battle_casualties.csv"):
    sides.add(r["side"])

# factions
fac = set()
for r in read_csv(WA, "factions.csv"):
    fac.add(r["name"])

# CDB90 actors + sides actors
actors = set()
for r in read_csv(CDB, "battles.csv"):
    if r.get("attacker_actors"):
        actors.add(r["attacker_actors"])
    if r.get("defender_actors"):
        actors.add(r["defender_actors"])
for r in read_csv(CDB, "sides.csv"):
    if r.get("actors"):
        actors.add(r["actors"])

w("=== War Atlas force/casualty SIDES (%d) ===" % len(sides))
for s in sorted(sides):
    w("  ", s)
w("")
w("=== War Atlas FACTIONS (%d) ===" % len(fac))
for s in sorted(fac):
    w("  ", s)
w("")
w("=== CDB90 ACTORS (%d) ===" % len(actors))
for s in sorted(actors):
    w("  ", s)

with open(os.path.join(ROOT, "data", "raw", "_inspect", "all_belligerents.txt"), "w", encoding="utf-8") as f:
    f.write(log.getvalue())
print("done")
