export default {
  id: 'yamamoto-1943',
  eventIds: ['yamamoto_shootdown'],
  title: '复仇行动：山本五十六行程破译',
  subtitle: 'FRUMEL · 英国远东联络组 · 南太平洋司令部',
  dateLabel: '1943-04-18',
  month: '1943-04',
  cutoff: '1943-04-17T12:00:00Z',
  classification: 'TOP SECRET',
  office: '南太平洋司令部 · 联合情报中心',
  recipient: '南太平洋司令部 / 联合情报委员会',
  focus: [155.2, -6.2],
  zoomHeight: 1400000,
  summary: '日本联合舰队司令长官山本五十六将前往布干维尔前线视察。密码破译给出了精确到分钟的行程，但是否利用这份情报实施截击，涉及情报保护与战术风险的权衡。',
  assessment: {
    headline: '山本将按固定时刻表视察布干维尔，截击窗口存在',
    judgment: '我们判断：山本五十六将于 4 月 18 日上午从拉包尔飞往布干维尔，行程包括卡希利与巴拉莱机场。若美军愿意承担暴露密码破译的风险，可在航线上实施远程战斗机截击。',
    probability: 80,
    grade: 'A2',
    confidence: '很可能属实',
    updated: '1943-04-17 10:00',
    sourceCount: 4,
    dissent: '部分参谋担心，截击会暴露盟军已能读取日本海军密码；一旦日军更换密码，太平洋战场的信号情报优势可能丧失。'
  },
  indicators: [
    { id: 'itinerary', category: '密码破译', label: '日本海军电报给出山本行程', place: '拉包尔', date: '1943-04-17', sourceType: 'SIGINT', grade: 'A1', status: 'corroborated', note: '电报列明出发时间、航线、机型与随行人员，精确到分钟。' },
    { id: 'aircraft', category: '兵力', label: '第 705 航空队准备两架一式陆攻', place: '拉包尔', date: '1943-04-17', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '通信显示两架运输机与护航战斗机正在准备。' },
    { id: 'coastwatcher', category: '地面观察', label: '海岸观察哨报告拉包尔机场活动增加', place: '布干维尔', date: '1943-04-16', sourceType: 'RESISTANCE', grade: 'B2', status: 'corroborated', note: '观察哨看到运输机与战斗机频繁起降，符合高级军官视察准备。' },
    { id: 'route', category: '航线', label: '航线经过布干维尔西海岸', place: '布干维尔', date: '1943-04-17', sourceType: 'SIGINT', grade: 'A2', status: 'corroborated', note: '航线距离美军亨德森机场约 600 公里，恰好处于 P-38 加挂副油箱后的作战半径边缘。' },
    { id: 'weather', category: '天气', label: '当日能见度良好，适合目视截击', place: '布干维尔', date: '1943-04-17', sourceType: 'OSINT', grade: 'B3', status: 'new', note: '天气预报显示上午云量较少，有利于发现小型运输机编队。' },
    { id: 'cancel', category: '相反证据', label: '日军可能因安全顾虑改变行程', place: '拉包尔', date: '1943-04-17', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '没有观察到行程取消或改期的迹象；日军似乎认为前线仍然安全。' }
  ],
  sources: [
    { id: 'frumel', name: 'FRUMEL · 墨尔本', type: 'SIGINT', reliability: 'A', credibility: 1, status: 'active', lastContact: '1943-04-17 09:00', coords: [144.96, -37.81], note: '负责日本海军密码破译，能读出高价值通信。' },
    { id: 'fecb', name: '英国远东 Combined Bureau', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'active', lastContact: '1943-04-16 22:00', coords: [103.85, 1.29], note: '共享日本海军通信与测向结果，补充南太平洋方向。' },
    { id: 'coastwatchers', name: '海岸观察哨网络', type: 'RESISTANCE', reliability: 'B', credibility: 3, status: 'active', lastContact: '1943-04-16 18:00', coords: [155.2, -6.2], note: '在所罗门群岛提供日军机场与航运的地面观察。' },
    { id: 'pr-south', name: '第 13 侦察中队', type: 'IMINT', reliability: 'B', credibility: 2, status: 'delayed', lastContact: '1943-04-16 12:00', coords: [160.0, -9.4], note: '从瓜达尔卡纳尔起飞，负责拉包尔与布干维尔的照相侦察。' }
  ],
  reports: [
    { id: 'y1', sourceId: 'frumel', label: '山本行程电报', eventTime: '1943-04-17T00:00:00Z', received: '1943-04-17T09:00:00Z', grade: 'A1', stance: 'supports', verified: true, text: '破译电报显示，山本将于 4 月 18 日 06:00 从拉包尔出发，乘一式陆攻前往布干维尔，随行有参谋与护航战斗机。行程精确到分钟。', keywords: [{ text: '山本五十六', weight: 5, tone: 'opportunity' }, { text: '行程', weight: 4, tone: 'opportunity' }, { text: '一式陆攻', weight: 3, tone: 'neutral' }] },
    { id: 'y2', sourceId: 'fecb', label: '护航编队确认', eventTime: '1943-04-17T02:00:00Z', received: '1943-04-17T08:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '日本海军通信确认，第 705 航空队将派出两架运输机与六架零式战斗机护航。航线经过布干维尔西海岸。', keywords: [{ text: '护航', weight: 3, tone: 'neutral' }, { text: '零式', weight: 3, tone: 'threat' }, { text: '布干维尔', weight: 3, tone: 'neutral' }] },
    { id: 'y3', sourceId: 'coastwatchers', label: '拉包尔机场活动', eventTime: '1943-04-16T18:00:00Z', received: '1943-04-16T22:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '海岸观察哨报告，拉包尔机场运输机与战斗机活动增加，地勤正在加挂远程油箱。符合高级军官出巡准备。', keywords: [{ text: '拉包尔', weight: 3, tone: 'neutral' }, { text: '机场', weight: 2, tone: 'neutral' }, { text: '远程油箱', weight: 2, tone: 'opportunity' }] },
    { id: 'y4', sourceId: 'pr-south', label: '航线地形与距离', eventTime: '1943-04-16T10:00:00Z', received: '1943-04-16T12:00:00Z', grade: 'B2', stance: 'neutral', verified: true, text: '照片判读确认，布干维尔西海岸航线距离亨德森机场约 600 公里。P-38 加挂副油箱后可在目标区停留约 15 分钟。', keywords: [{ text: 'P-38', weight: 3, tone: 'opportunity' }, { text: '航程', weight: 3, tone: 'neutral' }, { text: '亨德森机场', weight: 2, tone: 'neutral' }] },
    { id: 'y5', sourceId: 'fecb', label: '日军未改变行程', eventTime: '1943-04-17T06:00:00Z', received: '1943-04-17T10:00:00Z', grade: 'B3', stance: 'neutral', verified: false, text: '日军通信没有出现行程取消或改期迹象，前线机场仍在按原计划准备接待。', keywords: [{ text: '行程', weight: 3, tone: 'opportunity' }, { text: '未改变', weight: 2, tone: 'neutral' }] },
    { id: 'y6', sourceId: 'coastwatchers', label: '山本座机被击落', eventTime: '1943-04-18T08:00:00Z', received: '1943-04-18T12:00:00Z', grade: 'A1', stance: 'supports', verified: true, late: true, text: '美军 P-38 编队在布干维尔上空截击成功，山本座机坠毁。日军随后更换部分密码与通信程序。', keywords: [{ text: '截击', weight: 5, tone: 'opportunity' }, { text: '山本五十六', weight: 5, tone: 'neutral' }, { text: '密码更换', weight: 4, tone: 'uncertain' }] }
  ],
  facilities: [
    { id: 'rabaul', name: '拉包尔', kind: 'hq', coords: [152.2, -4.2], status: '日本海军基地', lastSeen: '1943-04-17', sourceId: 'frumel', note: '日本东南方面舰队与第 705 航空队的主要基地。' },
    { id: 'kahili', name: '卡希利机场', kind: 'airfield', coords: [155.1, -6.2], status: '视察目标', lastSeen: '1943-04-17', sourceId: 'coastwatchers', note: '布干维尔南部机场，山本行程的第一站。' },
    { id: 'ballale', name: '巴拉莱机场', kind: 'airfield', coords: [155.3, -6.6], status: '视察目标', lastSeen: '1943-04-17', sourceId: 'coastwatchers', note: '布干维尔肖特兰群岛机场，行程第二站。' },
    { id: 'henderson', name: '亨德森机场', kind: 'airfield', coords: [160.05, -9.43], status: '美军 P-38 基地', lastSeen: '1943-04-17', sourceId: 'pr-south', note: '瓜达尔卡纳尔岛美军机场，截击编队的出发地。' },
    { id: 'munda', name: '蒙达角', kind: 'airfield', coords: [157.2, -8.3], status: '前线机场', lastSeen: '1943-04-16', sourceId: 'coastwatchers', note: '新乔治亚岛前线机场，可作为备降与导航参考。' }
  ],
  gaps: [
    { id: 'g1', question: '山本是否真的会登机', detail: '行程来自破译，但高级指挥官临时改期并不罕见。', request: '在出发前继续监听拉包尔机场与第 705 航空队的通信。', unit: 'FRUMEL', eta: '6 小时', priority: 'high' },
    { id: 'g2', question: '截击是否会暴露密码破译', detail: '若日军怀疑密码被破，可能更换全套通信程序，影响后续作战。', request: '准备一套掩护说法，并评估日军密码更换的时间成本。', unit: '联合情报委员会', eta: '12 小时', priority: 'high' },
    { id: 'g3', question: 'P-38 编队能否在目标区保持足够滞空时间', detail: '航程接近极限，天气与发动机状态都会影响截击窗口。', request: '检查副油箱与发动机状态，确定备降与搜救方案。', unit: '第 339 战斗机中队', eta: '12 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '山本按计划飞往布干维尔', probability: 70, impact: 'high', evidence: 85, trigger: '拉包尔机场按计划准备；护航编队通信正常。', note: '破译、海岸观察与航线判读一致。', tone: 'base' },
    { id: 's2', label: '行程临时改变或取消', probability: 20, impact: 'medium', evidence: 25, trigger: '拉包尔机场取消接待准备；运输机转场。', note: '没有观察到相关迹象，但不能排除。', tone: 'risk' },
    { id: 's3', label: '日军设下反情报陷阱', probability: 10, impact: 'high', evidence: 15, trigger: '航线出现异常战斗机巡逻；电报内容过于完整。', note: '若日军怀疑密码被破，可能用假行程引诱截击。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1943-04-17', label: '行程电报破译', prior: 50, posterior: 72, reason: '电报给出精确时间、航线与机型，可信度很高。' },
    { date: '1943-04-17', label: '海岸观察确认准备', prior: 72, posterior: 78, reason: '拉包尔机场活动与破译内容一致。' },
    { date: '1943-04-17', label: '航线与航程可行', prior: 78, posterior: 80, reason: 'P-38 加挂副油箱后具备截击窗口。' }
  ],
  decisions: [
    { id: 'd1', label: '实施远程战斗机截击', description: '从亨德森机场派出 P-38 编队，低空接近布干维尔西海岸，在预定时间攻击运输机编队。', gain: 5, risk: 4, support: 5, recommended: true, note: '战术与战略价值极高，但航程极限、护航战斗机与密码暴露都是风险。' },
    { id: 'd2', label: '只报告，不截击', description: '把行程报告给上级，等待更高层决定，避免暴露破译能力。', gain: 2, risk: 1, support: 4, recommended: false, note: '保护情报来源，但可能错过唯一窗口。' },
    { id: 'd3', label: '截击但准备掩护说法', description: '实施截击，同时通过海岸观察哨与巡逻机报告制造“偶然发现”的假象。', gain: 5, risk: 3, support: 4, recommended: false, note: '兼顾战术效果与情报保护，但掩护是否可信取决于执行细节。' },
    { id: 'd4', label: '攻击拉包尔基地', description: '不追截击座机，转而对拉包尔机场实施空袭。', gain: 2, risk: 3, support: 2, recommended: false, note: '风险较低，但无法保证击中高价值目标。' }
  ],
  coverage: [
    { region: '拉包尔', SIGINT: 3, HUMINT: 1, IMINT: 2, OSINT: 1 },
    { region: '布干维尔', SIGINT: 2, HUMINT: 2, IMINT: 1, OSINT: 1 },
    { region: '瓜达尔卡纳尔', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 2 },
    { region: '新乔治亚', SIGINT: 1, HUMINT: 2, IMINT: 1, OSINT: 1 },
    { region: '墨尔本 / 密码中心', SIGINT: 3, HUMINT: 0, IMINT: 0, OSINT: 1 }
  ],
  hindsight: {
    verdict: '判断与行动均成功',
    outcome: '1943 年 4 月 18 日，美军 P-38 编队在布干维尔上空击落山本座机，山本五十六身亡。日军随后更换部分密码，但盟军在南太平洋的情报优势仍然保持。',
    lesson: '高价值情报往往伴随着“用不用”的伦理与风险判断。密码破译给出了机会，但真正的决策是把战术收益、情报保护与长期优势放在同一张桌上权衡。'
  }
};
