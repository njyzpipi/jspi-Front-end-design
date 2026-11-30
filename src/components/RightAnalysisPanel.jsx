function SummaryMetrics() {
  return (
    <section className="metric-grid">
      <div className="metric-tile"><span className="metric-icon">⌖</span><small>关注区域</small><strong>12</strong><em>+2 本周</em></div>
      <div className="metric-tile"><span className="metric-icon">⌁</span><small>关联报告</small><strong>36</strong><em>近 24 小时</em></div>
      <div className="metric-tile"><span className="metric-icon">◷</span><small>评估周期</small><strong>04<span>H</span></strong><em>滚动窗口</em></div>
    </section>
  );
}

function ReportDetails({ report }) {
  const typeNames = { security: '安全态势', infrastructure: '基础设施', humanitarian: '人道动态' };

  return (
    <section className="panel detail-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">04</span><h2>情报摘要</h2></div>
        <button className="quiet-button" title="更多操作">···</button>
      </div>
      <div id="detailContent" className="detail-content">
        <div className="detail-kicker"><i />{typeNames[report.type].toUpperCase()} <span>·</span> {report.tag}</div>
        <h3>{report.title}</h3>
        <p>{report.description}</p>
        <div className="detail-meta">
          <div><span>可信度评估</span><b>{report.confidence}</b></div>
          <div><span>最近更新</span><b>{report.time}</b></div>
        </div>
        <div className="source-line">来源：<b>{report.source}</b></div>
      </div>
    </section>
  );
}

function RelationNetwork({ onNodeSelect, onExpand }) {
  const nodes = [
    ['区域态势', 'NR', 'node-a'], ['交通枢纽', 'TR', 'node-b'], ['民用设施', 'CI', 'node-c'],
    ['公开报道', 'OS', 'node-d'], ['环境监测', 'WX', 'node-e'], ['时间序列', 'TS', 'node-f']
  ];

  return (
    <section className="panel relation-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">05</span><h2>关联网络</h2></div>
        <span className="tiny-counter">LINK ANALYSIS</span>
      </div>
      <div className="network-graph" id="networkGraph">
        <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M66 89 L168 46 L263 80 L342 39 M66 89 L152 137 L263 80 L325 137 M168 46 L218 143 M263 80 L342 39" />
          <path className="soft-path" d="M66 89 Q200 15 342 39 M152 137 Q232 176 325 137" />
        </svg>
        {nodes.map(([name, initials, className]) => (
          <button className={`network-node ${className}`} data-node={name} key={name} onClick={() => onNodeSelect(name)}>
            <span>{initials}</span><small>{name}</small>
          </button>
        ))}
      </div>
      <div className="network-caption"><span className="live-dot" /> 6 个实体 · 8 条关联 <button id="expandNetwork" onClick={onExpand}>展开分析 ↗</button></div>
    </section>
  );
}

function AssessmentPanel() {
  const bars = [70, 46, 82, 56, 90, 62, 76];
  return (
    <section className="panel assessment-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">06</span><h2>综合评估</h2></div>
        <span className="assessment-state">持续监测</span>
      </div>
      <div className="assessment-meter">
        <div className="meter-ring"><strong>64</strong><small>/100</small></div>
        <div className="meter-copy"><b>态势关注指数</b><span>较前一周期 <i>+08</i></span><small>多源信息综合评估</small></div>
        <div className="meter-bars">{bars.map((value, index) => <i key={index} style={{ '--v': `${value}%` }} />)}</div>
      </div>
    </section>
  );
}

export default function RightAnalysisPanel({ report, onNodeSelect, onExpand }) {
  return (
    <aside className="right-column">
      <SummaryMetrics />
      <ReportDetails report={report} />
      <RelationNetwork onNodeSelect={onNodeSelect} onExpand={onExpand} />
      <AssessmentPanel />
    </aside>
  );
}
