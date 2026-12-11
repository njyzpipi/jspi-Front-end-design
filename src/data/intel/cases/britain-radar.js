export default {
  id: 'britain-radar-1940',
  eventIds: ['battle_of_britain_intel', 'bob-005', 'wa-battle_of_britain_b'],
  title: '不列颠空战：雷达链与入侵判断',
  subtitle: '战斗机司令部 / Y 军种 / 联合情报委员会',
  dateLabel: '1940-09-15',
  month: '1940-09',
  cutoff: '1940-09-14T18:00:00Z',
  classification: 'SECRET',
  office: 'SIS 伦敦总部 · 空军情报科',
  recipient: '战斗机司令部 / 战时内阁',
  focus: [1.1, 51.1],
  zoomHeight: 620000,
  summary: '德国空军正把打击重点转向伦敦与雷达站。入侵的前提仍是夺取制空权；目前海峡对岸的登陆准备尚不足以支撑大规模渡海。',
  assessment: {
    headline: '入侵短期内不太可能，但雷达链正被系统性削弱',
    judgment: '我们判断：德军在未来 30 天内发动大规模渡海入侵的可能性较低；其当前目标是耗尽战斗机司令部，并为入侵创造条件。若雷达链持续受损且机场被压制，入侵风险将迅速上升。',
    probability: 25,
    grade: 'B2',
    confidence: '可能属实',
    updated: '1940-09-14 17:00',
    sourceCount: 5,
    dissent: '海军部认为加来与敦刻尔克的驳船集结已经达到入侵规模，主张把入侵警报维持在最高等级。'
  },
  indicators: [
    { id: 'ventnor-hit', category: '雷达链', label: '文特诺雷达站再次遭俯冲轰炸', place: '怀特岛', date: '1940-09-12', sourceType: 'SIGINT', grade: 'A1', status: 'corroborated', note: '发射塔与接收机房受损，南海岸出现低空探测缺口，抢修队已到位。' },
    { id: 'london-shift', category: '空袭目标', label: '德军编队转向伦敦，机场压力短暂下降', place: '泰晤士河口', date: '1940-09-13', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '轰炸机编队航向由机场转向首都，战斗机司令部的机场修复窗口扩大。' },
    { id: 'barges', category: '登陆准备', label: '加来与敦刻尔克驳船数量继续增加', place: '加来海峡', date: '1940-09-11', sourceType: 'IMINT', grade: 'B2', status: 'new', note: '照片显示驳船集中在港口与运河，但缺少自航能力与护航舰艇。' },
    { id: 'pow-interrogation', category: '战俘供词', label: '被俘飞行员称入侵训练尚未完成', place: '肯特', date: '1940-09-10', sourceType: 'POW', grade: 'B3', status: 'corroborated', note: '多名战俘提到空勤人员仍在进行海上目标训练，未接到入侵协同指令。' },
    { id: 'rescue-exercise', category: '海上活动', label: '德军在海峡举行救援与登陆演练', place: '布洛涅', date: '1940-09-09', sourceType: 'OSINT', grade: 'C3', status: 'new', note: '当地报纸与渔民报告夜间演练，规模有限，更像是战备检查。' },
    { id: 'navy-alarm', category: '相反证据', label: '海军部认为驳船集结已达入侵规模', place: '伦敦', date: '1940-09-13', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '海军部作战处把驳船数量与 1940 年 7 月的评估对比，认为已具备渡海条件。' }
  ],
  sources: [
    { id: 'chain-home', name: 'Chain Home 雷达网', type: 'SIGINT', reliability: 'A', credibility: 1, status: 'active', lastContact: '1940-09-14 16:40', coords: [1.42, 52.0], note: '本土链式雷达提供远程预警，站点受损会直接影响拦截效率。' },
    { id: 'y-service', name: 'Y 军种无线电监听', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-09-14 15:10', coords: [0.1, 51.5], note: '监听德军空军与海军呼号，可判断编队集结与航线。' },
    { id: 'pow-luftwaffe', name: '空军战俘审讯组', type: 'POW', reliability: 'B', credibility: 3, status: 'active', lastContact: '1940-09-12 18:00', coords: [-0.13, 51.5], note: '结合飞行日志、救生装备与口供判断训练阶段。' },
    { id: 'pr-1', name: '第 1 照相侦察中队', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1940-09-13 12:00', coords: [-1.32, 51.62], note: '负责法国北部港口与机场的高空侦察。' },
    { id: 'home-guard', name: '海岸观察与地方报告', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1940-09-13 21:00', coords: [1.31, 51.13], note: '海岸观察哨与渔民报告可补充低空活动，但需要交叉核实。' }
  ],
  reports: [
    { id: 'b1', sourceId: 'chain-home', label: '文特诺探测缺口', eventTime: '1940-09-12T09:30:00Z', received: '1940-09-12T11:00:00Z', grade: 'A1', stance: 'supports', verified: true, text: '文特诺站发射与接收设备受损，南海岸低空覆盖出现约 40 公里缺口。备用移动站已开始架设，预计 48 小时恢复。', keywords: [{ text: '雷达站', weight: 4, tone: 'threat' }, { text: '南海岸', weight: 2, tone: 'neutral' }, { text: '抢修', weight: 2, tone: 'opportunity' }] },
    { id: 'b2', sourceId: 'y-service', label: '编队转向伦敦', eventTime: '1940-09-13T14:00:00Z', received: '1940-09-13T14:25:00Z', grade: 'A2', stance: 'supports', verified: true, text: '德军轰炸机编队航向由机场群转向泰晤士河口，护航战斗机数量增加。无线电中多次出现“目标伦敦”的引导指令。', keywords: [{ text: '伦敦', weight: 4, tone: 'threat' }, { text: '编队', weight: 2, tone: 'neutral' }, { text: '护航', weight: 2, tone: 'neutral' }] },
    { id: 'b3', sourceId: 'pr-1', label: '加来驳船集结', eventTime: '1940-09-11T11:00:00Z', received: '1940-09-13T12:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '加来、敦刻尔克与布洛涅港内驳船数量增加，但多数没有动力，也未见配套的登陆舰与护航编队。港口防空火力有所增强。', keywords: [{ text: '加来', weight: 4, tone: 'threat' }, { text: '驳船', weight: 3, tone: 'uncertain' }, { text: '港口', weight: 2, tone: 'neutral' }] },
    { id: 'b4', sourceId: 'pow-luftwaffe', label: '飞行员称训练未完成', eventTime: '1940-09-10T18:00:00Z', received: '1940-09-12T18:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '被俘轰炸机飞行员称，部队仍在进行海上目标识别与夜间编队训练，尚未接到与海军协同的指令。供词与其他战俘基本一致。', keywords: [{ text: '战俘', weight: 3, tone: 'neutral' }, { text: '训练', weight: 3, tone: 'uncertain' }, { text: '协同', weight: 2, tone: 'neutral' }] },
    { id: 'b5', sourceId: 'home-guard', label: '海峡夜间演练', eventTime: '1940-09-09T22:00:00Z', received: '1940-09-13T21:00:00Z', grade: 'C3', stance: 'neutral', verified: false, text: '渔民报告布洛涅外海有探照灯与小型船只活动，持续约两小时。没有看到大型运输船或登陆艇。', keywords: [{ text: '海峡', weight: 2, tone: 'neutral' }, { text: '演练', weight: 2, tone: 'uncertain' }] },
    { id: 'b6', sourceId: 'y-service', label: '入侵指挥网仍平静', eventTime: '1940-09-14T08:00:00Z', received: '1940-09-14T15:10:00Z', grade: 'A2', stance: 'contradicts', verified: true, text: '德军渡海指挥网没有出现预期的密集调度；海军护航编队呼号仍按训练节奏活动。与海军部“入侵在即”的判断不一致。', keywords: [{ text: '指挥网', weight: 3, tone: 'opportunity' }, { text: '护航', weight: 2, tone: 'neutral' }, { text: '训练', weight: 2, tone: 'neutral' }] },
    { id: 'b7', sourceId: 'chain-home', label: '德军编队被拦截', eventTime: '1940-09-15T12:00:00Z', received: '1940-09-15T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '德军白昼编队在伦敦上空遭到集中拦截，损失严重。海峡对岸没有出现登陆编队，入侵警报随后降级。', keywords: [{ text: '拦截', weight: 4, tone: 'opportunity' }, { text: '伦敦', weight: 3, tone: 'neutral' }, { text: '入侵警报', weight: 3, tone: 'opportunity' }] }
  ],
  facilities: [
    { id: 'dover-radar', name: '多佛 Chain Home 站', kind: 'radar', coords: [1.31, 51.13], status: '运作中', lastSeen: '1940-09-14', sourceId: 'chain-home', note: '覆盖加来海峡，是预警德军编队的第一道线。' },
    { id: 'pevensey', name: '佩文西雷达站', kind: 'radar', coords: [0.34, 50.82], status: '受损后恢复', lastSeen: '1940-09-13', sourceId: 'chain-home', note: '南海岸低空覆盖的关键节点。' },
    { id: 'ventnor', name: '文特诺雷达站', kind: 'radar', coords: [-1.23, 50.6], status: '抢修中', lastSeen: '1940-09-12', sourceId: 'chain-home', note: '怀特岛站点，受损时会出现南海岸探测缺口。' },
    { id: 'calais', name: '加来港', kind: 'port', coords: [1.86, 50.95], status: '驳船集结', lastSeen: '1940-09-11', sourceId: 'pr-1', note: '距离多佛仅 34 公里，是入侵编队最可能的出发港。' },
    { id: 'wissant', name: '维桑机场', kind: 'airfield', coords: [1.66, 50.89], status: '战斗机进驻', lastSeen: '1940-09-13', sourceId: 'pr-1', note: '德军战斗机前出机场，用于掩护海峡上空编队。' },
    { id: 'abbeville', name: '阿布维尔机场群', kind: 'airfield', coords: [1.83, 50.11], status: '轰炸机集结', lastSeen: '1940-09-12', sourceId: 'pr-1', note: '轰炸机主要出发基地，跑道与弹药库是打击重点。' }
  ],
  gaps: [
    { id: 'g1', question: '德军是否已确定入侵日期', detail: '通信中没有出现跨军种的登陆协同指令，无法确认“海狮”是否进入执行阶段。', request: '继续监听渡海指挥网与港口调度，重点捕捉跨军种呼叫。', unit: 'Y 军种', eta: '持续', priority: 'high' },
    { id: 'g2', question: '雷达链在持续打击下的最低运作水平', detail: '文特诺受损后，南海岸低空覆盖仍不完整。', request: '评估移动雷达与备用站的补盲能力，优先保护多佛与佩文西。', unit: '战斗机司令部', eta: '48 小时', priority: 'high' },
    { id: 'g3', question: '德军登陆舰艇的实际可用数量', detail: '驳船数量增加，但缺少自航与护航能力，真实运力不明。', request: '对加来与敦刻尔克进行低空斜照相侦察，统计可自航船只。', unit: '第 1 照相侦察中队', eta: '24 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '持续空袭消耗战斗机司令部', probability: 55, impact: 'high', evidence: 80, trigger: '德军继续打击机场与雷达站；伦敦空袭规模扩大。', note: '最符合当前编队航线与雷达站受袭模式。', tone: 'base' },
    { id: 's2', label: '在夺取制空权后发动渡海入侵', probability: 25, impact: 'high', evidence: 45, trigger: '雷达链大面积瘫痪；港口出现跨军种登陆协同通信。', note: '需要出现目前尚未观察到的渡海指挥迹象。', tone: 'risk' },
    { id: 's3', label: '转入夜间战略轰炸', probability: 20, impact: 'medium', evidence: 40, trigger: '德军轰炸机改装夜间导航设备；白昼编队减少。', note: '可以解释伦敦方向空袭增加，但与雷达站打击并行。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1940-09-10', label: '雷达站连续受袭', prior: 30, posterior: 38, reason: '德军显然把雷达链视为目标，入侵准备仍需制空权。' },
    { date: '1940-09-12', label: '文特诺出现缺口', prior: 38, posterior: 46, reason: '南海岸覆盖下降，若持续将削弱拦截效率。' },
    { date: '1940-09-14', label: '渡海指挥网平静', prior: 46, posterior: 25, reason: '缺少跨军种登陆协同，驳船也不具备自航能力。' }
  ],
  decisions: [
    { id: 'd1', label: '优先保护雷达链与指挥系统', description: '把雷达站、 Fighter Command 指挥所与通信节点列为最高防护优先级，部署移动雷达补盲。', gain: 5, risk: 2, support: 5, recommended: true, note: '雷达与指挥体系是拦截效率的核心，损失会放大德军空袭效果。' },
    { id: 'd2', label: '分散机场并保留预备队', description: '把战斗机分散到卫星机场，保留一支完整中队用于对付可能的入侵编队。', gain: 4, risk: 2, support: 4, recommended: false, note: '能降低机场被压制的风险，但会牺牲部分拦截集中度。' },
    { id: 'd3', label: '提高入侵警报等级', description: '按海军部判断，把海峡警报提升到最高等级并启动反登陆部署。', gain: 2, risk: 3, support: 2, recommended: false, note: '可缩短反应时间，但会造成部队疲劳并挤占空防资源。' },
    { id: 'd4', label: '加强对加来港口的夜间轰炸', description: '打击驳船、港口设施与运河闸门，直接削弱渡海运力。', gain: 4, risk: 3, support: 4, recommended: false, note: '能迟滞入侵准备，但夜间轰炸精度有限，可能造成平民伤亡。' }
  ],
  coverage: [
    { region: '多佛海峡', SIGINT: 3, HUMINT: 2, IMINT: 3, OSINT: 3 },
    { region: '南海岸', SIGINT: 3, HUMINT: 2, IMINT: 2, OSINT: 2 },
    { region: '加来 / 布洛涅', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 2 },
    { region: '伦敦', SIGINT: 3, HUMINT: 3, IMINT: 1, OSINT: 3 },
    { region: '法国北部机场', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 1 }
  ],
  hindsight: {
    verdict: '判断基本正确，入侵警报一度过高',
    outcome: '德国未能取得制空权，“海狮”行动被无限期推迟。9 月 15 日的大规模空战成为不列颠空战的转折点。',
    lesson: '雷达与指挥体系的价值不只在技术，而在于把预警转化为拦截。对驳船数量的过度解读则说明：可见的准备工作不等于可执行的作战能力。'
  }
};
