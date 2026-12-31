# Architecture
```mermaid
flowchart LR
 U[User] --> F[Flutter app]
 F -->|HTTPS JSON| A[FastAPI]
 A --> M[Model adapter]
 A --> E[(Evaluation records)]
 F --> Q[Offline queue]
 Q --> A
 A --> D[Dashboard metrics]
```
Data minimisation: no personal images by default, explicit consent for corrections, delete/export controls, secrets server-side only.

## Working local prototype, 31 December 2026

```mermaid
flowchart LR
  S[Seeded synthetic generator] --> M[metrics.js pure logic]
  M --> U[index.html interface]
  U --> T[Threshold and temperature controls]
  U --> Q[Offline correction queue simulation]
  U --> X[JSON and CSV export, synthetic labelled]
  M --> N[Node tests, 8 passing]
```

The prototype implements the evaluation layer only: calibration, abstention, latency percentiles, offline queue behaviour, and reproducible synthetic batches. It contains no model, dataset, backend, network call, or secret. The Flutter and FastAPI architecture above remains the planned product direction after dataset licence check and pre-registered evaluation.
