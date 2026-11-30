import { useEffect, useState } from 'react';

export default function TopBar({ onSearch, onFullscreen }) {
  const [utcTime, setUtcTime] = useState('--:--:--');

  useEffect(() => {
    const updateTime = () => setUtcTime(new Date().toISOString().slice(11, 19));
    updateTime();
    const timer = window.setInterval(updateTime, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <header className="topbar">
      <div className="brand-lockup">
        <div className="brand-mark"><span /><span /><span /></div>
        <div>
          <div className="brand-name">ORBIT <span>INTELLIGENCE</span></div>
          <div className="brand-sub">GLOBAL SITUATION AWARENESS</div>
        </div>
      </div>
      <div className="header-center">
        <span className="live-dot" />
        <span>GLOBAL OPERATIONS PICTURE</span>
        <i />
        <span className="classification">SIMULATION / TRAINING DATA</span>
      </div>
      <div className="header-tools">
        <div className="utc-clock"><b>{utcTime}</b><span>UTC</span></div>
        <button className="icon-button" onClick={onSearch} title="搜索事件">⌕</button>
        <button className="icon-button" onClick={onFullscreen} title="全屏">⛶</button>
      </div>
    </header>
  );
}
