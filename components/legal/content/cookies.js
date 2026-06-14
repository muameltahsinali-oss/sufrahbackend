/** @type {import("../../../lib/legal/documents").LegalDocument} */
export const cookiesDocument = {
  slug: "cookies",
  path: "/cookies",
  title: {
    ar: "سياسة ملفات تعريف الارتباط",
    en: "Cookie Policy",
  },
  shortTitle: {
    ar: "الكوكيز",
    en: "Cookies",
  },
  description: {
    ar: "توضح سياسة ملفات تعريف الارتباط كيف تستخدم منصة طاولة ملفات تعريف الارتباط والتقنيات المماثلة.",
    en: "This Cookie Policy explains how the Tawlah platform uses cookies and similar technologies.",
  },
  sections: [
    {
      id: "introduction",
      title: { ar: "1. مقدمة", en: "1. Introduction" },
      paragraphs: [
        {
          ar: "تستخدم شركة منارة للحلول التقنية، من خلال منصة طاولة (Tawlah)، ملفات تعريف الارتباط (Cookies) وتقنيات تخزين محلية مماثلة لتحسين تجربة الاستخدام وتشغيل المنصة بأمان.",
          en: "Manarah for Technical Solutions, through the Tawlah platform, uses cookies and similar local storage technologies to improve user experience and operate the Platform securely.",
        },
        {
          ar: "تاريخ السريان: 14 يونيو 2026.",
          en: "Effective date: June 14, 2026.",
        },
      ],
    },
    {
      id: "what-are-cookies",
      title: { ar: "2. ما هي ملفات تعريف الارتباط؟", en: "2. What Are Cookies?" },
      paragraphs: [
        {
          ar: "ملفات تعريف الارتباط هي ملفات نصية صغيرة تُخزَّن على جهازكم عند زيارة موقع أو تطبيق ويب. تُستخدم لتذكر تفضيلاتكم، والحفاظ على جلسة تسجيل الدخول، وتحليل الاستخدام.",
          en: "Cookies are small text files stored on your device when you visit a website or web application. They are used to remember preferences, maintain login sessions, and analyze usage.",
        },
      ],
    },
    {
      id: "types",
      title: { ar: "3. أنواع ملفات تعريف الارتباط التي نستخدمها", en: "3. Types of Cookies We Use" },
      subsections: [
        {
          id: "essential",
          title: { ar: "3.1 ضرورية (Essential)", en: "3.1 Essential" },
          paragraphs: [
            {
              ar: "ضرورية لتشغيل المنصة: المصادقة، الأمان، موازنة الحمل، وتفضيل اللغة. لا يمكن تعطيلها دون التأثير على الوظائف الأساسية.",
              en: "Required for Platform operation: authentication, security, load balancing, and language preference. They cannot be disabled without affecting core functionality.",
            },
          ],
        },
        {
          id: "functional",
          title: { ar: "3.2 وظيفية (Functional)", en: "3.2 Functional" },
          paragraphs: [
            {
              ar: "تُحسّن تجربة الاستخدام مثل تذكر إعدادات العرض أو آخر صفحة زُرتموها في لوحة التحكم.",
              en: "Enhance user experience, such as remembering display settings or your last visited dashboard page.",
            },
          ],
        },
        {
          id: "analytics",
          title: { ar: "3.3 تحليلية (Analytics)", en: "3.3 Analytics" },
          paragraphs: [
            {
              ar: "تساعدنا على فهم كيفية استخدام المنصة بشكل مجمّع لتحسين الأداء والميزات. لا تُستخدم لإنشاء ملفات تعريف فردية للضيوف دون إفصاح.",
              en: "Help us understand how the Platform is used in aggregate to improve performance and features. Not used to build individual guest profiles without disclosure.",
            },
          ],
        },
      ],
    },
    {
      id: "local-storage",
      title: { ar: "4. التخزين المحلي", en: "4. Local Storage" },
      paragraphs: [
        {
          ar: "بالإضافة إلى Cookies، قد نستخدم localStorage أو sessionStorage لتخزين تفضيل اللغة (مثل safrah_locale_v1) وحالة الجلسة. تُطبَّق نفس مبادئ الحماية والغرض المحدود.",
          en: "In addition to cookies, we may use localStorage or sessionStorage to store language preference (such as safrah_locale_v1) and session state. The same protection and limited-purpose principles apply.",
        },
      ],
    },
    {
      id: "third-party",
      title: { ar: "5. ملفات تعريف ارتباط الطرف الثالث", en: "5. Third-Party Cookies" },
      paragraphs: [
        {
          ar: "قد تضع بعض مزودي الخدمات (مثل بوابات الدفع أو خدمات التحليلات) ملفات تعريف ارتباط خاصة بهم عند تفاعلكم مع خدماتهم. نحن لا نتحكم في سياساتهم ونشجعكم على مراجعتها.",
          en: "Some service providers (such as payment gateways or analytics services) may set their own cookies when you interact with their services. We do not control their policies and encourage you to review them.",
        },
      ],
    },
    {
      id: "managing",
      title: { ar: "6. إدارة التفضيلات", en: "6. Managing Preferences" },
      paragraphs: [
        {
          ar: "يمكنكم ضبط متصفحكم لرفض أو حذف ملفات تعريف الارتباط. قد يؤدي تعطيل Cookies الضرورية إلى عدم عمل بعض وظائف المنصة (مثل تسجيل الدخول).",
          en: "You can configure your browser to refuse or delete cookies. Disabling essential cookies may prevent some Platform functions (such as login) from working.",
        },
      ],
      list: [
        { ar: "Chrome: الإعدادات ← الخصوصية والأمان ← ملفات تعريف الارتباط.", en: "Chrome: Settings → Privacy and security → Cookies." },
        { ar: "Safari: التفضيلات ← الخصوصية.", en: "Safari: Preferences → Privacy." },
        { ar: "Firefox: الإعدادات ← الخصوصية والأمان.", en: "Firefox: Settings → Privacy & Security." },
      ],
    },
    {
      id: "retention",
      title: { ar: "7. مدة الاحتفاظ", en: "7. Retention Period" },
      paragraphs: [
        {
          ar: "تختلف مدة Cookies حسب النوع: جلسة (تُحذف عند إغلاق المتصفح)، أو دائمة (تبقى حتى انتهاء صلاحيتها أو حذفها يدوياً). Cookies المصادقة تُحدَّث عند كل جلسة نشطة.",
          en: "Cookie duration varies by type: session cookies (deleted when you close the browser) or persistent cookies (remain until expiry or manual deletion). Authentication cookies are refreshed with each active session.",
        },
      ],
    },
    {
      id: "updates",
      title: { ar: "8. التحديثات", en: "8. Updates" },
      paragraphs: [
        {
          ar: "قد نُحدّث هذه السياسة عند إضافة تقنيات جديدة. آخر تحديث: 14 يونيو 2026.",
          en: "We may update this Policy when adding new technologies. Last updated: June 14, 2026.",
        },
      ],
    },
    {
      id: "contact",
      title: { ar: "9. التواصل", en: "9. Contact" },
      paragraphs: [
        {
          ar: "privacy@tawlah.rest — شركة منارة للحلول التقنية / طاولة",
          en: "privacy@tawlah.rest — Manarah for Technical Solutions / Tawlah",
        },
      ],
    },
  ],
};
