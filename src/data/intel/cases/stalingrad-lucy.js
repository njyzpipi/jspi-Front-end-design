export default {
  id: 'stalingrad-1942',
  eventIds: ['lucy_ring', 'wa-battle_of_stalingrad_b'],
  title: '斯大林格勒：东线夏季攻势判断',
  subtitle: '瑞士站 · 露西谍报网 · 东线联络组',
  dateLabel: '1942-08-23',
  month: '1942-08',
  cutoff: '1942-08-22T12:00:00Z',
  classification: 'MOST SECRET',
  office: 'SIS 伯尔尼站 · 东线情报科',
  recipient: '联合情报委员会 / 苏联总参谋部联络组',
  focus: [44.0, 48.5],
  zoomHeight: 2200000,
  summary: '德军夏季攻势的主轴已经转向斯大林格勒与高加索油田。露西网提供的德军命令与信号情报、照片判读相互印证，但苏军仍难以判断主攻与佯攻的界限。',
  assessment: {
    headline: '德军主攻指向斯大林格勒与高加索，而非莫斯科',
    judgment: '我们判断：德军 1942 年夏季攻势的主轴为顿河—伏尔加河方向与高加索油田，斯大林格勒是政治与交通上的关键目标。莫斯科方向更可能是牵制。苏军应避免在顿河弯曲部被合围，同时保留战略预备队。',
    probability: 75,
    grade: 'B2',
    confidence: '可能属实',
    updated: '1942-08-22 10:00',
    sourceCount: 5,
    dissent: '部分东线分析员认为德军仍可能在北线发动对莫斯科的第二次进攻，主张保留更多预备队给中央方向。'
  },
  indicators: [
    { id: 'rail-south', category: '兵力调动', label: '德军装甲师向顿河以南集中', place: '哈尔科夫—罗斯托夫', date: '1942-08-18', sourceType: 'IMINT', grade: 'A2', status: 'corroborated', note: '照片显示装甲与摩托化部队沿铁路向南调动，方向与高加索一致。' },
    { id: 'lucy-order', category: '命令情报', label: '露西网报告德军夏季攻势命令', place: '瑞士', date: '1942-08-15', sourceType: 'HUMINT', grade: 'B2', status: 'corroborated', note: '来源提供了德军南方集团军群的作战目标与分界线，与信号情报吻合。' },
    { id: 'oil-target', category: '战略目标', label: '高加索油田与炼油厂成为重点', place: '迈科普', date: '1942-08-17', sourceType: 'SIGINT', grade: 'B2', status: 'new', note: '德军通信中频繁出现油料与炼油设施代号，工程部队随前线推进。' },
    { id: 'hungarian-roman', category: '盟友部队', label: '匈牙利与罗马尼亚部队接管顿河防线', place: '顿河弯曲部', date: '1942-08-19', sourceType: 'HUMINT', grade: 'B3', status: 'corroborated', note: '轴心盟军部队装备与士气较弱，防线结合部可能成为苏军反击点。' },
    { id: 'moscow-feint', category: '牵制行动', label: '中央集团军群保持防御姿态', place: '斯摩棱斯克', date: '1942-08-16', sourceType: 'SIGINT', grade: 'B2', status: 'corroborated', note: '中央方向没有出现新的进攻编组，莫斯科方向更像牵制。' },
    { id: 'second-moscow', category: '相反证据', label: '一份来源称德军将再次进攻莫斯科', place: '柏林', date: '1942-08-20', sourceType: 'HUMINT', grade: 'C3', status: 'contradicted', note: '来源无法解释南线装甲部队的调动，且此前两次判断均未兑现。' }
  ],
  sources: [
    { id: 'lucy', name: '露西谍报网（罗塞勒）', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-08-21 22:00', coords: [7.45, 46.95], note: '通过瑞士境内的德军军官获取命令摘要，速度快但来源保护极其敏感。' },
    { id: 'sis-bern', name: 'SIS 伯尔尼站', type: 'HUMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-08-22 08:00', coords: [7.45, 46.95], note: '负责联络露西网并评估来源可靠性。' },
    { id: 'gc-cs-east', name: 'GC&CS · 德军东线通信', type: 'SIGINT', reliability: 'A', credibility: 2, status: 'delayed', lastContact: '1942-08-21 23:00', coords: [-0.74, 51.99], note: '东线通信破译有时延，但可用于校验人力情报。' },
    { id: 'pr-east', name: '第 3 照相侦察中队', type: 'IMINT', reliability: 'B', credibility: 2, status: 'active', lastContact: '1942-08-19 14:00', coords: [21.0, 52.23], note: '从高空拍摄南线铁路与集结区，受航程与天气限制。' },
    { id: 'soviet-liaison', name: '苏联总参谋部联络组', type: 'HUMINT', reliability: 'C', credibility: 3, status: 'active', lastContact: '1942-08-22 09:00', coords: [37.62, 55.75], note: '可观察苏军判断与预备队部署，但对方对来源极度敏感。' }
  ],
  reports: [
    { id: 'l1', sourceId: 'lucy', label: '南方集团军群目标', eventTime: '1942-08-15T20:00:00Z', received: '1942-08-16T08:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '来源提供南方集团军群夏季攻势命令摘要：主攻指向斯大林格勒与高加索，分界线沿顿河展开。命令要求在冬季前夺取油田。', keywords: [{ text: '斯大林格勒', weight: 5, tone: 'threat' }, { text: '高加索', weight: 4, tone: 'threat' }, { text: '油田', weight: 3, tone: 'threat' }] },
    { id: 'l2', sourceId: 'pr-east', label: '装甲师南调', eventTime: '1942-08-18T10:00:00Z', received: '1942-08-19T14:00:00Z', grade: 'A2', stance: 'supports', verified: true, text: '照片判读确认，多个装甲师沿哈尔科夫—罗斯托夫铁路向南调动，集结区出现大量油罐车与工程器材。', keywords: [{ text: '装甲师', weight: 4, tone: 'threat' }, { text: '罗斯托夫', weight: 3, tone: 'threat' }, { text: '铁路', weight: 2, tone: 'neutral' }] },
    { id: 'l3', sourceId: 'gc-cs-east', label: '油田代号频繁出现', eventTime: '1942-08-17T18:00:00Z', received: '1942-08-21T23:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '德军通信中频繁出现迈科普与格罗兹尼炼油设施代号，工程部队与油料运输单位随前线推进。', keywords: [{ text: '迈科普', weight: 3, tone: 'threat' }, { text: '炼油厂', weight: 3, tone: 'threat' }, { text: '油料', weight: 2, tone: 'neutral' }] },
    { id: 'l4', sourceId: 'sis-bern', label: '顿河防线由盟军接管', eventTime: '1942-08-19T12:00:00Z', received: '1942-08-21T22:00:00Z', grade: 'B3', stance: 'supports', verified: false, text: '匈牙利与罗马尼亚部队正在接管顿河弯曲部防线，德军装甲部队则继续向南。盟军部队装备较差，防线结合部存在隐患。', keywords: [{ text: '顿河', weight: 3, tone: 'opportunity' }, { text: '匈牙利', weight: 2, tone: 'neutral' }, { text: '罗马尼亚', weight: 2, tone: 'neutral' }] },
    { id: 'l5', sourceId: 'soviet-liaison', label: '苏军担心莫斯科方向', eventTime: '1942-08-20T16:00:00Z', received: '1942-08-22T09:00:00Z', grade: 'B3', stance: 'contradicts', verified: false, text: '苏军联络官表示，最高统帅部仍担心德军会在中央方向发动第二次莫斯科进攻，因此不愿把全部预备队调往南线。', keywords: [{ text: '莫斯科', weight: 4, tone: 'uncertain' }, { text: '预备队', weight: 3, tone: 'neutral' }, { text: '中央方向', weight: 2, tone: 'uncertain' }] },
    { id: 'l6', sourceId: 'lucy', label: '斯大林格勒方向进攻命令', eventTime: '1942-08-21T18:00:00Z', received: '1942-08-22T06:00:00Z', grade: 'B2', stance: 'supports', verified: true, text: '来源称第 6 集团军已接到向伏尔加河推进的命令，目标是在冬季前占领斯大林格勒。命令同时要求保护高加索方向油料运输线。', keywords: [{ text: '第6集团军', weight: 4, tone: 'threat' }, { text: '伏尔加河', weight: 3, tone: 'threat' }, { text: '斯大林格勒', weight: 4, tone: 'threat' }] },
    { id: 'l7', sourceId: 'sis-bern', label: '德军进入斯大林格勒郊外', eventTime: '1942-08-23T18:00:00Z', received: '1942-08-24T08:00:00Z', grade: 'B2', stance: 'supports', verified: true, late: true, text: '第 6 集团军先头部队已抵达斯大林格勒北郊，空军开始大规模轰炸市区。南线主攻判断得到证实。', keywords: [{ text: '斯大林格勒', weight: 5, tone: 'threat' }, { text: '轰炸', weight: 4, tone: 'threat' }, { text: '第6集团军', weight: 3, tone: 'threat' }] }
  ],
  facilities: [
    { id: 'kharkov', name: '哈尔科夫', kind: 'rail', coords: [36.23, 49.99], status: '南线补给枢纽', lastSeen: '1942-08-18', sourceId: 'pr-east', note: '德军南线主要铁路与后勤中心，装甲部队由此向南调动。' },
    { id: 'stalingrad', name: '斯大林格勒', kind: 'city', coords: [44.51, 48.71], status: '德军逼近', lastSeen: '1942-08-22', sourceId: 'lucy', note: '伏尔加河交通枢纽与政治象征，第 6 集团军的主要目标。' },
    { id: 'rostov', name: '罗斯托夫', kind: 'rail', coords: [39.72, 47.23], status: '高加索门户', lastSeen: '1942-08-19', sourceId: 'pr-east', note: '进入高加索的铁路与公路门户。' },
    { id: 'maikop', name: '迈科普油田', kind: 'fuel', coords: [40.1, 44.6], status: '德军目标', lastSeen: '1942-08-17', sourceId: 'gc-cs-east', note: '高加索油区，德军工程部队准备接管炼油设施。' },
    { id: 'berlin', name: '柏林', kind: 'hq', coords: [13.4, 52.52], status: '最高统帅部', lastSeen: '1942-08-20', sourceId: 'sis-bern', note: '夏季攻势命令的决策中心。' }
  ],
  gaps: [
    { id: 'g1', question: '德军是否会在冬季前转入防御', detail: '命令要求夺取油田，但没有说明冬季防线位置。', request: '继续获取南方集团军群的后续命令与工程部队动向。', unit: '露西网', eta: '48 小时', priority: 'high' },
    { id: 'g2', question: '苏军预备队的实际位置', detail: '苏军联络组不愿透露战略预备队部署。', request: '通过联络组观察铁路运量，评估预备队是否南调。', unit: '驻莫斯科联络组', eta: '24 小时', priority: 'high' },
    { id: 'g3', question: '顿河盟军防线的真实强度', detail: '匈牙利与罗马尼亚部队的装备、士气与指挥关系不明。', request: '加强对顿河弯曲部的战俘审讯与照片判读。', unit: '东线情报科', eta: '36 小时', priority: 'medium' }
  ],
  scenarios: [
    { id: 's1', label: '主攻斯大林格勒与高加索', probability: 70, impact: 'high', evidence: 85, trigger: '第 6 集团军向伏尔加河推进；装甲师继续南下。', note: '命令、铁路与照片三者一致。', tone: 'base' },
    { id: 's2', label: '中央方向再次进攻莫斯科', probability: 20, impact: 'high', evidence: 30, trigger: '中央集团军群出现新的装甲编组；莫斯科方向铁路运量上升。', note: '可以解释苏军的担心，但与南线调动不符。', tone: 'risk' },
    { id: 's3', label: '北线进攻列宁格勒', probability: 10, impact: 'medium', evidence: 20, trigger: '北方集团军群增援；列宁格勒外围炮击增强。', note: '目前没有新的进攻编组迹象。', tone: 'opportunity' }
  ],
  belief: [
    { date: '1942-08-15', label: '露西网命令', prior: 45, posterior: 60, reason: '命令摘要明确指向南线，但单一来源需要校验。' },
    { date: '1942-08-18', label: '装甲师南调', prior: 60, posterior: 70, reason: '照片与铁路运量印证了南线主攻。' },
    { date: '1942-08-22', label: '第 6 集团军命令', prior: 70, posterior: 75, reason: '斯大林格勒方向出现明确的集团军级任务。' }
  ],
  decisions: [
    { id: 'd1', label: '诱敌深入并保留战略预备队', description: '避免在顿河弯曲部被合围，把主力后撤至伏尔加河与纵深防线，保留预备队用于反击。', gain: 5, risk: 3, support: 5, recommended: true, note: '以空间换时间，为冬季反击创造条件；但会放弃部分工业与城市。' },
    { id: 'd2', label: '死守斯大林格勒', description: '把城市变为消耗战，牵制德军主力并保留伏尔加河交通。', gain: 4, risk: 5, support: 4, recommended: false, note: '政治与象征意义重大，但部队损失极高。' },
    { id: 'd3', label: '优先保卫高加索油田', description: '把预备队调往高加索，阻止德军夺取油料。', gain: 4, risk: 3, support: 3, recommended: false, note: '油田是德军战略目标，但南线兵力已十分紧张。' },
    { id: 'd4', label: '在顿河盟军结合部准备反击', description: '针对匈牙利与罗马尼亚防线准备冬季反击，利用其装备与士气弱点。', gain: 5, risk: 3, support: 4, recommended: false, note: '与后来苏军的天王星行动方向一致，但需要精确的兵力与时机。' }
  ],
  coverage: [
    { region: '斯大林格勒', SIGINT: 2, HUMINT: 3, IMINT: 1, OSINT: 2 },
    { region: '高加索', SIGINT: 2, HUMINT: 1, IMINT: 2, OSINT: 1 },
    { region: '顿河弯曲部', SIGINT: 2, HUMINT: 2, IMINT: 2, OSINT: 1 },
    { region: '哈尔科夫 / 罗斯托夫', SIGINT: 2, HUMINT: 1, IMINT: 3, OSINT: 1 },
    { region: '莫斯科 / 中央方向', SIGINT: 2, HUMINT: 2, IMINT: 0, OSINT: 2 },
    { region: '瑞士 / 柏林', SIGINT: 1, HUMINT: 3, IMINT: 0, OSINT: 2 }
  ],
  hindsight: {
    verdict: '主攻方向判断正确',
    outcome: '德军第 6 集团军于 1942 年 8 月抵达斯大林格勒，随后陷入长期巷战。苏军保留预备队，并于 11 月发动天王星行动，合围第 6 集团军。',
    lesson: '正确判断主攻方向只是第一步。能否把判断转化为纵深防御、预备队部署与反击时机，才决定情报的实际价值。'
  }
};
