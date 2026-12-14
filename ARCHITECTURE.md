# ORBIT 前端架构

```mermaid
flowchart TB
  Browser[浏览器]
  Vite[Vite 开发服务器与生产构建]
  React[React 应用]
  App[App 状态与视图切换]
  UI[页面组件<br/>顶部栏 / 事件索引 / 地图控制 / 时间轴 / 档案 / 情报]
  Intel[情报卷宗<br/>src/data/intel]
  Workbench[情报工作台<br/>判断 / 来源 / 设施 / 情景 / 决策]
  Mode[情报模式<br/>跨卷宗统计 / 六类论文图表]
  OrbitData[orbit-data 构建脚本<br/>scripts/orbit-data.js]
  Dataset[原始数据集<br/>data/dataset]
  Reports[精选事件<br/>src/data/reports.js]
  Index[虚拟模块<br/>virtual:orbit-index]
  Assets[按需资源<br/>orbit-data/*.json]
  Bridge[window.ORBIT_MAP_API<br/>地图命令与自定义事件]
  Cesium[Cesium 地球与地图图层<br/>app.js]
  Atlas[历史地图样式<br/>atlas-style.js]
  Local[本地资源<br/>Cesium / 8K 贴图 / Blue Marble 0–5 级 / CShapes 2.0]
  Online[在线近景影像<br/>Esri World Imagery]

  Browser --> Vite
  Vite --> React
  React --> App
  App --> UI
  App --> Workbench
  App --> Mode
  Intel --> Workbench
  Intel --> Mode
  Dataset --> OrbitData
  Reports --> OrbitData
  OrbitData --> Index
  OrbitData --> Assets
  Index --> App
  Assets --> App
  App --> Bridge
  Bridge --> Cesium
  Atlas --> Cesium
  Cesium --> Local
  Cesium -. 网络可用时 .-> Online
```

## 数据流

1. `scripts/orbit-data.js` 在开发和构建时读取 `data/dataset/`、`assets/world/historical/strategic-sites.json` 与 `src/data/reports.js`，合并战役、行动、情报、战线、部队轨迹和战略设施，生成统一事件索引。
2. 事件索引通过虚拟模块 `virtual:orbit-index` 注入 `src/data/orbit.js`；战线、部队轨迹、战略设施和情报作为 `orbit-data/*.json` 按需加载。
3. 战役史料同时合并三类来源：战役条目的 `sourceRefs`、条目内嵌的引用文本与外部链接，以及 `sources.json` 中通过 `battles` 数组反向引用该战役的记录。中文战线名通过稳定 ID 别名解析，无法解析的名称在构建时输出警告。构建期同时生成 `coverage.json`，为每条事件记录阶段、史料、指挥官、装备和情报关联的完整度分数，档案读取同一分数。
4. `src/App.jsx` 管理筛选、选中事件、时间截面、图层、播放状态和故事模式。地图只保留一张完整战略地图，所有图层自由叠加，`f` 参数切换政治 / 地形着色。选中的事件不受筛选类型限制，故事模式和国家档案可以跨类别跳转。档案、分析视图、情报模式与情报工作台使用 `React.lazy`，ECharts 只注册实际使用的柱状图、折线图、关系图、热力图、桑基图、饼图、散点图、弦图和平行坐标图，并用 `LabelLayout` 隐藏重叠标签。情报模式由 `IntelMode.jsx` 读取 `src/data/intel/dashboard.js` 的纯函数派生结果：案件结果表把每份卷宗的战前概率与策展结局配对，据此计算校准点、可靠性分箱和 Brier / 技能分数；预警报告按事件日归零得到 Kaplan–Meier 生存曲线和事件对齐矩阵；Admiralty 单元按可靠性字母 × 可信度数字聚合；决策与情景分别投影到收益 / 风险 / 支撑度与概率 / 影响 / 证据强度三轴。案件轨道切换时只传入筛选后的卷宗子集，所有指标与六张图同步重算。分享链接把月份、事件和着色模式写入 URL；工作台再把筛选、章节和图表模式写入 `wsrc`、`wword`、`wstance`、`wverify`、`wlate`、`wsec`、`wgraph`、`wm`，打开链接即可恢复同一视图。TanStack Query 缓存按需 JSON，MiniSearch 为中英文事件标题、地点和战区建立本地索引，Zustand 只保存网络图/流向图这类轻量界面偏好。
5. `app.js` 管理 Cesium 生命周期、相机、影像、地图实体和历史国界；历史短国名放在 `src/data/historicalNames.js`，阵营时段放在 `assets/world/historical/factions.js`，国界配对与插值放在 `src/map/borderGeometry.js`，控制范围选择和播放节奏分别放在 `src/map/controlZones.js` 与 `src/map/playbackTiming.js`。时间轴选择月份后，按 CShapes 2.0 的月度快照重建陆地国界、政区着色、占领斜线和历史国名；填色分中性沙灰与阵营着色两种语义，纹理缓存保留最近 4 个截面（每张 3072×1536 约 19 MB）；画布直接作为单张影像交给 Cesium，省去 PNG 编码与异步解码。陆地国界使用矢量折线：不变线段保留为静态几何，变化线段按质心、端点和长度配对后重采样到 64 点，逐帧插值；消失或新增的线段淡出/淡入。每条国界在 `PolylineCollection` 中只绘制一条 1.5 px 象牙色细线，纹理层不再烘焙国界，避免同一根线在纹理和屏幕上各画一次、近景出现双重黑边。另有独立的“行政区划”参照层：首次开启时按需读取 `assets/world/historical/admin1-lines.json`，把约 4,400 条淡墨色虚线一次性放进另一个 `PolylineCollection`；相机高于 5,600 公里时整层隐藏，图层关闭时同步隐藏，避免全球视角被密集的省界填满。手动拖动时相邻月份以 320 毫秒交叉淡化，播放时按播放速度把淡化拉长到接近整月间隔，并在空闲时间预生成下月纹理，使疆域变化连续过渡。
6. 战线回放由 `setReplay()` 绘制，重采样、平移、位移和播放节奏计算位于 `src/map/frontlineGeometry.js`、`src/map/controlZones.js` 和 `src/map/playbackTiming.js`，React 侧对连续拖动做 90 毫秒合并、播放时立即下发。React 通过 `window.ORBIT_MAP_API` 下发命令，Cesium 通过 `orbit:select-report`、`orbit:select-country`、`orbit:map-status` 和 `orbit:inspect-layer` 事件回报状态。侧栏宽度由 `src/App.jsx` 写入 `.dashboard` 上的 `--orbit-left-width` / `--orbit-right-width`：拖动中只改变 CSS 变量并按帧调用 `ORBIT_MAP_API.resize()`，松手后才写入 `localStorage`，避免整棵 React 树随指针高频重渲染。国名标签的视口与遮挡矩形由 `ResizeObserver`、`MutationObserver` 和窗口 `resize` 失效后缓存，`postRender` 只做矢量的屏幕投影与碰撞检测，不再逐帧读取 DOM。
7. 点击陆地空白处时，`describeCountry()` 用经纬度反查当前月份的 CShapes 要素，返回国家、占领状态、阵营、领土变更和关联事件；React 在右侧打开 `CountryDossier`。国家档案把 `src/data/countries.js` 的政权时段与 CShapes 几何合并为“概览”栏，再从 `src/data/countryStats.js` 读取同一国家的“国策 / 经济 / 军事”三栏：国策按 `from`–`to` 时间窗由 `focusState()` 判定已完成、进行中或未解锁；经济并列 1939 与 1944 年的 GDP、钢、煤、石油等指标；军事给出动员峰值、师级单位、装备累计产量与学说。CShapes 的 `Rumania`、`German Federal Republic` 等历史写法通过 `statAliases` 映射到同一份档案。
8. `scripts/build-control-zones.mjs` 用 Turf.js 把人工战线节点缓冲 75 公里，并与当年 CShapes 陆地并集相交，输出 `control_zones.json`；地图按“每条战线最近一个人工节点”显示陆地控制范围面。
9. `src/data/story.js` 提供十站导览，`StoryPanel` 负责上一步、下一步和进度；地图导出通过 `ORBIT_MAP_API.exportPNG()` 读取 Cesium 画布并叠加标题水印。
10. `src/data/intel/` 保存 33 份情报卷宗，按西线、东线、地中海—大西洋、太平洋、中国—缅甸分文件组织，每份包含事件映射、知识截止时间、判断（BLUF、概率、Admiralty 评级、分歧）、迹象、来源、报告、设施、缺口、情景、信念曲线、决策、覆盖矩阵和复盘。`aggregate.js` 从同一份报告派生截止过滤、延迟报告、词频、主题×来源矩阵、来源网络和 Sankey 流向；`schemas/intel.js` 在测试与数据新增时校验 ID 唯一性、来源引用、坐标、时间和情景概率合计。`IntelWorkbench` 负责交互与呈现：URL 保存筛选和章节，React Flow + Dagre 画网络，visx 画词云，ECharts 画热力图和流向图，Leaflet 画设施小地图。打开卷宗时 `App` 调用 `ORBIT_MAP_API.showIntelCase()` 叠加设施与来源站，关闭时调用 `clearIntelCase()` 清理。

## 钢铁雄心式视觉层

- `styles-command.css` 在 `styles.css` 之后加载，定义黄铜与羊皮纸配色、衬线标题、等宽数字、面板细框、旧地图纹理和入场动效；只覆盖外观与局部布局，地图、图表和业务状态仍由原有模块负责。
- `BootSequence` 是纯展示遮罩，`pointer-events: none`，地图初始化期间不会拦截操作；`mapReady` 后淡出。开机页由泛黄旧地图、暗角、黄铜双线框、1937–1945 徽记、衬线 ORBIT 标题、档案进度条和底部引文组成。`CommandBrief` 在未选择档案时填充右栏，直接复用 `monthSummary` 和当前筛选后的事件，不额外请求数据。
- 顶栏状态条读取当前月份、激活图层数和 UTC 时钟；左侧档案行显示编号、类型码和英文副题，右侧简报显示八个月事件信号、重点事件和对比 / 故事入口。
- 地图 HUD 把焦点、政治 / 地形着色、图层轨道、图例、比例尺和状态条分区排布；`MapView` 仍输出 `#locationName`、`#locationCoords`、`#resetCamera`、`#mapScaleBar`、`#mapScaleLabel`、`#mapStatus` 和 `data-layer` 等稳定选择器。
- 地图快捷键：`H` 收起全部 HUD；`L` / `A` / `S` / `E` / `B` / `T` 分别开关部队标签、行动箭头、战略设施、事件标记、历史国界和部队轨迹。只拦截文本输入框，Ant Design 分段选择器残留的 radio 焦点不会让快捷键失效。图例色块使用固定 `flex: 0 0 auto`，换行拥挤时不会被压成 0 宽。
- 地球影像保持明亮清晰：底图亮度 0.93、对比 1.16、饱和度 0.66，高清瓦片亮度 0.93、对比 1.18、饱和度 0.68，海面底色为 `#173047`；场景关闭 `fog`、`skyAtmosphere` 和月亮，移除 `.map-fog`、`.map-grade` 与所有 `backdrop-filter`，边缘只保留轻暗角。国界用 `#f0e3c7`、1.5 px 的单层象牙色细线，不再加深色衬线；陆地填色叠一层只在陆地生效的细颗粒纸纹，国家标签改为水平无衬线字体、奶油白填充和柔和投影，去掉黑描边后既能在色块与地形上读出，也不会在缩小时糊成黑边。
- 时间轴保留 `#timeSlider`、`aria-valuetext` 和 `.orbit-timeline-date strong` 的 `YYYY-MM` 文本，新增年份刻度、轨道 playhead、大号当前帧和左右导航翼；播放按钮仍是 `.orbit-timeline-controls` 内第一个按钮。
- `setupSceneGrade()` 只保留 FXAA 与软件渲染检测，不再创建泛光、全屏调色或大气边缘；`#cesiumContainer canvas` 用一条 CSS `brightness / saturate` 做统一提亮，面板文字不受影响。
- 行动箭头的移动光点由 `startStrategicPulses()` 驱动，沿 `from → to` 路径按 smoothstep 推进；本月控制变更城市使用扩散环。循环约 12 fps，页面隐藏、图层关闭或相机高于 14,000 公里时停止请求渲染；关闭战略层或切换月份时清理实体与帧循环。

## 历史边界与战线

- 国界只绘制国家之间的陆地边界，不绘制海岸线或岛屿外缘。
- 国界、政区着色和国名随所选月份变化；`atlasYearLabels` 处理维希法国、盟占德国、被占波兰和被吞并奥地利等状态。
- `atlasOccupations` 用国家级的 `[开始, 结束, 占领方]` 区段绘制占领斜线，覆盖丹麦、挪威、低地国家、波兰、波罗的海国家、阿尔巴尼亚、希腊、南斯拉夫、匈牙利、突尼斯、罗马尼亚和保加利亚；斜线颜色取占领方阵营色。
- `factions.js` 用 `[开始, 结束, 阵营]` 时段维护政府阵营。“政治地图”按阵营着色，“地形地图”使用中性沙灰；国家填色只表示政府立场，占领关系由斜线单独表达。阵营填色使用约 66% 透明度，并在每个国家自身的南北包围盒内做轻微亮→暗渐变，既保留阵营色相，也不压住卫星地形；阵营色采用砖红、钢蓝、酒红与羊皮纸四种低饱和色，占领斜线同步降到更细、更疏、更透明。
- 事件索引与时间轴从 1937 年 1 月开始，与 CShapes 2.0 快照的起点一致；1931–1936 年的战前事件在构建期被过滤，不生成档案文件。已选月份缺少快照时，地图才显示中性灰蒙版和“该月暂无边界资料”，事件与战线仍按现有资料显示。
- CShapes 未收录的兼并由 `territorial-changes.js` 补充：德奥合并、德国兼并波希米亚和摩拉维亚、意大利吞并阿尔巴尼亚。兼并区先擦除原属国底色，再按兼并方颜色重绘；与兼并方相邻的旧国界按边界距离测试过滤，矢量国界与纹理共用 `filterLandBordersForChanges()` 的过滤结果。
- 矢量国界在相邻月份之间做差分：完全相同的折线直接复用，移动的折线配对后逐帧插值，消失的旧国界淡出；跨日期变更线的折线只做淡入淡出，不做几何插值。播放中断时从当前画面位置继续。过渡进度以真实时间驱动，单帧最多前进 1/6：高刷新率屏幕上不会几十毫秒闪完，极慢设备上也能看到多个中间位置。动画期间静态底衬只保留未变化的线段，避免旧图元在插值线下面留下重影；动画结束换用完整图元时，旧图元和过渡实体都会保留到新图元就绪之后再移除，避免最后一帧回跳。
- 静态国界使用一个 `PolylineCollection` 批量绘制，并抬高到椭球面上方 120 米（`BORDER_HEIGHT`）。地图地形恒为椭球，不需要 `GroundPolylinePrimitive` 的地面分类通道；换月时不再重复编译大型地面图元，国界仍按月采用对应的 CShapes 边界。相邻月份几何完全一致时直接复用现有图元。
- “行政区划”参照层单独读取 `assets/world/historical/admin1-lines.json`：数据来自 Natural Earth 1:10m Admin-1 boundary lines（公有领域），构建脚本先按端点合并短线段，再用 Douglas–Peucker 抽稀到约 4,400 条折线、9.7 万个点。运行时用淡墨色 `PolylineDash` 材质画在 100 米高度，相机高于 5,600 公里时整层隐藏。它表示现代一级行政区，不随历史年份变化，图例、图层提示和地图署名都明确标注为“现代参照、非历史边界”。
- 阵营切换在月末比较 `factions.js` 的当月与上月值；变化国家的首都位置显示双色圆点和“旧阵营 → 新阵营”标签，只在阵营着色模式显示。
- 战线与控制带来自项目整理的 `frontlines.json`，按月份显示当前节点、历史轨迹和相邻节点间的位移示意。它不是精确占领范围，详情面板会标注数据来源与估算方式。
- `control_zones.json` 是战线缓冲与 CShapes 陆地相交后的控制范围面，只作为趋势浏览，不代表精确占领线；启用时每条战线只显示当前月份之前最近的一层。
- 部队轨迹存放在 `tracks.json`，路径节点按日期排序后在累计里程轴上插值。`setReplay()` 复用每支部队的动画状态：首次出现直接落在当月位置，前进或回拖时间轴时从当前画面位置继续，箭头头部用 smoothstep 过渡到新的里程。箭头只覆盖头部后方一段代表性行程，起点随推进前移；全程虚线保留路线上下文，箭头内部的两颗光点以 20 fps 循环流动，暂停时也能看出行军方向。点击轨迹、箭头、名称或光点都会打开同一份部队档案，显示编制、兵力（节点间按月线性插值）、坦克、火炮、飞机和同阵营关联战役的伤亡。`tracks.json` 中的编制覆盖集团军群、方面军、集团军、军、师、舰队和航空队，空军单位与其他编制共用同一套日期插值和箭头逻辑。
- 战略设施存放在 `assets/world/historical/strategic-sites.json`，构建时原样输出为 `strategic.json`。实体只在数据首次到达时由 `buildStrategicScene()` 创建一次；之后每月由 `applyStrategicMonth()` 更新显隐、颜色与详情：城市和港口按 `control` 时间线取当月控制方，机场、工厂按 `period` 出现和消失，行动箭头只在 `start`–`end` 月份内显示。播放时铁路、城市点和标签不会反复删除重建。机场、工厂和港口不再使用圆点，而是由 `strategicFacilityIcon()` 生成“深色圆底 + 阵营色外环 + 飞机/厂房/锚字形”的内联 SVG billboard；缓存键为“类型 + 阵营色”，港口换旗时只替换 `billboard.image`。图标在 2.8–3.2 百万米距离内可见，名称只在拉近后出现；铁路使用示意折线和低亮度虚线，避免与真实铁路网混淆。所有设施共用现有 Cesium 拾取通道，点击后打开图层详情卡并列出公开来源。
- 单位名称标签按编制分层（集团军群/方面军 → 集团军 → 军 → 师），每 300 毫秒把标签投影到屏幕并做垂直错层避让；兵力行只在较近视角显示，避免焦点战区出现一叠读不清的标签。
- 精选事件通过 `aliases` 关联到战役记录，兵力与伤亡由战役记录的双方数据继承；明显缺失或量纲错误的条目在构建时用 `battleStatOverrides` 补齐，并把可信度标为“整理估算”。海战用 `strengthUnit: '艘'`、装甲战用 `'辆'`，档案页据此显示单位；没有国家阵营字段的旧条目按 `rawSide`（如“Reich allemand”“СССР”）回退匹配，同一战斗的重复行通过 `battleStatCopies` 继承已核对的区间。只有公开战史能相互印证的规模才写入覆盖表，其余条目保留“资料缺失”。
- 播放时疆域交叉淡化、战线插值和下月纹理预生成共同工作，减少逐月重绘造成的闪断；事件点仍按月份显隐。
- 背面剔除：所有关闭深度测试的点、标签、部队名称和行进光点都注册到 `horizonTracked`。相机移动后由 `EllipsoidalOccluder` 统一隐藏地球另一侧的实体，回放实体、情报实体和阵营标记删除时同步清理裁剪表，因此不会透过球体看到背面的点。
- 国名标签的屏幕避让按相机位移和 400 毫秒窗口节流，相机静止的播放月份不再每帧重算几十个投影与碰撞盒。

## 渲染性能与导出

- 地球使用椭球地形，战线、控制带和部队轨迹直接画在地表上方 70–110 米（`SURFACE_LINE_HEIGHT` / `SURFACE_POLYGON_HEIGHT`），不再走 Cesium 的地面折线分类（`GroundPolylinePrimitive` / `ClassificationType.TERRAIN`）。密集的战线与控制带因此不需要 GPU 地形分类，也不再每帧重新三角化。
- 控制带多边形在首次创建后保持常量 `PolygonHierarchy`，只有战线动画推进时才重新计算，且更新节流到约 10 Hz（`frontlineBandSlots`）。部队轨迹的尾迹、箭头和光晕同样使用常量数组，动画中约 20 Hz 更新（`trackLineSlots`），静止时完全不重建几何。
- 流动光点循环固定 20 fps；`document.hidden` 时跳过 `requestRender()`，后台标签页不再持续占用 GPU。`requestRenderMode` 与 `maximumRenderTimeChange: Infinity` 保证只有相机、动画或显式请求才触发绘制。
- 事件聚合不再绘制蓝色圆点：`point.show = false`，只保留低对比度数字徽标（`label.showBackground`），避免缩小时出现突兀的大圆点，也减少了 billboard 的叠加绘制。
- 场景移除了全屏泛光、调色后处理和 `scene.fog`，只保留 FXAA；`msaaSamples` 从 4 降到 2，`tileCacheSize` 设为 800，历史边界纹理缓存限制为 4 张。相机高于 14,000 公里、页面隐藏或播放暂停时不再请求装饰性动画帧。
- 背面剔除的时间检查从每帧执行改为 120 ms 一次；标记聚合关闭，避免每帧重算聚合簇；`resolutionScale` 按 `devicePixelRatio` 限制到 1，播放时再降一档（软件渲染 0.62、重负载 0.76、其他 0.9），暂停后恢复；战略设施的脉冲动画在播放期间暂停。
- PNG 导出不再长期开启 `preserveDrawingBuffer`（它会让每个 WebGL 帧多一次 framebuffer 拷贝）。`exportPNG()` 只记录待导出请求并调用 `requestRender()`，在 `scene.postRender`（`flushPendingExport`）中回读画布、叠加标题水印并下载。

## 情报卷宗

- 数据文件位于 `src/data/intel/cases/`，覆盖威悉演习、不列颠雷达、巴巴罗萨、珍珠港、中途岛、斯大林格勒的“露西”网络、山本五十六、坚韧行动、突出部战役，以及法国战役、敦刻尔克、莫斯科、列宁格勒、库尔斯克、巴格拉季昂、塔兰托、俾斯麦、阿拉曼、西西里、安齐奥、新加坡、珊瑚海、瓜达尔卡纳尔、莱特湾、硫磺岛、冲绳、武汉和英帕尔—科希马等战役。`index.js` 建立事件 ID 到卷宗的索引；一个事件可以映射到同一卷宗。
- 每个卷宗明确区分三类信息：已经收到的报告（`reports`）、分析员基于报告作出的判断（`assessment`、`belief`、`scenarios`）和给指挥链的建议（`decisions`）。报告带发生时间与收到时间，时延由 `formatLag()` 计算；`cutoff` 之后收到的报告只出现在战后复盘。
- Admiralty 评级沿用来源可靠性 A–F 与信息可信度 1–6。来源带地理位置、状态和最后接触时间；报告带立场（支持/矛盾/中性）和关键词，词频、主题×来源矩阵、网络图与 Sankey 图都从这同一份数据派生，避免图表之间口径不一致。报告筛选可以叠加来源、立场、印证状态、截止后到达和关键词，关键词高亮复用 `topics.js` 的同义变体。
- 词云按“主题概念”统计：`topics.js` 把同义写法（如装甲师、坦克、履带）归入同一词条，`aggregate.js` 在去掉空白后的报告正文里计算文档频次。只有至少出现在两份报告中的词才进入词云，点击词语会按同一组变体筛选正文，不再依赖每份报告各自唯一的关键词标签。布局交给 visx / d3-cloud，颜色由语气元数据决定。
- 工作台图表分工：React Flow + Dagre 展示来源→报告→综合研判→决策建议，固定分层布局、矛盾边为红色虚线，节点点击可筛选报告或跳到决策；Sankey 图聚合来源类型→综合研判→决策；ECharts 折线图展示先验/后验概率随报告修正；散点气泡矩阵用概率×影响定位情景，气泡大小表示证据支撑度；ECharts 热力图用“主题×来源”显示谁在反复说什么；覆盖矩阵用 CSS 网格表达 SIGINT/HUMINT/IMINT/OSINT 的空缺；Leaflet 小地图用离线地形图汇总设施与来源站。
- 长卷宗顶部固定章节导航、阅读进度和模式切换；`IntersectionObserver` 以抽屉滚动容器为 root 高亮当前章节，章节按钮用 `scrollIntoView` 平滑跳转。筛选和章节写入 URL，`App` 更新 `m/e/f` 时保留这些工作台参数。
- 设施与来源站通过 `showIntelCase()` 作为临时点实体叠加到地球上，高度分别为 1200 米和 1400 米，并设置 `disableDepthTestDistance` 保证不被地形遮挡；关闭抽屉时统一清理，避免长期占用渲染资源。
- 卷宗页脚和 README 都标注“情景重建”：时间、地点、部队番号和公开史实为骨架，特工代号、报告原文与部分判断为合理虚构。

## 加载和错误状态

- `AppErrorBoundary` 捕获 React 组件错误，提供重新加载操作。
- 地图状态显示于 HUD。Cesium 脚本缺失、地图初始化失败或加载超时会出现重试提示。
- 图表首次绘制完成前显示加载指示，渲染失败显示错误信息，筛选结果为空时显示空状态。
- 城市近景影像依赖网络。离线时仍可使用本地 8K 地球贴图、Blue Marble 0–5 级瓦片、历史边界、战线和事件数据。

## 当前视图

- **历史视图**：Cesium 地球、逐月历史疆域、占领状态、战线回放、陆地控制范围、部队轨迹、城市与战略设施、事件点、国家档案、事件档案和时间轴。地图是一张可自由叠加图层的战略地图，政治 / 地形两种着色；国家档案含概览、国策、经济、军事四栏。时间轴支持 0.5×–4× 播放、跳转下一事件、本月战线位移与八个月 sparkline，并可用双月对比查看事件分类、领土变更和战线平均位移。顶部栏提供十站故事模式、分享链接和 PNG 地图导出。
- **分析视图**：情报研判记录筛选、情报与战役关系网络、各战区已发生战役统计、战争维度（后勤、海战、政治与后方、平民代价）、情报流向桑基图、可信度构成和置信度/核实状态校准图。
- **情报模式**：把 33 份卷宗当作整体样本，提供案件轨道、六个汇总指标与“统计仪表 / 3D 流向”切换，以及可靠性、预警时效、事件对齐、Admiralty、决策 / 情景和来源结构图表。新增单卷宗作战态势研判区，展示情景概率、判断更新、按日期对齐的高层编制力量、可关联的下级部队、历史进攻轴线、邻近防线、铁路与情报来源确认的补给节点，以及各方决策选项。兵力按避免层级重复的集团军群 / 方面军快照汇总，并用分项柱状图比较；武器型号使用国家累计产量横条图，注明不代表本场实装数；决策收益、风险和情报支撑以并列柱状图显示。战区空间图同时绘制进攻箭头、防线、补给铁路和设施。3D 流向视图调用 `ORBIT_MAP_API.showIntelFlows()`，从情报来源沿测地线绘制上升并回落的立体弧线，弧线峰值约为地表上方 10 公里，光点和弧顶标记表示情报轨迹；地图视野占据整页背景，来源清单默认收起。战场侧以脉冲环、垂直光柱和汇聚点标出目标，相机按来源和目标范围取景。进入流向视图时临时收起战线回放、事件、部队与战略设施，退出时恢复原图层。
- **情报工作台**：从选中事件的“情报卷宗”入口打开右侧抽屉。顶部固定章节导航、阅读进度与“战时视角 / 战后复盘”切换；战时视角显示知识截止前的判断、迹象、报告、来源网络、词云、主题×来源热力图、设施小地图、缺口、情景矩阵、决策建议和覆盖矩阵；战后复盘额外显示 hindsight 与截止后收到的报告。报告筛选和关键词高亮可叠加，筛选、章节、图表模式同步到 URL。地图同步叠加设施和来源站，可逐项定位。

当前事件数据是精选资料与整理数据集的合并结果，不构成完整战史记录。CShapes 2.0 提供历史国家疆域参考，不表示战线或实时控制范围。事件节点保留参考机构和日期，地图坐标表达大致地点。
