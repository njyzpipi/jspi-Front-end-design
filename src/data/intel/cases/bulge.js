export default {
  id: 'bulge-1944',
  eventIds: ['bulge_intel_failure', 'wa-bulge_b'],
  title: '阿登反击：一次被低估的进攻',
  subtitle: '第 12 集团军群情报处 · 盟军远征军最高司令部',
  dateLabel: '1944-12-16',
  month: '1944-12',
  cutoff: '1944-12-15T12:00:00Z',
  classification: 'SECRET',
  office: '第 12 集团军群 · 情报处',
  recipient: '盟军远征军最高司令部 / 第 12 集团军群',
  focus: [5.8, 50.2],
  zoomHeight: 900000,
  summary: '阿登方向出现德军装甲部队调动与无线电静默。多数分析员认为德军已无力发动大规模战略反击；少数迹象提示，一场有限但仍然危险的进攻正在准备。',
  assessment: {
    headline: '阿登方向风险上升，但大规模攻势仍被判断为不太可能',
    judgment: '我们判断：德军可能在阿登方向发动局部反击，以打击盟军防线薄弱地段并争取时间。发动类似 1940 年规模的大规模攻势的可能性较低，但现有证据不足以完全排除。',
    probability: 35,
    grade: 'C3',
    confidence: '存疑',
    updated: '1944-12-15 10:00',
    sourceCount: 5,
    dissent: '第 12 集团军群部分参谋认为德军装甲部队缺油、缺兵，最多只能发动局部反击；第 1 集团军情报处则警告，阿登方向的无线电静默与战俘口供不应被忽视。'
  },
  indicators: [
    { id: 'panzer-move', category: '兵力调动', label: '党卫装甲师向阿登方向移动', place: '科隆—艾费尔', date: '1944-12-12', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片与铁路报告显示，装甲师从科隆方向向西调动，部分单位夜间行军。' },
    { id: 'radio-silence', category: '无线电', label: '阿登正面德军通信异常安静', place: '艾费尔', date: '1944-12-13', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '军级通信量下降，部分师级单位停止例行联络，符合进攻前静默。' },
    { id: 'pow-rumor', category: '战俘供词', label: '战俘提到“大规模进攻”与“安特卫普”', place: '阿登前线', date: '1944-12-14', sourceType: 'POW', grade: 'B3', status: 'new', note: '多名战俘在分别审讯中提到冬季攻势，但细节矛盾，未获重视。' },
    { id: 'fuel-dumps', category: '后勤', label: '德军在后方集中燃料与弹药', place: '莱茵兰', date: '1944-12-11', sourceType: 'IMINT', grade: 'B2', status: 'new', note: '照片显示铁路侧线与油库活动增加，但规模不足以支撑长距离进攻。' },
    { id: 'weather', category: '天气', label: '坏天气将限制盟军空中侦察与空中支援', place: '阿登', date: '1944-12-15', sourceType: 'OSINT', grade: 'A2', status: 'corroborated', note: '低云与雾雪预报持续数日，德军可能利用天气窗口发动进攻。' },
    { id: 'no-reserve', category: '相反证据', label: '德军战略预备队已耗尽', place: '柏林', date: '1944-12-14', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '盟军高层普遍认为德军在东线压力下已无战略预备队，无法发动大规模攻势。' }
  ],
  sources: [
    { id: 'ultra-west', name: 'ULTRA · 西线德军通信', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'silent', lastContact: '1944-12-12 22:00', coords: [-0.74, 51.99], note: '阿登正面德军转入静默，ULTRA 暂时无法提供直接证据。' },
    { id: 'patrols', name: '前线巡逻与观察哨', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1944-12-15 06:00', coords: [5.8, 50.2], note: '巡逻队报告德军阵地活动增加、车辆声音与灯光异常。' },
    { id: 'pow-interrogation', name: '战俘审讯组', type: 'POW', reliability: 'B', credibility: 3, status: 'active', lastContact: '1944-12-14 20:00', coords: [5.8, 50.2], note: '战俘口供零散，但多名战俘提到冬季攻势。' },
    { id: 'pr-weather', name: '战术照相侦察', type: 'IMINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1944-12-14 12:00', coords: [4.4, 51.22], note: '低云与雾雪导致侦察窗口有限，照片覆盖不完整。' },
    { id: 'resistance-be', name: '比利时抵抗运动', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1944-12-13 18:00', coords: [4.4, 51.22], note: '铁路员工报告德军军列向西调动，但无法确认部队番号。' }
  ],
  reports: [
    { id: 'a1', sourceId: 'resistance-be', label: '装甲师夜间西调', eventTime: '1944-12-12T20:00:00Z', received: '1944-12-13T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '比利时铁路员工报告，多列德军装甲车辆在夜间向西调动，部分列车关闭车灯。调动方向指向艾费尔与阿登。', keywords: [{ text: '装甲师', weight: 4, tone: 'threat' }, { text: '阿登', weight: 4, tone: 'threat' }, { text: '夜间调动', weight: 3, tone: 'threat' }] },
    { id: 'a2', sourceId: 'patrols', label: '前线异常安静', eventTime: '1944-12-14T22:00:00Z', received: '1944-12-15T06:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '巡逻队报告德军阵地异常安静，但能听到车辆与履带声。前沿灯光减少，部分观察哨发现新的炮兵阵地。', keywords: [{ text: '巡逻', weight: 3, tone: 'uncertain' }, { text: '履带声', weight: 3, tone: 'threat' }, { text: '炮兵', weight: 2, tone: 'threat' }] },
    { id: 'a3', sourceId: 'pow-interrogation', label: '战俘提到安特卫普', eventTime: '1944-12-14T18:00:00Z', received: '1944-12-14T20:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '一名战俘称所在部队将参加“冬季攻势”，目标是安特卫普；另一名战俘则说只是换防。口供矛盾，但多名战俘都提到大规模炮火准备。', keywords: [{ text: '安特卫普', weight: 4, tone: 'threat' }, { text: '冬季攻势', weight: 4, tone: 'threat' }, { text: '战俘', weight: 2, tone: 'uncertain' }] },
    { id: 'a4', sourceId: 'pr-weather', label: '侦察覆盖不足', eventTime: '1944-12-14T10:00:00Z', received: '1944-12-14T12:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '低云与雾雪使照相侦察无法覆盖阿登纵深，德军集结区被天气遮蔽。已请求天气转好后优先侦察艾费尔。', keywords: [{ text: '天气', weight: 3, tone: 'uncertain' }, { text: '侦察', weight: 2, tone: 'neutral' }, { text: '艾费尔', weight: 3, tone: 'threat' }] },
    { id: 'a5', sourceId: 'ultra-west', label: 'ULTRA 静默', eventTime: '1944-12-12T22:00:00Z', received: '1944-12-12T22:30:00Z', grade: 'A2', stance: 'neutral', verified: true, text: '阿登正面德军军级通信量显著下降，部分师级单位停止例行联络。没有读到进攻命令，但静默本身符合战役准备。', keywords: [{ text: '静默', weight: 4, tone: 'threat' }, { text: '通信', weight: 3, tone: 'neutral' }, { text: '战役准备', weight: 3, tone: 'threat' }] },
    { id: 'a6', sourceId: 'pow-interrogation', label: '高层判断德军已无预备队', eventTime: '1944-12-14T12:00:00Z', received: '1944-12-14T16:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '盟军高层情报评估认为，德军在东线压力下已无战略预备队，阿登方向的调动更可能是防御调整。该判断压低了战俘口供的权重。', keywords: [{ text: '战略预备队', weight: 4, tone: 'uncertain' }, { text: '防御调整', weight: 3, tone: 'uncertain' }, { text: '高层判断', weight: 3, tone: 'neutral' }] },
    { id: 'a7', sourceId: 'patrols', label: '德军开始炮击', eventTime: '1944-12-16T05:30:00Z', received: '1944-12-16T05:40:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '德军在阿登全线开始大规模炮击，装甲部队随后出击。此前被低估的进攻已经开始。', keywords: [{ text: '炮击', weight: 5, tone: 'threat' }, { text: '阿登', weight: 5, tone: 'threat' }, { text: '装甲部队', weight: 4, tone: 'threat' }] }
  ],
  facilities: [
    { id: 'bastogne', name: '巴斯托涅', kind: 'city', coords: [5.72, 50.0], status: '公路枢纽', lastSeen: '1944-12-15', sourceId: 'patrols', note: '阿登公路网的关键节点，守住它可阻断德军推进。' },
    { id: 'st-vith', name: '圣维特', kind: 'rail', coords: [6.12, 50.28], status: '铁路节点', lastSeen: '1944-12-15', sourceId: 'patrols', note: '阿登东部铁路与公路交汇处，是德军进攻的必经之路。' },
    { id: 'antwerp', name: '安特卫普港', kind: 'port', coords: [4.4, 51.22], status: '盟军主要补给港', lastSeen: '1944-12-15', sourceId: 'resistance-be', note: '盟军补给命脉，也是德军冬季攻势的最终目标之一。' },
    { id: 'cologne', name: '科隆', kind: 'rail', coords: [6.96, 50.94], status: '德军集结枢纽', lastSeen: '1944-12-12', sourceId: 'resistance-be', note: '莱茵兰主要铁路枢纽，装甲师由此向西调动。' },
    { id: 'ardennes', name: '阿登森林', kind: 'coast', coords: [5.5, 50.2], status: '防线薄弱地段', lastSeen: '1944-12-15', sourceId: 'patrols', note: '地形复杂、道路稀少，盟军防线在此相对薄弱。' }
  ],
  gaps: [
    { id: 'g1', question: '德军进攻的规模与目标', detail: '战俘提到安特卫普，但缺乏部队番号、兵力与时间表。', request: '加强前线巡逻与战俘分别审讯，重点核对师级番号与炮兵部署。', unit: '第 12 集团军群情报处', eta: '12 小时', priority: 'high' },
    { id: 'g2', question: '阿登纵深装甲部队的位置', detail: '天气导致照相侦察无法覆盖艾费尔集结区。', request: '天气转好后立即侦察科隆—艾费尔铁路与公路，统计装甲车辆。', unit: '战术照相侦察', eta: '视天气', priority: 'high' },
    { id: 'g3', question: '德军燃料与弹药储备', detail: '照片显示油库活动增加，但规模不足以支撑长距离进攻。', request: '结合铁路运量与油库照片，评估德军可持续推进距离。', unit: '盟军远征军最高司令部情报处', eta: '24 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '局部反击，有限目标', probability: 55, impact: 'medium', evidence: 60, trigger: '德军在阿登发动有限炮击与步兵突击，装甲部队随后跟进。', note: '符合多数分析员对德军实力的判断。', tone: 'base' },
    { id: 's2', label: '大规模攻势，目标安特卫普', probability: 35, impact: 'high', evidence: 45, trigger: '装甲师集中突击；战俘口供一致；德军利用坏天气窗口。', note: '被低估的情景，但迹象正在增加。', tone: 'risk' },
    { id: 's3', label: '没有进攻，只是防御调整', probability: 10, impact: 'low', evidence: 20, trigger: '德军部队转入防御；通信恢复常态。', note: '与无线电静默、装甲师西调不符。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1944-12-12', label: '装甲师西调', prior: 20, posterior: 28, reason: '铁路与照片显示德军在集结，但规模不明。' },
    { date: '1944-12-14', label: '战俘与巡逻迹象', prior: 28, posterior: 35, reason: '口供与前线异常增加，但被高层判断压低。' },
    { date: '1944-12-15', label: '天气窗口与无线电静默', prior: 35, posterior: 42, reason: '坏天气与静默同时出现，风险继续上升。' }
  ],
  decisions: [
    { id: 'd1', label: '加强阿登前线巡逻与警戒', description: '增加夜间巡逻、观察哨与反装甲预备队，要求前线部队报告任何异常。', gain: 4, risk: 1, support: 5, recommended: true, note: '成本低，能提前发现进攻并争取反应时间。' },
    { id: 'd2', label: '把预备队前移至阿登后方', description: '把装甲与反装甲预备队部署在巴斯托涅、圣维特后方，准备堵住突破口。', gain: 5, risk: 2, support: 3, recommended: false, note: '能加快反应，但会削弱其他方向的机动能力。' },
    { id: 'd3', label: '保护安特卫普与补给线', description: '加强安特卫普周边防空与地面防御，确保盟军主要补给港安全。', gain: 4, risk: 2, support: 4, recommended: false, note: '安特卫普是德军战略目标，保护它是底线任务。' },
    { id: 'd4', label: '维持现有判断，不调整部署', description: '继续认为德军已无战略预备队，把资源优先用于进攻作战。', gain: 2, risk: 5, support: 1, recommended: false, note: '与后来实际发生的阿登攻势相冲突，是最危险的选择。' }
  ],
  coverage: [
    { region: '阿登前线', SIGINT: 1, HUMINT: 3, IMINT: 1, OSINT: 1 },
    { region: '艾费尔集结区', SIGINT: 1, HUMINT: 1, IMINT: 1, OSINT: 0 },
    { region: '科隆 / 莱茵兰', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 1 },
    { region: '巴斯托涅 / 圣维特', SIGINT: 1, HUMINT: 3, IMINT: 1, OSINT: 1 },
    { region: '安特卫普', SIGINT: 1, HUMINT: 2, IMINT: 1, OSINT: 2 },
    { region: '柏林 / 最高统帅部', SIGINT: 2, HUMINT: 1, IMINT: 0, OSINT: 1 }
  ],
  hindsight: {
    verdict: '严重低估，预警失败',
    outcome: '1944 年 12 月 16 日，德军在阿登发动大规模攻势，盟军一度措手不及。巴斯托涅被围，但最终被守住；德军未能夺取安特卫普。',
    lesson: '过度依赖单一来源会制造盲区。ULTRA 静默本应提高警惕，而不是降低判断；当高层的战略假设与前线迹象冲突时，必须让迹象获得独立权重。'
  }
};
