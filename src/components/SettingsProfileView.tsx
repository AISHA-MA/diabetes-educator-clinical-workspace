import React from 'react';
import { Globe, Moon, Server, ShieldCheck, Sun } from 'lucide-react';
import type { FhirCapabilityStatement, FhirProxyStatus } from '../types/fhir';
import { useI18n } from '../i18n/I18nContext';
import { useTheme } from '../theme/ThemeContext';
import { CardHeader, SectionHeader, StatusIndicator, SurfaceCard } from './ui/DesignSystem';

interface SettingsProfileViewProps {
  proxyStatus: FhirProxyStatus | null;
  capability: FhirCapabilityStatement | null;
  onOpenCapabilities: () => void;
}

export const SettingsProfileView: React.FC<SettingsProfileViewProps> = ({
  proxyStatus,
  capability,
  onOpenCapabilities,
}) => {
  const { locale, setLocale, t } = useI18n();
  const { theme, setTheme } = useTheme();

  return (
    <div className="space-y-6">
      <SectionHeader title={t('setTitle')} description={t('setDesc')} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <SurfaceCard noPadding>
          <CardHeader
            title="Practitioner Workspace Preferences"
            subtitle="Appearance theme, language direction (English LTR / Arabic RTL), and clinical display settings"
          />
          <div className="p-5 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                {theme === 'dark' ? (
                  <Moon className="w-4 h-4 text-[#48A999] mt-0.5 shrink-0" />
                ) : (
                  <Sun className="w-4 h-4 text-[#164E52] mt-0.5 shrink-0" />
                )}
                <div>
                  <div className="text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                    {t('appearanceLabel')} Theme
                  </div>
                  <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] mt-0.5">
                    Choose between high-clarity Light Mode and low-glare Dark Mode
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center p-1 bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                    theme === 'light'
                      ? 'bg-[#164E52] text-white'
                      : 'text-[#253A3A]/75 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-white'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  {t('lightMode')}
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                    theme === 'dark'
                      ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                      : 'text-[#253A3A]/75 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-white'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  {t('darkMode')}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E9E4] dark:border-[#23383B] flex items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <Globe className="w-4 h-4 text-[#164E52] dark:text-[#7AD4C3] mt-0.5 shrink-0" />
                <div>
                  <div className="text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                    Interface Language &amp; Layout Direction
                  </div>
                  <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] mt-0.5">
                    Switch seamlessly between English (LTR) and Arabic (RTL)
                  </div>
                </div>
              </div>

              <div className="inline-flex items-center p-1 bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                    locale === 'en'
                      ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                      : 'text-[#253A3A]/75 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-white'
                  }`}
                >
                  English (LTR)
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('ar')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                    locale === 'ar'
                      ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                      : 'text-[#253A3A]/75 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-white'
                  }`}
                >
                  العربية (RTL)
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E9E4] dark:border-[#23383B] flex items-start gap-3">
              <ShieldCheck className="w-4 h-4 text-[#48A999] mt-0.5 shrink-0" />
              <div>
                <div className="text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                  Clinical Safety &amp; Data Integrity Guardrails
                </div>
                <p className="text-xs text-[#253A3A]/70 dark:text-[#9AB2AE] mt-1 leading-relaxed">
                  All clinical records are read from and persisted to your configured HL7 FHIR R4 server. Calculated metrics (such as derived BMI when a direct BMI observation is unavailable) are explicitly labeled and never presented as directly measured values. Prescriptions and diagnoses remain read-only for educator safety.
                </p>
              </div>
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard noPadding>
          <CardHeader
            title="FHIR R4 Proxy Diagnostics"
            subtitle="Server-side environment secret configuration status"
            action={
              <button
                type="button"
                onClick={onOpenCapabilities}
                className="px-3 py-1.5 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/70 hover:bg-[#BDE5D5]/80 dark:hover:bg-[#1D4E52] rounded-xl cursor-pointer"
              >
                Inspect /metadata
              </button>
            }
          />
          <div className="p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between py-2 border-b border-[#E2E9E4] dark:border-[#23383B]">
              <span className="text-[#253A3A]/70 dark:text-[#9AB2AE] inline-flex items-center gap-2">
                <Server className="w-3.5 h-3.5 text-[#164E52] dark:text-[#7AD4C3]" />
                FHIR Server Base URL (`FHIR_SERVER_URL`)
              </span>
              <span className="font-mono text-[#253A3A] dark:text-[#E6F0EC]">
                {proxyStatus?.serverHost || 'Not configured'}
              </span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-[#E2E9E4] dark:border-[#23383B]">
              <span className="text-[#253A3A]/70 dark:text-[#9AB2AE]">
                Bearer Token (`FHIR_ACCESS_TOKEN`)
              </span>
              <StatusIndicator
                tone={proxyStatus?.hasToken ? 'success' : 'warning'}
                label={proxyStatus?.hasToken ? 'Configured (proxy only)' : 'Not set'}
              />
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-[#253A3A]/70 dark:text-[#9AB2AE]">Detected FHIR Version</span>
              <span className="font-mono text-[#164E52] dark:text-[#7AD4C3] font-medium">
                {capability?.fhirVersion || 'Unavailable'}
              </span>
            </div>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
};
