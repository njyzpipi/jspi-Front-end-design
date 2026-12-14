import { Alert, Button, Descriptions, Empty, Spin, Tabs, Tag, Timeline } from 'antd';
import { factionLabels } from '../data/orbit.js';
import { useOrbitData } from '../data/useOrbitData.js';
import { FlowDetails } from './Intelligence.jsx';
import EChart from './EChart.jsx';

const sourceNames = { waratlas: 'The War Atlas · CC BY 4.0', cdb90: 'CDB90 · CC0', curated: '人工整理' };
const number = new Intl.NumberFormat('zh-CN');

function References({ items }) {
  return items.length ? <ul className="orbit-reference-list">{items.map(({ title, url }, index) =>
    <li key={index}>{/^https?:\/\//i.test(url ?? '') ? <a href={url} target="_blank" rel="noreferrer">{title}</a> : title}</li>
  )}</ul> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无已关联的史料" />;
}

function formatRange(low, high) {
  if (!Number.isFinite(low) && !Number.isFinite(high)) return '资料缺失';
  if (!Number.isFinite(low)) return '至多 ' + number.format(high);
  if (!Number.isFinite(high)) return '至少 ' + number.format(low);
  return low === high ? number.format(low) : number.format(low) + '–' + number.format(high);
}

function RangeChart({ sides, metric, label }) {
  const values = sides.map(side => [side[metric + 'Low'], side[metric + 'High']]);
  if (values.filter(([low, high]) => Number.isFinite(low) && Number.isFinite(high) && high >= low).length < 2) return null;
  const labels = sides.map(side => side.country?.name ?? side.rawSide);
  return <div className="orbit-range-chart">
    <strong>{label}</strong>
    <EChart label={label + '区间对比'} option={{
      animation: false,
      grid: { top: 10, bottom: 24, left: 10, right: 12, containLabel: true },
      tooltip: { trigger: 'axis', formatter: params => formatRange(...values[params[0].dataIndex]) },
      xAxis: { type: 'value', axisLabel: { color: '#91a9bc' } },
      yAxis: { type: 'category', data: labels, axisLabel: { color: '#b8ccdc', width: 73, overflow: 'truncate' } },
      series: [
        { type: 'bar', stack: 'range', data: values.map(([low, high]) => Number.isFinite(low) && Number.isFinite(high) && high >= low ? low : null), itemStyle: { color: '#326785' } },
        { type: 'bar', stack: 'range', data: values.map(([low, high]) => Number.isFinite(low) && Number.isFinite(high) && high >= low ? high - low : null), itemStyle: { color: '#76d3f2' } }
      ]
    }} />
  </div>;
}

function Forces({ sides, weapons }) {
  if (!sides.length && !weapons.length) return <p>资料缺失</p>;
  return <>
    <dl className="orbit-facts">{sides.map((side, index) => <div key={index}>
      <dt>{side.country?.name ?? side.rawSide}</dt>
      <dd>兵力 {formatRange(side.strengthLow, side.strengthHigh)}</dd>
      <dd>伤亡 {formatRange(side.casualtiesLow, side.casualtiesHigh)}</dd>
    </div>)}</dl>
    <RangeChart sides={sides} metric="strength" label="兵力" />
    <RangeChart sides={sides} metric="casualties" label="伤亡" />
    {weapons.length > 0 && <><h4>档案记载装备</h4><ul className="orbit-reference-list">
      {weapons.map((item, index) => <li key={index}>{item.side} · {item.equipment?.nameZh ?? item.name ?? item.weapon} · {item.count == null ? '数量缺失' : number.format(item.count)}</li>)}
    </ul></>}
  </>;
}

export default function Dossier({ event, cutoff, onSelect }) {
  const { data, error, retry } = useOrbitData('dossiers/' + encodeURIComponent(event.id) + '.json');
  const { battle, operation, intel, process, featured, alternatives = [], citations = [], people = [], intelligence = [], weapons = [] } = data ?? {};
  const derived = process?.source === 'derived';
  const phases = process?.phases ?? operation?.phases ?? [];
  const visiblePhases = phases.filter(phase => !phase.dateStart || phase.dateStart.slice(0, 10) <= cutoff);
  const position = event.coords
    ? (event.precision === 'place' ? '已定位' : '约略位置')
    : (event.geoStatus === 'multi-location' ? '位置未详（多地点）' : '位置未详');
  const theaterNote = event.theaterEstimated ? ' · 战区按所属战争推定' : '';
  const abstract = featured?.description ?? battle?.narrative ?? battle?.significance ?? operation?.objective ?? intel?.description;
  const tabs = [
    { key: 'summary', label: '概览', children: <>
      <p>{abstract || '暂无叙述资料'}</p>
      {featured?.impact && <p>{featured.impact}</p>}
      <Descriptions column={1} size="small" items={[
        { key: 'place', label: '地点', children: event.place + ' · ' + position + theaterNote },
        { key: 'actors', label: '参与方', children: event.actors.join(' / ') || '资料缺失' },
        { key: 'factions', label: '阵营', children: event.factions.map(id => factionLabels[id] ?? id).join(' / ') || '资料缺失' }
      ]} />
      {people.length > 0 && <><h4>关联人物</h4><References items={people.map(person => ({ title: person.name, url: person.url }))} /></>}
      {alternatives.length > 0 && <><h4>同一战役的资料记录</h4><ul className="orbit-reference-list">
        {[battle, ...alternatives].map(item => <li key={item.id}><b>{sourceNames[item.source] ?? item.source}</b> · {item.dateDisplay ?? item.dateStart}
          {item.narrative && <p>{item.narrative}</p>}</li>)}
      </ul></>}
    </> },
    { key: 'phases', label: '经过', children: <>
      {process && <Tag color={derived ? 'gold' : 'cyan'}>{derived ? '自动派生 · 阶段日期为估算' : '人工整理'}</Tag>}
      {visiblePhases.length ? <Timeline className="orbit-phase-list" items={visiblePhases.map(phase => ({
        children: <><small>{phase.dateStart?.slice(0, 10)}{phase.dateEnd && phase.dateEnd !== phase.dateStart ? ' – ' + phase.dateEnd.slice(0, 10) : ''}</small>
          <h4>{phase.nameZh ?? phase.name}</h4><p>{phase.description}</p></>
      }))} /> : <p>当前截面暂无阶段记录</p>}
    </> },
    { key: 'forces', label: '兵力', children: <Forces sides={battle?.belligerents ?? []} weapons={weapons} /> },
    { key: 'intel', label: '情报', children: <>
      {intel && <Descriptions column={1} size="small" items={[
        ['接收方', intel.recipient], ['当时判断', intel.estimate], ['事后核实', intel.reality], ['采取行动', intel.action]
      ].map(([label, children]) => ({ key: label, label, children: children || '资料缺失' }))} />}
      {intelligence.filter(item => item.date <= cutoff).map(item => <FlowDetails key={item.id} item={item} onSelect={onSelect} currentId={event.id} />)}
      {!intel && !intelligence.some(item => item.date <= cutoff) && <p>当前截面暂无关联情报</p>}
    </> },
    { key: 'sources', label: '史料', children: <>
      {battle && <Tag>{sourceNames[battle.source]}</Tag>}
      <References items={citations} />
    </> }
  ];
  return <article className="orbit-dossier">
    <div className="orbit-dossier-kicker">{event.tag} · {event.regionLabel}</div>
    <h2>{event.title}</h2>
    <small>{event.time}{event.end !== event.time && ' – ' + event.end}</small>
    {error ? <Alert type="error" message="档案加载失败" action={<Button onClick={retry}>重试</Button>} /> :
      data ? <Tabs size="small" items={tabs} /> : <p><Spin size="small" /> 正在加载档案</p>}
  </article>;
}
