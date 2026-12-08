"""Build compact, offline WWII border snapshots from the official CShapes 2.0 archive."""

from __future__ import annotations

import json
import math
import struct
import sys
import zipfile
from calendar import monthrange
from collections import defaultdict
from pathlib import Path


YEARS = range(1937, 1946)
SIMPLIFY_TOLERANCE = 0.01
SOURCE_URL = "https://icr.ethz.ch/data/cshapes/"
SOURCE_CITATION = "CShapes 2.0 by Schvitz, Rüegger, Girardin, Cederman, Weidmann, and Gleditsch (2022), ETH Zurich"
SOURCE_LICENSE = "Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International"
SOURCE_LICENSE_URL = "https://creativecommons.org/licenses/by-nc-sa/4.0/"


def read_dbf(data: bytes) -> list[dict[str, str]]:
    record_count = struct.unpack_from("<I", data, 4)[0]
    header_length = struct.unpack_from("<H", data, 8)[0]
    record_length = struct.unpack_from("<H", data, 10)[0]
    fields = []

    for offset in range(32, header_length - 1, 32):
        if data[offset] == 0x0D:
            break
        name = data[offset:offset + 11].split(b"\0", 1)[0].decode("ascii")
        fields.append((name, data[offset + 11], data[offset + 16]))

    records = []
    for index in range(record_count):
        start = header_length + index * record_length
        row = data[start:start + record_length]
        if not row or row[0] == ord("*"):
            records.append({})
            continue

        values = {}
        position = 1
        for name, _field_type, length in fields:
            values[name] = row[position:position + length].decode("latin-1").strip()
            position += length
        records.append(values)

    return records


def point_segment_distance(point, start, end) -> float:
    dx = end[0] - start[0]
    dy = end[1] - start[1]
    if dx == 0 and dy == 0:
        return math.hypot(point[0] - start[0], point[1] - start[1])
    ratio = max(0.0, min(1.0, ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / (dx * dx + dy * dy)))
    nearest = (start[0] + ratio * dx, start[1] + ratio * dy)
    return math.hypot(point[0] - nearest[0], point[1] - nearest[1])


def simplify_open_line(points: list[tuple[float, float]], tolerance: float) -> list[tuple[float, float]]:
    if len(points) <= 2:
        return points

    keep = {0, len(points) - 1}
    pending = [(0, len(points) - 1)]
    while pending:
        start_index, end_index = pending.pop()
        furthest_index = -1
        furthest_distance = tolerance
        for index in range(start_index + 1, end_index):
            distance = point_segment_distance(points[index], points[start_index], points[end_index])
            if distance > furthest_distance:
                furthest_index = index
                furthest_distance = distance
        if furthest_index >= 0:
            keep.add(furthest_index)
            pending.append((start_index, furthest_index))
            pending.append((furthest_index, end_index))

    return [points[index] for index in sorted(keep)]


def join_border_edges(edges):
    neighbors = defaultdict(set)
    for start, end in edges:
        neighbors[start].add(end)
        neighbors[end].add(start)

    visited = set()
    endpoints = [point for point in neighbors if len(neighbors[point]) != 2]
    for start in endpoints + list(neighbors):
        for end in sorted(neighbors[start]):
            if (start, end) in visited:
                continue
            line = [start, end]
            visited.update(((start, end), (end, start)))
            while len(neighbors[end]) == 2:
                following = next(iter(neighbors[end] - {line[-2]}))
                if (end, following) in visited:
                    break
                line.append(following)
                visited.update(((end, following), (following, end)))
                end = following
            yield line


def territory_label(rings):
    # Find a long interior line with clearance above and below for the name.
    ring = max(rings, key=lambda points: abs(sum(
        x * next_y - next_x * y for (x, y), (next_x, next_y) in zip(points, points[1:])
    )))
    latitude = (min(y for _, y in ring) + max(y for _, y in ring)) / 2
    aspect = max(0.25, math.cos(math.radians(latitude)))
    best = None
    best_score = 0
    for angle in (0, -20, 20, -40, 40, -60, 60):
        radians = math.radians(angle)
        cosine, sine = math.cos(radians), math.sin(radians)
        points = [(x * aspect * cosine + y * sine, y * cosine - x * aspect * sine) for x, y in ring]
        low, high = min(y for _, y in points), max(y for _, y in points)
        for step in range(3, 18):
            y = low + (high - low) * step / 20
            cuts = sorted(x1 + (y - y1) / (y2 - y1) * (x2 - x1)
                          for (x1, y1), (x2, y2) in zip(points, points[1:])
                          if (y1 > y) != (y2 > y))
            for left, right in zip(cuts[::2], cuts[1::2]):
                width = right - left
                score = min(width, 5 * min(y - low, high - y)) * (1 - abs(angle) / 240)
                if score > best_score:
                    x = (left + right) / 2
                    best_score = score
                    best = [(x * cosine - y * sine) / aspect, x * sine + y * cosine, width, angle]
    return [round(value, 4) for value in best] if best else None


def land_borders(features, date):
    edge_owners = defaultdict(lambda: (set(), set()))
    for feature, rings in features:
        if not feature["from"] <= date <= feature["to"]:
            continue
        owner = (feature["code"], feature["name"])
        for ring in rings:
            points = [(round(lon, 7), round(lat, 7)) for lon, lat in ring]
            for start, end in zip(points, points[1:]):
                if start == end or abs(start[0] - end[0]) > 180:
                    continue
                if start[0] == end[0] and abs(start[0]) == 180:
                    continue
                if start < end:
                    edge_owners[start, end][0].add(owner)
                else:
                    edge_owners[end, start][1].add(owner)

    borders = defaultdict(list)
    for edge, (forward, reverse) in edge_owners.items():
        # Shapefile rings place their territory on the same side of each directed edge.
        # A land border has a different territory on each side.
        if len(forward) == len(reverse) == 1 and forward != reverse:
            borders[tuple(sorted(forward | reverse))].append(edge)

    lines = []
    for edges in borders.values():
        for line in join_border_edges(edges):
            simplified = simplify_open_line(line, SIMPLIFY_TOLERANCE)
            lines.append([round(value, 6) for point in simplified for value in point])
    return lines


def read_shapefile_records(data: bytes):
    offset = 100
    while offset + 8 <= len(data):
        _record_number, content_words = struct.unpack_from(">2i", data, offset)
        content_start = offset + 8
        content_length = content_words * 2
        record = data[content_start:content_start + content_length]
        if len(record) < 44:
            yield []
            offset = content_start + content_length
            continue

        shape_type = struct.unpack_from("<i", record, 0)[0]
        if shape_type not in (5, 15, 25):
            yield []
            offset = content_start + content_length
            continue

        part_count, point_count = struct.unpack_from("<2i", record, 36)
        parts_start = 44
        point_start = parts_start + part_count * 4
        part_indexes = list(struct.unpack_from(f"<{part_count}i", record, parts_start))
        all_points = [struct.unpack_from("<2d", record, point_start + index * 16) for index in range(point_count)]
        rings = []
        for index, ring_start in enumerate(part_indexes):
            ring_end = part_indexes[index + 1] if index + 1 < len(part_indexes) else point_count
            ring = all_points[ring_start:ring_end]
            if len(ring) >= 4:
                rings.append(ring)
        yield rings
        offset = content_start + content_length


def build_border_snapshots(features):
    borders = []
    snapshots = {}
    indexes = {}
    for year in YEARS:
        for month in range(1, 13):
            date = f"{year}{month:02}{monthrange(year, month)[1]:02}"
            active = tuple(index for index, (feature, _) in enumerate(features)
                           if feature["from"] <= date <= feature["to"])
            if active not in indexes:
                indexes[active] = len(borders)
                borders.append(land_borders(features, date))
            snapshots[date[:6]] = indexes[active]
    return borders, snapshots


def build_archive(source_archive: Path, output_file: Path) -> None:
    with zipfile.ZipFile(source_archive) as archive:
        dbf_name = next(name for name in archive.namelist() if name.lower().endswith(".dbf"))
        shp_name = next(name for name in archive.namelist() if name.lower().endswith(".shp"))
        properties = read_dbf(archive.read(dbf_name))
        shapes = list(read_shapefile_records(archive.read(shp_name)))

    if len(properties) != len(shapes):
        raise RuntimeError(f"CShapes table has {len(properties)} records but geometry has {len(shapes)}")

    features = []
    for row, rings in zip(properties, shapes):
        if not row or not rings:
            continue
        start = row["gwsdate"]
        end = row["gwedate"]
        if not start.isdigit() or not end.isdigit() or int(start[:4]) > 1945 or int(end[:4]) < 1937:
            continue
        features.append(({
            "name": row["cntry_name"],
            "code": row["gwcode"],
            "from": start,
            "to": end,
            "capital": [float(row["caplong"]), float(row["caplat"])],
            "capitalName": row["capname"],
        }, rings))

    borders, snapshots = build_border_snapshots(features)
    map_features = []
    for feature, rings in features:
        simplified = [simplify_open_line(ring, 0.045) for ring in rings]
        map_features.append(dict(feature, label=territory_label(simplified), rings=[
            [round(value, 4) for point in ring for value in point] for ring in simplified
        ]))
    output = {
        "source": SOURCE_CITATION,
        "sourceUrl": SOURCE_URL,
        "license": SOURCE_LICENSE,
        "licenseUrl": SOURCE_LICENSE_URL,
        "years": list(YEARS),
        "features": map_features,
        "landBorders": borders,
        "snapshots": snapshots,
    }
    output_file.parent.mkdir(parents=True, exist_ok=True)
    output_file.write_text(
        "window.ORBIT_HISTORICAL_BOUNDARIES = "
        + json.dumps(output, ensure_ascii=False, separators=(",", ":"))
        + ";\n",
        encoding="utf-8",
    )
    print(f"Wrote {len(features)} historical state periods to {output_file} ({output_file.stat().st_size:,} bytes)")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        raise SystemExit("Usage: python scripts/build_historical_boundaries.py CShapes-2.0.zip output.js")
    build_archive(Path(sys.argv[1]), Path(sys.argv[2]))
