import { kw } from './shared.js';

// 西线五案：色当、敦刻尔克、迪耶普、诺曼底与市场花园。
// 每案都围绕一个可被战后事实检验的核心判断，报告时间严格早于知识截止，
// 只有最后一份“事后报告”越过截止线，用于复盘章节。
export const westernFrontCases = [
  {
    id: 'fall-gelb-1940',
    eventIds: ['wa-battle_of_sedan_1940_b', 'cdb-486', 'wa-battle_of_hannut_b'],
    title: '法国战役：色当突破前的方向判断',
    subtitle: '法国第二局 · 英国 MI14',
    dateLabel: '1940-05-13',
    month: '1940-05',
    cutoff: '1940-05-12T12:00:00Z',
    classification: 'SECRET',
    office: 'Deuxième Bureau · 巴黎',
    recipient: '法国陆军总司令部 / 英国远征军情报处',
    focus: [4.94, 49.7],
    zoomHeight: 1200000,
    summary: '德军正在阿登方向集结桥梁器材与摩托化纵队，但巴黎仍倾向于把主攻放在比利时中部。色当是一个被看见、却没有被排到第一位的方向。',
    assessment: {
      headline: '德军主攻仍可能在比利时中部，阿登—色当是危险但次要的选项',
      judgment: '我们判断：德军将在 5 月中旬越过比利时边境，主攻指向布鲁塞尔—安特卫普方向；阿登方向的兵力和浮桥器材明显增加，色当存在被突破的可能，但现有证据不足以证明那是主攻。',
      probability: 30,
      grade: 'B3',
      confidence: '可能属实',
      updated: '1940-05-12 09:00',
      sourceCount: 6,
      dissent: '英国 MI14 认为阿登方向的浮桥纵队规模异常，足以支撑一次集团军级突破；法国第二局则担心这是声东击西。'
    },
    indicators: [
      { id: 'ardennes-rail', category: '兵力调动', label: '阿登方向铁路运力连续三夜上升', place: '特里尔—卢森堡', date: '1940-05-10T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '夜间车次超过平日两倍，车厢以平板车和工程器材为主。' },
      { id: 'pontoon', category: '工程器材', label: '德军浮桥纵队向马斯河靠近', place: '色当以东', date: '1940-05-10T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '铁路终点出现可快速架设的舟桥组件。' },
      { id: 'border-screen', category: '战术迹象', label: '比利时边境只留下薄弱屏护', place: '阿登东部', date: '1940-05-10T00:00:00Z', sourceType: 'IMINT', grade: 'B3', status: 'new', note: '侦察照片显示前沿阵地兵力稀少，主力可能留在后方待机。' },
      { id: 'motor-columns', category: '兵力调动', label: '卢森堡方向出现长距离摩托化纵队', place: '卢森堡', date: '1940-05-10T00:00:00Z', sourceType: 'OSINT', grade: 'C3', status: 'corroborated', note: '公路观察站记录到连续数小时的装甲与卡车纵队。' },
      { id: 'belgium-bias', category: '相反证据', label: '法军情报仍把主攻放在比利时中部', place: '巴黎', date: '1940-05-11T00:00:00Z', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '第二局认为阿登地形不适合大规模装甲部队展开。' },
      { id: 'air-recon', category: '空中侦察', label: '德国空军侦察重点转向马斯河渡口', place: '色当', date: '1940-05-11T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'new', note: '侦察机呼号与航线集中在色当—迪南一段。' }
    ],
    sources: [
      { id: 'fr-2b', name: '法国第二局', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1940-05-12T09:00:00Z', coords: [2.35, 48.86], note: '法国陆军情报中枢，掌握驻外武官与前线汇报。' },
      { id: 'brit-mi14', name: '英国 MI14', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1940-05-12T08:00:00Z', coords: [-0.12, 51.5], note: '整合空中侦察与无线电监听，对阿登方向更敏感。' },
      { id: 'bel-sgr', name: '比利时军事情报', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1940-05-11T20:00:00Z', coords: [4.35, 50.85], note: '边境观察与航空照片，掌握德军前沿兵力密度。' },
      { id: 'lux-station', name: '卢森堡观察站', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1940-05-11T18:00:00Z', coords: [6.13, 49.61], note: '公路与铁路观察，能记录纵队规模和方向。' },
      { id: 'luft-sig', name: '德国空军通信监听', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1940-05-11T22:00:00Z', coords: [13.4, 52.52], note: '从呼号与机场调度推断侦察重点，传递存在时延。' },
      { id: 'paris-press', name: '巴黎公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1940-05-11T16:00:00Z', coords: [2.35, 48.86], note: '报纸、铁路公告与难民传闻，需要与图像情报交叉核实。' }
    ],
    reports: [
      { id: 'fg1', sourceId: 'luft-sig', label: '阿登方向夜间车次异常', eventTime: '1940-05-09T22:00:00Z', received: '1940-05-10T06:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '特里尔至卢森堡一线连续三夜出现额外军列，平板车比例明显上升，车厢装载工程器材与装甲车辆。', keywords: [kw('阿登', 'threat'), kw('铁路'), kw('装甲', 'threat')] },
      { id: 'fg2', sourceId: 'brit-mi14', label: '浮桥纵队向马斯河靠近', eventTime: '1940-05-10T08:00:00Z', received: '1940-05-10T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '空中侦察发现德军舟桥组件在色当以东集结，配套工兵车辆沿公路向前推进。按规模判断，可支撑一次军级渡河。', keywords: [kw('浮桥', 'threat'), kw('工兵'), kw('马斯河', 'threat')] },
      { id: 'fg3', sourceId: 'bel-sgr', label: '边境屏护兵力薄弱', eventTime: '1940-05-10T10:00:00Z', received: '1940-05-10T18:00:00Z', grade: 'B3', stance: 'supports', verified: true, text: '阿登东部前沿只看到少量警戒部队，主力阵地后方有大片空地。照片无法确认德军主力位置，但屏护厚度不足以阻挡装甲突击。', keywords: [kw('边境'), kw('装甲', 'threat'), kw('侦察')] },
      { id: 'fg4', sourceId: 'lux-station', label: '摩托化纵队穿过卢森堡', eventTime: '1940-05-10T12:00:00Z', received: '1940-05-10T20:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '观察站记录到连续数小时的摩托化纵队，车辆间距紧密，方向指向马斯河。部分观察员认为规模超过演习。', keywords: [kw('摩托化'), kw('阿登', 'threat'), kw('马斯河', 'threat')] },
      { id: 'fg5', sourceId: 'fr-2b', label: '第二局坚持比利时中部为主攻', eventTime: '1940-05-11T08:00:00Z', received: '1940-05-11T10:00:00Z', grade: 'B3', stance: 'contradicts', verified: true, text: '第二局评估认为，阿登森林道路狭窄，不利于大规模装甲部队展开；德军最可能仍以比利时中部为主攻，阿登方向是牵制。', keywords: [kw('比利时'), kw('主攻', 'uncertain'), kw('判断')] },
      { id: 'fg6', sourceId: 'luft-sig', label: '空军侦察重点转向色当', eventTime: '1940-05-11T14:00:00Z', received: '1940-05-11T22:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '德国空军侦察机呼号与航线集中在色当—迪南段，反复拍摄渡口和公路节点。侦察强度与主攻准备相符。', keywords: [kw('色当', 'threat'), kw('侦察'), kw('空袭', 'threat')] },
      { id: 'fg7', sourceId: 'brit-mi14', label: '色当渡口失守', eventTime: '1940-05-13T18:00:00Z', received: '1940-05-13T21:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '德军在色当强渡马斯河并建立桥头堡，法国第九集团军防线被撕开。此前关于浮桥与侦察重点的判断得到证实。', keywords: [kw('色当', 'threat'), kw('突破', 'threat'), kw('装甲', 'threat')] }
    ],
    facilities: [
      { id: 'sedan-bridge', name: '色当马斯河桥', kind: 'coast', coords: [4.94, 49.7], status: '渡口完好', lastSeen: '1940-05-12', sourceId: 'brit-mi14', note: '连接阿登与法国北部的主要渡口，是装甲突破的关键节点。' },
      { id: 'meuse-crossing', name: '马斯河渡口群', kind: 'coast', coords: [4.9, 49.75], status: '工程器材集结', lastSeen: '1940-05-11', sourceId: 'fr-2b', note: '色当至迪南一段的多个渡口，适合快速架桥。' },
      { id: 'ardennes-railhead', name: '阿登铁路终点', kind: 'rail', coords: [5.5, 49.9], status: '军列密集', lastSeen: '1940-05-10', sourceId: 'luft-sig', note: '德军把装甲与工程器材送往前线的铁路节点。' },
      { id: 'luft-field', name: '卢森堡方向野战机场', kind: 'airfield', coords: [6.2, 50.1], status: '侦察机频繁', lastSeen: '1940-05-11', sourceId: 'luft-sig', note: '短程侦察机与联络机使用的前沿机场。' },
      { id: 'fr-hq', name: '法国陆军总司令部', kind: 'hq', coords: [2.35, 48.86], status: '正常运作', lastSeen: '1940-05-12', sourceId: 'fr-2b', note: '法军战役判断与预备队调度的决策中心。' }
    ],
    gaps: [
      { id: 'g1', question: '德军在阿登方向投入的是主攻还是牵制', detail: '浮桥与装甲纵队规模异常，但缺少集团军级指挥部的确认。', request: '核对德军装甲师无线电呼号与后勤梯队规模，判断其持续作战能力。', unit: 'MI14 / 第二局', eta: '24 小时', priority: 'high' },
      { id: 'g2', question: '色当正面的法军预备队能否及时到位', detail: '第九集团军预备队位置靠后，增援道路可能被难民与空袭阻塞。', request: '核实第九集团军预备队位置与道路通行状况。', unit: '前线联络组', eta: '12 小时', priority: 'high' },
      { id: 'g3', question: '德军是否准备在马斯河一线使用大规模空袭', detail: '空军侦察重点转向渡口，但轰炸机部队尚未定位。', request: '扩大机场监听范围，重点关注俯冲轰炸机联队。', unit: '巴黎空情中心', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '主攻比利时中部，阿登为牵制', probability: 55, impact: 'high', evidence: 60, trigger: '德军主力继续向布鲁塞尔方向移动；阿登方向只出现掩护部队。', note: '与法军既有判断和比利时中部道路条件最一致。', tone: 'base' },
      { id: 's2', label: '阿登—色当为真正主攻', probability: 30, impact: 'high', evidence: 70, trigger: '浮桥纵队继续靠近马斯河；空军侦察集中拍摄渡口。', note: '兵力和工程器材的规模支持这一情景，但缺少指挥层确认。', tone: 'risk' },
      { id: 's3', label: '两路同时进攻，阿登为第二突破方向', probability: 15, impact: 'medium', evidence: 45, trigger: '比利时中部与阿登同时出现集团军级火力准备。', note: '可以解释两线同时增兵，但会分散德军装甲力量。', tone: 'neutral' }
    ],
    belief: [
      { date: '1940-05-09', label: '阿登铁路运力上升', prior: 20, posterior: 26, reason: '夜间军列与工程器材说明德军在准备一次需要架桥的进攻。' },
      { date: '1940-05-10', label: '浮桥与摩托化纵队汇合', prior: 26, posterior: 35, reason: '工程器材与装甲部队同时出现，使色当方向的权重上升。' },
      { date: '1940-05-11', label: '第二局坚持比利时主攻', prior: 35, posterior: 30, reason: '上级判断压低了阿登情景的权重，但空军侦察重点仍在支持它。' }
    ],
    decisions: [
      { id: 'd1', label: '向色当增派预备队并准备炸桥', description: '把第九集团军的预备队前移到马斯河后方，工兵预先布置爆破点，防止德军夺桥。', gain: 5, risk: 2, support: 4, recommended: true, note: '不改变整体部署，但能显著提高色当方向的抵抗韧性。' },
      { id: 'd2', label: '把主力预备队继续调往比利时中部', description: '按既有判断加强布鲁塞尔方向，准备在比利时平原与德军决战。', gain: 3, risk: 4, support: 4, recommended: false, note: '符合最高概率情景，但一旦色当突破，预备队将来不及回防。' },
      { id: 'd3', label: '要求英国空军加强阿登空中侦察', description: '把侦察机集中到色当—迪南段，确认德军浮桥与装甲部队的实际规模。', gain: 4, risk: 1, support: 5, recommended: false, note: '成本低，能在 24 小时内缩小关键未知数。' }
    ],
    coverage: [
      { region: '阿登', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '色当—马斯河', SIGINT: 2, HUMINT: 1, IMINT: 2, OSINT: 1 },
      { region: '比利时中部', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 2 },
      { region: '巴黎', SIGINT: 1, HUMINT: 3, IMINT: 0, OSINT: 2 }
    ],
    hindsight: {
      verdict: '方向被看见，权重被低估',
      outcome: '1940 年 5 月 13 日，德军在色当强渡马斯河，三天后装甲部队直扑英吉利海峡，法国战役的战略格局由此改变。',
      lesson: '情报机构并不缺少迹象，缺的是把异常规模转成主攻判断的勇气。既有框架一旦固定，新证据很容易被降格为“牵制”。'
    }
  },
  {
    id: 'dunkirk-1940',
    eventIds: ['wa-battle_of_dunkirk_b', 'atl-003'],
    title: '敦刻尔克：港口还能撑多久',
    subtitle: '多佛海军情报处 · 英国海军部',
    dateLabel: '1940-05-26',
    month: '1940-05',
    cutoff: '1940-05-25T18:00:00Z',
    classification: 'MOST SECRET',
    office: 'Dover Command · 多佛',
    recipient: '海军部 / 战时内阁',
    focus: [2.38, 51.03],
    zoomHeight: 900000,
    summary: '比利时防线崩溃后，英法联军被压缩到敦刻尔克周围。港口设施、浅水航道和德军装甲部队的停顿，决定了几十万人能否从海上撤走。',
    assessment: {
      headline: '大规模海上撤离可行，但窗口只有数日',
      judgment: '我们判断：如果德军装甲部队不在 48 小时内恢复进攻，盟军可利用敦刻尔克港与附近海滩撤出大部分被困部队。港口损毁严重，但防波堤与浅水航道仍可使用。',
      probability: 55,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1940-05-25 17:00',
      sourceCount: 6,
      dissent: '部分海军军官认为港口无法承受持续空袭，最多只能撤出伤员；陆军则担心撤退命令会瓦解防线。'
    },
    indicators: [
      { id: 'port-damage', category: '港口状态', label: '敦刻尔克港区设施受损但防波堤可用', place: '敦刻尔克', date: '1940-05-25T08:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '码头起重机被毁，外侧防波堤仍可停靠驱逐舰。' },
      { id: 'shallow', category: '航道', label: '浅水航道可供小型船只通行', place: '敦刻尔克外海', date: '1940-05-25T09:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '领航员确认涨潮时吃水较浅的民船可接近海滩。' },
      { id: 'armor-halt', category: '敌军动向', label: '德军装甲部队在运河线短暂停顿', place: '格拉沃利讷', date: '1940-05-25T10:00:00Z', sourceType: 'SIGINT', grade: 'B3', status: 'new', note: '装甲部队无线电通信减少，前进速度明显放慢。' },
      { id: 'air-threat', category: '空中威胁', label: '德国空军持续轰炸港口与海滩', place: '敦刻尔克', date: '1940-05-25T12:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '侦察照片显示港区多处起火，海滩上人员密集。' },
      { id: 'destroyers', category: '海军资源', label: '多佛可用的驱逐舰数量有限', place: '多佛', date: '1940-05-25T14:00:00Z', sourceType: 'OSINT', grade: 'C3', status: 'new', note: '部分驱逐舰正在维修或执行护航任务。' },
      { id: 'civilian-boats', category: '动员能力', label: '泰晤士河口可征集大量小型民船', place: '泰晤士河口', date: '1940-05-25T15:00:00Z', sourceType: 'HUMINT', grade: 'B3', status: 'new', note: '渔船、游艇与驳船可在 24 小时内集结。' }
    ],
    sources: [
      { id: 'dover', name: '多佛海军情报处', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-05-25T17:00:00Z', coords: [1.31, 51.13], note: '掌握海峡航运、港口与德军海岸无线电。' },
      { id: 'admiralty', name: '英国海军部', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-05-25T16:00:00Z', coords: [-0.12, 51.5], note: '调动驱逐舰与民船，掌握可用运力。' },
      { id: 'calais', name: '加来守军联络组', type: 'OSINT', reliability: 'C', credibility: 3, status: 'delayed', lastContact: '1940-05-25T11:00:00Z', coords: [1.85, 50.95], note: '通过电话与信使报告港口周边战况，线路不稳定。' },
      { id: 'coastal', name: '海岸司令部侦察机', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1940-05-25T15:00:00Z', coords: [1.35, 51.15], note: '拍摄港区、海滩与德军装甲纵队。' },
      { id: 'pow', name: '德军战俘审讯组', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1940-05-25T13:00:00Z', coords: [2.38, 51.03], note: '从俘虏口中获取德军进攻节奏与补给状况。' },
      { id: 'belgian', name: '比利时抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1940-05-25T14:00:00Z', coords: [2.9, 51.2], note: '观察德军后方公路与铁路调动。' }
    ],
    reports: [
      { id: 'dk1', sourceId: 'coastal', label: '港区受损但防波堤仍在', eventTime: '1940-05-25T08:00:00Z', received: '1940-05-25T09:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '敦刻尔克内港多处起火，起重机与仓库被毁，但外侧防波堤结构完整，可让驱逐舰靠泊。海滩上人员与车辆密集。', keywords: [kw('港口'), kw('防波堤'), kw('空袭', 'threat')] },
      { id: 'dk2', sourceId: 'dover', label: '浅水航道可通行民船', eventTime: '1940-05-25T09:00:00Z', received: '1940-05-25T09:30:00Z', grade: 'B2', stance: 'supports', verified: true, text: '领航员报告，涨潮时吃水较浅的渔船与游艇可穿过沙洲接近海滩，但需要熟悉潮汐的船员引导。', keywords: [kw('航道'), kw('民船'), kw('潮汐')] },
      { id: 'dk3', sourceId: 'belgian', label: '德军装甲纵队前进放缓', eventTime: '1940-05-25T10:00:00Z', received: '1940-05-25T12:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '抵抗网络报告，格拉沃利讷方向的德军装甲纵队在运河线附近停留，部分车辆开始伪装和补给。原因不明，可能是等待步兵。', keywords: [kw('装甲', 'threat'), kw('运河'), kw('补给')] },
      { id: 'dk4', sourceId: 'admiralty', label: '可调用驱逐舰不足', eventTime: '1940-05-25T12:00:00Z', received: '1940-05-25T13:00:00Z', grade: 'B3', stance: 'contradicts', verified: true, text: '海军部统计，多佛当日可立即出动的驱逐舰只有十余艘，其余正在维修或护航。单靠军舰无法在短时间内撤出大量人员。', keywords: [kw('驱逐舰'), kw('运力', 'uncertain'), kw('港口')] },
      { id: 'dk5', sourceId: 'pow', label: '德军俘虏称装甲部队等待命令', eventTime: '1940-05-25T12:30:00Z', received: '1940-05-25T14:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称上级要求装甲部队暂停前进，等待步兵与炮兵跟上。审讯者认为俘虏层级太低，无法确认命令来源。', keywords: [kw('装甲', 'threat'), kw('命令', 'uncertain'), kw('补给')] },
      { id: 'dk6', sourceId: 'coastal', label: '海滩人员密集，空袭持续', eventTime: '1940-05-25T14:00:00Z', received: '1940-05-25T15:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '侦察照片显示海滩与沙丘上聚集大量人员、车辆和马匹，德军轰炸机反复攻击港区。白天大规模登船风险很高。', keywords: [kw('海滩'), kw('空袭', 'threat'), kw('港口')] },
      { id: 'dk7', sourceId: 'dover', label: '第一夜撤出首批部队', eventTime: '1940-05-27T02:00:00Z', received: '1940-05-27T04:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '首批部队已从敦刻尔克防波堤登船，民船与驱逐舰同时使用。港口仍可运作，但空袭造成多艘船只受损。', keywords: [kw('撤离'), kw('防波堤'), kw('空袭', 'threat')] }
    ],
    facilities: [
      { id: 'dunkirk-port', name: '敦刻尔克港', kind: 'port', coords: [2.38, 51.03], status: '设施受损，防波堤可用', lastSeen: '1940-05-25', sourceId: 'coastal', note: '内港起重机被毁，外侧防波堤是主要登船点。' },
      { id: 'beaches', name: '敦刻尔克海滩', kind: 'coast', coords: [2.42, 51.05], status: '人员密集', lastSeen: '1940-05-25', sourceId: 'coastal', note: '从马尔迪克到拉帕讷的沙滩，适合小型船只接驳。' },
      { id: 'dover-base', name: '多佛海军基地', kind: 'port', coords: [1.31, 51.13], status: '舰队集结', lastSeen: '1940-05-25', sourceId: 'dover', note: '撤离行动的指挥与出发港。' },
      { id: 'calais-port', name: '加来港', kind: 'port', coords: [1.85, 50.95], status: '被围', lastSeen: '1940-05-25', sourceId: 'calais', note: '已无法作为撤离港口，守军仍在抵抗。' },
      { id: 'manston', name: '曼斯顿机场', kind: 'airfield', coords: [1.35, 51.35], status: '战斗机频繁起降', lastSeen: '1940-05-25', sourceId: 'coastal', note: '皇家空军掩护海峡的 frontline 机场。' }
    ],
    gaps: [
      { id: 'g1', question: '德军装甲部队为何停止前进', detail: '可能是等待步兵、补给困难，也可能是政治层面的暂停命令。', request: '监听德军装甲军与集团军群之间的无线电，确认命令来源。', unit: '多佛监听站', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '夜间最多能撤出多少人', detail: '需要把港口靠泊能力、民船数量与潮汐窗口合并计算。', request: '由海军部与港口领航员联合估算每夜运力。', unit: '多佛作战室', eta: '18 小时', priority: 'high' },
      { id: 'g3', question: '德国空军是否能持续封锁海滩', detail: '白天空袭强度很高，夜间轰炸能力尚不清楚。', request: '统计夜间空袭架次与照明弹使用情况。', unit: '海岸司令部', eta: '24 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '数日内组织大规模海上撤离', probability: 55, impact: 'high', evidence: 60, trigger: '港口防波堤继续可用；民船按计划集结；德军装甲部队暂不恢复进攻。', note: '与港口侦察和装甲停顿的报告最一致。', tone: 'base' },
      { id: 's2', label: '德军恢复进攻，撤离窗口关闭', probability: 25, impact: 'high', evidence: 45, trigger: '装甲纵队重新沿运河推进；炮兵进入射程。', note: '俘虏的“等待命令”说法无法核实，风险仍然很高。', tone: 'risk' },
      { id: 's3', label: '仅能撤出部分人员，主力被俘', probability: 20, impact: 'high', evidence: 35, trigger: '港口被炮火封锁；驱逐舰损失过大。', note: '海军运力不足是这一情景的主要依据。', tone: 'risk' }
    ],
    belief: [
      { date: '1940-05-25', label: '防波堤仍可使用', prior: 35, posterior: 48, reason: '港口侦察确认外侧防波堤结构完整，登船并非只能靠海滩。' },
      { date: '1940-05-25', label: '装甲部队停顿', prior: 48, posterior: 58, reason: '抵抗网络与俘虏报告都指向德军前进放缓，但原因未确认。' },
      { date: '1940-05-25', label: '驱逐舰不足', prior: 58, posterior: 52, reason: '海军运力限制明显，民船能否补足仍是未知数。' }
    ],
    decisions: [
      { id: 'd1', label: '启动“发电机”撤离行动', description: '动员驱逐舰、民船与海滩接驳船，利用夜间和潮汐窗口撤出被困部队。', gain: 5, risk: 3, support: 5, recommended: true, note: '在装甲停顿的窗口内，这是唯一能保存有生力量的选择。' },
      { id: 'd2', label: '固守桥头堡等待反击', description: '把部队留在敦刻尔克周围，等待法军主力反击，恢复与南方的联系。', gain: 2, risk: 5, support: 2, recommended: false, note: '法军预备队已耗尽，固守可能导致全军被围。' },
      { id: 'd3', label: '只撤出伤员与技术兵种', description: '优先用有限舰船撤走伤员和飞行员，战斗部队留在原地。', gain: 2, risk: 4, support: 3, recommended: false, note: '能减少伤亡，但会削弱防线并引发部队士气问题。' }
    ],
    coverage: [
      { region: '敦刻尔克港', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '海峡航道', SIGINT: 2, HUMINT: 3, IMINT: 1, OSINT: 2 },
      { region: '德军装甲部队', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 2 },
      { region: '多佛', SIGINT: 1, HUMINT: 2, IMINT: 0, OSINT: 2 }
    ],
    hindsight: {
      verdict: '窗口判断正确，运力估计偏乐观',
      outcome: '1940 年 5 月 26 日至 6 月 4 日，盟军从敦刻尔克撤出约 33.8 万人。德军装甲部队的停顿与民船动员共同造就了这个窗口。',
      lesson: '撤离判断的核心不是“能不能撤”，而是“在敌人恢复进攻前能撤多少”。把运力、潮汐和敌军节奏放在同一张时间表上，比单独统计船只更重要。'
    }
  },
  {
    id: 'dieppe-1942',
    eventIds: ['dieppe_intel'],
    title: '迪耶普突袭：港口防御的盲区',
    subtitle: '联合行动司令部 · 加拿大第一军',
    dateLabel: '1942-08-19',
    month: '1942-08',
    cutoff: '1942-08-18T12:00:00Z',
    classification: 'BIGOT',
    office: 'Combined Operations · 伦敦',
    recipient: '加拿大第一军 / 海军部',
    focus: [1.08, 49.92],
    zoomHeight: 700000,
    summary: '盟军计划以一次有限突袭检验登陆战术、雷达与德军反应。情报能确认海滩与港口的大致结构，却低估了正面防御密度和预备队反应速度。',
    assessment: {
      headline: '突袭可达成战术 surprise，但正面强攻港口风险很高',
      judgment: '我们判断：迪耶普港可在清晨低潮时被突然登陆，突击部队有望在数小时内完成破坏并撤回。德军海岸防御以轻武器和机枪为主，重炮与装甲预备队的反应时间尚不确定。',
      probability: 65,
      grade: 'B3',
      confidence: '可能属实',
      updated: '1942-08-18 10:00',
      sourceCount: 5,
      dissent: '加拿大军官认为海堤与混凝土障碍比照片显示的更密集；皇家海军担心港内水深不足，驱逐舰无法靠近支援。'
    },
    indicators: [
      { id: 'seawall', category: '地形', label: '迪耶普海滩前方有连续海堤', place: '迪耶普', date: '1942-08-16T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '航空照片显示海堤与混凝土障碍贯穿主滩。' },
      { id: 'flank-batteries', category: '火力', label: '东西两侧高地设有海岸炮台', place: '迪耶普', date: '1942-08-17T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '炮台可交叉覆盖主滩与港口入口。' },
      { id: 'reserve', category: '敌军预备队', label: '德军步兵预备队位于迪耶普以南', place: '鲁昂方向', date: '1942-08-17T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B3', status: 'new', note: '抵抗网络报告德军摩托化部队可在数小时内增援。' },
      { id: 'radar', category: '雷达', label: '迪耶普附近设有雷达站', place: '贝尔讷瓦', date: '1942-08-17T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '雷达信号在夜间开机，覆盖海峡接近航线。' },
      { id: 'weather', category: '气象', label: '突袭日凌晨海雾与低云', place: '英吉利海峡', date: '1942-08-18T00:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '低云可能掩护接近，也会影响空中支援。' },
      { id: 'naval-gun', category: '海军支援', label: '港内水深限制驱逐舰靠近', place: '迪耶普', date: '1942-08-18T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'contradicted', note: '海军领航员认为驱逐舰只能在远距离射击。' }
    ],
    sources: [
      { id: 'combined', name: '联合行动司令部', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-08-18T10:00:00Z', coords: [-0.12, 51.5], note: '负责筹划两栖突袭，掌握各军种协调。' },
      { id: 'canada', name: '加拿大第一军情报处', type: 'OSINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1942-08-18T08:00:00Z', coords: [-0.6, 51.3], note: '突击部队的编制、训练与战场情报需求。' },
      { id: 'raf-recon', name: '皇家空军照相侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-08-17T18:00:00Z', coords: [0.5, 51.5], note: '低空照片能辨认海堤、障碍与炮台。' },
      { id: 'resistance', name: '法国抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1942-08-17T20:00:00Z', coords: [1.1, 49.4], note: '观察德军增援与铁路调动。' },
      { id: 'pow', name: '战俘审讯组', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1942-08-17T16:00:00Z', coords: [1.08, 49.92], note: '从德军俘虏获取海岸防御与预备队位置。' }
    ],
    reports: [
      { id: 'dp1', sourceId: 'raf-recon', label: '主滩海堤连续完整', eventTime: '1942-08-16T12:00:00Z', received: '1942-08-16T18:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '低空照片显示主滩前方有连续海堤，堤顶设有铁丝网与射击掩体。坦克能否越过海堤仍无法确认。', keywords: [kw('海堤'), kw('障碍'), kw('坦克', 'threat')] },
      { id: 'dp2', sourceId: 'raf-recon', label: '两侧炮台可交叉射击', eventTime: '1942-08-17T10:00:00Z', received: '1942-08-17T15:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '东侧与西侧高地各有海岸炮台，射界覆盖主滩和港口入口。照片无法判断炮台是否有装甲防护。', keywords: [kw('炮台', 'threat'), kw('港口'), kw('海堤')] },
      { id: 'dp3', sourceId: 'resistance', label: '德军摩托化预备队在南侧', eventTime: '1942-08-17T14:00:00Z', received: '1942-08-17T20:00:00Z', grade: 'B3', stance: 'contradicts', verified: false, text: '抵抗网络报告，迪耶普以南的德军摩托化部队可在数小时内沿公路增援，具体兵力不明。', keywords: [kw('预备队', 'threat'), kw('增援'), kw('公路')] },
      { id: 'dp4', sourceId: 'combined', label: '突袭计划按低潮登陆', eventTime: '1942-08-18T06:00:00Z', received: '1942-08-18T08:00:00Z', grade: 'B3', stance: 'supports', verified: true, text: '计划要求突击部队在低潮时登陆，以暴露海滩障碍；海军将在远距离提供火力支援。计划假定德军反应迟缓。', keywords: [kw('登陆'), kw('低潮'), kw('海军')] },
      { id: 'dp5', sourceId: 'pow', label: '俘虏称海岸防御由二线师担任', eventTime: '1942-08-17T12:00:00Z', received: '1942-08-17T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称迪耶普守军多为二线部队，重装备不足。审讯者提醒，俘虏可能只了解本连情况。', keywords: [kw('守军'), kw('二线'), kw('防御')] },
      { id: 'dp6', sourceId: 'canada', label: '加拿大部队缺少城市攻坚训练', eventTime: '1942-08-18T08:00:00Z', received: '1942-08-18T09:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '突击部队训练以海滩登陆为主，缺少在港口街巷中持续作战的演练。若海堤被封锁，部队可能被困在滩头。', keywords: [kw('训练'), kw('港口'), kw('滩头')] },
      { id: 'dp7', sourceId: 'resistance', label: '突袭当日德军火力密集', eventTime: '1942-08-19T08:00:00Z', received: '1942-08-19T12:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '登陆部队在主滩遭到交叉火力，海堤与炮台均未被压制。德军预备队迅速进入城区，突击部队被迫撤退。', keywords: [kw('海堤'), kw('炮台', 'threat'), kw('撤退')] }
    ],
    facilities: [
      { id: 'dieppe-port', name: '迪耶普港', kind: 'port', coords: [1.08, 49.92], status: '防御严密', lastSeen: '1942-08-18', sourceId: 'raf-recon', note: '港口入口狭窄，两侧高地可俯瞰。' },
      { id: 'main-beach', name: '迪耶普主滩', kind: 'coast', coords: [1.07, 49.93], status: '海堤与障碍', lastSeen: '1942-08-18', sourceId: 'raf-recon', note: '突袭的主登陆点，正面有连续海堤。' },
      { id: 'berneval', name: '贝尔讷瓦雷达站', kind: 'radar', coords: [1.24, 49.95], status: '夜间开机', lastSeen: '1942-08-17', sourceId: 'combined', note: '覆盖海峡接近航线的海岸雷达。' },
      { id: 'pourville', name: '普尔维尔侧滩', kind: 'coast', coords: [1.02, 49.93], status: '侧翼登陆点', lastSeen: '1942-08-18', sourceId: 'canada', note: '用于夺取侧翼炮台的辅助登陆点。' },
      { id: 'raf-ford', name: '福德机场', kind: 'airfield', coords: [-0.75, 50.83], status: '战斗机待命', lastSeen: '1942-08-18', sourceId: 'raf-recon', note: '为突袭提供空中掩护的 frontline 机场。' }
    ],
    gaps: [
      { id: 'g1', question: '海堤能否被坦克与工兵突破', detail: '照片显示海堤连续，但缺少障碍厚度与坡度数据。', request: '派工兵根据照片制作比例模型，评估坦克越障与爆破方案。', unit: '联合行动工兵组', eta: '24 小时', priority: 'high' },
      { id: 'g2', question: '德军预备队多久能到达港区', detail: '抵抗网络只给出“数小时”，缺少具体番号与路线。', request: '核实鲁昂—迪耶普公路的德军驻地与摩托化程度。', unit: '抵抗网络', eta: '12 小时', priority: 'high' },
      { id: 'g3', question: '海军能否压制两侧炮台', detail: '港内水深限制驱逐舰靠近，远距离射击精度不足。', request: '由海军射击参谋评估在安全距离外压制炮台的可行性。', unit: '联合行动海军组', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '突袭达成数小时控制后撤回', probability: 65, impact: 'medium', evidence: 50, trigger: '突袭保持突然性；海堤被工兵突破；德军预备队延迟到达。', note: '与计划假设和俘虏口供一致，但照片证据并不支持。', tone: 'base' },
      { id: 's2', label: '部队被困滩头，被迫撤退', probability: 25, impact: 'high', evidence: 65, trigger: '海堤未被突破；两侧炮台持续射击；德军预备队提前到达。', note: '海堤、炮台与预备队报告共同支持这一风险。', tone: 'risk' },
      { id: 's3', label: '突袭被迫取消', probability: 10, impact: 'low', evidence: 40, trigger: '天气恶化或德军提前发现集结。', note: '天气与保密状况仍有可能迫使取消。', tone: 'neutral' }
    ],
    belief: [
      { date: '1942-08-16', label: '海堤照片', prior: 55, posterior: 45, reason: '连续海堤使坦克与步兵的突破时间被拉长。' },
      { date: '1942-08-17', label: '炮台与预备队', prior: 45, posterior: 38, reason: '交叉火力与快速增援会压缩突袭窗口。' },
      { date: '1942-08-18', label: '计划仍按原案执行', prior: 38, posterior: 35, reason: '军种协调与政治压力使取消的成本很高。' }
    ],
    decisions: [
      { id: 'd1', label: '推迟突袭并要求更多空中与 naval 火力', description: '把行动推迟到完成海堤爆破演练、增加轰炸机与驱逐舰支援之后。', gain: 5, risk: 2, support: 4, recommended: true, note: '照片与炮台报告都指向正面火力不足，推迟能显著降低伤亡。' },
      { id: 'd2', label: '按原计划执行', description: '利用现有突然性与兵力实施突袭，接受较高伤亡以获取登陆经验。', gain: 2, risk: 5, support: 3, recommended: false, note: '情报已显示海堤与交叉火力，原计划的风险被低估。' },
      { id: 'd3', label: '改为侧翼小规模突袭', description: '放弃正面港口强攻，只攻击雷达站与侧翼炮台。', gain: 3, risk: 2, support: 4, recommended: false, note: '目标缩小后更容易撤回，但无法验证港口夺取能力。' }
    ],
    coverage: [
      { region: '迪耶普港', SIGINT: 1, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '主滩与海堤', SIGINT: 0, HUMINT: 1, IMINT: 3, OSINT: 1 },
      { region: '德军预备队', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 2 },
      { region: '海峡气象', SIGINT: 1, HUMINT: 2, IMINT: 0, OSINT: 3 }
    ],
    hindsight: {
      verdict: '风险被看见，行动仍被执行',
      outcome: '1942 年 8 月 19 日，盟军突袭迪耶普失败，加拿大部队伤亡惨重。海堤、交叉火力与德军预备队都与此前情报相符。',
      lesson: '当情报已经指出正面防御的强度，行动却因政治与军种议程继续推进时，失败往往不是情报失败，而是决策失败。'
    }
  },
  {
    id: 'normandy-1944',
    eventIds: ['d_day_weather', 'hitler_d_day_sleep', 'wa-operation_cobra_b'],
    title: '诺曼底：D 日气象窗口与登陆情报',
    subtitle: '盟军远征军最高统帅部 · 英国气象局',
    dateLabel: '1944-06-06',
    month: '1944-06',
    cutoff: '1944-06-05T12:00:00Z',
    classification: 'BIGOT',
    office: 'SHAEF G-2 · 伦敦',
    recipient: '艾森豪威尔 / 盟军海陆空司令部',
    focus: [-0.6, 49.33],
    zoomHeight: 900000,
    summary: '登陆部队、潮汐、月光与天气必须同时满足条件。6 月初的坏天气几乎让行动取消，直到一个短暂窗口被发现；德军则认为盟军不会在这种天气下登陆。',
    assessment: {
      headline: '6 月 6 日存在可用气象窗口，登陆应抓住低潮与月光条件',
      judgment: '我们判断：6 月 5 日风浪过大，不适合登陆；6 月 6 日凌晨低压东移，风浪短暂减弱，云层仍会影响空中支援，但足以完成第一波登陆。错过这个窗口，下一次合适条件要等到 6 月中旬。',
      probability: 55,
      grade: 'A2',
      confidence: '可信',
      updated: '1944-06-05 11:00',
      sourceCount: 6,
      dissent: '部分空军气象官认为云底高度不足以支持轰炸，海军则担心风浪会让登陆艇倾覆。'
    },
    indicators: [
      { id: 'azores-high', category: '气象', label: '亚速尔高压短暂建立', place: '北大西洋', date: '1944-06-04T00:00:00Z', sourceType: 'OSINT', grade: 'A2', status: 'corroborated', note: '气象船与飞机观测显示高压脊将在 6 月 6 日短暂东伸。' },
      { id: 'low-pressure', category: '气象', label: '低压中心比预报更快东移', place: '爱尔兰以西', date: '1944-06-04T12:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '德国气象侦察机与商船报告共同修正了低压路径。' },
      { id: 'wave-height', category: '海况', label: '海峡浪高将在 6 日凌晨下降', place: '英吉利海峡', date: '1944-06-05T06:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'new', note: '浮标与舰艇观测显示浪高从 5 英尺降到 2–3 英尺。' },
      { id: 'cloud-cover', category: '空中支援', label: '云底高度仍偏低', place: '诺曼底', date: '1944-06-05T08:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'contradicted', note: '低云会限制重轰炸机与海军炮火校射。' },
      { id: 'german-weather', category: '敌军判断', label: '德军气象站认为天气恶劣将持续', place: '巴黎', date: '1944-06-05T09:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '德军气象部门预测风浪持续，部分指挥官离开前线参加演习。' },
      { id: 'resistance-rail', category: '交通破坏', label: '法国抵抗网络准备切断铁路', place: '诺曼底', date: '1944-06-05T10:00:00Z', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '铁路破坏计划已进入最后准备，可延迟德军增援。' }
    ],
    sources: [
      { id: 'shaef-met', name: 'SHAEF 气象委员会', type: 'OSINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-06-05T11:00:00Z', coords: [-0.12, 51.5], note: '整合英国海军、空军与民航气象数据。' },
      { id: 'bletchley', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-06-05T10:00:00Z', coords: [-0.75, 51.99], note: '破译德军气象与指挥通信。' },
      { id: 'portsmouth', name: '朴茨茅斯海军情报处', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-06-05T09:00:00Z', coords: [-1.09, 50.8], note: '掌握登陆舰艇、潮汐与海况。' },
      { id: 'resistance', name: '法国抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-06-05T10:00:00Z', coords: [-1.0, 49.2], note: '报告德军驻防、铁路与沿海障碍。' },
      { id: 'us-navy', name: '美国海军情报部', type: 'IMINT', reliability: 'A', credibility: 2, status: 'delayed', lastContact: '1944-06-04T22:00:00Z', coords: [-77.04, 38.9], note: '提供潮汐、海滩坡度与两栖装备数据。' },
      { id: 'luft-sig', name: '德国空军通信监听', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-06-05T08:00:00Z', coords: [13.4, 52.52], note: '从德军气象侦察机与机场调度推断天气判断。' }
    ],
    reports: [
      { id: 'nd1', sourceId: 'shaef-met', label: '6 月 6 日出现短暂高压脊', eventTime: '1944-06-04T18:00:00Z', received: '1944-06-04T20:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '气象委员会认为低压将在 6 月 5 日夜间东移，6 日凌晨海峡风浪短暂减弱，云层仍有缝隙。窗口可能只有 24 小时。', keywords: [kw('气象'), kw('窗口'), kw('海峡')] },
      { id: 'nd2', sourceId: 'bletchley', label: '德军气象判断天气持续恶劣', eventTime: '1944-06-05T02:00:00Z', received: '1944-06-05T04:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译的德军气象通信显示，巴黎与柏林的气象部门都认为风浪将持续数日，前线指挥官因此放松了警戒。', keywords: [kw('气象'), kw('德军'), kw('警戒')] },
      { id: 'nd3', sourceId: 'portsmouth', label: '浪高将降到登陆艇可承受范围', eventTime: '1944-06-05T06:00:00Z', received: '1944-06-05T07:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '海峡浮标与舰艇观测显示，6 日凌晨浪高将从 5 英尺降到 2–3 英尺，登陆艇可以在大多数滩段抢滩。', keywords: [kw('浪高'), kw('登陆艇'), kw('海峡')] },
      { id: 'nd4', sourceId: 'shaef-met', label: '云底高度不足以支持重轰炸', eventTime: '1944-06-05T08:00:00Z', received: '1944-06-05T09:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '空军气象官警告，云底高度只有 1000–2000 英尺，重轰炸机难以按计划攻击海滩障碍，空中支援效果会下降。', keywords: [kw('云层'), kw('空袭'), kw('轰炸')] },
      { id: 'nd5', sourceId: 'resistance', label: '德军第 7 集团军放松警戒', eventTime: '1944-06-05T10:00:00Z', received: '1944-06-05T11:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '抵抗网络报告，诺曼底沿岸德军部分军官离开岗位参加图上演习，海滩障碍未按最高等级加强。', keywords: [kw('警戒'), kw('德军'), kw('诺曼底')] },
      { id: 'nd6', sourceId: 'us-navy', label: '潮汐与月光条件满足第一波', eventTime: '1944-06-04T22:00:00Z', received: '1944-06-05T06:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '潮汐计算显示 6 月 6 日清晨低潮适合暴露海滩障碍，随后涨潮可让后续登陆艇靠岸；月光足以让空降部队辨认地形。', keywords: [kw('潮汐'), kw('登陆艇'), kw('空降')] },
      { id: 'nd7', sourceId: 'bletchley', label: '登陆开始后德军反应迟缓', eventTime: '1944-06-06T06:00:00Z', received: '1944-06-06T09:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军第一波登陆已在五个滩头展开，德军预备队调动迟缓，部分装甲师直到中午才获得释放命令。', keywords: [kw('登陆'), kw('预备队'), kw('德军')] }
    ],
    facilities: [
      { id: 'omaha', name: '奥马哈滩', kind: 'coast', coords: [-0.88, 49.37], status: '防御最强', lastSeen: '1944-06-05', sourceId: 'us-navy', note: '悬崖与混凝土障碍密集，第一波伤亡预计最高。' },
      { id: 'utah', name: '犹他滩', kind: 'coast', coords: [-1.16, 49.42], status: '低洼沙丘', lastSeen: '1944-06-05', sourceId: 'us-navy', note: '适合空降与两栖登陆，但内陆有泛滥区。' },
      { id: 'gold', name: '金滩', kind: 'coast', coords: [-0.6, 49.34], status: '登陆窗口', lastSeen: '1944-06-05', sourceId: 'portsmouth', note: '英军登陆滩段，潮汐窗口与奥马哈不同。' },
      { id: 'cherbourg', name: '瑟堡港', kind: 'port', coords: [-1.62, 49.64], status: '德军重兵设防', lastSeen: '1944-06-05', sourceId: 'resistance', note: '盟军急需的深水港，防御坚固。' },
      { id: 'caen', name: '卡昂', kind: 'city', coords: [-0.37, 49.18], status: '德军装甲预备队方向', lastSeen: '1944-06-05', sourceId: 'resistance', note: '控制诺曼底平原与通往巴黎的道路。' }
    ],
    gaps: [
      { id: 'g1', question: '云层是否会阻止重轰炸机压制海滩障碍', detail: '海军与空军对云底高度的判断存在分歧。', request: '由气象侦察机在 6 月 5 日夜间再次测量云底与能见度。', unit: 'SHAEF 气象委员会', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '德军装甲预备队何时能进入滩头', detail: '第 7 集团军是否能在第一天释放装甲师仍不确定。', request: '监听德军集团军群与装甲师的无线电，确认释放命令。', unit: '布莱切利园', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '海滩障碍的实际密度', detail: '照片显示障碍密集，但潮汐与沙质会影响登陆艇通行。', request: '由水下爆破组根据最后照片调整通道宽度。', unit: '海军爆破组', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '6 月 6 日按计划登陆', probability: 55, impact: 'high', evidence: 65, trigger: '风浪按预报下降；德军未发现舰队集结；空降部队能标定着陆区。', note: '气象与潮汐证据最支持这一情景。', tone: 'base' },
      { id: 's2', label: '推迟到 6 月中旬', probability: 30, impact: 'medium', evidence: 40, trigger: '云层持续过低或风浪未降；德军加强警戒。', note: '推迟会失去月光与潮汐组合，也会增加保密风险。', tone: 'neutral' },
      { id: 's3', label: '部分滩头登陆失败', probability: 15, impact: 'high', evidence: 45, trigger: '奥马哈正面火力未被压制；后续浪潮切断工兵。', note: '奥马哈的地形与防御密度使局部失败始终可能。', tone: 'risk' }
    ],
    belief: [
      { date: '1944-06-04', label: '高压脊预报', prior: 35, posterior: 48, reason: '气象委员会给出了一个短暂但可用的窗口。' },
      { date: '1944-06-05', label: '德军放松警戒', prior: 48, posterior: 58, reason: '德军气象判断与前线演习都说明他们不认为盟军会在坏天气登陆。' },
      { date: '1944-06-05', label: '云层分歧', prior: 58, posterior: 55, reason: '空中支援效果仍有疑问，但不足以否定整个窗口。' }
    ],
    decisions: [
      { id: 'd1', label: '6 月 6 日按计划登陆', description: '抓住短暂气象窗口，按原定潮汐与月光条件发起“霸王行动”。', gain: 5, risk: 4, support: 5, recommended: true, note: '错过窗口将推迟两周以上，战略突然性也会下降。' },
      { id: 'd2', label: '推迟到 6 月中旬', description: '等待更稳定的天气与云层条件，重新安排潮汐与空降。', gain: 3, risk: 3, support: 3, recommended: false, note: '气象更稳妥，但部队长期集结难以保密。' },
      { id: 'd3', label: '减少空降与重轰炸，仅登陆海滩', description: '在低云条件下取消部分空降与重轰炸，降低协同风险。', gain: 2, risk: 4, support: 2, recommended: false, note: '会削弱侧翼掩护与海滩障碍压制。' }
    ],
    coverage: [
      { region: '英吉利海峡', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 3 },
      { region: '诺曼底滩头', SIGINT: 1, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '德军预备队', SIGINT: 3, HUMINT: 1, IMINT: 1, OSINT: 2 },
      { region: '巴黎—柏林', SIGINT: 3, HUMINT: 1, IMINT: 0, OSINT: 1 }
    ],
    hindsight: {
      verdict: '气象窗口抓住了，战术 surprise 成立',
      outcome: '1944 年 6 月 6 日，盟军在诺曼底五个滩头登陆。坏天气让德军判断盟军不会出击，第一天的战略突然性得以实现。',
      lesson: '气象情报的价值在于把“坏天气”翻译成“敌人认为你不会来”。同一个低压系统，对登陆是障碍，对突然性却是掩护。'
    }
  },
  {
    id: 'market-garden-1944',
    eventIds: ['market_garden'],
    title: '市场花园：阿纳姆桥前的装甲疑问',
    subtitle: '第 21 集团军群 · 荷兰抵抗网络',
    dateLabel: '1944-09-17',
    month: '1944-09',
    cutoff: '1944-09-16T12:00:00Z',
    classification: 'SECRET',
    office: '21st Army Group G-2 · 布鲁塞尔',
    recipient: '蒙哥马利 / 第一空降集团军',
    focus: [5.9, 51.98],
    zoomHeight: 800000,
    summary: '空降部队计划夺取荷兰南部的一系列桥梁，为装甲部队打开通往德国北部的走廊。情报知道阿纳姆附近可能有德军装甲部队，却把它判断为残破、缺乏燃料的预备队。',
    assessment: {
      headline: '桥梁可被空降夺取，但阿纳姆方向的德军装甲部队被低估',
      judgment: '我们判断：空降部队可在 48 小时内夺取埃因霍温、奈梅亨与阿纳姆三座关键桥梁，装甲军随后沿走廊推进。阿纳姆附近存在德军装甲部队，但多为休整单位，战斗力有限。',
      probability: 60,
      grade: 'B3',
      confidence: '可能属实',
      updated: '1944-09-16 10:00',
      sourceCount: 6,
      dissent: '荷兰抵抗网络与空中侦察都报告阿纳姆周边有完整装甲单位，第 2 战术空军认为德军反应速度会快于计划。'
    },
    indicators: [
      { id: 'armor-arnhem', category: '敌军兵力', label: '阿纳姆周边发现德军装甲车辆', place: '阿纳姆', date: '1944-09-15T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示装甲车辆与训练场，但无法确认编制与燃料。' },
      { id: 'bridge-intact', category: '目标状态', label: '阿纳姆公路桥仍完整', place: '阿纳姆', date: '1944-09-15T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '抵抗网络确认桥面未被炸毁，德军设有检查站。' },
      { id: 'flak', category: '防空', label: '奈梅亨与阿纳姆桥头设有高炮', place: '奈梅亨', date: '1944-09-16T00:00:00Z', sourceType: 'IMINT', grade: 'B3', status: 'new', note: '高炮阵地可威胁低空空降与滑翔机。' },
      { id: 'weather', category: '气象', label: '空降日天气良好', place: '荷兰', date: '1944-09-16T00:00:00Z', sourceType: 'OSINT', grade: 'A2', status: 'corroborated', note: '能见度与云底适合大规模空降。' },
      { id: 'lift-capacity', category: '空运能力', label: '一次只能空投部分师', place: '英格兰', date: '1944-09-15T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '运输机与滑翔机不足，后续梯队需要数日。' },
      { id: 'german-response', category: '相反证据', label: '德军第 2 装甲师可能就在阿纳姆', place: '阿纳姆', date: '1944-09-16T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B3', status: 'contradicted', note: '抵抗网络报告德军装甲部队在附近休整，兵力可能完整。' }
    ],
    sources: [
      { id: 'brit-21ag', name: '第 21 集团军群情报处', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-09-16T10:00:00Z', coords: [4.35, 50.85], note: '负责战役情报与空降协同。' },
      { id: 'dutch-res', name: '荷兰抵抗网络', type: 'RESISTANCE', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-09-16T09:00:00Z', coords: [5.9, 51.98], note: '铁路与公路观察覆盖阿纳姆—奈梅亨走廊。' },
      { id: 'raf-recon', name: '第 2 战术空军侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-09-15T17:00:00Z', coords: [0.5, 51.5], note: '低空照片辨认装甲车辆、高炮与桥梁状态。' },
      { id: 'ultra', name: 'ULTRA 德军通信', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'delayed', lastContact: '1944-09-15T22:00:00Z', coords: [-0.75, 51.99], note: '德军装甲部队的调动命令，传递存在时延。' },
      { id: 'polish-intel', name: '波兰流亡政府情报', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1944-09-14T18:00:00Z', coords: [21.0, 52.23], note: '通过波兰地下网络了解德军在东线的调动。' },
      { id: 'us-airborne', name: '美国第 82 空降师情报', type: 'OSINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1944-09-16T08:00:00Z', coords: [-1.1, 51.2], note: '空降部队对奈梅亨周边防御的现场判断。' }
    ],
    reports: [
      { id: 'mg1', sourceId: 'raf-recon', label: '阿纳姆周边出现装甲车辆', eventTime: '1944-09-14T12:00:00Z', received: '1944-09-14T18:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '侦察照片在阿纳姆以西发现装甲车辆与训练场，车辆数量足以构成一个营级以上单位。照片无法判断其燃料与维修状态。', keywords: [kw('装甲', 'threat'), kw('阿纳姆'), kw('侦察')] },
      { id: 'mg2', sourceId: 'dutch-res', label: '德军装甲部队在阿纳姆休整', eventTime: '1944-09-15T08:00:00Z', received: '1944-09-15T14:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '抵抗网络报告，德军第 2 装甲师残部在阿纳姆以东休整，仍有坦克与突击炮。当地居民看到车辆进出军营。', keywords: [kw('装甲', 'threat'), kw('休整'), kw('阿纳姆')] },
      { id: 'mg3', sourceId: 'dutch-res', label: '阿纳姆桥完整，桥头有检查站', eventTime: '1944-09-15T10:00:00Z', received: '1944-09-15T14:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '公路桥未被炸毁，桥面可通行车辆；桥头设有检查站与轻防空阵地。抵抗网络认为桥梁可在空降后迅速夺取。', keywords: [kw('桥梁'), kw('阿纳姆'), kw('空降')] },
      { id: 'mg4', sourceId: 'raf-recon', label: '奈梅亨桥头高炮密集', eventTime: '1944-09-15T14:00:00Z', received: '1944-09-15T18:00:00Z', grade: 'B3', stance: 'neutral', verified: true, text: '奈梅亨桥两端发现多处高炮阵地，射界覆盖空降场与桥面。照片无法确认口径与弹药储备。', keywords: [kw('高炮'), kw('桥梁'), kw('空降')] },
      { id: 'mg5', sourceId: 'ultra', label: '德军装甲师调动命令', eventTime: '1944-09-15T16:00:00Z', received: '1944-09-15T22:00:00Z', grade: 'A2', stance: 'contradicts', verified: true, text: '破译材料显示，德军正准备把装甲部队调往阿纳姆方向，命令中提到“休整后的第 2 装甲师”。具体到达时间不明。', keywords: [kw('装甲', 'threat'), kw('命令'), kw('阿纳姆')] },
      { id: 'mg6', sourceId: 'brit-21ag', label: '运输机不足，后续梯队需数日', eventTime: '1944-09-16T08:00:00Z', received: '1944-09-16T09:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '空运能力只够一次投送部分师，后续梯队与补给需要数日。若德军装甲部队反应迅速，先头部队可能在桥头被孤立。', keywords: [kw('空运'), kw('补给'), kw('桥梁')] },
      { id: 'mg7', sourceId: 'dutch-res', label: '阿纳姆桥未能夺取', eventTime: '1944-09-20T18:00:00Z', received: '1944-09-21T08:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '英军第 1 空降师在阿纳姆被德军装甲部队包围，未能夺取北桥头。走廊在奈梅亨以南被切断。', keywords: [kw('阿纳姆'), kw('装甲', 'threat'), kw('空降')] }
    ],
    facilities: [
      { id: 'arnhem-bridge', name: '阿纳姆公路桥', kind: 'coast', coords: [5.9, 51.98], status: '完整，德军设防', lastSeen: '1944-09-16', sourceId: 'dutch-res', note: '跨越莱茵河的关键桥梁，空降部队的最终目标。' },
      { id: 'nijmegen-bridge', name: '奈梅亨瓦尔桥', kind: 'coast', coords: [5.86, 51.84], status: '高炮密集', lastSeen: '1944-09-16', sourceId: 'raf-recon', note: '走廊上的第二座关键桥梁。' },
      { id: 'eindhoven', name: '埃因霍温', kind: 'city', coords: [5.47, 51.44], status: '空降场', lastSeen: '1944-09-16', sourceId: 'us-airborne', note: '美军第 101 空降师的着陆区与公路节点。' },
      { id: 'arnhem-barracks', name: '阿纳姆德军军营', kind: 'hq', coords: [5.95, 52.0], status: '装甲车辆活动', lastSeen: '1944-09-15', sourceId: 'raf-recon', note: '照片显示装甲车辆与训练场，可能是第 2 装甲师驻地。' },
      { id: 'volkel', name: '福尔克尔机场', kind: 'airfield', coords: [5.7, 51.65], status: '德军使用', lastSeen: '1944-09-16', sourceId: 'raf-recon', note: '走廊附近的德军机场，可威胁空降场。' }
    ],
    gaps: [
      { id: 'g1', question: '阿纳姆德军装甲部队的实际战斗力', detail: '照片与抵抗网络都确认有装甲车辆，但燃料、维修与编制不明。', request: '通过荷兰铁路员工与抵抗网络确认坦克出动能力。', unit: '荷兰抵抗网络', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '空降后德军增援速度', detail: '德军可从阿纳姆、代芬特尔与德国边境迅速调动。', request: '监听德军第 2 装甲师与第 1 空降集团军的无线电。', unit: 'ULTRA', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '后续空投能否在德军拦截前完成', detail: '运输机不足，第二梯队要等数日。', request: '重新计算空运架次与天气窗口，评估缩短走廊的可行性。', unit: '第一空降集团军', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '空降夺取三桥，装甲军通过', probability: 60, impact: 'high', evidence: 55, trigger: '空降保持突然性；德军装甲部队燃料不足；后续梯队按时到达。', note: '与桥梁完整和天气良好的报告最一致。', tone: 'base' },
      { id: 's2', label: '阿纳姆桥被装甲部队封锁', probability: 30, impact: 'high', evidence: 70, trigger: '第 2 装甲师迅速展开；空降场被高炮覆盖；后续梯队延迟。', note: '照片、抵抗网络与 ULTRA 都指向这一风险。', tone: 'risk' },
      { id: 's3', label: '走廊被切断，行动被迫撤退', probability: 10, impact: 'high', evidence: 45, trigger: '德军从两侧攻击公路；天气阻止补给空投。', note: '空运不足使这一情景始终存在。', tone: 'risk' }
    ],
    belief: [
      { date: '1944-09-14', label: '阿纳姆装甲照片', prior: 45, posterior: 35, reason: '装甲车辆的存在降低了“桥可轻易夺取”的信心。' },
      { date: '1944-09-15', label: '抵抗网络与 ULTRA 吻合', prior: 35, posterior: 28, reason: '多个来源都指向第 2 装甲师在阿纳姆附近。' },
      { date: '1944-09-16', label: '空运不足', prior: 28, posterior: 25, reason: '后续梯队延迟使先头部队的风险进一步上升。' }
    ],
    decisions: [
      { id: 'd1', label: '按计划发起空降', description: '利用天气窗口与突然性，按原定三桥方案发起“市场花园行动”。', gain: 4, risk: 4, support: 4, recommended: true, note: '战役已集结完毕，取消的政治与后勤成本很高；但必须为空降部队准备更强的反装甲手段。' },
      { id: 'd2', label: '缩小目标，只夺奈梅亨以南', description: '放弃阿纳姆北桥，集中兵力夺取埃因霍温与奈梅亨，缩短走廊。', gain: 3, risk: 2, support: 3, recommended: false, note: '更稳妥，但无法打开通往德国北部的战略通道。' },
      { id: 'd3', label: '推迟并增派运输机', description: '等待更多运输机与反坦克装备，确保第一梯队能同时投送。', gain: 4, risk: 3, support: 3, recommended: false, note: '能提高胜算，但德军防御会继续加强。' }
    ],
    coverage: [
      { region: '阿纳姆', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '奈梅亨', SIGINT: 1, HUMINT: 1, IMINT: 3, OSINT: 2 },
      { region: '埃因霍温走廊', SIGINT: 1, HUMINT: 2, IMINT: 2, OSINT: 2 },
      { region: '德军装甲部队', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 1 }
    ],
    hindsight: {
      verdict: '装甲风险被记录，却被计划忽略',
      outcome: '1944 年 9 月，盟军空降部队夺取了埃因霍温与奈梅亨，但未能守住阿纳姆北桥。英军第 1 空降师伤亡惨重，行动未能打开通往德国的走廊。',
      lesson: '当多个独立来源都指向同一个风险，而计划仍按“敌人不会那么快”推进时，问题已经不在情报收集，而在情报如何进入决策。'
    }
  }
];
