import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, Checkbox, Segmented, Select, Tag, Tooltip } from 'antd';
import {
  AimOutlined, CheckCircleOutlined, ClockCircleOutlined, CloseOutlined,
  LockOutlined, UnlockOutlined, WarningOutlined
} from '@ant-design/icons';
import { useSearchParams } from 'react-router-dom';
import EChart from './EChart.jsx';
import IntelNetworkGraph from './IntelNetworkGraph.jsx';
import IntelWordCloud from './IntelWordCloud.jsx';
import FacilityMiniMap from './FacilityMiniMap.jsx';
import {
  buildNetwork, buildSankey, formatLag, lateReports, reportIsLate,
  reportMatches, reportsWithinCutoff, scenarioImpactLabel, scenarioImpactScore,
  wordSourceMatrix, wordStats
} from '../data/intel/aggregate.js';
import { termVariants } from '../data/intel/topics.js';
import {
  coverageTypes, facilityKindMeta, formatDate, formatIntelTime,
  indicatorStatusMeta, sourceStatusMeta, sourceTypeMeta, stanceMeta, wordToneMeta
} from '../data/intel/meta.js';
import { useOrbitStore } from '../store/orbitStore.js';

const sections = [
  { id: 'bluf', label: '判断' },
  { id: 'indicators', label: '迹象' },
  { id: 'network', label: '来源' },
  { id: 'reports', label: '原文' },
  { id: 'facilities', label: '设施' },
  { id: 'gaps', label: '缺口' },
  { id: 'estimates', label: '情景' },
  { id: 'decisions', label: '决策' },
  { id: 'coverage', label: '覆盖' }
];

const facilityGlyphs = {
  airfield: '✈', port: '⚓', rail: '⇄', hq: '◆', radar: '◉',
  factory: '▣', fuel: '⛽', coast: '▲', city: '●'
};

const stanceOptions = [
  { label: '全部立场', value: 'all' },
  { label: '支持', value: 'supports' },
  { label: '矛盾', value: 'contradicts' },
  { label: '背景', value: 'neutral' }
];

const verifyOptions = [
  { label: '全部印证', value: 'all' },
  { label: '已印证', value: 'verified' },
  { label: '未印证', value: 'unverified' }
];

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function HighlightedText({ text, word }) {
  if (!word) return text;
  const variants = termVariants(word).filter(Boolean).sort((left, right) => right.length - left.length);
  if (!variants.length) return text;
  const pattern = new RegExp('(' + variants.map(escapeRegExp).join('|') + ')', 'gi');
  const matches = new Set(variants.map(variant => variant.toLowerCase()));
  return <>{String(text).split(pattern).map((part, index) => matches.has(part.toLowerCase())
    ? <mark className="intel-mark" key={index}>{part}</mark>
    : <span key={index}>{part}</span>)}</>;
}

function SectionHead({ index, title, note, children }) {
  return <header className="intel-section-head">
    <span className="intel-section-index">{index}</span>
    <div><h3>{title}</h3>{note && <p>{note}</p>}</div>
    {children && <div className="intel-section-tools">{children}</div>}
  </header>;
}

function ScoreBar({ value, tone = 'cyan', compact = false }) {
  return <span className={'intel-score ' + tone + (compact ? ' compact' : '')} title={value + ' / 5'}>
    <i><em style={{ width: (Math.max(0, Math.min(5, value)) / 5) * 100 + '%' }} /></i>
    <b>{value}</b>
  </span>;
}

export default function IntelWorkbench({ caseData, onClose }) {
  const [params, setParams] = useSearchParams();
  const storedGraphMode = useOrbitStore(state => state.graphMode);
  const setStoredGraphMode = useOrbitStore(state => state.setGraphMode);
  const [activeReport, setActiveReport] = useState('');
  const [activeSection, setActiveSection] = useState('bluf');
  const [activeFacilityId, setActiveFacilityId] = useState('');
  const [progress, setProgress] = useState(0);
  const [compact, setCompact] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 860px)').matches);
  const scrollerRef = useRef(null);
  const sectionRefs = useRef({});
  const deepLinked = useRef(false);

  const mode = params.get('wm') === 'review' ? 'review' : 'wartime';
  const activeSource = params.get('wsrc') ?? '';
  const activeWord = params.get('wword') ?? '';
  const stance = params.get('wstance') ?? 'all';
  const verification = params.get('wverify') ?? 'all';
  const lateOnly = params.get('wlate') === '1';
  const urlGraphMode = params.get('wgraph');
  const graphMode = urlGraphMode === 'sankey' || urlGraphMode === 'network' ? urlGraphMode : storedGraphMode;

  function updateParams(patch) {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === undefined || value === '' || value === false) next.delete(key);
      else next.set(key, String(value));
    }
    setParams(next, { replace: true });
  }

  useEffect(() => {
    const query = window.matchMedia('(max-width: 860px)');
    const onChange = event => setCompact(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const sourcesById = useMemo(() => new Map(caseData.sources.map(source => [source.id, source])), [caseData]);
  const baseReports = useMemo(() => reportsWithinCutoff(caseData), [caseData]);
  const late = useMemo(() => lateReports(caseData), [caseData]);
  // 复盘模式把截止后收到的报告也纳入词频、网络和流向图；信念曲线仍记录战时判断。
  const analysisReports = useMemo(() => mode === 'review' ? caseData.reports : baseReports, [caseData, baseReports, mode]);
  const reports = useMemo(() => analysisReports.filter(report => reportMatches(report, {
    sourceId: activeSource, word: activeWord, stance, verification, lateOnly, caseData
  })), [analysisReports, activeSource, activeWord, stance, verification, lateOnly, caseData]);
  const words = useMemo(() => wordStats(analysisReports), [analysisReports]);
  const network = useMemo(() => buildNetwork(caseData, analysisReports), [caseData, analysisReports]);
  const sankey = useMemo(() => buildSankey(caseData, analysisReports), [caseData, analysisReports]);
  const matrix = useMemo(() => wordSourceMatrix(words.slice(0, 8), analysisReports, caseData.sources), [words, analysisReports, caseData.sources]);
  const activeSourceName = activeSource ? sourcesById.get(activeSource)?.name ?? activeSource : '';
  const maxWordCount = Math.max(1, ...words.map(word => word.count));
  const recommended = caseData.decisions.find(decision => decision.recommended);
  const navSections = mode === 'review' ? [...sections, { id: 'review', label: '复盘' }] : sections;
  const activeSectionLabel = navSections.find(section => section.id === activeSection)?.label ?? '判断';

  useEffect(() => {
    const root = scrollerRef.current?.closest('.ant-drawer-body') ?? null;
    const target = root ?? window;
    const onScroll = () => {
      const element = root ?? document.documentElement;
      const max = element.scrollHeight - element.clientHeight;
      setProgress(max > 0 ? Math.max(0, Math.min(100, (element.scrollTop / max) * 100)) : 0);
    };
    onScroll();
    target.addEventListener('scroll', onScroll, { passive: true });
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting)
        .sort((left, right) => left.boundingClientRect.top - right.boundingClientRect.top);
      if (visible[0]) setActiveSection(visible[0].target.id);
    }, { root, rootMargin: '-92px 0px -62% 0px', threshold: [0, 0.01] });
    for (const node of Object.values(sectionRefs.current)) if (node) observer.observe(node);
    return () => {
      target.removeEventListener('scroll', onScroll);
      observer.disconnect();
    };
  }, [mode]);

  useEffect(() => {
    if (deepLinked.current) return;
    const target = params.get('wsec');
    if (!target) return;
    const timer = window.setTimeout(() => {
      const node = sectionRefs.current[target];
      if (!node) return;
      deepLinked.current = true;
      node.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 260);
    return () => window.clearTimeout(timer);
  }, [params]);

  useEffect(() => {
    if (!activeReport) return;
    const node = document.getElementById('intel-report-' + activeReport);
    node?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [activeReport]);

  function scrollTo(id) {
    sectionRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveSection(id);
    updateParams({ wsec: id });
  }

  function toggleSource(sourceId) {
    updateParams({ wsrc: activeSource === sourceId ? '' : sourceId, wword: '' });
    setActiveReport('');
  }

  function toggleWord(word) {
    updateParams({ wword: activeWord === word ? '' : word, wsrc: '' });
    setActiveReport('');
  }

  function clearFilters() {
    updateParams({ wsrc: '', wword: '', wstance: null, wverify: null, wlate: null });
  }

  function handleGraphNode(data) {
    if (data.sourceId) toggleSource(data.sourceId);
    else if (data.decisionId) scrollTo('decisions');
    else if (data.reportId) {
      setActiveReport(data.reportId);
      updateParams({ wsrc: '', wword: '' });
      scrollTo('reports');
    }
  }

  function locateFacility(facility) {
    setActiveFacilityId(facility.id);
    window.ORBIT_MAP_API?.flyTo?.(facility.coords[0], facility.coords[1], 420000);
  }

  const sankeyOption = useMemo(() => ({
    animation: false,
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item', backgroundColor: 'rgba(7,18,28,.94)', borderColor: 'rgba(111,208,236,.35)',
      textStyle: { color: '#dceef9', fontSize: 11 }
    },
    series: [{
      type: 'sankey', left: 12, right: compact ? 112 : 172, top: 12, bottom: 12,
      nodeWidth: 12, nodeGap: 9, layoutIterations: 0,
      data: sankey.nodes,
      links: sankey.links,
      label: {
        color: '#cfe4f2', fontSize: compact ? 9 : 10,
        formatter: params => compact && params.name.length > 8 ? params.name.slice(0, 8) + '…' : params.name
      },
      lineStyle: { color: 'gradient', opacity: 0.34, curveness: 0.5 },
      emphasis: { focus: 'adjacency' }
    }]
  }), [sankey, compact]);

  const matrixOption = useMemo(() => {
    if (!matrix.rows.length) return null;
    const max = Math.max(1, ...matrix.rows.flatMap(row => row.counts));
    return {
      animation: false,
      grid: { left: compact ? 74 : 96, right: 12, top: 12, bottom: compact ? 62 : 54 },
      tooltip: {
        backgroundColor: 'rgba(7,18,28,.94)', borderColor: 'rgba(111,208,236,.35)',
        textStyle: { color: '#dceef9', fontSize: 11 },
        formatter: params => {
          const [x, y, value] = params.value;
          return `<b>${matrix.rows[y]?.word ?? ''}</b><br/>${matrix.columns[x]?.name ?? ''} · ${value} 份报告`;
        }
      },
      xAxis: {
        type: 'category', data: matrix.columns.map(column => column.name),
        axisLabel: { color: '#9db6c7', fontSize: 9, interval: 0, rotate: compact ? 32 : 24, formatter: value => value.length > 8 ? value.slice(0, 8) + '…' : value },
        axisLine: { lineStyle: { color: 'rgba(111,157,189,.25)' } }
      },
      yAxis: {
        type: 'category', data: matrix.rows.map(row => row.word),
        axisLabel: { color: '#cfe4f2', fontSize: 10 },
        axisLine: { lineStyle: { color: 'rgba(111,157,189,.25)' } }
      },
      visualMap: { show: false, min: 0, max, inRange: { color: ['rgba(111,208,236,.05)', '#2f7f9c', '#7fdcf5'] } },
      series: [{
        type: 'heatmap',
        data: matrix.rows.flatMap((row, y) => row.counts.map((count, x) => [x, y, count])),
        label: { show: true, color: '#06131d', fontSize: 10, formatter: params => params.value[2] || '' },
        itemStyle: { borderColor: 'rgba(7,18,28,.6)', borderWidth: 1 },
        emphasis: { itemStyle: { borderColor: '#f2f8ff', borderWidth: 1 } }
      }]
    };
  }, [matrix, compact]);

  const scenarioOption = useMemo(() => ({
    animation: false,
    grid: { left: compact ? 34 : 46, right: compact ? 12 : 20, top: 38, bottom: 34 },
    tooltip: {
      backgroundColor: 'rgba(7,18,28,.94)', borderColor: 'rgba(111,208,236,.35)',
      textStyle: { color: '#dceef9', fontSize: 11 },
      formatter: params => {
        const scenario = caseData.scenarios[params.dataIndex];
        return '<b>' + scenario.label + '</b><br/>可能性 ' + scenario.probability + '% · ' +
          scenarioImpactLabel(scenario.impact) + '<br/>证据支撑 ' + scenario.evidence + '/100';
      }
    },
    xAxis: {
      type: 'value', min: 0, max: 100, name: '可能性 %',
      nameTextStyle: { color: '#8ba7ba', fontSize: 10 },
      axisLabel: { color: '#8ba7ba', fontSize: 10 }, splitLine: { lineStyle: { color: 'rgba(111,157,189,.12)' } }
    },
    yAxis: {
      type: 'value', min: 0, max: 3.4, interval: 1,
      axisLabel: { color: '#8ba7ba', fontSize: 10, formatter: value => ['', '低', '中', '高'][value] ?? '' },
      splitLine: { lineStyle: { color: 'rgba(111,157,189,.12)' } }
    },
    series: [{
      type: 'scatter',
      data: caseData.scenarios.map((scenario, index) => ({
        value: [scenario.probability, scenarioImpactScore(scenario.impact), scenario.evidence],
        name: scenario.label,
        itemStyle: { color: scenario.tone === 'risk' ? '#e0765f' : scenario.tone === 'opportunity' ? '#7fce9a' : '#6fd0ec', opacity: 0.88 },
        label: { position: index === 1 ? 'bottom' : 'top' }
      })),
      symbolSize: value => 16 + value[2] / 6,
      labelLayout: { hideOverlap: true },
      label: {
        show: true, color: '#dceef9', fontSize: compact ? 8.5 : 9,
        width: compact ? 86 : 120, overflow: 'truncate',
        formatter: params => params.data.name
      },
      emphasis: { scale: 1.12, itemStyle: { borderColor: '#f2f8ff', borderWidth: 1 } }
    }]
  }), [caseData, compact]);

  const beliefOption = useMemo(() => ({
    animation: false,
    grid: { left: 34, right: 12, top: 26, bottom: 24 },
    tooltip: {
      trigger: 'axis', backgroundColor: 'rgba(7,18,28,.94)', borderColor: 'rgba(111,208,236,.35)',
      textStyle: { color: '#dceef9', fontSize: 11 }
    },
    legend: { show: true, right: 0, top: 0, textStyle: { color: '#8ba7ba', fontSize: 9 }, itemWidth: 12, itemHeight: 6 },
    xAxis: {
      type: 'category', data: caseData.belief.map(item => item.date.slice(5)),
      axisLabel: { color: '#8ba7ba', fontSize: 9 }, axisLine: { lineStyle: { color: 'rgba(111,157,189,.25)' } }
    },
    yAxis: {
      type: 'value', min: 0, max: 100,
      axisLabel: { color: '#8ba7ba', fontSize: 9, formatter: '{value}%' },
      splitLine: { lineStyle: { color: 'rgba(111,157,189,.12)' } }
    },
    series: [
      {
        name: '此前判断', type: 'line', smooth: true, symbol: 'circle', symbolSize: 5,
        data: caseData.belief.map(item => item.prior),
        lineStyle: { color: '#5b7f96', type: 'dashed' }, itemStyle: { color: '#5b7f96' }
      },
      {
        name: '修正后', type: 'line', smooth: true, symbol: 'circle', symbolSize: 6,
        data: caseData.belief.map(item => item.posterior),
        lineStyle: { color: '#6fd0ec', width: 2 }, itemStyle: { color: '#6fd0ec' },
        areaStyle: { color: 'rgba(111,208,236,.12)' }
      }
    ]
  }), [caseData]);

  const reviewTone = /失败|低估|错误|未能/.test(caseData.hindsight.verdict) ? 'danger' : 'success';
  const activeFilterCount = [activeSource, activeWord, stance !== 'all' ? stance : '', verification !== 'all' ? verification : '', lateOnly ? 'late' : ''].filter(Boolean).length;

  return <article className="orbit-intel-workbench" ref={scrollerRef}>
    <header className="orbit-intel-head">
      <div className="intel-classification"><LockOutlined /> {caseData.classification} <span>情景重建</span></div>
      <Button className="orbit-intel-close" type="text" aria-label="关闭情报工作台" icon={<CloseOutlined />} onClick={onClose} />
      <div className="intel-title-block">
        <span className="intel-kicker">联合情报委员会 · 案件卷宗</span>
        <h1>{caseData.title}</h1>
        <p>{caseData.subtitle}</p>
      </div>
      <div className="intel-head-meta">
        <span><ClockCircleOutlined /> 知识截止 {formatIntelTime(caseData.cutoff)}</span>
        <span>{caseData.office}</span>
        <span>呈报：{caseData.recipient}</span>
      </div>
    </header>

    <div className="intel-sticky-shell">
      <div className="intel-sticky-head">
        <div className="intel-sticky-title">
          <b>{caseData.title}</b>
          <span>截止 {formatIntelTime(caseData.cutoff)}</span>
        </div>
        <div className="intel-sticky-meta">
          <span>{activeSectionLabel}</span>
          <span>{reports.length} / {analysisReports.length} 份报告</span>
        </div>
        <Segmented size="small" value={mode} onChange={value => updateParams({
          wm: value === 'review' ? 'review' : null,
          ...(value === 'review' ? {} : { wlate: null })
        })} options={[
          { label: <span><LockOutlined /> 战时视角</span>, value: 'wartime' },
          { label: <span><UnlockOutlined /> 战后复盘</span>, value: 'review' }
        ]} />
      </div>
      <nav className="intel-nav" aria-label="卷宗章节">
        {navSections.map((section, index) => <button type="button" key={section.id}
          className={activeSection === section.id ? 'active' : ''}
          aria-current={activeSection === section.id ? 'location' : undefined}
          onClick={() => scrollTo(section.id)}>
          <em>{String(index + 1).padStart(2, '0')}</em>{section.label}
        </button>)}
      </nav>
      <div className="intel-progress" aria-hidden="true"><i style={{ width: progress + '%' }} /></div>
    </div>

    <div className="orbit-intel-body">
      <section className="intel-section" id="bluf" ref={node => { sectionRefs.current.bluf = node; }}>
        <div className="intel-bluf">
          <div className="intel-dial" style={{ '--value': caseData.assessment.probability }}>
            <div><strong>{caseData.assessment.probability}%</strong><small>可能性</small></div>
          </div>
          <div className="intel-bluf-copy">
            <span className="intel-kicker">BLUF · 态势判断</span>
            <h2>{caseData.assessment.headline}</h2>
            <p>{caseData.assessment.judgment}</p>
            <div className="intel-meta-row">
              <Tooltip title="Admiralty 评级：来源可靠性 A–F，信息可信度 1–6；B2 表示通常可靠的来源、可能属实">
                <Tag className="intel-grade">Admiralty {caseData.assessment.grade}</Tag>
              </Tooltip>
              <Tag>{caseData.assessment.confidence}</Tag>
              <span>最后更新 {caseData.assessment.updated}</span>
              <span>{caseData.assessment.sourceCount} 个来源 · {analysisReports.length} 份报告</span>
            </div>
            <div className="intel-dissent"><WarningOutlined /><b>分析分歧</b><span>{caseData.assessment.dissent}</span></div>
          </div>
        </div>
        <div className="intel-belief">
          <div className="intel-belief-copy">
            <b>判断如何变化</b>
            <p>每一条新报告都会修正可能性。虚线是收到报告前的判断，实线是修正后的判断。</p>
            <ul>{caseData.belief.map(item => <li key={item.date + item.label}>
              <span>{item.date.slice(5)}</span><b>{item.label}</b><small>{item.prior}% → {item.posterior}%</small><p>{item.reason}</p>
            </li>)}</ul>
          </div>
          <div className="intel-chart-card intel-belief-chart"><EChart label="判断变化" option={beliefOption} /></div>
        </div>
      </section>

      <section className="intel-section" id="indicators" ref={node => { sectionRefs.current.indicators = node; }}>
        <SectionHead index="02" title="迹象板" note="每一条迹象都带地点、观察时间、来源类型与 Admiralty 评级；矛盾项并列展示。" />
        <div className="intel-timeline" aria-label="报告接收时间轴">
          {analysisReports.slice().sort((left, right) => left.received.localeCompare(right.received)).map(report => <button type="button"
            key={report.id} className={(activeReport === report.id ? 'active' : '') + (reportIsLate(caseData, report) ? ' late' : '')}
            onClick={() => { setActiveReport(report.id); scrollTo('reports'); }}>
            <i style={{ background: sourceTypeMeta[sourcesById.get(report.sourceId)?.type]?.color ?? '#8fc7df' }} />
            <span>{formatIntelTime(report.received).slice(5, 16)}</span>
            <b>{report.label}</b>
            <small>{sourcesById.get(report.sourceId)?.name}{reportIsLate(caseData, report) ? ' · 截止后' : ''}</small>
          </button>)}
        </div>
        <div className="intel-indicator-grid">
          {caseData.indicators.map(indicator => {
            const status = indicatorStatusMeta[indicator.status] ?? indicatorStatusMeta.new;
            const type = sourceTypeMeta[indicator.sourceType] ?? sourceTypeMeta.OSINT;
            return <article className={'intel-indicator ' + status.tone} key={indicator.id}>
              <div className="intel-indicator-top">
                <span className="intel-category">{indicator.category}</span>
                <span className={'intel-status ' + status.tone}><i />{status.label}</span>
              </div>
              <h4>{indicator.label}</h4>
              <p>{indicator.note}</p>
              <footer>
                <span>{indicator.place} · {formatDate(indicator.date)}</span>
                <span style={{ color: type.color }}>{type.label} · {indicator.grade}</span>
              </footer>
            </article>;
          })}
        </div>
      </section>

      <section className="intel-section" id="network" ref={node => { sectionRefs.current.network = node; }}>
        <SectionHead index="03" title="来源网络" note={graphMode === 'network'
          ? '来源 → 报告 → 综合研判 → 决策建议。实线表示支持，红色虚线表示矛盾。点击节点可筛选报告。'
          : '来源类型 → 综合研判 → 决策建议。带宽表示报告数量与决策的情报支撑度。'}>
          <Segmented size="small" value={graphMode} onChange={value => {
            setStoredGraphMode(value);
            updateParams({ wgraph: value === 'sankey' ? 'sankey' : null });
          }} options={[
            { label: '网络图', value: 'network' }, { label: '流向图', value: 'sankey' }
          ]} />
        </SectionHead>
        <div className="intel-network-layout">
          <div className="intel-chart-card intel-network-chart">
            {graphMode === 'network'
              ? <IntelNetworkGraph caseData={caseData} network={network} onNodeClick={handleGraphNode} />
              : <EChart label="情报流向" option={sankeyOption} />}
          </div>
          <aside className="intel-source-list">
            <b>来源状态</b>
            {caseData.sources.map(source => {
              const type = sourceTypeMeta[source.type] ?? sourceTypeMeta.OSINT;
              const status = sourceStatusMeta[source.status] ?? sourceStatusMeta.active;
              return <button type="button" key={source.id} className={activeSource === source.id ? 'active' : ''}
                onClick={() => toggleSource(source.id)}>
                <i style={{ background: type.color }} />
                <div><b>{source.name}</b><small>{type.label} · {source.reliability}{source.credibility} · <em className={status.tone}>{status.label}</em></small></div>
                <span>{source.lastContact.slice(5, 16)}</span>
              </button>;
            })}
            <p className="intel-source-note">来源评级只说明过去的表现，不代表本条报告一定准确。来源保护要求部分代号与地点不予显示。</p>
          </aside>
        </div>
        {(activeSource || activeWord) && <div className="intel-filter-row">
          <span>{activeSource ? '正在查看来源：' : '正在按关键词筛选：'}<b>{activeSource ? activeSourceName : activeWord}</b></span>
          <Button size="small" type="link" onClick={clearFilters}>清除筛选</Button>
        </div>}
      </section>

      <section className="intel-section" id="reports" ref={node => { sectionRefs.current.reports = node; }}>
        <SectionHead index="04" title="报告原文" note="显示事件发生时间与收到时间。战时视角只列出知识截止前收到的内容；延迟到达的报告在复盘中单独标记。" />
        {mode === 'review' && <div className="intel-mode-note">
          <UnlockOutlined /> 复盘模式已把截止后报告纳入词频、来源网络和流向图；信念曲线仍记录战时判断。
        </div>}
        <div className="intel-filter-bar">
          <div className="intel-filter-controls">
            <Segmented size="small" value={stance} onChange={value => updateParams({ wstance: value === 'all' ? null : value })} options={stanceOptions} />
            <Select size="small" allowClear showSearch optionFilterProp="label" value={activeSource || undefined}
              placeholder="全部来源" style={{ minWidth: 150 }}
              onChange={value => updateParams({ wsrc: value ?? '', wword: '' })}
              options={caseData.sources.map(source => ({ value: source.id, label: source.name }))} />
            <Segmented size="small" value={verification} onChange={value => updateParams({ wverify: value === 'all' ? null : value })} options={verifyOptions} />
            <Tooltip title={mode === 'review' ? '' : '截止后到达的报告只在战后复盘中出现'}>
              <Checkbox disabled={mode !== 'review'} checked={lateOnly}
                onChange={event => updateParams({ wlate: event.target.checked ? '1' : null })}>
                仅看截止后
              </Checkbox>
            </Tooltip>
          </div>
          <div className="intel-filter-summary">
            <span>{reports.length} / {analysisReports.length} 份</span>
            {activeFilterCount > 0 && <Button size="small" type="link" onClick={clearFilters}>清除 {activeFilterCount} 项</Button>}
          </div>
        </div>
        {(activeSource || activeWord || stance !== 'all' || verification !== 'all' || lateOnly) && <div className="intel-filter-chips">
          {activeSource && <Tag closable onClose={() => updateParams({ wsrc: '' })}>来源：{activeSourceName}</Tag>}
          {activeWord && <Tag closable onClose={() => updateParams({ wword: '' })}>关键词：{activeWord}</Tag>}
          {stance !== 'all' && <Tag closable onClose={() => updateParams({ wstance: null })}>立场：{stanceMeta[stance]?.label ?? stance}</Tag>}
          {verification !== 'all' && <Tag closable onClose={() => updateParams({ wverify: null })}>印证：{verification === 'verified' ? '已印证' : '未印证'}</Tag>}
          {lateOnly && <Tag closable onClose={() => updateParams({ wlate: null })}>仅看截止后</Tag>}
        </div>}
        <div className="intel-word-layout">
          <div className="intel-chart-card intel-word-card">
            <IntelWordCloud words={words} activeWord={activeWord} onSelect={toggleWord} />
            <div className="intel-word-legend">
              {Object.entries(wordToneMeta).map(([key, meta]) => <span key={key}><i style={{ background: meta.color }} />{meta.label}</span>)}
            </div>
          </div>
          <div className="intel-word-bars">
            <b>高频词</b>
            {words.slice(0, 8).map(word => <button type="button" key={word.text} className={activeWord === word.text ? 'active' : ''}
              onClick={() => toggleWord(word.text)}>
              <span>{word.text}</span>
              <i><em style={{ width: (word.count / maxWordCount) * 100 + '%', background: (wordToneMeta[word.tone] ?? wordToneMeta.neutral).color }} /></i>
              <b>{word.count}</b>
            </button>)}
            <small>词频按报告正文统计，只显示至少出现在两份报告中的词。点击词语或数字筛选报告。</small>
          </div>
        </div>
        {matrixOption && <div className="intel-chart-card intel-topic-matrix">
          <div className="intel-chart-caption"><b>主题 × 来源</b><span>格值表示包含该主题的报告数，空白表示该来源没有报告提到它。</span></div>
          <EChart label="主题来源分布" option={matrixOption} />
        </div>}
        <div className="intel-report-list">
          {reports.length === 0 && <div className="intel-empty">当前筛选下没有报告。<Button size="small" type="link" onClick={clearFilters}>清除筛选</Button></div>}
          {reports.map(report => {
            const source = sourcesById.get(report.sourceId);
            const type = sourceTypeMeta[source?.type] ?? sourceTypeMeta.OSINT;
            const stanceInfo = stanceMeta[report.stance] ?? stanceMeta.neutral;
            const isLate = reportIsLate(caseData, report);
            return <article key={report.id} id={'intel-report-' + report.id}
              className={'intel-report ' + (activeReport === report.id ? 'active ' : '') + (isLate ? 'late ' : '') + (report.isSynthetic ? 'synthetic' : '')}>
              <header>
                <span className="intel-source-dot" style={{ background: type.color }} />
                <div><b>{source?.name ?? '未知来源'}</b><small>{type.label} · {source?.reliability}{source?.credibility}</small></div>
                <Tag className="intel-report-grade">{report.grade}</Tag>
                <span className="intel-stance" style={{ color: stanceInfo.color }}>{stanceInfo.label}</span>
                {report.isSynthetic && <Tag color="blue">模拟演示</Tag>}
                {isLate && <Tag color="gold">截止后收到</Tag>}
                {!report.verified && <Tag>未交叉印证</Tag>}
              </header>
              <div className="intel-report-time">
                <span>发生 {formatIntelTime(report.eventTime)}</span>
                <span>收到 {formatIntelTime(report.received)}</span>
                <span>时延 {formatLag(report)}</span>
              </div>
              <p><HighlightedText text={report.text} word={activeWord} /></p>
              <footer>{report.keywords?.map(keyword => <button type="button" key={keyword.text}
                className={activeWord === keyword.text ? 'active' : ''} onClick={() => toggleWord(keyword.text)}>
                #{keyword.text}
              </button>)}</footer>
            </article>;
          })}
        </div>
      </section>

      <section className="intel-section" id="facilities" ref={node => { sectionRefs.current.facilities = node; }}>
        <SectionHead index="05" title="设施与地理" note="小地图汇总本卷宗的设施与来源站；点击圆点会定位到主地图。" />
        <FacilityMiniMap facilities={caseData.facilities} sources={caseData.sources}
          activeFacilityId={activeFacilityId} onSelect={facility => setActiveFacilityId(facility.id)} onLocate={locateFacility} />
        <div className="intel-facility-grid">
          {caseData.facilities.map(facility => {
            const kind = facilityKindMeta[facility.kind] ?? facilityKindMeta.city;
            const source = sourcesById.get(facility.sourceId);
            return <article className={'intel-facility' + (activeFacilityId === facility.id ? ' active' : '')} key={facility.id}>
              <span className="intel-facility-glyph" style={{ color: kind.color, borderColor: kind.color + '55' }}>{facilityGlyphs[facility.kind] ?? '●'}</span>
              <div>
                <header><b>{facility.name}</b><Tag>{kind.label}</Tag></header>
                <small>{facility.status} · 最后观察 {formatDate(facility.lastSeen)}</small>
                <p>{facility.note}</p>
                <footer>{source ? '来源：' + source.name : '来源：未注明'}</footer>
              </div>
              <Button size="small" icon={<AimOutlined />} onClick={() => locateFacility(facility)}>定位</Button>
            </article>;
          })}
        </div>
      </section>

      <section className="intel-section" id="gaps" ref={node => { sectionRefs.current.gaps = node; }}>
        <SectionHead index="06" title="情报缺口与收集计划" note="明确写出我们不知道什么、已经向谁发出请求、预计何时回报。" />
        <div className="intel-gap-list">
          {caseData.gaps.map(gap => <article className={'intel-gap ' + gap.priority} key={gap.id}>
            <span className="intel-priority">{gap.priority === 'high' ? '优先' : gap.priority === 'medium' ? '关注' : '常规'}</span>
            <div>
              <h4>{gap.question}</h4>
              <p>{gap.detail}</p>
              <dl>
                <div><dt>收集请求</dt><dd>{gap.request}</dd></div>
                <div><dt>执行单位</dt><dd>{gap.unit} · 预计 {gap.eta}</dd></div>
              </dl>
            </div>
          </article>)}
        </div>
      </section>

      <section className="intel-section" id="estimates" ref={node => { sectionRefs.current.estimates = node; }}>
        <SectionHead index="07" title="可能发生什么" note="情景按可能性与影响排列；气泡大小表示证据支撑度。概率是分析判断，不是精确预测。" />
        <div className="intel-estimate-layout">
          <div className="intel-chart-card intel-scenario-chart"><EChart label="情景矩阵" option={scenarioOption} /></div>
          <div className="intel-scenario-list">
            {caseData.scenarios.map(scenario => <article key={scenario.id} className={'intel-scenario ' + scenario.tone}>
              <header><b>{scenario.label}</b><Tag>{scenarioImpactLabel(scenario.impact)}</Tag><strong>{scenario.probability}%</strong></header>
              <div className="intel-probability"><i style={{ width: scenario.probability + '%' }} /></div>
              <p>{scenario.note}</p>
              <small><b>触发指标：</b>{scenario.trigger}</small>
            </article>)}
          </div>
        </div>
      </section>

      <section className="intel-section" id="decisions" ref={node => { sectionRefs.current.decisions = node; }}>
        <SectionHead index="08" title="决策建议" note="收益、风险与情报支撑度分开评分。推荐项只代表分析建议，最终决定权在指挥链。" />
        {recommended && <div className="intel-recommendation">
          <CheckCircleOutlined />
          <div><small>建议方案</small><b>{recommended.label}</b><p>{recommended.note}</p></div>
          <div className="intel-recommendation-scores">
            <span>收益 <ScoreBar value={recommended.gain} tone="green" compact /></span>
            <span>风险 <ScoreBar value={recommended.risk} tone="red" compact /></span>
            <span>情报支撑 <ScoreBar value={recommended.support} tone="cyan" compact /></span>
          </div>
        </div>}
        <div className="intel-decision-table">
          <div className="intel-decision-row head"><span>方案</span><span>收益</span><span>风险</span><span>情报支撑</span><span>判断</span></div>
          {caseData.decisions.map(decision => <div className={'intel-decision-row' + (decision.recommended ? ' recommended' : '')} key={decision.id}>
            <div><b>{decision.label}</b><p>{decision.description}</p><small>{decision.note}</small></div>
            <ScoreBar value={decision.gain} tone="green" />
            <ScoreBar value={decision.risk} tone="red" />
            <ScoreBar value={decision.support} tone="cyan" />
            <span className="intel-verdict">{decision.recommended ? '推荐' : '备选'}</span>
          </div>)}
        </div>
      </section>

      <section className="intel-section" id="coverage" ref={node => { sectionRefs.current.coverage = node; }}>
        <SectionHead index="09" title="收集覆盖" note="0 表示空白，3 表示持续、多源覆盖。空白区应直接对应上一节的收集请求。" />
        <div className="intel-coverage">
          <div className="intel-coverage-row head"><span>区域</span>{coverageTypes.map(type => <span key={type.key}>{type.label}</span>)}</div>
          {caseData.coverage.map(row => <div className="intel-coverage-row" key={row.region}>
            <span>{row.region}</span>
            {coverageTypes.map(type => {
              const level = row[type.key] ?? 0;
              return <span key={type.key} className="intel-coverage-cell" title={type.label + '覆盖 ' + level + ' / 3'}
                style={{ background: 'rgba(111,208,236,' + (0.04 + level * 0.19) + ')' }}>
                {level || '·'}
              </span>;
            })}
          </div>)}
        </div>
        <div className="intel-coverage-legend"><span>覆盖强度</span>{[0, 1, 2, 3].map(level => <i key={level}
          style={{ background: 'rgba(111,208,236,' + (0.04 + level * 0.19) + ')' }}>{level}</i>)}</div>
      </section>

      {mode === 'review' && <section className="intel-section intel-hindsight" id="review" ref={node => { sectionRefs.current.review = node; }}>
        <SectionHead index="10" title="战后复盘" note="以下内容在事件发生后才可确认，不属于战时判断。" />
        <Tag color={reviewTone === 'danger' ? 'red' : 'green'}>{caseData.hindsight.verdict}</Tag>
        <h3>{caseData.hindsight.outcome}</h3>
        <p>{caseData.hindsight.lesson}</p>
        {late.length > 0 && <div className="intel-late-reports">
          <b>截止后收到的报告 · {late.length} 份</b>
          {late.map(report => <div key={report.id}><span>{formatIntelTime(report.received)}</span><b>{report.label}</b><p>{report.text}</p></div>)}
        </div>}
      </section>}

      <footer className="intel-disclaimer">
        本卷宗是课程情景重建：时间、地点、部队番号与公开史实为骨架，特工代号、报告原文与部分判断为合理虚构，不代表真实档案。
        Admiralty 评级与概率由分析员填写，用于展示情报判断的不确定性。
      </footer>
    </div>
  </article>;
}
