<div align="center">

# HomeLog by UC

### *Post-Service Home Diary & 90-Day Repeat Discovery Engine (Urban Company Context)*
*NextLeap Product Management Fellowship &bull; Capstone Project*

[![HomeLog MVP](https://img.shields.io/badge/Live_MVP-HomeLog_by_UC-0F0F0F?style=for-the-badge&logo=vercel)](https://homelog-by-urban-company-maf5.vercel.app/)
[![Discovery Engine](https://img.shields.io/badge/Live_Discovery_Engine-Evaluation_Studio-6E42E5?style=for-the-badge&logo=vercel)](https://homelog-by-urban-company.vercel.app/)
[![Golden Set](https://img.shields.io/badge/Golden_Set-20%2F20_(100%25)-16A34A?style=for-the-badge)](./shared-research/AI_Evidence_Log.md)
[![Stack](https://img.shields.io/badge/React_18_%7C_Vite-Tailwind_CSS-38B2AC?style=for-the-badge&logo=react)](https://react.dev)

</div>

> **Product Lead & Architecture:** **Aditya Naagar** (`By AN`)  
> **Core Question:** Why do satisfied first-time Urban Company customers stop booking within 90 days, and how can a customer-side home diary lift repeat bookings without discounts, pricing changes, UC account scraping, or auto-booking?

---

## Live Application Links

| Deliverable | Live URL | Purpose |
| :--- | :--- | :--- |
| **HomeLog by UC (MVP)** | [https://homelog-by-urban-company-maf5.vercel.app/](https://homelog-by-urban-company-maf5.vercel.app/) | Customer-facing post-service home diary, anti-nudge checks, opt-in reminders, and `.ics` calendar export |
| **AI Discovery Engine** | [https://homelog-by-urban-company.vercel.app/](https://homelog-by-urban-company.vercel.app/) | Bias-mitigated Play Store review analyzer (2,500 raw -> 200 corpus) and 20-item Golden Set evaluator |
| **AI Evidence Log** | [shared-research/AI_Evidence_Log.md](./shared-research/AI_Evidence_Log.md) | Sources, exclusion funnel, 20 hand-labelled reviews, and 3 corrected classifier mistakes |

---

## The Real-World Story: Why Satisfied Customers Churn

When a first-time Urban Company customer books a Split AC service or RO check and rates it 5 stars, the job feels **"done and dusted."** Ninety days later, they often do not return to UC, not because they were unhappy, but because:

1. **Post-Service Memory Gap:** Past order cards show generic SKU names without appliance context, parts/chemicals used, or technician notes, forcing customers to search old UPI screenshots or paper slips.
2. **Preventive Upkeep Blind Spot:** Homeowners do not track when filters, coils, geysers, or chimneys are due for routine care, so they wait until breakdown.
3. **Category Amnesia:** Single-category users anchor UC mentally to Salon or Deep Cleaning and default to Google Maps or society groups for plumbing, electrical, or appliance needs.
4. **Local Provider Lock-In:** Customers save a trusted technician's phone number on WhatsApp to preserve home context rather than starting from scratch in the app.

### Evidence Behind the Hypothesis
- **Primary Research (`N = 17` Tally Survey + `4` Round-2 WhatsApp Interviews):** `94%` were paid UC users, yet `41%` did not repeat within 90 days and `18%` were unsure, concentrated in **AC & Appliance Repair (`35%`)**, **Salon (`24%`)**, and **Plumbing & Electrical (`18%`)**.
- **Public Review Ingestion (`2,500` Google Play Store Reviews):** Raw app store feeds are dominated by **Negativity Bias** (loud 1-star lateness, refund, pricing, and InstaHelp complaints) and generic 5-star praise. Filtering out operational noise isolates the quiet customer-side retention signals.

---

## Monorepo Architecture

```text
HomeLog by UC/
├── 01-discovery-engine/     # Bias-Mitigated AI Discovery Engine & 20-Item Golden Set Evaluator
├── 02-homelog-mvp/          # HomeLog by UC Customer-Side Upkeep Diary (Master-Detail UI)
├── shared-research/         # Golden Set, 200-item corpus, AI Evidence Log & Stitch screens
└── n8n-workflows/           # Exported Webhook + Form Trigger -> LLM n8n workflow
```

### 1. [`01-discovery-engine/`](./01-discovery-engine) (AI Discovery & Evaluation Studio)
- **Two-Stage Bias Mitigation (`POST /api/analyze`):** Supports `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `N8N_WEBHOOK_URL` with a deterministic fallback so deployments work with zero API keys.
- **Golden Set Evaluator (`/golden-set`):** Evaluates all 20 hand-labelled items from `shared-research/golden_set_20.json` across 8 public sources (`20 / 20` exact agreement) and exports a Markdown audit table.

### 2. [`02-homelog-mvp/`](./02-homelog-mvp) (HomeLog by UC MVP)
- **Master-Detail Home Diary:** Clean ledger of logged services with 1-click sample household presets (`Renter 2BHK` / `Family Home`) and a modal `Log a Service` sheet covering all 12 core UC categories.
- **Anti-Nudge Guardrail (`lifecycleEngine.js`):** Explicitly surfaces `"Healthy: No Service Needed Yet"` with remaining weeks when an appliance is inside its healthy window, blocking premature nudges.
- **Opt-In Controls & Prep:** Includes `"Remind me 1 week before due (no promos)"`, 1-click `.ics` calendar export, a 4-point **Before You Schedule** prep grid, and a collapsed `"How Timing & Warranty Checks Work"` guardrail log.

### 3. [`shared-research/`](./shared-research)
- `AI_Evidence_Log.md`: Public AI Evidence Log (sources, 20-item Golden Set, 3 real corrected classifier mistakes).
- `golden_set_20.json`: 20 human-labelled multi-source feedback items.
- `public_feedback_corpus.csv` & `ingestion_stats.json`: Top 200 pre-filtered Play Store reviews and funnel counts.
- `stitch-screens/`: Master-Detail UI reference screens and design system.

---

## Local Setup & Deployment

Both apps are configured for zero-config **Vercel** (`vercel.json`) deployment. Set the project **Root Directory** to either `01-discovery-engine` or `02-homelog-mvp`.

```bash
# Run 01-discovery-engine locally
cd 01-discovery-engine
npm install
npm run dev

# Run 02-homelog-mvp locally
cd 02-homelog-mvp
npm install
npm run dev
```

> **Optional Environment Variables:** Set `GEMINI_API_KEY`, `OPENAI_API_KEY`, or `N8N_WEBHOOK_URL` in `.env`. Both apps ship with deterministic fallback engines and run cleanly with zero external keys.
