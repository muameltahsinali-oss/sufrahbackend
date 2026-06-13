# Sufrah / Tawlah — Financial Operating Model

**Version:** 1.0 (Final) | **Date:** 2026-06-13  
**Scope:** Infrastructure + AI + pricing — **excludes malls and human labor costs**  
**Storage:** Laravel public disk on Railway (`api.tawlah.rest/storage/...`)

> Arabic executive summary: `[FINAL_COST_EXECUTIVE_SUMMARY.md](FINAL_COST_EXECUTIVE_SUMMARY.md)`

---

## Executive Summary

At **$200–$300/year** per restaurant, Sufrah/Tawlah achieves **65–86% gross margin** on infrastructure and AI with enforced usage quotas. Break-even on platform costs alone requires **~8–12 paying restaurants**.


| Metric                        | Value                  |
| ----------------------------- | ---------------------- |
| Infra + AI @ 100 restaurants  | ~$175/mo               |
| Cost per paying restaurant/mo | $1.20–$2.10            |
| Break-even (infra + AI)       | 8–12 paid restaurants  |
| Recommended primary tier      | Growth @ $300/yr       |
| Primary cost risk             | AI abuse (not Railway) |


---

## 1. Architecture & Cost Stack

```
Browser → Vercel (Next.js) → Railway Laravel API → MySQL
Images  → Laravel public disk → served via /storage/...
AI      → Vercel + Gemini 2.5 Flash (menu photo, Ayan)
Realtime→ Pusher
OTP     → Twilio
```

---

## 2. Monthly Infrastructure + AI Costs

### By restaurant count (USD/month)


| Restaurants | Infra + AI | Per restaurant |
| ----------- | ---------- | -------------- |
| **100**     | ~$175      | ~$1.75         |
| **500**     | ~$460      | ~$0.92         |
| **1,000**   | ~$770      | ~$0.77         |
| **5,000**   | ~$1,850    | ~$0.37         |


### Breakdown @ 100 restaurants


| Line item                              | $/mo      |
| -------------------------------------- | --------- |
| Railway (API + image storage + egress) | ~$45      |
| MySQL                                  | ~$22      |
| Vercel                                 | ~$28      |
| Pusher                                 | $0–49     |
| AI (Gemini, with quotas)               | ~$45      |
| Twilio OTP                             | ~$15      |
| Monitoring / backups / logs            | ~$18      |
| **Total**                              | **~$175** |


---

## 3. Unit Economics


| Unit                                 | Cost           |
| ------------------------------------ | -------------- |
| Paying restaurant/month (infra + AI) | $1.20–$2.10    |
| Menu page visit                      | $0.000004      |
| Ayan message                         | ~$0.012        |
| Image→Menu import (up to 6 photos)   | ~$0.012–$0.018 |
| Voice→Menu import                    | ~$0.010        |
| AI insight                           | ~$0.008        |


---

## 4. Pricing Validation

### Plans


| Plan    | Annual | Monthly equiv | Gross margin (infra + AI) |
| ------- | ------ | ------------- | ------------------------- |
| Starter | $200   | $16.67        | 65–79%                    |
| Growth  | $300   | $25.00        | 76–86%                    |


### @ 100 restaurants, 75% paid, 55% Starter mix


|                       | Value   |
| --------------------- | ------- |
| Net revenue/month     | ~$1,650 |
| Infra + AI cost/month | ~$175   |
| Gross profit/month    | ~$1,475 |
| Gross margin          | ~89%    |


---

## 5. AI Quotas (Current)

| Quota               | Starter | Growth |
| ------------------- | ------- | ------ |
| Ayan messages/month | 100     | 300    |
| Photo→Menu imports  | 9       | 25     |
| Voice→Menu imports  | 15      | 35     |
| AI insights         | 2       | 8      |
| Menu items          | 150     | 500    |

### Cost optimization (Jun 2026)

- **Ayan:** intent routing (Tier A/B/C), FAQ cache (24h), slimmer prompts, 5-min context cache, `systemInstruction`, max 3 tool iterations
- **Insights:** `gemini-2.0-flash-lite`, top-3 payload trim, 12h cache
- **Target:** −30% to −50% Ayan AI cost; avg Gemini calls/message from ~2.5 → ≤1.3

Without quotas, a single abusive account can generate **$50–200/month** in AI costs.

---

## 6. Scaling Roadmap


| Phase  | Restaurants | Infra + AI  | Key action                      |
| ------ | ----------- | ----------- | ------------------------------- |
| Launch | 0–100       | $95–$175    | Enforce AI quotas               |
| Growth | 100–500     | $175–$460   | Monitor Railway image egress    |
| Scale  | 500–1,000   | $460–$770   | Consider object storage (R2)    |
| Expand | 1,000–5,000 | $770–$1,850 | DB read replica; CDN for images |


**Image storage note:** Railway local disk works for launch. At **~300–500 restaurants**, image egress and ephemeral disk risk justify migrating to Cloudflare R2 (documented separately as a future phase).

---

## 7. Break-Even Analysis


| Scenario                   | Paying restaurants needed |
| -------------------------- | ------------------------- |
| Infra + AI only            | 8–12                      |
| + light support            | 15–20                     |
| LTV/CAC @ $300/yr, CAC $65 | LTV/CAC ~3.8×             |


---

## 8. Recommendations

1. Launch with **$300/yr Growth** as primary tier
2. Enforce **AI quotas** before any marketing push
3. Keep images on Railway for now; plan R2 at ~300+ restaurants
4. Batch analytics events before 500+ restaurants
5. Monitor Gemini spend weekly

---

## Related Documents


| Document                                                             | Purpose           |
| -------------------------------------------------------------------- | ----------------- |
| `[FINAL_COST_EXECUTIVE_SUMMARY.md](FINAL_COST_EXECUTIVE_SUMMARY.md)` | Arabic summary    |
| `[SUFRAH_FINAL_REPORTS_INDEX.md](SUFRAH_FINAL_REPORTS_INDEX.md)`     | Report index      |
| `[tools/sufrah-cost-calculator/](tools/sufrah-cost-calculator/)`     | Interactive model |


---

*Sufrah / Tawlah Financial Operating Model — June 2026*