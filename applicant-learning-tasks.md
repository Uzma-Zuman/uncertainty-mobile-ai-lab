# Applicant Learning Tasks: Uzma Owns This Project

This prototype is an AI-assisted scaffold. It becomes defensible portfolio work only through Uzma personal understanding and modification. Complete in order, keep dated notes.

## Week 1: understand

1. Read metrics.js line by line. Write in your own words what ECE, Brier score, coverage, and selective accuracy each measure, with one numeric example each.
2. Hand-compute ECE for the two-case example in metrics.test.js and confirm 0.5.
3. Explain why temperature scaling never changes the predicted class but changes ECE.
4. Run the prototype, record three threshold settings and their coverage and selective accuracy. Label synthetic in your notes.

## Week 2: modify

5. Add a macro F1 metric with a unit test using hand-checked values.
6. Add a per-class accuracy table to the interface.
7. Change the synthetic generator difficulty and explain the effect on calibration in writing.
8. Break one test deliberately, read the failure, fix it. Keep the note.

## Week 3: real-data readiness

9. Shortlist two lawful public datasets, check licences, record citation and restrictions.
10. Draft the pre-registration: split, model, thresholds, metrics, failure analysis.
11. Sketch the Flutter screens: prediction, abstain state, correction, offline queue, evaluation summary.
12. List privacy risks and mitigations for user corrections and images.

## Defence check before any application use

- Explain calibration against accuracy without notes, in English, in two minutes.
- Explain abstention trade-offs and when abstaining harms users.
- State exactly which parts were AI-assisted and which parts you wrote or changed.
- State limitations without being prompted.
- Never quote synthetic numbers as results. If asked, say they demonstrate tooling on labelled synthetic data.

## Evidence to keep

Dated learning notes, modified code with meaningful commits, test output, screenshots per checklist, and a short own-voice project summary. No backdated or manufactured activity.
