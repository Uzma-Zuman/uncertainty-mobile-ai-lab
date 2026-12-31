# Uncertainty-Aware Mobile AI Evaluation Lab

Author: Uzma Zuman, BS Computer Science final year, University of Sahiwal.
Portfolio: https://uzma-zuman.github.io/uzma-zuman-portfolio/

Status: **working AI-assisted synthetic demo, deployed on GitHub Pages. Not a genuine model evaluation.**
AI-assisted scaffold, disclosed. Uzma must review, modify, test, and be able to defend every part before presenting it as her project work.

## Honesty statement

Every case in this prototype is **synthetic and labelled**, generated deterministically in the browser from a seed. There is no real model, real dataset, real user, or real performance result in this repository. All numbers demonstrate evaluation tooling only and must never be quoted as model results.

## Problem

Mobile AI interfaces often show a single confident label with no calibration evidence, no abstention path, no latency awareness, and no offline correction loop. This lab explores the evaluation layer a responsible Flutter and FastAPI product would need before claiming trustworthiness.

## What works locally now

- Deterministic synthetic case generation with seed control and batch sizes 120, 240, 480.
- Calibration metrics: accuracy, Expected Calibration Error over 10 reliability bins, multiclass Brier score.
- Reliability diagram comparing empirical accuracy against mean stated confidence per bin.
- Selective prediction: abstain threshold slider with coverage, abstained count, and selective accuracy.
- Temperature scaling slider showing how softening or sharpening confidence moves ECE and Brier.
- Simulated latency percentiles p50, p95, and max.
- Offline correction queue simulation: queue while offline, honest sync failure while offline, sync on reconnect.
- Case explorer with per-case correction submission.
- Export of run summary JSON and cases CSV, both carrying synthetic labelling.
- Accessible controls, live regions, focus outlines, reduced-motion support, responsive layout.

## Run it

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000/`. No build step, no dependencies, no network calls, no secrets.

## Test it

```bash
node metrics.test.js
```

Eight tests cover deterministic generation, softmax, temperature scaling, hand-checked accuracy, Brier and ECE values, perfect-calibration ECE of zero, selective prediction coverage, percentile interpolation, and summary shape. Latest local run: 8 tests passed. The synthetic demo summary printed by the test is tooling output, not a research result.

## Files

- `index.html`: prototype interface.
- `metrics.js`: pure metrics and synthetic generation logic, shared by page and tests.
- `metrics.test.js`: Node test suite.
- `architecture.md`: planned Flutter, FastAPI, model adapter, and evaluation store architecture.
- `evaluation-plan.md`: pre-registration and reporting plan for a future real evaluation.
- `interview-defence.md`: questions Uzma must be able to answer.
- `screenshots-checklist.md`: honest capture list for portfolio and applications.
- `applicant-learning-tasks.md`: Uzma personal tasks to own this project.
- `orven-case-study-outline.md`: related ORVEN AI case study structure.

## Roadmap to a real version

1. Choose a lawful public dataset after licence check. Record licence and citation.
2. Build Flutter client and FastAPI model adapter with server-side secrets only.
3. Pre-register dataset split, model version, thresholds, and metrics before evaluating.
4. Report sample size, accuracy, macro F1, ECE, Brier, coverage, latency percentiles, and failure cases.
5. Usability tasks only with consenting testers. No invented feedback.
6. Publish only after secret scan, licence file, screenshots, and Uzma defence check.

## Limitations

Synthetic confidence behaviour is designed for demonstration and proves nothing about any real classifier. Latency is simulated, not measured on a device. The correction queue is a browser simulation, not durable mobile storage. Calibration on synthetic data does not transfer to field conditions.
