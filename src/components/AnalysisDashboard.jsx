import { useMemo, useState } from 'react';
import { Button, Empty, Select, Tag } from 'antd';
import { FileTextOutlined } from '@ant-design/icons';
import EChart from './EChart.jsx';
import { reportTypes } from '../data/reports.js';
import {
  getRegionMeta,
  makeMultiLaneTimelineOption,
  makeMultiTrackHeatmapOption,
  makeNetworkOption,
  makeRadialTreeOption
} from '../analytics/reportAnalytics.js';

function ChartPanel({ index, title, subtitle, option, label, onPointClick, empty, control }) {
  return (
    <section className="analysis-chart-panel">
      <header className="analysis-chart-heading">
        <span className="section-index">{index}</span>
        <div><h2>{title}</h2><p>{subtitle}</p></div>
        {control}
      </header>
      {empty ? <Empty className="analysis-empty" image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前筛选没有匹配记录" /> : (
        <EChart option={option} label={label} onPointClick={onPointClick} />
      )}
    </section>
  );
}

export default function AnalysisDashboard({ reports, currentMonth, currentFilter, onFilter, onSelectReport }) {
  const [relationFilter, setRelationFilter] = useState('all');
  const [focusedNodeId, setFocusedNodeId] = useState('');
  const data = useMemo(() => reports.filter(report => currentFilter === 'all' || report.type === currentFilter), [reports, currentFilter]);
  const treeOption = useMemo(() => makeRadialTreeOption(data), [data]);
  const heatmapOption = useMemo(() => makeMultiTrackHeatmapOption(data), [data]);
  const networkOption = useMemo(() => makeNetworkOption(data, relationFilter, focusedNodeId), [data, relationFilter, focusedNodeId]);
  const timelineOption = useMemo(() => makeMultiLaneTimelineOption(data), [data]);
  const regionMeta = useMemo(() => getRegionMeta(data), [data]);
  const sourceCount = report => Number.isFinite(report.sourceCount)
    ? report.sourceCount
    : report.sources?.length || (report.source || report.sourceUrl ? 1 : 0);
  const totalSources = data.reduce((sum, report) => sum + sourceCount(report), 0);
  const theatres = new Set(data.map(report => report.regionId)).size;
  const recentCutoff = new Date(`${currentMonth}-01T00:00:00Z`);
  recentCutoff.setUTCMonth(recentCutoff.getUTCMonth() - 11);
  const recentEvents = data.filter(report => new Date(report.timestamp) >= recentCutoff);
  const regionalCounts = regionMeta.ids.map(regionId => ({
    regionId,
    count: recentEvents.filter(report => report.regionId === regionId).length
  })).sort((left, right) => right.count - left.count);
  const outlookRegion = regionalCounts[0];
  const outlookMonths = new Date(`${currentMonth}-01T00:00:00Z`);
  outlookMonths.setUTCMonth(outlookMonths.getUTCMonth() + 1);
  const outlookStart = `${outlookMonths.getUTCFullYear()}-${String(outlookMonths.getUTCMonth() + 1).padStart(2, '0')}`;
  outlookMonths.setUTCMonth(outlookMonths.getUTCMonth() + 2);
  const outlookEnd = `${outlookMonths.getUTCFullYear()}-${String(outlookMonths.getUTCMonth() + 1).padStart(2, '0')}`;

  function selectEventFromChart(params) {
    const eventId = params.data?.eventId;
    if (eventId && data.some(report => report.id === eventId)) onSelectReport(eventId, true);
  }

  function selectHeatmapCell(params) {
    const [yearIndex, regionIndex] = params.value;
    const year = String(heatmapOption.xAxis.data[yearIndex]);
    const regionId = regionMeta.ids[regionIndex];
    const event = data.find(report => report.regionId === regionId && report.timestamp.startsWith(year));
    if (event) onSelectReport(event.id, true);
  }

  function selectNetworkNode(params) {
    const node = params.data;
    if (!node) return;
    if (node.eventId) {
      selectEventFromChart(params);
      return;
    }
    setFocusedNodeId(current => current === node.id ? '' : node.id);
  }

  return (
    <main className="analysis-view">
      <header className="analysis-page-header">
        <div>
          <span className="analysis-eyebrow">事件发生日期截止于 {currentMonth}</span>
          <h1>情报关联分析</h1>
          <p>交叉检索历史事件、参战主体、战区与史料来源</p>
        </div>
        <div className="analysis-filters">
          <Select aria-label="分析事件类型" value={currentFilter} options={reportTypes.map(item => ({ value: item.id, label: item.label }))} onChange={onFilter} />
          <Tag color="cyan">仅含截面前发生的节点</Tag>
        </div>
      </header>

      <section className="analysis-summary" aria-label="筛选摘要">
        <div><span>历史事件</span><strong>{String(data.length).padStart(2, '0')}</strong><small>条记录</small></div>
        <div><span>来源条目</span><strong>{String(totalSources).padStart(2, '0')}</strong><small>条参考资料</small></div>
        <div><span>事件时间窗</span><strong>{data.length ? `${data[0].timestamp.slice(0, 4)}–${currentMonth}` : '—'}</strong><small>按发生日期筛选</small></div>
        <div><span>涉及战区</span><strong>{String(theatres).padStart(2, '0')}</strong><small>个主要战区</small></div>
      </section>

      <section className="analysis-chart-grid">
        <ChartPanel index="01" title="全球战事分类" subtitle="战区 → 事件类别 → 历史节点；点击扇区逐层展开" option={treeOption} label="二战事件环形层级树" onPointClick={selectEventFromChart} empty={!data.length} />
        <ChartPanel index="02" title="战区年代热力" subtitle="横轴为年份，纵轴为战区，色块表示关键节点数量" option={heatmapOption} label="战区与年份多轨热力图" onPointClick={selectHeatmapCell} empty={!data.length} />
        <ChartPanel
          index="03"
          title="参战方关系网络"
          subtitle={focusedNodeId ? '已聚焦节点邻接关系；再次点击可取消聚焦' : '点击参战方、战区或资料机构聚焦邻接关系'}
          option={networkOption}
          label="二战多层主体关联网络"
          onPointClick={selectNetworkNode}
          empty={!data.length}
          control={<Select
            className="network-relation-filter"
            aria-label="关系类型筛选"
            size="small"
            value={relationFilter}
            options={[
              { value: 'all', label: '全部关系' },
              { value: 'actors', label: '参战方关系' },
              { value: 'theatres', label: '战区关系' },
              { value: 'sources', label: '资料关系' }
            ]}
            onChange={value => { setRelationFilter(value); setFocusedNodeId(''); }}
          />}
        />
        <ChartPanel index="04" title="已知节点时间分布" subtitle={`仅统计 ${currentMonth} 及以前的节点` } option={timelineOption} label="情报截面内事件时间分布" onPointClick={selectEventFromChart} empty={!data.length} />
        <section className="analysis-note-panel">
          <FileTextOutlined />
          <div>
            <span className="analysis-eyebrow">前瞻研判 · 推断</span>
            <h2>{outlookRegion?.count ? `关注${regionMeta.labels.get(outlookRegion.regionId)}后续态势` : '当前截面缺少可用信号'}</h2>
            <p>根据发生于 {currentMonth} 及以前的史料节点，{outlookRegion?.count ? `${regionMeta.labels.get(outlookRegion.regionId)}在近 12 个月出现 ${outlookRegion.count} 个记录，可作为后续观察方向。` : '当前截面前 12 个月没有已收录节点，暂不形成方向判断。'} 这是基于后整理史料密度的演示性推断，不代表当时的真实情报或确定预测。</p>
            <small>观察窗口 {outlookStart}—{outlookEnd} · 仅使用发生日期不晚于 {currentMonth} 的记录</small>
          </div>
        </section>
      </section>
    </main>
  );
}
