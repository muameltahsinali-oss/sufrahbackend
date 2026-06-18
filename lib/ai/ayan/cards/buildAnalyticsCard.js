/**
 * @param {object} analytics - Laravel analytics payload
 * @param {string} locale
 * @param {{ focus?: "most_viewed"|"summary"|"sales_tips" }} [options]
 */
export function buildAnalyticsCard(analytics, locale, options = {}) {
  const isAr = locale !== "en";
  const focus = options.focus || "summary";
  const kpi = analytics?.kpi || {};
  const mostViewed = Array.isArray(analytics?.products?.most_viewed)
    ? analytics.products.most_viewed.slice(0, 5)
    : [];
  const bestSelling = Array.isArray(analytics?.products?.best_selling)
    ? analytics.products.best_selling.slice(0, 5)
    : [];

  const top = mostViewed[0] || null;
  const topSold = bestSelling[0] || null;

  const titles = {
    most_viewed: isAr ? "الأكثر مشاهدة" : "Most viewed",
    summary: isAr ? "ملخص التحليلات" : "Analytics summary",
    sales_tips: isAr ? "نصائح لتحسين المبيعات" : "Sales improvement tips",
  };

  const tips = focus === "sales_tips" ? buildSalesTips({ kpi, mostViewed, bestSelling, top, topSold }, locale) : [];

  return {
    type: "analytics",
    title: titles[focus] || titles.summary,
    focus,
    kpi: {
      views: kpi.views ?? kpi.total_views ?? null,
      orders: kpi.orders ?? kpi.total_orders ?? null,
      revenue: kpi.revenue ?? null,
      days: kpi.days ?? analytics?.days ?? 30,
    },
    most_viewed: mostViewed.map((item) => ({
      id: item.id,
      name: item.name,
      views: item.views ?? item.view_count ?? 0,
    })),
    best_selling: bestSelling.map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity ?? item.sold ?? 0,
    })),
    highlight: top
      ? {
          name: top.name,
          views: top.views ?? top.view_count ?? 0,
        }
      : null,
    tips,
  };
}

function buildSalesTips({ kpi, mostViewed, bestSelling, top, topSold }, locale) {
  const isAr = locale !== "en";
  const tips = [];
  const views = Number(kpi.views ?? kpi.total_views ?? 0);
  const orders = Number(kpi.orders ?? kpi.total_orders ?? 0);

  if (views < 10 && orders === 0) {
    tips.push(
      isAr
        ? "شارك رمز QR أو رابط القائمة مع زبائنك لجمع المشاهدات أولاً."
        : "Share your QR code or menu link with customers to start collecting views.",
    );
  } else if (views >= 10 && orders === 0) {
    tips.push(
      isAr
        ? "لديك مشاهدات لكن بدون طلبات — تأكد أن القائمة مفتوحة وتقبل الطلبات."
        : "You have views but no orders — make sure your menu is open and accepting orders.",
    );
  }

  if (top && topSold && top.id !== topSold.id) {
    tips.push(
      isAr
        ? `الصنف "${top.name}" يحصل على مشاهدات لكنه ليس الأكثر مبيعاً — راجع السعر والوصف والصورة.`
        : `"${top.name}" gets views but isn't your top seller — review its price, description, and photo.`,
    );
  }

  if (topSold && !tips.some((t) => t.includes(topSold.name))) {
    tips.push(
      isAr
        ? `ركّز على الأصناف الأكثر مبيعاً مثل "${topSold.name}" — ضعها في أعلى القائمة أو أضف عرضاً لها.`
        : `Highlight your best sellers like "${topSold.name}" — move them to the top or add a promotion.`,
    );
  }

  if (views >= 50 && orders > 0 && orders / views < 0.05) {
    tips.push(
      isAr
        ? "نسبة التحويل منخفضة — حسّن صور الأصناف واجعل الأسعار واضحة."
        : "Conversion rate is low — improve item photos and keep prices clear.",
    );
  }

  if (!tips.length) {
    tips.push(
      isAr
        ? "استمر بمشاركة QR وتابع التحليلات أسبوعياً لمعرفة ما ينجح."
        : "Keep sharing your QR and review analytics weekly to see what works.",
    );
  }

  return tips.slice(0, 4);
}

export function analyticsReplyText(card, locale) {
  const isAr = locale !== "en";
  if (!card) {
    return isAr ? "تعذّر تحميل التحليلات." : "Could not load analytics.";
  }

  if (card.focus === "sales_tips") {
    const intro = isAr
      ? "إليك نصائح لتحسين المبيعات بناءً على بيانات قائمتك:"
      : "Here are sales tips based on your menu data:";
    const tips = Array.isArray(card.tips) ? card.tips : [];
    if (!tips.length) {
      return isAr
        ? "لا توجد بيانات كافية بعد. شارك QR لجمع المشاهدات ثم اسألني مجدداً."
        : "Not enough data yet. Share your QR to collect views, then ask again.";
    }
    return [intro, ...tips.map((tip, i) => `${i + 1}. ${tip}`)].join("\n");
  }

  if (card.focus === "most_viewed" && card.highlight) {
    return isAr
      ? `الأكثر مشاهدة: **${card.highlight.name}** (${card.highlight.views} مشاهدة).`
      : `Top viewed item: **${card.highlight.name}** (${card.highlight.views} views).`;
  }

  const parts = [];
  if (card.kpi?.views != null) {
    parts.push(isAr ? `المشاهدات: ${card.kpi.views}` : `Views: ${card.kpi.views}`);
  }
  if (card.kpi?.orders != null) {
    parts.push(isAr ? `الطلبات: ${card.kpi.orders}` : `Orders: ${card.kpi.orders}`);
  }
  if (card.highlight) {
    parts.push(
      isAr
        ? `الأكثر مشاهدة: ${card.highlight.name}`
        : `Most viewed: ${card.highlight.name}`,
    );
  }
  if (!parts.length) {
    return isAr
      ? "لا توجد بيانات تحليلات كافية بعد. شارك QR لجمع المشاهدات."
      : "Not enough analytics data yet. Share your QR to collect views.";
  }
  return parts.join("\n");
}
