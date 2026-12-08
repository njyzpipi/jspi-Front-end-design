import { Button, Select } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { firstMonth, lastMonth, monthNumber, monthAt } from '../data/orbit.js';

const first = monthNumber(firstMonth);
const last = monthNumber(lastMonth);
const months = Array.from({ length: last - first + 1 }, (_, index) => monthAt(first + index));
const years = [...new Set(months.map(month => month.slice(0, 4)))].map(year => ({ value: year, label: year + ' 年' }));

// 时间轴密度条用原生 canvas 绘制，避免首屏为一张辅助图表加载完整 ECharts。
function TimelineDensity({ counts, onChange }) {
  const canvasRef = useRef(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (!width || !height) return;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      const context = canvas.getContext('2d');
      context.scale(ratio, ratio);
      context.clearRect(0, 0, width, height);
      const peak = Math.max(1, ...counts);
      const step = width / counts.length;
      context.fillStyle = '#4da6cb';
      counts.forEach((count, index) => {
        const bar = Math.max(1, count / peak * (height - 1));
        context.fillRect(index * step, height - bar, Math.max(1, step - 0.6), bar);
      });
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [counts]);

  function jump(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    const index = Math.floor((event.clientX - rect.left) / rect.width * counts.length);
    if (index >= 0 && index < months.length) onChange(months[index]);
  }

  return <canvas ref={canvasRef} className="orbit-density-canvas" onClick={jump}
    role="img" aria-label="各月新发生事件数，点击跳转月份" />;
}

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

  const counts = useMemo(() => {
    const result = Array(months.length).fill(0);
    for (const event of events) result[monthNumber(event.time) - first]++;
    return result;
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
          <TimelineDensity counts={counts} onChange={onChange} />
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
