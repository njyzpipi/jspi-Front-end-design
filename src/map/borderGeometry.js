// 月度国界线的差分与插值。CShapes 的 landBorders 是 [lon, lat, lon, lat, ...] 的折线数组；
// 相邻月份大多数线段完全相同，只有少数线段因兼并、割让或占领而移动、消失或新增。
// 这里先按完全相同的折线做哈希匹配，再对剩余线段按质心和端点距离配对。

const EARTH_RADIUS_KM = 6371;

function toRadians(value) {
  return value * Math.PI / 180;
}

export function haversineKm(a, b) {
  const dLat = toRadians(b[1] - a[1]);
  const dLon = toRadians(b[0] - a[0]);
  const lat1 = toRadians(a[1]);
  const lat2 = toRadians(b[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function lineSignature(line) {
  let hash = 2166136261;
  for (let index = 0; index < line.length; index += 1) {
    // 量化到约 10 米，消除浮点尾差，同时保留真实边界差异。
    hash ^= Math.round(line[index] * 10000);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function lineCentroid(line) {
  let lon = 0;
  let lat = 0;
  let count = 0;
  for (let index = 0; index < line.length; index += 2) {
    lon += line[index];
    lat += line[index + 1];
    count += 1;
  }
  return count ? [lon / count, lat / count] : [0, 0];
}

export function lineEndpoints(line) {
  if (line.length < 4) return null;
  return [[line[0], line[1]], [line[line.length - 2], line[line.length - 1]]];
}

export function crossesAntimeridian(line) {
  for (let index = 2; index < line.length; index += 2) {
    if (Math.abs(line[index] - line[index - 2]) > 180) return true;
  }
  return false;
}

export function lineLengthKm(line) {
  let total = 0;
  for (let index = 2; index < line.length; index += 2) {
    total += haversineKm([line[index - 2], line[index - 1]], [line[index], line[index + 1]]);
  }
  return total;
}

// 按弧长等距重采样，输出固定点数的折线，便于逐帧插值。
export function resampleLine(line, count = 64) {
  const points = [];
  for (let index = 0; index < line.length; index += 2) points.push([line[index], line[index + 1]]);
  if (points.length < 2) return line.slice();
  const lengths = [0];
  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const meanLat = toRadians((previous[1] + current[1]) / 2);
    const dx = (current[0] - previous[0]) * Math.cos(meanLat);
    const dy = current[1] - previous[1];
    lengths.push(lengths[index - 1] + Math.hypot(dx, dy));
  }
  const total = lengths.at(-1);
  if (!(total > 0)) return new Array(count).fill(points[0]).flat();
  const output = [];
  let cursor = 0;
  for (let step = 0; step < count; step += 1) {
    const target = total * step / (count - 1);
    while (cursor < lengths.length - 2 && lengths[cursor + 1] < target) cursor += 1;
    const span = lengths[cursor + 1] - lengths[cursor];
    const ratio = span > 0 ? Math.min(1, Math.max(0, (target - lengths[cursor]) / span)) : 0;
    const start = points[cursor];
    const end = points[cursor + 1] ?? start;
    output.push(start[0] + (end[0] - start[0]) * ratio, start[1] + (end[1] - start[1]) * ratio);
  }
  return output;
}

export function interpolateLine(from, to, progress) {
  const t = Math.min(1, Math.max(0, progress));
  if (from.length !== to.length) return to.slice();
  const output = new Array(from.length);
  for (let index = 0; index < from.length; index += 1) {
    output[index] = from[index] + (to[index] - from[index]) * t;
  }
  return output;
}

export function reverseLine(line) {
  const output = [];
  for (let index = line.length - 2; index >= 0; index -= 2) {
    output.push(line[index], line[index + 1]);
  }
  return output;
}

// 匹配两期国界。返回：
//   kept    下一期中原样保留的线段索引
//   pairs   需要形变的线段 { from, to, reverse }
//   removed 上一期消失的线段
//   added   下一期新增的线段
// 无法可靠配对的线段不做强行形变，避免把两条无关国界连成一条乱线。
export function matchBorderLines(previous, next, options = {}) {
  const threshold = options.threshold ?? 620;
  const previousKeys = previous.map(lineSignature);
  const nextKeys = next.map(lineSignature);
  const nextByKey = new Map();
  nextKeys.forEach((key, index) => {
    nextByKey.set(key, [...(nextByKey.get(key) ?? []), index]);
  });
  const kept = [];
  const previousMatched = new Set();
  const nextMatched = new Set();
  previousKeys.forEach((key, index) => {
    const candidates = nextByKey.get(key);
    const match = candidates?.find(candidate => !nextMatched.has(candidate));
    if (match == null) return;
    kept.push(match);
    previousMatched.add(index);
    nextMatched.add(match);
  });

  // 跨日期变更线的折线仍保留在 removed/added 中做淡入淡出，
  // 只是不参与几何配对，避免插值出横穿地球的线。
  const remainingPrevious = previous
    .map((line, index) => ({ line, index }))
    .filter(item => !previousMatched.has(item.index));
  const remainingNext = next
    .map((line, index) => ({ line, index }))
    .filter(item => !nextMatched.has(item.index));

  const previousInfo = remainingPrevious.map(({ line, index }) => ({
    line, index,
    centroid: lineCentroid(line),
    endpoints: lineEndpoints(line),
    length: lineLengthKm(line)
  }));
  const nextInfo = remainingNext.map(({ line, index }) => ({
    line, index,
    centroid: lineCentroid(line),
    endpoints: lineEndpoints(line),
    length: lineLengthKm(line)
  }));

  const candidates = [];
  for (const from of previousInfo) {
    for (const to of nextInfo) {
      if (crossesAntimeridian(from.line) || crossesAntimeridian(to.line)) continue;
      const centroidDistance = haversineKm(from.centroid, to.centroid);
      if (centroidDistance > threshold) continue;
      const ratio = from.length > 0 && to.length > 0 ? from.length / to.length : 1;
      if (ratio < 0.4 || ratio > 2.5) continue;
      if (!from.endpoints || !to.endpoints) continue;
      const straight = haversineKm(from.endpoints[0], to.endpoints[0]) + haversineKm(from.endpoints[1], to.endpoints[1]);
      const reversed = haversineKm(from.endpoints[0], to.endpoints[1]) + haversineKm(from.endpoints[1], to.endpoints[0]);
      const endpointDistance = Math.min(straight, reversed) / 2;
      const score = centroidDistance + endpointDistance * 0.7;
      if (score > threshold) continue;
      candidates.push({ from, to, score, reverse: reversed < straight });
    }
  }
  candidates.sort((left, right) => left.score - right.score);
  const pairs = [];
  const pairedPrevious = new Set();
  const pairedNext = new Set();
  for (const candidate of candidates) {
    if (pairedPrevious.has(candidate.from.index) || pairedNext.has(candidate.to.index)) continue;
    pairedPrevious.add(candidate.from.index);
    pairedNext.add(candidate.to.index);
    pairs.push({
      from: candidate.reverse ? reverseLine(candidate.from.line) : candidate.from.line,
      to: candidate.to.line,
      reverse: candidate.reverse,
      fromIndex: candidate.from.index,
      toIndex: candidate.to.index
    });
  }
  const removed = previousInfo.filter(item => !pairedPrevious.has(item.index)).map(item => item.line);
  const added = nextInfo.filter(item => !pairedNext.has(item.index)).map(item => item.line);
  return { kept, pairs, removed, added };
}
