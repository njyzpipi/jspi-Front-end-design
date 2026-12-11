import test from 'node:test';
import assert from 'node:assert/strict';
import { intelCases } from '../src/data/intel/index.js';
import { reportMatches, wordSourceMatrix } from '../src/data/intel/aggregate.js';

const caseData = intelCases[0];

test('报告筛选可以叠加来源、立场、印证状态与关键词', () => {
  const report = caseData.reports[0];
  assert.equal(reportMatches(report, { caseData }), true);
  assert.equal(reportMatches(report, { sourceId: report.sourceId, caseData }), true);
  assert.equal(reportMatches(report, { sourceId: 'another-source', caseData }), false);
  assert.equal(reportMatches(report, { stance: report.stance, caseData }), true);
  assert.equal(reportMatches(report, { stance: report.stance === 'supports' ? 'contradicts' : 'supports', caseData }), false);
  assert.equal(reportMatches(report, { verification: report.verified ? 'verified' : 'unverified', caseData }), true);
  assert.equal(reportMatches(report, { verification: report.verified ? 'unverified' : 'verified', caseData }), false);
});

test('仅看截止后报告时排除战时报告', () => {
  const wartime = caseData.reports.find(report => !report.cutoff || report.received <= caseData.cutoff);
  const late = caseData.reports.find(report => report.received > caseData.cutoff);
  assert.ok(wartime);
  assert.equal(reportMatches(wartime, { lateOnly: true, caseData }), false);
  if (late) assert.equal(reportMatches(late, { lateOnly: true, caseData }), true);
});

test('主题来源矩阵的列与来源顺序一致，格值不超过报告总数', () => {
  const words = [{ text: '航母', weight: 3, tone: 'threat' }, { text: '护航', weight: 2, tone: 'neutral' }];
  const matrix = wordSourceMatrix(words, caseData.reports, caseData.sources);
  assert.equal(matrix.columns.length, caseData.sources.length);
  assert.ok(matrix.rows.length >= 1);
  for (const row of matrix.rows) {
    assert.equal(row.counts.length, caseData.sources.length);
    for (const count of row.counts) {
      assert.ok(count >= 0 && count <= caseData.reports.length);
    }
    assert.ok(row.counts.some(Boolean));
  }
});
