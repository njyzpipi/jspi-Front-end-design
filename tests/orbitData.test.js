import assert from 'node:assert/strict';
import test from 'node:test';
import { buildOrbitData } from '../scripts/orbit-data.js';

const { index, files } = buildOrbitData();
const byId = new Map(index.events.map(event => [event.id, event]));
const dossier = id => files.get('dossiers/' + id + '.json');

test('each event has a stable dossier and a valid time and coordinate contract', () => {
  assert.equal(byId.size, index.events.length);
  assert.equal(index.events.filter(event => event.featured).length, 44);
  assert.equal(index.firstMonth, '1937-01');
  assert.equal(index.lastMonth, '1945-11');
  // 档案区间从 1937 年开始，1931–1936 年的战前事件不进入索引。
  assert.ok(index.events.every(event => event.time >= '1937-01-01'));
  for (const event of index.events) {
    assert.ok(dossier(event.id), event.id);
    assert.match(event.time, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(event.end >= event.time);
    assert.ok(!event.coords || (Math.abs(event.coords[0]) <= 180 && Math.abs(event.coords[1]) <= 90));
  }
});

test('events expose a bilingual title when an English original exists', () => {
  const normandy = byId.get('wa-normandy_b');
  assert.match(normandy.titleEn, /Normandy/i);
  assert.notEqual(normandy.titleEn, normandy.title);
  const withEnglish = index.events.filter(event => event.titleEn && event.titleEn !== event.title);
  assert.ok(withEnglish.length > 600);
  for (const event of withEnglish) assert.match(event.titleEn, /[A-Za-z]/);
  // 所有事件都有中文主标题和英文副标题；英文原名也保留在搜索别名中。
  for (const event of index.events) {
    assert.match(event.title, /[一-鿿]/, event.id);
    assert.match(event.titleEn, /[A-Za-z]/, event.id);
  }
});

test('dimensions regroup events into logistics, naval, home-front and civilian lenses', () => {
  const dimensions = files.get('dimensions.json').dimensions;
  assert.deepEqual(dimensions.map(item => item.id), ['logistics', 'naval', 'homeFront', 'civilian']);
  for (const dimension of dimensions) {
    assert.ok(dimension.count > 10, dimension.id);
    assert.equal(dimension.events.length, dimension.count);
    for (const event of dimension.events) {
      assert.ok(byId.has(event.id), dimension.id + ' unknown ' + event.id);
      assert.ok(event.time >= index.firstMonth + '-01' && event.time <= index.lastMonth + '-31', event.id);
    }
  }
  const naval = dimensions.find(item => item.id === 'naval');
  assert.ok(naval.events.some(event => event.id === 'wa-midway_b'));
  const civilian = dimensions.find(item => item.id === 'civilian');
  assert.ok(civilian.events.length > 20);
});

test('Normandy combines the featured report, curated phases and linked evidence', () => {
  const event = byId.get('wa-normandy_b');
  assert.equal(event.time, '1944-06-06');
  assert.equal(event.end, '1944-08-30');
  assert.equal(event.featured, true);
  assert.equal(byId.has('WWII-1944-01'), false);
  const archive = dossier(event.id);
  assert.equal(archive.process.source, 'curated');
  assert.equal(archive.battle.result.outcome, 'allied_victory');
  assert.ok(archive.battle.intensity > 0);
  assert.ok(archive.people.every(person => person.slug));
  assert.ok(archive.people.some(person => person.side === 'Allies'));
  assert.ok(archive.weapons.length > 0);
  assert.ok(archive.citations.some(source => source.url?.includes('nationalww2museum.org')));
  assert.ok(archive.intelligence.some(item => item.intel.includes('加莱')));
  assert.ok(!event.actors.includes('Allies') && event.actors.includes('盟军'));
  assert.equal(new Set(event.actors).size, event.actors.length);
});

test('featured military events borrow the correct battle dossier without losing their own dates', () => {
  const france = dossier('WWII-1940-02');
  assert.equal(france.battle.id, 'fall_gelb');
  assert.equal(france.battle.belligerents.length, 2);
  assert.ok(france.battle.belligerents.every(side => Number.isFinite(side.strengthLow) && Number.isFinite(side.casualtiesLow)));
  assert.ok(france.citations.some(source => source.url?.includes('Battle_of_France')));

  const surrender = byId.get('WWII-1943-01');
  assert.equal(surrender.time, '1943-02-02');
  assert.equal(surrender.end, '1943-02-02');
  assert.equal(dossier('WWII-1943-01').battle.id, 'wa-battle_of_stalingrad_b');

  const norway = dossier('WWII-1940-01');
  assert.equal(norway.battle.id, 'wa-norwegian_campaign_b');
  assert.ok(norway.battle.belligerents.length >= 2);

  const barbarossa = dossier('WWII-1941-02');
  assert.equal(barbarossa.battle.id, 'wa-operation_barbarossa_b');
  assert.ok(barbarossa.battle.belligerents.every(side => Number.isFinite(side.strengthLow)));
});

test('curated battle overrides fill formerly blank strength and casualty ranges', () => {
  const marco = dossier('wa-marco_polo_bridge_incident_b').battle;
  assert.equal(marco.belligerents.length, 2);
  assert.ok(marco.belligerents.every(side => Number.isFinite(side.casualtiesLow)));
  assert.ok(marco.belligerents.every(side => side.casualtiesHigh >= side.casualtiesLow));

  const taranto = dossier('wa-battle_of_taranto_b').battle;
  assert.ok(taranto.belligerents.some(side => side.country.name === 'United Kingdom' && side.casualtiesLow === 2));
  assert.ok(taranto.belligerents.some(side => side.country.name === 'Italy' && side.casualtiesHigh === 659));

  for (const id of ['wa-battle_of_south_henan_b', 'china-037', 'china-039', 'wa-courland_pocket_b']) {
    const battle = dossier(id).battle;
    assert.ok(battle.belligerents.length >= 2, id);
    for (const side of battle.belligerents) {
      assert.ok(Number.isFinite(side.strengthLow) && Number.isFinite(side.strengthHigh), id + ' strength');
      assert.ok(Number.isFinite(side.casualtiesLow) && Number.isFinite(side.casualtiesHigh), id + ' casualties');
      assert.ok(side.strengthHigh >= side.strengthLow, id + ' strength order');
      assert.ok(side.casualtiesHigh >= side.casualtiesLow, id + ' casualty order');
    }
  }
});

test('naval battles show ship counts instead of pretending they are troops', () => {
  for (const [id, alliedShips, axisShips] of [
    ['pac-002', 14, 18],
    ['pac-004', 24, 27],
    ['pac-014', 101, 54],
    ['pac-016', 40, 14],
    ['pac-020', 55, 10]
  ]) {
    const battle = dossier(id).battle;
    assert.equal(battle.strengthUnit, '艘', id);
    const allies = battle.belligerents.find(side => side.country.faction === 'allies');
    const axis = battle.belligerents.find(side => side.country.faction === 'axis');
    assert.equal(allies.strengthLow, alliedShips, id + ' allied ships');
    assert.equal(axis.strengthLow, axisShips, id + ' axis ships');
  }
  const prokhorovka = dossier('wa-battle_of_prokhorovka_b').battle;
  assert.equal(prokhorovka.strengthUnit, '辆');
  assert.equal(prokhorovka.belligerents.find(side => side.country.faction === 'comintern').strengthLow, 672);
});

test('Chinese and land battle gaps are filled with ordered ranges', () => {
  for (const id of ['china-008', 'china-014', 'china-015', 'china-018', 'china-020', 'china-028', 'china-033']) {
    const battle = dossier(id).battle;
    for (const side of battle.belligerents) {
      assert.ok(Number.isFinite(side.casualtiesLow) && Number.isFinite(side.casualtiesHigh), id + ' casualties');
      assert.ok(side.casualtiesHigh >= side.casualtiesLow, id + ' casualty order');
    }
  }
  const stonne = dossier('wa-battle_of_stonne_b').battle;
  assert.equal(stonne.belligerents.find(side => side.country?.faction === 'allies').strengthLow, 42500);
  assert.equal(stonne.belligerents.find(side => side.rawSide === 'Reich allemand').strengthHigh, 90000);
  const kerch = dossier('wa-kerch_feodosia_landing_operation_b').battle;
  assert.equal(kerch.belligerents.find(side => side.rawSide === 'СССР').strengthLow, 62000);
  assert.ok(kerch.belligerents.some(side => side.country?.faction === 'axis' && side.strengthLow === 25000));
  const bryansk = dossier('wa-battle_of_bryansk_b').battle;
  assert.equal(bryansk.belligerents.find(side => side.country?.faction === 'comintern').strengthLow, 244000);
});

test('Wuhan has one visible entry and keeps both records and the full campaign dates', () => {
  const event = byId.get('wa-battle_of_wuhan_b');
  assert.equal(byId.has('china-012'), false);
  assert.equal(event.time, '1938-06-11');
  assert.equal(event.end, '1938-10-27');
  assert.equal(dossier(event.id).alternatives[0].id, 'china-012');
});

test('coverage.json scores every event and matches its dossier', () => {
  const coverage = files.get('coverage.json');
  assert.equal(coverage.events, index.events.length);
  assert.equal(coverage.entries.length, index.events.length);
  assert.ok(coverage.averageScore > 0 && coverage.averageScore <= 100);
  for (const entry of coverage.entries) {
    assert.ok(entry.score >= 0 && entry.score <= 100, entry.id);
    assert.ok(Number.isInteger(entry.phases) && entry.phases >= 0, entry.id);
    assert.ok(Number.isInteger(entry.citations), entry.id);
  }
  const normandy = coverage.entries.find(entry => entry.id === 'wa-normandy_b');
  assert.ok(normandy.score >= 60);
  assert.equal(dossier('wa-normandy_b').coverage.score, normandy.score);
});

test('replay and intelligence are available as independent assets', () => {
  assert.equal(files.get('frontlines.json').length, 6);
  assert.equal(files.get('tracks.json').length, 69);
  assert.equal(files.get('intelligence.json').flow.length, 55);
  assert.equal(files.get('intelligence.json').intel.length, 49);
  assert.equal(files.get('strategic.json').cities.length, 55);
  assert.equal(files.get('strategic.json').ports.length, 37);
  assert.equal(files.get('strategic.json').operationArrows.length, 24);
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
