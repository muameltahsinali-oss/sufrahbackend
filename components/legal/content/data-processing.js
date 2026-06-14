/** @type {import("../../../lib/legal/documents").LegalDocument} */
export const dataProcessingDocument = {
  slug: "data-processing",
  path: "/data-processing",
  title: {
    ar: "إشعار معالجة البيانات والخصوصية",
    en: "Data Processing & Privacy Notice",
  },
  shortTitle: {
    ar: "معالجة البيانات",
    en: "Data Processing",
  },
  description: {
    ar: "يُوضّح هذا الإشعار كيف تعالج طاولة البيانات الشخصية نيابة عن المطاعم وبصفتها جهة تحكم لبيانات الحسابات.",
    en: "This notice explains how Tawlah processes personal data on behalf of Restaurants and as a controller for account data.",
  },
  sections: [
    {
      id: "scope",
      title: { ar: "1. نطاق الإشعار", en: "1. Scope of This Notice" },
      paragraphs: [
        {
          ar: "يُكمّل هذا الإشعار سياسة الخصوصية ويُفصّل أدوار معالجة البيانات في منصة طاولة (Tawlah) المقدمة من شركة منارة للحلول التقنية. ينطبق على المطاعم المشتركة وضيوفهم.",
          en: "This notice supplements our Privacy Policy and details data processing roles on Tawlah, provided by Manarah for Technical Solutions. It applies to subscribing Restaurants and their guests.",
        },
        {
          ar: "تاريخ السريان: 14 يونيو 2026. آخر تحديث: 14 يونيو 2026.",
          en: "Effective date: June 14, 2026. Last updated: June 14, 2026.",
        },
      ],
    },
    {
      id: "roles",
      title: { ar: "2. أدوار معالجة البيانات", en: "2. Data Processing Roles" },
      subsections: [
        {
          id: "controller-account",
          title: { ar: "2.1 جهة التحكم — بيانات الحساب", en: "2.1 Controller — Account Data" },
          paragraphs: [
            {
              ar: "تعمل شركة منارة للحلول التقنية كجهة تحكم بالبيانات فيما يخص: بيانات تسجيل المطعم، معلومات الاشتراك والفوترة، سجلات الدخول، وإعدادات المنصة.",
              en: "Manarah for Technical Solutions acts as data controller regarding: Restaurant registration data, subscription and billing information, login records, and Platform settings.",
            },
          ],
        },
        {
          id: "processor-guest",
          title: { ar: "2.2 معالج — بيانات الضيوف", en: "2.2 Processor — Guest Data" },
          paragraphs: [
            {
              ar: "بالنسبة لبيانات ضيوف المطاعم (أرقام الهواتف، تفاصيل الطلبات)، يعمل المطعم كجهة تحكم أولية وتحدد أغراض جمع البيانات. تعمل طاولة كمعالج بيانات تنفّذ تعليمات المطعم لتقديم الخدمة.",
              en: "For restaurant guest data (phone numbers, order details), the Restaurant acts as the primary controller and determines collection purposes. Tawlah acts as a data processor carrying out the Restaurant’s instructions to deliver the service.",
            },
          ],
        },
      ],
    },
    {
      id: "categories",
      title: { ar: "3. فئات البيانات المعالجة", en: "3. Categories of Processed Data" },
      list: [
        { ar: "بيانات الهوية والاتصال (اسم المطعم، البريد، الهاتف).", en: "Identity and contact data (restaurant name, email, phone)." },
        { ar: "بيانات المعاملات (الاشتراك، المدفوعات عبر القاصة أو مزودين آخرين).", en: "Transaction data (subscription, payments via Al-Qassa or other providers)." },
        { ar: "بيانات الطلبات (أصناف، كميات، رقم طاولة، هاتف ضيف).", en: "Order data (items, quantities, table number, guest phone)." },
        { ar: "محتوى المستخدم (صور، أوصاف، ملفات CSV).", en: "User content (images, descriptions, CSV files)." },
        { ar: "بيانات تقنية (سجلات، عناوين IP، معرفات الجلسة).", en: "Technical data (logs, IP addresses, session identifiers)." },
        { ar: "بيانات الذكاء الاصطناعي (صور قائمة مُرسلة للتحليل).", en: "AI data (menu images sent for analysis)." },
      ],
    },
    {
      id: "purposes",
      title: { ar: "4. أغراض المعالجة", en: "4. Processing Purposes" },
      list: [
        { ar: "تقديم الخدمة وتشغيل القوائم الرقمية.", en: "Service delivery and digital menu operation." },
        { ar: "معالجة الطلبات وعرضها للمطعم.", en: "Processing and displaying orders to the Restaurant." },
        { ar: "إدارة الاشتراكات السنوية والمدفوعات.", en: "Managing annual subscriptions and payments." },
        { ar: "تقديم التحليلات والتقارير.", en: "Providing analytics and reports." },
        { ar: "الأمن ومنع الاحتيال.", en: "Security and fraud prevention." },
        { ar: "الدعم الفني.", en: "Technical support." },
        { ar: "الامتثال القانوني.", en: "Legal compliance." },
      ],
    },
    {
      id: "guest-phone-policy",
      title: { ar: "5. سياسة أرقام هواتف الضيوف", en: "5. Guest Phone Number Policy" },
      paragraphs: [
        {
          ar: "لا تصل طاولة عمداً إلى أرقام هواتف ضيوف المطاعم أو تفحصها إلا عند الضرورة من أجل: (أ) تقديم وظائف المنصة (مثل استقبال الطلب أو تتبعه)؛ (ب) الامتثال للالتزامات القانونية؛ (ج) الاستجابة لحوادث أمنية؛ (د) تقديم دعم فني بطلب من المطعم.",
          en: "Tawlah does not intentionally access or inspect restaurant guests’ phone numbers except when necessary for: (a) Platform functionality (such as receiving or tracking orders); (b) legal compliance; (c) security incident response; (d) technical support requested by the Restaurant.",
        },
        {
          ar: "نشجع المطاعم على إبلاغ ضيوفهم بكيفية استخدام بياناتهم وفقاً للقانون العراقي.",
          en: "We encourage Restaurants to inform their guests about how their data is used in accordance with Iraqi law.",
        },
      ],
    },
    {
      id: "subprocessors",
      title: { ar: "6. المعالجون الفرعيون", en: "6. Sub-processors" },
      paragraphs: [
        {
          ar: "قد نستعين بمعالجين فرعيين، بما في ذلك:",
          en: "We may engage sub-processors, including:",
        },
      ],
      list: [
        { ar: "مزودو الاستضافة السحابية والتخزين.", en: "Cloud hosting and storage providers." },
        { ar: "بوابات الدفع الإلكتروني (القاصة وغيرها).", en: "Electronic payment gateways (Al-Qassa and others)." },
        { ar: "مزودو خدمات الذكاء الاصطناعي.", en: "Artificial Intelligence service providers." },
        { ar: "مزودو البريد الإلكتروني والإشعارات.", en: "Email and notification providers." },
      ],
      paragraphs: [
        {
          ar: "نُبرم اتفاقيات مناسبة مع المعالجين الفرعيين تُلزمهم بحماية البيانات واستخدامها فقط للأغراض المحددة.",
          en: "We enter appropriate agreements with sub-processors requiring them to protect data and use it only for specified purposes.",
        },
      ],
    },
    {
      id: "security-measures",
      title: { ar: "7. تدابير الأمن", en: "7. Security Measures" },
      list: [
        { ar: "تشفير البيانات أثناء النقل (TLS/HTTPS).", en: "Encryption of data in transit (TLS/HTTPS)." },
        { ar: "ضوابط وصول مبنية على الأدوار (RBAC) للموظفين والمطاعم.", en: "Role-based access controls (RBAC) for staff and Restaurants." },
        { ar: "مراقبة الأنظمة وسجلات التدقيق.", en: "System monitoring and audit logs." },
        { ar: "نسخ احتياطي دوري.", en: "Periodic backups." },
        { ar: "مراجعات أمنية دورية.", en: "Periodic security reviews." },
      ],
    },
    {
      id: "retention",
      title: { ar: "8. الاحتفاظ بالبيانات", en: "8. Data Retention" },
      paragraphs: [
        {
          ar: "نحتفظ بالبيانات طالما كان ذلك ضرورياً لتقديم الخدمة أو للامتثال القانوني. بيانات الطلبات تُحفظ وفقاً لإعدادات المطعم وحدود الخطة. بعد إنهاء الاشتراك، تُحذف البيانات أو تُعمَّم (إخفاء الهوية) خلال فترة معقولة ما لم يُطلب الاحتفاظ بها قانوناً.",
          en: "We retain data as long as necessary to provide the service or comply with law. Order data is retained according to Restaurant settings and plan limits. After subscription termination, data is deleted or anonymized within a reasonable period unless legal retention is required.",
        },
      ],
    },
    {
      id: "international-transfers",
      title: { ar: "9. النقل الدولي", en: "9. International Transfers" },
      paragraphs: [
        {
          ar: "قد تُعالَج البيانات على خوادم خارج العراق. عند حدوث ذلك، نطبق ضمانات تعاقدية وتقنية مناسبة.",
          en: "Data may be processed on servers outside Iraq. When this occurs, we apply appropriate contractual and technical safeguards.",
        },
      ],
    },
    {
      id: "restaurant-obligations",
      title: { ar: "10. التزامات المطعم", en: "10. Restaurant Obligations" },
      list: [
        { ar: "ضمان وجود أساس قانوني لجمع بيانات الضيوف.", en: "Ensuring a legal basis for collecting guest data." },
        { ar: "تقديم معلومات دقيقة عن القائمة والأسعار ومسببات الحساسية.", en: "Providing accurate menu, pricing, and allergen information." },
        { ar: "عدم رفع بيانات شخصية غير ضرورية.", en: "Not uploading unnecessary personal data." },
        { ar: "الرد على طلبات الضيوف المتعلقة ببياناتهم حيث ينطبق.", en: "Responding to guest data requests where applicable." },
      ],
    },
    {
      id: "ai-processing",
      title: { ar: "11. معالجة الذكاء الاصطناعي", en: "11. AI Processing" },
      paragraphs: [
        {
          ar: "عند استخدام ميزات استيراد القائمة أو تحليل الصور، قد تُرسل الصور والنصوص إلى مزودي ذكاء اصطناعي خارجيين. النتائج قد تحتوي أخطاء — يجب مراجعتها قبل النشر. لا نستخدم محتوى المطعم لتدريب نماذج عامة دون موافقة صريحة.",
          en: "When using menu import or image analysis features, images and text may be sent to external AI providers. Results may contain errors — they must be reviewed before publication. We do not use Restaurant content to train general models without explicit consent.",
        },
      ],
    },
    {
      id: "rights",
      title: { ar: "12. حقوق أصحاب البيانات", en: "12. Data Subject Rights" },
      paragraphs: [
        {
          ar: "يمكن للمطاعم التواصل مع privacy@tawlah.rest لممارسة حقوقهم. يمكن لضيوف المطاعم توجيه طلباتهم في المقام الأول إلى المطعم، مع إمكانية إحالة الطلب إلى طاولة عند الاقتضاء.",
          en: "Restaurants may contact privacy@tawlah.rest to exercise their rights. Restaurant guests should direct requests primarily to the Restaurant, with referral to Tawlah where appropriate.",
        },
      ],
    },
    {
      id: "contact-dpo",
      title: { ar: "13. التواصل", en: "13. Contact" },
      paragraphs: [
        {
          ar: "شركة منارة للحلول التقنية\nطاولة (Tawlah)\nprivacy@tawlah.rest\nlegal@tawlah.rest\nsupport@tawlah.rest\ntawlah.rest — جمهورية العراق",
          en: "Manarah for Technical Solutions\nTawlah\nprivacy@tawlah.rest\nlegal@tawlah.rest\nsupport@tawlah.rest\ntawlah.rest — Republic of Iraq",
        },
      ],
    },
  ],
};
