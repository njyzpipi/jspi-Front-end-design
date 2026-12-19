// 从 Natural Earth 1:10m Admin-1 界线（SHP）生成网页使用的紧凑折线数据。
//
// 下载：https://naciscdn.org/naturalearth/10m/cultural/ne_10m_admin_1_states_provinces_lines.zip
// 许可：Natural Earth 为公有领域（public domain）。
//
// 用法：
//   node scripts/build-admin-lines.mjs path/to/ne_10m_admin_1_states_provinces_lines.shp
//
// 说明：这是现代一级行政区界线，只作地理参照，不随历史年份变化，
// 也不代表 1937–1945 年的实际行政区划。脚本只读取 SHP 的线几何，
// 不依赖 DBF 属性；短线段会先按端点合并，再做 Douglas–Peucker 抽稀，
// 以减少 Cesium 中的折线数量和下载体积。
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const input = resolve(process.argv[2] ?? '.tmpdata/ne10lines/ne_10m_admin_1_states_provinces_lines.shp');
const output = resolve('assets/world/historical/admin1-lines.json');
const EPSILON = 0.01; // 经纬度度数，约 1.1 km；虚线本身很淡，不需要更高精度。
const DIGITS = 3;     // 约 110 m，避免同一根线的相邻顶点被四舍五入成同一个点。

// 读取 ESRI Shapefile 的 PolyLine / PolyLineZ 记录。这里只需要 X/Y，
// 因此跳过 Z/M 数组，也不解析 .dbf 属性表。
function readPolylineShapefile(buffer) {
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength);
  const fileLength = view.getInt32(24, false) * 2;
  const lines = [];
  let offset = 100;
  while (offset + 8 <= Math.min(fileLength, buffer.length)) {
    const contentLength = view.getInt32(offset + 4, false) * 2;
    const content = offset + 8;
    const shapeType = view.getInt32(content, true);
    if (shapeType === 3 || shapeType === 13) {
      const numParts = view.getInt32(content + 36, true);
      const numPoints = view.getInt32(content + 40, true);
      const partsStart = content + 44;
      const pointsStart = partsStart + numParts * 4;
      const parts = [];
      for (let index = 0; index < numParts; index++) {
        parts.push(view.getInt32(partsStart + index * 4, true));
      }
      parts.push(numPoints);
      for (let part = 0; part < numParts; part++) {
        const line = [];
        for (let point = parts[part]; point < parts[part + 1]; point++) {
          const base = pointsStart + point * 16;
          line.push([view.getFloat64(base, true), view.getFloat64(base + 8, true)]);
        }
        if (line.length >= 2) lines.push(line);
      }
    }
    offset = content + contentLength;
  }
  return lines;
}

function endpointKey(point) {
  return point[0].toFixed(4) + ',' + point[1].toFixed(4);
}

// 数据集把一条行政区界线拆成很多两三点的短线段。先按端点连成完整折线，
// 否则 45000 条短折线会给 Cesium 带来大量绘制项。
function mergeSegments(segments) {
  const endpointMap = new Map();
  segments.forEach((line, index) => {
    for (const end of [0, 1]) {
      const key = endpointKey(end === 0 ? line[0] : line[line.length - 1]);
      if (!endpointMap.has(key)) endpointMap.set(key, []);
      endpointMap.get(key).push({ index, end });
    }
  });
  const used = new Uint8Array(segments.length);
  const merged = [];
  const extend = (points, key) => {
    let current = key;
    for (;;) {
      const next = (endpointMap.get(current) ?? []).find(item => !used[item.index]);
      if (!next) return;
      used[next.index] = 1;
      const line = segments[next.index];
      const ordered = next.end === 0 ? line : [...line].reverse();
      points.push(...ordered.slice(1));
      current = endpointKey(ordered[ordered.length - 1]);
    }
  };
  // 先从端点（度数不为 2 的节点）出发，避免在路口把线接错方向。
  for (const [key, items] of endpointMap) {
    if (items.length === 2) continue;
    for (const item of items) {
      if (used[item.index]) continue;
      used[item.index] = 1;
      const line = segments[item.index];
      const ordered = item.end === 0 ? line : [...line].reverse();
      const points = [...ordered];
      extend(points, endpointKey(ordered[ordered.length - 1]));
      merged.push(points);
    }
  }
  // 剩下的都是闭合环，从任意一段开始即可。
  for (let index = 0; index < segments.length; index++) {
    if (used[index]) continue;
    used[index] = 1;
    const points = [...segments[index]];
    extend(points, endpointKey(points[points.length - 1]));
    merged.push(points);
  }
  return merged;
}

function distanceToSegment(point, start, end) {
  const dx = end[0] - start[0];
  const dy = end[1] - start[1];
  const lengthSquared = dx * dx + dy * dy;
  if (!lengthSquared) return Math.hypot(point[0] - start[0], point[1] - start[1]);
  const t = Math.max(0, Math.min(1,
    ((point[0] - start[0]) * dx + (point[1] - start[1]) * dy) / lengthSquared));
  return Math.hypot(point[0] - (start[0] + t * dx), point[1] - (start[1] + t * dy));
}

function simplify(points, epsilon) {
  if (points.length <= 2) return points;
  let farthest = 0;
  let index = 0;
  for (let cursor = 1; cursor < points.length - 1; cursor++) {
    const distance = distanceToSegment(points[cursor], points[0], points[points.length - 1]);
    if (distance > farthest) {
      farthest = distance;
      index = cursor;
    }
  }
  if (farthest <= epsilon) return [points[0], points[points.length - 1]];
  const head = simplify(points.slice(0, index + 1), epsilon);
  const tail = simplify(points.slice(index), epsilon);
  return [...head.slice(0, -1), ...tail];
}

const shapefile = readFileSync(input);
const segments = readPolylineShapefile(shapefile);
const merged = mergeSegments(segments);
const lines = merged
  .map(line => simplify(line, EPSILON)
    .flatMap(([longitude, latitude]) => [
      Number(longitude.toFixed(DIGITS)),
      Number(latitude.toFixed(DIGITS)),
    ]))
  .filter(line => line.length >= 4);

const payload = {
  source: 'Natural Earth 1:10m Admin-1 boundary lines (v5.1.0)',
  sourceUrl: 'https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-admin-1-states-provinces/',
  license: 'Public domain',
  note: '现代一级行政区界线，仅作地理参照，不随历史年份变化，不代表 1937–1945 年的实际行政区划。',
  generatedAt: new Date().toISOString().slice(0, 10),
  lines,
};
writeFileSync(output, JSON.stringify(payload));
const points = lines.reduce((sum, line) => sum + line.length / 2, 0);
console.log(`行政区划参照：${lines.length} 条折线 / ${points} 个点 → ${output}`);
console.log(`文件大小：${(readFileSync(output).length / 1048576).toFixed(2)} MB`);
