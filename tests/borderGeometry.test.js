import assert from 'node:assert/strict';
import test from 'node:test';
import {
  crossesAntimeridian,
  interpolateLine,
  lineCentroid,
  lineSignature,
  matchBorderLines,
  resampleLine
} from '../src/map/borderGeometry.js';
import { filterLandBordersForChanges } from '../assets/world/historical/atlas-style.js';

test('国界重采样保持端点并返回固定点数', () => {
  const line = [10, 47, 10, 49, 12, 51];
  const sampled = resampleLine(line, 24);
  assert.equal(sampled.length, 48);
  assert.ok(Math.abs(sampled[0] - 10) < 1e-6);
  assert.ok(Math.abs(sampled[1] - 47) < 1e-6);
  assert.ok(Math.abs(sampled.at(-2) - 12) < 1e-6);
  assert.ok(Math.abs(sampled.at(-1) - 51) < 1e-6);
});

test('国界匹配优先保留完全相同的线段', () => {
  const unchanged = [10, 47, 10, 49];
  const previous = [unchanged, [20, 40, 21, 41]];
  const next = [[21, 41, 20, 40], unchanged];
  const result = matchBorderLines(previous, next);
  // 两条线内容相同，但第二条在输入里方向相反，因此哈希只命中第一条；
  // 反向线进入配对并标记 reverse，由调用方在插值前翻转。
  assert.equal(result.kept.length, 1);
  assert.equal(result.pairs.length, 1);
  assert.equal(result.pairs[0].reverse, true);
  assert.equal(result.removed.length, 0);
  assert.equal(result.added.length, 0);
  assert.equal(lineSignature(unchanged), lineSignature([10, 47, 10, 49]));
});

test('移动后的国界会配对并可以逐帧插值', () => {
  const previous = [[10, 47, 10, 49]];
  const next = [[10.5, 47, 10.5, 49]];
  const result = matchBorderLines(previous, next);
  assert.equal(result.pairs.length, 1);
  assert.equal(result.removed.length, 0);
  assert.equal(result.added.length, 0);
  const middle = interpolateLine(resampleLine(result.pairs[0].from, 16), resampleLine(result.pairs[0].to, 16), 0.5);
  assert.ok(Math.abs(middle[0] - 10.25) < 0.01);
});

test('无关的国界不会被强行连成一条线', () => {
  const previous = [[10, 47, 10, 49]];
  const next = [[80, 20, 80, 22]];
  const result = matchBorderLines(previous, next);
  assert.equal(result.pairs.length, 0);
  assert.equal(result.removed.length, 1);
  assert.equal(result.added.length, 1);
});

test('跨国界变更线不做形变，避免绕地球插值', () => {
  const line = [179, 10, -179, 10];
  assert.equal(crossesAntimeridian(line), true);
  const result = matchBorderLines([line], [[179, 10, -179, 10.2]]);
  assert.equal(result.pairs.length, 0);
  assert.equal(result.removed.length, 1);
  assert.equal(result.added.length, 1);
});

test('质心计算与折线方向无关', () => {
  assert.deepEqual(lineCentroid([10, 47, 12, 51]), [11, 49]);
  assert.deepEqual(lineCentroid([12, 51, 10, 47]), [11, 49]);
});

test('德奥合并后过滤掉两国之间的内部国界', () => {
  const features = [
    { name: 'Germany (Prussia)', rings: [[5, 47, 10, 47, 10, 51, 5, 51, 5, 47]] },
    { name: 'Austria', rings: [[10, 47, 17, 47, 17, 51, 10, 51, 10, 47]] }
  ];
  const landBorders = [
    [10, 47, 10, 49, 10, 51],
    [5, 47, 5, 49, 5, 51]
  ];
  assert.equal(filterLandBordersForChanges(landBorders, '19380301', features).length, 2);
  const filtered = filterLandBordersForChanges(landBorders, '19380320', features);
  assert.equal(filtered.length, 1);
  assert.deepEqual(filtered[0], [5, 47, 5, 49, 5, 51]);
});
