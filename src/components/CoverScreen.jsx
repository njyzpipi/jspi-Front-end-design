import { useEffect } from 'react';
import {
  ArrowRightOutlined,
  BarChartOutlined,
  ClockCircleOutlined,
  GlobalOutlined,
  HistoryOutlined
} from '@ant-design/icons';

const entries = [
  {
    view: 'situation',
    icon: <GlobalOutlined />,
    index: '01',
    title: '全球态势',
    description: '进入三维地球与历史事件工作台',
    primary: true,
    accent: 'cyan'
  },
  {
    view: 'analysis',
    icon: <BarChartOutlined />,
    index: '02',
    title: '图表分析',
    description: '查看层级、热力、网络与时间分布',
    accent: 'gold'
  },
  {
    view: 'situation',
    month: '1937-09',
    icon: <HistoryOutlined />,
    index: '03',
    title: '历史起点',
    description: '从最早历史截面开始逐年回溯态势',
    accent: 'amber'
  },
  {
    view: 'situation',
    current: true,
    icon: <ClockCircleOutlined />,
    index: '04',
    title: '当前截面',
    description: '继续查看最近一次历史情报截面',
    accent: 'blue'
  }
];

export default function CoverScreen({ currentMonth, startMonth, eventCount, regionCount, onEnter }) {
  useEffect(() => {
    const handleKeyDown = event => {
      if (event.key === 'Escape') onEnter('situation');
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onEnter]);

  return (
    <section className="orbit-cover" aria-label="ORBIT 系统封面" role="dialog" aria-modal="true">
      <div className="cover-world" aria-hidden="true">
        <div className="cover-world-side cover-world-terrain" />
        <div className="cover-world-side cover-world-archive" />
        <div className="cover-world-grid" />
        <div className="cover-world-seam" />
        <div className="cover-world-scan" />
      </div>

      <header className="cover-topline">
        <div className="cover-signature">
          <span className="cover-signal" />
          <b>ORBIT / GLOBAL SITUATION INTELLIGENCE</b>
          <small>HISTORICAL GEOSPATIAL ARCHIVE</small>
        </div>
        <button type="button" className="cover-skip" aria-label="跳过封面" onClick={() => onEnter('situation')}>
          <span className="cover-skip-text">跳过封面</span> <ArrowRightOutlined />
        </button>
      </header>

      <div className="cover-stage">
        <div className="cover-copy">
          <div className="cover-kicker"><i /> ORBIT INTELLIGENCE · 全球态势感知</div>
          <h1>
            <span>ORBIT</span>
            <b>历史图谱</b>
          </h1>
          <p>全球态势 · 昼夜双境 · 沉浸式情报可视化</p>
          <div className="cover-summary">
            <span><b>{eventCount}</b> 个历史节点</span>
            <span><b>{regionCount}</b> 个主要战区</span>
            <span><b>{startMonth.slice(0, 4)}—{currentMonth.slice(0, 4)}</b> 年月度截面</span>
          </div>
        </div>

        <div className="cover-orbit-visual" aria-hidden="true">
          <div className="cover-orbit-ring ring-one" />
          <div className="cover-orbit-ring ring-two" />
          <div className="cover-orbit-ring ring-three" />
          <div className="cover-orbit-core">
            <span>ARCHIVE CUT</span>
            <strong>{currentMonth.replace('-', '.')}</strong>
            <small>{regionCount} THEATRES · {eventCount} NODES</small>
          </div>
          <i className="cover-orbit-node node-one" />
          <i className="cover-orbit-node node-two" />
          <i className="cover-orbit-node node-three" />
          <i className="cover-orbit-node node-four" />
        </div>
      </div>

      <nav className="cover-entries" aria-label="系统入口">
        {entries.map(entry => (
          <button
            type="button"
            key={entry.title}
            className={`cover-entry accent-${entry.accent}${entry.primary ? ' is-primary' : ''}`}
            onClick={() => onEnter(entry.view, entry.current ? currentMonth : entry.month === '1937-09' ? startMonth : entry.month)}
          >
            <span className="cover-entry-index">{entry.index}</span>
            {entry.primary && <span className="cover-entry-priority">主入口</span>}
            <span className="cover-entry-icon">{entry.icon}</span>
            <span className="cover-entry-copy">
              <b>{entry.title}</b>
              <small>{entry.description}</small>
            </span>
            <ArrowRightOutlined className="cover-entry-arrow" />
          </button>
        ))}
      </nav>

      <footer className="cover-footer">
        <span><i /> 地形世界 · 写实地理</span>
        <span>史书世界 · 历史脉络 <i className="archive-dot" /></span>
        <small>拖动探索 · 点击下钻 · ESC 快速进入</small>
      </footer>
    </section>
  );
}
