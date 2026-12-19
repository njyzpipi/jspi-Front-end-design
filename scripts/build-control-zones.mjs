// 从人工整理的战线节点生成控制带面：每条战线缓冲区与当年 CShapes 陆地相交，
// 用 Turf 裁掉海面，输出可被 Cesium 直接绘制的多边形。
import { readFileSync, writeFileSync } from 'node:fs';
import vm from 'node:vm';
import * as turf from '@turf/turf';

const root = new URL('../', import.meta.url);
const fronts = JSON.parse(readFileSync(new URL('data/dataset/frontlines.json', root), 'utf8'));
const sandbox = { window: {} };
vm.runInNewContext(readFileSync(new URL('assets/world/historical/cshapes_wwii.js', root), 'utf8'), sandbox);
const historical = sandbox.window.ORBIT_HISTORICAL_BOUNDARIES;

const landCache = new Map();
function landFor(date) {
  const year = date.slice(0, 4);
  if (landCache.has(year)) return landCache.get(year);
  const features = historical.features.filter(feature => feature.from <= date && feature.to >= date);
  const polygons = [];
  for (const feature of features) {
    for (const ring of feature.rings) {
      if (ring.length < 8) continue;
      const coordinates = [];
      for (let index = 0; index < ring.length; index += 2) coordinates.push([ring[index], ring[index + 1]]);
      if (coordinates[0][0] !== coordinates.at(-1)[0] || coordinates[0][1] !== coordinates.at(-1)[1]) coordinates.push(coordinates[0]);
      polygons.push(turf.polygon([coordinates]));
    }
  }
  const land = turf.union(turf.featureCollection(polygons));
  landCache.set(year, land);
  return land;
}

const zones = [];
for (const front of fronts) {
  const curated = front.segments.filter(segment => segment.source === 'curated' && segment.points.length > 1);
  for (const segment of curated) {
    const line = turf.lineString(segment.points.map(([lat, lng]) => [lng, lat]));
    const buffer = turf.buffer(line, 75, { units: 'kilometers' });
    let clipped;
    try {
      clipped = turf.intersect(turf.featureCollection([buffer, landFor(segment.date)]));
    } catch {
      clipped = null;
    }
    if (!clipped) continue;
    const simplified = turf.simplify(clipped, { tolerance: 0.08, highQuality: false });
    const polygons = simplified.geometry.type === 'Polygon' ? [simplified.geometry.coordinates] : simplified.geometry.coordinates;
    zones.push({
      id: front.id + '-' + segment.date,
      frontId: front.id,
      name: front.nameZh + ' · 控制带',
      date: segment.date,
      source: segment.source,
      points: polygons.map(rings => rings.map(ring => ring.map(([lng, lat]) => [Number(lng.toFixed(3)), Number(lat.toFixed(3))])))
    });
  }
}

const output = {
  source: historical.source,
  license: historical.license,
  note: '人工战线节点 75 公里缓冲与当年 CShapes 陆地相交后的示意控制带，不表示精确占领范围。',
  zones
};
writeFileSync(new URL('assets/world/historical/control_zones.json', root), JSON.stringify(output));
console.log('control zones:', zones.length, 'points:', zones.reduce((sum, zone) => sum + zone.points.flat(3).length / 2, 0));
