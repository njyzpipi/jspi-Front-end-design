import test from 'node:test';
import assert from 'node:assert/strict';
import { regionOrder, reports } from '../src/data/reports.js';
import {
  filterReports,
  makeMultiLaneTimelineOption,
  makeMultiTrackHeatmapOption,
  makeNetworkOption,
  makeRadialTreeOption
} from '../src/analytics/reportAnalytics.js';

test('year and event type filters use the shared historical records', () => {
  assert.equal(filterReports(reports, 'all', 'all').length, 44);
  assert.equal(filterReports(reports, 'military', 'all').length, 21);
  assert.equal(filterReports(reports, 'all', 'early').length, 15);
  assert.equal(filterReports(reports, 'all', 'middle').length, 16);
  assert.equal(filterReports(reports, 'all', 'late').length, 13);
  assert.deepEqual(filterReports([], 'all', 'all'), []);
});

test('historical events are chronological and have valid map coordinates and source titles', () => {
  const dates = reports.map(report => Date.parse(report.timestamp));
  assert.deepEqual(dates, [...dates].sort((left, right) => left - right));
  reports.forEach(report => {
    assert.ok(report.coords[0] >= -180 && report.coords[0] <= 180);
    assert.ok(report.coords[1] >= -90 && report.coords[1] <= 90);
    assert.ok(report.sourceKind);
    assert.ok(report.source);
  });
});

test('the radial hierarchy includes all filtered events under their theatre and event type', () => {
  const option = makeRadialTreeOption(reports);
  const root = option.series[0].data[0];
  const eventIds = root.children.flatMap(theatre => theatre.children.flatMap(category => category.children.map(event => event.eventId)));

  assert.equal(option.series[0].layout, 'radial');
  assert.deepEqual(eventIds.sort(), reports.map(report => report.id).sort());
});

test('the multi-track heatmap covers every year and theatre without losing events', () => {
  const option = makeMultiTrackHeatmapOption(reports);
  const heatmapTotal = option.series[0].data.reduce((sum, cell) => sum + cell[2], 0);

  assert.equal(option.xAxis.data.length, 9);
  assert.equal(option.yAxis.data.length, regionOrder.length);
  assert.equal(option.series[0].data.length, 9 * regionOrder.length);
  assert.equal(heatmapTotal, reports.length);
});

test('the relationship network connects actors, theatres, sources and events', () => {
  const option = makeNetworkOption(reports);
  const nodes = option.series[0].data;
  const links = option.series[0].links;
  const eventNodes = nodes.filter(node => node.eventId);
  const actors = new Set(reports.flatMap(report => report.actors));

  assert.equal(eventNodes.length, reports.length);
  assert.equal(nodes.filter(node => node.category === 0).length, actors.size);
  assert.equal(nodes.filter(node => node.category === 1).length, regionOrder.length);
  assert.ok(links.some(link => link.relation === '相关方'));
  assert.ok(links.some(link => link.relation === '记载'));
});

test('the relationship network filters relation types and emphasizes a selected node', () => {
  const actorRelations = makeNetworkOption(reports, 'actors');
  const focused = makeNetworkOption(reports, 'all', 'actor:美国');
  const links = focused.series[0].links;
  const unitedStatesEvents = links.filter(link => link.source === 'actor:美国');

  assert.ok(actorRelations.series[0].links.every(link => link.relation === '相关方'));
  assert.ok(unitedStatesEvents.length > 0);
  assert.ok(unitedStatesEvents.every(link => link.lineStyle.opacity === 0.6));
  assert.ok(focused.series[0].data.some(node => node.id === 'actor:美国' && node.itemStyle.opacity === 1));
});

test('the multi-lane timeline places every event on its historical category lane', () => {
  const option = makeMultiLaneTimelineOption(reports);
  const timelinePoints = option.series.flatMap((series, laneIndex) => series.data.map(point => ({ point, laneIndex })));

  assert.equal(option.series.length, 3);
  assert.equal(option.xAxis.type, 'value');
  assert.equal(timelinePoints.length, reports.length);
  timelinePoints.forEach(({ point, laneIndex }) => {
    assert.equal(point.value[1], laneIndex);
    assert.ok(reports.some(report => report.id === point.eventId));
  });
});

test('all chart configurations tolerate an empty result set', () => {
  assert.doesNotThrow(() => makeRadialTreeOption([]));
  assert.doesNotThrow(() => makeMultiTrackHeatmapOption([]));
  assert.doesNotThrow(() => makeNetworkOption([]));
  assert.doesNotThrow(() => makeMultiLaneTimelineOption([]));
});
