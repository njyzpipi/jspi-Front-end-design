const layerButtons = [
  { id: 'events', title: '事件标记', icon: '◉' },
  { id: 'zones', title: '关注区域', icon: '◌' },
  { id: 'borders', title: '国家边界与地名', icon: '⌗' },
  { id: 'highResolution', title: '高清地表影像', icon: '◉' }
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

export default function MapView({ locationName, locationCoords, mapStatus, layers, onToggleLayer, onReturnHome }) {
  return (
      <section className="map-hud" aria-label="地球态势图层控制">
        <div className="map-location">
          <span className="location-cross">＋</span>
          <div><b id="locationName">{locationName}</b><small id="locationCoords">{locationCoords}</small></div>
        </div>
        <div className="map-controls">
          <div className="control-stack">
            {layerButtons.map(button => (
              <button
                className={`map-tool ${layers[button.id] ? 'active' : ''}`}
                data-layer={button.id}
                key={button.id}
                title={button.title}
                aria-pressed={layers[button.id]}
                onClick={() => onToggleLayer(button.id)}
              >
                <span>{button.icon}</span>
              </button>
            ))}
            <button className="map-tool" id="resetCamera" title="返回全球视图" onClick={onReturnHome}><span>◎</span></button>
          </div>
          <div className="tool-caption">图层控制</div>
        </div>
        <div className="map-scale"><span /> 1000 KM</div>
        <div className="map-legend">
          <span><i className="legend-dot red" />高优先级</span>
          <span><i className="legend-dot amber" />关注</span>
          <span><i className="legend-dot cyan" />常规报告</span>
        </div>
        <div className="map-attribution" id="mapStatus">{mapStatus}</div>
        <div className="map-credit">NASA GIBS · BLUE MARBLE MODIS</div>
      </section>
  );
}
