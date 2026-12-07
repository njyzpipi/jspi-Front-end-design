import { useEffect, useRef } from 'react';
import { Button, Select, Tag } from 'antd';
import { reportTypes } from '../data/reports.js';

function Sparkline({ reports }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const counts = new Map();
    reports.forEach(report => {
      const year = report.timestamp.slice(0, 4);
      counts.set(year, (counts.get(year) || 0) + 1);
    });
    const values = [...counts.values()];
    if (!values.length) return;
    const maxValue = Math.max(...values, 1);
    const points = values.map((value, index) => [values.length === 1 ? width / 2 : index * width / (values.length - 1), height - 4 - value / maxValue * (height - 12)]);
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
  }, [reports]);

  return <canvas ref={canvasRef} id="sparkline" width="440" height="70" />;
}

function SituationSummary({ reports, currentMonth }) {
  const monthReports = reports.filter(report => report.timestamp.startsWith(currentMonth));
  const actors = new Set(monthReports.flatMap(report => report.actors));
  const activeTheatres = new Set(monthReports.map(report => report.regionLabel));
  const hotspot = monthReports[0]?.regionLabel || '暂无已收录节点';
  return (
    <section className="panel situation-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">01</span><h2>情报态势</h2></div>
      </div>
      <div className="summary-number">
        <strong>{String(monthReports.length).padStart(2, '0')}</strong>
        <span>{currentMonth} · 本月节点</span>
        <b className="severity-badge"><i /> 月度情报</b>
      </div>
      <div className="intel-hotspot"><span>本月焦点</span><b>{hotspot}</b></div>
      <div className="summary-breakdown">
        <div><span>涉及主体</span><b>{actors.size}</b></div>
        <div><span>关联战区</span><b>{activeTheatres.size}</b></div>
        <div><span>历年节点</span><b>{reports.length}</b></div>
      </div>
      <div className="sparkline-wrap">
        <div className="micro-label">战区事件热度 <span>历史总览</span></div>
        <Sparkline reports={reports} />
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
          className={`report-row event-${report.type} ${report.id === selectedId ? 'selected' : ''}`}
          data-report={report.id}
          onClick={() => onSelect(report.id)}
        >
          <i className="report-dot" />
          <span className="report-main">
            <b>{report.title}</b>
            <small>{report.time} · {report.place}</small>
            <small className="report-actors">涉及：{report.actors.slice(0, 3).join(' / ')}{report.actors.length > 3 ? ' +' : ''}</small>
          </span>
          <Tag className="report-tag" color={report.type === 'military' ? '#b84c53' : report.type === 'political' ? '#b47e37' : '#348cb2'}>
            {report.tag}
          </Tag>
        </button>
      ))}
    </div>
  );
}

function ReportStream({ reports, selectedId, currentFilter, onFilter, onSelect }) {
  return (
    <section className="panel reports-panel">
      <div className="panel-heading">
          <div className="heading-label"><span className="section-index">02</span><h2>已知情报节点</h2></div>
        <Select
          className="filter-select"
          id="filterButton"
          aria-label="筛选事件类型"
          size="small"
          value={currentFilter}
          options={reportTypes.map(filter => ({ value: filter.id, label: filter.label }))}
          onChange={onFilter}
        />
      </div>
      <ReportList reports={reports} selectedId={selectedId} onSelect={onSelect} />
        <Button className="panel-footer-button" type="text" onClick={() => onFilter('all')}>
        查看全部事件 <span>↗</span>
      </Button>
    </section>
  );
}

function FocusRegions({ reports, currentMonth, onSelect }) {
  const regions = [
    { id: 'asia-pacific', label: '亚洲与太平洋', tone: 'red' },
    { id: 'eastern-europe', label: '东欧战场', tone: 'amber' },
    { id: 'western-europe', label: '西欧战场', tone: 'blue' },
    { id: 'africa', label: '北非战场', tone: 'green' }
  ];

  return (
    <section className="panel focus-panel">
      <div className="panel-heading">
          <div className="heading-label"><span className="section-index">03</span><h2>战区关联网络</h2></div>
        <span className="tiny-counter">主体交叉</span>
      </div>
      {regions.map(region => (
        <Button type="text" className="focus-row" data-city={region.id} key={region.id} onClick={() => onSelect(region.id)}>
          <span className={`focus-pin ${region.tone}`} />
          <span><b>{region.label}</b><small>{[...new Set(reports.filter(report => report.regionId === region.id).flatMap(report => report.actors))].slice(0, 2).join(' · ')}</small></span>
          <em>{reports.filter(report => report.regionId === region.id && report.timestamp.slice(0, 7) <= currentMonth).length} 节点</em>
        </Button>
      ))}
    </section>
  );
}

export default function LeftReportPanel({ reports, selectedId, currentFilter, filteredReports, currentMonth, onFilter, onSelect }) {
  function selectRegion(regionId) {
    const report = [...reports].reverse().find(item => item.regionId === regionId);
    if (report) onSelect(report.id, true);
  }

  return (
    <aside className="left-column">
      <SituationSummary reports={filteredReports} currentMonth={currentMonth} />
      <ReportStream
        reports={filteredReports}
        selectedId={selectedId}
        currentFilter={currentFilter}
        onFilter={onFilter}
        onSelect={id => onSelect(id, true)}
      />
      <FocusRegions reports={filteredReports} currentMonth={currentMonth} onSelect={selectRegion} />
    </aside>
  );
}
