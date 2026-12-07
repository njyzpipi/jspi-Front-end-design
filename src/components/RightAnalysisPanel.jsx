import { useState } from 'react';
import { Button, Descriptions, Drawer, Tag, Tooltip } from 'antd';
import { EllipsisOutlined } from '@ant-design/icons';
import { regionLabels, regionOrder } from '../data/reports.js';

function SummaryMetrics({ reports }) {
  const years = new Set(reports.map(report => report.timestamp.slice(0, 4))).size;
  const theatres = new Set(reports.map(report => report.regionId)).size;
  return (
    <section className="metric-grid">
      <div className="metric-tile"><span className="metric-icon">⌖</span><small>历史事件</small><strong>{reports.length}</strong><em>精选节点</em></div>
      <div className="metric-tile"><span className="metric-icon">⌁</span><small>涉及战区</small><strong>{theatres}</strong><em>主要战场</em></div>
      <div className="metric-tile"><span className="metric-icon">◷</span><small>覆盖年份</small><strong>{years}<span>年</span></strong><em>1937–1945</em></div>
    </section>
  );
}

function ReportDetails({ report }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const typeNames = { military: '军事行动', political: '政治节点', humanitarian: '平民影响' };
  const eventColor = report.type === 'military' ? '#b84c53' : report.type === 'political' ? '#b47e37' : '#348cb2';

  return (
    <>
      <section className="panel detail-panel">
        <div className="panel-heading">
          <div className="heading-label"><span className="section-index">04</span><h2>核心情报节点</h2></div>
          <Tooltip title="查看完整报告">
            <Button className="quiet-button" type="text" aria-label="查看完整报告" icon={<EllipsisOutlined />} onClick={() => setDrawerOpen(true)} />
          </Tooltip>
        </div>
        <div id="detailContent" className="detail-content">
          <div className="detail-kicker"><i />{typeNames[report.type].toUpperCase()} <span>·</span> <Tag color={eventColor}>{report.tag}</Tag></div>
          <h3>{report.title}</h3>
          <p>{report.description}</p>
          {report.impact && <p className="detail-impact">{report.impact}</p>}
          <div className="detail-meta">
            <div><span>事件日期</span><b>{report.time}</b></div>
            <div><span>关联战区</span><b>{report.regionLabel}</b></div>
          </div>
          <div className="detail-actors"><span>关联主体</span><div>{report.actors.map(actor => <Tag key={actor}>{actor}</Tag>)}</div></div>
          <div className="source-line">资料：<a href={report.sourceUrl} target="_blank" rel="noreferrer">{report.source}</a></div>
        </div>
      </section>
      <Drawer
        className="report-drawer"
        title={<span><span className="section-index">04</span>　历史事件资料</span>}
        placement="right"
        width={460}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        extra={<Tag color={eventColor}>{report.tag}</Tag>}
      >
        <div className="detail-kicker"><i />{typeNames[report.type].toUpperCase()}</div>
        <h2 className="drawer-report-title">{report.title}</h2>
        <p className="drawer-report-description">{report.description}</p>
        {report.impact && <p className="drawer-report-impact">{report.impact}</p>}
        <Descriptions className="report-descriptions" column={1} size="small" bordered>
          <Descriptions.Item label="资料编号">{report.id}</Descriptions.Item>
          <Descriptions.Item label="发生地点">{report.place} · {report.city}</Descriptions.Item>
          <Descriptions.Item label="事件日期">{report.time}</Descriptions.Item>
          <Descriptions.Item label="参战方">{report.actors.join('、')}</Descriptions.Item>
          <Descriptions.Item label="资料出处"><a href={report.sourceUrl} target="_blank" rel="noreferrer">{report.source}</a></Descriptions.Item>
        </Descriptions>
      </Drawer>
    </>
  );
}

function RelationNetwork({ onNodeSelect, onExpand }) {
  const nodes = [
    ['中国战场', 'CN', 'node-a'], ['东线战场', 'EF', 'node-b'], ['西线战场', 'WF', 'node-c'],
    ['太平洋战场', 'PA', 'node-d'], ['同盟国', 'AL', 'node-e'], ['轴心国', 'AX', 'node-f']
  ];

  return (
    <section className="panel relation-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">05</span><h2>主体关联图谱</h2></div>
        <span className="tiny-counter">战区交叉</span>
      </div>
      <div className="network-graph" id="networkGraph">
        <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <path d="M66 89 L168 46 L263 80 L342 39 M66 89 L152 137 L263 80 L325 137 M168 46 L218 143 M263 80 L342 39" />
          <path className="soft-path" d="M66 89 Q200 15 342 39 M152 137 Q232 176 325 137" />
        </svg>
        {nodes.map(([name, initials, className]) => (
          <Tooltip title={`查看${name}关联`} key={name}>
            <Button type="text" className={`network-node ${className}`} data-node={name} onClick={() => onNodeSelect(name)}>
              <span>{initials}</span><small>{name}</small>
            </Button>
          </Tooltip>
        ))}
      </div>
      <div className="network-caption"><span className="live-dot" /> 战区与参战方关系 <Button id="expandNetwork" type="link" onClick={onExpand}>查看关联分析 ↗</Button></div>
    </section>
  );
}

function AssessmentPanel({ reports, currentMonth }) {
  const windowStart = new Date(`${currentMonth}-01T00:00:00Z`);
  windowStart.setUTCMonth(windowStart.getUTCMonth() - 11);
  const recentReports = reports.filter(report => new Date(report.timestamp) >= windowStart);
  const activeRegion = regionOrder.map(regionId => ({
    regionId,
    count: recentReports.filter(report => report.regionId === regionId).length
  })).sort((left, right) => right.count - left.count)[0];
  return (
    <section className="panel assessment-panel">
      <div className="panel-heading">
        <div className="heading-label"><span className="section-index">06</span><h2>前瞻研判</h2></div>
        <span className="assessment-state">推断</span>
      </div>
      <p className="historical-method-note">以 {currentMonth} 为事件日期截止点。近 12 个月的后整理史料中，{activeRegion?.count ? `${regionLabels[activeRegion.regionId]}有 ${activeRegion.count} 个节点，可列为后续观察方向。` : '没有足够记录形成明确的关注方向。'} 这是记录频次推断演示，不代表当时可获得的情报。</p>
    </section>
  );
}

export default function RightAnalysisPanel({ report, reports, currentMonth, onNodeSelect, onExpand }) {
  return (
    <aside className="right-column">
      <SummaryMetrics reports={reports} />
      <ReportDetails report={report} />
      <RelationNetwork onNodeSelect={onNodeSelect} onExpand={onExpand} />
      <AssessmentPanel reports={reports} currentMonth={currentMonth} />
    </aside>
  );
}
