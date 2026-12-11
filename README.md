# HomeLog by Urban Company (`Homelog-by-UrbanCompany`)

Monorepo for the **HomeLog by UC** Consumer Growth Associate Product Manager case study—investigating why satisfied first-time Urban Company core-service customers churn silently within 90 days and isolating customer-side retention levers (excluding discounts, pricing tweaks, pro supply changes, InstaHelp, or refunds).

## Repository Structure

```text
HomeLog by UC/
├── 01-discovery-engine/     # AI Discovery Engine, POST /api/analyze & Golden Set Evaluator (Vite + React + Tailwind)
├── 02-homelog-mvp/          # Customer-facing HomeLog by UC product prototype MVP
├── shared-research/         # Shared datasets, primary research & ingestion logs
│   ├── golden_set_20.json
│   ├── primary_research_summary.json
│   ├── ingestion_stats.json
│   └── public_feedback_corpus.csv
└── n8n-workflows/           # Exported automation workflow JSONs
    └── 01-discovery-engine.json
```

### 1. `01-discovery-engine`
Deployable Vite + React + Tailwind + Serverless API (`POST /api/analyze`) application ready for Vercel or Netlify (Root Directory: `01-discovery-engine`).

- **Discovery Engine (`/`)**:
  - Pre-loads the 200-item pre-filtered public review corpus (`public_feedback_corpus.csv`) alongside the N=17 Tally survey + 4 anonymized WhatsApp Round-2 interviews (`primary_research_summary.json`).
  - Applies two-stage bias mitigation via `POST /api/analyze` (optional `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `N8N_WEBHOOK_URL`, with deterministic rule-based scoring fallback):
    1. **Negativity Bias Filter**: Strips `OUT_OF_SCOPE_SUPPLY_OR_PRICING` (1–2 star pro complaints, late arrivals, refund disputes, discount demands, InstaHelp, redo disputes).
    2. **Silent Churn Isolation**: Classifies satisfied/neutral customer-side signals into `POST_SERVICE_MEMORY_GAP`, `PREVENTIVE_UPKEEP_BLIND_SPOT`, `CATEGORY_AMNESIA`, and `LOCAL_PROVIDER_LOCK_IN`, outputting a ranked Opportunity Table and downloadable JSON report.
- **Golden Set Evaluator (`/golden-set`)**:
  - Evaluates all 20 ground-truth items from `shared-research/golden_set_20.json` using either the built-in `/api/analyze` classifier or a live `N8N_WEBHOOK_URL`.
  - Computes the exact Agreement Score (`X / 20 = Y%`) and provides a one-click **Copy Markdown Table** export for the public AI Evidence Log.
- **Public Review Ingestion (`scripts/pull_playstore_and_reddit.mjs`)**:
  - Pulls 2,500 public Google Play Store reviews (`com.urbanclap.urbanclap`, `country: 'in'`, `lang: 'en'`) via `google-play-scraper` and attempts public unauthenticated Reddit search JSON threads (`r/india`, `r/bangalore`, `r/delhi`, `r/mumbai`).
  - Logs raw vs. filtered counts to `shared-research/ingestion_stats.json` and saves the top 200 pre-filtered items to `shared-research/public_feedback_corpus.csv`.

### 2. `02-homelog-mvp`
Standalone folder reserved for the **HomeLog by UC** customer-facing MVP experience built from the discovery insights above.

### 3. `shared-research`
Canonical cross-app research artifacts consumed by both `01-discovery-engine` and `02-homelog-mvp`:
- `golden_set_20.json`: 20 labeled public feedback items across Google Play Store, Apple App Store, Reddit, YouTube Comments, and Trustpilot.
- `primary_research_summary.json`: Anonymized N=17 Tally survey metrics and 4 Round-2 WhatsApp interviews validating the Post-Service Memory & Upkeep Gap.
- `ingestion_stats.json`: Raw vs. filtered counts from the 2,500-review ingestion run.
- `public_feedback_corpus.csv`: Top 200 pre-filtered customer-side feedback items.

### 4. `n8n-workflows`
- `01-discovery-engine.json`: Importable n8n workflow (`Webhook` + `Form Trigger` → `Code` normalization → `LLM` bias-mitigation classifier → `Code` aggregation → `Respond to Webhook`).

## Quickstart (`01-discovery-engine`)

```bash
cd 01-discovery-engine
npm install
npm run pull-reviews   # Optional: refresh 2,500-review ingestion into ../shared-research/
npm run dev            # Runs Vite + local POST /api/analyze middleware
npm run build          # Type-check + production bundle
```
