import { Button, Select } from 'antd';
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { firstMonth, lastMonth, monthNumber, monthAt } from '../data/orbit.js';

const EChart = lazy(() => import('./EChart.jsx'));
const first = monthNumber(firstMonth);
const last = monthNumber(lastMonth);
const months = Array.from({ length: last - first + 1 }, (_, index) => monthAt(first + index));
const years = [...new Set(months.map(month => month.slice(0, 4)))].map(year => ({ value: year, label: year + ' 年' }));

export default function Timeline({ value, onChange, events, eventCount }) {
  const [playing, setPlaying] = useState(false);
  const position = monthNumber(value);
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => {
      if (position === last) setPlaying(false);
      else onChange(monthAt(position + 1));
    }, 850);
    return () => clearTimeout(timer);
  }, [playing, position, onChange]);

  const option = useMemo(() => {
    const counts = Array(months.length).fill(0);
    for (const event of events) counts[monthNumber(event.time) - first]++;
    return {
      animation: false, grid: { top: 0, bottom: 0, left: 0, right: 0 },
      tooltip: { trigger: 'axis' },
      xAxis: { type: 'category', data: months, show: false },
      yAxis: { type: 'value', show: false },
      series: [{ name: '新发生事件', type: 'bar', data: counts, itemStyle: { color: '#4da6cb' } }]
    };
  }, [events]);

  return (
    <footer className="timeline-bar orbit-timeline" aria-label="历史月份回放">
      <div className="orbit-timeline-date">
        <Button size="small" onClick={() => {
          if (!playing && position === last) onChange(firstMonth);
          setPlaying(!playing);
        }}>{playing ? '暂停' : '播放'}</Button>
        <strong>{value}</strong>
      </div>
      <div className="timeline-track-wrap">
        <div className="orbit-density">
          <Suspense fallback={null}><EChart option={option} label="各月新发生事件数" onPointClick={params => onChange(params.name)} /></Suspense>
        </div>
        <div className="timeline-track" style={{ '--timeline-value': (position - first) / (last - first) * 100 + '%' }}>
          <div className="timeline-progress" />
          <input id="timeSlider" type="range" min={0} max={last - first} value={position - first}
            aria-label="选择历史月份" aria-valuetext={value + '，' + eventCount + ' 条事件'}
            onChange={event => onChange(monthAt(first + Number(event.target.value)))} />
        </div>
      </div>
      <Select size="small" aria-label="跳转年份" value={value.slice(0, 4)} options={years}
        onChange={year => onChange(year === firstMonth.slice(0, 4) ? firstMonth : year + '-01')} />
    </footer>
  );
}
