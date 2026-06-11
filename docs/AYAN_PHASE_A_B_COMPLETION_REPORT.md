# Ayan AI Evolution — Phase A + Phase B Completion Report

تاريخ الإكمال: 2026-06-11  
الحالة: **مكتمل** — توسعة فوق البنية الحالية دون إعادة تصميم

---

## Architecture Changes

البنية الأصلية **Proposal → Preview → Confirm → Execute** محفوظة بالكامل. التغييرات إضافية فقط:

```mermaid
flowchart TB
  subgraph client [Client]
    Panel[AyanChatPanel + Voice]
    PageCtx[pathname → pageContext]
  end

  subgraph next [Next.js]
    Chat["/api/ai/ayan/chat"]
    Handoff["/api/ai/ayan/handoff"]
    KbSuggest["/api/ai/ayan/knowledge-candidate"]
    Ctx[context.js + pageContext.js]
    Diag[diagnostics.js]
    MenuData[menuData.js — tool retrieval]
    Tools[tools.js — async]
  end

  subgraph laravel [Laravel]
    Tickets[support_tickets + metadata]
    Candidates[support_knowledge_candidates]
    Insights["/menus/:id/analytics/ai-insights"]
  end

  Panel --> PageCtx --> Chat
  Chat --> Ctx
  Chat --> Diag
  Chat --> MenuData
  Chat --> Insights
  Panel --> Handoff --> Tickets
  KbSuggest --> Candidates
```

**تحسين الأداء:** إزالة `items_sample` (30 صنف) من السياق الافتراضي — الاسترجاع عبر `search_items()` عند الحاجة.

---

## Files Added

### Frontend
| File | Purpose |
|------|---------|
| `lib/ai/ayan/pageContext.js` | محرك الوعي السياقي + quick prompts |
| `lib/ai/ayan/menuData.js` | جلب/بحث أصناف من API |
| `lib/ai/ayan/diagnostics.js` | أدوات التشخيص الذاتي |
| `components/support/AyanVoiceInput.jsx` | إدخال صوتي ar/en |
| `app/api/ai/ayan/handoff/route.js` | تحويل لدعم بشري + موضوع Gemini |
| `app/api/ai/ayan/knowledge-candidate/route.js` | اقتراح مقال من تذكرة محلولة |
| `app/admin/ayan/knowledge-candidates/page.jsx` | مراجعة المقترحات |

### Backend
| File | Purpose |
|------|---------|
| `database/migrations/2026_06_11_120000_extend_support_for_ayan_phase_ab.php` | `metadata` على التذاكر + جدول candidates |
| `app/Models/SupportKnowledgeCandidate.php` | نموذج مقترحات المعرفة |

### Docs
| File | Purpose |
|------|---------|
| `docs/AYAN_PHASE_A_B_COMPLETION_REPORT.md` | هذا التقرير |

---

## Files Modified

| File | Changes |
|------|---------|
| `lib/ai/ayan/context.js` | page context، صلاحيات موسعة، سياق أخف |
| `lib/ai/ayan/toolDefinitions.js` | أدوات جديدة + `create_item` |
| `lib/ai/ayan/tools.js` | async، تشخيص، بحث، تحليلات |
| `lib/ai/ayan/prompts.js` | تعليمات copilot + page hints |
| `lib/ai/ayan/executeAction.js` | `create_item`، `navigate` |
| `app/api/ai/ayan/chat/route.js` | page_context، suggested_actions، 6 tool iterations |
| `components/support/AyanChatPanel.jsx` | voice، handoff، contextual prompts، nav actions |
| `components/support/AyanActionConfirmModal.jsx` | create_item + diagnostic label |
| `components/support/AyanFloatingButton.jsx` | menuName |
| `components/support/SupportWorkspace.jsx` | menuName prop |
| `features/support/support.api.js` | `createHandoffTicket` |
| `features/admin/ayan.api.js` | knowledge candidates API |
| `app/admin/ayan/tickets/page.jsx` | زر اقتراح معرفة |
| `components/admin/AdminShell.jsx` | nav candidates |
| `backend/.../SupportController.php` | metadata على التذاكر |
| `backend/.../AdminAyanController.php` | CRUD candidates |
| `backend/routes/api.php` | مسارات candidates |
| `lib/i18n/dictionaries.js` | مفاتيح جديدة |
| Dashboard layouts | تمرير menuName لـ Ayan |

---

## New Tools

| Tool | Phase | Type | Description |
|------|-------|------|-------------|
| `search_items` | A | Read | بحث كامل في قائمة الأصناف |
| `create_item` | A | Mutate + confirm | إضافة صنف جديد |
| `diagnose_menu_visibility` | A | Read + optional fix | تشخيص ظهور القائمة |
| `diagnose_qr_issue` | A | Read + optional fix | تشخيص QR |
| `diagnose_orders_issue` | A | Read + optional fix | تشخيص الطلبات |
| `diagnose_mall_listing_issue` | A | Read | تشخيص ظهور مطعم في المول |
| `get_analytics_summary` | B | Read | يعيد `ai-insights` الموجود + أزرار تنقل |

**أزرار تنقل (ليست mutations):** `suggested_actions` → Open Analytics / Run Full Analysis

---

## Security Review

| Control | Status |
|---------|--------|
| Bearer auth على كل مسارات Ayan | ✅ |
| Rate limit 30/user/hour | ✅ |
| لا تنفيذ mutation بدون modal | ✅ |
| `create_item` / `update_item` محجوبة عن mall_owner | ✅ |
| `change_template` محجوب عن tenant + cashier | ✅ |
| `toggle_accepting_orders` محجوب عن mall + cashier | ✅ |
| التنفيذ عبر `menuApi` → Laravel middleware | ✅ |
| Knowledge candidates: موافقة يدوية فقط | ✅ |
| Handoff: metadata داخل التذكرة فقط | ✅ |

---

## Permission Validation

| Role | search | create | update | toggle orders | template | analytics | diagnostics |
|------|--------|--------|--------|---------------|----------|-----------|-------------|
| owner | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| cashier | ✅ | ✅ | ✅* | ❌ | ❌ | ❌ | ✅ |
| tenant | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ | ✅ |
| mall_owner | ❌ | ❌ | ❌ | ❌ | ❌ | ✅** | ✅ (mall) |

\*كاشير: Laravel `menu.access` على القوائم المعيّنة  
\*\*بدون قائمة نشطة — الأداة غير معرّفة بدون `activeMenu.id`

---

## Voice Features

- `AyanVoiceInput` يستخدم Web Speech API (نفس نمط `VoiceMenuInputPanel`)
- `ar-IQ` / `en-US`
- النص يُرسل عبر نفس `sendAyanMessage` → نفس أدوات Gemini
- لا مسار منفصل — الصوت قناة إدخال فقط

---

## Human Handoff Flow

1. المستخدم يضغط **«تحدث مع الدعم البشري»**
2. `POST /api/ai/ayan/handoff`
3. Gemini يولّد `subject` من آخر 10 رسائل
4. `POST /api/support/tickets` مع:
   - `metadata.conversation_snapshot`
   - `metadata.page_context`
   - plan, role, user_id
5. إيميل للفريق (إن وُجد MAIL)
6. رسالة تأكيد في الشات برقم التذكرة

---

## Knowledge Candidate Flow

1. تذكرة محلولة في `/admin/ayan/tickets`
2. **«اقتراح مقال معرفة»** → `POST /api/ai/ayan/knowledge-candidate`
3. Gemini يولّد `{ title, body, tags, audiences, locale }`
4. يُحفظ في `support_knowledge_candidates` بحالة `pending`
5. المراجعة في `/admin/ayan/knowledge-candidates`
6. **Approve** → ينشئ `support_knowledge_articles` وينشر
7. **Reject** → يُغلق المقترح

لا نشر تلقائي.

---

## Analytics Integration

- **لا محرك تحليلات جديد**
- `get_analytics_summary` يستدعي:
  `GET /menus/{id}/analytics/ai-insights?days=&locale=`
- يعيد `weekly_summary`, `opportunities`, `risks`, `recommendations`
- يضيف `suggested_actions` للتنقل للوحة التحليلات

---

## Test Results

| Test | Method | Result |
|------|--------|--------|
| Migration Phase AB | `php artisan migrate` | ✅ PASS |
| Linter (modified support/ayan files) | IDE diagnostics | ✅ No errors |
| Tool declarations compile | Static review | ✅ |
| Handoff route structure | Code review | ✅ |
| Permissions matrix | Code review | ✅ |

**يُنصح باختبار يدوي:**
- [ ] «قائمتي لا تظهر» → diagnose → تأكيد toggle orders
- [ ] «ابحث عن بيبسي» → search_items
- [ ] «أضف عصير برتقال 2500» → create_item → confirm
- [ ] Voice ar/en في Chrome
- [ ] Handoff من شات نشط
- [ ] Analytics سؤال → ملخص + أزرار
- [ ] Suggest knowledge من تذكرة محلولة

---

## Remaining Future Opportunities

| Item | Priority |
|------|----------|
| RAG embeddings لقاعدة المعرفة | High |
| Streaming ردود Gemini | Medium |
| Redis rate limit موحّد | Medium |
| 👍/👎 على الردود | Medium |
| Bulk price update action | Medium |
| Mall-level analytics tool | Low |
| اقتراح معرفة تلقائي عند resolve | Low |
| ربط `selected_item_id` من صفحة تحرير الصنف | Low |

---

## Deployment Checklist

- [ ] `php artisan migrate` على Railway
- [ ] `GEMINI_API_KEY` على Vercel
- [ ] اختبار handoff + إيميل
- [ ] مراجعة مقترح معرفة واحد end-to-end

---

*Ayan evolved from Support Chatbot to Operational AI Copilot while preserving the original safe architecture.*
