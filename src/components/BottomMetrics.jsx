const metrics = [
  { icon: '◉', tone: 'cyan', label: '信息完整度', value: '82.6', unit: '%', progress: '82.6%', change: '+4.2%', positive: true },
  { icon: '⌁', tone: 'blue', label: '交通影响报告', value: '14', unit: ' 条', progress: '64%', change: '近 24 小时' },
  { icon: '◷', tone: 'amber', label: '待复核条目', value: '07', unit: ' 项', progress: '38%', change: '优先处理', special: 'amber' },
  { icon: '⌖', tone: 'green', label: '区域覆盖率', value: '91.3', unit: '%', progress: '91.3%', change: '+1.8%', positive: true },
  { icon: '!', tone: 'red', label: '高优先级提示', value: '03', unit: ' 项', change: '需关注', warning: true }
];

function Metric({ metric }) {
  return (
    <article className={`dock-metric ${metric.warning ? 'warning-metric' : ''}`}>
      <span className={`dock-symbol ${metric.tone}`}>{metric.icon}</span>
      <div>
        <small>{metric.label}</small>
        <strong>{metric.value}<span>{metric.unit}</span></strong>
        {metric.warning
          ? <div className="warning-lines"><i /><i /><i /></div>
          : <div className={`progress ${metric.special ? 'amber-progress' : metric.tone === 'green' ? 'green-progress' : ''}`}><i style={{ '--v': metric.progress }} /></div>}
      </div>
      <em className={`${metric.positive ? 'positive' : ''} ${metric.special === 'amber' ? 'amber-text' : ''} ${metric.warning ? 'red-text' : ''}`}>{metric.change}</em>
    </article>
  );
}

export default function BottomMetrics() {
  return (
    <section className="bottom-dock">
      <div className="dock-title"><span className="section-index">07</span><b>区域态势指标</b><small>REGIONAL OVERVIEW</small></div>
      {metrics.map(metric => <Metric key={metric.label} metric={metric} />)}
    </section>
  );
}
