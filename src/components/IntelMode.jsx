import { Button, Descriptions, Empty, Modal, Segmented, Tag } from 'antd';
import { useMemo, useState } from 'react';
import { intelCaseById, intelCases } from '../data/intel/index.js';
import { sourceTypeMeta } from '../data/intel/meta.js';
import {
  admiraltyCells,
  alignmentMatrix,
  brierScore,
  calibrationPoints,
  decisionRows,
  intelModeSummary,
  kaplanMeier,
  medianSurvival,
  reliabilityBins,
  reportDelayRows,
  scenarioRows,
  sourceCaseChord,
  warningLeadRows
} from '../data/intel/dashboard.js';
import { buildOperationalPicture, operationalLinkageLabel, operationalUnitsLabel } from '../data/intel/operational.js';
import { useOrbitData } from '../data/useOrbitData.js';
import EChart from './EChart.jsx';
import IntelFlowView from './IntelFlowView.jsx';
import IntelResearchAtlas from './IntelResearchAtlas.jsx';

const axisLabel = { color: '#93aebb', fontSize: 9 };
const axisLine = { lineStyle: { color: 'rgba(196,168,110,.28)' } };
const splitLine = { lineStyle: { color: 'rgba(196,168,110,.09)' } };
const tooltipStyle = {
  backgroundColor: 'rgba(9,14,19,.96)',
  borderColor: 'rgba(196,168,110,.34)',
  textStyle: { color: '#e7edf2', fontSize: 11 },
  extraCssText: 'box-shadow:0 12px 30px rgba(0,0,0,.5);'
};

function percent(value, digits = 0) {
  if (value == null || !Number.isFinite(value)) return '—';
  return (value * 100).toFixed(digits) + '%';
}

function caseShort(caseData) {
  return caseData.title.split('：')[0];
}

function caseColor(index) {
  // 33 份卷宗需要足够分散的色相；低饱和与固定明度保持指挥舱的统一质感。
  return 'hsl(' + Math.round((index * 137.5 + 38) % 360) + ' 36% 64%)';
}

function Metric({ label, value, unit, note, tone }) {
  return <article className={'intel-mode-metric' + (tone ? ' ' + tone : '')}>
    <small>{label}</small>
    <b>{value}<em>{unit}</em></b>
    {note && <p>{note}</p>}
  </article>;
}

function Panel({ kicker, title, meta, reading, className = '', children }) {
  return <section className={'panel orbit-analysis-panel intel-mode-panel ' + className}>
    <header className="intel-mode-panel-head">
      <div>
        <span className="intel-mode-kicker">{kicker}</span>
        <h2>{title}{meta && <small>{meta}</small>}</h2>
      </div>
      {reading && <p className="intel-mode-reading">{reading}</p>}
    </header>
    {children}
  </section>;
}

function scenarioOption(caseData) {
  const scenarios = [...(caseData.scenarios ?? [])].sort((left, right) => left.probability - right.probability);
  return {
    animationDuration: 520,
    grid: { left: 112, right: 32, top: 14, bottom: 26 },
    tooltip: { ...tooltipStyle, formatter: item => '<b>' + item.name + '</b><br/>可能性 ' + item.value + '%' },
    xAxis: { type: 'value', min: 0, max: 100, axisLabel: { ...axisLabel, formatter: '{value}%' }, axisLine, splitLine },
    yAxis: { type: 'category', data: scenarios.map(item => item.label), axisLabel: { color: '#c5d2d3', fontSize: 9 }, axisLine, splitLine: { show: false } },
    series: [{
      type: 'bar', barMaxWidth: 18,
      data: scenarios.map(item => ({
        name: item.label, value: item.probability,
        itemStyle: { color: item.tone === 'risk' ? '#c87562' : item.tone === 'opportunity' ? '#75b890' : '#d0b06f' },
        detail: item
      })),
      label: { show: true, position: 'right', color: '#eadfc5', fontSize: 9, formatter: '{c}%' },
      showBackground: true, backgroundStyle: { color: 'rgba(223,211,181,.035)' },
      emphasis: { focus: 'series' }
    }]
  };
}

function beliefOption(caseData) {
  const updates = caseData.belief ?? [];
  return {
    animationDuration: 520,
    grid: { left: 38, right: 22, top: 18, bottom: 34 },
    tooltip: {
      ...tooltipStyle,
      trigger: 'axis',
      formatter: rows => {
        const update = updates[rows[0]?.dataIndex];
        return update ? '<b>' + update.date + ' · ' + update.label + '</b><br/>先验 ' + update.prior + '% → 更新后 ' + update.posterior + '%<br/><span style="opacity:.7">' + update.reason + '</span>' : '';
      }
    },
    xAxis: { type: 'category', data: updates.map(item => item.date.slice(5)), axisLabel: { ...axisLabel, interval: 0 }, axisLine, splitLine: { show: false } },
    yAxis: { type: 'value', min: 0, max: 100, axisLabel: { ...axisLabel, formatter: '{value}%' }, axisLine, splitLine },
    series: [
      { name: '先验', type: 'line', data: updates.map(item => item.prior), symbol: 'emptyCircle', symbolSize: 7, lineStyle: { color: 'rgba(143,199,223,.55)', type: 'dashed' }, itemStyle: { color: '#8fc7df' } },
      { name: '更新后', type: 'line', data: updates.map(item => item.posterior), smooth: .28, symbol: 'circle', symbolSize: 9,
        lineStyle: { color: '#e2c78d', width: 2.5 }, itemStyle: { color: '#f0d9a0', borderColor: '#171510', borderWidth: 1 },
        areaStyle: { color: 'rgba(226,199,141,.1)' }, label: { show: true, position: 'top', color: '#e2c78d', fontSize: 8, formatter: '{c}%' } }
    ]
  };
}

function forceMetricOption(formations, field, divisor, unit) {
  const rows = formations.filter(item => Number.isFinite(item.snapshot[field]));
  return {
    animationDuration: 420,
    grid: { left: 112, right: 36, top: 8, bottom: 20 },
    tooltip: { ...tooltipStyle, formatter: item => '<b>' + item.name + '</b><br/>' + item.value + ' ' + unit },
    xAxis: { type: 'value', min: 0, max: Math.max(1, ...rows.map(item => item.snapshot[field] / divisor)) * 1.08,
      axisLabel: { ...axisLabel, formatter: '{value}' }, axisLine, splitLine },
    yAxis: { type: 'category', inverse: true, data: rows.map(item => item.name), axisLabel: { color: '#c7c0ad', fontSize: 8 }, axisLine, splitLine: { show: false } },
    series: [{
      type: 'bar', barMaxWidth: 14,
      data: rows.map(item => ({ name: item.name, value: Math.round(item.snapshot[field] / divisor * 10) / 10,
        itemStyle: { color: item.faction === 'axis' ? '#c98265' : item.faction === 'comintern' ? '#d1a65f' : '#78aeb5' } })),
      label: { show: true, position: 'right', color: '#d6c7a3', fontSize: 8, formatter: '{c}' }
    }]
  };
}

function equipmentOption(weapons) {
  const rows = [...weapons].sort((left, right) => (left.specs?.production ?? 0) - (right.specs?.production ?? 0));
  return {
    animationDuration: 450,
    grid: { left: 126, right: 54, top: 8, bottom: 22 },
    tooltip: { ...tooltipStyle, formatter: item => '<b>' + item.name + '</b><br/>战争累计产量 ' + formatCount(item.value) + ' · 不能视为本战役实装量' },
    xAxis: { type: 'value', axisLabel: { ...axisLabel, formatter: value => value >= 1000000 ? (value / 1000000).toFixed(1) + 'M' : value >= 1000 ? (value / 1000).toFixed(0) + 'K' : value }, axisLine, splitLine },
    yAxis: { type: 'category', inverse: true, data: rows.map(item => item.nameZh ?? item.name), axisLabel: { color: '#c7c0ad', fontSize: 8, width: 118, overflow: 'truncate' }, axisLine, splitLine: { show: false } },
    series: [{
      type: 'bar', barMaxWidth: 13,
      data: rows.map((item, index) => ({ name: item.nameZh ?? item.name, value: item.specs?.production ?? 0, equipmentIndex: index,
        itemStyle: { color: item.category === 'aircraft' ? '#6e9fb5' : item.category === 'tank' ? '#bd8c58' : item.category === 'artillery' ? '#d2ad68' : '#8b9a77' } })),
      label: { show: true, position: 'right', color: '#b8a776', fontSize: 7, formatter: params => formatCount(params.value) }
    }]
  };
}

function decisionOption(decisions) {
  return {
    animationDuration: 440,
    grid: { left: 138, right: 34, top: 10, bottom: 22 },
    tooltip: { ...tooltipStyle, trigger: 'axis', formatter: rows => '<b>' + rows[0]?.axisValue + '</b><br/>' + rows.map(row => row.marker + row.seriesName + ' ' + row.value + '/5').join('<br/>') },
    xAxis: { type: 'value', min: 0, max: 5, axisLabel: { ...axisLabel, formatter: '{value}' }, axisLine, splitLine },
    yAxis: { type: 'category', inverse: true, data: decisions.map(item => item.label), axisLabel: { color: '#c7c0ad', fontSize: 8, width: 130, overflow: 'truncate' }, axisLine, splitLine: { show: false } },
    series: [
      { name: '预期收益', type: 'bar', data: decisions.map(item => item.gain), itemStyle: { color: '#77b592' } },
      { name: '风险', type: 'bar', data: decisions.map(item => item.risk), itemStyle: { color: '#c47762' } },
      { name: '情报支撑', type: 'bar', data: decisions.map(item => item.support), itemStyle: { color: '#d0b16e' } }
    ]
  };
}

function formatCount(value) {
  return Number.isFinite(value) ? new Intl.NumberFormat('zh-CN').format(value) : '—';
}

function OperationalMap({ picture, focus }) {
  const routes = [
    ...picture.railways.map(route => ({ id: route.id, label: route.nameZh, kind: 'supply', points: route.points })),
    ...picture.frontlines.map(front => ({ id: front.id, label: front.nameZh, kind: 'defense', points: front.segment.points.map(([lat, lon]) => [lon, lat]) }))
  ];
  const axes = picture.attackAxes;
  const nodes = picture.supplyNodes.filter(node => Array.isArray(node.coords));
  const points = [focus, ...routes.flatMap(route => route.points), ...axes.flatMap(axis => [axis.from, axis.to]), ...nodes.map(node => node.coords)]
    .filter(point => Array.isArray(point) && Number.isFinite(point[0]) && Number.isFinite(point[1]));
  if (points.length < 2) return <div className="intel-op-empty">当前卷宗缺少足够的地理坐标绘制作战图。</div>;

  const centerLat = points.reduce((sum, point) => sum + point[1], 0) / points.length;
  const longitudeScale = Math.max(.25, Math.cos(centerLat * Math.PI / 180));
  const projected = points.map(([lon, lat]) => [lon * longitudeScale, lat]);
  const minX = Math.min(...projected.map(point => point[0]));
  const maxX = Math.max(...projected.map(point => point[0]));
  const minY = Math.min(...projected.map(point => point[1]));
  const maxY = Math.max(...projected.map(point => point[1]));
  const padding = Math.max((maxX - minX) * .08, (maxY - minY) * .08, .7);
  const bounds = { minX: minX - padding, maxX: maxX + padding, minY: minY - padding, maxY: maxY + padding };
  const project = ([lon, lat]) => [
    24 + (lon * longitudeScale - bounds.minX) / (bounds.maxX - bounds.minX) * 672,
    22 + (bounds.maxY - lat) / (bounds.maxY - bounds.minY) * 276
  ];
  const pathString = line => line.map(point => project(point).join(',')).join(' ');
  const target = Array.isArray(focus) ? project(focus) : null;

  return <div className="intel-op-map-wrap">
    <svg className="intel-op-map" viewBox="0 0 720 320" role="img" aria-label="目标区进攻轴、防线、补给铁路和设施位置图">
      <defs>
        <pattern id="intel-map-grid" width="36" height="36" patternUnits="userSpaceOnUse">
          <path d="M 36 0 L 0 0 0 36" fill="none" stroke="rgba(184,169,130,.08)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect x="0" y="0" width="720" height="320" fill="url(#intel-map-grid)" />
      {routes.map(route => <polyline key={route.id} points={pathString(route.points)}
        className={'intel-map-route ' + route.kind}><title>{route.label}</title></polyline>)}
      {axes.map(axis => {
        const [x1, y1] = project(axis.from);
        const [x2, y2] = project(axis.to);
        const angle = Math.atan2(y2 - y1, x2 - x1);
        const headLength = 12;
        const headWidth = 7;
        const baseX = x2 - Math.cos(angle) * headLength;
        const baseY = y2 - Math.sin(angle) * headLength;
        const left = [baseX + Math.sin(angle) * headWidth, baseY - Math.cos(angle) * headWidth];
        const right = [baseX - Math.sin(angle) * headWidth, baseY + Math.cos(angle) * headWidth];
        return <g key={axis.id ?? axis.label}>
          <line x1={x1} y1={y1} x2={baseX} y2={baseY} className="intel-map-attack" />
          <polygon points={`${x2},${y2} ${left.join(',')} ${right.join(',')}`} className="intel-map-attack-head" />
          <title>{axis.label} · {axis.note}</title>
        </g>;
      })}
      {nodes.map(node => {
        const [cx, cy] = project(node.coords);
        return <g key={node.id}>
          <circle cx={cx} cy={cy} r="4" className="intel-map-node" fill="#d9ae68" stroke="#18201c" strokeWidth="2"><title>{node.name} · {node.note}</title></circle>
        </g>;
      })}
      {target && <g className="intel-map-target">
        <circle cx={target[0]} cy={target[1]} r="9" />
        <path d={'M ' + (target[0] - 13) + ' ' + target[1] + ' L ' + (target[0] + 13) + ' ' + target[1] + ' M ' + target[0] + ' ' + (target[1] - 13) + ' L ' + target[0] + ' ' + (target[1] + 13)} />
      </g>}
    </svg>
    <div className="intel-op-map-legend">
      <span><i className="attack" />进攻轴</span><span><i className="defense" />防线</span>
      <span><i className="supply" />补给铁路</span><span><i className="node" />情报设施</span><span><i className="target" />目标</span>
    </div>
  </div>;
}

function OperationalTheater({ caseData, picture, loading, onSelectEquipment }) {
  const headlineScenario = [...(caseData.scenarios ?? [])].sort((left, right) => right.probability - left.probability)[0];
  const chartScenarios = useMemo(() => scenarioOption(caseData), [caseData]);
  const chartBelief = useMemo(() => beliefOption(caseData), [caseData]);
  const forceMetrics = [
    { field: 'personnel', label: '兵员', divisor: 10000, unit: '万人' },
    { field: 'tanks', label: '坦克', divisor: 1000, unit: '千辆' },
    { field: 'artillery', label: '火炮', divisor: 1000, unit: '千门' },
    { field: 'aircraft', label: '飞机', divisor: 1000, unit: '千架' },
    { field: 'ships', label: '舰艇', divisor: 1, unit: '艘' }
  ].filter(metric => picture.formations.some(item => Number.isFinite(item.snapshot[metric.field])));
  const forceCharts = useMemo(() => Object.fromEntries(forceMetrics.map(metric => [
    metric.field, forceMetricOption(picture.formations, metric.field, metric.divisor, metric.unit)
  ])), [picture.formations]);
  const chartEquipment = useMemo(() => equipmentOption(picture.weapons), [picture.weapons]);
  const chartDecisions = useMemo(() => decisionOption(caseData.decisions ?? []), [caseData]);
  const equipmentCountryCount = new Set(picture.weapons.map(item => item.country)).size;

  return <section className="intel-operational" aria-label="战场作战态势研判">
    <header className="intel-operational-head">
      <div>
        <span className="intel-mode-kicker">OPERATIONAL INTELLIGENCE / 作战态势研判</span>
        <h2>{caseShort(caseData)} <small>{caseData.dateLabel} · {caseData.office}</small></h2>
        <p>{caseData.assessment?.judgment}</p>
      </div>
      <div className="intel-operational-confidence">
        <small>主判断概率</small>
        <b>{caseData.assessment?.probability ?? '—'}<em>%</em></b>
        <span>{caseData.assessment?.grade ?? '—'} · {caseData.assessment?.confidence ?? '未评级'}</span>
      </div>
    </header>

    <div className="intel-operational-metrics">
      <article><small>最可能情景</small><b>{headlineScenario?.label ?? '暂无情景'}</b><em>{headlineScenario ? headlineScenario.probability + '%' : '—'}</em></article>
      <article><small>关联部队编制记录</small><b>{loading ? '载入中' : picture.roster.length + ' 支'}</b><em>{operationalLinkageLabel(picture.linkage)}</em></article>
      <article><small>邻近历史防线</small><b>{loading ? '载入中' : picture.frontlines.length + ' 条'}</b><em>按当前战场距离筛选</em></article>
      <article><small>已知补给枢纽</small><b>{loading ? '载入中' : picture.supplyNodes.length + picture.railways.length + ' 处 / 线'}</b><em>铁路、港口、指挥与机场节点</em></article>
    </div>

    <div className="intel-operational-grid">
      <section className="intel-operational-card intel-op-scenarios">
        <header><span>SCENARIO PROBABILITY / 对手行动概率</span><b>分析判断 · 合计 100%</b></header>
        <EChart label="各情景可能性排序" option={chartScenarios} />
        <div className="intel-op-scenario-list">{[...(caseData.scenarios ?? [])].sort((left, right) => right.probability - left.probability).map(item => <article key={item.id}>
          <b>{item.label}<em>{item.probability}%</em></b><p>{item.trigger}</p>
        </article>)}</div>
        <small>概率来自卷宗情景评估；触发条件和依据见对应情景说明。</small>
      </section>
      <section className="intel-operational-card intel-op-belief">
        <header><span>ASSESSMENT UPDATES / 判断更新</span><b>证据抵达后的信念变化</b></header>
        {caseData.belief?.length ? <EChart label="先验概率和后验判断变化" option={chartBelief} />
          : <div className="intel-op-empty">此卷宗没有逐次概率更新记录。</div>}
        {caseData.belief?.length > 0 && <small>先验 → 后验；悬停可查看本次更新对应的情报迹象。</small>}
      </section>

      <section className="intel-operational-card intel-op-forces">
        <header><span>ORDER OF BATTLE / 兵力对照</span><b>{loading ? '读取战区编制…' : picture.totals.length > 1 ? picture.totals.length + ' 方有可比记录 · ' + operationalLinkageLabel(picture.linkage) : '交战双方的编制数据尚未齐全 · ' + operationalLinkageLabel(picture.linkage)}</b></header>
        {picture.totals.length ? <>
          <div className="intel-op-force-charts" aria-label="按高层编制对比兵力与装备">
            {forceMetrics.map(metric => <article key={metric.field}>
              <header><b>{metric.label}</b><small>{metric.unit}</small></header>
              <EChart label={metric.label + '按集团军群和方面军比较'} option={forceCharts[metric.field]} />
            </article>)}
          </div>
          <details className="intel-op-force-values"><summary>查看阵营汇总数值 · 避免下级编制重复累计</summary>
            <div className="intel-op-force-table">
              <div className="intel-op-force-row head"><span>阵营 / 编制</span><span>兵员</span><span>坦克</span><span>火炮</span><span>飞机</span><span>舰艇</span></div>
              {picture.totals.map(force => <div className="intel-op-force-row" key={force.faction}>
                <b>{force.label}<small>{force.formations} 个高层编制</small></b>
                {['personnel', 'tanks', 'artillery', 'aircraft', 'ships'].map(field =>
                  <span key={field}>{force.fields.includes(field) ? formatCount(force[field]) : '资料缺失'}</span>)}
              </div>)}
            </div>
          </details>
          <div className="intel-op-formations">
            {picture.formations.map(unit => <article key={unit.slug}>
              <b>{unit.name}</b><small>{unit.typeLabel ?? unit.type} · {unit.snapshot.date ?? '日期未标注'}</small>
              <span>{unit.snapshot.note ?? operationalUnitsLabel(unit)}</span>
            </article>)}
          </div>
          {picture.roster.length > picture.formations.length && <details className="intel-op-roster">
            <summary>展开下级部队记录 · {picture.roster.length} 条编制 · 不重复计入上方总量</summary>
            <div>{picture.roster.map(unit => <article key={unit.slug}>
              <b>{unit.name}</b><small>{unit.typeLabel ?? unit.type} · {forceLabel(unit.faction)} · {unit.snapshot.date ?? '日期未标注'}</small>
              <span>兵员 {formatCount(unit.snapshot.personnel)} · 坦克 {formatCount(unit.snapshot.tanks)} · 火炮 {formatCount(unit.snapshot.artillery)}</span>
            </article>)}</div>
          </details>}
        </> : <div className="intel-op-empty">{loading ? '正在读取部队编制和兵力快照。' : '没有找到与该战役日期及战区同时匹配的可比编制。相关报告、迹象与设施仍可用于判断。'}</div>}
        <small>兵力按该日期之前最近的编制快照汇总；只累计集团军群、方面军或舰队等高层单位，避免把下属部队重复计入。</small>
      </section>

      <section className="intel-operational-card intel-op-map-panel">
        <header><span>THEATER MAP / 战区空间研判</span><b>{caseData.dateLabel} · 目标区 / 进攻轴 / 防线 / 补给节点</b></header>
        <OperationalMap picture={picture} focus={caseData.focus} />
        <small>箭头线与铁路取自项目整理的历史行动和交通数据；距离与路径仅作战区态势参考。</small>
      </section>

      <section className="intel-operational-card intel-op-movement">
        <header><span>ATTACK AXES / 可能进攻轴线</span><b>{picture.attackAxes.length} 条历史行动轴</b></header>
        {picture.attackAxes.length ? <div className="intel-op-axis-list">{picture.attackAxes.map((axis, index) => <article key={axis.id ?? axis.label}>
          <i>{String(index + 1).padStart(2, '0')}</i><div><b>{axis.label}</b><span>{axis.start} — {axis.end}</span><p>{axis.note}</p></div>
        </article>)}</div> : <div className="intel-op-empty">该卷宗没有关联到可定位的历史行动箭头，界面不推测具体进攻线路。</div>}
        <div className="intel-op-subhead">防线与补给网络</div>
        <div className="intel-op-route-list">
          {picture.frontlines.map(front => <article key={front.id}>
            <i className="defense" /><div><b>{front.nameZh}</b><span>距目标约 {Math.round(front.distance)} km · {front.segment.date}</span><p>{front.segment.note}</p></div>
          </article>)}
          {picture.railways.map(route => <article key={route.id}>
            <i className="supply" /><div><b>{route.nameZh}</b><span>补给交通参照 · 距目标约 {Math.round(route.distance)} km</span><p>{route.note}</p></div>
          </article>)}
          {picture.supplyNodes.map(node => <article key={node.id}>
            <i className="node" /><div><b>{node.name}</b><span>{node.kind} · 最近情报 {node.lastSeen ?? '日期未标注'}</span><p>{node.note}</p></div>
          </article>)}
          {!picture.frontlines.length && !picture.railways.length && !picture.supplyNodes.length &&
            <div className="intel-op-empty">当前卷宗没有可定位的防线或补给节点记录。</div>}
        </div>
        <small>历史战线是项目整理或插值的态势参考；铁路与设施表示交通和支撑节点，不等同于可验证的完整补给通量。</small>
      </section>

      <section className="intel-operational-card intel-op-equipment">
        <header><span>EQUIPMENT REFERENCE / 武器型号参照</span><b>{picture.weapons.length} 型 · {equipmentCountryCount} 国</b></header>
        {picture.weapons.length ? <><EChart label="参战国各武器型号战争累计产量" option={chartEquipment} onPointClick={point => {
          const selected = picture.weapons.find((item, index) => index === point.data?.equipmentIndex || (item.nameZh ?? item.name) === point.name);
          if (selected) onSelectEquipment?.(selected);
        }} /><div className="intel-op-equipment-legend">
          <span><i className="aircraft" />飞机</span><span><i className="tank" />坦克</span><span><i className="artillery" />火炮</span><span><i className="other" />其他装备</span>
        </div></> : <div className="intel-op-empty">缺少可与本案参战方对应的型号清单。</div>}
        <small>型号产量是国家层面的战争期间累计记录，不代表该战役、该战区或该日期的实装数量。</small>
      </section>

      <section className="intel-operational-card intel-op-decisions">
        <header><span>DECISION OPTIONS / 受报方决策方案</span><b>{caseData.recipient} · {caseData.decisions?.length ?? 0} 个方案</b></header>
        {caseData.decisions?.length ? <><EChart label="决策预期收益、风险和情报支撑对比" option={chartDecisions} /><div className="intel-op-decision-grid">{caseData.decisions.map(decision => <article className={decision.recommended ? 'recommended' : ''} key={decision.id}>
          <div><b>{decision.label}</b><em>{decision.recommended ? '建议方案' : '备选方案'}</em></div>
          <p>{decision.description}</p>
          <div className="intel-op-decision-scores"><span>收益 <b>{decision.gain}/5</b></span><span>风险 <b>{decision.risk}/5</b></span><span>情报支撑 <b>{decision.support}/5</b></span></div>
          {decision.note && <small>{decision.note}</small>}
        </article>)}</div></> : <div className="intel-op-empty">该卷宗没有结构化的决策方案记录。</div>}
      </section>
    </div>
  </section>;
}

function forceLabel(faction) {
  return { axis: '轴心国', allies: '盟军', comintern: '苏联', neutral: '中立' }[faction] ?? faction;
}

export default function IntelMode({ onOpenCase }) {
  const [caseId, setCaseId] = useState('');
  const [flowCaseId, setFlowCaseId] = useState(intelCases[0]?.id ?? '');
  const [viewMode, setViewMode] = useState('dashboard');
  const [survivalMode, setSurvivalMode] = useState('lead');
  const [parallelMode, setParallelMode] = useState('decision');
  const [analysisGroup, setAnalysisGroup] = useState('reliability');
  const [selectedEquipment, setSelectedEquipment] = useState(null);
  const tracks = useOrbitData('tracks.json');
  const frontlines = useOrbitData('frontlines.json');
  const strategic = useOrbitData('strategic.json');
  const weapons = useOrbitData('weapons.json');

  const cases = useMemo(() => caseId ? intelCases.filter(item => item.id === caseId) : intelCases, [caseId]);
  const summary = useMemo(() => intelModeSummary(cases), [cases]);
  const points = useMemo(() => calibrationPoints(cases), [cases]);
  const bins = useMemo(() => reliabilityBins(points, [0, 40, 60, 80, 100]), [points]);
  const selectedCase = caseId ? intelCases.find(item => item.id === caseId) : null;
  const flowCase = intelCaseById.get(flowCaseId) ?? selectedCase ?? intelCases[0];
  const operationalCase = selectedCase;
  const operationalPicture = useMemo(() => operationalCase ? buildOperationalPicture(operationalCase, {
    tracks: tracks.data ?? [],
    frontlines: frontlines.data ?? [],
    strategic: strategic.data ?? {},
    weapons: weapons.data ?? []
  }) : null, [operationalCase, tracks.data, frontlines.data, strategic.data, weapons.data]);
  const operationalLoading = !tracks.data || !frontlines.data || !strategic.data || !weapons.data;

  function switchView(next) {
    setViewMode(next);
    if (next === 'flow' && !intelCaseById.get(flowCaseId)) {
      setFlowCaseId(selectedCase?.id ?? intelCases[0]?.id ?? '');
    }
  }

  function chooseCase(id) {
    setCaseId(id);
    if (id) setFlowCaseId(id);
  }

  const calibrationOption = useMemo(() => {
    const scored = points.map((point, index) => ({
      ...point,
      jitter: point.happened ? 0.035 + (index % 3) * 0.022 : 0.035 + (index % 2) * 0.025
    }));
    return {
      animationDuration: 520,
      grid: { left: 52, right: 22, top: 30, bottom: 44 },
      tooltip: {
        ...tooltipStyle,
        formatter: params => {
          const point = params.data?.point;
          if (!point) return '';
          return '<b>' + point.shortTitle + '</b><br/>' +
            point.event + '<br/>判断概率 ' + point.probability + '% · 事后' +
            (point.happened ? '成立' : '未成立') + '<br/>' +
            point.verdict + '<br/><span style="opacity:.65">' + point.reports + ' 份报告 · ' +
            point.sources + ' 个来源</span>';
        }
      },
      xAxis: {
        type: 'value', min: 0, max: 100, name: '判断概率 %',
        nameTextStyle: { color: '#7f98a7', fontSize: 9 },
        axisLabel: { ...axisLabel, formatter: '{value}' },
        axisLine, splitLine, axisTick: { show: false }
      },
      yAxis: {
        type: 'value', min: 0, max: 1.12, interval: 1,
        name: '事后结果', nameTextStyle: { color: '#7f98a7', fontSize: 9 },
        axisLabel: { ...axisLabel, formatter: value => value === 1 ? '成立' : value === 0 ? '未成立' : '' },
        axisLine, splitLine
      },
      series: [
        {
          name: '案件', type: 'scatter', z: 5,
          data: scored.map(point => ({
            value: [point.probability, (point.happened ? 1 : 0) + point.jitter],
            point,
            symbolSize: Math.min(13, 5 + Math.sqrt(point.reports) * 1.8),
            itemStyle: {
              color: point.happened ? '#78b9a3' : '#d58b80',
              opacity: .72,
              borderColor: 'rgba(221,231,229,.38)',
              borderWidth: 0.8
            }
          })),
          emphasis: {
            scale: 1.18,
            label: {
              show: true, position: 'top', distance: 8,
              color: '#f0d9a0', fontSize: 9, formatter: params => params.data.point.shortTitle
            }
          },
          markLine: {
            silent: true, symbol: 'none',
            lineStyle: { color: 'rgba(196,168,110,.42)', type: 'dashed', width: 1 },
            label: { show: false },
            data: [[{ coord: [0, 0] }, { coord: [100, 1] }]]
          }
        },
        {
          name: '可靠性曲线', type: 'line', z: 6,
          data: bins.map(bin => ({
            value: [bin.predicted, bin.observed / 100],
            bin
          })),
          symbol: 'circle', symbolSize: 8,
          lineStyle: { color: '#e2c78d', width: 2 },
          itemStyle: { color: '#e2c78d', borderColor: '#0a0f14', borderWidth: 1 },
          label: {
            show: true, position: 'top', color: '#e2c78d', fontSize: 8,
            formatter: params => params.data.bin.label
          },
          tooltip: { formatter: params => {
            const bin = params.data?.bin;
            return bin ? bin.label + '<br/>平均判断 ' + bin.predicted.toFixed(1) +
              '% · 实际成立 ' + bin.observed.toFixed(0) + '%<br/>' + bin.count + ' 个案件' : '';
          } }
        }
      ]
    };
  }, [points, bins]);

  const survivalOption = useMemo(() => {
    const leadRows = warningLeadRows(cases);
    const delayRows = reportDelayRows(cases);
    const isLead = survivalMode === 'lead';
    const values = isLead ? leadRows.map(row => row.leadDays) : delayRows.map(row => row.hours);
    const curve = kaplanMeier(values);
    const median = medianSurvival(curve);
    const unit = isLead ? '天' : '小时';
    const maxValue = values.length ? Math.max(...values) : 1;
    return {
      animationDuration: 620,
      grid: { left: 46, right: 18, top: 30, bottom: 46 },
      tooltip: {
        ...tooltipStyle,
        trigger: 'axis',
        formatter: params => {
          const item = params.find(entry => entry.seriesName === '生存曲线');
          if (!item) return '';
          return '提前量 ≥ ' + item.value[0] + ' ' + unit + '<br/>仍处于窗口内的报告 ' +
            item.value[1].toFixed(1) + '%';
        }
      },
      xAxis: {
        type: 'value', min: 0,
        max: isLead ? Math.max(7, Math.ceil(maxValue)) : Math.max(12, Math.ceil(maxValue / 6) * 6),
        name: isLead ? '事件前天数' : '事件发生到收到报告（小时）',
        nameLocation: 'middle', nameGap: 28,
        nameTextStyle: { color: '#7f98a7', fontSize: 9 },
        axisLabel, axisLine, splitLine
      },
      yAxis: {
        type: 'value', min: 0, max: 100, name: '报告占比 %',
        nameTextStyle: { color: '#7f98a7', fontSize: 9 },
        axisLabel: { ...axisLabel, formatter: '{value}%' },
        axisLine, splitLine
      },
      series: [
        {
          name: '生存曲线', type: 'line', step: 'end', symbol: 'none', z: 4,
          data: curve.map(point => [point.time, Math.round(point.survival * 1000) / 10]),
          lineStyle: { color: '#8fc7df', width: 2.2 },
          areaStyle: { color: 'rgba(143,199,223,.17)' },
          markLine: median == null ? undefined : {
            silent: true, symbol: 'none',
            lineStyle: { color: '#e2c78d', type: 'dashed', width: 1 },
            label: {
              show: true, formatter: '中位 ' + median + ' ' + unit,
              color: '#e2c78d', fontSize: 9, position: 'insideEndTop'
            },
            data: [{ yAxis: 50 }]
          }
        },
        {
          name: '报告分布', type: 'scatter', symbolSize: 5, z: 6,
          data: values.map(value => [value, 1.5]),
          itemStyle: { color: 'rgba(226,199,141,.72)' },
          tooltip: { formatter: params => (isLead ? '提前 ' : '延迟 ') + params.value[0] + ' ' + unit }
        }
      ]
    };
  }, [cases, survivalMode]);

  const alignmentOption = useMemo(() => {
    const matrix = alignmentMatrix(cases);
    const tall = matrix.rows.length > 12;
    return {
      animation: false,
      grid: { left: 92, right: tall ? 34 : 18, top: 26, bottom: 44 },
      tooltip: {
        ...tooltipStyle,
        formatter: params => {
          const [column, row, value] = params.value;
          const offset = matrix.columns[column];
          const label = offset === 0 ? '事件日 T0' : offset > 0 ? 'T+' + offset + ' 天' : 'T' + offset + ' 天';
          return '<b>' + matrix.rows[row].title + '</b><br/>' + label + ' · ' + value + ' 份报告';
        }
      },
      xAxis: {
        type: 'category',
        data: matrix.columns.map(offset => offset === 0 ? 'T0' : offset > 0 ? '+' + offset : String(offset)),
        axisLabel: { ...axisLabel, interval: 0 },
        axisLine, splitLine: { show: false }, axisTick: { show: false },
        name: '报告抵达日（相对事件日）', nameLocation: 'middle', nameGap: 28,
        nameTextStyle: { color: '#7f98a7', fontSize: 9 }
      },
      yAxis: {
        type: 'category',
        data: matrix.rows.map(row => row.title),
        inverse: true,
        axisLabel: { color: '#c2d4de', fontSize: 9 },
        axisLine, splitLine: { show: false }, axisTick: { show: false }
      },
      visualMap: {
        min: 0, max: Math.max(1, matrix.max), calculable: false,
        orient: 'horizontal', right: 8, bottom: 0, itemWidth: 8, itemHeight: 52,
        textStyle: { color: '#8aa3b0', fontSize: 8 },
        inRange: { color: ['#121a20', '#35505c', '#8f7a45', '#e2c78d'] }
      },
      dataZoom: tall ? [{
        type: 'slider', yAxisIndex: 0, right: 4, top: 30, width: 9,
        startValue: 0, endValue: 9, zoomLock: true, brushSelect: false,
        borderColor: 'rgba(196,168,110,.22)',
        fillerColor: 'rgba(196,168,110,.14)',
        handleStyle: { color: '#b99f6a', borderColor: '#e2c78d' },
        textStyle: { color: '#7f98a7', fontSize: 8 },
        moveHandleSize: 0
      }] : undefined,
      series: [{
        type: 'heatmap', data: matrix.cells,
        label: { show: true, color: '#f4ead2', fontSize: 8, formatter: params => params.value[2] || '' },
        itemStyle: { borderColor: 'rgba(8,12,16,.7)', borderWidth: 1 },
        emphasis: { itemStyle: { borderColor: '#f3e3bd', borderWidth: 1 } },
        markLine: {
          silent: true, symbol: 'none',
          lineStyle: { color: 'rgba(224,106,95,.85)', width: 1.4, type: 'solid' },
          label: { show: true, formatter: '事件日', color: '#e06a5f', fontSize: 8, position: 'insideEndTop' },
          data: [{ xAxis: 'T0' }]
        }
      }]
    };
  }, [cases]);

  const admiraltyOption = useMemo(() => {
    const cells = admiraltyCells(cases);
    const colorFor = value => {
      if (value == null) return '#5e7180';
      if (value >= 80) return '#7fce9a';
      if (value >= 50) return '#e2c78d';
      return '#e06a5f';
    };
    return {
      animationDuration: 480,
      grid: { left: 40, right: 22, top: 30, bottom: 46 },
      tooltip: {
        ...tooltipStyle,
        formatter: params => {
          const cell = params.data?.cell;
          if (!cell) return '';
          return '<b>' + cell.reliability + cell.credibility + '</b> · 可靠性 ' +
            cell.reliability + ' / 可信度 ' + cell.credibility + '<br/>' +
            cell.sources + ' 个来源 · ' + cell.reports + ' 份报告<br/>印证率 ' +
            (cell.corroboration == null ? '—' : cell.corroboration + '%');
        }
      },
      xAxis: {
        type: 'category', data: ['1', '2', '3', '4', '5', '6'], name: '信息可信度',
        nameLocation: 'middle', nameGap: 28, nameTextStyle: { color: '#7f98a7', fontSize: 9 },
        axisLabel: axisLabel, axisLine, splitLine: { show: false }, axisTick: { show: false }
      },
      yAxis: {
        type: 'category', data: ['A', 'B', 'C', 'D', 'E', 'F'], inverse: true, name: '来源可靠性',
        nameTextStyle: { color: '#7f98a7', fontSize: 9 },
        axisLabel: { ...axisLabel, fontSize: 10 }, axisLine, splitLine: { show: false }, axisTick: { show: false }
      },
      series: [{
        type: 'scatter',
        data: cells.map(cell => ({
          value: [String(cell.credibility), cell.reliability],
          cell,
          symbolSize: 12 + Math.sqrt(Math.max(1, cell.reports)) * 8,
          itemStyle: {
            color: colorFor(cell.corroboration), opacity: .85,
            borderColor: 'rgba(7,12,16,.9)', borderWidth: 1.5
          }
        })),
        label: {
          show: true, position: 'inside', color: '#08110f', fontSize: 8, fontWeight: 700,
          formatter: params => params.data.cell.reports || ''
        },
        emphasis: { scale: 1.12 }
      }]
    };
  }, [cases]);

  const parallelOption = useMemo(() => {
    const decisions = decisionRows(cases);
    const scenarios = scenarioRows(cases);
    if (parallelMode === 'decision') {
      return {
        animationDuration: 450,
        parallel: { left: 54, right: 34, top: 34, bottom: 26 },
        parallelAxis: [
          { dim: 0, name: '收益', min: 0, max: 5, nameTextStyle: { color: '#c9a45e', fontSize: 10 }, axisLabel: axisLabel, axisLine },
          { dim: 1, name: '风险', min: 0, max: 5, nameTextStyle: { color: '#e06a5f', fontSize: 10 }, axisLabel: axisLabel, axisLine },
          { dim: 2, name: '证据支撑', min: 0, max: 5, nameTextStyle: { color: '#8fc7df', fontSize: 10 }, axisLabel: axisLabel, axisLine }
        ],
        tooltip: {
          ...tooltipStyle,
          formatter: params => {
            const row = params.data?.row;
            return row ? '<b>' + row.label + '</b><br/>' + row.caseTitle +
              '<br/>收益 ' + row.gain + ' · 风险 ' + row.risk + ' · 支撑 ' + row.support +
              (row.recommended ? '<br/><span style="color:#e2c78d">推荐方案</span>' : '') : '';
          }
        },
        series: [{
          type: 'parallel',
          data: decisions.map(row => ({
            value: [row.gain, row.risk, row.support], row,
            lineStyle: {
              color: row.recommended ? '#e2c78d' : 'rgba(127,166,184,.32)',
              width: row.recommended ? 2.2 : 1,
              opacity: row.recommended ? 1 : .75
            }
          })),
          lineStyle: { width: 1 },
          emphasis: { lineStyle: { width: 3, opacity: 1 } }
        }]
      };
    }
    return {
      animationDuration: 450,
      parallel: { left: 54, right: 34, top: 34, bottom: 26 },
      parallelAxis: [
        { dim: 0, name: '概率 %', min: 0, max: 100, nameTextStyle: { color: '#e2c78d', fontSize: 10 }, axisLabel: axisLabel, axisLine },
        { dim: 1, name: '影响', min: 0, max: 3, nameTextStyle: { color: '#e06a5f', fontSize: 10 }, axisLabel: { ...axisLabel, formatter: value => ({ 1: '低', 2: '中', 3: '高' }[value] ?? '') }, axisLine },
        { dim: 2, name: '证据 %', min: 0, max: 100, nameTextStyle: { color: '#8fc7df', fontSize: 10 }, axisLabel: axisLabel, axisLine }
      ],
      tooltip: {
        ...tooltipStyle,
        formatter: params => {
          const row = params.data?.row;
          return row ? '<b>' + row.label + '</b><br/>' + row.caseTitle +
            '<br/>概率 ' + row.probability + '% · 影响 ' + ({ high: '高', medium: '中', low: '低' }[row.impactLabel] ?? row.impactLabel) +
            ' · 证据 ' + row.evidence + '%' : '';
        }
      },
      series: [{
        type: 'parallel',
        data: scenarios.map(row => ({
          value: [row.probability, row.impact, row.evidence], row,
          lineStyle: {
            color: row.tone === 'risk' ? 'rgba(224,106,95,.72)' : row.tone === 'opportunity' ? 'rgba(127,206,154,.72)' : 'rgba(226,199,141,.6)',
            width: 1.2
          }
        })),
        lineStyle: { width: 1 },
        emphasis: { lineStyle: { width: 3, opacity: 1 } }
      }]
    };
  }, [cases, parallelMode]);

  const chordOption = useMemo(() => {
    const chord = sourceCaseChord(cases);
    const caseIndex = new Map(intelCases.map((item, index) => [item.id, index]));
    return {
      animationDuration: 550,
      tooltip: {
        ...tooltipStyle,
        formatter: params => {
          if (params.dataType === 'edge') {
            return params.data.sourceName + ' → ' + params.data.targetName + '<br/>' + params.data.value + ' 份报告';
          }
          return '<b>' + params.name + '</b>';
        }
      },
      series: [{
        type: 'chord',
        center: ['50%', '52%'],
        radius: ['57%', '70%'],
        padAngle: 2,
        data: chord.nodes.map(node => {
          if (node.kind === 'type') {
            const meta = sourceTypeMeta[node.name] ?? {};
            return {
              id: node.id, name: meta.short ?? node.name,
              itemStyle: { color: meta.color ?? '#8fc7df' },
              label: { color: '#dcebf5', fontSize: 9 }
            };
          }
          const index = caseIndex.get(node.id.replace('case:', '')) ?? 0;
          return {
            id: node.id, name: node.name,
            itemStyle: { color: caseColor(index), opacity: .82 },
            label: { show: cases.length <= 12, color: '#c9d8e1', fontSize: 9 }
          };
        }),
        links: chord.links.map(link => {
          const source = chord.nodes.find(node => node.id === link.source);
          const target = chord.nodes.find(node => node.id === link.target);
          return {
            source: link.source, target: link.target, value: link.value,
            sourceName: sourceTypeMeta[source?.name]?.short ?? source?.name ?? link.source,
            targetName: target?.name ?? link.target
          };
        }),
        itemStyle: { borderColor: '#080d12', borderWidth: 1 },
        lineStyle: { color: 'source', opacity: .28, width: 1 },
        label: { show: true, color: '#dcebf5', fontSize: 9 },
        emphasis: { focus: 'adjacency', lineStyle: { opacity: .62 } }
      }]
    };
  }, [cases]);

  const headerCase = viewMode === 'flow' ? flowCase : selectedCase;

  return <main className={'analysis-view orbit-intel-mode' + (viewMode === 'flow' ? ' intel-flow-mode' : '')}>
    <header className="analysis-page-header intel-mode-header">
      <div>
        <span className="intel-mode-kicker">INTELLIGENCE MODE / 情报模式</span>
        <h1>{viewMode === 'flow' ? '全球情报流向' : '情报判断实验室'}</h1>
        <p>{viewMode === 'flow'
          ? '情报从来源位置升起，沿约 10 公里高空弧线落向目标；光点表示报告正在抵达。'
          : intelCases.length + ' 份战时卷宗放在同一套尺度上：判断有多准、预警有多早、来源有多可靠、决策如何取舍。'}</p>
      </div>
      <div className="intel-mode-header-actions">
        <Segmented className="intel-mode-view-switch" size="small" value={viewMode} onChange={switchView}
          options={[{ value: 'dashboard', label: '统计仪表' }, { value: 'flow', label: '3D 流向' }]} />
        <Tag className="intel-mode-archive-tag">全档案 · {intelCases.length} 案</Tag>
        {headerCase && <Button type="primary" ghost onClick={() => onOpenCase?.(headerCase.id)}>
          打开《{caseShort(headerCase)}》卷宗
        </Button>}
      </div>
    </header>

    <nav className="intel-mode-cases" aria-label="选择情报卷宗">
      {viewMode === 'dashboard' && <button type="button" className={!caseId ? 'active' : ''} onClick={() => chooseCase('')}>
        <small>1937—1945</small><b>全部案件</b><i className="all" />
      </button>}
      {intelCases.map((caseData, index) => {
        const point = calibrationPoints([caseData])[0];
        const active = viewMode === 'flow' ? flowCaseId === caseData.id : caseId === caseData.id;
        return <button type="button" key={caseData.id}
          className={active ? 'active' : ''}
          onClick={() => chooseCase(caseData.id)}>
          <small>{caseData.month}</small>
          <b>{caseShort(caseData)}</b>
          <i style={{ '--case-color': caseColor(index), '--probability': (point?.probability ?? 0) + '%' }} />
        </button>;
      })}
    </nav>

    {viewMode === 'flow' ? <IntelFlowView caseData={flowCase} /> : <>
    {operationalCase ? <OperationalTheater caseData={operationalCase} picture={operationalPicture} loading={operationalLoading} onSelectEquipment={setSelectedEquipment} /> :
      <section className="intel-archive-overview" aria-label="全档案态势概览">
        <div>
          <span className="intel-mode-kicker">ARCHIVE OVERVIEW / 全档案态势</span>
          <h2>跨案件情报总览</h2>
          <p>当前汇总 {summary.cases} 份历史卷宗。选择下方任一案件，可查看对应的作战态势、兵力编制、武器装备与情景研判。</p>
        </div>
        <div className="intel-archive-overview-stats">
          <article><small>覆盖时期</small><b>1937—1945</b></article>
          <article><small>情报报告</small><b>{summary.reports.toLocaleString()} <em>份</em></b></article>
          <article><small>情报来源</small><b>{summary.sources.toLocaleString()} <em>个</em></b></article>
          <article><small>历史案件</small><b>{summary.cases} <em>案</em></b></article>
        </div>
      </section>}
    <section className="intel-mode-metrics" aria-label="情报模式指标">
      <Metric label="CASES / 案件" value={summary.cases} unit="案" note={intelCases.length + ' 份情报卷宗'} />
      <Metric label="REPORTS / 报告" value={summary.reports} unit="份" note="截至各自知识截止" />
      <Metric label="SOURCES / 来源" value={summary.sources} unit="个" note={summary.sourceTypes + ' 类情报渠道'} />
      <Metric label="WARNING / 中位预警" value={summary.medianLead ?? '—'} unit="天" note="报告抵达距事件日" tone="gold" />
      <Metric label="BRIER / 校准" value={summary.brier == null ? '—' : summary.brier.toFixed(3)} unit="" note={'技能分 ' + percent(summary.skill) + ' · 越低越准'} tone="cyan" />
      <Metric label="CORROBORATION / 印证率" value={summary.corroboration ?? '—'} unit="%" note="已核实报告占比" tone="green" />
    </section>

    <IntelResearchAtlas cases={cases} selectedId={caseId} onSelect={chooseCase} />

    <div className="intel-analysis-tabs" role="tablist" aria-label="统计分析分组">
      <Segmented size="small" value={analysisGroup} onChange={setAnalysisGroup}
        options={[{ value: 'reliability', label: '判断质量' }, { value: 'timing', label: '报告节律' }, { value: 'decisions', label: '决策与来源' }]} />
    </div>
    <div className="intel-mode-grid" data-analysis-group={analysisGroup}>
      <Panel className="intel-mode-calibration"
        kicker="RELIABILITY DIAGRAM" title="判断校准" meta={points.length + ' 个可检验判断'}
        reading="横轴是当时给出的概率，纵轴是战后事实；对角线为完美校准。气泡越大，报告越多，悬停可查看案件。">
        {points.length ? <EChart label="情报判断可靠性校准图" option={calibrationOption} /> : <Empty description="暂无校准数据" />}
        <footer className="intel-mode-chart-foot">
          <span><i className="dot correct" />判断成立</span>
          <span><i className="dot wrong" />判断未成立</span>
          <span><i className="line" />分箱可靠性曲线</span>
          <small>Brier {summary.brier?.toFixed(3)} · 曲线越贴近对角线，概率越可信。</small>
        </footer>
      </Panel>

      <Panel className="intel-mode-survival"
        kicker="KAPLAN–MEIER" title="预警生存曲线" meta={summary.reports + ' 份报告'}
        reading={'曲线下降越慢，预警越早。全档案的中位提前量只有 ' + (summary.medianLead ?? '—') + ' 天，说明多数情报属于战术预警，战略预警仍然稀缺。'}>
        <div className="intel-mode-panel-toolbar">
          <Segmented size="small" value={survivalMode} onChange={setSurvivalMode}
            options={[{ value: 'lead', label: '预警提前量' }, { value: 'lag', label: '报告时延' }]} />
          <span>中位 {medianSurvival(kaplanMeier(
            survivalMode === 'lead'
              ? warningLeadRows(cases).map(row => row.leadDays)
              : reportDelayRows(cases).map(row => row.hours)
          )) ?? '—'} {survivalMode === 'lead' ? '天' : '小时'}</span>
        </div>
        <EChart label="情报预警提前量生存曲线" option={survivalOption} />
        <footer className="intel-mode-chart-foot">
          <span><i className="line" />生存函数 S(t)</span>
          <span><i className="dot gold" />每份报告</span>
          <small>Kaplan–Meier 阶梯曲线 · 底部散点为报告分布</small>
        </footer>
      </Panel>

      <Panel className="intel-mode-alignment"
        kicker="EVENT-ALIGNED MATRIX" title="报告抵达节律" meta="相对事件日"
        reading="把每份报告对齐到事件日 T0，可以看到预警如何在最后一周突然堆积；红色竖线是事件发生当天。">
        <EChart label="报告抵达相对事件日热力图" option={alignmentOption} />
        <footer className="intel-mode-chart-foot">
          <span><i className="line red" />事件日 T0</span>
          <small>颜色越亮，该日抵达的报告越多。</small>
        </footer>
      </Panel>

      <Panel className="intel-mode-admiralty"
        kicker="ADMIRALTY MATRIX" title="来源可靠性 × 可信度" meta={summary.sources + ' 个来源'}
        reading="纵轴沿用 Admiralty 的 A–F 来源可靠性，横轴是 1–6 信息可信度。气泡大小表示报告数，颜色表示印证率。">
        <EChart label="Admiralty 来源可靠性与可信度气泡矩阵" option={admiraltyOption} />
        <footer className="intel-mode-chart-foot">
          <span><i className="dot green" />印证率 ≥ 80%</span>
          <span><i className="dot gold" />50–80%</span>
          <span><i className="dot red" />低于 50%</span>
          <small>气泡面积 = 报告数。</small>
        </footer>
      </Panel>

      <Panel className="intel-mode-parallel"
        kicker="PARALLEL COORDINATES" title={parallelMode === 'decision' ? '决策空间' : '情景空间'}
        meta={parallelMode === 'decision' ? decisionRows(cases).length + ' 个方案' : scenarioRows(cases).length + ' 个情景'}
        reading={parallelMode === 'decision'
          ? '每条折线是一个行动方案，三条轴分别是收益、风险与证据支撑；金色为卷宗推荐方案。'
          : '每条折线是一个未来情景，三条轴分别是概率、影响与证据强度；红色是风险情景，绿色是机会情景。'}>
        <div className="intel-mode-panel-toolbar">
          <Segmented size="small" value={parallelMode} onChange={setParallelMode}
            options={[{ value: 'decision', label: '决策空间' }, { value: 'scenario', label: '情景空间' }]} />
          <span>{selectedCase ? caseShort(selectedCase) : '全部案件'}</span>
        </div>
        <EChart label={parallelMode === 'decision' ? '决策收益风险支撑平行坐标图' : '情景概率影响证据平行坐标图'} option={parallelOption} />
        <footer className="intel-mode-chart-foot">
          <span><i className="line gold" />推荐 / 基准</span>
          {parallelMode === 'scenario' && <span><i className="line red" />风险情景</span>}
          {parallelMode === 'scenario' && <span><i className="line green" />机会情景</span>}
          <small>平行坐标（Inselberg）适合比较多维取舍，折线交叉处就是权衡发生的位置。</small>
        </footer>
      </Panel>

      <Panel className="intel-mode-chord"
        kicker="CHORD DIAGRAM" title="来源结构" meta={summary.sourceTypes + ' 类渠道'}
        reading="外环左侧是情报渠道，右侧是卷宗；弦的粗细表示该渠道为该案提供了多少份报告。信号情报与人工情报构成主骨架。">
        <EChart label="情报来源类型与卷宗和弦图" option={chordOption} />
        <footer className="intel-mode-chart-foot">
          <span><i className="dot cyan" />渠道 → 卷宗</span>
          <small>弦宽 = 报告数 · 悬停查看具体流量。</small>
        </footer>
      </Panel>
    </div>

    <footer className="intel-mode-method">
      <b>METHOD / 方法说明</b>
      <p>校准使用 Brier 分数与可靠性分箱；预警窗口使用 Kaplan–Meier 生存估计；来源矩阵沿用 Admiralty 可靠性 A–F 与可信度 1–6；决策与情景使用平行坐标。{intelCases.length} 个案件只用于方法演示，统计结论不应外推为普遍规律。</p>
    </footer>
    </>}
    <Modal open={Boolean(selectedEquipment)} title={selectedEquipment?.nameZh ?? selectedEquipment?.name ?? '装备资料'} footer={null} onCancel={() => setSelectedEquipment(null)} destroyOnClose>
      {selectedEquipment && <div className="intel-equipment-detail">
        <div className="intel-equipment-detail-heading"><Tag>{({ aircraft: '飞机', tank: '坦克', artillery: '火炮', other: '其他装备' })[selectedEquipment.category] ?? '装备'}</Tag><b>{selectedEquipment.name}</b></div>
        <Descriptions size="small" column={1} items={[
          { key: 'country', label: '装备国家', children: selectedEquipment.country },
          { key: 'year', label: '服役/投产年份', children: selectedEquipment.year ?? '未整理' },
          { key: 'production', label: '战争期间累计产量', children: selectedEquipment.specs?.production == null ? '未整理' : selectedEquipment.specs.production.toLocaleString() },
          { key: 'weight', label: '重量', children: selectedEquipment.specs?.weight_t == null ? '未整理' : selectedEquipment.specs.weight_t + ' 吨' },
          { key: 'speed', label: '最高速度', children: selectedEquipment.specs?.speed_kmh == null ? '未整理' : selectedEquipment.specs.speed_kmh + ' 千米/小时' },
          { key: 'range', label: '航程/行程', children: selectedEquipment.specs?.range_km == null ? '未整理' : selectedEquipment.specs.range_km + ' 千米' },
          { key: 'crew', label: '乘员', children: selectedEquipment.specs?.crew == null ? '未整理' : selectedEquipment.specs.crew + ' 人' },
          { key: 'mainGun', label: '主要武器', children: selectedEquipment.specs?.main_gun ?? '未整理' },
          { key: 'armor', label: '装甲', children: selectedEquipment.specs?.armor_mm == null ? '未整理' : selectedEquipment.specs.armor_mm + ' 毫米' },
          { key: 'description', label: '简介', children: selectedEquipment.description ?? '暂无简介' }
        ]} />
        <p className="intel-equipment-detail-note">产量为国家层面的战争期间累计记录，不代表当前案件、战区或日期的实装数量。参数可能因型号批次和统计口径而异。</p>
      </div>}
    </Modal>
  </main>;
}
