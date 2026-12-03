import type { Locale } from './I18nContext';

export const LANDING_COPY: Record<
  Locale,
  {
    navAbout: string;
    navFeatures: string;
    navHowItWorks: string;
    navForEducators: string;
    navLogin: string;
    heroHeadline: string;
    heroSubtitle: string;
    heroPrimaryCta: string;
    heroSecondaryCta: string;
    heroFhirNote: string;
    challengeHeadline: string;
    challengeSub: string;
    challenges: Array<{ title: string; desc: string }>;
    solutionHeadline: string;
    solutionSub: string;
    solutions: Array<{ title: string; desc: string }>;
    howHeadline: string;
    howSub: string;
    steps: Array<{ num: string; title: string; desc: string }>;
    expHeadline: string;
    expSub: string;
    patientExpTitle: string;
    patientExpItems: string[];
    educatorExpTitle: string;
    educatorExpItems: string[];
    featuresHeadline: string;
    featuresSub: string;
    featureTabs: Array<{ id: string; title: string; desc: string; resourceNote: string }>;
    finalHeadline: string;
    finalSubtitle: string;
    finalExplore: string;
    finalEnter: string;
    footerTagline: string;
  }
> = {
  en: {
    navAbout: 'About the Platform',
    navFeatures: 'Features',
    navHowItWorks: 'How It Works',
    navForEducators: 'For Educators',
    navLogin: 'Login',
    heroHeadline: 'Empowering Better Diabetes Care Through Education',
    heroSubtitle:
      'A connected clinical workspace that helps Diabetes Educators deliver personalized education, manage patients, and track learning progress — all in one place.',
    heroPrimaryCta: 'Explore Platform',
    heroSecondaryCta: 'Access Clinical Workspace',
    heroFhirNote: 'Built on HL7 FHIR R4 clinical standards · Real-time patient records & care plans',
    challengeHeadline: 'Diabetes Education Deserves a Better Approach',
    challengeSub:
      'Diabetes educators often juggle disconnected EHR tabs, paper handouts, and manual spreadsheets—leaving clinical insight and patient learning out of sync.',
    challenges: [
      {
        title: 'Disconnected patient education',
        desc: 'Educational handouts and coaching notes live separately from lab results, medications, and active diagnoses.',
      },
      {
        title: 'Difficulty tracking learning progress',
        desc: 'Without structured assessments, educators lack a consistent baseline to measure comprehension across visits.',
      },
      {
        title: 'Limited visibility into patient educational needs',
        desc: 'Identifying specific knowledge gaps—such as insulin storage or hypoglycemia response—requires manual review.',
      },
      {
        title: 'Manual follow-ups and fragmented documentation',
        desc: 'Follow-up appointments, educational goals, and communication notes are scattered across disconnected tools.',
      },
    ],
    solutionHeadline: 'One Connected Workspace. Better Patient Engagement.',
    solutionSub:
      'Unite clinical context with structured diabetes self-management education inside a single FHIR R4 practitioner workspace.',
    solutions: [
      {
        title: 'Patient Management',
        desc: 'Register, search, and maintain patient demographics synced directly with your FHIR R4 Patient directory.',
      },
      {
        title: 'Personalized Education Plans',
        desc: 'Build individualized CarePlans with measurable Goals, target completion dates, and actionable Tasks.',
      },
      {
        title: 'Clinical Assessment',
        desc: 'Evaluate 10 core self-management domains using reusable FHIR Questionnaires and track score progression.',
      },
      {
        title: 'Learning Modules',
        desc: 'Assign structured teaching resources across 9 clinical categories directly to each patient’s CarePlan.',
      },
      {
        title: 'Progress Monitoring',
        desc: 'Review HbA1c, fasting glucose, CGM Time in Range, lipids, renal markers, and vitals alongside learning milestones.',
      },
      {
        title: 'Follow-up Management',
        desc: 'Coordinate clinical Encounters, schedule follow-up Appointments, and log patient Communication notes.',
      },
    ],
    howHeadline: 'How It Works',
    howSub: 'A structured 4-step clinical education workflow from baseline assessment to continuous follow-up.',
    steps: [
      {
        num: '01',
        title: 'Assess',
        desc: 'Understand each patient’s educational needs across 10 standardized self-management domains.',
      },
      {
        num: '02',
        title: 'Personalize',
        desc: 'Create an individual education plan linked to clinical labs, goals, and target dates.',
      },
      {
        num: '03',
        title: 'Educate',
        desc: 'Deliver structured learning materials and hands-on demonstrations tailored to learning gaps.',
      },
      {
        num: '04',
        title: 'Monitor',
        desc: 'Track progress across clinical indicators, task completion, and follow-up appointments.',
      },
    ],
    expHeadline: 'Two Connected Experiences',
    expSub:
      'Aligning the practitioner’s clinical workflow with clear, actionable guidance for the patient.',
    patientExpTitle: 'Patient Experience',
    patientExpItems: [
      'Access personalized learning',
      'Follow assigned education plans',
      'Complete knowledge assessments',
      'Track learning progress',
      'Stay connected with the educator',
    ],
    educatorExpTitle: 'Educator Experience',
    educatorExpItems: [
      'Manage patient directory',
      'Conduct educational assessments',
      'Create personalized plans',
      'Assign learning resources',
      'Monitor patient progress',
    ],
    featuresHeadline: 'Platform Features',
    featuresSub:
      'Explore the modular clinical tools built into the Diabetes Educator Clinical Workspace.',
    featureTabs: [
      {
        id: 'dashboard',
        title: 'Clinical Dashboard',
        desc: 'Population overview showing registered patients, diabetes type distribution, follow-up queues, and upcoming appointments.',
        resourceNote: 'FHIR Resources: Patient · Condition · CarePlan · Appointment',
      },
      {
        id: 'directory',
        title: 'Patient Directory',
        desc: 'Searchable, paginated HL7 FHIR R4 patient registry with instant clinical profile access and demographic editing.',
        resourceNote: 'FHIR Resources: Patient · Condition',
      },
      {
        id: 'lab',
        title: 'Educator Laboratory',
        desc: 'Reusable 10-domain assessment Questionnaire templates paired with standardized LOINC clinical indicator bindings.',
        resourceNote: 'FHIR Resources: Questionnaire · Observation (LOINC)',
      },
      {
        id: 'plans',
        title: 'Education Plans',
        desc: 'Structured CarePlan builder linking identified learning needs, measurable Goals, educational Tasks, and target dates.',
        resourceNote: 'FHIR Resources: CarePlan · Goal · Task',
      },
      {
        id: 'learning',
        title: 'Learning Management',
        desc: 'Categorized Patient Education Library covering fundamentals, CGM, insulin safety, nutrition, foot care, and sick-day rules.',
        resourceNote: '9 Clinical Education Categories · Direct CarePlan Attachment',
      },
      {
        id: 'analytics',
        title: 'Patient Progress Analytics',
        desc: 'Longitudinal clinical trend charts, assessment score comparisons, and clinic cohort analytics with CSV export.',
        resourceNote: 'FHIR Resources: Observation · QuestionnaireResponse · Encounter',
      },
    ],
    finalHeadline: 'Transform Diabetes Education Into a Connected Experience.',
    finalSubtitle: 'Bring patient education, clinical workflows, and progress monitoring together.',
    finalExplore: 'Explore the Platform',
    finalEnter: 'Enter Clinical Workspace',
    footerTagline: 'HL7 FHIR R4 Diabetes Educator Clinical Workspace',
  },
  ar: {
    navAbout: 'عن المنصة',
    navFeatures: 'المزايا',
    navHowItWorks: 'كيف تعمل المنصة',
    navForEducators: 'لمثقفي السكري',
    navLogin: 'تسجيل الدخول',
    heroHeadline: 'تمكين رعاية أفضل للسكري من خلال التثقيف الصحي المتكامل',
    heroSubtitle:
      'مساحة عمل سريرية متصلة تساعد مثقفي السكري على تقديم تثقيف شخصي مخصص، وإدارة المرضى، ومتابعة تقدم التعلم — في مكان واحد.',
    heroPrimaryCta: 'استكشف المنصة',
    heroSecondaryCta: 'الدخول إلى مساحة العمل السريرية',
    heroFhirNote: 'مبنية وفق معيار HL7 FHIR R4 · سجلات مرضى وخطط رعاية متزامنة',
    challengeHeadline: 'التثقيف الصحي للسكري يستحق أسلوباً أفضل',
    challengeSub:
      'يواجه مثقفو السكري صعوبة التنقل بين السجلات المتفرقة والملفات الورقية، مما يفصل المعطيات السريرية عن خطة التثقيف.',
    challenges: [
      {
        title: 'انفصال التثقيف الصحي عن الملف السريري',
        desc: 'تبقى المواد التثقيفية وملاحظات الجلسات منفصلة عن نتائج المختبر والأدوية والتشخيصات النشطة.',
      },
      {
        title: 'صعوبة تتبع تقدم تعلم المريض',
        desc: 'بدون تقييمات مهيكلة، يفتقر المثقفون إلى مقياس موحد لمتابعة الفهم والاستيعاب عبر الزيارات.',
      },
      {
        title: 'محدودية الرؤية لاحتياجات المريض التثقيفية',
        desc: 'يتطلب تحديد الفجوات المعرفية مثل حفظ الإنسولين أو التعامل مع هبوط السكر مراجعة يدوية مرهقة.',
      },
      {
        title: 'المتابعة اليدوية وتشتت التوثيق',
        desc: 'تتوزع مواعيد المتابعة والأهداف التعليمية وملاحظات التواصل بين أنظمة متعددة غير متصلة.',
      },
    ],
    solutionHeadline: 'مساحة عمل واحدة متصلة. تفاعل أفضل مع المريض.',
    solutionSub:
      'تجمع المنصة بين البيانات السريرية والتثقيف الصحي المنهجي للسكري داخل بيئة FHIR R4 موحدة.',
    solutions: [
      {
        title: 'إدارة المرضى',
        desc: 'تسجيل وبحث وتحديث البيانات الديموغرافية للمرضى المتزامنة مباشرة مع دليل FHIR R4.',
      },
      {
        title: 'خطط تثقيف مخصصة',
        desc: 'إنشاء خطط رعاية CarePlan فردية بأهداف قابلة للقياس ومواعيد مستهدفة ومهام عملية.',
      },
      {
        title: 'التقييم السريري والتعليمي',
        desc: 'تقييم ١٠ مجالات أساسية للإدارة الذاتية باستخدام نماذج Questionnaire قابلة لإعادة الاستخدام.',
      },
      {
        title: 'الوحدات والمحتوى التعليمي',
        desc: 'تعيين مواد تثقيفية مصنفة عبر ٩ فئات سريرية وإرفاقها مباشرة بخطة رعاية المريض.',
      },
      {
        title: 'مراقبة التقدم السريري',
        desc: 'متابعة السكر التراكمي HbA1c، الجلوكوز الصائم، مؤشرات CGM، الدهون، وظائف الكلى، والعلامات الحيوية.',
      },
      {
        title: 'إدارة المتابعة والمواعيد',
        desc: 'توثيق الزيارات السريرية Encounters، وجدولة المواعيد Appointments، وتسجيل ملاحظات المتابعة.',
      },
    ],
    howHeadline: 'كيف تعمل المنصة',
    howSub: 'رحلة سريرية مترابطة من ٤ خطوات تبدأ بالتقييم وتستمر بالمتابعة والتحسين.',
    steps: [
      {
        num: '01',
        title: 'التقييم',
        desc: 'فهم الاحتياجات التثقيفية لكل مريض عبر ١٠ مجالات معيارية للإدارة الذاتية.',
      },
      {
        num: '02',
        title: 'التخصيص',
        desc: 'إنشاء خطة تثقيف فردية مرتبطة بالنتائج المخبرية والأهداف والمواعيد المستهدفة.',
      },
      {
        num: '03',
        title: 'التثقيف',
        desc: 'تقديم مواد تعليمية منظمة وإرشادات عملية موجهة لسد الفجوات المعرفية.',
      },
      {
        num: '04',
        title: 'المتابعة',
        desc: 'مراقبة التقدم عبر المؤشرات السريرية وإنجاز المهام ومواعيد المتابعة الدورية.',
      },
    ],
    expHeadline: 'تجربتان متصلتان في منصة واحدة',
    expSub: 'مواءمة سير العمل السريري لمثقف السكري مع توجيه واضح وسهل التطبيق للمريض.',
    patientExpTitle: 'تجربة المريض',
    patientExpItems: [
      'الوصول إلى محتوى تعليمي مخصص',
      'متابعة خطط التثقيف الموكلة إليه',
      'إكمال التقييمات المعرفية',
      'تتبع تقدم التعلم الشخصي',
      'البقاء على تواصل مع مثقف السكري',
    ],
    educatorExpTitle: 'تجربة مثقف السكري',
    educatorExpItems: [
      'إدارة دليل المرضى الشامل',
      'إجراء التقييمات التثقيفية السريرية',
      'تصميم خطط تعليمية مخصصة',
      'تعيين المصادر والمواد التعليمية',
      'مراقبة تقدم المريض عبر الزمن',
    ],
    featuresHeadline: 'مزايا المنصة السريرية',
    featuresSub: 'استعرض الأدوات المتكاملة داخل مساحة عمل مثقف السكري.',
    featureTabs: [
      {
        id: 'dashboard',
        title: 'لوحة التحكم السريرية',
        desc: 'نظرة شاملة على إجمالي المرضى، توزيع أنواع السكري، قوائم المتابعة، والمواعيد القادمة.',
        resourceNote: 'موارد FHIR: Patient · Condition · CarePlan · Appointment',
      },
      {
        id: 'directory',
        title: 'دليل المرضى',
        desc: 'سجل مرضى قابل للبحث والتصفح وفق معيار HL7 FHIR R4 مع وصول فوري للملف السريري.',
        resourceNote: 'موارد FHIR: Patient · Condition',
      },
      {
        id: 'lab',
        title: 'مختبر المثقف السريري',
        desc: 'قوالب استبيانات التقييم ذات العشرة مجالات مع مرجع رموز LOINC القياسية للمؤشرات المخبرية.',
        resourceNote: 'موارد FHIR: Questionnaire · Observation (LOINC)',
      },
      {
        id: 'plans',
        title: 'خطط التثقيف الصحي',
        desc: 'أداة بناء CarePlan لربط الاحتياجات التعليمية بالأهداف والمهام العملية ومواعيد المراجعة.',
        resourceNote: 'موارد FHIR: CarePlan · Goal · Task',
      },
      {
        id: 'learning',
        title: 'إدارة المحتوى التعليمي',
        desc: 'مكتبة تعليمية مصنفة تغطي أساسيات السكري، مراقبة الجلوكوز، الإنسولين، التغذية، والعناية بالقدم.',
        resourceNote: '٩ فئات تثقيف سريري · ربط مباشر بخطة الرعاية',
      },
      {
        id: 'analytics',
        title: 'تحليلات تقدم المرضى',
        desc: 'مخططات الاتجاه السريري، مقارنة التقييمات عبر الزيارات، وتقارير العيادة القابلة للتصدير.',
        resourceNote: 'موارد FHIR: Observation · QuestionnaireResponse · Encounter',
      },
    ],
    finalHeadline: 'حوّل تثقيف السكري إلى تجربة متصلة ومؤثرة.',
    finalSubtitle: 'اجمع بين التثقيف الصحي، وسير العمل السريري، ومتابعة التقدم في منصة واحدة.',
    finalExplore: 'استكشف المنصة',
    finalEnter: 'الدخول إلى مساحة العمل السريرية',
    footerTagline: 'منصة مثقفي السكري السريرية وفق معيار HL7 FHIR R4',
  },
};
