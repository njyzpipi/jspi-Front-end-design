// 战线几何的纯数学工具：输入 [纬度, 经度] 点列，返回同样格式的点列。
// 与 Cesium 解耦，便于单元测试和在其它地图渲染器中复用。
const KM_PER_DEGREE = 111.32;

export function longitudeDelta(value, origin) {
  return ((value - origin + 540) % 360) - 180;
}

export function normalizeLongitude(value) {
  return ((value + 540) % 360) - 180;
}

export function crossesDateLine(points) {
  return points.some((point, index) => index > 0 && Math.abs(point[1] - points[index - 1][1]) > 180);
}

// 在两个战线节点之间插值，t=0 为旧位置，t=1 为新位置。
export function interpolateFrontline(previous, current, t) {
  const count = 40;
  const from = resampleFrontline(previous, count);
  const to = resampleFrontline(current, count);
  return from.map(([latitude, longitude], index) => [
    latitude + (to[index][0] - latitude) * t,
    normalizeLongitude(longitude + longitudeDelta(to[index][1], longitude) * t)
  ]);
}

// 沿线等距重采样，便于比较两个不同节点数的战线。
export function resampleFrontline(points, count) {
  const meanLatitude = points.reduce((sum, point) => sum + point[0], 0) / points.length;
  const longitudeScale = Math.max(0.2, Math.cos(meanLatitude * Math.PI / 180));
  const distances = [0];
  for (let index = 1; index < points.length; index += 1) {
    const [previousLatitude, previousLongitude] = points[index - 1];
    const [latitude, longitude] = points[index];
    distances.push(distances[index - 1] + Math.hypot(
      (latitude - previousLatitude) * KM_PER_DEGREE,
      (longitude - previousLongitude) * longitudeScale * KM_PER_DEGREE
    ));
  }
  const totalDistance = distances.at(-1);
  if (!totalDistance) return Array.from({ length: count }, () => points[0]);
  return Array.from({ length: count }, (_, index) => {
    const target = totalDistance * index / (count - 1);
    let segment = 0;
    while (segment < distances.length - 2 && distances[segment + 1] < target) segment += 1;
    const segmentLength = distances[segment + 1] - distances[segment];
    const progress = segmentLength ? (target - distances[segment]) / segmentLength : 0;
    return [
      points[segment][0] + (points[segment + 1][0] - points[segment][0]) * progress,
      points[segment][1] + (points[segment + 1][1] - points[segment][1]) * progress
    ];
  });
}

export function frontlinePointDistance(left, right) {
  const meanLatitude = (left[0] + right[0]) / 2 * Math.PI / 180;
  return Math.hypot(
    (right[0] - left[0]) * KM_PER_DEGREE,
    longitudeDelta(right[1], left[1]) * Math.cos(meanLatitude) * KM_PER_DEGREE
  );
}

export function averageFrontlineShift(previous, current) {
  return previous.reduce((sum, point, index) => sum + frontlinePointDistance(point, current[index]), 0) / previous.length;
}

// 沿战线法线方向平移指定公里数，用于绘制粗略控制带。
export function offsetFrontline(points, distanceKm) {
  return points.map(([latitude, longitude], index) => {
    const before = points[Math.max(0, index - 1)];
    const after = points[Math.min(points.length - 1, index + 1)];
    const cosine = Math.max(0.2, Math.cos(latitude * Math.PI / 180));
    const east = longitudeDelta(after[1], before[1]) * cosine;
    const north = after[0] - before[0];
    const length = Math.hypot(east, north) || 1;
    return [
      latitude + east / length * distanceKm / KM_PER_DEGREE,
      normalizeLongitude(longitude - north / length * distanceKm / (KM_PER_DEGREE * cosine))
    ];
  });
}
