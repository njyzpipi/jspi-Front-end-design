import assert from 'node:assert/strict';
import test from 'node:test';
import { countryStats, countryStatsFor, focusState, statSources } from '../src/data/countryStats.js';

const branches = new Set(['政治', '外交', '军事', '经济', '科技']);
const entries = Object.entries(countryStats);

test('country stats cover the major belligerents with all three dossier sections', () => {
  assert.ok(entries.length >= 35, `only ${entries.length} countries`);
  for (const name of ['Germany (Prussia)', 'Russia (Soviet Union)', 'United Kingdom', 'United States of America', 'Japan', 'China', 'France', 'Italy/Sardinia']) {
    const stats = countryStats[name];
    assert.ok(stats, name);
    assert.ok(stats.focusTree.length >= 3, name + ' focus tree');
    assert.ok(stats.economy.metrics.length >= 2, name + ' economy');
    assert.ok(stats.military.personnel, name + ' personnel');
  }
});

test('every focus entry has a valid branch, ordered date window and effect', () => {
  for (const [name, stats] of entries) {
    const ids = new Set();
    for (const focus of stats.focusTree) {
      assert.match(focus.id, /^[a-z0-9-]+$/, `${name}/${focus.id}`);
      assert.ok(!ids.has(focus.id), `${name} duplicate focus ${focus.id}`);
      ids.add(focus.id);
      assert.ok(branches.has(focus.branch), `${name}/${focus.id} branch ${focus.branch}`);
      assert.match(focus.from, /^\d{8}$/);
      assert.match(focus.to, /^\d{8}$/);
      assert.ok(focus.from <= focus.to, `${name}/${focus.id} window`);
      assert.ok(focus.name && focus.effect, `${name}/${focus.id} copy`);
    }
  }
});

test('economy metrics keep numeric 1939/1944 values or share one qualitative unit', () => {
  for (const [name, stats] of entries) {
    assert.ok(stats.economy.metrics.length >= 2, name);
    for (const metric of stats.economy.metrics) {
      assert.ok(metric.label, name);
      assert.ok(metric.unit, `${name}/${metric.label} unit`);
      const values = [metric.v39, metric.v44];
      // 定性条目允许两列都为空，但数值条目必须至少有一个基准年数字。
      assert.ok(values.some(value => typeof value === 'number') || values.every(value => value == null),
        `${name}/${metric.label} values`);
      for (const value of values) assert.ok(value == null || (typeof value === 'number' && value >= 0));
    }
  }
});

test('focusState marks past windows completed, current windows active and future ones locked', () => {
  const focus = { from: '19401218', to: '19410622' };
  assert.equal(focusState(focus, '1940-11'), 'locked');
  assert.equal(focusState(focus, '1940-12'), 'active');
  assert.equal(focusState(focus, '1941-06'), 'active');
  assert.equal(focusState(focus, '1941-07'), 'completed');
  assert.equal(focusState(focus, undefined), 'locked');
});

test('aliases and sources resolve to the same archives', () => {
  assert.equal(countryStatsFor('Rumania'), countryStats.Romania);
  assert.equal(countryStatsFor('German Federal Republic'), countryStats['Germany (Prussia)']);
  assert.equal(countryStatsFor('Atlantis'), null);
  assert.ok(statSources.length >= 2);
  for (const source of statSources) assert.match(source.url, /^https:\/\//);
});
