import test from 'node:test';
import assert from 'node:assert/strict';
import { intelCases } from '../src/data/intel/index.js';
import { validateIntelCase, validateIntelCases } from '../src/data/schemas/intel.js';

test('所有情报卷宗都通过结构校验', () => {
  assert.equal(validateIntelCases(intelCases).length, intelCases.length);
});

test('重复 ID 会被拒绝', () => {
  const broken = structuredClone(intelCases[0]);
  broken.indicators[1].id = broken.indicators[0].id;
  assert.throws(() => validateIntelCase(broken), /重复 ID/);
});

test('情景概率合计不为 100 会被拒绝', () => {
  const broken = structuredClone(intelCases[0]);
  broken.scenarios[0].probability += 7;
  assert.throws(() => validateIntelCase(broken), /情景概率合计/);
});

test('报告引用不存在的来源会被拒绝', () => {
  const broken = structuredClone(intelCases[0]);
  broken.reports[0].sourceId = 'missing-source';
  assert.throws(() => validateIntelCase(broken), /不存在的来源/);
});

test('缺少推荐方案会被拒绝', () => {
  const broken = structuredClone(intelCases[0]);
  broken.decisions = broken.decisions.map(decision => ({ ...decision, recommended: false }));
  assert.throws(() => validateIntelCase(broken), /至少需要一个推荐方案/);
});
