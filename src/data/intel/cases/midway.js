export default {
  id: 'midway-1942',
  eventIds: ['magic_midway', 'wa-midway_b'],
  title: '中途岛：舰队决战前的破译',
  subtitle: '珍珠港 HYPO 站 · 英国远东联络组',
  dateLabel: '1942-06-04',
  month: '1942-06',
  cutoff: '1942-06-03T12:00:00Z',
  classification: 'TOP SECRET',
  office: '太平洋舰队情报处 · 珍珠港',
  recipient: '太平洋舰队司令部 / 联合情报委员会',
  focus: [-177.37, 28.21],
  zoomHeight: 1800000,
  summary: '日本联合舰队正在集结，目标代号“AF”已被确认是中途岛。美军有机会在敌方兵力分散时实施伏击，但航母数量与维修状态仍是关键变量。',
  assessment: {
    headline: '日本主攻方向为中途岛，美军可争取伏击窗口',
    judgment: '我们判断：日本联合舰队将以航母机动部队为主力进攻中途岛，阿留申方向为牵制。进攻时间可能在 6 月 4–5 日。美军若集中三艘航母于中途岛东北，有机会在日军分兵时取得局部优势。',
    probability: 80,
    grade: 'A2',
    confidence: '很可能属实',
    updated: '1942-06-03 10:00',
    sourceCount: 5,
    dissent: '部分参谋认为日军可能同时进攻夏威夷，主张把航母留在珍珠港附近；维修部门则担心约克城号无法在期限内恢复。'
  },
  indicators: [
    { id: 'af-confirmed', category: '密码破译', label: '“AF”被确认指中途岛', place: '珍珠港', date: '1942-06-01', sourceType: 'SIGINT', grade: 'A1', status: 'corroborated', note: '中途岛以淡水设备故障发报后，日军通信中出现对应反应。' },
    { id: 'carrier-radio', category: '舰队动向', label: '日本航母部队通信量上升后转入静默', place: '太平洋中部', date: '1942-06-02', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '呼号消失前的位置指向中途岛西北。' },
    { id: 'truk-convoy', category: '兵力调动', label: '特鲁克与塞班出现运输船集结', place: '加罗林群岛', date: '1942-06-01', sourceType: 'IMINT', grade: 'B2', status: 'new', note: '登陆部队与护航舰艇正在装载，规模符合一个中型岛屿进攻。' },
    { id: 'aleutians', category: '牵制行动', label: '日本舰队向阿留申方向派出分遣队', place: '北太平洋', date: '1942-06-02', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '分遣队规模较小，更像牵制而非主攻。' },
    { id: 'pow-midway', category: '战俘供词', label: '被俘日军飞行员提到“AF”', place: '珊瑚海', date: '1942-05-30', sourceType: 'POW', grade: 'B3', status: 'new', note: '供词零散，但与破译材料方向一致。' },
    { id: 'hawaii-invasion', category: '相反证据', label: '一份评估认为日军可能进攻夏威夷', place: '华盛顿', date: '1942-06-02', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '该评估无法解释阿留申分遣队与中途岛登陆编队的规模。' }
  ],
  sources: [
    { id: 'hypo', name: 'HYPO 站 · 珍珠港', type: 'SIGINT', reliability: 'A', credibility: 1, status: 'active', lastContact: '1942-06-03 09:00', coords: [-157.95, 21.35], note: '太平洋舰队主要破译单位，负责日本海军 JN-25 密码。' },
    { id: 'fecb-pacific', name: '英国远东 Combined Bureau', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-06-02 22:00', coords: [103.85, 1.29], note: '共享日本海军通信与测向结果，补充印度洋方向。' },
    { id: 'radio-df-pacific', name: '太平洋测向网', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-06-03 06:00', coords: [-157.95, 21.35], note: '通过呼号与信号强度推断航母大致方位。' },
    { id: 'pr-midway', name: '第 7 侦察中队', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-06-03 07:00', coords: [-177.37, 28.21], note: '从中途岛起飞的 PBY 巡逻机，负责搜索西北方向。' },
    { id: 'pow-coral', name: '珊瑚海战俘审讯', type: 'POW', reliability: 'C', credibility: 3, status: 'active', lastContact: '1942-05-30 18:00', coords: [147.0, -10.0], note: '战俘供词零散，但可与破译材料互相校验。' }
  ],
  reports: [
    { id: 'm1', sourceId: 'hypo', label: 'AF 指向中途岛', eventTime: '1942-06-01T12:00:00Z', received: '1942-06-01T20:00:00Z', grade: 'A1', stance: 'supports', verified: true, text: 'JN-25 破译显示，日军要求“AF”报告淡水设备状况。中途岛按预设发出缺水电报后，日军通信中随即出现“AF 缺水”的转述，目标确认。', keywords: [{ text: 'AF', weight: 5, tone: 'threat' }, { text: '中途岛', weight: 5, tone: 'threat' }, { text: '淡水', weight: 2, tone: 'neutral' }] },
    { id: 'm2', sourceId: 'radio-df-pacific', label: '航母静默前的位置', eventTime: '1942-06-02T08:00:00Z', received: '1942-06-02T14:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '日本航母部队在转入静默前的测向方位指向中途岛西北，距离约 1,000 海里。通信量在静默前明显上升。', keywords: [{ text: '航母', weight: 4, tone: 'threat' }, { text: '静默', weight: 3, tone: 'threat' }, { text: '中途岛', weight: 3, tone: 'threat' }] },
    { id: 'm3', sourceId: 'pr-midway', label: '登陆编队集结', eventTime: '1942-06-01T10:00:00Z', received: '1942-06-02T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察照片显示特鲁克与塞班有运输船与护航舰艇集结，装载规模符合一个岛屿登陆战。中途岛环礁的防御工事仍在加固。', keywords: [{ text: '运输船', weight: 3, tone: 'threat' }, { text: '登陆', weight: 4, tone: 'threat' }, { text: '特鲁克', weight: 2, tone: 'neutral' }] },
    { id: 'm4', sourceId: 'fecb-pacific', label: '阿留申牵制', eventTime: '1942-06-02T18:00:00Z', received: '1942-06-02T22:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '日本北方分遣队向阿留申方向移动，规模有限。该行动很可能用于牵制美军，使其分散航母。', keywords: [{ text: '阿留申', weight: 3, tone: 'uncertain' }, { text: '牵制', weight: 3, tone: 'neutral' }, { text: '分遣队', weight: 2, tone: 'neutral' }] },
    { id: 'm5', sourceId: 'pow-coral', label: '战俘提到 AF', eventTime: '1942-05-30T12:00:00Z', received: '1942-05-30T18:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '珊瑚海被俘飞行员在闲谈中提到“AF 行动”，但无法说明具体地点。供词与破译方向一致，单独不足以定案。', keywords: [{ text: '战俘', weight: 2, tone: 'neutral' }, { text: 'AF', weight: 2, tone: 'uncertain' }] },
    { id: 'm6', sourceId: 'hypo', label: '日军分兵计划', eventTime: '1942-06-03T04:00:00Z', received: '1942-06-03T09:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译材料显示，日本舰队将分成多个编队：航母机动部队、登陆编队与主力舰队之间距离较大。若美军集中兵力，可在局部形成优势。', keywords: [{ text: '分兵', weight: 4, tone: 'opportunity' }, { text: '航母', weight: 3, tone: 'threat' }, { text: '编队', weight: 2, tone: 'neutral' }] },
    { id: 'm7', sourceId: 'radio-df-pacific', label: '中途岛遭空袭', eventTime: '1942-06-04T06:30:00Z', received: '1942-06-04T06:40:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '日军舰载机正在空袭中途岛，位置与破译预测基本一致。美军航母已进入伏击阵位。', keywords: [{ text: '空袭', weight: 5, tone: 'threat' }, { text: '中途岛', weight: 5, tone: 'threat' }, { text: '航母', weight: 3, tone: 'neutral' }] }
  ],
  facilities: [
    { id: 'midway', name: '中途岛环礁', kind: 'airfield', coords: [-177.37, 28.21], status: '加固防御', lastSeen: '1942-06-03', sourceId: 'pr-midway', note: '美军前进基地，跑道与水上飞机设施是日军首要打击目标。' },
    { id: 'truk', name: '特鲁克海军基地', kind: 'port', coords: [151.8, 7.4], status: '运输船集结', lastSeen: '1942-06-01', sourceId: 'pr-midway', note: '日本联合舰队在中太平洋的主要锚地与补给中心。' },
    { id: 'saipan', name: '塞班岛', kind: 'airfield', coords: [145.75, 15.18], status: '登陆部队装载', lastSeen: '1942-06-01', sourceId: 'pr-midway', note: '日本陆军登陆编队的主要出发地之一。' },
    { id: 'pearl', name: '珍珠港', kind: 'port', coords: [-157.95, 21.35], status: '航母紧急维修', lastSeen: '1942-06-03', sourceId: 'hypo', note: '约克城号受损后正在抢修，能否及时出航决定美军航母数量。' },
    { id: 'dutch-harbor', name: '荷兰港', kind: 'port', coords: [-166.54, 53.89], status: '阿留申方向警戒', lastSeen: '1942-06-02', sourceId: 'fecb-pacific', note: '阿留申群岛主要基地，日军牵制行动的可能目标。' }
  ],
  gaps: [
    { id: 'g1', question: '日本航母的确切位置与编队间距', detail: '测向只能给出大致方位，无法确认航母与登陆编队之间的距离。', request: '增加中途岛西北方向的 PBY 巡逻密度，重点搜索 300 海里扇区。', unit: '第 7 侦察中队', eta: '12 小时', priority: 'high' },
    { id: 'g2', question: '约克城号能否在 72 小时内恢复作战', detail: '维修部门估计需要 90 天，但太平洋舰队要求限期抢修。', request: '每日报告抢修进度与可用舰载机数量。', unit: '珍珠港海军船厂', eta: '持续', priority: 'high' },
    { id: 'g3', question: '日军是否还有第二支航母部队', detail: '破译材料提到多个编队，但无法确认是否包括未出动的航母。', request: '继续监听日本海军航空队呼号，核对航母舰载机单位。', unit: 'HYPO / FECB', eta: '24 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '主攻中途岛，阿留申为牵制', probability: 75, impact: 'high', evidence: 90, trigger: 'AF 确认；航母向中途岛西北集中；登陆编队装载。', note: '破译、测向与照片三者一致。', tone: 'base' },
    { id: 's2', label: '主攻阿留申，中途岛为牵制', probability: 15, impact: 'medium', evidence: 25, trigger: '北方分遣队规模扩大；中途岛方向只有佯动。', note: '与航母主力位置和登陆编队规模不符。', tone: 'risk' },
    { id: 's3', label: '进攻夏威夷', probability: 10, impact: 'high', evidence: 15, trigger: '日军航母向瓦胡岛接近；珍珠港外海出现补给船。', note: '需要远超当前观察到的后勤规模。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1942-06-01', label: 'AF 确认', prior: 55, posterior: 72, reason: '中途岛发报测试得到日军回应，目标代号被锁定。' },
    { date: '1942-06-02', label: '航母方位与集结', prior: 72, posterior: 80, reason: '测向与运输船集结共同指向中途岛。' },
    { date: '1942-06-03', label: '分兵计划确认', prior: 80, posterior: 84, reason: '日军编队间距较大，伏击窗口出现。' }
  ],
  decisions: [
    { id: 'd1', label: '集中航母于中途岛东北伏击', description: '把企业号、大黄蜂号与抢修后的约克城号部署在中途岛东北，等待日军航母进入打击范围。', gain: 5, risk: 4, support: 5, recommended: true, note: '利用日军分兵与情报优势，但航母数量仍处于劣势，容错空间很小。' },
    { id: 'd2', label: '增援中途岛防御', description: '向中途岛增派战斗机、高炮与燃料，延长其抵抗时间。', gain: 4, risk: 1, support: 4, recommended: false, note: '能拖住日军登陆编队，为航母争取时间。' },
    { id: 'd3', label: '保留航母保卫夏威夷', description: '不冒险前出，把航母留在珍珠港附近等待日军下一步行动。', gain: 2, risk: 2, support: 2, recommended: false, note: '避免航母损失，但会放弃伏击窗口。' },
    { id: 'd4', label: '限期抢修约克城号', description: '动员珍珠港船厂 72 小时抢修约克城号，使其赶上决战。', gain: 5, risk: 3, support: 4, recommended: false, note: '增加一艘航母，但维修不足可能带来损管风险。' }
  ],
  coverage: [
    { region: '中途岛', SIGINT: 3, HUMINT: 1, IMINT: 3, OSINT: 1 },
    { region: '太平洋中部', SIGINT: 3, HUMINT: 0, IMINT: 2, OSINT: 1 },
    { region: '特鲁克 / 塞班', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 1 },
    { region: '阿留申', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 1 },
    { region: '珍珠港', SIGINT: 3, HUMINT: 2, IMINT: 1, OSINT: 2 }
  ],
  hindsight: {
    verdict: '判断与部署均正确',
    outcome: '1942 年 6 月 4 日，美军航母在中途岛东北伏击日本机动部队，击沉四艘日本航母，取得太平洋战争的转折性胜利。',
    lesson: '情报优势只有转化为兵力集中才有价值。中途岛的胜利来自破译、测向、照片与维修保障的共同作用。'
  }
};
