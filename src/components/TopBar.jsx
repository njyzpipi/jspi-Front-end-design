import { useEffect, useState } from 'react';
import { Button, Input, Modal, Segmented, Tooltip } from 'antd';
import { AudioMutedOutlined, BarChartOutlined, BookOutlined, DownloadOutlined, FullscreenOutlined, GlobalOutlined, RadarChartOutlined, SearchOutlined, ShareAltOutlined, SoundOutlined } from '@ant-design/icons';
import { useTheme } from '../theme.jsx';

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
      <path d="M12 2.6v2.4M12 19v2.4M2.6 12H5M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M18.6 5.4l-1.7 1.7M7.1 16.9l-1.7 1.7" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true">
      <path d="M20.1 14.6A8.5 8.5 0 0 1 9.4 3.9 8.7 8.7 0 1 0 20.1 14.6z" />
    </svg>
  );
}

function ThemeSwitch({ mode, onToggle }) {
  const isLight = mode === 'light';
  const label = isLight ? '切换到深色模式' : '切换到浅色模式';
  return (
    <Tooltip title={label}>
      <button
        type="button"
        className={'orbit-theme-switch' + (isLight ? ' is-light' : ' is-dark')}
        role="switch"
        aria-checked={isLight}
        aria-label={label}
        onClick={onToggle}
      >
        <span className="orbit-theme-switch-ghost sun" aria-hidden="true"><SunIcon /></span>
        <span className="orbit-theme-switch-ghost moon" aria-hidden="true"><MoonIcon /></span>
        <span className="orbit-theme-switch-knob" aria-hidden="true">
          {isLight ? <SunIcon /> : <MoonIcon />}
        </span>
      </button>
    </Tooltip>
  );
}

function utcClock() {
  const now = new Date();
  return [now.getUTCHours(), now.getUTCMinutes(), now.getUTCSeconds()]
    .map(value => String(value).padStart(2, '0')).join(':');
}

export default function TopBar({ activeView, currentMonth, layerCount = 0, audioPreferences, onAudioChange, onViewChange, onSearch, onFullscreen, onStory, onShare, onExport }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [clock, setClock] = useState(utcClock);
  const [audioSettingsOpen, setAudioSettingsOpen] = useState(false);
  const { mode, toggleTheme } = useTheme();

  useEffect(() => {
    const timer = setInterval(() => setClock(utcClock()), 1000);
    return () => clearInterval(timer);
  }, []);

  function submitSearch() {
    onSearch(query.trim());
    setSearchOpen(false);
  }

  return (
    <header className="topbar command-topbar">
      <div className="brand-lockup">
        <div className="brand-mark"><span /><span /><span /></div>
        <div className="brand-copy">
          <span className="brand-kicker">TACTICAL HISTORICAL INTELLIGENCE</span>
          <div className="brand-name">ORBIT <span>// 历史图谱</span></div>
          <div className="brand-sub">历史冲突情报分析系统</div>
        </div>
      </div>

      <div className="command-strip" aria-label="系统状态">
        <span className="command-chip live"><i className="live-dot" /><b>信号在线</b><small>LIVE</small></span>
        <span className="command-chip"><small>ARCHIVE</small><b>1937—1945</b></span>
        <span className="command-chip frame"><small>FRAME</small><b>{currentMonth}</b></span>
        <span className="command-chip"><small>LAYERS</small><b>{String(layerCount).padStart(2, '0')}</b></span>
        <span className="command-clock"><small>UTC</small><b>{clock}</b></span>
      </div>

      <div className="header-tools">
        <Segmented
          className="view-switcher"
          size="small"
          value={activeView}
          onChange={onViewChange}
          options={[
            { label: '全球态势', value: 'situation', icon: <GlobalOutlined /> },
            { label: '关联分析', value: 'analysis', icon: <BarChartOutlined /> },
            { label: '情报模式', value: 'intel', icon: <RadarChartOutlined /> }
          ]}
        />
        <span className="header-divider" aria-hidden="true" />
        <Tooltip title="故事模式 · 十站导览">
          <Button className="icon-button" aria-label="故事模式" icon={<BookOutlined />} onClick={onStory} />
        </Tooltip>
        <Tooltip title="复制当前视图链接">
          <Button className="icon-button" aria-label="分享当前视图" icon={<ShareAltOutlined />} onClick={onShare} />
        </Tooltip>
        <Tooltip title="导出地图 PNG">
          <Button className="icon-button" aria-label="导出地图" icon={<DownloadOutlined />} onClick={onExport} />
        </Tooltip>
        <Tooltip title="搜索历史事件">
          <Button className="icon-button" aria-label="搜索历史事件" icon={<SearchOutlined />} onClick={() => setSearchOpen(true)} />
        </Tooltip>
        <Tooltip title="全屏">
          <Button className="icon-button" aria-label="全屏" icon={<FullscreenOutlined />} onClick={onFullscreen} />
        </Tooltip>
        <div className="orbit-audio-control-wrap" data-sound-control="true">
          <Button className="icon-button orbit-audio-button"
            aria-label={audioPreferences.bgm ? '关闭背景音乐' : '开启背景音乐'} aria-pressed={audioPreferences.bgm}
            icon={audioPreferences.bgm ? <SoundOutlined /> : <AudioMutedOutlined />}
            onClick={() => onAudioChange({ bgm: !audioPreferences.bgm })} />
          <Button className="icon-button orbit-audio-settings-button" aria-label="声音设置" aria-expanded={audioSettingsOpen}
            onClick={() => setAudioSettingsOpen(open => !open)}>⚙</Button>
          {audioSettingsOpen && <div className="orbit-audio-panel">
            <b>声音设置</b>
            <label className="orbit-audio-setting"><span>背景音乐</span><input type="checkbox" checked={audioPreferences.bgm}
              onChange={event => onAudioChange({ bgm: event.target.checked })} /></label>
            <label className="orbit-audio-setting"><span>操作音效</span><input type="checkbox" checked={audioPreferences.effects}
              onChange={event => onAudioChange({ effects: event.target.checked })} /></label>
            <label className="orbit-audio-volume"><span>音量</span><input type="range" min="0" max="0.6" step="0.01" value={audioPreferences.volume}
              onChange={event => onAudioChange({ volume: Number(event.target.value) })} /></label>
            <small>声音由浏览器本地合成</small>
          </div>}
        </div>
        <ThemeSwitch mode={mode} onToggle={toggleTheme} />
      </div>

      <Modal
        title="搜索历史事件"
        open={searchOpen}
        onCancel={() => setSearchOpen(false)}
        onOk={submitSearch}
        okText="搜索"
        cancelText="取消"
        width={460}
        className="orbit-modal"
      >
        <Input
          autoFocus
          allowClear
          value={query}
          placeholder="输入地点或历史事件名称"
          onChange={event => setQuery(event.target.value)}
          onPressEnter={submitSearch}
        />
      </Modal>
    </header>
  );
}
