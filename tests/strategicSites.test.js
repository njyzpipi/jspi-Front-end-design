import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import {
  arrowMidpoint,
  controlAt,
  operationActive,
  operationLabel,
  periodIncludes,
  visibleStrategic
} from '../src/map/strategicSites.js';

const data = JSON.parse(readFileSync(new URL('../assets/world/historical/strategic-sites.json', import.meta.url), 'utf8'));
const units = JSON.parse(readFileSync(new URL('../data/dataset/units.json', import.meta.url), 'utf8'));

test('战略设施数据覆盖城市、铁路、机场、工厂、港口与行动箭头', () => {
  assert.equal(data.cities.length, 55);
  assert.equal(data.railways.length, 15);
  assert.equal(data.airfields.length, 29);
  assert.equal(data.factories.length, 26);
  assert.equal(data.ports.length, 37);
  assert.equal(data.operationArrows.length, 24);
  const all = [...data.cities, ...data.railways, ...data.airfields, ...data.factories, ...data.ports, ...data.operationArrows];
  assert.equal(new Set(all.map(item => item.id)).size, all.length, '设施 ID 必须唯一');
  for (const city of data.cities) {
    assert.equal(city.coords.length, 2);
    assert.ok(city.coords[0] >= -180 && city.coords[0] <= 180);
    assert.ok(city.coords[1] >= -90 && city.coords[1] <= 90);
    assert.ok(['capital', 'major', 'strategic'].includes(city.tier));
    assert.ok(city.source?.url?.startsWith('https://'));
  }
  for (const line of data.railways) {
    assert.ok(line.points.length >= 3);
    assert.ok(line.points.every(point => point.length === 2));
  }
  for (const port of data.ports) {
    assert.equal(port.coords.length, 2);
    assert.ok(port.coords[0] >= -180 && port.coords[0] <= 180);
    assert.ok(port.coords[1] >= -90 && port.coords[1] <= 90);
    assert.ok(['naval', 'commercial'].includes(port.kind));
    assert.ok(['allies', 'axis', 'comintern', 'neutral'].includes(port.faction));
    assert.ok(port.source?.url?.startsWith('https://'));
  }
  assert.match(data.meta.note, /未整批复制/);
});

test('城市控制权按月份沿时间线切换', () => {
  const paris = data.cities.find(city => city.id === 'paris');
  const before = controlAt(paris, '1940-05');
  assert.equal(before.faction, 'allies');
  const occupied = controlAt(paris, '1940-06');
  assert.equal(occupied.faction, 'axis');
  assert.equal(occupied.changed, true);
  const stable = controlAt(paris, '1943-01');
  assert.equal(stable.faction, 'axis');
  assert.equal(stable.changed, false);
  const liberated = controlAt(paris, '1944-08');
  assert.equal(liberated.faction, 'allies');
  assert.equal(liberated.changed, true);
  const warsaw = data.cities.find(city => city.id === 'warsaw');
  assert.equal(controlAt(warsaw, '1940-01').faction, 'axis');
});

test('月份筛选同时作用于设施与行动箭头', () => {
  assert.equal(periodIncludes({ start: '1942-11-08', end: '1943-05-13' }, '1942-11'), true);
  assert.equal(periodIncludes({ start: '1942-11-08', end: '1943-05-13' }, '1943-06'), false);

  const winter = visibleStrategic(data, '1941-12');
  assert.ok(winter.operations.some(arrow => arrow.operation === 'barbarossa'));
  assert.ok(!winter.operations.some(arrow => arrow.operation === 'overlord'));
  assert.ok(!winter.factories.some(site => site.id === 'willow_run'), '1942 年才投产的工厂不应出现在 1941 年');

  const normandy = visibleStrategic(data, '1944-06');
  assert.ok(normandy.operations.some(arrow => arrow.operation === 'overlord'));
  assert.ok(normandy.operations.some(arrow => arrow.operation === 'bagration'));
  assert.ok(normandy.operations.some(arrow => arrow.operation === 'fortitude'));
  assert.ok(!normandy.operations.some(arrow => arrow.operation === 'barbarossa'));
  assert.ok(!normandy.factories.some(site => site.id === 'kharkov_tractor'), '已停产工厂不应继续显示');

  const axisOnly = visibleStrategic(data, '1944-06', 'axis');
  assert.ok(axisOnly.airfields.every(site => site.faction === 'axis'));
  assert.ok(axisOnly.factories.every(site => site.faction === 'axis'));
  assert.ok(axisOnly.ports.every(site => controlAt(site, '1944-06').faction === 'axis'));
  assert.ok(!axisOnly.ports.some(site => site.id === 'sevastopol_port'), '已收复的塞瓦斯托波尔不应继续归入轴心国');
  assert.ok(axisOnly.operations.every(arrow => arrow.faction === 'axis'));
  assert.equal(axisOnly.cities.length, normandy.cities.length, '城市保留全部，便于观察控制权变化');
});

test('港口按控制时间线换旗并参与阵营筛选', () => {
  const sevastopol = data.ports.find(port => port.id === 'sevastopol_port');
  assert.equal(controlAt(sevastopol, '1941-06').faction, 'comintern');
  const occupied = controlAt(sevastopol, '1942-07');
  assert.equal(occupied.faction, 'axis');
  assert.equal(occupied.changed, true);
  assert.equal(controlAt(sevastopol, '1942-08').faction, 'axis');
  assert.equal(controlAt(sevastopol, '1944-06').faction, 'comintern');

  const pearl = data.ports.find(port => port.id === 'pearl_harbor');
  assert.equal(controlAt(pearl, '1941-11').faction, 'neutral');
  assert.equal(controlAt(pearl, '1941-12').faction, 'allies');

  const cominternPorts = visibleStrategic(data, '1942-08', 'comintern').ports;
  assert.ok(!cominternPorts.some(port => port.id === 'sevastopol_port'));
  assert.ok(cominternPorts.some(port => port.id === 'murmansk'));
  assert.ok(visibleStrategic(data, '1942-08', 'axis').ports.some(port => port.id === 'sevastopol_port'));
});

test('行动箭头时间窗与标签映射可核对', () => {
  const overlord = data.operationArrows.find(arrow => arrow.id === 'overlord-caen');
  assert.equal(operationActive(overlord, '1944-06'), true);
  assert.equal(operationActive(overlord, '1944-08'), false);
  const midpoint = arrowMidpoint(overlord);
  assert.ok(Math.abs(midpoint[0] + 0.73) < 1e-9);
  assert.ok(Math.abs(midpoint[1] - 49.99) < 1e-9);
  assert.equal(operationLabel('overlord'), '霸王行动（诺曼底登陆）');
  assert.equal(operationLabel('unknown'), 'unknown');
});

test('新增空军编制进入轨道数据源', () => {
  const air = units.filter(unit => unit.type?.includes('air'));
  assert.equal(air.length, 9);
  for (const unit of air) {
    assert.ok(unit.path.length >= 4);
    assert.ok(unit.period.start < unit.period.end);
    assert.ok(Number.isFinite(unit.strength.aircraft));
  }
});
