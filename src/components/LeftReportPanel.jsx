import { useEffect, useMemo, useRef } from 'react';
import { Input, Segmented, Select, Table } from 'antd';
import { factionLabels, theaters } from '../data/orbit.js';

const kinds = [
  { label: '全部', value: 'all' }, { label: '精选', value: 'featured' },
  { label: '战役', value: 'battle' }, { label: '行动', value: 'operation' }, { label: '情报', value: 'intel' }
];
const factionOptions = Object.entries(factionLabels).map(([value, label]) => ({ value, label }));
const KIND_CODE = { battle: 'BTL', operation: 'OPS', political: 'POL', humanitarian: 'HUM', intel: 'INT' };

// 左栏是档案索引：编号、类型码和战区一起构成每条记录的“档案行”，
// 筛选器折叠在标题下的工具带里，保持列表本身是视觉主体。
export default function LeftReportPanel({ items, selectedId, filter, onFilter, onSelect }) {
  const table = useRef(null);
  useEffect(() => {
    if (selectedId) table.current?.scrollTo({ key: selectedId });
  }, [items, selectedId]);
  const change = (key, value) => onFilter({ ...filter, [key]: value ?? '' });
  const activeFilters = useMemo(() => [
    filter.kind !== 'all' ? filter.kind : null,
    filter.theater || null,
    filter.faction || null,
    filter.query.trim() || null
  ].filter(Boolean).length, [filter]);
  const columns = [{
    title: '事件',
    key: 'event',
    render: (_, item, index) => <button type="button" className={'orbit-event event-' + item.type}
      aria-current={item.id === selectedId ? 'true' : undefined} onClick={() => onSelect(item.id)}>
      <span className="event-index">{String(index + 1).padStart(2, '0')}</span>
      <span className="event-body">
        <span className="event-line">
          <b>{item.title}</b>
          <span className={'event-code code-' + item.type}>{KIND_CODE[item.kind] ?? KIND_CODE[item.type] ?? 'REC'}</span>
        </span>
        {item.titleEn && item.titleEn !== item.title && <em className="orbit-event-en">{item.titleEn}</em>}
        <small>{item.tag} · {item.regionLabel} · {item.time}{item.precision && item.precision !== 'place' ? ' · 位置约略' : ''}</small>
      </span>
      <span className="event-chevron" aria-hidden="true">›</span>
    </button>
  }];

  return (
    <aside className="left-column">
      <section className="panel orbit-index-panel command-panel">
        <header className="index-head">
          <div>
            <span className="panel-eyebrow">EVENT INDEX / 档案索引</span>
            <h2>事件索引 <span>{String(items.length).padStart(2, '0')}</span></h2>
          </div>
          <span className="index-status"><i /> LIVE</span>
        </header>
        <div className="index-tools">
          <label className="index-search">
            <span className="index-search-icon" aria-hidden="true">⌕</span>
            <Input size="small" allowClear aria-label="筛选名称或别名" placeholder="筛选名称、别名或地点" value={filter.query}
              onChange={event => change('query', event.target.value)} />
          </label>
          <Segmented size="small" block options={kinds} value={filter.kind} onChange={value => change('kind', value)} />
          <div className="orbit-index-filters">
            <Select aria-label="筛选战区" size="small" allowClear placeholder="全部战区" options={theaters} value={filter.theater || undefined} onChange={value => change('theater', value)} />
            <Select aria-label="筛选阵营" size="small" allowClear placeholder="全部阵营" options={factionOptions} value={filter.faction || undefined} onChange={value => change('faction', value)} />
          </div>
          <div className="index-meta">
            <span>FILTERS {String(activeFilters).padStart(2, '0')}</span>
            <span>按时间排序</span>
          </div>
        </div>
        <div className="index-table">
          <Table ref={table} virtual scroll={{ x: 220, y: 380 }} rowKey="id" size="small" showHeader={false} pagination={false}
            dataSource={items} columns={columns} locale={{ emptyText: '当月暂无匹配事件' }} />
        </div>
        <footer className="index-foot">
          <span><i className="foot-pulse" /> 数据流稳定</span>
          <span>ARCHIVE 1937—1945</span>
        </footer>
      </section>
    </aside>
  );
}
