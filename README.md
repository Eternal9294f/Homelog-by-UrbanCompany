# HomeLog by Urban Company (`Homelog-by-UrbanCompany`)

**HomeLog by UC** is a two-part **Associate Product Manager (Consumer Growth)** product discovery and prototyping monorepo built around a single core question:

> **Why do satisfied first-time Urban Company core-service customers churn silently within 90 days—and what customer-side product lever fixes it without touching discounts, pricing, technician supply, InstaHelp, or refunds?**

---

## Why This Project Exists

When a first-time Urban Company customer books an AC service, RO check, plumbing fix, or deep clean and rates it 4–5 stars, the job feels **"done-and-dusted."** Ninety days later, they often fail to repeat on Urban Company—not because they were unhappy, but because:

1. **Post-Service Memory Gap:** Past order cards show generic SKU names without appliance context, parts/chemicals used, warranty notes, or technician recommendations—forcing customers to search old UPI screenshots, paper slips, or self-WhatsApp chats.
2. **Preventive Upkeep Blind Spot:** Homeowners do not track when filters, coils, geysers, or chimneys are due for routine maintenance, so they wait until breakdown.
3. **Cross-Category Amnesia:** Single-category users anchor UC mentally to Salon or Deep Cleaning and default to Google Maps or society groups for plumbing, electrical, or appliance needs.
4. **Off-Platform Local Provider Lock-In:** Customers save a trusted technician's phone number on WhatsApp to preserve home context rather than starting from scratch in the app.

### Primary & Public Evidence Behind the Hypothesis
- **Primary Research (`N = 17` Tally Survey + `4` Round-2 WhatsApp Interviews):** `94%` were paid UC users, yet `41%` did not repeat within 90 days and `18%` were unsure (`59%` silent lapse/amnesia), concentrated in **AC & Appliance Repair (`35%`)**, **Salon (`24%`)**, and **Plumbing & Electrical (`18%`)**.
- **Public Review Ingestion (`2,500` Google Play Store Reviews):** Raw app store feeds are dominated by **Negativity Bias** (loud 1-star lateness, refund, pricing, and InstaHelp complaints) and generic 5-star praise. Filtering out operational noise isolates the quiet customer-side retention signals.

---

## What Was Built (Monorepo Architecture)

```text
HomeLog by UC/
├── 01-discovery-engine/     # Part 1: Bias-Mitigated AI Discovery Engine & Golden Set Evaluator
├── 02-homelog-mvp/          # Part 2: Customer-Owned Post-Service Upkeep & Recall Ledger MVP
├── shared-research/         # Canonical primary survey, 20-item golden set & 200-item corpus
└── n8n-workflows/           # Exported Webhook + Form Trigger -> LLM n8n workflow
```

### 1. [`01-discovery-engine/`](./01-discovery-engine) — AI Discovery Engine & Golden Set Evaluator
A React + Vite + Tailwind + Serverless (`POST /api/analyze`) application built to **prove the problem quantitatively and audit the AI classifier**:
- **Public Corpus Ingestion (`scripts/pull_playstore_and_reddit.mjs`):** Fetches 2,500 public Google Play Store reviews (`com.urbanclap.urbanclap`, `country: 'in'`, `lang: 'en'`) via `google-play-scraper` and queries public unauthenticated Reddit search endpoints (`r/india`, `r/bangalore`, `r/delhi`, `r/mumbai`), stripping 1–3 word fluff and 1–2 star operational/refund noise to curate the top 200 pre-filtered items.
- **Two-Stage Bias Mitigation (`POST /api/analyze`):** Supports `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `N8N_WEBHOOK_URL` with a deterministic keyword/scoring fallback so deployments work without API keys. Outputs a ranked Opportunity Table (`theme_name`, `mention_count`, `share_pct`, `external_workaround`, `root_cause_hypothesis`, `controllability`, `recommended_target_segment`) and downloadable JSON.
- **Golden Set Evaluator (`/golden-set`):** Runs all 20 ground-truth items from `shared-research/golden_set_20.json` across Play Store, App Store, Reddit, YouTube, and Trustpilot through the exact same `/api/analyze` logic (or a live `N8N_WEBHOOK_URL`), computes the exact Agreement Score (`X / 20 = Y%`), and copies a formatted Markdown audit table for the public AI Evidence Log.

### 2. [`02-homelog-mvp/`](./02-homelog-mvp) — HomeLog by UC Product Prototype
A React + Vite + Tailwind + Serverless (`POST /api/homelog-agent`) customer-facing prototype built to **solve the discovered Memory & Upkeep Gap**:
- **Customer-Owned Service & Asset Ledger (`UpkeepRecallLedger`):** Turns past UC visits into structured household asset records (parts, chemicals, specs, warranty windows, and visit notes).
- **Lifecycle Engine & Anti-Nudge Guardrail (`lifecycleEngine.js`):** Evaluates household setups and logged services to surface timely **30–60 day preventive recall windows** and **Pre-Visit Preparation Cards**, while explicitly blocking premature or noisy promotional nudges (`blockedNudgeCount`).
- **Agent Tool Log (`AgentToolLogDrawer`):** Transparently logs the agent's lifecycle evaluation steps and preset/custom household simulations.

### 3. [`shared-research/`](./shared-research) — Shared Evidence Layer
- `golden_set_20.json`: 20 human-labeled multi-source feedback items (`human_label`, `in_scope_human`).
- `primary_research_summary.json`: Anonymized N=17 Tally survey metrics and 4 Round-2 WhatsApp interview records.
- `ingestion_stats.json`: Raw vs. pre-filtered funnel counts from the 2,500-review ingestion script.
- `public_feedback_corpus.csv`: Top 200 pre-filtered public feedback items.

### 4. [`n8n-workflows/`](./n8n-workflows)
- `01-discovery-engine.json`: Importable n8n workflow (`Webhook Trigger` + `Form Trigger` → `Code` normalization → `LLM` bias-mitigation classifier → `Code` opportunity aggregation → `Respond to Webhook`).

---

## Local Setup & Deployment

Both apps are configured for zero-config **Vercel** (`vercel.json`) and **Netlify** (`netlify.toml`) deployment—simply set the platform **Root Directory** to either `01-discovery-engine` or `02-homelog-mvp`.

### Run `01-discovery-engine` locally
```bash
cd 01-discovery-engine
npm install
npm run pull-reviews   # Optional: refresh 2,500-review ingestion into ../shared-research/
npm run dev            # Vite UI + local POST /api/analyze middleware
npm run build          # TypeScript check + production bundle
```

### Run `02-homelog-mvp` locally
```bash
cd 02-homelog-mvp
npm install
npm run dev            # Vite UI + local POST /api/homelog-agent middleware
npm run build          # Production bundle
```

> **Optional Environment Variables:** Set `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `N8N_WEBHOOK_URL` in `.env` (see each app's `.env.example`). Both applications ship with deterministic fallback engines and run cleanly with zero external keys.
