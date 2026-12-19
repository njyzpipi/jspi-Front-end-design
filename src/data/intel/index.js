import weserubung from './cases/weserubung.js';
import britainRadar from './cases/britain-radar.js';
import barbarossa from './cases/barbarossa.js';
import pearlHarbor from './cases/pearl-harbor.js';
import midway from './cases/midway.js';
import stalingrad from './cases/stalingrad-lucy.js';
import yamamoto from './cases/yamamoto.js';
import fortitude from './cases/fortitude.js';
import bulge from './cases/bulge.js';
import { westernFrontCases } from './cases/western-front.js';
import { easternFrontCases } from './cases/eastern-front-major.js';
import { mediterraneanAtlanticCases } from './cases/mediterranean-atlantic.js';
import { pacificCases } from './cases/pacific-major.js';
import { chinaBurmaCases } from './cases/china-burma-major.js';
import { expandIntelCase } from './cases/shared.js';

// 九份初版卷宗保持原有顺序，扩展卷宗按战区成组追加，
// 仪表盘与词云的统计口径不需要随文件拆分而改变。
export const intelCases = [
  weserubung,
  britainRadar,
  barbarossa,
  pearlHarbor,
  midway,
  stalingrad,
  yamamoto,
  fortitude,
  bulge,
  ...westernFrontCases,
  ...easternFrontCases,
  ...mediterraneanAtlanticCases,
  ...pacificCases,
  ...chinaBurmaCases
].map(caseData => expandIntelCase(caseData, 56));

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
