import assert from 'node:assert/strict';
import test from 'node:test';
import { atlasYearLabel, pointInRings } from '../assets/world/historical/atlas-style.js';
import { changesActiveOn, changesInMonth, czechLands } from '../assets/world/historical/territorial-changes.js';

test('country labels follow the selected historical month', () => {
  assert.equal(atlasYearLabel('France', 1939), '法国');
  assert.equal(atlasYearLabel('France', 1940, 6), '法国');
  assert.equal(atlasYearLabel('France', 1940, 7), '维希法国');
  assert.equal(atlasYearLabel('France', 1943), '维希法国');
  assert.equal(atlasYearLabel('France', 1944), '法国');
});

test('occupation and annexation states replace the sovereign label', () => {
  assert.equal(atlasYearLabel('Germany (Prussia)', 1944), '德国');
  assert.equal(atlasYearLabel('Germany (Prussia)', 1945), '盟占德国');
  assert.equal(atlasYearLabel('Austria', 1938, 2), '奥地利');
  assert.equal(atlasYearLabel('Austria', 1938, 3), '');
  assert.equal(atlasYearLabel('Austria', 1945), '奥地利');
  assert.equal(atlasYearLabel('Poland', 1939), '波兰（被占）');
  assert.equal(atlasYearLabel('Poland', 1945), '波兰');
});

test('countries without a dated label fall back to the caller', () => {
  assert.equal(atlasYearLabel('Sweden', 1942), undefined);
  assert.equal(atlasYearLabel('Japan', 1941), undefined);
});

test('territorial changes activate on their historical date', () => {
  assert.equal(changesActiveOn('19380311').some(change => change.id === 'anschluss'), false);
  assert.equal(changesActiveOn('19380312').some(change => change.id === 'anschluss'), true);
  assert.equal(changesActiveOn('19450508').some(change => change.id === 'anschluss'), true);
  assert.equal(changesInMonth('1939-03').some(change => change.id === 'czech-annexation'), true);
});

test('Czech lands ring contains Prague and excludes Vienna', () => {
  assert.equal(pointInRings(14.42, 50.08, czechLands), true);
  assert.equal(pointInRings(16.37, 48.21, czechLands), false);
});
