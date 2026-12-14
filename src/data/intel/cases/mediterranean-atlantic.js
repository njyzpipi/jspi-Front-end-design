import { kw } from './shared.js';

// 地中海与大西洋五案：塔兰托、俾斯麦、阿拉曼、西西里与安齐奥。
// 这些战场让情报模式覆盖海战、沙漠战与两栖登陆三种完全不同的节奏。
export const mediterraneanAtlanticCases = [
  {
    id: 'taranto-1940',
    eventIds: ['wa-battle_of_taranto_b', 'swordfish_taranto'],
    title: '塔兰托：鱼雷机夜袭前的舰队位置',
    subtitle: '地中海舰队情报处 · 马耳他侦察站',
    dateLabel: '1940-11-11',
    month: '1940-11',
    cutoff: '1940-11-10T12:00:00Z',
    classification: 'SECRET',
    office: 'Mediterranean Fleet Intelligence · 亚历山大',
    recipient: '坎宁安 / 海军部',
    focus: [17.24, 40.47],
    zoomHeight: 900000,
    summary: '意大利主力舰队集中停泊在塔兰托港。英国地中海舰队计划用航母舰载机发动夜间鱼雷攻击，但港内防雷网、浅水与月光条件都影响成败。',
    assessment: {
      headline: '意大利舰队主力仍在塔兰托，可用夜间鱼雷机突袭',
      judgment: '我们判断：意大利战列舰与巡洋舰集中在塔兰托内港，防雷网不足以覆盖所有泊位。若航母在夜间接近到有效航程，剑鱼式鱼雷机可对停泊舰队造成重大损失。',
      probability: 75,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1940-11-10 10:00',
      sourceCount: 6,
      dissent: '部分飞行员认为港内水深太浅，鱼雷会扎入海底；也有人担心月光会让攻击机成为高炮靶子。'
    },
    indicators: [
      { id: 'fleet-location', category: '舰队动向', label: '意大利主力舰队停泊塔兰托', place: '塔兰托', date: '1940-11-09T00:00:00Z', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '侦察照片显示战列舰与巡洋舰集中在内港。' },
      { id: 'nets', category: '防御设施', label: '防雷网未覆盖全部泊位', place: '塔兰托', date: '1940-11-09T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示部分战列舰外侧没有完整防雷网。' },
      { id: 'depth', category: '水文', label: '港内水深对空投鱼雷偏浅', place: '塔兰托', date: '1940-11-10T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'contradicted', note: '领航员认为需要调整鱼雷定深，否则会触底。' },
      { id: 'moon', category: '气象', label: '攻击夜月光充足', place: '塔兰托', date: '1940-11-10T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '月光有利于辨认泊位，也会提高高炮命中率。' },
      { id: 'aircraft', category: '兵力', label: '航母可出动剑鱼式鱼雷机', place: '地中海', date: '1940-11-09T00:00:00Z', sourceType: 'HUMINT', grade: 'A2', status: 'corroborated', note: '光辉号航母的剑鱼机群完成夜间训练。' },
      { id: 'flares', category: '战术', label: '照明弹可压制港内高炮', place: '塔兰托', date: '1940-11-10T00:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '计划用照明弹照亮目标并干扰防空炮手。' }
    ],
    sources: [
      { id: 'med-fleet', name: '地中海舰队情报处', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-11-10T10:00:00Z', coords: [29.92, 31.2], note: '坎宁安的战役情报与航空兵协调。' },
      { id: 'malta', name: '马耳他侦察站', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-11-09T18:00:00Z', coords: [14.51, 35.9], note: '马耳他起飞的侦察机拍摄塔兰托港。' },
      { id: 'admiralty', name: '英国海军部', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-11-09T22:00:00Z', coords: [-0.12, 51.5], note: '破译意大利海军通信，掌握舰队位置。' },
      { id: 'pow', name: '意大利战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1940-11-08T16:00:00Z', coords: [17.24, 40.47], note: '俘虏提供港内防雷网与高炮位置。' },
      { id: 'recon', name: '照相侦察判读组', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1940-11-09T20:00:00Z', coords: [14.51, 35.9], note: '辨认泊位、防雷网与舰种。' },
      { id: 'press', name: '意大利公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1940-11-09T12:00:00Z', coords: [12.5, 41.9], note: '报纸与广播提到舰队在港，需与照片核实。' }
    ],
    reports: [
      { id: 'tr1', sourceId: 'malta', label: '战列舰集中内港', eventTime: '1940-11-09T10:00:00Z', received: '1940-11-09T18:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '侦察照片显示，意大利战列舰与巡洋舰集中停泊在塔兰托内港，部分舰艇外侧没有完整防雷网。', keywords: [kw('战列舰'), kw('港口'), kw('侦察')] },
      { id: 'tr2', sourceId: 'recon', label: '防雷网存在缺口', eventTime: '1940-11-09T14:00:00Z', received: '1940-11-09T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '判读组认为，内港防雷网只覆盖部分泊位，战列舰外侧仍有可攻击的水面。网具可能因浅水无法完全展开。', keywords: [kw('防雷网'), kw('港口'), kw('战列舰')] },
      { id: 'tr3', sourceId: 'admiralty', label: '意大利舰队没有出港迹象', eventTime: '1940-11-09T16:00:00Z', received: '1940-11-09T22:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译通信显示，意大利舰队仍留在塔兰托，没有大规模出港计划。海军部认为未来数日是利用窗口。', keywords: [kw('舰队'), kw('塔兰托'), kw('通信')] },
      { id: 'tr4', sourceId: 'pow', label: '港内高炮与探照灯位置', eventTime: '1940-11-08T10:00:00Z', received: '1940-11-08T16:00:00Z', grade: 'C3', stance: 'neutral', verified: false, text: '俘虏称港内高炮集中在出入口与内港北侧，夜间有探照灯与拦阻气球。具体数量不确定。', keywords: [kw('高炮', 'threat'), kw('港口'), kw('夜间')] },
      { id: 'tr5', sourceId: 'med-fleet', label: '剑鱼机群完成夜间训练', eventTime: '1940-11-09T12:00:00Z', received: '1940-11-09T16:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '光辉号的剑鱼式鱼雷机已完成夜间起降与低空投放训练。飞行员熟悉港内泊位，但浅水定深仍需确认。', keywords: [kw('鱼雷机'), kw('夜间'), kw('训练')] },
      { id: 'tr6', sourceId: 'press', label: '月光与天气适合夜袭', eventTime: '1940-11-10T06:00:00Z', received: '1940-11-10T10:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '公开气象与月相资料显示，攻击夜月光充足、云量较少。月光有助于辨认泊位，也会让攻击机更显眼。', keywords: [kw('月光'), kw('气象'), kw('夜间')] },
      { id: 'tr7', sourceId: 'med-fleet', label: '塔兰托夜袭成功', eventTime: '1940-11-11T23:00:00Z', received: '1940-11-12T06:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '剑鱼机群夜袭塔兰托，重创意大利战列舰舰队。港内防雷网与浅水没有阻止鱼雷命中。', keywords: [kw('鱼雷机'), kw('战列舰'), kw('夜袭')] }
    ],
    facilities: [
      { id: 'mar-grande', name: '塔兰托内港', kind: 'port', coords: [17.24, 40.47], status: '舰队停泊', lastSeen: '1940-11-09', sourceId: 'malta', note: '意大利主力战列舰的主要锚地。' },
      { id: 'mar-piccolo', name: '塔兰托小港', kind: 'port', coords: [17.25, 40.48], status: '巡洋舰与驱逐舰', lastSeen: '1940-11-09', sourceId: 'recon', note: '内港北侧的小型舰艇泊位。' },
      { id: 'taranto-air', name: '塔兰托机场', kind: 'airfield', coords: [17.25, 40.5], status: '意大利空军使用', lastSeen: '1940-11-09', sourceId: 'recon', note: '港区防空与侦察机基地。' },
      { id: 'malta-base', name: '马耳他基地', kind: 'airfield', coords: [14.51, 35.9], status: '侦察机起飞', lastSeen: '1940-11-09', sourceId: 'malta', note: '英国在地中海的侦察与航空基地。' },
      { id: 'alexandria', name: '亚历山大港', kind: 'port', coords: [29.92, 31.2], status: '地中海舰队基地', lastSeen: '1940-11-10', sourceId: 'med-fleet', note: '坎宁安舰队的主力锚地。' }
    ],
    gaps: [
      { id: 'g1', question: '港内水深是否适合空投鱼雷', detail: '浅水可能导致鱼雷触底，需要调整定深与投放高度。', request: '由领航员与鱼雷军官联合计算投放参数。', unit: '地中海舰队', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '防雷网缺口是否足够大', detail: '照片显示部分泊位无网，但夜间判读可能出错。', request: '让侦察机在攻击前再次拍摄内港泊位。', unit: '马耳他侦察站', eta: '24 小时', priority: 'high' },
      { id: 'g3', question: '意大利高炮与探照灯的实际布置', detail: '俘虏口供不完整，夜间防空强度未知。', request: '核对港内高炮阵地与拦阻气球位置。', unit: '战俘审讯组', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '夜间鱼雷机重创停泊舰队', probability: 75, impact: 'high', evidence: 75, trigger: '舰队继续留在港内；防雷网缺口存在；月光与天气适合。', note: '照片、破译与训练报告共同支持这一判断。', tone: 'base' },
      { id: 's2', label: '攻击受损，舰队转移', probability: 15, impact: 'medium', evidence: 40, trigger: '鱼雷定深错误；高炮拦截有效；意大利舰队提前出港。', note: '浅水与防空仍是主要风险。', tone: 'risk' },
      { id: 's3', label: '舰队提前出港，攻击落空', probability: 10, impact: 'medium', evidence: 25, trigger: '意大利海军获得预警并转移锚地。', note: '破译显示舰队暂无出港计划，但不能完全排除。', tone: 'neutral' }
    ],
    belief: [
      { date: '1940-11-09', label: '舰队仍在内港', prior: 60, posterior: 70, reason: '照片与破译通信都确认舰队没有出港。' },
      { date: '1940-11-09', label: '防雷网存在缺口', prior: 70, posterior: 76, reason: '判读组找到可攻击的泊位。' },
      { date: '1940-11-10', label: '月光与训练', prior: 76, posterior: 78, reason: '夜间训练与天气条件支持攻击。' }
    ],
    decisions: [
      { id: 'd1', label: '按计划发动夜间鱼雷攻击', description: '由光辉号出动剑鱼式鱼雷机，在月光下低空突袭塔兰托内港。', gain: 5, risk: 3, support: 5, recommended: true, note: '舰队集中、防雷网有缺口，是难得的一次性机会。' },
      { id: 'd2', label: '推迟攻击，等待更多侦察', description: '再观察数日，确认防雷网缺口与高炮位置后再攻击。', gain: 3, risk: 3, support: 3, recommended: false, note: '更稳妥，但意大利舰队可能转移。' },
      { id: 'd3', label: '改用水面舰队夜战', description: '派巡洋舰与驱逐舰进入港外，寻找意大利舰队决战。', gain: 2, risk: 5, support: 2, recommended: false, note: '意大利舰队在港内，水面夜战难以达成突然性。' }
    ],
    coverage: [
      { region: '塔兰托港', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '地中海航道', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 2 },
      { region: '马耳他', SIGINT: 1, HUMINT: 2, IMINT: 3, OSINT: 1 },
      { region: '亚历山大', SIGINT: 1, HUMINT: 3, IMINT: 0, OSINT: 2 }
    ],
    hindsight: {
      verdict: '夜袭判断与战术执行均成功',
      outcome: '1940 年 11 月 11 日夜间，英国剑鱼机群突袭塔兰托，重创意大利战列舰舰队。此次行动证明航母舰载机可以改变海上力量平衡。',
      lesson: '情报的价值不只是知道敌人在哪里，还要知道防御的缝隙在哪里。防雷网的一个缺口，足以改变一支舰队的命运。'
    }
  },
  {
    id: 'bismarck-1941',
    eventIds: ['atl-004', 'atl-005'],
    title: '俾斯麦：丹麦海峡上的影子',
    subtitle: '英国海军部 · 海岸司令部',
    dateLabel: '1941-05-24',
    month: '1941-05',
    cutoff: '1941-05-23T12:00:00Z',
    classification: 'MOST SECRET',
    office: 'Admiralty Operational Intelligence · 伦敦',
    recipient: '本土舰队 / 海军部',
    focus: [-27.5, 66.5],
    zoomHeight: 1600000,
    summary: '德国战列舰俾斯麦号与重巡洋舰欧根亲王号试图突入大西洋袭击商船。英国情报必须在挪威海域的迷雾与假航线中，判断它们会走哪条海峡。',
    assessment: {
      headline: '俾斯麦号很可能经丹麦海峡突入大西洋',
      judgment: '我们判断：俾斯麦号与欧根亲王号已离开波罗的海，最可能经丹麦海峡进入大西洋。挪威方向的航线也可能是牵制，但冰岛与格陵兰之间的海峡更符合袭击商船的目标。',
      probability: 70,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1941-05-23 10:00',
      sourceCount: 6,
      dissent: '部分军官认为俾斯麦号仍可能经法罗群岛以南或北海返回，丹麦海峡的冰情不适合高速通过。'
    },
    indicators: [
      { id: 'bergen-signal', category: '舰队动向', label: '俾斯麦号在卑尔根短暂停留', place: '卑尔根', date: '1941-05-21T00:00:00Z', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '侦察照片拍到俾斯麦号与欧根亲王号在峡湾锚地。' },
      { id: 'departure', category: '舰队动向', label: '德军舰队离开挪威海域', place: '挪威海', date: '1941-05-22T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '无线电测向显示舰队向西北移动。' },
      { id: 'ice', category: '水文', label: '丹麦海峡冰情允许通过', place: '丹麦海峡', date: '1941-05-22T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '海冰边缘比往年偏北，海峡航道可用。' },
      { id: 'tanker-signal', category: '后勤', label: '德军油轮在格陵兰以南待命', place: '大西洋', date: '1941-05-22T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'new', note: '油轮位置暗示德军计划在大西洋中部补给。' },
      { id: 'swedish', category: '海峡动向', label: '瑞典海军观察到德军舰队通过卡特加特', place: '卡特加特海峡', date: '1941-05-20T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '瑞典方面报告战列舰与巡洋舰向北航行。' },
      { id: 'weather', category: '气象', label: '丹麦海峡有雾与浮冰', place: '丹麦海峡', date: '1941-05-23T00:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '能见度低，有利于德军隐蔽，也会影响英军雷达与炮战。' }
    ],
    sources: [
      { id: 'admiralty', name: '英国海军部作战情报', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1941-05-23T10:00:00Z', coords: [-0.12, 51.5], note: '整合测向、破译与舰队报告。' },
      { id: 'bletchley', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1941-05-22T22:00:00Z', coords: [-0.75, 51.99], note: '破译德军海军通信。' },
      { id: 'coastal', name: '海岸司令部', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1941-05-22T18:00:00Z', coords: [-0.5, 51.5], note: '挪威海域的侦察机与雷达巡逻。' },
      { id: 'norway', name: '挪威抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-05-21T20:00:00Z', coords: [5.32, 60.39], note: '观察卑尔根峡湾与德军舰队。' },
      { id: 'sweden', name: '瑞典海军情报', type: 'OSINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1941-05-20T16:00:00Z', coords: [18.07, 59.33], note: '中立国观察卡特加特海峡的舰队通过。' },
      { id: 'press', name: '公开航运消息', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1941-05-22T12:00:00Z', coords: [-9.14, 38.72], note: '商船报告与港口消息，需与军事情报核实。' }
    ],
    reports: [
      { id: 'bs1', sourceId: 'coastal', label: '卑尔根峡湾发现俾斯麦号', eventTime: '1941-05-21T08:00:00Z', received: '1941-05-21T14:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '侦察照片显示，俾斯麦号与欧根亲王号停泊在卑尔根附近峡湾，周围有防空设施。舰队可能即将出港。', keywords: [kw('俾斯麦'), kw('港口'), kw('侦察')] },
      { id: 'bs2', sourceId: 'norway', label: '德军舰队夜间离港', eventTime: '1941-05-21T22:00:00Z', received: '1941-05-22T06:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '抵抗网络报告，俾斯麦号与欧根亲王号在夜间离开峡湾，向西北方向航行。具体航线不明。', keywords: [kw('俾斯麦'), kw('航线'), kw('夜间'), kw('丹麦海峡')] },
      { id: 'bs3', sourceId: 'sweden', label: '德军舰队通过卡特加特', eventTime: '1941-05-20T12:00:00Z', received: '1941-05-20T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '瑞典海军观察到一艘德国战列舰与一艘重巡洋舰通过卡特加特海峡向北航行，航速较高。', keywords: [kw('战列舰'), kw('海峡'), kw('航线')] },
      { id: 'bs4', sourceId: 'bletchley', label: '油轮位置指向大西洋', eventTime: '1941-05-22T10:00:00Z', received: '1941-05-22T22:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译通信显示，德军油轮与补给船在格陵兰以南待命。俾斯麦号可能计划经丹麦海峡进入大西洋，在那里接受补给。', keywords: [kw('补给'), kw('大西洋'), kw('海峡')] },
      { id: 'bs5', sourceId: 'press', label: '商船报告丹麦海峡有军舰', eventTime: '1941-05-22T18:00:00Z', received: '1941-05-23T08:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '一艘中立商船报告，在丹麦海峡附近看到大型军舰与重巡洋舰。报告位置模糊，可能是俾斯麦号。', keywords: [kw('商船'), kw('海峡'), kw('战列舰'), kw('丹麦海峡')] },
      { id: 'bs6', sourceId: 'admiralty', label: '丹麦海峡冰情允许通过', eventTime: '1941-05-22T14:00:00Z', received: '1941-05-23T10:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '海军部评估，丹麦海峡海冰边缘偏北，航道足够让战列舰高速通过。天气有雾，有利于德军隐蔽。', keywords: [kw('海峡'), kw('气象'), kw('航线')] },
      { id: 'bs7', sourceId: 'coastal', label: '丹麦海峡接战', eventTime: '1941-05-24T06:00:00Z', received: '1941-05-24T12:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '英国战列巡洋舰胡德号与威尔士亲王号在丹麦海峡与俾斯麦号接战，胡德号被击沉。俾斯麦号继续南下。', keywords: [kw('海峡'), kw('战列舰'), kw('接战')] }
    ],
    facilities: [
      { id: 'bergen', name: '卑尔根峡湾', kind: 'port', coords: [5.32, 60.39], status: '德军舰队锚地', lastSeen: '1941-05-21', sourceId: 'norway', note: '俾斯麦号出航前的最后锚地。' },
      { id: 'denmark-strait', name: '丹麦海峡', kind: 'coast', coords: [-27.5, 66.5], status: '浮冰与雾', lastSeen: '1941-05-23', sourceId: 'admiralty', note: '冰岛与格陵兰之间的关键航道。' },
      { id: 'scapa', name: '斯卡帕湾', kind: 'port', coords: [-2.96, 58.8], status: '本土舰队基地', lastSeen: '1941-05-23', sourceId: 'admiralty', note: '英国本土舰队的主力锚地。' },
      { id: 'brest', name: '布雷斯特', kind: 'port', coords: [-4.49, 48.39], status: '德军占领港口', lastSeen: '1941-05-22', sourceId: 'bletchley', note: '俾斯麦号可能前往的法国西海岸港口。' },
      { id: 'tanker', name: '格陵兰以南油轮', kind: 'fuel', coords: [-35.0, 58.0], status: '德军补给船', lastSeen: '1941-05-22', sourceId: 'bletchley', note: '为突入大西洋的德军舰队提供燃料。' }
    ],
    gaps: [
      { id: 'g1', question: '俾斯麦号走丹麦海峡还是法罗群岛以南', detail: '两条航线都可能通往大西洋，冰情与燃料是判断关键。', request: '核对德军油轮位置与丹麦海峡冰情。', unit: '海军部', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '俾斯麦号的燃料与航速', detail: '战列舰需要高速通过海峡，燃料消耗会影响后续行动。', request: '通过通信与油轮位置推算德军补给计划。', unit: '布莱切利园', eta: '18 小时', priority: 'high' },
      { id: 'g3', question: '德军是否有第二支舰队牵制', detail: '挪威海域可能出现巡洋舰或潜艇协同。', request: '扩大海岸司令部侦察范围，监视挪威北部。', unit: '海岸司令部', eta: '24 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '俾斯麦号经丹麦海峡突入大西洋', probability: 70, impact: 'high', evidence: 70, trigger: '舰队继续向西北航行；油轮在格陵兰以南待命。', note: '油轮位置与冰情报告最支持这一航线。', tone: 'base' },
      { id: 's2', label: '俾斯麦号经法罗群岛以南', probability: 20, impact: 'high', evidence: 40, trigger: '舰队转向东南；英国巡逻机在法罗群岛发现踪迹。', note: '航线更短，但更容易被英军发现。', tone: 'risk' },
      { id: 's3', label: '俾斯麦号返回挪威或波罗的海', probability: 10, impact: 'medium', evidence: 25, trigger: '舰队掉头；德国港口出现补给准备。', note: '与油轮待命不符，但不能完全排除。', tone: 'neutral' }
    ],
    belief: [
      { date: '1941-05-21', label: '卑尔根照片', prior: 40, posterior: 50, reason: '俾斯麦号确实在挪威，出航方向仍未确定。' },
      { date: '1941-05-22', label: '油轮待命', prior: 50, posterior: 62, reason: '补给船位置说明德军计划进入大西洋。' },
      { date: '1941-05-23', label: '冰情与雾', prior: 62, posterior: 70, reason: '丹麦海峡可以通行，且雾有利于隐蔽。' }
    ],
    decisions: [
      { id: 'd1', label: '派本土舰队封锁丹麦海峡', description: '让胡德号、威尔士亲王号与巡洋舰进入丹麦海峡，准备拦截俾斯麦号。', gain: 5, risk: 3, support: 5, recommended: true, note: '如果判断正确，这是唯一能在俾斯麦号进入大西洋前拦截的位置。' },
      { id: 'd2', label: '把舰队留在斯卡帕湾等待确认', description: '避免过早出海，等侦察机确认航线后再出动。', gain: 3, risk: 4, support: 3, recommended: false, note: '更稳妥，但可能错过拦截窗口。' },
      { id: 'd3', label: '优先护航大西洋商船队', description: '把战列舰用于保护商船队，避免与俾斯麦号正面决战。', gain: 3, risk: 3, support: 3, recommended: false, note: '能减少商船损失，但会让俾斯麦号继续威胁航线。' }
    ],
    coverage: [
      { region: '挪威海', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '丹麦海峡', SIGINT: 2, HUMINT: 1, IMINT: 2, OSINT: 3 },
      { region: '大西洋', SIGINT: 3, HUMINT: 1, IMINT: 1, OSINT: 2 },
      { region: '德国港口', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 1 }
    ],
    hindsight: {
      verdict: '航线判断正确，拦截代价惨重',
      outcome: '1941 年 5 月 24 日，俾斯麦号在丹麦海峡击沉胡德号，随后被英国舰队追击，5 月 27 日被击沉。',
      lesson: '海战情报的难点不是找不到敌人，而是在正确的海峡、正确的时间，把正确的舰艇放在那里。'
    }
  },
  {
    id: 'el-alamein-1942',
    eventIds: ['cdb-387', 'cdb-388'],
    title: '阿拉曼：雷场与月光下的突破口',
    subtitle: '中东司令部情报处 · 布莱切利园',
    dateLabel: '1942-10-23',
    month: '1942-10',
    cutoff: '1942-10-22T12:00:00Z',
    classification: 'MOST SECRET',
    office: 'GHQ Middle East · 开罗',
    recipient: '蒙哥马利 / 第八集团军',
    focus: [28.95, 30.83],
    zoomHeight: 800000,
    summary: '第八集团军准备在阿拉曼发动反攻。德军防线由雷场、反坦克炮与装甲预备队组成，情报必须判断哪一段阵地最薄弱，以及德军装甲部队会在何时反击。',
    assessment: {
      headline: '阿拉曼防线可在夜间炮火与工兵掩护下被突破',
      judgment: '我们判断：德军防线正面雷场密集，但装甲预备队燃料不足，反击速度有限。第八集团军可在夜间以炮火与工兵开辟通道，在北部与南部同时施压，迫使德军分散装甲力量。',
      probability: 65,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1942-10-22 10:00',
      sourceCount: 6,
      dissent: '部分工兵军官认为雷场密度被低估，夜间开辟通道可能需要超过计划时间。'
    },
    indicators: [
      { id: 'minefield', category: '防御工事', label: '阿拉曼正面雷场密度很高', place: '阿拉曼', date: '1942-10-18T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示雷场与反坦克壕沟连续配置。' },
      { id: 'fuel', category: '后勤', label: '德军装甲部队燃料短缺', place: '阿拉曼', date: '1942-10-20T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '破译通信显示德军油料补给不足，装甲部队机动受限。' },
      { id: 'reserves', category: '敌军预备队', label: '德军装甲师位于防线后方', place: '阿拉曼', date: '1942-10-19T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '装甲部队分散在南北两翼，可能用于反击。' },
      { id: 'rail', category: '后勤', label: '英军铁路与补给线已延伸至前线', place: '阿拉曼', date: '1942-10-21T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '第八集团军储备了足够的弹药与燃料。' },
      { id: 'deception', category: '欺骗行动', label: '英军在南线制造主攻假象', place: '阿拉曼', date: '1942-10-20T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '假坦克、假油管与无线电欺骗让德军误判主攻方向。' },
      { id: 'weather', category: '气象', label: '攻击夜月光充足', place: '阿拉曼', date: '1942-10-22T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '月光有利于夜间炮火与工兵作业。' }
    ],
    sources: [
      { id: 'ghq', name: '中东司令部情报处', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-10-22T10:00:00Z', coords: [31.24, 30.04], note: '整合沙漠侦察、俘虏与破译情报。' },
      { id: 'ultra', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-10-21T22:00:00Z', coords: [-0.75, 51.99], note: '破译德军非洲军团通信。' },
      { id: 'raf', name: '皇家空军侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-10-21T18:00:00Z', coords: [31.24, 30.04], note: '拍摄雷场、装甲集结与机场。' },
      { id: 'lrdg', name: '远程沙漠小组', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-10-20T20:00:00Z', coords: [28.95, 30.83], note: '深入德军后方观察补给与车队。' },
      { id: 'pow', name: '战俘审讯组', type: 'POW', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-10-21T16:00:00Z', coords: [28.95, 30.83], note: '俘虏来自德军步兵与装甲师。' },
      { id: 'deserters', name: '意大利逃兵', type: 'POW', reliability: 'C', credibility: 3, status: 'active', lastContact: '1942-10-21T14:00:00Z', coords: [28.95, 30.83], note: '意大利士兵提供防线与士气信息。' }
    ],
    reports: [
      { id: 'ea1', sourceId: 'raf', label: '雷场与反坦克壕沟连续', eventTime: '1942-10-18T08:00:00Z', received: '1942-10-18T16:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '侦察照片显示，阿拉曼正面雷场与反坦克壕沟连续配置，部分区段还有混凝土掩体。夜间开辟通道可能需要比计划更长的时间。', keywords: [kw('雷场', 'threat'), kw('反坦克'), kw('阵地')] },
      { id: 'ea2', sourceId: 'ultra', label: '德军燃料短缺', eventTime: '1942-10-20T10:00:00Z', received: '1942-10-20T22:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译通信显示，德军非洲军团燃料补给不足，装甲师只能维持有限机动。油料短缺会削弱德军反击速度。', keywords: [kw('燃料', 'threat'), kw('补给'), kw('装甲', 'threat')] },
      { id: 'ea3', sourceId: 'raf', label: '装甲师分散在防线后方', eventTime: '1942-10-19T12:00:00Z', received: '1942-10-19T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '照片显示德军装甲师分散在南北两翼后方，没有集中成反击拳头。英军可以通过多路进攻迫使德军进一步分散。', keywords: [kw('装甲', 'threat'), kw('预备队'), kw('防线')] },
      { id: 'ea4', sourceId: 'lrdg', label: '德军后方补给车队减少', eventTime: '1942-10-20T12:00:00Z', received: '1942-10-20T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '远程沙漠小组报告，德军后方卡车车队明显减少，部分补给点已空。燃料与弹药短缺可能限制德军持续作战。', keywords: [kw('补给'), kw('燃料', 'threat'), kw('卡车')] },
      { id: 'ea5', sourceId: 'pow', label: '俘虏称德军士气低落', eventTime: '1942-10-21T10:00:00Z', received: '1942-10-21T16:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '俘虏称德军部队士气低落，意大利部队更不愿意作战。部分士兵认为防线无法长期坚守。', keywords: [kw('士气'), kw('防御'), kw('俘虏')] },
      { id: 'ea6', sourceId: 'ghq', label: '欺骗行动让德军误判主攻', eventTime: '1942-10-21T14:00:00Z', received: '1942-10-22T08:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '英军在南线制造假坦克、假油管与无线电欺骗，德军可能仍认为主攻在南线。实际主攻将集中在北线。', keywords: [kw('欺骗'), kw('主攻'), kw('无线电')] },
      { id: 'ea7', sourceId: 'ultra', label: '阿拉曼进攻开始', eventTime: '1942-10-23T22:00:00Z', received: '1942-10-24T06:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '英军第八集团军在阿拉曼发动进攻，炮火准备后工兵开始开辟雷场通道。德军装甲部队因燃料短缺未能迅速反击。', keywords: [kw('进攻'), kw('雷场', 'threat'), kw('装甲', 'threat')] }
    ],
    facilities: [
      { id: 'alamein-line', name: '阿拉曼防线', kind: 'coast', coords: [28.95, 30.83], status: '雷场与反坦克阵地', lastSeen: '1942-10-22', sourceId: 'raf', note: '德军在沙漠中构筑的连续防御阵地。' },
      { id: 'alamein-rail', name: '阿拉曼铁路', kind: 'rail', coords: [28.95, 30.9], status: '英军补给线', lastSeen: '1942-10-21', sourceId: 'ghq', note: '第八集团军的主要补给通道。' },
      { id: 'alamein-air', name: '阿拉曼机场', kind: 'airfield', coords: [28.9, 30.8], status: '英军航空兵使用', lastSeen: '1942-10-22', sourceId: 'raf', note: '皇家空军的前线机场。' },
      { id: 'alexandria', name: '亚历山大港', kind: 'port', coords: [29.92, 31.2], status: '英军基地', lastSeen: '1942-10-21', sourceId: 'ghq', note: '中东司令部的主要港口与补给基地。' },
      { id: 'german-hq', name: '德军非洲军团司令部', kind: 'hq', coords: [28.95, 31.0], status: '防线后方', lastSeen: '1942-10-20', sourceId: 'lrdg', note: '隆美尔的战役指挥所。' }
    ],
    gaps: [
      { id: 'g1', question: '雷场通道需要多长时间开辟', detail: '雷场密度高，夜间工兵作业可能暴露在炮火下。', request: '由工兵根据照片估算通道宽度与扫雷时间。', unit: '第八集团军工兵', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '德军装甲部队会在何时反击', detail: '燃料短缺限制了反击速度，但具体时间不明。', request: '监听德军装甲师与非洲军团司令部的通信。', unit: 'ULTRA', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '欺骗行动是否成功', detail: '德军是否仍认为主攻在南线，需要通过通信确认。', request: '分析德军部队调动与无线电反应。', unit: '中东司令部', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '英军突破雷场，德军装甲反击失败', probability: 65, impact: 'high', evidence: 70, trigger: '工兵按时开辟通道；德军燃料短缺；欺骗行动成功。', note: '燃料与装甲分散的报告支持这一判断。', tone: 'base' },
      { id: 's2', label: '进攻受阻，双方消耗', probability: 20, impact: 'medium', evidence: 50, trigger: '雷场通道开辟缓慢；德军装甲部队及时反击。', note: '雷场密度是最大不确定因素。', tone: 'risk' },
      { id: 's3', label: '德军主动撤退', probability: 15, impact: 'medium', evidence: 35, trigger: '德军补给崩溃；隆美尔决定保存装甲部队。', note: '燃料短缺可能迫使德军撤退，但希特勒可能禁止。', tone: 'opportunity' }
    ],
    belief: [
      { date: '1942-10-18', label: '雷场密度高', prior: 55, posterior: 45, reason: '照片显示防御纵深，突破时间可能被拉长。' },
      { date: '1942-10-20', label: '德军燃料短缺', prior: 45, posterior: 55, reason: '装甲部队机动受限，反击威胁下降。' },
      { date: '1942-10-21', label: '欺骗行动奏效', prior: 55, posterior: 62, reason: '德军仍把注意力放在南线，主攻突然性提高。' }
    ],
    decisions: [
      { id: 'd1', label: '按计划在夜间发动进攻', description: '以炮火准备与工兵扫雷开路，在北线发动主攻，同时在南线保持压力。', gain: 5, risk: 3, support: 5, recommended: true, note: '德军燃料短缺与装甲分散，是进攻的最佳窗口。' },
      { id: 'd2', label: '推迟进攻，等待更多补给', description: '继续储备弹药与燃料，等待德军进一步削弱。', gain: 3, risk: 3, support: 3, recommended: false, note: '更稳妥，但德军也可能得到增援。' },
      { id: 'd3', label: '改为有限目标进攻', description: '只夺取前沿阵地，不试图突破整个防线。', gain: 3, risk: 2, support: 3, recommended: false, note: '伤亡较小，但无法改变北非战局。' }
    ],
    coverage: [
      { region: '阿拉曼防线', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '德军后方', SIGINT: 3, HUMINT: 2, IMINT: 1, OSINT: 1 },
      { region: '南线', SIGINT: 2, HUMINT: 1, IMINT: 2, OSINT: 2 },
      { region: '开罗', SIGINT: 1, HUMINT: 3, IMINT: 0, OSINT: 2 }
    ],
    hindsight: {
      verdict: '突破判断正确，消耗战按计划展开',
      outcome: '1942 年 10 月 23 日，英军第八集团军在阿拉曼发动进攻，经过十二天战斗突破德军防线。隆美尔的非洲军团开始撤退。',
      lesson: '在沙漠战中，燃料与雷场比师的数量更能决定胜负。情报把德军的燃料短缺翻译成了“反击不会太快”，这比单纯统计坦克数量更有价值。'
    }
  },
  {
    id: 'sicily-1943',
    eventIds: ['wa-allied_invasion_of_sicily_b'],
    title: '西西里：登陆前的海岸防御判断',
    subtitle: '盟军地中海司令部 · 马耳他情报站',
    dateLabel: '1943-07-10',
    month: '1943-07',
    cutoff: '1943-07-09T12:00:00Z',
    classification: 'BIGOT',
    office: 'AFHQ G-2 · 阿尔及尔',
    recipient: '艾森豪威尔 / 亚历山大',
    focus: [14.0, 37.5],
    zoomHeight: 900000,
    summary: '盟军计划登陆西西里，目标是夺取岛屿并打开地中海航线。情报必须判断意大利海岸防御的强度、德军装甲师的反应速度，以及空降部队能否切断增援。',
    assessment: {
      headline: '西西里东南岸可在数日内被登陆并建立稳固滩头',
      judgment: '我们判断：意大利海岸防御部队战斗力有限，德军装甲师数量不足，盟军可在东南岸登陆并建立稳固滩头。主要风险是德军装甲反击与空降部队的分散。',
      probability: 70,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1943-07-09 10:00',
      sourceCount: 6,
      dissent: '海军担心东南岸风浪与浅滩；空军认为德军装甲师可能在登陆首日就发动反击。'
    },
    indicators: [
      { id: 'coastal', category: '防御工事', label: '意大利海岸防御以固定炮台为主', place: '西西里东南岸', date: '1943-07-05T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示海岸炮台与机枪阵地，缺少纵深工事。' },
      { id: 'italian-div', category: '敌军兵力', label: '意大利海岸师兵力不足', place: '西西里', date: '1943-07-06T00:00:00Z', sourceType: 'POW', grade: 'B2', status: 'corroborated', note: '俘虏称海岸师缺编，装备老旧，士气低落。' },
      { id: 'armor', category: '敌军预备队', label: '德军赫尔曼·戈林师在岛内', place: '西西里', date: '1943-07-07T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '装甲部队位于岛内，可在数小时内增援海岸。' },
      { id: 'weather', category: '气象', label: '登陆日海况良好', place: '西西里', date: '1943-07-09T00:00:00Z', sourceType: 'OSINT', grade: 'A2', status: 'corroborated', note: '风浪较小，适合登陆艇与空降。' },
      { id: 'airborne', category: '空降', label: '空降场风力可能影响伞降', place: '西西里', date: '1943-07-09T00:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '夜间风力较大，伞兵可能分散。' },
      { id: 'deception', category: '欺骗行动', label: '盟军制造进攻撒丁岛的假象', place: '地中海', date: '1943-07-01T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '“肉馅行动”让德军以为主攻在希腊或撒丁岛。' }
    ],
    sources: [
      { id: 'afhq', name: '盟军地中海司令部', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1943-07-09T10:00:00Z', coords: [3.06, 36.75], note: '统筹登陆战役情报与军种协调。' },
      { id: 'ultra', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1943-07-08T22:00:00Z', coords: [-0.75, 51.99], note: '破译德军对西西里防御的判断。' },
      { id: 'malta', name: '马耳他情报站', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1943-07-08T18:00:00Z', coords: [14.51, 35.9], note: '侦察机拍摄海岸防御与装甲集结。' },
      { id: 'resistance', name: '西西里抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1943-07-08T20:00:00Z', coords: [14.0, 37.5], note: '观察德军装甲部队与海岸阵地。' },
      { id: 'photo', name: '盟军照相侦察判读组', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1943-07-07T18:00:00Z', coords: [3.06, 36.75], note: '辨认滩头、炮台与机场。' },
      { id: 'pow', name: '意大利战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1943-07-07T16:00:00Z', coords: [14.0, 37.5], note: '俘虏来自海岸师与后勤单位。' }
    ],
    reports: [
      { id: 'sc1', sourceId: 'malta', label: '海岸炮台集中但纵深薄弱', eventTime: '1943-07-05T08:00:00Z', received: '1943-07-05T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察照片显示，西西里东南岸的海岸炮台与机枪阵地集中在滩头，纵深工事较少。登陆部队若压制炮台，可较快建立滩头。', keywords: [kw('海岸炮台'), kw('滩头'), kw('侦察')] },
      { id: 'sc2', sourceId: 'pow', label: '意大利海岸师缺编', eventTime: '1943-07-06T10:00:00Z', received: '1943-07-06T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '俘虏称海岸师兵力不足，装备老旧，士兵多为本地人，战斗意愿低。部分阵地只有少量机枪与旧式火炮。', keywords: [kw('海岸师'), kw('防御'), kw('俘虏')] },
      { id: 'sc3', sourceId: 'resistance', label: '德军装甲师在岛内', eventTime: '1943-07-07T12:00:00Z', received: '1943-07-07T20:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '抵抗网络报告，德军赫尔曼·戈林装甲师与第 15 装甲掷弹兵师位于岛内，可在数小时内向海岸增援。装甲反击是登陆后的主要威胁。', keywords: [kw('装甲', 'threat'), kw('增援'), kw('反击')] },
      { id: 'sc4', sourceId: 'ultra', label: '德军认为主攻在撒丁岛', eventTime: '1943-07-01T14:00:00Z', received: '1943-07-02T22:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译通信显示，德军高层仍认为盟军主攻可能在撒丁岛或希腊，西西里防御没有得到最高优先级。欺骗行动正在发挥作用。', keywords: [kw('欺骗'), kw('主攻'), kw('通信')] },
      { id: 'sc5', sourceId: 'afhq', label: '登陆日海况良好', eventTime: '1943-07-09T06:00:00Z', received: '1943-07-09T09:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '气象预报显示，登陆日风浪较小，适合登陆艇抢滩；夜间空降风力较大，伞兵可能分散，但不影响整体行动。', keywords: [kw('气象'), kw('登陆'), kw('空降')] },
      { id: 'sc6', sourceId: 'photo', label: '空降场与滩头障碍', eventTime: '1943-07-07T10:00:00Z', received: '1943-07-07T18:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '照片显示，滩头有少量障碍与反登陆桩，空降场周围有高炮。空降部队需要在夜间快速集结，否则可能被逐个击破。', keywords: [kw('空降'), kw('滩头'), kw('高炮')] },
      { id: 'sc7', sourceId: 'afhq', label: '登陆成功，滩头建立', eventTime: '1943-07-10T08:00:00Z', received: '1943-07-10T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军在西西里东南岸登陆成功，意大利海岸师迅速崩溃，德军装甲师开始反击但未能将盟军赶下海。', keywords: [kw('登陆'), kw('装甲', 'threat'), kw('滩头')] }
    ],
    facilities: [
      { id: 'gela', name: '杰拉滩头', kind: 'coast', coords: [14.25, 37.07], status: '登陆点', lastSeen: '1943-07-09', sourceId: 'photo', note: '美军登陆的主要滩头，附近有德军装甲师。' },
      { id: 'syracuse', name: '锡拉库萨', kind: 'port', coords: [15.29, 37.07], status: '英军登陆点', lastSeen: '1943-07-09', sourceId: 'photo', note: '英军登陆与港口夺取目标。' },
      { id: 'messina', name: '墨西拿', kind: 'port', coords: [15.55, 38.19], status: '德军撤退港口', lastSeen: '1943-07-08', sourceId: 'resistance', note: '西西里与意大利本土之间的海峡港口。' },
      { id: 'catania', name: '卡塔尼亚机场', kind: 'airfield', coords: [15.07, 37.5], status: '德军使用', lastSeen: '1943-07-07', sourceId: 'malta', note: '岛东部的德军机场。' },
      { id: 'palermo', name: '巴勒莫', kind: 'port', coords: [13.36, 38.12], status: '岛西主要港口', lastSeen: '1943-07-06', sourceId: 'malta', note: '西西里西北部的港口与补给节点。' }
    ],
    gaps: [
      { id: 'g1', question: '德军装甲师反击的时间与方向', detail: '装甲师在岛内，但具体位置与燃料状况不明。', request: '监听德军装甲师与意大利第 6 集团军的通信。', unit: 'ULTRA', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '空降部队能否在夜间集结', detail: '风力较大，伞兵可能分散。', request: '评估空降场风力与地面高炮威胁。', unit: '空降军', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '意大利海岸师的实际战斗力', detail: '俘虏口供乐观，但不同阵地差异很大。', request: '通过抵抗网络核实各滩头守军番号与装备。', unit: '西西里抵抗网络', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '东南岸登陆成功，德军反击被击退', probability: 70, impact: 'high', evidence: 70, trigger: '意大利海岸师崩溃；德军装甲师燃料不足；空降部队切断增援。', note: '海岸防御与欺骗行动的证据支持这一判断。', tone: 'base' },
      { id: 's2', label: '登陆受阻，滩头被装甲反击压缩', probability: 20, impact: 'high', evidence: 50, trigger: '德军装甲师在首日反击；空降部队分散；海军炮火支援不足。', note: '德军装甲师的存在使这一风险始终很高。', tone: 'risk' },
      { id: 's3', label: '登陆成功但德军有序撤退', probability: 10, impact: 'medium', evidence: 35, trigger: '德军放弃海岸，退守墨西拿等待撤回本土。', note: '德军可能选择保存兵力而非死守。', tone: 'neutral' }
    ],
    belief: [
      { date: '1943-07-05', label: '海岸防御纵深薄弱', prior: 55, posterior: 62, reason: '照片显示炮台集中在滩头，缺少纵深。' },
      { date: '1943-07-07', label: '德军装甲师在岛内', prior: 62, posterior: 55, reason: '装甲反击是登陆后的主要威胁。' },
      { date: '1943-07-09', label: '欺骗与气象', prior: 55, posterior: 65, reason: '德军仍误判主攻方向，海况适合登陆。' }
    ],
    decisions: [
      { id: 'd1', label: '按计划登陆西西里东南岸', description: '以美军与英军分别在杰拉与锡拉库萨登陆，空降部队切断增援。', gain: 5, risk: 3, support: 5, recommended: true, note: '海岸防御薄弱与欺骗行动成功，是登陆的最佳窗口。' },
      { id: 'd2', label: '扩大登陆正面，同时夺取巴勒莫', description: '把登陆范围扩展到岛西，直接夺取主要港口。', gain: 3, risk: 4, support: 3, recommended: false, note: '兵力分散，可能被德军装甲部队各个击破。' },
      { id: 'd3', label: '推迟登陆，等待德军进一步削弱', description: '继续空袭与欺骗，等德军装甲部队调离后再登陆。', gain: 3, risk: 3, support: 2, recommended: false, note: '可能降低抵抗，但也会失去战略突然性。' }
    ],
    coverage: [
      { region: '西西里东南岸', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '岛内装甲部队', SIGINT: 3, HUMINT: 2, IMINT: 2, OSINT: 1 },
      { region: '墨西拿', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 2 },
      { region: '地中海', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 2 }
    ],
    hindsight: {
      verdict: '登陆判断正确，装甲反击被击退',
      outcome: '1943 年 7 月 10 日，盟军在西西里登陆成功。意大利海岸师迅速崩溃，德军装甲部队的反击未能将盟军赶下海。',
      lesson: '两栖登陆的情报判断，关键不是“敌人有多少人”，而是“敌人多久能到滩头”。装甲预备队的距离与燃料，往往比海岸炮台更重要。'
    }
  },
  {
    id: 'anzio-1944',
    eventIds: ['cdb-443', 'cdb-444'],
    title: '安齐奥：登陆后的罗马之路',
    subtitle: '盟军地中海司令部 · 意大利抵抗网络',
    dateLabel: '1944-01-22',
    month: '1944-01',
    cutoff: '1944-01-21T12:00:00Z',
    classification: 'BIGOT',
    office: 'AFHQ G-2 · 阿尔及尔',
    recipient: '亚历山大 / 美国第五集团军',
    focus: [12.62, 41.45],
    zoomHeight: 700000,
    summary: '盟军计划在安齐奥登陆，绕过古斯塔夫防线，直取罗马。情报判断德军在滩头后方兵力薄弱，但凯塞林的预备队比预期更快到达，登陆部队被迫在滩头停滞。',
    assessment: {
      headline: '安齐奥登陆可达成突然性，但德军预备队可能迅速反击',
      judgment: '我们判断：安齐奥滩头防御薄弱，登陆可在数小时内成功。德军在罗马以南有预备队，但需要数日才能组织反击。盟军应登陆后立即向内陆推进，夺取阿尔巴诺公路。',
      probability: 40,
      grade: 'B3',
      confidence: '可能属实',
      updated: '1944-01-21 10:00',
      sourceCount: 6,
      dissent: '部分参谋认为德军预备队反应速度被低估，登陆后若停滞，滩头会被包围。'
    },
    indicators: [
      { id: 'beach', category: '地形', label: '安齐奥滩头平坦，适合登陆', place: '安齐奥', date: '1944-01-18T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '滩头坡度平缓，适合登陆艇与车辆上岸。' },
      { id: 'coastal-guns', category: '防御工事', label: '滩头附近海岸炮台较少', place: '安齐奥', date: '1944-01-18T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示海岸炮台数量有限，防御纵深不足。' },
      { id: 'reserves', category: '敌军预备队', label: '德军预备队位于罗马以南', place: '阿尔巴诺', date: '1944-01-19T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B3', status: 'new', note: '抵抗网络报告德军装甲与步兵部队可在数日内到达。' },
      { id: 'kesselring', category: '指挥', label: '凯塞林有权调动意大利境内预备队', place: '罗马', date: '1944-01-20T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '破译通信显示凯塞林可快速调动部队。' },
      { id: 'weather', category: '气象', label: '登陆日海况良好', place: '安齐奥', date: '1944-01-21T00:00:00Z', sourceType: 'OSINT', grade: 'A2', status: 'corroborated', note: '风浪较小，适合登陆。' },
      { id: 'landing-craft', category: '兵力', label: '登陆艇数量只够投送一个军', place: '安齐奥', date: '1944-01-20T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'contradicted', note: '登陆艇不足，后续梯队与补给可能延迟。' }
    ],
    sources: [
      { id: 'afhq', name: '盟军地中海司令部', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-01-21T10:00:00Z', coords: [3.06, 36.75], note: '统筹安齐奥登陆与意大利战役。' },
      { id: 'ultra', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-01-20T22:00:00Z', coords: [-0.75, 51.99], note: '破译德军意大利战场通信。' },
      { id: 'resistance', name: '意大利抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-01-20T20:00:00Z', coords: [12.62, 41.45], note: '观察德军预备队与罗马周边防御。' },
      { id: 'raf', name: '盟军照相侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-01-19T18:00:00Z', coords: [12.5, 41.9], note: '拍摄滩头、港口与公路。' },
      { id: 'pow', name: '德军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1944-01-19T16:00:00Z', coords: [12.62, 41.45], note: '俘虏来自安齐奥周边守军。' },
      { id: 'press', name: '罗马公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1944-01-20T12:00:00Z', coords: [12.5, 41.9], note: '报纸与广播反映德军调动与城市气氛。' }
    ],
    reports: [
      { id: 'az1', sourceId: 'raf', label: '安齐奥滩头防御薄弱', eventTime: '1944-01-18T08:00:00Z', received: '1944-01-18T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '照片显示，安齐奥滩头附近海岸炮台数量有限，德军防御纵深较浅。登陆部队可在数小时内建立滩头。', keywords: [kw('滩头'), kw('海岸炮台'), kw('登陆')] },
      { id: 'az2', sourceId: 'pow', label: '守军多为二线部队', eventTime: '1944-01-19T10:00:00Z', received: '1944-01-19T16:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '俘虏称安齐奥周边守军多为二线部队，缺少装甲与重炮。但俘虏不了解德军预备队的位置。', keywords: [kw('守军'), kw('防御'), kw('俘虏')] },
      { id: 'az3', sourceId: 'resistance', label: '德军预备队位于罗马以南', eventTime: '1944-01-19T12:00:00Z', received: '1944-01-19T20:00:00Z', grade: 'B3', stance: 'contradicts', verified: false, text: '抵抗网络报告，德军装甲与步兵部队在罗马以南集结，可在数日内向安齐奥反击。具体番号与到达时间不明。', keywords: [kw('预备队', 'threat'), kw('装甲', 'threat'), kw('反击')] },
      { id: 'az4', sourceId: 'ultra', label: '凯塞林可快速调动预备队', eventTime: '1944-01-20T10:00:00Z', received: '1944-01-20T22:00:00Z', grade: 'A2', stance: 'contradicts', verified: true, text: '破译通信显示，凯塞林有权调动意大利境内的德军预备队，且已在制定反登陆预案。德军反应速度可能快于盟军估计。', keywords: [kw('预备队', 'threat'), kw('通信'), kw('反击')] },
      { id: 'az5', sourceId: 'afhq', label: '登陆艇不足', eventTime: '1944-01-20T12:00:00Z', received: '1944-01-20T18:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '登陆艇数量只够投送一个军，后续梯队与补给需要依赖持续运输。若滩头被德军炮兵覆盖，补给线会非常脆弱。', keywords: [kw('登陆艇'), kw('补给'), kw('滩头')] },
      { id: 'az6', sourceId: 'afhq', label: '登陆日海况良好', eventTime: '1944-01-21T06:00:00Z', received: '1944-01-21T09:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '气象预报显示，登陆日风浪较小，适合登陆艇抢滩。能见度良好，空军可以支援滩头。', keywords: [kw('气象'), kw('登陆'), kw('滩头')] },
      { id: 'az7', sourceId: 'ultra', label: '德军反击，滩头停滞', eventTime: '1944-01-24T08:00:00Z', received: '1944-01-24T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军登陆后没有立即向内陆推进，德军预备队迅速到达并封锁滩头。安齐奥战役陷入长期僵持。', keywords: [kw('反击'), kw('滩头'), kw('预备队', 'threat')] }
    ],
    facilities: [
      { id: 'anzio-port', name: '安齐奥港', kind: 'port', coords: [12.62, 41.45], status: '登陆目标', lastSeen: '1944-01-21', sourceId: 'raf', note: '小型港口，可卸载补给。' },
      { id: 'nettuno', name: '内图诺', kind: 'coast', coords: [12.66, 41.46], status: '登陆滩头', lastSeen: '1944-01-21', sourceId: 'afhq', note: '安齐奥以东的登陆滩头。' },
      { id: 'albano', name: '阿尔巴诺公路', kind: 'rail', coords: [12.66, 41.73], status: '通往罗马', lastSeen: '1944-01-20', sourceId: 'resistance', note: '登陆后应夺取的关键公路。' },
      { id: 'rome', name: '罗马', kind: 'city', coords: [12.5, 41.9], status: '德军占领', lastSeen: '1944-01-20', sourceId: 'press', note: '战役的最终目标。' },
      { id: 'airfield', name: '安齐奥机场', kind: 'airfield', coords: [12.6, 41.5], status: '德军使用', lastSeen: '1944-01-19', sourceId: 'raf', note: '滩头附近的野战机场。' }
    ],
    gaps: [
      { id: 'g1', question: '德军预备队多久能到达滩头', detail: '抵抗网络与破译都指向快速反击，但具体时间不明。', request: '监听凯塞林司令部与德军装甲师的通信。', unit: 'ULTRA', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '登陆后能否立即向内陆推进', detail: '滩头指挥官的决心与德军阻击强度决定战役节奏。', request: '评估阿尔巴诺公路的通行能力与德军阻击阵地。', unit: '美国第五集团军', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '登陆艇能否维持补给', detail: '登陆艇不足，滩头可能被炮火封锁。', request: '计算每日补给需求与登陆艇周转能力。', unit: '盟军海军', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '登陆成功并快速推进到阿尔巴诺公路', probability: 40, impact: 'high', evidence: 55, trigger: '滩头防御薄弱；德军预备队尚未到达；登陆部队立即向内陆推进。', note: '滩头侦察支持这一情景，但预备队报告提出警告。', tone: 'base' },
      { id: 's2', label: '登陆成功但滩头被德军封锁', probability: 35, impact: 'high', evidence: 65, trigger: '德军预备队迅速到达；盟军停滞不前；炮兵覆盖滩头。', note: '破译与抵抗网络都指向快速反击。', tone: 'risk' },
      { id: 's3', label: '登陆失败，被迫撤退', probability: 25, impact: 'high', evidence: 40, trigger: '滩头被反击压缩；补给线被切断。', note: '登陆艇不足使这一风险始终存在。', tone: 'risk' }
    ],
    belief: [
      { date: '1944-01-18', label: '滩头防御薄弱', prior: 55, posterior: 62, reason: '照片显示海岸炮台少，登陆阻力低。' },
      { date: '1944-01-19', label: '德军预备队在罗马以南', prior: 62, posterior: 52, reason: '反击威胁上升，快速推进的窗口可能很短。' },
      { date: '1944-01-20', label: '凯塞林可快速调动', prior: 52, posterior: 45, reason: '破译通信说明德军反应速度被低估。' }
    ],
    decisions: [
      { id: 'd1', label: '登陆后立即向内陆推进', description: '不在滩头停留，登陆部队迅速夺取阿尔巴诺公路与罗马以南高地。', gain: 5, risk: 4, support: 4, recommended: true, note: '德军预备队正在赶来，停滞等于把主动权交给对方。' },
      { id: 'd2', label: '先巩固滩头，等待后续梯队', description: '把登陆场稳住，等重装备与补给上岸后再推进。', gain: 3, risk: 4, support: 4, recommended: false, note: '更稳妥，但会给德军预备队集结的时间。' },
      { id: 'd3', label: '取消登陆，改从古斯塔夫防线正面突破', description: '放弃安齐奥，集中兵力在卡西诺方向强攻。', gain: 2, risk: 4, support: 2, recommended: false, note: '正面突破代价高，安齐奥的突然性将被浪费。' }
    ],
    coverage: [
      { region: '安齐奥滩头', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '罗马以南', SIGINT: 3, HUMINT: 2, IMINT: 1, OSINT: 2 },
      { region: '阿尔巴诺公路', SIGINT: 2, HUMINT: 1, IMINT: 2, OSINT: 1 },
      { region: '古斯塔夫防线', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 1 }
    ],
    hindsight: {
      verdict: '登陆成功，推进决心不足',
      outcome: '1944 年 1 月 22 日，盟军在安齐奥登陆成功，但未立即向内陆推进。德军预备队迅速到达，将滩头封锁，战役陷入长期僵持。',
      lesson: '两栖登陆最危险的时刻，往往不是上岸那一刻，而是上岸后犹豫的那几天。情报已经提示德军预备队会快速到达，停顿等于替敌人完成集结。'
    }
  }
];
