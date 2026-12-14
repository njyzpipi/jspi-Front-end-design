import { kw } from './shared.js';

// 太平洋六案：新加坡、珊瑚海、瓜达尔卡纳尔、莱特湾、硫磺岛与冲绳。
// 这些卷宗把海战、岛屿登陆与密码破译放在同一条叙事线上，
// 也让情报模式从欧洲战场扩展到整个太平洋。
export const pacificCases = [
  {
    id: 'singapore-1942',
    eventIds: ['wa-battle_of_singapore_b'],
    title: '新加坡：炮口朝向错误的海岸',
    subtitle: '远东联合情报局 · 马来亚司令部',
    dateLabel: '1942-02-08',
    month: '1942-02',
    cutoff: '1942-02-07T12:00:00Z',
    classification: 'MOST SECRET',
    office: 'Far East Combined Bureau · 新加坡',
    recipient: '马来亚司令部 / 远东军',
    focus: [103.85, 1.29],
    zoomHeight: 700000,
    summary: '日军已推进到柔佛海峡。新加坡的岸防炮主要朝向海面，守军却要从北面迎击登陆。情报必须判断日军主攻的滩头，以及城市在水源与粮食上的脆弱点。',
    assessment: {
      headline: '日军将在新加坡西北岸登陆，主攻不在正面海防',
      judgment: '我们判断：日军将在柔佛海峡北岸的西北段登陆，利用红树林与河流掩护接近。新加坡的海岸炮主要面向南面海路，对北岸登陆的压制能力有限。守军应把预备队集中在西北。',
      probability: 55,
      grade: 'B3',
      confidence: '可能属实',
      updated: '1942-02-07 10:00',
      sourceCount: 6,
      dissent: '部分军官认为日军会从东面或南面直接攻击港口，西北岸的地形不适合大规模登陆。'
    },
    indicators: [
      { id: 'johor-signal', category: '敌军集结', label: '日军在柔佛北岸集结登陆器材', place: '柔佛', date: '1942-02-05T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示船只与浮桥器材在西北岸集结。' },
      { id: 'guns', category: '防御工事', label: '岸防炮主要朝向海面', place: '新加坡', date: '1942-02-04T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '北岸缺少反登陆炮火，固定炮台转向困难。' },
      { id: 'water', category: '城市脆弱点', label: '新加坡水源依赖柔佛水库', place: '新加坡', date: '1942-02-06T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '城市供水管道来自柔佛，容易被切断。' },
      { id: 'air', category: '空情', label: '日军航空兵压制新加坡机场', place: '新加坡', date: '1942-02-06T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '机场跑道受损，战斗机数量不足。' },
      { id: 'civilians', category: '平民状态', label: '城市人口密集，防空设施不足', place: '新加坡', date: '1942-02-07T00:00:00Z', sourceType: 'OSINT', grade: 'C3', status: 'new', note: '空袭造成平民伤亡，医院与供水压力上升。' },
      { id: 'contrary', category: '相反证据', label: '部分情报认为主攻在东面', place: '新加坡', date: '1942-02-07T00:00:00Z', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '有报告称日军在东面集结船只，可能是欺骗。' }
    ],
    sources: [
      { id: 'fecb', name: '远东联合情报局', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-02-07T10:00:00Z', coords: [103.85, 1.29], note: '整合远东的破译、测向与前线报告。' },
      { id: 'malaya', name: '马来亚司令部', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-02-07T09:00:00Z', coords: [103.85, 1.29], note: '掌握守军部署与岸防炮状态。' },
      { id: 'australia', name: '澳大利亚第一军情报', type: 'OSINT', reliability: 'B', credibility: 3, status: 'delayed', lastContact: '1942-02-06T20:00:00Z', coords: [151.21, -33.87], note: '提供东南亚战场的整体判断。' },
      { id: 'resistance', name: '马来亚抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-02-06T18:00:00Z', coords: [103.8, 1.3], note: '观察柔佛海峡的日军集结。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1942-02-06T16:00:00Z', coords: [103.85, 1.29], note: '俘虏来自日军先头部队。' },
      { id: 'press', name: '新加坡公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1942-02-07T08:00:00Z', coords: [103.85, 1.29], note: '报纸、广播与居民报告，反映城市士气。' }
    ],
    reports: [
      { id: 'sg1', sourceId: 'resistance', label: '日军在西北岸集结船只', eventTime: '1942-02-05T08:00:00Z', received: '1942-02-05T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '抵抗网络报告，柔佛海峡西北岸出现大量小型登陆艇与浮桥器材，日军部队在红树林后方集结。', keywords: [kw('登陆艇'), kw('集结'), kw('柔佛')] },
      { id: 'sg2', sourceId: 'malaya', label: '岸防炮难以转向北岸', eventTime: '1942-02-04T10:00:00Z', received: '1942-02-04T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '岸防炮主要面向南面海路，固定炮台转向北岸需要时间。北岸缺少反登陆炮火与障碍。', keywords: [kw('岸防炮'), kw('防御'), kw('北岸')] },
      { id: 'sg3', sourceId: 'fecb', label: '日军航空兵压制机场', eventTime: '1942-02-06T08:00:00Z', received: '1942-02-06T12:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '日军持续空袭新加坡机场，跑道与机库受损。守军战斗机数量不足，难以争夺制空权。', keywords: [kw('空袭', 'threat'), kw('机场'), kw('制空权')] },
      { id: 'sg4', sourceId: 'press', label: '城市供水依赖柔佛', eventTime: '1942-02-06T12:00:00Z', received: '1942-02-06T18:00:00Z', grade: 'C3', stance: 'neutral', verified: false, text: '城市供水管道来自柔佛水库，空袭与战斗可能切断水源。居民开始储存饮用水，医院压力上升。', keywords: [kw('水源'), kw('空袭', 'threat'), kw('平民')] },
      { id: 'sg5', sourceId: 'pow', label: '俘虏称主攻在西北', eventTime: '1942-02-06T14:00:00Z', received: '1942-02-06T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称日军将在西北岸登陆，利用红树林掩护。俘虏不知道具体日期，但提到部队已准备渡海。', keywords: [kw('登陆'), kw('西北'), kw('俘虏')] },
      { id: 'sg6', sourceId: 'australia', label: '部分报告称主攻在东面', eventTime: '1942-02-06T18:00:00Z', received: '1942-02-06T20:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '澳大利亚情报提到日军在东面也有船只集结，可能是主攻方向。该报告来源不明，可能与西北岸报告冲突。', keywords: [kw('主攻'), kw('东面'), kw('集结')] },
      { id: 'sg7', sourceId: 'malaya', label: '日军西北岸登陆', eventTime: '1942-02-08T22:00:00Z', received: '1942-02-09T06:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '日军在西北岸登陆成功，守军预备队未能及时到位。岸防炮与北岸防御都没有阻止登陆。', keywords: [kw('登陆'), kw('西北'), kw('防御')] }
    ],
    facilities: [
      { id: 'naval-base', name: '新加坡海军基地', kind: 'port', coords: [103.85, 1.29], status: '港口设施', lastSeen: '1942-02-07', sourceId: 'malaya', note: '英国远东舰队的主要基地。' },
      { id: 'changi', name: '樟宜机场', kind: 'airfield', coords: [103.99, 1.36], status: '跑道受损', lastSeen: '1942-02-06', sourceId: 'fecb', note: '新加坡东部的军用机场。' },
      { id: 'johor', name: '柔佛海峡', kind: 'coast', coords: [103.8, 1.45], status: '日军集结', lastSeen: '1942-02-05', sourceId: 'resistance', note: '新加坡与马来亚之间的狭窄海峡。' },
      { id: 'reservoir', name: '柔佛水库', kind: 'city', coords: [103.7, 1.5], status: '城市水源', lastSeen: '1942-02-06', sourceId: 'press', note: '新加坡供水的主要来源。' },
      { id: 'keppel', name: '吉宝港', kind: 'port', coords: [103.84, 1.26], status: '商业港口', lastSeen: '1942-02-06', sourceId: 'press', note: '城市南部的商业与补给港口。' }
    ],
    gaps: [
      { id: 'g1', question: '日军主攻的确切滩头', detail: '西北岸与东面都有集结报告，需要区分主攻与欺骗。', request: '让抵抗网络核实西北岸船只数量与部队番号。', unit: '马来亚抵抗网络', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '守军预备队能否及时到达西北岸', detail: '道路与通信可能被空袭破坏。', request: '核实预备队位置与道路通行状况。', unit: '马来亚司令部', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '城市水源与粮食还能维持多久', detail: '供水管道可能被切断，粮食储备不足。', request: '由市政部门统计水库、管道与粮食库存。', unit: '新加坡市政', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '日军在西北岸登陆并突破', probability: 55, impact: 'high', evidence: 70, trigger: '西北岸船只集结；岸防炮无法转向；预备队迟到。', note: '抵抗网络与俘虏口供都支持这一判断。', tone: 'base' },
      { id: 's2', label: '日军在东面或南面登陆', probability: 25, impact: 'high', evidence: 35, trigger: '东面出现新的登陆编队；西北岸只是牵制。', note: '东面报告来源不明，但可能是真实主攻。', tone: 'risk' },
      { id: 's3', label: '日军只围困城市，等待守军崩溃', probability: 20, impact: 'medium', evidence: 45, trigger: '日军切断水源与粮食，避免巷战。', note: '城市脆弱点使围困同样有效。', tone: 'neutral' }
    ],
    belief: [
      { date: '1942-02-05', label: '西北岸船只集结', prior: 45, posterior: 55, reason: '登陆器材与部队集结指向西北岸。' },
      { date: '1942-02-06', label: '岸防炮难以转向', prior: 55, posterior: 60, reason: '北岸防御薄弱，登陆成功概率上升。' },
      { date: '1942-02-07', label: '东面报告出现分歧', prior: 60, posterior: 55, reason: '主攻方向仍有不确定性，但西北岸证据更强。' }
    ],
    decisions: [
      { id: 'd1', label: '把预备队集中到西北岸', description: '把守军预备队与反坦克武器调往西北岸，准备迎击登陆。', gain: 5, risk: 3, support: 5, recommended: true, note: '西北岸是最可能的主攻方向，集中兵力能提高防御韧性。' },
      { id: 'd2', label: '继续坚守南面海防', description: '保持岸防炮与港口防御，等待日军从海上进攻。', gain: 2, risk: 5, support: 3, recommended: false, note: '岸防炮面向海面，无法应对北岸登陆。' },
      { id: 'd3', label: '主动反击柔佛北岸', description: '在日军登陆前发动反击，试图夺回柔佛海峡北岸。', gain: 3, risk: 4, support: 2, recommended: false, note: '守军兵力不足，反击可能被日军航空兵击退。' }
    ],
    coverage: [
      { region: '新加坡西北岸', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '柔佛海峡', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 1 },
      { region: '新加坡市区', SIGINT: 1, HUMINT: 1, IMINT: 1, OSINT: 3 },
      { region: '东面海岸', SIGINT: 1, HUMINT: 1, IMINT: 2, OSINT: 2 }
    ],
    hindsight: {
      verdict: '主攻方向判断正确，防御准备不足',
      outcome: '1942 年 2 月 8 日，日军在新加坡西北岸登陆，守军防线迅速崩溃。2 月 15 日，新加坡投降。',
      lesson: '当炮口朝向错误的方向，再多的情报也只能提醒你敌人从哪里来，无法替你把炮转过去。'
    }
  },
  {
    id: 'coral-sea-1942',
    eventIds: ['pac-004'],
    title: '珊瑚海：航母首次对决前的航向',
    subtitle: 'FRUMEL · 珍珠港 HYPO',
    dateLabel: '1942-05-04',
    month: '1942-05',
    cutoff: '1942-05-03T12:00:00Z',
    classification: 'ULTRA',
    office: 'FRUMEL · 墨尔本',
    recipient: '太平洋舰队 / 西南太平洋战区',
    focus: [155.0, -15.0],
    zoomHeight: 1400000,
    summary: '日军计划夺取莫尔兹比港，切断澳大利亚与美国的联系。盟军通过破译判断日军将派出航母掩护登陆，必须在珊瑚海先发制人。',
    assessment: {
      headline: '日军将进攻莫尔兹比港，航母编队将进入珊瑚海',
      judgment: '我们判断：日军将在 5 月上旬进攻莫尔兹比港，投入航母与登陆编队。盟军应把航母编队派往珊瑚海，在日军登陆前拦截其掩护舰队。',
      probability: 70,
      grade: 'A2',
      confidence: '可信',
      updated: '1942-05-03 10:00',
      sourceCount: 6,
      dissent: '部分参谋担心航母编队远离珍珠港后，其他方向会暴露；也有人认为日军航母只是牵制。'
    },
    indicators: [
      { id: 'magic', category: '密码破译', label: '破译显示日军将进攻莫尔兹比港', place: '珍珠港', date: '1942-04-28T00:00:00Z', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: 'JN-25 破译指向“MO 作战”，目标莫尔兹比港。' },
      { id: 'carriers', category: '舰队动向', label: '日军航母离开特鲁克', place: '加罗林群岛', date: '1942-05-01T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '航母呼号与测向显示向东南移动。' },
      { id: 'tulagi-signal', category: '登陆准备', label: '日军在图拉吉集结登陆部队', place: '图拉吉', date: '1942-05-02T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '侦察照片显示运输船与登陆艇。' },
      { id: 'coastwatch-signal', category: '海岸观察', label: '海岸观察员报告日军舰队经过', place: '所罗门群岛', date: '1942-05-02T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '观察员报告航母与巡洋舰向珊瑚海方向航行。' },
      { id: 'weather', category: '气象', label: '珊瑚海天气多变，云层可掩护航母', place: '珊瑚海', date: '1942-05-03T00:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '云层与阵雨会影响侦察，也可能掩护航母接近。' },
      { id: 'fuel', category: '后勤', label: '盟军航母燃料与补给紧张', place: '珊瑚海', date: '1942-05-03T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'contradicted', note: '航母编队需要加油，持续作战时间有限。' }
    ],
    sources: [
      { id: 'frumel', name: 'FRUMEL 墨尔本', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-05-03T10:00:00Z', coords: [144.96, -37.81], note: '澳大利亚与盟军联合破译中心。' },
      { id: 'hypo', name: '珍珠港 HYPO', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-05-02T22:00:00Z', coords: [-157.86, 21.3], note: '美国海军太平洋舰队破译组。' },
      { id: 'coastwatch', name: '海岸观察员网络', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-05-02T20:00:00Z', coords: [147.18, -9.44], note: '所罗门群岛与俾斯麦群岛的观察员。' },
      { id: 'raaf', name: '澳大利亚皇家空军侦察', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-05-02T18:00:00Z', coords: [147.18, -9.44], note: '从莫尔兹比港起飞的侦察机。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1942-05-01T16:00:00Z', coords: [155.0, -15.0], note: '俘虏来自日军登陆部队。' },
      { id: 'osint', name: '公开航运消息', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1942-05-02T12:00:00Z', coords: [151.21, -33.87], note: '商船与港口消息，需与破译核实。' }
    ],
    reports: [
      { id: 'cs1', sourceId: 'hypo', label: '破译“MO 作战”', eventTime: '1942-04-28T08:00:00Z', received: '1942-04-28T20:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译材料显示，日军计划在 5 月上旬发动“MO 作战”，夺取莫尔兹比港，投入航母与登陆编队。', keywords: [kw('破译'), kw('莫尔兹比港'), kw('航母')] },
      { id: 'cs2', sourceId: 'frumel', label: '航母向东南移动', eventTime: '1942-05-01T10:00:00Z', received: '1942-05-01T22:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '测向显示日军航母编队离开特鲁克，向东南移动。可能进入珊瑚海掩护登陆。', keywords: [kw('航母'), kw('珊瑚海'), kw('测向')] },
      { id: 'cs3', sourceId: 'coastwatch', label: '图拉吉登陆部队集结', eventTime: '1942-05-02T08:00:00Z', received: '1942-05-02T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '海岸观察员报告，图拉吉附近出现运输船与登陆艇，日军可能在数日内登陆。', keywords: [kw('登陆'), kw('图拉吉'), kw('运输船')] },
      { id: 'cs4', sourceId: 'raaf', label: '莫尔兹比港空袭威胁', eventTime: '1942-05-02T12:00:00Z', received: '1942-05-02T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察机发现日军轰炸机集中在拉包尔，可能对莫尔兹比港发动空袭。登陆前将先压制机场。', keywords: [kw('空袭', 'threat'), kw('莫尔兹比港'), kw('机场')] },
      { id: 'cs5', sourceId: 'osint', label: '珊瑚海天气多变', eventTime: '1942-05-02T12:00:00Z', received: '1942-05-03T08:00:00Z', grade: 'C3', stance: 'neutral', verified: false, text: '商船报告珊瑚海云层与阵雨频繁，可能影响空中侦察，也可能让航母编队互相接近而不被发现。', keywords: [kw('气象'), kw('珊瑚海'), kw('侦察')] },
      { id: 'cs6', sourceId: 'pow', label: '俘虏称登陆目标是莫尔兹比港', eventTime: '1942-05-01T10:00:00Z', received: '1942-05-01T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称部队将经海路进攻莫尔兹比港，登陆后夺取机场。俘虏不知道航母编队的具体位置。', keywords: [kw('登陆'), kw('莫尔兹比港'), kw('机场')] },
      { id: 'cs7', sourceId: 'frumel', label: '珊瑚海海战爆发', eventTime: '1942-05-07T08:00:00Z', received: '1942-05-07T20:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军与日军航母编队在珊瑚海交火，日军登陆舰队被迫撤退。莫尔兹比港的威胁暂时解除。', keywords: [kw('航母'), kw('珊瑚海'), kw('登陆')] }
    ],
    facilities: [
      { id: 'port-moresby', name: '莫尔兹比港', kind: 'port', coords: [147.18, -9.44], status: '盟军基地', lastSeen: '1942-05-03', sourceId: 'raaf', note: '新几内亚南岸的关键港口与机场。' },
      { id: 'tulagi', name: '图拉吉', kind: 'port', coords: [160.15, -9.1], status: '日军登陆目标', lastSeen: '1942-05-02', sourceId: 'coastwatch', note: '所罗门群岛的小岛，适合水上飞机基地。' },
      { id: 'rabaul', name: '拉包尔', kind: 'airfield', coords: [152.17, -4.2], status: '日军航空基地', lastSeen: '1942-05-02', sourceId: 'raaf', note: '日军在南太平洋的主要航空与海军基地。' },
      { id: 'coral-sea', name: '珊瑚海', kind: 'coast', coords: [155.0, -15.0], status: '航母交战海域', lastSeen: '1942-05-03', sourceId: 'frumel', note: '盟军与日军航母编队预计遭遇的海域。' },
      { id: 'truk', name: '特鲁克', kind: 'port', coords: [151.85, 7.45], status: '日本联合舰队基地', lastSeen: '1942-05-01', sourceId: 'frumel', note: '日军航母编队的出发基地。' }
    ],
    gaps: [
      { id: 'g1', question: '日军航母编队的确切位置', detail: '测向只能给出大致方向，航母可能在珊瑚海任意位置。', request: '扩大海岸观察员与侦察机搜索范围。', unit: 'FRUMEL / RAAF', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '盟军航母能否及时到达', detail: '燃料与距离限制可能让盟军错过拦截窗口。', request: '计算航母编队航速、燃料与到达时间。', unit: '太平洋舰队', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '日军登陆舰队的具体编成', detail: '破译给出目标，但登陆部队规模不明。', request: '核对运输船数量与护航舰艇。', unit: 'HYPO', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '日军进攻莫尔兹比港，航母在珊瑚海交战', probability: 70, impact: 'high', evidence: 80, trigger: '破译确认 MO 作战；航母向东南移动；登陆部队集结。', note: '密码破译与海岸观察相互印证。', tone: 'base' },
      { id: 's2', label: '日军只夺取图拉吉，暂不进攻莫尔兹比港', probability: 20, impact: 'medium', evidence: 40, trigger: '登陆部队停留在图拉吉；航母不进入珊瑚海。', note: '图拉吉集结可能只是第一阶段。', tone: 'neutral' },
      { id: 's3', label: '盟军航母错过日军编队', probability: 10, impact: 'high', evidence: 30, trigger: '天气与侦察失误导致双方错过。', note: '珊瑚海天气多变，搜索容易失败。', tone: 'risk' }
    ],
    belief: [
      { date: '1942-04-28', label: '破译 MO 作战', prior: 50, posterior: 65, reason: 'JN-25 破译明确指出目标与时间。' },
      { date: '1942-05-01', label: '航母离开特鲁克', prior: 65, posterior: 72, reason: '测向与破译一致，航母正在进入珊瑚海。' },
      { date: '1942-05-02', label: '图拉吉登陆部队', prior: 72, posterior: 75, reason: '海岸观察员确认登陆准备。' }
    ],
    decisions: [
      { id: 'd1', label: '派航母编队进入珊瑚海拦截', description: '把约克城号与列克星敦号派往珊瑚海，在日军登陆前攻击其掩护舰队。', gain: 5, risk: 4, support: 5, recommended: true, note: '破译给出了难得的拦截窗口，错过将让莫尔兹比港陷落。' },
      { id: 'd2', label: '把航母留在珍珠港防御', description: '避免航母远离基地，等待日军下一步行动明朗。', gain: 2, risk: 4, support: 2, recommended: false, note: '更安全，但会放弃拦截日军登陆的机会。' },
      { id: 'd3', label: '只派水面舰艇拦截', description: '用巡洋舰与驱逐舰拦截登陆舰队，保留航母。', gain: 2, risk: 4, support: 2, recommended: false, note: '没有航母掩护，水面舰艇容易被日军航空兵击退。' }
    ],
    coverage: [
      { region: '珊瑚海', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 2 },
      { region: '莫尔兹比港', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 2 },
      { region: '所罗门群岛', SIGINT: 2, HUMINT: 3, IMINT: 1, OSINT: 1 },
      { region: '特鲁克', SIGINT: 3, HUMINT: 0, IMINT: 1, OSINT: 1 }
    ],
    hindsight: {
      verdict: '破译判断正确，战略目标达成',
      outcome: '1942 年 5 月，珊瑚海海战爆发，日军登陆莫尔兹比港的计划被迫取消。这是历史上首次航母之间的对决。',
      lesson: '密码破译的最大价值，不是知道敌军在哪里，而是知道敌军下一步要去哪里。提前把航母放在正确海域，比在战斗中反应更快更重要。'
    }
  },
  {
    id: 'guadalcanal-1942',
    eventIds: ['wa-guadalcanal_b'],
    title: '瓜达尔卡纳尔：未完工的机场',
    subtitle: '西南太平洋战区 · 海岸观察员网络',
    dateLabel: '1942-08-07',
    month: '1942-08',
    cutoff: '1942-08-06T12:00:00Z',
    classification: 'SECRET',
    office: 'SWPA G-2 · 墨尔本',
    recipient: '麦克阿瑟 / 南太平洋战区',
    focus: [160.0, -9.5],
    zoomHeight: 1200000,
    summary: '日军正在瓜达尔卡纳尔修建机场，一旦完工将威胁澳大利亚与美国的补给线。盟军必须判断机场进度、守军规模与登陆后的反击速度。',
    assessment: {
      headline: '瓜达尔卡纳尔机场接近完工，日军守军规模有限',
      judgment: '我们判断：日军在瓜达尔卡纳尔修建的机场已接近完工，守军规模不大。盟军可在 8 月上旬登陆夺取机场，但日军会从拉包尔迅速增援，登陆后必须尽快建立防御。',
      probability: 75,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1942-08-06 10:00',
      sourceCount: 6,
      dissent: '部分参谋担心日军航母与水面舰队会在登陆后反击，补给线难以维持。'
    },
    indicators: [
      { id: 'airfield', category: '设施', label: '瓜达尔卡纳尔机场接近完工', place: '瓜达尔卡纳尔', date: '1942-08-01T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示跑道与机库已基本成型。' },
      { id: 'garrison', category: '敌军兵力', label: '岛上日军守军规模有限', place: '瓜达尔卡纳尔', date: '1942-08-02T00:00:00Z', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '海岸观察员估计守军约数千人，重武器不足。' },
      { id: 'tulagi-signal', category: '周边基地', label: '图拉吉有日军水上飞机基地', place: '图拉吉', date: '1942-08-02T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '图拉吉港与水上飞机基地是登陆的次要目标。' },
      { id: 'rabaul-signal', category: '敌军增援', label: '拉包尔日军可快速增援', place: '拉包尔', date: '1942-08-04T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '日军航空与水面舰队集中在拉包尔，可在数日内到达。' },
      { id: 'weather', category: '气象', label: '登陆日天气适合行动', place: '所罗门群岛', date: '1942-08-06T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '云层与阵雨可掩护登陆编队接近。' },
      { id: 'supply', category: '后勤', label: '盟军补给线很长', place: '南太平洋', date: '1942-08-05T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'contradicted', note: '从努美阿到瓜达尔卡纳尔的补给线容易被日军切断。' }
    ],
    sources: [
      { id: 'swpa', name: '西南太平洋战区情报', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-08-06T10:00:00Z', coords: [144.96, -37.81], note: '麦克阿瑟战区的情报与两栖作战协调。' },
      { id: 'coastwatch', name: '海岸观察员网络', type: 'RESISTANCE', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-08-05T20:00:00Z', coords: [160.0, -9.5], note: '所罗门群岛的观察员，报告日军机场与兵力。' },
      { id: 'magic', name: '珍珠港破译组', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-08-05T22:00:00Z', coords: [-77.04, 38.9], note: '破译日军南太平洋通信。' },
      { id: 'photo', name: '盟军照相侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1942-08-04T18:00:00Z', coords: [144.96, -37.81], note: '拍摄瓜达尔卡纳尔机场与图拉吉。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1942-08-04T16:00:00Z', coords: [160.0, -9.5], note: '俘虏来自岛上守军与建筑部队。' },
      { id: 'resistance', name: '所罗门抵抗网络', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1942-08-05T18:00:00Z', coords: [160.0, -9.5], note: '当地居民与侦察员报告日军动向。' }
    ],
    reports: [
      { id: 'gc1', sourceId: 'coastwatch', label: '机场跑道接近完工', eventTime: '1942-08-01T08:00:00Z', received: '1942-08-01T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '海岸观察员报告，瓜达尔卡纳尔机场跑道已基本成型，日军建筑部队正在完善机库与油料设施。机场可能在一周内投入使用。', keywords: [kw('机场'), kw('跑道'), kw('日军')] },
      { id: 'gc2', sourceId: 'photo', label: '机场与图拉吉照片', eventTime: '1942-08-02T10:00:00Z', received: '1942-08-02T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察照片确认机场位置与图拉吉水上飞机基地。岛上守军阵地不多，适合登陆。', keywords: [kw('机场'), kw('图拉吉'), kw('侦察')] },
      { id: 'gc3', sourceId: 'pow', label: '守军约数千人', eventTime: '1942-08-02T12:00:00Z', received: '1942-08-02T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称岛上日军约数千人，重武器不足，主要任务是修建机场。俘虏不确定增援时间。', keywords: [kw('守军'), kw('机场'), kw('俘虏')] },
      { id: 'gc4', sourceId: 'magic', label: '拉包尔日军可快速增援', eventTime: '1942-08-04T10:00:00Z', received: '1942-08-04T22:00:00Z', grade: 'A2', stance: 'contradicts', verified: true, text: '破译通信显示，日军在拉包尔集中了航空兵与水面舰队，可在数日内向瓜达尔卡纳尔增援。登陆后盟军将面对持续反击。', keywords: [kw('增援', 'threat'), kw('拉包尔'), kw('航空兵')] },
      { id: 'gc5', sourceId: 'swpa', label: '登陆日天气适合', eventTime: '1942-08-06T06:00:00Z', received: '1942-08-06T09:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '气象预报显示，登陆日云层与阵雨可掩护编队接近，海况适合登陆艇。', keywords: [kw('气象'), kw('登陆'), kw('云层')] },
      { id: 'gc6', sourceId: 'resistance', label: '日军补给线经过海峡', eventTime: '1942-08-05T10:00:00Z', received: '1942-08-05T18:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '当地侦察员报告，日军补给船经“槽海”向瓜达尔卡纳尔运送物资，夜间航行，容易被盟军水面舰艇拦截。', keywords: [kw('补给'), kw('海峡'), kw('夜间')] },
      { id: 'gc7', sourceId: 'coastwatch', label: '盟军登陆成功', eventTime: '1942-08-07T08:00:00Z', received: '1942-08-07T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军在瓜达尔卡纳尔登陆，未遇强抵抗即夺取机场。日军从拉包尔开始增援，战役进入长期消耗。', keywords: [kw('登陆'), kw('机场'), kw('增援', 'threat')] }
    ],
    facilities: [
      { id: 'henderson', name: '亨德森机场', kind: 'airfield', coords: [160.05, -9.43], status: '接近完工', lastSeen: '1942-08-06', sourceId: 'coastwatch', note: '日军修建的机场，后来成为盟军关键基地。' },
      { id: 'tulagi', name: '图拉吉', kind: 'port', coords: [160.15, -9.1], status: '水上飞机基地', lastSeen: '1942-08-05', sourceId: 'photo', note: '登陆的次要目标。' },
      { id: 'rabaul', name: '拉包尔', kind: 'airfield', coords: [152.17, -4.2], status: '日军增援基地', lastSeen: '1942-08-04', sourceId: 'magic', note: '日军南太平洋的主要航空与海军基地。' },
      { id: 'slot', name: '槽海', kind: 'coast', coords: [158.0, -8.5], status: '日军补给航线', lastSeen: '1942-08-05', sourceId: 'resistance', note: '瓜达尔卡纳尔与拉包尔之间的海峡。' },
      { id: 'noumea', name: '努美阿', kind: 'port', coords: [166.46, -22.28], status: '盟军基地', lastSeen: '1942-08-05', sourceId: 'swpa', note: '南太平洋战区的后勤基地。' }
    ],
    gaps: [
      { id: 'g1', question: '日军增援速度有多快', detail: '拉包尔距离瓜达尔卡纳尔较近，日军可夜间运送部队。', request: '监听拉包尔与日军第 17 军的通信。', unit: '珍珠港破译组', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '岛上守军的实际人数', detail: '俘虏口供与观察员估计有差异。', request: '由海岸观察员进一步核实日军营地与建筑部队规模。', unit: '海岸观察员', eta: '18 小时', priority: 'high' },
      { id: 'g3', question: '盟军补给线能否维持', detail: '努美阿到瓜达尔卡纳尔距离远，日军水面舰队威胁大。', request: '计算护航兵力与补给船周转。', unit: '南太平洋战区', eta: '24 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '盟军登陆夺取机场，日军持续增援', probability: 75, impact: 'high', evidence: 75, trigger: '机场接近完工；守军有限；盟军登陆兵力充足。', note: '机场与守军情报支持这一判断。', tone: 'base' },
      { id: 's2', label: '日军增援过快，登陆失败', probability: 15, impact: 'high', evidence: 40, trigger: '日军航母与水面舰队拦截登陆编队；盟军补给中断。', note: '拉包尔增援能力是主要风险。', tone: 'risk' },
      { id: 's3', label: '机场被日军提前投入使用', probability: 10, impact: 'medium', evidence: 30, trigger: '日军在盟军登陆前完成跑道并进驻战斗机。', note: '机场进度是最紧迫的变量。', tone: 'neutral' }
    ],
    belief: [
      { date: '1942-08-01', label: '机场接近完工', prior: 55, posterior: 65, reason: '跑道已成型，登陆时间窗口正在缩小。' },
      { date: '1942-08-02', label: '守军规模有限', prior: 65, posterior: 72, reason: '照片与俘虏口供都显示守军不强。' },
      { date: '1942-08-04', label: '拉包尔增援', prior: 72, posterior: 68, reason: '日军反击能力上升，但登陆仍值得进行。' }
    ],
    decisions: [
      { id: 'd1', label: '按计划登陆瓜达尔卡纳尔', description: '夺取机场与图拉吉，尽快建立航空基地，切断日军南进路线。', gain: 5, risk: 4, support: 5, recommended: true, note: '机场一旦完工，盟军补给线将受到严重威胁。' },
      { id: 'd2', label: '推迟登陆，等待更多兵力', description: '等更多部队与补给到达后再登陆，降低风险。', gain: 3, risk: 3, support: 3, recommended: false, note: '更稳妥，但日军机场可能先完工。' },
      { id: 'd3', label: '只空袭机场，不登陆', description: '用航空兵压制机场，避免地面部队陷入长期消耗。', gain: 2, risk: 3, support: 3, recommended: false, note: '空袭无法永久瘫痪机场，日军可以修复。' }
    ],
    coverage: [
      { region: '瓜达尔卡纳尔', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '图拉吉', SIGINT: 1, HUMINT: 2, IMINT: 2, OSINT: 1 },
      { region: '拉包尔', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 1 },
      { region: '南太平洋补给线', SIGINT: 2, HUMINT: 1, IMINT: 1, OSINT: 2 }
    ],
    hindsight: {
      verdict: '机场威胁判断正确，战役长期化',
      outcome: '1942 年 8 月 7 日，盟军在瓜达尔卡纳尔登陆并夺取机场。日军从拉包尔持续增援，战役持续六个月，最终盟军获胜。',
      lesson: '一个未完工的机场，足以改变整个南太平洋的战略平衡。情报判断的不是“岛上有多少敌人”，而是“这座机场完工后会发生什么”。'
    }
  },
  {
    id: 'leyte-gulf-1944',
    eventIds: ['wa-battle_of_leyte_gulf_b'],
    title: '莱特湾：三路舰队的航迹',
    subtitle: '第七舰队情报处 · FRUMEL',
    dateLabel: '1944-10-23',
    month: '1944-10',
    cutoff: '1944-10-22T12:00:00Z',
    classification: 'ULTRA',
    office: 'Seventh Fleet Intelligence · 莱特湾',
    recipient: '麦克阿瑟 / 哈尔西 / 金凯德',
    focus: [125.0, 10.95],
    zoomHeight: 1400000,
    summary: '日军计划从三路驰援莱特湾：中央舰队穿越圣贝纳迪诺海峡，南方舰队经苏里高海峡，北方航母编队作为诱饵。盟军必须判断哪一路是真正威胁。',
    assessment: {
      headline: '日军将分三路驰援莱特湾，中央舰队是最大威胁',
      judgment: '我们判断：日军将同时派出中央、南方与北方三支舰队。中央舰队将通过圣贝纳迪诺海峡进入莱特湾，南方舰队经苏里高海峡，北方航母编队可能作为诱饵。盟军必须守住圣贝纳迪诺海峡。',
      probability: 65,
      grade: 'A2',
      confidence: '可信',
      updated: '1944-10-22 10:00',
      sourceCount: 6,
      dissent: '部分参谋认为北方航母编队才是主攻，哈尔西的第三舰队应北上迎击。'
    },
    indicators: [
      { id: 'kurita', category: '舰队动向', label: '栗田中央舰队离开文莱', place: '婆罗洲', date: '1944-10-22T00:00:00Z', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '测向与破译显示栗田舰队向菲律宾中部航行。' },
      { id: 'ozawa', category: '诱饵', label: '小泽北方航母编队南下', place: '菲律宾海', date: '1944-10-22T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '侦察照片显示航母编队，但飞机数量可能不足。' },
      { id: 'southern', category: '舰队动向', label: '南方舰队经苏里高海峡', place: '苏里高', date: '1944-10-22T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '测向显示西村舰队向苏里高海峡移动。' },
      { id: 'san-bernardino-signal', category: '关键海峡', label: '圣贝纳迪诺海峡没有水雷与重兵', place: '圣贝纳迪诺', date: '1944-10-22T00:00:00Z', sourceType: 'HUMINT', grade: 'B3', status: 'new', note: '海峡防御薄弱，适合中央舰队突破。' },
      { id: 'air', category: '空情', label: '日军航空兵力量不足', place: '菲律宾', date: '1944-10-22T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '日军战斗机与轰炸机数量有限，更多依赖岸基航空兵。' },
      { id: 'halsey', category: '盟军部署', label: '哈尔西第三舰队可能北上追击诱饵', place: '菲律宾海', date: '1944-10-22T00:00:00Z', sourceType: 'HUMINT', grade: 'B3', status: 'contradicted', note: '第三舰队指挥官倾向于北上迎击航母，可能留下海峡空虚。' }
    ],
    sources: [
      { id: 'frumel', name: 'FRUMEL 墨尔本', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-10-22T10:00:00Z', coords: [144.96, -37.81], note: '破译日军联合舰队通信。' },
      { id: 'hypo', name: '珍珠港 HYPO', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-10-21T22:00:00Z', coords: [-157.86, 21.3], note: '提供日军舰队测向与破译。' },
      { id: 'seventh', name: '第七舰队情报处', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-10-22T09:00:00Z', coords: [125.0, 10.95], note: '金凯德的战术情报与登陆支援。' },
      { id: 'coastwatch', name: '菲律宾海岸观察员', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-10-21T20:00:00Z', coords: [125.0, 10.95], note: '报告日军舰队经过与登陆场周边情况。' },
      { id: 'photo', name: '盟军照相侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-10-21T18:00:00Z', coords: [144.96, -37.81], note: '拍摄日军舰队与海峡。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1944-10-21T16:00:00Z', coords: [125.0, 10.95], note: '俘虏来自菲律宾日军部队。' }
    ],
    reports: [
      { id: 'lg1', sourceId: 'frumel', label: '栗田舰队离开文莱', eventTime: '1944-10-22T06:00:00Z', received: '1944-10-22T10:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '测向与破译显示，栗田中央舰队离开文莱，向菲律宾中部航行，可能经圣贝纳迪诺海峡进入莱特湾。', keywords: [kw('栗田'), kw('海峡'), kw('舰队'), kw('圣贝纳迪诺')] },
      { id: 'lg2', sourceId: 'photo', label: '小泽航母编队南下', eventTime: '1944-10-21T10:00:00Z', received: '1944-10-21T18:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '侦察照片显示，小泽北方航母编队南下，但甲板上的飞机数量似乎不足。该编队可能作为诱饵，吸引盟军航母北上。', keywords: [kw('航母'), kw('诱饵'), kw('侦察')] },
      { id: 'lg3', sourceId: 'hypo', label: '西村舰队经苏里高', eventTime: '1944-10-22T08:00:00Z', received: '1944-10-22T10:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '破译与测向显示，西村南方舰队经苏里高海峡向莱特湾航行。南方舰队兵力较弱，可能被第七舰队水面舰艇拦截。', keywords: [kw('苏里高'), kw('舰队'), kw('海峡')] },
      { id: 'lg4', sourceId: 'seventh', label: '圣贝纳迪诺海峡防御薄弱', eventTime: '1944-10-22T08:00:00Z', received: '1944-10-22T09:00:00Z', grade: 'B3', stance: 'contradicts', verified: false, text: '第七舰队认为圣贝纳迪诺海峡没有水雷与重兵，若第三舰队北上，中央舰队可不受阻拦进入莱特湾。', keywords: [kw('海峡'), kw('防御'), kw('第三舰队'), kw('圣贝纳迪诺')] },
      { id: 'lg5', sourceId: 'coastwatch', label: '日军航空兵力量不足', eventTime: '1944-10-21T12:00:00Z', received: '1944-10-21T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '海岸观察员报告，日军在菲律宾的航空兵数量有限，更多依赖岸基飞机与神风攻击。舰队防空压力可能小于预期。', keywords: [kw('航空兵'), kw('神风'), kw('舰队')] },
      { id: 'lg6', sourceId: 'pow', label: '俘虏称日军将三路出击', eventTime: '1944-10-21T10:00:00Z', received: '1944-10-21T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称日军计划从三路驰援莱特湾，中央舰队为主力。俘虏不知道具体时间与航线。', keywords: [kw('三路'), kw('舰队'), kw('俘虏')] },
      { id: 'lg7', sourceId: 'frumel', label: '莱特湾海战爆发', eventTime: '1944-10-23T08:00:00Z', received: '1944-10-24T06:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '日军三支舰队同时向莱特湾推进，盟军在苏里高海峡与萨马岛外海展开激战。中央舰队一度接近登陆场。', keywords: [kw('莱特湾'), kw('舰队'), kw('海峡')] }
    ],
    facilities: [
      { id: 'leyte-beach', name: '莱特湾登陆场', kind: 'coast', coords: [125.0, 10.95], status: '盟军登陆', lastSeen: '1944-10-22', sourceId: 'seventh', note: '麦克阿瑟的登陆场与补给基地。' },
      { id: 'surigao', name: '苏里高海峡', kind: 'coast', coords: [125.4, 10.1], status: '南方舰队航线', lastSeen: '1944-10-22', sourceId: 'hypo', note: '南方舰队进入莱特湾的狭窄海峡。' },
      { id: 'san-bernardino', name: '圣贝纳迪诺海峡', kind: 'coast', coords: [124.3, 12.6], status: '中央舰队航线', lastSeen: '1944-10-22', sourceId: 'seventh', note: '中央舰队进入莱特湾的关键海峡。' },
      { id: 'carrier-group', name: '第三舰队航母编队', kind: 'port', coords: [127.0, 15.0], status: '盟军航母', lastSeen: '1944-10-22', sourceId: 'seventh', note: '哈尔西的快速航母编队。' },
      { id: 'brunei', name: '文莱', kind: 'port', coords: [114.94, 4.9], status: '栗田舰队出发地', lastSeen: '1944-10-22', sourceId: 'frumel', note: '中央舰队的集结与出发港。' }
    ],
    gaps: [
      { id: 'g1', question: '小泽航母编队是否只是诱饵', detail: '航母飞机数量不足，可能是为了引诱第三舰队北上。', request: '核对小泽编队的飞机数量与甲板活动。', unit: '照相侦察', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '圣贝纳迪诺海峡由谁防守', detail: '第三舰队北上后，海峡可能没有足够水面舰艇。', request: '核实第七舰队与第三舰队的任务分界。', unit: '第七舰队', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '日军三路舰队的到达时间', detail: '三支舰队速度不同，可能分批进入莱特湾。', request: '根据测向与航速推算各舰队到达时间。', unit: 'FRUMEL / HYPO', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '三路日军同时进攻，中央舰队突入莱特湾', probability: 65, impact: 'high', evidence: 75, trigger: '栗田经圣贝纳迪诺；西村经苏里高；小泽北上诱敌。', note: '破译与测向支持这一判断。', tone: 'base' },
      { id: 's2', label: '北方航母编队为主攻', probability: 20, impact: 'high', evidence: 40, trigger: '小泽编队向莱特湾接近；中央舰队只是牵制。', note: '部分参谋认为航母才是真正威胁。', tone: 'risk' },
      { id: 's3', label: '日军中途撤退', probability: 15, impact: 'medium', evidence: 30, trigger: '日军发现盟军兵力优势，放弃突入。', note: '日军决心很强，撤退可能性较低。', tone: 'opportunity' }
    ],
    belief: [
      { date: '1944-10-22', label: '栗田舰队出发', prior: 50, posterior: 60, reason: '中央舰队航向指向圣贝纳迪诺海峡。' },
      { date: '1944-10-21', label: '小泽航母飞机不足', prior: 60, posterior: 55, reason: '航母可能是诱饵，真正威胁仍是中央舰队。' },
      { date: '1944-10-22', label: '圣贝纳迪诺防御薄弱', prior: 55, posterior: 62, reason: '海峡没有重兵，中央舰队可能突入。' }
    ],
    decisions: [
      { id: 'd1', label: '守住圣贝纳迪诺海峡，不全部北上', description: '保留足够水面舰艇与护航航母守卫海峡，避免中央舰队突入莱特湾。', gain: 5, risk: 4, support: 5, recommended: true, note: '中央舰队是最大威胁，放弃海峡会让登陆场暴露。' },
      { id: 'd2', label: '第三舰队全部北上迎击小泽', description: '集中航母打击北方诱饵，争取击沉日军航母。', gain: 3, risk: 5, support: 3, recommended: false, note: '可能击沉诱饵，但会让圣贝纳迪诺海峡空虚。' },
      { id: 'd3', label: '第七舰队撤回莱特湾防御', description: '放弃苏里高海峡拦截，集中兵力保护登陆场。', gain: 3, risk: 3, support: 3, recommended: false, note: '能保护登陆场，但会让南方舰队进入莱特湾。' }
    ],
    coverage: [
      { region: '莱特湾', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 2 },
      { region: '圣贝纳迪诺海峡', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 1 },
      { region: '苏里高海峡', SIGINT: 3, HUMINT: 1, IMINT: 1, OSINT: 1 },
      { region: '菲律宾海', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 2 }
    ],
    hindsight: {
      verdict: '三路判断正确，海峡防守出现空档',
      outcome: '1944 年 10 月，莱特湾海战爆发。日军三支舰队同时进攻，中央舰队一度突入萨马岛外海，但最终被盟军击退。',
      lesson: '当敌人分三路而来，最危险的不是最强的一路，而是你为了追击诱饵而留下的空档。情报能告诉你三路都存在，却无法替指挥官守住每一条海峡。'
    }
  },
  {
    id: 'iwo-jima-1945',
    eventIds: ['wa-iwo_jima_b', 'cdb-518'],
    title: '硫磺岛：地下工事与滩头判断',
    subtitle: '太平洋舰队情报处 · 战略情报局',
    dateLabel: '1945-02-19',
    month: '1945-02',
    cutoff: '1945-02-18T12:00:00Z',
    classification: 'SECRET',
    office: 'Pacific Fleet Intelligence · 珍珠港',
    recipient: '尼米兹 / 第五两栖军',
    focus: [141.32, 24.78],
    zoomHeight: 600000,
    summary: '硫磺岛是进攻日本本土的前进机场。日军改变战术，放弃滩头决战，把全岛变成地下要塞。情报必须判断守军兵力、坑道深度与登陆后的推进速度。',
    assessment: {
      headline: '日军将放弃滩头，依托地下工事持久抵抗',
      judgment: '我们判断：日军不会在滩头决战，而是利用坑道、洞穴与地下指挥所消耗登陆部队。岛上守军兵力可能超过最初估计，登陆后推进将非常缓慢。',
      probability: 60,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1945-02-18 10:00',
      sourceCount: 6,
      dissent: '部分参谋认为持续炮击可以摧毁日军工事，登陆后可在数日内占领全岛。'
    },
    indicators: [
      { id: 'tunnels', category: '防御工事', label: '日军在岛上修建大量坑道', place: '硫磺岛', date: '1945-02-10T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示坑道入口与地下工事，滩头防御反而较少。' },
      { id: 'garrison', category: '敌军兵力', label: '守军兵力超过最初估计', place: '硫磺岛', date: '1945-02-12T00:00:00Z', sourceType: 'POW', grade: 'B2', status: 'corroborated', note: '俘虏称守军约两万人，装备大量火炮与迫击炮。' },
      { id: 'airfields', category: '设施', label: '岛上两座机场仍在运作', place: '硫磺岛', date: '1945-02-14T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '机场跑道可用于战斗机与轰炸机转场。' },
      { id: 'naval', category: '火力准备', label: '舰炮火力难以摧毁地下工事', place: '硫磺岛', date: '1945-02-16T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'contradicted', note: '舰炮与航空炸弹对坑道效果有限。' },
      { id: 'kamikaze', category: '空中威胁', label: '日军可能使用神风攻击登陆舰队', place: '硫磺岛', date: '1945-02-17T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'new', note: '日军航空兵在附近集结，可能对登陆舰队发动自杀攻击。' },
      { id: 'weather', category: '气象', label: '登陆日海况适合', place: '硫磺岛', date: '1945-02-18T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '风浪较小，适合登陆艇。' }
    ],
    sources: [
      { id: 'pacific', name: '太平洋舰队情报处', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1945-02-18T10:00:00Z', coords: [-157.86, 21.3], note: '尼米兹的战役情报与两栖作战协调。' },
      { id: 'photo', name: '盟军照相侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1945-02-16T18:00:00Z', coords: [144.96, -37.81], note: '拍摄硫磺岛机场、坑道与滩头。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'B', credibility: 2, status: 'active', lastContact: '1945-02-15T16:00:00Z', coords: [141.32, 24.78], note: '俘虏来自硫磺岛守军。' },
      { id: 'radio', name: '无线电监听', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1945-02-17T22:00:00Z', coords: [141.32, 24.78], note: '监听日军守军与本土通信。' },
      { id: 'osint', name: '太平洋公开渠道', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1945-02-17T12:00:00Z', coords: [-157.86, 21.3], note: '报纸与广播反映日军防御准备。' },
      { id: 'submarine', name: '潜艇侦察', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1945-02-14T18:00:00Z', coords: [141.32, 24.78], note: '潜艇接近岛屿拍摄海岸防御。' }
    ],
    reports: [
      { id: 'iw1', sourceId: 'photo', label: '坑道与地下工事密集', eventTime: '1945-02-10T08:00:00Z', received: '1945-02-10T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '照片显示，硫磺岛滩头防御较少，岛内坑道入口与地下工事密集。日军显然准备放弃滩头，依托纵深抵抗。', keywords: [kw('坑道'), kw('防御'), kw('滩头')] },
      { id: 'iw2', sourceId: 'pow', label: '守军约两万人', eventTime: '1945-02-12T10:00:00Z', received: '1945-02-12T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '俘虏称岛上守军约两万人，装备大量火炮、迫击炮与机枪。坑道内储存了粮食与弹药，可长期坚守。', keywords: [kw('守军'), kw('坑道'), kw('火炮')] },
      { id: 'iw3', sourceId: 'photo', label: '两座机场仍在运作', eventTime: '1945-02-14T10:00:00Z', received: '1945-02-14T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察照片显示，岛上两座机场跑道仍可使用，日军战斗机与轰炸机可转场。夺取机场是登陆的主要目标。', keywords: [kw('机场'), kw('跑道'), kw('侦察')] },
      { id: 'iw4', sourceId: 'pacific', label: '舰炮难以摧毁坑道', eventTime: '1945-02-16T08:00:00Z', received: '1945-02-16T12:00:00Z', grade: 'B2', stance: 'contradicts', verified: true, text: '连续舰炮与航空轰炸对坑道入口效果有限，日军可以在炮击后重新占领阵地。登陆部队需要近距离清除工事。', keywords: [kw('舰炮'), kw('坑道'), kw('轰炸')] },
      { id: 'iw5', sourceId: 'radio', label: '日军可能发动神风攻击', eventTime: '1945-02-17T10:00:00Z', received: '1945-02-17T22:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '无线电监听显示，日军航空兵在附近集结，可能对登陆舰队发动神风攻击。登陆编队需要加强防空。', keywords: [kw('神风', 'threat'), kw('航空兵'), kw('舰队')] },
      { id: 'iw6', sourceId: 'osint', label: '登陆日海况适合', eventTime: '1945-02-18T06:00:00Z', received: '1945-02-18T09:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '气象预报显示，登陆日风浪较小，适合登陆艇。能见度良好，舰炮与航空支援可以按计划进行。', keywords: [kw('气象'), kw('登陆'), kw('舰炮')] },
      { id: 'iw7', sourceId: 'radio', label: '硫磺岛登陆开始', eventTime: '1945-02-19T09:00:00Z', received: '1945-02-19T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军在硫磺岛登陆，日军没有在滩头决战，而是从坑道与地下工事中持续射击。战斗持续一个多月。', keywords: [kw('登陆'), kw('坑道'), kw('战斗')] }
    ],
    facilities: [
      { id: 'motoyama', name: '元山机场', kind: 'airfield', coords: [141.32, 24.78], status: '日军使用', lastSeen: '1945-02-18', sourceId: 'photo', note: '硫磺岛中部的机场，登陆后争夺激烈。' },
      { id: 'suribachi', name: '折钵山', kind: 'coast', coords: [141.31, 24.75], status: '地下工事', lastSeen: '1945-02-18', sourceId: 'pow', note: '岛南端的火山，日军观察与防御要点。' },
      { id: 'beach', name: '硫磺岛滩头', kind: 'coast', coords: [141.33, 24.79], status: '火山灰滩头', lastSeen: '1945-02-18', sourceId: 'photo', note: '登陆滩头，火山灰使车辆难以通行。' },
      { id: 'tokyo', name: '东京', kind: 'city', coords: [139.69, 35.68], status: '日军本土', lastSeen: '1945-02-17', sourceId: 'radio', note: '硫磺岛是进攻日本本土的前进基地。' },
      { id: 'chichi', name: '父岛', kind: 'port', coords: [142.2, 27.1], status: '日军基地', lastSeen: '1945-02-15', sourceId: 'submarine', note: '硫磺岛以北的日军岛屿基地。' }
    ],
    gaps: [
      { id: 'g1', question: '坑道的深度与出口', detail: '照片只能看到入口，无法判断地下工事规模。', request: '根据俘虏口供与照片绘制坑道网络草图。', unit: '太平洋舰队情报处', eta: '24 小时', priority: 'high' },
      { id: 'g2', question: '守军的实际兵力', detail: '俘虏称约两万人，但可能包含建筑部队。', request: '核对日军守备队与海军部队的番号。', unit: '无线电监听', eta: '12 小时', priority: 'high' },
      { id: 'g3', question: '神风攻击的规模', detail: '日军航空兵集结，但具体架次不明。', request: '扩大无线电监听与雷达预警范围。', unit: '太平洋舰队', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '日军放弃滩头，依托坑道持久抵抗', probability: 60, impact: 'high', evidence: 75, trigger: '滩头防御少；坑道与地下工事密集；守军兵力充足。', note: '照片与俘虏口供共同支持这一判断。', tone: 'base' },
      { id: 's2', label: '日军在滩头决战，被舰炮击退', probability: 20, impact: 'medium', evidence: 35, trigger: '日军在滩头集中兵力；舰炮火力压制有效。', note: '日军战术已改变，滩头决战可能性较低。', tone: 'opportunity' },
      { id: 's3', label: '登陆被神风与岸炮阻止', probability: 20, impact: 'high', evidence: 40, trigger: '神风攻击重创登陆舰队；岸炮覆盖滩头。', note: '神风威胁与岸炮使这一风险存在。', tone: 'risk' }
    ],
    belief: [
      { date: '1945-02-10', label: '坑道照片', prior: 45, posterior: 55, reason: '日军把防御转入地下，登陆后推进会很慢。' },
      { date: '1945-02-12', label: '守军约两万人', prior: 55, posterior: 62, reason: '兵力超过最初估计，战斗将非常残酷。' },
      { date: '1945-02-16', label: '舰炮效果有限', prior: 62, posterior: 68, reason: '火力准备无法摧毁坑道，步兵需要近距离作战。' }
    ],
    decisions: [
      { id: 'd1', label: '按计划登陆并准备长期作战', description: '登陆夺取机场，但准备用步兵、火焰喷射器与炸药逐个清除坑道。', gain: 5, risk: 4, support: 5, recommended: true, note: '机场的战略价值很高，但必须准备承受重大伤亡。' },
      { id: 'd2', label: '延长炮击后再登陆', description: '用更长时间的舰炮与航空轰炸削弱日军工事。', gain: 3, risk: 3, support: 3, recommended: false, note: '坑道难以被炮火摧毁，延长时间可能收效有限。' },
      { id: 'd3', label: '绕过硫磺岛，直接进攻冲绳', description: '放弃硫磺岛，保留兵力用于冲绳战役。', gain: 3, risk: 3, support: 2, recommended: false, note: '硫磺岛机场对轰炸日本本土很重要，绕过会削弱空中护航。' }
    ],
    coverage: [
      { region: '硫磺岛', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '日军坑道', SIGINT: 1, HUMINT: 3, IMINT: 2, OSINT: 1 },
      { region: '日本本土', SIGINT: 3, HUMINT: 1, IMINT: 1, OSINT: 2 },
      { region: '登陆舰队', SIGINT: 2, HUMINT: 2, IMINT: 1, OSINT: 2 }
    ],
    hindsight: {
      verdict: '地下防御判断正确，代价被低估',
      outcome: '1945 年 2 月 19 日，盟军在硫磺岛登陆。日军依托坑道持久抵抗，战斗持续 36 天，美军伤亡惨重。',
      lesson: '当敌人不再防守滩头，登陆成功就不再等于战役结束。情报必须把“敌人躲到哪里”与“敌人还有多少人”一起说清楚。'
    }
  },
  {
    id: 'okinawa-1945',
    eventIds: ['wa-battle_of_okinawa_b'],
    title: '冲绳：神风与南部要塞',
    subtitle: '第十集团军情报处 · 太平洋舰队',
    dateLabel: '1945-04-01',
    month: '1945-04',
    cutoff: '1945-03-31T12:00:00Z',
    classification: 'SECRET',
    office: 'Tenth Army G-2 · 冲绳',
    recipient: '尼米兹 / 巴克纳',
    focus: [127.8, 26.3],
    zoomHeight: 700000,
    summary: '冲绳是进攻日本本土的最后一块跳板。日军放弃海滩决战，把主力藏在南部地下工事；同时准备用神风攻击摧毁盟军舰队。情报必须判断登陆后的推进速度与海上威胁。',
    assessment: {
      headline: '日军将放弃海滩，退守南部，并以神风攻击登陆舰队',
      judgment: '我们判断：日军不会在滩头决战，主力将退守冲绳南部的地下工事。登陆初期可能异常顺利，但南部战斗会非常惨烈。日军将大规模使用神风攻击，登陆舰队损失可能很高。',
      probability: 65,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1945-03-31 10:00',
      sourceCount: 6,
      dissent: '部分参谋认为日军会在滩头抵抗，登陆首日就会有激烈战斗。'
    },
    indicators: [
      { id: 'south-fort', category: '防御工事', label: '冲绳南部地下工事密集', place: '冲绳', date: '1945-03-25T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片显示首里与南部山地的坑道与炮台。' },
      { id: 'beach', category: '滩头防御', label: '滩头防御相对薄弱', place: '冲绳', date: '1945-03-28T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '日军没有在滩头集中重兵。' },
      { id: 'kamikaze', category: '空中威胁', label: '日军准备大规模神风攻击', place: '九州', date: '1945-03-30T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '日军航空兵在九州集结，神风攻击规模可能很大。' },
      { id: 'yamato', category: '海上威胁', label: '战列舰大和号可能出击', place: '日本本土', date: '1945-03-30T00:00:00Z', sourceType: 'SIGINT', grade: 'B3', status: 'new', note: '日军可能派大和号执行自杀式海上攻击。' },
      { id: 'civilians', category: '平民', label: '冲绳平民密集，战斗将波及居民', place: '冲绳', date: '1945-03-29T00:00:00Z', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '岛屿人口密集，地下工事与居民区交错。' },
      { id: 'airfields', category: '设施', label: '冲绳机场是登陆主要目标', place: '冲绳', date: '1945-03-25T00:00:00Z', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '嘉手纳与那霸机场对进攻日本本土至关重要。' }
    ],
    sources: [
      { id: 'tenth', name: '第十集团军情报处', type: 'HUMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1945-03-31T10:00:00Z', coords: [127.8, 26.3], note: '巴克纳的战役情报与登陆协调。' },
      { id: 'ultra', name: '布莱切利园', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1945-03-30T22:00:00Z', coords: [-0.75, 51.99], note: '破译日军本土与冲绳通信。' },
      { id: 'photo', name: '盟军照相侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1945-03-28T18:00:00Z', coords: [144.96, -37.81], note: '拍摄冲绳机场、坑道与滩头。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'B', credibility: 2, status: 'active', lastContact: '1945-03-27T16:00:00Z', coords: [127.8, 26.3], note: '俘虏来自冲绳守军。' },
      { id: 'resistance', name: '冲绳抵抗网络', type: 'RESISTANCE', reliability: 'C', credibility: 3, status: 'active', lastContact: '1945-03-29T20:00:00Z', coords: [127.8, 26.3], note: '当地居民报告日军工事与部队调动。' },
      { id: 'naval', name: '太平洋舰队情报', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1945-03-30T18:00:00Z', coords: [127.8, 26.3], note: '监听日军航空兵与舰队通信。' }
    ],
    reports: [
      { id: 'ok1', sourceId: 'photo', label: '南部地下工事密集', eventTime: '1945-03-25T08:00:00Z', received: '1945-03-25T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '侦察照片显示，冲绳南部山地有大量坑道、炮台与地下指挥所。日军主力可能不在滩头，而在南部纵深。', keywords: [kw('坑道'), kw('南部'), kw('防御')] },
      { id: 'ok2', sourceId: 'photo', label: '滩头防御相对薄弱', eventTime: '1945-03-28T10:00:00Z', received: '1945-03-28T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '照片显示，冲绳中部滩头防御较少，日军没有在海岸集中重兵。登陆初期可能不会遇到强烈抵抗。', keywords: [kw('滩头'), kw('防御'), kw('登陆')] },
      { id: 'ok3', sourceId: 'ultra', label: '日军准备大规模神风攻击', eventTime: '1945-03-30T10:00:00Z', received: '1945-03-30T22:00:00Z', grade: 'A2', stance: 'contradicts', verified: true, text: '破译通信显示，日军在九州集结大量航空兵，准备对冲绳登陆舰队发动大规模神风攻击。海上威胁可能高于预期。', keywords: [kw('神风', 'threat'), kw('航空兵'), kw('舰队')] },
      { id: 'ok4', sourceId: 'naval', label: '大和号可能出击', eventTime: '1945-03-30T12:00:00Z', received: '1945-03-30T18:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '无线电监听显示，日军可能派大和号战列舰执行自杀式海上攻击。具体出击时间不明。', keywords: [kw('大和'), kw('战列舰'), kw('海上')] },
      { id: 'ok5', sourceId: 'pow', label: '俘虏称日军将退守南部', eventTime: '1945-03-27T10:00:00Z', received: '1945-03-27T16:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '俘虏称日军不会在滩头决战，主力将退守南部地下工事，利用坑道消耗盟军。', keywords: [kw('南部'), kw('坑道'), kw('俘虏')] },
      { id: 'ok6', sourceId: 'resistance', label: '平民被卷入战斗', eventTime: '1945-03-29T12:00:00Z', received: '1945-03-29T20:00:00Z', grade: 'C3', stance: 'neutral', verified: false, text: '当地居民报告，日军在村庄与居民区附近修建工事，平民难以撤离。战斗可能造成大量平民伤亡。', keywords: [kw('平民'), kw('工事'), kw('伤亡')] },
      { id: 'ok7', sourceId: 'tenth', label: '冲绳登陆开始', eventTime: '1945-04-01T08:00:00Z', received: '1945-04-01T18:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '盟军在冲绳登陆，初期未遇强抵抗。日军主力退守南部，神风攻击随即开始。', keywords: [kw('登陆'), kw('神风', 'threat'), kw('南部')] }
    ],
    facilities: [
      { id: 'kadena', name: '嘉手纳机场', kind: 'airfield', coords: [127.77, 26.36], status: '登陆目标', lastSeen: '1945-03-31', sourceId: 'photo', note: '冲绳中部的重要机场。' },
      { id: 'naha', name: '那霸', kind: 'port', coords: [127.68, 26.21], status: '南部港口', lastSeen: '1945-03-30', sourceId: 'photo', note: '冲绳南部的港口与城市。' },
      { id: 'shuri', name: '首里', kind: 'hq', coords: [127.72, 26.22], status: '日军地下指挥部', lastSeen: '1945-03-29', sourceId: 'pow', note: '日军第 32 军的核心防御区。' },
      { id: 'kerama', name: '庆良间列岛', kind: 'port', coords: [127.3, 26.2], status: '盟军锚地', lastSeen: '1945-03-28', sourceId: 'tenth', note: '登陆舰队的补给与锚地。' },
      { id: 'kyushu', name: '九州航空基地', kind: 'airfield', coords: [130.4, 31.5], status: '神风集结', lastSeen: '1945-03-30', sourceId: 'ultra', note: '日军神风攻击的主要出发基地。' }
    ],
    gaps: [
      { id: 'g1', question: '神风攻击的规模与时间', detail: '九州航空兵集结，但具体架次与波次不明。', request: '持续监听日军航空兵通信与雷达预警。', unit: '太平洋舰队', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '南部坑道的深度与出口', detail: '照片只能看到入口，地下工事规模不明。', request: '根据俘虏口供与照片绘制首里防御图。', unit: '第十集团军', eta: '24 小时', priority: 'high' },
      { id: 'g3', question: '平民能否提前撤离', detail: '日军在居民区附近修建工事，平民伤亡风险高。', request: '评估撤离路线与日军阻拦。', unit: '冲绳抵抗网络', eta: '18 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '登陆顺利，南部陷入长期苦战', probability: 65, impact: 'high', evidence: 75, trigger: '滩头防御薄弱；日军主力退守南部；坑道密集。', note: '照片与俘虏口供支持这一判断。', tone: 'base' },
      { id: 's2', label: '神风重创登陆舰队，补给中断', probability: 20, impact: 'high', evidence: 55, trigger: '日军大规模神风攻击；航母与运输船损失惨重。', note: '破译通信显示神风规模很大。', tone: 'risk' },
      { id: 's3', label: '日军在滩头决战，登陆首日受挫', probability: 15, impact: 'medium', evidence: 30, trigger: '日军改变战术，在滩头集中兵力。', note: '日军更可能退守南部，但不能完全排除。', tone: 'neutral' }
    ],
    belief: [
      { date: '1945-03-25', label: '南部坑道', prior: 50, posterior: 58, reason: '日军把主力藏在南部，登陆后推进会很慢。' },
      { date: '1945-03-28', label: '滩头防御薄弱', prior: 58, posterior: 64, reason: '登陆初期可能顺利，但南部战斗会更残酷。' },
      { date: '1945-03-30', label: '神风规模', prior: 64, posterior: 60, reason: '海上威胁上升，登陆舰队需要加强防空。' }
    ],
    decisions: [
      { id: 'd1', label: '按计划登陆冲绳', description: '夺取中部机场，随后向南推进，清除日军地下工事。', gain: 5, risk: 4, support: 5, recommended: true, note: '冲绳是进攻日本本土的关键跳板，必须夺取。' },
      { id: 'd2', label: '先压制九州航空兵再登陆', description: '用航母与轰炸机摧毁日军神风基地，降低海上威胁。', gain: 4, risk: 3, support: 3, recommended: false, note: '能减少神风威胁，但会推迟登陆时间。' },
      { id: 'd3', label: '绕过冲绳，直接封锁日本', description: '放弃登陆，用海空封锁迫使日本投降。', gain: 2, risk: 3, support: 2, recommended: false, note: '封锁需要时间，无法提供进攻日本本土的机场。' }
    ],
    coverage: [
      { region: '冲绳', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 2 },
      { region: '南部地下工事', SIGINT: 1, HUMINT: 3, IMINT: 2, OSINT: 1 },
      { region: '九州航空基地', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 1 },
      { region: '登陆舰队', SIGINT: 3, HUMINT: 1, IMINT: 1, OSINT: 2 }
    ],
    hindsight: {
      verdict: '南部苦战与神风威胁均判断正确',
      outcome: '1945 年 4 月 1 日，盟军在冲绳登陆。日军退守南部地下工事，神风攻击重创登陆舰队。战役持续近三个月，是太平洋战争中最惨烈的战役之一。',
      lesson: '登陆成功只是开始。当敌人把防御转入地下，情报必须从“滩头有多少人”转向“地下还有多少人、能撑多久”。'
    }
  }
];
