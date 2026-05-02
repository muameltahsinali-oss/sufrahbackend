# ERD — لوحة مسؤولي المنصة (مسودة عقد)

> الجداول التالية تُضاف أو تُعدّل في الـ backend (Laravel). الأسماء قابلة للضبط مع فريق الـ API.

## أدوار وتعديل `users`

| العمود | النوع | ملاحظة |
|--------|--------|--------|
| `role` أو `role_id` | string / FK | قيم تشمل على الأقل: `owner`, `cashier`, **`platform_admin`** |
| `suspended_at` | timestamp nullable | تعليق الحساب |
| `suspension_reason` | text nullable | سبب داخلي |

## `platform_announcements`

| العمود | النوع |
|--------|--------|
| id | PK |
| title | string |
| body | text |
| type | string (banner, modal, …) |
| starts_at, ends_at | datetime nullable |
| targeting_json | json nullable (خطط، أدوار، …) |
| active | boolean |
| created_at, updated_at | timestamps |

## `admin_audit_logs`

| العمود | النوع |
|--------|--------|
| id | PK |
| admin_user_id | FK → users |
| action | string |
| subject_type, subject_id | string / bigint nullable |
| metadata | json |
| ip | string nullable |
| created_at | timestamp |

## `platform_settings` (مفتاح/قيمة)

| العمود | النوع |
|--------|--------|
| key | string unique |
| value | json |

أمثلة مفاتيح: `maintenance_mode`, `maintenance_message`, `feature_flags`.

## `scheduled_reports` (اختياري — المرحلة 2+)

| العمود | النوع |
|--------|--------|
| id | PK |
| report_type | string |
| cron / next_run_at | … |
| last_file_path | string nullable |
| created_by | FK |

## `stats_daily` (اختياري — تجميع أداء)

| العمود | النوع |
|--------|--------|
| date | date |
| metric | string |
| value | bigint / decimal |

## `application_errors` (اختياري — إن لم يُستخدم Sentry فقط)

| العمود | النوع |
|--------|--------|
| id | PK |
| level | string |
| message | text |
| context | json |
| created_at | timestamp |

---

## علاقات مبسّطة

```
users (role includes platform_admin)
  └── admin_audit_logs (admin_user_id)

platform_announcements — مستقل
platform_settings — مستقل
scheduled_reports — اختياري
stats_daily — اختياري
```
