/* Node tests: node metrics.test.js  (AI-assisted scaffold, disclosed) */
'use strict';
const assert = require('node:assert');
const L = require('./metrics.js');

let passed = 0;
function check(name, fn) { fn(); passed += 1; console.log('ok - ' + name); }
function near(a, b, eps) { assert.ok(Math.abs(a - b) < (eps || 1e-9), a + ' !~= ' + b); }

check('synthetic generation is deterministic and labelled', () => {
  const a = L.generateSyntheticCases(50, 42);
  const b = L.generateSyntheticCases(50, 42);
  assert.deepStrictEqual(a, b);
  assert.ok(a.every(c => c.synthetic === true && c.id.startsWith('SYN-')));
  a.forEach(c => near(c.probs.reduce((x, y) => x + y, 0), 1, 1e-9));
});

check('softmax sums to 1 and preserves order', () => {
  const p = L.softmax([1, 2, 3]);
  near(p.reduce((x, y) => x + y, 0), 1);
  assert.ok(p[2] > p[1] && p[1] > p[0]);
});

check('temperature above 1 softens, below 1 sharpens, argmax unchanged', () => {
  const p = [0.7, 0.2, 0.1];
  assert.ok(L.applyTemperature(p, 2)[0] < 0.7);
  assert.ok(L.applyTemperature(p, 0.5)[0] > 0.7);
  assert.strictEqual(L.argmax(L.applyTemperature(p, 3)), 0);
  assert.throws(() => L.applyTemperature(p, 0));
});

check('accuracy, brier and ECE on hand-checked cases', () => {
  const cases = [
    { trueLabel: 0, probs: [1, 0], predicted: 0, confidence: 1, correct: true, latencyMs: 10 },
    { trueLabel: 1, probs: [1, 0], predicted: 0, confidence: 1, correct: false, latencyMs: 20 }
  ];
  near(L.accuracy(cases), 0.5);
  near(L.brierScore(cases), 1); // (0 + 2) / 2
  near(L.expectedCalibrationError(cases, 10), 0.5); // bin 0.9-1.0: |0.5 - 1|
});

check('perfectly calibrated confident cases give ECE 0', () => {
  const cases = Array.from({ length: 10 }, () => ({
    trueLabel: 0, probs: [1, 0], predicted: 0, confidence: 1, correct: true, latencyMs: 5
  }));
  near(L.expectedCalibrationError(cases, 10), 0);
  near(L.brierScore(cases), 0);
});

check('selective prediction coverage and abstention', () => {
  const cases = L.generateSyntheticCases(200, 7);
  const all = L.selectiveStats(cases, 0);
  near(all.coverage, 1);
  const none = L.selectiveStats(cases, 1.01);
  near(none.coverage, 0);
  assert.strictEqual(none.selectiveAccuracy, null);
  const mid = L.selectiveStats(cases, 0.6);
  assert.strictEqual(mid.accepted + mid.abstained, 200);
});

check('percentile interpolation', () => {
  near(L.percentile([10, 20, 30, 40], 50), 25);
  near(L.percentile([10, 20, 30, 40], 95), 38.5);
  assert.strictEqual(L.percentile([], 50), null);
});

check('summary shape on synthetic batch', () => {
  const s = L.summarise(L.generateSyntheticCases(240, 20261231), 0.6);
  assert.strictEqual(s.n, 240);
  assert.ok(s.accuracy > 0 && s.accuracy < 1);
  assert.ok(s.ece >= 0 && s.brier > 0);
  assert.ok(s.latency.p95 >= s.latency.p50);
  console.log('   synthetic demo summary (not a real result):', JSON.stringify({
    accuracy: +s.accuracy.toFixed(3), ece: +s.ece.toFixed(3),
    brier: +s.brier.toFixed(3), coverageAt0_6: +s.selective.coverage.toFixed(3),
    selectiveAccuracy: s.selective.selectiveAccuracy == null ? null : +s.selective.selectiveAccuracy.toFixed(3),
    latencyP50: Math.round(s.latency.p50), latencyP95: Math.round(s.latency.p95)
  }));
});

console.log(passed + ' tests passed');
