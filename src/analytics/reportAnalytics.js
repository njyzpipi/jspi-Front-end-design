import { regionLabels, regionOrder } from '../data/reports.js';

export const typeMeta = {
  military: { label: '军事行动', color: '#b84c53' },
  political: { label: '政治节点', color: '#b47e37' },
  humanitarian: { label: '平民影响', color: '#348cb2' }
};

export function filterReports(reports, type, period) {
  return reports.filter(report => (
    (type === 'all' || report.type === type)
    && (period === 'all'
      || (period === 'early' && Number(report.timestamp.slice(0, 4)) <= 1940)
      || (period === 'middle' && Number(report.timestamp.slice(0, 4)) >= 1941 && Number(report.timestamp.slice(0, 4)) <= 1943)
      || (period === 'late' && Number(report.timestamp.slice(0, 4)) >= 1944))
  ));
}

const eventLanes = [
  { id: 'military', label: '军事行动', color: typeMeta.military.color },
  { id: 'political', label: '政治节点', color: typeMeta.political.color },
  { id: 'humanitarian', label: '平民影响', color: typeMeta.humanitarian.color }
];

export function getRegionMeta(reports = []) {
  const ids = [...new Set(reports.map(report => report.regionId).filter(Boolean))];
  const fallbackIds = ids.length ? ids : regionOrder;
  const labels = new Map(fallbackIds.map(id => [id, regionLabels[id] ?? reports.find(report => report.regionId === id)?.regionLabel ?? id]));
  return { ids: fallbackIds, labels };
}

export function makeRadialTreeOption(reports) {
  const { ids: regionIds, labels } = getRegionMeta(reports);
  const root = {
    name: '全球战事',
    children: regionIds.map(regionId => ({
      name: labels.get(regionId),
      children: Object.keys(typeMeta).map(type => ({
        name: typeMeta[type].label,
        children: reports.filter(report => report.regionId === regionId && report.type === type).map(report => ({
          name: report.title,
          value: 1,
          eventId: report.id,
          itemStyle: { color: typeMeta[type].color }
        }))
      })).filter(category => category.children.length)
    })).filter(theatre => theatre.children.length)
  };

  return {
    animation:false,
    tooltip: { trigger: 'item', formatter: params => {
      const eventId = params?.data?.eventId;
      const event = reports.find(report => report.id === eventId);
      return event ? `${event.title}<br/>${event.time}` : params?.name || '';
    } },
    series: [{
      type: 'tree',
      data: [root],
      layout: 'radial',
      top: '8%',
      bottom: '8%',
      left: '8%',
      right: '8%',
      symbol: 'circle',
      symbolSize: data => data?.eventId ? 7 : 9,
      initialTreeDepth: 2,
      expandAndCollapse: true,
      animationDurationUpdate: 450,
      lineStyle: { color: 'rgba(109,157,190,.42)', width: 1.1, curveness: 0.35 },
      itemStyle: { color: '#58d9ff', borderColor: '#a8e9ff', borderWidth: 1 },
      label: { color: '#afc5d5', fontSize: 9, rotate: 'radial', align: 'right' },
      leaves: { label: { color: '#cfe0ec', fontSize: 8, rotate: 'radial' } },
      emphasis: { focus: 'descendant', lineStyle: { color: '#58d9ff', width: 2 } }
    }]
  };
}

export function makeMultiTrackHeatmapOption(reports) {
  const { ids: regionIds, labels } = getRegionMeta(reports);
  const eventYears = reports
    .map(report => Number(report.timestamp?.slice(0, 4)))
    .filter(Number.isFinite);
  const firstYear = Math.min(1937, ...eventYears);
  const lastYear = Math.max(1945, ...eventYears);
  const years = Array.from({ length: lastYear - firstYear + 1 }, (_, index) => String(firstYear + index));
  const data = regionIds.flatMap((regionId, regionIndex) => years.map((year, yearIndex) => [
    yearIndex,
    regionIndex,
    reports.filter(report => report.regionId === regionId && report.timestamp.startsWith(year)).length
  ]));
  const max = Math.max(1, ...data.map(cell => cell[2]));

  return {
    animation:false,
    tooltip: {
      position: 'top',
      formatter: params => `${years[params.value[0]]} · ${labels.get(regionIds[params.value[1]])}<br/>${params.value[2]} 个关键事件`
    },
    grid: { left: 104, right: 22, top: 22, bottom: 34 },
    xAxis: { type: 'category', data: years, axisLabel: { color: '#a7bbcd', fontSize: 9 }, axisLine: { lineStyle: { color: '#294157' } }, axisTick: { show: false } },
    yAxis: { type: 'category', data: regionIds.map(regionId => labels.get(regionId)), axisLabel: { color: '#c0d0dc', fontSize: 10 }, axisLine: { show: false }, axisTick: { show: false } },
    visualMap: { min: 0, max, calculable: false, orient: 'horizontal', right: 8, bottom: 0, itemWidth: 72, itemHeight: 7, textStyle: { color: '#829ab0', fontSize: 8 }, inRange: { color: ['#102235', '#13506a', '#35a6bd', '#83e2dc'] } },
    series: [{
      type: 'heatmap',
      data,
      label: { show: true, color: '#dceaf2', fontSize: 9, formatter: params => params.value[2] || '' },
      itemStyle: { borderColor: '#0b1727', borderWidth: 3, borderRadius: 2 },
      emphasis: { itemStyle: { shadowBlur: 9, shadowColor: '#58d9ff' } }
    }]
  };
}

export function makeNetworkOption(reports, relationFilter = 'all', focusedNodeId = '') {
  const { ids: regionIds, labels } = getRegionMeta(reports);
  const actors = [...new Set(reports.flatMap(report => report.actors || []))];
  const theatres = regionIds.filter(regionId => reports.some(report => report.regionId === regionId));
  const sources = [...new Set(reports.map(report => report.sourceKind))];
  const categories = [
    { name: '参战方', itemStyle: { color: '#f3b856' } },
    { name: '战区', itemStyle: { color: '#62d9b0' } },
    { name: '历史事件', itemStyle: { color: '#58d9ff' } },
    { name: '资料机构', itemStyle: { color: '#ac9aff' } }
  ];
  const nodes = [
    ...actors.map(name => ({ id: `actor:${name}`, name, category: 0, symbolSize: 11, value: reports.filter(report => report.actors?.includes(name)).length })),
    ...theatres.map(regionId => ({ id: `theatre:${regionId}`, name: labels.get(regionId), category: 1, symbolSize: 16, value: reports.filter(report => report.regionId === regionId).length })),
    ...reports.map(report => ({ id: `event:${report.id}`, name: report.title, category: 2, symbolSize: 10, eventId: report.id, value: 1 })),
    ...sources.map(name => ({ id: `source:${name}`, name, category: 3, symbolSize: 10, value: reports.filter(report => report.sourceKind === name).length }))
  ];
  const relationTypes = {
    all: ['发生于', '记载', '相关方'],
    actors: ['相关方'],
    theatres: ['发生于'],
    sources: ['记载']
  }[relationFilter] || ['发生于', '记载', '相关方'];
  const links = reports.flatMap(report => [
    { source: `theatre:${report.regionId}`, target: `event:${report.id}`, relation: '发生于' },
    { source: `source:${report.sourceKind}`, target: `event:${report.id}`, relation: '记载' },
    ...(report.actors || []).map(actor => ({ source: `actor:${actor}`, target: `event:${report.id}`, relation: '相关方' }))
  ]).filter(link => relationTypes.includes(link.relation));
  const neighbors = new Set(links.flatMap(link => (
    link.source === focusedNodeId ? [link.target] : link.target === focusedNodeId ? [link.source] : []
  )));
  const hasFocus = nodes.some(node => node.id === focusedNodeId);
  const focusedNodes = hasFocus
    ? nodes.map(node => ({ ...node, itemStyle: { opacity: node.id === focusedNodeId || neighbors.has(node.id) ? 1 : 0.18 } }))
    : nodes;
  const focusedLinks = links.map(link => ({
    ...link,
    lineStyle: { opacity: !hasFocus || link.source === focusedNodeId || link.target === focusedNodeId ? 0.6 : 0.06 }
  }));

  return {
    animation:false,
    color: categories.map(category => category.itemStyle.color),
    tooltip: { formatter: params => params.dataType === 'edge' ? params.data.relation : params.data.name },
    legend: { top: 0, right: 0, data: categories.map(category => category.name), textStyle: { color: '#a9bdce', fontSize: 9 }, itemWidth: 9, itemHeight: 9 },
    series: [{
      type: 'graph',
      layout: 'force',
      data: focusedNodes,
      links: focusedLinks,
      categories,
      roam: true,
      draggable: true,
      label: { show: true, position: 'right', color: '#b9ccdb', fontSize: 8, formatter: params => params.data.category < 2 ? params.name : '' },
      lineStyle: { color: 'source', opacity: 0.3, width: 1, curveness: 0.08 },
      force: { repulsion: 115, gravity: 0.08, edgeLength: [38, 88], layoutAnimation: true },
      emphasis: { focus: 'adjacency', lineStyle: { opacity: 0.8, width: 2 } },
      scaleLimit: { min: 0.7, max: 2.5 }
    }]
  };
}

export function makeMultiLaneTimelineOption(reports) {
  const lanes = eventLanes.map(lane => lane.label);
  const laneByType = new Map(eventLanes.map((lane, index) => [lane.id, { ...lane, index }]));
  const startTime = reports.length ? Date.parse(reports[0].timestamp) : Date.parse('1937-01-01T00:00:00Z');
  const endTime = reports.length ? Date.parse(reports[reports.length - 1].timestamp) : Date.parse('1945-12-31T00:00:00Z');
  const series = eventLanes.map(lane => ({
    name: lane.label,
    type: 'scatter',
    symbol: lane.id === 'humanitarian' ? 'diamond' : lane.id === 'political' ? 'rect' : 'circle',
    symbolSize: lane.id === 'political' ? 13 : 10,
    itemStyle: { color: lane.color, shadowBlur: 7, shadowColor: lane.color },
    data: reports.filter(report => report.type === lane.id).map(report => ({
      name: report.title,
      eventId: report.id,
      type: report.type,
      value: [Date.parse(report.timestamp), laneByType.get(report.type).index, report.type]
    }))
  }));

  return {
    animation:false,
    tooltip: { trigger: 'item', formatter: params => `${params.data.name}<br/>${new Date(params.data.value[0]).toISOString().slice(0, 10)}` },
    legend: { top: 0, right: 0, textStyle: { color: '#a9bdce', fontSize: 9 }, itemWidth: 9, itemHeight: 9 },
    grid: { left: 92, right: 20, top: 30, bottom: 24 },
    xAxis: { type: 'value', min: startTime, max: endTime, axisLabel: { color: '#91a8ba', fontSize: 9, hideOverlap: true, formatter: value => new Date(value).getUTCFullYear() }, splitLine: { show: true, lineStyle: { color: 'rgba(112,151,179,.13)' } }, axisLine: { lineStyle: { color: '#294157' } } },
    yAxis: { type: 'category', data: lanes, inverse: true, axisLabel: { color: '#bdceda', fontSize: 9 }, axisLine: { show: false }, axisTick: { show: false }, splitLine: { show: true, lineStyle: { color: 'rgba(112,151,179,.09)' } } },
    series
  };
}
