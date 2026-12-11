import { Alert, Button, Descriptions, Empty, Segmented, Select, Spin, Tag } from 'antd';
import { useMemo, useState } from 'react';
import { eventById, events, theaters } from '../data/orbit.js';
import { useOrbitData } from '../data/useOrbitData.js';
import EChart from './EChart.jsx';

const fields = [['情报内容', 'intel'], ['当时研判', 'assessment'], ['所作决定', 'decision'], ['记载后果', 'outcome']];
const confidence = { high: '高', medium: '中', low: '低' };
const linksFor = item => [...new Set([...item.relatedIntel, ...item.relatedBattles])].map(id => eventById.get(id)).filter(Boolean);

export function FlowDetails({ item, onSelect, currentId }) {
  return <section className="orbit-flow">
    <small>{item.date} · {item.leader.name}</small>
    <h4>{item.source.name}</h4>
    <Tag>{item.verified ? '数据标记为已核实' : '数据标记为待核实'}</Tag>
    {confidence[item.confidence] && <Tag>置信度 {confidence[item.confidence]}</Tag>}
    <Descriptions size="small" column={1} items={[
      { key: 'channel', label: '渠道', children: item.channel },
      ...fields.map(([label, key]) => ({ key, label, children: item[key] || '资料缺失' }))
    ]} />
    {linksFor(item).filter(event => event.id !== currentId).map(event =>
      <Button key={event.id} type="link" size="small" onClick={() => onSelect(event.id)}>{event.title}</Button>)}
    {!!item.sources?.length && <p className="orbit-muted">{item.sources.join(' · ')}</p>}
  </section>;
}

export default function Intelligence({ cutoff, theater, onSelect }) {
  const { data, error, retry } = useOrbitData('intelligence.json');
  const { data: dimensionData } = useOrbitData('dimensions.json');
  const [region, setRegion] = useState(theater);
  const [leader, setLeader] = useState('');
  const [focus, setFocus] = useState('');
  const [dimension, setDimension] = useState('logistics');
  const available = useMemo(() => (data?.flow ?? []).filter(item =>
    item.date <= cutoff && (!region || item.theaters.includes(region))
  ), [data, cutoff, region]);
  const leaders = [...new Map(available.map(item => [item.leader.slug, { value: item.leader.slug, label: item.leader.name }])).values()];
  const items = available.filter(item => !leader || item.leader.slug === leader);
  const selected = items.find(item => item.id === focus) ?? items[0];
  const intelEvents = useMemo(() => {
    const ids = new Set((data?.intel ?? []).filter(item => item.date <= cutoff && (!leader || item.leaders?.includes(leader))).map(item => item.slug));
    return events.filter(event => ids.has(event.id) && (!region || event.regionId === region));
  }, [data, cutoff, region, leader]);

  const option = useMemo(() => {
    if (!selected) return null;
    const relations = linksFor(selected);
    return {
      tooltip: { trigger: 'item' },
      series: [{
        type: 'graph', layout: 'circular', roam: false, symbolSize: 24, edgeSymbol: ['none', 'arrow'],
        label: { show: true, position: 'bottom', color: '#e0edfa', overflow: 'truncate', width: 124 },
        edgeLabel: { show: true, color: '#b2c7d7', formatter: '{c}' },
        lineStyle: { color: '#74bbd9', opacity: .7 },
        data: [
          { id: 'flow', name: selected.source.name, itemStyle: { color: '#e8a465' } },
          { id: 'leader', name: selected.leader.name, itemStyle: { color: '#70cae4' } },
          ...relations.map(event => ({ id: event.id, name: event.title, eventId: event.id, itemStyle: { color: '#76cdb5' } }))
        ],
        links: [
          { source: 'flow', target: 'leader', value: '由其接收' },
          ...relations.map(event => ({ source: 'flow', target: event.id, value: event.kind === 'battle' ? '关联战役' : '关联情报' }))
        ]
      }]
    };
  }, [selected]);

  // 把多条研判记录聚合成“情报来源 → 决策者 → 关联战役”的流向链。
  const sankeyOption = useMemo(() => {
    const sources = new Map();
    const leaders = new Map();
    const battles = new Map();
    const links = new Map();
    for (const item of items) {
      const source = '源 · ' + item.source.name;
      const leaderName = '决策 · ' + item.leader.name;
      sources.set(source, (sources.get(source) ?? 0) + 1);
      leaders.set(leaderName, (leaders.get(leaderName) ?? 0) + 1);
      const sourceKey = source + '→' + leaderName;
      links.set(sourceKey, { source, target: leaderName, value: (links.get(sourceKey)?.value ?? 0) + 1 });
      for (const event of linksFor(item).filter(candidate => candidate.kind === 'battle')) {
        const battleName = '战 · ' + event.title;
        battles.set(battleName, (battles.get(battleName) ?? 0) + 1);
        const battleKey = leaderName + '→' + battleName;
        links.set(battleKey, { source: leaderName, target: battleName, value: (links.get(battleKey)?.value ?? 0) + 1 });
      }
    }
    const top = (map, count) => [...map].sort((left, right) => right[1] - left[1]).slice(0, count).map(([name]) => name);
    const names = new Set([...top(sources, 5), ...top(leaders, 5), ...top(battles, 7)]);
    const nodes = [...names].map(name => {
      const battle = name.startsWith('战');
      return {
        name,
        itemStyle: { color: name.startsWith('源') ? '#d99a5d' : name.startsWith('决策') ? '#68c3df' : '#6fc7a9' },
        ...(battle ? { label: { position: 'left', align: 'right', width: 170, color: '#d9eaf5', fontSize: 9 } } : {})
      };
    });
    const edges = [...links.values()].filter(link => names.has(link.source) && names.has(link.target));
    if (nodes.length < 2 || !edges.length) return null;
    return {
      animationDuration: 500,
      tooltip: { trigger: 'item', triggerOn: 'mousemove' },
      series: [{
        type: 'sankey',
        left: 8, right: 196, top: 12, bottom: 12,
        nodeWidth: 10, nodeGap: 9, draggable: false,
        emphasis: { focus: 'adjacency' },
        label: { color: '#d9eaf5', fontSize: 10 },
        lineStyle: { color: 'gradient', opacity: .32, curveness: .52 },
        data: nodes,
        links: edges
      }]
    };
  }, [items]);

  const calibrationOption = useMemo(() => {
    const levels = [['high', '高'], ['medium', '中'], ['low', '低'], ['unknown', '未标注']];
    const rows = levels.map(([key, label]) => {
      const set = items.filter(item => (item.confidence in { high: 1, medium: 1, low: 1 } ? item.confidence : 'unknown') === key);
      return { label, verified: set.filter(item => item.verified).length, pending: set.filter(item => !item.verified).length };
    });
    return {
      animation: false,
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      legend: { bottom: 0, textStyle: { color: '#9eb8ca', fontSize: 10 }, itemWidth: 8, itemHeight: 8 },
      grid: { top: 14, bottom: 40, left: 38, right: 12 },
      xAxis: { type: 'category', data: rows.map(row => row.label), axisLabel: { color: '#a9bdce' } },
      yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#a9bdce' } },
      series: [
        { name: '已核实', type: 'bar', stack: 'verify', data: rows.map(row => row.verified), itemStyle: { color: '#6fc7a9' } },
        { name: '待核实', type: 'bar', stack: 'verify', data: rows.map(row => row.pending), itemStyle: { color: '#c98b6b' } }
      ]
    };
  }, [items]);

  const theaterOption = useMemo(() => {
    const counts = theaters.map(item => [item.label, events.filter(event =>
      event.regionId === item.value && event.kind === 'battle' && event.time <= cutoff
    ).length]);
    return {
      animation: false, tooltip: { trigger: 'axis' },
      grid: { top: 10, bottom: 44, left: 45, right: 15 },
      xAxis: { type: 'category', data: counts.map(([label]) => label), axisLabel: { color: '#a9bdce', interval: 0, rotate: 18 } },
      yAxis: { type: 'value', axisLabel: { color: '#a9bdce' } },
      series: [{ name: '战役数', type: 'bar', data: counts.map(([, count]) => count), itemStyle: { color: '#4da6cb' } }]
    };
  }, [cutoff]);

  const confidenceOption = useMemo(() => {
    const counts = { high: 0, medium: 0, low: 0, unknown: 0 };
    for (const item of items) counts[item.confidence in counts ? item.confidence : 'unknown']++;
    const palette = { high: '#6fc7a9', medium: '#e0b16a', low: '#cc7b68', unknown: '#6e8799' };
    const labels = { high: '高可信', medium: '中等可信', low: '低可信', unknown: '未标注' };
    const data = Object.entries(counts).filter(([, value]) => value)
      .map(([key, value]) => ({ name: labels[key], value, itemStyle: { color: palette[key] } }));
    return {
      animation: false,
      tooltip: { trigger: 'item', formatter: '{b} · {c} 条（{d}%）' },
      legend: { bottom: 0, textStyle: { color: '#9eb8ca', fontSize: 10 }, itemWidth: 8, itemHeight: 8 },
      series: [{
        type: 'pie', radius: ['42%', '68%'], center: ['50%', '45%'], data,
        label: { color: '#d7e9f4', fontSize: 10, formatter: '{b}\n{c}' },
        labelLine: { lineStyle: { color: 'rgba(133,180,205,.5)' } },
        itemStyle: { borderColor: 'rgba(8,20,32,.7)', borderWidth: 2 }
      }]
    };
  }, [items]);

  const activeDimension = dimensionData?.dimensions?.find(item => item.id === dimension);
  const dimensionEvents = useMemo(() => (activeDimension?.events ?? [])
    .filter(event => event.time <= cutoff && (!region || event.regionId === region))
    .sort((left, right) => right.time.localeCompare(left.time)), [activeDimension, cutoff, region]);

  const dimensionOption = useMemo(() => {
    if (!dimensionEvents.length) return null;
    const counts = new Map();
    for (const event of dimensionEvents) {
      const month = event.time.slice(0, 7);
      counts.set(month, (counts.get(month) ?? 0) + 1);
    }
    const sorted = [...counts.keys()].sort();
    const months = [];
    const last = cutoff.slice(0, 7);
    const cursor = new Date(Date.UTC(Number(sorted[0].slice(0, 4)), Number(sorted[0].slice(5, 7)) - 1, 1));
    while (true) {
      const month = cursor.getUTCFullYear() + '-' + String(cursor.getUTCMonth() + 1).padStart(2, '0');
      if (month > last) break;
      months.push(month);
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    }
    return {
      animation: false,
      tooltip: { trigger: 'axis', formatter: params => params[0].axisValue + ' · ' + params[0].value + ' 条' },
      grid: { top: 12, bottom: 28, left: 34, right: 12 },
      xAxis: { type: 'category', data: months, axisLabel: { color: '#9eb8ca', fontSize: 9, interval: Math.max(0, Math.floor(months.length / 7)) } },
      yAxis: { type: 'value', minInterval: 1, axisLabel: { color: '#9eb8ca', fontSize: 9 } },
      series: [{
        name: activeDimension.label, type: 'line', smooth: true, symbol: 'none',
        data: months.map(month => counts.get(month) ?? 0),
        lineStyle: { color: activeDimension.color, width: 2 },
        areaStyle: { color: activeDimension.color, opacity: .16 }
      }]
    };
  }, [dimensionEvents, cutoff, activeDimension]);

  return <main className="analysis-view orbit-intelligence">
    <header className="analysis-page-header"><div><h1>情报关联分析</h1><p>历史截面截至 {cutoff}</p></div>
      <div className="analysis-filters">
        <Select aria-label="分析战区" placeholder="全部战区" allowClear value={region || undefined} options={theaters} onChange={value => { setRegion(value ?? ''); setLeader(''); }} />
        <Select aria-label="情报决策者" placeholder="全部决策者" allowClear value={leader || undefined} options={leaders} onChange={value => setLeader(value ?? '')} />
      </div>
    </header>
    {error ? <Alert type="error" message="情报资料加载失败" action={<Button onClick={retry}>重试</Button>} /> : !data ? <Spin /> :
      <div className="orbit-intelligence-grid">
        <section className="panel orbit-analysis-panel"><h2>研判记录 <small>{items.length}</small></h2>
          <div className="orbit-flow-picker">{items.map(item => <Button key={item.id} type={item.id === selected?.id ? 'primary' : 'text'}
            onClick={() => setFocus(item.id)}>{item.date} · {item.source.name}</Button>)}</div>
          {selected ? <FlowDetails item={selected} onSelect={onSelect} /> : <Empty description="暂无符合条件的研判记录" />}
        </section>
        <section className="panel orbit-analysis-panel"><h2>所选情报的关联</h2>
          {option ? <EChart label="所选情报关联图" option={option} onPointClick={params => { if (params.data?.eventId) onSelect(params.data.eventId); }} /> :
            <Empty description="请选择情报记录" />}
          <h2>情报事件 <small>{intelEvents.length}</small></h2>
          <div className="orbit-flow-picker">{intelEvents.map(event => <Button key={event.id} type="text" onClick={() => onSelect(event.id)}>{event.time} · {event.title}</Button>)}</div>
        </section>
        <section className="panel orbit-analysis-panel"><h2>各战区已发生战役</h2><EChart label="战区战役数" option={theaterOption} /></section>
        <section className="panel orbit-analysis-panel"><h2>情报可信度构成 <small>{items.length} 条</small></h2><EChart label="情报可信度构成" option={confidenceOption} /></section>
        <section className="panel orbit-analysis-panel"><h2>判断校准 <small>置信度 × 核实状态</small></h2><EChart label="情报置信度与核实状态" option={calibrationOption} /></section>
        <section className="panel orbit-analysis-panel orbit-dimension-panel">
          <div className="orbit-dimension-head">
            <div><h2>战争维度 <small>截至 {cutoff.slice(0, 7)} · {dimensionEvents.length} 条</small></h2>
              <p>{activeDimension?.description ?? '按运输、海战、后方与平民视角重新观察战争。'}</p></div>
            <Segmented size="small" value={dimension} onChange={setDimension}
              options={(dimensionData?.dimensions ?? []).map(item => ({ value: item.id, label: item.label }))} />
          </div>
          {dimensionOption ? <div className="orbit-dimension-body">
            <EChart label={activeDimension.label + '逐月事件数'} option={dimensionOption} />
            <div className="orbit-dimension-events" aria-label={activeDimension.label + '相关事件'}>
              {dimensionEvents.slice(0, 12).map(event =>
                <Button key={event.id} type="text" onClick={() => onSelect(event.id)}>
                  <small>{event.time}</small>{event.title}
                </Button>)}
            </div>
          </div> : <Empty description="当前筛选下暂无该维度事件" />}
        </section>
        <section className="panel orbit-analysis-panel orbit-sankey-panel">
          <h2>情报流向链 <small>{items.length} 条研判</small></h2>
          {sankeyOption ? <EChart label="情报来源、决策者与关联战役流向" option={sankeyOption} /> :
            <Empty description="当前筛选下暂无可聚合成链的情报" />}
        </section>
      </div>}
  </main>;
}
