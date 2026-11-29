// 演示报告数据。coords 的顺序是 [经度, 纬度]，不是 [纬度, 经度]。
const reports = [
  {id:'RPT-0428',title:'北部走廊出现多源交通中断报告',place:'NERAVA · NORTH CORRIDOR',time:'14:26Z',type:'security',tag:'HIGH',severity:'high',city:'Nerava',coords:[31.4,35.2],description:'多个公开信息源报告北部交通走廊通行受限。当前信息仍在交叉核验，建议持续关注后续更新。',confidence:'72%',source:'公开通报 · 3 个来源'},
  {id:'RPT-0425',title:'维拉沿岸通信服务间歇异常',place:'VEYRA · EASTERN COAST',time:'13:58Z',type:'infrastructure',tag:'WATCH',severity:'watch',city:'Veyra',coords:[39.1,27.3],description:'沿岸通信服务出现间歇性中断报告，影响范围尚未确认。相关基础设施状态仍在评估。',confidence:'64%',source:'基础设施监测 · 2 个来源'},
  {id:'RPT-0421',title:'索雷尔城区临时安置点启用',place:'SORELL · SOUTH DISTRICT',time:'13:12Z',type:'humanitarian',tag:'INFO',severity:'normal',city:'Sorell',coords:[24.4,31.2],description:'地方机构公告新增临时安置能力，服务范围和开放时段以当地公开信息为准。',confidence:'88%',source:'地方公告 · 4 个来源'},
  {id:'RPT-0419',title:'沿海港区作业效率下降',place:'VEYRA · PORT ZONE',time:'12:45Z',type:'infrastructure',tag:'WATCH',severity:'watch',city:'Veyra',coords:[36.7,28.6],description:'港口公开运营指标较周平均值有所下降，可能与天气和物流拥堵相关。因果关系未确认。',confidence:'59%',source:'公开运营数据 · 2 个来源'},
  {id:'RPT-0416',title:'区域边境口岸排队时间增加',place:'NERAVA · BORDER GATE',time:'11:32Z',type:'security',tag:'INFO',severity:'normal',city:'Nerava',coords:[33.8,37.7],description:'口岸公开信息显示等待时间上升。数据为模拟训练样例，不代表真实地点或实时状态。',confidence:'81%',source:'公开公告 · 3 个来源'},
  {id:'RPT-0412',title:'南部区域强风天气预警发布',place:'SORELL · SOUTH DISTRICT',time:'10:54Z',type:'humanitarian',tag:'WATCH',severity:'watch',city:'Sorell',coords:[22.8,29.4],description:'气象机构发布强风预警，可能影响道路、航空及户外活动。请以官方预报为准。',confidence:'91%',source:'环境监测 · 5 个来源'},
  {id:'RPT-0408',title:'跨区能源供应波动报告',place:'CENTRAL · GRID 04',time:'09:38Z',type:'infrastructure',tag:'INFO',severity:'normal',city:'Nerava',coords:[29.6,32.3],description:'模拟能源运行数据出现短时波动，正在与需求变化和天气数据进行关联分析。',confidence:'68%',source:'模拟遥测 · 2 个来源'},
  {id:'RPT-0404',title:'区域医疗物资需求上升',place:'SORELL · CENTRAL CLINIC',time:'08:16Z',type:'humanitarian',tag:'INFO',severity:'normal',city:'Sorell',coords:[25.8,30.5],description:'模拟公共服务数据提示部分医疗物资需求增加，当前供给状态待进一步核实。',confidence:'76%',source:'公共服务简报 · 2 个来源'}
];

// 保存地图和页面当前状态。let 表示后续会改值，const 表示变量本身不重新赋值。
let viewer;
let selectedId = reports[0].id;
let currentFilter = 'all';
const entities = new Map();
const layerState = {events:true,zones:true,borders:true,highResolution:true};
const countryBorderLayers = [];
const boundaryLayerCache = new Map();
let borderSuppressedByZoom=false;
let highResolutionLayer;
let closeUpImageryLayer;
let activeBoundaryLevel='';
let requestedBoundaryLevel='';
let loadingBoundaryLevel=false;
const globalView = {longitude:23,latitude:24,height:21300000};
const colors = {high:'#ff705f',watch:'#f3b856',normal:'#57c8f2'};
const typeNames = {security:'安全态势',infrastructure:'基础设施',humanitarian:'人道动态'};

// file:// 模式下有些浏览器不允许 Cesium 用网络请求读取本地文件。
// 这里临时加载一个普通脚本，让它把打包好的离线资源交给页面。
async function loadFileGlobeAssets(){
  // Classic scripts can load from file URLs even when the browser blocks XHR.
  const script=document.createElement('script');
  script.src='./assets/world/offline_globe_assets.js';
  try{
    await new Promise((resolve,reject)=>{
      script.onload=resolve;
      script.onerror=()=>reject(new Error('Could not read the offline globe assets.'));
      document.head.append(script);
    });
    return window.ORBIT_OFFLINE_GLOBE_ASSETS;
  }finally{
    delete window.ORBIT_OFFLINE_GLOBE_ASSETS;
    script.remove();
  }
}

// 把 Cesium 对离线 JSON 文件的读取改为从已打包的数据对象中查找。
function useOfflineCesiumData(data){
  // The vendored build also starts its bundled worker directly for file URLs.
  const assetsUrl=new URL('./assets/cesium/Assets/',document.baseURI).href;
  const fetchJson=Cesium.Resource.prototype.fetchJson;
  Cesium.Resource.prototype.fetchJson=function(){
    if(this.url.startsWith(assetsUrl)){
      const asset=this.url.slice(assetsUrl.length);
      if(Object.hasOwn(data,asset))return Promise.resolve(data[asset]);
    }
    return fetchJson.call(this);
  };
}

// 创建 Cesium 地球，并一次性准备好底图、影像、相机和地图上的对象。
async function initGlobe(){
  const status=document.getElementById('mapStatus');
  if(!window.Cesium){status.textContent='本地 CesiumJS 加载失败';return;}
  Cesium.Ion.defaultAccessToken = undefined;
  // NASA 瓦片的每级行列数不是常见的 2 倍关系，这里按 NASA 的矩阵设置。
  const highResolutionTilingScheme=new Cesium.GeographicTilingScheme();
  const tileMatrixWidths=[2,3,5,10,20,40,80,160];
  const tileMatrixHeights=[1,2,3,5,10,20,40,80];
  highResolutionTilingScheme.getNumberOfXTilesAtLevel=level=>tileMatrixWidths[level];
  highResolutionTilingScheme.getNumberOfYTilesAtLevel=level=>tileMatrixHeights[level];
  let baseImagery;
  let offlineAssets;
  try{
    if(location.protocol==='file:')offlineAssets=await loadFileGlobeAssets();
    baseImagery=await Cesium.SingleTileImageryProvider.fromUrl(offlineAssets?.earth??'./assets/world/earth_daymap_8k.jpg');
  }catch(error){
    console.error('Local Earth imagery could not be loaded.',error);
    status.textContent='8K 本地影像加载失败';
    return;
  }
  // 本地服务器优先读已下载的瓦片；直接以文件打开时使用 NASA 在线服务。
  const isLocalTileServer=location.protocol!=='file:';
  const highResolutionProvider=isLocalTileServer
    ? new Cesium.UrlTemplateImageryProvider({
      url:'./assets/world/blue-marble/500m/{z}/{y}/{x}.jpg',
      tilingScheme:highResolutionTilingScheme,
      tileWidth:512,
      tileHeight:512,
      minimumLevel:3,
      maximumLevel:7,
      credit:'NASA GIBS · Blue Marble (MODIS)'
    })
    : new Cesium.WebMapTileServiceImageryProvider({
      url:'https://gibs.earthdata.nasa.gov/wmts/epsg4326/best/BlueMarble_NextGeneration/default/{TileMatrixSet}/{TileMatrix}/{TileRow}/{TileCol}.jpeg',
      layer:'BlueMarble_NextGeneration',
      style:'default',
      format:'image/jpeg',
      tileMatrixSetID:'500m',
      tileMatrixLabels:Array.from({length:8},(_,level)=>String(level)),
      tilingScheme:highResolutionTilingScheme,
      minimumLevel:3,
      maximumLevel:7,
      credit:'NASA GIBS · Blue Marble (MODIS)'
    });
  // 第一层是全球底图，后面再叠加更清晰的影像图层。
  const baseLayer=new Cesium.ImageryLayer(baseImagery);
  baseLayer.brightness=.94;
  baseLayer.contrast=1.08;
  try{
    if(offlineAssets)useOfflineCesiumData(offlineAssets.json);
    viewer = new Cesium.Viewer('cesiumContainer',{
      baseLayer,
      skyBox:offlineAssets?new Cesium.SkyBox({sources:offlineAssets.sky}):undefined,
      terrainProvider:new Cesium.EllipsoidTerrainProvider(),
      baseLayerPicker:false,geocoder:false,homeButton:false,sceneModePicker:false,
      navigationHelpButton:false,animation:false,timeline:false,fullscreenButton:false,
      infoBox:false,selectionIndicator:false,shouldAnimate:false,requestRenderMode:true,
      maximumRenderTimeChange:Number.POSITIVE_INFINITY,
      scene3DOnly:true,useBrowserRecommendedResolution:false
    });
  }catch(error){
    console.error('Cesium could not initialize.',error);
    status.textContent='三维地球初始化失败';
    return;
  }
  // 统一设置地球外观、相机范围和交互惯性。
  viewer.scene.globe.enableLighting=false;
  viewer.scene.globe.maximumScreenSpaceError=2;
  viewer.scene.globe.tileCacheSize=1200;
  viewer.resolutionScale=1;
  viewer.scene.moon.show=false;
  viewer.scene.globe.baseColor=Cesium.Color.fromCssColorString('#0a1724');
  viewer.scene.globe.showGroundAtmosphere=true;
  viewer.scene.skyAtmosphere.show=true;
  viewer.scene.fog.enabled=true;
  viewer.scene.fog.density=0.00008;
  viewer.scene.backgroundColor=Cesium.Color.fromCssColorString('#03070d');
  viewer.scene.screenSpaceCameraController.minimumZoomDistance=1800;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance=29000000;
  viewer.scene.screenSpaceCameraController.inertiaZoom=.35;
  viewer.scene.screenSpaceCameraController.inertiaTranslate=.45;
  viewer.scene.screenSpaceCameraController.inertiaSpin=.6;
  bindWheelZoom();
  // NASA 影像覆盖全球中近景。瓦片缺失时 Cesium 仍可显示下面的 8K 底图。
  highResolutionLayer=new Cesium.ImageryLayer(highResolutionProvider);
  highResolutionLayer.alpha=1;
  viewer.imageryLayers.add(highResolutionLayer);
  highResolutionLayer.show=layerState.highResolution;
  let imageryErrors=0;
  highResolutionProvider.errorEvent.addEventListener((error)=>{
    error.retry=false;
    imageryErrors++;
    if(imageryErrors===1)status.textContent=isLocalTileServer
      ? '高清本地瓦片尚未齐全 · 缺失区域以 8K 地表补齐'
      : '高清影像服务暂不可用 · 显示 8K 地表';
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
  closeUpImageryLayer.show=false;
  viewer.imageryLayers.add(closeUpImageryLayer);
  closeUpProvider.errorEvent.addEventListener(error=>{
    error.retry=false;
    status.textContent='在线高清影像不可用 · 显示本地地表影像';
  });
  // 设置初始全球视角，注册相机变化监听，再创建标记和国家名称。
  viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(globalView.longitude,globalView.latitude,globalView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0}});
  viewer.camera.percentageChanged=.08;
  viewer.camera.changed.addEventListener(scheduleBoundaryLevel);
  viewer.camera.changed.addEventListener(updateCloseUpImagery);
  updateCloseUpImagery();
  addCountryLabels();addReports();addFocusZones();
  scheduleBoundaryLevel();
  viewer.screenSpaceEventHandler.setInputAction((movement)=>{
    const picked=viewer.scene.pick(movement.position);
    if(picked&&picked.id&&picked.id.properties&&picked.id.properties.reportId){selectReport(picked.id.properties.reportId.getValue());}
  },Cesium.ScreenSpaceEventType.LEFT_CLICK);
}
// 相机越靠近地面，在线高清图层越有用；城市近景暂时隐藏全球边界线。
function updateCloseUpImagery(){
  if(!viewer||!closeUpImageryLayer)return;
  const height=viewer.camera.positionCartographic.height;
  closeUpImageryLayer.show=layerState.highResolution&&height<5000000;
  borderSuppressedByZoom=height<650000;
  setLayers();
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
// 相机高度越低，使用的国家边界数据越精细；最靠近地面时不画全球边界。
const boundaryLevels=[
  {id:'world',label:'全球概览',maximumHeight:12000000,file:'./assets/world/ne_10m_admin_0_countries_lod_world.js'},
  {id:'regional',label:'区域细节',maximumHeight:3500000,file:'./assets/world/ne_10m_admin_0_countries_lod_region.js'},
  {id:'detailed',label:'完整精度',maximumHeight:0,file:'./assets/world/ne_10m_admin_0_countries_lod_detail.js'}
];
const closeBoundaryLevel={id:'none',label:'城市近景',maximumHeight:-1,file:''};
// primitive 被 Cesium 销毁后不能再设置属性，这个检查用于跳过失效对象。
function liveBoundaryLayer(layer){
  return layer&&(!layer.isDestroyed||!layer.isDestroyed());
}
// 相机移动时会连续触发事件，所以等短暂停稳后再决定要切到哪一级。
function scheduleBoundaryLevel(){
  if(!viewer)return;
  clearTimeout(scheduleBoundaryLevel.timer);
  scheduleBoundaryLevel.timer=setTimeout(()=>{
    const height=viewer.camera.positionCartographic.height;
    const level=height<650000
      ? closeBoundaryLevel
      : boundaryLevels.find(item=>height>item.maximumHeight)||boundaryLevels.at(-1);
    if(level.id===activeBoundaryLevel){
      requestedBoundaryLevel='';
      return;
    }
    if(level.id===requestedBoundaryLevel)return;
    requestedBoundaryLevel=level.id;
    void drainBoundaryLevels();
  },420);
}
// 串行处理边界切换请求，避免快速缩放时多个异步加载互相覆盖。
async function drainBoundaryLevels(){
  if(loadingBoundaryLevel)return;
  loadingBoundaryLevel=true;
  while(requestedBoundaryLevel){
    const level=requestedBoundaryLevel==='none'
      ? closeBoundaryLevel
      : boundaryLevels.find(item=>item.id===requestedBoundaryLevel);
    requestedBoundaryLevel='';
    if(!level)continue;
    if(level.id===activeBoundaryLevel)continue;
    try{
      const nextLayers=await buildBoundaryLevel(level);
      if(requestedBoundaryLevel){
        nextLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=false;});
        continue;
      }
      countryBorderLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=false;});
      const validLayers=nextLayers.filter(liveBoundaryLayer);
      countryBorderLayers.splice(0,countryBorderLayers.length,...validLayers);
      countryBorderLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=layerState.borders&&!borderSuppressedByZoom;});
      activeBoundaryLevel=level.id;
      document.getElementById('mapStatus').textContent=`NASA 500m 影像 · Natural Earth ${level.label}`;
      viewer.scene.requestRender();
    }catch(error){
      console.error(`Local ${level.id} country boundaries could not be loaded.`,error);
      document.getElementById('mapStatus').textContent='8K 本地影像 · 国界加载失败';
      requestedBoundaryLevel='';
    }
  }
  loadingBoundaryLevel=false;
}
// 读取某一级边界文件，把经纬度折线分批交给 Cesium，并保存以便复用。
async function buildBoundaryLevel(level){
  if(level.id==='none')return [];
  const cachedLayers=boundaryLayerCache.get(level.id);
  if(cachedLayers)return cachedLayers;
  const script=document.createElement('script');
  script.src=level.file;
  let features;
  try{
    await new Promise((resolve,reject)=>{
      script.onload=resolve;
      script.onerror=()=>reject(new Error(`Could not load ${level.file}`));
      document.head.append(script);
    });
    features=window.ORBIT_COUNTRY_BOUNDARIES.features;
  }finally{
    delete window.ORBIT_COUNTRY_BOUNDARIES;
    script.remove();
  }
  const nextLayers=[];
  const batchSize=8;
  const boundaryStyle={
    world:{width:1.1,alpha:.34},
    regional:{width:1.35,alpha:.52},
    detailed:{width:1.7,alpha:.78}
  }[level.id]||{width:1.2,alpha:.45};
  const boundaryColor=Cesium.Color.fromCssColorString('#79d8ed').withAlpha(boundaryStyle.alpha);
  try{
    for(let start=0;start<features.length;start+=batchSize){
      const collection=new Cesium.PolylineCollection();
      features.slice(start,start+batchSize).forEach(feature=>{
      countryLines(feature.geometry).forEach(line=>{
          collection.add({
          positions:Cesium.Cartesian3.fromDegreesArray(line.flat()),
            width:boundaryStyle.width,
            material:Cesium.Material.fromType(Cesium.Material.ColorType,{
              color:boundaryColor
            })
          });
        });
      });
      collection.show=false;
      viewer.scene.primitives.add(collection);
      nextLayers.push(collection);
      await new Promise(resolve=>setTimeout(resolve,0));
    }
  }catch(error){
    nextLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=false;});
    throw error;
  }
  const validLayers=nextLayers.filter(liveBoundaryLayer);
  boundaryLayerCache.set(level.id,validLayers);
  return validLayers;
}
// 清理线段中重复的相邻点，避免 Cesium 绘制零长度线段。
function countryLines(geometry){
  const lines=geometry.type==='LineString'
    ? [geometry.coordinates]
    : geometry.type==='MultiLineString'
      ? geometry.coordinates
      : [];
  return lines.map(line=>{
    const clean=[];
    line.forEach(([longitude,latitude])=>{
      const point=[Math.abs(latitude)>=89.999999999?0:longitude,latitude];
      const previous=clean[clean.length-1];
      if(!previous||previous[0]!==point[0]||previous[1]!==point[1])clean.push(point);
    });
    return clean;
  }).filter(line=>line.length>=2);
}
// 在地球上放置少量国家名称，远离全球视角时自动隐藏。
function addCountryLabels(){
  const labels=[['CANADA',-103,58],['UNITED STATES',-100,39],['MEXICO',-102,22],['BRAZIL',-52,-11],['ARGENTINA',-65,-37],['UNITED KINGDOM',-3,54],['FRANCE',2,47],['GERMANY',10,51],['SPAIN',-4,40],['RUSSIA',93,60],['EGYPT',30,27],['INDIA',79,23],['CHINA',104,36],['JAPAN',138,37],['AUSTRALIA',134,-25]];
  labels.forEach(([name,longitude,latitude])=>viewer.entities.add({id:`country-label-${name}`,position:Cesium.Cartesian3.fromDegrees(longitude,latitude,2000),label:{text:name,font:'11px IBM Plex Mono, monospace',fillColor:Cesium.Color.fromCssColorString('#d7eaf2').withAlpha(.82),outlineColor:Cesium.Color.fromCssColorString('#06111b'),outlineWidth:3,style:Cesium.LabelStyle.FILL_AND_OUTLINE,verticalOrigin:Cesium.VerticalOrigin.CENTER,distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,15500000),disableDepthTestDistance:Number.POSITIVE_INFINITY}}));
}
// 把报告的经纬度变成地球上的点、城市标签和影响范围圈。
function addReports(){
  reports.forEach((report,index)=>{
    const color=Cesium.Color.fromCssColorString(colors[report.severity]);
    const position=Cesium.Cartesian3.fromDegrees(report.coords[0],report.coords[1],0);
    const entity=viewer.entities.add({id:`report-${report.id}`,position,properties:{reportId:report.id},point:{pixelSize:12,outlineWidth:2,outlineColor:color.withAlpha(.55),color:color.withAlpha(.93),disableDepthTestDistance:Number.POSITIVE_INFINITY},label:{text:report.city.toUpperCase(),font:'10px IBM Plex Mono',fillColor:Cesium.Color.WHITE,outlineColor:Cesium.Color.BLACK,outlineWidth:3,style:Cesium.LabelStyle.FILL_AND_OUTLINE,verticalOrigin:Cesium.VerticalOrigin.BOTTOM,pixelOffset:new Cesium.Cartesian2(0,-10),distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,8500000),disableDepthTestDistance:Number.POSITIVE_INFINITY},ellipse:{semiMajorAxis:85000+index*8500,semiMinorAxis:85000+index*8500,height:50,material:color.withAlpha(.08),outline:true,outlineColor:color.withAlpha(.33),outlineWidth:1}});
    entities.set(report.id,entity);
  });
}
// 创建三块示例关注区域，用椭圆标出大致范围。
function addFocusZones(){
  const zones=[{name:'NERAVA',lon:31.4,lat:35.2,r:180000,color:'#ff705f'},{name:'VEYRA',lon:38,lat:28,r:220000,color:'#f3b856'},{name:'SORELL',lon:24.5,lat:30.3,r:190000,color:'#53bff0'}];
  zones.forEach(z=>viewer.entities.add({name:z.name,position:Cesium.Cartesian3.fromDegrees(z.lon,z.lat),ellipse:{semiMajorAxis:z.r,semiMinorAxis:z.r*.72,height:50,material:Cesium.Color.fromCssColorString(z.color).withAlpha(.075),outline:true,outlineColor:Cesium.Color.fromCssColorString(z.color).withAlpha(.43),outlineWidth:1}}));
}
// 根据当前类别筛选报告，并重新生成左侧可点击的列表。
function renderList(){
  const list=document.getElementById('reportList');const filtered=reports.filter(r=>currentFilter==='all'||r.type===currentFilter);
  list.innerHTML=filtered.map(r=>`<button class="report-row sev-${r.severity} ${r.id===selectedId?'selected':''}" data-report="${r.id}"><i class="report-dot"></i><span class="report-main"><b>${r.title}</b><small>${r.id} · ${r.time} · ${r.place}</small></span><span class="report-tag">${r.tag}</span></button>`).join('');
  list.querySelectorAll('[data-report]').forEach(el=>el.addEventListener('click',()=>selectReport(el.dataset.report,true)));
  document.getElementById('eventCount').textContent=String(filtered.length).padStart(2,'0');
}
// 将选中报告的文字和坐标写入右侧详情面板与地图位置标题。
function renderDetail(report){
  const c=document.getElementById('detailContent');c.innerHTML=`<div class="detail-kicker"><i></i>${typeNames[report.type].toUpperCase()} <span>·</span> ${report.tag}</div><h3>${report.title}</h3><p>${report.description}</p><div class="detail-meta"><div><span>可信度评估</span><b>${report.confidence}</b></div><div><span>最近更新</span><b>${report.time}</b></div></div><div class="source-line">来源：<b>${report.source}</b></div>`;
  document.getElementById('locationName').textContent=report.city+' · '+report.place.split('·')[1].trim();
  document.getElementById('locationCoords').textContent=`${Math.abs(report.coords[1]).toFixed(1)}° ${report.coords[1]>=0?'N':'S'}  ·  ${Math.abs(report.coords[0]).toFixed(1)}° ${report.coords[0]>=0?'E':'W'}`;
}
// 更新选中报告；fly 为 true 时，让相机飞到该报告附近。
function selectReport(id,fly=false){
  const report=reports.find(r=>r.id===id);if(!report)return;selectedId=id;renderList();renderDetail(report);
  if(viewer){const entity=entities.get(id);viewer.selectedEntity=entity;if(fly)viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(report.coords[0],report.coords[1],1700000),orientation:{heading:0,pitch:Cesium.Math.toRadians(-48),roll:0},duration:2.1});}
}
// 将界面上的开关状态同步到 Cesium 图层，并请求地图重绘。
function setLayers(){
  if(!viewer)return;
  reports.forEach(report=>{
    const visible=layerState.events&&(currentFilter==='all'||report.type===currentFilter);
    const entity=entities.get(report.id);
    if(entity)entity.show=visible;
  });
  viewer.entities.values.forEach(entity=>{
    if(entity.ellipse&&!entity.properties?.reportId)entity.show=layerState.zones;
  });
  countryBorderLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=layerState.borders&&!borderSuppressedByZoom;});
  if(highResolutionLayer)highResolutionLayer.show=layerState.highResolution;
  if(closeUpImageryLayer)closeUpImageryLayer.show=layerState.highResolution&&viewer.camera.positionCartographic.height<5000000;
  viewer.scene.requestRender();
}
// 在屏幕上短暂显示一条操作反馈，例如“已返回全球视角”。
function showToast(message){const toast=document.getElementById('toast');toast.textContent=message;toast.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>toast.classList.remove('show'),2100);}

// 用 Canvas 画摘要面板里的小趋势线。Canvas 可以理解成网页上的绘图纸。
function drawSparkline(){const canvas=document.getElementById('sparkline');const ctx=canvas.getContext('2d');const w=canvas.width,h=canvas.height;const values=[18,21,17,27,24,33,30,44,38,52,43,58,48,63,54,60,46,51,37,44,31,36,23,29];ctx.clearRect(0,0,w,h);const pts=values.map((v,i)=>[i*w/(values.length-1),h-4-v*.55]);const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,'rgba(62,192,239,.24)');grad.addColorStop(1,'rgba(62,192,239,0)');ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=grad;ctx.fill();ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.strokeStyle='#56c9ed';ctx.lineWidth=2;ctx.stroke();}

// 给按钮绑定点击事件。页面元素先在 HTML 中定义，这里再赋予它们行为。
function bindUI(){
  // 首次打开时填充报告列表、详情和趋势图，不然 HTML 里的占位内容不会更新。
  renderList();renderDetail(reports[0]);drawSparkline();

  // 事件类别菜单，以及地图各类图层的开关。
  document.getElementById('filterButton').addEventListener('click',()=>document.getElementById('filterMenu').classList.toggle('open'));
  document.querySelectorAll('#filterMenu button').forEach(b=>b.addEventListener('click',()=>{currentFilter=b.dataset.filter;document.getElementById('filterButton').innerHTML=`${b.textContent} <span>⌄</span>`;document.querySelector('#filterMenu .active')?.classList.remove('active');b.classList.add('active');document.getElementById('filterMenu').classList.remove('open');renderList();setLayers();}));
  document.querySelectorAll('[data-layer]').forEach(b=>b.addEventListener('click',()=>{const layer=b.dataset.layer;layerState[layer]=!layerState[layer];b.classList.toggle('active',layerState[layer]);setLayers();}));

  // 点击关注区域时，找到对应示例报告并把地图镜头移过去。
  document.querySelectorAll('.focus-row').forEach(b=>b.addEventListener('click',()=>{const report=reports.find(r=>r.city===b.dataset.city);if(report)selectReport(report.id,true);}));
  document.getElementById('resetCamera').addEventListener('click',()=>{if(viewer)viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(globalView.longitude,globalView.latitude,globalView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0},duration:2});document.getElementById('locationName').textContent='全球视图';showToast('已返回全球态势视角');});
  document.getElementById('timeSlider').addEventListener('input',e=>{document.getElementById('timelineProgress').style.width=e.target.value+'%';const hour=Math.round(Number(e.target.value)*.24);document.getElementById('timelineLabel').textContent=`${String(hour).padStart(2,'0')}:00 UTC`;});
  document.getElementById('playTimeline').addEventListener('click',e=>{const input=document.getElementById('timeSlider');let playing=e.currentTarget.dataset.playing==='true';playing=!playing;e.currentTarget.dataset.playing=playing;e.currentTarget.textContent=playing?'Ⅱ':'▶';if(playing){window.timelineTimer=setInterval(()=>{input.value=(Number(input.value)+1)%101;input.dispatchEvent(new Event('input'));},130);showToast('正在回放模拟态势');}else{clearInterval(window.timelineTimer);}});
  document.querySelectorAll('.range-chip').forEach(b=>b.addEventListener('click',()=>{document.querySelector('.range-chip.active')?.classList.remove('active');b.classList.add('active');document.getElementById('timelineLabel').textContent=b.textContent==='CUSTOM'?'自定义时间范围':`近 ${b.textContent}`;}));

  // 页面级操作：全屏、搜索、刷新示例报告和恢复全部事件。
  document.getElementById('fullscreenButton').addEventListener('click',()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.());
  document.getElementById('searchButton').addEventListener('click',()=>{const name=window.prompt('搜索城市或事件名称');if(!name)return;const r=reports.find(x=>x.city.toLowerCase().includes(name.toLowerCase())||x.title.includes(name));if(r)selectReport(r.id,true);else showToast('未找到匹配的模拟情报');});
  document.getElementById('refreshButton').addEventListener('click',()=>{selectReport(selectedId);showToast('模拟态势数据已刷新');});
  document.getElementById('showAllButton').addEventListener('click',()=>{currentFilter='all';document.getElementById('filterButton').innerHTML='全部类型 <span>⌄</span>';renderList();setLayers();});

  // 关联网络节点目前用于演示点击反馈，不会查询外部关联数据库。
  document.getElementById('expandNetwork').addEventListener('click',()=>showToast('关联分析视图已就绪'));
  document.querySelectorAll('.network-node').forEach(n=>n.addEventListener('click',()=>showToast(`已选中关联实体：${n.dataset.node}`)));
  setInterval(()=>{const now=new Date();document.getElementById('clockTime').textContent=now.toISOString().slice(11,19);},1000);
}
// 浏览器完成页面加载后，分别启动三维地图和普通页面交互。
window.addEventListener('load',()=>{initGlobe();bindUI();});
