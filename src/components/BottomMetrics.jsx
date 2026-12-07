function Metric({ icon, tone, label, value, unit, progress }) {
  return (
    <article className="dock-metric">
      <span className={`dock-symbol ${tone}`}>{icon}</span>
      <div>
        <small>{label}</small>
        <strong>{value}<span>{unit}</span></strong>
        <div className="progress"><i style={{ '--v': progress }} /></div>
      </div>
    </article>
  );
}

export default function BottomMetrics({ reports }) {
  const types = ['military', 'political', 'humanitarian'];
  const regions = new Set(reports.map(report => report.regionId)).size;
  const years = new Set(reports.map(report => report.timestamp.slice(0, 4))).size;
  const metrics = [
    { icon: '◉', tone: 'cyan', label: '事件节点', value: reports.length, unit: ' 条', progress: '100%' },
    { icon: '⌁', tone: 'blue', label: '军事行动', value: reports.filter(report => report.type === types[0]).length, unit: ' 条', progress: `${reports.length ? reports.filter(report => report.type === types[0]).length / reports.length * 100 : 0}%` },
    { icon: '◷', tone: 'amber', label: '政治节点', value: reports.filter(report => report.type === types[1]).length, unit: ' 条', progress: `${reports.length ? reports.filter(report => report.type === types[1]).length / reports.length * 100 : 0}%` },
    { icon: '⌖', tone: 'green', label: '历史战区', value: regions, unit: ' 个', progress: `${regions / 4 * 100}%` },
    { icon: '!', tone: 'red', label: '平民影响事件', value: reports.filter(report => report.type === types[2]).length, unit: ' 条', progress: `${reports.length ? reports.filter(report => report.type === types[2]).length / reports.length * 100 : 0}%` }
  ];
  return (
    <section className="bottom-dock">
      <div className="dock-title"><span className="section-index">07</span><b>已知态势概览</b><small>{years} 年 · {regions} 个战区</small></div>
      {metrics.map(metric => <Metric key={metric.label} {...metric} />)}
    </section>
  );
}
