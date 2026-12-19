import { App as AntdApp, Button, Drawer, Spin } from 'antd';
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { events, eventById, firstMonth, intersectsMonth, lastMonth, monthAt, monthEnd, monthNumber } from './data/orbit.js';
import { changesInMonth } from '../assets/world/historical/territorial-changes.js';
import { useOrbitData } from './data/useOrbitData.js';
import LeftReportPanel from './components/LeftReportPanel.jsx';
import BootSequence from './components/BootSequence.jsx';
import CommandBrief from './components/CommandBrief.jsx';
import CountryDossier from './components/CountryDossier.jsx';
import MapView, { GlobeBackdrop } from './components/MapView.jsx';
import Timeline from './components/Timeline.jsx';
import TopBar from './components/TopBar.jsx';
import { getAudioPreferences, playUiSound, setMusicScene, setAudioPreferences as applyAudioPreferences } from './audio/audioEngine.js';
import { storyStops } from './data/story.js';
import { searchEventIds } from './data/search.js';

const Dossier = lazy(() => import('./components/Dossier.jsx'));
const Intelligence = lazy(() => import('./components/Intelligence.jsx'));
const IntelMode = lazy(() => import('./components/IntelMode.jsx'));
const IntelWorkbench = lazy(() => import('./components/IntelWorkbench.jsx'));
const CompareModal = lazy(() => import('./components/CompareModal.jsx'));
const StoryPanel = lazy(() => import('./components/StoryPanel.jsx'));
const initialMonth = '1944-06';
// 统一战略地图：默认同时呈现国界、战线、部队与战略设施，
// 由右侧图层轨道逐项关闭，不再用四种预设替用户过滤内容。
const initialLayers = {
  events: true, zones: false, strategic: true, unitLabels: true,
  operationArrows: true, borders: true, highResolution: true,
  frontlines: true, tracks: true, controlZones: false, graticule: false,
  ...window.ORBIT_MAP_API?.initialLayers()
};
const overview = { name: '欧洲总览', coords: '51.0° N · 18.0° E' };
// 分享链接只携带月份、事件和地图着色，刷新或换设备打开即可回到同一截面。
const initialParams = new URLSearchParams(window.location.search);
const urlMonth = initialParams.get('m');
const urlEventId = initialParams.get('e');
const urlFill = initialParams.get('f');
const initialEvent = urlEventId && eventById.get(urlEventId);
const initialFillMode = urlFill === 'neutral' ? 'neutral' : 'faction';
// 旧分享链接可能指向 1937 年之前；落到区间外时夹到最近的档案边界，
// 不再退回默认月份，避免打开链接后突然跳到 1944 年。
const initialUrlMonth = /^\d{4}-\d{2}$/.test(urlMonth ?? '')
  ? (urlMonth < firstMonth ? firstMonth : urlMonth > lastMonth ? lastMonth : urlMonth)
  : initialEvent?.time.slice(0, 7) ?? initialMonth;
// 左右栏宽度保存在本地；拖动过程中只写 CSS 变量，松手后才落盘。
const PANEL_STORAGE_KEY = 'orbit.panel-widths';
const PANEL_MIN_LEFT = 210;
const PANEL_MIN_RIGHT = 230;
const PANEL_STEP = 18;

function clampValue(value, low, high) {
  return Math.max(low, Math.min(Math.max(low, high), value));
}

function panelMapMinimum(total) {
  return Math.max(260, Math.min(520, total * 0.3));
}

function measurePanelLayout(dashboard) {
  const left = dashboard.querySelector('.left-column')?.getBoundingClientRect().width ?? 0;
  const right = dashboard.querySelector('.right-column')?.getBoundingClientRect().width ?? 0;
  const gap = parseFloat(getComputedStyle(dashboard).columnGap) || 14;
  return { left, right, gap, total: dashboard.clientWidth };
}

function readSavedPanelWidths() {
  try {
    const saved = JSON.parse(localStorage.getItem(PANEL_STORAGE_KEY) ?? 'null');
    if (Number.isFinite(saved?.left) && Number.isFinite(saved?.right) && saved.left > 0 && saved.right > 0) {
      return { left: Math.round(saved.left), right: Math.round(saved.right) };
    }
  } catch {
    // 本地记录缺失或损坏时回退到响应式默认宽度。
  }
  return { left: null, right: null };
}

export default function App() {
  const [urlParams, setUrlParams] = useSearchParams();
  const [activeView, setActiveView] = useState('situation');
  const [currentMonth, setCurrentMonth] = useState(initialUrlMonth);
  const [selectedId, setSelectedId] = useState(initialEvent?.id ?? '');
  const [filter, setFilter] = useState({ kind: 'all', theater: '', faction: '', query: '' });
  const [layers, setLayers] = useState(initialLayers);
  const [fillMode, setFillMode] = useState(initialFillMode);
  const [mapStatus, setMapStatus] = useState('正在初始化地球');
  const [mapReady, setMapReady] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(Boolean(initialEvent));
  const [location, setLocation] = useState(initialEvent
    ? { name: initialEvent.place, coords: initialEvent.coords?.map(value => value.toFixed(2) + '°').join(' / ') ?? '地点未定位' }
    : overview);
  const [inspection, setInspection] = useState(null);
  const [country, setCountry] = useState(null);
  const currentMonthRef = useRef(currentMonth);
  currentMonthRef.current = currentMonth;
  const [compareOpen, setCompareOpen] = useState(false);
  const [compareStart, setCompareStart] = useState(monthAt(monthNumber(initialMonth) - 6));
  const [compareEnd, setCompareEnd] = useState(initialMonth);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [storyIndex, setStoryIndex] = useState(-1);
  const [audioPreferences, setAudioPreferences] = useState(getAudioPreferences);
  const [panelWidths, setPanelWidths] = useState(readSavedPanelWidths);
  const [intelOpen, setIntelOpen] = useState(false);
  const [intelCaseId, setIntelCaseId] = useState('');
  const [intelCase, setIntelCase] = useState(null);
  const [intelLoadError, setIntelLoadError] = useState(false);
  const dashboardRef = useRef(null);
  const resizeFrame = useRef(0);
  const { message } = AntdApp.useApp();
  const map = window.ORBIT_MAP_API;
  const frontlines = useOrbitData(layers.frontlines ? 'frontlines.json' : null);
  const tracks = useOrbitData(layers.tracks ? 'tracks.json' : null);
  const leaders = useOrbitData('leaders.json');
  const strategic = useOrbitData(layers.strategic ? 'strategic.json' : null);
  const flyTo = useRef('');
  const search = filter.query.trim();
  const searchMatches = useMemo(() => new Set(searchEventIds(search)), [search]);
  const filtered = useMemo(() => events.filter(event =>
    (filter.kind === 'all' || (filter.kind === 'featured' ? event.featured : filter.kind === event.kind)) &&
    (!filter.theater || filter.theater === event.regionId) &&
    (!filter.faction || event.factions.includes(filter.faction)) &&
    (!search || searchMatches.has(event.id))
  ), [filter.kind, filter.theater, filter.faction, search, searchMatches]);
  const visible = useMemo(() => filtered.filter(event => intersectsMonth(event, currentMonth)), [filtered, currentMonth]);
  // 选中的事件不受预设类型限制：故事模式和国家档案会跨类别跳转，
  // 档案与地图标记必须继续跟随当前选择，否则会出现“点了但打不开”的空档。
  const selectedEvent = selectedId ? eventById.get(selectedId) : null;
  const selected = selectedEvent && intersectsMonth(selectedEvent, currentMonth) ? selectedEvent : undefined;
  const visibleReports = useMemo(() => selected && !visible.includes(selected) ? [...visible, selected] : visible, [visible, selected]);
  const cutoff = monthEnd(currentMonth);
  const monthSummary = useMemo(() => {
    const monthEvents = filtered.filter(event => event.time.slice(0, 7) === currentMonth);
    return {
      total: monthEvents.length,
      battles: monthEvents.filter(event => event.kind === 'battle' || event.kind === 'operation').length,
      ongoing: visible.length,
      fronts: (frontlines.data ?? []).filter(front => front.segments?.some(segment => segment.date.slice(0, 7) === currentMonth)).length,
      changes: changesInMonth(currentMonth).length
    };
  }, [currentMonth, filtered, frontlines.data, visible.length]);
  const related = useMemo(() => {
    if (!selected) return [];
    const center = monthNumber(selected.time.slice(0, 7));
    return events.filter(event => event.id !== selected.id && event.regionId === selected.regionId &&
      Math.abs(monthNumber(event.time.slice(0, 7)) - center) <= 3)
      .sort((left, right) => left.time.localeCompare(right.time)).slice(0, 6);
  }, [selected]);

  useEffect(() => {
    const handleClick = event => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest('[data-sound-control="true"]')) return;
      if (target.closest('.timeline-play')) return playUiSound('playback');
      if (target.closest('.map-tool')) return playUiSound('layer');
      if (target.closest('.orbit-event')) return playUiSound('select');
      if (target.closest('.timeline input[type="range"]')) return playUiSound('scrub');
      if (target.closest('.view-switcher, .ant-segmented, .ant-select-item')) return playUiSound('navigation');
      if (target.closest('button, a, [role="button"]')) playUiSound('action');
    };
    const handleHotkey = event => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const key = event.key.toLowerCase();
      if (!['h', 'l', 'a', 's', 'e', 'b', 't'].includes(key)) return;
      const target = event.target;
      if (target instanceof HTMLElement && (
        target.isContentEditable || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' ||
        (target.tagName === 'INPUT' && !['radio', 'checkbox', 'button', 'submit', 'range'].includes(target.type))
      )) return;
      playUiSound(key === 'h' ? 'action' : 'layer');
    };
    const handleMapSelection = () => playUiSound('select');
    document.addEventListener('click', handleClick, true);
    window.addEventListener('keydown', handleHotkey, true);
    window.addEventListener('orbit:select-report', handleMapSelection);
    return () => {
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('keydown', handleHotkey, true);
      window.removeEventListener('orbit:select-report', handleMapSelection);
    };
  }, []);

  useEffect(() => {
    setMusicScene(playing ? 'playback' : activeView);
  }, [activeView, playing]);

  function updateAudioPreferences(patch) {
    const updated = applyAudioPreferences({ ...audioPreferences, ...patch });
    setAudioPreferences(updated);
  }

  useEffect(() => {
    let active = true;
    function handleSelection({ detail }) {
      setSelectedId(detail.id);
      setDrawerOpen(true);
      setCountry(null);
      setLocation({ name: detail.place, coords: detail.coords.map(value => value.toFixed(2) + '°').join(' / ') });
    }
    const handleStatus = event => setMapStatus(event.detail);
    const handleInspection = event => {
      const detail = event.detail ?? {};
      const leaderRows = leaders.data ?? [];
      const commanderRecords = (detail.commanders ?? []).map(person => ({
        ...leaderRows.find(row => row.slug === person.slug), ...person
      }));
      const leader = leaderRows.find(row => row.slug === detail.personSlug);
      setInspection({ ...detail, commanders: commanderRecords, person: leader ?? null });
    };
    const handleCountry = event => {
      setCountry(event.detail ?? null);
      setInspection(event.detail?.leaderSlug ? {
        personSlug: event.detail.leaderSlug,
        name: event.detail.nameZh + ' · 国家领导人',
        date: currentMonthRef.current,
        source: '历史国家档案'
      } : null);
      if (event.detail) {
        setDrawerOpen(true);
        setIntelOpen(false);
        map?.clearIntelCase?.();
      }
    };
    window.addEventListener('orbit:select-report', handleSelection);
    window.addEventListener('orbit:map-status', handleStatus);
    window.addEventListener('orbit:inspect-layer', handleInspection);
    window.addEventListener('orbit:select-country', handleCountry);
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
      window.removeEventListener('orbit:select-country', handleCountry);
    };
    }, [map, leaders.data]);

  useEffect(() => {
    map?.setTimeCutoff(cutoff + 'T23:59:59Z');
    map?.setVisibleReports(visibleReports.map(event => event.id));
  }, [map, cutoff, visibleReports]);

  useEffect(() => {
    if (!mapReady) return;
    // 分享链接可能带着非默认预设，地图就绪后一次性同步到 Cesium。
    for (const [name, enabled] of Object.entries(layers)) map?.setLayer(name, enabled);
    map?.setAtlasFillMode?.(fillMode);
  }, [map, mapReady]);

  useEffect(() => {
    if (!intelOpen || !intelCaseId) return;
    let active = true;
    import('./data/intel/index.js').then(({ intelCaseById }) => {
      if (active) setIntelCase(intelCaseById.get(intelCaseId) ?? null);
    }).catch(() => {
      if (active) setIntelLoadError(true);
    });
    return () => { active = false; };
  }, [intelOpen, intelCaseId]);

  useEffect(() => {
    if (!mapReady) return;
    if (intelOpen && intelCase) map?.showIntelCase?.(intelCase);
    else map?.clearIntelCase?.();
  }, [map, mapReady, intelOpen, intelCase]);

  useEffect(() => {
    // 保留情报工作台写入的 wm/wsrc/wsec 等参数，月份与选中的变化不应把它们冲掉。
    const next = new URLSearchParams(urlParams);
    next.set('m', currentMonth);
    if (selectedId) next.set('e', selectedId); else next.delete('e');
    if (fillMode === 'neutral') next.set('f', 'neutral'); else next.delete('f');
    next.delete('p');
    if (next.toString() !== urlParams.toString()) setUrlParams(next, { replace: true });
  }, [currentMonth, selectedId, fillMode, urlParams, setUrlParams]);

  useEffect(() => {
    if (!mapReady) return;
    const fly = Boolean(selected && flyTo.current === selected.id && activeView === 'situation');
    map?.selectReport(selected?.id, fly, false);
    if (fly) flyTo.current = '';
  }, [map, mapReady, selected, activeView]);

  useEffect(() => {
    // 播放状态交给 Cesium：播放时疆域淡化和战线滑动会占用接近整月的间隔。
    map?.setPlayback?.({ playing, speed });
  }, [map, playing, speed]);

  useEffect(() => {
    if (activeView !== 'situation') return undefined;
    const dashboard = dashboardRef.current;
    if (!dashboard || !panelWidths.left || !panelWidths.right) return undefined;
    // 窗口变窄时按比例回收两侧宽度，保证地图始终留有可读区域。
    const fit = () => {
      const gap = parseFloat(getComputedStyle(dashboard).columnGap) || 14;
      const available = Math.max(0, dashboard.clientWidth - gap * 2 - panelMapMinimum(dashboard.clientWidth));
      let { left, right } = panelWidths;
      if (left + right > available) {
        const ratio = available / Math.max(1, left + right);
        left = Math.max(PANEL_MIN_LEFT, Math.round(left * ratio));
        right = Math.max(PANEL_MIN_RIGHT, Math.round(right * ratio));
      }
      dashboard.style.setProperty('--orbit-left-width', left + 'px');
      dashboard.style.setProperty('--orbit-right-width', right + 'px');
      scheduleMapResize();
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [panelWidths, activeView]);

  useEffect(() => {
    if (!mapReady) return undefined;
    // 拖动时间轴时合并连续更新，避免每个月都重建整批 Cesium 实体；
    // 播放时立即应用，保证动画有完整的月份间隔可用。
    const timer = setTimeout(() => {
      map?.setReplay({ cutoff, frontlines: frontlines.data ?? [], tracks: tracks.data ?? [], strategic: strategic.data, theater: filter.theater, faction: filter.faction });
      setInspection(null);
      setCountry(null);
    }, playing ? 0 : 90);
    return () => clearTimeout(timer);
  }, [map, mapReady, cutoff, frontlines.data, tracks.data, strategic.data, layers.strategic, filter.theater, filter.faction, playing]);

  function openIntel(caseId) {
    if (!caseId) return;
    setIntelCase(null);
    setIntelLoadError(false);
    setIntelCaseId(caseId);
    setIntelOpen(true);
  }

  function closeIntel() {
    setIntelOpen(false);
    map?.clearIntelCase?.();
  }

  function selectEvent(id, jump = false) {
    const event = eventById.get(id);
    if (!event) return;
    if (jump) setFilter({ kind: 'all', theater: '', faction: '', query: '' });
    if (!intersectsMonth(event, currentMonth)) setCurrentMonth(event.time.slice(0, 7));
    flyTo.current = event.coords ? id : '';
    setActiveView('situation');
    setCountry(null);
    setSelectedId(id);
    setDrawerOpen(true);
    setLocation({ name: event.place, coords: event.coords?.map(value => value.toFixed(2) + '°').join(' / ') ?? '地点未定位' });
    if (mapReady && selected?.id === id && activeView === 'situation' && event.coords) {
      map.selectReport(id, true, false);
      flyTo.current = '';
    }
  }

  function goStory(index) {
    const stop = storyStops[index];
    if (!stop) return;
    setPlaying(false);
    setStoryIndex(index);
    setActiveView('situation');
    selectEvent(stop.eventId, true);
  }

  function startStory() {
    goStory(0);
  }

  async function shareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      message.success('已复制当前视图链接');
    } catch {
      message.info(window.location.href);
    }
  }

  function exportMap() {
    if (map?.exportPNG(currentMonth)) message.success('地图已导出为 PNG');
    else message.warning('地球尚未就绪，请稍后重试');
  }

  // 拖动侧栏时地图画布尺寸会连续变化；每帧只同步一次 Cesium，避免拖动卡顿。
  function scheduleMapResize() {
    if (resizeFrame.current) return;
    resizeFrame.current = requestAnimationFrame(() => {
      resizeFrame.current = 0;
      window.ORBIT_MAP_API?.resize?.();
    });
  }

  function applyPanelWidths(left, right) {
    const dashboard = dashboardRef.current;
    if (!dashboard) return;
    dashboard.style.setProperty('--orbit-left-width', Math.round(left) + 'px');
    dashboard.style.setProperty('--orbit-right-width', Math.round(right) + 'px');
    scheduleMapResize();
  }

  function commitPanelWidths() {
    const dashboard = dashboardRef.current;
    if (!dashboard) return;
    const { left, right } = measurePanelLayout(dashboard);
    if (left < PANEL_MIN_LEFT || right < PANEL_MIN_RIGHT) return;
    const rounded = { left: Math.round(left), right: Math.round(right) };
    setPanelWidths(rounded);
    try {
      localStorage.setItem(PANEL_STORAGE_KEY, JSON.stringify(rounded));
    } catch {
      // 隐私模式下无法写入，保持本次会话内的宽度即可。
    }
  }

  function resetPanelWidths() {
    const dashboard = dashboardRef.current;
    dashboard?.style.removeProperty('--orbit-left-width');
    dashboard?.style.removeProperty('--orbit-right-width');
    setPanelWidths({ left: null, right: null });
    try {
      localStorage.removeItem(PANEL_STORAGE_KEY);
    } catch {
      // 隐私模式下无法写入。
    }
    scheduleMapResize();
  }

  function searchEvents(query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return;
    const matches = searchEventIds(query).map(id => eventById.get(id)).filter(Boolean);
    const match = matches.find(event => event.title.toLowerCase() === normalized) ??
      matches.find(event => event.featured) ?? matches[0];
    if (match) selectEvent(match.id, true);
    else message.info('未找到匹配的历史事件');
  }

  const monthOptions = useMemo(() => {
    const start = monthNumber(firstMonth);
    const end = monthNumber(lastMonth);
    return Array.from({ length: end - start + 1 }, (_, index) => {
      const value = monthAt(start + index);
      return { value, label: value };
    });
  }, []);

  function openCompare() {
    setCompareStart(monthAt(Math.max(monthNumber(firstMonth), monthNumber(currentMonth) - 6)));
    setCompareEnd(currentMonth);
    setCompareOpen(true);
  }

  function toggleLayer(name) {
    const enabled = !layers[name];
    setLayers({ ...layers, [name]: enabled });
    map?.setLayer(name, enabled);
  }

  function changeFillMode(mode) {
    setFillMode(mode);
    map?.setAtlasFillMode?.(mode);
  }

  const dossier = selected && <Suspense fallback={<Spin size="small" />}>
    <Dossier key={selected.id} event={selected} cutoff={cutoff} related={related}
      onSelect={id => selectEvent(id, true)} onOpenIntel={openIntel} />
  </Suspense>;
  const dashboardStyle = panelWidths.left && panelWidths.right
    ? { '--orbit-left-width': panelWidths.left + 'px', '--orbit-right-width': panelWidths.right + 'px' }
    : undefined;
  const layerCount = Object.values(layers).filter(Boolean).length;
  const mapFailed = !mapReady && /失败/.test(mapStatus);

  return (
    <div className={'app-shell' + (activeView !== 'situation' ? ' analysis-mode' : '') + (mapReady ? ' is-live' : '')}>
      <GlobeBackdrop />
      <BootSequence ready={mapReady} failed={mapFailed} />
      <TopBar activeView={activeView} currentMonth={currentMonth} layerCount={layerCount}
        audioPreferences={audioPreferences} onAudioChange={updateAudioPreferences}
        onViewChange={setActiveView} onSearch={searchEvents}
        onStory={startStory} onShare={shareLink} onExport={exportMap}
        onFullscreen={() => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()} />
      {activeView === 'analysis' ? (
        <Suspense fallback={<div className="analysis-loading"><Spin /></div>}>
          <Intelligence cutoff={cutoff} theater={filter.theater} onSelect={id => selectEvent(id, true)} />
        </Suspense>
      ) : activeView === 'intel' ? (
        <Suspense fallback={<div className="analysis-loading"><Spin /></div>}>
          <IntelMode onOpenCase={openIntel} />
        </Suspense>
      ) : (
        <>
          <main className="dashboard orbit-dashboard" ref={dashboardRef} style={dashboardStyle}>
            <LeftReportPanel items={visible} selectedId={selected?.id} filter={filter} onFilter={setFilter} onSelect={selectEvent} />
            <MapView locationName={location.name} locationCoords={location.coords}
              currentMonth={currentMonth} mapStatus={mapStatus} layers={layers} onToggleLayer={toggleLayer} monthSummary={monthSummary}
              fillMode={fillMode} onFillMode={changeFillMode}
              onRetry={() => window.location.reload()} onReturnHome={() => { map?.returnHome(); setLocation(overview); }}
              errors={[frontlines, tracks].filter(item => item.error)} inspection={inspection} onDismissInspection={() => setInspection(null)} />
            <aside className="right-column orbit-desktop-dossier" aria-label={country ? '国家档案' : '战役档案'}>
              <section className="panel orbit-dossier-panel">
                {country
                  ? <CountryDossier country={country} currentMonth={currentMonth} cutoff={cutoff} onSelect={id => selectEvent(id, true)} onClose={() => setCountry(null)} />
                  : dossier ?? <CommandBrief month={currentMonth} summary={monthSummary} items={visibleReports}
                    events={filtered} onSelect={id => selectEvent(id, true)} onCompare={openCompare} onStory={startStory} />}
              </section>
            </aside>
            {(country || selected) && <Button className="orbit-mobile-open" onClick={() => setDrawerOpen(true)}>
              打开{country ? '国家' : ''}档案 · {country?.nameZh ?? selected?.title}
            </Button>}
            <PanelResizer side="left" dashboardRef={dashboardRef}
              onResize={applyPanelWidths} onCommit={commitPanelWidths} onReset={resetPanelWidths} />
            <PanelResizer side="right" dashboardRef={dashboardRef}
              onResize={applyPanelWidths} onCommit={commitPanelWidths} onReset={resetPanelWidths} />
          </main>
          {storyIndex >= 0 && <Suspense fallback={null}>
            <StoryPanel stops={storyStops} index={storyIndex} onPrev={() => goStory(storyIndex - 1)}
              onNext={() => goStory(storyIndex + 1)} onJump={goStory} onClose={() => setStoryIndex(-1)} />
          </Suspense>}
          <Timeline value={currentMonth} onChange={setCurrentMonth} events={filtered} eventCount={visibleReports.length} onCompare={openCompare}
            frontlines={frontlines.data ?? []} playing={playing} speed={speed} onPlayingChange={setPlaying} onSpeedChange={setSpeed} />
          {compareOpen && <Suspense fallback={null}>
            <CompareModal open onClose={() => setCompareOpen(false)} start={compareStart} end={compareEnd}
              onStart={setCompareStart} onEnd={setCompareEnd} months={monthOptions} events={events} frontlines={frontlines.data ?? []} />
          </Suspense>}
          <MobileDossier open={Boolean((country || selected) && drawerOpen)} title={country ? '国家档案' : '历史档案'} onClose={() => setDrawerOpen(false)}>
            {country
              ? <CountryDossier country={country} currentMonth={currentMonth} cutoff={cutoff} onSelect={id => selectEvent(id, true)} onClose={() => setCountry(null)} />
              : dossier}
          </MobileDossier>
        </>
      )}
      <Drawer open={intelOpen} onClose={closeIntel} placement="right" width="min(920px, 100vw)"
        rootClassName="orbit-intel-drawer" styles={{ body: { padding: 0 } }} closable={false} destroyOnHidden>
        <Suspense fallback={<div className="orbit-intel-loading"><Spin /></div>}>
          {intelCase ? <IntelWorkbench caseData={intelCase} onClose={closeIntel} /> : intelOpen && <div className="orbit-intel-loading">{intelLoadError ? <span>卷宗载入失败，请关闭后重试</span> : <Spin />}</div>}
        </Suspense>
      </Drawer>
    </div>
  );
}

// 侧栏拖拽手柄位于网格间隙内：拖动时直接修改变量，松手或按键后才持久化。
function PanelResizer({ side, dashboardRef, onResize, onCommit, onReset }) {
  const drag = useRef(null);

  function slide(base, delta) {
    const available = Math.max(0, base.total - base.gap * 2 - panelMapMinimum(base.total));
    if (side === 'left') {
      onResize(clampValue(base.left + delta, PANEL_MIN_LEFT, available - base.right), base.right);
    } else {
      onResize(base.left, clampValue(base.right - delta, PANEL_MIN_RIGHT, available - base.left));
    }
  }

  function start(event) {
    if (event.button !== 0) return;
    const dashboard = dashboardRef.current;
    if (!dashboard) return;
    drag.current = { ...measurePanelLayout(dashboard), startX: event.clientX };
    event.currentTarget.setPointerCapture(event.pointerId);
    event.currentTarget.classList.add('dragging');
    event.preventDefault();
  }

  function move(event) {
    if (!drag.current) return;
    slide(drag.current, event.clientX - drag.current.startX);
  }

  function finish(event) {
    if (!drag.current) return;
    drag.current = null;
    event.currentTarget.classList.remove('dragging');
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    onCommit();
  }

  function keyDown(event) {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    const dashboard = dashboardRef.current;
    if (!dashboard) return;
    event.preventDefault();
    const step = (event.key === 'ArrowLeft' ? -1 : 1) * (event.shiftKey ? PANEL_STEP * 4 : PANEL_STEP);
    slide(measurePanelLayout(dashboard), step);
    onCommit();
  }

  return (
    <div className={'panel-resizer ' + side} role="separator" aria-orientation="vertical" tabIndex={0}
      aria-label={side === 'left' ? '调整左侧栏宽度' : '调整右侧栏宽度'}
      title="拖动调整宽度 · 双击恢复默认"
      onPointerDown={start} onPointerMove={move} onPointerUp={finish} onPointerCancel={finish}
      onDoubleClick={onReset} onKeyDown={keyDown}>
      <span aria-hidden="true" />
    </div>
  );
}

function MobileDossier({ open, onClose, title = '历史档案', children }) {
  const query = '(max-width: 760px)';
  const [mobile, setMobile] = useState(() => matchMedia(query).matches);
  useEffect(() => {
    const media = matchMedia(query);
    const update = () => setMobile(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return mobile ? <Drawer title={title} placement="bottom" height="82dvh" open={open} onClose={onClose} destroyOnHidden>{children}</Drawer> : null;
}
