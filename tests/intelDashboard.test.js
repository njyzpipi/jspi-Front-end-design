import assert from 'node:assert/strict';
import test from 'node:test';
import {
  alignmentMatrix,
  admiraltyCells,
  brierScore,
  brierSkill,
  calibrationPoints,
  caseOutcomes,
  decisionRows,
  intelModeSummary,
  kaplanMeier,
  medianSurvival,
  reliabilityBins,
  scenarioRows,
  sourceCaseChord,
  warningLeadRows
} from '../src/data/intel/dashboard.js';

test('intelligence mode summarises every case file', () => {
  const summary = intelModeSummary();
  assert.equal(summary.cases, 33);
  assert.ok(summary.reports >= 192, `only ${summary.reports} reports`);
  assert.equal(summary.sources, 188);
  assert.equal(summary.sourceTypes, 6);
  assert.ok(summary.brier > 0.12 && summary.brier < 0.16, String(summary.brier));
  assert.ok(summary.skill > 0.05 && summary.skill < 0.12, String(summary.skill));
  assert.ok(summary.corroboration >= 60 && summary.corroboration <= 80);
});

test('calibration points pair one testable judgment with a curated outcome', () => {
  const points = calibrationPoints();
  assert.equal(points.length, 33);
  for (const point of points) {
    const outcome = caseOutcomes[point.id];
    assert.ok(outcome, point.id);
    assert.equal(point.probability, outcome.probability);
    assert.equal(point.happened, outcome.happened);
    assert.ok(point.probability >= 0 && point.probability <= 100);
    assert.ok(point.reports > 0 && point.sources > 0);
    assert.equal(point.brier, (point.probability / 100 - (point.happened ? 1 : 0)) ** 2);
  }
  assert.ok(Math.abs(brierScore(points) - 0.13775) < 0.001);
  assert.ok(brierSkill(points) > 0.05);
});

test('reliability bins keep observed frequency separate from predicted probability', () => {
  const bins = reliabilityBins(calibrationPoints(), [0, 40, 60, 80, 100]);
  assert.deepEqual(bins.map(bin => bin.count), [4, 7, 17, 5]);
  assert.equal(bins[0].label, '0–40%');
  assert.equal(bins[0].observed, 25);
  assert.ok(Math.abs(bins[1].observed - 85.714) < 0.01);
  assert.ok(Math.abs(bins[2].observed - 88.235) < 0.01);
  assert.equal(bins[3].observed, 100);
  for (const bin of bins) {
    assert.ok(bin.predicted > bin.low && bin.predicted <= bin.high);
  }
});

test('Kaplan–Meier warning curve is monotonic and gives a tactical median', () => {
  const rows = warningLeadRows();
  assert.ok(rows.length >= 190);
  assert.ok(rows.every(row => row.leadDays >= 0));
  const curve = kaplanMeier(rows.map(row => row.leadDays));
  assert.ok(curve.length > 5);
  assert.equal(curve[0].time, 0);
  for (let index = 1; index < curve.length; index++) {
    assert.ok(curve[index].time >= curve[index - 1].time);
    assert.ok(curve[index].survival <= curve[index - 1].survival + 1e-9);
  }
  assert.equal(curve.at(-1).survival, 0);
  assert.equal(medianSurvival(curve), 12.8);
});

test('event-aligned matrix covers every case and includes the event day', () => {
  const matrix = alignmentMatrix();
  assert.equal(matrix.rows.length, 33);
  assert.ok(matrix.columns.includes(0));
  assert.equal(matrix.cells.length, matrix.rows.length * matrix.columns.length);
  assert.ok(matrix.max > 0);
  assert.ok(matrix.columns.every((value, index) => index === 0 || value === matrix.columns[index - 1] + 1));
  assert.ok(matrix.cells.every(cell => cell[2] >= 0 && cell[2] <= matrix.max));
});

test('Admiralty cells aggregate sources, reports and corroboration', () => {
  const cells = admiraltyCells();
  assert.ok(cells.length >= 5);
  for (const cell of cells) {
    assert.match(cell.reliability, /^[A-F]$/);
    assert.ok(cell.credibility >= 1 && cell.credibility <= 6);
    assert.ok(cell.sources > 0);
    assert.ok(cell.reports >= cell.verified);
    if (cell.reports) assert.ok(cell.corroboration >= 0 && cell.corroboration <= 100);
  }
  assert.ok(cells.some(cell => cell.reliability === 'A'));
});

test('parallel-coordinate decisions and scenarios stay on their rating scales', () => {
  const decisions = decisionRows();
  assert.ok(decisions.length >= 30);
  for (const row of decisions) {
    for (const key of ['gain', 'risk', 'support']) {
      assert.ok(row[key] >= 1 && row[key] <= 5, `${row.caseId}/${row.label}/${key}`);
    }
  }
  assert.ok(decisions.some(row => row.recommended));
  const scenarios = scenarioRows();
  assert.ok(scenarios.length >= 20);
  for (const row of scenarios) {
    assert.ok(row.probability >= 0 && row.probability <= 100);
    assert.ok(row.impact >= 1 && row.impact <= 3);
    assert.ok(row.evidence >= 0 && row.evidence <= 100);
  }
});

test('chord diagram links every report to a source type and a case file', () => {
  const chord = sourceCaseChord();
  const typeNodes = chord.nodes.filter(node => node.kind === 'type');
  const caseNodes = chord.nodes.filter(node => node.kind === 'case');
  assert.equal(typeNodes.length, 6);
  assert.equal(caseNodes.length, 33);
  const ids = new Set(chord.nodes.map(node => node.id));
  assert.ok(chord.links.length >= 25);
  for (const link of chord.links) {
    assert.ok(ids.has(link.source));
    assert.ok(ids.has(link.target));
    assert.ok(link.value > 0);
  }
  const total = chord.links.reduce((sum, link) => sum + link.value, 0);
  assert.ok(total >= 50);
});
