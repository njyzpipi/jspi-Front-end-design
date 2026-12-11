export default {
  id: 'weserubung-1940',
  eventIds: ['operation_weserubung', 'wa-german_occupation_of_norway_b', 'wa-norwegian_campaign_b', 'wa-german_invasion_of_denmark_b'],
  title: '威悉演习：挪威入侵预警',
  subtitle: 'SIS 奥斯陆站与海军情报处 · 北欧方向',
  dateLabel: '1940-04-09',
  month: '1940-04',
  cutoff: '1940-04-08T12:00:00Z',
  classification: 'MOST SECRET',
  office: 'SIS 伦敦总部 · 北欧科',
  recipient: '联合情报委员会 / 海军部 / 战时内阁',
  focus: [10.2, 59.4],
  zoomHeight: 1900000,
  summary: '德国海军与运输船正在波罗的海港口集结。多个独立来源指向挪威主要港口，入侵可能在未来数日内开始，丹麦很可能同时被卷入。',
  assessment: {
    headline: '德军正集结力量，挪威极可能在数日内遭到入侵',
    judgment: '我们判断：德国将以海空联合突击夺取奥斯陆、卑尔根、特隆赫姆与纳尔维克，行动可能在未来 3–7 天内开始；丹麦很可能在同一行动中被占领。',
    probability: 78,
    grade: 'B2',
    confidence: '可能属实',
    updated: '1940-04-07 22:00',
    sourceCount: 5,
    dissent: '海军部作战处认为主要威胁仍在北海航线，挪威登陆可能只是牵制行动；外交部则担心抢先行动会把瑞典推向德国。'
  },
  indicators: [
    { id: 'kiel-loading', category: '兵力调动', label: '基尔与威廉港出现第 21 集团军部队登船', place: '德国波罗的海港口', date: '1940-04-05', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '运输船甲板出现山地部队装备，港口铁路运量比前一周增加约四成。' },
    { id: 'north-sea-ships', category: '海军活动', label: '巡洋舰与运输船编队向北航行', place: '北海中部', date: '1940-04-06', sourceType: 'IMINT', grade: 'B2', status: 'new', note: '侦察机在挪威外海发现至少一支由巡洋舰掩护的运输编队。' },
    { id: 'fornebu-fuel', category: '后勤准备', label: '福内布机场增加燃料与防空部署', place: '奥斯陆', date: '1940-04-04', sourceType: 'HUMINT', grade: 'B3', status: 'corroborated', note: '机场外围新增高射炮位，附近医院接到接收伤员的预备通知。' },
    { id: 'oslo-files', category: '政治信号', label: '德国使馆要求销毁非必要文件', place: '奥斯陆', date: '1940-04-06', sourceType: 'OSINT', grade: 'B2', status: 'new', note: '使馆夜间焚烧文件，家属开始分批离城。' },
    { id: 'baltic-radio', category: '无线电', label: '波罗的海海军呼号数量上升，部分单位静默', place: '基尔', date: '1940-04-05', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '多个通常活跃的岸台停止例行联络，符合战役集结前的通信管制。' },
    { id: 'britain-feint', category: '相反证据', label: '一份来源称集结针对英国而非挪威', place: '柏林', date: '1940-04-06', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '来源此前两次报告均未兑现，本次内容与海军通信不符。' }
  ],
  sources: [
    { id: 'sis-oslo', name: 'SIS 奥斯陆站', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1940-04-07 09:20', coords: [10.75, 59.91], note: '以商务掩护运作，能接触港口与机场后勤人员。' },
    { id: 'naval-attache', name: '驻斯德哥尔摩海军武官处', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1940-04-07 11:00', coords: [18.07, 59.33], note: '与瑞典海军军官保持非正式接触，对德国海军动向判断较稳。' },
    { id: 'gc-cs-navy', name: 'GC&CS · 德军海军通信', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-04-07 23:40', coords: [-0.74, 51.99], note: '恩尼格玛部分破译，可读出港口、护航与通信管制指令。' },
    { id: 'pr-2', name: '第 2 照相侦察中队', type: 'IMINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1940-04-07 16:00', coords: [-3.09, 58.44], note: '北海天气恶劣，侦察窗口有限，判读结果晚于飞行数小时。' },
    { id: 'nordic-press', name: '北欧报刊与广播', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1940-04-07 20:30', coords: [18.07, 59.33], note: '可提供港口管制、征用与疏散等公开迹象，容易被宣传干扰。' }
  ],
  reports: [
    { id: 'w1', sourceId: 'gc-cs-navy', label: '海军通信管制', eventTime: '1940-04-05T18:00:00Z', received: '1940-04-05T23:40:00Z', grade: 'A2', stance: 'supports', verified: true, text: '德军海军集团群通信量明显上升，基尔与威廉港多个岸台转入管制。命令提到“北方行动”的运输与护航编组，〔来源保护〕。', keywords: [{ text: '基尔', weight: 3, tone: 'threat' }, { text: '登船', weight: 3, tone: 'threat' }, { text: '第21集团军', weight: 2, tone: 'neutral' }] },
    { id: 'w2', sourceId: 'sis-oslo', label: '奥斯陆机场备战', eventTime: '1940-04-04T12:00:00Z', received: '1940-04-07T09:20:00Z', grade: 'B2', stance: 'supports', verified: true, text: '福内布机场新增高射炮位，燃料车夜间进出频繁；两家医院接到接收伤员的预备通知。港口领航员被要求随时待命。', keywords: [{ text: '奥斯陆', weight: 3, tone: 'threat' }, { text: '燃料', weight: 2, tone: 'neutral' }, { text: '防空', weight: 2, tone: 'neutral' }] },
    { id: 'w3', sourceId: 'pr-2', label: '北海运输编队', eventTime: '1940-04-06T10:00:00Z', received: '1940-04-07T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察照片显示挪威外海有一支由巡洋舰掩护的运输编队，航向东北偏北。天气导致部分画幅模糊，无法确认登陆部队规模。', keywords: [{ text: '北海', weight: 3, tone: 'threat' }, { text: '运输船', weight: 3, tone: 'threat' }, { text: '巡洋舰', weight: 2, tone: 'neutral' }] },
    { id: 'w4', sourceId: 'naval-attache', label: '丹麦海峡动向', eventTime: '1940-04-06T16:00:00Z', received: '1940-04-07T11:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '瑞典海军方面认为德军可能同时封锁丹麦海峡；没有看到大规模登陆舰艇，但多艘商船被征用。', keywords: [{ text: '丹麦', weight: 2, tone: 'uncertain' }, { text: '海峡', weight: 2, tone: 'neutral' }, { text: '商船', weight: 1, tone: 'neutral' }] },
    { id: 'w5', sourceId: 'nordic-press', label: '瑞典报纸称目标为英国', eventTime: '1940-04-07T12:00:00Z', received: '1940-04-07T20:30:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '一家斯德哥尔摩晨报援引“柏林消息人士”称，集结是为了对英国实施封锁，挪威方向只是牵制。该报此前多次转载德国官方口径。', keywords: [{ text: '英国', weight: 2, tone: 'uncertain' }, { text: '牵制', weight: 2, tone: 'uncertain' }] },
    { id: 'w6', sourceId: 'naval-attache', label: '丹麦边境集结', eventTime: '1940-04-06T08:00:00Z', received: '1940-04-07T18:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '驻弗伦斯堡的观察员报告，德国步兵与装甲部队正在丹麦边境以北集结，多处口岸停止民用通行。丹麦军队尚未全面动员，哥本哈根仍在观望。', keywords: [{ text: '丹麦', weight: 3, tone: 'threat' }, { text: '边境', weight: 2, tone: 'threat' }, { text: '装甲部队', weight: 2, tone: 'threat' }, { text: '动员', weight: 2, tone: 'uncertain' }] },
    { id: 'w7', sourceId: 'nordic-press', label: '瑞典港口征用商船', eventTime: '1940-04-07T09:00:00Z', received: '1940-04-07T21:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '瑞典港口代理称，多艘德国商船被征用并装上燃料与军用物资，船员接到前往挪威沿岸的命令。挪威方向出现大规模登陆准备。', keywords: [{ text: '征用', weight: 2, tone: 'uncertain' }, { text: '挪威', weight: 3, tone: 'threat' }, { text: '燃料', weight: 2, tone: 'neutral' }, { text: '登陆', weight: 3, tone: 'threat' }] },
    { id: 'w8', sourceId: 'sis-oslo', label: '德军进入奥斯陆峡湾', eventTime: '1940-04-08T23:00:00Z', received: '1940-04-09T06:00:00Z', grade: 'B2', stance: 'supports', verified: true, late: true, text: '多艘德国军舰已进入奥斯陆峡湾，海岸炮台未有效拦截。卑尔根与特隆赫姆同时报告外海发现舰影。〔来源保护〕', keywords: [{ text: '奥斯陆峡湾', weight: 4, tone: 'threat' }, { text: '登陆', weight: 4, tone: 'threat' }, { text: '纳尔维克', weight: 2, tone: 'threat' }] }
  ],
  facilities: [
    { id: 'fornebu', name: '福内布机场', kind: 'airfield', coords: [10.62, 59.9], status: '加强警戒', lastSeen: '1940-04-04', sourceId: 'sis-oslo', note: '奥斯陆主要机场，德军若夺取可迅速投送空降部队。' },
    { id: 'oslo-fjord', name: '奥斯陆峡湾炮台', kind: 'coast', coords: [10.6, 59.7], status: '战备等级不明', lastSeen: '1940-04-06', sourceId: 'sis-oslo', note: '峡湾入口的岸防炮台决定德军舰队能否直抵首都。' },
    { id: 'bergen', name: '卑尔根港', kind: 'port', coords: [5.32, 60.39], status: '舰影报告', lastSeen: '1940-04-08', sourceId: 'pr-2', note: '西海岸主要港口，可停靠巡洋舰与运输船。' },
    { id: 'trondheim', name: '特隆赫姆机场', kind: 'airfield', coords: [10.4, 63.43], status: '未确认', lastSeen: '1940-04-07', sourceId: 'pr-2', note: '控制挪威中部，可起降远程侦察机。' },
    { id: 'narvik', name: '纳尔维克港', kind: 'port', coords: [17.43, 68.44], status: '冬季铁矿石出口港', lastSeen: '1940-04-07', sourceId: 'naval-attache', note: '瑞典铁矿石经此出海，对德国战时工业至关重要。' },
    { id: 'kiel', name: '基尔海军基地', kind: 'port', coords: [10.13, 54.32], status: '集结中', lastSeen: '1940-04-05', sourceId: 'gc-cs-navy', note: '登船与护航编组的主要出发港。' }
  ],
  gaps: [
    { id: 'g1', question: '具体登陆日期与第一波目标港口', detail: '通信只提到“北方行动”，没有读出 D 日；挪威沿岸多个港口都可能是首波目标。', request: '加强对基尔与威廉港的照相侦察，重点拍摄运输船甲板与护航编队。', unit: '第 2 照相侦察中队', eta: '24 小时', priority: 'high' },
    { id: 'g2', question: '德国空军在挪威方向的可用兵力', detail: '不清楚德军能否同时压制奥斯陆与卑尔根。', request: '监听挪威南部机场的无线电与地面引导频率。', unit: 'GC&CS', eta: '12 小时', priority: 'medium' },
    { id: 'g3', question: '丹麦是否会抵抗', detail: '哥本哈根方面没有明确作战意图，丹麦军队动员程度未知。', request: '通过驻哥本哈根使馆武官确认丹麦总司令部态度。', unit: '外交部 / SIS', eta: '18 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '挪威与丹麦同时遭入侵', probability: 75, impact: 'high', evidence: 85, trigger: '运输编队继续向东北航行；奥斯陆与卑尔根同时出现舰影。', note: '最符合现有通信、港口与后勤迹象。', tone: 'base' },
    { id: 's2', label: '仅占领丹麦，挪威方向为牵制', probability: 15, impact: 'medium', evidence: 35, trigger: '运输编队转向日德兰半岛；挪威港口恢复常态。', note: '可以解释部分集结，但无法解释纳尔维克方向的燃料准备。', tone: 'risk' },
    { id: 's3', label: '集结取消或推迟', probability: 10, impact: 'low', evidence: 20, trigger: '舰船返回母港；通信管制解除。', note: '天气与政治压力都可能造成推迟，但目前没有迹象。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1940-04-05', label: '海军通信异常', prior: 35, posterior: 48, reason: '通信管制与登船迹象出现，但尚缺地面确认。' },
    { date: '1940-04-06', label: '侦察发现运输编队', prior: 48, posterior: 66, reason: '北海编队与挪威方向一致，目标开始收窄。' },
    { date: '1940-04-07', label: '奥斯陆与港口迹象汇合', prior: 66, posterior: 78, reason: '机场、医院与领航员准备共同指向登陆。' }
  ],
  decisions: [
    { id: 'd1', label: '增援挪威并布设雷障', description: '向纳尔维克与特隆赫姆增派步兵，同时在挪威沿岸布设雷障，争取迟滞登陆。', gain: 4, risk: 3, support: 4, recommended: true, note: '能在德军登陆前建立有限抵抗，但兵力不足以守住所有港口。' },
    { id: 'd2', label: '抢先占领纳尔维克', description: '在德军之前派兵登陆纳尔维克，控制铁矿石出口港。', gain: 4, risk: 5, support: 2, recommended: false, note: '战略价值高，但会分散兵力，并可能被解读为主动扩大战争。' },
    { id: 'd3', label: '外交警告与撤侨', description: '向挪威与丹麦发出正式警告，同时撤离侨民与关键人员。', gain: 2, risk: 1, support: 4, recommended: false, note: '成本低，但不能阻止入侵；可作为军事准备的掩护。' },
    { id: 'd4', label: '维持北海封锁', description: '不改变主舰队部署，继续以北海封锁为主要任务。', gain: 2, risk: 4, support: 2, recommended: false, note: '符合海军部主流判断，但会错过挪威方向的预警窗口。' }
  ],
  coverage: [
    { region: '奥斯陆', SIGINT: 2, HUMINT: 3, IMINT: 1, OSINT: 3 },
    { region: '卑尔根', SIGINT: 1, HUMINT: 2, IMINT: 2, OSINT: 2 },
    { region: '特隆赫姆', SIGINT: 1, HUMINT: 1, IMINT: 2, OSINT: 1 },
    { region: '纳尔维克', SIGINT: 1, HUMINT: 2, IMINT: 1, OSINT: 2 },
    { region: '丹麦海峡', SIGINT: 3, HUMINT: 2, IMINT: 2, OSINT: 2 },
    { region: '基尔 / 威廉港', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 1 }
  ],
  hindsight: {
    verdict: '方向判断正确，时间窗口偏窄',
    outcome: '德军于 1940 年 4 月 9 日同时入侵丹麦与挪威。奥斯陆、卑尔根、特隆赫姆与纳尔维克在首日遭到突击；盟军随后在挪威登陆，但未能夺回全部港口。',
    lesson: '多源迹象已经足够支持预警，真正不足的是决策速度与兵力准备。预警的价值取决于接收方能否在窗口内行动。'
  }
};
