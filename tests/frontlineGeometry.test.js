import assert from 'node:assert/strict';
import test from 'node:test';
import {
  averageFrontlineShift,
  crossesDateLine,
  frontlinePointDistance,
  interpolateFrontline,
  normalizeLongitude,
  offsetFrontline,
  resampleFrontline
} from '../src/map/frontlineGeometry.js';

test('longitude helpers wrap across the antimeridian', () => {
  assert.equal(normalizeLongitude(190), -170);
  assert.equal(normalizeLongitude(-190), 170);
  assert.equal(crossesDateLine([[0, 179], [0, -179]]), true);
  assert.equal(crossesDateLine([[0, 10], [0, 12]]), false);
});

test('frontline resampling keeps endpoints and returns the requested count', () => {
  const points = [[50, 10], [50, 14], [52, 18]];
  const sampled = resampleFrontline(points, 12);
  assert.equal(sampled.length, 12);
  assert.deepEqual(sampled[0], points[0]);
  assert.deepEqual(sampled.at(-1), points.at(-1));
});

test('offset lines sit on opposite sides of the original frontline', () => {
  const line = [[50, 10], [50, 14], [50, 18]];
  const north = offsetFrontline(line, 100);
  const south = offsetFrontline(line, -100);
  for (let index = 0; index < line.length; index += 1) {
    assert.ok(north[index][0] > line[index][0]);
    assert.ok(south[index][0] < line[index][0]);
  }
});

test('frontline interpolation moves smoothly between two anchors', () => {
  const previous = [[50, 10], [50, 14], [50, 18]];
  const current = [[51, 10], [51, 14], [51, 18]];
  const middle = interpolateFrontline(previous, current, 0.5);
  assert.equal(middle.length, 40);
  for (const point of middle) assert.ok(Math.abs(point[0] - 50.5) < 0.01);
  const end = interpolateFrontline(previous, current, 1);
  for (const point of end) assert.ok(Math.abs(point[0] - 51) < 0.01);
});

test('average shift measures movement between two sampled frontlines', () => {
  const previous = [[50, 10], [50, 12], [50, 14]];
  const current = [[51, 10], [51, 12], [51, 14]];
  const shift = averageFrontlineShift(previous, current);
  assert.ok(Math.abs(shift - 111.32) < 0.5);
  assert.ok(frontlinePointDistance([50, 10], [50, 11]) > 70);
});
