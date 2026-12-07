# -*- coding: utf-8 -*-
"""build_sources.py — 从 War Atlas sources.csv 归一化出 sources.json（去重 + 标记二战引用）。"""
import csv, json, os
from collections import defaultdict
from common import ROOT, RAW_WA, OUT, WA_ALL

os.makedirs(OUT, exist_ok=True)

rows = list(csv.DictReader(open(os.path.join(RAW_WA, "sources.csv"), encoding="utf-8")))
print(f"[sources] rows={len(rows)}")

raw = json.load(open(os.path.join(RAW_WA, "battles.json"), encoding="utf-8"))
src_battles = defaultdict(set)
for b in raw:
    if b.get("war_slug") not in WA_ALL:
        continue
    for s in b.get("source_slugs") or []:
        if s:
            src_battles[s].add(b.get("slug"))

by_slug = {}
dups = 0
for r in rows:
    slug = (r.get("slug") or "").strip()
    if not slug:
        continue
    if slug in by_slug:
        dups += 1
        continue
    battles = sorted(src_battles.get(slug, []))
    by_slug[slug] = {
        "id": "s-" + slug,
        "slug": slug,
        "sourceType": (r.get("source_type") or None),
        "title": (r.get("title") or "").strip() or None,
        "url": (r.get("url") or "").strip() or None,
        "wwii": bool(battles),
        "battles": battles,
    }

sources = sorted(by_slug.values(), key=lambda x: (not x["wwii"], (x["title"] or x["slug"]).lower()))
wwii = [s for s in sources if s["wwii"]]
print(f"[sources] unique={len(sources)} wwii_referenced={len(wwii)} dup_slugs={dups}")

with open(os.path.join(OUT, "sources.json"), "w", encoding="utf-8") as f:
    json.dump(sources, f, ensure_ascii=False, indent=1)
print("  wrote sources.json")
