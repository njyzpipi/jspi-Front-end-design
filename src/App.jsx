import { App as AntdApp, Button, Drawer, Spin } from 'antd';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { events, eventById, intersectsMonth, monthEnd } from './data/orbit.js';
import { useOrbitData } from './data/useOrbitData.js';
import LeftReportPanel from './components/LeftReportPanel.jsx';
import MapView, { GlobeBackdrop } from './components/MapView.jsx';
import Timeline from './components/Timeline.jsx';
import TopBar from './components/TopBar.jsx';

const Dossier = lazy(() => import('./components/Dossier.jsx'));
const Intelligence = lazy(() => import('./components/Intelligence.jsx'));
const initialMonth = '1945-09';
const initialLayers = { events: true, zones: false, borders: true, highResolution: true, ...window.ORBIT_MAP_API?.initialLayers() };
const overview = { name: '欧洲总览', coords: '51.0° N · 18.0° E' };

export default function App() {
  const [activeView, setActiveView] = useState('situation');
  const [currentMonth, setCurrentMonth] = useState(initialMonth);
  const [selectedId, setSelectedId] = useState('');
  const [filter, setFilter] = useState({ kind: 'all', theater: '', faction: '', query: '' });
  const [layers, setLayers] = useState(initialLayers);
  const [mapStatus, setMapStatus] = useState('正在初始化地球');
  const [mapReady, setMapReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [location, setLocation] = useState(overview);
  const [inspection, setInspection] = useState(null);
  const { message } = AntdApp.useApp();
  const map = window.ORBIT_MAP_API;
  const frontlines = useOrbitData(layers.frontlines ? 'frontlines.json' : null);
  const tracks = useOrbitData(layers.tracks ? 'tracks.json' : null);
  const flyTo = useRef('');
  const search = filter.query.trim().toLowerCase();
  const filtered = useMemo(() => events.filter(event =>
    (filter.kind === 'all' || (filter.kind === 'featured' ? event.featured : filter.kind === event.kind)) &&
    (!filter.theater || filter.theater === event.regionId) &&
    (!filter.faction || event.factions.includes(filter.faction)) &&
    (!search || event.search.includes(search))
  ), [filter.kind, filter.theater, filter.faction, search]);
  const visible = useMemo(() => filtered.filter(event => intersectsMonth(event, currentMonth)), [filtered, currentMonth]);
  const selected = visible.find(event => event.id === selectedId);
  const cutoff = monthEnd(currentMonth);

  useEffect(() => {
    let active = true;
    function handleSelection({ detail }) {
      setSelectedId(detail.id);
      setDrawerOpen(true);
      setLocation({ name: detail.place, coords: detail.coords.map(value => value.toFixed(2) + '°').join(' / ') });
    }
    const handleStatus = event => setMapStatus(event.detail);
    const handleInspection = event => setInspection(event.detail);
    window.addEventListener('orbit:select-report', handleSelection);
    window.addEventListener('orbit:map-status', handleStatus);
    window.addEventListener('orbit:inspect-layer', handleInspection);
    if (map) {
      map.init(events).then(() => { if (active) setMapReady(true); }, error => {
        if (active) setMapStatus('地球加载失败 · ' + error.message);
      });
    } else setMapStatus('CesiumJS 地图脚本加载失败');
    return () => {
      active = false;
      window.removeEventListener('orbit:select-report', handleSelection);
      window.removeEventListener('orbit:map-status', handleStatus);
      window.removeEventListener('orbit:inspect-layer', handleInspection);
    };
  }, [map]);

  useEffect(() => {
    map?.setTimeCutoff(cutoff + 'T23:59:59Z');
    map?.setVisibleReports(visible.map(event => event.id));
  }, [map, cutoff, visible]);

  useEffect(() => {
    if (!mapReady) return;
    const fly = Boolean(selected && flyTo.current === selected.id && activeView === 'situation');
    map?.selectReport(selected?.id, fly, false);
    if (fly) flyTo.current = '';
  }, [map, mapReady, selected, activeView]);

  useEffect(() => {
    if (!mapReady) return undefined;
    // 拖动时间轴时合并连续更新，避免每个月都重建整批 Cesium 实体。
    const timer = setTimeout(() => {
      map?.setReplay({ cutoff, frontlines: frontlines.data ?? [], tracks: tracks.data ?? [], theater: filter.theater, faction: filter.faction });
      setInspection(null);
    }, 90);
    return () => clearTimeout(timer);
  }, [map, mapReady, cutoff, frontlines.data, tracks.data, filter.theater, filter.faction]);

  function selectEvent(id, jump = false) {
    const event = eventById.get(id);
    if (!event) return;
    if (jump) setFilter({ kind: 'all', theater: '', faction: '', query: '' });
    if (!intersectsMonth(event, currentMonth)) setCurrentMonth(event.time.slice(0, 7));
    flyTo.current = event.coords ? id : '';
    setActiveView('situation');
    setSelectedId(id);
    setDrawerOpen(true);
    setLocation({ name: event.place, coords: event.coords?.map(value => value.toFixed(2) + '°').join(' / ') ?? '地点未定位' });
    if (mapReady && selected?.id === id && activeView === 'situation' && event.coords) {
      map.selectReport(id, true, false);
      flyTo.current = '';
    }
  }

  function searchEvents(query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return;
    const matches = events.filter(event => event.search.includes(normalized));
    const match = matches.find(event => event.title.toLowerCase() === normalized) ??
      matches.find(event => event.featured) ?? matches[0];
    if (match) selectEvent(match.id, true);
    else message.info('未找到匹配的历史事件');
  }

  function toggleLayer(name) {
    const enabled = !layers[name];
    setLayers({ ...layers, [name]: enabled });
    map?.setLayer(name, enabled);
  }

  const dossier = selected && <Suspense fallback={<Spin size="small" />}>
    <Dossier key={selected.id} event={selected} cutoff={cutoff} onSelect={id => selectEvent(id, true)} />
  </Suspense>;

  return (
    <div className={'app-shell' + (activeView === 'analysis' ? ' analysis-mode' : '')}>
      <GlobeBackdrop />
      <TopBar activeView={activeView} currentMonth={currentMonth} onViewChange={setActiveView} onSearch={searchEvents}
        onFullscreen={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()} />
      {activeView === 'analysis' ? (
        <Suspense fallback={<div className="analysis-loading"><Spin /></div>}>
          <Intelligence cutoff={cutoff} theater={filter.theater} onSelect={id => selectEvent(id, true)} />
        </Suspense>
      ) : (
        <>
          <main className="dashboard orbit-dashboard">
            <LeftReportPanel items={visible} selectedId={selected?.id} filter={filter} onFilter={setFilter} onSelect={selectEvent} />
            <MapView locationName={location.name} locationCoords={location.coords}
              currentMonth={currentMonth} mapStatus={mapStatus} layers={layers} onToggleLayer={toggleLayer}
              onRetry={() => window.location.reload()} onReturnHome={() => { map?.returnHome(); setLocation(overview); }}
              errors={[frontlines, tracks].filter(item => item.error)} inspection={inspection} onDismissInspection={() => setInspection(null)} />
            <aside className="right-column orbit-desktop-dossier" aria-label="战役档案">
              <section className="panel orbit-dossier-panel">{dossier ?? <p>从地图或事件索引打开档案。</p>}</section>
            </aside>
            {selected && <Button className="orbit-mobile-open" onClick={() => setDrawerOpen(true)}>打开档案 · {selected.title}</Button>}
          </main>
          <Timeline value={currentMonth} onChange={setCurrentMonth} events={filtered} eventCount={visible.length} />
          <MobileDossier open={Boolean(selected && drawerOpen)} onClose={() => setDrawerOpen(false)}>{dossier}</MobileDossier>
        </>
      )}
    </div>
  );
}

function MobileDossier({ open, onClose, children }) {
  const query = '(max-width: 760px)';
  const [mobile, setMobile] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return mobile ? <Drawer title="历史档案" placement="bottom" height="82dvh" open={open} onClose={onClose} destroyOnHidden>{children}</Drawer> : null;
}
