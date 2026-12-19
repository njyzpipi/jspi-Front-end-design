const OPERATION_BY_CASE = {
  'barbarossa-1941': 'barbarossa',
  'fall-gelb-1940': 'fall_gelb',
  'normandy-1944': 'overlord',
  'bagration-1944': 'bagration',
  'fortitude-1944': 'fortitude',
  'market-garden-1944': 'market_garden',
  'sicily-1943': 'husky',
  'anzio-1944': 'shingle',
  'bulge-1944': 'bulge',
  'el-alamein-1942': 'el_alamein',
  'torch-1942': 'torch',
  'iwo-jima-1945': 'detachment',
  'okinawa-1945': 'iceberg'
};
const RAILWAY_IDS_BY_OPERATION = {
  barbarossa: ['berlin_moscow', 'moscow_leningrad', 'moscow_stalingrad'],
  fall_gelb: ['berlin_paris'],
  overlord: ['normandy_rail'],
  bagration: ['berlin_moscow'],
  market_garden: ['berlin_paris'],
  husky: ['balkan_trunk'],
  shingle: ['paris_marseille'],
  torch: ['north_africa_coast']
};

const BATTLE_ALIASES = {
  'barbarossa-1941': [
    'wa-battle_of_bialystok_minsk_b', 'wa-battle_of_smolensk_1943_b',
    'wa-battle_of_kiev_b', 'wa-battle_of_moscow_b'
  ],
  'stalingrad-1942': ['wa-battle_of_stalingrad_b'],
  'moscow-1941': ['wa-battle_of_moscow_b'],
  'leningrad-1941': ['wa-siege_of_leningrad_b'],
  'kharkov-1942': ['wa-second_battle_of_kharkov_b'],
  'kursk-1943': ['wa-battle_of_kursk_b', 'wa-kursk_arc_b'],
  'bagration-1944': ['wa-operation_bagration_b'],
  'berlin-1945': ['wa-battle_of_berlin_b'],
  'normandy-1944': ['wa-normandy_b'],
  'bulge-1944': ['wa-bulge_b'],
  'market-garden-1944': ['wa-market_garden_b'],
  'el-alamein-1942': ['wa-second_battle_of_el_alamein_b'],
  'sicily-1943': ['wa-allied_invasion_of_sicily_b'],
  'anzio-1944': ['wa-battle_of_anzio_b'],
  'pearl-harbor-1941': ['wa-pearl_b'],
  'midway-1942': ['wa-midway_b'],
  'guadalcanal-1942': ['wa-guadalcanal_b'],
  'leyte-gulf-1944': ['wa-battle_of_leyte_gulf_b'],
  'okinawa-1945': ['wa-battle_of_okinawa_b'],
  'wuhan-1938': ['wa-battle_of_wuhan_b']
};
const SUPPRESS_ROLLUPS = {
  'pearl-harbor-1941': ['combined_fleet'],
  'midway-1942': ['combined_fleet'],
  'berlin-1945': ['red_army']
};

const EARLY_FORMATION_TYPES = new Set(['army_group', 'front', 'fleet', 'air_fleet', 'air_force']);
const NEXT_FORMATION_TYPES = new Set(['army', 'panzer_group', 'tank_army', 'air_army']);
const FACTION_LABELS = { axis: '轴心国', allies: '盟军', comintern: '苏联', neutral: '中立' };
const COUNTRY_BY_FACTION = {
  axis: ['DEU', 'JPN', 'ITA'],
  allies: ['USA', 'GBR', 'FRA', 'CHN', 'CAN', 'POL'],
  comintern: ['SUN'],
  neutral: []
};
const EARTH_KM = 6371;

function distanceKm(left, right) {
  const radians = degrees => degrees * Math.PI / 180;
  const [leftLon, leftLat] = left;
  const [rightLon, rightLat] = right;
  const latitudeDelta = radians(rightLat - leftLat);
  const longitudeDelta = radians(rightLon - leftLon);
  const a = Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(leftLat)) * Math.cos(radians(rightLat)) * Math.sin(longitudeDelta / 2) ** 2;
  return EARTH_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function positionAtDate(unit, date) {
  const points = (unit.path ?? []).filter(point => point.date <= date);
  const point = points.at(-1);
  return point ? [point.lng, point.lat] : null;
}

function strengthAtDate(unit, date) {
  const snapshots = (unit.strengthTimeline ?? []).filter(item => item.date <= date);
  const snapshot = snapshots.at(-1) ?? unit.strength;
  if (!snapshot || (snapshot.date && snapshot.date > date)) return null;
  return snapshot;
}

function matchesCampaign(unit, caseData) {
  const references = new Set([
    ...(caseData.eventIds ?? []),
    ...(BATTLE_ALIASES[caseData.id] ?? [])
  ]);
  return unit.battleRefs?.some(reference => references.has(reference.id)) ?? false;
}

function activeAtDate(unit, date) {
  return unit.period?.start <= date && unit.period?.end >= date;
}

function selectRelevantForces(caseData, tracks) {
  const date = caseData.dateLabel;
  const directlyLinked = tracks.filter(unit => activeAtDate(unit, date) && matchesCampaign(unit, caseData));
  if (directlyLinked.length) return { units: directlyLinked, linkage: 'battle-reference' };

  const nearby = tracks.filter(unit => {
    if (!activeAtDate(unit, date) || !EARLY_FORMATION_TYPES.has(unit.type)) return false;
    const position = positionAtDate(unit, date);
    return position && distanceKm(position, caseData.focus) <= 1500;
  });
  return { units: nearby, linkage: nearby.length ? 'nearby-estimate' : 'unavailable' };
}

function comparableFormations(units, date) {
  const rows = [];
  const factions = new Set(units.map(unit => unit.faction));
  for (const faction of factions) {
    const factionUnits = units.filter(unit => unit.faction === faction);
    const echelon = factionUnits.some(unit => EARLY_FORMATION_TYPES.has(unit.type))
      ? unit => EARLY_FORMATION_TYPES.has(unit.type)
      : factionUnits.some(unit => NEXT_FORMATION_TYPES.has(unit.type))
        ? unit => NEXT_FORMATION_TYPES.has(unit.type)
        : () => true;
    rows.push(...factionUnits.filter(echelon));
  }
  return rows.map(unit => ({ ...unit, snapshot: strengthAtDate(unit, date) }))
    .filter(unit => unit.snapshot);
}

function aggregateForces(formations) {
  const totals = new Map();
  for (const unit of formations) {
    const current = totals.get(unit.faction) ?? { faction: unit.faction, formations: 0, personnel: 0, tanks: 0, artillery: 0, aircraft: 0, ships: 0, fields: new Set() };
    current.formations += 1;
    for (const field of ['personnel', 'tanks', 'artillery', 'aircraft', 'ships']) {
      const amount = unit.snapshot[field];
      if (Number.isFinite(amount)) {
        current[field] += amount;
        current.fields.add(field);
      }
    }
    totals.set(unit.faction, current);
  }
  return [...totals.values()].map(row => ({
    ...row,
    label: FACTION_LABELS[row.faction] ?? row.faction,
    fields: [...row.fields]
  }));
}

function nearestFronts(frontlines, focus, date) {
  return frontlines.map(front => {
    const segment = front.segments.filter(item => item.date <= date).at(-1);
    if (!segment?.points?.length) return null;
    const nearest = Math.min(...segment.points.map(([lat, lon]) => distanceKm(focus, [lon, lat])));
    return { ...front, segment, distance: nearest };
  }).filter(front => front && front.distance <= 1500)
    .sort((left, right) => left.distance - right.distance).slice(0, 3);
}

function nearestRailways(railways, focus, operation) {
  const preferredIds = RAILWAY_IDS_BY_OPERATION[operation];
  const candidates = preferredIds
    ? railways.filter(route => preferredIds.includes(route.id))
    : railways;
  return candidates.map(route => ({
    ...route,
    distance: Math.min(...route.points.map(point => distanceKm(focus, point)))
  })).filter(route => route.distance <= 1800)
    .sort((left, right) => left.distance - right.distance).slice(0, 3);
}

function participatingCountries(formations) {
  const countries = formations.map(unit => unit.country).filter(Boolean);
  return new Set(countries.length ? countries : formations.flatMap(unit => COUNTRY_BY_FACTION[unit.faction] ?? []));
}

function equipmentContext(weapons, countries, year) {
  return weapons.filter(weapon => countries.has(weapon.country) && weapon.year <= year)
    .sort((left, right) => left.country.localeCompare(right.country) ||
      (right.specs?.production ?? 0) - (left.specs?.production ?? 0));
}

function operationAxes(caseData, strategic) {
  const operation = OPERATION_BY_CASE[caseData.id];
  if (!operation) return [];
  return strategic.operationArrows.filter(arrow => arrow.operation === operation);
}

export function buildOperationalPicture(caseData, { tracks = [], frontlines = [], strategic = {}, weapons = [] } = {}) {
  const date = caseData.dateLabel;
  const { units, linkage } = selectRelevantForces(caseData, tracks);
  const excludedRollups = new Set(SUPPRESS_ROLLUPS[caseData.id] ?? []);
  const formations = comparableFormations(units, date).filter(unit => !excludedRollups.has(unit.slug));
  const roster = units.map(unit => ({ ...unit, snapshot: strengthAtDate(unit, date) }))
    .filter(unit => unit.snapshot && !excludedRollups.has(unit.slug));
  const totals = aggregateForces(formations);
  const countryCodes = participatingCountries(formations);
  const attackAxes = operationAxes(caseData, strategic);

  return {
    date,
    linkage,
    units,
    roster,
    formations,
    totals,
    attackAxes,
    frontlines: nearestFronts(frontlines, caseData.focus, date),
    railways: nearestRailways(strategic.railways ?? [], caseData.focus, OPERATION_BY_CASE[caseData.id]),
    supplyNodes: (caseData.facilities ?? []).filter(facility =>
      ['rail', 'port', 'hq', 'airfield'].includes(facility.kind)),
    weapons: equipmentContext(weapons, countryCodes, Number(date.slice(0, 4)))
  };
}

export function operationalLinkageLabel(linkage) {
  if (linkage === 'battle-reference') return '由战役关联记录匹配';
  if (linkage === 'nearby-estimate') return '按日期与战场邻近度匹配';
  return '该战区暂无可比编制记录';
}

export function operationalUnitsLabel(unit) {
  if (EARLY_FORMATION_TYPES.has(unit.type)) return '集团军群 / 方面军 / 舰队级快照';
  return '较低编制层级，仅列编制，不重复计入总量';
}
