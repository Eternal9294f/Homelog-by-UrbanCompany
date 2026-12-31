# PRD: HomeLog by UC (Post-Service Home Diary)

## 1. Problem Statement
Satisfied first-time Urban Company core-service customers (4 to 5 star ratings) frequently do not rebook within 90 days. They do not leave because of poor service; they lapse because Urban Company gives them a transactional *"done and dusted"* receipt instead of persistent post-service memory. Months later, they cannot recall what was serviced, what parts/chemicals were used, or when routine upkeep is due, so they default to local technicians or WhatsApp numbers.

## 2. Target Segment
- **Primary:** Tier-1 metro renters and families (Delhi NCR, Bengaluru) who have completed at least one core UC service (Split AC, RO Purifier, Geyser, Kitchen Chimney, Bathroom Deep Clean, Salon) and value reliability over discounts.
- **Excluded:** 1 to 2 star unhappy users (ops/refund issues), tiny urgent Rs 100 repairs, and discount-only hunters.

## 3. Strict Product Guardrails
1. **Zero Discounts or Pricing Changes:** Never offer coupons, promo codes, or price tweaks.
2. **Zero UC Account Scraping or PII:** Never ask for UC logins, phone numbers, home addresses, or invoices.
3. **Zero Auto-Booking or Pro Messaging:** Never book services or contact professionals on the user's behalf.
4. **Anti-Nudge Guarantee:** Explicitly show `"Healthy: No Service Needed Yet (~X weeks remaining)"` whenever an appliance is still inside its healthy window.

## 4. Solution Overview
**HomeLog by UC** is a private, in-app post-service home diary inside the Urban Company consumer app. Customers log what was serviced across 12 core UC categories, see honest upkeep timing, and get opt-in reminders (`"Remind me 1 week before due (no promos)"`), 1-click `.ics` calendar export, and a 4-point **Before You Schedule** prep checklist.

## 5. Data Model (`localStorage` + `lifecycleEngine.js`)
- **Household Context:** `city` (Tier-1 / Tier-2), `householdSetup` (`Solo / Flatmates`, `Couple / Small Family`, `Large / Joint Family`).
- **Service Entry (`services[]`):**
  - `id`: unique string
  - `serviceName`: 1 of 12 core UC categories
  - `elapsedValue` + `elapsedUnit` (`weeks` | `months`)
  - `notes`: optional free-text visit notes
- **Reminder Preferences (`remindersMap`):** `{ [serviceName]: boolean }`
- **Evaluated Output:** `healthyItems[]`, `upcomingItems[]`, `toolExecutions[]` (`read_user_service_log`, `check_lifecycle_interval`, `enforce_anti_nudge_guardrail`).

## 6. Success Metrics
- **Business Metric:** 90-Day Repeat Booking Rate among satisfied 1st-time users.
- **Leading Indicators:** Visit log completion rate, opt-in reminder / `.ics` export rate, prep checklist opens.
- **Guardrail Metrics:** Blocked Nudge Rate (`"Healthy: No Service Needed Yet"`), opt-out rate, tool-selection accuracy.
