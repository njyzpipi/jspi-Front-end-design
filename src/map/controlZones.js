// 从构建期生成的控制带面中，为当前月份选每条战线最近一次人工节点。
// 同一战线只保留一层面，避免多个历史节点叠加；按阵营筛选时不显示控制范围。
export function zonesForMonth(zones, month, { theater = '', faction = '', frontlines = [] } = {}) {
  if (faction) return [];
  const frontTheater = new Map(frontlines.map(front => [front.id, front.theater]));
  const active = new Map();
  for (const zone of zones) {
    if (zone.date.slice(0, 7) > month) continue;
    if (theater && frontTheater.get(zone.frontId) !== theater) continue;
    const current = active.get(zone.frontId);
    if (!current || zone.date > current.date) active.set(zone.frontId, zone);
  }
  return [...active.values()];
}
