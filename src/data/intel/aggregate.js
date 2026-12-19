import { sourceTypeMeta, stanceMeta, wordToneMeta } from './meta.js';
import { normalizeIntelText, termVariants, topicBank, topicOwningVariant } from './topics.js';

// 卷宗在浏览器里完成派生：词频、来源网络、桑基图和筛选都从同一份原始报告计算，
// 这样新增案件时只需补数据，不必手写每种图表的节点和边。
export function reportsWithinCutoff(caseData) {
  const cutoff = caseData.cutoff;
  return caseData.reports.filter(report => !cutoff || String(report.received) <= cutoff);
}

export function lateReports(caseData) {
  const cutoff = caseData.cutoff;
  return caseData.reports.filter(report => cutoff && String(report.received) > cutoff);
}

export function reportIsLate(caseData, report) {
  return Boolean(caseData.cutoff && String(report.received) > caseData.cutoff);
}

export function reportLagHours(report) {
  const eventTime = Date.parse(report.eventTime);
  const received = Date.parse(report.received);
  if (!Number.isFinite(eventTime) || !Number.isFinite(received)) return null;
  return Math.max(0, Math.round((received - eventTime) / 3600000));
}

export function formatLag(report) {
  const hours = reportLagHours(report);
  if (hours == null) return '时间未知';
  if (hours < 1) return '不到 1 小时';
  if (hours < 24) return hours + ' 小时';
  return Math.round(hours / 24) + ' 天';
}

// 报告正文才是词频的真实来源。策展关键词只用来提供实体名和语气，
// 不再直接累加，否则每个标签只出现一次，词云就失去统计意义。
export function wordStats(reports) {
  const rows = reports.map(report => ({
    report,
    text: normalizeIntelText(report.text),
    keywords: (report.keywords ?? []).map(keyword => ({
      text: normalizeIntelText(keyword.text),
      raw: String(keyword.text ?? '').trim(),
      tone: keyword.tone ?? 'neutral'
    }))
  }));
  const entries = new Map();

  function addEntry(text, tone, entity) {
    const variants = termVariants(text).map(normalizeIntelText).filter(Boolean);
    if (!variants.length) return;
    const matched = rows.filter(row =>
      variants.some(variant => row.text.includes(variant)) ||
      row.keywords.some(keyword => variants.includes(keyword.text)));
    // 只保留跨报告复现的词：一份报告里再重要的词也不构成“高频”。
    if (matched.length < 2) return;
    const existing = entries.get(text);
    const next = existing ?? { text, count: 0, weight: 0, tone: tone ?? 'neutral', entity };
    next.count = Math.max(next.count, matched.length);
    next.weight = next.count;
    if (existing && existing.tone === 'neutral' && tone && tone !== 'neutral') next.tone = tone;
    entries.set(text, next);
  }

  for (const topic of topicBank) addEntry(topic.label, topic.tone, false);

  const entityTone = new Map();
  for (const row of rows) {
    for (const keyword of row.keywords) {
      if (!keyword.raw) continue;
      // 已经被主题词覆盖的写法不再单独成词，避免“航母”和“海军舰艇”同时挤进词云。
      if (topicOwningVariant(keyword.raw)) continue;
      const tone = entityTone.get(keyword.raw);
      if (!tone || (tone === 'neutral' && keyword.tone !== 'neutral')) entityTone.set(keyword.raw, keyword.tone);
    }
  }
  for (const [text, tone] of entityTone) addEntry(text, tone, true);

  return [...entries.values()].sort((left, right) =>
    right.weight - left.weight ||
    Number(right.entity) - Number(left.entity) ||
    left.text.localeCompare(right.text));
}

function reportContainsWord(report, word) {
  if (!word) return true;
  const variants = termVariants(word).map(normalizeIntelText).filter(Boolean);
  if (!variants.length) return true;
  if (variants.some(variant => normalizeIntelText(report.text).includes(variant))) return true;
  return (report.keywords ?? []).some(keyword => variants.includes(normalizeIntelText(keyword.text)));
}

export function reportMatches(report, {
  sourceId = '', word = '', stance = 'all', verification = 'all', lateOnly = false, caseData = null
} = {}) {
  if (sourceId && report.sourceId !== sourceId) return false;
  if (stance !== 'all' && report.stance !== stance) return false;
  if (verification === 'verified' && !report.verified) return false;
  if (verification === 'unverified' && report.verified) return false;
  if (lateOnly && !reportIsLate(caseData ?? {}, report)) return false;
  return reportContainsWord(report, word);
}

// 词云只回答“出现了什么”，矩阵进一步回答“是谁在反复说”。
// 行是高频主题，列是来源，格值是包含该主题的报告数。
export function wordSourceMatrix(words, reports, sources) {
  const columns = sources.map(source => ({ id: source.id, name: source.name, type: source.type }));
  const rows = words.map(word => {
    const counts = sources.map(source => reports.filter(report =>
      report.sourceId === source.id && reportContainsWord(report, word.text)).length);
    return { word: word.text, tone: word.tone, counts };
  }).filter(row => row.counts.some(Boolean));
  return { columns, rows };
}

export function buildNetwork(caseData, reports) {
  const categories = [
    { name: '来源', itemStyle: { color: '#6fd0ec' } },
    { name: '报告', itemStyle: { color: '#e0b06a' } },
    { name: '综合研判', itemStyle: { color: '#f2f8ff' } },
    { name: '决策建议', itemStyle: { color: '#9fd18a' } }
  ];
  const nodes = [];
  const links = [];
  const reportsBySource = new Map();
  for (const report of reports) {
    reportsBySource.set(report.sourceId, (reportsBySource.get(report.sourceId) ?? 0) + 1);
  }
  for (const source of caseData.sources) {
    const count = reportsBySource.get(source.id) ?? 0;
    nodes.push({
      id: 'source-' + source.id,
      name: source.name,
      category: 0,
      symbolSize: 20 + Math.min(22, count * 6),
      sourceId: source.id,
      value: count,
      itemStyle: { borderColor: sourceTypeMeta[source.type]?.color ?? '#6fd0ec', borderWidth: 2 }
    });
  }
  nodes.push({ id: 'assessment', name: '综合研判', category: 2, symbolSize: 58, value: caseData.assessment.grade });
  for (const report of reports) {
    nodes.push({
      id: 'report-' + report.id,
      name: report.label,
      category: 1,
      symbolSize: 11 + Math.min(9, (report.keywords?.length ?? 0) * 3),
      reportId: report.id,
      value: report.grade,
      itemStyle: { color: stanceMeta[report.stance]?.color ?? '#93a9ba' }
    });
    links.push({
      source: 'source-' + report.sourceId,
      target: 'report-' + report.id,
      value: 1,
      lineStyle: { color: sourceTypeMeta[caseData.sources.find(item => item.id === report.sourceId)?.type]?.color ?? '#5b7f96', width: 1.2, opacity: 0.55 }
    });
    links.push({
      source: 'report-' + report.id,
      target: 'assessment',
      value: 1,
      lineStyle: { color: stanceMeta[report.stance]?.color ?? '#93a9ba', width: report.stance === 'contradicts' ? 2 : 1.2, opacity: 0.62, type: report.stance === 'contradicts' ? 'dashed' : 'solid' }
    });
  }
  for (const decision of caseData.decisions) {
    nodes.push({
      id: 'decision-' + decision.id,
      name: decision.label,
      category: 3,
      symbolSize: decision.recommended ? 34 : 25,
      decisionId: decision.id,
      value: decision.support,
      itemStyle: { borderColor: decision.recommended ? '#f2f8ff' : '#5b7f96', borderWidth: decision.recommended ? 2 : 1 }
    });
    links.push({
      source: 'assessment',
      target: 'decision-' + decision.id,
      value: Math.max(1, decision.support),
      lineStyle: { color: '#7fa9bd', width: Math.max(1, decision.support), opacity: 0.45 }
    });
  }
  return { categories, nodes, links };
}

export function buildSankey(caseData, reports) {
  const typeCounts = new Map();
  for (const report of reports) {
    const source = caseData.sources.find(item => item.id === report.sourceId);
    const type = source?.type ?? 'OSINT';
    typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
  }
  const nodes = [];
  const links = [];
  for (const [type, count] of typeCounts) {
    const meta = sourceTypeMeta[type] ?? sourceTypeMeta.OSINT;
    nodes.push({ name: meta.label, itemStyle: { color: meta.color }, depth: 0, value: count });
    links.push({ source: meta.label, target: '综合研判', value: count });
  }
  nodes.push({ name: '综合研判', itemStyle: { color: '#e8f5ff' }, depth: 1 });
  for (const decision of caseData.decisions) {
    nodes.push({ name: decision.label, itemStyle: { color: decision.recommended ? '#9fd18a' : '#5f8296' }, depth: 2 });
    links.push({ source: '综合研判', target: decision.label, value: Math.max(1, decision.support) });
  }
  return { nodes, links };
}

export function scenarioImpactScore(value) {
  if (value === 'high') return 3;
  if (value === 'medium') return 2;
  return 1;
}

export function scenarioImpactLabel(value) {
  return { high: '高影响', medium: '中影响', low: '低影响' }[value] ?? '未评估';
}

export function wordTone(value) {
  return wordToneMeta[value] ?? wordToneMeta.neutral;
}
