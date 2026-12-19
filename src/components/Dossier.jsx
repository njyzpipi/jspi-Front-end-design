import { Alert, Button, Descriptions, Empty, Progress, Spin, Tabs, Tag, Timeline } from 'antd';
import { factionLabels } from '../data/orbit.js';
import { useOrbitData } from '../data/useOrbitData.js';
import { FlowDetails } from './Intelligence.jsx';
import EChart from './EChart.jsx';
import IntelBrief from './IntelBrief.jsx';
import { intelCaseForEvent } from '../data/intel/index.js';

const sourceNames = { waratlas: 'The War Atlas · CC BY 4.0', cdb90: 'CDB90 · CC0', curated: '人工整理' };
const number = new Intl.NumberFormat('zh-CN');
const outcomeLabels = {
  allied_victory: '盟军胜利', axis_victory: '轴心国胜利', german_victory: '德军胜利',
  soviet_victory: '苏军胜利', japanese_victory: '日军胜利', chinese_victory: '中国军队胜利',
  italian_victory: '意军胜利', inconclusive: '未分胜负', pyrrhic_victory: '惨胜'
};
const sideLabels = {
  Allies: '盟军', Axis: '轴心国', Germany: '德国', 'United States': '美国',
  'United Kingdom': '英国', 'Soviet Union': '苏联', Japan: '日本', Italy: '意大利',
  China: '中国', France: '法国', Poland: '波兰'
};

function outcomeLabel(value) {
  return outcomeLabels[value] ?? (value ? value.replaceAll('_', ' ') : '结果未载');
}

function outcomeTone(value) {
  if (/allied|soviet|chinese/.test(value ?? '')) return 'win';
  if (/axis|german|japanese|italian/.test(value ?? '')) return 'loss';
  return 'neutral';
}

function sideName(value) {
  return sideLabels[value] ?? value ?? '未注明';
}

function durationDays(start, end) {
  if (!start || !end) return null;
  const days = Math.round((Date.parse(end) - Date.parse(start)) / 86400000);
  return Number.isFinite(days) ? Math.max(1, days + 1) : null;
}

function formatRange(low, high) {
  if (!Number.isFinite(low) && !Number.isFinite(high)) return '资料缺失';
  if (!Number.isFinite(low)) return '至多 ' + number.format(high);
  if (!Number.isFinite(high)) return '至少 ' + number.format(low);
  return low === high ? number.format(low) : number.format(low) + '–' + number.format(high);
}

function sumRange(sides, metric) {
  const lows = sides.map(side => side[metric + 'Low']).filter(Number.isFinite);
  const highs = sides.map(side => side[metric + 'High']).filter(Number.isFinite);
  if (!lows.length && !highs.length) return [NaN, NaN];
  return [lows.length ? lows.reduce((sum, value) => sum + value, 0) : NaN,
    highs.length ? highs.reduce((sum, value) => sum + value, 0) : NaN];
}

function midpoint(side, metric) {
  const low = side[metric + 'Low'];
  const high = side[metric + 'High'];
  if (Number.isFinite(low) && Number.isFinite(high)) return (low + high) / 2;
  return Number.isFinite(low) ? low : Number.isFinite(high) ? high : NaN;
}

function References({ items }) {
  return items.length ? <ul className="orbit-reference-list">{items.map(({ title, url }, index) =>
    <li key={index}>{/^https?:\/\//i.test(url ?? '') ? <a href={url} target="_blank" rel="noreferrer">{title}</a> : title}</li>
  )}</ul> : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无已关联的史料" />;
}

function RangeChart({ sides, metric, label }) {
  const values = sides.map(side => [side[metric + 'Low'], side[metric + 'High']]);
  if (values.filter(([low, high]) => Number.isFinite(low) && Number.isFinite(high) && high >= low).length < 2) return null;
  const labels = sides.map(side => sideName(side.country?.name ?? side.rawSide));
  return <div className="orbit-range-chart">
    <strong>{label}</strong>
    <EChart label={label + '区间对比'} option={{
      animation: false,
      grid: { top: 10, bottom: 24, left: 10, right: 12, containLabel: true },
      tooltip: { trigger: 'axis', formatter: params => formatRange(...values[params[0].dataIndex]) },
      xAxis: { type: 'value', splitNumber: 3, axisLabel: {
        color: '#91a9bc',
        formatter: value => Math.abs(value) >= 1000 ? (value / 1000) + 'k' : value
      } },
      yAxis: { type: 'category', data: labels, axisLabel: { color: '#b8ccdc', width: 73, overflow: 'truncate' } },
      series: [
        { type: 'bar', stack: 'range', data: values.map(([low, high]) => Number.isFinite(low) && Number.isFinite(high) && high >= low ? low : null), itemStyle: { color: '#326785' } },
        { type: 'bar', stack: 'range', data: values.map(([low, high]) => Number.isFinite(low) && Number.isFinite(high) && high >= low ? high - low : null), itemStyle: { color: '#76d3f2' } }
      ]
    }} />
  </div>;
}

function MetricStrip({ battle, visiblePhases, citations, weapons, event, coverage }) {
  const sides = battle?.belligerents ?? [];
  const [casualtyLow, casualtyHigh] = sumRange(sides, 'casualties');
  const duration = durationDays(battle?.dateStart ?? event.time, battle?.dateEnd ?? event.end);
  const intensity = Number.isFinite(battle?.intensity) ? Math.round(battle.intensity) : null;
  const completeness = Number.isFinite(coverage?.score)
    ? coverage.score
    : Math.min(99, 45 + visiblePhases.length * 7 + weapons.length * 4 + citations.length * 2);
  return <div className="orbit-dossier-metrics">
    {battle?.result?.outcome && <span className={'orbit-outcome ' + outcomeTone(battle.result.outcome)}>{outcomeLabel(battle.result.outcome)}</span>}
    {intensity != null && <span className="orbit-intensity" title="按交战规模、持续时间与损失综合估算">
      <b>强度</b><i><em style={{ width: Math.min(100, intensity) + '%' }} /></i><b>{intensity}</b>
    </span>}
    {duration != null && <span><b>{duration}</b> 天</span>}
    {sides.length > 0 && <span><b>{formatRange(casualtyLow, casualtyHigh)}</b> 伤亡</span>}
    <span className="orbit-completeness" title={coverage
      ? `阶段 ${coverage.phases} · 史料 ${coverage.citations} · 指挥官 ${coverage.commanders} · 装备 ${coverage.weapons}`
      : undefined}><b>{completeness}%</b> 档案完整度</span>
  </div>;
}

function Commanders({ items, battle }) {
  if (!items.length) return null;
  const sideBySlug = new Map((battle?.commanders ?? []).map(person => [person.slug, person.side]));
  const groups = new Map();
  for (const person of items) {
    const side = person.side ?? sideBySlug.get(person.slug) ?? '其他';
    groups.set(side, [...(groups.get(side) ?? []), person]);
  }
  return <div className="orbit-commanders">
    {[...groups].map(([side, people]) => <div key={side}>
      <b>{sideName(side)}<small>{people.length} 人</small></b>
      <ul>{people.map(person => <li key={person.slug ?? person.name}>
        <span>{person.name}</span>
        {person.rank && <small>{person.rank}</small>}
      </li>)}</ul>
    </div>)}
  </div>;
}

function Forces({ sides, weapons, strengthUnit = '人' }) {
  if (!sides.length && !weapons.length) return <p>资料缺失</p>;
  const unit = strengthUnit || '人';
  const strengths = sides.map(side => midpoint(side, 'strength')).filter(Number.isFinite);
  const ratio = strengths.length === 2 && Math.min(...strengths) > 0 ? Math.max(...strengths) / Math.min(...strengths) : null;
  const weaponGroups = new Map();
  for (const item of weapons) weaponGroups.set(item.side, [...(weaponGroups.get(item.side) ?? []), item]);
  return <>
    {sides.length > 0 && <div className="orbit-force-grid">{sides.map((side, index) => {
      const confidence = side.strengthConfidence ?? side.casualtiesConfidence;
      return <div className="orbit-force-card" key={index}>
        <header><b>{sideName(side.country?.name ?? side.rawSide)}</b>{confidence && <Tag>{confidence === 'estimate' ? '整理估算' : confidence === 'high' ? '高可信' : confidence === 'low' ? '低可信' : '中等可信'}</Tag>}</header>
        <dl>
          <div><dt>兵力{unit !== '人' ? '（' + unit + '）' : ''}</dt><dd>{formatRange(side.strengthLow, side.strengthHigh)}</dd></div>
          <div><dt>伤亡</dt><dd>{formatRange(side.casualtiesLow, side.casualtiesHigh)}</dd></div>
        </dl>
        {Array.isArray(side.units) && side.units.length > 0 && <p className="orbit-force-units">参战单位：{side.units.map(unit => typeof unit === 'string' ? unit : unit.nameZh ?? unit.name).join('、')}</p>}
      </div>;
    })}</div>}
    {ratio && (ratio >= 1.15
      ? <p className="orbit-force-ratio">估算兵力对比约 <b>{ratio.toFixed(1)} : 1</b>，优势方为 {sideName(sides[strengths.indexOf(Math.max(...strengths))]?.country?.name ?? sides[strengths.indexOf(Math.max(...strengths))]?.rawSide)}。</p>
      : <p className="orbit-force-ratio">双方估算兵力接近，比例约 <b>{ratio.toFixed(2)} : 1</b>，单凭兵力无法判断优势。</p>)}
    <RangeChart sides={sides} metric="strength" label={'兵力区间' + (unit !== '人' ? '（' + unit + '）' : '')} />
    <RangeChart sides={sides} metric="casualties" label="伤亡区间" />
    {weaponGroups.size > 0 && <><h4>装备与兵力构成</h4>
      <div className="orbit-weapon-groups">{[...weaponGroups].map(([side, list]) => <div key={side}>
        <b>{sideName(side)}</b>
        <div>{list.map((item, index) => <span className="orbit-weapon" key={index}>
          {item.equipment?.nameZh ?? item.name ?? item.weapon}
          <small>{item.count == null ? '数量缺失' : number.format(item.count)}</small>
        </span>)}</div>
      </div>)}</div>
    </>}
  </>;
}

function CostPanel({ battle, event }) {
  const sides = battle?.belligerents ?? [];
  const [low, high] = sumRange(sides, 'casualties');
  const duration = durationDays(battle?.dateStart ?? event.time, battle?.dateEnd ?? event.end);
  if (!sides.length) return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无双方伤亡区间" />;
  return <div className="orbit-cost-panel">
    <div className="orbit-cost-total">
      <small>双方军民伤亡合计 · 区间估计</small>
      <strong>{formatRange(low, high)}</strong>
      <span>{battle?.result?.summary ?? '数字来自战役记录的区间估计，口径与来源见“史料”标签页。'}</span>
    </div>
    <div className="orbit-cost-sides">{sides.map((side, index) => {
      const [sideLow, sideHigh] = [side.casualtiesLow, side.casualtiesHigh];
      return <div key={index}>
        <b>{sideName(side.country?.name ?? side.rawSide)}</b>
        <strong>{formatRange(sideLow, sideHigh)}</strong>
        <small>{side.casualtiesConfidence === 'high' ? '较高可信' : side.casualtiesConfidence === 'low' ? '低可信' : side.casualtiesConfidence === 'estimate' ? '整理估算' : '中等可信'} · 兵力 {formatRange(side.strengthLow, side.strengthHigh)}{battle?.strengthUnit && battle.strengthUnit !== '人' ? ' ' + battle.strengthUnit : ''}</small>
      </div>;
    })}</div>
    <p className="orbit-cost-note">
      {duration ? `持续约 ${duration} 天。` : ''}
      {Number.isFinite(battle?.intensity) ? `强度评分 ${Math.round(battle.intensity)}。` : ''}
      伤亡数字通常包含战斗死亡、负伤、失踪与部分平民损失，不同研究口径不可直接相加。
    </p>
  </div>;
}

function SourceQuality({ battle, citations, alternatives, people, weapons }) {
  const score = Math.min(99, 40 + citations.length * 3 + (battle?.result ? 10 : 0) + (battle?.narrative ? 8 : 0) + (weapons.length ? 8 : 0) + (people.length ? 6 : 0));
  return <div className="orbit-source-quality">
    <Progress percent={score} size="small" strokeColor="#6fd0ec" trailColor="rgba(111,157,189,.16)" />
    <div className="orbit-source-counts">
      <span><b>{citations.length}</b> 条史料</span>
      <span><b>{people.length}</b> 位指挥官</span>
      <span><b>{weapons.length}</b> 项装备</span>
      <span><b>{alternatives.length + (battle ? 1 : 0)}</b> 份记录</span>
    </div>
  </div>;
}

export default function Dossier({ event, cutoff, related = [], onSelect, onOpenIntel }) {
  const intelCase = intelCaseForEvent(event.id);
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
    { key: 'summary', label: '态势', children: <>
      {battle?.result && <div className={'orbit-result-card ' + outcomeTone(battle.result.outcome)}>
        <b>{outcomeLabel(battle.result.outcome)}</b>
        {battle.result.summary && <span>{battle.result.summary}</span>}
        <small>{sourceNames[battle.result.source] ?? battle.result.source}</small>
      </div>}
      <p>{abstract || '暂无叙述资料'}</p>
      {featured?.impact && <p>{featured.impact}</p>}
      <Descriptions column={1} size="small" items={[
        { key: 'place', label: '地点', children: event.place + ' · ' + position + theaterNote },
        { key: 'actors', label: '参与方', children: event.actors.join(' / ') || '资料缺失' },
        { key: 'factions', label: '阵营', children: event.factions.map(id => factionLabels[id] ?? id).join(' / ') || '资料缺失' }
      ]} />
      <Commanders items={people} battle={battle} />
      {related.length > 0 && <><h4>同期同战区</h4>
        <div className="orbit-related-events">{related.map(item => <button type="button" key={item.id} onClick={() => onSelect(item.id)}>
          <b>{item.title}</b><small>{item.time} · {item.tag}</small>
        </button>)}</div>
      </>}
      {alternatives.length > 0 && <><h4>同一战役的其他记录</h4><ul className="orbit-reference-list">
        {[battle, ...alternatives].filter(Boolean).map(item => <li key={item.id}><b>{sourceNames[item.source] ?? item.source}</b> · {item.dateDisplay ?? item.dateStart}
          {item.result?.summary && <p>{outcomeLabel(item.result.outcome)} · {item.result.summary}</p>}
          {item.narrative && <p>{item.narrative}</p>}</li>)}
      </ul></>}
    </> },
    ...(intelCase ? [{ key: 'intelWork', label: '情报工作台', children:
      <IntelBrief caseData={intelCase} onOpen={onOpenIntel ?? (() => {})} />
    }] : []),
    { key: 'phases', label: '阶段序列', children: <>
      {process && <Tag color={derived ? 'gold' : 'cyan'}>{derived ? '自动派生 · 阶段日期为估算' : '人工整理'}</Tag>}
      {visiblePhases.length ? <Timeline className="orbit-phase-list" items={visiblePhases.map((phase, index) => ({
        children: <><small>{phase.dateStart?.slice(0, 10)}{phase.dateEnd && phase.dateEnd !== phase.dateStart ? ' – ' + phase.dateEnd.slice(0, 10) : ''}</small>
          {phase.outcome && <Tag className="orbit-phase-outcome">{phase.outcome}</Tag>}
          <h4><span>{index + 1}/{visiblePhases.length}</span>{phase.nameZh ?? phase.name}</h4>
          <p>{phase.description}</p>
          {phase.coords?.lat != null && phase.coords?.lng != null && <Button size="small" type="link"
            onClick={() => window.ORBIT_MAP_API?.flyTo(phase.coords.lng, phase.coords.lat, 420000)}>在地图上查看</Button>}</>
      }))} /> : <p>当前截面暂无阶段记录</p>}
    </> },
    { key: 'forces', label: '兵力', children: <Forces sides={battle?.belligerents ?? []} weapons={weapons} strengthUnit={battle?.strengthUnit ?? '人'} /> },
    { key: 'cost', label: '代价', children: <CostPanel battle={battle} event={event} /> },
    { key: 'intel', label: '情报', children: <>
      {intel && <Descriptions column={1} size="small" items={[
        ['接收方', intel.recipient], ['当时判断', intel.estimate], ['事后核实', intel.reality], ['采取行动', intel.action]
      ].map(([label, children]) => ({ key: label, label, children: children || '资料缺失' }))} />}
      {intelligence.filter(item => item.date <= cutoff).map(item => <FlowDetails key={item.id} item={item} onSelect={onSelect} currentId={event.id} />)}
      {!intel && !intelligence.some(item => item.date <= cutoff) && <p>当前截面暂无关联情报</p>}
    </> },
    { key: 'sources', label: '史料', children: <>
      {battle && <Tag>{sourceNames[battle.source] ?? battle.source}</Tag>}
      <SourceQuality battle={battle} citations={citations} alternatives={alternatives} people={people} weapons={weapons} />
      <References items={citations} />
    </> }
  ];
  return <article className="orbit-dossier">
    <div className="orbit-dossier-kicker">{event.tag} · {event.regionLabel}</div>
    <h2>{event.title}{event.titleEn && event.titleEn !== event.title && <small>{event.titleEn}</small>}</h2>
    <div className="orbit-dossier-meta">
      <small>{event.time}{event.end !== event.time && ' – ' + event.end}</small>
      {data?.coverage && <span>资料完整度 <b>{data.coverage.score}%</b> · {citations.length} 条史料</span>}
      {intelCase && <Button className="orbit-dossier-intel-entry" size="small" type="primary" ghost
        onClick={() => onOpenIntel?.(intelCase.id)}>打开情报卷宗</Button>}
    </div>
    {data && <MetricStrip battle={battle} visiblePhases={visiblePhases} citations={citations} weapons={weapons} event={event} coverage={data.coverage} />}
    {error ? <Alert type="error" message="档案加载失败" action={<Button onClick={retry}>重试</Button>} /> :
      data ? <Tabs size="small" items={tabs} /> : <div className="orbit-dossier-loading"><Spin size="small" /> 正在加载档案</div>}
  </article>;
}
