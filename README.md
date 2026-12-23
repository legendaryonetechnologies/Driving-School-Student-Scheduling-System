# LEO Driving School & Student Scheduling System (LEO DriveAcademy)

> **Smarter Scheduling. Confident Learning. Better Driving.**  
> Developed by [Legendary One](https://www.legendaryone.in/) — *Where Innovation Meets Excellence*

## Product Overview

**LEO DriveAcademy** is a frontend-only enterprise driving school management, student scheduling, instructor allocation, training vehicle management and business operations demonstration application.

It opens directly into the operational dashboard with a simulated administrator session and persists all fictional business records locally in the browser using **IndexedDB (Dexie.js)**.

## Important Demonstration Notices

- **All business records are fictional.** Names, contact details, Tamil Nadu branches, fees, and vehicle references are illustrative demonstration data.
- **No backend or external services.** No external APIs, servers, authentication providers, payment gateways, SMS/WhatsApp services or government transport portals are connected.
- **Not an official licensing system.** Learner licence records, driving licence coordination, internal assessments, mock tests and completion records do not establish official driving competence or certify roadworthiness.
- **Local browser storage.** Records persist across refreshes and browser restarts on the same device, and are not synchronised across devices or intended for real sensitive personal data.

## Technology Stack

- React 19 + TypeScript (strict) + Vite
- Tailwind CSS v4 (RoadReady Operations Light & Dark Theme)
- Dexie.js (IndexedDB) + Zustand (lightweight preferences)
- TanStack Table + Recharts + Lucide React
- jsPDF / jsPDF-AutoTable + ExcelJS (CSV, Excel, PDF exports)
- Sonner toast notifications
- Vitest + React Testing Library

## Commands

```bash
npm install
npm run dev
npm run typecheck
npm run lint
npm run test
npm run build
npm run preview
```

## Key Architecture

- `src/domain/scheduling/engine.ts` — Centralised interval-overlap detection, turnaround buffers, instructor break/leave checks, maintenance blocks, smart slot recommendations and conflict auditing.
- `src/domain/lesson-credits/ledger.ts` — Deterministic lesson-credit balance ledger (opening, purchased, reserved, released, consumed).
- `src/domain/finance/calculations.ts` — Integer-paise fee, discount, instalment, ageing and non-double-counted financial summary logic.
- `src/database/db.ts` — Versioned Dexie.js IndexedDB schema.
- `src/database/seed/seedData.ts` — Coherent fictional multi-branch seed dataset including deterministic fixture **Kavitha R. (`LEO-STD-0042`)**.
- `src/database/transactions/operations.ts` — Transactional scheduling, completion, cancellation and fee collection operations.

## Deployment (Vercel)

Configured for zero-config static Vite deployment via `vercel.json` with SPA fallback routing to `index.html`.

---

Powered by [Legendary One](https://www.legendaryone.in/)
