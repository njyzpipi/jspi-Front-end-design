import assert from 'node:assert/strict';
import test from 'node:test';
import { atlasYearLabel } from '../assets/world/historical/atlas-style.js';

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
  assert.equal(atlasYearLabel('Austria', 1938), '');
  assert.equal(atlasYearLabel('Austria', 1945), '奥地利');
  assert.equal(atlasYearLabel('Poland', 1939), '波兰（被占）');
  assert.equal(atlasYearLabel('Poland', 1945), '波兰');
});

test('countries without a dated label fall back to the caller', () => {
  assert.equal(atlasYearLabel('Sweden', 1942), undefined);
  assert.equal(atlasYearLabel('Japan', 1941), undefined);
});
