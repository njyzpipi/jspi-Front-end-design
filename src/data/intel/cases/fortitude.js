export default {
  id: 'fortitude-1944',
  eventIds: ['operation fortitude', 'ultra_d_day_order', 'wa-normandy_b', 'overlord'],
  title: '霸王行动：D 日情报卷宗',
  subtitle: 'SIS 西线科 · 联合情报委员会 · 双十委员会',
  dateLabel: '1944-06-06',
  month: '1944-06',
  cutoff: '1944-06-05T18:00:00Z',
  classification: 'MOST SECRET',
  office: 'SIS 伦敦总部 · 西线情报科',
  recipient: '联合情报委员会 / 盟军远征军最高司令部',
  focus: [0.2, 49.2],
  zoomHeight: 900000,
  summary: '盟军即将在诺曼底登陆。当前最关键的情报问题不是“德军有多少师”，而是“德军认为主攻在哪里”。多个来源显示，德军高层仍把加来视为主要威胁。',
  assessment: {
    headline: '德军仍将加来视为最可能的主攻方向',
    judgment: '我们判断：诺曼底登陆后 72 小时内，德军第 15 集团军大概率不会南调；加来方向的装甲预备队将继续按兵不动。德军可能把诺曼底视为牵制性登陆，直到确认盟军第二梯队方向。',
    probability: 70,
    grade: 'B2',
    confidence: '可能属实',
    updated: '1944-06-05 18:00',
    sourceCount: 6,
    dissent: '海军情报处认为第 15 集团军可能在 48 小时内南调一个师；部分空军判读员认为诺曼底海滩防御强度被低估。'
  },
  indicators: [
    { id: 'fifteenth-static', category: '兵力调动', label: '第 15 集团军呼号稳定，未见战役机动', place: '加来海峡', date: '1944-06-04', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '集团军与军级通信保持日常节奏，铁路调度没有出现南调编组。' },
    { id: 'calais-radar', category: '防御准备', label: '加来沿岸雷达与高炮继续增强', place: '加来海峡', date: '1944-06-03', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示新增雷达站与高炮位，防御重心仍在加来。' },
    { id: 'normandy-rail', category: '交通破坏', label: '诺曼底铁路修复缓慢，德军补给受限', place: '鲁昂—卡昂', date: '1944-06-04', sourceType: 'IMINT', grade: 'A1', status: 'corroborated', note: '盟军轰炸后，塞纳河与卢瓦尔河桥梁多处中断，德军增援需要绕行。' },
    { id: 'resistance-report', category: '抵抗运动', label: '医院与血库征用集中在鲁昂以东', place: '鲁昂', date: '1944-06-03', sourceType: 'RESISTANCE', grade: 'B3', status: 'new', note: '抵抗运动报告德军在鲁昂以东征用医院，诺曼底海岸后方反而较少。' },
    { id: 'garbo-report', category: '欺骗效果', label: '加博报告 FUSAG 仍在英格兰东南集结', place: '伦敦', date: '1944-06-04', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '德军对加博的询问集中在加来方向，说明其情报需求仍被欺骗引导。' },
    { id: 'panzer-south', category: '相反证据', label: '一份来源称第 7 集团军将增援诺曼底', place: '勒芒', date: '1944-06-04', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '来源此前两次报告均夸大德军调动，本次与信号情报不符。' }
  ],
  sources: [
    { id: 'garbo', name: '加博（GARBO）', type: 'HUMINT', reliability: 'B', credibility: 1, status: 'active', lastContact: '1944-06-05 16:00', coords: [-0.13, 51.5], note: '双十委员会控制的双重间谍，在德军眼中拥有一个虚构的子网络。' },
    { id: 'tricycle', name: '三轮车（TRICYCLE）', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1944-06-04 20:00', coords: [-0.13, 51.5], note: '另一名双重间谍，可用于交叉验证德军对欺骗材料的反应。' },
    { id: 'ultra-west', name: 'ULTRA · 西线德军通信', type: 'SIGINT', reliability: 'A', credibility: 1, status: 'active', lastContact: '1944-06-05 17:20', coords: [-0.74, 51.99], note: '可读出德军对登陆方向的判断、装甲师调动与命令。' },
    { id: 'pr-west', name: '盟军照相侦察联队', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-06-05 12:00', coords: [-1.32, 51.62], note: '覆盖法国北部港口、铁路与海滩防御，天气是主要限制。' },
    { id: 'resistance-fr', name: '法国抵抗运动网络', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1944-06-05 08:00', coords: [0.1, 49.4], note: '提供铁路、医院、驻军与物资征用的地面观察。' },
    { id: 'sis-bern', name: 'SIS 伯尔尼站', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-06-04 22:00', coords: [7.45, 46.95], note: '通过中立国渠道获取德军高层意图的间接材料。' }
  ],
  reports: [
    { id: 'f1', sourceId: 'ultra-west', label: '第 15 集团军未动', eventTime: '1944-06-04T12:00:00Z', received: '1944-06-04T16:30:00Z', grade: 'A2', stance: 'supports', verified: true, text: '第 15 集团军通信保持日常节奏，没有出现跨军种机动命令。铁路调度显示，加来方向的装甲师仍在原地维修与补充燃料。', keywords: [{ text: '第15集团军', weight: 5, tone: 'opportunity' }, { text: '加来', weight: 4, tone: 'neutral' }, { text: '装甲师', weight: 3, tone: 'neutral' }] },
    { id: 'f2', sourceId: 'pr-west', label: '加来雷达增强', eventTime: '1944-06-03T10:00:00Z', received: '1944-06-04T12:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '照片判读确认，加来海峡沿岸新增至少三处雷达站与高炮阵地。诺曼底海岸的防御工事仍在扩建，但强度低于加来。', keywords: [{ text: '雷达站', weight: 3, tone: 'threat' }, { text: '加来', weight: 4, tone: 'neutral' }, { text: '诺曼底', weight: 3, tone: 'threat' }] },
    { id: 'f3', sourceId: 'garbo', label: '德军追问 FUSAG', eventTime: '1944-06-04T20:00:00Z', received: '1944-06-05T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '德军通过无线向加博询问英格兰东南的“第一美国集团军群”动向，特别关注巴顿是否仍在多佛附近。加博按计划确认 FUSAG 仍在集结。', keywords: [{ text: 'FUSAG', weight: 5, tone: 'opportunity' }, { text: '巴顿', weight: 3, tone: 'neutral' }, { text: '多佛', weight: 3, tone: 'neutral' }] },
    { id: 'f4', sourceId: 'resistance-fr', label: '鲁昂医院征用', eventTime: '1944-06-03T18:00:00Z', received: '1944-06-05T08:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '抵抗运动报告，德军在鲁昂以东征用医院与血库，诺曼底海岸后方反而较少。铁路员工称，南调军列需要绕行被炸毁的桥梁。', keywords: [{ text: '鲁昂', weight: 3, tone: 'neutral' }, { text: '医院', weight: 2, tone: 'neutral' }, { text: '铁路', weight: 3, tone: 'opportunity' }] },
    { id: 'f5', sourceId: 'ultra-west', label: '西线总司令部的判断', eventTime: '1944-06-05T06:00:00Z', received: '1944-06-05T17:20:00Z', grade: 'A1', stance: 'supports', verified: true, text: '西线总司令部仍把加来列为最可能的主攻方向，认为诺曼底可能是牵制。命令要求第 15 集团军保持现有阵地，未经批准不得南调。', keywords: [{ text: '西线总司令部', weight: 4, tone: 'opportunity' }, { text: '加来', weight: 5, tone: 'opportunity' }, { text: '牵制', weight: 3, tone: 'neutral' }] },
    { id: 'f6', sourceId: 'sis-bern', label: '第 7 集团军增援说法', eventTime: '1944-06-04T18:00:00Z', received: '1944-06-04T22:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '伯尔尼渠道称，第 7 集团军可能把两个师调往诺曼底。该来源此前两次报告均夸大德军调动，本次与 ULTRA 和第 15 集团军的静态迹象不符。', keywords: [{ text: '第7集团军', weight: 3, tone: 'uncertain' }, { text: '诺曼底', weight: 3, tone: 'threat' }, { text: '增援', weight: 2, tone: 'uncertain' }] },
    { id: 'f7', sourceId: 'resistance-fr', label: '诺曼底登陆开始', eventTime: '1944-06-06T06:30:00Z', received: '1944-06-06T07:10:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军已在诺曼底海滩登陆。德军初期的反击规模有限，第 15 集团军仍未南调，欺骗行动初步奏效。', keywords: [{ text: '诺曼底', weight: 5, tone: 'neutral' }, { text: '登陆', weight: 5, tone: 'neutral' }, { text: '第15集团军', weight: 4, tone: 'opportunity' }] }
  ],
  facilities: [
    { id: 'calais', name: '加来海峡防区', kind: 'coast', coords: [1.86, 50.95], status: '防御重心', lastSeen: '1944-06-03', sourceId: 'pr-west', note: '德军第 15 集团军防区，雷达与高炮密度最高，也是欺骗行动希望德军继续相信的主攻方向。' },
    { id: 'normandy', name: '诺曼底海滩', kind: 'coast', coords: [-0.6, 49.34], status: '登陆区', lastSeen: '1944-06-05', sourceId: 'pr-west', note: '盟军实际登陆区，防御强度低于加来，但前沿阵地仍在扩建。' },
    { id: 'le-mans', name: '勒芒第 7 集团军司令部', kind: 'hq', coords: [0.2, 48.0], status: '指挥所', lastSeen: '1944-06-04', sourceId: 'ultra-west', note: '第 7 集团军负责诺曼底与布列塔尼防务，其预备队调动决定反击速度。' },
    { id: 'rouen', name: '鲁昂铁路枢纽', kind: 'rail', coords: [1.1, 49.44], status: '桥梁中断', lastSeen: '1944-06-04', sourceId: 'resistance-fr', note: '塞纳河下游主要铁路节点，桥梁被炸后德军增援需绕行。' },
    { id: 'caen', name: '卡昂', kind: 'city', coords: [-0.37, 49.18], status: '交通枢纽', lastSeen: '1944-06-05', sourceId: 'pr-west', note: '诺曼底登陆后盟军的主要目标之一，也是德军反击的集结地。' },
    { id: 'paris', name: '巴黎德军总部', kind: 'hq', coords: [2.35, 48.86], status: '西线指挥中心', lastSeen: '1944-06-05', sourceId: 'ultra-west', note: '西线德军最高指挥机构所在地，对主攻方向的判断从这里发出。' },
    { id: 'cherbourg', name: '瑟堡港', kind: 'port', coords: [-1.62, 49.64], status: '要塞港', lastSeen: '1944-06-05', sourceId: 'pr-west', note: '科唐坦半岛深水港，盟军急需的补给港口。' }
  ],
  gaps: [
    { id: 'g1', question: '第 15 集团军会在何时南调', detail: '目前通信稳定，但一旦德军确认诺曼底为主攻，装甲师可能在 24–48 小时内南下。', request: '持续监听第 15 集团军与 B 集团军群的跨军种调度，重点捕捉铁路优先权变化。', unit: 'ULTRA / 西线科', eta: '持续', priority: 'high' },
    { id: 'g2', question: '诺曼底海滩防御的真实强度', detail: '照片判读显示防御低于加来，但潮汐、障碍物与火力配系仍不完整。', request: '在登陆前最后窗口进行低空斜照相侦察，重点拍摄奥马哈与犹他海滩。', unit: '盟军照相侦察联队', eta: '6 小时', priority: 'high' },
    { id: 'g3', question: '德军装甲预备队的位置与燃料状态', detail: '第 7 集团军与第 15 集团军的装甲师分散在塞纳河两岸，燃料储备不明。', request: '结合 ULTRA 与抵抗运动报告，绘制装甲师位置与燃料库地图。', unit: '西线科 / 抵抗运动', eta: '18 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '德军继续相信加来是主攻', probability: 65, impact: 'high', evidence: 85, trigger: '第 15 集团军保持不动；西线总司令部继续强调加来；FUSAG 仍被德军追问。', note: '与 ULTRA、加博报告和加来防御增强一致，是最理想情景。', tone: 'base' },
    { id: 's2', label: '德军在 48 小时内南调装甲预备队', probability: 20, impact: 'high', evidence: 40, trigger: '第 15 集团军铁路调度出现南向编组；B 集团军群下达跨集团军命令。', note: '一旦诺曼底被确认主攻，德军可能迅速调整。', tone: 'risk' },
    { id: 's3', label: '德军在诺曼底组织大规模反击', probability: 15, impact: 'high', evidence: 35, trigger: '第 7 集团军装甲师向卡昂集结；燃料与弹药前推。', note: '受铁路破坏与盟军空中优势限制，反击规模可能有限。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1944-06-03', label: '加来防御继续增强', prior: 50, posterior: 58, reason: '照片显示德军把资源继续投向加来。' },
    { date: '1944-06-04', label: '第 15 集团军保持静态', prior: 58, posterior: 66, reason: '通信与铁路调度没有南调迹象。' },
    { date: '1944-06-05', label: '西线总司令部仍判断加来为主攻', prior: 66, posterior: 70, reason: 'ULTRA 读出德军最高层判断，欺骗效果得到确认。' }
  ],
  decisions: [
    { id: 'd1', label: '维持“坚韧行动”欺骗', description: '继续通过加博与 FUSAG 维持加来主攻的假象，不因登陆开始而放松。', gain: 5, risk: 2, support: 5, recommended: true, note: '欺骗的价值在登陆后最高；过早收网会让德军迅速南调。' },
    { id: 'd2', label: '加强对加来雷达与通信的压制', description: '在登陆前后打击加来沿岸雷达站与指挥通信，削弱德军对海峡的感知。', gain: 4, risk: 2, support: 4, recommended: false, note: '能放大欺骗效果，但可能暴露盟军对加来的特别关注。' },
    { id: 'd3', label: '炸毁塞纳河与卢瓦尔河桥梁', description: '切断诺曼底与加来、巴黎之间的铁路与公路增援路线。', gain: 5, risk: 3, support: 4, recommended: false, note: '能迟滞德军反击，但会造成平民伤亡与战后重建负担。' },
    { id: 'd4', label: '提前向抵抗运动下达铁路破坏指令', description: '在登陆前夜启动“绿色计划”，破坏法国铁路网，重点针对南调路线。', gain: 4, risk: 3, support: 2, recommended: false, note: '效果显著，但过早行动会暴露登陆时间。' }
  ],
  coverage: [
    { region: '加来海峡', SIGINT: 3, HUMINT: 2, IMINT: 3, OSINT: 2 },
    { region: '诺曼底', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
    { region: '塞纳河 / 鲁昂', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 1 },
    { region: '巴黎 / 西线总部', SIGINT: 3, HUMINT: 2, IMINT: 0, OSINT: 2 },
    { region: '英格兰东南', SIGINT: 1, HUMINT: 3, IMINT: 1, OSINT: 2 },
    { region: '布列塔尼', SIGINT: 1, HUMINT: 1, IMINT: 2, OSINT: 1 }
  ],
  hindsight: {
    verdict: '欺骗判断正确，诺曼底登陆成功',
    outcome: '1944 年 6 月 6 日，盟军在诺曼底登陆。德军第 15 集团军长期留在加来，装甲预备队调动迟缓，欺骗行动“坚韧”取得显著效果。',
    lesson: '最高价值的情报有时不是“敌人在哪里”，而是“敌人相信什么”。判断敌方认知，并持续验证欺骗是否仍然有效，是情报工作最困难也最关键的部分。'
  }
};
