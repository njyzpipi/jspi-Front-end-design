// 新卷宗共用的紧凑写法：关键词对象在多份报告之间反复出现，
// 词云只统计跨报告复现的词，所以每份报告保留两到三个公共词。
export function kw(text, tone = 'neutral') {
  return { text, tone };
}

const reportAngles = [
  '港口与铁路调度出现异常变化，多个班次的到发时间较常态提前。',
  '通信监听记录到新的呼号组合，内容与既有部署节奏基本一致。',
  '侦察判读显示相关设施周边活动增加，但天气和遮蔽影响了数量估算。',
  '当地联络员称，燃料、医疗物资与车辆正在向前方节点集中。',
  '公开航运与地方公告出现临时管制信息，尚无法确认其军事用途。',
  '另一条独立线索报告相似动向，时间与地点存在数小时偏差。',
  '前线单位加强警戒并调整巡逻路线，防御部署仍有若干空隙。',
  '补给线上的运输频率有所上升，关键桥梁与铁路枢纽受到重点保护。',
  '对手可能正在试探防线反应，现有迹象不足以判断是否为主攻方向。',
  '报告与既有评估部分吻合，兵力规模和行动时间仍需要进一步核实。'
];

const reportLabels = ['港口活动补充报告', '通信截获摘要', '道路与铁路观察', '后勤流量估算', '前沿部署更新', '地方联络回报', '航空侦察判读', '防线态势补充', '交叉验证记录', '行动窗口研判'];

function isoTime(date) {
  return date.toISOString().replace('.000Z', 'Z');
}

// 为展示词云、来源网络和报告时间轴补充可重复生成的模拟报告。
// 这些报告明确标识为模拟数据，不作为真实历史档案使用。
export function expandIntelCase(caseData, targetCount = 56) {
  if (!caseData.cutoff || !caseData.reports.length) return caseData;
  const visibleCount = caseData.reports.filter(report => String(report.received) <= caseData.cutoff).length;
  if (visibleCount >= targetCount) return caseData;

  const reports = [...caseData.reports];
  const cutoff = new Date(caseData.cutoff);
  const sourceIds = caseData.sources.map(source => source.id);
  const baseReports = caseData.reports;
  const locations = [...(caseData.facilities ?? []).map(item => item.name), ...baseReports.flatMap(report => report.keywords?.map(item => item.text) ?? [])];
  const uniqueLocations = [...new Set(locations.filter(Boolean))];
  const spanDays = 28;
  const addCount = targetCount - visibleCount;

  for (let index = 0; index < addCount; index += 1) {
    const seed = baseReports[index % baseReports.length];
    const sourceId = sourceIds[index % sourceIds.length];
    const received = new Date(cutoff.getTime() - spanDays * 86400000 + index * (spanDays * 86400000 / Math.max(1, addCount - 1)));
    const eventTime = new Date(received.getTime() - (2 + (index % 37)) * 3600000);
    const location = uniqueLocations[index % uniqueLocations.length] ?? caseData.title;
    const angle = reportAngles[index % reportAngles.length];
    const repeatedEvidence = seed.keywords?.map(item => item.text).filter(Boolean).slice(0, 3) ?? [];
    const evidenceText = repeatedEvidence.length ? `重点涉及${repeatedEvidence.join('、')}。` : '';
    const stance = index % 9 === 0 ? 'contradicts' : index % 5 === 0 ? 'neutral' : seed.stance;

    reports.push({
      id: `${caseData.id}-sim-${String(index + 1).padStart(3, '0')}`,
      sourceId,
      label: `${reportLabels[index % reportLabels.length]} · ${location}`,
      eventTime: isoTime(eventTime),
      received: isoTime(received),
      grade: seed.grade,
      stance,
      verified: index % 4 !== 0,
      isSynthetic: true,
      text: `【模拟演示情报】${location}方向补充观察：${angle}${evidenceText}${caseData.summary} 本条为情景展示用的扩展记录，供报告数量、来源交叉验证、词频和时间轴图表演示。`,
      keywords: [
        ...repeatedEvidence.map(text => ({ text, tone: seed.keywords?.find(item => item.text === text)?.tone ?? 'neutral' })),
        { text: location, tone: 'neutral' },
        { text: '补给线', tone: 'threat' },
        { text: '防线', tone: 'uncertain' }
      ]
    });
  }

  return { ...caseData, reports };
}
