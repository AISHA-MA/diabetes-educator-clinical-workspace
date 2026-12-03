import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Download, RefreshCw, Users, CheckCircle2, ClipboardList, Calendar } from 'lucide-react';
import type {
  FhirAppointment,
  FhirCarePlan,
  FhirCondition,
  FhirPatient,
  FhirProxyStatus,
  FhirTask,
} from '../types/fhir';
import { extractBundleResources, fhirClient, FhirApiError } from '../services/fhirClient';
import {
  calculateAge,
  classifyDiabetesTypeFromConditions,
  getPatientDisplayName,
} from '../constants/fhirTerminology';
import { FhirConfigBanner } from './FhirConfigBanner';
import { useI18n } from '../i18n/I18nContext';
import { CardHeader, KpiStatCard, SectionHeader, SurfaceCard } from './ui/DesignSystem';

interface ReportsAnalyticsViewProps {
  proxyStatus: FhirProxyStatus | null;
}

export const ReportsAnalyticsView: React.FC<ReportsAnalyticsViewProps> = ({ proxyStatus }) => {
  const { t } = useI18n();
  const [patients, setPatients] = useState<FhirPatient[]>([]);
  const [conditions, setConditions] = useState<FhirCondition[]>([]);
  const [carePlans, setCarePlans] = useState<FhirCarePlan[]>([]);
  const [tasks, setTasks] = useState<FhirTask[]>([]);
  const [appointments, setAppointments] = useState<FhirAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    if (proxyStatus && !proxyStatus.configured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fhirClient.getDashboardSummaryData();
      setPatients(extractBundleResources(data.patientBundle));
      setConditions(data.conditions);
      setCarePlans(data.carePlans);
      setTasks(data.tasks);
      setAppointments(data.appointments);
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Unable to compute analytics from FHIR server.'
      );
    } finally {
      setLoading(false);
    }
  }, [proxyStatus]);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  const diabetesByPatient = useMemo(() => {
    const condMap: Record<string, FhirCondition[]> = {};
    for (const c of conditions) {
      const pid = (c.subject?.reference || '').replace('Patient/', '');
      if (!pid) continue;
      if (!condMap[pid]) condMap[pid] = [];
      condMap[pid].push(c);
    }
    const out: Record<string, string | null> = {};
    for (const p of patients) {
      if (p.id) out[p.id] = classifyDiabetesTypeFromConditions(condMap[p.id] || []);
    }
    return out;
  }, [patients, conditions]);

  const genderBreakdown = useMemo(() => {
    const counts = { female: 0, male: 0, other: 0, unknown: 0 };
    for (const p of patients) {
      const g = p.gender || 'unknown';
      if (g === 'female') counts.female += 1;
      else if (g === 'male') counts.male += 1;
      else if (g === 'other') counts.other += 1;
      else counts.unknown += 1;
    }
    return counts;
  }, [patients]);

  const ageBands = useMemo(() => {
    const bands = { '<18': 0, '18-39': 0, '40-64': 0, '65+': 0, Unknown: 0 };
    for (const p of patients) {
      const age = calculateAge(p.birthDate);
      if (age === null) bands.Unknown += 1;
      else if (age < 18) bands['<18'] += 1;
      else if (age < 40) bands['18-39'] += 1;
      else if (age < 65) bands['40-64'] += 1;
      else bands['65+'] += 1;
    }
    return bands;
  }, [patients]);

  const taskCompletionRate = useMemo(() => {
    if (tasks.length === 0) return 0;
    const done = tasks.filter((tk) => tk.status === 'completed').length;
    return Math.round((done / tasks.length) * 100);
  }, [tasks]);

  const handleExportCsv = () => {
    const header = ['Patient ID', 'Full Name', 'Gender', 'Birth Date', 'Age', 'Diabetes Type'];
    const rows = patients.map((p) => {
      const age = calculateAge(p.birthDate);
      const dm = p.id ? diabetesByPatient[p.id] || 'Not recorded' : 'Not recorded';
      return [
        p.id || '',
        `"${getPatientDisplayName(p).replace(/"/g, '""')}"`,
        p.gender || 'unknown',
        p.birthDate || '',
        age !== null ? String(age) : '',
        `"${dm}"`,
      ].join(',');
    });
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `diabetes-educator-cohort-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t('repTitle')}
        description={t('repDesc')}
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAnalytics()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={patients.length === 0}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-50 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              {t('exportCsvBtn')}
            </button>
          </div>
        }
      />

      <FhirConfigBanner
        status={proxyStatus}
        error={error}
        onRetry={() => void loadAnalytics()}
        retrying={loading}
      />

      {(!proxyStatus || proxyStatus.configured) && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiStatCard
              label="Cohort Sample Size"
              value={patients.length}
              sublabel="Active FHIR Patient query"
              icon={<Users className="w-4 h-4" />}
            />
            <KpiStatCard
              label="Total CarePlans"
              value={carePlans.length}
              sublabel={`${carePlans.filter((c) => c.status === 'active').length} active`}
              icon={<ClipboardList className="w-4 h-4" />}
              accentTone="mint"
            />
            <KpiStatCard
              label="Task Completion Rate"
              value={`${taskCompletionRate}%`}
              sublabel={`${tasks.filter((tk) => tk.status === 'completed').length} of ${tasks.length} tasks`}
              icon={<CheckCircle2 className="w-4 h-4" />}
            />
            <KpiStatCard
              label="Total Appointments"
              value={appointments.length}
              sublabel={`${appointments.filter((a) => a.status === 'fulfilled').length} fulfilled`}
              icon={<Calendar className="w-4 h-4" />}
              accentTone="mint"
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <SurfaceCard noPadding>
              <CardHeader
                title="Age Band Distribution"
                subtitle="Calculated from FHIR Patient.birthDate"
              />
              <div className="p-5 space-y-3.5">
                {Object.entries(ageBands).map(([band, count]) => {
                  const pct = patients.length > 0 ? Math.round((count / patients.length) * 100) : 0;
                  return (
                    <div key={band}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">{band} yrs</span>
                        <span className="font-mono text-[#253A3A]/75 dark:text-[#9AB2AE] tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-[#F4F7F2] dark:bg-[#17272A] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#164E52] dark:bg-[#237B80] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </SurfaceCard>

            <SurfaceCard noPadding>
              <CardHeader
                title="Gender Distribution"
                subtitle="Calculated from FHIR Patient.gender"
              />
              <div className="p-5 space-y-3.5">
                {Object.entries(genderBreakdown).map(([gender, count]) => {
                  const pct = patients.length > 0 ? Math.round((count / patients.length) * 100) : 0;
                  return (
                    <div key={gender}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC] capitalize">{gender}</span>
                        <span className="font-mono text-[#253A3A]/75 dark:text-[#9AB2AE] tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2.5 w-full bg-[#F4F7F2] dark:bg-[#17272A] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#48A999] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </SurfaceCard>
          </div>
        </>
      )}
    </div>
  );
};
