# ORBIT 全球态势情报系统

ORBIT 是一个用于课程展示和交互演示的网页项目。它把模拟事件、地图影像和国家边界放在同一张可缩放的三维地球上。项目使用 React + Vite 管理界面和构建，CesiumJS 负责三维地球，地图数据和报告仍为本地资源与模拟训练数据。

> 页面中的报告和指标是示例/训练数据，不代表真实世界的实时状况。

## 先看懂它怎么运行

可以把网页想成三层：

1. `index.html` 负责摆放页面内容，例如标题栏、事件列表和地图容器。
2. `styles.css` 负责决定这些内容的颜色、大小、位置和屏幕适配方式。
3. `app.js` 负责让页面动起来，例如创建地球、填充事件、处理点击和缩放。

CesiumJS 是负责三维地球和地理图形的现成工具。当前 Vite 负责开发服务器、热更新和构建，`server.js` 保留为旧版静态服务器备用。它们都不是保存或分析情报的后端。

### 阅读代码时常见的词

- **元素**：网页上的一个内容块，例如按钮、标题或面板。HTML 定义元素，JavaScript 可以找到并更新它。
- **`id`**：元素的唯一名字，例如 `id="reportList"`。代码用 `document.getElementById('reportList')` 找到它。
- **`class`**：元素所属的样式类别，例如 `class="panel"`。CSS 可按类别设置外观，同一类别也可以被多个元素共用。
- **组件**：一块自带显示结构和交互的 React 页面区域，例如 `LeftReportPanel` 负责报告摘要、筛选和关注区域。
- **事件**：用户或浏览器发生的动作，例如点击按钮、拖动滑块或地图相机移动。`addEventListener()` 的意思是“发生某个动作时运行这段代码”。
- **对象**：把相关信息放在一起的一组值。单条报告就是对象，里面有标题、时间、坐标等字段。
- **地图瓦片**：地图影像切成的小图片。屏幕只需要显示其中一部分，所以地图库会按视野和缩放级别请求对应图片。
- **LOD**：Level of Detail 的缩写，意思是“细节级别”。远处用较简略的边界，放大后换成更精细的边界。

## 运行项目

### 需要准备

- Windows
- Node.js。安装后可在 PowerShell 输入 `node --version` 查看是否可用。
- npm。它通常随 Node.js 一起安装，可输入 `npm --version` 查看。
- 项目文件完整保留，尤其是 `assets` 目录。里面包含 Cesium 和地图影像。

### 启动

1. 在项目目录打开 PowerShell，第一次运行 `npm install`。
2. 运行 `npm run dev`，或双击项目根目录中的 `start-local.bat`。
3. 在浏览器打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。
4. 关闭命令窗口即可停止 Vite 开发服务器。

如果只想使用旧版静态服务器，也可以运行 `node server.js`。正常开发建议使用 Vite，因为它支持 React 模块和热更新。

请优先使用本地地址打开，而不是直接双击 `index.html`。浏览器对 `file://` 下的脚本、图片和其他资源有额外限制，可能造成地图无法正常加载。

## 可以离线使用吗

项目自带 CesiumJS、8K 全球地球贴图、NASA Blue Marble 离线瓦片和本地国家边界，因此基础地球、离线影像、事件点和国界不需要联网。使用离线瓦片时仍通过 `start-local.bat` 启动。

城市近景的 Esri World Imagery 来自网络服务。断网时这层无法提供新的卫星瓦片，页面会显示本地影像作为底图。浏览器首次打开本项目时也不需要从网络下载 Cesium，因为它已放在 `assets/cesium` 中。

## 操作方式

- 在地球上拖动，可以转动视角。
- 使用鼠标滚轮，可以缩放地球。
- 点击地图上的事件点或左侧事件，可以查看对应报告。
- 点击左侧事件类别菜单，可以筛选事件。
- 地图旁的按钮可以开关事件、关注区域、国家边界和高清影像。
- 点击返回地球图标，可以回到全球视角。
- 搜索按钮可按城市或报告标题查找示例事件。
- 时间轴可以拖动或播放模拟时间。它只更新演示界面，不会查询历史数据库。

## 文件和目录说明

### 项目自己维护的文件

| 文件 | 用途 |
| --- | --- |
| `index.html` | 页面结构。给每个面板、按钮和地图留出位置，并加载样式、CesiumJS 和 `app.js`。 |
| `styles.css` | 页面外观和响应式布局。响应式规则会根据窗口宽度或高度调整面板尺寸。 |
| `app.js` | 主要交互逻辑、模拟报告数据、Cesium 地球初始化、地图图层和事件绑定。 |
| `server.js` | Node.js 写成的轻量静态文件服务器，默认只监听本机 `127.0.0.1:4173`。 |
| `start-local.bat` | Windows 启动脚本。它先切换到项目目录，再启动 `server.js`。 |
| `package.json` | 项目名称、React/Vite 依赖和 `dev`、`build`、`preview` 命令。 |
| `vite.config.js` | Vite 的开发服务器、预览端口和 React 插件配置。 |
| `src/main.jsx` | React 应用入口，创建 React 根节点。 |
| `src/App.jsx` | 页面根组件，集中管理报告选择、筛选、图层、时间轴和地图联动状态。 |
| `src/components/TopBar.jsx` | 顶部品牌栏、UTC 时钟、搜索和全屏操作。 |
| `src/components/LeftReportPanel.jsx` | 态势摘要、趋势线、事件筛选列表和关注区域。 |
| `src/components/MapView.jsx` | Cesium 地球背景容器以及地图位置、图层开关、图例和状态。 |
| `src/components/RightAnalysisPanel.jsx` | 指标、事件详情、关联网络和综合评估。 |
| `src/components/BottomMetrics.jsx` | 底部态势指标。 |
| `src/components/Timeline.jsx` | 时间回溯滑块、播放按钮和时间范围选择。 |
| `.gitattributes` | Git 的文本文件和换行符设置，不参与网页运行。 |
| `.vscode/` | VS Code 编辑器的可选设置，不参与网页运行。 |

### 地图资源 `assets/world`

| 文件或目录 | 用途 |
| --- | --- |
| `earth_daymap_8k.jpg` | 本地全球基础贴图。全球视角使用它，其他高清影像不可用时也能看到地球。 |
| `blue-marble/500m/` | NASA Blue Marble 500 米影像瓦片，按级别、行、列分目录。缩放时地图只请求视野附近的瓦片。最高级别数据约 175 MB，因此这个目录占用空间较大。 |
| `ne_10m_admin_0_countries.geojson` | 原始 Natural Earth 国家多边形数据。GeoJSON 是一种常见的地图数据格式，可以表示点、线和面。 |
| `ne_10m_admin_0_countries.txt` | 原始数据的文本副本，内容采用 GeoJSON 结构。 |
| `ne_10m_admin_0_countries.js` | 原始数据的 JavaScript 包装版本，可由浏览器脚本加载。 |
| `ne_10m_admin_0_countries_lod_world.js` | 全球视角使用的简化国家边界。 |
| `ne_10m_admin_0_countries_lod_region.js` | 区域视角使用的中等精度国家边界。 |
| `ne_10m_admin_0_countries_lod_detail.js` | 放大视角使用的高精度国家边界。 |
| `offline_globe_assets.js` | 将离线地球贴图、天空盒和 Cesium 部分 JSON 数据打包，供受限的本地文件模式读取。 |

### Cesium 资源 `assets/cesium`

这是项目附带的 CesiumJS 发布文件，不是需要初学者逐个修改的业务代码。

- `Cesium.js` 是浏览器使用的主要 Cesium 程序。
- `Widgets/` 和 `Widgets/widgets.css` 提供 Cesium 控件及其样式资源。
- `Assets/` 保存 Cesium 自己使用的图片、纹理和配置数据。
- `Workers/` 保存 Cesium 用于后台计算的工作脚本。
- `ThirdParty/` 保存 Cesium 随附的第三方依赖资源。
- `LICENSE.md` 是 Cesium 的开源许可文本。

## `app.js` 的主要工作

下面按程序运行时的职责介绍。函数名可以在 `app.js` 中搜索。

1. **示例数据和状态**：`reports` 保存示例报告。React 页面状态位于 `src/App.jsx`，地图过滤与图层状态保存在 `app.js`。
2. **离线兼容**：`loadFileGlobeAssets()` 和 `useOfflineCesiumData()` 在浏览器限制本地文件请求时，协助读取已经打包的地球资源。
3. **创建地图**：`initGlobe()` 创建 Cesium Viewer，加载全球底图、NASA 影像和城市近景图层，设置初始视角并创建地图对象。
4. **相机和影像**：`bindWheelZoom()` 处理滚轮缩放。`updateCloseUpImagery()` 根据相机高度显示或隐藏近景影像。
5. **国家边界**：`scheduleBoundaryLevel()` 等相机移动结束后再切换边界级别。`drainBoundaryLevels()` 排队处理切换，`buildBoundaryLevel()` 把数据变成 Cesium 折线并缓存结果。
6. **地图上的对象**：`addCountryLabels()` 添加国家文字，`addReports()` 添加事件点和范围圈，`addFocusZones()` 添加关注区域。
7. **地图选择同步**：`selectReport()` 更新 Cesium 选中实体并派发 `orbit:select-report` 事件，React 收到后更新列表、详情和地点标题。
8. **图层状态同步**：`window.ORBIT_MAP_API` 暴露地图初始化、选择报告、切换图层和时间过滤接口，React 通过这些接口控制 Cesium。

## React + Vite 迁移进度

第一阶段已完成：Vite 管理开发服务器和构建，React 已挂载，Cesium 与离线地图资源由项目本地提供。

第二阶段已完成：顶部栏、左侧报告区、地图控制区、右侧详情区、底部指标和时间轴现在由 React 组件渲染。React 管理筛选、报告选择、图层开关和时间轴状态。`app.js` 只保留 Cesium 地球、地图标记、边界与影像图层，并通过 `window.ORBIT_MAP_API` 和浏览器自定义事件与 React 通信。

完整分阶段目标记录在 [`PROJECT_ROADMAP.md`](./PROJECT_ROADMAP.md)。

## 想改内容时从哪里开始

- 改报告标题、地点、描述或坐标：编辑 `app.js` 顶部的 `reports` 数组。坐标顺序是 `[经度, 纬度]`，例如 `[31.4, 35.2]`。
- 改初始地球视角：查找 `globalView`，其中 `height` 是相机离地高度。
- 改图层开关或显隐：查看 `layerState`、`updateCloseUpImagery()` 和 `setLayers()`。
- 改面板文案或增加静态页面元素：编辑 `index.html`。
- 改面板颜色、间距和大小：在 `styles.css` 搜索对应的类名，例如 `.topbar`、`.dashboard` 或 `.report-row`。
- 改服务器端口：设置环境变量 `ORBIT_PORT`，例如在 PowerShell 执行 `$env:ORBIT_PORT=4174; node server.js`。

## 常见问题

**页面打不开**

确认 Node.js 已安装、启动窗口没有报错，并且浏览器访问的是 `http://127.0.0.1:4173`。若端口已被其他程序使用，可设置 `ORBIT_PORT` 后换一个端口运行。

**地球或地图资源显示空白**

确认 `assets/cesium` 和 `assets/world` 目录没有被移动或删减，然后通过本地服务器重新打开页面。直接用文件管理器打开 HTML 可能会触发浏览器本地文件访问限制。

**断网后近景不够清晰**

断网时没有 Esri 在线近景瓦片。本地 Blue Marble 瓦片最高为 500 米采样，放大到城市级别后不会像在线卫星底图那样清楚。

**事件数据会自动更新吗**

不会。当前报告和面板指标保存在前端代码中，时间轴也是界面演示，没有连接数据库或实时数据服务。

## 数据与使用边界

地图素材来自项目随附的 Natural Earth 与 NASA Blue Marble 数据。近景影像由 Esri 在线地图服务提供。使用或公开分发项目前，请分别查看这些数据和服务提供方的当前许可、署名和使用要求。Cesium 的许可文本位于 `assets/cesium/LICENSE.md`。
