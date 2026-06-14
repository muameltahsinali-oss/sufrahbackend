/** @type {import("../../../lib/legal/documents").LegalDocument} */
export const privacyDocument = {
  slug: "privacy",
  path: "/privacy",
  title: {
    ar: "سياسة الخصوصية",
    en: "Privacy Policy",
  },
  shortTitle: {
    ar: "الخصوصية",
    en: "Privacy",
  },
  description: {
    ar: "توضح سياسة الخصوصية هذه كيفية جمع شركة منارة للحلول التقنية واستخدامها وحمايتها للبيانات الشخصية عند استخدام منصة طاولة.",
    en: "This Privacy Policy explains how Manarah for Technical Solutions collects, uses, and protects personal data when you use the Tawlah platform.",
  },
  sections: [
    {
      id: "introduction",
      title: { ar: "1. مقدمة", en: "1. Introduction" },
      paragraphs: [
        {
          ar: "مرحباً بكم في طاولة (Tawlah)، منصة قائمة الطعام الرقمية المقدمة من شركة منارة للحلول التقنية (شركة منارة للحلول التقنية). نحن نلتزم بحماية خصوصيتكم وبياناتكم الشخصية وفقاً لمبادئ الخصوصية المعترف بها دولياً والقوانين المعمول بها في جمهورية العراق.",
          en: "Welcome to Tawlah, the digital menu platform provided by Manarah for Technical Solutions. We are committed to protecting your privacy and personal data in accordance with internationally recognized privacy principles and applicable laws of the Republic of Iraq.",
        },
        {
          ar: "تشرح هذه السياسة أنواع البيانات التي نجمعها، وأسباب جمعها، وكيفية استخدامها ومشاركتها، وحقوقكم المتعلقة ببياناتكم. باستخدامكم لمنصة طاولة، فإنكم تقرون بقراءة هذه السياسة وفهمها.",
          en: "This Policy explains what data we collect, why we collect it, how we use and share it, and your rights regarding your data. By using Tawlah, you acknowledge that you have read and understood this Policy.",
        },
      ],
    },
    {
      id: "definitions",
      title: { ar: "2. التعريفات", en: "2. Definitions" },
      list: [
        { ar: "«المنصة» أو «طاولة»: منصة البرمجيات كخدمة (SaaS) التي تمكّن المطاعم والمقاهي من إنشاء وإدارة القوائم الرقمية واستقبال الطلبات.", en: "“Platform” or “Tawlah”: the Software-as-a-Service (SaaS) platform enabling restaurants and cafés to create and manage digital menus and receive orders." },
        { ar: "«الشركة» أو «نحن»: شركة منارة للحلول التقنية، المشغّلة لمنصة طاولة.", en: "“Company,” “we,” or “us”: Manarah for Technical Solutions, operator of Tawlah." },
        { ar: "«المطعم» أو «العميل»: أي شخص اعتباري أو طبيعي يشترك في المنصة لإدارة قائمة مطعمه.", en: "“Restaurant” or “Customer”: any legal or natural person subscribing to the Platform to manage their restaurant menu." },
        { ar: "«الزائر» أو «ضيف المطعم»: أي شخص يتصفح قائمة رقمية أو يقدّم طلباً عبر المنصة.", en: "“Visitor” or “Guest”: any person browsing a digital menu or placing an order through the Platform." },
        { ar: "«البيانات الشخصية»: أي معلومات ترتبط بشخص طبيعي محدد أو قابل للتحديد.", en: "“Personal Data”: any information relating to an identified or identifiable natural person." },
        { ar: "«محتوى المستخدم»: الصور والشعارات والأوصاف وملفات CSV وأي مواد يرفعها المطعم إلى المنصة.", en: "“User Content”: images, logos, descriptions, CSV files, and any materials uploaded by a Restaurant to the Platform." },
      ],
    },
    {
      id: "data-controller",
      title: { ar: "3. جهة التحكم بالبيانات", en: "3. Data Controller" },
      paragraphs: [
        {
          ar: "تعمل شركة منارة للحلول التقنية كجهة تحكم بالبيانات فيما يتعلق ببيانات حسابات المطاعم والبيانات التشغيلية للمنصة. بالنسبة لبيانات ضيوف المطاعم (مثل أرقام الهواتف المقدمة عند الطلب)، يعمل المطعم عادةً كجهة تحكم أولية، وتعمل طاولة كمعالج بيانات نيابة عن المطعم لتقديم الخدمة.",
          en: "Manarah for Technical Solutions acts as the data controller regarding Restaurant account data and Platform operational data. For guest data (such as phone numbers provided when ordering), the Restaurant typically acts as the primary controller, and Tawlah acts as a data processor on the Restaurant’s behalf to deliver the service.",
        },
        {
          ar: "للاستفسارات المتعلقة بالخصوصية: privacy@tawlah.rest",
          en: "For privacy inquiries: privacy@tawlah.rest",
        },
      ],
    },
    {
      id: "data-collected",
      title: { ar: "4. البيانات التي نجمعها", en: "4. Data We Collect" },
      subsections: [
        {
          id: "restaurant-data",
          title: { ar: "4.1 بيانات المطاعم والحسابات", en: "4.1 Restaurant and Account Data" },
          list: [
            { ar: "الاسم واسم المطعم ومعلومات الاتصال (البريد الإلكتروني، رقم الهاتف).", en: "Name, restaurant name, and contact information (email, phone number)." },
            { ar: "بيانات تسجيل الدخول والمصادقة.", en: "Login credentials and authentication data." },
            { ar: "معلومات الاشتراك والفوترة (خطة الاشتراك، حالة الدفع، سجل المعاملات).", en: "Subscription and billing information (plan, payment status, transaction history)." },
            { ar: "إعدادات المنيو والصلاحيات وبيانات الموظفين المصرّح لهم.", en: "Menu settings, permissions, and authorized staff data." },
          ],
        },
        {
          id: "guest-data",
          title: { ar: "4.2 بيانات ضيوف المطاعم", en: "4.2 Restaurant Guest Data" },
          paragraphs: [
            {
              ar: "لا تصل طاولة عمداً إلى أرقام هواتف ضيوف المطاعم أو تفحصها إلا عند الضرورة لتقديم وظائف المنصة، أو الامتثال للالتزامات القانونية، أو الاستجابة لحوادث أمنية، أو عند طلب دعم من المطعم.",
              en: "Tawlah does not intentionally access or inspect restaurant guests’ phone numbers except when necessary to provide Platform functionality, comply with legal obligations, respond to security incidents, or when support is requested by the Restaurant.",
            },
          ],
          list: [
            { ar: "رقم الهاتف (عند تقديم طلب أو تتبع طلب).", en: "Phone number (when placing or tracking an order)." },
            { ar: "تفاصيل الطلب (الأصناف، الكميات، رقم الطاولة إن وُجد).", en: "Order details (items, quantities, table number if applicable)." },
            { ar: "بيانات تقنية مجهولة الهوية (نوع المتصفح، عنوان IP بشكل مُجمّع).", en: "Pseudonymous technical data (browser type, aggregated IP address)." },
          ],
        },
        {
          id: "user-content",
          title: { ar: "4.3 محتوى المستخدم", en: "4.3 User Content" },
          list: [
            { ar: "صور الأطباق والشعارات.", en: "Food images and logos." },
            { ar: "أوصاف المنتجات والأسعار والفئات.", en: "Product descriptions, prices, and categories." },
            { ar: "ملفات CSV وبيانات مستوردة عبر الذكاء الاصطناعي.", en: "CSV files and AI-imported menu data." },
          ],
        },
        {
          id: "technical-data",
          title: { ar: "4.4 البيانات التقنية", en: "4.4 Technical Data" },
          list: [
            { ar: "سجلات النظام وسجلات الأمان.", en: "System and security logs." },
            { ar: "بيانات الاستخدام والتحليلات المجمّعة.", en: "Aggregated usage and analytics data." },
            { ar: "ملفات تعريف الارتباط (Cookies) والتقنيات المماثلة — راجع سياسة ملفات تعريف الارتباط.", en: "Cookies and similar technologies — see our Cookie Policy." },
          ],
        },
      ],
    },
    {
      id: "data-minimization",
      title: { ar: "5. مبدأ تقليل البيانات", en: "5. Data Minimization" },
      paragraphs: [
        {
          ar: "نجمع فقط البيانات الضرورية لتقديم الخدمة وتحسينها والامتثال للقانون. لا نجمع بيانات شخصية زائدة عن الحاجة، ونشجع المطاعم على جمع الحد الأدنى من بيانات ضيوفهم.",
          en: "We collect only the data necessary to provide, improve, and legally operate the service. We do not collect excessive personal data and encourage Restaurants to collect the minimum guest data required.",
        },
      ],
    },
    {
      id: "purposes",
      title: { ar: "6. أغراض استخدام البيانات", en: "6. Purposes of Data Use" },
      list: [
        { ar: "تقديم وتشغيل منصة طاولة وإنشاء القوائم الرقمية ورموز QR.", en: "Providing and operating Tawlah, digital menus, and QR codes." },
        { ar: "معالجة الاشتراكات السنوية والمدفوعات الإلكترونية.", en: "Processing annual subscriptions and electronic payments." },
        { ar: "استقبال وعرض طلبات الضيوف للمطاعم.", en: "Receiving and displaying guest orders to Restaurants." },
        { ar: "تقديم التحليلات والتقارير للمطاعم.", en: "Providing analytics and reports to Restaurants." },
        { ar: "تقديم ميزات الذكاء الاصطناعي (استيراد القائمة، تحليل الصور).", en: "Delivering AI features (menu import, image analysis)." },
        { ar: "الأمن ومنع الاحتيال واكتشاف إساءة الاستخدام.", en: "Security, fraud prevention, and abuse detection." },
        { ar: "الدعم الفني والرد على الاستفسارات.", en: "Technical support and responding to inquiries." },
        { ar: "الامتثال للالتزامات القانونية.", en: "Compliance with legal obligations." },
      ],
    },
    {
      id: "legal-basis",
      title: { ar: "7. الأساس القانوني للمعالجة", en: "7. Legal Basis for Processing" },
      paragraphs: [
        {
          ar: "نعالج البيانات الشخصية بناءً على: (أ) تنفيذ العقد مع المطعم؛ (ب) موافقة المستخدم حيث يلزم؛ (ج) المصلحة المشروعة في تشغيل المنصة بأمان وكفاءة؛ (د) الالتزامات القانونية المعمول بها في العراق.",
          en: "We process personal data based on: (a) performance of our contract with the Restaurant; (b) user consent where required; (c) legitimate interests in operating the Platform securely and efficiently; (d) applicable legal obligations in Iraq.",
        },
      ],
    },
    {
      id: "sharing",
      title: { ar: "8. مشاركة البيانات", en: "8. Data Sharing" },
      paragraphs: [
        {
          ar: "لا نبيع بياناتكم الشخصية. قد نشارك البيانات مع:",
          en: "We do not sell your personal data. We may share data with:",
        },
      ],
      list: [
        { ar: "مزودي البنية التحتية السحابية والاستضافة.", en: "Cloud infrastructure and hosting providers." },
        { ar: "بوابات الدفع الإلكتروني (مثل القاصة) ومزودي الدفع المستقبليين.", en: "Electronic payment gateways (such as Al-Qassa) and future payment providers." },
        { ar: "مزودي خدمات الذكاء الاصطناعي لمعالجة الصور واستخراج المحتوى.", en: "AI service providers for image processing and content extraction." },
        { ar: "الجهات الرسمية عند وجود التزام قانوني.", en: "Public authorities when legally required." },
      ],
      paragraphs: [
        {
          ar: "جميع مزودي الخدمات ملزمون تعاقدياً بحماية البيانات واستخدامها فقط للأغراض المحددة.",
          en: "All service providers are contractually bound to protect data and use it only for specified purposes.",
        },
      ],
    },
    {
      id: "retention",
      title: { ar: "9. الاحتفاظ بالبيانات", en: "9. Data Retention" },
      paragraphs: [
        {
          ar: "نحتفظ بالبيانات طالما كان الحساب نشطاً أو حسب الحاجة لتقديم الخدمة. بعد إنهاء الاشتراك، قد نحتفظ ببيانات محدودة للامتثال القانوني أو حل النزاعات أو النسخ الاحتياطي لفترة معقولة، ثم نحذفها أو نُعمّمها (إخفاء الهوية).",
          en: "We retain data while the account is active or as needed to provide the service. After subscription termination, we may retain limited data for legal compliance, dispute resolution, or backup for a reasonable period, then delete or anonymize it.",
        },
      ],
    },
    {
      id: "security",
      title: { ar: "10. أمن البيانات", en: "10. Data Security" },
      paragraphs: [
        {
          ar: "نطبق تدابير أمنية تقنية وتنظيمية مناسبة، تشمل: التشفير أثناء النقل (HTTPS/TLS)، وضوابط الوصول، ومراقبة الأنظمة، ونسخ احتياطي دوري. لا يمكن ضمان أمن مطلق لأي نظام عبر الإنترنت، لكننا نعمل على تحسين حمايتنا باستمرار.",
          en: "We implement appropriate technical and organizational security measures, including encryption in transit (HTTPS/TLS), access controls, system monitoring, and periodic backups. No internet system can be guaranteed absolutely secure, but we continuously work to improve our protections.",
        },
      ],
    },
    {
      id: "user-content-ownership",
      title: { ar: "11. ملكية محتوى المطعم", en: "11. Restaurant Content Ownership" },
      paragraphs: [
        {
          ar: "يحتفظ المطعم بملكية محتواه (الصور، الشعارات، الأوصاف، البيانات). تمنح طاولة ترخيصاً محدوداً وغير حصري لاستخدام هذا المحتوى فقط من أجل: التخزين، المعالجة، العرض، التحسين، وإنشاء القوائم الرقمية ضمن المنصة.",
          en: "Restaurants retain ownership of their content (images, logos, descriptions, data). Restaurants grant Tawlah a limited, non-exclusive license to use such content solely to: store, process, display, optimize, and generate digital menus within the Platform.",
        },
      ],
    },
    {
      id: "ai-services",
      title: { ar: "12. خدمات الذكاء الاصطناعي", en: "12. AI Services" },
      paragraphs: [
        {
          ar: "تعتمد بعض ميزات طاولة على خدمات ذكاء اصطناعي تابعة لجهات خارجية (مثل استيراد القائمة من الصور وتحليل المحتوى). قد تُرسل الصور والنصوص إلى هؤلاء المزودين للمعالجة. النتائج المُولّدة بالذكاء الاصطناعي قد تحتوي أحياناً على أخطاء ويجب على المطعم مراجعتها قبل النشر.",
          en: "Some Tawlah features rely on third-party Artificial Intelligence services (such as menu import from images and content analysis). Images and text may be sent to these providers for processing. AI-generated results may occasionally contain inaccuracies and must be reviewed by the Restaurant before publication.",
        },
      ],
    },
    {
      id: "rights",
      title: { ar: "13. حقوقكم", en: "13. Your Rights" },
      paragraphs: [
        {
          ar: "وفقاً للقوانين المعمول بها، قد يكون لكم الحق في:",
          en: "Subject to applicable law, you may have the right to:",
        },
      ],
      list: [
        { ar: "الوصول إلى بياناتكم الشخصية.", en: "Access your personal data." },
        { ar: "تصحيح البيانات غير الدقيقة.", en: "Correct inaccurate data." },
        { ar: "طلب حذف بيانات معينة.", en: "Request deletion of certain data." },
        { ar: "الاعتراض على معالجة معينة أو تقييدها.", en: "Object to or restrict certain processing." },
        { ar: "سحب الموافقة حيث تعتمد المعالجة على الموافقة.", en: "Withdraw consent where processing is consent-based." },
      ],
      paragraphs: [
        {
          ar: "للمطالبة بحقوقكم، تواصلوا معنا على privacy@tawlah.rest. سنرد خلال فترة معقولة.",
          en: "To exercise your rights, contact us at privacy@tawlah.rest. We will respond within a reasonable timeframe.",
        },
      ],
    },
    {
      id: "children",
      title: { ar: "14. الأطفال", en: "14. Children" },
      paragraphs: [
        {
          ar: "منصة طاولة موجهة للمطاعم والمقاهي وليست موجهة للأطفال دون سن 18 عاماً. لا نجمع عن قصد بيانات شخصية من القُصّر.",
          en: "Tawlah is intended for restaurants and cafés and is not directed at children under 18. We do not knowingly collect personal data from minors.",
        },
      ],
    },
    {
      id: "international",
      title: { ar: "15. النقل الدولي للبيانات", en: "15. International Data Transfers" },
      paragraphs: [
        {
          ar: "قد تُخزَّن أو تُعالَج بياناتكم على خوادم خارج العراق عبر مزودي خدمات سحابية. عند حدوث ذلك، نتخذ تدابير مناسبة لحماية البيانات وفقاً للممارسات المعترف بها.",
          en: "Your data may be stored or processed on servers outside Iraq through cloud service providers. When this occurs, we take appropriate measures to protect data in line with recognized practices.",
        },
      ],
    },
    {
      id: "changes",
      title: { ar: "16. التعديلات على هذه السياسة", en: "16. Changes to This Policy" },
      paragraphs: [
        {
          ar: "قد نحدّث هذه السياسة من وقت لآخر. سننشر النسخة المحدّثة على هذه الصفحة مع تاريخ «آخر تحديث». استمرار استخدامكم للمنصة بعد التحديث يُعد قبولاً للسياسة المعدّلة حيث يسمح القانون بذلك.",
          en: "We may update this Policy from time to time. We will publish the updated version on this page with a “Last Updated” date. Continued use of the Platform after an update constitutes acceptance of the revised Policy where permitted by law.",
        },
      ],
    },
    {
      id: "contact",
      title: { ar: "17. التواصل", en: "17. Contact" },
      paragraphs: [
        {
          ar: "شركة منارة للحلول التقنية — طاولة (Tawlah)\nالبريد الإلكتروني للخصوصية: privacy@tawlah.rest\nالبريد الإلكتروني للدعم: support@tawlah.rest\nالموقع: tawlah.rest\nالاختصاص القضائي: جمهورية العراق",
          en: "Manarah for Technical Solutions — Tawlah\nPrivacy email: privacy@tawlah.rest\nSupport email: support@tawlah.rest\nWebsite: tawlah.rest\nJurisdiction: Republic of Iraq",
        },
      ],
    },
  ],
};
