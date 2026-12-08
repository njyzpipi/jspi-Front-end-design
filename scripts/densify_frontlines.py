# -*- coding: utf-8 -*-
"""把 frontlines.json 从稀疏锚点加密为逐月时间序列切片。

策略：保留人工锚点段（source=curated）为「真值」，在相邻锚点之间按月份
线性插值生成中间段（source=interpolated，note 注明为插值估计）。折线按
等距重采样到固定顶点数后逐顶点插值，保证不同顶点数的段能平滑过渡。
"""
import json, math, datetime, os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SEED_FRONTLINES = os.path.join(ROOT, "data", "seed", "frontlines.json")      # 人工锚点（真值，只读）
DENSE_FRONTLINES = os.path.join(ROOT, "data", "seed", "frontlines_dense.json")  # 逐月加密产物
VERTEX_N = 24  # 每条折线重采样后的顶点数


def parse_date(s):
    y, m, d = s.split("-")
    return datetime.date(int(y), int(m), int(d))


def month_firsts(start, end):
    """[start, end] 区间内每个月的 1 号（含端点所在月）。"""
    out = []
    y, m = start.year, start.month
    while True:
        d = datetime.date(y, m, 1)
        if d > end:
            break
        out.append(d)
        m += 1
        if m > 12:
            m = 1
            y += 1
    return out


def resample(points, n):
    """按累计距离把折线等距重采样为 n 个顶点。"""
    if not points:
        return [[0.0, 0.0]] * n
    if len(points) == 1:
        return [list(points[0])] * n
    dists = [0.0]
    for i in range(1, len(points)):
        dists.append(dists[-1] + math.hypot(points[i][0] - points[i - 1][0],
                                            points[i][1] - points[i - 1][1]))
    total = dists[-1]
    if total == 0:
        return [list(points[0])] * n
    out = []
    for k in range(n):
        target = total * k / (n - 1)
        i = 0
        while i < len(dists) - 2 and dists[i + 1] < target:
            i += 1
        seg_len = dists[i + 1] - dists[i]
        if seg_len <= 0:
            out.append(list(points[i]))
            continue
        t = (target - dists[i]) / seg_len
        lat = points[i][0] + t * (points[i + 1][0] - points[i][0])
        lng = points[i][1] + t * (points[i + 1][1] - points[i][1])
        out.append([round(lat, 2), round(lng, 2)])
    return out


def lerp_seg(a, b, t):
    pa = resample(a["points"], VERTEX_N)
    pb = resample(b["points"], VERTEX_N)
    pts = [[round(pa[k][0] + t * (pb[k][0] - pa[k][0]), 2),
            round(pa[k][1] + t * (pb[k][1] - pa[k][1]), 2)]
           for k in range(VERTEX_N)]
    return pts


def densify_front(front):
    segs = sorted(front["segments"], key=lambda s: s["date"])
    for s in segs:
        s["source"] = "curated"
    pstart = parse_date(front["period"]["start"])
    pend = parse_date(front["period"]["end"])
    curated_dates = [parse_date(s["date"]) for s in segs]

    # 目标日期 = 人工锚点日期 ∪ 每月 1 号（但与锚点相距 ≤3 天的 1 号丢弃，避免重复）
    target_dates = list(curated_dates)
    for m in month_firsts(pstart, pend):
        if min(abs((m - cd).days) for cd in curated_dates) > 3:
            target_dates.append(m)
    target_dates = sorted(set(target_dates))

    out = []
    for d in target_dates:
        # 命中人工锚点：直接保留
        match = None
        for s in segs:
            if parse_date(s["date"]) == d:
                match = s
                break
        if match is not None:
            out.append(match)
            continue
        # 否则在相邻锚点之间插值
        prev = nxt = None
        for s in segs:
            if parse_date(s["date"]) < d:
                prev = s
            else:
                nxt = s
                break
        if prev is None:
            prev = segs[0]
        if nxt is None:
            nxt = segs[-1]
        dprev = parse_date(prev["date"])
        dnext = parse_date(nxt["date"])
        if prev is nxt or dprev == dnext:
            pts = resample(prev["points"], VERTEX_N)
            note = "战线维持（无重大变动）"
        else:
            span = (dnext - dprev).days
            t = max(0.0, min(1.0, (d - dprev).days / span))
            pts = lerp_seg(prev, nxt, t)
            note = "逐月插值估计（锚点间平滑过渡）"
        out.append({
            "date": d.isoformat(),
            "note": note,
            "keyBattles": [],
            "points": pts,
            "source": "interpolated",
        })

    out.sort(key=lambda s: s["date"])
    front["segments"] = out
    return front


def main():
    with open(SEED_FRONTLINES, "r", encoding="utf-8") as f:
        fronts = json.load(f)
    for fr in fronts:
        densify_front(fr)
    with open(DENSE_FRONTLINES, "w", encoding="utf-8") as f:
        json.dump(fronts, f, ensure_ascii=False, indent=2)
    total = sum(len(fr["segments"]) for fr in fronts)
    print(f"[DENSIFY] fronts={len(fronts)} total_segments={total}")
    for fr in fronts:
        cur = sum(1 for s in fr["segments"] if s.get("source") == "curated")
        itp = sum(1 for s in fr["segments"] if s.get("source") == "interpolated")
        print(f"  {fr['id']}: {len(fr['segments'])} segs (curated={cur}, interpolated={itp})")


if __name__ == "__main__":
    main()
