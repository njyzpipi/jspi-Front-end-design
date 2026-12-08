const atlasPalette = [
  '#9b5b51', '#678da5', '#a28d5a', '#708765', '#90778d',
  '#7b8b9b', '#a3785d', '#558985', '#9c8b7b', '#7977a2',
];
const atlasColors = {
  'Germany (Prussia)': '#736f85', 'Russia (Soviet Union)': '#a45148',
  'France': '#658bab', 'United Kingdom': '#a77558', 'United States of America': '#688c97',
  'China': '#aa945f', 'Japan': '#a67b80', 'Italy/Sardinia': '#6e8966',
  'Poland': '#c19c72', 'Canada': '#7f9a77', 'India': '#a77458',
  'Algeria': '#a48860', 'Libya': '#6e8966', 'Egypt': '#ae785b',
  'Morocco': '#768d7d', 'Sweden': '#789096', 'Finland': '#bcaa86',
};
// Generalized country-level occupation states. Each country holds one or more
// [from, to, occupier] ranges. These hatches show who held the country as a
// whole; the separate frontline layer shows changing military control.
export const atlasOccupations = {
  'Denmark': [['19400409', '19450504', 'Germany (Prussia)']],
  'Norway': [['19400610', '19450508', 'Germany (Prussia)']],
  'Netherlands': [['19400515', '19450505', 'Germany (Prussia)']],
  'Belgium': [['19400528', '19440903', 'Germany (Prussia)']],
  'Luxembourg': [['19400510', '19440910', 'Germany (Prussia)']],
  'Czechoslovakia': [['19390315', '19450508', 'Germany (Prussia)']],
  'Austria': [['19380312', '19450508', 'Germany (Prussia)']],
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
  'Albania': [
    ['19390407', '19430908', 'Italy/Sardinia'],
    ['19430908', '19441129', 'Germany (Prussia)'],
  ],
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
  'Austria': year => year >= 1938 && year <= 1944 ? '' : '奥地利',
  'Poland': year => year >= 1939 && year <= 1944 ? '波兰（被占）' : '波兰',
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
function atlasColor(feature) {
  let index = 0;
  for (const char of feature.name) index = (index * 31 + char.charCodeAt(0)) >>> 0;
  return atlasColors[feature.name] || atlasPalette[index % atlasPalette.length];
}

export function atlasTexture(features, date, landBorders) {
  const canvas = document.createElement('canvas');
  canvas.width = atlasCanvasWidth;
  canvas.height = atlasCanvasWidth / 2;
  const context = canvas.getContext('2d');
  const toX = lon => (lon + 180) * canvas.width / 360;
  const toY = lat => (90 - lat) * canvas.height / 180;
  for (const feature of features) {
    if (!feature.rings?.length) continue;
    const area = new Path2D();
    for (const ring of feature.rings) {
      if (ring.length < 8) continue;
      area.moveTo(toX(ring[0]), toY(ring[1]));
      for (let i = 2; i < ring.length; i += 2) {
        const x = toX(ring[i]), y = toY(ring[i + 1]);
        area.lineTo(x, y);
      }
      area.closePath();
    }
    const tone = atlasColor(feature);
    context.save();
    context.clip(area, 'evenodd');
    // Translucent country colors preserve the shaded relief.
    context.fillStyle = tone + '66';
    context.fillRect(0, 0, canvas.width, canvas.height);
    const occupation = atlasOccupations[feature.name]?.find(([from, to]) => date >= from && date <= to);
    if (occupation) {
      context.strokeStyle = atlasColors[occupation[2]] + 'e8';
      context.lineWidth = 1.8;
      context.beginPath();
      for (let offset = -canvas.height; offset < canvas.width; offset += 7) {
        context.moveTo(offset, 0);
        context.lineTo(offset + canvas.height, canvas.height);
      }
      context.stroke();
    }
    context.restore();
  }
  const borders = new Path2D();
  for (const line of landBorders) {
    borders.moveTo(toX(line[0]), toY(line[1]));
    for (let i = 2; i < line.length; i += 2) {
      borders.lineTo(toX(line[i]), toY(line[i + 1]));
    }
  }
  context.globalCompositeOperation = 'source-atop';
  context.lineJoin = 'round';
  context.strokeStyle = '#17151c14';
  for (let width = 18; width >= 2; width -= 2) {
    context.lineWidth = width;
    context.stroke(borders);
  }
  return new Promise(resolve => canvas.toBlob(resolve));
}

function atlasNameImage(text) {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  const font = 'bold 42px "Noto Serif SC", "Songti SC", SimSun, serif';
  context.font = font;
  const spacing = 12;
  canvas.width = Math.ceil(context.measureText(text).width + spacing * (text.length - 1) + 12);
  canvas.height = 65;
  context.font = font;
  context.textBaseline = 'middle';
  context.textAlign = 'left';
  context.lineJoin = 'round';
  context.lineWidth = 4;
  context.strokeStyle = '#161718';
  context.fillStyle = '#e4d8bd';
  let x = 6;
  for (const character of text) {
    context.strokeText(character, x, 34);
    context.fillText(character, x, 34);
    x += context.measureText(character).width + spacing;
  }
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
    image: atlasNameImage(text),
    width: Math.max(...anchors.map(anchor => anchor.width)),
    anchors,
    tier: principalAtlasStates.has(feature.name) ? 0 : regionalAtlasStates.has(feature.name) ? 1 : 2,
  };
}

