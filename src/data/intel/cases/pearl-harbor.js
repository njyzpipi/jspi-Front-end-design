export default {
  id: 'pearl-harbor-1941',
  eventIds: ['pearl_harbor_warning', 'wa-pearl_b'],
  title: '珍珠港：太平洋战争预警',
  subtitle: '远东联合情报局 · 英国驻美情报联络组',
  dateLabel: '1941-12-07',
  month: '1941-12',
  cutoff: '1941-12-06T12:00:00Z',
  classification: 'MOST SECRET',
  office: '远东 Combined Bureau · 新加坡',
  recipient: '联合情报委员会 / 美国陆军与海军情报部',
  focus: [-157.95, 21.35],
  zoomHeight: 1200000,
  summary: '日美谈判已接近破裂，日本舰队正在失去常规通信踪迹。战争很可能在数日内爆发；主要打击方向仍不明确，夏威夷是可能性之一，但并非最高。',
  assessment: {
    headline: '日本将在数日内发动战争，首要目标可能是东南亚',
    judgment: '我们判断：日本已进入战争准备的最后阶段，未来 7 天内对美、英、荷属地发动进攻的可能性很高。主要方向更可能是菲律宾与马来亚；对夏威夷的突袭不能排除，但现有迹象不足以把它列为最可能情景。',
    probability: 35,
    grade: 'B3',
    confidence: '可能属实',
    updated: '1941-12-06 10:00',
    sourceCount: 5,
    dissent: '美国海军情报部认为日本舰队仍在本土水域，珍珠港遭突袭的可能性很低；部分英国军官则认为航母失踪本身就是最危险的信号。'
  },
  indicators: [
    { id: 'carriers-missing', category: '舰队动向', label: '日本主力航母失去无线电踪迹', place: '千岛群岛方向', date: '1941-12-04', sourceType: 'SIGINT', grade: 'B2', status: 'new', note: '多艘航母呼号从常规通信网消失，岸台无法定位。' },
    { id: 'diplomatic', category: '外交信号', label: '日本使馆销毁密码本与文件', place: '华盛顿 / 檀香山', date: '1941-12-05', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '多个日本使团焚烧文件，部分家属开始撤离。' },
    { id: 'troop-convoys', category: '兵力调动', label: '日本运输船队向中南半岛与马来亚方向集结', place: '海南岛 / 印度支那', date: '1941-12-04', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '侦察照片显示登陆舰艇与运输船在马公、西贡附近集结。' },
    { id: 'radio-silence', category: '无线电', label: '日本联合舰队呼号整体减少', place: '太平洋', date: '1941-12-05', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '通信量下降不符合训练周期，符合出击前的静默。' },
    { id: 'consular-orders', category: '政治信号', label: '东京要求驻外使团准备最后通牒', place: '东京', date: '1941-12-05', sourceType: 'HUMINT', grade: 'B3', status: 'new', note: '外交渠道获悉，东京要求部分使团在特定时间后销毁剩余密码材料。' },
    { id: 'hawaii-low', category: '相反证据', label: '美国海军判断珍珠港风险较低', place: '华盛顿', date: '1941-12-05', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '美国海军情报部认为日本缺乏远程补给能力，不会冒险攻击夏威夷。' }
  ],
  sources: [
    { id: 'fecb', name: '远东 Combined Bureau', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1941-12-06 09:00', coords: [103.85, 1.29], note: '整合英国在远东的破译与无线电测向资源。' },
    { id: 'us-purple', name: '美国海军 OP-20-G 共享材料', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'delayed', lastContact: '1941-12-05 22:00', coords: [-77.04, 38.9], note: '美方共享的外交密码破译，传递存在时延。' },
    { id: 'consular', name: '英国驻檀香山领事馆', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1941-12-05 18:00', coords: [-157.86, 21.3], note: '可观察港口、机场与日本侨民社区活动。' },
    { id: 'radio-df', name: '太平洋无线电测向网', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-12-06 08:00', coords: [-157.86, 21.3], note: '通过呼号与信号强度变化推断舰队大致方位。' },
    { id: 'press-hawaii', name: '檀香山公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1941-12-05 20:00', coords: [-157.86, 21.3], note: '报纸、港口公告与侨民传闻，需要与信号情报交叉核实。' }
  ],
  reports: [
    { id: 'p1', sourceId: 'radio-df', label: '航母呼号消失', eventTime: '1941-12-04T12:00:00Z', received: '1941-12-05T08:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '日本多艘主力航母的呼号从常规通信网消失，岸台测向无法给出稳定方位。联合舰队主要水面舰艇通信量同步下降。', keywords: [{ text: '航母', weight: 4, tone: 'threat' }, { text: '无线电静默', weight: 3, tone: 'threat' }, { text: '联合舰队', weight: 2, tone: 'neutral' }] },
    { id: 'p2', sourceId: 'fecb', label: '南下登陆编队', eventTime: '1941-12-04T18:00:00Z', received: '1941-12-05T10:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译材料显示，日本陆军与海军正在协调对马来亚与菲律宾的登陆，运输船队在马公与西贡集结。时间窗口指向 12 月 7–8 日。', keywords: [{ text: '马来亚', weight: 4, tone: 'threat' }, { text: '菲律宾', weight: 3, tone: 'threat' }, { text: '登陆', weight: 3, tone: 'threat' }] },
    { id: 'p3', sourceId: 'consular', label: '檀香山日侨撤离', eventTime: '1941-12-05T14:00:00Z', received: '1941-12-05T18:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '日本领事馆焚烧文件，部分侨民家庭开始离岛。港口没有看到日本军舰，但美军舰艇仍密集停泊在珍珠港。', keywords: [{ text: '檀香山', weight: 3, tone: 'uncertain' }, { text: '焚烧文件', weight: 3, tone: 'threat' }, { text: '珍珠港', weight: 2, tone: 'neutral' }] },
    { id: 'p4', sourceId: 'us-purple', label: '最后通牒时间点', eventTime: '1941-12-05T20:00:00Z', received: '1941-12-05T22:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '美方共享的外交破译显示，东京要求驻华盛顿使馆在 12 月 7 日下午前完成最后通牒的准备。具体军事目标未在文中出现。', keywords: [{ text: '最后通牒', weight: 4, tone: 'threat' }, { text: '华盛顿', weight: 2, tone: 'neutral' }, { text: '12月7日', weight: 3, tone: 'threat' }] },
    { id: 'p5', sourceId: 'press-hawaii', label: '美军未提高警戒', eventTime: '1941-12-05T20:00:00Z', received: '1941-12-06T08:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '檀香山报纸仍在讨论周末活动，港内舰艇灯火通明。当地美军没有发布额外警戒，飞机集中在机场一排停放。', keywords: [{ text: '警戒', weight: 3, tone: 'uncertain' }, { text: '机场', weight: 2, tone: 'neutral' }, { text: '周末', weight: 1, tone: 'neutral' }] },
    { id: 'p6', sourceId: 'us-purple', label: '美方认为夏威夷风险低', eventTime: '1941-12-05T16:00:00Z', received: '1941-12-05T22:30:00Z', grade: 'B3', stance: 'contradicts', verified: true, text: '美国海军情报部评估认为，日本缺乏远程补给与海上加油能力，对夏威夷发动突袭的可能性很低，主要威胁仍在菲律宾与马来亚。', keywords: [{ text: '夏威夷', weight: 3, tone: 'uncertain' }, { text: '补给', weight: 2, tone: 'neutral' }, { text: '菲律宾', weight: 2, tone: 'threat' }] },
    { id: 'p7', sourceId: 'consular', label: '第一波空袭', eventTime: '1941-12-07T18:00:00Z', received: '1941-12-07T18:20:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '日本舰载机正在攻击珍珠港，战列舰与机场遭到集中打击。此前所有关于航母失踪的判断得到证实。', keywords: [{ text: '珍珠港', weight: 5, tone: 'threat' }, { text: '空袭', weight: 5, tone: 'threat' }, { text: '舰载机', weight: 4, tone: 'threat' }] }
  ],
  facilities: [
    { id: 'pearl', name: '珍珠港海军基地', kind: 'port', coords: [-157.95, 21.35], status: '舰队密集停泊', lastSeen: '1941-12-05', sourceId: 'consular', note: '美国太平洋舰队主要锚地，战列舰与巡洋舰集中停泊。' },
    { id: 'hickam', name: '希卡姆机场', kind: 'airfield', coords: [-157.92, 21.33], status: '飞机密集排放', lastSeen: '1941-12-05', sourceId: 'press-hawaii', note: '陆军航空队主要机场，飞机为防破坏而集中停放。' },
    { id: 'ford', name: '福特岛海军航空站', kind: 'airfield', coords: [-157.96, 21.36], status: '正常运作', lastSeen: '1941-12-05', sourceId: 'consular', note: '港内航空站，是舰载机与巡逻机的基地。' },
    { id: 'kaneohe', name: '卡内奥赫湾航空站', kind: 'airfield', coords: [-157.82, 21.45], status: '未确认', lastSeen: '1941-12-05', sourceId: 'press-hawaii', note: '夏威夷东侧的水上飞机基地，易受低空突袭。' },
    { id: 'hitokappu', name: '单冠湾', kind: 'port', coords: [147.0, 44.0], status: '航母可能集结地', lastSeen: '1941-12-03', sourceId: 'radio-df', note: '日本航母编队可能的出发锚地，位于千岛群岛。' },
    { id: 'saigon', name: '西贡', kind: 'hq', coords: [106.7, 10.78], status: '南下部队集结', lastSeen: '1941-12-04', sourceId: 'fecb', note: '日本陆军与海军在印度支那的指挥与集结中心。' }
  ],
  gaps: [
    { id: 'g1', question: '失踪的日本航母究竟在哪里', detail: '无线电静默使测向无法给出稳定方位，可能在本土、千岛群岛或太平洋中部。', request: '扩大测向网搜索范围，重点关注千岛群岛与马绍尔群岛方向。', unit: '太平洋测向网', eta: '24 小时', priority: 'high' },
    { id: 'g2', question: '日本是否具备对夏威夷的远程补给能力', detail: '美国海军认为不可能，但日本可能使用海上加油与商船改装补给。', request: '核查日本油轮与补给船动向，评估远程突袭的续航能力。', unit: 'FECB / ONI', eta: '48 小时', priority: 'high' },
    { id: 'g3', question: '夏威夷驻军的实际警戒状态', detail: '公开迹象显示警戒很低，但缺少美军内部确认。', request: '通过驻檀香山领事馆与海军联络官确认港口与机场警戒等级。', unit: 'SIS 檀香山', eta: '12 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '进攻菲律宾与马来亚', probability: 50, impact: 'high', evidence: 80, trigger: '运输船队继续向中南半岛与菲律宾方向移动；登陆编队出现。', note: '与破译材料、船队集结和外交时间表最一致。', tone: 'base' },
    { id: 's2', label: '突袭珍珠港', probability: 30, impact: 'high', evidence: 45, trigger: '日本航母在夏威夷以北出现；美军警戒未提升。', note: '航母失踪与远程补给能力是关键未知数。', tone: 'risk' },
    { id: 's3', label: '进攻苏联远东', probability: 20, impact: 'medium', evidence: 25, trigger: '关东军向满洲东部集结；北太平洋航运异常。', note: '可以解释部分舰队调动，但与南下船队集结不符。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1941-12-04', label: '航母失去踪迹', prior: 30, posterior: 42, reason: '主力航母静默通常意味着出击准备，但方位未知。' },
    { date: '1941-12-05', label: '外交与船队信号汇合', prior: 42, posterior: 55, reason: '最后通牒时间表与南下登陆编队同时出现。' },
    { date: '1941-12-06', label: '美方判断夏威夷风险低', prior: 55, posterior: 45, reason: '盟军内部对夏威夷的判断分歧，降低了对该情景的权重。' }
  ],
  decisions: [
    { id: 'd1', label: '向华盛顿与夏威夷发出最高级别预警', description: '把航母失踪、最后通牒时间表与船队集结合并成一份简明预警，直接送达美国海军作战部与夏威夷军区。', gain: 5, risk: 1, support: 5, recommended: true, note: '预警内容必须区分“战争在即”与“夏威夷是目标”两种判断，避免被整体否定。' },
    { id: 'd2', label: '建议太平洋舰队分散停泊', description: '建议美军把战列舰与航母分散到外港与备用锚地，降低一次突袭的损失。', gain: 5, risk: 2, support: 3, recommended: false, note: '能显著降低损失，但涉及美军指挥权，英方只能建议。' },
    { id: 'd3', label: '加强夏威夷与菲律宾防空警戒', description: '提高机场与港口的防空等级，分散飞机并加强低空巡逻。', gain: 4, risk: 1, support: 4, recommended: false, note: '成本低，对两种主要情景都有帮助。' },
    { id: 'd4', label: '优先增援马来亚与新加坡', description: '把有限资源投入英属远东，准备应对南下进攻。', gain: 4, risk: 3, support: 4, recommended: false, note: '符合最高概率情景，但会削弱其他方向的灵活性。' }
  ],
  coverage: [
    { region: '夏威夷', SIGINT: 2, HUMINT: 2, IMINT: 1, OSINT: 3 },
    { region: '菲律宾', SIGINT: 2, HUMINT: 1, IMINT: 2, OSINT: 1 },
    { region: '马来亚 / 新加坡', SIGINT: 3, HUMINT: 2, IMINT: 2, OSINT: 2 },
    { region: '印度支那', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 2 },
    { region: '日本本土 / 千岛', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 1 }
  ],
  hindsight: {
    verdict: '战争判断正确，目标判断分散',
    outcome: '1941 年 12 月 7 日，日本舰载机突袭珍珠港，美国太平洋舰队遭受重创。同一时期，日军进攻马来亚、菲律宾与香港。',
    lesson: '“战争在即”与“敌人在哪里”是两个不同问题。预警若不能把最危险的情景说清楚，接收方很容易用概率最低的理由把它搁置。'
  }
};
