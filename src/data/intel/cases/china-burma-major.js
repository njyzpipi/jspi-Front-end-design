import { kw } from './shared.js';

// 中国与缅甸两案：武汉会战与英帕尔—科希马。
// 前者是抗战初期最大规模的内陆会战，后者是东南亚战场的补给线决战。
export const chinaBurmaCases = [
  {
    id: 'wuhan-1938',
    eventIds: ['wa-battle_of_wuhan_b', 'china-012'],
    title: '武汉：长江两岸的钳形',
    subtitle: '军统 · 苏联驻华武官处',
    dateLabel: '1938-10-25',
    month: '1938-10',
    cutoff: '1938-10-24T12:00:00Z',
    classification: '极机密',
    office: '军事委员会调查统计局 · 汉口',
    recipient: '军事委员会 / 第九战区',
    focus: [114.3, 30.6],
    zoomHeight: 900000,
    summary: '日军沿长江两岸向武汉推进，同时计划在广东登陆，切断粤汉铁路。武汉的防御取决于外围要塞、铁路补给与守军能否在合围前有序撤退。',
    assessment: {
      headline: '日军将以长江两岸钳形合围武汉，并在华南登陆切断铁路',
      judgment: '我们判断：日军主力将沿长江两岸西进，突破田家镇等外围要塞后从东、北两面合围武汉。同时，日军将在广东大亚湾登陆，切断粤汉铁路，使武汉失去南面补给。守军应在外围迟滞日军，并提前规划撤退。',
      probability: 70,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1938-10-24 10:00',
      sourceCount: 6,
      dissent: '部分参谋认为日军会先攻南昌或长沙，华南登陆只是牵制；也有人认为武汉可以长期坚守。'
    },
    indicators: [
      { id: 'jiujiang-signal', category: '敌军集结', label: '日军在九江集结重兵', place: '九江', date: '1938-10-05T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '照片与前线报告显示，日军在九江集中部队与船只。' },
      { id: 'yangtze', category: '江防', label: '日舰沿长江上驶', place: '长江', date: '1938-10-08T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '日军舰艇与运输船沿长江向武汉方向移动。' },
      { id: 'bias-bay', category: '华南登陆', label: '日军在大亚湾登陆', place: '广东', date: '1938-10-12T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '日军在广东大亚湾登陆，向广州推进。' },
      { id: 'railway', category: '补给线', label: '粤汉铁路受到威胁', place: '粤汉铁路', date: '1938-10-13T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '华南登陆使粤汉铁路的南段暴露，武汉补给可能中断。' },
      { id: 'fortress', category: '要塞', label: '田家镇要塞被日军突破', place: '田家镇', date: '1938-10-18T00:00:00Z', sourceType: 'IMINT', grade: 'B2', status: 'corroborated', note: '长江南岸要塞失守，武汉东面门户打开。' },
      { id: 'contrary', category: '相反证据', label: '部分情报认为主攻长沙', place: '长沙', date: '1938-10-20T00:00:00Z', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '有报告称日军将南下长沙，武汉只是牵制。' }
    ],
    sources: [
      { id: 'juntong', name: '军统汉口站', type: 'SIGINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1938-10-24T10:00:00Z', coords: [114.3, 30.6], note: '负责华中日军通信监听与前线情报。' },
      { id: 'cpc', name: '中共长江局', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1938-10-23T20:00:00Z', coords: [114.3, 30.6], note: '提供敌后与前线群众报告。' },
      { id: 'soviet', name: '苏联驻华武官处', type: 'OSINT', reliability: 'B', credibility: 3, status: 'delayed', lastContact: '1938-10-22T18:00:00Z', coords: [106.55, 29.56], note: '从重庆整理华中战局与日军动向。' },
      { id: 'british', name: '英国驻汉口领事馆', type: 'OSINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1938-10-23T12:00:00Z', coords: [114.3, 30.6], note: '外国侨民与商船报告，需与军方情报核实。' },
      { id: 'front', name: '第九战区前线侦察', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'active', lastContact: '1938-10-24T08:00:00Z', coords: [114.3, 30.6], note: '来自长江两岸阵地的直接观察。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1938-10-20T16:00:00Z', coords: [114.3, 30.6], note: '俘虏来自日军先头部队。' }
    ],
    reports: [
      { id: 'wh1', sourceId: 'juntong', label: '日军在九江集结', eventTime: '1938-10-05T08:00:00Z', received: '1938-10-05T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '日军在九江集中部队、船只与登陆器材，可能沿长江两岸向武汉推进。集结规模超过此前估计。', keywords: [kw('日军'), kw('九江'), kw('集结')] },
      { id: 'wh2', sourceId: 'front', label: '日舰沿长江上驶', eventTime: '1938-10-08T06:00:00Z', received: '1938-10-08T18:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '前线观察报告，日军舰艇与运输船沿长江上驶，江防阵地受到炮击。日军正利用水路运送重装备。', keywords: [kw('长江'), kw('日军'), kw('舰艇')] },
      { id: 'wh3', sourceId: 'juntong', label: '日军在大亚湾登陆', eventTime: '1938-10-12T10:00:00Z', received: '1938-10-12T22:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '日军在广东大亚湾登陆，向广州推进。此举可能切断粤汉铁路，使武汉失去南面补给。', keywords: [kw('登陆'), kw('广东'), kw('铁路')] },
      { id: 'wh4', sourceId: 'british', label: '粤汉铁路受威胁', eventTime: '1938-10-13T10:00:00Z', received: '1938-10-13T18:00:00Z', grade: 'C3', stance: 'neutral', verified: false, text: '英国领事馆报告，华南战事使粤汉铁路南段运输中断，武汉的粮食与弹药补给出现困难。', keywords: [kw('铁路'), kw('补给'), kw('武汉')] },
      { id: 'wh5', sourceId: 'cpc', label: '田家镇要塞失守', eventTime: '1938-10-18T10:00:00Z', received: '1938-10-18T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '长江南岸的田家镇要塞被日军突破，武汉东面门户打开。守军退往富池口与阳新方向。', keywords: [kw('要塞'), kw('长江'), kw('日军')] },
      { id: 'wh6', sourceId: 'soviet', label: '部分情报称主攻长沙', eventTime: '1938-10-20T10:00:00Z', received: '1938-10-20T18:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '苏联武官处转来一份报告，称日军主力可能南下长沙，武汉方向的进攻只是牵制。该报告来源不明。', keywords: [kw('主攻'), kw('长沙'), kw('日军')] },
      { id: 'wh7', sourceId: 'pow', label: '俘虏称将合围武汉', eventTime: '1938-10-20T12:00:00Z', received: '1938-10-20T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称日军计划从东、北两面合围武汉，切断守军退路。俘虏不知道华南登陆的具体情况。', keywords: [kw('合围'), kw('武汉'), kw('俘虏')] },
      { id: 'wh8', sourceId: 'juntong', label: '武汉撤退', eventTime: '1938-10-26T08:00:00Z', received: '1938-10-26T20:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '日军进入武汉，中国军队已提前撤退。武汉会战结束，日军未能歼灭中国军队主力。', keywords: [kw('武汉'), kw('撤退'), kw('日军')] }
    ],
    facilities: [
      { id: 'hanyang', name: '汉阳兵工厂', kind: 'factory', coords: [114.27, 30.55], status: '内迁中', lastSeen: '1938-10-20', sourceId: 'juntong', note: '中国重要的兵工企业，设备正在向后方迁移。' },
      { id: 'wangjiadun', name: '王家墩机场', kind: 'airfield', coords: [114.25, 30.6], status: '军用机场', lastSeen: '1938-10-22', sourceId: 'front', note: '武汉的主要军用机场。' },
      { id: 'jiujiang', name: '九江港', kind: 'port', coords: [116.0, 29.7], status: '日军集结', lastSeen: '1938-10-05', sourceId: 'juntong', note: '长江中游的港口，日军进攻的出发地。' },
      { id: 'tianjiazhen', name: '田家镇要塞', kind: 'fortress', coords: [115.45, 29.85], status: '已被突破', lastSeen: '1938-10-18', sourceId: 'front', note: '长江南岸的要塞，武汉东面的门户。' },
      { id: 'yuehan', name: '粤汉铁路', kind: 'railway', coords: [114.3, 30.6], status: '南段受威胁', lastSeen: '1938-10-13', sourceId: 'british', note: '武汉与广州之间的主要铁路补给线。' }
    ],
    gaps: [
      { id: 'g1', question: '日军合围的具体路线', detail: '长江两岸与北面都有日军推进，主攻方向仍需确认。', request: '让前线侦察核实日军各师团的推进方向。', unit: '第九战区', eta: '12 小时', priority: 'high' },
      { id: 'g2', question: '粤汉铁路还能维持多久', detail: '华南登陆使铁路南段中断，武汉补给可能迅速恶化。', request: '统计铁路运输能力与粮食、弹药库存。', unit: '军统汉口站', eta: '18 小时', priority: 'high' },
      { id: 'g3', question: '守军能否有序撤退', detail: '日军合围速度可能快于守军撤退。', request: '核实撤退路线与日军穿插部队位置。', unit: '军事委员会', eta: '24 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '日军沿长江两岸合围武汉', probability: 60, impact: 'high', evidence: 75, trigger: '九江集结；日舰上驶；田家镇失守；华南登陆切断铁路。', note: '多源情报支持这一判断。', tone: 'base' },
      { id: 's2', label: '日军南下长沙，武汉只是牵制', probability: 25, impact: 'high', evidence: 35, trigger: '日军主力转向湘北；武汉方向兵力不足。', note: '相反报告来源不明，但不能完全排除。', tone: 'risk' },
      { id: 's3', label: '守军在外围迟滞后主动撤退', probability: 15, impact: 'medium', evidence: 45, trigger: '守军避免被合围；日军未能歼灭主力。', note: '中国军队可能选择保存实力。', tone: 'opportunity' }
    ],
    belief: [
      { date: '1938-10-05', label: '九江集结', prior: 50, posterior: 60, reason: '日军在九江集中兵力与船只，沿长江进攻的意图明显。' },
      { date: '1938-10-12', label: '大亚湾登陆', prior: 60, posterior: 68, reason: '华南登陆将切断粤汉铁路，武汉补给更加困难。' },
      { date: '1938-10-18', label: '田家镇失守', prior: 68, posterior: 72, reason: '武汉东面门户打开，合围风险上升。' }
    ],
    decisions: [
      { id: 'd1', label: '在外围迟滞日军，提前准备撤退', description: '利用长江两岸阵地消耗日军，同时把主力与兵工设备撤往后方，避免被合围。', gain: 5, risk: 3, support: 5, recommended: true, note: '武汉难以长期坚守，保存主力比死守城市更重要。' },
      { id: 'd2', label: '集中兵力死守武汉', description: '把主力集中在武汉市区，与日军决战。', gain: 2, risk: 5, support: 3, recommended: false, note: '日军拥有火力与航空优势，死守可能导致主力被围歼。' },
      { id: 'd3', label: '反击九江，切断日军补给', description: '趁日军推进过快，反击九江与其长江补给线。', gain: 3, risk: 4, support: 2, recommended: false, note: '守军兵力不足，反击难以奏效。' }
    ],
    coverage: [
      { region: '武汉', SIGINT: 2, HUMINT: 3, IMINT: 2, OSINT: 2 },
      { region: '长江中游', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 1 },
      { region: '广东', SIGINT: 1, HUMINT: 2, IMINT: 2, OSINT: 2 },
      { region: '粤汉铁路', SIGINT: 1, HUMINT: 2, IMINT: 1, OSINT: 3 }
    ],
    hindsight: {
      verdict: '合围判断正确，主力得以保存',
      outcome: '1938 年 10 月 25 日，日军进入武汉。中国军队提前撤退，日军未能歼灭中国军队主力。武汉会战使抗日战争进入相持阶段。',
      lesson: '当敌人从两翼合围，最重要的情报不是“能否守住”，而是“什么时候必须走”。提前判断撤退时机，和判断进攻方向同样重要。'
    }
  },
  {
    id: 'imphal-kohima-1944',
    eventIds: ['wa-battle_of_kohima_b'],
    title: '英帕尔—科希马：丛林中的补给线',
    subtitle: '东南亚盟军司令部 · V 部队',
    dateLabel: '1944-03-08',
    month: '1944-03',
    cutoff: '1944-03-07T12:00:00Z',
    classification: 'MOST SECRET',
    office: 'SEAC · 康波',
    recipient: '第十四集团军 / 第十一集团军',
    focus: [94.1, 25.6],
    zoomHeight: 800000,
    summary: '日军第 15 军计划越过钦敦江，进攻英帕尔与科希马，切断阿萨姆铁路。盟军必须判断日军兵力、补给能力与进攻时间，并守住这条通往中国的补给线。',
    assessment: {
      headline: '日军将进攻英帕尔与科希马，目标是切断阿萨姆铁路',
      judgment: '我们判断：日军第 15 军将以三个师团越过钦敦江，分两路进攻英帕尔与科希马。日军补给能力有限，攻势可能只能维持数周。盟军应增援英帕尔与科希马，并依靠空运维持补给。',
      probability: 70,
      grade: 'B2',
      confidence: '大致可信',
      updated: '1944-03-07 10:00',
      sourceCount: 6,
      dissent: '部分军官认为丛林与补给困难会让日军攻势自行瓦解，不必大幅增援；也有人担心日军只是佯攻，真正目标是阿萨姆。'
    },
    indicators: [
      { id: 'chindwin-signal', category: '敌军动向', label: '日军第 15 军渡过钦敦江', place: '钦敦江', date: '1944-03-06T00:00:00Z', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '测向与破译显示，日军部队与骡马正在渡江。' },
      { id: 'imphal', category: '补给枢纽', label: '英帕尔机场是盟军补给枢纽', place: '英帕尔', date: '1944-03-01T00:00:00Z', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '英帕尔平原的机场承担向中国空运的任务。' },
      { id: 'kohima', category: '防御薄弱', label: '科希马山脊防御薄弱', place: '科希马', date: '1944-03-02T00:00:00Z', sourceType: 'HUMINT', grade: 'B2', status: 'new', note: '科希马守军兵力不足，山脊阵地尚未完成加固。' },
      { id: 'rail', category: '补给线', label: '阿萨姆铁路是唯一补给线', place: '阿萨姆', date: '1944-03-03T00:00:00Z', sourceType: 'OSINT', grade: 'B2', status: 'corroborated', note: '铁路从迪马普尔通往阿萨姆，一旦被切断，英帕尔将失去地面补给。' },
      { id: 'chinese-signal', category: '盟军增援', label: '中国远征军可支援缅北', place: '缅北', date: '1944-03-05T00:00:00Z', sourceType: 'SIGINT', grade: 'B3', status: 'new', note: '中国驻印军与远征军可能在缅北发动攻势，牵制日军。' },
      { id: 'contrary', category: '相反证据', label: '部分情报认为日军只是佯攻', place: '英帕尔', date: '1944-03-06T00:00:00Z', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '有报告称日军兵力不足，进攻只是为了掩护撤退。' }
    ],
    sources: [
      { id: 'seac', name: '东南亚盟军司令部', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-03-07T10:00:00Z', coords: [94.9, 24.8], note: '整合东南亚战场的破译与测向。' },
      { id: 'fourteenth', name: '第十四集团军', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-03-06T20:00:00Z', coords: [94.9, 24.8], note: '负责英帕尔与科希马防务。' },
      { id: 'vforce', name: 'V 部队', type: 'RESISTANCE', reliability: 'B', credibility: 2, status: 'active', lastContact: '1944-03-06T18:00:00Z', coords: [94.1, 25.6], note: '在缅甸丛林活动的侦察与抵抗网络。' },
      { id: 'raf', name: '皇家空军照相侦察', type: 'IMINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1944-03-05T18:00:00Z', coords: [94.9, 24.8], note: '拍摄钦敦江渡口与日军集结。' },
      { id: 'chinese', name: '中国驻印军联络组', type: 'HUMINT', reliability: 'B', credibility: 3, status: 'delayed', lastContact: '1944-03-05T20:00:00Z', coords: [97.0, 25.0], note: '提供缅北中国军队的动向。' },
      { id: 'pow', name: '日军战俘审讯', type: 'POW', reliability: 'C', credibility: 2, status: 'active', lastContact: '1944-03-05T16:00:00Z', coords: [94.1, 25.6], note: '俘虏来自日军第 15 军。' }
    ],
    reports: [
      { id: 'im1', sourceId: 'vforce', label: '日军渡过钦敦江', eventTime: '1944-03-06T08:00:00Z', received: '1944-03-06T20:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: 'V 部队报告，日军部队与骡马正在钦敦江渡口集结渡江，方向指向英帕尔与科希马。', keywords: [kw('日军'), kw('钦敦江'), kw('渡河')] },
      { id: 'im2', sourceId: 'raf', label: '英帕尔机场集结', eventTime: '1944-03-01T10:00:00Z', received: '1944-03-01T18:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '侦察照片显示，英帕尔机场停有大量运输机，是盟军向中国空运的枢纽。日军可能把机场作为主要目标。', keywords: [kw('英帕尔'), kw('机场'), kw('补给')] },
      { id: 'im3', sourceId: 'fourteenth', label: '科希马防御薄弱', eventTime: '1944-03-02T10:00:00Z', received: '1944-03-02T16:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '科希马山脊的守军兵力不足，阵地尚未完成加固。日军若进攻科希马，可能迅速切断迪马普尔公路。', keywords: [kw('科希马'), kw('防御'), kw('山脊')] },
      { id: 'im4', sourceId: 'seac', label: '阿萨姆铁路是唯一补给线', eventTime: '1944-03-03T10:00:00Z', received: '1944-03-03T18:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '阿萨姆铁路从迪马普尔通往阿萨姆，是英帕尔的地面补给线。一旦日军切断铁路，英帕尔只能依赖空运。', keywords: [kw('铁路'), kw('补给'), kw('阿萨姆')] },
      { id: 'im5', sourceId: 'chinese', label: '中国远征军可支援缅北', eventTime: '1944-03-05T10:00:00Z', received: '1944-03-05T20:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '中国驻印军可能在缅北发动攻势，牵制日军第 18 师团。若攻势展开，英帕尔方向的压力可能减轻。', keywords: [kw('中国远征军'), kw('支援'), kw('缅甸')] },
      { id: 'im6', sourceId: 'pow', label: '俘虏称三路进攻', eventTime: '1944-03-05T12:00:00Z', received: '1944-03-05T16:00:00Z', grade: 'C3', stance: 'supports', verified: false, text: '俘虏称日军将分三路进攻英帕尔与科希马，补给只能维持数周。日军计划速战速决。', keywords: [kw('进攻'), kw('日军'), kw('俘虏')] },
      { id: 'im7', sourceId: 'vforce', label: '部分情报称日军只是佯攻', eventTime: '1944-03-06T12:00:00Z', received: '1944-03-06T18:00:00Z', grade: 'C3', stance: 'contradicts', verified: false, text: '有报告称日军兵力不足，钦敦江方向的行动只是佯攻，真正目标是掩护撤退。该报告与渡江规模不符。', keywords: [kw('佯攻'), kw('日军'), kw('英帕尔')] },
      { id: 'im8', sourceId: 'seac', label: '日军进攻开始', eventTime: '1944-03-08T08:00:00Z', received: '1944-03-08T20:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '日军第 15 军越过钦敦江，向英帕尔与科希马发动进攻。盟军依靠空运维持补给，战斗持续数月。', keywords: [kw('进攻'), kw('英帕尔'), kw('日军')] }
    ],
    facilities: [
      { id: 'imphal-airfield', name: '英帕尔机场', kind: 'airfield', coords: [94.1, 24.8], status: '盟军空运枢纽', lastSeen: '1944-03-01', sourceId: 'raf', note: '向中国空运物资的关键机场。' },
      { id: 'kohima-ridge', name: '科希马山脊', kind: 'fortress', coords: [94.11, 25.67], status: '防御薄弱', lastSeen: '1944-03-02', sourceId: 'vforce', note: '控制迪马普尔公路的山脊阵地。' },
      { id: 'dimapur', name: '迪马普尔', kind: 'railway', coords: [93.75, 25.9], status: '铁路枢纽', lastSeen: '1944-03-03', sourceId: 'fourteenth', note: '阿萨姆铁路的起点与主要补给基地。' },
      { id: 'chindwin', name: '钦敦江渡口', kind: 'coast', coords: [94.5, 24.2], status: '日军渡江', lastSeen: '1944-03-06', sourceId: 'vforce', note: '日军进入印度的主要渡口。' },
      { id: 'bishenpur', name: '比申普尔', kind: 'coast', coords: [93.9, 24.6], status: '英帕尔南面阵地', lastSeen: '1944-03-04', sourceId: 'fourteenth', note: '英帕尔南面的防御要点。' }
    ],
    gaps: [
      { id: 'g1', question: '日军补给能维持多久', detail: '俘虏称只能维持数周，但需要核实日军粮食与弹药储备。', request: '让 V 部队观察钦敦江渡口的补给运输。', unit: 'V 部队', eta: '18 小时', priority: 'high' },
      { id: 'g2', question: '科希马能否及时增援', detail: '科希马防御薄弱，日军可能抢先占领山脊。', request: '计算从迪马普尔调兵到科希马的时间。', unit: '第十四集团军', eta: '6 小时', priority: 'high' },
      { id: 'g3', question: '中国远征军攻势能否展开', detail: '缅北攻势可以牵制日军第 18 师团，但时间不明。', request: '与中国驻印军联络组核实攻势准备。', unit: '中国驻印军联络组', eta: '24 小时', priority: 'medium' }
    ],
    scenarios: [
      { id: 's1', label: '日军进攻英帕尔与科希马，补给不足', probability: 55, impact: 'high', evidence: 70, trigger: '日军渡钦敦江；兵力三个师团；补给只能维持数周。', note: '渡江与俘虏口供支持这一判断。', tone: 'base' },
      { id: 's2', label: '日军切断阿萨姆铁路，英帕尔被围', probability: 30, impact: 'high', evidence: 50, trigger: '科希马失守；迪马普尔公路被切断。', note: '科希马防御薄弱使这一风险很高。', tone: 'risk' },
      { id: 's3', label: '日军攻势自行瓦解', probability: 15, impact: 'medium', evidence: 35, trigger: '补给中断；丛林疾病；盟军空运维持守军。', note: '日军补给困难，但不能指望其自行崩溃。', tone: 'opportunity' }
    ],
    belief: [
      { date: '1944-03-01', label: '英帕尔机场', prior: 50, posterior: 58, reason: '机场是日军的主要目标，英帕尔必须守住。' },
      { date: '1944-03-06', label: '钦敦江渡江', prior: 58, posterior: 68, reason: '日军已开始渡江，进攻迫在眉睫。' },
      { date: '1944-03-02', label: '科希马防御薄弱', prior: 68, posterior: 72, reason: '科希马可能先于英帕尔受到攻击，增援必须加快。' }
    ],
    decisions: [
      { id: 'd1', label: '增援英帕尔与科希马，依靠空运补给', description: '把预备队调往科希马与英帕尔，利用机场空运粮食、弹药与增援。', gain: 5, risk: 3, support: 5, recommended: true, note: '守住科希马与英帕尔，就能保住阿萨姆铁路与通往中国的补给线。' },
      { id: 'd2', label: '撤往迪马普尔，放弃英帕尔', description: '把部队撤到迪马普尔，缩短补给线，避免被围。', gain: 3, risk: 4, support: 2, recommended: false, note: '撤退会让日军占领英帕尔，威胁阿萨姆铁路。' },
      { id: 'd3', label: '反攻钦敦江，切断日军退路', description: '趁日军渡江后补给困难，反击其后方渡口。', gain: 3, risk: 4, support: 2, recommended: false, note: '盟军兵力不足，反攻可能削弱英帕尔防御。' }
    ],
    coverage: [
      { region: '英帕尔', SIGINT: 2, HUMINT: 3, IMINT: 2, OSINT: 2 },
      { region: '科希马', SIGINT: 1, HUMINT: 3, IMINT: 2, OSINT: 1 },
      { region: '钦敦江', SIGINT: 2, HUMINT: 2, IMINT: 3, OSINT: 1 },
      { region: '阿萨姆铁路', SIGINT: 1, HUMINT: 1, IMINT: 1, OSINT: 3 }
    ],
    hindsight: {
      verdict: '进攻判断正确，科希马成为关键',
      outcome: '1944 年 3 月，日军发动英帕尔战役。科希马与英帕尔守军在空运支援下坚守，日军补给崩溃，7 月开始撤退。',
      lesson: '在丛林里，补给线比兵力更能决定胜负。情报不仅要数清敌人有多少师团，还要算清他们能带多少粮食。'
    }
  }
];
