import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const data = JSON.parse(readFileSync(
  new URL('../assets/world/historical/admin1-lines.json', import.meta.url), 'utf8'));

test('行政区划参照数据保留来源、许可与现代参照说明', () => {
  assert.match(data.source, /Natural Earth/);
  assert.match(data.sourceUrl, /naturalearthdata\.com/);
  assert.match(data.license, /Public domain/i);
  // 这份数据是现代一级行政区界线，必须在数据里明确标注，避免被当成历史边界。
  assert.match(data.note, /现代/);
  assert.match(data.note, /不代表 1937–1945/);
});

test('行政区划参照折线数量、顶点数和坐标范围合理', () => {
  assert.ok(data.lines.length > 4000, `折线数量偏少：${data.lines.length}`);
  let points = 0;
  for (const line of data.lines) {
    assert.ok(line.length >= 4 && line.length % 2 === 0, '折线必须是至少两个点的扁平坐标数组');
    for (let index = 0; index < line.length; index += 2) {
      const longitude = line[index];
      const latitude = line[index + 1];
      assert.ok(Number.isFinite(longitude) && longitude >= -180 && longitude <= 180, '经度越界');
      assert.ok(Number.isFinite(latitude) && latitude >= -90 && latitude <= 90, '纬度越界');
      points++;
    }
  }
  assert.ok(points > 80000, `顶点数量偏少：${points}`);
});

test('行政区划参照覆盖欧洲主要国家所在的经纬度范围', () => {
  // 抽样检查德国、波兰和巴尔干一带确实有折线，避免构建时误过滤整片欧洲。
  const hasPointNear = (lon, lat, radius) => data.lines.some(line => {
    for (let index = 0; index < line.length; index += 2) {
      if (Math.abs(line[index] - lon) <= radius && Math.abs(line[index + 1] - lat) <= radius) return true;
    }
    return false;
  });
  assert.ok(hasPointNear(10.4, 51.2, 1.5), '缺少德国中部的行政区界线');
  assert.ok(hasPointNear(19.0, 47.5, 1.5), '缺少匈牙利一带的行政区界线');
  assert.ok(hasPointNear(20.5, 44.8, 1.5), '缺少巴尔干一带的行政区界线');
});
