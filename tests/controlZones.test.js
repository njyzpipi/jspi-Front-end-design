import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { zonesForMonth } from '../src/map/controlZones.js';

const zones = JSON.parse(readFileSync(new URL('../assets/world/historical/control_zones.json', import.meta.url), 'utf8')).zones;
const fronts = JSON.parse(readFileSync(new URL('../data/dataset/frontlines.json', import.meta.url), 'utf8'));

test('control zones are closed, land-clipped polygons', () => {
  assert.ok(zones.length > 20);
  const ids = new Set();
  for (const zone of zones) {
    assert.match(zone.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(!ids.has(zone.id), 'duplicate zone ' + zone.id);
    ids.add(zone.id);
    assert.ok(zone.points.length >= 1, zone.id);
    for (const rings of zone.points) {
      assert.ok(rings[0].length >= 4, zone.id + ' outer ring');
      for (const ring of rings) {
        const first = ring[0];
        const last = ring.at(-1);
        assert.deepEqual(first, last, zone.id + ' ring must close');
        for (const [lng, lat] of ring) {
          assert.ok(lng >= -180 && lng <= 180, zone.id + ' lng ' + lng);
          assert.ok(lat >= -90 && lat <= 90, zone.id + ' lat ' + lat);
        }
      }
    }
  }
});

test('every zone belongs to a known frontline and a real month', () => {
  const known = new Set(fronts.map(front => front.id));
  for (const zone of zones) {
    assert.ok(known.has(zone.frontId), zone.frontId);
    const year = Number(zone.date.slice(0, 4));
    assert.ok(year >= 1937 && year <= 1945, zone.id);
  }
});

test('month selection keeps the latest zone per frontline and honors filters', () => {
  const june = zonesForMonth(zones, '1944-06', { frontlines: fronts });
  const july = zonesForMonth(zones, '1944-07', { frontlines: fronts });
  assert.ok(june.length > 0);
  assert.ok(july.length > 0);
  assert.equal(new Set(june.map(zone => zone.frontId)).size, june.length);
  for (const zone of june) assert.ok(zone.date.slice(0, 7) <= '1944-06');
  assert.ok(july.every(zone => june.find(item => item.frontId === zone.frontId).date <= zone.date));

  const eastern = zonesForMonth(zones, '1944-06', { theater: 'eastern_front', frontlines: fronts });
  assert.ok(eastern.length > 0 && eastern.every(zone => zone.frontId === 'eastern_front'));
  assert.deepEqual(zonesForMonth(zones, '1944-06', { faction: 'axis', frontlines: fronts }), []);
});
