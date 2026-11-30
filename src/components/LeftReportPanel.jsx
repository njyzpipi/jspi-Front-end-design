import { useEffect, useRef, useState } from 'react';

const filters = [
  { id: 'all', label: '全部类型' },
  { id: 'security', label: '安全态势' },
  { id: 'infrastructure', label: '基础设施' },
  { id: 'humanitarian', label: '人道动态' }
];

function Sparkline() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const values = [18, 21, 17, 27, 24, 33, 30, 44, 38, 52, 43, 58, 48, 63, 54, 60, 46, 51, 37, 44, 31, 36, 23, 29];
    const points = values.map((value, index) => [index * width / (values.length - 1), height - 4 - value * 0.55]);
    const fill = context.createLinearGradient(0, 0, 0, height);
    fill.addColorStop(0, 'rgba(62,192,239,.24)');
    fill.addColorStop(1, 'rgba(62,192,239,0)');

    context.clearRect(0, 0, width, height);
    context.beginPath();
    points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.lineTo(width, height);
    context.lineTo(0, height);
    context.closePath();
    context.fillStyle = fill;
    context.fill();
    context.beginPath();
    points.forEach(([x, y], index) => index ? context.lineTo(x, y) : context.moveTo(x, y));
    context.strokeStyle = '#56c9ed';
    context.lineWidth = 2;
    context.stroke();
  }, []);

  return <canvas ref={canvasRef} id="sparkline" width="440" height="70" />;
}

function SituationSummary({ reportCount, onRefresh }) {
  return (
    <section className="panel situation-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">01</span><h2>态势摘要</h2></div>
        <button className="quiet-button" onClick={onRefresh} title="重新载入模拟态势">↻</button>
      </div>
      <div className="summary-number">
        <strong>{String(reportCount).padStart(2, '0')}</strong>
        <span>ACTIVE REPORTS</span>
        <b className="severity-badge"><i /> ELEVATED</b>
      </div>
      <div className="summary-breakdown">
        <div><span>已核实</span><b>05</b></div>
        <div><span>评估中</span><b>02</b></div>
        <div><span>待确认</span><b>01</b></div>
      </div>
      <div className="sparkline-wrap">
        <div className="micro-label">24H REPORT VOLUME <span>+12.4%</span></div>
        <Sparkline />
      </div>
    </section>
  );
}

function ReportList({ reports, selectedId, onSelect }) {
  return (
    <div className="report-list" id="reportList">
      {reports.map(report => (
        <button
          key={report.id}
          className={`report-row sev-${report.severity} ${report.id === selectedId ? 'selected' : ''}`}
          data-report={report.id}
          onClick={() => onSelect(report.id)}
        >
          <i className="report-dot" />
          <span className="report-main">
            <b>{report.title}</b>
            <small>{report.id} · {report.time} · {report.place}</small>
          </span>
          <span className="report-tag">{report.tag}</span>
        </button>
      ))}
    </div>
  );
}

function ReportStream({ reports, selectedId, currentFilter, onFilter, onSelect }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const currentLabel = filters.find(filter => filter.id === currentFilter)?.label || filters[0].label;

  function chooseFilter(filter) {
    onFilter(filter.id);
    setMenuOpen(false);
  }

  return (
    <section className="panel reports-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">02</span><h2>事件流</h2></div>
        <button className="filter-button" id="filterButton" onClick={() => setMenuOpen(open => !open)}>
          {currentLabel} <span>⌄</span>
        </button>
      </div>
      <div className={`filter-menu ${menuOpen ? 'open' : ''}`} id="filterMenu">
        {filters.map(filter => (
          <button
            key={filter.id}
            className={filter.id === currentFilter ? 'active' : ''}
            data-filter={filter.id}
            onClick={() => chooseFilter(filter)}
          >
            {filter.label}
          </button>
        ))}
      </div>
      <ReportList reports={reports} selectedId={selectedId} onSelect={onSelect} />
      <button className="panel-footer-button" onClick={() => onFilter('all')}>
        查看全部事件 <span>↗</span>
      </button>
    </section>
  );
}

function FocusRegions({ onSelect }) {
  const regions = [
    { city: 'Nerava', label: '北部走廊', english: 'NERAVA REGION', status: 'HIGH', tone: 'red' },
    { city: 'Veyra', label: '东部沿岸', english: 'VEYRA COAST', status: 'WATCH', tone: 'amber' },
    { city: 'Sorell', label: '南方枢纽', english: 'SORELL DISTRICT', status: 'STABLE', tone: 'blue' }
  ];

  return (
    <section className="panel focus-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">03</span><h2>关注区域</h2></div>
        <span className="tiny-counter">03 / 12</span>
      </div>
      {regions.map(region => (
        <button className="focus-row" data-city={region.city} key={region.city} onClick={() => onSelect(region.city)}>
          <span className={`focus-pin ${region.tone}`} />
          <span><b>{region.label}</b><small>{region.english}</small></span>
          <em className={region.tone === 'amber' ? 'amber-text' : region.tone === 'blue' ? 'blue-text' : ''}>{region.status}</em>
        </button>
      ))}
    </section>
  );
}

export default function LeftReportPanel({ reports, selectedId, currentFilter, filteredReports, onFilter, onSelect, onRefresh }) {
  function selectCity(city) {
    const report = reports.find(item => item.city === city);
    if (report) onSelect(report.id, true);
  }

  return (
    <aside className="left-column">
      <SituationSummary reportCount={filteredReports.length} onRefresh={onRefresh} />
      <ReportStream
        reports={filteredReports}
        selectedId={selectedId}
        currentFilter={currentFilter}
        onFilter={onFilter}
        onSelect={id => onSelect(id, true)}
      />
      <FocusRegions onSelect={selectCity} />
    </aside>
  );
}
