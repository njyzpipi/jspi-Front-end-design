import assert from 'node:assert/strict';
import test from 'node:test';
import { buildOrbitData } from '../scripts/orbit-data.js';

const { index, files } = buildOrbitData();
const byId = new Map(index.events.map(event => [event.id, event]));
const dossier = id => files.get('dossiers/' + id + '.json');

test('each event has a stable dossier and a valid time and coordinate contract', () => {
  assert.equal(byId.size, index.events.length);
  assert.equal(index.events.filter(event => event.featured).length, 44);
  assert.equal(index.firstMonth, '1931-09');
  assert.equal(index.lastMonth, '1945-11');
  for (const event of index.events) {
    assert.ok(dossier(event.id), event.id);
    assert.match(event.time, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(event.end >= event.time);
    assert.ok(!event.coords || (Math.abs(event.coords[0]) <= 180 && Math.abs(event.coords[1]) <= 90));
  }
});

test('Normandy combines the featured report, curated phases and linked evidence', () => {
  const event = byId.get('wa-normandy_b');
  assert.equal(event.time, '1944-06-06');
  assert.equal(event.end, '1944-08-30');
  assert.equal(event.featured, true);
  assert.equal(byId.has('WWII-1944-01'), false);
  const archive = dossier(event.id);
  assert.equal(archive.process.source, 'curated');
  assert.ok(archive.citations.some(source => source.url?.includes('nationalww2museum.org')));
  assert.ok(archive.intelligence.some(item => item.intel.includes('加莱')));
});

test('Wuhan has one visible entry and keeps both records and the full campaign dates', () => {
  const event = byId.get('wa-battle_of_wuhan_b');
  assert.equal(byId.has('china-012'), false);
  assert.equal(event.time, '1938-06-11');
  assert.equal(event.end, '1938-10-27');
  assert.equal(dossier(event.id).alternatives[0].id, 'china-012');
});

test('replay and intelligence are available as independent assets', () => {
  assert.equal(files.get('frontlines.json').length, 6);
  assert.equal(files.get('tracks.json').length, 60);
  assert.equal(files.get('intelligence.json').flow.length, 55);
  assert.equal(files.get('intelligence.json').intel.length, 49);
});

test('front replay distinguishes sourced anchors from monthly interpolation and links references', () => {
  const segments = files.get('frontlines.json').flatMap(front => front.segments);
  const curated = segments.find(segment => segment.source === 'curated');
  const citedCurated = segments.find(segment => segment.source === 'curated' && segment.sources.length > 0);
  const interpolated = segments.find(segment => segment.source === 'interpolated');
  assert.ok(curated);
  assert.ok(interpolated);
  assert.match(curated.evidence, /历史战线节点/);
  assert.ok(citedCurated);
  assert.match(interpolated.evidence, /插值/);
  // 正向 sourceRefs 与 sources.json 反向引用合并后，所有可解析战役名都应带史料。
  for (const segment of segments.filter(item => item.source === 'curated' && item.battleIds.length)) {
    assert.ok(segment.sources.length, segment.name ?? segment.keyBattles?.join('、'));
  }
  const sourcedTracks = files.get('tracks.json').filter(unit => unit.sources.length > 0);
  assert.equal(sourcedTracks.length, 58);
  for (const unit of sourcedTracks) {
    assert.ok(unit.sources.every(source => source.title), unit.slug);
  }
});
