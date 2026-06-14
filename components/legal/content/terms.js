/** @type {import("../../../lib/legal/documents").LegalDocument} */
export const termsDocument = {
  slug: "terms",
  path: "/terms",
  title: {
    ar: "شروط الخدمة",
    en: "Terms of Service",
  },
  shortTitle: {
    ar: "الشروط",
    en: "Terms",
  },
  description: {
    ar: "تحكم شروط الخدمة هذه استخدامكم لمنصة طاولة المقدمة من شركة منارة للحلول التقنية، بما في ذلك الاشتراكات والمدفوعات ومحتوى المستخدم.",
    en: "These Terms of Service govern your use of the Tawlah platform provided by Manarah for Technical Solutions, including subscriptions, payments, and user content.",
  },
  sections: [
    {
      id: "acceptance",
      title: { ar: "1. قبول الشروط", en: "1. Acceptance of Terms" },
      paragraphs: [
        {
          ar: "بإنشاء حساب أو الاشتراك في منصة طاولة (Tawlah) أو استخدامها، فإنكم توافقون على هذه الشروط وسياسة الخصوصية وسياسة الاستخدام المقبول وسياساتنا القانونية الأخرى. إذا لم توافقوا، يرجى عدم استخدام المنصة.",
          en: "By creating an account, subscribing to, or using Tawlah, you agree to these Terms, our Privacy Policy, Acceptable Use Policy, and other legal policies. If you do not agree, do not use the Platform.",
        },
        {
          ar: "تاريخ السريان: 14 يونيو 2026. آخر تحديث: 14 يونيو 2026.",
          en: "Effective date: June 14, 2026. Last updated: June 14, 2026.",
        },
      ],
    },
    {
      id: "definitions",
      title: { ar: "2. التعريفات", en: "2. Definitions" },
      list: [
        { ar: "«الشركة»: شركة منارة للحلول التقنية.", en: "“Company”: Manarah for Technical Solutions." },
        { ar: "«المنصة» أو «طاولة»: خدمة البرمجيات كخدمة (SaaS) للقوائم الرقمية ورموز QR وإدارة الطلبات.", en: "“Platform” or “Tawlah”: the SaaS service for digital menus, QR codes, and order management." },
        { ar: "«المستخدم» أو «المطعم»: العميل المشترك الذي يستخدم المنصة لإدارة مطعمه أو مقهاه.", en: "“User” or “Restaurant”: the subscribing customer using the Platform for their restaurant or café." },
        { ar: "«الضيف»: زائر يتصفح قائمة رقمية أو يقدّم طلباً.", en: "“Guest”: a visitor browsing a digital menu or placing an order." },
        { ar: "«محتوى المستخدم»: أي مواد يرفعها المطعم (صور، شعارات، أوصاف، ملفات CSV، بيانات مستوردة).", en: "“User Content”: any materials uploaded by the Restaurant (images, logos, descriptions, CSV files, imported data)." },
        { ar: "«الاشتراك»: خطة سنوية مدفوعة للوصول إلى المنصة.", en: "“Subscription”: a paid annual plan for Platform access." },
      ],
    },
    {
      id: "eligibility",
      title: { ar: "3. الأهلية", en: "3. Eligibility" },
      paragraphs: [
        {
          ar: "يجب أن يكون عمركم 18 عاماً على الأقل أو أن تمثلوا كياناً تجارياً مخولاً قانوناً. باستخدامكم للمنصة، تُقرون بأنكم تملكون الصلاحية القانونية للدخول في هذه الشروط نيابة عن أنفسكم أو عن المطعم الذي تمثلونه.",
          en: "You must be at least 18 years old or represent a legally authorized business entity. By using the Platform, you represent that you have legal authority to enter these Terms on your own behalf or on behalf of the Restaurant you represent.",
        },
        {
          ar: "المنصة مخصصة للمطاعم والمقاهي والأعمال الغذائية في جمهورية العراق وخارجها، وفقاً لتوفر الخدمة.",
          en: "The Platform is intended for restaurants, cafés, and food businesses in the Republic of Iraq and elsewhere, subject to service availability.",
        },
      ],
    },
    {
      id: "service-description",
      title: { ar: "4. وصف الخدمة", en: "4. Service Description" },
      paragraphs: [
        {
          ar: "توفر طاولة منصة سحابية تمكّن المطاعم من: إنشاء قوائم رقمية، توليد رموز QR، إدارة الأصناف والفئات، رفع صور الطعام والشعارات، استيراد بيانات القائمة (بما في ذلك عبر الذكاء الاصطناعي)، استقبال طلبات الضيوف، عرض التحليلات والتقارير، وإدارة صلاحيات الموظفين.",
          en: "Tawlah provides a cloud platform enabling Restaurants to: create digital menus, generate QR codes, manage items and categories, upload food images and logos, import menu data (including via AI), receive guest orders, view analytics and reports, and manage staff permissions.",
        },
        {
          ar: "قد نُحدّث أو نُعدّل الميزات من وقت لآخر. لا نضمن توفراً مستمراً دون انقطاع.",
          en: "We may update or modify features from time to time. We do not guarantee uninterrupted availability.",
        },
      ],
    },
    {
      id: "subscription",
      title: { ar: "5. الاشتراك", en: "5. Subscription" },
      paragraphs: [
        {
          ar: "تُقدَّم خطط طاولة باشتراك سنوي فقط. لا تتوفر خطط شهرية حالياً. يبدأ الاشتراك عند تأكيد الدفع أو التفعيل اليدوي المعتمد من الشركة.",
          en: "Tawlah plans are offered on an annual subscription basis only. Monthly plans are not currently available. Subscription begins upon payment confirmation or company-approved manual activation.",
        },
        {
          ar: "يُجدَّد الاشتراك تلقائياً في نهاية كل فترة سنوية ما لم يُلغَ قبل موعد التجديد، وفقاً لإجراءات الإلغاء المذكورة أدناه.",
          en: "Subscriptions renew automatically at the end of each annual period unless cancelled before the renewal date, in accordance with the cancellation procedures below.",
        },
      ],
    },
    {
      id: "payment",
      title: { ar: "6. الدفع", en: "6. Payment" },
      paragraphs: [
        {
          ar: "تُقبل المدفوعات الإلكترونية عبر بوابات الدفع المعتمدة، بما في ذلك بوابة القاصة (Al-Qassa) وأي مزودي دفع إلكتروني آخرين قد ندعمهم مستقبلاً. قد تختلف طرق الدفع المتاحة حسب المنطقة والخطة.",
          en: "Electronic payments are accepted through approved payment gateways, including Al-Qassa and any other electronic payment providers we may support in the future. Available payment methods may vary by region and plan.",
        },
      ],
      list: [
        { ar: "جميع الأسعار معروضة بالعملة المحددة وقت الشراء وقد تخضع للضرائب أو الرسوم المعمول بها.", en: "All prices are displayed in the currency specified at purchase and may be subject to applicable taxes or fees." },
        { ar: "أنتم مسؤولون عن تقديم معلومات دفع صحيحة وكاملة.", en: "You are responsible for providing accurate and complete payment information." },
        { ar: "في حال فشل الدفع، قد نُعلّق أو نُقيّد الوصول إلى المنصة حتى يتم السداد.", en: "If payment fails, we may suspend or restrict Platform access until payment is resolved." },
        { ar: "سياسة الاسترداد: إلا إذا نص القانون العراقي أو اتفاق مكتوب صراحة على خلاف ذلك، الاشتراكات السنوية غير قابلة للاسترداد جزئياً بعد التفعيل.", en: "Refund policy: unless Iraqi law or a written agreement explicitly states otherwise, annual subscriptions are non-refundable on a pro-rata basis after activation." },
      ],
    },
    {
      id: "account",
      title: { ar: "7. الحساب والأمان", en: "7. Account and Security" },
      list: [
        { ar: "أنتم مسؤولون عن سرية بيانات تسجيل الدخول.", en: "You are responsible for maintaining the confidentiality of login credentials." },
        { ar: "يجب إخطارنا فوراً بأي استخدام غير مصرّح به لحسابكم.", en: "You must notify us immediately of any unauthorized use of your account." },
        { ar: "لا يجوز مشاركة الحساب مع أطراف غير مصرّح لهم خارج صلاحيات الموظفين المحددة في المنصة.", en: "You may not share your account with unauthorized parties outside staff permissions defined in the Platform." },
      ],
    },
    {
      id: "user-content",
      title: { ar: "8. محتوى المستخدم والملكية الفكرية", en: "8. User Content and Intellectual Property" },
      paragraphs: [
        {
          ar: "يحتفظ المطعم بملكية محتواه بالكامل. برفع المحتوى إلى المنصة، تمنحون طاولة ترخيصاً محدوداً وغير حصري وقابل للإلغاء وعالمياً لاستخدام محتواكم فقط من أجل: التخزين، المعالجة، العرض، التحسين (بما في ذلك ضغط الصور)، وتوليد القوائم الرقمية ضمن الخدمة.",
          en: "Restaurants retain full ownership of their content. By uploading content to the Platform, you grant Tawlah a limited, non-exclusive, revocable, worldwide license to use your content solely to: store, process, display, optimize (including image compression), and generate digital menus within the service.",
        },
        {
          ar: "تُقرون بأنكم تملكون أو تملكون التراخيص اللازمة لجميع المحتوى الذي ترفعونه، وأنه لا ينتهك حقوق أي طرف ثالث.",
          en: "You represent that you own or have the necessary licenses for all content you upload and that it does not infringe any third-party rights.",
        },
      ],
    },
    {
      id: "acceptable-use",
      title: { ar: "9. الاستخدام المقبول", en: "9. Acceptable Use" },
      paragraphs: [
        {
          ar: "يجب استخدام المنصة وفقاً لسياسة الاستخدام المقبول. يُحظر رفع أو نشر:",
          en: "You must use the Platform in accordance with our Acceptable Use Policy. You may not upload or publish:",
        },
      ],
      list: [
        { ar: "محتوى غير قانوني أو مخالف للأنظمة العراقية.", en: "Content that is illegal or violates Iraqi regulations." },
        { ar: "محتوى ينتهك حقوق الملكية الفكرية.", en: "Content that infringes intellectual property rights." },
        { ar: "برمجيات خبيثة أو أكواد ضارة.", en: "Malware or harmful code." },
        { ar: "مواد مسيئة أو محظورة أو تحريضية.", en: "Offensive, prohibited, or inciting materials." },
      ],
    },
    {
      id: "restaurant-responsibility",
      title: { ar: "10. مسؤولية المطعم عن المحتوى", en: "10. Restaurant Responsibility for Content" },
      paragraphs: [
        {
          ar: "المطعم مسؤول وحده عن: الأسعار، الأصناف، أوصاف المنتجات، المعلومات الغذائية، معلومات مسببات الحساسية، التوفر، والامتثال القانوني لمحتوى قائمته. لا تضمن طاولة دقة المعلومات التي يقدّمها المطعم ولا تتحمل مسؤولية أي أضرار ناتجة عن معلومات قائمة غير دقيقة أو ناقصة.",
          en: "The Restaurant is solely responsible for: prices, menu items, product descriptions, nutritional information, allergen information, availability, and legal compliance of its menu content. Tawlah does not guarantee the accuracy of Restaurant-provided information and is not liable for any harm arising from inaccurate or incomplete menu information.",
        },
      ],
    },
    {
      id: "ai-services",
      title: { ar: "11. خدمات الذكاء الاصطناعي", en: "11. AI Services" },
      paragraphs: [
        {
          ar: "تستخدم بعض ميزات طاولة خدمات ذكاء اصطناعي تابعة لجهات خارجية (مثل استيراد القائمة من الصور وتحليل المحتوى). قد تحتوي النتائج المُولّدة على أخطاء أو omissions. يجب على المطعم مراجعة جميع النتائج قبل النشر والتحقق من دقتها.",
          en: "Some Tawlah features use third-party Artificial Intelligence services (such as menu import from images and content analysis). Generated results may contain errors or omissions. Restaurants must review and verify all results before publication.",
        },
      ],
    },
    {
      id: "data-processing",
      title: { ar: "12. معالجة البيانات", en: "12. Data Processing" },
      paragraphs: [
        {
          ar: "تُحكم جمع واستخدام البيانات الشخصية بموجب سياسة الخصوصية وإشعار معالجة البيانات. لا تصل طاولة عمداً إلى أرقام هواتف ضيوف المطاعم إلا للأغراض المحددة في تلك السياسات.",
          en: "Collection and use of personal data is governed by our Privacy Policy and Data Processing Notice. Tawlah does not intentionally access restaurant guests’ phone numbers except for the purposes specified in those policies.",
        },
      ],
    },
    {
      id: "disclaimers",
      title: { ar: "13. إخلاء المسؤولية", en: "13. Disclaimers" },
      paragraphs: [
        {
          ar: "تُقدَّم المنصة «كما هي» و«حسب التوفر» دون ضمانات صريحة أو ضمنية، بما في ذلك ضمانات الملاءمة لغرض معين أو عدم الانتهاك، إلى الحد الذي يسمح به القانون العراقي.",
          en: "The Platform is provided “as is” and “as available” without express or implied warranties, including warranties of fitness for a particular purpose or non-infringement, to the extent permitted by Iraqi law.",
        },
        {
          ar: "لا نضمن أن المنصة خالية من الأخطاء أو الانقطاعات أو الثغرات الأمنية.",
          en: "We do not warrant that the Platform will be error-free, uninterrupted, or free of security vulnerabilities.",
        },
      ],
    },
    {
      id: "limitation-of-liability",
      title: { ar: "14. تحديد المسؤولية", en: "14. Limitation of Liability" },
      paragraphs: [
        {
          ar: "إلى أقصى حد يسمح به القانون العراقي، لا تتحمل الشركة مسؤولية عن أي أضرار غير مباشرة أو تبعية أو خاصة أو عقابية، أو فقدان أرباح أو بيانات. إجمالي مسؤوليتنا المباشرة عن أي مطالبة لا يتجاوز المبلغ الذي دفعتموه للشركة خلال الاثني عشر (12) شهراً السابقة للمطالبة.",
          en: "To the maximum extent permitted by Iraqi law, the Company shall not be liable for any indirect, consequential, special, or punitive damages, or loss of profits or data. Our total direct liability for any claim shall not exceed the amount you paid to the Company in the twelve (12) months preceding the claim.",
        },
      ],
    },
    {
      id: "indemnification",
      title: { ar: "15. التعويض", en: "15. Indemnification" },
      paragraphs: [
        {
          ar: "توافقون على تعويض الشركة وإبرائها من أي مطالبات أو أضرار أو تكاليف (بما في ذلك أتعاب محاماة معقولة) ناتجة عن: (أ) محتوى المستخدم؛ (ب) مخالفة هذه الشروط؛ (ج) مخالفة القانون أو حقوق الغير.",
          en: "You agree to indemnify and hold harmless the Company from any claims, damages, or costs (including reasonable legal fees) arising from: (a) your User Content; (b) breach of these Terms; (c) violation of law or third-party rights.",
        },
      ],
    },
    {
      id: "termination",
      title: { ar: "16. الإنهاء", en: "16. Termination" },
      paragraphs: [
        {
          ar: "يمكنكم إلغاء اشتراككم وفقاً لإجراءات الفوترة في لوحة التحكم أو بالتواصل مع الدعم. يمكننا تعليق أو إنهاء حسابكم فوراً عند مخالفة هذه الشروط أو سياسة الاستخدام المقبول أو عند عدم السداد.",
          en: "You may cancel your subscription according to billing procedures in the dashboard or by contacting support. We may suspend or terminate your account immediately upon breach of these Terms or the Acceptable Use Policy, or for non-payment.",
        },
        {
          ar: "عند الإنهاء، ينتهي حقكم في استخدام المنصة. قد نحذف أو نُقيّد الوصول إلى محتواكم بعد فترة استرداد معقولة، وفقاً لسياسة الخصوصية.",
          en: "Upon termination, your right to use the Platform ends. We may delete or restrict access to your content after a reasonable retrieval period, in accordance with the Privacy Policy.",
        },
      ],
    },
    {
      id: "governing-law",
      title: { ar: "17. القانون الحاكم والاختصاص", en: "17. Governing Law and Jurisdiction" },
      paragraphs: [
        {
          ar: "تخضع هذه الشروط وتُفسَّر وفقاً لقوانين جمهورية العراق. أي نزاع ينشأ عن هذه الشروط أو استخدام المنصة يخضع للاختصاص القضائي للمحاكم العراقية المختصة، ما لم ينص القانون على خلاف ذلك.",
          en: "These Terms are governed by and construed in accordance with the laws of the Republic of Iraq. Any dispute arising from these Terms or use of the Platform shall be subject to the jurisdiction of competent Iraqi courts, unless the law provides otherwise.",
        },
      ],
    },
    {
      id: "amendments",
      title: { ar: "18. التعديلات", en: "18. Amendments" },
      paragraphs: [
        {
          ar: "قد نُعدّل هذه الشروط من وقت لآخر. سنُخطركم بالتغييرات الجوهرية عبر البريد الإلكتروني أو إشعار داخل المنصة. استمرار الاستخدام بعد سريان التعديلات يُعد قبولاً حيث يسمح القانون بذلك.",
          en: "We may amend these Terms from time to time. We will notify you of material changes via email or in-Platform notice. Continued use after changes take effect constitutes acceptance where permitted by law.",
        },
      ],
    },
    {
      id: "contact",
      title: { ar: "19. التواصل", en: "19. Contact" },
      paragraphs: [
        {
          ar: "شركة منارة للحلول التقنية — طاولة (Tawlah)\nالبريد القانوني: legal@tawlah.rest\nالدعم: support@tawlah.rest\nالموقع: tawlah.rest",
          en: "Manarah for Technical Solutions — Tawlah\nLegal email: legal@tawlah.rest\nSupport: support@tawlah.rest\nWebsite: tawlah.rest",
        },
      ],
    },
  ],
};
