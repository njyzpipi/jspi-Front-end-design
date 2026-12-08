import { Alert, Button, Descriptions, Empty, Select, Spin, Tag } from 'antd';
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
  const [region, setRegion] = useState(theater);
  const [leader, setLeader] = useState('');
  const [focus, setFocus] = useState('');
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
      </div>}
  </main>;
}
