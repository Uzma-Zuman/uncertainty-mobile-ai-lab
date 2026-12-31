/* Uncertainty-Aware Mobile AI Evaluation Lab: pure metrics and synthetic data.
   AI-assisted scaffold, disclosed. All demo data is synthetic and labelled.
   No real model, dataset, user, or performance result is represented here. */
(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const CLASSES = ['leaf-healthy', 'leaf-stress', 'pest-risk', 'needs-review'];

  /* Deterministic synthetic cases. Confidence is deliberately imperfectly
     calibrated so calibration tooling has something honest to show. */
  function generateSyntheticCases(count, seed) {
    const rand = mulberry32(seed == null ? 20261231 : seed);
    const cases = [];
    for (let i = 0; i < count; i++) {
      const trueLabel = Math.floor(rand() * CLASSES.length);
      // Latent skill varies per case; harder cases get flatter distributions.
      const skill = 0.35 + rand() * 0.6;
      const logits = CLASSES.map(function (_, k) {
        const signal = k === trueLabel ? skill * 2.7 : 0;
        return signal + (rand() - 0.5) * 3.1;
      });
      const probs = softmax(logits);
      const predicted = argmax(probs);
      cases.push({
        id: 'SYN-' + String(i + 1).padStart(4, '0'),
        synthetic: true,
        trueLabel: trueLabel,
        probs: probs,
        predicted: predicted,
        confidence: probs[predicted],
        correct: predicted === trueLabel,
        // Simulated on-device latency in ms, heavier tail when uncertain.
        latencyMs: Math.round(38 + rand() * 90 + (1 - probs[predicted]) * 140 + (rand() < 0.05 ? 260 * rand() : 0))
      });
    }
    return cases;
  }

  function softmax(logits) {
    const max = Math.max.apply(null, logits);
    const exps = logits.map(function (x) { return Math.exp(x - max); });
    const sum = exps.reduce(function (a, b) { return a + b; }, 0);
    return exps.map(function (e) { return e / sum; });
  }

  function argmax(xs) {
    let best = 0;
    for (let i = 1; i < xs.length; i++) if (xs[i] > xs[best]) best = i;
    return best;
  }

  /* Temperature scaling: T > 1 softens confidence, T < 1 sharpens it. */
  function applyTemperature(probs, temperature) {
    if (!(temperature > 0)) throw new Error('temperature must be positive');
    const scaled = probs.map(function (p) { return Math.pow(Math.max(p, 1e-12), 1 / temperature); });
    const sum = scaled.reduce(function (a, b) { return a + b; }, 0);
    return scaled.map(function (s) { return s / sum; });
  }

  function withTemperature(cases, temperature) {
    return cases.map(function (c) {
      const probs = applyTemperature(c.probs, temperature);
      const predicted = argmax(probs);
      return Object.assign({}, c, {
        probs: probs, predicted: predicted,
        confidence: probs[predicted], correct: predicted === c.trueLabel
      });
    });
  }

  function accuracy(cases) {
    if (!cases.length) return null;
    return cases.filter(function (c) { return c.correct; }).length / cases.length;
  }

  /* Multiclass Brier score: mean squared error against one-hot truth. Lower is better. */
  function brierScore(cases) {
    if (!cases.length) return null;
    let total = 0;
    cases.forEach(function (c) {
      c.probs.forEach(function (p, k) {
        const y = k === c.trueLabel ? 1 : 0;
        total += (p - y) * (p - y);
      });
    });
    return total / cases.length;
  }

  /* Reliability bins over predicted confidence. */
  function reliabilityBins(cases, binCount) {
    const n = binCount || 10;
    const bins = Array.from({ length: n }, function (_, i) {
      return { lo: i / n, hi: (i + 1) / n, count: 0, confidenceSum: 0, correct: 0 };
    });
    cases.forEach(function (c) {
      const idx = Math.min(n - 1, Math.floor(c.confidence * n));
      bins[idx].count += 1;
      bins[idx].confidenceSum += c.confidence;
      if (c.correct) bins[idx].correct += 1;
    });
    return bins.map(function (b) {
      return {
        lo: b.lo, hi: b.hi, count: b.count,
        meanConfidence: b.count ? b.confidenceSum / b.count : null,
        empiricalAccuracy: b.count ? b.correct / b.count : null
      };
    });
  }

  /* Expected Calibration Error: count-weighted |accuracy - confidence| per bin. */
  function expectedCalibrationError(cases, binCount) {
    if (!cases.length) return null;
    const bins = reliabilityBins(cases, binCount);
    let ece = 0;
    bins.forEach(function (b) {
      if (b.count) ece += (b.count / cases.length) * Math.abs(b.empiricalAccuracy - b.meanConfidence);
    });
    return ece;
  }

  /* Selective prediction: accept only confidence >= threshold, abstain otherwise. */
  function selectiveStats(cases, threshold) {
    const accepted = cases.filter(function (c) { return c.confidence >= threshold; });
    return {
      threshold: threshold,
      coverage: cases.length ? accepted.length / cases.length : null,
      accepted: accepted.length,
      abstained: cases.length - accepted.length,
      selectiveAccuracy: accepted.length ? accuracy(accepted) : null
    };
  }

  function percentile(values, p) {
    if (!values.length) return null;
    const sorted = values.slice().sort(function (a, b) { return a - b; });
    const rank = (p / 100) * (sorted.length - 1);
    const lo = Math.floor(rank), hi = Math.ceil(rank);
    if (lo === hi) return sorted[lo];
    return sorted[lo] + (sorted[hi] - sorted[lo]) * (rank - lo);
  }

  function latencyStats(cases) {
    const values = cases.map(function (c) { return c.latencyMs; });
    return {
      p50: percentile(values, 50),
      p95: percentile(values, 95),
      max: values.length ? Math.max.apply(null, values) : null,
      mean: values.length ? values.reduce(function (a, b) { return a + b; }, 0) / values.length : null
    };
  }

  function summarise(cases, threshold) {
    return {
      n: cases.length,
      accuracy: accuracy(cases),
      brier: brierScore(cases),
      ece: expectedCalibrationError(cases, 10),
      selective: selectiveStats(cases, threshold),
      latency: latencyStats(cases)
    };
  }

  const api = {
    CLASSES: CLASSES,
    mulberry32: mulberry32,
    generateSyntheticCases: generateSyntheticCases,
    softmax: softmax,
    argmax: argmax,
    applyTemperature: applyTemperature,
    withTemperature: withTemperature,
    accuracy: accuracy,
    brierScore: brierScore,
    reliabilityBins: reliabilityBins,
    expectedCalibrationError: expectedCalibrationError,
    selectiveStats: selectiveStats,
    percentile: percentile,
    latencyStats: latencyStats,
    summarise: summarise
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  global.UncertaintyLab = api;
})(typeof window !== 'undefined' ? window : globalThis);
