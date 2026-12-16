import { territorialChanges } from './territorial-changes.js';
import { atlasFaction, factionColor } from './factions.js';

// 中性底图只提供“陆地”这一层信息，避免国名配色被误读成阵营。
// 阵营模式才按轴心 / 盟军 / 共产国际 / 中立着色。
const neutralFill = '#9c9079';
function atlasFillColor(name, date, fillMode) {
  return fillMode === 'faction' ? factionColor(atlasFaction(name, date)) : neutralFill;
}
function atlasFillAlpha(fillMode) {
  // 钢铁雄心式政治地图：国家颜色要一眼能分辨，同时保留地形明暗。
  // 政治地图用接近实色的覆盖，地形地图只铺一层薄薄的羊皮纸色。
  return fillMode === 'faction' ? '78' : '5c';
}
function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}
function mixRgb(rgb, target, amount) {
  return rgb.map((channel, index) => Math.round(channel + (target[index] - channel) * amount));
}
// 细颗粒纸纹：整张底图共用一张缓存的噪声瓦片，只在每月绘制时平铺一次。
// 纯色填色加上极轻的颗粒后，才像印刷地图而不是塑料色块。
let atlasGrainTile;
function paperGrainTile() {
  if (atlasGrainTile) return atlasGrainTile;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const context = canvas.getContext('2d');
  const image = context.createImageData(size, size);
  let seed = 0x2f6e2b1;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let index = 0; index < image.data.length; index += 4) {
    const value = 118 + Math.round(random() * 76);
    image.data[index] = value;
    image.data[index + 1] = value - 3;
    image.data[index + 2] = value - 9;
    image.data[index + 3] = 24 + Math.round(random() * 30);
  }
  context.putImageData(image, 0, 0);
  atlasGrainTile = canvas;
  return canvas;
}
// Generalized country-level occupation states. Each country holds one or more
// [from, to, occupier] ranges. These hatches show who held the country as a
// whole; the separate frontline layer shows changing military control.
export const atlasOccupations = {
  'Denmark': [['19400409', '19450504', 'Germany (Prussia)']],
  'Norway': [['19400610', '19450508', 'Germany (Prussia)']],
  'Netherlands': [['19400515', '19450505', 'Germany (Prussia)']],
  'Belgium': [['19400528', '19440903', 'Germany (Prussia)']],
  'Luxembourg': [['19400510', '19440910', 'Germany (Prussia)']],
  'Greece': [['19410427', '19450508', 'Germany (Prussia)']],
  'Yugoslavia': [['19410417', '19450508', 'Germany (Prussia)']],
  'Hungary': [
    ['19440319', '19450404', 'Germany (Prussia)'],
    ['19450404', '19450509', 'Russia (Soviet Union)'],
  ],
  'Poland': [
    ['19390928', '19450117', 'Germany (Prussia)'],
    ['19450117', '19450507', 'Russia (Soviet Union)'],
  ],
  'Estonia': [
    ['19400617', '19410704', 'Russia (Soviet Union)'],
    ['19410705', '19440922', 'Germany (Prussia)'],
    ['19440922', '19450508', 'Russia (Soviet Union)'],
  ],
  'Latvia': [
    ['19400617', '19410704', 'Russia (Soviet Union)'],
    ['19410705', '19441013', 'Germany (Prussia)'],
    ['19441013', '19450508', 'Russia (Soviet Union)'],
  ],
  'Lithuania': [
    ['19400615', '19410622', 'Russia (Soviet Union)'],
    ['19410622', '19441013', 'Germany (Prussia)'],
    ['19441013', '19450508', 'Russia (Soviet Union)'],
  ],
  'Albania': [['19430908', '19441129', 'Germany (Prussia)']],
  'Tunisia': [['19421117', '19430513', 'Germany (Prussia)']],
  'Romania': [['19440823', '19450512', 'Russia (Soviet Union)']],
  'Bulgaria': [['19440908', '19450509', 'Russia (Soviet Union)']],
};
export const atlasShortNames = {
  'Russia (Soviet Union)': '苏联', 'Germany (Prussia)': '德国', 'France': '法国',
  'United Kingdom': '英国', 'United States of America': '美国', 'Italy/Sardinia': '意大利',
  'Poland': '波兰', 'Japan': '日本', 'Norway': '挪威', 'Netherlands': '荷兰',
  'Denmark': '丹麦', 'Czechoslovakia': '捷克斯洛伐克', 'Finland': '芬兰',
  'Sweden': '瑞典', 'Spain': '西班牙', 'Egypt': '埃及', 'Romania': '罗马尼亚',
  'Rumania': '罗马尼亚', 'Turkey (Ottoman Empire)': '土耳其',
  'China': '中华民国', 'Belgium': '比利时', 'Austria': '奥地利', 'Greece': '希腊',
  'German Federal Republic': '德国',
};
// 随历史截面变化的短标签；返回空字符串表示该政权在此年份不单独标注。
// 未列出的国家返回 undefined，由调用方使用静态名称兜底。
export const atlasYearLabels = {
  'France': (year, month) => year >= 1940 && year <= 1943 ? (year === 1940 && month < 7 ? '法国' : '维希法国') : '法国',
  'Germany (Prussia)': year => year === 1945 ? '盟占德国' : '德国',
  'German Federal Republic': year => year === 1945 ? '盟占德国' : '德国',
  'Austria': (year, month) => year < 1938 || (year === 1938 && month < 3) ? '奥地利' : year <= 1944 ? '' : '奥地利',
  'Poland': year => year >= 1939 && year <= 1944 ? '波兰（被占）' : '波兰',
  'Czechoslovakia': year => year >= 1939 && year <= 1944 ? '' : '捷克斯洛伐克',
  'Albania': year => year >= 1939 && year <= 1943 ? '阿尔巴尼亚（意占）' : '阿尔巴尼亚',
};
export function atlasYearLabel(name, year, month = 12) {
  return atlasYearLabels[name]?.(year, month);
}
const principalAtlasStates = new Set([
  'China', 'Japan', 'Germany (Prussia)', 'German Federal Republic', 'Russia (Soviet Union)',
  'United States of America', 'United Kingdom', 'France', 'Italy/Sardinia',
]);
const regionalAtlasStates = new Set([
  'Canada', 'Mexico', 'Brazil', 'Argentina', 'Chile', 'Poland', 'Spain', 'Portugal',
  'Czechoslovakia', 'Austria', 'Belgium', 'Netherlands', 'Yugoslavia', 'Rumania',
  'Finland', 'Sweden', 'Norway', 'Denmark', 'Greece', 'Hungary', 'Bulgaria',
  'Turkey (Ottoman Empire)', 'Egypt', 'South Africa', 'Iran (Persia)', 'Iraq',
  'India', 'Mongolia', 'Korea', 'Thailand', 'Philippines', 'Indonesia', 'Australia', 'New Zealand',
]);
// Additional positions keep large countries readable when their middle falls outside the map.
const atlasNamePositions = {
  'Russia (Soviet Union)': [[40, 56, 20, 0], [62, 57, 34, 0], [103, 61, 46, 0], [132, 61, 25, 0]],
  'China': [[104, 35, 18, 0], [114, 32, 12, 0]],
  'United States of America': [[-99, 39, 34, 0], [-83, 36, 15, 30], [-113, 39, 14, 0]],
  'United Kingdom': [[-2.2, 53.8, 4.1, 55], [-3.9, 56.0, 3.8, 50]],
  'Japan': [[137.5, 36.3, 5.5, 28], [133.5, 34.8, 5.0, 25]],
  'German Federal Republic': [[10.2, 50.6, 8.2, 0], [10, 48.8, 6, 0]],
};
const atlasCanvasWidth = 4096;

// 奇偶规则点在多边形内测试，支持 CShapes 的多环（含飞地/孔洞）结构。
export function pointInRings(lon, lat, rings) {
  let inside = false;
  for (const ring of rings) {
    for (let index = 0, previous = ring.length - 2; index < ring.length; previous = index, index += 2) {
      const x = ring[index], y = ring[index + 1];
      const previousX = ring[previous], previousY = ring[previous + 1];
      if ((y > lat) !== (previousY > lat) &&
          lon < (previousX - x) * (lat - y) / (previousY - y) + x) inside = !inside;
    }
  }
  return inside;
}

function pathForRings(rings, toX, toY) {
  const area = new Path2D();
  for (const ring of rings) {
    if (ring.length < 8) continue;
    area.moveTo(toX(ring[0]), toY(ring[1]));
    for (let index = 2; index < ring.length; index += 2) area.lineTo(toX(ring[index]), toY(ring[index + 1]));
    area.closePath();
  }
  return area;
}

// 点到多边形边界的距离测试，用于识别“贴着兼并方”的内部边界。
// 经纬度在这里直接当作平面坐标；中欧纬度下误差远小于容差本身。
function pointNearRings(lon, lat, rings, tolerance) {
  const limit = tolerance * tolerance;
  for (const ring of rings) {
    for (let index = 2; index < ring.length; index += 2) {
      const x1 = ring[index - 2], y1 = ring[index - 1];
      const x2 = ring[index], y2 = ring[index + 1];
      const dx = x2 - x1, dy = y2 - y1;
      const lengthSquared = dx * dx + dy * dy || 1;
      const t = Math.max(0, Math.min(1, ((lon - x1) * dx + (lat - y1) * dy) / lengthSquared));
      const distanceX = lon - (x1 + t * dx);
      const distanceY = lat - (y1 + t * dy);
      if (distanceX * distanceX + distanceY * distanceY <= limit) return true;
    }
  }
  return false;
}

function ringsBounds(rings) {
  let minLon = 180, minLat = 90, maxLon = -180, maxLat = -90;
  for (const ring of rings) {
    for (let index = 0; index < ring.length; index += 2) {
      minLon = Math.min(minLon, ring[index]);
      maxLon = Math.max(maxLon, ring[index]);
      minLat = Math.min(minLat, ring[index + 1]);
      maxLat = Math.max(maxLat, ring[index + 1]);
    }
  }
  return [minLon, minLat, maxLon, maxLat];
}

// 判断一条边界是否位于“被兼并地区”和“兼并方”之间，是则应从旧国界中移除。
function isInternalAnnexBorder(start, end, overlayRings, overlayBounds, occupierRings, occupierBounds) {
  if (!occupierRings.length) return false;
  const middleLon = (start[0] + end[0]) / 2;
  const middleLat = (start[1] + end[1]) / 2;
  // 先用包围盒排除全球范围内的绝大多数边界段，避免逐段扫描上万个顶点。
  if (middleLon < overlayBounds[0] - 0.16 || middleLon > overlayBounds[2] + 0.16 ||
      middleLat < overlayBounds[1] - 0.16 || middleLat > overlayBounds[3] + 0.16) return false;
  if (middleLon < occupierBounds[0] - 0.2 || middleLon > occupierBounds[2] + 0.2 ||
      middleLat < occupierBounds[1] - 0.2 || middleLat > occupierBounds[3] + 0.2) return false;
  const onOverlay = pointInRings(middleLon, middleLat, overlayRings) ||
    pointNearRings(middleLon, middleLat, overlayRings, 0.08);
  if (!onOverlay) return false;
  return pointInRings(middleLon, middleLat, occupierRings) ||
    pointNearRings(middleLon, middleLat, occupierRings, 0.15);
}

function changeRings(change, featureByName) {
  if (change.rings?.length) return change.rings;
  return (change.countries ?? []).flatMap(name => featureByName.get(name)?.rings ?? []);
}

function changeSourceRings(change, featureByName, fallback) {
  const rings = (change.countries ?? []).flatMap(name => featureByName.get(name)?.rings ?? []);
  return rings.length ? rings : fallback;
}

// 矢量国界与纹理使用同一套兼并判断。CShapes 的 landBorders 在德奥合并、
// 德国吞并捷克后仍保留旧国界，需要在绘制前把兼并区内部的线段剔除；
// 被剔除的折线按剩余部分拆成多条，保证其他国界不受影响。
export function filterLandBordersForChanges(landBorders, date, features) {
  const featuresByName = featureByName(features);
  const activeChanges = territorialChanges
    .filter(change => date >= change.from && date <= change.to)
    .map(change => ({ change, rings: changeRings(change, featuresByName) }))
    .filter(item => item.rings.length && item.change.kind === 'annex');
  if (!activeChanges.length) return landBorders;
  const overlays = activeChanges.map(({ change, rings }) => {
    const sourceRings = changeSourceRings(change, featuresByName, rings);
    const occupierRings = [
      ...(featuresByName.get(change.occupier)?.rings ?? []),
      ...activeChanges
        .filter(other => other.change.id !== change.id && other.change.occupier === change.occupier)
        .flatMap(other => other.rings)
    ];
    return {
      sourceRings,
      sourceBounds: ringsBounds(sourceRings),
      occupierRings,
      occupierBounds: ringsBounds(occupierRings)
    };
  });
  const output = [];
  for (const line of landBorders) {
    let current = [];
    for (let index = 2; index < line.length; index += 2) {
      const start = [line[index - 2], line[index - 1]];
      const end = [line[index], line[index + 1]];
      const internal = overlays.some(overlay => isInternalAnnexBorder(
        start, end, overlay.sourceRings, overlay.sourceBounds, overlay.occupierRings, overlay.occupierBounds
      ));
      if (internal) {
        if (current.length >= 4) output.push(current);
        current = [];
      } else {
        if (!current.length) current.push(start[0], start[1]);
        current.push(end[0], end[1]);
      }
    }
    if (current.length >= 4) output.push(current);
  }
  return output;
}

function featureByName(features) {
  return new Map(features.map(feature => [feature.name, feature]));
}

export function atlasTexture(features, date, landBorders, options = {}) {
  const fillMode = options.fillMode === 'faction' ? 'faction' : 'neutral';
  const fillAlpha = atlasFillAlpha(fillMode);
  // 播放时用较低分辨率换取逐月更新速度；暂停后恢复 4096 宽的高清纹理。
  const width = Math.max(1024, Math.round(options.width ?? atlasCanvasWidth));
  const scale = width / atlasCanvasWidth;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = width / 2;
  const context = canvas.getContext('2d');
  const toX = lon => (lon + 180) * canvas.width / 360;
  const toY = lat => (90 - lat) * canvas.height / 180;
  // 阵营填色在每个国家自己的南北范围内做渐变：北部偏亮、南部偏沉。
  // 之前整张画布共用一个渐变，单个国家几乎落在同一档颜色上，看起来仍是
  // 一块纯色；按国家包围盒生成后，每个国家内部都能看到柔和的过渡。
  const fillPaintFor = (tone, topY = 0, bottomY = canvas.height) => {
    if (fillMode !== 'faction') return tone + fillAlpha;
    const rgb = hexToRgb(tone);
    const alpha = parseInt(fillAlpha, 16) / 255;
    // 亮端稍微提亮，保持阵营色本身的色相；暗端只轻轻压深。压得太重时
    // 半透明色块会和下方地形混成脏灰，近景看像褪色的旧纸。
    const top = mixRgb(rgb, [255, 246, 226], 0.16);
    const bottom = mixRgb(rgb, [20, 16, 13], 0.18);
    const gradient = context.createLinearGradient(0, topY, 0, bottomY);
    gradient.addColorStop(0, 'rgba(' + top.join(',') + ',' + alpha + ')');
    gradient.addColorStop(1, 'rgba(' + bottom.join(',') + ',' + alpha + ')');
    return gradient;
  };
  const featureByName = new Map(features.map(feature => [feature.name, feature]));
  const activeChanges = territorialChanges
    .filter(change => date >= change.from && date <= change.to)
    .map(change => ({ change, rings: changeRings(change, featureByName) }))
    .filter(item => item.rings.length);
  const overlays = activeChanges.map(({ change, rings }) => {
    const sourceRings = changeSourceRings(change, featureByName, rings);
    // 同一占领方的多个兼并区连成一片：判断内部边界时按并集处理，
    // 例如 1939 年后的奥地利与捷克地区都属于德国。
    const occupierRings = [
      ...(featureByName.get(change.occupier)?.rings ?? []),
      ...activeChanges
        .filter(other => other.change.id !== change.id && other.change.occupier === change.occupier)
        .flatMap(other => other.rings)
    ];
    return {
      change, rings, sourceRings, occupierRings,
      bounds: ringsBounds(rings),
      sourceBounds: ringsBounds(sourceRings),
      occupierBounds: ringsBounds(occupierRings)
    };
  });

  for (const feature of features) {
    if (!feature.rings?.length) continue;
    const area = pathForRings(feature.rings, toX, toY);
    const tone = atlasFillColor(feature.name, date, fillMode);
    const [, minLat, , maxLat] = ringsBounds(feature.rings);
    context.save();
    context.clip(area, 'evenodd');
    // 半透明填色保留地形阴影；中性模式只提示陆地轮廓，不暗示阵营。
    context.fillStyle = fillPaintFor(tone, toY(maxLat), toY(minLat));
    context.fillRect(0, 0, canvas.width, canvas.height);
    const occupation = atlasOccupations[feature.name]?.find(([from, to]) => date >= from && date <= to);
    if (occupation) {
      // 占领斜线使用占领方的阵营色，与“国家填色”表达两套不同信息。
      context.strokeStyle = factionColor(atlasFaction(occupation[2], date)) + '52';
      context.lineWidth = .85 * scale;
      context.beginPath();
      for (let offset = -canvas.height; offset < canvas.width; offset += 15 * scale) {
        context.moveTo(offset, 0);
        context.lineTo(offset + canvas.height, canvas.height);
      }
      context.stroke();
    }
    context.restore();
  }

  // 兼并区先擦除原属国底色，再按兼并方的常规透明度重绘，
  // 这样奥地利、捷克地区与德国本土看起来是同一块领土。
  for (const overlay of overlays) {
    const { change, rings, occupierRings } = overlay;
    const tone = atlasFillColor(change.occupier, date, fillMode);
    const occupierFactionColor = factionColor(atlasFaction(change.occupier, date));
    const area = pathForRings(rings, toX, toY);
    context.save();
    context.clip(area, 'evenodd');
    if (change.kind === 'annex') {
      context.globalCompositeOperation = 'destination-out';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.globalCompositeOperation = 'source-over';
      context.fillStyle = fillPaintFor(tone, toY(overlay.bounds[3]), toY(overlay.bounds[1]));
    } else context.fillStyle = tone + '40';
    context.fillRect(0, 0, canvas.width, canvas.height);
    if (change.kind !== 'annex') {
      context.strokeStyle = occupierFactionColor + '4e';
      context.lineWidth = .85 * scale;
      context.beginPath();
      for (let offset = -canvas.height; offset < canvas.width; offset += 15 * scale) {
        context.moveTo(offset, 0);
        context.lineTo(offset + canvas.height, canvas.height);
      }
      context.stroke();
    }
    context.restore();

    const outline = new Path2D();
    let hasOutline = false;
    for (const ring of rings) {
      for (let index = 2; index < ring.length; index += 2) {
        const start = [ring[index - 2], ring[index - 1]];
        const end = [ring[index], ring[index + 1]];
        if (change.kind === 'annex' && isInternalAnnexBorder(start, end, rings, overlay.bounds, occupierRings, overlay.occupierBounds)) continue;
        outline.moveTo(toX(start[0]), toY(start[1]));
        outline.lineTo(toX(end[0]), toY(end[1]));
        hasOutline = true;
      }
    }
    if (hasOutline) {
      context.save();
      context.globalCompositeOperation = 'source-over';
      context.strokeStyle = tone + 'ee';
      context.lineWidth = (change.kind === 'annex' ? 3 : 1.8) * scale;
      context.setLineDash(change.kind === 'annex' ? [] : [6 * scale, 4 * scale]);
      context.stroke(outline);
      context.restore();
    }
  }

  // 纸纹铺在填色之上，并用 source-atop 只落在陆地上：海洋保持干净，
  // 色块获得细微材质。国界由矢量层单独绘制，不再烘进纹理，避免同一根
  // 线在纹理和屏幕上各画一次，近景出现双重边缘。
  context.save();
  context.globalCompositeOperation = 'source-atop';
  context.globalAlpha = .2;
  context.fillStyle = context.createPattern(paperGrainTile(), 'repeat');
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.restore();

  // 直接返回画布，交给 Cesium 作为纹理；跳过 PNG 编码可以把逐月更新时间
  // 从数秒降到百毫秒级，播放时不会再因为编码回调被主线程拖住而跳月。
  return canvas;
}

// 国名图像只取决于文字，跨月份复用，避免播放时每个月重画一百多张标签。
const atlasNameImageCache = new Map();
function atlasNameImage(text) {
  if (atlasNameImageCache.has(text)) return atlasNameImageCache.get(text);
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  // 地图上的国名用清晰的无衬线体，和界面文字保持一致。之前用衬线体
  // 加 7 px 黑描边，缩小时笔画会糊成一团；改成柔和投影后，压在色块
  // 和地形上仍有对比，但不会出现一圈发脏的黑边。
  const font = '600 44px "Microsoft YaHei", "PingFang SC", "Noto Sans CJK SC", sans-serif';
  context.font = font;
  const spacing = 5;
  canvas.width = Math.ceil(context.measureText(text).width + spacing * (text.length - 1) + 20);
  canvas.height = 70;
  context.font = font;
  context.textBaseline = 'middle';
  context.textAlign = 'left';
  context.shadowColor = 'rgba(8, 10, 14, .62)';
  context.shadowBlur = 2;
  context.shadowOffsetY = 1;
  context.fillStyle = '#f7efd9';
  let x = 10;
  for (const character of text) {
    context.fillText(character, x, 36);
    x += context.measureText(character).width + spacing;
  }
  atlasNameImageCache.set(text, canvas);
  return canvas;
}

export function atlasLabelData(feature, year, countryLabel, month = 12) {
  // The source uses later German state IDs for the 1945 occupation period.
  // Both source areas share one map label, anchored over central Germany.
  if (feature.name === 'German Democratic Republic') return null;
  const positions = [...(atlasNamePositions[feature.name] || []), feature.label || feature.capital];
  const anchors = positions.filter(([lon, lat]) =>
    Number.isFinite(lon) && Number.isFinite(lat) && Math.abs(lat) < 90,
  ).map(([lon, lat, width = 2, angle = 0]) => {
    const radians = Cesium.Math.toRadians(angle);
    const step = Math.min(3, width / 4);
    return {
      width,
      step,
      position: Cesium.Cartesian3.fromDegrees(lon, lat, 80),
      axis: Cesium.Cartesian3.fromDegrees(
        lon + step * Math.cos(radians) / Math.max(.25, Math.cos(Cesium.Math.toRadians(lat))),
        lat + step * Math.sin(radians), 80,
      ),
    };
  });
  if (!anchors.length) return null;
  const text = countryLabel(feature.name, year, month);
  if (!text) return null;
  return {
    // 国家名作为 billboard 的复用键；同一国家跨月份沿用同一张纹理。
    name: feature.name,
    image: atlasNameImage(text),
    width: Math.max(...anchors.map(anchor => anchor.width)),
    anchors,
    tier: principalAtlasStates.has(feature.name) ? 0 : regionalAtlasStates.has(feature.name) ? 1 : 2,
  };
}

