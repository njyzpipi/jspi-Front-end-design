import test from 'node:test';
import assert from 'node:assert/strict';
import { intelCases, intelCaseById, intelCaseForEvent } from '../src/data/intel/index.js';
import {
  buildNetwork, buildSankey, formatLag, lateReports, reportIsLate,
  reportMatches, reportsWithinCutoff, scenarioImpactScore, wordStats
} from '../src/data/intel/aggregate.js';

const gradePattern = /^[A-F][1-6]$/;
const stanceValues = new Set(['supports', 'contradicts', 'neutral']);
const sourceTypes = new Set(['SIGINT', 'HUMINT', 'IMINT', 'OSINT', 'POW', 'RESISTANCE']);

test('情报卷宗覆盖多个代表事件并保持稳定索引', () => {
  assert.ok(intelCases.length >= 27, '卷宗数量应达到初版九案的三倍');
  assert.equal(intelCaseById.size, intelCases.length);
  const eventIds = new Set();
  for (const caseData of intelCases) {
    assert.ok(caseData.id);
    assert.ok(caseData.eventIds.length > 0);
    for (const eventId of caseData.eventIds) {
      assert.equal(eventIds.has(eventId), false, 'event id 重复：' + eventId);
      eventIds.add(eventId);
      assert.equal(intelCaseForEvent(eventId)?.id, caseData.id);
    }
  }
});

test('每个卷宗包含完整判断、迹象、来源、报告与决策结构', () => {
  for (const caseData of intelCases) {
    const label = caseData.id;
    assert.ok(caseData.title && caseData.subtitle, label);
    assert.ok(Number.isFinite(Date.parse(caseData.cutoff)), label + ' cutoff');
    assert.match(caseData.assessment.grade, gradePattern, label + ' grade');
    assert.ok(caseData.assessment.probability >= 0 && caseData.assessment.probability <= 100, label + ' probability');
    assert.ok(caseData.indicators.length >= 5, label + ' indicators');
    assert.ok(caseData.sources.length >= 4, label + ' sources');
    assert.ok(caseData.reports.length >= 5, label + ' reports');
    assert.ok(caseData.facilities.length >= 4, label + ' facilities');
    assert.ok(caseData.gaps.length >= 2, label + ' gaps');
    assert.equal(caseData.scenarios.length, 3, label + ' scenarios');
    assert.ok(caseData.decisions.length >= 3, label + ' decisions');
    assert.equal(caseData.decisions.filter(decision => decision.recommended).length, 1, label + ' recommendation');
    assert.ok(caseData.coverage.length >= 4, label + ' coverage');
    assert.ok(caseData.hindsight?.outcome && caseData.hindsight?.lesson, label + ' hindsight');

    const sourceIds = new Set(caseData.sources.map(source => source.id));
    for (const source of caseData.sources) {
      assert.ok(sourceTypes.has(source.type), label + ' source type ' + source.type);
      if (source.coords) {
        assert.ok(Math.abs(source.coords[0]) <= 180 && Math.abs(source.coords[1]) <= 90, label + ' source coords');
      }
    }
    for (const report of caseData.reports) {
      assert.ok(sourceIds.has(report.sourceId), label + ' report source ' + report.sourceId);
      assert.match(report.grade, gradePattern, label + ' report grade');
      assert.ok(stanceValues.has(report.stance), label + ' report stance');
      assert.ok(Date.parse(report.received) >= Date.parse(report.eventTime), label + ' report time ' + report.id);
      assert.ok(report.keywords.length > 0, label + ' keywords ' + report.id);
    }
    for (const facility of caseData.facilities) {
      assert.ok(Math.abs(facility.coords[0]) <= 180 && Math.abs(facility.coords[1]) <= 90, label + ' facility coords');
    }
    const probability = caseData.scenarios.reduce((sum, scenario) => sum + scenario.probability, 0);
    assert.ok(Math.abs(probability - 100) <= 1, label + ' scenario sum ' + probability);
    const within = reportsWithinCutoff(caseData);
    assert.ok(within.length >= 4, label + ' reports within cutoff');
    assert.ok(lateReports(caseData).length >= 1, label + ' late report');
    assert.equal(within.some(report => reportIsLate(caseData, report)), false, label + ' late leakage');
  }
});

test('词频、网络图与流向图从同一份报告派生', () => {
  const fortitude = intelCaseById.get('fortitude-1944');
  const reports = reportsWithinCutoff(fortitude);
  const words = wordStats(reports);
  assert.ok(words.length > 0);
  assert.ok(words.some(word => word.text === '加来'));
  for (let index = 1; index < words.length; index += 1) {
    assert.ok(words[index - 1].weight >= words[index].weight);
  }

  // 词云必须来自跨报告复现的主题，而不是每份报告各自唯一的关键词标签。
  for (const caseData of intelCases) {
    const caseWords = wordStats(reportsWithinCutoff(caseData));
    assert.ok(caseWords.length >= 5, caseData.id + ' word count');
    assert.equal(new Set(caseWords.map(word => word.text)).size, caseWords.length, caseData.id + ' duplicate words');
    for (const word of caseWords) {
      assert.ok(word.count >= 2, caseData.id + ' one-off word ' + word.text);
      assert.ok(Number.isFinite(word.weight) && word.weight > 0, caseData.id + ' weight ' + word.text);
    }
  }
  assert.equal(reportMatches(fortitude.reports[0], { word: '铁路运输' }), true);
  assert.equal(reportMatches(fortitude.reports[2], { word: '铁路运输' }), false);
  assert.equal(reportMatches(fortitude.reports[2], { word: '诺曼底' }), false);

  const network = buildNetwork(fortitude, reports);
  assert.ok(network.nodes.some(node => node.id === 'assessment'));
  assert.ok(network.links.some(link => link.target === 'assessment'));
  assert.equal(network.links.filter(link => link.lineStyle?.type === 'dashed').length > 0, true);

  const sankey = buildSankey(fortitude, reports);
  assert.ok(sankey.nodes.some(node => node.name === '综合研判'));
  assert.ok(sankey.links.every(link => link.value > 0));
  assert.ok(sankey.links.some(link => link.source === '综合研判'));
});

test('时延与情景影响评分处理边界值', () => {
  assert.equal(scenarioImpactScore('high'), 3);
  assert.equal(scenarioImpactScore('medium'), 2);
  assert.equal(scenarioImpactScore('low'), 1);
  const report = { eventTime: '1944-06-04T12:00:00Z', received: '1944-06-04T16:00:00Z' };
  assert.equal(formatLag(report), '4 小时');
  assert.equal(formatLag({ eventTime: '1944-06-04T12:00:00Z', received: '1944-06-06T12:00:00Z' }), '2 天');
});
