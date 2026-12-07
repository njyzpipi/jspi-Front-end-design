import { App as AntdApp, Spin } from 'antd';
import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { reports } from './data/reports.js';
import BottomMetrics from './components/BottomMetrics.jsx';
import LeftReportPanel from './components/LeftReportPanel.jsx';
import MapView, { GlobeBackdrop } from './components/MapView.jsx';
import RightAnalysisPanel from './components/RightAnalysisPanel.jsx';
import Timeline from './components/Timeline.jsx';
import TopBar from './components/TopBar.jsx';

const AnalysisDashboard = lazy(() => import('./components/AnalysisDashboard.jsx'));

const initialReport = reports[reports.length - 1];
const monthEnd = month => {
  const [year, monthNumber] = month.split('-').map(Number);
  const finalDay = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  return `${month}-${String(finalDay).padStart(2, '0')}T23:59:59Z`;
};
const initialMonth = '1945-09';
const initialLayers = window.ORBIT_MAP_API?.initialLayers() || {
  events: true,
  zones: false,
  borders: true,
  highResolution: true
};

export default function App() {
  const [selectedReportId, setSelectedReportId] = useState(initialReport?.id || '');
  const [activeView, setActiveView] = useState('situation');
  const [currentFilter, setCurrentFilter] = useState('all');
  const [layers, setLayers] = useState(initialLayers);
  const [locationName, setLocationName] = useState(`${initialReport.city} · ${initialReport.place.split('·')[1].trim()}`);
  const [locationCoords, setLocationCoords] = useState(`${Math.abs(initialReport.coords[1]).toFixed(1)}° N  ·  ${Math.abs(initialReport.coords[0]).toFixed(1)}° E`);
  const [mapStatus, setMapStatus] = useState('正在初始化地球');
  const [currentMonth, setCurrentMonth] = useState(initialMonth);
  const currentMonthRef = useRef(initialMonth);
  const { message: notification } = AntdApp.useApp();

  const filteredReports = useMemo(() => reports.filter(report => (
    (currentFilter === 'all' || report.type === currentFilter)
    && report.timestamp.slice(0, 7) <= currentMonth
  )), [currentFilter, currentMonth]);
  const currentYear = Number(currentMonth.slice(0, 4));
  const selectedReport = reports.find(report => report.id === selectedReportId) || initialReport;
  const visibleSelectedReport = selectedReport.timestamp.slice(0, 7) <= currentMonth
    ? selectedReport
    : filteredReports[filteredReports.length - 1] || initialReport;
  useEffect(() => {
    const handleMapSelection = event => {
      const report = event.detail;
      currentMonthRef.current = report.timestamp.slice(0, 7);
      setCurrentMonth(report.timestamp.slice(0, 7));
      setSelectedReportId(report.id);
      updateLocation(report);
    };
    const handleMapStatus = event => setMapStatus(event.detail);

    window.addEventListener('orbit:select-report', handleMapSelection);
    window.addEventListener('orbit:map-status', handleMapStatus);
    const initializeMap = window.ORBIT_MAP_API?.init;
    if (initializeMap) {
      initializeMap(reports)?.then(() => window.ORBIT_MAP_API?.selectReport?.(initialReport.id));
    } else setMapStatus('CesiumJS 地图脚本加载失败');
    window.ORBIT_MAP_API?.setTimeCutoff?.(monthEnd(currentMonth));

    return () => {
      window.removeEventListener('orbit:select-report', handleMapSelection);
      window.removeEventListener('orbit:map-status', handleMapStatus);
    };
  }, []);

  useEffect(() => {
    if (mapStatus !== '正在初始化地球') return undefined;
    const timer = window.setTimeout(() => {
      setMapStatus(current => current === '正在初始化地球' ? '地球加载超时，请检查本地影像资源后重试' : current);
    }, 20000);
    return () => window.clearTimeout(timer);
  }, [mapStatus]);

  useEffect(() => {
    window.ORBIT_MAP_API?.setTimeCutoff?.(monthEnd(currentMonth));
    const selected = reports.find(report => report.id === selectedReportId);
    if (selected && selected.timestamp.slice(0, 7) > currentMonth && filteredReports.length) {
      selectReport(filteredReports[filteredReports.length - 1].id, false, false);
    }
  }, [currentMonth, filteredReports, selectedReportId]);

  const showToast = useCallback(message => {
    notification.info({ content: message, duration: 2.1 });
  }, [notification]);

  useEffect(() => {
    window.orbitNotify = showToast;
    return () => { delete window.orbitNotify; };
  }, [showToast]);

  function updateLocation(report) {
    const [longitude, latitude] = report.coords;
    setLocationName(`${report.city} · ${report.place.split('·')[1].trim()}`);
    setLocationCoords(`${Math.abs(latitude).toFixed(1)}° ${latitude >= 0 ? 'N' : 'S'}  ·  ${Math.abs(longitude).toFixed(1)}° ${longitude >= 0 ? 'E' : 'W'}`);
  }

  function selectReport(id, fly = false, moveTimeline = true) {
    const report = reports.find(item => item.id === id);
    if (!report) return;
    if (moveTimeline) {
      currentMonthRef.current = report.timestamp.slice(0, 7);
      setCurrentMonth(report.timestamp.slice(0, 7));
    }
    setSelectedReportId(id);
    window.ORBIT_MAP_API?.selectReport(id, fly);
    updateLocation(report);
  }

  function selectReportFromAnalysis(id, fly = true) {
    setActiveView('situation');
    selectReport(id, fly);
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
    setLocationName('世界全图');
    setLocationCoords('WORLD VIEW');
    showToast('已返回世界全图');
  }

  function retryMap() {
    window.location.reload();
  }

  function searchReports(query) {
    if (!query) return;
    const match = reports.find(report => report.city.toLowerCase().includes(query.toLowerCase()) || report.title.includes(query));
    if (match) selectReport(match.id, true);
    else showToast('未找到匹配的历史事件');
  }

  function toggleFullscreen() {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  }

  return (
    <div className={`app-shell ${activeView === 'analysis' ? 'analysis-mode' : ''}`}>
      <GlobeBackdrop />
      <TopBar activeView={activeView} currentMonth={currentMonth} onViewChange={setActiveView} onSearch={searchReports} onFullscreen={toggleFullscreen} />

      {activeView === 'analysis' ? (
        <Suspense fallback={<div className="analysis-loading"><Spin size="large" /></div>}>
          <AnalysisDashboard reports={filteredReports} currentMonth={currentMonth} currentFilter={currentFilter} onFilter={changeFilter} onSelectReport={selectReportFromAnalysis} />
        </Suspense>
      ) : (
        <>
          <main className="dashboard">
            <LeftReportPanel
              reports={reports}
              selectedId={selectedReportId}
              currentFilter={currentFilter}
              filteredReports={filteredReports}
              currentMonth={currentMonth}
              onFilter={changeFilter}
              onSelect={selectReport}
            />
            <MapView
              locationName={locationName}
              locationCoords={locationCoords}
              currentYear={currentYear}
              currentMonth={currentMonth}
              mapStatus={mapStatus}
          onRetry={retryMap}
              layers={layers}
              onToggleLayer={toggleLayer}
              onReturnHome={returnHome}
            />
            <RightAnalysisPanel
              report={visibleSelectedReport}
              reports={filteredReports}
              currentMonth={currentMonth}
              onNodeSelect={name => showToast(`已选中关联实体：${name}`)}
              onExpand={() => showToast('关联分析视图已就绪')}
            />
            <BottomMetrics reports={filteredReports} />
          </main>

          <Timeline
            value={currentMonth}
            eventCount={filteredReports.length}
            onChange={month => {
              currentMonthRef.current = month;
              setCurrentMonth(month);
            }}
          />
        </>
      )}
    </div>
  );
}
