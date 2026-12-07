# -*- coding: utf-8 -*-
"""build_people.py — 从 War Atlas commanders.csv + CDB90 指挥官字段，去重出 people.json。"""
import csv, json, os, re
from collections import Counter, defaultdict
from common import (ROOT, RAW_WA, RAW_CDB, OUT, WA_ALL, strip_accents,
                    resolve_country, FACTION_OF, to_int)

os.makedirs(OUT, exist_ok=True)
os.makedirs(os.path.join(ROOT, "data", "raw", "_inspect"), exist_ok=True)

# 军事单位名模式（词边界，避免误伤 "Wingate" 这类人名）
UNIT_PATTERNS = [
    r"\barmy\b", r"\barmies\b", r"\bfront\b", r"\bdivision\b", r"\bcorps\b", r"\bkorps\b",
    r"\bbrigade\b", r"\bregiment\b", r"\bbattalion\b", r"\bfleet\b", r"\bflotilla\b",
    r"\bsquadron\b", r"\bwing\b", r"\blegion\b", r"\bdetachment\b", r"\bgarrison\b",
    r"\bmilitia\b", r"\bpartisan\b", r"\bguerrilla\b", r"\bresistance\b", r"\bnavy\b",
    r"\bnaval\b", r"\bfliegerkorps\b", r"\bpanzer\b", r"air force", r"army group",
    r"task force", r"combined fleet", r"kido butai", r"afrika korps", r"red army",
    r"imperial guard", r"group of armies", r"expeditionary force",
]
UNIT_RE = [re.compile(p, re.IGNORECASE) for p in UNIT_PATTERNS]

NON_NAME = {"unknown", "various", "n/a", "na", "?", "unknown commander", "multiple"}

RANK_TOKENS = {
    "gfm", "lg", "mg", "bg", "gen", "genl", "gen-maj", "col-gen", "lt", "lt-gen", "ltgen",
    "maj", "maj-gen", "majgen", "capt", "cpt", "col", "lt-col", "ltcol", "adm", "vadm",
    "radm", "comd", "cmd", "cdr", "cmdr", "brig", "brig-gen", "briggen", "marshal", "fm",
    "ltg", "mgen", "sir", "gen-of-the-army", "gen-of-army",
}

def is_unit(name):
    n = " " + name.strip().lower() + " "
    return any(r.search(n) for r in UNIT_RE)

def normalize_name(name):
    s = strip_accents(name).lower()
    s = re.sub(r"[^a-z0-9 ]", " ", s)
    return re.sub(r"\s+", " ", s).strip()

def title_case(name):
    if not name:
        return name
    s = name.title()
    s = re.sub(r"\bVon\b", "von", s)
    s = re.sub(r"\bDe\b", "de", s)
    s = re.sub(r"\bVan\b", "van", s)
    s = re.sub(r"\bLa\b", "la", s)
    s = re.sub(r"\bMac([a-z])", lambda m: "Mac" + m.group(1).upper(), s)
    return s

def strip_cdb_rank(name):
    name = name.strip()
    while True:
        m = re.match(r"^([A-Za-z\-]+)\s+", name)
        if m and m.group(1).lower() in RANK_TOKENS:
            name = name[m.end():].strip()
        else:
            break
    return title_case(name)

# 1. War Atlas commanders
wa_rows = list(csv.DictReader(open(os.path.join(RAW_WA, "commanders.csv"), encoding="utf-8")))
wa_people = []
units = []
for r in wa_rows:
    name = (r.get("name") or "").strip()
    if not name or normalize_name(name) in NON_NAME:
        continue
    (units if is_unit(name) else wa_people).append(r)
print(f"[people] waratlas commanders={len(wa_rows)} units={len(units)} people={len(wa_people)}")

# 2. 从原始 battles.json 建 commander slug -> 二战出场记录
raw_battles = json.load(open(os.path.join(RAW_WA, "battles.json"), encoding="utf-8"))
appear = defaultdict(list)
wwii_source_slugs = set()
for b in raw_battles:
    if b.get("war_slug") not in WA_ALL:
        continue
    bslug = b.get("slug")
    for c in b.get("commanders") or []:
        cs = c.get("slug")
        if cs:
            appear[cs].append({"battle": bslug, "side": c.get("side") or "", "rank": c.get("rank") or ""})
    for s in b.get("source_slugs") or []:
        if s:
            wwii_source_slugs.add(s)
print(f"[people] wwii battles' commander appearances: {sum(len(v) for v in appear.values())} (unique slugs {len(appear)})")

# 3. 组装 War Atlas 人物
people_by_key = {}

def add_wa_person(r):
    slug = r["slug"]
    name = (r.get("name") or "").strip()
    apps = appear.get(slug, [])
    sides = [a["side"] for a in apps if a["side"]]
    codes = [resolve_country(s) for s in sides]
    codes = [c for c in codes if c]
    code = Counter(codes).most_common(1)[0][0] if codes else None
    if not code and r.get("primary_faction_slug"):
        code = resolve_country((r["primary_faction_slug"] or "").replace("_", " "))
    key = normalize_name(name)
    if not key:
        return
    people_by_key[key] = {
        "id": "p-wa-" + slug, "slug": slug, "name": name, "source": "waratlas",
        "country": code, "faction": FACTION_OF.get(code, "unknown") if code else None,
        "birthYear": to_int(r.get("birth_year")), "deathYear": to_int(r.get("death_year")),
        "wikidataQid": (r.get("wikidata_qid") or None), "url": (r.get("url") or None),
        "wwii": bool(apps), "battles": sorted({a["battle"] for a in apps}),
        "sides": sorted({a["side"] for a in apps if a["side"]}),
        "ranks": sorted({a["rank"] for a in apps if a["rank"]}),
        "primaryFactionSlug": (r.get("primary_faction_slug") or None),
    }

for r in wa_people:
    add_wa_person(r)

# 4. CDB90 指挥官合并
cdb_sides = list(csv.DictReader(open(os.path.join(RAW_CDB, "sides.csv"), encoding="utf-8")))
cdb_added = cdb_enriched = 0
for s in cdb_sides:
    co = (s.get("co") or "").strip()
    if not co:
        continue
    codes = []
    for part in re.split(r"[;,]", s.get("actors") or ""):
        c = resolve_country(part.strip())
        if c and c not in codes:
            codes.append(c)
    code = codes[0] if codes else None
    for chunk in re.split(r"[;&]", co):
        name = strip_cdb_rank(chunk.strip())
        if not name or normalize_name(name) in NON_NAME or len(name) < 3:
            continue
        key = normalize_name(name)
        if key in people_by_key:
            if not people_by_key[key]["country"] and code:
                people_by_key[key]["country"] = code
                people_by_key[key]["faction"] = FACTION_OF.get(code, "unknown")
                cdb_enriched += 1
        else:
            people_by_key[key] = {
                "id": "p-cdb-" + key.replace(" ", "-")[:40],
                "slug": key.replace(" ", "-")[:40], "name": name, "source": "cdb90",
                "country": code, "faction": FACTION_OF.get(code, "unknown") if code else None,
                "birthYear": None, "deathYear": None, "wikidataQid": None, "url": None,
                "wwii": True, "battles": [], "sides": [], "ranks": [], "primaryFactionSlug": None,
            }
            cdb_added += 1

people = sorted(people_by_key.values(), key=lambda x: (not x["wwii"], x["name"].lower()))
wwii_people = [p for p in people if p["wwii"]]
print(f"[people] total={len(people)} wwii={len(wwii_people)} cdb_added={cdb_added} cdb_enriched={cdb_enriched}")

with open(os.path.join(OUT, "people.json"), "w", encoding="utf-8") as f:
    json.dump(people, f, ensure_ascii=False, indent=1)
print("  wrote people.json")

with open(os.path.join(ROOT, "data", "raw", "_inspect", "waratlas_units.json"), "w", encoding="utf-8") as f:
    json.dump(units, f, ensure_ascii=False, indent=1)
print(f"  wrote waratlas_units.json ({len(units)} units)")

with open(os.path.join(ROOT, "data", "raw", "_inspect", "wwii_source_slugs.txt"), "w", encoding="utf-8") as f:
    f.write("\n".join(sorted(wwii_source_slugs)))
print(f"  wrote wwii_source_slugs.txt ({len(wwii_source_slugs)} slugs)")
