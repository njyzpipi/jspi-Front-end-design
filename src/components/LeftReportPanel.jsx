import { useEffect, useRef } from 'react';
import { Input, Segmented, Select, Table } from 'antd';
import { factionLabels, theaters } from '../data/orbit.js';

const kinds = [
  { label: '全部', value: 'all' }, { label: '精选', value: 'featured' },
  { label: '战役', value: 'battle' }, { label: '行动', value: 'operation' }, { label: '情报', value: 'intel' }
];
const factionOptions = Object.entries(factionLabels).map(([value, label]) => ({ value, label }));

export default function LeftReportPanel({ items, selectedId, filter, onFilter, onSelect }) {
  const table = useRef(null);
  useEffect(() => {
    if (selectedId) table.current?.scrollTo({ key: selectedId });
  }, [items, selectedId]);
  const change = (key, value) => onFilter({ ...filter, [key]: value ?? '' });
  const columns = [{
    title: '事件',
    key: 'event',
    render: (_, item) => <button type="button" className={'orbit-event event-' + item.type}
      aria-current={item.id === selectedId ? 'true' : undefined} onClick={() => onSelect(item.id)}>
      <b>{item.title}</b><small>{item.tag} · {item.regionLabel} · {item.time}</small>
    </button>
  }];

  return (
    <aside className="left-column">
      <section className="panel orbit-index-panel">
        <h2>事件索引 <span>{items.length}</span></h2>
        <Input size="small" allowClear aria-label="筛选名称或别名" placeholder="筛选名称或别名" value={filter.query}
          onChange={event => change('query', event.target.value)} />
        <Segmented size="small" block options={kinds} value={filter.kind} onChange={value => change('kind', value)} />
        <div className="orbit-index-filters">
          <Select aria-label="筛选战区" size="small" allowClear placeholder="全部战区" options={theaters} value={filter.theater || undefined} onChange={value => change('theater', value)} />
          <Select aria-label="筛选阵营" size="small" allowClear placeholder="全部阵营" options={factionOptions} value={filter.faction || undefined} onChange={value => change('faction', value)} />
        </div>
        <Table ref={table} virtual scroll={{ x: 220, y: 380 }} rowKey="id" size="small" showHeader={false} pagination={false}
          dataSource={items} columns={columns} locale={{ emptyText: '当月暂无匹配事件' }} />
      </section>
    </aside>
  );
}
