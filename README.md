# Smriticare

Offline-first, AI-powered Cognitive Digital Therapeutic & Dementia Care web app (**Smriti-Care**) built for elderly patients, family caregivers, and community health (ASHA) workers.

## Key Features
- **Strictly 3 Languages:** English, Hindi (हिन्दी), and Marathi (मराठी) with instant switching and localized Web Speech TTS voice guidance.
- **Maharashtra / Pan-Indian Cultural Cognitive Games:**
  - *Auditory Recall:* Offline Web Audio API **Tabla & Harmonium** rhythm/raga matching.
  - *Visual Attention:* **Sahyadri & Tadoba** wildlife and heritage spotting.
  - *Sequencing:* **Paithani & Warli** motif pattern memory.
  - *Executive Function:* **Bhaji Mandai & Home Tiffin** ingredient assembly.
- **Adaptive AI (BKT/DCDA) & Anti-Agitation Circuit Breaker:** Dynamically adjusts difficulty (`1–5`), suppresses harsh error sounds, and after 2 consecutive mistakes dims distractors, enlarges hitboxes, and plays calming family voice prompts.
- **Dual UX Modes:**
  - *Elder Companion Mode:* Calm paper-and-ink single-focus card flow with a central breathing/voice orb and large tactile Yes/No/Next pills.
  - *PIN-Locked Caregiver & ASHA Workspace:* Unlocked via the top-right lock icon (`Demo PIN: 1234`) for BKT cognitive trends, sundowning risk alerts, medication/hydration voice recording, Memory Album management, ASHA offline delta-sync, and missed-call IVR callback triggers.
- **Privacy-First & Offline-First:** Local IndexedDB persistence indexed solely by regional pseudo-IDs (no raw PII in telemetry or sync deltas) + Service Worker PWA support.

## Local Development

```bash
npm install
npm test
npm run dev
```

## GitHub Pages Deployment
Built and deployed automatically from `main` via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).
