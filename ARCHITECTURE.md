# ORBIT 前端架构

```mermaid
flowchart TB
  Browser[浏览器]
  Vite[Vite 开发服务器与生产构建]
  React[React 应用]
  App[App 状态与视图切换]
  UI[页面组件<br/>顶部栏 / 事件索引 / 地图控制 / 时间轴 / 档案 / 情报]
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

1. `scripts/orbit-data.js` 在开发和构建时读取 `data/dataset/` 与 `src/data/reports.js`，合并战役、行动、情报、战线和部队轨迹，生成统一事件索引。
2. 事件索引通过虚拟模块 `virtual:orbit-index` 注入 `src/data/orbit.js`；战线、部队轨迹和情报作为 `orbit-data/*.json` 按需加载。
3. 战役史料同时合并三类来源：战役条目的 `sourceRefs`、条目内嵌的引用文本与外部链接，以及 `sources.json` 中通过 `battles` 数组反向引用该战役的记录。中文战线名通过稳定 ID 别名解析，无法解析的名称在构建时输出警告。
4. `src/App.jsx` 管理筛选、选中事件、时间截面和图层。档案与分析视图使用 `React.lazy`，ECharts 只注册实际使用的柱状图和关系图。
5. `app.js` 管理 Cesium 生命周期、相机、影像、地图实体和历史国界。时间轴选择月份后，按 CShapes 2.0 的月度快照重建陆地国界、政区着色、占领斜线和历史国名；纹理缓存保留最近 12 个截面。
6. 战线回放由 `setReplay()` 绘制，重采样、平移和位移计算位于 `src/map/frontlineGeometry.js`，React 侧对连续拖动做 90 毫秒合并。React 通过 `window.ORBIT_MAP_API` 下发命令，Cesium 通过 `orbit:select-report`、`orbit:map-status` 和 `orbit:inspect-layer` 事件回报状态。

## 历史边界与战线

- 国界只绘制国家之间的陆地边界，不绘制海岸线或岛屿外缘。
- 国界、政区着色和国名随所选月份变化；`atlasYearLabels` 处理维希法国、盟占德国、被占波兰和被吞并奥地利等状态。
- `atlasOccupations` 用国家级的 `[开始, 结束, 占领方]` 区段绘制占领斜线，覆盖丹麦、挪威、低地国家、捷克斯洛伐克、奥地利、波兰、波罗的海国家、阿尔巴尼亚、希腊、南斯拉夫、匈牙利、突尼斯、罗马尼亚和保加利亚。
- 战线与控制带来自项目整理的 `frontlines.json`，按月份显示当前节点、历史轨迹和相邻节点间的位移示意。它不是精确占领范围，详情面板会标注数据来源与估算方式。

## 加载和错误状态

- `AppErrorBoundary` 捕获 React 组件错误，提供重新加载操作。
- 地图状态显示于 HUD。Cesium 脚本缺失、地图初始化失败或加载超时会出现重试提示。
- 图表首次绘制完成前显示加载指示，渲染失败显示错误信息，筛选结果为空时显示空状态。
- 城市近景影像依赖网络。离线时仍可使用本地 8K 地球贴图、Blue Marble 0–5 级瓦片、历史边界、战线和事件数据。

## 当前视图

- **历史视图**：Cesium 地球、逐月历史疆域、占领状态、战线回放、部队轨迹、事件点、档案和时间轴。
- **分析视图**：情报研判记录筛选、情报与战役关系网络、各战区已发生战役统计。

当前事件数据是精选资料与整理数据集的合并结果，不构成完整战史记录。CShapes 2.0 提供历史国家疆域参考，不表示战线或实时控制范围。事件节点保留参考机构和日期，地图坐标表达大致地点。
