import weserubung from './cases/weserubung.js';
import britainRadar from './cases/britain-radar.js';
import barbarossa from './cases/barbarossa.js';
import pearlHarbor from './cases/pearl-harbor.js';
import midway from './cases/midway.js';
import stalingrad from './cases/stalingrad-lucy.js';
import yamamoto from './cases/yamamoto.js';
import fortitude from './cases/fortitude.js';
import bulge from './cases/bulge.js';

export const intelCases = [
  weserubung,
  britainRadar,
  barbarossa,
  pearlHarbor,
  midway,
  stalingrad,
  yamamoto,
  fortitude,
  bulge
];

export const intelCaseById = new Map(intelCases.map(item => [item.id, item]));

const eventToCase = new Map();
for (const caseData of intelCases) {
  for (const eventId of caseData.eventIds) eventToCase.set(eventId, caseData);
}

export function intelCaseForEvent(eventId) {
  return eventToCase.get(eventId) ?? null;
}

export function intelCaseForMonth(month) {
  return intelCases.find(item => item.month === month) ?? null;
}
