import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Search,
  X,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Edit3,
  ArrowRight,
} from 'lucide-react';
import type { FhirBundle, FhirCondition, FhirPatient, FhirProxyStatus } from '../types/fhir';
import {
  extractBundleResources,
  fhirClient,
  FhirApiError,
  getBundlePaginationLinks,
} from '../services/fhirClient';
import {
  calculateAge,
  classifyDiabetesTypeFromConditions,
  formatDateShort,
  getPatientDisplayName,
} from '../constants/fhirTerminology';
import { FhirConfigBanner } from './FhirConfigBanner';
import { useI18n } from '../i18n/I18nContext';
import { SectionHeader, StatusIndicator, SurfaceCard } from './ui/DesignSystem';

interface PatientDirectoryViewProps {
  proxyStatus: FhirProxyStatus | null;
  onSelectPatient: (patient: FhirPatient) => void;
  onCreatePatient: () => void;
  onEditPatient: (patient: FhirPatient) => void;
  refreshTrigger: number;
}

type DiabetesFilter = 'All' | 'Type 1 Diabetes' | 'Type 2 Diabetes' | 'Gestational Diabetes';

export const PatientDirectoryView: React.FC<PatientDirectoryViewProps> = ({
  proxyStatus,
  onSelectPatient,
  onCreatePatient,
  onEditPatient,
  refreshTrigger,
}) => {
  const { t } = useI18n();
  const [searchInput, setSearchInput] = useState('');
  const [activeQuery, setActiveQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<DiabetesFilter>('All');
  const [bundle, setBundle] = useState<FhirBundle<FhirPatient> | null>(null);
  const [patients, setPatients] = useState<FhirPatient[]>([]);
  const [diabetesTypeByPatient, setDiabetesTypeByPatient] = useState<Record<string, string | null>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const hydrateDiabetesTypes = useCallback(async (list: FhirPatient[]) => {
    const ids = list.map((p) => p.id).filter((id): id is string => Boolean(id));
    if (ids.length === 0) {
      setDiabetesTypeByPatient({});
      return;
    }
    try {
      const conditions = await fhirClient.getConditionsForPatients(ids);
      const byPatient: Record<string, FhirCondition[]> = {};
      for (const c of conditions) {
        const ref = c.subject?.reference || '';
        const pid = ref.startsWith('Patient/') ? ref.replace('Patient/', '') : ref;
        if (!pid) continue;
        if (!byPatient[pid]) byPatient[pid] = [];
        byPatient[pid].push(c);
      }
      const mapped: Record<string, string | null> = {};
      for (const id of ids) {
        mapped[id] = classifyDiabetesTypeFromConditions(byPatient[id] || []);
      }
      setDiabetesTypeByPatient(mapped);
    } catch {
      setDiabetesTypeByPatient({});
    }
  }, []);

  const loadPatients = useCallback(
    async (query: string, pageUrl?: string) => {
      if (proxyStatus && !proxyStatus.configured) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = pageUrl
          ? await fhirClient.fetchPageBundle<FhirPatient>(pageUrl)
          : await fhirClient.listPatients(query, 20);
        const list = extractBundleResources(res);
        setBundle(res);
        setPatients(list);
        void hydrateDiabetesTypes(list);
      } catch (err) {
        setError(
          err instanceof FhirApiError
            ? err.message
            : 'Unable to fetch patients from FHIR R4 server.'
        );
      } finally {
        setLoading(false);
      }
    },
    [proxyStatus, hydrateDiabetesTypes]
  );

  useEffect(() => {
    void loadPatients(activeQuery);
  }, [activeQuery, refreshTrigger, loadPatients]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveQuery(searchInput.trim());
  };

  const handleClearSearch = () => {
    setSearchInput('');
    setActiveQuery('');
    setTypeFilter('All');
  };

  const visiblePatients = useMemo(() => {
    if (typeFilter === 'All') return patients;
    return patients.filter((p) => (p.id ? diabetesTypeByPatient[p.id] === typeFilter : false));
  }, [patients, typeFilter, diabetesTypeByPatient]);

  const { nextUrl, prevUrl } = getBundlePaginationLinks(bundle);

  return (
    <div className="space-y-5">
      <SectionHeader
        title={t('dirTitle')}
        description={t('dirDesc')}
        actions={
          <button
            type="button"
            onClick={onCreatePatient}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] transition-colors cursor-pointer whitespace-nowrap"
          >
            <UserPlus className="w-3.5 h-3.5" />
            {t('newPatient')}
          </button>
        }
      />

      <FhirConfigBanner
        status={proxyStatus}
        error={error}
        onRetry={() => loadPatients(activeQuery)}
        retrying={loading}
      />

      {(!proxyStatus || proxyStatus.configured) && (
        <>
          <SurfaceCard className="p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 flex-1 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#253A3A]/45 dark:text-[#9AB2AE] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder={t('searchPlaceholder')}
                    className="w-full ps-9 pe-8 py-2 text-sm border border-[#D4DFD8] dark:border-[#2A4246] rounded-xl bg-[#F4F7F2]/40 dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] placeholder:text-[#253A3A]/45 dark:placeholder:text-[#9AB2AE]/70 focus:bg-white dark:focus:bg-[#1B2E32] focus:outline-none focus:ring-2 focus:ring-[#48A999]/30 focus:border-[#164E52] dark:focus:border-[#48A999]"
                  />
                  {(searchInput || activeQuery) && (
                    <button
                      type="button"
                      onClick={handleClearSearch}
                      aria-label="Clear search"
                      className="absolute end-2.5 top-1/2 -translate-y-1/2 text-[#253A3A]/45 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-[#E6F0EC] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] hover:bg-[#123E42] dark:hover:bg-[#257E84] rounded-xl transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t('searchBtn')}
                </button>
                {(activeQuery || typeFilter !== 'All') && (
                  <button
                    type="button"
                    onClick={handleClearSearch}
                    className="px-3 py-2 text-xs text-[#253A3A]/70 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-[#E6F0EC] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {t('resetBtn')}
                  </button>
                )}
              </form>

              <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] tabular-nums">
                {bundle?.total !== undefined
                  ? `${bundle.total} total matching`
                  : `${visiblePatients.length} displayed`}
                {activeQuery ? ` · "${activeQuery}"` : ''}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#E2E9E4] dark:border-[#23383B]">
              {(
                ['All', 'Type 2 Diabetes', 'Type 1 Diabetes', 'Gestational Diabetes'] as DiabetesFilter[]
              ).map((filterOpt) => {
                const active = typeFilter === filterOpt;
                return (
                  <button
                    key={filterOpt}
                    type="button"
                    onClick={() => setTypeFilter(filterOpt)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                        : 'bg-[#F4F7F2] dark:bg-[#17272A] text-[#253A3A]/80 dark:text-[#C4D6D0] hover:bg-[#BDE5D5]/45 dark:hover:bg-[#1D4E52]/60'
                    }`}
                  >
                    {filterOpt === 'All' ? t('filterAllTypes') : filterOpt}
                  </button>
                );
              })}
            </div>
          </SurfaceCard>

          <SurfaceCard noPadding>
            <div className="overflow-x-auto">
              <table className="w-full text-start border-collapse">
                <thead>
                  <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/80 dark:bg-[#142326] text-xs font-semibold text-[#253A3A]/75 dark:text-[#9AB2AE]">
                    <th className="py-3.5 px-4 text-start">{t('colName')}</th>
                    <th className="py-3.5 px-4 text-start">{t('colGender')}</th>
                    <th className="py-3.5 px-4 text-start">{t('colDob')}</th>
                    <th className="py-3.5 px-4 text-start">{t('colId')}</th>
                    <th className="py-3.5 px-4 text-start">{t('colDiabetesType')}</th>
                    <th className="py-3.5 px-4 text-end">{t('colActions')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-sm">
                  {loading ? (
                    Array.from({ length: 6 }).map((_, idx) => (
                      <tr key={idx} className="animate-pulse">
                        <td className="py-3.5 px-4"><div className="h-4 w-44 bg-[#E2E9E4] dark:bg-[#23383B] rounded" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 w-16 bg-[#E2E9E4] dark:bg-[#23383B] rounded" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 w-28 bg-[#E2E9E4] dark:bg-[#23383B] rounded" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 w-24 bg-[#E2E9E4] dark:bg-[#23383B] rounded" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 w-32 bg-[#E2E9E4] dark:bg-[#23383B] rounded" /></td>
                        <td className="py-3.5 px-4"><div className="h-4 w-28 ms-auto bg-[#E2E9E4] dark:bg-[#23383B] rounded" /></td>
                      </tr>
                    ))
                  ) : visiblePatients.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-12 px-4 text-center">
                        <div className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                          {activeQuery
                            ? `No patients matched "${activeQuery}"`
                            : 'No patients found on the FHIR server'}
                        </div>
                        <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-1">
                          {activeQuery || typeFilter !== 'All'
                            ? 'Clear your search or filter to view all patients, or register a new patient.'
                            : 'Register your first patient to begin clinical diabetes education tracking.'}
                        </p>
                        <div className="mt-4 flex items-center justify-center gap-3">
                          {(activeQuery || typeFilter !== 'All') && (
                            <button
                              type="button"
                              onClick={handleClearSearch}
                              className="px-3.5 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer"
                            >
                              {t('resetBtn')}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={onCreatePatient}
                            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] cursor-pointer"
                          >
                            <UserPlus className="w-3.5 h-3.5" />
                            {t('newPatient')}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    visiblePatients.map((patient) => {
                      const name = getPatientDisplayName(patient);
                      const age = calculateAge(patient.birthDate);
                      const pid = patient.id || '';
                      const dmType = pid ? diabetesTypeByPatient[pid] : null;
                      return (
                        <tr
                          key={pid || name}
                          className="hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70 transition-colors"
                        >
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={() => onSelectPatient(patient)}
                              className="flex items-center gap-3 text-start hover:text-[#164E52] dark:hover:text-[#7AD4C3] transition-colors cursor-pointer font-semibold text-[#253A3A] dark:text-[#E6F0EC]"
                            >
                              <span className="w-8 h-8 rounded-full bg-[#BDE5D5]/55 dark:bg-[#1D4E52] text-[#164E52] dark:text-[#BDE5D5] text-xs font-semibold flex items-center justify-center shrink-0">
                                {name.slice(0, 2).toUpperCase()}
                              </span>
                              <span>{name}</span>
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-[#253A3A]/75 dark:text-[#C4D6D0] capitalize text-xs">
                            {patient.gender || 'unknown'}
                          </td>
                          <td className="py-3.5 px-4 text-[#253A3A]/85 dark:text-[#C4D6D0] tabular-nums text-xs">
                            {patient.birthDate ? (
                              <span>
                                {formatDateShort(patient.birthDate)}
                                {age !== null ? (
                                  <span className="text-[#253A3A]/50 dark:text-[#9AB2AE]"> · {age} yrs</span>
                                ) : null}
                              </span>
                            ) : (
                              <span className="text-[#253A3A]/45 dark:text-[#9AB2AE]/70">{t('notRecorded')}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 font-mono text-xs text-[#253A3A]/70 dark:text-[#9AB2AE] tabular-nums">
                            {pid || '—'}
                          </td>
                          <td className="py-3.5 px-4">
                            {dmType ? (
                              <StatusIndicator tone="teal" label={dmType} />
                            ) : (
                              <span className="text-[#253A3A]/45 dark:text-[#9AB2AE]/70 text-xs">{t('notRecorded')}</span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-end whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => onEditPatient(patient)}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] border border-[#E2E9E4] dark:border-[#23383B] rounded-lg hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                {t('editBtn')}
                              </button>
                              <button
                                type="button"
                                onClick={() => onSelectPatient(patient)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/70 border border-[#48A999]/30 dark:border-[#48A999]/40 rounded-lg hover:bg-[#BDE5D5]/80 dark:hover:bg-[#1D4E52] cursor-pointer"
                              >
                                {t('clinicalProfileBtn')}
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {(prevUrl || nextUrl) && (
              <div className="px-4 py-3 border-t border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/60 dark:bg-[#142326] flex items-center justify-between">
                <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">FHIR Bundle pagination</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={!prevUrl || loading}
                    onClick={() => prevUrl && loadPatients(activeQuery, prevUrl)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-lg hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    Previous
                  </button>
                  <button
                    type="button"
                    disabled={!nextUrl || loading}
                    onClick={() => nextUrl && loadPatients(activeQuery, nextUrl)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-lg hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] disabled:opacity-40 cursor-pointer"
                  >
                    Next
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </SurfaceCard>
        </>
      )}
    </div>
  );
};
