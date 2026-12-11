// 国家级阵营示意表。它表达的是政府/首都所处阵营，不是精确控制区；
// 被占领国家仍保留其合法政府阵营，占领关系由占领斜线单独表达。
// 阵营色需要在地形底图上直接可读：轴心用偏橙的砖红，盟军用明确的蓝，
// 共产国际用更深的酒红，避免轴心与苏联在同一张图上混成一种红色。
export const atlasFactionMeta = {
  axis: { label: '轴心国', color: '#c25a41' },
  allies: { label: '盟军', color: '#3f7fb5' },
  comintern: { label: '共产国际', color: '#a1304a' },
  neutral: { label: '中立', color: '#938b78' },
};

// [开始日期, 结束日期, 阵营]。日期为 YYYYMMDD，闭区间。
export const atlasCountryFactions = {
  'Germany (Prussia)': [['19370101', '19450508', 'axis'], ['19450509', '19451231', 'allies']],
  'German Federal Republic': [['19450509', '19451231', 'allies']],
  'German Democratic Republic': [['19450509', '19451231', 'allies']],
  'Austria': [
    ['19370101', '19380311', 'neutral'],
    ['19380312', '19450426', 'axis'],
    ['19450427', '19451231', 'allies'],
  ],
  'Czechoslovakia': [
    ['19370101', '19380929', 'allies'],
    ['19380930', '19390314', 'neutral'],
    ['19390315', '19450508', 'axis'],
    ['19450509', '19451231', 'allies'],
  ],
  'Poland': [['19370101', '19451231', 'allies']],
  'France': [
    ['19370101', '19400621', 'allies'],
    ['19400622', '19421110', 'neutral'],
    ['19421111', '19451231', 'allies'],
  ],
  'United Kingdom': [['19370101', '19451231', 'allies']],
  'United States of America': [['19370101', '19411206', 'neutral'], ['19411207', '19451231', 'allies']],
  'Russia (Soviet Union)': [['19370101', '19451231', 'comintern']],
  'Mongolia': [['19370101', '19451231', 'comintern']],
  'Italy/Sardinia': [
    ['19370101', '19430907', 'axis'],
    ['19430908', '19431012', 'neutral'],
    ['19431013', '19451231', 'allies'],
  ],
  'Japan': [['19370101', '19450814', 'axis'], ['19450815', '19451231', 'allies']],
  'China': [['19370101', '19451231', 'allies']],
  'Rumania': [['19370101', '19440822', 'axis'], ['19440823', '19451231', 'allies']],
  'Romania': [['19370101', '19440822', 'axis'], ['19440823', '19451231', 'allies']],
  'Hungary': [['19370101', '19450403', 'axis'], ['19450404', '19451231', 'neutral']],
  'Bulgaria': [['19370101', '19440907', 'axis'], ['19440908', '19451231', 'allies']],
  'Finland': [
    ['19370101', '19410624', 'neutral'],
    ['19410625', '19440918', 'axis'],
    ['19440919', '19451231', 'neutral'],
  ],
  'Yugoslavia': [['19370101', '19451231', 'allies']],
  'Greece': [['19370101', '19451231', 'allies']],
  'Netherlands': [['19370101', '19451231', 'allies']],
  'Belgium': [['19370101', '19451231', 'allies']],
  'Luxembourg': [['19370101', '19451231', 'allies']],
  'Denmark': [['19370101', '19451231', 'neutral']],
  'Norway': [['19370101', '19451231', 'allies']],
  'Albania': [
    ['19370101', '19390406', 'neutral'],
    ['19390407', '19441128', 'axis'],
    ['19441129', '19451231', 'allies'],
  ],
  'Tunisia': [
    ['19370101', '19421116', 'neutral'],
    ['19421117', '19430512', 'axis'],
    ['19430513', '19451231', 'allies'],
  ],
  'Libya': [['19370101', '19430122', 'axis'], ['19430123', '19451231', 'allies']],
  'Egypt': [['19370101', '19451231', 'allies']],
  'Iraq': [['19370101', '19410430', 'neutral'], ['19410501', '19451231', 'allies']],
  'Iran (Persia)': [['19370101', '19410824', 'neutral'], ['19410825', '19451231', 'allies']],
  'Turkey (Ottoman Empire)': [['19370101', '19450222', 'neutral'], ['19450223', '19451231', 'allies']],
  'Spain': [['19370101', '19451231', 'neutral']],
  'Portugal': [['19370101', '19451231', 'neutral']],
  'Sweden': [['19370101', '19451231', 'neutral']],
  'Switzerland': [['19370101', '19451231', 'neutral']],
  'Ireland': [['19370101', '19451231', 'neutral']],
  'Canada': [['19370101', '19451231', 'allies']],
  'Australia': [['19370101', '19451231', 'allies']],
  'New Zealand': [['19370101', '19451231', 'allies']],
  'South Africa': [['19370101', '19451231', 'allies']],
  'India': [['19370101', '19451231', 'allies']],
  'Brazil': [['19370101', '19420821', 'neutral'], ['19420822', '19451231', 'allies']],
  'Mexico': [['19370101', '19420521', 'neutral'], ['19420522', '19451231', 'allies']],
  'Argentina': [['19370101', '19450326', 'neutral'], ['19450327', '19451231', 'allies']],
  'Chile': [['19370101', '19450410', 'neutral'], ['19450411', '19451231', 'allies']],
  'Thailand': [
    ['19370101', '19411207', 'neutral'],
    ['19411208', '19450815', 'axis'],
    ['19450816', '19451231', 'neutral'],
  ],
  'Philippines': [['19370101', '19451231', 'allies']],
  'Korea': [['19370101', '19451231', 'axis']],
  'Taiwan': [['19370101', '19451231', 'axis']],
  'Manchuria': [['19370101', '19451231', 'axis']],
  'Ethiopia': [['19370101', '19410504', 'axis'], ['19410505', '19451231', 'allies']],
  'Iceland': [['19370101', '19451231', 'allies']],
};

export function compactDate(value, endOfMonth = false) {
  const text = String(value ?? '');
  if (/^\d{4}-\d{2}$/.test(text)) {
    const [year, month] = text.split('-').map(Number);
    const day = endOfMonth ? new Date(Date.UTC(year, month, 0)).getUTCDate() : 1;
    return `${year}${String(month).padStart(2, '0')}${String(day).padStart(2, '0')}`;
  }
  return text.replace(/\D/g, '').slice(0, 8);
}

export function atlasFaction(name, date) {
  const periods = atlasCountryFactions[name];
  if (!periods?.length) return 'neutral';
  const stamp = compactDate(date, true);
  return periods.find(([from, to]) => stamp >= from && stamp <= to)?.[2] ?? periods.at(-1)[2];
}

export function atlasFactionInfo(name, date) {
  const code = atlasFaction(name, date);
  return { code, ...(atlasFactionMeta[code] ?? atlasFactionMeta.neutral) };
}

export function factionColor(code) {
  return (atlasFactionMeta[code] ?? atlasFactionMeta.neutral).color;
}

export function factionLabel(code) {
  return (atlasFactionMeta[code] ?? atlasFactionMeta.neutral).label;
}
