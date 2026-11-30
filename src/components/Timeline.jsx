const ticks = ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '24:00'];
const ranges = ['24H', '7D', '30D', 'CUSTOM'];
const eventPositions = [13, 29, 48, 62, 73, 91];

export default function Timeline({ value, onChange, playing, onTogglePlay, range, onRangeChange, label }) {
  return (
    <footer className="timeline-bar">
      <div className="timeline-heading">
        <span className="section-index">08</span>
        <b>时间回溯</b>
        <button id="playTimeline" title="播放时间线" aria-pressed={playing} onClick={onTogglePlay}>{playing ? 'Ⅱ' : '▶'}</button>
        <span id="timelineLabel">{label}</span>
      </div>
      <div className="timeline-track-wrap">
        <div className="timeline-ticks">{ticks.map(tick => <span key={tick}>{tick}</span>)}</div>
        <div className="timeline-track" style={{ '--timeline-value': `${value}%` }}>
          <div className="timeline-progress" id="timelineProgress" style={{ width: `${value}%` }} />
          <input id="timeSlider" type="range" min="0" max="100" value={value} onChange={event => onChange(Number(event.target.value))} aria-label="时间回溯" />
        </div>
        <div className="timeline-events">{eventPositions.map((position, index) => <i key={position} className={index === 2 || index === 4 ? 'hot' : ''} style={{ '--x': `${position}%` }} />)}</div>
      </div>
      <div className="timeline-range">
        {ranges.map(item => <button key={item} className={`range-chip ${range === item ? 'active' : ''}`} onClick={() => onRangeChange(item)}>{item}</button>)}
      </div>
    </footer>
  );
}
