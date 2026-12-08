import { Alert, Button, Spin, Tooltip } from 'antd';
import { BorderOutlined, CompassOutlined, EyeOutlined, GlobalOutlined, HomeOutlined, PictureOutlined, ApartmentOutlined, NodeIndexOutlined } from '@ant-design/icons';

const layerButtons = [
  { id: 'frontlines', title: '战线与控制带估算（插值范围仅供趋势浏览）', icon: <ApartmentOutlined /> },
  { id: 'tracks', title: '部队运动方向与轨迹', icon: <NodeIndexOutlined /> },
  { id: 'events', title: '历史事件标记', icon: <EyeOutlined /> },
  { id: 'zones', title: '战区关联范围示意', icon: <GlobalOutlined /> },
  { id: 'borders', title: '当年主权国界与历史国名；斜线为国家级占领示意', icon: <BorderOutlined /> },
  { id: 'graticule', title: '经纬网', icon: <CompassOutlined /> },
  { id: 'highResolution', title: '高清地表影像', icon: <PictureOutlined /> }
];

export function GlobeBackdrop() {
  return (
    <>
      <div id="cesiumContainer" aria-label="可交互三维地球" />
      <div className="map-vignette" />
      <div className="map-grid" />
    </>
  );
}

export default function MapView({ locationName, locationCoords, currentMonth, mapStatus, layers, onToggleLayer, onReturnHome, onRetry, errors = [], inspection, onDismissInspection }) {
  const mapFailed = /失败|不可用|超时/.test(mapStatus);
  return (
      <section className="map-hud" aria-label="地球态势图层控制">
        <div className="map-location">
          <span className="location-cross">＋</span>
          <div><b id="locationName">{locationName}</b><small id="locationCoords">{locationCoords}</small><span className="map-year-label">{currentMonth} 情报态势</span></div>
        </div>
        <div className="map-controls">
          <div className="control-stack">
            {layerButtons.map(button => (
              <Tooltip title={button.title} placement="right" key={button.id}>
              <Button
                className={`map-tool ${layers[button.id] ? 'active' : ''}`}
                data-layer={button.id}
                aria-pressed={layers[button.id]}
                aria-label={button.title}
                onClick={() => onToggleLayer(button.id)}
              >
                <span>{button.icon}</span>
              </Button>
              </Tooltip>
            ))}
            <Tooltip title="返回全球视图" placement="right">
              <Button className="map-tool" id="resetCamera" aria-label="返回全球视图" icon={<HomeOutlined />} onClick={onReturnHome} />
            </Tooltip>
          </div>
          <div className="tool-caption">图层控制</div>
        </div>
        {inspection && <div className="orbit-map-inspection panel">
          <Button size="small" type="text" aria-label="关闭图层详情" onClick={onDismissInspection}>×</Button>
          <b>{inspection.name}</b><small>{inspection.date} · {inspection.source}</small>
          <p>{inspection.note}</p>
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
        <div className="map-scale"><span /> 1000 KM</div>
        <div className="map-legend">
          <span><i className="legend-dot red" />战事节点</span>
          <span><i className="legend-dot amber" />外交与控制</span>
          <span><i className="legend-dot cyan" />社会影响</span>
          {layers.borders && <span><i className="legend-occupation" />历史主权边界</span>}
          {layers.frontlines && <><span><i className="orbit-line-solid" />人工战线</span><span><i className="orbit-line-dash" />插值战线</span><span><i className="orbit-control-band" />战线缓冲估算</span><span><i className="orbit-change-area" />近期推进区域</span></>}
          {layers.tracks && <span><i className="orbit-line-track" />部队运动方向</span>}
        </div>
        <div className={`map-attribution ${mapFailed ? 'map-status-error' : ''}`} id="mapStatus" role="status" aria-live="polite">
          {mapStatus === '正在初始化地球' && <Spin size="small" />}
          {mapStatus}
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
        <div className="map-credit">国界按月显示主权边界；战线缓冲与国家占领范围均为历史示意 · 国界资料 <a href="https://icr.ethz.ch/data/cshapes/" target="_blank" rel="noreferrer">CShapes 2.0</a></div>
      </section>
  );
}
