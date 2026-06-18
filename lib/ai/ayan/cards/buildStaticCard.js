/**
 * @param {string} workflowId
 * @param {object} context
 * @param {string} locale
 */
export function buildStaticCard(workflowId, context, locale) {
  const isAr = locale !== "en";
  const menu = context?.activeMenu;
  const user = context?.user;
  const base = context.audience === "tenant" ? "/tenant-dashboard" : "/dashboard";

  if (workflowId === "static_current_plan") {
    const plan = String(user?.plan || "starter");
    const status = String(user?.subscription_status || "active");
    return {
      type: "static",
      variant: "plan",
      title: isAr ? "خطتك الحالية" : "Your current plan",
      body: isAr
        ? `الخطة: **${plan}** — الحالة: **${status}**`
        : `Plan: **${plan}** — Status: **${status}**`,
      actions: [
        {
          type: "navigate",
          label: isAr ? "إدارة الفوترة" : "Manage billing",
          href: `${base}/billing`,
        },
      ],
    };
  }

  if (workflowId === "static_share_qr" || workflowId === "static_download_qr") {
    const slug = menu?.slug;
    const publicUrl = slug ? `https://tawlah.rest/m/${slug}` : null;
    const isDownload = workflowId === "static_download_qr";

    return {
      type: "static",
      variant: isDownload ? "qr_download" : "qr_share",
      title: isDownload
        ? isAr
          ? "تحميل QR"
          : "Download QR"
        : isAr
          ? "مشاركة القائمة"
          : "Share your menu",
      body: slug
        ? isAr
          ? `رابط قائمتك: **${publicUrl}**`
          : `Your menu link: **${publicUrl}**`
        : isAr
          ? "أضف رابطاً عاماً للقائمة من الإعدادات أولاً."
          : "Set a public menu slug in settings first.",
      actions: slug
        ? [
            {
              type: "navigate",
              label: isAr ? "فتح صفحة QR" : "Open QR page",
              href: `${base}/menu/qr`,
            },
            {
              type: "navigate",
              label: isAr ? "معاينة القائمة" : "Preview menu",
              href: publicUrl,
            },
          ]
        : [
            {
              type: "navigate",
              label: isAr ? "إعدادات القائمة" : "Menu settings",
              href: `${base}/menu/settings`,
            },
          ],
    };
  }

  return null;
}

export function staticReplyText(card, locale) {
  if (!card?.body) {
    const isAr = locale !== "en";
    return isAr ? "إليك المعلومات المطلوبة." : "Here is the information you asked for.";
  }
  return card.body.replace(/\*\*([^*]+)\*\*/g, "$1");
}
