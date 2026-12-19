// 战略设施图层的纯数据工具：城市、铁路、机场、工厂、港口与行动箭头。
// 与 Cesium 解耦，月份筛选和控制权变化可以直接在单元测试里验证。
export const STRATEGIC_KIND_LABELS = {
  city: '城市',
  railway: '铁路',
  airfield: '机场',
  factory: '工厂',
  port: '港口',
  operation: '行动'
};

export const AIRFIELD_LABELS = {
  fighter: '战斗机机场',
  bomber: '轰炸机基地',
  transport: '运输机场',
  recon: '侦察机场'
};

export const PORT_LABELS = {
  naval: '海军基地',
  commercial: '商港/综合港'
};

export const OPERATION_LABELS = {
  barbarossa: '巴巴罗萨行动',
  fall_gelb: '法国战役（黄色方案）',
  overlord: '霸王行动（诺曼底登陆）',
  bagration: '巴格拉季昂行动',
  torch: '火炬行动',
  market_garden: '市场花园行动',
  citadel: '堡垒行动（库尔斯克）',
  hailstone: '冰雹行动',
  downfall: '没落行动（计划）',
  fortitude: '坚毅行动（欺骗）',
  avalanche: '雪崩行动（萨勒诺登陆）',
  shingle: '鹅卵石行动（安齐奥登陆）',
  husky: '哈士奇行动（西西里登陆）'
};

export function operationLabel(id) {
  return OPERATION_LABELS[id] ?? id ?? '行动';
}

const MONTH = /^\d{4}-\d{2}$/;

export function monthOf(value) {
  const text = String(value ?? '');
  const month = text.slice(0, 7);
  return MONTH.test(month) ? month : null;
}

export function periodIncludes(period, month) {
  if (!month) return false;
  const start = monthOf(period?.start);
  const end = monthOf(period?.end);
  return (!start || start <= month) && (!end || end >= month);
}

// 城市控制权按 control 时间线取当月生效的最后一个节点。
// changed 表示该节点正好在本月生效，用于地图上的变更提示。
export function controlAt(site, month) {
  const base = {
    faction: site?.faction ?? 'neutral',
    label: null,
    date: site?.period?.start ?? null,
    changed: false
  };
  const rows = (site?.control ?? [])
    .filter(row => monthOf(row.date) && monthOf(row.date) <= month)
    .sort((left, right) => left.date.localeCompare(right.date));
  const current = rows.at(-1);
  if (!current) return base;
  return {
    faction: current.faction ?? base.faction,
    label: current.label ?? null,
    date: current.date,
    changed: monthOf(current.date) === month
  };
}

export function operationActive(arrow, month) {
  const start = monthOf(arrow?.start);
  const end = monthOf(arrow?.end);
  return Boolean(month) && (!start || start <= month) && (!end || end >= month);
}

export function arrowMidpoint(arrow) {
  if (!Array.isArray(arrow?.from) || !Array.isArray(arrow?.to)) return null;
  return [
    (Number(arrow.from[0]) + Number(arrow.to[0])) / 2,
    (Number(arrow.from[1]) + Number(arrow.to[1])) / 2
  ];
}

// faction 只过滤设施与行动箭头；城市保留全部，方便观察占领区变化。
// 港口带 control 时间线，按当月实际控制方过滤，海军基地易手后不会仍挂在旧阵营。
export function visibleStrategic(data, month, faction = '') {
  const cities = (data?.cities ?? []).filter(site => periodIncludes(site.period, month));
  const railways = (data?.railways ?? []).filter(line => periodIncludes(line.period, month));
  const airfields = (data?.airfields ?? [])
    .filter(site => periodIncludes(site.period, month))
    .filter(site => !faction || site.faction === faction);
  const factories = (data?.factories ?? [])
    .filter(site => periodIncludes(site.period, month))
    .filter(site => !faction || site.faction === faction);
  const ports = (data?.ports ?? [])
    .filter(site => periodIncludes(site.period, month))
    .filter(site => !faction || controlAt(site, month).faction === faction);
  const operations = (data?.operationArrows ?? [])
    .filter(arrow => operationActive(arrow, month))
    .filter(arrow => !faction || arrow.faction === faction);
  return { cities, railways, airfields, factories, ports, operations };
}
