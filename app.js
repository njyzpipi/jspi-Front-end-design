// React supplies the shared report records before Cesium creates its entities.
let reports = [];

// 保存地图和页面当前状态。let 表示后续会改值，const 表示变量本身不重新赋值。
let viewer;
let currentFilter = 'all';
let timeCutoff = Number.POSITIVE_INFINITY;
const entities = new Map();
const layerState = {events:true,zones:true,borders:true,graticule:true,highResolution:true};
let historicalBoundaryLayers=[];
let historicalBoundaryData;
let historicalDataRequest;
let historicalBuildSequence=0;
let historicalLabels=[];
let borderSuppressedByZoom=false;
let highResolutionLayer;
let closeUpImageryLayer;
let globeInitialization;
let graticuleLayer;
let currentHistoryYear=1945;
let currentHistorySnapshot='';
const globalView = {longitude:23,latitude:24,height:21300000};
const colors = {military:'#b84c53',political:'#b47e37',humanitarian:'#348cb2'};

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
function initGlobe(){
  if(viewer)return Promise.resolve(viewer);
  if(globeInitialization)return globeInitialization;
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
  let offlineAssets;
  try{
    if(location.protocol==='file:')offlineAssets=await loadFileGlobeAssets();
    baseImagery=await Cesium.SingleTileImageryProvider.fromUrl(offlineAssets?.earth??'./assets/world/earth_daymap_8k.jpg');
  }catch(error){
    console.error('Local Earth imagery could not be loaded.',error);
    updateMapStatus('8K 本地影像加载失败');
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
  baseLayer.brightness=.78;
  baseLayer.contrast=1.14;
  baseLayer.saturation=.78;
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
  viewer.scene.globe.showGroundAtmosphere=true;
  viewer.scene.skyAtmosphere.show=true;
  if(viewer.scene.skyBox)viewer.scene.skyBox.show=true;
  viewer.scene.fog.enabled=true;
  viewer.scene.fog.density=0.00008;
  viewer.scene.backgroundColor=Cesium.Color.fromCssColorString('#040b16');
  viewer.scene.screenSpaceCameraController.minimumZoomDistance=1800;
  viewer.scene.screenSpaceCameraController.maximumZoomDistance=29000000;
  viewer.scene.screenSpaceCameraController.inertiaZoom=.35;
  viewer.scene.screenSpaceCameraController.inertiaTranslate=.45;
  viewer.scene.screenSpaceCameraController.inertiaSpin=.6;
  bindWheelZoom();
  // NASA 影像覆盖全球中近景。瓦片缺失时 Cesium 仍可显示下面的 8K 底图。
  highResolutionLayer=new Cesium.ImageryLayer(highResolutionProvider);
  highResolutionLayer.alpha=.78;
  highResolutionLayer.brightness=.72;
  highResolutionLayer.contrast=1.18;
  highResolutionLayer.saturation=.58;
  viewer.imageryLayers.add(highResolutionLayer);
  highResolutionLayer.show=layerState.highResolution;
  let imageryErrors=0;
  highResolutionProvider.errorEvent.addEventListener((error)=>{
    error.retry=false;
    imageryErrors++;
    if(imageryErrors===1)updateMapStatus(isLocalTileServer
      ? '高清本地瓦片尚未齐全 · 缺失区域以 8K 地表补齐'
      : '高清影像服务暂不可用 · 显示 8K 地表');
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
    updateMapStatus('在线高清影像不可用 · 显示本地地表影像');
  });
  // 设置初始全球视角，注册相机变化监听，再创建标记和国家名称。
  viewer.camera.setView({destination:Cesium.Cartesian3.fromDegrees(globalView.longitude,globalView.latitude,globalView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0}});
  viewer.camera.percentageChanged=.08;
  viewer.camera.changed.addEventListener(scheduleBoundaryLevel);
  viewer.camera.changed.addEventListener(updateCloseUpImagery);
  updateCloseUpImagery();
  addGraticule();addReports();addFocusZones();
  scheduleBoundaryLevel();
  void updateHistoricalBoundaries(currentHistoryYear);
  viewer.screenSpaceEventHandler.setInputAction((movement)=>{
    const picked=viewer.scene.pick(movement.position);
    if(picked&&picked.id&&picked.id.properties&&picked.id.properties.reportId){selectReport(picked.id.properties.reportId.getValue());}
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
const majorHistoricalStates=new Set([
  'China','Japan','Germany (Prussia)','Russia (Soviet Union)','United States of America',
  'United Kingdom','France','Italy/Sardinia','Poland','India','Netherlands','Austria',
  'Czechoslovakia','Finland','Yugoslavia','Romania','Egypt','Australia','Canada'
]);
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
// 国家名称随年度状态数据切换；高空只显示主要国家，放大后逐步增加标签。
function countryNameInChinese(name,year){
  if(name==='France')return year>=1940&&year<=1943?'维希法国／被占领区':'法兰西共和国';
  if(name==='Germany (Prussia)')return year===1945?'德国（盟军占领区）':'德意志国（纳粹德国）';
  if(name==='Austria')return year>=1938&&year<=1944?'德意志国（合并奥地利）':'奥地利共和国';
  if(name==='Poland')return year===1939?'波兰（德苏占领）':year>=1940&&year<=1944?'波兰流亡政府':'波兰共和国';
  if(name==='Netherlands'&&year>=1940&&year<=1944)return '荷兰（德国占领区）';
  if(name==='Italy/Sardinia'&&year>=1943&&year<=1944)return '意大利王国／意大利社会共和国';
  return chineseHistoricalNames[name]||'';
}
function liveBoundaryLayer(layer){
  return layer&&(!layer.isDestroyed||!layer.isDestroyed());
}
async function loadHistoricalBoundaryData(){
  if(historicalBoundaryData)return historicalBoundaryData;
  if(historicalDataRequest)return historicalDataRequest;
  historicalDataRequest=new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src='./assets/world/historical/cshapes_wwii.js?v=land-borders';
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
function scheduleBoundaryLevel(){
  if(!viewer)return;
  clearTimeout(scheduleBoundaryLevel.timer);
  scheduleBoundaryLevel.timer=setTimeout(()=>{
    borderSuppressedByZoom=viewer.camera.positionCartographic.height<450000;
    historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=layerState.borders&&!borderSuppressedByZoom;});
    updateCountryNameLabels();
    viewer.scene.requestRender();
  },220);
}
async function updateHistoricalBoundaries(year,snapshotDate=`${year}1231`){
  currentHistoryYear=year;
  currentHistorySnapshot=snapshotDate;
  const requestId=++historicalBuildSequence;
  const nextLayers=[];
  const nextLabels=[];
  try{
    if(!viewer)await initGlobe();
    if(!viewer||requestId!==historicalBuildSequence)return;
    const data=await loadHistoricalBoundaryData();
    if(requestId!==historicalBuildSequence)return;
    const features=data.features.filter(feature=>feature.from<=snapshotDate&&feature.to>=snapshotDate);
    const landBorders=data.landBordersByYear[year];
    const borderColor=Cesium.Color.fromCssColorString('#48c8ff').withAlpha(.78);

    for(let start=0;start<features.length;start+=8){
      if(requestId!==historicalBuildSequence){
        nextLabels.forEach(label=>viewer.entities.remove(label));
        return;
      }
      for(const feature of features.slice(start,start+8)){
        const labelName=countryNameInChinese(feature.name,year);
        const [longitude,latitude]=feature.capital;
        if(labelName&&Number.isFinite(longitude)&&Number.isFinite(latitude)&&Math.abs(latitude)<90){
          const label=viewer.entities.add({id:`historical-country-${year}-${feature.code}-${feature.name}`,position:Cesium.Cartesian3.fromDegrees(longitude,latitude,1200),show:false,properties:{historicalCountry:true,countryName:feature.name,displayName:labelName,majorState:majorHistoricalStates.has(feature.name)},label:{text:labelName,font:'600 13px "Noto Serif SC", "Songti SC", serif',fillColor:Cesium.Color.fromCssColorString('#f0dfbd').withAlpha(.92),outlineColor:Cesium.Color.fromCssColorString('#211a10'),outlineWidth:3,style:Cesium.LabelStyle.FILL_AND_OUTLINE,verticalOrigin:Cesium.VerticalOrigin.CENTER,distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,23000000),scaleByDistance:new Cesium.NearFarScalar(500000,1,15000000,.72)}});
          nextLabels.push(label);
        }
      }
      await new Promise(resolve=>setTimeout(resolve,0));
    }

    if(requestId!==historicalBuildSequence){
      nextLabels.forEach(label=>viewer.entities.remove(label));
      return;
    }
    const color=Cesium.ColorGeometryInstanceAttribute.fromColor(borderColor);
    const borders=new Cesium.GroundPolylinePrimitive({
      geometryInstances:landBorders.map(line=>new Cesium.GeometryInstance({
        geometry:new Cesium.GroundPolylineGeometry({
          positions:Cesium.Cartesian3.fromDegreesArray(line),
          width:1.25,
        }),
        attributes:{color},
      })),
      appearance:new Cesium.PolylineColorAppearance(),
      classificationType:Cesium.ClassificationType.TERRAIN,
      allowPicking:false,
    });
    viewer.scene.groundPrimitives.add(borders);
    nextLayers.push(borders);
    historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(layer=>viewer.scene.groundPrimitives.remove(layer));
    historicalLabels.forEach(label=>viewer.entities.remove(label));
    historicalBoundaryLayers=nextLayers;
    historicalLabels=nextLabels;
    nextLayers.forEach(layer=>{layer.show=layerState.borders&&!borderSuppressedByZoom;});
    updateCountryNameLabels();
    updateMapStatus(`CShapes 2.0 · ${year}年历史国界`);
    viewer.scene.requestRender();
  }catch(error){
    console.error('Historical CShapes boundaries could not be loaded.',error?.stack||error);
    nextLayers.filter(liveBoundaryLayer).forEach(layer=>viewer.scene.groundPrimitives.remove(layer));
    nextLabels.forEach(label=>viewer.entities.remove(label));
    updateMapStatus(`本地历史国界加载失败：${error?.message||'未知错误'}`);
  }
}
function updateCountryNameLabels(){
  if(!viewer)return;
  const height=viewer.camera.positionCartographic.height;
  historicalLabels.forEach(label=>{
    const major=label.properties.majorState.getValue();
    const name=label.properties.displayName.getValue();
    label.show=layerState.borders&&!borderSuppressedByZoom&&(height>11000000?major:height>7000000?major||name.length<8:true);
  });
}
// 把报告的经纬度变成地球上的点、城市标签和影响范围圈。
function addReports(){
  reports.forEach((report,index)=>{
    const color=Cesium.Color.fromCssColorString(colors[report.type]);
    const position=Cesium.Cartesian3.fromDegrees(report.coords[0],report.coords[1],0);
    const entity=viewer.entities.add({id:`report-${report.id}`,position,properties:{reportId:report.id},point:{pixelSize:12,outlineWidth:2,outlineColor:color.withAlpha(.55),color:color.withAlpha(.93),disableDepthTestDistance:Number.POSITIVE_INFINITY},label:{text:report.city.toUpperCase(),font:'10px IBM Plex Mono',fillColor:Cesium.Color.WHITE,outlineColor:Cesium.Color.BLACK,outlineWidth:3,style:Cesium.LabelStyle.FILL_AND_OUTLINE,verticalOrigin:Cesium.VerticalOrigin.BOTTOM,pixelOffset:new Cesium.Cartesian2(0,-10),distanceDisplayCondition:new Cesium.DistanceDisplayCondition(0,8500000),disableDepthTestDistance:Number.POSITIVE_INFINITY},ellipse:{semiMajorAxis:85000+index*8500,semiMinorAxis:85000+index*8500,height:50,material:color.withAlpha(.08),outline:true,outlineColor:color.withAlpha(.33),outlineWidth:1}});
    entities.set(report.id,entity);
  });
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
function selectReport(id,fly=false){
  const report=reports.find(r=>r.id===id);if(!report)return;
  if(viewer){
    const entity=entities.get(id);
    viewer.selectedEntity=entity;
    if(fly){
      const focus=Cesium.BoundingSphere.fromPoints([Cesium.Cartesian3.fromDegrees(report.coords[0],report.coords[1],0)]);
      viewer.camera.flyToBoundingSphere(focus,{duration:2.1,offset:new Cesium.HeadingPitchRange(0,Cesium.Math.toRadians(-90),640000)});
    }
  }
  window.dispatchEvent(new CustomEvent('orbit:select-report',{detail:report}));
}
// 将界面上的开关状态同步到 Cesium 图层，并请求地图重绘。
function setLayers(){
  if(!viewer)return;
  reports.forEach(report=>{
    const visible=layerState.events
      &&(currentFilter==='all'||report.type===currentFilter)
      &&Date.parse(report.timestamp)<=timeCutoff;
    const entity=entities.get(report.id);
    if(entity)entity.show=visible;
  });
  viewer.entities.values.forEach(entity=>{
    if(entity.ellipse&&!entity.properties?.reportId)entity.show=layerState.zones;
  });
  historicalBoundaryLayers.filter(liveBoundaryLayer).forEach(layer=>{layer.show=layerState.borders&&!borderSuppressedByZoom;});
  updateCountryNameLabels();
  if(graticuleLayer)graticuleLayer.show=layerState.graticule!==false;
  if(highResolutionLayer)highResolutionLayer.show=layerState.highResolution;
  if(closeUpImageryLayer)closeUpImageryLayer.show=layerState.highResolution&&viewer.camera.positionCartographic.height<5000000;
  viewer.scene.requestRender();
}
function updateMapStatus(message){
  window.dispatchEvent(new CustomEvent('orbit:map-status',{detail:message}));
}
// 将 Cesium 的操作封装成接口，由 React 组件通过这些方法控制地图。
window.ORBIT_MAP_API={
  init:(reportData)=>{
    reports=reportData;
    return initGlobe();
  },
  selectReport:(id,fly=false)=>selectReport(id,fly),
  setLayer:(name,visible)=>{layerState[name]=visible;setLayers();},
  setFilter:(filter)=>{currentFilter=filter;setLayers();},
  setTimeCutoff:(timestamp)=>{
    timeCutoff=Date.parse(timestamp);
    const year=Number(String(timestamp).slice(0,4));
    const month=Number(String(timestamp).slice(5,7));
    const lastDay=new Date(Date.UTC(year,month,0)).getUTCDate();
    const snapshotDate=`${year}${String(month).padStart(2,'0')}${String(lastDay).padStart(2,'0')}`;
    if(Number.isFinite(year)&&year>=1937&&year<=1945&&snapshotDate!==currentHistorySnapshot)void updateHistoricalBoundaries(year,snapshotDate);
    setLayers();
  },
  returnHome:()=>{
    if(viewer)viewer.camera.flyTo({destination:Cesium.Cartesian3.fromDegrees(globalView.longitude,globalView.latitude,globalView.height),orientation:{heading:0,pitch:Cesium.Math.toRadians(-90),roll:0},duration:2});
  },
  initialLayers:()=>({...layerState})
};
