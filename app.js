import { atlasLabelData, atlasOccupations, atlasShortNames, atlasTexture, atlasYearLabel, filterLandBordersForChanges, pointInRings } from './assets/world/historical/atlas-style.js';
import { atlasFaction, atlasFactionMeta, factionColor as factionCssColor, factionLabel } from './assets/world/historical/factions.js';
import { territorialChanges } from './assets/world/historical/territorial-changes.js';
import controlZoneData from './assets/world/historical/control_zones.json';
import { chineseHistoricalNames } from './src/data/historicalNames.js';
import { averageFrontlineShift, crossesDateLine, frontlinePointDistance, interpolateFrontline, offsetFrontline, resampleFrontline } from './src/map/frontlineGeometry.js';
import { interpolateLine, matchBorderLines, resampleLine } from './src/map/borderGeometry.js';
import { zonesForMonth } from './src/map/controlZones.js';
import { AIRFIELD_LABELS, PORT_LABELS, arrowMidpoint, controlAt, operationLabel, visibleStrategic } from './src/map/strategicSites.js';
import { nextSnapshotDate, playbackInterval, transitionDuration } from './src/map/playbackTiming.js';

// React supplies the shared report records before Cesium creates its entities.
let reports = [];

// 保存地图和页面当前状态。let 表示后续会改值，const 表示变量本身不重新赋值。
let viewer;
let visibleReports = new Set();
const featuredIds = new Set();
let markers;
let markerDetail;
const replayEntities = [];
// 情报卷宗的设施与来源站单独存放，关闭工作台时整体移除，不影响战线与事件实体。
const intelEntities = [];
const entities = new Map();
const layerState = {frontlines:true,tracks:true,unitLabels:true,events:true,zones:false,controlZones:false,strategic:true,operationArrows:true,borders:true,admin:true,graticule:false,highResolution:true};
// 地球背面的点、标签和光点不应透过球体出现。这里为带位置的实体维护一个
// “本来是否该显示”的状态，相机移动时再用椭球遮挡体统一剔除背面实体。
const horizonTracked = new Set();
const entityIntendedShow = new WeakMap();
let horizonOccluder = null;
const horizonLastCamera = new Cesium.Cartesian3();
let horizonLastCheck = 0;
function isOnNearSide(entity) {
  if (!horizonOccluder || !entity.position) return true;
  let position;
  try {
    position = entity.position.getValue(viewer?.clock?.currentTime);
  } catch {
    return true;
  }
  return !position || Cesium.Cartesian3.equals(position, Cesium.Cartesian3.ZERO) || horizonOccluder.isPointVisible(position);
}
function setShown(entity, show) {
  if (!entity) return;
  const intended = Boolean(show);
  entityIntendedShow.set(entity, intended);
  entity.show = intended && isOnNearSide(entity);
  if (entity.position) horizonTracked.add(entity);
}
function updateHorizonCulling(force = false) {
  if (!viewer) return;
  const camera = viewer.camera.positionWC;
  // 相机连续旋转时 postRender 每帧都会调用这里。把背面判断限制在约 8 Hz，
  // 既不会让地球背后的点长时间泄漏到正面，也不会在每次交互时遍历所有实体。
  const now = performance.now();
  if (!force && now - horizonLastCheck < 120) return;
  if (!force && Cesium.Cartesian3.distance(camera, horizonLastCamera) < 20000) return;
  horizonLastCheck = now;
  Cesium.Cartesian3.clone(camera, horizonLastCamera);
  horizonOccluder = new Cesium.EllipsoidalOccluder(Cesium.Ellipsoid.WGS84, camera);
  let changed = false;
  for (const entity of horizonTracked) {
    const intended = entityIntendedShow.get(entity);
    if (intended === undefined) continue;
    const visible = intended && isOnNearSide(entity);
    if (entity.show !== visible) {
      entity.show = visible;
      changed = true;
    }
  }
  if (changed) viewer.scene.requestRender();
}
// 地形使用椭球（海拔恒为 0），所以战线、轨迹和范围面不需要贴地分类。
// 统一抬到地表上方几十米，既避免 z-fighting，也跳过代价很高的 ground primitive 分类通道。
const SURFACE_LINE_HEIGHT = 70;
const SURFACE_POLYGON_HEIGHT = 110;
function surfaceLinePositions(flatLngLat, height = SURFACE_LINE_HEIGHT) {
  const values = new Array((flatLngLat.length / 2) * 3);
  for (let index = 0, out = 0; index < flatLngLat.length; index += 2, out += 3) {
    values[out] = flatLngLat[index];
    values[out + 1] = flatLngLat[index + 1];
    values[out + 2] = height;
  }
  return Cesium.Cartesian3.fromDegreesArrayHeights(values);
}
let historicalBoundaryLayers=[];
let historicalFactionMarkers=[];
let historicalBorderLines=[];
// 国界集合的稳定标识：快照编号 + 生效中的兼并/占领区。
// 相同的标识直接复用现有矢量折线，避免每次换月都重建整批地面图元。
let historicalBorderKey;
// 纹理的视觉状态：同一组国界、阵营和占领关系可以复用上个月的贴图，
// 避免播放时每个月都重新栅格化整张 3072×1536 画布。
let historicalFillKey;
let historicalBorderDebug;
let borderAnimation=null;
let borderAnimationFrame=0;
let borderAnimationEntities=[];
let historicalBoundaryData;
let historicalDataRequest;
let historicalBuildSequence=0;
// 月份回放会反复经过同一截面；缓存最近绘制的地图纹理，避免重复栅格化 3072×1536 画布。
const historicalTextureCache=new Map();
// 每张 3072×1536 画布约占 19 MB；缓存太多会把显存吃满并引发纹理换入换出。
const historicalTextureCacheLimit=4;
let replayAnimationFrame=0;
let frontlineAnimations=[];
// 控制带是多边形，逐帧重建 hierarchy 会反复三角化，代价远高于折线。
// 这里改用静态多边形，只在动画中按固定间隔更新一次，静止时完全不重建。
let frontlineBandSlots=[];
// 记录每条战线当前画面上的插值位置。若下个月份在上一段动画结束前到达，
// 下一段就从这里继续，而不是跳回上一历史节点再重新滑动。
const frontlineLivePoints=new Map();
// 播放状态由时间轴同步过来：播放时把交叉淡化与战线动画拉长到接近整月间隔，
// 让疆域和前线在整个月份之间连续移动，而不是每月闪断一次。
let playbackState={playing:false,speed:1};
let lastReplayInput;
let historicalLabels=[];
// 国名 billboard 按国家名复用。逐月删除再添加会让 Cesium 的纹理图集
// 反复回收同一张画布，播放一段时间后标签会变成黑色方块；保留 billboard、
// 只更新 image / position，可以避免图集失效，也减少每月的实体增删。
const historicalNamePool=new Map();
let historicalNames;
let historicalTint;
let historicalFadingTint;
let historicalTintFadeFrame=0;
let historicalFadeDebug;
let historicalBuildTiming={textureMs:null,providerMs:null};
let historicalRenderKey;
// 国家填色分两种语义：neutral 只表示陆地，faction 表示政府阵营。
// 默认中性，避免把装饰性国名配色误读为政治阵营。
let atlasFillMode='neutral';
let reportHighlight;
let selectedMapReport;
let reportFlightToken=0;
// 导出时不再长期开启 preserveDrawingBuffer，而是在下一帧渲染结束、画布内容还有效时回读。
let pendingExport;
let highResolutionLayer;
let closeUpImageryLayer;
let globeInitialization;
let graticuleLayer;
let currentHistoryYear=1945;
let currentHistorySnapshot='';
let currentHistoryFeatures=[];
const globalView = {longitude:25,latitude:43,height:19500000};
const openingView = {longitude:18,latitude:51,height:7200000};
const colors = {military:'#b84c53',political:'#b47e37',humanitarian:'#348cb2',intel:'#8d90d4'};

// 创建 Cesium 地球，并一次性准备好底图、影像、相机和地图上的对象。
function initGlobe(){
  if(globeInitialization)return globeInitialization;
  if(viewer)return Promise.resolve(viewer);
  globeInitialization=initGlobeOnce().finally(()=>{globeInitialization=null;});
  return globeInitialization;
}

// 地表纹理承担主要质感，星空填充画布空域；关闭大气雾化以保持边缘与地图细节清晰。
function setupSceneGrade(){
  const scene = viewer?.scene;
  if (!scene?.postProcessStages) return;
  try {
    if (scene.postProcessStages.fxaa) scene.postProcessStages.fxaa.enabled = true;
    scene.skyAtmosphere.show = false;
    scene.globe.showGroundAtmosphere = false;
    // 软件渲染和自动化环境仍然记录标记，供播放分辨率与光点静态化使用。
    let softwareRenderer = Boolean(navigator.webdriver);
    try {
      const gl = scene.context?._gl;
      const debugInfo = gl?.getExtension('WEBGL_debug_renderer_info');
      const renderer = debugInfo ? String(gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL)) : '';
      if (/swiftshader|llvmpipe|software/i.test(renderer)) softwareRenderer = true;
    } catch {
      // 无法读取渲染器名称时按正常 GPU 处理。
    }
    softwareScene = softwareRenderer;
    scene.requestRender();
  } catch (error) {
    // 后处理失败时保留原始影像，地图本身仍可正常使用。
    console.warn('ORBIT scene grade unavailable:', error);
  }
}

async function initGlobeOnce(){
  if(!window.Cesium){updateMapStatus('本地 CesiumJS 加载失败');return;}
  Cesium.Ion.defaultAccessToken = undefined;
  // NASA 瓦片的每级行列数不是常见的 2 倍关系，这里按 NASA 的矩阵设置。
  const highResolutionTilingScheme=new Cesium.GeographicTilingScheme();
  const tileMatrixWidths=[2,3,5,10,20,40,80,160];
  const tileMatrixHeights=[1,2,3,5,10,20,40,80];
  highResolutionTilingScheme.getNumberOfXTilesAtLevel=level=>tileMatrixWidths[level];
  highResolutionTilingScheme.getNumberOfYTilesAtLevel=level=>tileMatrixHeights[level];
  let baseImagery;
  try{
    baseImagery=await Cesium.SingleTileImageryProvider.fromUrl('./assets/world/atlas-relief.jpg')
      .catch(()=>Cesium.SingleTileImageryProvider.fromUrl('./assets/world/earth_daymap_8k.jpg'));
  }catch(error){
    console.error('Local Earth imagery could not be loaded.',error);
    updateMapStatus('8K 本地影像加载失败');
    return;
  }
  // 本地瓦片覆盖 0–5 级；更近的细节由在线 Esri 影像补足。
  const highResolutionProvider=new Cesium.UrlTemplateImageryProvider({
    url:'./assets/world/blue-marble/500m/{z}/{y}/{x}.jpg',
    tilingScheme:highResolutionTilingScheme,
    tileWidth:512,
    tileHeight:512,
    minimumLevel:3,
    maximumLevel:5,
    credit:'NASA GIBS · Blue Marble (MODIS)'
  });
  // 第一层是全球底图，后面再叠加更清晰的影像图层。
  // 保持战情图的冷色基调，同时让本地卫星纹理与地形阴影能够透过历史阵营色。
  const baseLayer=new Cesium.ImageryLayer(baseImagery);
  // 钢铁雄心式战略地图：地形要亮得起来、颜色分得开，文字和国界才不会糊。
  baseLayer.brightness=.96;
  baseLayer.contrast=1.12;
  baseLayer.saturation=.78;
  baseLayer.gamma=1;
  try{
    viewer = new Cesium.Viewer('cesiumContainer',{
      baseLayer,
      terrainProvider:new Cesium.EllipsoidTerrainProvider(),
      baseLayerPicker:false,geocoder:false,homeButton:false,sceneModePicker:false,
      navigationHelpButton:false,animation:false,timeline:false,fullscreenButton:false,
      infoBox:false,selectionIndicator:false,shouldAnimate:false,requestRenderMode:true,
      maximumRenderTimeChange:Number.POSITIVE_INFINITY,
      // 4× MSAA 对国界折线帮助有限，却会让每帧多采样一倍以上；2× 配合 FXAA
      // 已能保持线条干净，也显著降低集显和软件渲染的填充压力。
      msaaSamples:2,
      scene3DOnly:true,useBrowserRecommendedResolution:false
    });
  }catch(error){
    console.error('Cesium could not initialize.',error);
    updateMapStatus('三维地球初始化失败');
    return;
  }
  // 供端到端测试和调试读取地图对象；业务代码仍通过 ORBIT_MAP_API 操作。
  window.__ORBIT_VIEWER__=viewer;
  // 统一设置地球外观、相机范围和交互惯性。
  viewer.scene.globe.enableLighting=false;
  viewer.scene.globe.maximumScreenSpaceError=1.6;
  // 1200 会让相机移动时缓存大量不再需要的瓦片；800 足够覆盖回看路径，
  // 也能明显降低显存与纹理上传压力。
  viewer.scene.globe.tileCacheSize=800;
  viewer.resolutionScale=baseResolutionScale();
  viewer.scene.moon.show=false;
  viewer.scene.globe.baseColor=Cesium.Color.fromCssColorString('#173047');
  viewer.scene.globe.showGroundAtmosphere=false;
  viewer.scene.skyAtmosphere.show=false;
  // Cesium 自带的 Tycho 星场提供克制的太空背景，不覆盖地球或战情标记。
  viewer.scene.skyBox=new Cesium.SkyBox({sources:{
    positiveX:'./assets/cesium/Assets/Textures/SkyBox/tycho2t3_80_px.jpg',
    negativeX:'./assets/cesium/Assets/Textures/SkyBox/tycho2t3_80_mx.jpg',
    positiveY:'./assets/cesium/Assets/Textures/SkyBox/tycho2t3_80_py.jpg',
    negativeY:'./assets/cesium/Assets/Textures/SkyBox/tycho2t3_80_my.jpg',
    positiveZ:'./assets/cesium/Assets/Textures/SkyBox/tycho2t3_80_pz.jpg',
    negativeZ:'./assets/cesium/Assets/Textures/SkyBox/tycho2t3_80_mz.jpg'
  }});
  // 清晰的战略地图不再使用全屏雾化：雾会把国界、标签和地形一起糊掉。
  // 深度感改由海面底色、边缘压暗和地表明暗关系提供。
  viewer.scene.fog.enabled=false;
  viewer.scene.backgroundColor=Cesium.Color.fromCssColorString('#030811');
  viewer.scene.screenSpaceCameraController.minimumZoomDistance=1800;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance=29000000;
  viewer.scene.screenSpaceCameraController.inertiaZoom=.35;
  viewer.scene.screenSpaceCameraController.inertiaTranslate=.45;
  viewer.scene.screenSpaceCameraController.inertiaSpin=.6;
  bindWheelZoom();
  setupSceneGrade();
  // NASA 影像覆盖全球中近景。瓦片缺失时 Cesium 仍可显示下面的 8K 底图。
  highResolutionLayer=new Cesium.ImageryLayer(highResolutionProvider);
  highResolutionLayer.brightness=.96;
  highResolutionLayer.contrast=1.18;
  highResolutionLayer.saturation=.78;
  highResolutionLayer.gamma=1;
  viewer.imageryLayers.add(highResolutionLayer);
  highResolutionLayer.show=layerState.highResolution;
  let imageryErrors=0;
  highResolutionProvider.errorEvent.addEventListener((error)=>{
    error.retry=false;
    imageryErrors++;
    if(imageryErrors===1)updateMapStatus('高清本地瓦片尚未齐全 · 缺失区域以 8K 地表补齐');
  });
  // Esri 提供更近距离的在线卫星影像，只在相机靠近地面时显示。
  const closeUpProvider=new Cesium.UrlTemplateImageryProvider({
    url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    tilingScheme:new Cesium.WebMercatorTilingScheme(),
    tileWidth:256,
    tileHeight:256,
    minimumLevel:0,
    maximumLevel:19,
    credit:'Esri · World Imagery'
  });
  closeUpImageryLayer=new Cesium.ImageryLayer(closeUpProvider);
  closeUpImageryLayer.alpha=.72;
  closeUpImageryLayer.brightness=.87;
  closeUpImageryLayer.contrast=1.2;
  closeUpImageryLayer.saturation=.6;
  closeUpImageryLayer.gamma=.98;
  closeUpImageryLayer.show=false;
  viewer.imageryLayers.add(closeUpImageryLayer);
  closeUpProvider.errorEvent.addEventListener(error=>{
    error.retry=false;
    updateMapStatus('在线高清影像不可用 · 显示本地地表影像');
  });
  // 设置初始全球视角，注册相机变化监听，再创建标记和国家名称。
  viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(openingView.longitude,openingView.latitude,openingView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0}});
  historicalNames = viewer.scene.primitives.add(new Cesium.BillboardCollection({scene:viewer.scene}));
  historicalNamePool.clear();
  viewer.camera.percentageChanged=.012;
  viewer.camera.changed.addEventListener(updateCloseUpImagery);
  viewer.camera.changed.addEventListener(updateScaleBar);
  viewer.scene.postRender.addEventListener(updateCountryNameLabels);
  viewer.scene.postRender.addEventListener(updateAdminBoundaryVisibility);
  viewer.scene.postRender.addEventListener(() => updateHorizonCulling());
  viewer.scene.postRender.addEventListener(flushPendingExport);
  updateScaleBar();
  viewer.scene.postRender.addEventListener(() => {
    if (markerDetail !== (viewer.camera.positionCartographic.height < 3900000)) updateReportMarkers();
  });
  updateCloseUpImagery();
  addGraticule();await addReports();addFocusZones();
  setLayers();
  if(!currentHistorySnapshot)void updateHistoricalBoundaries(currentHistoryYear);
  viewer.screenSpaceEventHandler.setInputAction((movement)=>{
    const picked=viewer.scene.pick(movement.position);
    const hit = picked?.id;
    if (Array.isArray(hit)) {
      viewer.camera.flyToBoundingSphere(Cesium.BoundingSphere.fromPoints(hit.map(entity => entity.position.getValue(viewer.clock.currentTime))), {
        duration: 1.1, offset: new Cesium.HeadingPitchRange(0, -Math.PI / 2, Math.min(2800000, viewer.camera.positionCartographic.height / 2))
      });
    } else if (hit?.properties?.reportId) selectReport(hit.properties.reportId.getValue());
    else if (hit?.properties?.inspection) window.dispatchEvent(new CustomEvent('orbit:inspect-layer', { detail: hit.properties.inspection.getValue() }));
    else {
      const ray=viewer.camera.getPickRay(movement.position);
      const cartesian=ray&&viewer.scene.globe.pick(ray,viewer.scene);
      if(!cartesian)return;
      const cartographic=Cesium.Cartographic.fromCartesian(cartesian);
      const detail=describeCountry(Cesium.Math.toDegrees(cartographic.longitude),Cesium.Math.toDegrees(cartographic.latitude));
      window.dispatchEvent(new CustomEvent('orbit:select-country',{detail}));
    }
  },Cesium.ScreenSpaceEventType.LEFT_CLICK);
}
// 点击地图空白处时，根据经纬度反查当前月份的 CShapes 要素，
// 给出国家、占领状态、领土变更和境内事件，作为地图拾取的补充。
function describeCountry(longitude,latitude){
  if(!currentHistorySnapshot||!currentHistoryFeatures.length)return null;
  const feature=currentHistoryFeatures.find(item=>item.rings?.length&&pointInRings(longitude,latitude,item.rings));
  if(!feature)return null;
  const year=Number(currentHistorySnapshot.slice(0,4));
  const month=Number(currentHistorySnapshot.slice(4,6));
  const isoDate=currentHistorySnapshot.slice(0,4)+'-'+currentHistorySnapshot.slice(4,6)+'-'+currentHistorySnapshot.slice(6,8);
  const activeChanges=territorialChanges.filter(change=>currentHistorySnapshot>=change.from&&currentHistorySnapshot<=change.to);
  // 德奥合并、阿尔巴尼亚这类变更没有单独轮廓，按“变更涉及的国家”匹配；
  // 捷克变更带精确轮廓，只用点位判断，避免把整个捷克斯洛伐克都算成保护国。
  const annex=activeChanges.find(change=>{
    if(change.rings?.length&&pointInRings(longitude,latitude,change.rings))return true;
    if(change.id==='czech-annexation')return false;
    return change.countries?.includes(feature.name);
  });
  let nameZh=countryLabelInChinese(feature.name,year,month)||atlasShortNames[feature.name]||chineseHistoricalNames[feature.name]||feature.name;
  let status='主权国家',tone='sovereign',occupier='';
  const czechChange=activeChanges.find(change=>change.id==='czech-annexation');
  const czechSplit=feature.name==='Czechoslovakia'&&Boolean(czechChange);
  if(annex){
    occupier=atlasShortNames[annex.occupier]||annex.occupier;
    if(annex.id==='czech-annexation')nameZh='波希米亚-摩拉维亚';
    status=(annex.kind==='annex'?'已并入':'被占领 · ')+occupier;
    tone='annex';
  }else if(czechSplit){
    // CShapes 在 1939–1945 年仍把捷克与斯洛伐克作为同一个要素，这里按保护国轮廓拆分介绍。
    nameZh='斯洛伐克';
    status='德国盟邦政权';
    tone='occupied';
  }else{
    const range=atlasOccupations[feature.name]?.find(([from,to])=>currentHistorySnapshot>=from&&currentHistorySnapshot<=to);
    if(range){
      occupier=atlasShortNames[range[2]]||range[2];
      status='被'+occupier+'占领';
      tone='occupied';
    }
  }
  const inCzechLands=coords=>czechChange?.rings?.some(ring=>pointInRings(coords[0],coords[1],[ring]));
  const locatedEvents=reports
    .filter(report=>{
      if(!report.time||report.time>isoDate||report.coords?.length!==2)return false;
      if(annex?.rings?.length&&!annex.rings.some(ring=>pointInRings(report.coords[0],report.coords[1],[ring])))return false;
      if(czechSplit&&!annex&&inCzechLands(report.coords))return false;
      return pointInRings(report.coords[0],report.coords[1],feature.rings);
    });
  // 事件索引的坐标只表示事发地点；国家档案还需要把“德国”“苏联”等参演方
  // 关联的事件带进来，否则远距离战役会让国家档案看起来是空的。
  const actorNames=new Set([nameZh,atlasShortNames[feature.name],chineseHistoricalNames[feature.name],
    feature.name,feature.name.replace(/\s*\(.*$/,'')].filter(Boolean));
  // 事件的参战方写法并不统一，例如“德国（纳粹德国/第三帝国）”。
  // 用前缀匹配把同一国家的不同写法收拢，避免国家档案只剩精选条目。
  const actorMatches=actor=>[...actorNames].some(name=>actor===name||actor.startsWith(name)||name.startsWith(actor));
  const actorEvents=reports.filter(report=>report.time&&report.time<=isoDate&&
    (report.actors??[]).some(actorMatches));
  // 同一战役可能同时以精选条目、战役条目和行动条目出现，国家档案按标题与日期合并。
  const events=[...new Map([...locatedEvents,...actorEvents].map(report=>[report.title+'|'+report.time,report])).values()]
    .sort((left,right)=>left.time.localeCompare(right.time))
    .slice(-12).reverse()
    .map(report=>({id:report.id,title:report.title,time:report.time,kind:report.kind}));
  const changes=activeChanges
    .filter(change=>change.countries?.includes(feature.name)||(change.rings?.length&&pointInRings(longitude,latitude,change.rings)))
    .filter(change=>!(czechSplit&&!annex&&change.id==='czech-annexation'))
    .map(change=>({id:change.id,label:change.shortLabel??change.label,from:change.from,source:change.source}));
  const leaderSlug=({
    'Germany (Prussia)':'hitler','Austria':'hitler','Czechoslovakia':'hitler',
    'Poland':'sikorski','France':'de_gaulle','United Kingdom':'churchill',
    'United States of America':'roosevelt','Russia (Soviet Union)':'stalin',
    'Italy':'mussolini','Japan':'hirohito','China':'chiang'
  })[feature.name];
  return {
    name:feature.name,nameZh,status,tone,occupier,events,changes,
    leaderSlug,
    faction:atlasFaction(feature.name,currentHistorySnapshot),
    longitude:Number(longitude.toFixed(2)),latitude:Number(latitude.toFixed(2))
  };
}
// 绘制地理坐标经纬网，让历史地图保持可读的空间参照。
function addGraticule(){
  const collection=new Cesium.PolylineCollection();
  const color=Cesium.Color.fromCssColorString('#d1b477').withAlpha(.2);
  const material=Cesium.Material.fromType(Cesium.Material.ColorType,{color});
  for(let longitude=-180;longitude<=180;longitude+=15){
    const positions=[];
    for(let latitude=-87;latitude<=87;latitude+=3)positions.push(longitude,latitude);
    collection.add({positions:Cesium.Cartesian3.fromDegreesArray(positions),width:.8,material});
  }
  for(let latitude=-75;latitude<=75;latitude+=15){
    const positions=[];
    for(let longitude=-180;longitude<=180;longitude+=3)positions.push(longitude,latitude);
    collection.add({positions:Cesium.Cartesian3.fromDegreesArray(positions),width:.8,material});
  }
  viewer.scene.primitives.add(collection);
  graticuleLayer=collection;
}
// 相机越靠近地面，在线高清图层越有用；城市近景暂时隐藏全球边界线。
// 三维地球的屏幕比例随相机高度和纬度变化，比例尺必须实时计算。
function updateScaleBar(){
  if(!viewer)return;
  const bar=document.getElementById('mapScaleBar');
  const label=document.getElementById('mapScaleLabel');
  if(!bar||!label)return;
  const height=Math.max(1000,viewer.camera.positionCartographic.height);
  const fovy=viewer.camera.frustum.fovy??Math.PI/3;
  const viewportHeight=viewer.scene.canvas.clientHeight||window.innerHeight;
  const metersPerPixel=2*height*Math.tan(fovy/2)/viewportHeight;
  const target=metersPerPixel*90;
  const magnitude=10**Math.floor(Math.log10(Math.max(1,target)));
  const nice=[1,2,5,10].find(value=>value*magnitude>=target)??10;
  const distance=nice*magnitude;
  bar.style.width=Math.max(26,Math.min(150,distance/metersPerPixel))+'px';
  label.textContent='≈ '+(distance>=1000
    ? (distance/1000).toFixed(distance>=10000?0:1)+' KM'
    : Math.round(distance)+' M');
}
function updateCloseUpImagery(){
  if(!viewer||!closeUpImageryLayer)return;
  const height=viewer.camera.positionCartographic.height;
  const transition=Cesium.Math.clamp((height-1400000)/2800000,0,1);
  highResolutionLayer.alpha=.62*(1-transition*transition*(3-2*transition));
  highResolutionLayer.show=layerState.highResolution&&highResolutionLayer.alpha>0;
  closeUpImageryLayer.show=layerState.highResolution&&height<1100000;
  viewer.scene.requestRender();
}
// 用指数比例缩放相机，避免滚轮每格固定移动相同距离造成手感突兀。
function bindWheelZoom(){
  const controller=viewer.scene.screenSpaceCameraController;
  controller.zoomEventTypes=controller.zoomEventTypes.filter(type=>type!==Cesium.CameraEventType.WHEEL);
  viewer.screenSpaceEventHandler.setInputAction(delta=>{
    const camera=viewer.camera;
    const height=camera.positionCartographic.height;
    const factor=Math.exp(-Cesium.Math.clamp(delta,-180,180)*.0015);
    const target=Cesium.Math.clamp(height*factor,controller.minimumZoomDistance,controller.maximumZoomDistance);
    const surfaceNormal=Cesium.Ellipsoid.WGS84.geodeticSurfaceNormalCartographic(camera.positionCartographic);
    const verticalFraction=-Cesium.Cartesian3.dot(camera.directionWC,surfaceNormal);
    if(verticalFraction>.5){
      camera.zoomIn((height-target)/verticalFraction);
    }else{
      camera.move(surfaceNormal,target-height);
    }
  },Cesium.ScreenSpaceEventType.WHEEL);
}
// 地图标签随历史截面切换；只保留短名称，避免长国名挤占画面或被碰撞规则隐藏。
function countryLabelInChinese(name,year,month=12){
  const historicalLabel=atlasYearLabel(name,year,month);
  if(historicalLabel!==undefined)return historicalLabel;
  return atlasShortNames[name] ?? chineseHistoricalNames[name] ?? '';
}
function liveBoundaryLayer(layer){
  return layer&&(!layer.isDestroyed||!layer.isDestroyed());
}
// 国界抬高到椭球面上方一段距离，用普通折线绘制。地图地形恒为椭球，
// 不需要地面分类通道；这样每次换月不必重新编译 GroundPolylinePrimitive，
// 播放时的换月卡顿会明显减少。
const BORDER_HEIGHT=120;
function borderCartesians(flat,height=BORDER_HEIGHT){
  const values=new Array(flat.length/2*3);
  for(let index=0,cursor=0;index<flat.length;index+=2,cursor+=3){
    values[cursor]=flat[index];
    values[cursor+1]=flat[index+1];
    values[cursor+2]=height;
  }
  return Cesium.Cartesian3.fromDegreesArrayHeights(values);
}
function removeBoundaryPrimitive(layer){
  if(!viewer||!liveBoundaryLayer(layer))return;
  if(layer instanceof Cesium.PolylineCollection)viewer.scene.primitives.remove(layer);
  else viewer.scene.groundPrimitives.remove(layer);
}
async function loadHistoricalBoundaryData(){
  if(historicalBoundaryData)return historicalBoundaryData;
  if(historicalDataRequest)return historicalDataRequest;
  historicalDataRequest=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='./assets/world/historical/cshapes_wwii.js?v=territory-atlas-1';
    script.onload=()=>{
      historicalBoundaryData=window.ORBIT_HISTORICAL_BOUNDARIES;
      delete window.ORBIT_HISTORICAL_BOUNDARIES;
      script.remove();
      if(historicalBoundaryData)resolve(historicalBoundaryData);
      else reject(new Error('CShapes historical boundary data did not initialize.'));
    };
    script.onerror=()=>{script.remove();reject(new Error('Could not load the local CShapes historical boundaries.'));};
    document.head.append(script);
  }).catch(error=>{
    historicalDataRequest=null;
    throw error;
  });
  return historicalDataRequest;
}
// 新旧月度纹理短暂交叉淡化，避免拖动时间轴时国界和政区颜色瞬间跳变。
function swapHistoricalTint(tint){
  if(historicalTintFadeFrame)cancelAnimationFrame(historicalTintFadeFrame);
  historicalTintFadeFrame=0;
  if(historicalFadingTint){viewer.imageryLayers.remove(historicalFadingTint);historicalFadingTint=undefined;}
  const previous=historicalTint;
  // 记录中断时的透明度，连续拖动时间轴时从当前可见程度继续淡化，而不是跳回全不透明。
  const previousAlpha=previous?previous.alpha:0;
  historicalFadingTint=previous;
  historicalTint=tint;
  tint.alpha=previous?0:1;
  if(!previous){viewer.scene.requestRender();return;}
  const start=performance.now();
  const duration=transitionDuration(playbackState,320);
  let value=0;
  const step=now=>{
    // rAF 的时间戳偶尔会早于 start（长帧或不同时间基准），
    // 直接算会得到负进度并把 alpha 推到 [0,1] 之外，表现为整层影像闪烁。
    // 时间驱动 + 单帧最多前进 1/6：高刷新率下不会几十毫秒就淡完，
    // 极慢设备上也不会一帧从旧纹理跳到新纹理。
    const time=Math.max(0,Math.min(1,(now-start)/duration));
    value=Math.max(value,Math.min(time,value+1/6));
    const progress=value;
    const eased=progress*progress*(3-2*progress);
    tint.alpha=Math.max(0,Math.min(1,eased));
    if(historicalFadingTint)historicalFadingTint.alpha=Math.max(0,Math.min(1,previousAlpha*(1-eased)));
    historicalFadeDebug={progress,eased,duration,previousAlpha};
    viewer.scene.requestRender();
    if(progress<1)historicalTintFadeFrame=requestAnimationFrame(step);
    else{
      // 最后一帧必须落到确定的 1 / 0，不能停在中间透明度。
      tint.alpha=1;
      if(historicalFadingTint){
        historicalFadingTint.alpha=0;
        viewer.imageryLayers.remove(historicalFadingTint);
        historicalFadingTint=undefined;
      }
      historicalTintFadeFrame=0;
    }
  };
  historicalTintFadeFrame=requestAnimationFrame(step);
}
// 直接把已经绘制好的画布作为单张影像交给 Cesium，省去 Blob / PNG 编码与异步解码。
// 这是逐月播放能保持顺滑的关键：纹理更新不再等待数秒的编码回调。
class CanvasImageryProvider {
  constructor(canvas){
    this._canvas=canvas;
    this.tileWidth=canvas.width;
    this.tileHeight=canvas.height;
    this.maximumLevel=0;
    this.minimumLevel=0;
    this.tilingScheme=new Cesium.GeographicTilingScheme({numberOfLevelZeroTilesX:1,numberOfLevelZeroTilesY:1});
    this.rectangle=Cesium.Rectangle.MAX_VALUE;
    this.errorEvent=new Cesium.Event();
    this.credit=new Cesium.Credit('CShapes 2.0 · ORBIT 历史图谱');
    this.hasAlphaChannel=true;
    this.ready=true;
    this.readyPromise=Promise.resolve(true);
  }
  requestImage(){return Promise.resolve(this._canvas);}
}
// 播放时降低纹理分辨率：3072×1536 的全量绘制会超过一个月的播放间隔。
// 1024 宽足够覆盖全球视角，暂停后恢复到 3072 宽的高清纹理。
function historicalTextureWidth(){
  return playbackState.playing?1024:3072;
}
// 同一国界形状、阵营和占领关系生成同一张贴图，主线程和预生成共用这个签名。
function historicalFillSignature(features,date,snapshotIndex,changeIds,fillMode,width){
  return [
    snapshotIndex,fillMode,width,changeIds.join(','),
    ...features.map(feature=>{
      const occupation=atlasOccupations[feature.name]
        ?.find(([from,to])=>date>=from&&date<=to)?.[2]??'';
      return feature.name+':'+atlasFaction(feature.name,date)+':'+occupation;
    })
  ].join('|');
}
let prewarmHandle=0;
// 播放时在浏览器空闲时间预生成下个月的疆域纹理，月份切换就能直接取缓存，
// 避免每个月都在前台栅格化画布造成卡顿。
function prewarmHistoricalTexture(data,snapshotDate){
  if(!playbackState.playing||!data||!snapshotDate)return;
  if(prewarmHandle){if(window.cancelIdleCallback)cancelIdleCallback(prewarmHandle);else clearTimeout(prewarmHandle);prewarmHandle=0;}
  const run=async()=>{
    prewarmHandle=0;
    if(!playbackState.playing)return;
    const next=nextSnapshotDate(snapshotDate);
    const width=historicalTextureWidth();
    const snapshotIndex=data.snapshots[next.slice(0,6)];
    if(snapshotIndex==null)return;
    const features=data.features.filter(feature=>feature.from<=next&&feature.to>=next);
    if(!features.length)return;
    const changeIds=territorialChanges
      .filter(change=>next>=change.from&&next<=change.to)
      .map(change=>change.id);
    const cacheKey=historicalFillSignature(features,next,snapshotIndex,changeIds,atlasFillMode,width);
    if(historicalTextureCache.has(cacheKey))return;
    // 画布同步绘制完成即可复用，不需要等待 PNG 编码。
    const canvas=atlasTexture(features,next,data.landBorders[snapshotIndex],{fillMode:atlasFillMode,width});
    if(!playbackState.playing||!canvas)return;
    historicalTextureCache.set(cacheKey,canvas);
    while(historicalTextureCache.size>historicalTextureCacheLimit){
      historicalTextureCache.delete(historicalTextureCache.keys().next().value);
    }
  };
  const interval=playbackInterval(playbackState);
  if(window.requestIdleCallback)prewarmHandle=requestIdleCallback(run,{timeout:Math.max(120,Math.min(650,interval*.55))});
  else prewarmHandle=setTimeout(run,Math.max(90,interval*.3));
}
// 陆地国界使用矢量折线绘制，而不是把国界烘死在月度纹理里。
// 相邻月份完全相同的线段保留为静态几何，发生变化的线段逐帧插值，
// 兼并后消失的旧国界则淡出；这样播放时国界是连续移动的，而不是整月跳换。
// 国界只保留一条干净的象牙色细线。之前加过深色衬线，近景会像一圈
// 黑边，和底图、国名叠在一起显脏；单线加高透明度反而更清楚。
const BORDER_COLOR=Cesium.Color.fromCssColorString('#f0e3c7').withAlpha(.9);
function createBorderPrimitive(lines){
  if(!viewer||!lines.length)return null;
  // 一个 PolylineCollection 批量承载全部静态国界，创建和上传都比
  // 每条线一个 GeometryInstance 的地面图元轻得多。
  const primitive=new Cesium.PolylineCollection();
  for(const line of lines){
    primitive.add({
      positions:borderCartesians(line),
      width:1.5,
      material:Cesium.Material.fromType('Color',{color:BORDER_COLOR}),
    });
  }
  primitive.show=layerState.borders;
  viewer.scene.primitives.add(primitive);
  return primitive;
}
// 行政区划参照层：Natural Earth 1:10m 一级行政区界线。
// 这份公开数据只有现代边界，不能冒充 1937–1945 年的真实行政区划；
// 因此单独成层、在缩进到区域尺度后才显示，并在图例中标注“现代参照”。
// 线条用很淡的墨色虚线，压在国名和国界之下，只提供地理纹理。
const ADMIN_HEIGHT=100;
const ADMIN_VISIBLE_HEIGHT=5600000;
let adminBoundaryPrimitive=null;
let adminBoundaryLineCount=0;
let adminBoundaryLoad=null;
function updateAdminBoundaryVisibility(){
  if(!adminBoundaryPrimitive||!viewer)return;
  const show=layerState.admin!==false&&viewer.camera.positionCartographic.height<ADMIN_VISIBLE_HEIGHT;
  if(adminBoundaryPrimitive.show!==show){
    adminBoundaryPrimitive.show=show;
    viewer.scene.requestRender();
  }
}
async function loadAdminBoundaries(){
  if(!viewer||adminBoundaryPrimitive||adminBoundaryLoad)return adminBoundaryLoad;
  adminBoundaryLoad=(async()=>{
    try{
      const response=await fetch('./assets/world/historical/admin1-lines.json');
      if(!response.ok)throw new Error('HTTP '+response.status);
      const data=await response.json();
      if(!viewer)return;
      const primitive=new Cesium.PolylineCollection();
      // 同一份材质被所有虚线共用，避免为几千条线各建一个 Material。
      const material=Cesium.Material.fromType('PolylineDash',{
        color:Cesium.Color.fromCssColorString('#16120e').withAlpha(.26),
        dashLength:11,
        dashPattern:0b1111000011110000,
      });
      for(const line of data.lines??[]){
        if(line.length<4)continue;
        primitive.add({
          positions:borderCartesians(line,ADMIN_HEIGHT),
          width:.65,
          material,
        });
      }
      adminBoundaryLineCount=(data.lines??[]).length;
      primitive.show=false;
      viewer.scene.primitives.add(primitive);
      adminBoundaryPrimitive=primitive;
      updateAdminBoundaryVisibility();
      viewer.scene.requestRender();
    }catch(error){
      console.warn('行政区划参照数据加载失败',error);
      adminBoundaryLoad=null;
    }
  })();
  return adminBoundaryLoad;
}
function clearStaticBorderPrimitives(){
  historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(removeBoundaryPrimitive);
  historicalBoundaryLayers=[];
}
function addStaticBorderPrimitive(lines){
  const primitive=createBorderPrimitive(lines);
  if(primitive)historicalBoundaryLayers.push(primitive);
  return primitive;
}
// 新图元 ready 之前保留旧图元，避免地形分类期间出现没有国界的空帧。
// 过渡实体也等到新图元 ready 后再移除，否则线段会在最后一帧跳回旧位置。
// 超过 3 秒仍未 ready 就强制替换，防止旧图元一直留在场景里。
function retireBorderPrimitives(stale,fresh,entities=[]){
  if(!stale.length&&!entities.length)return;
  const deadline=performance.now()+3000;
  const retire=()=>{
    if(!viewer)return;
    for(const layer of stale)removeBoundaryPrimitive(layer);
    for(const entity of entities)viewer.entities.remove(entity);
    viewer.scene.requestRender();
  };
  const check=()=>{
    if(!viewer)return;
    // PolylineCollection 没有异步 ready 标记，缺失时按已就绪处理。
    const ready=fresh.every(layer=>!liveBoundaryLayer(layer)||layer.ready!==false);
    if(ready||performance.now()>deadline)retire();
    else requestAnimationFrame(check);
  };
  requestAnimationFrame(check);
}
function addAnimatedBorder(sampledLine,alpha,positions){
  const entity=viewer.entities.add({
    name:'历史国界 · 过渡线段',
    properties:{borderAnimation:true},
    polyline:{
      positions:positions??borderCartesians(sampledLine),
      width:1.5,
      clampToGround:false,
      material:new Cesium.ColorMaterialProperty(new Cesium.CallbackProperty(
        ()=>BORDER_COLOR.withAlpha(Math.max(0,Math.min(.92,alpha()))),false))
    }
  });
  entity.show=layerState.borders;
  borderAnimationEntities.push(entity);
}
function stopBorderAnimation(){
  if(borderAnimationFrame){cancelAnimationFrame(borderAnimationFrame);borderAnimationFrame=0;}
  for(const entity of borderAnimationEntities){if(viewer)viewer.entities.remove(entity);}
  borderAnimationEntities=[];
  borderAnimation=null;
}
function currentAnimatedBorderLines(){
  if(!borderAnimation)return historicalBorderLines;
  const progress=borderAnimation.progress();
  return [
    ...borderAnimation.staticLines,
    ...borderAnimation.pairs.map(pair=>interpolateLine(pair.from,pair.to,progress)),
    ...borderAnimation.removed.map(item=>item.line),
    ...borderAnimation.added.map(item=>item.line)
  ];
}
function animateHistoricalBorders(nextLines,key){
  if(!viewer)return;
  historicalBorderDebug={phase:'enter',key,beforeLength:historicalBorderLines.length,nextLength:nextLines.length,animating:Boolean(borderAnimation)};
  // 同一个目标已经在动画中：让它自然走完，不要每个 tick 重建实体。
  if(borderAnimation&&key&&borderAnimation.key===key){historicalBorderDebug={skipped:'animating-same-key',key};return;}
  // 国界集合没有变化：保留现有图元，避免把整批地面折线拆掉重画。
  if(!borderAnimation&&key&&key===historicalBorderKey&&historicalBoundaryLayers.length){
    historicalBorderDebug={skipped:'same-key',key};
    historicalBorderLines=nextLines;
    return;
  }
  // 如果上一段动画还没结束（快速拖动时间轴），从当前屏幕上的插值位置继续。
  const previous=borderAnimation?currentAnimatedBorderLines():historicalBorderLines;
  const beforeLength=previous.length;
  historicalBorderLines=nextLines;
  historicalBorderKey=key;
  if(!previous.length||!nextLines.length){
    stopBorderAnimation();
    clearStaticBorderPrimitives();
    addStaticBorderPrimitive(nextLines);
    viewer.scene.requestRender();
    return;
  }
  const {kept,pairs,removed,added}=matchBorderLines(previous,nextLines);
  const staticLines=kept.map(index=>nextLines[index]);
  historicalBorderDebug={key,beforeLength,nextLength:nextLines.length,kept:kept.length,pairs:pairs.length,removed:removed.length,added:added.length};
  // 两期国界几何完全一致（常见于相邻月份没有领土变化）时直接保留现有图元。
  // 之前即使 kept 覆盖全部线段也会重建一次地面折线，在慢设备上造成换月卡顿。
  if(!borderAnimation&&!pairs.length&&!removed.length&&!added.length&&kept.length===previous.length&&kept.length===nextLines.length&&historicalBoundaryLayers.length){
    historicalBorderDebug={...historicalBorderDebug,skipped:'identical-lines'};
    viewer.scene.requestRender();
    return;
  }
  if(!pairs.length&&!removed.length&&!added.length){
    // 只是折线顺序或引用变化，画面上的国界完全相同。
    // 若上一段动画被中断，场景里可能只剩“未变化线段”的底衬，
    // 这里补一张完整图元；上一段的实体保留到新图元 ready，避免线段断档。
    const finishedEntities=borderAnimation?borderAnimationEntities:[];
    // 只取消动画帧并交出实体，不要在这里移除它们。
    if(borderAnimationFrame){cancelAnimationFrame(borderAnimationFrame);borderAnimationFrame=0;}
    borderAnimationEntities=[];
    borderAnimation=null;
    const stale=historicalBoundaryLayers;
    historicalBoundaryLayers=[];
    const fresh=addStaticBorderPrimitive(nextLines);
    retireBorderPrimitives(stale,fresh?[fresh]:[],finishedEntities);
    viewer.scene.requestRender();
    return;
  }
  // 到这里确定要新建动画，之前未完成的过渡实体可以移除了。
  stopBorderAnimation();
  // 动画期间只保留“未变化线段”作为静态底衬。旧图元的完整集合里
  // 还包含正在移动和正在消失的线段，继续显示会在插值线下面留下重影，
  // 动画结束时也会让线段跳回旧位置。等新底衬 ready 后再移除旧图元。
  const previousLayers=historicalBoundaryLayers;
  historicalBoundaryLayers=[];
  const keptPrimitive=staticLines.length?addStaticBorderPrimitive(staticLines):null;
  retireBorderPrimitives(previousLayers,keptPrimitive?[keptPrimitive]:[]);
  // 过渡结束时再换成完整图元；实体保持到新图元 ready，避免最后一帧回跳。
  const duration=transitionDuration(playbackState,780);
  const start=performance.now();
  const smooth=value=>value*value*(3-2*value);
  const animation={
    staticLines,
    pairs:[],
    removed:[],
    added:[],
    nextLines,
    key,
    value:0,
    // 进度以真实时间为准，但每渲染一帧最多前进 1/6：
    // 高刷新率下保持完整的 780ms 过渡，不会几十毫秒就闪完；
    // 极慢设备（单帧长于 duration/6）上也能看到 6 个中间状态，而不是一帧跳到位。
    progress:()=>smooth(animation.value)
  };
  borderAnimation=animation;
  for(const pair of pairs){
    const from=resampleLine(pair.from,64);
    const to=resampleLine(pair.to,64);
    animation.pairs.push({from,to});
    addAnimatedBorder(null,()=>.85,()=>borderCartesians(
      interpolateLine(from,to,animation.progress())));
  }
  for(const line of removed){
    const sampled=resampleLine(line,64);
    animation.removed.push({line:sampled});
    addAnimatedBorder(sampled,()=>.85*(1-animation.progress()));
  }
  for(const line of added){
    const sampled=resampleLine(line,64);
    animation.added.push({line:sampled});
    addAnimatedBorder(sampled,()=>.85*animation.progress());
  }
  const step=now=>{
    const time=Math.min(1,Math.max(0,(now-start)/duration));
    animation.value=Math.max(animation.value,Math.min(time,animation.value+1/6));
    const progress=animation.progress();
    viewer.scene.requestRender();
    if(progress<1){
      borderAnimationFrame=requestAnimationFrame(step);
      return;
    }
    borderAnimationFrame=0;
    // 过渡实体继续显示在最终位置，等完整图元 ready 后再一起移除。
    // 先移除实体会让插值完的线段在新图元就绪前跳回旧图元的位置，
    // 这正是慢设备上每次换月都能看到的“闪一下”。
    const finishedEntities=borderAnimationEntities;
    borderAnimationEntities=[];
    borderAnimation=null;
    const stale=historicalBoundaryLayers;
    historicalBoundaryLayers=[];
    const fresh=addStaticBorderPrimitive(animation.nextLines);
    retireBorderPrimitives(stale,fresh?[fresh]:[],finishedEntities);
    viewer.scene.requestRender();
  };
  borderAnimationFrame=requestAnimationFrame(step);
}
function previousMonthEnd(snapshotDate){
  const year=Number(snapshotDate.slice(0,4));
  const month=Number(snapshotDate.slice(4,6));
  const previousYear=month===1?year-1:year;
  const previousMonth=month===1?12:month-1;
  const lastDay=new Date(Date.UTC(previousYear,previousMonth,0)).getUTCDate();
  return `${previousYear}${String(previousMonth).padStart(2,'0')}${String(lastDay).padStart(2,'0')}`;
}
function clearFactionMarkers(){
  for(const marker of historicalFactionMarkers){
    if(viewer)viewer.entities.remove(marker);
    horizonTracked.delete(marker);
  }
  historicalFactionMarkers=[];
}
// 在当前月份阵营发生切换的国家上标注“旧阵营 → 新阵营”。
// 双色圆点与标签同时使用旧、新阵营色，和填色图例共用一套语义。
function updateFactionMarkers(features,snapshotDate){
  clearFactionMarkers();
  if(!viewer)return;
  const previousDate=previousMonthEnd(snapshotDate);
  for(const feature of features){
    const previous=atlasFaction(feature.name,previousDate);
    const next=atlasFaction(feature.name,snapshotDate);
    if(previous===next||!atlasFactionMeta[previous]||!atlasFactionMeta[next])continue;
    const position=feature.capital??feature.label;
    if(!position||!Number.isFinite(position[0])||!Number.isFinite(position[1]))continue;
    const name=atlasShortNames[feature.name]??chineseHistoricalNames[feature.name]??feature.name.replace(/\s*\(.*$/,'');
    const oldColor=Cesium.Color.fromCssColorString(factionCssColor(previous));
    const newColor=Cesium.Color.fromCssColorString(factionCssColor(next));
    const marker=viewer.entities.add({
      name:'阵营变更 · '+name,
      properties:{factionSwitch:{from:previous,to:next}},
      position:Cesium.Cartesian3.fromDegrees(position[0],position[1],1800),
      point:{
        pixelSize:8,
        color:newColor,
        outlineColor:oldColor,
        outlineWidth:2,
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      },
      label:{
        text:name+' → '+factionLabel(next),
        font:'12px "Microsoft YaHei", sans-serif',
        fillColor:newColor,
        outlineColor:Cesium.Color.BLACK,
        outlineWidth:3,
        style:Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground:true,
        backgroundColor:oldColor.withAlpha(.62),
        backgroundPadding:new Cesium.Cartesian2(6,3),
        // 放在首都点下方，避开同一国家的地名标签。
        pixelOffset:new Cesium.Cartesian2(0,22),
        distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,9000000),
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      }
    });
    setShown(marker,layerState.borders&&atlasFillMode==='faction');
    historicalFactionMarkers.push(marker);
  }
}
async function updateHistoricalBoundaries(year,snapshotDate=String(year)+'1231'){
  currentHistoryYear=year;
  currentHistorySnapshot=snapshotDate;
  const requestId=++historicalBuildSequence;
  try{
    if(!viewer)await initGlobe();
    if(!viewer||requestId!==historicalBuildSequence)return;
    const data=await loadHistoricalBoundaryData();
    if(requestId!==historicalBuildSequence)return;
    const features=data.features.filter(feature=>feature.from<=snapshotDate&&feature.to>=snapshotDate);
    const occupationNames=Object.keys(atlasOccupations).filter(name=>
      atlasOccupations[name].some(([from,to])=>from<=snapshotDate&&snapshotDate<=to));
    const snapshotIndex=data.snapshots[snapshotDate.slice(0,6)];
    if (snapshotIndex == null) {
      currentHistoryFeatures = [];
      stopBorderAnimation();
      clearFactionMarkers();
      historicalBorderLines = [];
      historicalBorderKey = undefined;
      historicalFillKey = undefined;
      historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(removeBoundaryPrimitive);
      historicalBoundaryLayers = [];
      if (historicalTintFadeFrame) cancelAnimationFrame(historicalTintFadeFrame);
      historicalTintFadeFrame = 0;
      if (historicalFadingTint) viewer.imageryLayers.remove(historicalFadingTint);
      historicalFadingTint = undefined;
      if (historicalTint) viewer.imageryLayers.remove(historicalTint);
      historicalTint = undefined;
      historicalNames.removeAll();
      historicalNamePool.clear();
      historicalLabels = [];
      historicalRenderKey = undefined;
      updateMapStatus(year + ' 年历史国界资料暂缺');
      viewer.scene.requestRender();
      return;
    }
    currentHistoryFeatures = features;
    updateFactionMarkers(features,snapshotDate);
    const changeNames=territorialChanges
      .filter(change=>snapshotDate>=change.from&&snapshotDate<=change.to)
      .map(change=>change.id);
    // 固定本次构建使用的填色模式；若等待纹理期间用户切换模式，
    // setAtlasFillMode 会以新的 requestId 重建，旧任务在这里退出。
    const fillMode=atlasFillMode;
    const textureWidth=historicalTextureWidth();
    // 阵营、占领和国界形状共同决定贴图内容；这些都没变时直接复用上个月的纹理。
    const fillKey=historicalFillSignature(features,snapshotDate,snapshotIndex,changeNames,fillMode,textureWidth);
    const renderKey=JSON.stringify([snapshotDate,fillKey]);
    if(renderKey===historicalRenderKey){
      historicalBorderDebug={phase:'render-key-skip',snapshotDate,renderKey,previous:historicalRenderKey};
      return;
    }
    const landBorders=data.landBorders[snapshotIndex];
    // CShapes 在兼并后仍保留旧国界，先按策展的兼并区过滤内部线段。
    const borderLines=filterLandBordersForChanges(landBorders,snapshotDate,features);
    // 国界折线先于纹理更新，画面上的国界总是立即进入新快照。
    animateHistoricalBorders(borderLines,snapshotIndex+':'+changeNames.join(','));
    const needsTexture=fillKey!==historicalFillKey||!historicalTint;
    if(needsTexture){
      // 纹理按完整视觉状态缓存：同一阵营/占领组合的月份只画一次。
      const textureKey=fillKey;
      let canvas=historicalTextureCache.get(textureKey);
      if(!canvas){
        const textureStart=performance.now();
        canvas=atlasTexture(features,snapshotDate,landBorders,{fillMode,width:textureWidth});
        historicalBuildTiming={...historicalBuildTiming,width:textureWidth,textureMs:Math.round(performance.now()-textureStart)};
        historicalTextureCache.set(textureKey,canvas);
        if(historicalTextureCache.size>historicalTextureCacheLimit){
          historicalTextureCache.delete(historicalTextureCache.keys().next().value);
        }
      }
      const tint=viewer.imageryLayers.addImageryProvider(new CanvasImageryProvider(canvas));
      swapHistoricalTint(tint);
      historicalFillKey=fillKey;
    }

    const snapshotMonth=Number(snapshotDate.slice(4,6));
    // CShapes 把 1939–1945 年的捷克与斯洛伐克仍作为一个整体要素，
    // 这里补两个分裂时期的政权标签，避免整片区域没有地名。
    const featureNames=new Set(features.map(feature=>feature.name));
    const extraFeatures=snapshotDate>='19390315'&&snapshotDate<'19450508'?[
      {name:'Protectorate of Bohemia and Moravia',label:[14.55,49.95,4.4,0]},
      {name:'Slovakia',label:[19.25,48.7,3.2,0]}
    ].filter(feature=>!featureNames.has(feature.name)):[];
    const labels=[...features,...extraFeatures]
      .map(feature=>atlasLabelData(feature,year,countryLabelInChinese,snapshotMonth)).filter(Boolean);
    labels.sort((a,b)=>a.tier-b.tier||b.width-a.width);
    // 复用已有 billboard：同一个国家跨月份保留同一张纹理，不再整批删除重建。
    const activeNames=new Set();
    historicalLabels=labels;
    for(const label of historicalLabels){
      activeNames.add(label.name);
      let billboard=historicalNamePool.get(label.name);
      if(!billboard){
        billboard=historicalNames.add({image:label.image,position:label.anchors[0].position,show:false});
        // Cesium 的 billboard.image getter 返回内部 id，不能用来判断图像是否变化；
        // 自己记住上一次的画布，避免每个月把同一张画布重新赋给 image。
        billboard.__orbitImage=label.image;
        historicalNamePool.set(label.name,billboard);
      }else{
        if(billboard.__orbitImage!==label.image){
          billboard.image=label.image;
          billboard.__orbitImage=label.image;
        }
        billboard.position=label.anchors[0].position;
      }
      label.billboard=billboard;
    }
    for(const [name,billboard] of historicalNamePool){
      if(!activeNames.has(name))billboard.show=false;
    }
    historicalRenderKey=renderKey;
    setLayers();
    updateMapStatus('CShapes 2.0 · '+year+'年历史疆域');
    prewarmHistoricalTexture(data,snapshotDate);
  }catch(error){
    if(requestId!==historicalBuildSequence)return;
    console.error('Historical CShapes boundaries could not be loaded.',error);
    updateMapStatus('本地历史国界加载失败：'+(error?.message||'未知错误'));
  }
}

const labelPoint=window.Cesium && new Cesium.Cartesian2();
const labelAxis=window.Cesium && new Cesium.Cartesian2();
const labelNormal=window.Cesium && new Cesium.Cartesian3();
const labelToCamera=window.Cesium && new Cesium.Cartesian3();
const countryLabelRules=[
  {farthest:Infinity, preferred:.52, minimum:.38, growth:.29, minimumGrowth:.22, padding:4},
  {farthest:23500000, preferred:.34, minimum:.25, growth:.21, minimumGrowth:.14, padding:5},
  {farthest:5400000, preferred:.23, minimum:.18, growth:.15, minimumGrowth:.10, padding:7},
];
const countryLabelSize=.85;
let labelViewportNodes;
let labelViewportCache;
let labelViewportDirty=true;
let labelViewportObservers;
// getBoundingClientRect 会强制同步布局；侧栏拖动和面板展开时只失效一次，
// 后续每帧都复用缓存，避免在 postRender 里反复读取 DOM。
function invalidateLabelViewport(){labelViewportDirty=true;}
// 国名标签的屏幕避让需要在 postRender 里做投影运算。相机不动时（尤其是
// 播放月份动画、只更新战线时）结果不会变化，因此按相机位移节流，
// 避免每一帧都重新计算几十个国家的投影与碰撞盒。
const countryLabelCamera=new Cesium.Cartesian3();
let countryLabelLast=0;

function watchLabelViewport(hud,overlays){
  if(labelViewportObservers)return;
  const observer=new ResizeObserver(invalidateLabelViewport);
  observer.observe(hud);
  for(const node of overlays)observer.observe(node);
  labelViewportObservers={
    resize:observer,
    mutation:new MutationObserver(invalidateLabelViewport),
  };
  labelViewportObservers.mutation.observe(hud,{subtree:true,childList:true,characterData:true,attributes:true});
  window.addEventListener('resize',invalidateLabelViewport);
}

function updateCountryNameLabels(scene){
  if(!layerState.borders||!historicalLabels.length)return;
  const now=performance.now();
  const moved=!countryLabelLast||Cesium.Cartesian3.distance(viewer.camera.positionWC,countryLabelCamera)>40;
  if(!moved&&!labelViewportDirty&&labelViewportCache&&now-countryLabelLast<400)return;
  countryLabelLast=now;
  Cesium.Cartesian3.clone(viewer.camera.positionWC,countryLabelCamera);
  const height=viewer.camera.positionCartographic.height;
  const camera=viewer.camera.positionWC;
  const zoom=Cesium.Math.clamp(Math.log2(21000000/Math.max(height,1))/5,0,1);
  const hud=document.querySelector('.map-hud');
  if(!hud)return;
  if(labelViewportNodes?.hud!==hud){
    labelViewportNodes={hud,overlays:[...hud.querySelectorAll('.map-location,.map-controls,.map-legend,.orbit-map-inspection')]};
    labelViewportCache=null;
    labelViewportDirty=true;
    watchLabelViewport(hud,labelViewportNodes.overlays);
  }
  if(labelViewportDirty||!labelViewportCache){
    const canvas=scene.canvas.getBoundingClientRect();
    const map=hud.getBoundingClientRect();
    labelViewportCache={
      viewport:{
        left:Math.max(0,map.left-canvas.left),
        right:Math.min(canvas.width,map.right-canvas.left),
        top:Math.max(0,map.top-canvas.top),
        bottom:Math.min(canvas.height,map.bottom-canvas.top),
      },
      bounds:labelViewportNodes.overlays.map(node=>{
        const box=node.getBoundingClientRect();
        return {left:box.left-canvas.left,right:box.right-canvas.left,top:box.top-canvas.top,bottom:box.bottom-canvas.top};
      }),
    };
    labelViewportDirty=false;
  }
  const viewport=labelViewportCache.viewport;
  // 碰撞检测会把新标签盒推进数组，所以复制一份而不改动缓存对象。
  const bounds=[...labelViewportCache.bounds];
  let changed=false;
  for(const label of historicalLabels){
    const placement=placeCountryLabel(label,scene,camera,viewport,bounds,height,zoom);
    const {billboard}=label;
    if(placement){
      const {anchor,scale,rotation,box}=placement;
      bounds.push(box);
      if(label.activeAnchor!==anchor){label.activeAnchor=anchor;billboard.position=anchor.position;changed=true;}
      changed ||= Math.abs(billboard.scale-scale)>.001||Math.abs(billboard.rotation-rotation)>.002;
      billboard.scale=scale;
      billboard.rotation=rotation;
    }
    const show=Boolean(placement);
    if(billboard.show!==show){billboard.show=show;changed=true;}
  }
  if(changed)scene.requestRender();
}

function placeCountryLabel(label,scene,camera,viewport,bounds,height,zoom){
  const rule=countryLabelRules[label.tier];
  if(height>rule.farthest)return;
  const minimum=(rule.minimum+rule.minimumGrowth*zoom)*countryLabelSize;
  const desired=rule.preferred+rule.growth*zoom;
  for(const anchor of label.anchors){
    const {position,axis,width,step}=anchor;
    const facing=Cesium.Cartesian3.dot(
      Cesium.Ellipsoid.WGS84.geodeticSurfaceNormal(position,labelNormal),
      Cesium.Cartesian3.subtract(camera,position,labelToCamera),
    )>0;
    const point=facing&&Cesium.SceneTransforms.worldToWindowCoordinates(scene,position,labelPoint);
    if(!point||point.x<viewport.left||point.x>viewport.right||point.y<viewport.top||point.y>viewport.bottom)continue;
    const direction=Cesium.SceneTransforms.worldToWindowCoordinates(scene,axis,labelAxis);
    if(!direction)continue;
    const {image}=label;
    const dx=direction.x-point.x;
    const dy=direction.y-point.y;
    const span=Math.hypot(dx,dy)*width/step;
    const scale=Math.min(desired,span*.92/(image.width-12))*countryLabelSize;
    if(scale<minimum)continue;
    // 国名保持水平：跟着国土方向旋转虽然省空间，但文字会显得歪斜，
    // 短国名尤其像被拉斜了。水平摆放更接近战史地图的阅读习惯。
    const rotation=0;
    const cosine=1;
    const sine=0;
    const halfWidth=((image.width-8)*cosine+46*sine)/2;
    const halfHeight=(46*cosine+(image.width-8)*sine)/2;
    for(const size of [scale,minimum]){
      const x=halfWidth*size+rule.padding;
      const y=halfHeight*size+rule.padding;
      const box={left:point.x-x,right:point.x+x,top:point.y-y,bottom:point.y+y};
      if(box.left<viewport.left||box.right>viewport.right||box.top<viewport.top||box.bottom>viewport.bottom)continue;
      if(!bounds.some(other=>box.left<other.right&&box.right>other.left&&box.top<other.bottom&&box.bottom>other.top)){
        return {anchor,scale:size,rotation,box};
      }
    }
  }
}

// 把报告的经纬度变成地球上的点、城市标签和影响范围圈。
async function addReports(){
  markers = new Cesium.CustomDataSource('历史事件');
  markers.clustering.pixelRange = 24;
  markers.clustering.minimumClusterSize = 2;
  markers.clustering.clusterEvent.addEventListener((group, cluster) => {
    // 聚合只保留一个低调的数字标记；大面积蓝圆点会盖住部队箭头和地名。
    cluster.point.show = false;
    cluster.label.show = true;
    cluster.label.id = group;
    cluster.label.text = String(group.length);
    cluster.label.font = '600 11px "Microsoft YaHei", sans-serif';
    cluster.label.fillColor = Cesium.Color.fromCssColorString('#a9d8ea');
    cluster.label.showBackground = true;
    cluster.label.backgroundColor = Cesium.Color.fromCssColorString('#08151f').withAlpha(0.82);
    cluster.label.backgroundPadding = new Cesium.Cartesian2(5, 2);
    cluster.label.outlineWidth = 0;
    cluster.label.horizontalOrigin = Cesium.HorizontalOrigin.CENTER;
    cluster.label.verticalOrigin = Cesium.VerticalOrigin.CENTER;
    cluster.label.pixelOffset = Cesium.Cartesian2.ZERO;
    cluster.billboard.show = false;
  });
  await viewer.dataSources.add(markers);
  for (const report of reports) {
    if (!report.coords) continue;
    const color = Cesium.Color.fromCssColorString(colors[report.kind === 'intel' ? 'intel' : report.type]);
    const entity = markers.entities.add({
      id: 'report-' + report.id,
      show: false,
      position: Cesium.Cartesian3.fromDegrees(...report.coords),
      properties: { reportId: report.id },
      point: { pixelSize: report.featured ? 9 : 6, color, outlineColor: Cesium.Color.BLACK, outlineWidth: 1 },
      label: { text: report.city, show: false, font: '600 11px "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#f3ead6'),
        outlineColor: Cesium.Color.fromCssColorString('#12100d').withAlpha(0.7),
        outlineWidth: 1, style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -13) }
    });
    entities.set(report.id, entity);
  }
  updateReportMarkers();
}

function updateReportMarkers(){
  if (!markers) return;
  const detail = viewer.camera.positionCartographic.height < 3900000;
  // 每月实际显示的事件只有几十条，逐帧聚合反而比直接画点更贵。
  // 关闭 Cesium 聚类后，事件点保持稳定，也少了一次每帧的空间索引维护。
  markers.clustering.enabled = false;
  markerDetail = detail;
  for (const [id, entity] of entities) {
    setShown(entity, layerState.events && visibleReports.has(id) && selectedMapReport !== id);
    const showLabel = detail && featuredIds.has(id);
    if (entity.label.show.getValue() !== showLabel) entity.label.show = showLabel;
  }
  viewer.scene.requestRender();
}
// 创建三块示例关注区域，用椭圆标出大致范围。
function addFocusZones(){
  const zones=[
    {name:'EASTERN EUROPE THEATRE · SCHEMATIC',lon:30,lat:52,r:1100000,color:'#ff705f'},
    {name:'WESTERN EUROPE THEATRE · SCHEMATIC',lon:2,lat:50,r:650000,color:'#f3b856'},
    {name:'ASIA-PACIFIC THEATRE · SCHEMATIC',lon:145,lat:19,r:2100000,color:'#53bff0'}
  ];
  zones.forEach(z=>viewer.entities.add({name:z.name,position:Cesium.Cartesian3.fromDegrees(z.lon,z.lat),ellipse:{semiMajorAxis:z.r,semiMinorAxis:z.r*.72,height:50,material:Cesium.Color.fromCssColorString(z.color).withAlpha(.075),outline:true,outlineColor:Cesium.Color.fromCssColorString(z.color).withAlpha(.43),outlineWidth:1}}));
}
// 根据当前类别筛选报告，并重新生成左侧可点击的列表。
// 更新选中报告；fly 为 true 时，让相机飞到该报告附近。
function selectReport(id,fly=false,notify=true){
  selectedMapReport = id;
  const report = reports.find(item => item.id === id);
  if (viewer) {
    clearReportHighlight();
    if (layerState.events && report?.coords && visibleReports.has(id)) highlightReport(report);
    updateReportMarkers();
    if (fly && report?.coords) {
      flyToReport(report.coords);
    }
  }
  if (notify && report) window.dispatchEvent(new CustomEvent('orbit:select-report', { detail: report }));
}

function flyToReport(coords){
  const camera=viewer?.camera;
  if(!camera)return;
  const token=++reportFlightToken;
  camera.cancelFlight();
  const current=Cesium.Cartographic.clone(camera.positionCartographic);
  const liftHeight=Math.max(current.height+1800000,5000000);
  const transitHeight=Math.min(8000000,Math.max(3400000,current.height*.42));
  const orientation={heading:0,pitch:Cesium.Math.toRadians(-90),roll:0};
  const isCurrent=()=>token===reportFlightToken;
  camera.flyTo({
    destination:Cesium.Cartesian3.fromRadians(current.longitude,current.latitude,liftHeight),
    orientation,duration:0.9,
    complete:()=>{
      if(!isCurrent())return;
      camera.flyTo({
        destination:Cesium.Cartesian3.fromDegrees(coords[0],coords[1],transitHeight),
        orientation,duration:1.45,
        complete:()=>{
          if(!isCurrent())return;
          camera.flyTo({
            destination:Cesium.Cartesian3.fromDegrees(coords[0],coords[1],1050000),
            orientation,duration:1.25
          });
        }
      });
    }
  });
}
function clearReportHighlight(){
  if (reportHighlight) viewer.entities.remove(reportHighlight);
  reportHighlight = undefined;
}
function highlightReport(report){
  // 部分档案只有地名没有坐标；缺少坐标时不能展开 coords，否则会中断整次国界更新。
  if (!report?.coords || report.coords.length !== 2) return;
  const color = Cesium.Color.fromCssColorString('#f0c183');
  reportHighlight = viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(...report.coords),
    properties: { reportId: report.id },
    point: { pixelSize: 16, color: color.withAlpha(.25), outlineColor: color, outlineWidth: 2 },
    label: { text: report.city, font: '600 12px "Microsoft YaHei", sans-serif',
      fillColor: Cesium.Color.fromCssColorString('#f6eeda'),
      outlineColor: Cesium.Color.fromCssColorString('#12100d').withAlpha(0.72),
      outlineWidth: 1, style: Cesium.LabelStyle.FILL_AND_OUTLINE,
      pixelOffset: new Cesium.Cartesian2(0, -17) }
  });
}
// 将界面上的开关状态同步到 Cesium 图层，并请求地图重绘。
function setLayers(){
  if(!viewer)return;
  updateReportMarkers();
  viewer.entities.values.forEach(entity=>{
    if(entity.ellipse)entity.show=layerState.zones;
  });
  historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=layerState.borders;});
  borderAnimationEntities.forEach(entity=>{entity.show=layerState.borders;});
  if(layerState.admin)void loadAdminBoundaries();
  updateAdminBoundaryVisibility();
  historicalFactionMarkers.forEach(entity=>setShown(entity,layerState.borders&&atlasFillMode==='faction'));
  if(historicalNames)historicalNames.show=layerState.borders;
  if(historicalTint)historicalTint.show=layerState.borders;
  if (strategicData) applyStrategicMonth(strategicMonth, strategicFaction);
  else strategicEntities.forEach(entity => setShown(entity, false));
  if(layerState.strategic)startStrategicPulses();
  else if(strategicPulseFrame){cancelAnimationFrame(strategicPulseFrame);strategicPulseFrame=0;}
  // 部队标签可以单独关闭；关闭时保留轨迹与流动光点，只收起文字。
  if (layerState.unitLabels === false) {
    for (const slot of trackLabelSlots) {
      slot.entity.label.show = false;
      if (slot.strength) slot.strength.label.show = false;
    }
  } else declutterTrackLabels();
  if (!layerState.events || !visibleReports.has(selectedMapReport)) clearReportHighlight();
  else if (!reportHighlight) {
    const report = reports.find(item => item.id === selectedMapReport);
    if (report?.coords) highlightReport(report);
  }
  if(graticuleLayer)graticuleLayer.show=layerState.graticule!==false;
  updateCloseUpImagery();
  viewer.scene.requestRender();
}
// ---- 部队轨迹：按日期连续插值，箭头随当前推进位置平滑前进 ----
const trackStates = new Map();
let activeTrackAnimations = [];
let trackFlowFrame = 0;
let trackFlowLast = 0;
let trackLabelSlots = [];
let trackLabelLast = 0;
// 轨迹折线在静止时使用常量数组，只有动画推进时按约 20Hz 更新；
// 避免每帧重建 Cesium 几何，明显降低常驻渲染成本。
let trackLineSlots = [];
// 城市、铁路、机场、工厂与行动箭头的实体只创建一次；换月时更新显隐和颜色，
// 避免播放过程中反复删除、重建标签纹理而导致铁路和点位闪烁。
let strategicData = null;
const strategicEntities = [];
const strategicCitySlots = [];
const strategicRailwaySlots = [];
const strategicFacilitySlots = [];
const strategicOperationSlots = [];
let strategicMonth = '';
let strategicFaction = '';
// 机场、工厂和港口不再用圆点加文字前缀，而是画成可直接辨认的示意图标：
// 深色圆底 + 阵营色外环，内部是飞机、厂房或锚。图标按“类型 + 阵营色”缓存，
// 换月或换阵营时只切换 billboard.image，不重复生成 SVG。
const strategicIconCache = new Map();
const STRATEGIC_ICON_GLYPHS = {
  airfield: '<path d="M32 9.5c2.2 0 3.4 2.3 3.4 5.3v9.5l16.3 8.4v4.6l-16.3-4.2v9.6l5.5 5v3.9L32 49.2l-8.9 2.4v-3.9l5.5-5v-9.6l-16.3 4.2v-4.6l16.3-8.4v-9.5c0-3 1.2-5.3 3.4-5.3z" fill="#ffd27a"/>',
  factory: '<path d="M12.5 47.5V31.2l9 5v-5l9 5v-5l8.5 4.7V18.4h6.5v29.1z" fill="#ffa878"/><rect x="18" y="39" width="4.2" height="4.2" rx=".7" fill="#08151f"/><rect x="27.2" y="39" width="4.2" height="4.2" rx=".7" fill="#08151f"/><rect x="36.4" y="39" width="4.2" height="4.2" rx=".7" fill="#08151f"/><rect x="41.8" y="11.5" width="4.8" height="10" rx="1" fill="#ffa878"/>',
  port: '<g fill="none" stroke="#93ddff" stroke-width="4.3" stroke-linecap="round" stroke-linejoin="round"><circle cx="32" cy="15.5" r="4.2"/><path d="M32 21.5v23"/><path d="M22.5 28.5h19"/><path d="M14.5 36c0 9.2 7.8 15.3 17.5 15.3S49.5 45.2 49.5 36"/><path d="M14.5 36l6.3 6.6M49.5 36l-6.3 6.6"/></g>'
};
function strategicFacilityIcon(kind, faction) {
  const ring = factionCssColor(faction);
  const key = kind + ':' + ring;
  const cached = strategicIconCache.get(key);
  if (cached) return cached;
  const glyph = STRATEGIC_ICON_GLYPHS[kind] ?? STRATEGIC_ICON_GLYPHS.factory;
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">'
    + '<circle cx="32" cy="32" r="27" fill="#08151f" fill-opacity=".96" stroke="' + ring + '" stroke-width="3.4"/>'
    + '<circle cx="32" cy="32" r="30.5" fill="none" stroke="' + ring + '" stroke-opacity=".35" stroke-width="1.6"/>'
    + glyph + '</svg>';
  const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  strategicIconCache.set(key, url);
  return url;
}
// 行动箭头上的移动光点和本月易手城市的脉冲环，只在战略层开启时播放。
let strategicPulseFrame = 0;
let strategicPulseLast = 0;
let operationPulses = [];
let controlPulses = [];
let softwareScene = false;
const smoothStep = value => value * value * (3 - 2 * value);

// 估算中文/西文混排标签的像素宽度，用于简单的屏幕空间避让。
function estimateLabelWidth(text) {
  let units = 0;
  for (const character of String(text ?? '')) {
    units += /[　-鿿＀-￯]/.test(character) ? 12 : 6.6;
  }
  return Math.min(260, units + 14);
}

// 单位名称/兵力标签按屏幕位置做避让：密集交叠时优先保留高级编制，
// 避免斯大林格勒这类焦点区域出现一叠读不清的名字。
function declutterTrackLabels() {
  if (!viewer || !trackLabelSlots.length) return;
  if (layerState.unitLabels === false) {
    for (const slot of trackLabelSlots) {
      slot.entity.label.show = false;
      if (slot.strength) slot.strength.label.show = false;
    }
    return;
  }
  const scene = viewer.scene;
  const time = viewer.clock.currentTime;
  const camera = viewer.camera.positionWC;
  const canvas = scene.canvas;
  const width = canvas.clientWidth || canvas.width;
  const height = canvas.clientHeight || canvas.height;
  const transform = Cesium.SceneTransforms.worldToWindowCoordinates ?? Cesium.SceneTransforms.wgs84ToWindowCoordinates;
  const placed = [];
  const slots = [...trackLabelSlots].sort((left, right) => left.priority - right.priority);
  for (const slot of slots) {
    const position = slot.entity.position?.getValue(time);
    const point = position ? transform(scene, position) : null;
    const distance = position ? Cesium.Cartesian3.distance(camera, position) : Infinity;
    const onScreen = point && point.x >= -40 && point.x <= width + 40 && point.y >= -30 && point.y <= height + 30;
    if (!onScreen || distance > slot.range) {
      slot.entity.label.show = false;
      if (slot.strength) slot.strength.label.show = false;
      continue;
    }
    const textWidth = estimateLabelWidth(slot.text);
    const centerX = point.x + slot.offsetX;
    // 先尝试原位，再沿垂直方向错层堆叠；密集焦点区也能保留全部单位名称。
    let chosen = null;
    for (const yOffset of [slot.offsetY, slot.offsetY - 18, slot.offsetY - 36, slot.offsetY - 54, slot.offsetY - 72, slot.offsetY + 18]) {
      const rect = {
        left: centerX - textWidth / 2,
        right: centerX + textWidth / 2,
        top: point.y + yOffset - 23,
        bottom: point.y + yOffset
      };
      const conflict = placed.some(other =>
        !(rect.right < other.left || rect.left > other.right || rect.bottom < other.top || rect.top > other.bottom));
      if (!conflict) {
        chosen = { rect, yOffset };
        break;
      }
    }
    if (!chosen) {
      slot.entity.label.show = false;
      if (slot.strength) slot.strength.label.show = false;
      continue;
    }
    if (slot.currentOffsetY !== chosen.yOffset) {
      slot.currentOffsetY = chosen.yOffset;
      slot.entity.label.pixelOffset = new Cesium.Cartesian2(slot.offsetX, chosen.yOffset);
    }
    slot.entity.label.show = true;
    placed.push(chosen.rect);
    if (!slot.strength) continue;
    if (distance > slot.strengthRange) {
      slot.strength.label.show = false;
      continue;
    }
    const strengthText = slot.strength.label.text?.getValue
      ? slot.strength.label.text.getValue(time)
      : String(slot.strength.label.text ?? '');
    const strengthWidth = estimateLabelWidth(strengthText);
    const strengthRect = {
      left: centerX - strengthWidth / 2,
      right: centerX + strengthWidth / 2,
      top: point.y + 8,
      bottom: point.y + 24
    };
    const strengthConflict = placed.some(other =>
      !(strengthRect.right < other.left || strengthRect.left > other.right ||
        strengthRect.bottom < other.top || strengthRect.top > other.bottom));
    slot.strength.label.show = !strengthConflict;
    if (!strengthConflict) placed.push(strengthRect);
  }
}

// 暂停时也让箭头内部的光点持续流过，表达“部队仍在推进”。
// 24 fps 足够形成流动感，同时避免常驻 60 fps 渲染拖慢地图。
function startTrackFlow() {
  if (trackFlowFrame) return;
  const step = now => {
    trackFlowFrame = 0;
    if (!viewer || layerState.tracks === false || !activeTrackAnimations.length) return;
    // 切到分析视图后地图不在前台：保留轻量轮询，回到态势视图时自动恢复。
    if (!document.querySelector('.orbit-dashboard')) {
      trackFlowFrame = requestAnimationFrame(step);
      return;
    }
    if (now - trackFlowLast >= 1000 / 20) {
      trackFlowLast = now;
      const phase = (now % 2400) / 2400;
      for (const state of activeTrackAnimations) state.flow = phase;
      // 相机移动或标签随部队推进时，每 300ms 重新做一次屏幕避让。
      if (now - trackLabelLast >= 300) {
        trackLabelLast = now;
        declutterTrackLabels();
      }
      // 页面不可见时不请求渲染，回到前台后由 rAF 自动续上。
      if (!document.hidden) viewer.scene.requestRender();
    }
    trackFlowFrame = requestAnimationFrame(step);
  };
  trackFlowFrame = requestAnimationFrame(step);
}

function trackTime(value) {
  const text = String(value ?? '');
  const time = Date.parse(text.length <= 10 ? text + 'T00:00:00Z' : text);
  return Number.isFinite(time) ? time : null;
}

// 路线按真实日期排序，并累计每段的公里数；后续的“当前位置”都在里程轴上插值。
function buildTrackRoute(unit) {
  const points = (unit.path ?? [])
    .map(point => ({ ...point, time: trackTime(point.date) }))
    .filter(point => point.time !== null && Number.isFinite(point.lng) && Number.isFinite(point.lat))
    .sort((left, right) => left.time - right.time);
  const cumulative = [0];
  for (let index = 1; index < points.length; index += 1) {
    cumulative[index] = cumulative[index - 1] + Cesium.Cartesian3.distance(
      Cesium.Cartesian3.fromDegrees(points[index - 1].lng, points[index - 1].lat),
      Cesium.Cartesian3.fromDegrees(points[index].lng, points[index].lat)
    ) / 1000;
  }
  return { points, cumulative, total: cumulative.at(-1) ?? 0 };
}

function trackStateFor(unit) {
  const route = buildTrackRoute(unit);
  if (!route.points.length) return null;
  let state = trackStates.get(unit.slug);
  if (!state) {
    state = { route, head: 0, from: 0, to: 0, value: 1, initialized: false };
    trackStates.set(unit.slug, state);
  } else {
    state.route = route;
  }
  state.unit = unit;
  // 箭头长度取全程的约五分之一并限定在 90–850 公里：推进到中途时，
  // 箭头起点跟随当前位置后退，而不是永远停在出发地。
  state.arrowLength = Math.max(90, Math.min(850, route.total * 0.22));
  return state;
}

function trackDistanceAt(route, cutoff) {
  if (route.points.length < 2) return 0;
  const time = (trackTime(cutoff) ?? 0) + 86400000 - 1;
  if (time <= route.points[0].time) return 0;
  if (time >= route.points.at(-1).time) return route.total;
  const nextIndex = route.points.findIndex(point => point.time > time);
  if (nextIndex <= 0) return route.total;
  const previous = route.points[nextIndex - 1];
  const next = route.points[nextIndex];
  const ratio = (time - previous.time) / Math.max(1, next.time - previous.time);
  return route.cumulative[nextIndex - 1] +
    (route.cumulative[nextIndex] - route.cumulative[nextIndex - 1]) * ratio;
}

function trackPositionAt(route, distance) {
  const points = route.points;
  if (!points.length) return null;
  if (points.length === 1 || route.total <= 0) return [points[0].lng, points[0].lat];
  const target = Math.max(0, Math.min(route.total, distance));
  let index = 1;
  while (index < points.length - 1 && route.cumulative[index] < target) index += 1;
  const from = route.cumulative[index - 1];
  const span = route.cumulative[index] - from || 1;
  const ratio = (target - from) / span;
  return [
    points[index - 1].lng + (points[index].lng - points[index - 1].lng) * ratio,
    points[index - 1].lat + (points[index].lat - points[index - 1].lat) * ratio
  ];
}

// 取路线上 [from, to] 里程之间的折线，包含所有中间节点和两端插值点。
function trackPathBetween(route, from, to) {
  if (!route.points.length) return [];
  const start = Math.max(0, Math.min(route.total, from));
  const end = Math.max(start, Math.min(route.total, to));
  const output = [trackPositionAt(route, start)];
  for (let index = 0; index < route.points.length; index += 1) {
    const distance = route.cumulative[index];
    if (distance > start && distance < end) output.push([route.points[index].lng, route.points[index].lat]);
  }
  output.push(trackPositionAt(route, end));
  return output;
}

function interpolateNumber(from, to, ratio) {
  if (Number.isFinite(from) && Number.isFinite(to)) return Math.round(from + (to - from) * ratio);
  return Number.isFinite(to) ? to : Number.isFinite(from) ? from : null;
}

// 兵力优先取月度节点线性插值；只有单点记录时按“投入时兵力”展示。
function trackStrengthAt(unit, cutoff) {
  const source = unit.strengthTimeline?.length ? unit.strengthTimeline : unit.strength ? [unit.strength] : [];
  const rows = source
    .map(row => ({ ...row, time: trackTime(row.date) }))
    .filter(row => row.time !== null)
    .sort((left, right) => left.time - right.time);
  if (!rows.length) return null;
  const time = (trackTime(cutoff) ?? 0) + 86400000 - 1;
  if (time <= rows[0].time) return { ...rows[0], basis: rows[0].date, interpolated: false };
  const next = rows.find(row => row.time > time);
  if (!next) {
    const last = rows.at(-1);
    return { ...last, basis: last.date, interpolated: false };
  }
  const previous = rows.filter(row => row.time <= time).at(-1) ?? rows[0];
  const ratio = (time - previous.time) / Math.max(1, next.time - previous.time);
  return {
    date: next.date,
    basis: previous.date + ' → ' + next.date,
    interpolated: true,
    personnel: interpolateNumber(previous.personnel, next.personnel, ratio),
    tanks: interpolateNumber(previous.tanks, next.tanks, ratio),
    artillery: interpolateNumber(previous.artillery, next.artillery, ratio),
    aircraft: interpolateNumber(previous.aircraft, next.aircraft, ratio),
    ships: Number.isFinite(next.ships) ? next.ships : previous.ships ?? null,
    note: next.note ?? previous.note ?? ''
  };
}

function formatTroops(value) {
  if (!Number.isFinite(value)) return null;
  if (value >= 10000) {
    const wan = value / 10000;
    return (wan >= 100 ? Math.round(wan) : wan.toFixed(1).replace(/\.0$/, '')) + ' 万';
  }
  return Math.round(value).toLocaleString('zh-CN');
}

function formatTroopRange(low, high) {
  const left = formatTroops(low);
  const right = formatTroops(high);
  if (!left && !right) return '资料缺失';
  if (!left) return '至多 ' + right;
  if (!right || low === high) return left;
  return left + '–' + right;
}

function trackStrengthLine(strength) {
  if (!strength) return '';
  const parts = [];
  if (Number.isFinite(strength.personnel)) {
    parts.push('兵力 ' + formatTroops(strength.personnel) + (strength.interpolated ? '（估）' : ''));
  }
  if (Number.isFinite(strength.tanks) && strength.tanks > 0) parts.push('坦克 ' + Math.round(strength.tanks));
  return parts.slice(0, 2).join(' · ');
}

function trackInspectionFacts(unit, strength) {
  const facts = [];
  if (unit.typeLabel) facts.push({ label: '编制', value: unit.typeLabel + (unit.parentName ? ' · ' + unit.parentName : '') });
  if (strength) {
    if (Number.isFinite(strength.personnel)) {
      facts.push({ label: '兵力', value: formatTroops(strength.personnel) + (strength.interpolated ? '（按节点插值）' : '') });
    }
    if (Number.isFinite(strength.tanks)) facts.push({ label: '坦克', value: Math.round(strength.tanks).toLocaleString('zh-CN') });
    if (Number.isFinite(strength.artillery)) facts.push({ label: '火炮', value: Math.round(strength.artillery).toLocaleString('zh-CN') });
    if (Number.isFinite(strength.aircraft)) facts.push({ label: '飞机', value: Math.round(strength.aircraft).toLocaleString('zh-CN') });
  }
  const battleCasualties = (unit.battleRefs ?? []).filter(battle => battle.casualties);
  for (const battle of battleCasualties.slice(0, 2)) {
    facts.push({
      label: '战役伤亡',
      value: battle.title + ' ' + formatTroopRange(battle.casualties.low, battle.casualties.high) + '（同阵营）'
    });
  }
  if (unit.battleRefs?.length) {
    facts.push({
      label: '关联战役',
      value: unit.battleRefs.slice(0, 3).map(battle => battle.title).join('、') +
        (unit.battleRefs.length > 3 ? ' 等' : '')
    });
  }
  return facts;
}

function trackEntityPositions(route, from, to) {
  if (to - from < 0.05) return [];
  const path = trackPathBetween(route, from, to);
  return path.length > 1 ? surfaceLinePositions(path.flat()) : [];
}

// 箭头段不足两个点时补一小段短线，避免播放中只剩光点、白线完全消失。
function trackArrowPositions(state) {
  const from = Math.max(0, state.head - state.arrowLength);
  const positions = trackEntityPositions(state.route, from, state.head);
  if (positions.length >= 2) return positions;
  const end = trackPositionAt(state.route, state.head);
  const start = trackPositionAt(state.route, Math.max(0, state.head - 5));
  return end && start ? surfaceLinePositions([start[0], start[1], end[0], end[1]]) : positions;
}

// 控制带 = 当前战线向两侧各偏移约 120 公里后围成的走廊面。
function frontlineBandHierarchy(points) {
  const leftEdge = offsetFrontline(points, 120);
  const rightEdge = offsetFrontline(points, -120);
  return new Cesium.PolygonHierarchy(surfaceLinePositions([
    ...leftEdge.flatMap(([lat, lng]) => [lng, lat]),
    ...rightEdge.slice().reverse().flatMap(([lat, lng]) => [lng, lat])
  ], SURFACE_POLYGON_HEIGHT));
}

function animateFrontlineMovement() {
  const tracksRunning = activeTrackAnimations.some(state => state.value < 1);
  if (!frontlineAnimations.length && !tracksRunning) {
    for (const state of activeTrackAnimations) state.head = state.to;
    return;
  }
  const start = performance.now();
  // 播放时把动画拉长到接近整月间隔，前线在整个月份里持续滑动；
  // 手动拖动时间轴时仍用较短的 700ms，避免拖尾。
  const duration = transitionDuration(playbackState, 700);
  let value = 0;
  const step = now => {
    // 与国界一致：按真实时间推进，同时限制单帧最多前进 1/6，
    // 极慢设备上也能看到多个插值位置而不是一帧跳过去。
    const time = Math.max(0, Math.min(1, (now - start) / duration));
    value = Math.max(value, Math.min(time, value + 1/6));
    const progress = value;
    // smoothstep 让起步和收尾都不会突然顿住。
    const eased = smoothStep(progress);
    for (const animation of frontlineAnimations) {
      animation.points = interpolateFrontline(animation.from, animation.to, eased);
      frontlineLivePoints.set(animation.frontId, { date: animation.date, points: animation.points.slice() });
    }
    // 控制带只在动画期间按约 10Hz 更新；多边形不逐帧三角化，静止时保持常量。
    for (const slot of frontlineBandSlots) {
      if (slot.animation.points === slot.lastPoints) continue;
      if (progress < 1 && now - slot.lastUpdate < 90) continue;
      slot.entity.polygon.hierarchy = frontlineBandHierarchy(slot.animation.points);
      slot.lastPoints = slot.animation.points;
      slot.lastUpdate = now;
    }
    // 轨迹头部沿路线连续推进；箭头与名称随 CallbackProperty 一起移动。
    for (const state of activeTrackAnimations) {
      if (state.value >= 1) {
        state.head = state.to;
        continue;
      }
      state.value = Math.max(state.value, Math.min(time, state.value + 1/6));
      state.head = state.from + (state.to - state.from) * smoothStep(state.value);
    }
    // 轨迹折线按约 20Hz 替换为常量几何；动画结束后不再触发任何重建。
    for (const slot of trackLineSlots) {
      const state = slot.state;
      if (slot.lastHead === state.head) continue;
      if (state.value < 1 && now - slot.lastUpdate < 45) continue;
      slot.lastHead = state.head;
      slot.lastUpdate = now;
      slot.trail.polyline.positions = trackEntityPositions(state.route, 0, state.head);
      const arrow = trackArrowPositions(state);
      slot.glow.polyline.positions = arrow;
      slot.arrow.polyline.positions = arrow;
      if (slot.core) slot.core.polyline.positions = arrow;
    }
    viewer.scene.requestRender();
    const unfinished = progress < 1 || activeTrackAnimations.some(state => state.value < 1);
    replayAnimationFrame = unfinished ? requestAnimationFrame(step) : 0;
  };
  replayAnimationFrame = requestAnimationFrame(step);
}
function clearStrategicEntities() {
  for (const entity of strategicEntities) {
    viewer.entities.remove(entity);
    horizonTracked.delete(entity);
  }
  strategicEntities.length = 0;
  operationPulses = [];
  controlPulses = [];
  if (strategicPulseFrame) cancelAnimationFrame(strategicPulseFrame);
  strategicPulseFrame = 0;
}

function addStrategicEntity(entity, group = 'site') {
  // viewer.entities.add 对普通对象会创建新的 Entity，必须保存返回值再控制显隐。
  const added = viewer.entities.add(entity);
  added.__orbitGroup = group;
  setShown(added, layerState.strategic && (group !== 'operation' || layerState.operationArrows !== false));
  strategicEntities.push(added);
  return added;
}

// 行动箭头上的光点沿线段循环推进；城市易手时用扩散环强调“本月变化”。
// 只有战略层开启且存在脉冲实体时才持续请求渲染，关闭后立刻停帧。
function startStrategicPulses() {
  // 软件渲染、浏览器自动化或用户要求减少动效时不启动持续重绘，静态光点仍保留。
  if (softwareScene) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  if (strategicPulseFrame || (!operationPulses.length && !controlPulses.length)) return;
  const step = now => {
    strategicPulseFrame = requestAnimationFrame(step);
    if (!layerState.strategic || (!operationPulses.length && !controlPulses.length)) {
      cancelAnimationFrame(strategicPulseFrame);
      strategicPulseFrame = 0;
      return;
    }
    if (document.hidden || now - strategicPulseLast < 80) return;
    // 月份回放时国界、战线和部队动画已经占满渲染预算，装饰性光点暂停推进；
    // 播放结束后自动恢复，不需要重新启动循环。
    if (playbackState.playing) return;
    // 全球视角下箭头和城市标签都不可见，暂停逐帧更新，保留交互时的按需重绘。
    if (viewer.camera.positionCartographic.height > 14000000) return;
    strategicPulseLast = now;
    for (const pulse of operationPulses) {
      const span = pulse.end - pulse.start;
      const t = span > 0 ? ((now - pulse.start) % span) / span : 0;
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const head = eased * (pulse.points.length - 1);
      const index = Math.min(pulse.points.length - 2, Math.floor(head));
      const local = head - index;
      const from = pulse.points[index];
      const to = pulse.points[index + 1];
      const lng = from[0] + (to[0] - from[0]) * local;
      const lat = from[1] + (to[1] - from[1]) * local;
      pulse.head.position = Cesium.Cartesian3.fromDegrees(lng, lat, SURFACE_LINE_HEIGHT + 20);
      pulse.halo.position = pulse.head.position;
      const arrowsOn = layerState.strategic && layerState.operationArrows !== false;
      setShown(pulse.head, arrowsOn);
      setShown(pulse.halo, arrowsOn);
    }
    for (const ring of controlPulses) {
      const t = ((now - ring.start) % ring.cycle) / ring.cycle;
      ring.entity.point.pixelSize = 8 + t * 34;
      ring.entity.point.color = ring.color.withAlpha(0.34 * (1 - t));
      ring.entity.point.outlineColor = ring.color.withAlpha(0.7 * (1 - t));
      ring.entity.point.outlineWidth = 1 + t * 1.4;
      setShown(ring.entity, layerState.strategic);
    }
    viewer.scene.requestRender();
  };
  strategicPulseFrame = requestAnimationFrame(step);
}

// 战略设施图层：城市按当月控制权着色，铁路/机场/工厂按类别着色，
// 行动箭头只在行动的起止月份内出现。所有位置都是公开史料整理的示意点。
// 实体只在数据首次到达时创建一次；之后换月只更新显隐、颜色与说明，
// 播放时铁路、点位和标签不会因为反复删除重建而闪烁。
function makeStrategicInspection(name, date, note, facts, source) {
  return {
    name,
    date,
    note,
    source: '公开史料整理 · 示意位置',
    evidence: strategicData?.meta?.note ?? '公开史料整理的近似位置，不表示精确坐标。',
    facts,
    sources: source ? [source] : []
  };
}

function buildStrategicScene(data) {
  clearStrategicEntities();
  strategicCitySlots.length = 0;
  strategicRailwaySlots.length = 0;
  strategicFacilitySlots.length = 0;
  strategicOperationSlots.length = 0;
  if (!data?.cities?.length) return;

  for (const site of data.cities ?? []) {
    const tier = site.tier === 'capital' ? 0 : site.tier === 'major' ? 1 : 2;
    const range = [14000000, 9000000, 6000000][tier];
    const position = Cesium.Cartesian3.fromDegrees(site.coords[0], site.coords[1], SURFACE_LINE_HEIGHT);
    const inspectionFor = (month, control) => makeStrategicInspection(
      site.nameZh,
      month,
      site.note,
      [
        { label: '类型', value: tier === 0 ? '首都' : tier === 1 ? '主要城市' : '战略城市' },
        { label: '控制', value: factionLabel(control.faction) + (control.label ? ' · ' + control.label : '') + (control.date && control.changed ? '（' + control.date + '）' : '') },
        ...(Number.isFinite(site.population) ? [{ label: '人口', value: '约 ' + formatTroops(site.population) }] : []),
        ...(control.changed ? [{ label: '本月变化', value: control.label ?? '控制权变更' }] : []),
        { label: '英文名', value: site.nameEn }
      ],
      site.source
    );
    const point = addStrategicEntity({
      name: site.nameZh,
      position,
      properties: { inspection: inspectionFor('', { faction: site.faction ?? 'neutral', label: null, date: site.period?.start ?? null, changed: false }) },
      point: {
        pixelSize: tier === 0 ? 9 : tier === 1 ? 7 : 6,
        color: Cesium.Color.fromCssColorString(factionCssColor(site.faction ?? 'neutral')),
        outlineColor: Cesium.Color.fromCssColorString('#071421').withAlpha(0.92),
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      },
      label: {
        text: (tier === 0 ? '★ ' : tier === 1 ? '◆ ' : '◇ ') + site.nameZh,
        // 城市名与国名使用同一套风格：奶油白无衬线，只留 1 px 深色描边。
        // 原来的 3 px 黑描边加不透明底牌，在缩小时会变成一圈发糊的黑边。
        font: (tier === 0 ? '600 12px' : tier === 1 ? '600 11px' : '11px') + ' "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#f3ead6'),
        outlineColor: Cesium.Color.fromCssColorString('#12100d').withAlpha(0.72),
        outlineWidth: 1,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: false,
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(9, -5),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(500000, 1, 12000000, 0.62),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, range)
      }
    });
    const ring = addStrategicEntity({
      name: site.nameZh + ' · 本月控制变更',
      position,
      properties: { inspection: inspectionFor('', controlAt(site, '')) },
      point: {
        pixelSize: 10,
        color: Cesium.Color.fromCssColorString('#ffffff').withAlpha(0.3),
        outlineColor: Cesium.Color.fromCssColorString('#ffffff').withAlpha(0.68),
        outlineWidth: 1,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      }
    });
    setShown(ring, false);
    const population = Number.isFinite(site.population) && site.population >= 500000
      ? addStrategicEntity({
        name: site.nameZh + ' · 人口',
        position,
        properties: { inspection: inspectionFor('', controlAt(site, '')) },
        label: {
          text: '约 ' + formatTroops(site.population),
          font: '10px "Microsoft YaHei", sans-serif',
          fillColor: Cesium.Color.fromCssColorString('#d8c9ac'),
          outlineColor: Cesium.Color.fromCssColorString('#12100d').withAlpha(0.6),
          outlineWidth: 1,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
          verticalOrigin: Cesium.VerticalOrigin.TOP,
          pixelOffset: new Cesium.Cartesian2(9, 4),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, tier === 0 ? 2600000 : 1600000)
        }
      })
      : null;
    strategicCitySlots.push({ site, tier, range, point, ring, population, inspectionFor });
  }

  for (const line of data.railways ?? []) {
    if (!Array.isArray(line.points) || line.points.length < 2) continue;
    const inspection = makeStrategicInspection(
      line.nameZh,
      '',
      line.note,
      [
        { label: '类型', value: '铁路示意线' },
        { label: '节点', value: line.points.length + ' 个' },
        { label: '英文名', value: line.nameEn }
      ],
      line.source
    );
    const lineEntity = addStrategicEntity({
      name: line.nameZh,
      properties: { inspection },
      polyline: {
        positions: surfaceLinePositions(line.points.flat()),
        width: 2,
        material: new Cesium.PolylineDashMaterialProperty({
          color: Cesium.Color.fromCssColorString('#c9b77f').withAlpha(0.55),
          dashLength: 12
        }),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 15000000)
      }
    });
    // 铁路名标在线段中点，而不是节点上；节点通常正好是城市，
    // 两个标签叠在一起会互相遮挡。取最长一段的中点，标在开阔地带上。
    let middle = line.points[0];
    let longest = -1;
    for (let index = 1; index < line.points.length; index++) {
      const [startX, startY] = line.points[index - 1];
      const [endX, endY] = line.points[index];
      const length = (endX - startX) ** 2 + (endY - startY) ** 2;
      if (length > longest) {
        longest = length;
        middle = [(startX + endX) / 2, (startY + endY) / 2];
      }
    }
    const labelEntity = addStrategicEntity({
      name: line.nameZh + ' · 标注',
      position: Cesium.Cartesian3.fromDegrees(middle[0], middle[1], SURFACE_LINE_HEIGHT),
      properties: { inspection },
      label: {
        text: line.nameZh,
        font: '10px "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#e7dcc1'),
        outlineColor: Cesium.Color.fromCssColorString('#12100d').withAlpha(0.62),
        outlineWidth: 1,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: false,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -8),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 2200000)
      }
    });
    strategicRailwaySlots.push({ line, lineEntity, labelEntity });
  }

  for (const site of data.airfields ?? []) {
    const inspection = makeStrategicInspection(
      site.nameZh,
      '',
      site.note,
      [
        { label: '类型', value: AIRFIELD_LABELS[site.kind] ?? '机场' },
        { label: '归属', value: factionLabel(site.faction) },
        { label: '英文名', value: site.nameEn }
      ],
      site.source
    );
    const entity = addStrategicEntity({
      name: site.nameZh,
      position: Cesium.Cartesian3.fromDegrees(site.coords[0], site.coords[1], SURFACE_LINE_HEIGHT),
      properties: { inspection },
      billboard: {
        image: strategicFacilityIcon('airfield', site.faction),
        width: 31,
        height: 31,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(260000, 1.16, 3200000, 0.62),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 3200000)
      },
      label: {
        text: site.nameZh,
        font: '11px "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#f4d79b'),
        outlineColor: Cesium.Color.fromCssColorString('#12100d').withAlpha(0.65),
        outlineWidth: 1,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString('#071018').withAlpha(0.52),
        backgroundPadding: new Cesium.Cartesian2(5, 2),
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        pixelOffset: new Cesium.Cartesian2(21, 0),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(300000, 1, 1600000, 0.62),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1450000)
      }
    });
    strategicFacilitySlots.push({ site, entity, kind: 'airfield' });
  }

  for (const site of data.factories ?? []) {
    const inspection = makeStrategicInspection(
      site.nameZh,
      '',
      site.note,
      [
        { label: '类型', value: '工厂' },
        { label: '产品', value: site.product },
        { label: '归属', value: factionLabel(site.faction) },
        { label: '英文名', value: site.nameEn }
      ],
      site.source
    );
    const entity = addStrategicEntity({
      name: site.nameZh,
      position: Cesium.Cartesian3.fromDegrees(site.coords[0], site.coords[1], SURFACE_LINE_HEIGHT),
      properties: { inspection },
      billboard: {
        image: strategicFacilityIcon('factory', site.faction),
        width: 31,
        height: 31,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(240000, 1.16, 3000000, 0.6),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 3000000)
      },
      label: {
        text: site.nameZh,
        font: '11px "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#efb69a'),
        outlineColor: Cesium.Color.fromCssColorString('#12100d').withAlpha(0.65),
        outlineWidth: 1,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString('#071018').withAlpha(0.52),
        backgroundPadding: new Cesium.Cartesian2(5, 2),
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        pixelOffset: new Cesium.Cartesian2(21, 0),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(250000, 1, 1400000, 0.6),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1250000)
      }
    });
    strategicFacilitySlots.push({ site, entity, kind: 'factory' });
  }

  // 港口单独一层：锚形图标 + 当月实际控制方着色，控制权变化时图标外环同步换色。
  for (const site of data.ports ?? []) {
    const inspectionFor = month => {
      const control = controlAt(site, month);
      return makeStrategicInspection(
        site.nameZh,
        month,
        site.note,
        [
          { label: '类型', value: PORT_LABELS[site.kind] ?? '港口' },
          { label: '控制', value: factionLabel(control.faction) + (control.label ? ' · ' + control.label : '') },
          ...(control.changed ? [{ label: '本月变化', value: control.label ?? '控制权变更' }] : []),
          { label: '英文名', value: site.nameEn }
        ],
        site.source
      );
    };
    const control = controlAt(site, strategicMonth || '1937-07');
    const entity = addStrategicEntity({
      name: site.nameZh,
      position: Cesium.Cartesian3.fromDegrees(site.coords[0], site.coords[1], SURFACE_LINE_HEIGHT),
      properties: { inspection: inspectionFor(strategicMonth || '1937-07') },
      billboard: {
        image: strategicFacilityIcon('port', control.faction),
        width: 30,
        height: 30,
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(240000, 1.14, 2800000, 0.58),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 2800000)
      },
      label: {
        text: site.nameZh,
        font: '11px "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#a9d9ef'),
        outlineColor: Cesium.Color.fromCssColorString('#061019').withAlpha(0.7),
        outlineWidth: 1,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString('#061019').withAlpha(0.55),
        backgroundPadding: new Cesium.Cartesian2(5, 2),
        horizontalOrigin: Cesium.HorizontalOrigin.LEFT,
        verticalOrigin: Cesium.VerticalOrigin.CENTER,
        pixelOffset: new Cesium.Cartesian2(21, 0),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(220000, 1, 1300000, 0.58),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1050000)
      }
    });
    strategicFacilitySlots.push({ site, entity, kind: 'port', inspectionFor, iconFaction: control.faction });
  }

  for (const arrow of data.operationArrows ?? []) {
    const color = Cesium.Color.fromCssColorString(
      arrow.faction === 'axis' ? '#e2603f'
        : arrow.faction === 'allies' ? '#3f7fb5'
          : arrow.faction === 'comintern' ? '#a1304a' : '#b39a5f'
    );
    const inspection = makeStrategicInspection(
      arrow.label,
      arrow.start,
      arrow.note,
      [
        { label: '类型', value: '进攻/行动箭头' },
        { label: '行动', value: operationLabel(arrow.operation) },
        { label: '时间', value: arrow.start + ' → ' + arrow.end },
        { label: '阵营', value: factionLabel(arrow.faction) }
      ],
      arrow.source
    );
    const positions = surfaceLinePositions([...arrow.from, ...arrow.to]);
    const glow = addStrategicEntity({
      name: arrow.label + ' · 箭头光晕',
      properties: { inspection },
      polyline: {
        positions,
        width: 9,
        material: new Cesium.PolylineGlowMaterialProperty({ color: color.withAlpha(0.22), glowPower: 0.18 }),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 16000000)
      }
    }, 'operation');
    const line = addStrategicEntity({
      name: arrow.label,
      properties: { inspection },
      polyline: {
        positions,
        width: 5,
        material: new Cesium.PolylineArrowMaterialProperty(color.withAlpha(0.95)),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 16000000)
      }
    }, 'operation');
    const flat = [...arrow.from, ...arrow.to];
    const timing = 5200 + (arrow.label.length % 5) * 620;
    const halo = addStrategicEntity({
      name: arrow.label + ' · 推进光晕',
      position: Cesium.Cartesian3.fromDegrees(flat[0], flat[1], SURFACE_LINE_HEIGHT + 20),
      properties: { inspection },
      point: {
        pixelSize: 14,
        color: color.withAlpha(0.16),
        outlineColor: color.withAlpha(0.34),
        outlineWidth: 1,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 16000000)
      }
    }, 'operation');
    const head = addStrategicEntity({
      name: arrow.label + ' · 推进光点',
      position: Cesium.Cartesian3.fromDegrees(flat[0], flat[1], SURFACE_LINE_HEIGHT + 20),
      properties: { inspection },
      point: {
        pixelSize: 5,
        color: Cesium.Color.fromCssColorString('#fff4dd').withAlpha(0.95),
        outlineColor: color.withAlpha(0.8),
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 16000000)
      }
    }, 'operation');
    const pulsePoints = [];
    for (let index = 0; index + 1 < flat.length; index += 2) pulsePoints.push([flat[index], flat[index + 1]]);
    const labelEntity = arrowMidpoint(arrow) ? addStrategicEntity({
      name: arrow.label + ' · 标注',
      position: Cesium.Cartesian3.fromDegrees(arrowMidpoint(arrow)[0], arrowMidpoint(arrow)[1], SURFACE_LINE_HEIGHT),
      properties: { inspection },
      label: {
        text: arrow.label,
        font: '600 11px "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#f6e5d6'),
        outlineColor: Cesium.Color.fromCssColorString('#050b12'),
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString('#071421').withAlpha(0.62),
        backgroundPadding: new Cesium.Cartesian2(5, 2),
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 9000000)
      }
    }, 'operation') : null;
    strategicOperationSlots.push({
      arrow,
      points: pulsePoints,
      timing,
      pulseStart: performance.now() - Math.random() * timing,
      head,
      halo,
      label: labelEntity,
      entities: [glow, line, halo, head, ...(labelEntity ? [labelEntity] : [])]
    });
  }
}

function applyStrategicMonth(month, faction = '') {
  if (!viewer || !strategicData) return;
  strategicMonth = month;
  strategicFaction = faction;
  const visible = visibleStrategic(strategicData, month, faction);
  const base = layerState.strategic;
  const cityIds = new Set(visible.cities.map(item => item.id));
  const railwayIds = new Set(visible.railways.map(item => item.id));
  const airfieldIds = new Set(visible.airfields.map(item => item.id));
  const factoryIds = new Set(visible.factories.map(item => item.id));
  const portIds = new Set(visible.ports.map(item => item.id));
  const operationIds = new Set(visible.operations.map(item => item.id));
  controlPulses = [];
  operationPulses = [];

  for (const slot of strategicCitySlots) {
    const active = base && cityIds.has(slot.site.id);
    const control = controlAt(slot.site, month);
    const color = Cesium.Color.fromCssColorString(factionCssColor(control.faction));
    const inspection = slot.inspectionFor(month, control);
    slot.point.properties = { inspection };
    slot.point.point.color = color;
    slot.point.point.outlineColor = Cesium.Color.fromCssColorString('#071421').withAlpha(0.92);
    setShown(slot.point, active);
    if (slot.population) {
      slot.population.properties = { inspection };
      setShown(slot.population, active);
    }
    if (slot.ring) {
      slot.ring.properties = { inspection };
      slot.ring.point.color = color.withAlpha(0.3);
      slot.ring.point.outlineColor = color.withAlpha(0.68);
      const changed = active && control.changed;
      setShown(slot.ring, changed);
      if (changed) {
        controlPulses.push({
          entity: slot.ring,
          color,
          start: performance.now() - Math.random() * 1800,
          cycle: 2200 + Math.random() * 700
        });
      }
    }
  }

  for (const slot of strategicRailwaySlots) {
    const active = base && railwayIds.has(slot.line.id);
    setShown(slot.lineEntity, active);
    if (slot.labelEntity) setShown(slot.labelEntity, active);
  }

  for (const slot of strategicFacilitySlots) {
    const active = base && (airfieldIds.has(slot.site.id) || factoryIds.has(slot.site.id) || portIds.has(slot.site.id));
    if (slot.kind === 'port') {
      const control = controlAt(slot.site, month);
      if (slot.iconFaction !== control.faction) {
        slot.entity.billboard.image = strategicFacilityIcon('port', control.faction);
        slot.iconFaction = control.faction;
      }
      slot.entity.properties = { inspection: slot.inspectionFor(month) };
    }
    setShown(slot.entity, active);
  }

  const arrowsOn = base && layerState.operationArrows !== false;
  for (const slot of strategicOperationSlots) {
    const active = arrowsOn && operationIds.has(slot.arrow.id);
    for (const entity of slot.entities) setShown(entity, active);
    if (active && slot.points.length >= 2) {
      operationPulses.push({
        points: slot.points,
        head: slot.head,
        halo: slot.halo,
        start: slot.pulseStart,
        end: slot.timing
      });
    }
  }

  startStrategicPulses();
  updateHorizonCulling(true);
  viewer.scene.requestRender();
}

function rebuildStrategicSites(data, cutoff, filters = {}) {
  if (!viewer) return;
  if (strategicData !== data) {
    strategicData = data ?? null;
    if (strategicData) buildStrategicScene(strategicData);
    else clearStrategicEntities();
  }
  if (!strategicData) return;
  applyStrategicMonth(String(cutoff ?? '').slice(0, 7), filters.faction ?? '');
}

function setReplay(input) {
  const { cutoff, frontlines, tracks, strategic, theater, faction } = input;
  if (!viewer) return;
  lastReplayInput = { cutoff, frontlines, tracks, strategic, theater, faction };
  if (replayAnimationFrame) cancelAnimationFrame(replayAnimationFrame);
  replayAnimationFrame = 0;
  frontlineAnimations = [];
  frontlineBandSlots = [];
  for (const entity of replayEntities) {
    viewer.entities.remove(entity);
    // 背面剔除表也必须同步清理，否则播放时每换一个月都会遗留一批已删除实体。
    horizonTracked.delete(entity);
  }
  replayEntities.length = 0;
  const month = cutoff.slice(0, 7);
  for (const front of frontlines) {
    if (theater && front.theater !== theater) continue;
    if (faction && !front.belligerents.some(side => side.faction === faction)) continue;
    if (front.period.start.slice(0, 7) > month || front.period.end.slice(0, 7) < month) continue;
    const history = front.segments
      .filter(item => item.date.slice(0, 7) <= month)
      .sort((left, right) => left.date.localeCompare(right.date));
    const segment = history.filter(item => item.date.slice(0, 7) === month).at(-1) ?? history.at(-1);
    if (!segment || segment.points.length < 2) continue;
    const inferred = segment.source === 'interpolated';
    const color = Cesium.Color.fromCssColorString('#ee765e');
    const inspection = {
      name: front.nameZh,
      date: segment.date,
      note: segment.note,
      source: inferred ? '插值估算' : '人工整理的历史节点',
      evidence: segment.evidence,
      sources: segment.sources ?? []
    };
    const previousSegment = history.length > 1 && history.at(-2).points?.length > 1 ? history.at(-2) : null;
    const live = frontlineLivePoints.get(front.id);
    // 同一个月重新构建（例如切换图层）时，从当前画面位置继续，不回到月初；
    // 跨月时只有上一段动画的目标月份与历史节点一致，才沿用画面位置。
    const from = live && (live.date === previousSegment?.date || live.date === segment.date)
      ? live.points.slice()
      : previousSegment ? resampleFrontline(previousSegment.points, 40) : null;
    const animated = {
      frontId: front.id,
      date: segment.date,
      from,
      to: resampleFrontline(segment.points, 40)
    };
    animated.points = animated.from ? animated.from.slice() : animated.to;
    if (animated.from && !crossesDateLine(previousSegment.points) && !crossesDateLine(segment.points)) {
      frontlineAnimations.push(animated);
    }
    const previous = history.at(-4) ?? history.at(-2);
    if (previous?.points?.length > 1 && !crossesDateLine(previous.points) && !crossesDateLine(segment.points)) {
      const [previousLine, currentLine] = [previous.points, segment.points].map(points => resampleFrontline(points, 24));
      const movementKm = averageFrontlineShift(previousLine, currentLine);
      if (movementKm > 1) {
        const movedInspection = {
          ...inspection,
          name: front.nameZh + ' · 前线变化区估算',
          date: previous.date + ' → ' + segment.date,
          note: `该时间窗内的前线平均位移约 ${Math.round(movementKm)} 公里。`,
          source: inferred || previous.source === 'interpolated' ? '含插值估算' : '相邻人工节点间的变化示意',
          evidence: '连接所示时间窗前后两期战线得到的示意面，不表示精确占领范围',
          sources: [...(previous.sources ?? []), ...(segment.sources ?? [])]
        };
        replayEntities.push(viewer.entities.add({
          name: movedInspection.name,
          properties: { inspection: movedInspection },
          polygon: {
            hierarchy: new Cesium.PolygonHierarchy(surfaceLinePositions([
              ...previousLine.flatMap(([lat, lng]) => [lng, lat]),
              ...currentLine.slice().reverse().flatMap(([lat, lng]) => [lng, lat])
            ], SURFACE_POLYGON_HEIGHT)),
            material: Cesium.Color.fromCssColorString('#e2ac61').withAlpha(inferred ? 0.09 : 0.14),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString('#e2ac61').withAlpha(0.42)
          }
        }));
        for (let index = 2; index < previousLine.length; index += 5) {
          if (frontlinePointDistance(previousLine[index], currentLine[index]) < 10) continue;
          replayEntities.push(viewer.entities.add({
            name: front.nameZh + ' · 战线变化方向',
            properties: { inspection: movedInspection },
            polyline: {
              positions: surfaceLinePositions([
                previousLine[index][1], previousLine[index][0],
                currentLine[index][1], currentLine[index][0]
              ]),
              width: 3,
              material: new Cesium.PolylineArrowMaterialProperty(Cesium.Color.fromCssColorString('#f1c46f').withAlpha(0.9))
            }
          }));
        }
      }
    }
    if (!crossesDateLine(segment.points)) {
      const bandEntity = viewer.entities.add({
        name: front.nameZh + ' · 控制带估算',
        properties: { inspection: { ...inspection, name: front.nameZh + ' · 战线控制带', source: inspection.source + ' · 两侧约 120 公里示意' } },
        polygon: {
          hierarchy: frontlineBandHierarchy(animated.points),
          material: color.withAlpha(inferred ? 0.10 : 0.15),
          outline: true,
          outlineColor: color.withAlpha(0.38)
        }
      });
      replayEntities.push(bandEntity);
      frontlineBandSlots.push({ entity: bandEntity, animation: animated, lastPoints: animated.points, lastUpdate: 0 });
    }

    for (const [index, past] of history.slice(-5, -1).entries()) {
      if (past.points.length < 2) continue;
      const age = history.slice(-5, -1).length - index;
      const trailColor = color.withAlpha(0.08 + (4 - age) * 0.025);
      replayEntities.push(viewer.entities.add({
        name: front.nameZh + ' · ' + past.date,
        properties: { inspection: { ...inspection, date: past.date, note: past.note, name: front.nameZh + ' · 前线回放' } },
        polyline: {
          positions: surfaceLinePositions(past.points.flatMap(([lat, lng]) => [lng, lat])),
          width: 2,
          material: past.source === 'interpolated' ? new Cesium.PolylineDashMaterialProperty({ color: trailColor }) : trailColor
        }
      }));
    }

    replayEntities.push(viewer.entities.add({
      name: front.nameZh + ' · ' + segment.date,
      properties: { inspection },
      polyline: {
        positions: new Cesium.CallbackProperty(() =>
          surfaceLinePositions(animated.points.flatMap(([lat, lng]) => [lng, lat])), false),
        width: 4,
        material: inferred ? new Cesium.PolylineDashMaterialProperty({ color }) : color
      }
    }));
  }
  // 控制范围面：构建时已用 Turf 把战线缓冲裁到当年陆地轮廓内，
  // 这里按战线取当月及之前最近的一个人工节点，避免同一战线叠加多层。
  if (layerState.controlZones) {
    for (const zone of zonesForMonth(controlZoneData.zones, month, { theater, faction, frontlines })) {
      for (const rings of zone.points) {
        const [outer, ...holes] = rings;
        if (!outer?.length) continue;
        replayEntities.push(viewer.entities.add({
          name: zone.name,
          properties: { inspection: {
            name: zone.name, date: zone.date,
            note: zone.date + ' 人工战线节点两侧约 75 公里，并裁剪到陆地。',
            source: '人工战线缓冲 · CShapes 陆地裁剪',
            evidence: controlZoneData.note, sources: []
          } },
          polygon: {
            hierarchy: new Cesium.PolygonHierarchy(
              surfaceLinePositions(outer.flatMap(([lng, lat]) => [lng, lat]), SURFACE_POLYGON_HEIGHT),
              holes.map(ring => new Cesium.PolygonHierarchy(
                surfaceLinePositions(ring.flatMap(([lng, lat]) => [lng, lat]), SURFACE_POLYGON_HEIGHT)))
            ),
            material: Cesium.Color.fromCssColorString('#6fbfb2').withAlpha(0.22),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString('#7fd0c2').withAlpha(0.50)
          }
        }));
      }
    }
  }
  activeTrackAnimations = [];
  trackLabelSlots = [];
  trackLineSlots = [];
  for (const unit of tracks) {
    if (faction && unit.faction !== faction) continue;
    if (unit.period?.start?.slice(0, 7) > month || unit.period?.end?.slice(0, 7) < month) continue;
    if (theater && !unit.theaters.includes(theater)) continue;
    const state = trackStateFor(unit);
    if (!state) continue;
    const cutoffTime = (trackTime(cutoff) ?? 0) + 86399999;
    const reached = state.route.points.filter(point => point.time <= cutoffTime);
    const last = reached.at(-1) ?? state.route.points[0];
    if (!last) continue;
    const target = trackDistanceAt(state.route, cutoff);
    // 首次出现时直接落在当前月份的位置；之后从上一帧的画面位置继续推进，
    // 因此向前回放或来回拖动时间轴都不会跳回出发点。
    if (!state.initialized) {
      state.head = target;
      state.initialized = true;
    }
    state.from = Math.max(0, Math.min(state.route.total, Number.isFinite(state.head) ? state.head : target));
    state.to = target;
    state.value = Math.abs(state.from - state.to) < 0.5 ? 1 : 0;
    if (state.value === 1) state.head = target;
    activeTrackAnimations.push(state);

    const strength = trackStrengthAt(unit, cutoff);
    const color = factionColor(unit.faction);
    // 箭头使用比图例填色更饱和的阵营色，在大面积地形上仍能看清推进方向。
    const arrowColor = Cesium.Color.fromCssColorString(
      unit.faction === 'axis' ? '#e2603f'
        : unit.faction === 'allies' ? '#3f7fb5'
          : unit.faction === 'comintern' ? '#a1304a'
            : '#b39a5f'
    );
    const inspection = {
      name: unit.name,
      date: last.date,
      note: last.note ?? unit.description ?? '',
      description: unit.description ?? '',
      source: strength?.interpolated ? '部队轨迹 · 兵力插值' : '部队轨迹记录',
      evidence: '轨迹点在史料节点之间按日期连续插值；箭头起点跟随当前推进位置，兵力节点之间按月份线性插值',
      facts: trackInspectionFacts(unit, strength),
      commanders: unit.commanders ?? [],
      sources: unit.sources ?? []
    };
    // 已行进路线保持低亮度虚线，作为上下文；当前箭头只覆盖最近一段行程。
    // 折线用常量数组创建，推进时由动画循环按 20Hz 整体替换。
    const trailEntity = viewer.entities.add({
      name: unit.name + ' · 已行进路线',
      properties: { inspection },
      polyline: {
        positions: trackEntityPositions(state.route, 0, state.head),
        width: 2,
        material: new Cesium.PolylineDashMaterialProperty({ color: color.withAlpha(0.3), dashLength: 10 })
      }
    });
    const initialArrow = trackArrowPositions(state);
    const glowEntity = viewer.entities.add({
      name: unit.name + ' · 箭头光晕',
      properties: { inspection },
      polyline: {
        positions: initialArrow,
        width: 9,
        material: new Cesium.PolylineGlowMaterialProperty({ color: arrowColor.withAlpha(0.34), glowPower: 0.22 })
      }
    });
    const arrowEntity = viewer.entities.add({
      name: unit.name + ' · 当前箭头',
      properties: { inspection },
      polyline: {
        positions: initialArrow,
        width: 5,
        material: new Cesium.PolylineArrowMaterialProperty(arrowColor.withAlpha(0.96))
      }
    });
    // 明亮中线和流动光点一起构成“正在推进”的路线；中线不依赖箭头材质，
    // 即使箭头段很短也不会消失，播放时始终能看到白色行军线。
    const coreEntity = viewer.entities.add({
      name: unit.name + ' · 行军中线',
      properties: { inspection },
      polyline: {
        positions: initialArrow,
        width: 2,
        material: Cesium.Color.fromCssColorString('#eef8ff').withAlpha(0.82)
      }
    });
    replayEntities.push(trailEntity, glowEntity, arrowEntity, coreEntity);
    trackLineSlots.push({ trail: trailEntity, glow: glowEntity, arrow: arrowEntity, core: coreEntity, state, lastHead: state.head, lastUpdate: 0 });
    const strengthLine = trackStrengthLine(strength);
    // 标签按编制分层：远景保留集团军群 / 方面军与集团军，拉近后再展开军、师。
    const labelRange = unit.type?.includes('div') ? 1700000
      : unit.type === 'corps' || unit.type === 'panzer_corps' ? 2400000
        : unit.type === 'army' || unit.type === 'panzer_group' || unit.type === 'tank_army' ? 3200000
          : 13000000;
    const labelPriority = unit.type?.includes('div') ? 3
      : unit.type === 'corps' || unit.type === 'panzer_corps' ? 2
        : unit.type === 'army' || unit.type === 'panzer_group' || unit.type === 'tank_army' ? 1 : 0;
    // 同区域部队较多时按名称做固定错位，减少标签完全叠在一起。
    let labelSeed = 0;
    for (const character of unit.slug) labelSeed = (labelSeed * 31 + character.charCodeAt(0)) >>> 0;
    const labelOffset = [-22, 0, 22][labelSeed % 3];
    const labelPosition = new Cesium.CallbackProperty(() => {
      const position = trackPositionAt(state.route, state.head);
      return position ? Cesium.Cartesian3.fromDegrees(position[0], position[1], SURFACE_LINE_HEIGHT) : Cesium.Cartesian3.ZERO;
    }, false);
    const unitLabelEntity = viewer.entities.add({
      name: unit.name,
      position: labelPosition,
      point: {
        pixelSize: 8,
        color: arrowColor,
        outlineColor: Cesium.Color.fromCssColorString('#071421').withAlpha(0.9),
        outlineWidth: 2,
        disableDepthTestDistance: Number.POSITIVE_INFINITY
      },
      label: {
        text: unit.name,
        show: true,
        font: '600 12px "Microsoft YaHei", sans-serif',
        fillColor: Cesium.Color.fromCssColorString('#f2f8ff'),
        outlineColor: Cesium.Color.fromCssColorString('#050b12'),
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground: true,
        backgroundColor: Cesium.Color.fromCssColorString('#071421').withAlpha(0.66),
        backgroundPadding: new Cesium.Cartesian2(6, 3),
        horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(labelOffset, -12),
        disableDepthTestDistance: Number.POSITIVE_INFINITY,
        scaleByDistance: new Cesium.NearFarScalar(600000, 1, 9000000, 0.62),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, labelRange)
      },
      properties: { inspection }
    });
    replayEntities.push(unitLabelEntity);
    setShown(unitLabelEntity, true);
    const flowOffset = (labelSeed % 1000) / 1000;
    for (const shift of [0, 0.5]) {
      const dotEntity = viewer.entities.add({
        name: unit.name + ' · 行进光点',
        position: new Cesium.CallbackProperty(() => {
          const tail = Math.max(0, state.head - state.arrowLength);
          const distance = tail + (state.head - tail) * (((state.flow ?? 0) + flowOffset + shift) % 1);
          const position = trackPositionAt(state.route, distance);
          return position ? Cesium.Cartesian3.fromDegrees(position[0], position[1], SURFACE_LINE_HEIGHT) : Cesium.Cartesian3.ZERO;
        }, false),
        point: {
          pixelSize: 4,
          color: Cesium.Color.fromCssColorString('#f4fbff').withAlpha(0.85),
          disableDepthTestDistance: Number.POSITIVE_INFINITY
        },
        properties: { inspection }
      });
      replayEntities.push(dotEntity);
      setShown(dotEntity, true);
    }
    // 兵力和坦克只在拉近后显示，远景只保留单位名称，避免标签堆叠。
    let strengthLabelEntity = null;
    if (strengthLine) {
      strengthLabelEntity = viewer.entities.add({
        name: unit.name + ' · 兵力',
        position: labelPosition,
        label: {
          text: strengthLine,
          show: true,
          font: '10px "Microsoft YaHei", sans-serif',
          fillColor: Cesium.Color.fromCssColorString('#bcd7e8'),
          outlineColor: Cesium.Color.fromCssColorString('#050b12'),
          outlineWidth: 2,
          style: Cesium.LabelStyle.FILL_AND_OUTLINE,
          showBackground: true,
          backgroundColor: Cesium.Color.fromCssColorString('#071421').withAlpha(0.55),
          backgroundPadding: new Cesium.Cartesian2(5, 2),
          horizontalOrigin: Cesium.HorizontalOrigin.CENTER,
          verticalOrigin: Cesium.VerticalOrigin.TOP,
          pixelOffset: new Cesium.Cartesian2(labelOffset, 10),
          disableDepthTestDistance: Number.POSITIVE_INFINITY,
          distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 1900000)
        },
        properties: { inspection }
      });
      replayEntities.push(strengthLabelEntity);
      setShown(strengthLabelEntity, true);
    }
    trackLabelSlots.push({
      entity: unitLabelEntity,
      strength: strengthLabelEntity,
      text: unit.name,
      range: labelRange,
      strengthRange: 1900000,
      priority: labelPriority,
      offsetX: labelOffset,
      offsetY: -12
    });
  }
  if (strategic) rebuildStrategicSites(strategic, cutoff, { faction });
  else if (strategicData) applyStrategicMonth(month, faction);
  else clearStrategicEntities();
  animateFrontlineMovement();
  if (activeTrackAnimations.length) startTrackFlow();
  else if (trackFlowFrame) {
    cancelAnimationFrame(trackFlowFrame);
    trackFlowFrame = 0;
  }
  declutterTrackLabels();
  viewer.scene.requestRender();
}
function factionColor(faction) {
  const colors = { axis: '#f08367', allies: '#6ebce5', comintern: '#dd645c', neutral: '#d4b66f' };
  return Cesium.Color.fromCssColorString(colors[faction] ?? '#a8c6d8');
}
function updateMapStatus(message){
  window.dispatchEvent(new CustomEvent('orbit:map-status',{detail:message}));
}
// 高 DPI 屏幕上把有效像素比限制在 1.5 倍：4K/Retina 画布不再按 2–3 倍
// 逐像素填充，静态阅读仍然清晰，交互时帧率更稳。
function baseResolutionScale(){
  return Math.min(1, 1.5 / Math.max(1, window.devicePixelRatio || 1));
}
// 高 DPI 或大尺寸画布在播放时降低一档渲染分辨率，暂停后立刻恢复。
// 连续播放时国界与战线动画占满每一帧，稍微柔化比掉帧更容易接受。
function applyPlaybackRenderScale(playing){
  if(!viewer)return;
  const heavy=window.devicePixelRatio>1.5||window.innerWidth*window.innerHeight>2600000;
  // 软件渲染器和超大画布在播放时再降一档；暂停后立即恢复基础分辨率，
  // 保证静态阅读清晰，同时把每一帧的像素填充成本压下来。
  const base=baseResolutionScale();
  const target=Math.min(base,playing?(softwareScene?0.62:heavy?0.76:0.9):base);
  if(Math.abs(viewer.resolutionScale-target)>.01){
    viewer.resolutionScale=target;
    viewer.resize();
    labelViewportDirty=true;
  }
}
// 将 Cesium 的操作封装成接口，由 React 组件通过这些方法控制地图。
// 在 postRender 中回读画布：此时 WebGL 内容尚未被合成器丢弃，无需长期开启
// preserveDrawingBuffer（那会让整场渲染都多一次缓冲拷贝）。
function flushPendingExport(){
  if(!pendingExport||!viewer)return;
  const {label}=pendingExport;
  pendingExport=null;
  const source=viewer.scene.canvas;
  if(!source.width||!source.height)return;
  const canvas=document.createElement('canvas');
  canvas.width=source.width;
  canvas.height=source.height;
  const context=canvas.getContext('2d');
  context.drawImage(source,0,0);
  const scale=source.width/Math.max(1,source.clientWidth)||1;
  const band=Math.round(56*scale);
  context.fillStyle='rgba(7,17,28,.68)';
  context.fillRect(0,canvas.height-band,canvas.width,band);
  context.fillStyle='#dceef9';
  context.font='600 '+Math.round(15*scale)+'px "Microsoft YaHei", sans-serif';
  context.fillText('ORBIT 历史图谱 · '+label+' · CShapes 2.0 历史疆域',Math.round(16*scale),canvas.height-band+Math.round(22*scale));
  context.fillStyle='#87a9bf';
  context.font=Math.round(10*scale)+'px "Microsoft YaHei", sans-serif';
  context.fillText('国界为历史示意；战线、控制范围与占领状态仅供趋势浏览',Math.round(16*scale),canvas.height-band+Math.round(40*scale));
  const link=document.createElement('a');
  link.download='orbit-'+label+'.png';
  link.href=canvas.toDataURL('image/png');
  link.click();
}

const INTEL_FACILITY_COLORS={
  airfield:'#e0a458',port:'#5fb3d4',rail:'#b39bd6',hq:'#d97b6c',
  radar:'#8fd0a6',factory:'#c9c0a3',fuel:'#d4a03f',coast:'#7f9db5',city:'#9fb7c9'
};
const INTEL_SOURCE_COLORS={
  SIGINT:'#6fd0ec',HUMINT:'#e0b06a',IMINT:'#9fd18a',OSINT:'#b8a6d9',
  POW:'#d98d7a',RESISTANCE:'#e0d08a'
};

function clearIntelEntities(){
  if(viewer){
    for(const entity of intelEntities){
      viewer.entities.remove(entity);
      horizonTracked.delete(entity);
    }
    viewer.scene.requestRender();
  }
  intelEntities.length=0;
}

// 情报卷宗打开时，把该案的设施与来源站作为一组临时实体叠加到地球上。
// 它们使用地表上方的普通点与标签，不参与地形分类，关闭卷宗时整体移除。
function showIntelCase(caseData){
  clearIntelEntities();
  if(!viewer||!caseData)return;
  const height=1200;
  const labelFont='600 11px "Microsoft YaHei", sans-serif';
  for(const facility of caseData.facilities??[]){
    if(!Array.isArray(facility.coords)||facility.coords.length!==2)continue;
    const color=Cesium.Color.fromCssColorString(INTEL_FACILITY_COLORS[facility.kind]??'#9fb7c9');
    intelEntities.push(viewer.entities.add({
      name:'情报设施 · '+facility.name,
      position:Cesium.Cartesian3.fromDegrees(facility.coords[0],facility.coords[1],height),
      point:{
        pixelSize:9,color,outlineColor:Cesium.Color.fromCssColorString('#05111d'),outlineWidth:2,
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      },
      label:{
        text:facility.name,font:labelFont,fillColor:Cesium.Color.fromCssColorString('#eaf6ff'),
        outlineColor:Cesium.Color.fromCssColorString('#050b12'),outlineWidth:3,
        style:Cesium.LabelStyle.FILL_AND_OUTLINE,showBackground:true,
        backgroundColor:Cesium.Color.fromCssColorString('#071421').withAlpha(.72),
        backgroundPadding:new Cesium.Cartesian2(5,2),
        horizontalOrigin:Cesium.HorizontalOrigin.LEFT,verticalOrigin:Cesium.VerticalOrigin.CENTER,
        pixelOffset:new Cesium.Cartesian2(10,0),disableDepthTestDistance:Number.POSITIVE_INFINITY,
        scaleByDistance:new Cesium.NearFarScalar(400000,1,7000000,.55),
        distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,7000000)
      }
    }));
  }
  for(const source of caseData.sources??[]){
    if(!Array.isArray(source.coords)||source.coords.length!==2)continue;
    const color=Cesium.Color.fromCssColorString(INTEL_SOURCE_COLORS[source.type]??'#8fc7df');
    intelEntities.push(viewer.entities.add({
      name:'情报来源 · '+source.name,
      position:Cesium.Cartesian3.fromDegrees(source.coords[0],source.coords[1],height+200),
      point:{
        pixelSize:7,color,outlineColor:Cesium.Color.fromCssColorString('#05111d'),outlineWidth:1,
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      },
      label:{
        text:'◆ '+source.name,font:'10px "Microsoft YaHei", sans-serif',
        fillColor:Cesium.Color.fromCssColorString('#a9d8ea'),
        outlineColor:Cesium.Color.fromCssColorString('#050b12'),outlineWidth:2,
        style:Cesium.LabelStyle.FILL_AND_OUTLINE,showBackground:true,
        backgroundColor:Cesium.Color.fromCssColorString('#071421').withAlpha(.66),
        backgroundPadding:new Cesium.Cartesian2(4,1),
        horizontalOrigin:Cesium.HorizontalOrigin.LEFT,verticalOrigin:Cesium.VerticalOrigin.BOTTOM,
        pixelOffset:new Cesium.Cartesian2(9,-6),disableDepthTestDistance:Number.POSITIVE_INFINITY,
        scaleByDistance:new Cesium.NearFarScalar(400000,1,7000000,.48),
        distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,7000000)
      }
    }));
  }
  // 情报设施同样参与背面剔除，转动地球时不会看到另一侧的悬浮标签。
  for(const entity of intelEntities)setShown(entity,true);
  if(Array.isArray(caseData.focus)&&caseData.focus.length===2){
    viewer.selectedEntity=undefined;
    viewer.camera.flyTo({
      destination:Cesium.Cartesian3.fromDegrees(caseData.focus[0],caseData.focus[1],caseData.zoomHeight??1400000),
      orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0},duration:1.1
    });
  }
  viewer.scene.requestRender();
}

// 3D 情报流向：来源站以低空节点起飞，沿约 10 公里峰值的弧线汇聚到战场。
// 弧线按测地线采样并叠加正弦高度剖面，动画光点沿弧线循环，
// 相机随后拉到一个倾斜视角，让“从天而降”的方向感可见。
const intelFlowEntities=[];
let intelFlowTimer=0;
let intelFlowCase=null;
let intelFlowArcCount=0;
let intelFlowLayerSnapshot=null;
let intelFlowReturnView=null;
const intelFlowHiddenReplay=[];

// 流向视图需要干净的球面：临时收起战线、事件、部队与战略设施，
// 只保留国界与水系参照；退出时恢复用户原来的图层选择。
function setIntelFlowBackdrop(active){
  if(active){
    if(!intelFlowLayerSnapshot)intelFlowLayerSnapshot={...layerState};
    Object.assign(layerState,{
      frontlines:false,tracks:false,unitLabels:false,events:false,
      strategic:false,operationArrows:false,controlZones:false,zones:false,
      admin:false,graticule:false
    });
  }else if(intelFlowLayerSnapshot){
    Object.assign(layerState,intelFlowLayerSnapshot);
    intelFlowLayerSnapshot=null;
  }
  // 战线回放实体不在 layerState 的控制范围内，需要单独收起再恢复。
  if(active){
    for(const entity of replayEntities){
      if(entity.show){intelFlowHiddenReplay.push(entity);entity.show=false;}
    }
  }else{
    for(const entity of intelFlowHiddenReplay)entity.show=true;
    intelFlowHiddenReplay.length=0;
  }
  setLayers();
}

function clearIntelFlows(restoreCamera=true){
  if(intelFlowTimer){clearInterval(intelFlowTimer);intelFlowTimer=0;}
  if(viewer){
    for(const entity of intelFlowEntities){
      viewer.entities.remove(entity);
      horizonTracked.delete(entity);
    }
    if(restoreCamera&&intelFlowReturnView){
      viewer.camera.cancelFlight();
      const {longitude,latitude,height}=intelFlowReturnView;
      viewer.camera.flyTo({
        destination:Cesium.Cartesian3.fromRadians(longitude,latitude,height),
        orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0},
        duration:1.35
      });
    }
    viewer.scene.requestRender();
  }
  intelFlowEntities.length=0;
  intelFlowCase=null;
  intelFlowArcCount=0;
  if(restoreCamera&&intelFlowLayerSnapshot)setIntelFlowBackdrop(false);
  if(restoreCamera)intelFlowReturnView=null;
}

function intelArcPositions(from,to,sourceAltitude,targetAltitude,samples=72){
  const start=Cesium.Cartographic.fromDegrees(from[0],from[1]);
  const end=Cesium.Cartographic.fromDegrees(to[0],to[1]);
  const geodesic=new Cesium.EllipsoidGeodesic(start,end);
  // 情报来源弧线在地表上方约 10 公里达到峰值，避免旧版数百公里的太空弧线。
  const peak=Math.min(9000,Math.max(7500,geodesic.surfaceDistance*0.002));
  const positions=[];
  for(let index=0;index<=samples;index++){
    const t=index/samples;
    const carto=geodesic.interpolateUsingFraction(t);
    const altitude=sourceAltitude+(targetAltitude-sourceAltitude)*t+Math.sin(Math.PI*t)*peak;
    positions.push(Cesium.Cartesian3.fromRadians(carto.longitude,carto.latitude,altitude));
  }
  return positions;
}

function intelPacketPosition(positions,offset){
  const now=performance.now();
  const progress=(now*0.00007+offset)%1;
  const raw=progress*(positions.length-1);
  const index=Math.min(positions.length-2,Math.floor(raw));
  const fraction=raw-index;
  return Cesium.Cartesian3.lerp(positions[index],positions[index+1],fraction,new Cesium.Cartesian3());
}

function showIntelFlows(caseData){
  clearIntelFlows(false);
  if(!viewer||!caseData)return false;
  const focus=Array.isArray(caseData.focus)&&caseData.focus.length===2?caseData.focus:null;
  if(!focus)return false;
  if(!intelFlowReturnView){
    const cameraPosition=viewer.camera.positionCartographic;
    intelFlowReturnView={
      longitude:cameraPosition.longitude,
      latitude:cameraPosition.latitude,
      height:cameraPosition.height
    };
  }
  reportFlightToken++;
  viewer.camera.cancelFlight();
  intelFlowCase=caseData;
  setIntelFlowBackdrop(true);
  const targetSurface=Cesium.Cartesian3.fromDegrees(focus[0],focus[1],4000);
  const targetTop=Cesium.Cartesian3.fromDegrees(focus[0],focus[1],10000);
  const sourceAltitude=1800;
  const targetAltitude=900;
  const sources=(caseData.sources??[]).filter(source=>Array.isArray(source.coords)&&source.coords.length===2);

  // 战场信标：地表脉冲环 + 垂直光柱 + 顶部汇聚点。
  intelFlowEntities.push(viewer.entities.add({
    name:'情报战场 · '+caseData.title,
    position:Cesium.Cartesian3.fromDegrees(focus[0],focus[1],200),
    ellipse:{
      semiMajor:new Cesium.CallbackProperty(()=>15000+9000*((Math.sin(performance.now()*0.0022)+1)/2),false),
      semiMinor:new Cesium.CallbackProperty(()=>15000+9000*((Math.sin(performance.now()*0.0022)+1)/2),false),
      height:120,
      material:Cesium.Color.fromCssColorString('#e2c78d').withAlpha(0.16),
      outline:true,
      outlineColor:Cesium.Color.fromCssColorString('#f0d79c').withAlpha(0.92),
      outlineWidth:2
    }
  }));
  intelFlowEntities.push(viewer.entities.add({
    name:'战场外环',
    position:Cesium.Cartesian3.fromDegrees(focus[0],focus[1],120),
    ellipse:{
      semiMajor:new Cesium.CallbackProperty(()=>42000+16000*((Math.sin(performance.now()*0.0016+1.4)+1)/2),false),
      semiMinor:new Cesium.CallbackProperty(()=>42000+16000*((Math.sin(performance.now()*0.0016+1.4)+1)/2),false),
      height:80,
      material:Cesium.Color.TRANSPARENT,
      outline:true,
      outlineColor:Cesium.Color.fromCssColorString('#e2c78d').withAlpha(0.3),
      outlineWidth:1
    }
  }));
  intelFlowEntities.push(viewer.entities.add({
    name:'战场光柱',
    polyline:{
      positions:[targetSurface,targetTop],
      width:5,
      material:new Cesium.PolylineGlowMaterialProperty({
        glowPower:0.22,
        taperPower:0.7,
        color:Cesium.Color.fromCssColorString('#e2c78d').withAlpha(0.7)
      })
    }
  }));
  intelFlowEntities.push(viewer.entities.add({
    name:'战场汇聚点',
    position:targetTop,
    point:{
      pixelSize:new Cesium.CallbackProperty(()=>12+5*((Math.sin(performance.now()*0.003)+1)/2),false),
      color:Cesium.Color.fromCssColorString('#f6e2ae'),
      outlineColor:Cesium.Color.fromCssColorString('#6d5224'),
      outlineWidth:2,
      disableDepthTestDistance:Number.POSITIVE_INFINITY
    },
    label:{
      text:caseData.title.split('：')[0]+' · 情报汇聚',
      font:'600 13px "Microsoft YaHei", sans-serif',
      fillColor:Cesium.Color.fromCssColorString('#f6ead0'),
      outlineColor:Cesium.Color.fromCssColorString('#070c12'),
      outlineWidth:4,
      style:Cesium.LabelStyle.FILL_AND_OUTLINE,
      showBackground:true,
      backgroundColor:Cesium.Color.fromCssColorString('#0a1118').withAlpha(0.78),
      backgroundPadding:new Cesium.Cartesian2(7,4),
      pixelOffset:new Cesium.Cartesian2(0,-22),
      horizontalOrigin:Cesium.HorizontalOrigin.CENTER,
      verticalOrigin:Cesium.VerticalOrigin.BOTTOM,
      disableDepthTestDistance:Number.POSITIVE_INFINITY
    }
  }));

  sources.forEach((source,index)=>{
    const color=Cesium.Color.fromCssColorString(INTEL_SOURCE_COLORS[source.type]??'#8fc7df');
    const positions=intelArcPositions(source.coords,focus,sourceAltitude,targetAltitude);
    const apex=positions[Math.floor(positions.length/2)];
    intelFlowArcCount++;

    // 来源站：地表到高空的垂直光柱，顶端是悬浮的情报节点。
    intelFlowEntities.push(viewer.entities.add({
      name:'情报来源光柱 · '+source.name,
      polyline:{
        positions:[Cesium.Cartesian3.fromDegrees(source.coords[0],source.coords[1],100),positions[0]],
        width:2,
        material:new Cesium.PolylineGlowMaterialProperty({
          glowPower:0.3,
          taperPower:0.4,
          color:color.withAlpha(0.55)
        })
      }
    }));
    intelFlowEntities.push(viewer.entities.add({
      name:'情报来源节点 · '+source.name,
      position:positions[0],
      point:{
        pixelSize:9,
        color,
        outlineColor:Cesium.Color.fromCssColorString('#05111d'),
        outlineWidth:2,
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      },
      label:{
        text:source.name,
        font:'600 10px "Microsoft YaHei", sans-serif',
        fillColor:Cesium.Color.fromCssColorString('#e7f4fb'),
        outlineColor:Cesium.Color.fromCssColorString('#050b12'),
        outlineWidth:3,
        style:Cesium.LabelStyle.FILL_AND_OUTLINE,
        showBackground:true,
        backgroundColor:Cesium.Color.fromCssColorString('#071421').withAlpha(0.7),
        backgroundPadding:new Cesium.Cartesian2(5,2),
        horizontalOrigin:Cesium.HorizontalOrigin.LEFT,
        verticalOrigin:Cesium.VerticalOrigin.BOTTOM,
        pixelOffset:new Cesium.Cartesian2(9,-6),
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      }
    }));

    // 立体弧线：底层辉光 + 上层箭头材质，箭头方向由来源指向战场。
    intelFlowEntities.push(viewer.entities.add({
      name:'情报辉光 · '+source.name,
      polyline:{
        positions,
        width:8,
        material:new Cesium.PolylineGlowMaterialProperty({
          glowPower:0.18,
          taperPower:0.5,
          color:color.withAlpha(0.26)
        })
      }
    }));
    intelFlowEntities.push(viewer.entities.add({
      name:'情报箭头 · '+source.name,
      polyline:{
        positions,
        width:7,
        material:new Cesium.PolylineArrowMaterialProperty(color.withAlpha(0.95))
      }
    }));
    intelFlowEntities.push(viewer.entities.add({
      name:'情报弧顶 · '+source.name+' · 约 10 km',
      position:apex,
      point:{
        pixelSize:8,
        color:color.withAlpha(0.95),
        outlineColor:Cesium.Color.WHITE.withAlpha(0.92),
        outlineWidth:1.5,
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      }
    }));

    // 沿弧线循环的情报包，让“多源汇聚”保持动态。
    const offset=(index*0.173)%1;
    intelFlowEntities.push(viewer.entities.add({
      name:'情报包 · '+source.name,
      position:new Cesium.CallbackProperty(()=>intelPacketPosition(positions,offset),false),
      point:{
        pixelSize:6,
        color:Cesium.Color.WHITE.withAlpha(0.95),
        outlineColor:color,
        outlineWidth:3,
        disableDepthTestDistance:Number.POSITIVE_INFINITY
      }
    }));
  });

  // 以目标战场为视野中心，按最远来源距离留出俯视范围，避免包围球把构图中心拉偏。
  const farthestSourceDistance=sources.reduce((maximum,source)=>{
    const start=Cesium.Cartographic.fromDegrees(source.coords[0],source.coords[1]);
    const end=Cesium.Cartographic.fromDegrees(focus[0],focus[1]);
    return Math.max(maximum,new Cesium.EllipsoidGeodesic(start,end).surfaceDistance);
  },0);
  const focusHeight=Math.min(12000000,Math.max(1800000,farthestSourceDistance*2.25));
  viewer.camera.flyToBoundingSphere(new Cesium.BoundingSphere(targetTop,0),{
    offset:new Cesium.HeadingPitchRange(0,Cesium.Math.toRadians(-48),focusHeight),
    duration:2.4
  });
  // 需要持续重绘，CallbackProperty 的脉冲与光点才会移动。
  intelFlowTimer=setInterval(()=>{
    if(!viewer){clearIntelFlows();return;}
    viewer.scene.requestRender();
  },50);
  viewer.scene.requestRender();
  return true;
}

window.ORBIT_MAP_API={
  init:(reportData)=>{
    reports=reportData;
    for (const report of reports) if (report.featured) featuredIds.add(report.id);
    return initGlobe();
  },
  selectReport:(id,fly=false,notify=true)=>selectReport(id,fly,notify),
  setLayer:(name,visible)=>{
    layerState[name]=visible;
    // 控制范围面在回放实体里生成，切换图层时需要按当前月份重建一次。
    if(name==='controlZones'&&lastReplayInput&&viewer)setReplay(lastReplayInput);
    else setLayers();
  },
  setPlayback:(state)=>{
    const wasPlaying=playbackState.playing;
    playbackState={...playbackState,...state};
    applyPlaybackRenderScale(playbackState.playing);
    if(playbackState.playing&&historicalBoundaryData&&currentHistorySnapshot){
      prewarmHistoricalTexture(historicalBoundaryData,currentHistorySnapshot);
    }
    if(!playbackState.playing&&prewarmHandle){
      if(window.cancelIdleCallback)cancelIdleCallback(prewarmHandle);else clearTimeout(prewarmHandle);
      prewarmHandle=0;
    }
    // 暂停后恢复 3072 宽高清纹理；播放期间使用的是轻量分辨率。
    if(wasPlaying&&!playbackState.playing&&viewer&&currentHistorySnapshot){
      setTimeout(()=>{
        if(!playbackState.playing&&viewer&&currentHistorySnapshot){
          void updateHistoricalBoundaries(currentHistoryYear,currentHistorySnapshot);
        }
      },160);
    }
  },
  setAtlasFillMode:(mode)=>{
    const next=mode==='faction'?'faction':'neutral';
    if(next===atlasFillMode)return;
    atlasFillMode=next;
    historicalTextureCache.clear();
    historicalRenderKey=undefined;
    if(viewer&&currentHistorySnapshot)void updateHistoricalBoundaries(currentHistoryYear,currentHistorySnapshot);
  },
  setVisibleReports: ids => { visibleReports = new Set(ids); setLayers(); },
  setReplay,
  setTimeCutoff:(timestamp)=>{
    const year=Number(String(timestamp).slice(0,4));
    const month=Number(String(timestamp).slice(5,7));
    const lastDay=new Date(Date.UTC(year,month,0)).getUTCDate();
    const snapshotDate=`${year}${String(month).padStart(2,'0')}${String(lastDay).padStart(2,'0')}`;
    if(Number.isFinite(year)&&snapshotDate!==currentHistorySnapshot)void updateHistoricalBoundaries(year,snapshotDate);
    // 调试/分享接口不经过 React 的 setReplay 时，也要让战略设施切换到对应月份，
    // 否则机场、工厂和港口的显隐会停在上一个时间截面。
    const monthKey=String(timestamp).slice(0,7);
    if(strategicData&&/^\d{4}-\d{2}$/.test(monthKey))applyStrategicMonth(monthKey,strategicFaction);
    setLayers();
  },
  returnHome:()=>{
    if(!viewer)return;
    viewer.selectedEntity=undefined;
    viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(globalView.longitude,globalView.latitude,globalView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0},duration:2});
  },
  flyTo:(longitude,latitude,height=900000)=>{
    if(!viewer)return;
    viewer.selectedEntity=undefined;
    viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(longitude,latitude,height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0},duration:1.2});
  },
  showIntelCase:caseData=>showIntelCase(caseData),
  clearIntelCase:()=>clearIntelEntities(),
  showIntelFlows:caseData=>showIntelFlows(caseData),
  clearIntelFlows:()=>clearIntelFlows(),
  describeCountryAt:(longitude,latitude)=>describeCountry(longitude,latitude),
  // 侧栏拖动改变地图可用宽度后调用；同时让标签遮挡缓存失效。
  resize:()=>{
    if(!viewer)return;
    viewer.resize();
    labelViewportDirty=true;
    viewer.scene.requestRender();
  },
  exportPNG:(label)=>{
    if(!viewer)return false;
    pendingExport={label};
    viewer.scene.requestRender();
    return true;
  },
  debugState:()=>({replayEntities:replayEntities.length,intelEntities:intelEntities.length,intelFlowEntities:intelFlowEntities.length,intelFlowArcs:intelFlowArcCount,intelFlowCase:intelFlowCase?.id??null,strategicEntities:strategicEntities.length,history:currentHistorySnapshot,features:currentHistoryFeatures.length,
    tintAlpha:historicalTint?historicalTint.alpha:null,fadingAlpha:historicalFadingTint?historicalFadingTint.alpha:null,fadeDebug:historicalFadeDebug,buildTiming:historicalBuildTiming,
    borderLines:historicalBorderLines.length,
    factionMarkers:historicalFactionMarkers.length,
    borderAnimating:Boolean(borderAnimation),
    borderDebug:historicalBorderDebug,
    borderPrimitives:historicalBoundaryLayers.map(layer=>Boolean(layer.ready??true)),
    borderKept:borderAnimation?.staticLines.length??0,
    borderPairs:borderAnimation?.pairs.length??0,
    borderRemoved:borderAnimation?.removed.length??0,
    borderAdded:borderAnimation?.added.length??0,
    adminLines:adminBoundaryLineCount,
    adminVisible:Boolean(adminBoundaryPrimitive?.show),
    playback:{...playbackState},layers:{...layerState},fillMode:atlasFillMode}),
  initialLayers:()=>({...layerState})
};
