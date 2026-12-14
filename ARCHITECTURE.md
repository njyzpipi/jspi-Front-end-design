# ORBIT 前端架构

```mermaid
flowchart TB
  Browser[浏览器]
  Vite[Vite 开发服务器与生产构建]
  React[React 应用]
  App[App 状态与视图切换]
  UI[页面组件<br/>沉浸封面 / 顶部栏 / 报告 / 地图控制 / 图表分析 / 情报链路 / 时间轴]
  Data[统一报告数据<br/>src/data/reports.js]
  Analytics[分析聚合<br/>src/analytics/reportAnalytics.js]
  ECharts[ECharts 按需分析视图]
  Bridge[window.ORBIT_MAP_API<br/>地图命令与自定义事件]
  Cesium[Cesium 地球与地图图层<br/>app.js]
  Local[本地资源<br/>Cesium / 8K 贴图 / NASA 瓦片 / Natural Earth / CShapes 2.0]
  Online[在线近景影像<br/>Esri World Imagery]

  Browser --> Vite
  Vite --> React
  React --> App
  App --> UI
  Data --> App
  Data --> Analytics
  Analytics --> ECharts
  App --> Bridge
  Bridge --> Cesium
  Cesium --> Local
  Cesium -. 网络可用时 .-> Online
```

## 数据流

1. `src/data/reports.js` 导出统一报告记录，列表、地图标记和图表都读取这份数据。
2. `src/App.jsx` 管理封面、昼夜主题、筛选、选中报告、时间范围和三种视图。图表分析、情报链路和档案模块使用 `React.lazy` 按需加载。
3. `src/analytics/reportAnalytics.js` 根据同一批历史节点动态读取战区 ID、名称和年份范围，生成层级树、战区年度热力、参战方关系网络和多轨时间轴数据。
4. `src/components/AnalysisDashboard.jsx` 提供分析过滤器和图表间的交互。
5. `app.js` 管理 Cesium 生命周期、相机、影像、地图实体和历史国界。时间轴年份选择会加载 CShapes 2.0 对应的年末快照，国家中文名随年份切换，标签密度随相机高度调整。React 通过 `window.ORBIT_MAP_API` 下发命令，Cesium 通过 `orbit:select-report` 与 `orbit:map-status` 事件回报状态。

## 加载和错误状态

- `AppErrorBoundary` 捕获 React 组件错误，提供重新加载操作。
- 地图状态显示于 HUD。Cesium 脚本缺失、地图初始化失败或加载超时会出现重试提示。
- 图表首次绘制完成前显示加载指示，渲染失败显示错误信息，筛选结果为空时显示空状态。
- 城市近景影像依赖网络。离线时仍可使用本地 8K 地球贴图、NASA 瓦片、历史边界和事件数据。

## 当前视图

- **沉浸式封面**：双地图对角线构图、系统摘要和四个功能入口。
- **历史视图**：Cesium 地球、逐年历史疆域、历史事件、地图图层、资料摘要、指标和时间轴。
- **图表分析视图**：环形层级分类、战区年代热力、多层主体关系网络和多轨历史时间轴。
- **情报链路视图**：研判记录、所选情报关联图和战区战役统计。
- **昼夜主题**：白昼使用明亮写实地表与浅色玻璃，黑夜使用深色史料氛围与青蓝、暗金高亮；切换不改变地图位置、年份和筛选状态。

当前事件数据是精选历史节点，不构成完整战史记录。CShapes 2.0 提供历史国家疆域参考，不表示战线或实时控制范围。事件节点保留参考机构和日期，地图坐标表达大致地点。
