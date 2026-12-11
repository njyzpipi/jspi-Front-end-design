import assert from 'node:assert/strict';
import test from 'node:test';
import { countryProfile, profileForFeature } from '../src/data/countries.js';

test('country profiles resolve the government and faction for the selected month', () => {
  const germany1938 = countryProfile('Germany (Prussia)', '1938-04');
  assert.equal(germany1938.period.leader, '阿道夫·希特勒');
  assert.equal(germany1938.faction, 'axis');
  assert.equal(germany1938.shifted, false);

  const germany1945 = countryProfile('Germany (Prussia)', '1945-06');
  assert.equal(germany1945.period.government, '盟军占领');
  assert.equal(germany1945.faction, 'allies');
  assert.equal(germany1945.shifted, true);

  const france1941 = countryProfile('France', '1941-01');
  assert.equal(france1941.period.government, '维希法国');
  assert.equal(france1941.faction, 'neutral');
});

test('major country loss ranges are present and ordered', () => {
  for (const name of ['Germany (Prussia)', 'Poland', 'China', 'Russia (Soviet Union)', 'Japan', 'Yugoslavia']) {
    const profile = countryProfile(name, '1944-06');
    assert.ok(profile, name);
    assert.equal(profile.losses.length, 2, name);
    assert.ok(profile.losses[0] <= profile.losses[1], name);
    assert.ok(profile.losses[0] > 0, name);
    assert.ok(profile.lossNote.length > 10, name);
  }
});

test('unknown features fall back to geometry-derived faction', () => {
  const profile = profileForFeature('Aden', '1940-06');
  assert.equal(profile.nameZh, null);
  assert.equal(profile.faction, 'neutral');
  assert.ok(profile.factionLabel);
});
