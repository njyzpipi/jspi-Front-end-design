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
// Generalized country-level occupation states. These hatches show who held the
// country as a whole; the separate frontline layer shows changing military control.
export const atlasOccupations = {
  'Denmark': ['19400409', '19450504', 'Germany (Prussia)'],
  'Norway': ['19400610', '19450508', 'Germany (Prussia)'],
  'Netherlands': ['19400515', '19450505', 'Germany (Prussia)'],
  'Belgium': ['19400528', '19440903', 'Germany (Prussia)'],
  'Luxembourg': ['19400510', '19440910', 'Germany (Prussia)'],
  'Czechoslovakia': ['19390315', '19450508', 'Germany (Prussia)'],
  'Greece': ['19410427', '19450508', 'Germany (Prussia)'],
  'Yugoslavia': ['19410417', '19450508', 'Germany (Prussia)'],
  'Hungary': ['19440319', '19450404', 'Germany (Prussia)'],
};
const atlasShortNames = {
  'Russia (Soviet Union)': '苏联', 'Germany (Prussia)': '德国', 'France': '法国',
  'United Kingdom': '英国', 'United States of America': '美国', 'Italy/Sardinia': '意大利',
  'Poland': '波兰', 'Japan': '日本', 'Norway': '挪威', 'Netherlands': '荷兰',
  'Denmark': '丹麦', 'Czechoslovakia': '捷克斯洛伐克', 'Finland': '芬兰',
  'Sweden': '瑞典', 'Spain': '西班牙', 'Egypt': '埃及', 'Romania': '罗马尼亚',
  'Rumania': '罗马尼亚', 'Turkey (Ottoman Empire)': '土耳其',
  'China': '中华民国', 'Belgium': '比利时', 'Austria': '奥地利', 'Greece': '希腊',
  'German Federal Republic': '德国',
};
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
    const occupation = atlasOccupations[feature.name];
    if (occupation && date >= occupation[0] && date <= occupation[1]) {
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

export function atlasLabelData(feature, year, countryNameInChinese) {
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
  const text = atlasShortNames[feature.name] || countryNameInChinese(feature.name, year) || feature.name;
  return {
    image: atlasNameImage(text),
    width: Math.max(...anchors.map(anchor => anchor.width)),
    anchors,
    tier: principalAtlasStates.has(feature.name) ? 0 : regionalAtlasStates.has(feature.name) ? 1 : 2,
  };
}

