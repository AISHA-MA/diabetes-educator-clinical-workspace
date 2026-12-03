import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  FlaskConical,
  Globe,
  Home,
  LayoutDashboard,
  Menu,
  Moon,
  Server,
  Settings,
  Sun,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type {
  FhirCapabilityStatement,
  FhirPatient,
  FhirProxyStatus,
} from './types/fhir';
import type { EducationalMaterial } from './constants/educationData';
import { fhirClient } from './services/fhirClient';
import { getPatientDisplayName } from './constants/fhirTerminology';
import { useI18n } from './i18n/I18nContext';
import { useTheme } from './theme/ThemeContext';
import { DashboardView } from './components/DashboardView';
import { PatientDirectoryView } from './components/PatientDirectoryView';
import { PatientWorkspaceView } from './components/PatientWorkspaceView';
import { AppointmentsHubView } from './components/AppointmentsHubView';
import { EducationLibraryView } from './components/EducationLibraryView';
import { AssessmentTemplatesView } from './components/AssessmentTemplatesView';
import { ReportsAnalyticsView } from './components/ReportsAnalyticsView';
import { SettingsProfileView } from './components/SettingsProfileView';
import { PatientFormModal } from './components/PatientFormModal';
import { CapabilityModal } from './components/CapabilityModal';
import { LandingPage } from './components/LandingPage';
import type { WorkspaceTabId } from './components/patient/OverviewTab';

type AppSection =
  | 'dashboard'
  | 'patients'
  | 'patient-workspace'
  | 'appointments'
  | 'library'
  | 'templates'
  | 'analytics'
  | 'settings';

const isWorkspacePath = (pathname: string) =>
  pathname === '/login' || pathname === '/workspace' || pathname.startsWith('/workspace/');

export default function App() {
  const { dir, toggleLocale, t } = useI18n();
  const { isDark, toggleTheme } = useTheme();
  const [showLanding, setShowLanding] = useState<boolean>(
    () => !isWorkspacePath(window.location.pathname)
  );
  const [section, setSection] = useState<AppSection>('dashboard');
  const [selectedPatient, setSelectedPatient] = useState<FhirPatient | null>(null);
  const [workspaceInitialTab, setWorkspaceInitialTab] = useState<WorkspaceTabId>('overview');
  const [planSeed, setPlanSeed] = useState<{
    topics: string[];
    learningNeeds: string;
    materialIds?: string[];
  } | null>(null);

  const [proxyStatus, setProxyStatus] = useState<FhirProxyStatus | null>(null);
  const [capability, setCapability] = useState<FhirCapabilityStatement | null>(null);
  const [showCapabilityModal, setShowCapabilityModal] = useState(false);

  const [patientModalOpen, setPatientModalOpen] = useState(false);
  const [editingPatient, setEditingPatient] = useState<FhirPatient | null>(null);
  const [directoryRefresh, setDirectoryRefresh] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 5000);
  };

  const checkServerStatus = useCallback(async () => {
    const status = await fhirClient.getProxyStatus();
    setProxyStatus(status);
    if (status.configured) {
      const capRes = await fhirClient.getCapabilityStatement(true);
      setCapability(capRes.capability);
    } else {
      setCapability(null);
    }
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setShowLanding(!isWorkspacePath(window.location.pathname));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    if (!showLanding) {
      void checkServerStatus();
    }
  }, [showLanding, checkServerStatus]);

  const enterWorkspace = (targetPath: '/login' | '/workspace') => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setShowLanding(false);
    window.scrollTo({ top: 0 });
  };

  const returnToLanding = () => {
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    setShowLanding(true);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0 });
  };

  const handleOpenPatient = (patient: FhirPatient, tab: WorkspaceTabId = 'overview') => {
    setSelectedPatient(patient);
    setWorkspaceInitialTab(tab);
    setSection('patient-workspace');
    setMobileMenuOpen(false);
  };

  const handleSelectPatientById = async (
    patientId: string,
    tab: WorkspaceTabId = 'overview'
  ) => {
    try {
      const pt = await fhirClient.getPatient(patientId);
      handleOpenPatient(pt, tab);
    } catch {
      setSection('patients');
    }
  };

  const handleAssignMaterialToPatient = (patient: FhirPatient, material: EducationalMaterial) => {
    setSelectedPatient(patient);
    setWorkspaceInitialTab('education-plans');
    setPlanSeed({
      topics: [material.title],
      learningNeeds: `Assigned educational resource (${material.category}): ${material.title} — ${material.summary}`,
      materialIds: [material.id],
    });
    setSection('patient-workspace');
  };

  const handlePatientSaved = (saved: FhirPatient, mode: 'create' | 'edit') => {
    const name = getPatientDisplayName(saved);
    showToast(
      mode === 'create'
        ? `Patient "${name}" registered on FHIR server (Patient/${saved.id || 'created'}).`
        : `Patient "${name}" demographics updated on FHIR server.`
    );
    setDirectoryRefresh((n) => n + 1);
    if (selectedPatient?.id && saved.id === selectedPatient.id) {
      setSelectedPatient(saved);
    }
  };

  const breadcrumb = (() => {
    switch (section) {
      case 'dashboard':
        return t('bcDashboard');
      case 'patients':
        return t('bcDirectory');
      case 'patient-workspace':
        return `${t('navDirectory')} / ${selectedPatient ? getPatientDisplayName(selectedPatient) : 'Clinical Profile'}`;
      case 'appointments':
        return t('bcAppointments');
      case 'library':
        return t('bcLibrary');
      case 'templates':
        return t('bcLab');
      case 'analytics':
        return t('bcAnalytics');
      case 'settings':
        return t('bcSettings');
    }
  })();

  const navGroups: Array<{
    groupLabel: string;
    items: Array<{ id: AppSection; label: string; icon: React.ReactNode }>;
  }> = [
    {
      groupLabel: t('navSectionClinical'),
      items: [
        { id: 'dashboard', label: t('navDashboard'), icon: <LayoutDashboard className="w-4 h-4" /> },
        { id: 'patients', label: t('navDirectory'), icon: <Users className="w-4 h-4" /> },
        { id: 'appointments', label: t('navAppointments'), icon: <Calendar className="w-4 h-4" /> },
      ],
    },
    {
      groupLabel: t('navSectionEducation'),
      items: [
        { id: 'library', label: t('navLibrary'), icon: <BookOpen className="w-4 h-4" /> },
        { id: 'templates', label: t('navLab'), icon: <FlaskConical className="w-4 h-4" /> },
      ],
    },
    {
      groupLabel: t('navSectionSystem'),
      items: [
        { id: 'analytics', label: t('navAnalytics'), icon: <BarChart3 className="w-4 h-4" /> },
        { id: 'settings', label: t('navSettings'), icon: <Settings className="w-4 h-4" /> },
      ],
    },
  ];

  const hiddenDrawerTransform =
    dir === 'rtl' ? 'translate-x-full lg:translate-x-0' : '-translate-x-full lg:translate-x-0';

  if (showLanding) {
    return (
      <LandingPage
        onLogin={() => enterWorkspace('/login')}
        onEnterWorkspace={() => enterWorkspace('/workspace')}
      />
    );
  }

  return (
    <div className="min-h-screen flex bg-[#F4F7F2] dark:bg-[#0B1415] text-[#253A3A] dark:text-[#E6F0EC]">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#164E52]/30 dark:bg-black/60 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Left / Start Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 w-64 bg-white dark:bg-[#111E20] border-e border-[#E2E9E4] dark:border-[#23383B] flex flex-col transition-transform duration-150 lg:static ${
          mobileMenuOpen ? 'translate-x-0' : hiddenDrawerTransform
        }`}
      >
        <div className="h-14 px-5 border-b border-[#E2E9E4] dark:border-[#23383B] flex items-center justify-between shrink-0">
          <button
            type="button"
            onClick={() => {
              setSection('dashboard');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-2.5 text-start cursor-pointer"
          >
            <div className="w-8 h-8 rounded-xl bg-[#164E52] text-white flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4" />
            </div>
            <span className="text-sm font-bold tracking-tight text-[#164E52] dark:text-[#7AD4C3] whitespace-nowrap">
              {t('brandTitle')}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="p-1.5 text-[#253A3A]/60 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-[#E6F0EC] lg:hidden cursor-pointer"
            aria-label="Close navigation"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3.5 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.groupLabel}>
              <div className="px-3 mb-1.5 text-[11px] font-semibold text-[#253A3A]/45 dark:text-[#9AB2AE]/65">
                {group.groupLabel}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active =
                    section === item.id ||
                    (item.id === 'patients' && section === 'patient-workspace');
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSection(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/70 text-[#164E52] dark:text-[#BDE5D5] font-semibold'
                          : 'text-[#253A3A]/75 dark:text-[#C4D6D0] hover:text-[#253A3A] dark:hover:text-white hover:bg-[#F4F7F2] dark:hover:bg-[#17272A]'
                      }`}
                    >
                      <span
                        className={
                          active
                            ? 'text-[#164E52] dark:text-[#7AD4C3]'
                            : 'text-[#48A999]'
                        }
                      >
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}

          {selectedPatient && (
            <div className="pt-4 border-t border-[#E2E9E4] dark:border-[#23383B]">
              <div className="px-3 text-[11px] font-semibold text-[#253A3A]/45 dark:text-[#9AB2AE]/65 mb-1.5">
                {t('activeChartLabel')}
              </div>
              <button
                type="button"
                onClick={() => {
                  setSection('patient-workspace');
                  setMobileMenuOpen(false);
                }}
                className={`w-full text-start px-3 py-2.5 rounded-xl border transition-colors cursor-pointer ${
                  section === 'patient-workspace'
                    ? 'border-[#48A999]/50 bg-[#BDE5D5]/35 dark:bg-[#1D4E52]/70 text-[#164E52] dark:text-[#BDE5D5]'
                    : 'border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/60 dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#1B2E32]'
                }`}
              >
                <div className="text-xs font-semibold truncate">
                  {getPatientDisplayName(selectedPatient)}
                </div>
                <div className="text-[11px] font-mono text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5 truncate tabular-nums">
                  ID {selectedPatient.id || '—'}
                </div>
              </button>
            </div>
          )}
        </nav>

        <div className="p-3 border-t border-[#E2E9E4] dark:border-[#23383B] space-y-1">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={isDark ? t('lightMode') : t('darkMode')}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-[#253A3A]/80 dark:text-[#C4D6D0] hover:text-[#164E52] dark:hover:text-white hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-xl transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[#48A999]" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[#48A999]" />
              )}
              <span>{isDark ? t('lightMode') : t('darkMode')}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={toggleLocale}
            className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-[#253A3A]/80 dark:text-[#C4D6D0] hover:text-[#164E52] dark:hover:text-white hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-xl transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Globe className="w-3.5 h-3.5 text-[#48A999]" />
              <span>{t('languageLabel')}</span>
            </span>
            <span className="text-[10px] font-mono text-[#253A3A]/50 dark:text-[#9AB2AE]">
              {dir.toUpperCase()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setShowCapabilityModal(true)}
            className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#253A3A]/75 dark:text-[#C4D6D0] hover:text-[#164E52] dark:hover:text-white hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-xl transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Server className="w-3.5 h-3.5 text-[#48A999] shrink-0" />
              <span className="truncate">{t('fhirSetup')}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={returnToLanding}
            className="w-full flex items-center justify-between px-3 py-2 text-xs text-[#253A3A]/75 dark:text-[#C4D6D0] hover:text-[#164E52] dark:hover:text-white hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] rounded-xl transition-colors cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 truncate">
              <Home className="w-3.5 h-3.5 text-[#48A999] shrink-0" />
              <span className="truncate">{t('backToLanding')}</span>
            </span>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header Bar (3-zone contract) */}
        <header className="h-14 bg-white dark:bg-[#111E20] border-b border-[#E2E9E4] dark:border-[#23383B] px-4 sm:px-6 flex items-center justify-between gap-8 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="p-1.5 text-[#253A3A]/70 dark:text-[#C4D6D0] hover:text-[#253A3A] dark:hover:text-white lg:hidden cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-[#253A3A]/85 dark:text-[#E6F0EC] truncate">
              {breadcrumb}
            </span>
          </div>

          <div className="hidden md:flex items-center gap-6 text-xs font-medium text-[#253A3A]/65 dark:text-[#9AB2AE] shrink-0">
            <button
              type="button"
              onClick={() => setSection('dashboard')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('navDashboard')}
            </button>
            <button
              type="button"
              onClick={() => setSection('patients')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('navDirectory')}
            </button>
            <button
              type="button"
              onClick={() => setSection('appointments')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('navAppointments')}
            </button>
            <button
              type="button"
              onClick={() => setSection('library')}
              className="hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t('navLibrary')}
            </button>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => {
                setEditingPatient(null);
                setPatientModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {t('newPatient')}
            </button>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-7 max-w-[1400px] w-full mx-auto space-y-5">
          {toast && (
            <div className="flex items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-[#111E20] border border-[#48A999]/50 rounded-xl text-xs text-[#164E52] dark:text-[#BDE5D5] shadow-sm">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#48A999] shrink-0" />
                <span>{toast}</span>
              </div>
              <button
                type="button"
                onClick={() => setToast(null)}
                className="text-[#253A3A]/50 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-white cursor-pointer"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {section === 'dashboard' && (
            <DashboardView
              proxyStatus={proxyStatus}
              onSelectPatient={(pt) => handleOpenPatient(pt)}
              onSelectPatientById={(id) => void handleSelectPatientById(id)}
              onNavigateDirectory={() => setSection('patients')}
              onNavigateLibrary={() => setSection('library')}
              onNavigateAnalytics={() => setSection('analytics')}
              onCreatePatient={() => {
                setEditingPatient(null);
                setPatientModalOpen(true);
              }}
            />
          )}

          {section === 'patients' && (
            <PatientDirectoryView
              proxyStatus={proxyStatus}
              onSelectPatient={(pt) => handleOpenPatient(pt)}
              onCreatePatient={() => {
                setEditingPatient(null);
                setPatientModalOpen(true);
              }}
              onEditPatient={(pt) => {
                setEditingPatient(pt);
                setPatientModalOpen(true);
              }}
              refreshTrigger={directoryRefresh}
            />
          )}

          {section === 'patient-workspace' && selectedPatient && (
            <PatientWorkspaceView
              patient={selectedPatient}
              initialTab={workspaceInitialTab}
              initialPlanSeed={planSeed}
              onConsumeInitialPlanSeed={() => setPlanSeed(null)}
              onBack={() => setSection('patients')}
              onEditPatient={(pt) => {
                setEditingPatient(pt);
                setPatientModalOpen(true);
              }}
            />
          )}

          {section === 'appointments' && (
            <AppointmentsHubView
              proxyStatus={proxyStatus}
              onSelectPatientById={(id) => void handleSelectPatientById(id, 'follow-up')}
            />
          )}

          {section === 'library' && (
            <EducationLibraryView
              onAssignMaterialToPatient={handleAssignMaterialToPatient}
            />
          )}

          {section === 'templates' && (
            <AssessmentTemplatesView proxyStatus={proxyStatus} />
          )}

          {section === 'analytics' && (
            <ReportsAnalyticsView proxyStatus={proxyStatus} />
          )}

          {section === 'settings' && (
            <SettingsProfileView
              proxyStatus={proxyStatus}
              capability={capability}
              onOpenCapabilities={() => setShowCapabilityModal(true)}
            />
          )}
        </main>
      </div>

      {/* Create / Edit Patient Modal */}
      <PatientFormModal
        open={patientModalOpen}
        editingPatient={editingPatient}
        onClose={() => {
          setPatientModalOpen(false);
          setEditingPatient(null);
        }}
        onSaved={handlePatientSaved}
      />

      {/* FHIR R4 CapabilityStatement Modal */}
      <CapabilityModal
        open={showCapabilityModal}
        onClose={() => setShowCapabilityModal(false)}
        status={proxyStatus}
        capability={capability}
      />
    </div>
  );
}
