import { readFileSync } from 'node:fs';
import { reports } from '../src/data/reports.js';

const read = name => JSON.parse(readFileSync(new URL('../data/dataset/' + name + '.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''));
const by = (rows, key) => new Map(rows.map(row => [row[key], row]));
const unique = values => [...new Set(values.filter(Boolean))];
const day = value => /^\d{4}-\d{2}-\d{2}(?:$|T)/.test(value ?? '') && Number.isFinite(Date.parse(value)) ? value.slice(0, 10) : null;
// Curated links join explicitly matched historical records by stable ID.
const aliases = new Map(Object.entries({
  'china-012': 'wa-battle_of_wuhan_b',
  'china-001': 'wa-marco_polo_bridge_incident_b',
  'WWII-1937-01': 'wa-marco_polo_bridge_incident_b',
  'WWII-1939-05': 'wa-soviet_invasion_of_poland_b',
  'WWII-1940-03': 'wa-battle_of_dunkirk_b',
  'WWII-1941-03': 'wa-siege_of_leningrad_b',
  'WWII-1941-04': 'wa-pearl_b',
  'WWII-1942-02': 'wa-midway_b',
  'WWII-1942-03': 'wa-guadalcanal_b',
  'WWII-1942-04': 'wa-battle_of_stalingrad_b',
  'WWII-1942-05': 'cdb-387',
  'WWII-1944-01': 'wa-normandy_b',
  'WWII-1944-05': 'wa-bulge_b',
  'WWII-1945-03': 'wa-battle_of_berlin_b'
}));
const canonical = id => aliases.get(id) ?? id;
const regionAliases = { 'western-europe': 'western_front', 'eastern-europe': 'eastern_front', 'asia-pacific': 'pacific', africa: 'mediterranean' };
const tags = { battle: '战役', operation: '行动', intel: '情报', featured: '精选事件' };

export function buildOrbitData() {
  const battles = by(read('battles'), 'id');
  const processes = by(read('battle_processes'), 'battle_id');
  const operations = by(read('operations'), 'slug');
  const intel = by(read('intel_events'), 'slug');
  const countries = by(read('countries'), 'code');
  const theaters = by(read('theaters'), 'slug');
  const sources = by(read('sources'), 'slug');
  const people = by([...read('people'), ...read('leaders')], 'slug');
  const weapons = by(read('weapons'), 'slug');
  const timeline = by(read('timeline'), 'id');
  const battleProcesses = by(read('battle_processes'), 'battle_id');
  const battleNames = [];
  const normalizeBattleName = value => String(value ?? '').toLowerCase()
    .normalize('NFD').replace(/\p{Diacritic}/gu, '')
    .replace(/[^\p{Letter}\p{Number}]+/gu, '_').replace(/^_|_$/g, '');
  for (const battle of battles.values()) {
    battleNames.push({ id: battle.id, names: [battle.id, battle.title, battle.nameZh, ...(battle.aliases ?? [])] });
  }
  for (const process of battleProcesses.values()) {
    battleNames.push({ id: process.battle_id, names: [process.name, process.nameZh] });
  }
  const featured = new Map(reports.map(report => [canonical(report.id), report]));
  const flow = read('intel_flow').map(row => ({
    ...row,
    relatedBattles: row.relatedBattles.map(canonical),
    theaters: unique([...row.relatedBattles, ...row.relatedIntel].map(id => timeline.get(id)?.theater))
  }));
  const files = new Map();
  const events = [];

  function sourcesForBattles(ids) {
    const refs = ids.flatMap(id => battles.get(canonical(id))?.sourceRefs ?? []);
    return [...new Map(refs.map(ref => {
      const source = sources.get(ref);
      return source ? [ref, { title: source.title, url: source.url, sourceType: source.sourceType }] : null;
    }).filter(Boolean)).values()];
  }

  function resolveBattleNames(names) {
    return unique(names.flatMap(rawName => {
      const name = normalizeBattleName(String(rawName).replaceAll('*', ''));
      if (!name) return [];
      const exact = battleNames.filter(item => item.names.some(candidate => normalizeBattleName(candidate) === name));
      if (exact.length) return exact.map(item => item.id);
      const partial = battleNames.filter(item => item.names.some(candidate => {
        const normalized = normalizeBattleName(candidate);
        return normalized.length >= 4 && (normalized.includes(name) || name.includes(normalized));
      }));
      return unique(partial.map(item => item.id));
    }));
  }

  function add(row, value, kind, dossier, alternatives = []) {
    const report = featured.get(row.id);
    const process = dossier.process;
    const period = process?.source === 'curated' ? process.period : null;
    const time = day(period?.start) ?? day(alternatives[0]?.dateStart) ?? day(value.dateStart) ?? day(row.date);
    const end = day(period?.end) ?? day(alternatives[0]?.dateEnd) ?? day(value.dateEnd) ?? time;
    const title = report?.title ?? process?.nameZh ?? row.nameZh ?? row.title;
    const regionId = row.theater ?? regionAliases[report?.regionId] ?? 'unclassified';
    const regionLabel = theaters.get(regionId)?.nameZh ?? report?.regionLabel ?? '未分类战区';
    const sides = value.belligerents ?? [];
    const actors = unique([...(report?.actors ?? []), ...(row.countries ?? []).map(code => countries.get(code)?.nameZh ?? code), ...sides.map(side => side.rawSide)]);
    const factions = unique([...(row.factions ?? []), ...(row.countries ?? []).map(code => countries.get(code)?.faction),
      ...sides.map(side => ({ Allies: 'allies', Axis: 'axis' })[side.rawSide])]);
    const search = unique([title, row.title, row.nameZh, process?.name, report?.city, report?.place, value.location,
      ...(value.aliases ?? []), ...alternatives.flatMap(item => [item.title, item.nameZh, ...(item.aliases ?? [])])]).join(' ').toLowerCase();
    const { lng, lat, precision } = row.coords ?? {};
    const coords = Number.isFinite(lng) && Math.abs(lng) <= 180 && Number.isFinite(lat) && Math.abs(lat) <= 90 ? [lng, lat] : report?.coords ?? null;
    if (!time) throw new Error('Missing date for ' + row.id);
    const citations = [value, ...alternatives].flatMap(item => [
      ...(item.sources ?? []).filter(source => typeof source === 'string').map(title => ({ title })),
      ...(item.sourceRefs ?? []).map(slug => sources.get(slug)).filter(Boolean).map(({ title, url }) => ({ title, url })),
      ...[item.links?.url].filter(Boolean).map(url => ({ title: item.title + ' · The War Atlas', url }))
    ]);
    if (report?.source) citations.unshift({ title: report.source, url: report.sourceUrl });
    const uniqueCitations = [...by(citations, 'title').values()];
    events.push({ id: row.id, kind, title, time, end: end >= time ? end : time, timestamp: time + 'T12:00:00Z',
      type: report?.type ?? (kind === 'intel' ? 'political' : 'military'), tag: tags[kind], regionId, regionLabel,
      factions, actors, coords, precision, place: report?.place ?? value.location ?? regionLabel, city: report?.city ?? title,
      search, featured: Boolean(report), sourceCount: uniqueCitations.length || 1,
      sourceKind: uniqueCitations[0]?.title ?? regionLabel, sources: uniqueCitations });
    const commanders = unique([value, ...alternatives].flatMap(item => [
      ...(item.commanders ?? []), ...(item.belligerents ?? []).flatMap(side => Array.isArray(side.commanders) ? side.commanders : [])
    ].map(person => typeof person === 'string' ? person : person.slug ?? person.name)));
    files.set('dossiers/' + encodeURIComponent(row.id) + '.json', {
      ...dossier, featured: report, alternatives, citations: uniqueCitations,
      people: commanders.map(slug => {
        const person = people.get(slug);
        return person ? { name: person.nameZh ?? person.name, url: person.url ?? (person.wikidataQid ? 'https://www.wikidata.org/wiki/' + person.wikidataQid : null) } : { name: slug };
      }),
      weapons: Object.entries(process?.weapons_comparison ?? {}).flatMap(([side, items]) => items.map(item => ({ ...item, side, equipment: weapons.get(item.weapon) }))),
      intelligence: flow.filter(item => item.relatedBattles.includes(row.id) || item.relatedIntel.includes(row.id))
    });
  }

  const alternateBattles = new Map();
  for (const [id, target] of aliases) {
    if (!battles.has(target)) throw new Error('Unresolved alias ' + id + ' → ' + target);
    if (battles.has(id)) alternateBattles.set(target, [...(alternateBattles.get(target) ?? []), battles.get(id)]);
  }
  for (const battle of battles.values()) {
    if (canonical(battle.id) !== battle.id) continue;
    const alternatives = alternateBattles.get(battle.id) ?? [];
    add(timeline.get(battle.id), battle, 'battle', { battle, process: processes.get(battle.id) }, alternatives);
  }
  for (const row of timeline.values()) {
    if (row.type === 'operation') add(row, operations.get(row.id), 'operation', { operation: operations.get(row.id) });
    if (row.type === 'intel') add(row, intel.get(row.id), 'intel', { intel: intel.get(row.id) });
  }
  for (const report of reports) {
    if (canonical(report.id) === report.id) add({ id: report.id, title: report.title, date: report.time }, {}, 'featured', {});
  }
  files.set('intelligence.json', { flow, intel: [...intel.values()] });
  files.set('frontlines.json', read('frontlines').map(front => ({
    ...front,
    segments: front.segments.map(segment => {
      const battleIds = resolveBattleNames(segment.keyBattles ?? []);
      return {
        ...segment,
        battleIds,
        sources: sourcesForBattles(battleIds),
        evidence: segment.source === 'interpolated'
          ? '由相邻历史锚点逐月插值，仅供战线趋势浏览'
          : '项目整理的历史战线节点，关联战役史料列于详情'
      };
    })
  })));
  files.set('tracks.json', [...read('army_groups'), ...read('units')].map(unit => ({
    slug: unit.slug,
    name: unit.nameZh ?? unit.name,
    faction: unit.faction,
    period: unit.period,
    path: unit.path,
    sources: sourcesForBattles(resolveBattleNames(unit.battles ?? [])),
    theaters: unique([unit.theater, ...resolveBattleNames(unit.battles ?? []).map(id => timeline.get(id)?.theater)])
  })));
  events.sort((left, right) => left.time.localeCompare(right.time) || left.id.localeCompare(right.id));
  const index = { events, theaters: [...theaters.values()].map(({ slug, nameZh }) => ({ value: slug, label: nameZh })),
    firstMonth: events[0].time.slice(0, 7), lastMonth: events.reduce((max, event) => event.end > max ? event.end : max, '').slice(0, 7) };
  return { index, files };
}

export function orbitDataPlugin() {
  const { index, files } = buildOrbitData();
  const id = '\0virtual:orbit-index';
  return {
    name: 'orbit-data',
    resolveId(request) { return request === 'virtual:orbit-index' ? id : null; },
    load(request) { return request === id ? 'export default ' + JSON.stringify(index) : null; },
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const prefix = '/orbit-data/';
        if (!request.url?.startsWith(prefix)) return next();
        const key = request.url.slice(prefix.length).split('?')[0];
        if (!files.has(key)) {
          response.statusCode = 404;
          return response.end();
        }
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        response.end(JSON.stringify(files.get(key)));
      });
    },
    generateBundle() {
      for (const [fileName, data] of files) {
        this.emitFile({ type: 'asset', fileName: 'orbit-data/' + fileName, source: JSON.stringify(data) });
      }
    }
  };
}
