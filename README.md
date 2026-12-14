# ORBIT 全球态势情报系统

ORBIT 是一个用于课程展示的二战历史地图。它将 1937–1945 年的逐年疆域、44 个精选事件和历史国家名称放在可缩放的三维地球上，并提供独立的数据分析视图。项目使用 React + Vite、Ant Design、ECharts 和 CesiumJS。事件条目提供背景、经过、影响和资料链接。

> 当前数据是精选事件索引，不是完整战史数据库。坐标表示事件地点或相关战区的大致位置，不能表示完整战线或控制范围。

## 先看懂它怎么运行

可以把网页想成三层：

1. `index.html` 负责摆放页面内容，例如标题栏、事件列表和地图容器。
2. `styles.css` 负责决定这些内容的颜色、大小、位置和屏幕适配方式。
3. `app.js` 负责让页面动起来，例如创建地球、填充事件、处理点击和缩放。

CesiumJS 是负责三维地球和地理图形的现成工具。Vite 负责开发服务器、热更新和生产构建。请用 `npm run dev` 或 `start-local.bat` 启动，避免把 React 源码当成静态 HTML 打开。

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

请优先使用本地地址打开，而不是直接双击 `index.html`。浏览器对 `file://` 下的脚本、图片和其他资源有额外限制，可能造成地图无法正常加载。

## 可以离线使用吗

项目自带 CesiumJS、8K 全球地球贴图、NASA Blue Marble 离线瓦片和本地国家边界，因此基础地球、离线影像、事件点和国界不需要联网。使用离线瓦片时仍通过 `start-local.bat` 启动。

城市近景的 Esri World Imagery 来自网络服务。断网时这层无法提供新的卫星瓦片，页面会显示本地影像作为底图。浏览器首次打开本项目时也不需要从网络下载 Cesium，因为它已放在 `assets/cesium` 中。

## 操作方式

- 在地球上拖动，可以转动视角。
- 使用鼠标滚轮，可以缩放地球。
- 点击地图上的历史节点或左侧事件，可以查看对应史料摘要。
- 点击左侧类别菜单，可以筛选军事行动、政治节点和平民影响事件。
- 拖动底部时间轴可按当前事件数据逐月回放；历史国界快照目前覆盖 1937–1945 年。
- 地图旁的按钮可以开关历史事件、战区示意范围、国家边界和高清影像。
- 点击返回地球图标，可以回到全球视角。
- 搜索按钮可按地点或历史事件标题查找节点。
- 顶部切换到“图表分析”可查看环形层级分类、战区年代热力、多层参战方关系网络和多轨历史时间轴；切换到“情报链路”可查看研判记录与关联情报。
- 顶部太阳/月亮按钮可在写实白昼与史书黑夜主题间切换，主题会在本地记住。
- 顶部首页按钮可返回沉浸式封面，再从封面进入全球态势、图表分析、历史起点或当前截面。

## 文件和目录说明

### 项目自己维护的文件

| 文件 | 用途 |
| --- | --- |
| `index.html` | 页面结构。给每个面板、按钮和地图留出位置，并加载样式、CesiumJS 和 `app.js`。 |
| `styles.css` | 页面外观和响应式布局。响应式规则会根据窗口宽度或高度调整面板尺寸。 |
| `app.js` | Cesium 地球初始化、历史事件地图标记、图层和地图事件绑定。 |
| `start-local.bat` | Windows 启动脚本。它先切换到项目目录，再通过 Vite 启动页面。 |
| `package.json` | 项目名称、React/Vite/Ant Design 依赖和 `dev`、`build`、`preview` 命令。 |
| `vite.config.js` | Vite 的开发服务器、预览端口和 React 插件配置。 |
| `src/main.jsx` | React 应用入口，创建 React 根节点并配置 Ant Design 基础 token。 |
| `src/App.jsx` | 页面根组件，集中管理封面、昼夜主题、视图切换、筛选、图层、时间轴和地图联动状态。 |
| `src/components/CoverScreen.jsx` | 沉浸式封面、双地图构图和四类功能入口。 |
| `src/components/TopBar.jsx` | 顶部品牌栏、三视图导航、历史年份、昼夜切换、搜索和全屏操作。 |
| `src/components/LeftReportPanel.jsx` | 历史节点摘要、年度趋势、事件筛选列表和战区入口。 |
| `src/components/MapView.jsx` | Cesium 地球背景容器以及地图位置、图层开关、图例和状态。 |
| `src/components/RightAnalysisPanel.jsx` | 历史事件详情、战区索引和资料口径。 |
| `src/components/BottomMetrics.jsx` | 当前历史节点统计。 |
| `src/components/Timeline.jsx` | 按真实事件日期排列的回放滑块和播放按钮。 |
| `src/components/AnalysisDashboard.jsx` | 分析页、统计摘要、筛选条件和 ECharts 视图。 |
| `src/components/EChart.jsx` | 图表初始化、更新、尺寸变化、点击和加载/错误状态。 |
| `src/components/AppErrorBoundary.jsx` | React 界面错误捕获和恢复入口。 |
| `src/analytics/reportAnalytics.js` | 按年份、类别和战区计算图表数据。 |
| `src/data/reports.js` | 二战关键节点、日期、坐标、战区和参考资料。 |
| `assets/world/historical/cshapes_wwii.js` | 从 CShapes 2.0 整理的离线历史边界数据，包含九个年末快照。 |
| `scripts/build_historical_boundaries.py` | 使用 Python 标准库将 CShapes 2.0 压缩包整理为项目使用的离线边界文件。 |
| `tests/reportAnalytics.test.js` | Node 内置测试，检查历史年份筛选和图表统计口径。 |
| `REDESIGN_PLAN.md` | 视觉升级的分期任务、验收状态、变更记录和后续可调整项。 |
| `ARCHITECTURE.md` | 项目模块关系和数据流架构图。 |
| `.gitattributes` | Git 的文本文件和换行符设置，不参与网页运行。 |
| `.vscode/` | VS Code 编辑器的可选设置，不参与网页运行。 |

### 地图资源 `assets/world`

| 文件或目录 | 用途 |
| --- | --- |
| `atlas-relief.jpg` | 历史地图的离线底图，将本地卫星影像与 Mapzen Terrain Tiles 的 Terrarium 高程瓦片合成为地形阴影。高程数据来源及署名见 [Terrain Tiles](https://registry.opendata.aws/terrain-tiles/)。 |
| `earth_daymap_8k.jpg` | 地形底图加载失败时使用的本地全球贴图。 |
| `blue-marble/500m/` | NASA Blue Marble 500 米影像瓦片，按级别、行、列分目录。缩放时地图只请求视野附近的瓦片。最高级别数据约 175 MB，因此这个目录占用空间较大。 |
| `ne_10m_admin_0_countries.geojson` | 原始 Natural Earth 国家多边形数据。GeoJSON 是一种常见的地图数据格式，可以表示点、线和面。 |
| `ne_10m_admin_0_countries.txt` | 原始数据的文本副本，内容采用 GeoJSON 结构。 |
| `ne_10m_admin_0_countries.js` | 原始数据的 JavaScript 包装版本，可由浏览器脚本加载。 |
| `ne_10m_admin_0_countries_lod_world.js` | 全球视角使用的简化国家边界。 |
| `ne_10m_admin_0_countries_lod_region.js` | 区域视角使用的中等精度国家边界。 |
| `ne_10m_admin_0_countries_lod_detail.js` | 放大视角使用的高精度国家边界。 |
| `historical/cshapes_wwii.js` | 当前历史地图使用的 CShapes 2.0 年份边界和国家名称数据。 |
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

下面按程序运行时的职责介绍。Cesium 函数可以在 `app.js` 中搜索，报告记录位于 `src/data/reports.js`。

1. **历史数据和状态**：`src/data/reports.js` 保存按日期排序的二战节点、坐标、战区和参考资料。React 页面状态位于 `src/App.jsx`，地图类别和日期过滤由 `app.js` 执行。
2. **离线兼容**：`loadFileGlobeAssets()` 和 `useOfflineCesiumData()` 在浏览器限制本地文件请求时，协助读取已经打包的地球资源。
3. **创建地图**：`initGlobe()` 创建 Cesium Viewer，加载全球底图、NASA 影像和城市近景图层，设置初始视角并创建地图对象。React 将同一份报告数据传给地图适配接口。
4. **相机和影像**：`bindWheelZoom()` 处理滚轮缩放。`updateCloseUpImagery()` 根据相机高度显示或隐藏近景影像。
5. **历史国家边界**：`updateHistoricalBoundaries()` 按所选年份筛选 CShapes 2.0 数据并创建 Cesium 折线。历史国家名称随年份变化，相机缩放会调整标签密度。
6. **地图上的对象**：`addGraticule()` 添加经纬网，`addReports()` 添加事件点和范围圈，`addFocusZones()` 添加可选的战区示意范围。
7. **地图选择同步**：`selectReport()` 更新 Cesium 选中实体并派发 `orbit:select-report` 事件，React 收到后更新列表、详情和地点标题。
8. **图层状态同步**：`window.ORBIT_MAP_API` 暴露地图初始化、选择报告、切换图层和时间过滤接口，React 通过这些接口控制 Cesium。

## React + Vite 迁移进度

第一阶段已完成：Vite 管理开发服务器和构建，React 已挂载，Cesium 与离线地图资源由项目本地提供。

第二阶段已完成：顶部栏、左侧报告区、地图控制区、右侧详情区、底部指标和时间轴现在由 React 组件渲染。React 管理筛选、报告选择、图层开关和时间轴状态。`app.js` 只保留 Cesium 地球、地图标记、边界与影像图层，并通过 `window.ORBIT_MAP_API` 和浏览器自定义事件与 React 通信。

第三阶段已完成：筛选使用 Ant Design Select，报告优先级使用 Tag，完整报告使用 Drawer，顶部搜索使用 Modal，操作按钮和图层提示使用 Ant Design Button 与 Tooltip。主题 token 保留 ORBIT 的深色背景和青色主色。

第四阶段已完成：分析视图提供环形层级分类、战区年代热力、多层主体关系网络和多轨历史时间轴。类型与历史年份筛选共同作用于节点，点击事件或热力格可跳转到对应地图位置。ECharts 仅在切换到分析视图时加载。

第五阶段已完成：报告数据结构统一，增加视图切换、地图和图表加载/错误/空数据状态，补充统计单元测试与架构说明。详情见 [`ARCHITECTURE.md`](./ARCHITECTURE.md)。运行 `npm test` 可验证筛选和图表统计口径。

第六阶段已完成：新增沉浸式封面、白昼/黑夜主题、玻璃化工作台、三视图导航和正式四图表分析入口。战区顺序、历史年份和来源数量改为从当前事件数据动态生成，并完成桌面、宽屏与移动端视觉验收。详细状态记录在 [`REDESIGN_PLAN.md`](./REDESIGN_PLAN.md)。

完整分阶段目标记录在 [`PROJECT_ROADMAP.md`](./PROJECT_ROADMAP.md)。

## 想改内容时从哪里开始

- 改事件标题、地点、描述、坐标或参考资料：编辑 `src/data/reports.js` 中的历史节点。坐标顺序是 `[经度, 纬度]`，例如 `[116.23, 39.84]`。回放顺序由 `timestamp` 决定，年份范围筛选在 `src/analytics/reportAnalytics.js` 中。
- 改初始地球视角：查找 `globalView`，其中 `height` 是相机离地高度。
- 改图层开关或显隐：查看 `layerState`、`updateCloseUpImagery()` 和 `setLayers()`。
- 改面板文案或增加静态页面元素：编辑 `index.html`。
- 改面板颜色、间距和大小：在 `styles.css` 搜索对应的类名，例如 `.topbar`、`.dashboard` 或 `.report-row`。
- 改 Vite 端口：编辑 `vite.config.js` 中 `server.port` 和 `preview.port` 的值，并确保所选端口没有被占用。

## 常见问题

**页面打不开**

确认 Node.js 已安装、启动窗口没有报错，并使用 Vite 启动窗口显示的地址。若 4173 端口已被占用，Vite 会尝试下一个可用端口，并在终端显示实际地址。

**地球或地图资源显示空白**

确认 `assets/cesium` 和 `assets/world` 目录没有被移动或删减，然后通过本地服务器重新打开页面。直接用文件管理器打开 HTML 可能会触发浏览器本地文件访问限制。

**断网后近景不够清晰**

断网时没有 Esri 在线近景瓦片。本地 Blue Marble 瓦片最高为 500 米采样，放大到城市级别后不会像在线卫星底图那样清楚。

**事件数据会自动更新吗**

不会。当前节点是保存在前端代码中的精选历史索引，没有连接历史数据库或外部实时数据服务。

## 数据与使用边界

历史边界来自 Schvitz、Rüegger、Girardin、Cederman、Weidmann 和 Gleditsch 发布的 ETH Zurich CShapes 2.0，并按官方署名要求标注。CShapes 使用 CC BY-NC-SA 4.0 许可，允许非商业使用，改编后的边界文件也须按相同许可分享。现代基础地理数据来自 Natural Earth，影像来自 NASA Blue Marble 和 Esri World Imagery。CShapes 数据与许可说明见 [ETH Zurich 官方页面](https://icr.ethz.ch/data/cshapes/)，Cesium 的许可文本位于 `assets/cesium/LICENSE.md`。
