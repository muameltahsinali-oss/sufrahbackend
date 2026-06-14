/** @type {import("../../../lib/legal/documents").LegalDocument} */
export const acceptableUseDocument = {
  slug: "acceptable-use",
  path: "/acceptable-use",
  title: {
    ar: "سياسة الاستخدام المقبول",
    en: "Acceptable Use Policy",
  },
  shortTitle: {
    ar: "الاستخدام المقبول",
    en: "Acceptable Use",
  },
  description: {
    ar: "تحدد سياسة الاستخدام المقبول القواعد والقيود على استخدام منصة طاولة ومحتوى المستخدم.",
    en: "This Acceptable Use Policy defines the rules and restrictions for using the Tawlah platform and user content.",
  },
  sections: [
    {
      id: "purpose",
      title: { ar: "1. الغرض", en: "1. Purpose" },
      paragraphs: [
        {
          ar: "تهدف هذه السياسة إلى ضمان استخدام آمن وقانوني ومحترم لمنصة طاولة (Tawlah) المقدمة من شركة منارة للحلول التقنية. تنطبق على جميع المستخدمين: المطاعم، الموظفين المصرّح لهم، والزوار.",
          en: "This Policy ensures safe, lawful, and respectful use of Tawlah, provided by Manarah for Technical Solutions. It applies to all users: Restaurants, authorized staff, and visitors.",
        },
      ],
    },
    {
      id: "permitted-use",
      title: { ar: "2. الاستخدام المسموح", en: "2. Permitted Use" },
      paragraphs: [
        {
          ar: "يمكنكم استخدام المنصة للأغراض التجارية المشروعة المتعلقة بإدارة وعرض قائمة مطعمكم واستقبال الطلبات، وفقاً لخطتكم المشتركة.",
          en: "You may use the Platform for legitimate business purposes related to managing and displaying your restaurant menu and receiving orders, in accordance with your subscribed plan.",
        },
      ],
      list: [
        { ar: "إنشاء وتحديث القوائم الرقمية ورموز QR.", en: "Creating and updating digital menus and QR codes." },
        { ar: "رفع صور الطعام والشعارات التي تملكون حق استخدامها.", en: "Uploading food images and logos you have the right to use." },
        { ar: "استيراد بيانات القائمة عبر CSV أو الذكاء الاصطناعي بعد المراجعة.", en: "Importing menu data via CSV or AI after review." },
        { ar: "إدارة الطلبات والتحليلات ضمن حدود خطتكم.", en: "Managing orders and analytics within your plan limits." },
      ],
    },
    {
      id: "prohibited-content",
      title: { ar: "3. المحتوى المحظور", en: "3. Prohibited Content" },
      paragraphs: [
        {
          ar: "يُحظر رفع أو نشر أو توزيع أي من الآتي:",
          en: "You may not upload, publish, or distribute any of the following:",
        },
      ],
      list: [
        { ar: "محتوى غير قانوني بموجب قوانين جمهورية العراق أو القانون الدولي المعمول به.", en: "Content illegal under the laws of the Republic of Iraq or applicable international law." },
        { ar: "محتوى ينتهك حقوق الطبع والنشر أو العلامات التجارية أو الخصوصية.", en: "Content that infringes copyright, trademarks, or privacy rights." },
        { ar: "صور أو أوصاف مضللة عن المنتجات أو الأسعار.", en: "Misleading images or descriptions of products or prices." },
        { ar: "مواد إباحية أو عنيفة أو تحريضية أو تمييزية.", en: "Pornographic, violent, inciting, or discriminatory materials." },
        { ar: "برمجيات خبيثة أو فيروسات أو أكواد مصممة لإلحاق الضرر.", en: "Malware, viruses, or code designed to cause harm." },
        { ar: "محتوى يستغل أو يستهدف القُصّر.", en: "Content that exploits or targets minors." },
        { ar: "بيانات شخصية لأطراف ثالثة دون أساس قانوني أو موافقة.", en: "Third-party personal data without legal basis or consent." },
      ],
    },
    {
      id: "prohibited-conduct",
      title: { ar: "4. السلوك المحظور", en: "4. Prohibited Conduct" },
      list: [
        { ar: "محاولة اختراق المنصة أو تجاوز إجراءات الأمان.", en: "Attempting to hack the Platform or bypass security measures." },
        { ar: "إساءة استخدام واجهات برمجة التطبيقات (API) أو إرسال طلبات آلية مفرطة.", en: "Abusing APIs or sending excessive automated requests." },
        { ar: "انتحال شخصية آخر أو تقديم معلومات حساب كاذبة.", en: "Impersonating others or providing false account information." },
        { ar: "استخدام المنصة لإرسال رسائل غير مرغوب فيها (Spam).", en: "Using the Platform to send spam." },
        { ar: "إعادة بيع أو ترخيص المنصة لطرف ثالث دون إذن.", en: "Reselling or sublicensing the Platform to third parties without authorization." },
        { ar: "عكس هندسة المنصة أو استخراج الشيفرة المصدرية.", en: "Reverse engineering the Platform or extracting source code." },
        { ar: "التدخل في تشغيل المنصة أو تحميلها بشكل يضر بالمستخدمين الآخرين.", en: "Interfering with Platform operation or overloading it in ways that harm other users." },
      ],
    },
    {
      id: "user-content-license",
      title: { ar: "5. محتوى المستخدم والترخيص", en: "5. User Content and License" },
      paragraphs: [
        {
          ar: "يحتفظ المطعم بملكية محتواه. باستخدام المنصة، تمنحون طاولة ترخيصاً محدوداً للتخزين والمعالجة والعرض والتحسين وتوليد القوائم الرقمية فقط. لا يجوز لطاولة استخدام محتواكم لأغراض تسويقية خارج نطاق الخدمة دون موافقتكم.",
          en: "Restaurants retain ownership of their content. By using the Platform, you grant Tawlah a limited license to store, process, display, optimize, and generate digital menus only. Tawlah may not use your content for marketing purposes outside the service scope without your consent.",
        },
      ],
    },
    {
      id: "monitoring-enforcement",
      title: { ar: "6. المراقبة والإنفاذ", en: "6. Monitoring and Enforcement" },
      paragraphs: [
        {
          ar: "نحتفظ بالحق في مراجعة المحتوى عند الاشتباه في مخالفة هذه السياسة أو عند تلقي بلاغ، دون التزام بمراقبة مستمرة لجميع المحتويات. عند المخالفة، قد نُزيل المحتوى أو نُعلّق الحساب أو نُنهي الاشتراك دون إشعار مسبق في الحالات الخطيرة.",
          en: "We reserve the right to review content when we suspect a violation or receive a report, without an obligation to continuously monitor all content. Upon violation, we may remove content, suspend accounts, or terminate subscriptions without prior notice in serious cases.",
        },
      ],
    },
    {
      id: "reporting",
      title: { ar: "7. الإبلاغ عن المخالفات", en: "7. Reporting Violations" },
      paragraphs: [
        {
          ar: "للإبلاغ عن محتوى أو سلوك مخالف، تواصلوا معنا على legal@tawlah.rest مع وصف المخالفة والرابط أو الحساب المعني.",
          en: "To report violating content or conduct, contact us at legal@tawlah.rest with a description of the violation and the relevant link or account.",
        },
      ],
    },
    {
      id: "changes",
      title: { ar: "8. التعديلات", en: "8. Changes" },
      paragraphs: [
        {
          ar: "قد نُحدّث هذه السياسة من وقت لآخر. تاريخ آخر تحديث: 14 يونيو 2026.",
          en: "We may update this Policy periodically. Last updated: June 14, 2026.",
        },
      ],
    },
    {
      id: "contact",
      title: { ar: "9. التواصل", en: "9. Contact" },
      paragraphs: [
        {
          ar: "شركة منارة للحلول التقنية — legal@tawlah.rest",
          en: "Manarah for Technical Solutions — legal@tawlah.rest",
        },
      ],
    },
  ],
};
