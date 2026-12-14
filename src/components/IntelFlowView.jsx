import { useEffect, useMemo, useRef, useState } from 'react';
import { sourceTypeMeta, formatIntelTime } from '../data/intel/meta.js';
import { reportsWithinCutoff } from '../data/intel/aggregate.js';

// 3D 流向视图：Cesium 画布始终在地球背景层，这里只叠加透明的 HUD。
// 打开时把当前卷宗的来源站与战场交给地图脚本，关闭时清理临时实体。
export default function IntelFlowView({ caseData, onReset }) {
  const retryRef = useRef(0);
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [caseInfoOpen, setCaseInfoOpen] = useState(false);

  const reports = useMemo(() => reportsWithinCutoff(caseData), [caseData]);
  const sourceCount = caseData.sources?.length ?? 0;
  const topScenario = useMemo(() =>
    [...(caseData.scenarios ?? [])].sort((left, right) => right.probability - left.probability)[0],
  [caseData]);
  const lastContact = useMemo(() => (caseData.sources ?? [])
    .map(source => source.lastContact)
    .filter(Boolean)
    .sort((left, right) => Date.parse(right) - Date.parse(left))[0], [caseData]);
  const typeCounts = useMemo(() => {
    const counts = new Map();
    for (const source of caseData.sources ?? []) {
      counts.set(source.type, (counts.get(source.type) ?? 0) + 1);
    }
    return [...counts.entries()].sort((left, right) => right[1] - left[1]);
  }, [caseData]);

  useEffect(() => {
    let cancelled = false;
    const apply = () => {
      const api = window.ORBIT_MAP_API;
      if (!api?.showIntelFlows) return false;
      api.clearIntelCase?.();
      return api.showIntelFlows(caseData);
    };
    if (!apply()) {
      retryRef.current = window.setInterval(() => {
        if (cancelled) return;
        if (apply()) {
          window.clearInterval(retryRef.current);
          retryRef.current = 0;
        }
      }, 250);
    }
    return () => {
      cancelled = true;
      if (retryRef.current) window.clearInterval(retryRef.current);
      retryRef.current = 0;
    };
  }, [caseData]);

  useEffect(() => () => window.ORBIT_MAP_API?.clearIntelFlows?.(), []);

  useEffect(() => {
    setSourcesOpen(false);
    setCaseInfoOpen(false);
  }, [caseData.id]);

  function resetCamera() {
    window.ORBIT_MAP_API?.showIntelFlows?.(caseData);
    onReset?.();
  }

  return <div className="intel-flow-stage" aria-label="三维情报流向视图">
    <button type="button" className="intel-flow-case-toggle" aria-expanded={caseInfoOpen}
      onClick={() => setCaseInfoOpen(open => !open)}>
      <span>{caseInfoOpen ? '收起卷宗信息' : caseData.title.split('：')[0]}</span>
      <b>{caseData.assessment?.probability ?? '—'}%</b>
      <small>{caseInfoOpen ? '−' : '＋'}</small>
    </button>

    {caseInfoOpen && <aside className="intel-flow-case-card">
      <span className="intel-flow-kicker">MULTI-SOURCE CONVERGENCE / 多源汇聚</span>
      <h2>{caseData.title}</h2>
      <p className="intel-flow-headline">{caseData.assessment?.headline}</p>
      <div className="intel-flow-stats">
        <span><b>{sourceCount}</b><small>情报来源</small></span>
        <span><b>{reports.length}</b><small>截止前报告</small></span>
        <span><b>{caseData.assessment?.probability ?? '—'}%</b><small>判断概率</small></span>
      </div>
      <div className="intel-flow-meta">
        <span>{caseData.dateLabel} · {caseData.office}</span>
        <span>{topScenario ? '主情景：' + topScenario.label : ''}</span>
      </div>
      <button type="button" className="intel-flow-reset" onClick={resetCamera}>
        重置视角
      </button>
    </aside>}

    <button type="button" className="intel-flow-source-toggle" aria-expanded={sourcesOpen}
      onClick={() => setSourcesOpen(open => !open)}>
      {sourcesOpen ? '收起来源' : '查看来源'} · {sourceCount}
    </button>

    {sourcesOpen && <aside className="intel-flow-sources">
      <header>
        <span className="intel-flow-kicker">SOURCES / 来源节点</span>
        <b>{sourceCount} 条弧线</b>
      </header>
      <ul>
        {(caseData.sources ?? []).map(source => {
          const meta = sourceTypeMeta[source.type] ?? {};
          return <li key={source.id}>
            <i style={{ '--source-color': meta.color ?? '#8fc7df' }} />
            <div>
              <b>{source.name}</b>
              <small>{meta.label ?? source.type} · {source.reliability}{source.credibility} · {source.status === 'active' ? '在线' : source.status === 'delayed' ? '延迟' : '失联'}</small>
              {source.note && <p>{source.note}</p>}
            </div>
          </li>;
        })}
      </ul>
      <footer>
        <span>最新联络 {formatIntelTime(lastContact)}</span>
      </footer>
    </aside>}

    <div className="intel-flow-legend">
      {typeCounts.map(([type, count]) => {
        const meta = sourceTypeMeta[type] ?? {};
        return <span key={type}>
          <i style={{ background: meta.color ?? '#8fc7df' }} />
          {meta.label ?? type} <b>{count}</b>
        </span>;
      })}
    </div>

    <div className="intel-flow-hint">
      <span>拖动旋转地球 · 滚轮缩放 · 来源沿约 10 km 高空弧线汇入目标 · 光点表示情报抵达</span>
    </div>
  </div>;
}
