import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  EyeOff,
  FileWarning,
  FlaskConical,
  Globe,
  HeartPulse,
  LayoutDashboard,
  Menu,
  Moon,
  Smartphone,
  Sun,
  Target,
  Unlink,
  Users,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { LANDING_COPY } from '../i18n/landingTranslations';
import { useTheme } from '../theme/ThemeContext';

interface LandingPageProps {
  onLogin: () => void;
  onEnterWorkspace: () => void;
}

const HERO_IMAGE = '/src/assets/images/hero_diabetes_educator_1795259925714.jpg';
const CONSULTATION_IMAGE = '/src/assets/images/educator_patient_consultation_1795259926379.jpg';

const fadeUp = {
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.2 },
  transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const },
};

export const LandingPage: React.FC<LandingPageProps> = ({ onLogin, onEnterWorkspace }) => {
  const { locale, dir, toggleLocale, t } = useI18n();
  const { isDark, toggleTheme } = useTheme();
  const copy = LANDING_COPY[locale];
  const [activeFeatureId, setActiveFeatureId] = useState<string>('dashboard');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [consultImgFailed, setConsultImgFailed] = useState(false);

  const scrollToSection = (id: string) => {
    setMobileNavOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const activeFeature =
    copy.featureTabs.find((f) => f.id === activeFeatureId) || copy.featureTabs[0];

  return (
    <div
      className="min-h-screen bg-[#F4F7F2] dark:bg-[#0B1415] text-[#253A3A] dark:text-[#E6F0EC]"
      dir={dir}
    >
      {/* Sticky Navigation Bar (3-zone contract) */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#111E20]/95 backdrop-blur-md border-b border-[#E2E9E4] dark:border-[#23383B]">
        <div className="max-w-[1280px] mx-auto h-16 px-4 sm:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0"
          >
            <span className="w-9 h-9 rounded-xl bg-[#164E52] text-white flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </span>
            <span className="text-base font-bold tracking-tight text-[#164E52] dark:text-[#7AD4C3]">
              {t('brandTitle')}
            </span>
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-[#253A3A]/75 dark:text-[#C4D6D0]">
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navAbout}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navFeatures}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navHowItWorks}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('experiences')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navForEducators}
            </button>
          </nav>

          {/* Zone 3: Theme Toggle + Language Switcher + Login CTA */}
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? t('lightMode') : t('darkMode')}
              title={isDark ? t('lightMode') : t('darkMode')}
              className="hidden sm:inline-flex items-center justify-center w-9 h-9 text-[#253A3A]/80 dark:text-[#E6F0EC] hover:text-[#164E52] dark:hover:text-[#7AD4C3] bg-[#F4F7F2] dark:bg-[#17272A] hover:bg-[#BDE5D5]/45 dark:hover:bg-[#1D4E52]/65 rounded-xl transition-colors shrink-0 cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#48A999]" />
              ) : (
                <Moon className="w-4 h-4 text-[#164E52]" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleLocale}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#253A3A]/80 dark:text-[#E6F0EC] hover:text-[#164E52] dark:hover:text-[#7AD4C3] bg-[#F4F7F2] dark:bg-[#17272A] hover:bg-[#BDE5D5]/45 dark:hover:bg-[#1D4E52]/65 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-[#48A999]" />
              <span>{t('languageLabel')}</span>
            </button>

            <button
              type="button"
              onClick={onLogin}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] hover:bg-[#123E42] dark:hover:bg-[#257E84] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copy.navLogin}
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((v) => !v)}
              className="p-2 text-[#253A3A] dark:text-[#E6F0EC] lg:hidden cursor-pointer"
              aria-label="Toggle menu"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Drawer */}
        {mobileNavOpen && (
          <div className="lg:hidden bg-white dark:bg-[#111E20] border-t border-[#E2E9E4] dark:border-[#23383B] px-4 py-4 space-y-2">
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="block w-full text-start px-3 py-2 text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-lg cursor-pointer"
            >
              {copy.navAbout}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="block w-full text-start px-3 py-2 text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-lg cursor-pointer"
            >
              {copy.navFeatures}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('how-it-works')}
              className="block w-full text-start px-3 py-2 text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-lg cursor-pointer"
            >
              {copy.navHowItWorks}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('experiences')}
              className="block w-full text-start px-3 py-2 text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-lg cursor-pointer"
            >
              {copy.navForEducators}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="flex items-center gap-2 w-full text-start px-3 py-2 text-sm font-medium text-[#164E52] dark:text-[#7AD4C3] hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-lg cursor-pointer"
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-[#48A999]" />
              ) : (
                <Moon className="w-4 h-4 text-[#48A999]" />
              )}
              {isDark ? t('lightMode') : t('darkMode')}
            </button>
            <button
              type="button"
              onClick={toggleLocale}
              className="flex items-center gap-2 w-full text-start px-3 py-2 text-sm font-medium text-[#164E52] dark:text-[#7AD4C3] hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-lg cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#48A999]" />
              {t('languageLabel')}
            </button>
          </div>
        )}
      </header>

      {/* Section 1 – Hero Section */}
      <section id="top" className="py-12 sm:py-16 lg:py-20 bg-[#F4F7F2] dark:bg-[#0B1415]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] tracking-normal">
              {copy.heroFhirNote}
            </div>

            <h1
              className="text-3xl sm:text-4xl lg:text-[3.25rem] font-bold text-[#253A3A] dark:text-[#E6F0EC] leading-[1.12] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {copy.heroHeadline}
            </h1>

            <p className="text-base sm:text-lg text-[#253A3A]/75 dark:text-[#9AB2AE] leading-relaxed max-w-xl">
              {copy.heroSubtitle}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={() => scrollToSection('solution')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#164E52] dark:bg-[#1E6A6F] hover:bg-[#123E42] dark:hover:bg-[#257E84] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.heroPrimaryCta}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>

              <button
                type="button"
                onClick={onEnterWorkspace}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#164E52] dark:text-[#BDE5D5] bg-white dark:bg-[#111E20] border border-[#D4DFD8] dark:border-[#23383B] hover:border-[#48A999] hover:bg-[#BDE5D5]/25 dark:hover:bg-[#17272A] rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.heroSecondaryCta}
              </button>
            </div>
          </motion.div>

          {/* Hero Visual Composition: Educator Photography + Mobile Patient App Mockup + Floating Workspace Cards */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 relative"
          >
            <div className="relative rounded-3xl overflow-hidden border border-[#E2E9E4] dark:border-[#23383B] bg-white dark:bg-[#111E20] shadow-[0_14px_40px_rgba(22,78,82,0.09)] dark:shadow-[0_14px_40px_rgba(0,0,0,0.45)]">
              {heroImgFailed ? (
                <div className="aspect-[4/3] bg-gradient-to-br from-[#BDE5D5]/50 dark:from-[#1D4E52]/50 to-[#F4F7F2] dark:to-[#0B1415] flex flex-col items-center justify-center p-8 text-center">
                  <Activity className="w-10 h-10 text-[#164E52] dark:text-[#7AD4C3] mb-2" />
                  <span className="text-sm font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                    Diabetes Educator Clinical Workspace
                  </span>
                </div>
              ) : (
                <img
                  src={HERO_IMAGE}
                  alt="Diabetes educator reviewing patient care data on a modern digital workspace"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full aspect-[4/3] object-cover"
                />
              )}

              {/* Subtle bottom gradient for clean contrast under overlapping UI cards */}
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#164E52]/35 dark:from-[#0B1415]/60 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Realistic Mobile Patient App Preview Card (Start Bottom Corner) */}
            <div className="hidden sm:block absolute -bottom-6 start-4 w-56 bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-2xl shadow-[0_12px_28px_rgba(22,78,82,0.14)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.5)] p-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-[#E2E9E4] dark:border-[#23383B]">
                <div className="flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#164E52] dark:text-[#7AD4C3]" />
                  <span className="text-[11px] font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                    {copy.patientExpTitle}
                  </span>
                </div>
                <span className="text-[10px] font-medium text-[#48A999]">CarePlan</span>
              </div>
              <div className="mt-2.5 space-y-2 text-[11px]">
                <div className="p-2 rounded-xl bg-[#F4F7F2] dark:bg-[#17272A] flex items-center justify-between">
                  <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                    Hypoglycemia 15-15
                  </span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#48A999]" />
                </div>
                <div className="p-2 rounded-xl bg-[#BDE5D5]/35 dark:bg-[#1D4E52]/65 flex items-center justify-between">
                  <span className="font-medium text-[#164E52] dark:text-[#BDE5D5]">
                    Carb Counting Guide
                  </span>
                  <span className="text-[10px] font-mono text-[#164E52] dark:text-[#7AD4C3]">
                    Task
                  </span>
                </div>
              </div>
            </div>

            {/* Floating Educator Clinical Insight Card (End Top Corner) */}
            <div className="hidden sm:block absolute -top-4 end-4 w-60 bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-2xl shadow-[0_12px_28px_rgba(22,78,82,0.12)] dark:shadow-[0_12px_28px_rgba(0,0,0,0.5)] p-3.5">
              <div className="flex items-center justify-between text-[11px] text-[#253A3A]/65 dark:text-[#9AB2AE]">
                <span className="font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                  10-Domain Assessment
                </span>
                <span className="font-mono text-[10px]">FHIR R4</span>
              </div>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#253A3A]/80 dark:text-[#C4D6D0]">
                    Blood Glucose Monitoring
                  </span>
                  <span className="font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                    3/3
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#F4F7F2] dark:bg-[#17272A] rounded-full overflow-hidden">
                  <div className="h-full w-full bg-[#48A999] rounded-full" />
                </div>
                <div className="flex items-center justify-between text-[11px] pt-1">
                  <span className="text-[#253A3A]/80 dark:text-[#C4D6D0]">
                    Insulin Administration
                  </span>
                  <span className="font-mono font-semibold text-amber-700 dark:text-amber-300">
                    2/3
                  </span>
                </div>
                <div className="h-1.5 w-full bg-[#F4F7F2] dark:bg-[#17272A] rounded-full overflow-hidden">
                  <div className="h-full w-2/3 bg-[#164E52] dark:bg-[#7AD4C3] rounded-full" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 2 – The Challenge */}
      <section
        id="about"
        className="py-16 sm:py-20 bg-white dark:bg-[#0F1B1D] border-y border-[#E2E9E4] dark:border-[#23383B]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {copy.challengeHeadline}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
              {copy.challengeSub}
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {copy.challenges.map((item, idx) => {
              const icons = [
                <Unlink key="0" className="w-5 h-5" />,
                <FileWarning key="1" className="w-5 h-5" />,
                <EyeOff key="2" className="w-5 h-5" />,
                <Clock key="3" className="w-5 h-5" />,
              ];
              return (
                <motion.div
                  key={item.title}
                  {...fadeUp}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="bg-[#F4F7F2]/70 dark:bg-[#142326] border border-[#E2E9E4] dark:border-[#23383B] rounded-2xl p-6 hover:border-[#48A999]/50 transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] text-[#164E52] dark:text-[#7AD4C3] flex items-center justify-center mb-4">
                    {icons[idx]}
                  </div>
                  <h3 className="text-base font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3 – Our Solution */}
      <section id="solution" className="py-16 sm:py-20 bg-[#F4F7F2] dark:bg-[#0B1415]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tracking-tight"
              style={{ textWrap: 'balance' }}
            >
              {copy.solutionHeadline}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
              {copy.solutionSub}
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {copy.solutions.map((sol, idx) => {
              const icons = [
                <Users key="0" className="w-5 h-5" />,
                <Target key="1" className="w-5 h-5" />,
                <ClipboardCheck key="2" className="w-5 h-5" />,
                <BookOpen key="3" className="w-5 h-5" />,
                <HeartPulse key="4" className="w-5 h-5" />,
                <Calendar key="5" className="w-5 h-5" />,
              ];
              return (
                <motion.div
                  key={sol.title}
                  {...fadeUp}
                  transition={{ duration: 0.4, delay: idx * 0.04 }}
                  className="dh-card p-6 hover:-translate-y-0.5 transition-transform duration-150"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#BDE5D5]/50 dark:bg-[#1D4E52]/65 text-[#164E52] dark:text-[#7AD4C3] flex items-center justify-center mb-4">
                    {icons[idx]}
                  </div>
                  <h3 className="text-base font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                    {sol.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
                    {sol.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 4 – How It Works */}
      <section
        id="how-it-works"
        className="py-16 sm:py-20 bg-white dark:bg-[#0F1B1D] border-y border-[#E2E9E4] dark:border-[#23383B]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tracking-tight">
              {copy.howHeadline}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
              {copy.howSub}
            </p>
          </motion.div>

          <div className="mt-12 relative">
            {/* Horizontal connecting line on desktop */}
            <div className="hidden lg:block absolute top-6 start-12 end-12 h-px bg-[#BDE5D5] dark:bg-[#23383B]" />

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 relative">
              {copy.steps.map((step, idx) => (
                <motion.div
                  key={step.num}
                  {...fadeUp}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="bg-[#F4F7F2]/60 dark:bg-[#142326] border border-[#E2E9E4] dark:border-[#23383B] rounded-2xl p-6 relative"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#164E52] dark:bg-[#1E6A6F] text-white font-mono text-sm font-bold flex items-center justify-center mb-4">
                    {step.num}
                  </div>
                  <h3 className="text-lg font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-xs sm:text-sm text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
                    {step.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 5 – Two Connected Experiences */}
      <section id="experiences" className="py-16 sm:py-20 bg-[#F4F7F2] dark:bg-[#0B1415]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-10">
          <motion.div {...fadeUp} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h2
                className="text-2xl sm:text-3xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {copy.expHeadline}
              </h2>
              <p className="text-sm sm:text-base text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
                {copy.expSub}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {/* Patient Experience Card */}
                <div className="dh-card p-5">
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="w-8 h-8 rounded-lg bg-[#BDE5D5]/55 dark:bg-[#1D4E52]/65 text-[#164E52] dark:text-[#7AD4C3] flex items-center justify-center">
                      <Smartphone className="w-4 h-4" />
                    </span>
                    <h3 className="text-sm font-bold text-[#253A3A] dark:text-[#E6F0EC]">
                      {copy.patientExpTitle}
                    </h3>
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#253A3A]/80 dark:text-[#C4D6D0]">
                    {copy.patientExpItems.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#48A999] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Educator Experience Card */}
                <div className="dh-card p-5 border-[#48A999]/40 dark:border-[#48A999]/40">
                  <div className="flex items-center gap-2.5 mb-3">
                    <span className="w-8 h-8 rounded-lg bg-[#164E52] dark:bg-[#1E6A6F] text-white flex items-center justify-center">
                      <LayoutDashboard className="w-4 h-4" />
                    </span>
                    <h3 className="text-sm font-bold text-[#164E52] dark:text-[#7AD4C3]">
                      {copy.educatorExpTitle}
                    </h3>
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#253A3A]/80 dark:text-[#C4D6D0]">
                    {copy.educatorExpItems.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#164E52] dark:text-[#7AD4C3] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Consultation Photo */}
            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden border border-[#E2E9E4] dark:border-[#23383B] bg-white dark:bg-[#111E20] shadow-[0_12px_34px_rgba(22,78,82,0.08)] dark:shadow-[0_12px_34px_rgba(0,0,0,0.45)]">
                {consultImgFailed ? (
                  <div className="aspect-[4/3] bg-[#BDE5D5]/30 dark:bg-[#1D4E52]/30 flex items-center justify-center p-8 text-sm text-[#164E52] dark:text-[#7AD4C3] font-medium">
                    Educator &amp; Patient Connected Care Session
                  </div>
                ) : (
                  <img
                    src={CONSULTATION_IMAGE}
                    alt="Diabetes educator collaborating with a patient over a personalized care plan"
                    referrerPolicy="no-referrer"
                    onError={() => setConsultImgFailed(true)}
                    className="w-full aspect-[4/3] object-cover"
                  />
                )}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 6 – Platform Features Showcase */}
      <section
        id="features"
        className="py-16 sm:py-20 bg-white dark:bg-[#0F1B1D] border-y border-[#E2E9E4] dark:border-[#23383B]"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div {...fadeUp} className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tracking-tight">
              {copy.featuresHeadline}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#253A3A]/70 dark:text-[#9AB2AE] leading-relaxed">
              {copy.featuresSub}
            </p>
          </motion.div>

          <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Feature Selector List */}
            <div className="lg:col-span-4 space-y-2">
              {copy.featureTabs.map((tab) => {
                const isSelected = tab.id === activeFeature.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveFeatureId(tab.id)}
                    className={`w-full text-start p-4 rounded-2xl border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white border-[#164E52] dark:border-[#2B8A90]'
                        : 'bg-[#F4F7F2]/60 dark:bg-[#142326] text-[#253A3A] dark:text-[#E6F0EC] border-[#E2E9E4] dark:border-[#23383B] hover:border-[#48A999]/50'
                    }`}
                  >
                    <div className="text-sm font-semibold">{tab.title}</div>
                    <div
                      className={`text-xs mt-1 leading-relaxed ${
                        isSelected ? 'text-white/80' : 'text-[#253A3A]/65 dark:text-[#9AB2AE]'
                      }`}
                    >
                      {tab.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Consistent Illustrative UI Mockup matching real application design */}
            <div className="lg:col-span-8">
              <div className="rounded-2xl border border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2] dark:bg-[#0B1415] overflow-hidden shadow-[0_10px_30px_rgba(22,78,82,0.07)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
                {/* Mock Browser Chrome */}
                <div className="bg-white dark:bg-[#111E20] px-5 py-3 border-b border-[#E2E9E4] dark:border-[#23383B] flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E2E9E4] dark:bg-[#23383B]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E2E9E4] dark:bg-[#23383B]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E2E9E4] dark:bg-[#23383B]" />
                    <span className="ms-2 text-xs font-medium text-[#253A3A]/70 dark:text-[#9AB2AE]">
                      {activeFeature.title}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-[#164E52] dark:text-[#7AD4C3] truncate">
                    {activeFeature.resourceNote}
                  </span>
                </div>

                {/* Mock Workspace Shell */}
                <div className="p-5 grid grid-cols-12 gap-4">
                  <div className="hidden sm:block col-span-3 bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3 space-y-1.5">
                    {copy.featureTabs.map((tItem) => (
                      <div
                        key={tItem.id}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium truncate ${
                          tItem.id === activeFeature.id
                            ? 'bg-[#BDE5D5]/55 dark:bg-[#1D4E52]/70 text-[#164E52] dark:text-[#BDE5D5] font-semibold'
                            : 'text-[#253A3A]/65 dark:text-[#9AB2AE]'
                        }`}
                      >
                        {tItem.title}
                      </div>
                    ))}
                  </div>

                  <div className="col-span-12 sm:col-span-9 space-y-4">
                    {activeFeature.id === 'dashboard' && (
                      <>
                        <div className="grid grid-cols-3 gap-3">
                          <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3">
                            <div className="text-[11px] text-[#253A3A]/60 dark:text-[#9AB2AE]">
                              Patient Registry
                            </div>
                            <div className="text-sm font-semibold text-[#164E52] dark:text-[#7AD4C3] mt-1">
                              FHIR Patient
                            </div>
                          </div>
                          <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3">
                            <div className="text-[11px] text-[#253A3A]/60 dark:text-[#9AB2AE]">
                              Follow-Up Queue
                            </div>
                            <div className="text-sm font-semibold text-[#164E52] dark:text-[#7AD4C3] mt-1">
                              CarePlan / Task
                            </div>
                          </div>
                          <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3">
                            <div className="text-[11px] text-[#253A3A]/60 dark:text-[#9AB2AE]">
                              Schedule
                            </div>
                            <div className="text-sm font-semibold text-[#164E52] dark:text-[#7AD4C3] mt-1">
                              Appointment
                            </div>
                          </div>
                        </div>
                        <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-4 space-y-2.5">
                          <div className="flex items-center justify-between text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                            <span>Diabetes Type Distribution &amp; CarePlan Progress</span>
                            <BarChart3 className="w-4 h-4 text-[#48A999]" />
                          </div>
                          <div className="h-2.5 w-full bg-[#F4F7F2] dark:bg-[#17272A] rounded-full overflow-hidden flex">
                            <div className="w-1/2 bg-[#164E52] dark:bg-[#2B8A90]" />
                            <div className="w-1/4 bg-[#48A999]" />
                            <div className="w-1/4 bg-[#BDE5D5]" />
                          </div>
                          <div className="text-[11px] text-[#253A3A]/65 dark:text-[#9AB2AE]">
                            Type 2 · Type 1 · Gestational Diabetes classification derived directly from FHIR Condition resources.
                          </div>
                        </div>
                      </>
                    )}

                    {activeFeature.id === 'directory' && (
                      <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl overflow-hidden">
                        <div className="px-4 py-2.5 bg-[#F4F7F2]/80 dark:bg-[#17272A] border-b border-[#E2E9E4] dark:border-[#23383B] flex items-center justify-between text-[11px] font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
                          <span>Search by FHIR name parameter</span>
                          <span>POST / PUT / GET Patient</span>
                        </div>
                        <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-xs">
                          {['Patient Demographics', 'Diabetes Type (Condition)', 'Bundle Pagination'].map((row) => (
                            <div key={row} className="px-4 py-3 flex items-center justify-between">
                              <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                                {row}
                              </span>
                              <span className="px-2.5 py-1 rounded-md bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/70 text-[#164E52] dark:text-[#BDE5D5] text-[11px] font-medium">
                                Clinical Profile
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeFeature.id === 'lab' && (
                      <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-4 space-y-3">
                        <div className="flex items-center gap-2 text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                          <FlaskConical className="w-4 h-4" />
                          <span>LOINC Clinical Indicators &amp; 10-Domain Questionnaire</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 text-xs">
                          <div className="p-2.5 rounded-lg bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B]">
                            <div className="font-mono text-[11px] text-[#164E52] dark:text-[#7AD4C3]">
                              LOINC 4548-4
                            </div>
                            <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC] mt-0.5">
                              HbA1c Laboratory
                            </div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B]">
                            <div className="font-mono text-[11px] text-[#164E52] dark:text-[#7AD4C3]">
                              LOINC 97507-8
                            </div>
                            <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC] mt-0.5">
                              CGM Time in Range
                            </div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B]">
                            <div className="font-mono text-[11px] text-[#164E52] dark:text-[#7AD4C3]">
                              LOINC 1558-6
                            </div>
                            <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC] mt-0.5">
                              Fasting Blood Glucose
                            </div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B]">
                            <div className="font-mono text-[11px] text-[#164E52] dark:text-[#7AD4C3]">
                              LOINC 14959-1
                            </div>
                            <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC] mt-0.5">
                              Renal UACR Screening
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeFeature.id === 'plans' && (
                      <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                            Personalized Diabetes Self-Management CarePlan
                          </span>
                          <span className="text-[11px] px-2 py-0.5 rounded bg-[#BDE5D5]/50 dark:bg-[#1D4E52]/70 text-[#164E52] dark:text-[#BDE5D5]">
                            Active
                          </span>
                        </div>
                        <div className="space-y-2 text-xs">
                          <div className="p-2.5 rounded-lg bg-[#F4F7F2] dark:bg-[#17272A] flex items-center justify-between text-[#253A3A] dark:text-[#E6F0EC]">
                            <span>Goal: Accurate insulin pen priming &amp; site rotation</span>
                            <span className="font-mono text-[11px] text-[#164E52] dark:text-[#7AD4C3]">
                              Goal
                            </span>
                          </div>
                          <div className="p-2.5 rounded-lg bg-[#F4F7F2] dark:bg-[#17272A] flex items-center justify-between text-[#253A3A] dark:text-[#E6F0EC]">
                            <span>Task: Hypoglycemia 15-15 Rule teach-back</span>
                            <span className="font-mono text-[11px] text-[#48A999]">Task</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeFeature.id === 'learning' && (
                      <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-4 space-y-3">
                        <div className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                          9-Category Patient Education Library
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                          {[
                            'Diabetes Fundamentals',
                            'Glucose Monitoring',
                            'Insulin Safety',
                            'Medication Adherence',
                            'Nutrition & Carbs',
                            'Foot Care',
                          ].map((cat) => (
                            <div
                              key={cat}
                              className="p-2 rounded-lg bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] font-medium text-[#253A3A] dark:text-[#E6F0EC]"
                            >
                              {cat}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {activeFeature.id === 'analytics' && (
                      <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                          <span>Longitudinal Trend &amp; Assessment Comparison</span>
                          <span>Observation · QuestionnaireResponse</span>
                        </div>
                        <div dir="ltr">
                          <svg viewBox="0 0 320 90" className="w-full h-24">
                            <line
                              x1="16"
                              y1="70"
                              x2="304"
                              y2="70"
                              className="stroke-[#E2E9E4] dark:stroke-[#23383B]"
                              strokeWidth="1"
                            />
                            <line
                              x1="16"
                              y1="40"
                              x2="304"
                              y2="40"
                              stroke="#48A999"
                              strokeWidth="1"
                              strokeDasharray="4 4"
                            />
                            <path
                              d="M 24 22 L 96 34 L 168 42 L 240 48 L 296 54"
                              fill="none"
                              className="stroke-[#164E52] dark:stroke-[#7AD4C3]"
                              strokeWidth="2.5"
                              strokeLinecap="round"
                            />
                            {[
                              [24, 22],
                              [96, 34],
                              [168, 42],
                              [240, 48],
                              [296, 54],
                            ].map(([cx, cy], i) => (
                              <circle
                                key={i}
                                cx={cx}
                                cy={cy}
                                r="3.5"
                                className="fill-white dark:fill-[#111E20] stroke-[#164E52] dark:stroke-[#7AD4C3]"
                                strokeWidth="2"
                              />
                            ))}
                          </svg>
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={onEnterWorkspace}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#164E52] dark:bg-[#1E6A6F] hover:bg-[#123E42] dark:hover:bg-[#257E84] rounded-xl transition-colors cursor-pointer"
                      >
                        {copy.heroSecondaryCta}
                        <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 7 – Final CTA */}
      <section className="py-16 sm:py-20 bg-[#F4F7F2] dark:bg-[#0B1415]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
          <motion.div
            {...fadeUp}
            className="bg-[#164E52] dark:bg-[#133F43] dark:border dark:border-[#2A787E]/50 text-white rounded-3xl p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8"
          >
            <div className="max-w-2xl space-y-3">
              <h2
                className="text-2xl sm:text-3xl font-bold tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                {copy.finalHeadline}
              </h2>
              <p className="text-sm sm:text-base text-[#BDE5D5] leading-relaxed">
                {copy.finalSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => scrollToSection('features')}
                className="px-5 py-3 text-sm font-semibold text-white border border-white/30 hover:bg-white/10 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.finalExplore}
              </button>
              <button
                type="button"
                onClick={onEnterWorkspace}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#164E52] bg-[#BDE5D5] hover:bg-white rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                {copy.finalEnter}
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="bg-white dark:bg-[#111E20] border-t border-[#E2E9E4] dark:border-[#23383B] py-8">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#253A3A]/65 dark:text-[#9AB2AE]">
          <div className="flex items-center gap-2 font-semibold text-[#164E52] dark:text-[#7AD4C3]">
            <Activity className="w-4 h-4" />
            <span>{t('brandTitle')}</span>
            <span className="font-normal text-[#253A3A]/55 dark:text-[#9AB2AE]">
              · {copy.footerTagline}
            </span>
          </div>
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => scrollToSection('about')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] cursor-pointer"
            >
              {copy.navAbout}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('features')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] cursor-pointer"
            >
              {copy.navFeatures}
            </button>
            <button
              type="button"
              onClick={onLogin}
              className="font-medium text-[#164E52] dark:text-[#7AD4C3] hover:underline cursor-pointer"
            >
              {copy.navLogin}
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
