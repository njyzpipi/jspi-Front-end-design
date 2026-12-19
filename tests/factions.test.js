import assert from 'node:assert/strict';
import test from 'node:test';
import { atlasCountryFactions, atlasFaction, atlasFactionMeta, compactDate, factionColor, factionLabel } from '../assets/world/historical/factions.js';

test('faction periods follow historical switches', () => {
  assert.equal(atlasFaction('Germany (Prussia)', '1938-04-30'), 'axis');
  assert.equal(atlasFaction('Germany (Prussia)', '1945-06-30'), 'allies');
  assert.equal(atlasFaction('Italy/Sardinia', '1943-08-31'), 'axis');
  assert.equal(atlasFaction('Italy/Sardinia', '1943-11-30'), 'allies');
  assert.equal(atlasFaction('Rumania', '1944-07-31'), 'axis');
  assert.equal(atlasFaction('Rumania', '1944-09-30'), 'allies');
  assert.equal(atlasFaction('Finland', '1941-07-31'), 'axis');
  assert.equal(atlasFaction('Finland', '1944-10-31'), 'neutral');
  assert.equal(atlasFaction('Russia (Soviet Union)', '1944-06-30'), 'comintern');
  assert.equal(atlasFaction('Switzerland', '1944-06-30'), 'neutral');
});

test('every faction has a label and color', () => {
  for (const code of new Set(Object.values(atlasCountryFactions).flat().map(period => period[2]))) {
    assert.ok(atlasFactionMeta[code], code);
    assert.match(factionColor(code), /^#[0-9a-f]{6}$/i);
    assert.ok(factionLabel(code).length > 0);
  }
});

test('compactDate handles month ends and already compact dates', () => {
  assert.equal(compactDate('1944-02'), '19440201');
  assert.equal(compactDate('1944-02', true), '19440229');
  assert.equal(compactDate('1944-06-06'), '19440606');
  assert.equal(compactDate('19440606'), '19440606');
});
