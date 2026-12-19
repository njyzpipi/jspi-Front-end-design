export default {
  id: 'barbarossa-1941',
  eventIds: ['hitler_barbarossa_intel', 'wa-operation_barbarossa_b', 'barbarossa', 'wa-frontier_battles_of_operation_barbarossa_b'],
  title: '巴巴罗萨：东线进攻预警',
  subtitle: 'SIS 东线科 · 联合情报委员会',
  dateLabel: '1941-06-22',
  month: '1941-06',
  cutoff: '1941-06-21T12:00:00Z',
  classification: 'MOST SECRET',
  office: 'SIS 伦敦总部 · 东线科',
  recipient: '联合情报委员会 / 外交部 / 战时内阁',
  focus: [23.5, 52.2],
  zoomHeight: 2600000,
  summary: '德军在东线集结的规模已远超防御需要。多个独立来源指向 6 月下旬的全面进攻；莫斯科方面对警告的接受程度仍然很低。',
  assessment: {
    headline: '德国将在数日内对苏联发动全面进攻',
    judgment: '我们判断：德军已完成对苏进攻的战略展开，主攻方向为白俄罗斯与乌克兰，进攻时间极可能在 6 月下旬。苏联仍有时间疏散部队与工业，但是否会接受警告无法由我们控制。',
    probability: 85,
    grade: 'A2',
    confidence: '很可能属实',
    updated: '1941-06-21 10:00',
    sourceCount: 6,
    dissent: '外交部部分官员认为德国在彻底击败英国前不会开辟第二战场，当前集结可能是对苏施压。'
  },
  indicators: [
    { id: 'east-divisions', category: '兵力集结', label: '东线德军师数量增至约 120 个', place: '波兰总督府', date: '1941-06-18', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '照片与铁路运量共同显示，装甲师与步兵师持续向东调动。' },
    { id: 'rail-traffic', category: '后勤', label: '东线铁路运量达到和平时期三倍', place: '华沙—布列斯特', date: '1941-06-17', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '车皮调度与军用列车时刻表显示，弹药、燃料与野战医院正在前推。' },
    { id: 'airfields', category: '空军准备', label: '前沿机场扩建并增加战斗机', place: '东普鲁士', date: '1941-06-16', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '新建跑道与分散停机坪，符合对苏空军基地实施首轮打击的准备。' },
    { id: 'medical', category: '后勤', label: '野战医院与血库向前线移动', place: '布列斯特', date: '1941-06-19', sourceType: 'HUMINT', grade: 'B3', status: 'new', note: '当地铁路员工报告，多列卫生列车与献血车辆进入边境地区。' },
    { id: 'diplomatic', category: '政治信号', label: '德国取消对苏出口合同并召回技术人员', place: '柏林', date: '1941-06-20', sourceType: 'OSINT', grade: 'B2', status: 'new', note: '多家德国企业接到终止对苏合作的通知，使馆家属开始撤离。' },
    { id: 'no-ultimatum', category: '相反证据', label: '未观察到德国提出最后通牒的迹象', place: '柏林', date: '1941-06-20', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '部分外交渠道认为德国仍可能以最后通牒迫使苏联让步，而非立即开战。' }
  ],
  sources: [
    { id: 'sis-helsinki', name: 'SIS 赫尔辛基站', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-06-20 22:00', coords: [24.94, 60.17], note: '靠近德国波罗的海侧翼，能接触芬兰军方与德国联络官。' },
    { id: 'military-mission', name: '英国驻莫斯科军事 mission', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-06-20 18:00', coords: [37.62, 55.75], note: '与苏联总参谋部保持联络，可观察莫斯科的动员与判断。' },
    { id: 'gc-cs-east', name: 'GC&CS · 德军东线通信', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'delayed', lastContact: '1941-06-19 23:30', coords: [-0.74, 51.99], note: '东线通信量激增，但破译存在时延，部分呼号尚未归入战斗序列。' },
    { id: 'pr-east', name: '第 3 照相侦察中队', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-06-19 14:00', coords: [21.0, 52.23], note: '从高空拍摄波兰与东普鲁士的集结区，受天气与航程限制。' },
    { id: 'polish-resistance', name: '波兰抵抗运动', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1941-06-20 20:00', coords: [21.01, 52.23], note: '铁路员工与地方网络能提供部队番号、列车方向与征用情况。' },
    { id: 'berlin-press', name: '柏林公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1941-06-21 08:00', coords: [13.4, 52.52], note: '报刊、广播与企业通告可补充政治信号，但受宣传管制影响。' }
  ],
  reports: [
    { id: 'r1', sourceId: 'pr-east', label: '东线集结规模', eventTime: '1941-06-18T10:00:00Z', received: '1941-06-19T14:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '照片判读确认，波兰总督府与东普鲁士境内至少出现 80 个师的营地与车辆集结，另有大量浮桥与工程器材。规模远超防御需要。', keywords: [{ text: '东线', weight: 4, tone: 'threat' }, { text: '装甲师', weight: 3, tone: 'threat' }, { text: '浮桥', weight: 2, tone: 'neutral' }] },
    { id: 'r2', sourceId: 'gc-cs-east', label: '铁路与通信管制', eventTime: '1941-06-17T18:00:00Z', received: '1941-06-19T23:30:00Z', grade: 'A2', stance: 'supports', verified: true, text: '东线军用列车时刻表出现大规模调整，多个集团军通信量达到战役前水平。部分师级单位转入无线电静默。', keywords: [{ text: '铁路', weight: 4, tone: 'threat' }, { text: '通信管制', weight: 3, tone: 'threat' }, { text: '集团军', weight: 2, tone: 'neutral' }] },
    { id: 'r3', sourceId: 'sis-helsinki', label: '芬兰方向协同', eventTime: '1941-06-19T20:00:00Z', received: '1941-06-20T22:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '芬兰军方消息称，德军已就北线协同提出具体要求，包括机场使用与边境部队集结。赫尔辛基预计战争将在数日内扩大。', keywords: [{ text: '芬兰', weight: 3, tone: 'threat' }, { text: '北线', weight: 2, tone: 'neutral' }, { text: '协同', weight: 2, tone: 'neutral' }] },
    { id: 'r4', sourceId: 'polish-resistance', label: '卫生列车与血库', eventTime: '1941-06-19T12:00:00Z', received: '1941-06-20T20:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '布列斯特铁路员工报告，多列卫生列车与献血车辆进入边境地区，军官家属被要求离开驻地。当地驻军取消了周末休假。', keywords: [{ text: '布列斯特', weight: 3, tone: 'threat' }, { text: '卫生列车', weight: 3, tone: 'threat' }, { text: '家属撤离', weight: 2, tone: 'neutral' }] },
    { id: 'r5', sourceId: 'berlin-press', label: '对苏合作全面收缩', eventTime: '1941-06-20T08:00:00Z', received: '1941-06-21T08:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '多家德国企业接到终止对苏合作通知，驻莫斯科技术人员开始撤离。官方报纸对苏联的措辞明显转硬。', keywords: [{ text: '柏林', weight: 3, tone: 'neutral' }, { text: '撤侨', weight: 3, tone: 'threat' }, { text: '最后通牒', weight: 2, tone: 'uncertain' }] },
    { id: 'r8', sourceId: 'pr-east', label: '边境空中侦察激增', eventTime: '1941-06-18T14:00:00Z', received: '1941-06-20T09:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '德国空军侦察机频繁越境，重点拍摄苏联西部机场、铁路枢纽与部队驻地。飞行航线与高度符合战役侦察，而非例行训练。', keywords: [{ text: '侦察机', weight: 3, tone: 'threat' }, { text: '机场', weight: 3, tone: 'threat' }, { text: '铁路', weight: 2, tone: 'neutral' }] },
    { id: 'r6', sourceId: 'military-mission', label: '莫斯科仍判断为施压', eventTime: '1941-06-20T16:00:00Z', received: '1941-06-20T18:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '苏联总参谋部联络官表示，德军的集结可能是为了迫使苏联在谈判中让步；莫斯科尚未下令边境军区进入全面战备。', keywords: [{ text: '莫斯科', weight: 4, tone: 'uncertain' }, { text: '施压', weight: 3, tone: 'uncertain' }, { text: '战备', weight: 2, tone: 'neutral' }] },
    { id: 'r7', sourceId: 'sis-helsinki', label: '边境炮击与进攻命令', eventTime: '1941-06-21T23:00:00Z', received: '1941-06-22T04:30:00Z', grade: 'B2', stance: 'supports', verified: true, late: true, text: '德军已在多个地段越过边境，空军对苏联西部机场实施首轮打击。芬兰方面确认将参与北线行动。', keywords: [{ text: '越过边境', weight: 4, tone: 'threat' }, { text: '空袭', weight: 4, tone: 'threat' }, { text: '芬兰', weight: 2, tone: 'threat' }] }
  ],
  facilities: [
    { id: 'brest', name: '布列斯特铁路枢纽', kind: 'rail', coords: [23.69, 52.1], status: '军用列车密集', lastSeen: '1941-06-19', sourceId: 'polish-resistance', note: '进入苏联的主要铁路通道，也是首轮炮击与空袭目标。' },
    { id: 'warsaw', name: '华沙机场群', kind: 'airfield', coords: [21.01, 52.23], status: '轰炸机集结', lastSeen: '1941-06-18', sourceId: 'pr-east', note: '德军东线空军的主要出发基地之一。' },
    { id: 'konigsberg', name: '柯尼斯堡指挥区', kind: 'hq', coords: [20.51, 54.71], status: '北方集团军群', lastSeen: '1941-06-17', sourceId: 'gc-cs-east', note: '北方集团军群向列宁格勒方向作战的指挥与补给中心。' },
    { id: 'riga', name: '里加港', kind: 'port', coords: [24.11, 56.95], status: '海军活动增加', lastSeen: '1941-06-16', sourceId: 'pr-east', note: '波罗的海舰队与德军北方进攻的结合部。' },
    { id: 'minsk', name: '明斯克', kind: 'city', coords: [27.56, 53.9], status: '苏军集结', lastSeen: '1941-06-20', sourceId: 'military-mission', note: '白俄罗斯方向的重要交通与指挥节点，也是德军合围目标。' },
    { id: 'berlin', name: '柏林', kind: 'hq', coords: [13.4, 52.52], status: '最高统帅部', lastSeen: '1941-06-20', sourceId: 'berlin-press', note: '政治与军事决策中心，公开信号与人事变动可反映意图。' }
  ],
  gaps: [
    { id: 'g1', question: '确切的进攻日期与首轮主攻方向', detail: '迹象一致指向 6 月下旬，但无法确定具体日期；白俄罗斯与乌克兰都可能成为主攻。', request: '加强对边境铁路与集团军指挥所的通信监听，捕捉进攻命令。', unit: 'GC&CS', eta: '12 小时', priority: 'high' },
    { id: 'g2', question: '苏联是否会在战前动员', detail: '莫斯科仍把集结视为施压，边境军区战备程度不明。', request: '通过军事 mission 直接向苏军总参谋部递交判断，并观察动员迹象。', unit: '驻莫斯科军事 mission', eta: '6 小时', priority: 'high' },
    { id: 'g3', question: '日本是否会同时在远东行动', detail: '苏联最担心两线作战，但日本南进意图正在增强。', request: '与远东 Combined Bureau 交换日本舰队动向评估。', unit: 'FECB / SIS', eta: '48 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '6 月下旬发动全面进攻', probability: 80, impact: 'high', evidence: 90, trigger: '边境铁路继续前推；集团军通信进入战役节奏；外交渠道中断。', note: '与部队集结、后勤与政治信号一致，是最可能的情景。', tone: 'base' },
    { id: 's2', label: '以最后通牒迫使苏联让步', probability: 15, impact: 'medium', evidence: 35, trigger: '德国提出领土或资源要求；边境部队停止前推。', note: '无法解释浮桥、卫生列车与机场扩建的规模。', tone: 'risk' },
    { id: 's3', label: '仅在南线有限行动', probability: 5, impact: 'medium', evidence: 15, trigger: '主攻仅指向乌克兰；北线保持防御。', note: '与多方向集结不符，可能性很低。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1941-06-17', label: '铁路与通信异常', prior: 45, posterior: 58, reason: '东线运量与通信管制同时上升，超出正常轮换。' },
    { date: '1941-06-19', label: '照片确认集结规模', prior: 58, posterior: 76, reason: '至少 80 个师与浮桥器材出现在边境，防御解释不再成立。' },
    { date: '1941-06-21', label: '外交与后勤信号汇合', prior: 76, posterior: 85, reason: '撤侨、卫生列车与芬兰协同共同指向数日内的进攻。' }
  ],
  decisions: [
    { id: 'd1', label: '向莫斯科递交最高级别警告', description: '由军事 mission 直接向苏军总参谋部递交判断，附上可披露的证据摘要。', gain: 5, risk: 2, support: 5, recommended: true, note: '警告本身不能阻止进攻，但能争取动员与疏散时间。' },
    { id: 'd2', label: '加速英国自身战备与工业疏散', description: '假定苏联将在数周内参战，调整租借、防空与中东部署。', gain: 4, risk: 2, support: 4, recommended: false, note: '与警告并行，可降低苏联初期失利对全局的冲击。' },
    { id: 'd3', label: '避免公开刺激德国', description: '暂不公开谴责，以免给德国提供开战借口。', gain: 2, risk: 3, support: 2, recommended: false, note: '可能降低外交风险，但会削弱对莫斯科的说服力。' },
    { id: 'd4', label: '准备对苏援助通道', description: '预先规划通过北极航线与伊朗输送物资的路线。', gain: 4, risk: 2, support: 3, recommended: false, note: '一旦开战，援助速度将直接影响东线稳定。' }
  ],
  coverage: [
    { region: '波兰总督府', SIGINT: 3, HUMINT: 2, IMINT: 3, OSINT: 2 },
    { region: '东普鲁士', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 1 },
    { region: '白俄罗斯', SIGINT: 2, HUMINT: 2, IMINT: 1, OSINT: 1 },
    { region: '乌克兰', SIGINT: 2, HUMINT: 2, IMINT: 1, OSINT: 1 },
    { region: '芬兰 / 波罗的海', SIGINT: 2, HUMINT: 3, IMINT: 2, OSINT: 2 },
    { region: '莫斯科', SIGINT: 1, HUMINT: 3, IMINT: 0, OSINT: 2 }
  ],
  hindsight: {
    verdict: '判断正确，警告未能转化为行动',
    outcome: '1941 年 6 月 22 日凌晨，德军发动巴巴罗萨行动。苏军在边境地区遭受重大损失，但苏联最终未被击垮。',
    lesson: '情报判断正确并不等于政策会改变。分析员必须把“对方会不会听”作为评估的一部分，并预判错误判断的代价。'
  }
};
