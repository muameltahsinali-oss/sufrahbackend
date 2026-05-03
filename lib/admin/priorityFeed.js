/**
 * Priority feed items for the admin control center.
 * @typedef {'critical'|'high'|'medium'} Urgency
 * @typedef {'expiring_subscription'|'failed_payment'|'new_client'|'expired_subscription'|'suspended_client'} FeedCategory
 */

const MS_DAY = 86400000;
const EXPIRING_DAYS = 14;
const NEW_CLIENT_DAYS = 7;

function extractList(res) {
  const d = res?.data;
  if (Array.isArray(d)) return d;
  if (d && Array.isArray(d.data)) return d.data;
  return [];
}

function urgencyOrder(u) {
  if (u === "critical") return 0;
  if (u === "high") return 1;
  return 2;
}

/**
 * Normalize optional API `priority_feed` (camelCase or snake_case).
 * @param {unknown} raw
 */
export function normalizePriorityFeedFromApi(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const id = String(item.id ?? item.item_id ?? "");
    const urgency = String(item.urgency ?? item.urgency_level ?? "medium").toLowerCase();
    const category = String(item.category ?? item.type ?? "unknown");
    const title = String(item.title ?? "");
    const subtitle = String(item.subtitle ?? item.body ?? item.description ?? "");
    const actionLabel = String(item.action_label ?? item.actionLabel ?? "View");
    const href = String(item.href ?? item.link ?? "/admin");
    if (!id || !title) continue;
    out.push({
      id,
      urgency: urgency === "critical" || urgency === "high" || urgency === "medium" ? urgency : "medium",
      category,
      title,
      subtitle,
      actionLabel,
      href,
    });
  }
  return out;
}

/**
 * Build feed from existing admin list endpoints when API overview has no `priority_feed`.
 * @param {object} adminApi — `features/admin/admin.api` client
 * @param {{ limit?: number }} [opts]
 */
export async function buildFallbackPriorityFeed(adminApi, opts = {}) {
  const limit = typeof opts.limit === "number" ? opts.limit : 12;
  let clients = [];
  let payments = [];
  try {
    const [cRes, pRes] = await Promise.all([adminApi.listClients({}), adminApi.listPayments({})]);
    clients = extractList(cRes);
    payments = extractList(pRes);
  } catch {
    return [];
  }

  const now = Date.now();
  /** @type {Map<string, any>} */
  const byKey = new Map();

  function add(item) {
    const key = `${item.category}:${item.id}`;
    if (byKey.has(key)) return;
    byKey.set(key, item);
  }

  for (const p of payments) {
    const st = String(p?.status || "").toLowerCase();
    if (st !== "failed") continue;
    const uid = p?.user_id ?? p?.user?.id;
    const pid = p?.id != null ? String(p.id) : `fp-${uid}-${p?.paid_at || ""}`;
    add({
      id: pid,
      urgency: "critical",
      category: "failed_payment",
      titleKey: "admin.priority.failedPayment.title",
      titleParams: { id: String(uid ?? "—") },
      subtitleKey: "admin.priority.failedPayment.subtitle",
      subtitleParams: {},
      actionLabelKey: "admin.priority.action.reviewPayment",
      href: uid ? `/admin/clients/${uid}` : "/admin/subscriptions/payments",
    });
  }

  for (const c of clients) {
    const id = c?.id;
    if (id == null) continue;
    const sid = String(id);

    if (String(c?.status || "").toLowerCase() === "suspended") {
      add({
        id: `sus-${sid}`,
        urgency: "high",
        category: "suspended_client",
        titleKey: "admin.priority.suspended.title",
        titleParams: { name: String(c?.name || c?.email || sid) },
        subtitleKey: "admin.priority.suspended.subtitle",
        subtitleParams: {},
        actionLabelKey: "admin.priority.action.openClient",
        href: `/admin/clients/${sid}`,
      });
    }

    const expRaw = c?.expiry_date;
    if (expRaw) {
      const end = new Date(expRaw);
      if (!Number.isNaN(end.getTime())) {
        const days = (end - now) / MS_DAY;
        if (days < 0) {
          add({
            id: `expired-${sid}`,
            urgency: "critical",
            category: "expired_subscription",
            titleKey: "admin.priority.expired.title",
            titleParams: { name: String(c?.name || c?.email || sid) },
            subtitleKey: "admin.priority.expired.subtitle",
            subtitleParams: {},
            actionLabelKey: "admin.priority.action.fixSubscription",
            href: `/admin/clients/${sid}`,
          });
        } else if (days <= EXPIRING_DAYS) {
          add({
            id: `exp-${sid}`,
            urgency: days <= 3 ? "critical" : "high",
            category: "expiring_subscription",
            titleKey: "admin.priority.expiring.title",
            titleParams: { name: String(c?.name || c?.email || sid), days: Math.max(0, Math.ceil(days)) },
            subtitleKey: "admin.priority.expiring.subtitle",
            subtitleParams: { date: end.toLocaleDateString() },
            actionLabelKey: "admin.priority.action.renew",
            href: `/admin/clients/${sid}`,
          });
        }
      }
    }

    const created = c?.created_at ? new Date(c.created_at) : null;
    if (created && !Number.isNaN(created.getTime())) {
      const daysOld = (now - created.getTime()) / MS_DAY;
      if (daysOld >= 0 && daysOld <= NEW_CLIENT_DAYS) {
        add({
          id: `new-${sid}`,
          urgency: "medium",
          category: "new_client",
          titleKey: "admin.priority.newClient.title",
          titleParams: { name: String(c?.name || c?.email || sid) },
          subtitleKey: "admin.priority.newClient.subtitle",
          subtitleParams: {},
          actionLabelKey: "admin.priority.action.welcome",
          href: `/admin/clients/${sid}`,
        });
      }
    }
  }

  const list = Array.from(byKey.values());
  list.sort((a, b) => urgencyOrder(a.urgency) - urgencyOrder(b.urgency));
  return list.slice(0, limit);
}

/**
 * Turn feed items with i18n keys into display shape (for components).
 * @param {any[]} items
 * @param {(key: string, params?: object) => string} t
 */
export function resolvePriorityFeedItems(items, t) {
  return items.map((item) => {
    if (item.title && typeof item.title === "string" && !item.titleKey) {
      return {
        ...item,
        actionLabel: item.actionLabel || t("admin.priority.action.view"),
      };
    }
    const title = item.titleKey ? t(item.titleKey, item.titleParams || {}) : String(item.title || "");
    const subtitle = item.subtitleKey ? t(item.subtitleKey, item.subtitleParams || {}) : String(item.subtitle || "");
    const actionLabel = item.actionLabelKey ? t(item.actionLabelKey) : String(item.actionLabel || t("admin.priority.action.view"));
    return {
      ...item,
      title,
      subtitle,
      actionLabel,
    };
  });
}
