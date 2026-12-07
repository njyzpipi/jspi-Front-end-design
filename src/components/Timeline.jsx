import { Button } from 'antd';

const firstMonth = '1937-07';
const lastMonth = '1945-09';
const monthIndex = month => {
  const [year, monthNumber] = String(month).split('-').map(Number);
  if (!Number.isFinite(monthNumber)) return year * 12;
  return year * 12 + monthNumber - 1;
};
const monthAtIndex = index => `${Math.floor(index / 12)}-${String(index % 12 + 1).padStart(2, '0')}`;
const monthCount = monthIndex(lastMonth) - monthIndex(firstMonth) + 1;
const years = Array.from({ length: 9 }, (_, index) => 1937 + index);

export default function Timeline({ value, onChange, eventCount }) {
  const progress = `${(monthIndex(value) - monthIndex(firstMonth)) / (monthCount - 1) * 100}%`;

  return (
    <footer className="timeline-bar" aria-label="事件发生年月筛选">
      <div className="timeline-heading">
        <div className="timeline-current">
          <b>事件截止日期 · 选择年月</b>
          <strong>{String(value).replace('-', ' / ')}</strong>
        </div>
      </div>
      <div className="timeline-track-wrap">
        <div className="timeline-ticks" aria-hidden="true">
          {years.map((year, index) => (
            <span key={year} style={{ left: `${((monthIndex(`${year}-01`) - monthIndex(firstMonth)) / (monthCount - 1)) * 100}%` }}>{year}</span>
          ))}
        </div>
        <div className="timeline-track" style={{ '--timeline-value': progress }}>
          <div className="timeline-progress" />
          <input
            id="timeSlider"
            type="range"
            min={0}
            max={monthCount - 1}
            step="1"
            value={monthIndex(value) - monthIndex(firstMonth)}
            onChange={event => onChange(monthAtIndex(monthIndex(firstMonth) + Number(event.target.value)))}
            aria-label="选择事件截止年月"
            aria-valuetext={`情报截止 ${String(value).replace('-', '年')}月，共 ${eventCount} 个已知节点`}
          />
        </div>
        <div className="timeline-events" aria-hidden="true">
          {years.flatMap(year => Array.from({ length: 12 }, (_, index) => `${year}-${String(index + 1).padStart(2, '0')}`)).filter(month => month >= firstMonth && month <= lastMonth).map(month => <i key={month} className={month === value ? 'hot' : ''} style={{ '--x': `${(monthIndex(month) - monthIndex(firstMonth)) / (monthCount - 1) * 100}%` }} />)}
        </div>
      </div>
      <div className="timeline-range" aria-label="快捷选择年份">
        {years.map(year => (
          <Button
            key={year}
            className="range-chip"
            type={Number(String(value).slice(0, 4)) === year ? 'primary' : 'text'}
            aria-pressed={Number(String(value).slice(0, 4)) === year}
            onClick={() => onChange(`${year}-${year === 1937 ? '07' : year === 1945 ? '09' : '01'}`)}
          >
            {year}
          </Button>
        ))}
      </div>
    </footer>
  );
}
