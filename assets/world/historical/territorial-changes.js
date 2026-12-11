// 1937–1945 年间的领土变更。CShapes 2.0 记录的是主权国家边界，
// 不包含德国对奥地利、捷克地区的兼并，因此这里用整理后的变更层补齐。
// `rings` 使用 [经度, 纬度] 扁平数组；`countries` 引用 CShapes 要素名称。
// 波希米亚与摩拉维亚（1939 年 3 月成立的“保护国”）的近似轮廓，
// 按现代捷克共和国陆地边界简化，用于示意性兼并着色。
export const czechLands = [[
  12.09, 50.32, 12.5, 50.40, 13.0, 50.51, 13.5, 50.67, 14.0, 50.78,
  14.4, 50.88, 14.8, 50.88, 15.1, 50.90, 15.5, 50.80, 16.0, 50.64,
  16.4, 50.52, 16.8, 50.42, 17.2, 50.30, 17.7, 50.20, 18.0, 49.95,
  18.4, 49.72, 18.6, 49.50, 18.9, 49.20, 18.6, 48.90, 18.2, 48.72,
  17.8, 48.62, 17.5, 48.42, 17.2, 48.40, 16.9, 48.40, 16.6, 48.50,
  16.3, 48.60, 16.0, 48.70, 15.6, 48.80, 15.2, 48.90, 15.0, 48.90,
  14.7, 48.72, 14.4, 48.60, 14.0, 48.60, 13.6, 48.72, 13.2, 48.82,
  12.9, 49.00, 12.6, 49.20, 12.3, 49.50, 12.1, 49.80, 12.0, 50.00,
  12.09, 50.32
]];

export const territorialChanges = [
  {
    id: 'anschluss',
    from: '19380312', to: '19450508', kind: 'annex',
    occupier: 'Germany (Prussia)', countries: ['Austria'],
    label: '德国吞并奥地利', shortLabel: '德奥合并',
    source: '历史边界整理 · 参考 USMA 二战欧洲地图', confidence: 'high'
  },
  {
    id: 'czech-annexation',
    from: '19390315', to: '19450508', kind: 'annex',
    occupier: 'Germany (Prussia)', rings: czechLands, countries: ['Czechoslovakia'],
    label: '德国兼并波希米亚和摩拉维亚', shortLabel: '捷克地区',
    source: '历史边界整理 · 参考 USMA 二战欧洲地图', confidence: 'approximate'
  },
  {
    id: 'albania-italy',
    from: '19390407', to: '19430908', kind: 'annex',
    occupier: 'Italy/Sardinia', countries: ['Albania'],
    label: '意大利吞并阿尔巴尼亚', shortLabel: '意属阿尔巴尼亚',
    source: '历史边界整理 · 参考 USMA 二战欧洲地图', confidence: 'high'
  }
];

export function changesActiveOn(date) {
  return territorialChanges.filter(change => date >= change.from && date <= change.to);
}

export function changesInMonth(month) {
  const key = month.replace('-', '');
  return territorialChanges.filter(change => change.from.slice(0, 6) === key);
}
