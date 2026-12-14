#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""按"战役名中的地名"回填缺失坐标（地点级，不猜测战役中心点）。

背景：108 条缺失记录里，Wikidata 的 P625 为 0/105，维基条目 infobox 仅 3 条带 {{coord}}
（且位置不可信），CDB90 坐标表也缺这 3 条。因此只对"名称本身就是一个具体地点"的战役，
用该地点的 Wikidata 坐标回填，precision 标为 city/place，source 记录 QID，绝不编造。

用法：python scripts/backfill_place_coords.py [--write]
"""
import csv
import io
import json
import os
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATASET = os.path.join(ROOT, "data", "dataset")
CACHE = os.path.join(os.environ.get("TEMP", "/tmp"), "orbit-place-cache.json")
UA = "OrbitIntel-DataBackfill/1.0 (student project; contact: local)"
WD_API = "https://www.wikidata.org/w/api.php"

# 只接受"具体地点"类型：城市/城镇/聚落/海峡/岛屿/海角/湖泊
PLACE_TYPES = {
    "Q515": "city", "Q3957": "place", "Q532": "place", "Q486972": "place",
    "Q1637706": "city", "Q37901": "place", "Q23442": "place",
    "Q185113": "place", "Q23397": "place",
}

SKIP_WORDS = (
    "offensive", "campaign", "front", "pocket", "arc", "salient", "line",
    "sea", "ocean", "gulf", "coast", "corridor", "theatre", "theater",
    "air", "strategic", "bombing", "raid", "convoy", "blockade", "war",
)

PREFIXES = [
    "First Battle of", "Second Battle of", "Third Battle of", "Fourth Battle of",
    "Battle of", "Battle for", "Siege of", "Landing at", "Landings at", "Raids on",
    "Bombing of", "Fall of", "Defense of", "Defence of", "Evacuation of",
    "Capture of", "Attack on", "Invasion of", "Operation",
]


def post_json(url, params, tries=6):
    data = urllib.parse.urlencode(params).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={"User-Agent": UA})
    for attempt in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            if exc.code == 429:
                time.sleep(25 + attempt * 10)
                continue
            if attempt == tries - 1:
                raise
            time.sleep(3)
        except Exception:  # noqa: BLE001
            if attempt == tries - 1:
                raise
            time.sleep(3)
    raise RuntimeError("request failed")


def load_json(name):
    with open(os.path.join(DATASET, name), encoding="utf-8") as fh:
        return json.load(fh)


def dump_json(name, obj):
    with open(os.path.join(DATASET, name), "w", encoding="utf-8", newline="\n") as fh:
        fh.write(json.dumps(obj, ensure_ascii=False, indent=1))


def valid(lat, lng):
    return (lat is not None and lng is not None
            and -90 <= lat <= 90 and -180 <= lng <= 180
            and not (abs(lat) < 1e-9 and abs(lng) < 1e-9))


def candidate_name(title):
    t = title.strip()
    for pre in PREFIXES:
        if t.lower().startswith(pre.lower() + " "):
            t = t[len(pre):].strip()
            break
    if t.lower().startswith("the "):
        t = t[4:]
    if "–" in t or "," in t or re.search(r"\band\b", t, re.I):
        return None
    if any(w in t.lower() for w in SKIP_WORDS):
        return None
    if len(t) < 3 or t.upper() == t and not t[0].isalpha():
        return None
    return t


def load_cache():
    try:
        with open(CACHE, encoding="utf-8") as fh:
            return json.load(fh)
    except Exception:  # noqa: BLE001
        return {}


def save_cache(cache):
    with open(CACHE, "w", encoding="utf-8") as fh:
        json.dump(cache, fh, ensure_ascii=False)


def lookup(name, cache):
    key = name.lower()
    if key in cache:
        return cache[key]
    if os.environ.get("ORBIT_OFFLINE") == "1":
        return None
    resp = post_json(WD_API, {
        "action": "wbsearchentities", "search": name, "language": "en",
        "uselang": "en", "limit": "5", "format": "json", "formatversion": "2",
    })
    ids = [s["id"] for s in resp.get("search", [])]
    result = None
    if ids:
        ent = post_json(WD_API, {
            "action": "wbgetentities", "ids": "|".join(ids),
            "props": "claims|labels", "languages": "en",
            "format": "json", "formatversion": "2",
        })
        entities = ent.get("entities", {})
        entities = list(entities.values()) if isinstance(entities, dict) else entities
        for e in entities:
            label = ((e.get("labels") or {}).get("en") or {}).get("value") or ""
            if label.strip().lower() != key:
                continue
            claims = e.get("claims") or {}
            p31 = []
            for c in claims.get("P31", []):
                try:
                    p31.append(c["mainsnak"]["datavalue"]["value"]["id"])
                except Exception:  # noqa: BLE001
                    continue
            kind = next((PLACE_TYPES[p] for p in p31 if p in PLACE_TYPES), None)
            if not kind:
                continue
            for c in claims.get("P625", []):
                try:
                    v = c["mainsnak"]["datavalue"]["value"]
                except Exception:  # noqa: BLE001
                    continue
                if valid(v["latitude"], v["longitude"]):
                    result = {"lat": v["latitude"], "lng": v["longitude"],
                              "precision": kind, "qid": e["id"], "label": label}
                    break
            if result:
                break
    cache[key] = result
    save_cache(cache)
    time.sleep(1.6)
    return result


def main(write=False):
    battles = load_json("battles.json")
    timeline = load_json("timeline.json")
    manifest = load_json("manifest.json")
    cache = load_cache()

    cdb_coords = {}
    with zipfile.ZipFile(os.path.join(ROOT, "data", "raw", "cdb90", "relational-csv.zip")) as zf:
        with zf.open("relational/battle_coordinates.csv") as raw:
            for row in csv.DictReader(io.TextIOWrapper(raw, encoding="utf-8")):
                try:
                    lat, lng = float(row["latitude"]), float(row["longitude"])
                except (TypeError, ValueError):
                    continue
                if valid(lat, lng):
                    cdb_coords.setdefault(row["isqno"], (lat, lng))

    missing = [b for b in battles if not valid((b.get("coords") or {}).get("lat"), (b.get("coords") or {}).get("lng"))]
    plan, skipped = {}, []
    for b in missing:
        if b["source"] == "cdb90":
            isq = b["id"].split("-", 1)[1]
            if isq in cdb_coords:
                lat, lng = cdb_coords[isq]
                plan[b["id"]] = {"lat": round(lat, 5), "lng": round(lng, 5),
                                 "precision": "battle", "source": f"cdb90:isqno={isq}"}
                continue

        name = candidate_name(b["title"] or "")
        if not name:
            skipped.append((b["title"], "campaign/multi-location/unsupported"))
            continue
        try:
            geo = lookup(name, cache)
        except Exception as exc:  # noqa: BLE001
            skipped.append((b["title"], f"lookup failed: {exc}"))
            continue
        if not geo:
            skipped.append((b["title"], f"no exact place: {name}"))
            continue
        plan[b["id"]] = {"lat": round(geo["lat"], 5), "lng": round(geo["lng"], 5),
                         "precision": geo["precision"],
                         "source": f"wikidata:{geo['qid']}:place={geo['label']}"}

    print(f"missing={len(missing)} planned={len(plan)} skipped={len(skipped)}")
    for bid, p in sorted(plan.items()):
        b = next(x for x in battles if x["id"] == bid)
        print(f"  + {b['title'][:52]:52s} {p['lat']:9.3f},{p['lng']:10.3f} {p['precision']:6s} {p['source'][:60]}")

    if not write:
        print("dry-run only")
        return 0

    filled = 0
    for b in battles:
        p = plan.get(b["id"])
        if not p:
            continue
        b["coords"] = {"lat": p["lat"], "lng": p["lng"], "precision": p["precision"]}
        b["coordSource"] = p["source"]
        filled += 1

    tl = 0
    for ev in timeline:
        if ev.get("type") != "battle" or valid((ev.get("coords") or {}).get("lat"), (ev.get("coords") or {}).get("lng")):
            continue
        p = plan.get(ev.get("id"))
        if p:
            ev["coords"] = {"lat": p["lat"], "lng": p["lng"], "precision": p["precision"]}
            ev["coordSource"] = p["source"]
            tl += 1

    battle_cov = sum(1 for b in battles if valid((b.get("coords") or {}).get("lat"), (b.get("coords") or {}).get("lng")))
    tl_cov = sum(1 for e in timeline if valid((e.get("coords") or {}).get("lat"), (e.get("coords") or {}).get("lng")))
    manifest["coordCoverage"] = {
        "battles": {"total": len(battles), "withCoords": battle_cov, "backfilled": filled},
        "timeline": {"total": len(timeline), "withCoords": tl_cov, "backfilled": tl},
        "method": "cdb90 coordinate table; battle name -> wikidata settlement/strait/island P625 (place level)",
        "unresolved": len(skipped),
    }
    dump_json("battles.json", battles)
    dump_json("timeline.json", timeline)
    dump_json("manifest.json", manifest)
    print(f"WROTE battles={filled} timeline={tl} coverage={battle_cov}/{len(battles)} tl={tl_cov}/{len(timeline)}")
    return 0


if __name__ == "__main__":
    sys.exit(main(write="--write" in sys.argv))
