import { useState } from 'react';
import { Button, Input, Modal, Segmented, Tooltip } from 'antd';
import {
  BarChartOutlined,
  FullscreenOutlined,
  GlobalOutlined,
  HomeOutlined,
  MoonOutlined,
  NodeIndexOutlined,
  SearchOutlined,
  SunOutlined
} from '@ant-design/icons';

export default function TopBar({
  activeView,
  currentMonth,
  onViewChange,
  onSearch,
  onFullscreen,
  theme,
  onThemeToggle,
  onOpenCover
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');

  function submitSearch() {
    onSearch(query.trim());
    setSearchOpen(false);
  }

  return (
    <header className="topbar">
      <div className="brand-lockup">
        <div className="brand-mark"><span /><span /><span /></div>
        <div>
          <div className="brand-name">ORBIT <span>历史图谱</span></div>
          <div className="brand-sub">历史冲突情报分析系统</div>
        </div>
      </div>
      <div className="header-center">
        <span className="live-dot" />
        <span>全球冲突监测</span>
        <i />
        <span className="classification">历史情报 · 实体关联 · 月度态势</span>
      </div>
      <div className="header-tools">
        <Segmented
          className="view-switcher"
          size="small"
          value={activeView}
          onChange={onViewChange}
          options={[
            { label: '全球态势', value: 'situation', icon: <GlobalOutlined /> },
            { label: '图表分析', value: 'analysis', icon: <BarChartOutlined /> },
            { label: '情报链路', value: 'intelligence', icon: <NodeIndexOutlined /> }
          ]}
        />
        <div className="utc-clock"><b>{currentMonth}</b><span>情报截面</span></div>
        <Tooltip title={theme === 'night' ? '切换白昼地图' : '切换黑夜地图'}>
          <Button
            className="icon-button theme-button"
            aria-label={theme === 'night' ? '切换白昼地图' : '切换黑夜地图'}
            icon={theme === 'night' ? <SunOutlined /> : <MoonOutlined />}
            onClick={onThemeToggle}
          />
        </Tooltip>
        <Tooltip title="返回沉浸式封面">
          <Button className="icon-button cover-home-button" aria-label="返回沉浸式封面" icon={<HomeOutlined />} onClick={onOpenCover} />
        </Tooltip>
        <Tooltip title="搜索历史事件">
          <Button className="icon-button history-search-button" aria-label="搜索历史事件" icon={<SearchOutlined />} onClick={() => setSearchOpen(true)} />
        </Tooltip>
        <Tooltip title="全屏">
          <Button className="icon-button fullscreen-button" aria-label="全屏" icon={<FullscreenOutlined />} onClick={onFullscreen} />
        </Tooltip>
      </div>
      <Modal
        title="搜索历史事件"
        open={searchOpen}
        onCancel={() => setSearchOpen(false)}
        onOk={submitSearch}
        okText="搜索"
        cancelText="取消"
        width={420}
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
