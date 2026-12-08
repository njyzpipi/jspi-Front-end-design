# -*- coding: utf-8 -*-
"""为全部 632 场战役生成分阶段过程（battle_processes.json）。

- 读 data/dataset/battles.json（build_dataset.py 的合并产物）作为战役真相源。
- 读 data/seed/battle_processes.json 中已有的 curated 条目（约 40 场人工整理），
  把它们的 battle_id（概念 slug）解析为 battles.json 的真实 id。
- 为其余战役自动生成 derived 条目：按战役时长拆分 phases，用 narrative/significance
  作阶段描述，用 belligerent 兵力作 strength_comparison，标注 source="derived"。
- 合并写入 data/seed/battle_processes.json（供 build_dataset.py 透传）。

流水线顺序：build_dataset.py → 本脚本 → build_dataset.py（终跑）。
"""
import json, os, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BATTLES = os.path.join(ROOT, "data", "dataset", "battles.json")
SEED_PROCESSES = os.path.join(ROOT, "data", "seed", "battle_processes.json")

MAX_DESC = 160  # 阶段描述截断长度


def parse_date(s):
    if not s:
        return None
    try:
        y, m, d = s.split("-")
        return datetime.date(int(y), int(m), int(d))
    except (ValueError, AttributeError):
        return None


def norm_id(bid):
    n = bid
    for p in ("wa-", "cdb-"):
        if n.startswith(p):
            n = n[len(p):]
    if n.endswith("_b"):
        n = n[:-2]
    return n


# curated battle_id（概念 slug）→ 真实 battle id。用于子串匹配无法命中的 13 条；
# 其中部分概念在 battles.json 中无单场对应战役（法国战役/克里特/市场花园/第一次阿拉曼等），
# 映射到同战区最接近的代表战役。
MANUAL_MAP = {
    "battle_of_france": "wa-battle_of_sedan_1940_b",          # 法国战役 → 色当突破(代表)
    "first_battle_of_el_alamein": "cdb-388",                   # 第一次阿拉曼 → 轻足行动(近似)
    "second_battle_of_el_alamein": "cdb-387",                  # 第二次阿拉曼 → EL ALAMEIN II
    "tunisian_campaign": "cdb-604",                            # 突尼斯战役 → 卡塞林隘口(代表)
    "operation_husky": "wa-allied_invasion_of_sicily_b",       # 西西里登陆
    "battle_of_monte_cassino": "cdb-439",                      # 卡西诺 → 1944 罗马山区(近似)
    "battle_of_anzio": "cdb-444",                              # 安齐奥突围
    "battle_of_crete": "wa-battle_of_greece_b",                # 克里特 → 希腊战役(代表)
    "battle_of_the_coral_sea": "pac-004",                      # 珊瑚海
    "battle_of_the_philippine_sea": "pac-014",                 # 菲律宾海
    "operation_market_garden": "wa-battle_of_the_scheldt_b",   # 市场花园 → 斯海尔德河(近似)
    "battle_of_nanjing": "china-008",                          # 南京
    "defense_of_hengyang": "china-032",                        # 衡阳
}


def make_resolver(battles):
    by_id = {b["id"]: b for b in battles}
    norms = [(norm_id(b["id"]), b["id"]) for b in battles]

    def resolve(concept):
        if concept in by_id:
            return concept
        # 概念 slug 是某真实 id 的子串，或反之
        for norm, bid in norms:
            if concept in norm or norm in concept:
                return bid
        return None
    return resolve


def _num(v):
    if v is None:
        return None
    try:
        f = float(v)
        return int(f) if f == int(f) else f
    except (TypeError, ValueError):
        return v


def derive_phases(b):
    start = parse_date(b.get("dateStart"))
    end = parse_date(b.get("dateEnd"))
    year = b.get("year") or 1939

    def dstr(d):
        return d.isoformat() if d else None

    # 无可靠日期区间：单阶段，覆盖整年
    if start is None or end is None or end < start:
        ds = dstr(start) or f"{year}-01-01"
        de = dstr(end) or f"{year}-12-31"
        return [{"seq": 1, "name": "Main engagement", "nameZh": "主要交战",
                 "dateStart": ds, "dateEnd": de,
                 "description": _desc(b), "outcome": b.get("result", {}).get("outcome"),
                 "coords": {"lat": (b.get("coords") or {}).get("lat"),
                            "lng": (b.get("coords") or {}).get("lng")}}]

    days = (end - start).days + 1
    if days <= 30:
        n = 1
    elif days <= 120:
        n = 2
    else:
        n = 3

    names = [
        ("Opening", "初期交战"),
        ("Main engagement", "主力交战"),
        ("Conclusion", "收尾/决战"),
    ]
    if n == 1:
        names = [("Main engagement", "主要交战")]

    phases = []
    for i in range(n):
        seg_len = days // n
        ps = start + datetime.timedelta(days=i * seg_len)
        pe = (start + datetime.timedelta(days=(i + 1) * seg_len - 1)) if i < n - 1 else end
        phases.append({
            "seq": i + 1,
            "name": names[i][0],
            "nameZh": names[i][1],
            "dateStart": dstr(ps),
            "dateEnd": dstr(pe),
            "description": _desc(b, i),
            "outcome": b.get("result", {}).get("outcome") if i == n - 1 else None,
            "coords": {"lat": (b.get("coords") or {}).get("lat"),
                       "lng": (b.get("coords") or {}).get("lng")},
        })
    return phases


def _desc(b, phase_idx=0):
    texts = []
    if b.get("narrative"):
        texts.append(str(b["narrative"]))
    if b.get("significance"):
        texts.append(str(b["significance"]))
    if b.get("result", {}).get("summary"):
        texts.append(str(b["result"]["summary"]))
    if not texts:
        texts = [f'{b.get("title", "")} 的作战过程']
    txt = "；".join(texts)
    if len(txt) > MAX_DESC:
        txt = txt[:MAX_DESC] + "…"
    return txt


def derive_strength(b):
    out = {}
    for bel in b.get("belligerents", []):
        country = bel.get("country") or {}
        code = country.get("code")
        if not code:
            continue
        w = bel.get("weapons") or {}
        entry = {"label": country.get("name") or code}
        entry["personnel"] = _num(bel.get("strengthHigh") if bel.get("strengthHigh") is not None
                                  else bel.get("strengthLow"))
        if w:
            entry["tanks"] = _num(w.get("tanks"))
            entry["artillery"] = _num(w.get("artillery"))
            entry["aircraft"] = _num(w.get("aircraft"))
        entry["note"] = "兵力为区间近似值（derived）" if bel.get("strengthLow") is not None else "兵力未知"
        out[code] = entry
    return out


def derive(b):
    return {
        "id": b["id"],
        "battle_id": b["id"],
        "name": b.get("title") or b["id"],
        "nameZh": b.get("nameZh"),
        "theater": b.get("theater"),
        "period": {"start": b.get("dateStart"), "end": b.get("dateEnd")},
        "location": {"lat": (b.get("coords") or {}).get("lat"),
                     "lng": (b.get("coords") or {}).get("lng")},
        "phases": derive_phases(b),
        "strength_comparison": derive_strength(b),
        "weapons_comparison": {},
        "source": "derived",
    }


def main():
    with open(BATTLES, "r", encoding="utf-8") as f:
        battles = json.load(f)
    try:
        with open(SEED_PROCESSES, "r", encoding="utf-8") as f:
            existing = json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        existing = []

    resolve = make_resolver(battles)

    # 保留 curated（无 source 字段视为 curated），并解析 battle_id
    curated = []
    unresolved = []
    for e in existing:
        if e.get("source", "curated") == "curated":
            orig = e["battle_id"]
            new = MANUAL_MAP.get(orig) or resolve(orig)
            if new:
                e["battle_id"] = new
            else:
                unresolved.append(orig)
            e.setdefault("source", "curated")
            curated.append(e)

    covered = set(c["battle_id"] for c in curated)
    derived = [derive(b) for b in battles if b["id"] not in covered]

    merged = curated + derived
    # 按 period.start 排序
    merged.sort(key=lambda e: e["period"].get("start") or "9999")

    with open(SEED_PROCESSES, "w", encoding="utf-8") as f:
        json.dump(merged, f, ensure_ascii=False, indent=2)

    ncur = len(curated)
    nder = len(derived)
    print(f"[BATTLE_PROCESSES] total={len(merged)} (curated={ncur}, derived={nder})")
    print(f"  resolved curated battle_id: {ncur - len(unresolved)}/{ncur}")
    if unresolved:
        print(f"  UNRESOLVED: {unresolved}")


if __name__ == "__main__":
    main()
