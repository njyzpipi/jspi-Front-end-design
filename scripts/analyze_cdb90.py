"""Analyze CDB90 WWII subset and parse thewaratlas.co/data snapshot."""
import csv
import os
import re

BASE = r"C:\Users\23262\Desktop\前端设计"
RAW = os.path.join(BASE, "data", "raw", "cdb90")

rows = []
with open(os.path.join(RAW, "battles.csv"), "r", encoding="utf-8", errors="replace", newline="") as fh:
    reader = csv.DictReader(fh)
    for r in reader:
        rows.append(r)

print(f"TOTAL battles rows: {len(rows)}")

# All distinct war4 values
war4 = {}
for r in rows:
    w = r["war4"].strip()
    war4[w] = war4.get(w, 0) + 1
print("\n=== distinct war4 (count) ===")
for w, n in sorted(war4.items(), key=lambda x: -x[1]):
    print(f"  {n:4d}  {w}")

# WWII subset
ww2 = [r for r in rows if "world war ii" in r["war4"].lower() or "world war 2" in r["war4"].lower()]
print(f"\n=== WWII battles: {len(ww2)} ===")
theaters = {}
for r in ww2:
    t = r["war4_theater"].strip() or "(none)"
    theaters[t] = theaters.get(t, 0) + 1
print("war4_theater counts:")
for t, n in sorted(theaters.items(), key=lambda x: -x[1]):
    print(f"  {n:4d}  {t}")

print("\n=== WWII battles list ===")
for r in sorted(ww2, key=lambda x: x["datetime_min"]):
    print(
        f"  {r['isqno']:>4} | {r['datetime_min'][:10]} | {r['name'][:32]:32} | {r['war4_theater'][:18]:18} "
        f"| atk={r['attacker_actors'][:22]:22} def={r['defender_actors'][:22]:22} "
        f"| str {r['attacker_str']}/{r['defender_str']} cas {r['attacker_cas']}/{r['defender_cas']} "
        f"| {r['latitude']},{r['longitude']}"
    )

# waratlas HTML links
path = os.path.join(BASE, "data", "raw", "waratlas_data.html")
html = open(path, "r", encoding="utf-8", errors="replace").read()
print("\n=== thewaratlas.co/data snapshot ===")
print("HTML length:", len(html))
# strip tags to get visible text
text = re.sub(r"<script[\s\S]*?</script>", " ", html)
text = re.sub(r"<style[\s\S]*?</style>", " ", text)
text = re.sub(r"<[^>]+>", " ", text)
text = re.sub(r"\s+", " ", text)
print("TEXT:", text[:2500])
links = sorted(set(re.findall(r'href=["\']([^"\']+)["\']', html)))
print("\nLINKS:")
for l in links[:60]:
    print("  ", l)
