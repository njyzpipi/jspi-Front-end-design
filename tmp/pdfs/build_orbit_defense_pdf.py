from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (BaseDocTemplate, PageTemplate, Frame, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, Flowable, HRFlowable)
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from xml.sax.saxutils import escape

OUT = r'output/pdf/ORBIT项目答辩讲解.pdf'
FONT = r'C:\Windows\Fonts\simhei.ttf'
pdfmetrics.registerFont(TTFont('CN', FONT))
pdfmetrics.registerFont(TTFont('CNBold', r'C:\Windows\Fonts\simhei.ttf'))

INK = HexColor('#172536')
NAVY = HexColor('#10243a')
BLUE = HexColor('#2c6586')
GOLD = HexColor('#b8873b')
PALE = HexColor('#edf3f6')
MIST = HexColor('#f6f8fa')
MUTED = HexColor('#586b7b')
BORDER = HexColor('#cbd5dc')
WHITE = colors.white

class ORBITDoc(BaseDocTemplate):
    def __init__(self, filename, **kw):
        super().__init__(filename, **kw)
        frame = Frame(19*mm, 17*mm, A4[0]-38*mm, A4[1]-34*mm, id='normal', leftPadding=0, rightPadding=0, topPadding=0, bottomPadding=0)
        self.addPageTemplates([PageTemplate(id='main', frames=frame, onPage=self.decorate)])
    def decorate(self, c, doc):
        c.saveState()
        if doc.page > 1:
            c.setStrokeColor(BORDER); c.setLineWidth(.5)
            c.line(19*mm, A4[1]-14*mm, A4[0]-19*mm, A4[1]-14*mm)
            c.setFont('CN', 8); c.setFillColor(MUTED)
            c.drawString(19*mm, A4[1]-11*mm, 'ORBIT  |  项目答辩讲解')
            c.drawRightString(A4[0]-19*mm, 10*mm, f'{doc.page}')
        c.restoreState()

styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='CoverTitle', fontName='CNBold', fontSize=28, leading=38, textColor=NAVY, alignment=TA_LEFT, spaceAfter=8*mm))
styles.add(ParagraphStyle(name='CoverSub', fontName='CN', fontSize=13, leading=22, textColor=BLUE, spaceAfter=5*mm))
styles.add(ParagraphStyle(name='H1CN', fontName='CNBold', fontSize=19, leading=27, textColor=NAVY, spaceBefore=3*mm, spaceAfter=5*mm, keepWithNext=True))
styles.add(ParagraphStyle(name='H2CN', fontName='CNBold', fontSize=12.5, leading=19, textColor=BLUE, spaceBefore=3.5*mm, spaceAfter=2*mm, keepWithNext=True))
styles.add(ParagraphStyle(name='BodyCN', fontName='CN', fontSize=9.4, leading=16, textColor=INK, spaceAfter=2.3*mm, wordWrap='CJK'))
styles.add(ParagraphStyle(name='SmallCN', fontName='CN', fontSize=7.8, leading=12, textColor=MUTED, spaceAfter=1.5*mm, wordWrap='CJK'))
styles.add(ParagraphStyle(name='BulletCN', fontName='CN', fontSize=9.1, leading=15, textColor=INK, leftIndent=12, firstLineIndent=-8, spaceAfter=1.4*mm, wordWrap='CJK'))
styles.add(ParagraphStyle(name='CellCN', fontName='CN', fontSize=7.8, leading=11.5, textColor=INK, wordWrap='CJK'))
styles.add(ParagraphStyle(name='CellHead', fontName='CNBold', fontSize=8, leading=12, textColor=WHITE, wordWrap='CJK'))
styles.add(ParagraphStyle(name='Callout', fontName='CNBold', fontSize=10, leading=17, textColor=NAVY, backColor=PALE, borderColor=BLUE, borderWidth=.8, borderPadding=9, spaceBefore=2*mm, spaceAfter=4*mm, wordWrap='CJK'))
styles.add(ParagraphStyle(name='QuoteCN', fontName='CN', fontSize=9.5, leading=17, textColor=NAVY, leftIndent=10, rightIndent=10, borderColor=GOLD, borderWidth=1, borderPadding=9, backColor=HexColor('#fbf7ee'), spaceBefore=2*mm, spaceAfter=3*mm, wordWrap='CJK'))
styles.add(ParagraphStyle(name='CodeCN', fontName='CN', fontSize=7.4, leading=11, textColor=BLUE, backColor=MIST, borderColor=BORDER, borderWidth=.5, borderPadding=5, spaceAfter=1.6*mm, wordWrap='CJK'))

P=lambda text, sty='BodyCN': Paragraph(text, styles[sty])
def bullet(text): return P('-  '+text, 'BulletCN')
def h1(text): return P(text, 'H1CN')
def h2(text): return P(text, 'H2CN')
def para(text): return P(text, 'BodyCN')
def file(path, purpose): return P(f'<b>{escape(path)}</b><br/>{purpose}', 'BodyCN')
def make_table(rows, widths, header=True):
    data=[]
    for ri,row in enumerate(rows):
        data.append([P(str(x), 'CellHead' if header and ri==0 else 'CellCN') for x in row])
    t=Table(data, colWidths=widths, repeatRows=1 if header else 0, hAlign='LEFT')
    cmds=[('GRID',(0,0),(-1,-1),.45,BORDER),('VALIGN',(0,0),(-1,-1),'MIDDLE'),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]
    if header:
        cmds += [('BACKGROUND',(0,0),(-1,0),NAVY),('ROWBACKGROUNDS',(0,1),(-1,-1),[WHITE,MIST])]
    else: cmds += [('ROWBACKGROUNDS',(0,0),(-1,-1),[WHITE,MIST])]
    t.setStyle(TableStyle(cmds)); return t

class FlowDiagram(Flowable):
    def __init__(self): super().__init__(); self.width=170*mm; self.height=61*mm
    def draw(self):
        c=self.canv
        boxes=[('原始资料','战役 / 行动 / 情报'),('构建整理','关联 / 规范 / 校验'),('统一索引','事件 + 分离资源'),('React 应用','状态 / 筛选 / 路由'),('地图与分析','Cesium / ECharts')]
        gap=4*mm; bw=(self.width-gap*4)/5; bh=21*mm; y=31*mm
        for i,(title,sub) in enumerate(boxes):
            x=i*(bw+gap)
            c.setFillColor(PALE if i<3 else HexColor('#eaf1f5')); c.setStrokeColor(BLUE if i<3 else GOLD); c.roundRect(x,y,bw,bh,2*mm,fill=1,stroke=1)
            c.setFont('CN',8.5); c.setFillColor(NAVY); c.drawCentredString(x+bw/2,y+13*mm,title)
            c.setFont('CN',6.3); c.setFillColor(MUTED); c.drawCentredString(x+bw/2,y+7*mm,sub)
            if i<4:
                c.setStrokeColor(GOLD); c.setLineWidth(1.2); c.line(x+bw+0.5*mm,y+bh/2,x+bw+gap-1*mm,y+bh/2)
                c.line(x+bw+gap-2.3*mm,y+bh/2+1.3*mm,x+bw+gap-1*mm,y+bh/2)
                c.line(x+bw+gap-2.3*mm,y+bh/2-1.3*mm,x+bw+gap-1*mm,y+bh/2)
        c.setFont('CN',7.5); c.setFillColor(MUTED)
        c.drawCentredString(self.width/2,20*mm,'用户点击事件 / 调整月份 / 筛选卷宗')
        c.setStrokeColor(BORDER); c.line(20*mm,17*mm,self.width-20*mm,17*mm)
        c.drawCentredString(self.width/2,10*mm,'App 更新状态，并通过 ORBIT_MAP_API 同步地图')
        c.setStrokeColor(BLUE); c.line(self.width/2,17*mm,self.width/2,14*mm)

doc=ORBITDoc(OUT,pagesize=A4,title='ORBIT 项目答辩讲解',author='ORBIT 项目说明')
story=[]

# Cover
story += [Spacer(1,22*mm),P('ORBIT','CoverTitle'),P('历史态势与情报分析系统','CoverSub'),HRFlowable(width='100%',thickness=1.2,color=GOLD,spaceBefore=2*mm,spaceAfter=8*mm),P('项目整体思路、技术选型与核心文件说明','CoverSub'),Spacer(1,5*mm),P('答辩讲义','H2CN'),Spacer(1,55*mm),P('以历史时间为轴，以地理空间为载体，把事件、国家、部队、战线和情报判断组织在同一套可交互的分析界面中。','Callout'),Spacer(1,12*mm),P('内容包括系统架构、技术选择理由、关键文件职责、一次用户操作的数据流、地图与情报分析实现、性能设计、测试方式和数据口径。','BodyCN'),Spacer(1,20*mm),P('项目目录  C:/Users/23262/Desktop/前端设计','SmallCN'),PageBreak()]

story += [h1('01 项目概览'),para('ORBIT 是一个围绕第二次世界大战历史事件构建的前端态势分析系统。用户可以在逐月历史地图上浏览事件、国家边界、战线、部队轨迹和战略设施，也可以打开事件档案、国家档案与情报卷宗，分析来源、报告、情景概率和决策方案。'),P('项目的核心不是单独展示一张地图或一组图表，而是让同一事件在时间轴、空间地图、历史档案和情报分析之间保持关联。选择事件会定位地图并打开档案，选择月份会更新历史截面，打开情报模式则可以从单案研判进一步进入跨卷宗统计。','Callout'),h2('项目采用的分层思路'),bullet('<b>数据层</b>保存原始数据、精选资料、逐月历史边界和情报卷宗。'),bullet('<b>构建层</b>把多个来源合并为统一事件索引，并生成可按需加载的静态 JSON。'),bullet('<b>应用层</b>用 React 管理视图、月份、筛选、选中对象和用户操作。'),bullet('<b>可视化层</b>用 Cesium 绘制地球与空间实体，用 ECharts 展示统计结果。'),bullet('<b>解释层</b>通过档案、数据说明和图例交代历史背景、证据和口径。'),Spacer(1,3*mm),FlowDiagram(),PageBreak()]

story += [h1('02 用户如何使用系统'),h2('从事件进入历史截面'),para('用户在左侧事件索引中按事件类型、战区、阵营或关键词筛选。点选事件后，系统同步选择事件、切换到事件月份、更新档案抽屉，并命令 Cesium 镜头飞向事件坐标。时间轴可以逐月拖动或播放，地图上的疆域、战线及设施随时间变化。'),h2('从地图进入国家与战场资料'),para('用户也可以点击地球上的事件或国家。事件点击打开相应档案，地图空白处的点击则使用当前月份边界数据识别国家，打开国家档案。国家档案整合政权状态、领导人、经济与军事信息，并可跳转关联事件。'),h2('从情报卷宗进入研判'),para('情报工作台把一份卷宗拆分为判断、迹象、来源、报告、情景、决策和复盘等内容。跨卷宗情报模式比较多案的校准、预警和来源可信度。3D 流向视图则把情报来源与目标放到地球上展示。'),h2('为什么采用这一交互结构'),para('历史事件天然具有时间、地点、参与方和资料来源。将这些要素放到同一条用户路径上，能够让用户从“发生了什么”继续追问“发生在哪里”“当时边界如何”“有哪些力量参与”“情报判断依据是什么”。')]

story += [h1('03 技术栈和选择依据'),make_table([
['技术','项目用途','选择理由'],
['React 18','组件化界面与应用状态','筛选、月份、档案和模式切换交互较多，组件和状态机制便于拆分维护。'],
['Vite','本地开发、热更新、构建和数据插件','启动快，能把自定义数据整理逻辑接入开发和生产构建。'],
['CesiumJS','三维地球、相机、地理图层和空间实体','项目以地球和经纬度为核心，需要地理坐标、地球相机、椭球遮挡和高度。'],
['ECharts','情报、兵力、装备与决策图表','统一呈现折线、柱图、热力、桑基、弦图和平行坐标等多种图形。'],
['Ant Design','表单控件、抽屉、按钮和提示','减少基础交互控件的重复实现，并统一主题和交互细节。'],
['TanStack Query','JSON 异步加载和缓存','大数据资源按需读取，缓存、重试和并发去重由统一机制处理。'],
['MiniSearch','事件本地搜索','无需搜索服务；通过中文 token 适配标题、地点和战区检索。'],
['Zod','情报数据结构校验','校验 ID、引用、坐标、时间和概率等约束，尽早发现数据问题。'],
['Turf.js','控制范围几何处理','提供地理缓冲和几何相交等运算。']
],[34*mm,48*mm,88*mm]),Spacer(1,3*mm),para('主要依赖和命令定义在 package.json。Vite 插件、资源复制和本地服务配置在 vite.config.js。React 的根节点、主题、缓存和路由在 src/main.jsx 中统一建立。'),P('<b>对应文件</b>  package.json · vite.config.js · src/main.jsx','CodeCN'),PageBreak()]

story += [h1('04 应用入口与状态管理'),h2('React 入口'),file('src/main.jsx','导入 app.js 并创建 React 根节点。配置 Ant Design 深色主题、TanStack Query 缓存、BrowserRouter、React.StrictMode 和 AppErrorBoundary，最后挂载 App。'),h2('页面状态中心'),file('src/App.jsx','管理 activeView、currentMonth、selectedId、filter、layers、fillMode、playing、speed、drawerOpen、country、intelOpen 等核心状态。'),para('App.jsx 通过 React.lazy 延迟加载 Dossier、Intelligence、IntelMode 和 IntelWorkbench 等较大的页面组件。用户选择事件后，selectEvent() 更新选中 ID 和月份，再通过地图 API 飞向坐标。若事件月份不同，也先更新月份，再由状态同步逻辑完成地图选择。'),h2('React 和 Cesium 的连接方式'),para('两者通过 window.ORBIT_MAP_API 连接。React 调用地图命令，例如 selectReport、setReplay、setLayer、showIntelCase；Cesium 则通过 orbit:select-report、orbit:select-country 等自定义事件把地图上的选择回传给 React。接口边界让地图渲染代码和页面 UI 不必写在同一个组件里。'),P('<b>对应文件</b>  src/App.jsx 事件选择约 301 行起；地图 API 在 app.js 约 2777 行起','CodeCN'),PageBreak()]

story += [h1('05 数据构建与资源加载'),h2('异构数据如何汇入统一索引'),file('scripts/orbit-data.js','buildOrbitData() 从 data/dataset、src/data/reports.js 和战略设施数据读取资料；规范日期、关联精选事件与战役记录，并生成事件索引和 dossiers、frontlines、tracks、strategic、intelligence 等 JSON 资源。'),para('同一个数据集通过 Vite 插件服务于开发和生产构建。virtual:orbit-index 在打包时直接成为模块，负责提供启动时需要的事件索引；较大的地图和卷宗辅助资源则分别输出到 orbit-data 目录，避免它们全部进入初始应用包。'),h2('运行时加载与缓存'),file('src/data/orbit.js','读取 Vite 虚拟事件索引，并提供事件和月份查询工具。'),file('src/data/useOrbitData.js','通过 TanStack Query 加载 orbit-data 下的 JSON，设置会话内缓存、重试和焦点切换时不重新请求。'),file('src/data/search.js','使用 MiniSearch 建立本地事件索引。英文和数字按整词处理，中文添加单字与双字 token，并提高标题、英文标题和地点字段的搜索权重。'),h2('情报卷宗索引与数据校验'),file('src/data/intel/index.js','集中导入不同战区的卷宗，并建立按 ID、事件反查卷宗的 Map。'),file('src/data/schemas/intel.js','用 Zod 校验卷宗字段、引用完整性、坐标范围、情景概率和唯一 ID 等约束。'),P('<b>对应文件</b>  scripts/orbit-data.js · src/data/orbit.js · src/data/useOrbitData.js · src/data/search.js · src/data/intel/index.js · src/data/schemas/intel.js','CodeCN'),PageBreak()]

story += [h1('06 三维地图与历史边界'),h2('Cesium 地球'),file('app.js','初始化 Cesium Viewer，设置影像、相机、渲染参数和事件拾取。创建历史边界、事件标记、战线、轨迹、战略设施和情报流向实体，并公开 ORBIT_MAP_API。'),file('src/components/MapView.jsx','提供 React 侧地图容器、图层开关、政治或中性着色选项、当前图层图例和地图状态提示。'),h2('国界随历史月份变化'),para('地图按所选日期加载对应的历史边界快照。项目遵循历史地图的边界偏好，只呈现国家之间的陆地边界，过滤海岸线、岛屿外缘和其他非国界线。历史边界基础数据来自 CShapes 2.0，额外领土变更由项目数据补充。'),file('src/map/borderGeometry.js','负责国界折线签名、长度与端点分析、重采样、匹配和插值。相邻月份相同线段可复用，可靠配对的变动线段才参与形变。'),file('assets/world/historical/cshapes_wwii.js','项目整理的历史月份边界数据。'),file('assets/world/historical/territorial-changes.js','补充基础边界数据未覆盖的部分历史兼并与领土变化。'),h2('历史地图绘制策略'),para('app.js 中的历史边界更新流程读取月份快照，按当前着色模式准备历史纹理，再绘制矢量国界。把国界作为矢量线独立绘制，便于在相邻月份之间做差分和动画，也避免国界只存在于一张静态纹理里。历史纹理采用缓存；播放时降低纹理分辨率，暂停后恢复高清，以平衡帧率和静态阅读清晰度。'),P('<b>关键位置</b>  app.js 的 updateHistoricalBoundaries() 约 945 行起；边界几何处理在 src/map/borderGeometry.js。','CodeCN'),PageBreak()]

story += [h1('07 战线、部队和战略设施'),h2('战线和控制范围'),file('src/map/frontlineGeometry.js','重采样战线节点、处理经度跨日期线和计算相邻时间截面的位移。'),file('src/map/controlZones.js','按照月份、战区、阵营和战线状态选择要显示的控制范围。'),file('scripts/build-control-zones.mjs','用 Turf.js 对人工战线节点做缓冲并与陆地几何相交，生成控制范围 JSON。'),para('控制范围表达态势参考。缓冲范围并不等于精确占领线，答辩中应将它描述为辅助空间分析图层。'),h2('部队轨迹和兵力快照'),file('scripts/orbit-data.js','把 army_groups 和 units 等编制数据转成轨迹资源，包含单位、日期、路径和可用的兵力快照字段。'),file('app.js','setReplay() 根据当前月份更新轨迹、箭头与标签；轨迹位置和强度可在相邻有数据节点之间插值。点击轨迹可以打开部队资料。'),h2('战略设施和行动轴'),file('assets/world/historical/strategic-sites.json','保存主要城市、铁路示意线、港口、机场、工厂和行动轴等策展数据。'),file('src/map/strategicSites.js','处理设施的日期窗口、控制方时间线、行动箭头时间范围与名称。'),file('app.js','首次收到资源时构建场景实体，后续换月尽量更新显隐、颜色和属性，减少重复创建实体。'),h2('播放时间'),file('src/map/playbackTiming.js','定义播放间隔、过渡时长和下一个月快照日期。'),file('src/components/Timeline.jsx','呈现月份滑块、播放控制、播放速度、事件密度和对比入口。'),PageBreak()]

story += [h1('08 事件、国家与情报工作台'),h2('事件档案'),file('src/components/LeftReportPanel.jsx','展示可筛选的事件索引，负责事件类型、战区、阵营和关键词筛选。'),file('src/components/Dossier.jsx','呈现事件结果、兵力与伤亡范围、战役阶段、指挥官、装备、引用资料和资料覆盖情况。'),h2('国家档案'),file('app.js describeCountry()','根据地图点击位置和当前月份的历史边界，定位国家并查询其历史状态和关联事件。'),file('src/components/CountryDossier.jsx','呈现国家概览、政权和领导人、国策时间线、经济对照及军事信息。'),file('src/data/countries.js','维护国家政权、领导人和相关时间段数据。'),file('src/data/countryStats.js','维护部分国家的战时经济、军事指标、国策和来源说明。'),h2('情报工作台'),file('src/components/IntelWorkbench.jsx','管理单份卷宗的章节导航、截止时间、来源和主题筛选、报告呈现、情景、决策与复盘视图。'),file('src/data/intel/aggregate.js','从报告原文生成截止过滤、报告时延、主题词频、来源网络、桑基流向和来源主题矩阵。'),file('src/components/IntelNetworkGraph.jsx','使用 React Flow 与 Dagre 呈现分层来源关系图，支持平移、缩放和节点交互。'),file('src/components/IntelWordCloud.jsx','使用 visx 和 d3-cloud 绘制情报词云。'),PageBreak()]

story += [h1('09 跨卷宗情报模式'),para('情报模式同时回答单案问题和全档案问题。单案视图展示当前卷宗中的情景、兵力、行动轴、防线、补给设施、装备参照与决策方案；跨案视图将全部或筛选后的卷宗作为样本，展示判断校准、预警提前量、报告抵达节律和来源可信度。'),h2('统计计算层'),file('src/data/intel/dashboard.js','提供案件结果配对、校准点、Brier 分数与技能分数、可靠性分箱、Kaplan–Meier 估计、事件对齐矩阵、Admiralty 聚合、决策与情景坐标以及来源弦图数据。'),h2('呈现层'),file('src/components/IntelMode.jsx','计算当前筛选所需的数据集与图表配置，组合 OperationalTheater、跨卷宗图表和 3D 流向视图。'),file('src/components/EChart.jsx','按需注册项目使用的 ECharts 图表和组件，负责图表渲染、尺寸响应和交互回调。'),h2('作战态势图和统计图的区别'),para('单案战场图呈现可能进攻轴、防线、补给铁路、设施和目标位置，属于经过整理的空间态势参考。兵力柱图按高层编制比较，并尽量避免集团军群与下级部队重复累计。武器型号图呈现国家级累计产量参照，不能解释为单场战役的实际库存。'),P('<b>对应文件</b>  src/data/intel/dashboard.js · src/components/IntelMode.jsx · src/components/EChart.jsx','CodeCN'),PageBreak()]

story += [h1('10 3D 情报流向与地图交互'),h2('3D 流向的视觉对象'),para('每个来源地点对应一个来源节点，并沿地球曲面生成升高再落向目标的空间弧线。目标地点使用汇聚标记，移动光点表达报告正在沿流向抵达。此视图强调“来源到目标”的空间关系，弧线高度用于形成离开地表再回到目标的视觉层次。'),file('src/components/IntelFlowView.jsx','负责透明 HUD、当前卷宗信息、来源清单、图例、提示，以及显示和清理地图流向的 API 调用。'),file('app.js intelArcPositions()','按测地线采样来源与目标间的弧线，并叠加正弦高度剖面。'),file('app.js showIntelFlows()','创建来源光柱、来源标签、弧线、目标光柱和情报光点，同时设置镜头中心和视野。'),file('app.js clearIntelFlows()','清理流向实体并恢复进入前的图层状态和相机位置。'),h2('相机与事件选择'),para('左侧事件索引调用 selectReport()。地图的 flyToReport() 把一次较长飞行拆成升高、横向移动、拉近三个阶段，以适应从一个事件近景切换到另一个事件的场景。3D 流向镜头以卷宗目标为中心，不以来源分布包围球的几何中心作为目标中心。'),P('<b>对应文件</b>  src/components/IntelFlowView.jsx · app.js 的情报流向区域约 2893 行起、selectReport() 区域约 1266 行起','CodeCN'),h2('声音交互'),file('src/audio/audioEngine.js','通过 Web Audio API 实现背景音乐和按钮音效。音频场景跟随当前页面或播放状态变化，偏好保存在浏览器本地存储。'),PageBreak()]

story += [h1('11 性能、测试与工程配置'),h2('性能设计'),bullet('React.lazy() 延迟加载档案、情报和分析页面。'),bullet('TanStack Query 缓存静态 JSON，避免重复读取。'),bullet('Cesium 实体和战略设施尽量复用，以属性更新代替整批重建。'),bullet('历史纹理使用签名和有限容量缓存，控制显存占用。'),bullet('播放时降低地图分辨率，限制光点刷新，暂停后恢复高清。'),bullet('ECharts 只注册实际用到的图表类型和组件。'),h2('测试与持续集成'),file('tests/','包含数据构建、历史边界、战线几何、控制范围、战略设施、国家档案、卷宗结构和统计计算等 Node 测试。'),file('tests/e2e/orbit.spec.js','通过 Playwright 验证地图、图层、档案、月份切换、情报工作台和主要浏览流程。'),file('.github/workflows/ci.yml','推送或 Pull Request 时安装依赖、运行测试并执行生产构建。'),h2('答辩前建议现场验证'),bullet('运行 npm test，确认当前工作区的纯逻辑和数据测试结果。'),bullet('运行 npm run build，检查 Vite 生产构建与 bundle budget。'),bullet('启动本地页面演示事件定位、月份变化、国家档案和 3D 情报流向。'),P('本讲义根据项目当前源码与说明整理。项目文件包含近期未提交修改，本 PDF 制作过程没有运行上述测试或构建命令。','SmallCN'),PageBreak()]

story += [h1('12 数据口径与答辩边界'),para('历史态势系统需要区分“历史数据”“策展整理”和“模型推断”。这三类数据可以在同一界面呈现，但不能被说成同一种证据。'),bullet('<b>历史边界</b>按选定日期展示对应历史边界数据，只保留国家之间的陆地边界，不绘制海岸线和岛屿外缘。'),bullet('<b>战线与进攻轴</b>是项目整理的历史路线或战场态势参照，空间连线并不代表完整且逐日精确的作战轨迹。'),bullet('<b>控制范围</b>由战线缓冲与陆地相交生成，不能称作精确占领线。'),bullet('<b>兵力</b>取某日期之前最近的编制快照，且按高层单位汇总以降低重复计数。不同部队资料可能并不齐全。'),bullet('<b>武器产量</b>是国家级战争期间累计产量参照，不是某个日期、战区或战役的实装数。'),bullet('<b>情景概率</b>来自卷宗判断，统计校准依赖卷宗结果标签和时间口径。它表达策展样本中的估计，不等价于对所有历史战役的客观频率。'),h2('推荐答辩表达'),P('“系统把可以定位的历史资料与卷宗内的判断放在同一空间界面。对于有估算性质的兵力、控制范围或装备产量，我会按项目标注的来源和口径解释，不把态势示意图说成精确实时战场数据。”','QuoteCN'),PageBreak()]

story += [h1('13 关键文件职责总表'),make_table([
['文件或目录','具体职责'],
['index.html','静态 HTML 入口，加载 Cesium 和项目样式并提供 React 挂载节点。'],
['src/main.jsx','React 初始化、主题配置、数据缓存、路由和错误边界。'],
['src/App.jsx','全局界面状态、事件选择、月份联动、视图切换和子页面组合。'],
['app.js','Cesium 初始化、历史边界、地图实体、相机与 ORBIT_MAP_API。'],
['src/components/MapView.jsx','地图容器和地图图层控制 UI。'],
['src/components/LeftReportPanel.jsx','事件索引与筛选。'],
['src/components/Timeline.jsx','月份回放和时间操作。'],
['src/components/Dossier.jsx','事件档案。'],
['src/components/CountryDossier.jsx','国家档案。'],
['src/components/IntelWorkbench.jsx','单卷宗调查和分析界面。'],
['src/components/IntelMode.jsx','跨卷宗统计和单案作战研判。'],
['src/components/IntelFlowView.jsx','3D 流向透明 HUD 和地图 API 调用。'],
['src/components/EChart.jsx','ECharts 渲染封装。'],
['scripts/orbit-data.js','构建期统一数据与输出虚拟索引、JSON 资源。'],
['src/data/intel/aggregate.js','卷宗报告、网络、桑基和词频派生。'],
['src/data/intel/dashboard.js','情报仪表盘统计计算。'],
['src/map/borderGeometry.js','历史边界线匹配和插值。'],
['src/map/frontlineGeometry.js','战线几何插值和位移计算。'],
['styles.css','基础布局与通用组件样式。'],
['styles-command.css','指挥舱视觉主题。'],
['styles-intel.css','情报模式和 3D 流向界面样式。'],
['tests/ 与 .github/workflows/ci.yml','自动化测试与持续集成。']
],[58*mm,112*mm]),Spacer(1,5*mm),h2('项目主线总结'),para('ORBIT 以构建期数据整理为基础，以 React 状态和路由承载用户操作，以 Cesium 提供时空地图，以 ECharts 提供研判图表，再通过档案与数据口径说明把结果变成可以解释和追溯的历史分析界面。'),P('答辩演示顺序可采用：选择事件 → 查看地图定位 → 切换历史月份 → 查看事件或国家档案 → 打开情报卷宗 → 展示 3D 来源流向 → 进入跨卷宗统计。','Callout')]

doc.build(story)
print(OUT)
