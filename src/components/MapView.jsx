import { useEffect, useState } from 'react';
import { Alert, Button, Segmented, Spin, Tooltip } from 'antd';
import { AimOutlined, BankOutlined, BorderOutlined, CompassOutlined, EyeInvisibleOutlined, EyeOutlined, FontSizeOutlined, GlobalOutlined, HomeOutlined, PictureOutlined, ApartmentOutlined, NodeIndexOutlined, SendOutlined } from '@ant-design/icons';
import { atlasFactionMeta } from '../../assets/world/historical/factions.js';

const layerButtons = [
  { id: 'frontlines', code: 'FRT', label: '战线', title: '战线与控制带估算（插值范围仅供趋势浏览）', icon: <ApartmentOutlined /> },
  { id: 'controlZones', code: 'CTL', label: '控制区', title: '陆地控制范围面（战线缓冲裁剪到陆地，仅供趋势浏览）', icon: <AimOutlined /> },
  { id: 'tracks', code: 'TRK', label: '部队轨迹', title: '部队运动方向与轨迹（快捷键 T）', icon: <NodeIndexOutlined /> },
  { id: 'unitLabels', code: 'LBL', label: '部队标签', title: '部队名称与兵力标签（快捷键 L）', icon: <FontSizeOutlined /> },
  { id: 'strategic', code: 'STR', label: '战略设施', title: '主要城市、铁路、机场与工厂（快捷键 S）', icon: <BankOutlined /> },
  { id: 'operationArrows', code: 'ARR', label: '行动箭头', title: '进攻行动箭头、光点与行动标注（快捷键 A）', icon: <SendOutlined /> },
  { id: 'events', code: 'EVT', label: '事件标记', title: '历史事件标记（快捷键 E）', icon: <EyeOutlined /> },
  { id: 'zones', code: 'ZON', label: '战区范围', title: '战区关联范围示意', icon: <GlobalOutlined /> },
  { id: 'borders', code: 'BRD', label: '历史国界', title: '当年主权国界与历史国名；斜线为国家级占领示意（快捷键 B）', icon: <BorderOutlined /> },
  { id: 'graticule', code: 'GRT', label: '经纬网', title: '经纬网', icon: <CompassOutlined /> },
  { id: 'highResolution', code: 'IMG', label: '高清影像', title: '高清地表影像', icon: <PictureOutlined /> }
];
const presets = [
  { label: '政治态势', value: 'political' },
  { label: '军事战线', value: 'military' },
  { label: '情报决策', value: 'intel' },
  { label: '平民代价', value: 'civilian' }
];

export function GlobeBackdrop() {
  return (
    <>
      <div id="cesiumContainer" aria-label="可交互三维地球" />
      <div className="map-fog" aria-hidden="true" />
      <div className="map-vignette" />
      <div className="map-grid" />
    </>
  );
}

export default function MapView({ locationName, locationCoords, currentMonth, mapStatus, layers, onToggleLayer, preset, onPreset, fillMode = 'neutral', onFillMode, onReturnHome, onRetry, errors = [], inspection, onDismissInspection, monthSummary }) {
  const [hudHidden, setHudHidden] = useState(false);
  const mapFailed = /失败|不可用|超时/.test(mapStatus);
  const noData = /暂缺/.test(mapStatus);
  const presetOptions = preset === 'custom' ? [...presets, { label: '自定义', value: 'custom' }] : presets;
  const activeLayers = layerButtons.filter(button => layers[button.id]).length;

  // 地图上有大量会挡住视野的 HUD 与标注：H 收起 HUD，
  // L/A/S/E/B/T 分别开关部队标签、行动箭头、战略设施、事件、国界和轨迹。
  useEffect(() => {
    const layerKeys = { l: 'unitLabels', a: 'operationArrows', s: 'strategic', e: 'events', b: 'borders', t: 'tracks' };
    const onKeyDown = event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      // 只让真正的文本输入吞掉快捷键；Ant Design 的分段选择器会把焦点留在
      // 隐藏的 radio 上，如果连 radio 也排除，切完预设后 H/L/A 等键就失效了。
      const textEntry = target instanceof HTMLElement && (
        target.isContentEditable ||
        target.tagName === 'TEXTAREA' ||
        target.tagName === 'SELECT' ||
        (target.tagName === 'INPUT' && !['radio', 'checkbox', 'button', 'submit', 'range', 'color', 'file'].includes(target.type))
      );
      if (textEntry) return;
      const key = event.key.toLowerCase();
      if (key === 'h') {
        event.preventDefault();
        setHudHidden(value => !value);
        return;
      }
      if (layerKeys[key]) {
        event.preventDefault();
        onToggleLayer(layerKeys[key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleLayer]);

  return (
      <section className={'map-hud command-hud' + (noData ? ' map-no-data' : '') + (hudHidden ? ' hud-hidden' : '')} aria-label="地球态势图层控制">
        <div className="hud-corners" aria-hidden="true"><i /><i /><i /><i /></div>
        <div className="hud-scanline" aria-hidden="true" />
        <button type="button" className="hud-toggle" aria-pressed={hudHidden}
          title="隐藏或显示地图 HUD（H）；图层快捷键：L 部队标签 / A 行动箭头 / S 战略设施 / E 事件 / B 国界 / T 轨迹"
          onClick={() => setHudHidden(value => !value)}>
          {hudHidden ? <EyeOutlined /> : <EyeInvisibleOutlined />}
          <span>{hudHidden ? '显示 HUD' : 'HUD · H'}</span>
        </button>
        {noData && <div className="map-nodata" role="status">
          <b>该月暂无边界资料</b>
          <span>当前月份没有可用的 CShapes 逐月快照。地图保留中性底图，事件与战线仍按现有资料显示。</span>
        </div>}

        <div className="map-location hud-location">
          <div className="location-head">
            <span className="hud-eyebrow">FOCUS / 当前焦点</span>
            <span className="hud-live"><i /> TRACKING</span>
          </div>
          <div className="location-main">
            <span className="location-cross">＋</span>
            <div className="location-copy">
              <b id="locationName">{locationName}</b>
              <small id="locationCoords">{locationCoords}</small>
            </div>
          </div>
          <div className="location-chips">
            <span className="map-year-label">{currentMonth} 情报态势</span>
            <span className="location-theater">欧洲 · 地中海</span>
            <span className="location-frame">FRAME {currentMonth.replace('-', '')}</span>
          </div>
          {monthSummary && <div className="map-month-summary">
            <span><small>本月新增</small><b>{String(monthSummary.total).padStart(2, '0')}</b></span>
            <span><small>战斗</small><b>{String(monthSummary.battles).padStart(2, '0')}</b></span>
            <span><small>在录</small><b>{String(monthSummary.ongoing).padStart(2, '0')}</b></span>
            {monthSummary.fronts ? <span><small>战线</small><b>{String(monthSummary.fronts).padStart(2, '0')}</b></span> : null}
            {monthSummary.changes ? <span><small>变更</small><b>{String(monthSummary.changes).padStart(2, '0')}</b></span> : null}
          </div>}
        </div>

        <div className="hud-mode">
          <span className="hud-mode-label">VIEW MODE / 视图</span>
          <Segmented className="map-preset-switcher" size="small" value={preset} options={presetOptions} onChange={onPreset} />
          {layers.borders && !noData && <Segmented className="map-fill-switcher" size="small" value={fillMode} onChange={onFillMode}
            options={[{ value: 'neutral', label: '中性底图' }, { value: 'faction', label: '阵营着色' }]}
            title="国家填色只表达政府阵营；占领关系由斜线单独表示" />}
        </div>

        <div className="map-controls">
          <div className="layer-rail-head"><span>LAYERS</span><b>{String(activeLayers).padStart(2, '0')}</b></div>
          <div className="control-stack">
            {layerButtons.map(button => (
              <Tooltip title={button.title} placement="left" key={button.id}>
              <Button
                className={`map-tool ${layers[button.id] ? 'active' : ''}`}
                data-layer={button.id}
                aria-pressed={layers[button.id]}
                aria-label={button.title}
                onClick={() => onToggleLayer(button.id)}
              >
                <span className="tool-led" />
                <span className="tool-icon">{button.icon}</span>
                <span className="tool-copy"><b>{button.label}</b><em>{button.code}</em></span>
              </Button>
              </Tooltip>
            ))}
            <Tooltip title="返回全球视图" placement="left">
              <Button className="map-tool map-tool-home" id="resetCamera" aria-label="返回全球视图" icon={<HomeOutlined />} onClick={onReturnHome} />
            </Tooltip>
          </div>
          <div className="tool-caption">图层控制 / LAYER CONTROL</div>
        </div>

        {inspection && <div className="orbit-map-inspection panel">
          <Button size="small" type="text" aria-label="关闭图层详情" onClick={onDismissInspection}>×</Button>
          <b>{inspection.name}</b><small>{inspection.date} · {inspection.source}</small>
          <p>{inspection.note}</p>
          {!!inspection.facts?.length && <dl className="orbit-inspection-facts">
            {inspection.facts.map((fact, index) => <div key={index}>
              <dt>{fact.label}</dt><dd>{fact.value}</dd>
            </div>)}
          </dl>}
          {inspection.description && inspection.description !== inspection.note && <p className="orbit-inspection-description">{inspection.description}</p>}
          {inspection.evidence && <small>{inspection.evidence}</small>}
          {!!inspection.sources?.length && <ul className="orbit-map-sources">
            {inspection.sources.slice(0, 4).map((source, index) => <li key={index}>
              {source.url?.startsWith('http')
                ? <a href={source.url} target="_blank" rel="noreferrer">{source.title}</a>
                : source.title}
            </li>)}
          </ul>}
        </div>}
        {errors.map((error, index) => <Alert key={index} className="orbit-layer-error" type="warning" message="回放图层加载失败" action={<Button size="small" onClick={error.retry}>重试</Button>} />)}

        <div className="hud-bottom">
          <div className="map-scale" title="比例尺随相机高度实时估算；斜视和地球曲率会带来透视误差"><span id="mapScaleBar" /><b id="mapScaleLabel">—</b></div>
          <div className="map-legend" data-preset={preset}>
            <header className="legend-head"><span>SIGNAL KEY / 图例</span><b>{activeLayers} 层激活</b></header>
            <div className="legend-body">
              {noData && <span><i className="legend-faction neutral" />该月无主权国界资料</span>}
              {!noData && preset === 'political' && <>
                <span><i className="legend-border" />主权国界</span>
                <span title="斜线表示占领方，按国家整体示意，不表示精确控制线"><i className="legend-occupation" />占领/兼并（国家级示意）</span>
                {fillMode === 'faction' && <span title="双色圆点表示该国在本月切换阵营"><i className="legend-switch" />本月阵营变更</span>}
                {fillMode === 'faction'
                  ? Object.entries(atlasFactionMeta).map(([code, meta]) => <span key={code}><i className={'legend-faction ' + code} />{meta.label}</span>)
                  : <span><i className="legend-faction neutral" />中性陆地底色</span>}
              </>}
              {!noData && preset === 'military' && <>
                <span><i className="legend-dot red" />战事节点</span>
                <span><i className="orbit-line-solid" />人工战线</span>
                <span><i className="orbit-line-dash" />插值战线</span>
                <span><i className="orbit-control-band" />战线缓冲估算</span>
                <span><i className="orbit-change-area" />近期变化区域</span>
                {layers.controlZones && <span><i className="orbit-control-zone" />陆地控制范围</span>}
                {layers.tracks && <span><i className="orbit-line-track" />部队运动方向</span>}
                {layers.unitLabels && <span><i className="orbit-label-swatch" />部队名称</span>}
                {layers.strategic && <>
                  <span><i className="orbit-site-city" />主要城市</span>
                  <span><i className="orbit-site-rail" />铁路示意</span>
                  <span><i className="orbit-site-air" />机场</span>
                  <span><i className="orbit-site-factory" />工厂</span>
                  {layers.operationArrows && <span><i className="orbit-site-arrow" />行动箭头</span>}
                </>}
              </>}
              {!noData && preset === 'intel' && <>
                <span><i className="legend-dot violet" />情报研判事件</span>
                <span><i className="legend-dot amber" />政治与外交节点</span>
                <span><i className="orbit-zone-swatch" />战区关联范围</span>
              </>}
              {!noData && preset === 'civilian' && <>
                <span><i className="legend-dot cyan" />社会影响事件</span>
                <span><i className="legend-dot red" />战事与空袭</span>
                <span><i className="legend-civilian" />平民代价档案</span>
              </>}
              {!noData && preset === 'custom' && <>
                <span><i className="legend-dot red" />战事节点</span>
                <span><i className="legend-dot amber" />外交与控制</span>
                <span><i className="legend-dot cyan" />社会影响</span>
                <span><i className="legend-dot violet" />情报研判</span>
                {layers.borders && <span><i className="legend-border" />陆地国界</span>}
                {layers.borders && <span><i className="legend-occupation" />占领/兼并</span>}
                {layers.frontlines && <><span><i className="orbit-line-solid" />人工战线</span><span><i className="orbit-line-dash" />插值战线</span><span><i className="orbit-control-band" />战线缓冲估算</span><span><i className="orbit-change-area" />近期变化区域</span></>}
                {layers.controlZones && <span><i className="orbit-control-zone" />陆地控制范围</span>}
                {layers.tracks && <span><i className="orbit-line-track" />部队运动方向</span>}
                {layers.unitLabels && <span><i className="orbit-label-swatch" />部队名称</span>}
                {layers.strategic && <>
                  <span><i className="orbit-site-city" />主要城市</span>
                  <span><i className="orbit-site-rail" />铁路示意</span>
                  <span><i className="orbit-site-air" />机场</span>
                  <span><i className="orbit-site-factory" />工厂</span>
                  {layers.operationArrows && <span><i className="orbit-site-arrow" />行动箭头</span>}
                </>}
              </>}
            </div>
          </div>
          <div className={`map-attribution ${mapFailed ? 'map-status-error' : ''}`} id="mapStatus" role="status" aria-live="polite">
            {mapStatus === '正在初始化地球' && <Spin size="small" />}
            <i className="status-dot" aria-hidden="true" />
            {mapStatus}
          </div>
        </div>

        {mapFailed && (
          <Alert
            className="map-load-alert"
            type="warning"
            showIcon
            message={mapStatus}
            action={<Button size="small" onClick={onRetry}>重试</Button>}
          />
        )}
        <div className="map-credit">国界按月显示主权边界；国家填色表示政府阵营或中性陆地，战线、占领斜线与控制范围均为历史示意 · 国界资料 <a href="https://icr.ethz.ch/data/cshapes/" target="_blank" rel="noreferrer">CShapes 2.0</a></div>
      </section>
  );
}
