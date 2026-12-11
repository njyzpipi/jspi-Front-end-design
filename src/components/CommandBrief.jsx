import { firstMonth, monthAt, monthNumber } from '../data/orbit.js';

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

function monthLabel(month) {
  return MONTH_NAMES[Number(month.slice(5, 7)) - 1] ?? '—';
}

function shiftMonth(month, delta) {
  return monthAt(monthNumber(month) + delta);
}

// 未被选中档案时，右栏显示当月战区简报：态势数字、八个月信号和重点事件。
export default function CommandBrief({ month, summary, items, events, onSelect, onCompare, onStory }) {
  // 档案从 1937 年开始；更早的月份只留空槽，不显示 1931–1936 的月份标签。
  const series = Array.from({ length: 8 }, (_, index) => {
    const value = shiftMonth(month, index - 7);
    const archived = value >= firstMonth;
    return {
      month: value,
      archived,
      count: archived ? events.filter(event => event.time.slice(0, 7) === value).length : 0
    };
  });
  const peak = Math.max(1, ...series.map(item => item.count));
  const topEvents = items.slice(0, 5);
  return (
    <section className="orbit-command-brief" aria-label="当月战区简报">
      <header className="brief-head">
        <div>
          <span className="brief-eyebrow">SECTION BRIEF</span>
          <h2>战区态势</h2>
        </div>
        <span className="brief-frame">{month.replace('-', ' / ')}</span>
      </header>

      <div className="brief-theater">
        <span className="brief-live"><i /> ARCHIVE ACTIVE</span>
        <div>
          <small>THEATER</small>
          <b>欧洲 · 地中海 · 太平洋</b>
        </div>
        <div className="brief-frame-name">
          <small>FRAME</small>
          <b>{monthLabel(month)} / {month.slice(0, 4)}</b>
        </div>
      </div>

      <div className="brief-metrics">
        <div><b>{summary.ongoing}</b><span>在录事件</span></div>
        <div><b>{summary.battles}</b><span>本月战斗</span></div>
        <div><b>{summary.fronts}</b><span>活跃战线</span></div>
        <div><b>{summary.changes}</b><span>领土变更</span></div>
      </div>

      <div className="brief-signal">
        <header><span>8-MONTH SIGNAL</span><b>{summary.total} 本月新增</b></header>
        <div className="brief-bars" role="img" aria-label="近八个月事件数量">
          {series.map((item, index) => (
            <span key={item.month} className={item.archived ? '' : 'pre-archive'}
              title={item.archived ? `${item.month} · ${item.count} 件` : '档案区间之前'}>
              {item.archived && <i style={{ height: Math.max(3, item.count / peak * 100) + '%' }}
                className={index === series.length - 1 ? 'current' : ''} />}
              <small>{item.archived ? monthLabel(item.month) : '—'}</small>
            </span>
          ))}
        </div>
      </div>

      <div className="brief-events">
        <header><span>本月重点</span><b>{items.length} 条信号</b></header>
        {topEvents.length ? topEvents.map((event, index) => (
          <button key={event.id} type="button" onClick={() => onSelect(event.id)}>
            <span className="brief-event-index">{String(index + 1).padStart(2, '0')}</span>
            <span className="brief-event-copy">
              <b>{event.title}</b>
              <small>{event.place} · {event.time}</small>
            </span>
            <span className={`brief-event-kind ${event.type}`}>{event.tag}</span>
          </button>
        )) : <p className="brief-empty">本月暂无匹配事件。调整筛选或拖动时间轴查看相邻月份。</p>}
      </div>

      <footer className="brief-actions">
        <button type="button" onClick={onCompare}>双月对比 <span>↗</span></button>
        <button type="button" onClick={onStory}>故事线 <span>→</span></button>
      </footer>
    </section>
  );
}
