"""修正战区标注、给无坐标战役打 geoStatus 标记、为战区补算地图兜底中心点。

背景：build_dataset.py 的 theater_for() 在 lat/lng 为空时一律回退 "europe"，
导致缺坐标的战役被错误归入欧洲战场。本脚本：

1) 对 source=waratlas 且已有坐标的战役，用与构建时完全相同的 theater_for()
   规则重算战区（只修那些坐标是后来补的、构建时还没有坐标的记录）。
2) 对仍无坐标的战役：theater 保持构建时的值，但标记 theaterEstimated=true，
   并写入 geoStatus（campaign 类 → multi-location，地名类 → unmapped）。
3) 用已有坐标的战役按战区做球面平均，生成 theaters.json 的 center 兜底点
   （供前端“区域近似”散点使用）。
4) 同步 timeline.json 里对应 battle 事件的 theater。

用法：
    python scripts/fix_theaters.py            # 只打印变更
    python scripts/fix_theaters.py --write    # 写回文件
"""
import json
import os
import re
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "dataset")

CAMPAIGN_RE = re.compile(
    r"offensive|operation|campaign|convoy|invasion|bombing|raid|front\b|arc\b|"
    r"evacuation|landings|siege|occupation|blockade|war\b",
    re.I,
)


def theater_for(war_slug, lat, lng, title=""):
    """与 build_dataset.py 完全一致（不要在此单独修改规则）。"""
    t = (title or "").lower()
    if war_slug in ("second_sino_japanese_war", "actions_in_inner_mongolia",
                    "seven_enemy_offensives", "franco_thai_war"):
        return "china"
    if war_slug in ("spanish_civil_war", "second_italo_ethiopian_war"):
        return "mediterranean"
    if war_slug in ("winter_war", "continuation_war", "lapland_war",
                    "soviet_japanese_war", "soviet_japanese_border_conflicts"):
        return "eastern_front"
    if war_slug in ("greco_italian_war", "world_war_ii_in_albania"):
        return "mediterranean"
    if war_slug == "eastern_front":
        return "eastern_front"
    if "atlantic" in t:
        return "atlantic"
    if "battle of britain" in t:
        return "europe"
    if lat is not None and lng is not None:
        if lng < -60 or lng > 100:
            return "pacific"
        if lng > 18 and lat > 42:
            return "eastern_front"
        if 3 <= lng <= 22 and 33 <= lat <= 47:
            return "mediterranean"
        return "western_front"
    return "europe"


def has_coords(b):
    c = b.get("coords") or {}
    return c.get("lat") is not None and c.get("lng") is not None


def bounds_center(b):
    """由战区 bounds 求中心点；跨越 180° 经线时按环绕处理。"""
    lat = round((b["north"] + b["south"]) / 2, 4)
    west, east = b["west"], b["east"]
    if west <= east:
        lng = (west + east) / 2
    else:
        span = (east + 360) - west
        lng = west + span / 2
        if lng > 180:
            lng -= 360
    return lat, round(lng, 4)


def main():
    battles = json.load(open(os.path.join(DATA, "battles.json"), encoding="utf-8"))
    timeline = json.load(open(os.path.join(DATA, "timeline.json"), encoding="utf-8"))
    theaters = json.load(open(os.path.join(DATA, "theaters.json"), encoding="utf-8"))
    manifest = json.load(open(os.path.join(DATA, "manifest.json"), encoding="utf-8"))

    theater_changes = []
    for b in battles:
        if b.get("source") != "waratlas" or not has_coords(b):
            continue
        c = b["coords"]
        new = theater_for(b["war"]["slug"], c["lat"], c["lng"], b["title"])
        if new != b["theater"]:
            theater_changes.append((b["id"], b["title"], b["theater"], new))

    new_theater = {cid: new for cid, _, _, new in theater_changes}
    by_id = {b["id"]: b for b in battles}
    tl_updates = []
    for e in timeline:
        if e.get("type") != "battle":
            continue
        b = by_id.get(e.get("id"))
        if not b:
            continue
        expected = new_theater.get(b["id"], b["theater"])
        if e.get("theater") != expected:
            tl_updates.append((e["id"], e.get("theater"), expected))

    # geoStatus / theaterEstimated
    no_coord = [b for b in battles if not has_coords(b)]
    geo_multi = [b for b in no_coord if CAMPAIGN_RE.search(b["title"] or "")]
    geo_unmapped = [b for b in no_coord if not CAMPAIGN_RE.search(b["title"] or "")]

    # 战区兜底中心点：取战区 bounds 的中心（可复现、不受样本偏移影响）
    centers = {}
    for t in theaters:
        lat, lng = bounds_center(t["bounds"])
        centers[t["slug"]] = {"lat": lat, "lng": lng, "source": "bounds"}

    print("theater changes (waratlas, has coords):", len(theater_changes))
    for cid, title, old, new in theater_changes:
        print(f"  {cid:42s} {title[:40]:40s} {old} -> {new}")
    print("timeline theater updates:", len(tl_updates))
    print("no coords:", len(no_coord), "| multi-location:", len(geo_multi), "| unmapped:", len(geo_unmapped))
    print("theater centers:", json.dumps(centers, ensure_ascii=False, sort_keys=True))

    if "--write" not in sys.argv:
        print("dry-run only")
        return

    for cid, title, old, new in theater_changes:
        by_id[cid]["theater"] = new
    for b in no_coord:
        b["geoStatus"] = "multi-location" if CAMPAIGN_RE.search(b["title"] or "") else "unmapped"
        b["theaterEstimated"] = True
    for e in timeline:
        if e.get("type") == "battle" and e.get("id") in by_id:
            e["theater"] = by_id[e["id"]]["theater"]
    for t in theaters:
        if t["slug"] in centers:
            t["center"] = centers[t["slug"]]

    coverage = manifest.setdefault("coordCoverage", {})
    coverage["geoStatus"] = {
        "multiLocation": len(geo_multi),
        "unmapped": len(geo_unmapped),
        "rule": "无坐标战役不落点：列表显示“位置未详/多地点”，地图用战区 center 作区域近似并明确标注",
    }
    coverage["theaterFix"] = {
        "recomputed": len(theater_changes),
        "rule": "waratlas 且已有坐标的战役按 theater_for() 重算；无坐标战役保留战争推定值并标 theaterEstimated",
    }

    def dump(name, obj):
        p = os.path.join(DATA, name)
        with open(p, "w", encoding="utf-8", newline="\n") as f:
            json.dump(obj, f, ensure_ascii=False, indent=1)
            f.write("\n")
        print("wrote", name)

    dump("battles.json", battles)
    dump("timeline.json", timeline)
    dump("theaters.json", theaters)
    dump("manifest.json", manifest)


if __name__ == "__main__":
    main()
