import { Alert, Button, Spin, Tooltip } from 'antd';
import { BorderOutlined, CompassOutlined, EyeOutlined, GlobalOutlined, HomeOutlined, PictureOutlined } from '@ant-design/icons';

const layerButtons = [
  { id: 'events', title: '历史事件标记', icon: <EyeOutlined /> },
  { id: 'zones', title: '战区关联范围示意', icon: <GlobalOutlined /> },
  { id: 'borders', title: '当年国界与历史国名', icon: <BorderOutlined /> },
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

export default function MapView({ locationName, locationCoords, currentYear, currentMonth, mapStatus, layers, onToggleLayer, onReturnHome, onRetry }) {
  const mapFailed = /失败|不可用|超时/.test(mapStatus);
  return (
      <section className="map-hud" aria-label="地球态势图层控制">
        <div className="map-location">
          <span className="location-cross">＋</span>
          <div><b id="locationName">{locationName}</b><small id="locationCoords">{locationCoords}</small><span className="map-year-label">{currentMonth} 情报态势 · {currentYear} 年历史疆域</span></div>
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
        <div className="map-scale"><span /> 1000 KM</div>
        <div className="map-legend">
          <span><i className="legend-dot red" />战事节点</span>
          <span><i className="legend-dot amber" />外交与控制</span>
          <span><i className="legend-dot cyan" />社会影响</span>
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
        <div className="map-credit">历史坐标为事件发生地或战区的大致位置 · 国界资料 <a href="https://icr.ethz.ch/data/cshapes/" target="_blank" rel="noreferrer">CShapes 2.0</a></div>
      </section>
  );
}
