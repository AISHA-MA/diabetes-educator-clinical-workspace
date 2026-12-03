import React, { createContext, useContext, useEffect, useState } from 'react';

export type Locale = 'en' | 'ar';

const TRANSLATIONS = {
  en: {
    brandTitle: 'GlucoCare',
    brandSubtitle: 'Diabetes Educator Workspace',
    navSectionClinical: 'Clinical Workspace',
    navSectionEducation: 'Education & Assessment',
    navSectionSystem: 'Workspace System',
    navDashboard: 'Dashboard',
    navDirectory: 'Patient Directory',
    navAppointments: 'Appointments & Follow-Ups',
    navLibrary: 'Education Library',
    navLab: 'Educator Laboratory',
    navAnalytics: 'Reports & Analytics',
    navSettings: 'Profile & Settings',
    activeChartLabel: 'Active Patient Chart',
    newPatient: 'New Patient',
    fhirSetup: 'FHIR Connection',
    backToLanding: 'Public Overview',
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',
    appearanceLabel: 'Appearance',
    languageLabel: 'العربية',

    // Breadcrumbs
    bcDashboard: 'Workspace / Clinical Dashboard',
    bcDirectory: 'Workspace / Patient Directory',
    bcAppointments: 'Workspace / Appointments & Follow-Ups',
    bcLibrary: 'Workspace / Learning Resources',
    bcLab: 'Workspace / Educator Laboratory',
    bcAnalytics: 'Workspace / Reports & Analytics',
    bcSettings: 'Workspace / Profile & Settings',

    // Dashboard
    dashWelcomeTitle: 'Diabetes Educator Clinical Overview',
    dashWelcomeDesc: 'Real-time population metrics, follow-up priorities, and clinical activity synced from your FHIR R4 server.',
    quickActionsTitle: 'Quick Actions',
    qaRegisterPatient: 'Register Patient',
    qaOpenDirectory: 'Patient Directory',
    qaEducationLibrary: 'Education Library',
    qaViewAnalytics: 'View Analytics',
    kpiTotalPatients: 'Total Registered Patients',
    kpiFollowUp: 'Patients Requiring Follow-Up',
    kpiAppointments: 'Upcoming Appointments',
    kpiPendingPlans: 'Pending Education Plans',
    kpiOpenDirectory: 'Open Directory',
    kpiFollowUpHint: 'Active plans or pending tasks',
    kpiAppointmentsHint: 'Scheduled FHIR appointments',
    kpiPendingPlansHint: 'Active & draft CarePlans',
    chartDiabetesDist: 'Patient Distribution by Diabetes Type',
    chartDiabetesDistDesc: 'Computed from FHIR Condition records',
    chartCareActivity: 'Care Plan & Task Activity',
    chartCareActivityDesc: 'Live status across FHIR CarePlan and Task resources',
    followUpQueueTitle: 'Pending Assessments & Follow-Ups',
    upcomingAppointmentsTitle: 'Upcoming Appointments',
    recentPatientsTitle: 'Recent Patient Activities',
    openProfile: 'Open Profile',
    openWorkspace: 'Open Workspace',
    viewPatient: 'View Patient',
    noFollowUpNeeded: 'No patients currently have pending education plans or overdue tasks on the FHIR server.',
    noAppointmentsFound: 'No upcoming FHIR Appointment records found.',
    noPatientsFound: 'No patients registered on the FHIR server yet.',

    // Patient Directory
    dirTitle: 'Patient Directory',
    dirDesc: 'Search, register, and manage patient demographics synced with HL7 FHIR R4.',
    searchPlaceholder: 'Search patients by name (FHIR name parameter)...',
    searchBtn: 'Search',
    resetBtn: 'Reset',
    filterAllTypes: 'All Types',
    colName: 'Patient Name',
    colGender: 'Gender',
    colDob: 'Date of Birth',
    colId: 'Patient ID',
    colDiabetesType: 'Diabetes Type',
    colActions: 'Actions',
    editBtn: 'Edit',
    clinicalProfileBtn: 'Clinical Profile',
    notRecorded: 'Not recorded',

    // Workspace Tabs
    tabOverview: 'Overview',
    tabClinicalProfile: 'Clinical Profile',
    tabVitals: 'Vital Signs',
    tabConditions: 'Conditions & Diagnoses',
    tabMedications: 'Medications',
    tabAssessment: 'Diabetes Assessment',
    tabEducationPlans: 'Education Plans',
    tabFollowUp: 'Follow-Up History',
    backToDirectory: 'Back to Directory',
    refreshRecord: 'Refresh Record',
    editDemographics: 'Edit Demographics',

    // Appointments Hub
    aptHubTitle: 'Appointments & Follow-Ups',
    aptHubDesc: 'Cross-patient schedule and active follow-up queue retrieved from FHIR Appointment, CarePlan, and Task resources.',
    aptFilterAll: 'All',
    aptFilterBooked: 'Booked / Pending',
    aptFilterFulfilled: 'Completed',
    aptFilterCancelled: 'Cancelled',

    // Reports & Analytics
    repTitle: 'Reports & Clinical Analytics',
    repDesc: 'Population-level diabetes care insights calculated strictly from live FHIR R4 server records.',
    exportCsvBtn: 'Export Patient Summary CSV',

    // Settings & Profile
    setTitle: 'Educator Profile & Workspace Settings',
    setDesc: 'Manage language direction, FHIR R4 connection diagnostics, and clinical workflow preferences.',
  },
  ar: {
    brandTitle: 'جلوكوكير',
    brandSubtitle: 'منصة مثقفي السكري السريرية',
    navSectionClinical: 'مساحة العمل السريرية',
    navSectionEducation: 'التثقيف والتقييم',
    navSectionSystem: 'إعدادات النظام',
    navDashboard: 'لوحة التحكم',
    navDirectory: 'دليل المرضى',
    navAppointments: 'المواعيد والمتابعة',
    navLibrary: 'مكتبة التثقيف الصحي',
    navLab: 'مختبر المثقف السريري',
    navAnalytics: 'التقارير والتحليلات',
    navSettings: 'الملف الشخصي والإعدادات',
    activeChartLabel: 'ملف المريض النشط',
    newPatient: 'مريض جديد',
    fhirSetup: 'اتصال FHIR',
    backToLanding: 'الصفحة الرئيسية',
    darkMode: 'الوضع الداكن',
    lightMode: 'الوضع الفاتح',
    appearanceLabel: 'المظهر',
    languageLabel: 'English',

    // Breadcrumbs
    bcDashboard: 'مساحة العمل / لوحة التحكم السريرية',
    bcDirectory: 'مساحة العمل / دليل المرضى',
    bcAppointments: 'مساحة العمل / المواعيد والمتابعة',
    bcLibrary: 'مساحة العمل / المحتوى التثقيفي',
    bcLab: 'مساحة العمل / مختبر المثقف السريري',
    bcAnalytics: 'مساحة العمل / التقارير والتحليلات',
    bcSettings: 'مساحة العمل / الملف الشخصي والإعدادات',

    // Dashboard
    dashWelcomeTitle: 'نظرة عامة لعيادة مثقف السكري',
    dashWelcomeDesc: 'مؤشرات المرضى، أولويات المتابعة، والأنشطة السريرية المتزامنة مباشرة مع خادم FHIR R4.',
    quickActionsTitle: 'إجراءات سريعة',
    qaRegisterPatient: 'تسجيل مريض',
    qaOpenDirectory: 'دليل المرضى',
    qaEducationLibrary: 'المكتبة التثقيفية',
    qaViewAnalytics: 'عرض التحليلات',
    kpiTotalPatients: 'إجمالي المرضى المسجلين',
    kpiFollowUp: 'مرضى بحاجة للمتابعة',
    kpiAppointments: 'المواعيد القادمة',
    kpiPendingPlans: 'خطط التثقيف النشطة',
    kpiOpenDirectory: 'فتح الدليل',
    kpiFollowUpHint: 'خطط نشطة أو مهام معلقة',
    kpiAppointmentsHint: 'مواعيد مجدولة في FHIR',
    kpiPendingPlansHint: 'خطط الرعاية النشطة والمسودات',
    chartDiabetesDist: 'توزيع المرضى حسب نوع السكري',
    chartDiabetesDistDesc: 'محسوبة من سجلات الحالات الطبية FHIR Condition',
    chartCareActivity: 'نشاط خطط الرعاية والمهام',
    chartCareActivityDesc: 'حالة موارد CarePlan و Task المباشرة',
    followUpQueueTitle: 'التقييمات والمتابعات المعلقة',
    upcomingAppointmentsTitle: 'المواعيد القادمة',
    recentPatientsTitle: 'أحدث سجلات المرضى',
    openProfile: 'فتح الملف',
    openWorkspace: 'فتح مساحة العمل',
    viewPatient: 'عرض المريض',
    noFollowUpNeeded: 'لا يوجد مرضى لديهم خطط تثقيف معلقة أو مهام متأخرة حالياً.',
    noAppointmentsFound: 'لا توجد مواعيد قادمة مسجلة في خادم FHIR.',
    noPatientsFound: 'لا يوجد مرضى مسجلون على خادم FHIR بعد.',

    // Patient Directory
    dirTitle: 'دليل المرضى',
    dirDesc: 'البحث عن المرضى وتسجيل وتحديث البيانات الديموغرافية المتزامنة مع HL7 FHIR R4.',
    searchPlaceholder: 'ابحث باسم المريض (معامل name في FHIR)...',
    searchBtn: 'بحث',
    resetBtn: 'إعادة ضبط',
    filterAllTypes: 'جميع الأنواع',
    colName: 'اسم المريض',
    colGender: 'الجنس',
    colDob: 'تاريخ الميلاد',
    colId: 'معرّف المريض',
    colDiabetesType: 'نوع السكري',
    colActions: 'الإجراءات',
    editBtn: 'تعديل',
    clinicalProfileBtn: 'الملف السريري',
    notRecorded: 'غير مسجل',

    // Workspace Tabs
    tabOverview: 'نظرة عامة',
    tabClinicalProfile: 'الملف السريري',
    tabVitals: 'العلامات الحيوية',
    tabConditions: 'الحالات والتشخيصات',
    tabMedications: 'الأدوية',
    tabAssessment: 'تقييم التثقيف',
    tabEducationPlans: 'خطط التثقيف',
    tabFollowUp: 'سجل المتابعة',
    backToDirectory: 'العودة إلى الدليل',
    refreshRecord: 'تحديث السجل',
    editDemographics: 'تعديل البيانات',

    // Appointments Hub
    aptHubTitle: 'المواعيد والمتابعة',
    aptHubDesc: 'جدول المواعيد وقائمة المتابعة عبر جميع المرضى من موارد FHIR.',
    aptFilterAll: 'الكل',
    aptFilterBooked: 'محجوز / معلق',
    aptFilterFulfilled: 'مكتمل',
    aptFilterCancelled: 'ملغى',

    // Reports & Analytics
    repTitle: 'التقارير والتحليلات السريرية',
    repDesc: 'رؤى إحصائية على مستوى العيادة محسوبة بدقة من سجلات FHIR R4 الفعلية.',
    exportCsvBtn: 'تصدير ملخص المرضى CSV',

    // Settings & Profile
    setTitle: 'ملف المثقف الصحي وإعدادات النظام',
    setDesc: 'إدارة لغة العرض واتجاه الواجهة، وفحص اتصال خادم FHIR R4 وتفضيلات العمل.',
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.en;

interface I18nContextValue {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: (key: TranslationKey) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: 'en',
  dir: 'ltr',
  setLocale: () => {},
  toggleLocale: () => {},
  t: (k) => TRANSLATIONS.en[k],
});

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>('en');

  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.dir = dir;
    document.documentElement.lang = locale;
  }, [dir, locale]);

  const setLocale = (loc: Locale) => setLocaleState(loc);
  const toggleLocale = () => setLocaleState((prev) => (prev === 'en' ? 'ar' : 'en'));
  const t = (key: TranslationKey) => TRANSLATIONS[locale][key] || TRANSLATIONS.en[key];

  return (
    <I18nContext.Provider value={{ locale, dir, setLocale, toggleLocale, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export function useI18n() {
  return useContext(I18nContext);
}
