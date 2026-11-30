import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import BottomMetrics from './components/BottomMetrics.jsx';
import LeftReportPanel from './components/LeftReportPanel.jsx';
import MapView, { GlobeBackdrop } from './components/MapView.jsx';
import RightAnalysisPanel from './components/RightAnalysisPanel.jsx';
import Timeline from './components/Timeline.jsx';
import TopBar from './components/TopBar.jsx';

const reports = window.ORBIT_REPORTS || [];
const initialReport = reports[0];
const initialLayers = window.ORBIT_MAP_API?.initialLayers() || {
  events: true,
  zones: true,
  borders: true,
  highResolution: true
};

export default function App() {
  const [selectedReportId, setSelectedReportId] = useState(initialReport?.id || '');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [layers, setLayers] = useState(initialLayers);
  const [locationName, setLocationName] = useState('全球视图');
  const [locationCoords, setLocationCoords] = useState('28.6° N  ·  18.4° E');
  const [mapStatus, setMapStatus] = useState('正在初始化地球');
  const [timeValue, setTimeValue] = useState(72);
  const [playing, setPlaying] = useState(false);
  const [timeRange, setTimeRange] = useState('CUSTOM');
  const [timelineLabel, setTimelineLabel] = useState('近 24 小时');
  const [toastMessage, setToastMessage] = useState('');
  const toastTimer = useRef(null);
  const timeValueRef = useRef(72);

  const filteredReports = useMemo(
    () => reports.filter(report => currentFilter === 'all' || report.type === currentFilter),
    [currentFilter]
  );
  const selectedReport = reports.find(report => report.id === selectedReportId) || initialReport;
  useEffect(() => {
    const handleMapSelection = event => setSelectedReportId(event.detail.id);
    const handleMapStatus = event => setMapStatus(event.detail);

    window.addEventListener('orbit:select-report', handleMapSelection);
    window.addEventListener('orbit:map-status', handleMapStatus);
    window.ORBIT_MAP_API?.init();

    return () => {
      window.removeEventListener('orbit:select-report', handleMapSelection);
      window.removeEventListener('orbit:map-status', handleMapStatus);
    };
  }, []);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = window.setInterval(() => {
      const nextValue = (timeValueRef.current + 1) % 101;
      timeValueRef.current = nextValue;
      setTimeValue(nextValue);
      setTimelineLabel(`${String(Math.round(nextValue * 0.24)).padStart(2, '0')}:00 UTC`);
    }, 130);
    return () => window.clearInterval(timer);
  }, [playing]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showToast = useCallback(message => {
    setToastMessage(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(''), 2100);
  }, []);

  function selectReport(id, fly = false) {
    const report = reports.find(item => item.id === id);
    if (!report) return;
    setSelectedReportId(id);
    window.ORBIT_MAP_API?.selectReport(id, fly);
    const [longitude, latitude] = report.coords;
    setLocationName(`${report.city} · ${report.place.split('·')[1].trim()}`);
    setLocationCoords(`${Math.abs(latitude).toFixed(1)}° ${latitude >= 0 ? 'N' : 'S'}  ·  ${Math.abs(longitude).toFixed(1)}° ${longitude >= 0 ? 'E' : 'W'}`);
  }

  function changeFilter(filter) {
    setCurrentFilter(filter);
    window.ORBIT_MAP_API?.setFilter(filter);
  }

  function toggleLayer(name) {
    const visible = !layers[name];
    setLayers(current => ({ ...current, [name]: visible }));
    window.ORBIT_MAP_API?.setLayer(name, visible);
  }

  function returnHome() {
    window.ORBIT_MAP_API?.returnHome();
    setLocationName('全球视图');
    setLocationCoords('28.6° N  ·  18.4° E');
    showToast('已返回全球态势视角');
  }

  function searchReports() {
    const query = window.prompt('搜索城市或事件名称');
    if (!query) return;
    const match = reports.find(report => report.city.toLowerCase().includes(query.toLowerCase()) || report.title.includes(query));
    if (match) selectReport(match.id, true);
    else showToast('未找到匹配的模拟情报');
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  return (
    <div className="app-shell">
      <GlobeBackdrop />
      <TopBar onSearch={searchReports} onFullscreen={toggleFullscreen} />

      <main className="dashboard">
        <LeftReportPanel
          reports={reports}
          selectedId={selectedReportId}
          currentFilter={currentFilter}
          filteredReports={filteredReports}
          onFilter={changeFilter}
          onSelect={selectReport}
          onRefresh={() => showToast('模拟态势数据已刷新')}
        />
        <MapView
          locationName={locationName}
          locationCoords={locationCoords}
          mapStatus={mapStatus}
          layers={layers}
          onToggleLayer={toggleLayer}
          onReturnHome={returnHome}
        />
        <RightAnalysisPanel
          report={selectedReport}
          onNodeSelect={name => showToast(`已选中关联实体：${name}`)}
          onExpand={() => showToast('关联分析视图已就绪')}
        />
        <BottomMetrics />
      </main>

      <Timeline
        value={timeValue}
        onChange={value => {
          timeValueRef.current = value;
          setTimeValue(value);
          setTimelineLabel(`${String(Math.round(value * 0.24)).padStart(2, '0')}:00 UTC`);
        }}
        playing={playing}
        onTogglePlay={() => {
          setPlaying(value => !value);
          if (!playing) showToast('正在回放模拟态势');
        }}
        range={timeRange}
        onRangeChange={range => {
          setTimeRange(range);
          if (range !== 'CUSTOM') setPlaying(false);
          setTimelineLabel(range === 'CUSTOM' ? '自定义时间范围' : `近 ${range}`);
        }}
        label={timelineLabel}
      />
      <div className={`toast ${toastMessage ? 'show' : ''}`} id="toast">{toastMessage}</div>
    </div>
  );
}
