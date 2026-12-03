import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Calendar,
  ClipboardList,
  UserPlus,
  Users,
  AlertCircle,
} from 'lucide-react';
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
  classifyDiabetesTypeFromConditions,
  formatDateShort,
  formatDateTime,
  getPatientDisplayName,
} from '../constants/fhirTerminology';
import { FhirConfigBanner } from './FhirConfigBanner';
import { useI18n } from '../i18n/I18nContext';
import {
  CardHeader,
  KpiStatCard,
  SectionHeader,
  StatusIndicator,
  SurfaceCard,
} from './ui/DesignSystem';

interface DashboardViewProps {
  proxyStatus: FhirProxyStatus | null;
  onSelectPatientById: (patientId: string) => void;
  onSelectPatient: (patient: FhirPatient) => void;
  onNavigateDirectory: () => void;
  onNavigateLibrary: () => void;
  onNavigateAnalytics: () => void;
  onCreatePatient: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  proxyStatus,
  onSelectPatientById,
  onSelectPatient,
  onNavigateDirectory,
  onNavigateLibrary,
  onNavigateAnalytics,
  onCreatePatient,
}) => {
  const { t } = useI18n();
  const [totalPatients, setTotalPatients] = useState<number>(0);
  const [patients, setPatients] = useState<FhirPatient[]>([]);
  const [conditions, setConditions] = useState<FhirCondition[]>([]);
  const [appointments, setAppointments] = useState<FhirAppointment[]>([]);
  const [carePlans, setCarePlans] = useState<FhirCarePlan[]>([]);
  const [tasks, setTasks] = useState<FhirTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    if (proxyStatus && !proxyStatus.configured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fhirClient.getDashboardSummaryData();
      const ptList = extractBundleResources(data.patientBundle);
      setTotalPatients(data.patientBundle.total ?? ptList.length);
      setPatients(ptList);
      setConditions(data.conditions);
      setAppointments(data.appointments);
      setCarePlans(data.carePlans);
      setTasks(data.tasks);
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Unable to load population metrics from FHIR server.'
      );
    } finally {
      setLoading(false);
    }
  }, [proxyStatus]);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const diabetesDistribution = React.useMemo(() => {
    const byPatient: Record<string, FhirCondition[]> = {};
    for (const c of conditions) {
      const ref = c.subject?.reference || '';
      const pid = ref.startsWith('Patient/') ? ref.replace('Patient/', '') : ref;
      if (!pid) continue;
      if (!byPatient[pid]) byPatient[pid] = [];
      byPatient[pid].push(c);
    }

    const counts = {
      type2: 0,
      type1: 0,
      gestational: 0,
      unspecified: 0,
    };

    for (const p of patients) {
      if (!p.id) continue;
      const cls = classifyDiabetesTypeFromConditions(byPatient[p.id] || []);
      if (cls === 'Type 2 Diabetes') counts.type2 += 1;
      else if (cls === 'Type 1 Diabetes') counts.type1 += 1;
      else if (cls === 'Gestational Diabetes') counts.gestational += 1;
      else counts.unspecified += 1;
    }

    return [
      { label: 'Type 2 Diabetes', count: counts.type2, color: '#164E52' },
      { label: 'Type 1 Diabetes', count: counts.type1, color: '#48A999' },
      { label: 'Gestational Diabetes', count: counts.gestational, color: '#82C8B9' },
      { label: 'Other / Unspecified', count: counts.unspecified, color: '#CBD5E1' },
    ];
  }, [patients, conditions]);

  const upcomingAppointments = React.useMemo(() => {
    const now = Date.now() - 86400000;
    return [...appointments]
      .filter(
        (a) =>
          a.status !== 'cancelled' &&
          a.status !== 'fulfilled' &&
          a.status !== 'entered-in-error' &&
          (!a.start || new Date(a.start).getTime() >= now)
      )
      .sort((a, b) => new Date(a.start || 0).getTime() - new Date(b.start || 0).getTime());
  }, [appointments]);

  const pendingPlans = React.useMemo(
    () => carePlans.filter((cp) => cp.status === 'active' || cp.status === 'draft'),
    [carePlans]
  );

  const planActivityStats = React.useMemo(() => {
    const activePlans = carePlans.filter((cp) => cp.status === 'active').length;
    const completedPlans = carePlans.filter((cp) => cp.status === 'completed').length;
    const draftPlans = carePlans.filter((cp) => cp.status === 'draft').length;
    const completedTasks = tasks.filter((t) => t.status === 'completed').length;
    const inProgressTasks = tasks.filter((t) => t.status === 'in-progress').length;
    const requestedTasks = tasks.filter(
      (t) => t.status === 'requested' || t.status === 'accepted' || t.status === 'ready'
    ).length;

    return {
      activePlans,
      completedPlans,
      draftPlans,
      completedTasks,
      inProgressTasks,
      requestedTasks,
      totalTasks: tasks.length,
    };
  }, [carePlans, tasks]);

  const patientsRequiringFollowUp = React.useMemo(() => {
    const map = new Map<string, { id: string; display: string; reason: string; urgent: boolean }>();
    const today = new Date();

    for (const cp of pendingPlans) {
      const ref = cp.subject?.reference || '';
      const pid = ref.replace('Patient/', '');
      if (!pid) continue;
      const isOverdue = Boolean(cp.period?.end && new Date(cp.period.end) < today);
      if (isOverdue || cp.status === 'active') {
        map.set(pid, {
          id: pid,
          display: cp.subject?.display || `Patient/${pid}`,
          reason: isOverdue
            ? `Target date passed (${formatDateShort(cp.period?.end)})`
            : `Active plan: ${cp.title || 'Education Plan'}`,
          urgent: isOverdue,
        });
      }
    }

    for (const task of tasks) {
      if (task.status === 'completed' || task.status === 'cancelled') continue;
      const ref = task.for?.reference || '';
      const pid = ref.replace('Patient/', '');
      if (!pid || map.has(pid)) continue;
      map.set(pid, {
        id: pid,
        display: task.for?.display || `Patient/${pid}`,
        reason: `Pending task: ${task.description || 'Educational activity'}`,
        urgent: false,
      });
    }

    return Array.from(map.values());
  }, [pendingPlans, tasks]);

  const recentlyUpdatedPatients = React.useMemo(() => {
    return [...patients]
      .sort(
        (a, b) =>
          new Date(b.meta?.lastUpdated || 0).getTime() -
          new Date(a.meta?.lastUpdated || 0).getTime()
      )
      .slice(0, 6);
  }, [patients]);

  // Donut chart geometry
  const donutSize = 148;
  const strokeW = 20;
  const radius = (donutSize - strokeW) / 2;
  const circumference = 2 * Math.PI * radius;
  const totalForDonut = patients.length;
  let cumulativeOffset = 0;

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t('dashWelcomeTitle')}
        description={t('dashWelcomeDesc')}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCreatePatient}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] transition-colors cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              {t('qaRegisterPatient')}
            </button>
            <button
              type="button"
              onClick={onNavigateDirectory}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 text-[#164E52] dark:text-[#7AD4C3]" />
              {t('qaOpenDirectory')}
            </button>
            <button
              type="button"
              onClick={onNavigateLibrary}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#48A999]" />
              {t('qaEducationLibrary')}
            </button>
            <button
              type="button"
              onClick={onNavigateAnalytics}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] transition-colors cursor-pointer whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5 text-[#48A999]" />
              {t('qaViewAnalytics')}
            </button>
          </div>
        }
      />

      <FhirConfigBanner
        status={proxyStatus}
        error={error}
        onRetry={() => void loadDashboard()}
        retrying={loading}
      />

      {(!proxyStatus || proxyStatus.configured) && (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <KpiStatCard
              label={t('kpiTotalPatients')}
              value={loading ? '—' : totalPatients}
              sublabel="FHIR R4 Patient registry"
              icon={<Users className="w-4 h-4" />}
              action={
                <button
                  type="button"
                  onClick={onNavigateDirectory}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:text-[#48A999] transition-colors cursor-pointer"
                >
                  {t('kpiOpenDirectory')}
                  <ArrowRight className="w-3 h-3" />
                </button>
              }
            />

            <KpiStatCard
              label={t('kpiFollowUp')}
              value={loading ? '—' : patientsRequiringFollowUp.length}
              sublabel={t('kpiFollowUpHint')}
              icon={<AlertCircle className="w-4 h-4" />}
              accentTone={patientsRequiringFollowUp.length > 0 ? 'amber' : 'mint'}
            />

            <KpiStatCard
              label={t('kpiAppointments')}
              value={loading ? '—' : upcomingAppointments.length}
              sublabel={t('kpiAppointmentsHint')}
              icon={<Calendar className="w-4 h-4" />}
              accentTone="mint"
            />

            <KpiStatCard
              label={t('kpiPendingPlans')}
              value={loading ? '—' : pendingPlans.length}
              sublabel={t('kpiPendingPlansHint')}
              icon={<ClipboardList className="w-4 h-4" />}
            />
          </div>

          {/* Charts Row: Diabetes Distribution + CarePlan & Task Activity */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <SurfaceCard noPadding>
              <CardHeader
                title={t('chartDiabetesDist')}
                subtitle={t('chartDiabetesDistDesc')}
              />
              <div className="p-5">
                {patients.length === 0 && !loading ? (
                  <div className="py-8 text-center text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                    {t('noPatientsFound')}
                    <div className="mt-3">
                      <button
                        type="button"
                        onClick={onCreatePatient}
                        className="px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] cursor-pointer"
                      >
                        {t('qaRegisterPatient')}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="relative shrink-0" dir="ltr">
                      <svg width={donutSize} height={donutSize} className="-rotate-90">
                        <circle
                          cx={donutSize / 2}
                          cy={donutSize / 2}
                          r={radius}
                          fill="transparent"
                          className="stroke-[#F4F7F2] dark:stroke-[#1B2D30]"
                          strokeWidth={strokeW}
                        />
                        {totalForDonut > 0 &&
                          diabetesDistribution.map((seg) => {
                            if (seg.count === 0) return null;
                            const dash = (seg.count / totalForDonut) * circumference;
                            const offset = cumulativeOffset;
                            cumulativeOffset += dash;
                            return (
                              <circle
                                key={seg.label}
                                cx={donutSize / 2}
                                cy={donutSize / 2}
                                r={radius}
                                fill="transparent"
                                stroke={seg.color}
                                strokeWidth={strokeW}
                                strokeDasharray={`${dash} ${circumference - dash}`}
                                strokeDashoffset={-offset}
                              />
                            );
                          })}
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="font-mono text-xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tabular-nums">
                          {patients.length}
                        </span>
                        <span className="text-[11px] text-[#253A3A]/60 dark:text-[#9AB2AE]">Loaded</span>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-3">
                      {diabetesDistribution.map((seg) => {
                        const pct =
                          totalForDonut > 0 ? Math.round((seg.count / totalForDonut) * 100) : 0;
                        return (
                          <div key={seg.label} className="flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: seg.color }}
                              />
                              <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC] truncate">
                                {seg.label}
                              </span>
                            </div>
                            <div className="font-mono text-[#253A3A]/80 dark:text-[#C4D6D0] tabular-nums shrink-0">
                              {seg.count} <span className="text-[#253A3A]/50 dark:text-[#9AB2AE]">({pct}%)</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </SurfaceCard>

            <SurfaceCard noPadding>
              <CardHeader
                title={t('chartCareActivity')}
                subtitle={t('chartCareActivityDesc')}
              />
              <div className="p-5 space-y-5">
                <div className="grid grid-cols-3 gap-3">
                  <div className="rounded-xl bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] p-3.5">
                    <div className="text-[11px] text-[#253A3A]/65 dark:text-[#9AB2AE]">Active Plans</div>
                    <div className="font-mono text-xl font-semibold text-[#164E52] dark:text-[#7AD4C3] mt-1 tabular-nums">
                      {planActivityStats.activePlans}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] p-3.5">
                    <div className="text-[11px] text-[#253A3A]/65 dark:text-[#9AB2AE]">Draft Plans</div>
                    <div className="font-mono text-xl font-semibold text-[#253A3A] dark:text-[#E6F0EC] mt-1 tabular-nums">
                      {planActivityStats.draftPlans}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F4F7F2] dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] p-3.5">
                    <div className="text-[11px] text-[#253A3A]/65 dark:text-[#9AB2AE]">Completed</div>
                    <div className="font-mono text-xl font-semibold text-[#48A999] mt-1 tabular-nums">
                      {planActivityStats.completedPlans}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-2">
                    <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                      Educational Tasks Completion ({planActivityStats.completedTasks}/{planActivityStats.totalTasks})
                    </span>
                    <span className="font-mono text-[#164E52] dark:text-[#7AD4C3] font-semibold tabular-nums">
                      {planActivityStats.totalTasks > 0
                        ? `${Math.round((planActivityStats.completedTasks / planActivityStats.totalTasks) * 100)}%`
                        : '0%'}
                    </span>
                  </div>
                  <div className="h-3 w-full bg-[#F4F7F2] dark:bg-[#17272A] rounded-full overflow-hidden flex border border-[#E2E9E4] dark:border-[#23383B]">
                    {planActivityStats.totalTasks > 0 && (
                      <>
                        <div
                          className="bg-[#164E52] dark:bg-[#237B80] h-full"
                          style={{
                            width: `${(planActivityStats.completedTasks / planActivityStats.totalTasks) * 100}%`,
                          }}
                          title={`Completed: ${planActivityStats.completedTasks}`}
                        />
                        <div
                          className="bg-[#48A999] h-full"
                          style={{
                            width: `${(planActivityStats.inProgressTasks / planActivityStats.totalTasks) * 100}%`,
                          }}
                          title={`In Progress: ${planActivityStats.inProgressTasks}`}
                        />
                        <div
                          className="bg-[#BDE5D5] dark:bg-[#7AD4C3]/55 h-full"
                          style={{
                            width: `${(planActivityStats.requestedTasks / planActivityStats.totalTasks) * 100}%`,
                          }}
                          title={`Requested: ${planActivityStats.requestedTasks}`}
                        />
                      </>
                    )}
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[11px] text-[#253A3A]/70 dark:text-[#9AB2AE]">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#164E52] dark:bg-[#237B80]" />
                      Completed ({planActivityStats.completedTasks})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#48A999]" />
                      In Progress ({planActivityStats.inProgressTasks})
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#BDE5D5] dark:bg-[#7AD4C3]/55" />
                      Pending ({planActivityStats.requestedTasks})
                    </span>
                  </div>
                </div>
              </div>
            </SurfaceCard>
          </div>

          {/* Pending Follow-Ups & Upcoming Appointments */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <SurfaceCard noPadding>
              <CardHeader
                title={`${t('followUpQueueTitle')} (${patientsRequiringFollowUp.length})`}
              />
              {patientsRequiringFollowUp.length === 0 ? (
                <div className="p-6 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">{t('noFollowUpNeeded')}</div>
              ) : (
                <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
                  {patientsRequiringFollowUp.slice(0, 6).map((item) => (
                    <div
                      key={item.id}
                      className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70 transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC] truncate">
                            {item.display}
                          </span>
                          <StatusIndicator
                            tone={item.urgent ? 'warning' : 'teal'}
                            label={item.urgent ? 'Overdue' : 'Follow-up'}
                          />
                        </div>
                        <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] mt-0.5 truncate">
                          {item.reason}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectPatientById(item.id)}
                        className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:text-[#48A999] cursor-pointer whitespace-nowrap shrink-0"
                      >
                        {t('openProfile')}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </SurfaceCard>

            <SurfaceCard noPadding>
              <CardHeader
                title={`${t('upcomingAppointmentsTitle')} (${upcomingAppointments.length})`}
              />
              {upcomingAppointments.length === 0 ? (
                <div className="p-6 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">{t('noAppointmentsFound')}</div>
              ) : (
                <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
                  {upcomingAppointments.slice(0, 6).map((apt) => {
                    const patientPart = apt.participant?.find((p) =>
                      p.actor?.reference?.startsWith('Patient/')
                    );
                    const pid = patientPart?.actor?.reference?.replace('Patient/', '');
                    return (
                      <div
                        key={apt.id || apt.start}
                        className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70 transition-colors"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC] truncate">
                            {patientPart?.actor?.display || apt.description || 'Follow-Up Appointment'}
                          </div>
                          <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] tabular-nums mt-0.5">
                            {apt.start ? formatDateTime(apt.start) : 'Unscheduled'} ·{' '}
                            <span className="capitalize">{apt.status}</span>
                          </div>
                        </div>
                        {pid && (
                          <button
                            type="button"
                            onClick={() => onSelectPatientById(pid)}
                            className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:text-[#48A999] cursor-pointer whitespace-nowrap shrink-0"
                          >
                            {t('viewPatient')}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </SurfaceCard>
          </div>

          {/* Recent Patient Activities */}
          <SurfaceCard noPadding>
            <CardHeader
              title={t('recentPatientsTitle')}
              action={
                <button
                  type="button"
                  onClick={onNavigateDirectory}
                  className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:text-[#48A999] cursor-pointer"
                >
                  {t('kpiOpenDirectory')}
                </button>
              }
            />
            {recentlyUpdatedPatients.length === 0 ? (
              <div className="p-6 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">{t('noPatientsFound')}</div>
            ) : (
              <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
                {recentlyUpdatedPatients.map((p) => (
                  <div
                    key={p.id || getPatientDisplayName(p)}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#BDE5D5]/55 dark:bg-[#1D4E52] text-[#164E52] dark:text-[#BDE5D5] font-semibold text-xs flex items-center justify-center shrink-0">
                        {getPatientDisplayName(p).slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC] truncate">
                          {getPatientDisplayName(p)}
                        </div>
                        <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums">
                          ID {p.id || '—'} · Updated {formatDateTime(p.meta?.lastUpdated)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPatient(p)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/40 dark:bg-[#1D4E52]/70 hover:bg-[#BDE5D5]/70 dark:hover:bg-[#1D4E52] rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {t('openWorkspace')}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </>
      )}
    </div>
  );
};
