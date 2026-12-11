import { Button, Select } from 'antd';
import { useEffect, useMemo, useRef, useState } from 'react';
import { firstMonth, lastMonth, monthNumber, monthAt } from '../data/orbit.js';
import { averageFrontlineShift, crossesDateLine, resampleFrontline } from '../map/frontlineGeometry.js';

const first = monthNumber(firstMonth);
const last = monthNumber(lastMonth);
const months = Array.from({ length: last - first + 1 }, (_, index) => monthAt(first + index));
const years = [...new Set(months.map(month => month.slice(0, 4)))].map(year => ({ value: year, label: year + ' 年' }));
const typeOrder = ['military', 'political', 'humanitarian', 'intel'];
const typeColors = { military: '#c8735f', political: '#d3a25e', humanitarian: '#6fc2d2', intel: '#8d90d4' };
const typeLabels = { military: '战事', political: '政治', humanitarian: '社会', intel: '情报' };
const MONTH_EN = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

// 只用相邻人工节点计算月位移，避免把插值段当成真实推进。
function monthFrontlineShift(frontlines, month) {
  const shifts = [];
  for (const front of frontlines) {
    const history = front.segments
      ?.filter(segment => segment.source !== 'interpolated' && segment.date.slice(0, 7) <= month)
      .sort((left, right) => left.date.localeCompare(right.date)) ?? [];
    const current = history.filter(segment => segment.date.slice(0, 7) === month).at(-1);
    const previous = current ? history[history.indexOf(current) - 1] : null;
    if (!current || !previous || current.points.length < 2 || previous.points.length < 2) continue;
    if (crossesDateLine(current.points) || crossesDateLine(previous.points)) continue;
    const shift = averageFrontlineShift(resampleFrontline(previous.points, 24), resampleFrontline(current.points, 24));
    if (Number.isFinite(shift)) shifts.push({ name: front.nameZh, shift });
  }
  if (!shifts.length) return { average: null, top: null };
  return {
    average: shifts.reduce((sum, item) => sum + item.shift, 0) / shifts.length,
    top: shifts.sort((left, right) => right.shift - left.shift)[0]
  };
}

function FrontlineMomentum({ frontlines, value }) {
  const position = monthNumber(value);
  const series = useMemo(() => {
    const recent = Array.from({ length: 8 }, (_, index) => monthAt(Math.max(first, position - 7 + index)));
    return recent.map(month => ({ month, ...monthFrontlineShift(frontlines, month) }));
  }, [frontlines, position]);
  const current = series.at(-1);
  if (!frontlines.length) return null;
  const peak = Math.max(1, ...series.map(item => item.average ?? 0));
  return <div className="orbit-frontline-momentum" title="按相邻人工战线节点的平均位移估算，插值段不计入">
    <span className="orbit-momentum-label">本月战线位移 <b>{current.average == null ? '—' : Math.round(current.average) + ' km'}</b></span>
    <svg viewBox="0 0 88 24" role="img" aria-label="近八个月战线平均位移">
      {series.map((item, index) => {
        const height = item.average == null ? 1.5 : Math.max(2, item.average / peak * 22);
        return <rect key={item.month} x={index * 11 + 1} y={24 - height} width="7" height={height}
          className={index === series.length - 1 ? 'current' : ''}>
          <title>{item.month} · {item.average == null ? '无节点' : Math.round(item.average) + ' km'}</title>
        </rect>;
      })}
    </svg>
    {current.top && <small>{current.top.name} 推进约 {Math.round(current.top.shift)} km</small>}
  </div>;
}

// 时间轴密度条用原生 canvas 绘制，避免首屏为一张辅助图表加载完整 ECharts。
function TimelineDensity({ layers, onChange }) {
  const canvasRef = useRef(null);
  const [hover, setHover] = useState(null);
  const totals = useMemo(() => layers[typeOrder[0]].map((_, index) =>
    typeOrder.reduce((sum, type) => sum + layers[type][index], 0)), [layers]);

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
      const peak = Math.max(1, ...totals);
      const step = width / totals.length;
      totals.forEach((total, index) => {
        let bottom = height;
        for (const type of typeOrder) {
          if (!layers[type][index]) continue;
          const bar = layers[type][index] / peak * (height - 1);
          if (bar < 0.8) continue;
          context.fillStyle = typeColors[type];
          context.fillRect(index * step, bottom - bar, Math.max(1, step - 0.6), bar);
          bottom -= bar;
        }
        if (total && bottom === height) {
          context.fillStyle = '#4da6cb';
          context.fillRect(index * step, height - 1.2, Math.max(1, step - 0.6), 1.2);
        }
      });
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [layers, totals]);

  function indexAt(event) {
    const rect = event.currentTarget.getBoundingClientRect();
    return Math.floor((event.clientX - rect.left) / rect.width * totals.length);
  }

  function jump(event) {
    const index = indexAt(event);
    if (index >= 0 && index < months.length) onChange(months[index]);
  }

  function move(event) {
    const index = indexAt(event);
    if (index < 0 || index >= months.length) return setHover(null);
    const rect = event.currentTarget.getBoundingClientRect();
    setHover({ index, left: Math.min(rect.width - 60, Math.max(60, event.clientX - rect.left)) });
  }

  return <div className="orbit-density">
    <canvas ref={canvasRef} className="orbit-density-canvas" onClick={jump} onMouseMove={move} onMouseLeave={() => setHover(null)}
      role="img" aria-label="各月新发生事件数，按战事、政治、社会、情报分类堆叠；点击跳转月份" />
    {hover && <div className="orbit-density-tip" style={{ left: hover.left }}>
      <b>{months[hover.index]}</b><span>{totals[hover.index]} 件</span>
      {typeOrder.filter(type => layers[type][hover.index]).map(type =>
        <small key={type}><i style={{ background: typeColors[type] }} />{typeLabels[type]} {layers[type][hover.index]}</small>)}
    </div>}
  </div>;
}

export default function Timeline({ value, onChange, events, eventCount, frontlines = [], onCompare, playing, speed, onPlayingChange, onSpeedChange }) {
  const position = monthNumber(value);
  const monthIndex = Number(value.slice(5, 7)) - 1;
  const progress = (position - first) / (last - first) * 100;
  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(() => {
      if (position === last) onPlayingChange(false);
      else onChange(monthAt(position + 1));
    }, 850 / speed);
    return () => clearTimeout(timer);
  }, [playing, position, onChange, speed, onPlayingChange]);

  // 精选事件在轨道上的月份刻度，便于快速找到战局转折点。
  const marks = useMemo(() => {
    const byMonth = new Map();
    for (const event of events) {
      if (!event.featured) continue;
      const month = event.time.slice(0, 7);
      if (!byMonth.has(month)) byMonth.set(month, event.title);
    }
    return [...byMonth].map(([month, title]) => ({
      month, title, left: (monthNumber(month) - first) / (last - first) * 100
    }));
  }, [events]);
  const nextEvent = useMemo(() => events
    .filter(event => event.time.slice(0, 7) > value)
    .sort((left, right) => left.time.localeCompare(right.time))[0], [events, value]);

  const layers = useMemo(() => {
    const result = Object.fromEntries(typeOrder.map(type => [type, Array(months.length).fill(0)]));
    for (const event of events) {
      const type = typeOrder.includes(event.type) ? event.type : 'military';
      result[type][monthNumber(event.time) - first]++;
    }
    return result;
  }, [events]);
  const yearTicks = useMemo(() => years.map(year => ({
    ...year,
    left: (monthNumber(year.value + '-01') - first) / (last - first) * 100
  })), []);

  return (
    <footer className="timeline-bar orbit-timeline command-timeline" aria-label="历史月份回放">
      <div className="timeline-wing left">
        <div className="timeline-wing-head">
          <span className="panel-eyebrow">TEMPORAL AXIS</span>
          <span className="timeline-live"><i /> {playing ? 'REPLAY' : 'PAUSED'}</span>
        </div>
        <div className="orbit-timeline-date">
          <div className="orbit-timeline-controls">
            <Button className={'timeline-play' + (playing ? ' is-playing' : '')} size="small" onClick={() => {
              if (!playing && position === last) onChange(firstMonth);
              onPlayingChange(!playing);
            }}>{playing ? '暂停' : '播放'}</Button>
            <Select size="small" aria-label="播放速度" className="orbit-speed" value={speed} onChange={onSpeedChange}
              options={[{ value: 0.5, label: '0.5×' }, { value: 1, label: '1×' }, { value: 2, label: '2×' }, { value: 4, label: '4×' }]} />
          </div>
          <div className="timeline-readout">
            <span className="timeline-readout-label">FRAME</span>
            <strong>{value}</strong>
            <span className="timeline-readout-en">{MONTH_EN[monthIndex]} · {value.slice(0, 4)}</span>
          </div>
          <div className="orbit-density-legend">
            {typeOrder.map(type => <span key={type}><i style={{ background: typeColors[type] }} />{typeLabels[type]}</span>)}
          </div>
        </div>
      </div>

      <div className="timeline-track-wrap">
        <div className="timeline-track-head">
          <span>{firstMonth.slice(0, 4)}</span>
          <span className="timeline-track-title">OPERATION TIMELINE <i>/</i> {eventCount} 条在录信号</span>
          <span>{lastMonth.slice(0, 4)}</span>
        </div>
        <TimelineDensity layers={layers} onChange={onChange} />
        <div className="timeline-track" style={{ '--timeline-value': progress + '%' }}>
          <div className="timeline-progress" />
          <div className="timeline-event-marks" aria-hidden="true">
            {marks.map(mark => <i key={mark.month} style={{ left: mark.left + '%' }} title={mark.month + ' · ' + mark.title} />)}
          </div>
          <div className="timeline-playhead" aria-hidden="true"><i /></div>
          <input id="timeSlider" type="range" min={0} max={last - first} value={position - first}
            aria-label="选择历史月份" aria-valuetext={value + '，' + eventCount + ' 条事件'}
            onChange={event => onChange(monthAt(first + Number(event.target.value)))} />
        </div>
        <div className="timeline-years" aria-hidden="true">
          {yearTicks.map(tick => <span key={tick.value} style={{ left: tick.left + '%' }}>{tick.value}</span>)}
        </div>
      </div>

      <div className="timeline-wing right">
        <div className="timeline-wing-head"><span className="panel-eyebrow">NAVIGATION</span><span>{value.replace('-', ' / ')}</span></div>
        <div className="orbit-timeline-jump">
          <Button size="small" disabled={!nextEvent} title={nextEvent ? '跳到下一事件：' + nextEvent.title : '之后暂无事件'}
            onClick={() => nextEvent && onChange(nextEvent.time.slice(0, 7))}>下一事件 <span aria-hidden="true">›</span></Button>
          <Button size="small" type="text" onClick={onCompare}>双月对比</Button>
          <Select size="small" aria-label="跳转年份" value={value.slice(0, 4)} options={years}
            onChange={year => onChange(year === firstMonth.slice(0, 4) ? firstMonth : year + '-01')} />
        </div>
        <FrontlineMomentum frontlines={frontlines} value={value} />
      </div>
    </footer>
  );
}
