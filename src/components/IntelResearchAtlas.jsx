import { useMemo, useState } from 'react';
import { sourceTypeMeta } from '../data/intel/meta.js';
import { reportsWithinCutoff, wordStats } from '../data/intel/aggregate.js';
import IntelWordCloud from './IntelWordCloud.jsx';

const sourceTypes = Object.keys(sourceTypeMeta);
const stanceOrder = ['supports', 'contradicts', 'neutral'];
const stanceLabels = { supports: '支持判断', contradicts: '存疑反证', neutral: '背景信息' };
const stanceColors = { supports: '#8fd1ad', contradicts: '#e58b79', neutral: '#91b9d0' };
const TAU = Math.PI * 2;

function pointAt(cx, cy, radius, angle) {
  return [cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius];
}

function arcPath(cx, cy, radius, start, end) {
  const [x1, y1] = pointAt(cx, cy, radius, start);
  const [x2, y2] = pointAt(cx, cy, radius, end);
  return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A ${radius} ${radius} 0 ${end - start > Math.PI ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function displayName(caseData) {
  return caseData.title.split('：')[0];
}

function reportOffset(caseData, report) {
  const anchor = Date.parse(caseData.dateLabel + 'T00:00:00Z');
  const received = Date.parse(report.received);
  return Number.isFinite(anchor) && Number.isFinite(received) ? Math.round((received - anchor) / 86400000) : null;
}

function reportMatches(caseData, report, filters, options = {}) {
  if (filters.dataMode === 'curated' && report.isSynthetic) return false;
  const source = caseData.sources.find(item => item.id === report.sourceId);
  if (filters.sourceType && source?.type !== filters.sourceType) return false;
  if (filters.stance && report.stance !== filters.stance) return false;
  if (filters.timeBin && !options.ignoreTime) {
    const bounds = { early: [-30, -8], final: [-7, -1], event: [0, 0], after: [1, 30] }[filters.timeBin];
    const offset = reportOffset(caseData, report);
    if (!bounds || offset === null || offset < bounds[0] || offset > bounds[1]) return false;
  }
  if (filters.word && !options.ignoreWord) {
    const hasKeyword = report.keywords?.some(item => item.text === filters.word);
    if (!hasKeyword && !report.text?.includes(filters.word)) return false;
  }
  return true;
}

function buildRows(cases, filters = {}, options = {}) {
  const sorted = [...cases].sort((left, right) => left.dateLabel.localeCompare(right.dateLabel));
  return sorted.map((caseData, index) => {
    const reports = reportsWithinCutoff(caseData).filter(report => reportMatches(caseData, report, filters, options));
    const sourceCounts = Object.fromEntries(sourceTypes.map(type => {
      const sourceIds = new Set(caseData.sources.filter(source => source.type === type).map(source => source.id));
      return [type, reports.filter(report => sourceIds.has(report.sourceId)).length];
    }));
    const reportCount = reports.length;
    const verified = reportCount ? reports.filter(report => report.verified).length / reportCount : 0;
    const synthetic = reportCount ? reports.filter(report => report.isSynthetic).length / reportCount : 0;
    const lead = reportCount ? reports.reduce((sum, report) => sum + Math.max(0, -reportOffset(caseData, report)), 0) / reportCount : 0;
    const stances = Object.fromEntries(stanceOrder.map(stance => [stance, reports.filter(report => report.stance === stance).length]));
    return { id: caseData.id, caseData, index, name: caseData.title.split('：')[0], month: caseData.month,
      reports, reportCount, sourceCounts, verified, synthetic, lead, stances,
      color: 'hsl(' + Math.round((index * 137.5 + 36) % 360) + ' 49% 63%)' };
  });
}

function CircleTreeHeatmap({ rows, selectedId, onSelect }) {
  const cx = 300;
  const cy = 300;
  const angleFor = index => -Math.PI / 2 + TAU * index / rows.length;
  const types = sourceTypes.filter(type => rows.some(row => row.sourceCounts[type]));
  const maxReports = Math.max(1, ...rows.map(row => row.reportCount));
  const maxLead = Math.max(1, ...rows.map(row => row.lead));
  const centers = new Map(types.map((type, index) => [type, -Math.PI / 2 + TAU * index / types.length]));
  const radii = [198, 210, 222, 234];
  const trackValues = row => [
    row.reportCount / maxReports,
    row.verified,
    row.synthetic,
    row.lead / maxLead
  ];

  return <div className="intel-radial-wrap">
    <svg className="intel-radial-tree" viewBox="0 0 600 600" role="img" aria-label="情报来源至事件卷宗的环状关系图与四轨道热图">
      <defs>
        <radialGradient id="intel-radial-core">
          <stop offset="0" stopColor="#192a2d" />
          <stop offset="1" stopColor="#0b1114" />
        </radialGradient>
      </defs>
      {[88, 105, 155, 190, ...radii].map(radius => <circle key={radius} cx={cx} cy={cy} r={radius} className="intel-radial-guide" />)}
      {rows.flatMap(row => {
        const caseAngle = angleFor(row.index);
        const casePoint = pointAt(cx, cy, 174, caseAngle);
        return types.filter(type => row.sourceCounts[type] > 0).map(type => {
          const hubAngle = centers.get(type);
          const hubPoint = pointAt(cx, cy, 88, hubAngle);
          const angleDelta = ((caseAngle - hubAngle + Math.PI * 3) % TAU) - Math.PI;
          const controlPoint = pointAt(cx, cy, 132, hubAngle + angleDelta / 2);
          return <path key={`${type}-${row.id}`} d={`M ${hubPoint.join(' ')} Q ${controlPoint.join(' ')} ${casePoint.join(' ')}`}
            className={'intel-radial-link' + (selectedId === row.id ? ' selected' : '')}
            style={{ stroke: sourceTypeMeta[type].color, strokeWidth: 0.6 + Math.sqrt(row.sourceCounts[type]) * 0.55 }} />;
        });
      })}
      {rows.map(row => {
        const angle = angleFor(row.index);
        const [x, y] = pointAt(cx, cy, 174, angle);
        const half = Math.PI / rows.length * 0.72;
        const values = trackValues(row);
        const tracks = values.map((value, track) => {
          const end = angle + Math.max(0.012, half * 2 * Math.min(1, value));
          const [sx, sy] = pointAt(cx, cy, radii[track], angle - half);
          const [ex, ey] = pointAt(cx, cy, radii[track], end - half);
          const largeArc = end - angle + half > Math.PI ? 1 : 0;
          const color = ['#d5b66f', '#8fd1ad', '#da8b70', '#88b8d0'][track];
          return <g key={`${row.id}-track-${track}`}>
            <path d={arcPath(cx, cy, radii[track], angle - half, angle + half)} className="intel-radial-track-bg" />
            <path d={`M ${sx} ${sy} A ${radii[track]} ${radii[track]} 0 ${largeArc} 1 ${ex} ${ey}`}
              className="intel-radial-track-value" style={{ stroke: color, opacity: 0.34 + value * 0.64 }} />
          </g>;
        });
        return <g key={row.id} className={'intel-radial-case' + (selectedId === row.id ? ' selected' : '')} role="button" tabIndex="0" aria-label={`${row.name}，${row.reportCount} 份报告`} aria-pressed={selectedId === row.id}
          onClick={() => onSelect(row.id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(row.id); } }}>
          <title>{row.name} · {row.month} · {row.reportCount} 份报告 · 印证率 {Math.round(row.verified * 100)}% · 模拟数据 {Math.round(row.synthetic * 100)}%</title>
          {tracks}
          <line x1={cx} y1={cy} x2={x} y2={y} className="intel-radial-spoke" />
          <circle cx={x} cy={y} r={selectedId === row.id ? 6 : 4.2} fill={row.color} className="intel-radial-case-dot" />
        </g>;
      })}
      {types.map(type => {
        const angle = centers.get(type);
        const [x, y] = pointAt(cx, cy, 88, angle);
        const total = rows.reduce((sum, row) => sum + row.sourceCounts[type], 0);
        return <g key={type}>
          <circle cx={x} cy={y} r={9 + Math.sqrt(total) * 0.45} fill={sourceTypeMeta[type].color} fillOpacity=".17" stroke={sourceTypeMeta[type].color} strokeOpacity=".82" />
          <circle cx={x} cy={y} r="3" fill={sourceTypeMeta[type].color} />
          <text x={x} y={y + (angle > Math.PI / 2 && angle < Math.PI * 1.5 ? 19 : -13)} textAnchor="middle" className="intel-radial-type-label">{sourceTypeMeta[type].short}</text>
        </g>;
      })}
      <circle cx={cx} cy={cy} r="37" fill="url(#intel-radial-core)" className="intel-radial-hub" />
      <text x={cx} y={cy - 3} textAnchor="middle" className="intel-radial-total">{rows.length}</text>
      <text x={cx} y={cy + 13} textAnchor="middle" className="intel-radial-caption">卷宗</text>
    </svg>
    <div className="intel-radial-legend">
      <span><i className="source" />来源类型 → 卷宗</span>
      <span><i className="track reports" />报告量</span>
      <span><i className="track verified" />印证率</span>
      <span><i className="track synthetic" />模拟数据占比</span>
      <span><i className="track lead" />平均预警提前量</span>
    </div>
  </div>;
}

function RadialSourceBars({ rows }) {
  const totals = sourceTypes.map(type => ({
    type,
    value: rows.reduce((sum, row) => sum + row.sourceCounts[type], 0),
    color: sourceTypeMeta[type].color
  })).filter(item => item.value).sort((left, right) => right.value - left.value);
  const max = Math.max(1, ...totals.map(item => item.value));
  const cx = 180;
  const cy = 164;
  const inner = 59;
  const maxLength = 83;
  const barsPerType = 22;

  return <svg className="intel-radial-bars" viewBox="0 0 360 330" role="img" aria-label="各类情报来源报告量环形柱状图">
    {[inner, inner + maxLength * 0.5, inner + maxLength].map(radius => <circle key={radius} cx={cx} cy={cy} r={radius} className="intel-source-ring-guide" />)}
    {totals.map((item, index) => {
      const span = TAU / totals.length;
      const start = -Math.PI / 2 + span * index + span * 0.12;
      const width = span * 0.74;
      const filled = Math.max(1, Math.round(barsPerType * item.value / max));
      return <g key={item.type}>
        {Array.from({ length: barsPerType }, (_, bar) => {
          const angle = start + width * bar / barsPerType;
          const height = 8 + bar * 0.82;
          const [x1, y1] = pointAt(cx, cy, inner + height, angle);
          const [x2, y2] = pointAt(cx, cy, inner + height + 2.6, angle);
          const visible = bar >= barsPerType - filled;
          return <line key={bar} x1={x1} y1={y1} x2={x2} y2={y2} stroke={item.color} strokeWidth="2.5" strokeLinecap="round" opacity={visible ? 0.4 + bar / barsPerType * 0.6 : 0.1} />;
        })}
        {(() => {
          const [tx, ty] = pointAt(cx, cy, inner + maxLength + 20, start + width / 2);
          return <text x={tx} y={ty} textAnchor="middle" className="intel-source-ring-label">{item.type}</text>;
        })()}
      </g>;
    })}
    <circle cx={cx} cy={cy} r="47" className="intel-source-ring-core" />
    <text x={cx} y={cy - 3} textAnchor="middle" className="intel-source-ring-number">{totals.reduce((sum, item) => sum + item.value, 0).toLocaleString('zh-CN')}</text>
    <text x={cx} y={cy + 14} textAnchor="middle" className="intel-source-ring-caption">份报告</text>
    <text x={cx} y="311" textAnchor="middle" className="intel-source-ring-note">每段 22 格 · 格数代表相对报告量</text>
  </svg>;
}

function TimelineHeatmap({ rows, selectedSource, selectedBin, onSelect }) {
  const bins = [
    { id: 'early', label: '事件前 30–8 天', min: -30, max: -8 },
    { id: 'final', label: '事件前 7–1 天', min: -7, max: -1 },
    { id: 'event', label: '事件当天', min: 0, max: 0 },
    { id: 'after', label: '事件后 1–30 天', min: 1, max: 30 }
  ];
  const records = rows.flatMap(row => row.reports.map(report => ({ row, report, type: row.caseData.sources.find(item => item.id === report.sourceId)?.type }))); 
  const types = sourceTypes.filter(type => records.some(record => record.type === type));
  const left = 118, top = 31, cellWidth = 112, cellHeight = 32;
  const max = Math.max(1, ...types.flatMap(type => bins.map(bin => records.filter(record => {
    const offset = reportOffset(record.row.caseData, record.report);
    return record.type === type && offset >= bin.min && offset <= bin.max;
  }).length)));
  return <div className="intel-timeline-scroll"><svg className="intel-timeline-heatmap" viewBox={'0 0 ' + (left + cellWidth * bins.length + 8) + ' ' + (top + types.length * cellHeight + 12)} role="img" aria-label="各类情报来源在事件前后的报告抵达热图">
    {bins.map((bin, index) => <text key={bin.id} x={left + index * cellWidth + cellWidth / 2} y="18" textAnchor="middle" className="intel-timeline-heading">{bin.label}</text>)}
    {types.map((type, rowIndex) => <g key={type}><text x={left - 8} y={top + rowIndex * cellHeight + 19} textAnchor="end" className="intel-timeline-type">{sourceTypeMeta[type].label}</text>
      {bins.map((bin, columnIndex) => {
        const count = records.filter(record => { const offset = reportOffset(record.row.caseData, record.report); return record.type === type && offset >= bin.min && offset <= bin.max; }).length;
        const active = selectedSource === type && selectedBin === bin.id;
        const opacity = count ? .12 + .8 * Math.sqrt(count / max) : .035;
        return <g key={bin.id} className="intel-timeline-cell" role="button" tabIndex="0" aria-pressed={active} aria-label={sourceTypeMeta[type].label + '，' + bin.label + '，' + count + '份报告'}
          onClick={() => onSelect(active ? '' : type, active ? '' : bin.id)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelect(active ? '' : type, active ? '' : bin.id); } }}>
          <rect x={left + columnIndex * cellWidth + 2} y={top + rowIndex * cellHeight + 2} width={cellWidth - 6} height={cellHeight - 5} rx="2" fill={sourceTypeMeta[type].color} fillOpacity={opacity} className={active ? 'selected' : ''} />
          <text x={left + columnIndex * cellWidth + cellWidth / 2} y={top + rowIndex * cellHeight + 19} textAnchor="middle" className="intel-timeline-count">{count}</text>
          <title>{sourceTypeMeta[type].label} · {bin.label} · {count}份</title></g>;
      })}</g>)}
  </svg></div>;
}

function EvidenceGraph({ rows, selectedReport, onSelectReport, onSelectSource, onSelectStance }) {
  const records = rows.flatMap(row => row.reports.map(report => ({ row, report, source: row.caseData.sources.find(item => item.id === report.sourceId) })))
    .sort((a, b) => Date.parse(b.report.received) - Date.parse(a.report.received)).slice(0, 28);
  const height = Math.max(250, records.length * 19 + 45);
  const typeY = new Map(sourceTypes.map((type, index) => [type, 48 + index * Math.max(28, (height - 90) / Math.max(1, sourceTypes.length - 1))]));
  const stanceY = new Map(stanceOrder.map((stance, index) => [stance, 70 + index * (height - 112) / 2]));
  const chosen = selectedReport && records.find(item => item.row.id === selectedReport.row.id && item.report.id === selectedReport.report.id);
  return <div className="intel-evidence-layout"><div className="intel-knowledge-scroll"><svg className="intel-evidence-graph" viewBox={'0 0 900 ' + height} role="img" aria-label="情报来源、单条报告和判断立场关系图">
    <g className="intel-graph-column-labels"><text x="20" y="18">来源渠道</text><text x="300" y="18">报告证据 · 按抵达时间排序</text><text x="755" y="18">判断立场</text></g>
    {records.map((item, index) => {
      const y = 38 + index * 19;
      const type = item.source?.type || 'SIGINT';
      const stance = stanceOrder.includes(item.report.stance) ? item.report.stance : 'neutral';
      const active = selectedReport?.row.id === item.row.id && selectedReport?.report.id === item.report.id;
      const label = item.report.label.length > 34 ? item.report.label.slice(0, 34) + '…' : item.report.label;
      return <g key={item.row.id + item.report.id} className={'intel-evidence-report' + (active ? ' selected' : '')} role="button" tabIndex="0" aria-pressed={active}
        aria-label={item.row.name + '，' + item.report.label + '，' + stanceLabels[stance]} onClick={() => onSelectReport(item)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onSelectReport(item); } }}>
        <path d={'M 190 ' + typeY.get(type) + ' C 238 ' + typeY.get(type) + ', 250 ' + y + ', 292 ' + y + ' M 622 ' + y + ' C 680 ' + y + ', 692 ' + stanceY.get(stance) + ', 744 ' + stanceY.get(stance)} className="intel-evidence-edge" style={{ stroke: sourceTypeMeta[type]?.color, opacity: active ? .9 : .24 }} />
        <rect x="292" y={y - 7} width="330" height="14" rx="2" /><circle cx="301" cy={y} r="2.5" fill={stanceColors[stance]} />
        <text x="310" y={y + 2.5} className="intel-evidence-label">{item.row.name} · {label}</text>
        <title>{item.row.name} · {item.report.label} · {item.report.received} · {stanceLabels[stance]}</title></g>;
    })}
    {sourceTypes.filter(type => records.some(item => item.source?.type === type)).map(type => <g key={type} className="intel-evidence-filter" role="button" tabIndex="0" aria-label={'筛选' + sourceTypeMeta[type].label}
      onClick={() => onSelectSource(type)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onSelectSource(type); }}>
      <circle cx="170" cy={typeY.get(type)} r="7" fill={sourceTypeMeta[type].color} fillOpacity=".18" stroke={sourceTypeMeta[type].color} /><text x="183" y={typeY.get(type) + 3} className="intel-graph-type-label">{sourceTypeMeta[type].label}</text></g>)}
    {stanceOrder.map(stance => <g key={stance} className="intel-evidence-filter" role="button" tabIndex="0" aria-label={'筛选' + stanceLabels[stance]}
      onClick={() => onSelectStance(stance)} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') onSelectStance(stance); }}>
      <circle cx="765" cy={stanceY.get(stance)} r="9" fill={stanceColors[stance]} fillOpacity=".14" stroke={stanceColors[stance]} /><text x="782" y={stanceY.get(stance) + 3} className="intel-graph-stance-label">{stanceLabels[stance]}</text></g>)}
  </svg></div><aside className="intel-evidence-detail">{chosen ? <>
    <div className="intel-evidence-detail-head"><small>{chosen.row.name} · {chosen.report.received?.slice(0, 16).replace('T', ' ')}</small><b className={chosen.report.isSynthetic ? 'synthetic' : 'curated'}>{chosen.report.isSynthetic ? '模拟演示数据' : '原始卷宗记录'}</b></div>
    <h4>{chosen.report.label}</h4><p>{chosen.report.text}</p>
    <div className="intel-evidence-detail-meta"><span>{chosen.source?.name || '来源待标注'}</span><span>{stanceLabels[chosen.report.stance] || '背景信息'}</span><span>{chosen.report.verified ? '已印证' : '待核实'}</span><span>等级 {chosen.report.grade || '未评级'}</span></div>
  </> : <div className="intel-evidence-detail-empty">选择一条报告，查看其来源、立场、核实状态和正文。</div>}
  <small className="intel-evidence-limit">显示当前筛选中最近抵达的{records.length}条报告</small></aside></div>;
}

export default function IntelResearchAtlas({ cases, selectedId, onSelect }) {
  const [activeWord, setActiveWord] = useState('');
  const [dataMode, setDataMode] = useState('all');
  const [sourceType, setSourceType] = useState('');
  const [stance, setStance] = useState('');
  const [timeBin, setTimeBin] = useState('');
  const [atlasTab, setAtlasTab] = useState('overview');
  const [selectedReport, setSelectedReport] = useState(null);
  const filters = { dataMode, sourceType, stance, timeBin, word: activeWord };
  const rows = useMemo(() => buildRows(cases, filters), [cases, dataMode, sourceType, stance, timeBin, activeWord]);
  const timelineRows = useMemo(() => buildRows(cases, { dataMode, sourceType, stance, word: activeWord }, { ignoreTime: true }), [cases, dataMode, sourceType, stance, activeWord]);
  const wordRows = useMemo(() => buildRows(cases, { dataMode, sourceType, stance, timeBin }, { ignoreWord: true }), [cases, dataMode, sourceType, stance, timeBin]);
  const reports = rows.flatMap(row => row.reports);
  const words = useMemo(() => wordStats(wordRows.flatMap(row => row.reports)).slice(0, 58), [wordRows]);
  const selected = rows.find(row => row.id === selectedId);
  const assessment = selected?.caseData.assessment;
  const syntheticCount = reports.filter(report => report.isSynthetic).length;
  const curatedCount = reports.length - syntheticCount;
  const fullReports = cases.flatMap(caseData => reportsWithinCutoff(caseData));
  const fullSynthetic = fullReports.filter(report => report.isSynthetic).length;
  const fullCurated = fullReports.length - fullSynthetic;
  const supportCount = reports.filter(report => report.stance === 'supports').length;
  const contradictCount = reports.filter(report => report.stance === 'contradicts').length;
  const probability = assessment?.probability ?? (cases.length ? Math.round(cases.reduce((sum, item) => sum + (item.assessment?.probability ?? 0), 0) / cases.length) : 0);
  const hasFilters = activeWord || sourceType || stance || timeBin || dataMode === 'curated';

  function selectSource(type) { setSourceType(value => value === type ? '' : type); setSelectedReport(null); }
  function selectStance(value) { setStance(current => current === value ? '' : value); setSelectedReport(null); }
  function selectCase(id) { onSelect(id); setSelectedReport(null); }
  function clearFilters() { setActiveWord(''); setSourceType(''); setStance(''); setTimeBin(''); setDataMode('all'); setSelectedReport(null); }

  return <section className="intel-research-atlas" aria-label="情报统计研究图板">
    <header className="intel-research-heading"><div><span>INTELLIGENCE EVIDENCE ATLAS</span><h2>情报证据结构图</h2><p>{assessment?.headline || '跨卷宗预警结构与报告证据'}</p></div>
      <div className="intel-research-sample"><b>{reports.length.toLocaleString('zh-CN')}</b><span>份当前报告</span><i /><span><strong>{curatedCount.toLocaleString('zh-CN')}</strong>原始</span><span><strong>{syntheticCount.toLocaleString('zh-CN')}</strong>模拟</span></div></header>
    <section className="intel-assessment-strip" aria-label="情报判断摘要"><div className="intel-assessment-main"><small>{selected ? selected.name + ' · 综合判断' : '全档案 · 综合评估概率均值'}</small>
      <b>{assessment?.headline || '跨卷宗综合评估'}</b><p>{assessment?.dissent || (selected ? selected.caseData.summary : '概率均值用于档案概览。选择具体卷宗可查看该事件的研判结论与异议意见。')}</p></div>
      <div className="intel-assessment-probability"><b>{probability}%</b><span>{assessment?.confidence || '评估概率均值'}</span><i><em style={{ width: probability + '%' }} /></i></div>
      <div className="intel-assessment-evidence"><span><b>{supportCount}</b>支持报告</span><span><b>{contradictCount}</b>反证报告</span><span><b>{selected ? assessment?.sourceCount ?? selected.caseData.sources.length : cases.length}</b>{selected ? '个登记来源' : '份卷宗'}</span></div></section>
    <div className="intel-research-controls"><div className="intel-research-filter-group"><span>样本</span><button type="button" className={dataMode === 'all' ? 'active' : ''} aria-pressed={dataMode === 'all'} onClick={() => setDataMode('all')}>完整演示样本</button><button type="button" className={dataMode === 'curated' ? 'active' : ''} aria-pressed={dataMode === 'curated'} onClick={() => setDataMode('curated')}>仅原始卷宗</button></div>
      <div className="intel-research-filter-group"><span>渠道</span><button type="button" className={!sourceType ? 'active' : ''} aria-pressed={!sourceType} onClick={() => setSourceType('')}>全部</button>{sourceTypes.map(type => <button type="button" key={type} title={sourceTypeMeta[type].label} aria-pressed={sourceType === type} className={sourceType === type ? 'active' : ''} onClick={() => selectSource(type)}>{sourceTypeMeta[type].short}</button>)}</div>
      <div className="intel-research-filter-group"><span>立场</span><button type="button" className={!stance ? 'active' : ''} aria-pressed={!stance} onClick={() => setStance('')}>全部</button>{stanceOrder.map(value => <button type="button" key={value} className={stance === value ? 'active' : ''} aria-pressed={stance === value} onClick={() => selectStance(value)}>{stanceLabels[value]}</button>)}</div>
      <div className="intel-research-filter-summary"><span>原始 {fullCurated.toLocaleString('zh-CN')} 份</span><span>模拟 {fullSynthetic.toLocaleString('zh-CN')} 份</span>{hasFilters && <button type="button" onClick={clearFilters}>清除筛选</button>}</div></div>
    {activeWord && <div className="intel-active-word-filter"><span>主题词</span><b>{activeWord}</b><span>命中 {reports.length} 份报告</span><button type="button" onClick={() => setActiveWord('')}>移除</button></div>}
    <div className="intel-atlas-tabs" role="tablist" aria-label="图板视图"><button type="button" role="tab" aria-selected={atlasTab === 'overview'} className={atlasTab === 'overview' ? 'active' : ''} onClick={() => setAtlasTab('overview')}>结构总览</button>
      <button type="button" role="tab" aria-selected={atlasTab === 'trace'} className={atlasTab === 'trace' ? 'active' : ''} onClick={() => setAtlasTab('trace')}>时间与证据</button><span>{reports.length.toLocaleString('zh-CN')} 条命中 · 图表可联动筛选</span></div>
    {atlasTab === 'overview' ? <div className="intel-research-grid">
      <section className="intel-research-panel intel-research-radial"><header><div><small>01 / EVIDENCE COMPOSITION</small><h3>来源树与多轨道热图</h3></div><span>{selected?.name || '全卷宗 · 按时间排列'}</span></header><CircleTreeHeatmap rows={rows} selectedId={selectedId} onSelect={selectCase} /><p className="intel-research-note">外圈轨道依次表示报告量、印证率、模拟数据占比和平均预警提前量。点击卷宗扇区筛选。</p></section>
      <section className="intel-research-panel intel-research-rings"><header><div><small>02 / SOURCE DISTRIBUTION</small><h3>渠道环形柱</h3></div><span>{sourceType ? sourceTypeMeta[sourceType].label : '渠道分布'}</span></header><RadialSourceBars rows={rows} />
        <div className="intel-research-source-list">{sourceTypes.map(type => { const count = rows.reduce((sum, row) => sum + row.sourceCounts[type], 0); if (!count) return null;
          return <button type="button" key={type} className={sourceType === type ? 'active' : ''} onClick={() => selectSource(type)}><i style={{ background: sourceTypeMeta[type].color }} />{sourceTypeMeta[type].label}<b>{count}</b></button>; })}</div></section>
      <section className="intel-research-panel intel-research-words"><header><div><small>03 / RECURRING THEMES</small><h3>高频主题词云</h3></div><span>{words.length} 个主题</span></header><IntelWordCloud words={words} activeWord={activeWord} onSelect={word => setActiveWord(current => current === word ? '' : word)} />
        <div className="intel-research-word-status">{activeWord ? <><b>{activeWord}</b><span>命中 {reports.length} 份报告</span><button type="button" onClick={() => setActiveWord('')}>清除</button></> : <span>字号表示覆盖报告数 · 点击词条联动筛选</span>}</div></section>
    </div> : <div className="intel-research-grid intel-trace-grid">
      <section className="intel-research-panel intel-research-timeline"><header><div><small>04 / EVENT-ALIGNED TIMELINE</small><h3>报告抵达时间热图</h3></div><span>{timeBin || '相对事件日'}</span></header><TimelineHeatmap rows={timelineRows} selectedSource={sourceType} selectedBin={timeBin} onSelect={(type, bin) => { setSourceType(type); setTimeBin(bin); setSelectedReport(null); }} />
        <p className="intel-research-note">颜色越亮表示报告越集中。横向按事件相对日期分组，纵向按情报渠道分组。点击单元筛选全部图表。</p></section>
      <section className="intel-research-panel intel-research-graph"><header><div><small>05 / REPORT EVIDENCE NETWORK</small><h3>逐条报告证据网络</h3></div><span>来源 → 报告 → 判断</span></header><EvidenceGraph rows={rows} selectedReport={selectedReport} onSelectReport={setSelectedReport} onSelectSource={selectSource} onSelectStance={selectStance} /></section>
    </div>}
    <details className="intel-research-method"><summary>数据来源与统计口径</summary><div><p>原始卷宗 {fullCurated} 份报告，模拟扩展 {fullSynthetic} 份。模拟记录明确标记，仅用于前端演示样本扩充。</p>
      <p>报告量、渠道分布和立场比例按卷宗知识截止时间统计。印证率为已标记 verified 的报告占比。预警提前量依据报告抵达时间与事件日期的日差计算，事件后收到的报告按 0 天计入平均值。</p>
      <p>“原始卷宗”表示项目内初始策展记录，不等同于完成史料鉴定。此界面未连接外部实时情报源，数据用于前端展示和交互演示。</p></div></details>
  </section>;
}
