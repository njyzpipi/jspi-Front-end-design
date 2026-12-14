import { kw } from './shared.js';

// 东线六案：莫斯科、列宁格勒、第二次哈尔科夫、库尔斯克、巴格拉季昂与柏林。
// 这些卷宗让东线从“战线推移”变成可比较的情报判断：谁在什么时候看见了什么，
// 又为什么仍然做出错误或正确的决定。
export const easternFrontCases = [
  {
    id: 'moscow-1941',
    eventIds: ['wa-battle_of_moscow_b', 'cdb-489', 'cdb-490'],
    title: '莫斯科：西伯利亚师与冬季反攻',
    subtitle: '苏联红军情报总局 · 东京佐尔格小组',
    dateLabel: '1941-12-05',
    month: '1941-12',
    cutoff: '1941-12-04T12:00:00Z',
    classification: 'SOVERSHENNO SEKRETNO',
    office: 'GRU · 莫斯科',
    recipient: '斯大林 / 最高统帅部',
    focus: [37.62, 55.75],
    zoomHeight: 1200000,
    summary: '德军已逼近莫斯科郊区，但补给线拉长、冬装不足，远东师正在西调。关键问题不是德军能否看见克里姆林宫，而是他们还能不能继续进攻。',
    assessment: {
      headline: '德军攻势已到尽头，苏军可在 12 月发动反攻',
      judgment: '我们判断：德军在莫斯科正面的进攻将在两周内失去势头，严寒、补给困难与预备队耗尽会迫使其转入防御。远东部队已开始西调，苏军具备在 12 月上旬发动有限反攻的条件。',
      probability: 55,
      grade: 'A2',
      confidence: '可信',
      updated: '1941-12-04 09:00',
      sourceCount: 6,
      dissent: '部分前线指挥官认为德军仍可能孤注一掷，莫斯科的防御预备队也已接近极限。'
    },
    indicators: [
      { id: 'winter', category: '气象', label: '莫斯科方向气温降至零下 30 度', place: '莫斯科', date: '1941-12-01T00:00:00Z', sourceType: 'OSINT', grade: 'A2', status: 'corroborated', note: '德军缺乏冬装，车辆与火炮在低温中难以启动。' },
      { id: 'siberians', category: '兵力调动', label: '远东师沿西伯利亚铁路西调', place: '西伯利亚铁路', date: '1941-11-28T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '军列持续向西，部分师已到达莫斯科后方。' },
      { id: 'supply', category: '后勤', label: '德军补给列车只能到达斯摩棱斯克', place: '斯摩棱斯克', date: '1941-12-02T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B3', status: 'new', note: '铁路终点离前线过远，卡车在雪中损失严重。' },
      { id: 'sorge-report', category: '战略情报', label: '佐尔格确认日本不会进攻苏联远东', place: '东京', date: '1941-10-04T00:00:00Z', sourceType: 'HUMINT', grade: 'A2', status: 'corroborated', note: '日本将转向南进，远东师可以西调。' },
      { id: 'german-morale', category: '敌军状态', label: '德军俘虏称部队已无法继续进攻', place: '莫斯科近郊', date: '1941-12-03T00:00:00Z', sourceType: 'POW', grade: 'B2', status: 'corroborated', note: '俘虏来自多个师，均提到冻伤、缺油与预备队不足。' },
      { id: 'air-superiority', category: '空情', label: '德国空军出动率下降', place: '莫斯科', date: '1941-12-03T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'new', note: '机场调度与呼号减少，可能受天气与油料限制。' }
    ],
    sources: [
      { id: 'gru', name: '红军情报总局', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1941-12-04T09:00:00Z', coords: [37.62, 55.75], note: '整合驻外情报、前线侦察与游击队报告。' },
      { id: 'sorge', name: '东京佐尔格小组', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1941-10-04T12:00:00Z', coords: [139.69, 35.68], note: '提供日本战略方向的高价值人工情报。' },
      { id: 'london', name: '英国联合情报委员会', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1941-12-02T18:00:00Z', coords: [-0.12, 51.5], note: '共享德军通信与东线态势判断，传递有时延。' },
      { id: 'swiss', name: '瑞士情报站', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1941-12-01T20:00:00Z', coords: [7.45, 46.95], note: '通过德国境内联系人获取后方补给与士气信息。' },
      { id: 'pow', name: '前线战俘审讯组', type: 'POW', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-12-03T18:00:00Z', coords: [37.62, 55.75], note: '俘虏来自莫斯科正面多个德军师。' },
      { id: 'rail', name: '西伯利亚铁路调度', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-12-02T12:00:00Z', coords: [38.0, 55.8], note: '统计西调军列与远东部队到达情况。' }
    ],
    reports: [
      { id: 'ms1', sourceId: 'sorge', label: '日本不会北进', eventTime: '1941-10-04T06:00:00Z', received: '1941-10-04T12:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '东京方面确认，日本决定南进，不会在冬季进攻苏联远东。远东部队可以安全西调。', keywords: [kw('远东'), kw('西调'), kw('日本')] },
      { id: 'ms2', sourceId: 'rail', label: '西伯利亚师持续西运', eventTime: '1941-11-28T08:00:00Z', received: '1941-11-28T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '铁路调度显示，来自远东的师级军列连续向西，部分列车已越过乌拉尔。部队装备完整，适合严寒作战。', keywords: [kw('西伯利亚'), kw('铁路'), kw('预备队')] },
      { id: 'ms3', sourceId: 'pow', label: '德军冻伤与缺油', eventTime: '1941-12-03T10:00:00Z', received: '1941-12-03T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '俘虏称德军部队缺乏冬装，坦克与卡车因低温无法启动，油料只能维持短距离行动。多个师已没有完整预备队。', keywords: [kw('冬季', 'threat'), kw('补给'), kw('装甲', 'threat')] },
      { id: 'ms4', sourceId: 'swiss', label: '德军后方补给线拉长', eventTime: '1941-12-01T12:00:00Z', received: '1941-12-01T20:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '德国境内联系人称，东线优先度下降，铁路车皮被冬季物资与煤炭占用，运往莫斯科方向的补给不稳定。', keywords: [kw('补给'), kw('铁路'), kw('冬季', 'threat')] },
      { id: 'ms5', sourceId: 'london', label: '德军可能转入防御', eventTime: '1941-12-02T10:00:00Z', received: '1941-12-02T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '英国情报根据德军通信判断，莫斯科正面的德军已开始构筑冬季阵地，进攻可能转为防御。', keywords: [kw('防御'), kw('冬季', 'threat'), kw('通信')] },
      { id: 'ms6', sourceId: 'gru', label: '苏军预备队到达莫斯科后方', eventTime: '1941-12-03T20:00:00Z', received: '1941-12-04T06:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '三个新到达的集团军已在莫斯科后方展开，装备适合严寒。最高统帅部正在讨论反攻方向。', keywords: [kw('预备队'), kw('反攻'), kw('莫斯科')] },
      { id: 'ms7', sourceId: 'pow', label: '苏军反攻开始', eventTime: '1941-12-05T08:00:00Z', received: '1941-12-05T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '苏军在莫斯科正面发动反攻，德军被迫后撤。冬季装备与西伯利亚师的到达改变了前线力量对比。', keywords: [kw('反攻'), kw('冬季', 'threat'), kw('西伯利亚')] }
    ],
    facilities: [
      { id: 'moscow-rail', name: '莫斯科铁路枢纽', kind: 'rail', coords: [37.62, 55.75], status: '军列密集', lastSeen: '1941-12-04', sourceId: 'rail', note: '连接西伯利亚与西线的主要铁路节点。' },
      { id: 'mozhaisk', name: '莫扎伊斯克防线', kind: 'coast', coords: [36.02, 55.51], status: '防御阵地', lastSeen: '1941-12-03', sourceId: 'gru', note: '莫斯科西面的最后一道固定防线。' },
      { id: 'kremlin', name: '克里姆林宫', kind: 'hq', coords: [37.62, 55.75], status: '指挥中心', lastSeen: '1941-12-04', sourceId: 'gru', note: '最高统帅部与政府所在地。' },
      { id: 'gorky', name: '高尔基工厂区', kind: 'factory', coords: [44.0, 56.33], status: '军工生产', lastSeen: '1941-12-02', sourceId: 'swiss', note: '迁往东部的军工企业，为反攻提供装备。' },
      { id: 'moscow-air', name: '莫斯科中央机场', kind: 'airfield', coords: [37.6, 55.8], status: '战斗机起降', lastSeen: '1941-12-03', sourceId: 'gru', note: '防空与前线支援机场。' }
    ],
    gaps: [
      { id: 'g1', question: '德军还能维持多久的进攻', detail: '俘虏与通信都指向补给困难，但缺少德军高层命令。', request: '监听德军集团军群与装甲师的补给请求，确认油料与冬装缺口。', unit: 'GRU 无线电组', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '远东师到达了多少', detail: '铁路调度只看到军列，无法确认师的数量与展开位置。', request: '核对西伯利亚铁路终点与莫斯科后方部队番号。', unit: '铁路调度 / 前线侦察', eta: '18 小时', priority: 'high' },
      { id: 'g3', question: '反攻方向选在哪里', detail: '莫斯科南北两翼的德军突出部都可能成为目标。', request: '评估两翼德军兵力密度与道路条件，提出反攻轴线。', unit: '总参谋部', eta: '24 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '德军攻势耗尽，苏军 12 月反攻', probability: 55, impact: 'high', evidence: 70, trigger: '气温持续低于零下 20 度；德军补给继续恶化；远东师到达。', note: '气象、俘虏与铁路证据共同支持这一判断。', tone: 'base' },
      { id: 's2', label: '德军孤注一掷攻入莫斯科', probability: 25, impact: 'high', evidence: 40, trigger: '德军集中最后预备队；苏军防线出现缺口。', note: '德军仍有局部突破能力，但后勤难以支撑。', tone: 'risk' },
      { id: 's3', label: '双方在莫斯科近郊僵持', probability: 20, impact: 'medium', evidence: 50, trigger: '严寒同时限制双方行动；预备队不足以发动反攻。', note: '冬季可能让战线冻结，直到春季再行动。', tone: 'neutral' }
    ],
    belief: [
      { date: '1941-10-04', label: '佐尔格确认日本不北进', prior: 45, posterior: 55, reason: '远东威胁解除，西伯利亚师可以西调。' },
      { date: '1941-11-28', label: '西伯利亚师军列', prior: 55, posterior: 62, reason: '铁路证据说明预备队正在到位。' },
      { date: '1941-12-03', label: '德军冻伤与缺油', prior: 62, posterior: 70, reason: '俘虏报告印证了德军已失去持续进攻能力。' }
    ],
    decisions: [
      { id: 'd1', label: '在 12 月上旬发动反攻', description: '利用德军攻势耗尽与远东师到达的窗口，在莫斯科南北两翼发动反攻。', gain: 5, risk: 3, support: 5, recommended: true, note: '德军已转入防御，反攻能夺回战场主动权。' },
      { id: 'd2', label: '继续固守，等待春季', description: '把预备队留在莫斯科后方，避免在严寒中消耗，等待春季再反攻。', gain: 3, risk: 3, support: 3, recommended: false, note: '更稳妥，但会给德军构筑防御的时间。' },
      { id: 'd3', label: '把预备队调往列宁格勒', description: '优先解除列宁格勒的围困，放弃莫斯科方向的反攻。', gain: 2, risk: 4, support: 2, recommended: false, note: '列宁格勒同样危急，但莫斯科方向的机会更大。' }
    ],
    coverage: [
      { region: '莫斯科正面', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 2 },
      { region: '德军后方', SIGINT: 2, HUMINT: 3, IMINT: 1, OSINT: 2 },
      { region: '西伯利亚铁路', SIGINT: 1, HUMINT: 1, IMINT: 2, OSINT: 2 },
      { region: '东京', SIGINT: 1, HUMINT: 3, IMINT: 0, OSINT: 1 }
    ],
    hindsight: {
      verdict: '反攻窗口判断正确',
      outcome: '1941 年 12 月 5 日，苏军在莫斯科正面发动反攻，德军被迫后撤。日本南进的决定与西伯利亚师的西调是转折的关键。',
      lesson: '战略情报的价值有时不在 battlefield，而在“别的地方不会出事”。佐尔格的一份判断，解放了决定莫斯科命运的预备队。'
    }
  },
  {
    id: 'leningrad-1941',
    eventIds: ['wa-siege_of_leningrad_b', 'cdb-492'],
    title: '列宁格勒：围城会不会在冬天前结束',
    subtitle: '波罗的海舰队情报处 · 列宁格勒城防司令部',
    dateLabel: '1941-09-08',
    month: '1941-09',
    cutoff: '1941-09-07T12:00:00Z',
    classification: 'SEKRETNO',
    office: 'Baltic Fleet Intelligence · 列宁格勒',
    recipient: '方面军司令部 / 城防委员会',
    focus: [30.3, 59.93],
    zoomHeight: 1000000,
    summary: '德军已切断列宁格勒的陆上联系，芬兰军队在卡累利阿地峡停下。城市能否撑过第一个冬天，取决于拉多加湖通道、粮食储备与德军是否会把装甲部队继续留在城下。',
    assessment: {
      headline: '德军无力立即强攻城市，围城将转为长期封锁',
      judgment: '我们判断：德军主力装甲部队正在向莫斯科方向转移，留在列宁格勒城下的兵力不足以发动全面强攻。城市将在数周内被完全封锁，但不会在冬季前陷落。拉多加湖将成为唯一补给通道。',
      probability: 45,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1941-09-07 10:00',
      sourceCount: 6,
      dissent: '城防司令部担心粮食储备只能维持数周，若拉多加湖通道不能及时建立，城市会在围困中崩溃。'
    },
    indicators: [
      { id: 'armor-transfer', category: '敌军调动', label: '德军装甲师向莫斯科方向转移', place: '列宁格勒东南', date: '1941-09-05T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '装甲部队无线电与铁路调度指向南方，城下兵力减少。' },
      { id: 'finnish-halt', category: '盟军动向', label: '芬兰军队在旧边界停下', place: '卡累利阿地峡', date: '1941-09-04T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '芬军没有继续向城市推进，围困主要由德军实施。' },
      { id: 'food', category: '后勤', label: '城市粮食储备不足两个月', place: '列宁格勒', date: '1941-09-06T00:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '面粉与油脂库存按当前配给只能维持数周。' },
      { id: 'ladoga-signal', category: '补给通道', label: '拉多加湖东岸仍有港口可用', place: '拉多加湖', date: '1941-09-06T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '湖上航运与冬季冰面道路可能成为补给线。' },
      { id: 'air-raids', category: '空中威胁', label: '德国空军开始轰炸城市与港口', place: '列宁格勒', date: '1941-09-07T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '轰炸目标包括粮仓、水厂与喀琅施塔得港。' },
      { id: 'civilian', category: '平民状态', label: '居民开始挖掘防空洞与疏散', place: '列宁格勒', date: '1941-09-07T00:00:00Z', sourceType: 'OSINT', grade: 'C3', status: 'new', note: '城市尚未出现大规模恐慌，但食品店前排队明显。' }
    ],
    sources: [
      { id: 'baltic', name: '波罗的海舰队情报处', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-09-07T10:00:00Z', coords: [30.3, 59.93], note: '监听德军海岸通信与舰队动向。' },
      { id: 'city', name: '列宁格勒城防司令部', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1941-09-07T09:00:00Z', coords: [30.3, 59.93], note: '掌握粮食、兵员与城市防御工事。' },
      { id: 'ladoga', name: '拉多加湖航运站', type: 'OSINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1941-09-06T18:00:00Z', coords: [31.5, 60.5], note: '报告湖岸港口、船只与天气。' },
      { id: 'finnish', name: '芬兰通信监听', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1941-09-05T22:00:00Z', coords: [24.94, 60.17], note: '从芬军通信判断其是否继续进攻。' },
      { id: 'pow', name: '德军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1941-09-06T16:00:00Z', coords: [30.3, 59.93], note: '俘虏来自城下德军师，提供兵力与补给状况。' },
      { id: 'press', name: '城市公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1941-09-07T08:00:00Z', coords: [30.3, 59.93], note: '报纸、广播与居民口述，反映粮食和士气。' }
    ],
    reports: [
      { id: 'ln1', sourceId: 'baltic', label: '德军装甲师向南转移', eventTime: '1941-09-05T08:00:00Z', received: '1941-09-05T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '德军装甲部队的无线电呼号与铁路调度显示，至少两个师正在离开列宁格勒方向，转向莫斯科。城下德军转为围困。', keywords: [kw('装甲', 'threat'), kw('铁路'), kw('莫斯科')] },
      { id: 'ln2', sourceId: 'finnish', label: '芬军停在旧边界', eventTime: '1941-09-04T12:00:00Z', received: '1941-09-05T22:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '芬军通信显示，部队已到达旧边界并转入防御，没有继续向列宁格勒推进的迹象。城市北面压力减轻。', keywords: [kw('芬兰'), kw('防御'), kw('边界')] },
      { id: 'ln3', sourceId: 'city', label: '粮食储备不足两个月', eventTime: '1941-09-06T10:00:00Z', received: '1941-09-06T14:00:00Z', grade: 'B3', stance: 'contradicts', verified: true, text: '城防司令部统计，面粉、油脂与肉类库存按当前配给只能维持数周。若不建立新的补给线，城市将在冬季前出现严重饥荒。', keywords: [kw('粮食'), kw('补给'), kw('冬季', 'threat')] },
      { id: 'ln4', sourceId: 'ladoga', label: '拉多加湖东岸港口可用', eventTime: '1941-09-06T12:00:00Z', received: '1941-09-06T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '拉多加湖东岸的港口与码头仍可使用，小型船只能把物资运到西岸。冬季湖面结冰后可能开辟冰上道路。', keywords: [kw('拉多加湖'), kw('补给'), kw('港口')] },
      { id: 'ln5', sourceId: 'pow', label: '城下德军兵力不足', eventTime: '1941-09-06T14:00:00Z', received: '1941-09-06T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称城下德军师缺编严重，炮兵与工兵不足以发动全面强攻，更多是在构筑围困阵地。', keywords: [kw('围困'), kw('炮兵'), kw('防御')] },
      { id: 'ln6', sourceId: 'press', label: '空袭转向粮仓与水厂', eventTime: '1941-09-07T06:00:00Z', received: '1941-09-07T08:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '居民报告，德国空军轰炸了粮仓、水厂与港口，城市防火与供水压力上升。空袭可能专门针对围城中的生存条件。', keywords: [kw('空袭', 'threat'), kw('粮食'), kw('港口')] },
      { id: 'ln7', sourceId: 'city', label: '拉多加湖航线开始运作', eventTime: '1941-09-13T08:00:00Z', received: '1941-09-13T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '第一批物资经拉多加湖运抵列宁格勒，城市开始建立水上补给线。围困仍在继续，但城市没有陷落。', keywords: [kw('拉多加湖'), kw('补给'), kw('围困')] }
    ],
    facilities: [
      { id: 'ladoga-road', name: '拉多加湖补给线', kind: 'port', coords: [31.5, 60.5], status: '水上航线', lastSeen: '1941-09-07', sourceId: 'ladoga', note: '城市唯一的对外补给通道，冬季转为冰上道路。' },
      { id: 'leningrad-port', name: '列宁格勒港', kind: 'port', coords: [30.3, 59.93], status: '受空袭威胁', lastSeen: '1941-09-07', sourceId: 'baltic', note: '波罗的海舰队基地与物资卸货点。' },
      { id: 'kirov', name: '基洛夫工厂', kind: 'factory', coords: [30.25, 59.87], status: '军工生产', lastSeen: '1941-09-06', sourceId: 'city', note: '城内最重要的坦克与火炮工厂。' },
      { id: 'leningrad-rail', name: '列宁格勒铁路枢纽', kind: 'rail', coords: [30.3, 59.93], status: '陆路被切断', lastSeen: '1941-09-07', sourceId: 'city', note: '通往莫斯科的铁路已被德军切断。' },
      { id: 'airfield', name: '乌格洛沃机场', kind: 'airfield', coords: [30.6, 59.8], status: '战斗机起降', lastSeen: '1941-09-06', sourceId: 'baltic', note: '城市防空与空运机场。' }
    ],
    gaps: [
      { id: 'g1', question: '拉多加湖航线能运多少物资', detail: '港口能力、船只数量与空袭威胁都不清楚。', request: '统计东岸港口吞吐量、可用船只与德军轰炸频率。', unit: '拉多加湖航运站', eta: '24 小时', priority: 'high' },
      { id: 'g2', question: '德军是否会转入强攻', detail: '装甲部队南调，但城下仍有炮兵与步兵。', request: '监听德军第 18 集团军与第 4 装甲集团军的命令。', unit: '波罗的海舰队情报处', eta: '12 小时', priority: 'high' },
      { id: 'g3', question: '粮食配给还能维持多久', detail: '库存统计不完整，黑市与疏散人口影响需求。', request: '由城防委员会重新核查仓库与配给卡。', unit: '城防委员会', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '围城长期化，拉多加湖成为生命线', probability: 45, impact: 'high', evidence: 65, trigger: '德军装甲部队南调；芬军停止进攻；拉多加湖航线建立。', note: '兵力调动与湖泊港口证据共同支持这一判断。', tone: 'base' },
      { id: 's2', label: '德军强攻，城市在冬季前陷落', probability: 25, impact: 'high', evidence: 40, trigger: '德军保留足够炮兵与步兵；城市防线出现缺口。', note: '城下德军仍可能发动有限强攻。', tone: 'risk' },
      { id: 's3', label: '城市因饥荒崩溃', probability: 30, impact: 'high', evidence: 55, trigger: '拉多加湖航线受阻；粮食库存耗尽。', note: '粮食报告使这一情景始终存在。', tone: 'risk' }
    ],
    belief: [
      { date: '1941-09-05', label: '装甲师南调', prior: 35, posterior: 45, reason: '德军把主力转向莫斯科，强攻列宁格勒的可能性下降。' },
      { date: '1941-09-06', label: '粮食库存不足', prior: 45, posterior: 40, reason: '围城可能不是被攻破，而是被饥饿拖垮。' },
      { date: '1941-09-06', label: '拉多加湖港口可用', prior: 40, posterior: 48, reason: '唯一补给通道出现，城市仍有一线生机。' }
    ],
    decisions: [
      { id: 'd1', label: '坚守城市并建立拉多加湖补给线', description: '把粮食、弹药与燃料集中到拉多加湖东岸，用水上航线维持城市生存。', gain: 5, risk: 3, support: 5, recommended: true, note: '城市一旦放弃，芬兰湾与波罗的海舰队将失去支点。' },
      { id: 'd2', label: '疏散全部工业与居民', description: '利用有限运力把工厂与居民撤往东部，放弃城市。', gain: 3, risk: 4, support: 2, recommended: false, note: '能保存工业，但会放弃战略要地并打击士气。' },
      { id: 'd3', label: '集中兵力发动反包围', description: '从东面发动反攻，打通与城市的陆上联系。', gain: 3, risk: 5, support: 2, recommended: false, note: '苏军预备队不足，反攻可能被德军击退。' }
    ],
    coverage: [
      { region: '列宁格勒城下', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 2 },
      { region: '拉多加湖', SIGINT: 1, HUMINT: 2, IMINT: 1, OSINT: 3 },
      { region: '卡累利阿地峡', SIGINT: 2, HUMINT: 0, IMINT: 2, OSINT: 1 },
      { region: '莫斯科方向', SIGINT: 3, HUMINT: 1, IMINT: 1, OSINT: 1 }
    ],
    hindsight: {
      verdict: '围城长期化判断正确',
      outcome: '列宁格勒被围困近 900 天，拉多加湖航线与冰上道路维持了城市生存。德军未能强攻城市，芬兰军队也没有继续南进。',
      lesson: '围城情报的核心是“城市还能撑多久”，而不是“敌人什么时候进城”。粮食、燃料与补给通道，往往比敌军番号更决定结局。'
    }
  },
  {
    id: 'kharkov-1942',
    eventIds: ['wa-second_battle_of_kharkov_b'],
    title: '第二次哈尔科夫：春季攻势的侧翼',
    subtitle: '西南方面军情报处 · 红军情报总局',
    dateLabel: '1942-05-12',
    month: '1942-05',
    cutoff: '1942-05-11T12:00:00Z',
    classification: 'SEKRETNO',
    office: 'Southwestern Front Intelligence · 哈尔科夫',
    recipient: '铁木辛哥 / 最高统帅部',
    focus: [36.23, 49.99],
    zoomHeight: 900000,
    summary: '苏军计划从巴尔文科沃突出部发动春季攻势，夺回哈尔科夫。情报能看到德军防线薄弱，却低估了克莱斯特装甲集团军在南翼的集结。',
    assessment: {
      headline: '哈尔科夫方向可发动攻势，但南翼德军装甲预备队被低估',
      judgment: '我们判断：德军在哈尔科夫方向的防御纵深较浅，苏军可在春季发动合围。南翼存在德军装甲部队，但数量与反应速度尚不足以阻止攻势。',
      probability: 55,
      grade: 'B3',
      confidence: '可能属实',
      updated: '1942-05-11 10:00',
      sourceCount: 5,
      dissent: '前线侦察与俘虏报告都提到南翼出现新的装甲师，方面军情报处认为这些部队可能用于反击。'
    },
    indicators: [
      { id: 'weak-front', category: '敌军防御', label: '哈尔科夫正面德军防线较薄', place: '哈尔科夫', date: '1942-05-08T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '战壕与兵力密度低于春季平均水平。' },
      { id: 'armor-south', category: '敌军调动', label: '南翼出现新的装甲师', place: '巴尔文科沃以南', date: '1942-05-09T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'new', note: '无线电呼号与铁路卸载点指向克莱斯特集团军。' },
      { id: 'air', category: '空情', label: '德国空军在哈尔科夫方向加强', place: '哈尔科夫', date: '1942-05-09T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '机场飞机数量增加，可能为反击提供支援。' },
      { id: 'rail-signal', category: '后勤', label: '德军铁路卸载点向南移动', place: '第聂伯罗彼得罗夫斯克', date: '1942-05-10T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B3', status: 'new', note: '军列不再直接开往哈尔科夫，而是在南侧卸载。' },
      { id: 'pow-signal', category: '战俘口供', label: '俘虏称德军准备反击', place: '巴尔文科沃', date: '1942-05-10T00:00:00Z', sourceType: 'POW', grade: 'C3', status: 'contradicted', note: '俘虏提到“等待装甲部队”，但番号不清楚。' },
      { id: 'weather', category: '气象', label: '春季泥泞限制装甲机动', place: '哈尔科夫', date: '1942-05-11T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '道路泥泞会减慢双方装甲部队，但也会限制苏军扩张战果。' }
    ],
    sources: [
      { id: 'sw-front', name: '西南方面军情报处', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-05-11T10:00:00Z', coords: [36.23, 49.99], note: '掌握前线侦察、俘虏与当地报告。' },
      { id: 'gru', name: '红军情报总局', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-05-11T08:00:00Z', coords: [37.62, 55.75], note: '整合德军通信与铁路情报。' },
      { id: 'luft-sig', name: '德国空军通信监听', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1942-05-10T22:00:00Z', coords: [13.4, 52.52], note: '从机场调度与呼号判断德军航空兵力。' },
      { id: 'pow', name: '方面军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1942-05-10T18:00:00Z', coords: [36.23, 49.99], note: '俘虏来自德军步兵与后勤单位。' },
      { id: 'partisan', name: '乌克兰抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1942-05-10T20:00:00Z', coords: [36.0, 49.5], note: '观察铁路与公路调动。' }
    ],
    reports: [
      { id: 'kh1', sourceId: 'sw-front', label: '哈尔科夫正面防御较薄', eventTime: '1942-05-08T08:00:00Z', received: '1942-05-08T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '前线侦察显示，哈尔科夫正面德军战壕密度较低，预备队位置靠后。苏军认为突破后可在数日内接近城市。', keywords: [kw('哈尔科夫'), kw('防御'), kw('预备队')] },
      { id: 'kh2', sourceId: 'gru', label: '南翼出现装甲师呼号', eventTime: '1942-05-09T10:00:00Z', received: '1942-05-09T18:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '德军通信中出现新的装甲师呼号，位置在巴尔文科沃以南。铁路卸载点也向南移动，可能正在集结反击兵力。', keywords: [kw('装甲', 'threat'), kw('铁路'), kw('南翼')] },
      { id: 'kh3', sourceId: 'partisan', label: '军列在南侧卸载', eventTime: '1942-05-10T08:00:00Z', received: '1942-05-10T20:00:00Z', grade: 'B3', stance: 'contradicts', verified: false, text: '抵抗网络报告，德军军列不再直接开往哈尔科夫，而是在第聂伯罗彼得罗夫斯克以南卸载，随后用卡车向前线运送。', keywords: [kw('铁路'), kw('补给'), kw('南翼')] },
      { id: 'kh4', sourceId: 'luft-sig', label: '德国空军加强哈尔科夫方向', eventTime: '1942-05-09T14:00:00Z', received: '1942-05-10T22:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '机场调度显示，德军在哈尔科夫方向增加了轰炸机与俯冲轰炸机，可能为装甲反击提供空中支援。', keywords: [kw('空袭', 'threat'), kw('机场'), kw('装甲', 'threat')] },
      { id: 'kh5', sourceId: 'pow', label: '俘虏称等待装甲部队', eventTime: '1942-05-10T12:00:00Z', received: '1942-05-10T18:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '俘虏称上级要求部队坚守，等待装甲部队到达后反击。俘虏不知道番号与到达时间。', keywords: [kw('装甲', 'threat'), kw('反击'), kw('俘虏')] },
      { id: 'kh6', sourceId: 'sw-front', label: '春季泥泞限制机动', eventTime: '1942-05-11T06:00:00Z', received: '1942-05-11T09:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '道路泥泞，装甲部队越野困难。苏军攻势可能因补给跟不上而放缓，德军反击也会受到同样限制。', keywords: [kw('泥泞'), kw('装甲', 'threat'), kw('补给')] },
      { id: 'kh7', sourceId: 'gru', label: '德军反击合围苏军突击集团', eventTime: '1942-05-17T08:00:00Z', received: '1942-05-17T20:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '德军克莱斯特集团军从南翼发动反击，切断苏军突击集团退路。此前关于南翼装甲集结的报告得到证实。', keywords: [kw('反击'), kw('装甲', 'threat'), kw('合围')] }
    ],
    facilities: [
      { id: 'barvenkovo', name: '巴尔文科沃突出部', kind: 'coast', coords: [36.0, 48.9], status: '苏军进攻出发地', lastSeen: '1942-05-11', sourceId: 'sw-front', note: '苏军攻势的南翼起点，侧翼暴露。' },
      { id: 'kharkov-rail', name: '哈尔科夫铁路枢纽', kind: 'rail', coords: [36.23, 49.99], status: '德军补给节点', lastSeen: '1942-05-10', sourceId: 'partisan', note: '连接顿巴斯与第聂伯河的重要枢纽。' },
      { id: 'kharkov-air', name: '哈尔科夫机场', kind: 'airfield', coords: [36.3, 50.0], status: '德军航空兵力增加', lastSeen: '1942-05-09', sourceId: 'luft-sig', note: '德军轰炸机与侦察机的前沿机场。' },
      { id: 'dnipro', name: '第聂伯罗彼得罗夫斯克', kind: 'rail', coords: [35.05, 48.46], status: '军列卸载点', lastSeen: '1942-05-10', sourceId: 'partisan', note: '德军装甲部队在南翼的主要卸载与集结地。' },
      { id: 'sw-hq', name: '西南方面军司令部', kind: 'hq', coords: [36.23, 49.99], status: '进攻指挥', lastSeen: '1942-05-11', sourceId: 'sw-front', note: '铁木辛哥的战役指挥所。' }
    ],
    gaps: [
      { id: 'g1', question: '南翼德军装甲部队的规模', detail: '呼号与卸载点都指向装甲集结，但番号与数量不明。', request: '核对德军第 1 装甲集团军的师级呼号与铁路卸载记录。', unit: 'GRU', eta: '24 小时', priority: 'high' },
      { id: 'g2', question: '苏军突击集团的侧翼能否守住', detail: '突出部南侧兵力薄弱，德军反击可能切断退路。', request: '评估南翼防御厚度与预备队位置，提出加固方案。', unit: '西南方面军', eta: '12 小时', priority: 'high' },
      { id: 'g3', question: '泥泞对双方机动的实际影响', detail: '春季道路状况可能同时限制进攻与反击。', request: '由前线工兵与气象组评估道路通行能力。', unit: '方面军工兵', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '苏军突破并合围哈尔科夫', probability: 55, impact: 'high', evidence: 55, trigger: '德军正面防御薄弱；南翼装甲部队未能及时反击。', note: '正面侦察支持这一情景，但南翼报告提出警告。', tone: 'base' },
      { id: 's2', label: '德军从南翼反击，合围苏军突击集团', probability: 30, impact: 'high', evidence: 65, trigger: '克莱斯特集团军完成集结；苏军侧翼暴露。', note: '呼号、铁路与俘虏报告共同支持这一风险。', tone: 'risk' },
      { id: 's3', label: '双方在泥泞中僵持', probability: 15, impact: 'medium', evidence: 40, trigger: '道路泥泞使双方都无法维持进攻。', note: '春季天气可能让攻势自然停顿。', tone: 'neutral' }
    ],
    belief: [
      { date: '1942-05-08', label: '正面防御薄弱', prior: 50, posterior: 58, reason: '防线密度低，使苏军对突破前景更乐观。' },
      { date: '1942-05-09', label: '南翼装甲呼号', prior: 58, posterior: 48, reason: '德军装甲部队的出现降低了攻势成功的把握。' },
      { date: '1942-05-10', label: '铁路卸载点南移', prior: 48, posterior: 42, reason: '后勤迹象说明德军正在准备一次侧翼反击。' }
    ],
    decisions: [
      { id: 'd1', label: '继续攻势，同时加固南翼', description: '按计划发动进攻，但把部分预备队用于掩护巴尔文科沃突出部南侧。', gain: 4, risk: 4, support: 4, recommended: true, note: '攻势已无法轻易取消，加固侧翼是降低风险的最小改动。' },
      { id: 'd2', label: '立即停止进攻，转入防御', description: '放弃合围哈尔科夫，把部队撤回出发阵地，准备应对德军反击。', gain: 3, risk: 2, support: 3, recommended: false, note: '能避免被合围，但会失去春季战役的主动权。' },
      { id: 'd3', label: '把预备队全部投入南翼', description: '放弃正面突破，集中兵力先击退南翼德军装甲部队。', gain: 3, risk: 3, support: 3, recommended: false, note: '可能化解侧翼威胁，但正面攻势将失去后续力量。' }
    ],
    coverage: [
      { region: '哈尔科夫正面', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '巴尔文科沃南翼', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 2 },
      { region: '第聂伯河', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 2 },
      { region: '德军后方', SIGINT: 3, HUMINT: 1, IMINT: 1, OSINT: 1 }
    ],
    hindsight: {
      verdict: '侧翼警告被攻势乐观情绪淹没',
      outcome: '1942 年 5 月，德军从南翼反击，合围并重创苏军突击集团。第二次哈尔科夫战役以苏军惨败告终。',
      lesson: '当情报同时给出“正面很薄”和“侧翼在集结”两个信号时，最危险的不是判断错，而是只听见支持进攻的那一半。'
    }
  },
  {
    id: 'kursk-1943',
    eventIds: ['wa-battle_of_kursk_b', 'cdb-493'],
    title: '库尔斯克：钢铁洪流前的预警',
    subtitle: '红军情报总局 · 布莱切利园',
    dateLabel: '1943-07-05',
    month: '1943-07',
    cutoff: '1943-07-04T12:00:00Z',
    classification: 'SEKRETNO',
    office: 'GRU · 莫斯科',
    recipient: '最高统帅部 / 沃罗涅日方面军',
    focus: [36.19, 51.73],
    zoomHeight: 900000,
    summary: '德军计划从南北两翼夹击库尔斯克突出部。苏军通过多源情报提前看到进攻，并用八道防线、雷场与战略预备队把德军拖入消耗战。',
    assessment: {
      headline: '德军将在 7 月初对库尔斯克突出部发动大规模攻势',
      judgment: '我们判断：德军已把装甲主力集中到奥廖尔与别尔哥罗德方向，进攻将在 7 月初开始，主攻指向库尔斯克突出部的南北两翼。苏军应转入防御，用纵深阵地消耗德军装甲部队。',
      probability: 80,
      grade: 'A2',
      confidence: '可信',
      updated: '1943-07-04 09:00',
      sourceCount: 6,
      dissent: '部分指挥官主张先发制人，认为德军集结尚未完成，苏军应主动进攻。'
    },
    indicators: [
      { id: 'armor-build', category: '兵力集结', label: '德军装甲师向奥廖尔与别尔哥罗德集中', place: '库尔斯克两翼', date: '1943-06-30T00:00:00Z', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '照片与铁路调度显示大量坦克与自行火炮。' },
      { id: 'tiger', category: '新装备', label: '德军投入虎式与豹式坦克', place: '奥廖尔方向', date: '1943-07-01T00:00:00Z', sourceType: 'POW', grade: 'B2', status: 'corroborated', note: '俘虏提到新式重型坦克，装甲厚度超过苏军现役反坦克炮。' },
      { id: 'rail-signal', category: '后勤', label: '德军铁路运力向库尔斯克集中', place: '布良斯克—奥廖尔', date: '1943-06-28T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '军列密度达到春季以来最高。' },
      { id: 'air', category: '空情', label: '德国空军在库尔斯克方向集结', place: '库尔斯克', date: '1943-07-02T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '机场调度与侦察机活动明显增加。' },
      { id: 'deception', category: '欺骗行动', label: '盟军在地中海方向制造登陆假象', place: '伦敦', date: '1943-06-20T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '德军可能因南欧威胁而推迟东线进攻。' },
      { id: 'mine', category: '防御准备', label: '苏军在突出部构筑八道防线', place: '库尔斯克', date: '1943-07-03T00:00:00Z', sourceType: 'HUMINT', grade: 'A2', status: 'corroborated', note: '雷场密度达到每公里数千枚，反坦克炮阵地纵深配置。' }
    ],
    sources: [
      { id: 'gru', name: '红军情报总局', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1943-07-04T09:00:00Z', coords: [37.62, 55.75], note: '整合德军通信、铁路与前线侦察。' },
      { id: 'bletchley', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1943-07-03T22:00:00Z', coords: [-0.75, 51.99], note: '共享德军东线通信破译。' },
      { id: 'luft-sig', name: '德国空军通信监听', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1943-07-03T18:00:00Z', coords: [13.4, 52.52], note: '从机场调度判断德军航空兵力集中。' },
      { id: 'pow', name: '战俘审讯组', type: 'POW', reliability: 'B', credibility: 2, status: 'active', lastContact: '1943-07-02T16:00:00Z', coords: [36.19, 51.73], note: '俘虏来自德军装甲师与工兵单位。' },
      { id: 'partisan', name: '库尔斯克抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1943-07-03T20:00:00Z', coords: [36.0, 51.5], note: '观察铁路与公路调动。' },
      { id: 'rail', name: '铁路调度侦察', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1943-07-02T12:00:00Z', coords: [36.2, 51.7], note: '统计德军军列与卸载点。' }
    ],
    reports: [
      { id: 'ku1', sourceId: 'gru', label: '德军装甲主力向库尔斯克集中', eventTime: '1943-06-30T08:00:00Z', received: '1943-06-30T18:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '德军多个装甲师向奥廖尔与别尔哥罗德方向集中，铁路卸载点出现大量坦克与自行火炮。进攻准备已进入最后阶段。', keywords: [kw('装甲', 'threat'), kw('铁路'), kw('库尔斯克')] },
      { id: 'ku2', sourceId: 'pow', label: '俘虏提到虎式与豹式坦克', eventTime: '1943-07-01T10:00:00Z', received: '1943-07-01T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '俘虏称德军投入了新式重型坦克，正面装甲很难被现有反坦克炮击穿。工兵部队也在准备突破雷场的装备。', keywords: [kw('坦克', 'threat'), kw('装甲', 'threat'), kw('工兵')] },
      { id: 'ku3', sourceId: 'partisan', label: '军列密度达到春季最高', eventTime: '1943-06-28T12:00:00Z', received: '1943-06-28T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '布良斯克—奥廖尔铁路的军列密度达到春季以来最高，车厢以坦克、燃料与弹药为主。德军正在为一次大规模进攻储备物资。', keywords: [kw('铁路'), kw('补给'), kw('装甲', 'threat')] },
      { id: 'ku4', sourceId: 'bletchley', label: '德军进攻日期指向 7 月初', eventTime: '1943-07-02T14:00:00Z', received: '1943-07-03T22:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译通信显示，德军把进攻日期定在 7 月初，代号“堡垒”。部队已进入出发阵地，等待最后命令。', keywords: [kw('进攻'), kw('堡垒'), kw('通信')] },
      { id: 'ku5', sourceId: 'luft-sig', label: '德国空军集结', eventTime: '1943-07-02T10:00:00Z', received: '1943-07-03T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '德军在库尔斯克两翼的机场增加了轰炸机与俯冲轰炸机，侦察机活动频繁。空中支援将是进攻的重要组成部分。', keywords: [kw('空袭', 'threat'), kw('机场'), kw('库尔斯克')] },
      { id: 'ku6', sourceId: 'gru', label: '苏军已构筑八道防线', eventTime: '1943-07-03T08:00:00Z', received: '1943-07-03T12:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '苏军在突出部构筑了八道防线，雷场与反坦克阵地纵深配置。即使德军突破前沿，也会在后续阵地被消耗。', keywords: [kw('防御'), kw('雷场'), kw('反坦克')] },
      { id: 'ku7', sourceId: 'gru', label: '德军进攻开始', eventTime: '1943-07-05T04:00:00Z', received: '1943-07-05T08:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '德军从奥廖尔与别尔哥罗德两翼发动进攻，苏军按预案进入防御。德军装甲部队在雷场与反坦克阵地前推进缓慢。', keywords: [kw('进攻'), kw('装甲', 'threat'), kw('雷场')] }
    ],
    facilities: [
      { id: 'kursk-salient', name: '库尔斯克突出部', kind: 'coast', coords: [36.19, 51.73], status: '八道防线', lastSeen: '1943-07-04', sourceId: 'gru', note: '苏军防御的核心，纵深超过 100 公里。' },
      { id: 'orel', name: '奥廖尔', kind: 'city', coords: [36.06, 52.97], status: '德军北翼集结', lastSeen: '1943-07-03', sourceId: 'rail', note: '德军第 9 集团军的进攻出发地。' },
      { id: 'belgorod', name: '别尔哥罗德', kind: 'city', coords: [36.59, 50.6], status: '德军南翼集结', lastSeen: '1943-07-03', sourceId: 'rail', note: '德军第 4 装甲集团军的进攻出发地。' },
      { id: 'kursk-air', name: '库尔斯克机场', kind: 'airfield', coords: [36.2, 51.75], status: '苏军战斗机待命', lastSeen: '1943-07-04', sourceId: 'gru', note: '苏军前线航空兵的主要机场。' },
      { id: 'prokhorovka', name: '普罗霍罗夫卡', kind: 'city', coords: [36.18, 51.04], status: '装甲预备队方向', lastSeen: '1943-07-04', sourceId: 'gru', note: '南翼纵深的关键铁路站，后来成为坦克战战场。' }
    ],
    gaps: [
      { id: 'g1', question: '德军主攻的确切日期', detail: '破译通信指向 7 月初，但最后命令可能因天气或政治原因推迟。', request: '持续监听德军集团军群与元首大本营的通信。', unit: 'GRU / 布莱切利园', eta: '6 小时', priority: 'high' },
      { id: 'g2', question: '虎式与豹式坦克的数量', detail: '俘虏提到新式坦克，但具体装备数量与部队分布不明。', request: '核对德军装甲师编制与铁路卸载记录。', unit: 'GRU 装甲情报组', eta: '18 小时', priority: 'high' },
      { id: 'g3', question: '苏军反坦克火力是否足够', detail: '现有反坦克炮难以击穿虎式正面装甲。', request: '评估各防线反坦克炮密度与预备队位置。', unit: '总参谋部', eta: '24 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '德军 7 月初进攻，苏军纵深防御', probability: 80, impact: 'high', evidence: 85, trigger: '德军装甲与铁路集结完成；破译通信确认进攻日期。', note: '多源情报高度一致，是战争中最清晰的预警之一。', tone: 'base' },
      { id: 's2', label: '德军推迟进攻等待新装备', probability: 12, impact: 'medium', evidence: 45, trigger: '新式坦克故障率高；希特勒要求更多准备时间。', note: '新装备的可靠性可能迫使德军推迟。', tone: 'neutral' },
      { id: 's3', label: '德军改为有限目标进攻', probability: 8, impact: 'medium', evidence: 30, trigger: '德军只夺取突出部一部分后转入防御。', note: '兵力集结规模不支持有限目标，但不能完全排除。', tone: 'opportunity' }
    ],
    belief: [
      { date: '1943-06-30', label: '装甲师向两翼集中', prior: 60, posterior: 72, reason: '铁路与照片证据显示德军已完成主要集结。' },
      { date: '1943-07-01', label: '虎式与豹式出现', prior: 72, posterior: 78, reason: '新装备说明德军准备突破最坚固的防线。' },
      { date: '1943-07-03', label: '破译确认进攻日期', prior: 78, posterior: 85, reason: '通信破译与部队进入出发阵地相互印证。' }
    ],
    decisions: [
      { id: 'd1', label: '转入纵深防御，等待德军进攻', description: '用八道防线、雷场与反坦克阵地消耗德军装甲部队，再把战略预备队投入反击。', gain: 5, risk: 3, support: 5, recommended: true, note: '苏军已掌握进攻日期，防御比先发制人更有利。' },
      { id: 'd2', label: '先发制人，打乱德军集结', description: '在德军进攻前发动炮火反准备与局部进攻。', gain: 3, risk: 4, support: 3, recommended: false, note: '可能推迟德军进攻，但会暴露苏军意图并消耗弹药。' },
      { id: 'd3', label: '主动后撤，拉长德军补给线', description: '放弃突出部前沿，把德军引入更深的防御纵深。', gain: 3, risk: 3, support: 3, recommended: false, note: '能拉长德军补给，但会放弃大量国土与铁路。' }
    ],
    coverage: [
      { region: '库尔斯克突出部', SIGINT: 3, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '奥廖尔', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 2 },
      { region: '别尔哥罗德', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 2 },
      { region: '德军后方', SIGINT: 3, HUMINT: 2, IMINT: 2, OSINT: 1 }
    ],
    hindsight: {
      verdict: '预警与防御准备高度成功',
      outcome: '1943 年 7 月 5 日，德军发动“堡垒”行动，在苏军纵深防御前损失惨重。库尔斯克之后，东线主动权彻底转向苏军。',
      lesson: '最好的预警不是让部队紧张起来，而是让部队提前把工事挖好。库尔斯克的胜利，是情报、工程与预备队共同完成的。'
    }
  },
  {
    id: 'bagration-1944',
    eventIds: ['wa-operation_bagration_b'],
    title: '巴格拉季昂：中央集团军群的盲区',
    subtitle: '东线外军处 · 布莱切利园',
    dateLabel: '1944-06-22',
    month: '1944-06',
    cutoff: '1944-06-21T12:00:00Z',
    classification: 'GEHEIME KOMMANDOSACHE',
    office: 'Fremde Heere Ost · 东普鲁士',
    recipient: '德国陆军总参谋部 / 中央集团军群',
    focus: [27.56, 53.9],
    zoomHeight: 1100000,
    summary: '苏军把主攻方向藏在南线的假象之后。德军东线外军处能看到苏军集结，却把重点判在乌克兰，中央集团军群因此在 1944 年 6 月遭遇毁灭性打击。',
    assessment: {
      headline: '苏军夏季主攻可能仍在南线，中央集团军群方向风险上升',
      judgment: '我们判断：苏军将在夏季发动大规模攻势，主攻方向仍可能是乌克兰。中央集团军群正面也出现集结，但受地形与铁路限制，可能只是牵制。',
      probability: 65,
      grade: 'B3',
      confidence: '可能属实',
      updated: '1944-06-21 10:00',
      sourceCount: 6,
      dissent: '部分参谋认为中央集团军群正面的苏军集结规模异常，南线假象可能是欺骗行动。'
    },
    indicators: [
      { id: 'rail-build', category: '兵力集结', label: '苏军在明斯克方向集中军列', place: '白俄罗斯', date: '1944-06-15T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '铁路卸载点与野战机场数量增加。' },
      { id: 'south-deception', category: '欺骗行动', label: '苏军在南线制造主攻假象', place: '乌克兰', date: '1944-06-10T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '假无线电网与空坦克纵队制造南线集结的错觉。' },
      { id: 'partisan-signal', category: '抵抗运动', label: '白俄罗斯游击队破坏铁路', place: '明斯克—维捷布斯克', date: '1944-06-19T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '铁路破坏集中在中央集团军群后方。' },
      { id: 'air', category: '空情', label: '苏军前线航空兵大量集结', place: '白俄罗斯', date: '1944-06-18T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '机场调度与飞机数量达到夏季以来最高。' },
      { id: 'german-hold', category: '敌军部署', label: '中央集团军群仍保持前沿防御', place: '明斯克', date: '1944-06-20T00:00:00Z', sourceType: 'HUMINT', grade: 'B3', status: 'contradicted', note: '希特勒要求坚守“要塞城市”，德军缺少机动预备队。' },
      { id: 'south-armor', category: '相反证据', label: '苏军装甲主力仍在南线', place: '乌克兰', date: '1944-06-20T00:00:00Z', sourceType: 'IMINT', grade: 'B3', status: 'new', note: '南线仍能看到大量坦克，可能是真实主力，也可能是假目标。' }
    ],
    sources: [
      { id: 'fho', name: '东线外军处', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-06-21T10:00:00Z', coords: [21.0, 54.0], note: '德国陆军东线情报评估机构。' },
      { id: 'bletchley', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-06-20T22:00:00Z', coords: [-0.75, 51.99], note: '破译德军东线通信，掌握中央集团军群部署。' },
      { id: 'luft', name: '德国空军侦察', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-06-19T18:00:00Z', coords: [13.4, 52.52], note: '东线空中侦察照片与机场报告。' },
      { id: 'pow', name: '战俘审讯组', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1944-06-18T16:00:00Z', coords: [27.56, 53.9], note: '俘虏来自苏军突击部队，提供进攻准备信息。' },
      { id: 'partisan', name: '白俄罗斯抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-06-20T20:00:00Z', coords: [27.5, 53.8], note: '铁路员工与游击队观察苏军调动。' },
      { id: 'rail', name: '铁路调度侦察', type: 'OSINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1944-06-19T12:00:00Z', coords: [27.56, 53.9], note: '统计军列方向与卸载点。' }
    ],
    reports: [
      { id: 'bg1', sourceId: 'rail', label: '明斯克方向军列增加', eventTime: '1944-06-15T08:00:00Z', received: '1944-06-15T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '白俄罗斯方向的铁路卸载点增加，军列以坦克、火炮与燃料为主。苏军可能在中央集团军群正面集结。', keywords: [kw('铁路'), kw('装甲', 'threat'), kw('明斯克')] },
      { id: 'bg2', sourceId: 'bletchley', label: '苏军在南线制造假无线电网', eventTime: '1944-06-10T12:00:00Z', received: '1944-06-10T22:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '破译通信显示，苏军在南线建立了大量假无线电网，制造装甲部队集结的假象。中央集团军群正面的集结可能是真正主攻。', keywords: [kw('欺骗'), kw('通信'), kw('装甲', 'threat')] },
      { id: 'bg3', sourceId: 'partisan', label: '游击队集中破坏铁路', eventTime: '1944-06-19T08:00:00Z', received: '1944-06-19T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '白俄罗斯游击队在明斯克—维捷布斯克铁路沿线同时破坏轨道，目标明显是切断中央集团军群后方补给。', keywords: [kw('铁路'), kw('游击队'), kw('补给')] },
      { id: 'bg4', sourceId: 'luft', label: '苏军前线航空兵集结', eventTime: '1944-06-18T10:00:00Z', received: '1944-06-18T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察照片显示，白俄罗斯方向的野战机场增加，苏军战斗机与轰炸机数量达到夏季以来最高。', keywords: [kw('机场'), kw('空袭', 'threat'), kw('白俄罗斯')] },
      { id: 'bg5', sourceId: 'fho', label: '东线外军处判断主攻在南线', eventTime: '1944-06-20T08:00:00Z', received: '1944-06-20T10:00:00Z', grade: 'B3', stance: 'contradicts', verified: true, text: '东线外军处认为苏军主攻仍在乌克兰，中央集团军群正面的集结受铁路限制，可能只是牵制。建议把预备队留在南线。', keywords: [kw('主攻', 'uncertain'), kw('南线'), kw('判断')] },
      { id: 'bg6', sourceId: 'pow', label: '俘虏称进攻将在数日内开始', eventTime: '1944-06-20T12:00:00Z', received: '1944-06-20T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏来自苏军突击部队，称上级已下达进攻命令，时间在数日内。审讯者认为俘虏层级较低，但口供与铁路集结吻合。', keywords: [kw('进攻'), kw('俘虏'), kw('集结')] },
      { id: 'bg7', sourceId: 'bletchley', label: '巴格拉季昂行动开始', eventTime: '1944-06-22T06:00:00Z', received: '1944-06-22T12:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '苏军在白俄罗斯发动大规模进攻，中央集团军群防线迅速崩溃。此前关于南线假象与中央正面集结的判断得到证实。', keywords: [kw('进攻'), kw('白俄罗斯'), kw('装甲', 'threat')] }
    ],
    facilities: [
      { id: 'minsk', name: '明斯克', kind: 'city', coords: [27.56, 53.9], status: '中央集团军群后方', lastSeen: '1944-06-21', sourceId: 'fho', note: '白俄罗斯铁路与公路枢纽。' },
      { id: 'vitebsk', name: '维捷布斯克', kind: 'city', coords: [30.2, 55.19], status: '德军要塞城市', lastSeen: '1944-06-20', sourceId: 'luft', note: '中央集团军群北翼要点。' },
      { id: 'bobruisk', name: '博布鲁伊斯克', kind: 'city', coords: [29.22, 53.15], status: '德军防御枢纽', lastSeen: '1944-06-20', sourceId: 'luft', note: '中央集团军群南翼要点。' },
      { id: 'minsk-rail', name: '明斯克铁路枢纽', kind: 'rail', coords: [27.56, 53.9], status: '游击队破袭', lastSeen: '1944-06-19', sourceId: 'partisan', note: '德军补给与撤退的主要铁路。' },
      { id: 'airfield', name: '白俄罗斯野战机场', kind: 'airfield', coords: [28.0, 53.5], status: '苏军航空兵集结', lastSeen: '1944-06-18', sourceId: 'luft', note: '苏军前线航空兵的进攻出发机场。' }
    ],
    gaps: [
      { id: 'g1', question: '苏军主攻到底在南线还是中央', detail: '南线有大量装甲部队，但可能包含假目标；中央正面集结规模异常。', request: '核对南线坦克部队的无线电呼号与后勤消耗，判断真假。', unit: '东线外军处', eta: '24 小时', priority: 'high' },
      { id: 'g2', question: '中央集团军群有多少机动预备队', detail: '希特勒要求坚守要塞城市，预备队可能被固定在前沿。', request: '核实各集团军预备队位置与装甲师调动权限。', unit: '中央集团军群', eta: '12 小时', priority: 'high' },
      { id: 'g3', question: '游击队破袭的规模', detail: '铁路破坏可能同时发生在多个区段。', request: '统计铁路中断时间与修复能力。', unit: '白俄罗斯抵抗网络', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '苏军主攻南线，中央为牵制', probability: 65, impact: 'high', evidence: 45, trigger: '南线装甲部队继续增加；中央方向只有局部集结。', note: '与东线外军处的既有判断一致，但忽略中央正面的异常。', tone: 'base' },
      { id: 's2', label: '苏军主攻中央集团军群', probability: 25, impact: 'high', evidence: 75, trigger: '南线假无线电网被识破；中央正面铁路与机场集结继续。', note: '多个技术来源支持这一情景，但被南线假象压低。', tone: 'risk' },
      { id: 's3', label: '苏军同时在南北两线进攻', probability: 10, impact: 'high', evidence: 40, trigger: '两个方向都出现集团军级火力准备。', note: '苏军兵力足以支持双线进攻，但后勤压力很大。', tone: 'risk' }
    ],
    belief: [
      { date: '1944-06-10', label: '南线假无线电网', prior: 40, posterior: 32, reason: '欺骗迹象让中央正面的集结看起来更像牵制。' },
      { date: '1944-06-15', label: '明斯克军列增加', prior: 32, posterior: 38, reason: '铁路证据说明中央方向确实在集结。' },
      { date: '1944-06-20', label: '游击队与机场证据', prior: 38, posterior: 45, reason: '后方破袭与航空兵集结都指向一次真正的进攻。' }
    ],
    decisions: [
      { id: 'd1', label: '把装甲预备队后移，准备弹性防御', description: '放弃前沿要塞的死守，把装甲师留在后方，准备在苏军突破后反击。', gain: 5, risk: 3, support: 4, recommended: true, note: '中央集团军群正面过宽，固定防御会被包围。' },
      { id: 'd2', label: '继续坚守要塞城市', description: '按希特勒命令把部队留在维捷布斯克、博布鲁伊斯克等要塞，寸土必争。', gain: 2, risk: 5, support: 3, recommended: false, note: '要塞会被逐个包围，预备队也将被消耗。' },
      { id: 'd3', label: '从南线抽调装甲师增援中央', description: '把南线部分装甲部队北调，加强中央集团军群的反击力量。', gain: 3, risk: 4, support: 2, recommended: false, note: '南线同样面临进攻，抽调可能两头落空。' }
    ],
    coverage: [
      { region: '白俄罗斯', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '乌克兰', SIGINT: 3, HUMINT: 1, IMINT: 3, OSINT: 1 },
      { region: '中央集团军群后方', SIGINT: 2, HUMINT: 2, IMINT: 1, OSINT: 2 },
      { region: '东普鲁士', SIGINT: 1, HUMINT: 2, IMINT: 0, OSINT: 1 }
    ],
    hindsight: {
      verdict: '欺骗成功，主攻方向判断错误',
      outcome: '1944 年 6 月 22 日，苏军发动巴格拉季昂行动，中央集团军群在两周内崩溃，苏军推进数百公里到达维斯瓦河。',
      lesson: '欺骗行动的目的不是让敌人看不见，而是让敌人看见一个更符合自己预期的答案。东线外军处看见了集结，却选择了熟悉的南线解释。'
    }
  },
  {
    id: 'berlin-1945',
    eventIds: ['wa-battle_of_berlin_b'],
    title: '柏林：奥得河前的最后一道防线',
    subtitle: '德国陆军总参谋部 · 布莱切利园',
    dateLabel: '1945-04-16',
    month: '1945-04',
    cutoff: '1945-04-15T12:00:00Z',
    classification: 'GEHEIME KOMMANDOSACHE',
    office: 'OKH · 柏林',
    recipient: '希特勒 / 国防军最高统帅部',
    focus: [13.4, 52.52],
    zoomHeight: 900000,
    summary: '苏军在奥得河集结了压倒性兵力，柏林防御却由临时拼凑的部队承担。情报能清楚看到进攻规模，却无法改变没有预备队的事实。',
    assessment: {
      headline: '苏军将在 4 月中旬强渡奥得河，柏林正面无法长期坚守',
      judgment: '我们判断：苏军将在 4 月中旬从奥得河桥头堡发动总攻，主攻指向柏林。德军正面兵力不足，预备队几乎耗尽，柏林可能在数周内被包围。',
      probability: 85,
      grade: 'A2',
      confidence: '可信',
      updated: '1945-04-15 10:00',
      sourceCount: 6,
      dissent: '部分参谋仍认为苏军会先夺取布拉格或德累斯顿，柏林方向可能只是牵制。'
    },
    indicators: [
      { id: 'oder-build', category: '兵力集结', label: '苏军在奥得河集结大量炮兵', place: '奥得河', date: '1945-04-10T00:00:00Z', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '照片显示炮兵阵地与渡河器材密集。' },
      { id: 'rail-signal', category: '后勤', label: '苏军铁路运力向柏林方向集中', place: '奥得河以东', date: '1945-04-08T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '军列密度达到东线最高水平。' },
      { id: 'air', category: '空情', label: '苏军前线航空兵大量集结', place: '奥得河', date: '1945-04-12T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '机场调度与飞机数量指向一次大规模进攻。' },
      { id: 'berlin-defense', category: '防御准备', label: '柏林防御由 Volksturm 与临时部队承担', place: '柏林', date: '1945-04-14T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '正规军不足，防御依赖民兵、警察与 Hitler Youth。' },
      { id: 'hitler', category: '指挥', label: '希特勒要求死守柏林', place: '柏林', date: '1945-04-15T00:00:00Z', sourceType: 'HUMINT', grade: 'B3', status: 'new', note: '元首地堡命令禁止撤退，要求部队战至最后。' },
      { id: 'allied-halt', category: '盟军动向', label: '西方盟军停在易北河', place: '易北河', date: '1945-04-14T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '盟军没有向柏林推进，苏军将独自攻城。' }
    ],
    sources: [
      { id: 'okh', name: '德国陆军总参谋部', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1945-04-15T10:00:00Z', coords: [13.4, 52.52], note: '柏林防御与东线兵力调动。' },
      { id: 'bletchley', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1945-04-14T22:00:00Z', coords: [-0.75, 51.99], note: '破译德军通信，掌握柏林防御部署。' },
      { id: 'luft', name: '德国空军侦察', type: 'IMINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1945-04-13T18:00:00Z', coords: [13.4, 52.52], note: '奥得河方向的空中侦察照片。' },
      { id: 'pow', name: '战俘审讯组', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1945-04-13T16:00:00Z', coords: [13.4, 52.52], note: '俘虏来自苏军与德军单位。' },
      { id: 'resistance', name: '柏林抵抗网络', type: 'RESISTANCE', reliability: 'C', credibility: 3, status: 'active', lastContact: '1945-04-14T20:00:00Z', coords: [13.4, 52.52], note: '观察城内防御工事与部队调动。' },
      { id: 'rail', name: '铁路调度侦察', type: 'OSINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1945-04-13T12:00:00Z', coords: [13.4, 52.52], note: '统计苏军军列与德军补给。' }
    ],
    reports: [
      { id: 'br1', sourceId: 'luft', label: '奥得河炮兵阵地密集', eventTime: '1945-04-10T08:00:00Z', received: '1945-04-10T18:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '侦察照片显示，苏军在奥得河桥头堡集结了大量炮兵与渡河器材，阵地密度超过以往任何一次进攻。', keywords: [kw('炮兵', 'threat'), kw('奥得河'), kw('渡河')] },
      { id: 'br2', sourceId: 'rail', label: '苏军军列向柏林方向集中', eventTime: '1945-04-08T12:00:00Z', received: '1945-04-08T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '奥得河以东的铁路军列密度达到东线最高水平，车厢以坦克、火炮与燃料为主。苏军正在为一次总攻储备物资。', keywords: [kw('铁路'), kw('装甲', 'threat'), kw('补给')] },
      { id: 'br3', sourceId: 'bletchley', label: '苏军进攻命令已下达', eventTime: '1945-04-12T14:00:00Z', received: '1945-04-14T22:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译通信显示，苏军已下达进攻命令，时间在 4 月中旬。主攻方向指向柏林，炮兵与航空兵将先行压制德军阵地。', keywords: [kw('进攻'), kw('通信'), kw('炮兵', 'threat')] },
      { id: 'br4', sourceId: 'resistance', label: '柏林防御由民兵承担', eventTime: '1945-04-14T10:00:00Z', received: '1945-04-14T20:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '城内抵抗网络报告，柏林防御主要由 Volksturm、警察与 Hitler Youth 承担，正规军不足，反坦克武器短缺。', keywords: [kw('防御'), kw('民兵'), kw('反坦克')] },
      { id: 'br5', sourceId: 'pow', label: '俘虏称苏军将强渡奥得河', eventTime: '1945-04-13T10:00:00Z', received: '1945-04-13T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称苏军正在准备强渡奥得河，炮兵将以长时间火力准备摧毁德军前沿。俘虏不知道具体日期。', keywords: [kw('渡河'), kw('炮兵', 'threat'), kw('俘虏')] },
      { id: 'br6', sourceId: 'okh', label: '德军没有战略预备队', eventTime: '1945-04-15T08:00:00Z', received: '1945-04-15T10:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '陆军总参谋部承认，柏林方向没有足够的战略预备队，装甲师大多被困在其他方向。一旦奥得河防线被突破，柏林无法组织有效反击。', keywords: [kw('预备队'), kw('防御'), kw('装甲', 'threat')] },
      { id: 'br7', sourceId: 'bletchley', label: '苏军总攻开始', eventTime: '1945-04-16T05:00:00Z', received: '1945-04-16T12:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '苏军在奥得河发动总攻，炮火准备后强渡成功。柏林战役开始，德军防线在数日内被撕开。', keywords: [kw('总攻'), kw('奥得河'), kw('炮兵', 'threat')] }
    ],
    facilities: [
      { id: 'oder', name: '奥得河桥头堡', kind: 'coast', coords: [14.6, 52.6], status: '苏军炮兵集结', lastSeen: '1945-04-15', sourceId: 'luft', note: '苏军进攻柏林的出发阵地。' },
      { id: 'berlin', name: '柏林', kind: 'city', coords: [13.4, 52.52], status: '防御工事', lastSeen: '1945-04-15', sourceId: 'resistance', note: '城市被划分为多个防御区。' },
      { id: 'tempelhof', name: '滕珀尔霍夫机场', kind: 'airfield', coords: [13.4, 52.47], status: '仍可使用', lastSeen: '1945-04-14', sourceId: 'luft', note: '柏林城内主要机场，可能用于突围或补给。' },
      { id: 'berlin-rail', name: '柏林铁路枢纽', kind: 'rail', coords: [13.4, 52.52], status: '空袭受损', lastSeen: '1945-04-14', sourceId: 'rail', note: '城市补给与部队调动的关键节点。' },
      { id: 'zossen', name: '佐森地下指挥部', kind: 'hq', coords: [13.4, 52.2], status: '陆军总参谋部', lastSeen: '1945-04-15', sourceId: 'okh', note: '德军陆军指挥中心，后来迁入柏林地堡。' }
    ],
    gaps: [
      { id: 'g1', question: '苏军主攻的确切时间', detail: '破译通信指向 4 月中旬，但具体日期仍可能调整。', request: '持续监听苏军方面军与集团军的通信。', unit: '布莱切利园', eta: '6 小时', priority: 'high' },
      { id: 'g2', question: '柏林还能组织多少防御兵力', detail: '正规军、民兵与警察的数量与装备不明。', request: '由城防司令部统计各防御区兵力与反坦克武器。', unit: '柏林城防', eta: '12 小时', priority: 'high' },
      { id: 'g3', question: '西方盟军是否会向柏林推进', detail: '盟军停在易北河，苏军将独自攻城。', request: '核实盟军与苏军的占领区划分与停止线。', unit: 'OKH / 外交部', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '苏军 4 月中旬强渡奥得河并包围柏林', probability: 85, impact: 'high', evidence: 90, trigger: '炮兵与铁路集结完成；进攻命令下达。', note: '多源情报高度一致，柏林防御已无法改变结果。', tone: 'base' },
      { id: 's2', label: '苏军先夺取德累斯顿或布拉格', probability: 10, impact: 'medium', evidence: 30, trigger: '苏军把主攻转向南方；柏林方向保持牵制。', note: '部分参谋仍持这一判断，但证据不足。', tone: 'neutral' },
      { id: 's3', label: '柏林被长期围困而非强攻', probability: 5, impact: 'high', evidence: 25, trigger: '苏军选择封锁城市，等待德军崩溃。', note: '苏军更可能直接强攻，以尽快结束战争。', tone: 'risk' }
    ],
    belief: [
      { date: '1945-04-10', label: '奥得河炮兵集结', prior: 60, posterior: 72, reason: '炮兵密度说明苏军准备一次大规模突破。' },
      { date: '1945-04-12', label: '进攻命令下达', prior: 72, posterior: 82, reason: '破译通信确认了进攻时间与方向。' },
      { date: '1945-04-15', label: '德军没有预备队', prior: 82, posterior: 90, reason: '防御兵力不足使柏林无法组织有效反击。' }
    ],
    decisions: [
      { id: 'd1', label: '把残余部队撤往易北河，与西方盟军接触', description: '放弃柏林，把还能机动的部队向西撤退，争取向盟军投降。', gain: 4, risk: 3, support: 3, recommended: true, note: '军事上已无法守住柏林，保存人员比死守更有意义。' },
      { id: 'd2', label: '按命令死守柏林', description: '执行希特勒的命令，把部队留在城内，战至最后。', gain: 1, risk: 5, support: 4, recommended: false, note: '会导致城市与部队的毁灭，且无法改变战争结局。' },
      { id: 'd3', label: '组织局部突围', description: '从苏军包围圈的薄弱处突围，向易北河方向撤退。', gain: 3, risk: 4, support: 3, recommended: false, note: '突围窗口很短，部队士气与燃料都不足。' }
    ],
    coverage: [
      { region: '奥得河', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 2 },
      { region: '柏林', SIGINT: 1, HUMINT: 3, IMINT: 1, OSINT: 2 },
      { region: '易北河', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 2 },
      { region: '苏军后方', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 1 }
    ],
    hindsight: {
      verdict: '预警正确，防御无兵可用',
      outcome: '1945 年 4 月 16 日，苏军强渡奥得河，4 月 25 日完成对柏林的包围，5 月 2 日柏林守军投降。',
      lesson: '当情报已经准确到可以画出进攻箭头，而决策者手里没有预备队时，情报的胜利也无法变成战场的胜利。'
    }
  }
];
