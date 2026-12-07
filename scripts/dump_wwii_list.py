# -*- coding: utf-8 -*-
"""Dump WWII-era battle list + army-group-like commanders (UTF-8)."""
import os, io, csv, re
from collections import defaultdict

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WA = os.path.join(ROOT, "data", "raw", "waratlas")
log = io.StringIO()
def w(*a):
    log.write(" ".join(str(x) for x in a) + "\n")

def read_csv(name):
    with open(os.path.join(WA, name), encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))

battles = read_csv("battles.csv")
commanders = read_csv("commanders.csv")
factions = read_csv("factions.csv")

# WWII-core war slugs (excluding prelude/post separately noted)
CORE = {
    "wwii", "eastern_front", "second_sino_japanese_war", "continuation_war",
    "winter_war", "greco_italian_war", "soviet_japanese_war",
    "soviet_japanese_border_conflicts", "lapland_war",
    "world_war_ii_in_albania", "seven_enemy_offensives", "franco_thai_war",
}
PRELUDE = {"spanish_civil_war", "second_italo_ethiopian_war", "actions_in_inner_mongolia"}

def yr(b):
    try:
        return int(b["year"])
    except (ValueError, TypeError):
        return 9999

core = sorted([b for b in battles if b["war_slug"] in CORE], key=lambda b: (yr(b), b["date_iso"]))
prelude = sorted([b for b in battles if b["war_slug"] in PRELUDE], key=lambda b: (yr(b), b["date_iso"]))

w(f"CORE WWII battles: {len(core)}")
w(f"PRELUDE (Spain/Ethiopia/Mongolia): {len(prelude)}")
w("")
w("=== CORE battles (year | war | date | title | lat,lng | result) ===")
for b in core:
    w(f"  {b['year']:4s} | {b['war_slug']:32s} | {b['date_iso']:10s} | {b['title'][:52]:52s} | {b['lat']},{b['lng']} | {b['result'][:20]}")

w("")
w("=== PRELUDE battles ===")
for b in prelude:
    w(f"  {b['year']:4s} | {b['war_slug']:30s} | {b['date_iso']:10s} | {b['title'][:52]:52s} | {b['lat']},{b['lng']}")

# commanders that look like army groups / fronts / armies / fleets
w("")
w("=== commander entries resembling army groups/fronts/armies/fleets ===")
pat = re.compile(r"(army group|front|army|fleet|corps|division|brigade|flotilla|task force|expeditionary force|panzer|group|armée|armeegruppe)", re.I)
hits = [c for c in commanders if pat.search(c["name"])]
w(f"total commander rows: {len(commanders)}, unit-like rows: {len(hits)}")
for c in hits[:120]:
    w(f"  {c['name'][:46]:46s} | faction={c['primary_faction_slug'][:22]:22s} | {c['birth_year']}-{c['death_year']} | {c['slug']}")

with open(os.path.join(ROOT, "data", "raw", "_inspect", "waratlas_battles_list.txt"), "w", encoding="utf-8") as f:
    f.write(log.getvalue())
print("done")
