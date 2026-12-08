import { atlasLabelData, atlasOccupations, atlasShortNames, atlasTexture, atlasYearLabel } from './assets/world/historical/atlas-style.js';
import { averageFrontlineShift, crossesDateLine, frontlinePointDistance, offsetFrontline, resampleFrontline } from './src/map/frontlineGeometry.js';

// React supplies the shared report records before Cesium creates its entities.
let reports = [];

// 保存地图和页面当前状态。let 表示后续会改值，const 表示变量本身不重新赋值。
let viewer;
let visibleReports = new Set();
const featuredIds = new Set();
let markers;
let markerDetail;
const replayEntities = [];
const entities = new Map();
const layerState = {frontlines:true,tracks:false,events:true,zones:false,borders:true,graticule:false,highResolution:true};
let historicalBoundaryLayers=[];
let historicalBoundaryData;
let historicalDataRequest;
let historicalBuildSequence=0;
// 月份回放会反复经过同一截面；缓存最近绘制的地图纹理，避免重复栅格化 4096×2048 画布。
const historicalTextureCache=new Map();
const historicalTextureCacheLimit=12;
let historicalLabels=[];
let historicalNames;
let historicalTint;
let historicalRenderKey;
let reportHighlight;
let selectedMapReport;
let highResolutionLayer;
let closeUpImageryLayer;
let globeInitialization;
let graticuleLayer;
let currentHistoryYear=1945;
let currentHistorySnapshot='';
const globalView = {longitude:25,latitude:43,height:19500000};
const openingView = {longitude:18,latitude:51,height:7200000};
const colors = {military:'#b84c53',political:'#b47e37',humanitarian:'#348cb2'};

// 创建 Cesium 地球，并一次性准备好底图、影像、相机和地图上的对象。
function initGlobe(){
  if(globeInitialization)return globeInitialization;
  if(viewer)return Promise.resolve(viewer);
  globeInitialization=initGlobeOnce().finally(()=>{globeInitialization=null;});
  return globeInitialization;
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
  const baseLayer=new Cesium.ImageryLayer(baseImagery);
  try{
    viewer = new Cesium.Viewer('cesiumContainer',{
      baseLayer,
      terrainProvider:new Cesium.EllipsoidTerrainProvider(),
      baseLayerPicker:false,geocoder:false,homeButton:false,sceneModePicker:false,
      navigationHelpButton:false,animation:false,timeline:false,fullscreenButton:false,
      infoBox:false,selectionIndicator:false,shouldAnimate:false,requestRenderMode:true,
      maximumRenderTimeChange:Number.POSITIVE_INFINITY,
      scene3DOnly:true,useBrowserRecommendedResolution:false
    });
  }catch(error){
    console.error('Cesium could not initialize.',error);
    updateMapStatus('三维地球初始化失败');
    return;
  }
  // 统一设置地球外观、相机范围和交互惯性。
  viewer.scene.globe.enableLighting=false;
  viewer.scene.globe.maximumScreenSpaceError=2;
  viewer.scene.globe.tileCacheSize=1200;
  viewer.resolutionScale=1;
  viewer.scene.moon.show=false;
  viewer.scene.globe.baseColor=Cesium.Color.fromCssColorString('#0a1724');
  viewer.scene.globe.showGroundAtmosphere=false;
  viewer.scene.skyAtmosphere.show=false;
  if(viewer.scene.skyBox)viewer.scene.skyBox.show=false;
  viewer.scene.fog.enabled=true;
  viewer.scene.fog.density=0.00008;
  viewer.scene.backgroundColor=Cesium.Color.fromCssColorString('#111923');
  viewer.scene.screenSpaceCameraController.minimumZoomDistance=1800;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance=29000000;
  viewer.scene.screenSpaceCameraController.inertiaZoom=.35;
  viewer.scene.screenSpaceCameraController.inertiaTranslate=.45;
  viewer.scene.screenSpaceCameraController.inertiaSpin=.6;
  bindWheelZoom();
  // NASA 影像覆盖全球中近景。瓦片缺失时 Cesium 仍可显示下面的 8K 底图。
  highResolutionLayer=new Cesium.ImageryLayer(highResolutionProvider);
  highResolutionLayer.brightness=.70;
  highResolutionLayer.contrast=1.2;
  highResolutionLayer.saturation=.35;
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
  closeUpImageryLayer.alpha=.56;
  closeUpImageryLayer.brightness=.72;
  closeUpImageryLayer.contrast=1.15;
  closeUpImageryLayer.saturation=.35;
  closeUpImageryLayer.show=false;
  viewer.imageryLayers.add(closeUpImageryLayer);
  closeUpProvider.errorEvent.addEventListener(error=>{
    error.retry=false;
    updateMapStatus('在线高清影像不可用 · 显示本地地表影像');
  });
  // 设置初始全球视角，注册相机变化监听，再创建标记和国家名称。
  viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(openingView.longitude,openingView.latitude,openingView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0}});
  historicalNames = viewer.scene.primitives.add(new Cesium.BillboardCollection({scene:viewer.scene}));
  viewer.camera.percentageChanged=.012;
  viewer.camera.changed.addEventListener(updateCloseUpImagery);
  viewer.scene.postRender.addEventListener(updateCountryNameLabels);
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
  },Cesium.ScreenSpaceEventType.LEFT_CLICK);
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
const chineseHistoricalNames={
  'Afghanistan':'阿富汗王国','Albania':'阿尔巴尼亚王国','Algeria':'法属阿尔及利亚','Argentina':'阿根廷','Australia':'澳大利亚联邦',
  'Austria':'奥地利共和国','Belgium':'比利时王国','Bolivia':'玻利维亚','Brazil':'巴西合众国','Bulgaria':'保加利亚王国',
  'Cambodia (Kampuchea)':'柬埔寨','Canada':'加拿大','Chile':'智利','China':'中华民国','Colombia':'哥伦比亚',
  'Congo':'比属刚果','Congo, Democratic Republic of (Zaire)':'刚果','Costa Rica':'哥斯达黎加','Cuba':'古巴',
  'Czechoslovakia':'捷克斯洛伐克','Danzig':'但泽自由市','Denmark':'丹麦王国','Dominican Republic':'多米尼加共和国',
  'Egypt':'埃及王国','Ecuador':'厄瓜多尔','Estonia':'爱沙尼亚共和国','Ethiopia':'埃塞俄比亚帝国','Finland':'芬兰共和国',
  'France':'法兰西共和国','Germany (Prussia)':'德意志国（纳粹德国）','Greece':'希腊王国','Hungary':'匈牙利王国',
  'Iceland':'冰岛王国','India':'英属印度','Indonesia':'荷属东印度','Iran (Persia)':'伊朗王国','Iraq':'伊拉克王国',
  'Ireland':'爱尔兰','Italy/Sardinia':'意大利王国','Japan':'大日本帝国','Jordan':'外约旦酋长国','Korea':'日本统治下朝鲜',
  'Latvia':'拉脱维亚共和国','Lebanon':'法属黎巴嫩','Libya':'意属利比亚','Lithuania':'立陶宛共和国','Luxembourg':'卢森堡大公国',
  'Mexico':'墨西哥','Mongolia':'蒙古人民共和国','Morocco':'摩洛哥','Myanmar (Burma)':'缅甸','Nepal':'尼泊尔王国',
  'Netherlands':'荷兰王国','New Zealand':'新西兰','Nicaragua':'尼加拉瓜','Norway':'挪威王国','Oman':'马斯喀特苏丹国',
  'Palestine':'巴勒斯坦托管地','Panama':'巴拿马','Paraguay':'巴拉圭','Peru':'秘鲁','Philippines':'菲律宾联邦',
  'Poland':'波兰共和国','Portugal':'葡萄牙','Puerto Rico':'波多黎各','Rumania':'罗马尼亚王国',
  'Russia (Soviet Union)':'苏维埃社会主义共和国联盟','Saudi Arabia':'沙特阿拉伯王国','South Africa':'南非联邦',
  'Spain':'西班牙','Sudan':'英埃共管苏丹','Sweden':'瑞典','Switzerland':'瑞士','Syria':'法属叙利亚',
  'Taiwan':'日本统治下台湾','Thailand':'泰王国','Tibet':'西藏地方政府','Turkey (Ottoman Empire)':'土耳其共和国',
  'United Kingdom':'大不列颠及北爱尔兰联合王国','United States of America':'美利坚合众国',
  'Uruguay':'乌拉圭','Venezuela':'委内瑞拉','Vietnam (Annam/Cochin China/Tonkin)':'法属印度支那','Yemen (Arab Republic of Yemen)':'也门王国',
  'Yugoslavia':'南斯拉夫王国','Alaska':'阿拉斯加（美国）','Hawaii':'夏威夷（美国）',
  'Aden':'亚丁殖民地','Bahamas':'巴哈马群岛','Barbados':'巴巴多斯','Belize':'英属洪都拉斯','Bhutan':'不丹王国',
  'British Cameroons':'英属喀麦隆','British Somaliland (Somaliland Republic)':'英属索马里兰','British Togoland':'英属多哥兰',
  'Brunei':'文莱','Cape Verde':'佛得角','Central African Republic':'乌班吉沙立','Chad':'乍得','Cyprus':'塞浦路斯',
  'Djibouti':'法属索马里','East Aden Protectorate':'东亚丁保护地','East Timor':'葡属帝汶','Eritrea':'意属厄立特里亚',
  'Equatorial Guinea':'西属几内亚','Federated Malay States':'马来联邦','Fiji':'斐济','French Guyana':'法属圭亚那',
  'French Polynesia':'法属波利尼西亚','Gabon':'法属加蓬','Gambia':'英属冈比亚','Guadeloupe':'瓜德罗普',
  'Guatemala':'危地马拉','Guinea':'法属几内亚','Guinea-Bissau':'葡属几内亚','Guyana':'英属圭亚那','Haiti':'海地',
  'Honduras':'洪都拉斯','Italian Somaliland':'意属索马里','Jamaica':'英属牙买加','Kenya':'英属肯尼亚',
  'Laos':'法属老挝','Madagascar (Malagasy)':'法属马达加斯加','Malta':'马耳他','Martinique':'马提尼克',
  'Mauritania':'法属毛里塔尼亚','Mauritius':'毛里求斯','Mozambique':'葡属莫桑比克','Namibia':'西南非洲',
  'New Caledonia and Dependencies':'新喀里多尼亚','Newfoundland':'纽芬兰自治领','Niger':'法属尼日尔','Nigeria':'英属尼日利亚',
  'Papua':'澳属巴布亚','Qatar':'卡塔尔','Reunion':'留尼汪','Rwanda-Urundi':'卢旺达-乌隆迪','Sabah (North Borneo)':'英属北婆罗洲',
  'Sarawak':'砂拉越','Senegal':'法属塞内加尔','Sierra Leone':'英属塞拉利昂','Solomon Islands':'所罗门群岛保护领',
  'Southern Sakhalin Island':'日本统治下南桦太','Straits Settlements':'海峡殖民地','Surinam':'荷属苏里南',
  'Togo':'法属多哥','Trinidad and Tobago':'英属特立尼达','Tunisia':'法属突尼斯','Uganda':'英属乌干达',
  'Zanzibar':'桑给巴尔苏丹国','Angola':'葡属安哥拉','Benin':'法属达荷美','Botswana':'贝专纳保护地',
  'Cameroon':'喀麦隆托管地',"Cote D'Ivoire":'法属科特迪瓦','El Salvador':'萨尔瓦多共和国','Ghana':'英属黄金海岸',
  'Inini':'法属圭亚那内地领地','Lesotho':'巴苏陀兰保护地','Liberia':'利比里亚共和国','Malawi':'尼亚萨兰保护地',
  'Maldives':'马尔代夫苏丹国','Mali':'法属苏丹','New Guinea (German New Guinea) (Kaiser Wilhelmsland)':'德属新几内亚',
  'Spanish Morocco':'西属摩洛哥','Spanish West Africa':'西属西非','Sri Lanka (Ceylon)':'英属锡兰',
  'Swaziland (Eswatini)':'斯威士兰保护地','Tanzania (Tanganyika)':'坦噶尼喀托管地',
  'Unfederated Malay States':'马来属邦','United Arab Emirates':'特鲁西尔诸酋长国','Zambia':'北罗得西亚',
  'Zimbabwe (Rhodesia)':'南罗得西亚','German Democratic Republic':'德意志民主共和国',
  'German Federal Republic':'德意志联邦共和国','Korea, People\'s Republic of':'朝鲜人民共和国',
  'Korea, Republic of':'大韩民国'
};
// 地图标签随历史截面切换；只保留短名称，避免长国名挤占画面或被碰撞规则隐藏。
function countryLabelInChinese(name,year,month=12){
  const historicalLabel=atlasYearLabel(name,year,month);
  if(historicalLabel!==undefined)return historicalLabel;
  return atlasShortNames[name] ?? chineseHistoricalNames[name] ?? '';
}
function liveBoundaryLayer(layer){
  return layer&&(!layer.isDestroyed||!layer.isDestroyed());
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
      historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(layer => viewer.scene.groundPrimitives.remove(layer));
      historicalBoundaryLayers = [];
      if (historicalTint) viewer.imageryLayers.remove(historicalTint);
      historicalTint = undefined;
      historicalNames.removeAll();
      historicalLabels = [];
      historicalRenderKey = undefined;
      updateMapStatus(year + ' 年历史国界资料暂缺');
      viewer.scene.requestRender();
      return;
    }
    const renderKey=JSON.stringify([year,snapshotIndex,occupationNames]);
    if(renderKey===historicalRenderKey)return;
    const landBorders=data.landBorders[snapshotIndex];
    let blob=historicalTextureCache.get(snapshotDate);
    if(!blob){
      blob=await atlasTexture(features,snapshotDate,landBorders);
      historicalTextureCache.set(snapshotDate,blob);
      if(historicalTextureCache.size>historicalTextureCacheLimit){
        historicalTextureCache.delete(historicalTextureCache.keys().next().value);
      }
    }
    if(requestId!==historicalBuildSequence)return;
    const url=URL.createObjectURL(blob);
    let provider;
    try{
      provider=await Cesium.SingleTileImageryProvider.fromUrl(url);
    }finally{
      URL.revokeObjectURL(url);
    }
    if(requestId!==historicalBuildSequence)return;

    const snapshotMonth=Number(snapshotDate.slice(4,6));
    const labels=features.map(feature=>atlasLabelData(feature,year,countryLabelInChinese,snapshotMonth)).filter(Boolean);
    labels.sort((a,b)=>a.tier-b.tier||b.width-a.width);
    const color=Cesium.Color.fromCssColorString('#18151a').withAlpha(.85);
    const borders=new Cesium.GroundPolylinePrimitive({
      geometryInstances:landBorders.map(line=>new Cesium.GeometryInstance({
        geometry:new Cesium.GroundPolylineGeometry({
          positions:Cesium.Cartesian3.fromDegreesArray(line),
          width:1.3,
        }),
        attributes:{color:Cesium.ColorGeometryInstanceAttribute.fromColor(color)},
      })),
      appearance:new Cesium.PolylineColorAppearance(),
      classificationType:Cesium.ClassificationType.TERRAIN,
      allowPicking:false,
    });
    const tint=viewer.imageryLayers.addImageryProvider(provider);
    historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(layer=>viewer.scene.groundPrimitives.remove(layer));
    if(historicalTint)viewer.imageryLayers.remove(historicalTint);
    historicalTint=tint;
    historicalBoundaryLayers=[viewer.scene.groundPrimitives.add(borders)];
    for(const label of historicalLabels)historicalNames.remove(label.billboard);
    historicalLabels=labels;
    for(const label of historicalLabels){
      label.billboard=historicalNames.add({image:label.image,position:label.anchors[0].position,show:false});
    }
    historicalRenderKey=renderKey;
    setLayers();
    updateMapStatus('CShapes 2.0 · '+year+'年历史疆域');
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
const countryLabelSize=.92;
let labelViewportNodes;

function updateCountryNameLabels(scene){
  if(!layerState.borders||!historicalLabels.length)return;
  const height=viewer.camera.positionCartographic.height;
  const camera=viewer.camera.positionWC;
  const zoom=Cesium.Math.clamp(Math.log2(21000000/Math.max(height,1))/5,0,1);
  const hud=document.querySelector('.map-hud');
  if(!hud)return;
  if(labelViewportNodes?.hud!==hud){
    labelViewportNodes={hud,overlays:[...hud.querySelectorAll('.map-location,.map-controls,.map-legend')]};
  }
  const canvas=scene.canvas.getBoundingClientRect();
  const map=hud.getBoundingClientRect();
  const viewport={
    left:Math.max(0,map.left-canvas.left),
    right:Math.min(canvas.width,map.right-canvas.left),
    top:Math.max(0,map.top-canvas.top),
    bottom:Math.min(canvas.height,map.bottom-canvas.top),
  };
  const bounds=labelViewportNodes.overlays.map(node=>{
    const box=node.getBoundingClientRect();
    return {left:box.left-canvas.left,right:box.right-canvas.left,top:box.top-canvas.top,bottom:box.bottom-canvas.top};
  });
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
    const rotation=dx<0?Math.atan2(dy,-dx):Math.atan2(-dy,dx);
    const cosine=Math.abs(Math.cos(rotation));
    const sine=Math.abs(Math.sin(rotation));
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
    cluster.point.show = true;
    cluster.point.pixelSize = 20;
    cluster.point.color = Cesium.Color.fromCssColorString('#163746');
    cluster.point.outlineWidth = 2;
    cluster.point.outlineColor = Cesium.Color.fromCssColorString('#6eb8d9');
    cluster.point.id = group;
    cluster.label.show = true;
    cluster.label.id = group;
    cluster.label.text = String(group.length);
    cluster.label.font = '12px sans-serif';
    cluster.label.verticalOrigin = Cesium.VerticalOrigin.CENTER;
    cluster.label.pixelOffset = Cesium.Cartesian2.ZERO;
    cluster.billboard.show = false;
  });
  await viewer.dataSources.add(markers);
  for (const report of reports) {
    if (!report.coords) continue;
    const color = Cesium.Color.fromCssColorString(colors[report.type]);
    const entity = markers.entities.add({
      id: 'report-' + report.id,
      show: false,
      position: Cesium.Cartesian3.fromDegrees(...report.coords),
      properties: { reportId: report.id },
      point: { pixelSize: report.featured ? 9 : 6, color, outlineColor: Cesium.Color.BLACK, outlineWidth: 1 },
      label: { text: report.city, show: false, font: '12px Microsoft YaHei', fillColor: Cesium.Color.WHITE,
        outlineColor: Cesium.Color.BLACK, outlineWidth: 3, style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        pixelOffset: new Cesium.Cartesian2(0, -13) }
    });
    entities.set(report.id, entity);
  }
  updateReportMarkers();
}

function updateReportMarkers(){
  if (!markers) return;
  const detail = viewer.camera.positionCartographic.height < 3900000;
  markers.clustering.enabled = !detail;
  markerDetail = detail;
  for (const [id, entity] of entities) {
    entity.show = layerState.events && visibleReports.has(id) && selectedMapReport !== id;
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
      const focus = Cesium.BoundingSphere.fromPoints([Cesium.Cartesian3.fromDegrees(...report.coords)]);
      viewer.camera.flyToBoundingSphere(focus, {
        duration: 1.6,
        offset: new Cesium.HeadingPitchRange(0, -Math.PI / 2, 1050000)
      });
    }
  }
  if (notify && report) window.dispatchEvent(new CustomEvent('orbit:select-report', { detail: report }));
}
function clearReportHighlight(){
  if (reportHighlight) viewer.entities.remove(reportHighlight);
  reportHighlight = undefined;
}
function highlightReport(report){
  const color = Cesium.Color.fromCssColorString('#f0c183');
  reportHighlight = viewer.entities.add({
    position: Cesium.Cartesian3.fromDegrees(...report.coords),
    properties: { reportId: report.id },
    point: { pixelSize: 16, color: color.withAlpha(.25), outlineColor: color, outlineWidth: 2 },
    label: { text: report.city, font: '13px Microsoft YaHei', fillColor: Cesium.Color.WHITE,
      outlineColor: Cesium.Color.BLACK, outlineWidth: 3, style: Cesium.LabelStyle.FILL_AND_OUTLINE,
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
  if(historicalNames)historicalNames.show=layerState.borders;
  if(historicalTint)historicalTint.show=layerState.borders;
  if (!layerState.events || !visibleReports.has(selectedMapReport)) clearReportHighlight();
  else if (!reportHighlight) highlightReport(reports.find(report => report.id === selectedMapReport));
  if(graticuleLayer)graticuleLayer.show=layerState.graticule!==false;
  updateCloseUpImagery();
  viewer.scene.requestRender();
}
function setReplay({ cutoff, frontlines, tracks, theater, faction }) {
  if (!viewer) return;
  for (const entity of replayEntities) viewer.entities.remove(entity);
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
            hierarchy: Cesium.Cartesian3.fromDegreesArray([
              ...previousLine.flatMap(([lat, lng]) => [lng, lat]),
              ...currentLine.slice().reverse().flatMap(([lat, lng]) => [lng, lat])
            ]),
            heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
            classificationType: Cesium.ClassificationType.TERRAIN,
            material: Cesium.Color.fromCssColorString('#e2ac61').withAlpha(inferred ? 0.16 : 0.22),
            outline: true,
            outlineColor: Cesium.Color.fromCssColorString('#e2ac61').withAlpha(0.5)
          }
        }));
        for (let index = 2; index < previousLine.length; index += 5) {
          if (frontlinePointDistance(previousLine[index], currentLine[index]) < 10) continue;
          replayEntities.push(viewer.entities.add({
            name: front.nameZh + ' · 战线变化方向',
            properties: { inspection: movedInspection },
            polyline: {
              positions: Cesium.Cartesian3.fromDegreesArray([
                previousLine[index][1], previousLine[index][0],
                currentLine[index][1], currentLine[index][0]
              ]),
              clampToGround: true,
              width: 3,
              material: new Cesium.PolylineArrowMaterialProperty(Cesium.Color.fromCssColorString('#f1c46f').withAlpha(0.9))
            }
          }));
        }
      }
    }
    if (!crossesDateLine(segment.points)) {
      const leftEdge = offsetFrontline(segment.points, 120);
      const rightEdge = offsetFrontline(segment.points, -120);
      replayEntities.push(viewer.entities.add({
        name: front.nameZh + ' · 控制带估算',
        properties: { inspection: { ...inspection, name: front.nameZh + ' · 战线控制带', source: inspection.source + ' · 两侧约 120 公里示意' } },
        polygon: {
          hierarchy: Cesium.Cartesian3.fromDegreesArray([
            ...leftEdge.flatMap(([lat, lng]) => [lng, lat]),
            ...rightEdge.slice().reverse().flatMap(([lat, lng]) => [lng, lat])
          ]),
          heightReference: Cesium.HeightReference.CLAMP_TO_GROUND,
          classificationType: Cesium.ClassificationType.TERRAIN,
          material: color.withAlpha(inferred ? 0.18 : 0.24),
          outline: true,
          outlineColor: color.withAlpha(0.55)
        }
      }));
    }

    for (const [index, past] of history.slice(-5, -1).entries()) {
      if (past.points.length < 2) continue;
      const age = history.slice(-5, -1).length - index;
      const trailColor = color.withAlpha(0.08 + (4 - age) * 0.025);
      replayEntities.push(viewer.entities.add({
        name: front.nameZh + ' · ' + past.date,
        properties: { inspection: { ...inspection, date: past.date, note: past.note, name: front.nameZh + ' · 前线回放' } },
        polyline: {
          positions: Cesium.Cartesian3.fromDegreesArray(past.points.flatMap(([lat, lng]) => [lng, lat])),
          clampToGround: true,
          width: 2,
          material: past.source === 'interpolated' ? new Cesium.PolylineDashMaterialProperty({ color: trailColor }) : trailColor
        }
      }));
    }

    replayEntities.push(viewer.entities.add({
      name: front.nameZh + ' · ' + segment.date,
      properties: { inspection },
      polyline: {
        positions: Cesium.Cartesian3.fromDegreesArray(segment.points.flatMap(([lat, lng]) => [lng, lat])),
        clampToGround: true,
        width: 4,
        material: inferred ? new Cesium.PolylineDashMaterialProperty({ color }) : color
      }
    }));
  }
  for (const unit of tracks) {
    if (faction && unit.faction !== faction) continue;
    if (unit.period?.start?.slice(0, 7) > month || unit.period?.end?.slice(0, 7) < month) continue;
    if (theater && !unit.theaters.includes(theater)) continue;
    const path = unit.path?.filter(point => point.date <= cutoff && Number.isFinite(point.lng) && Number.isFinite(point.lat)).sort((a, b) => a.date.localeCompare(b.date)) ?? [];
    if (!path.length) continue;
    const last = path.at(-1);
    const color = factionColor(unit.faction);
    const inspection = {
      name: unit.name,
      date: last.date,
      note: last.note ?? '',
      source: '部队轨迹记录',
      evidence: '路线点随日期显示，位置与史料详略因单位而异',
      sources: unit.sources ?? []
    };
    replayEntities.push(viewer.entities.add({
      name: unit.name,
      position: Cesium.Cartesian3.fromDegrees(last.lng, last.lat),
      point: { pixelSize: 7, color, outlineColor: Cesium.Color.WHITE.withAlpha(0.8), outlineWidth: 1 },
      label: {
        text: unit.name,
        show: false,
        font: '12px "Microsoft YaHei", sans-serif',
        fillColor: color,
        outlineColor: Cesium.Color.BLACK,
        outlineWidth: 3,
        style: Cesium.LabelStyle.FILL_AND_OUTLINE,
        verticalOrigin: Cesium.VerticalOrigin.BOTTOM,
        pixelOffset: new Cesium.Cartesian2(0, -9),
        distanceDisplayCondition: new Cesium.DistanceDisplayCondition(0, 8000000)
      },
      properties: { inspection },
      polyline: path.length > 1 ? {
        positions: Cesium.Cartesian3.fromDegreesArray(path.flatMap(point => [point.lng, point.lat])),
        width: 3, material: new Cesium.PolylineArrowMaterialProperty(color.withAlpha(0.85)), clampToGround: true
      } : undefined
    }));
  }
  viewer.scene.requestRender();
}
function factionColor(faction) {
  const colors = { axis: '#f08367', allies: '#6ebce5', comintern: '#dd645c', neutral: '#d4b66f' };
  return Cesium.Color.fromCssColorString(colors[faction] ?? '#a8c6d8');
}
function updateMapStatus(message){
  window.dispatchEvent(new CustomEvent('orbit:map-status',{detail:message}));
}
// 将 Cesium 的操作封装成接口，由 React 组件通过这些方法控制地图。
window.ORBIT_MAP_API={
  init:(reportData)=>{
    reports=reportData;
    for (const report of reports) if (report.featured) featuredIds.add(report.id);
    return initGlobe();
  },
  selectReport:(id,fly=false,notify=true)=>selectReport(id,fly,notify),
  setLayer:(name,visible)=>{layerState[name]=visible;setLayers();},
  setVisibleReports: ids => { visibleReports = new Set(ids); setLayers(); },
  setReplay,
  setTimeCutoff:(timestamp)=>{
    const year=Number(String(timestamp).slice(0,4));
    const month=Number(String(timestamp).slice(5,7));
    const lastDay=new Date(Date.UTC(year,month,0)).getUTCDate();
    const snapshotDate=`${year}${String(month).padStart(2,'0')}${String(lastDay).padStart(2,'0')}`;
    if(Number.isFinite(year)&&snapshotDate!==currentHistorySnapshot)void updateHistoricalBoundaries(year,snapshotDate);
    setLayers();
  },
  returnHome:()=>{
    if(!viewer)return;
    viewer.selectedEntity=undefined;
    viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(globalView.longitude,globalView.latitude,globalView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0},duration:2});
  },
  initialLayers:()=>({...layerState})
};
