import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Calendar, RefreshCw, ArrowRight } from 'lucide-react';
import type { FhirAppointment, FhirCarePlan, FhirProxyStatus, FhirTask } from '../types/fhir';
import { fhirClient, FhirApiError } from '../services/fhirClient';
import { formatDateShort, formatDateTime } from '../constants/fhirTerminology';
import { FhirConfigBanner } from './FhirConfigBanner';
import { useI18n } from '../i18n/I18nContext';
import { CardHeader, SectionHeader, StatusIndicator, SurfaceCard } from './ui/DesignSystem';

interface AppointmentsHubViewProps {
  proxyStatus: FhirProxyStatus | null;
  onSelectPatientById: (patientId: string) => void;
}

export const AppointmentsHubView: React.FC<AppointmentsHubViewProps> = ({
  proxyStatus,
  onSelectPatientById,
}) => {
  const { t } = useI18n();
  const [appointments, setAppointments] = useState<FhirAppointment[]>([]);
  const [carePlans, setCarePlans] = useState<FhirCarePlan[]>([]);
  const [tasks, setTasks] = useState<FhirTask[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'booked' | 'fulfilled' | 'cancelled'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    if (proxyStatus && !proxyStatus.configured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await fhirClient.getDashboardSummaryData();
      setAppointments(data.appointments);
      setCarePlans(data.carePlans);
      setTasks(data.tasks);
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Unable to retrieve appointments and follow-ups from FHIR server.'
      );
    } finally {
      setLoading(false);
    }
  }, [proxyStatus]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredAppointments = useMemo(() => {
    return [...appointments]
      .filter((a) => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'booked') {
          return a.status === 'booked' || a.status === 'pending' || a.status === 'proposed' || a.status === 'checked-in';
        }
        return a.status === statusFilter;
      })
      .sort((a, b) => new Date(b.start || 0).getTime() - new Date(a.start || 0).getTime());
  }, [appointments, statusFilter]);

  const followUpPatients = useMemo(() => {
    const items: Array<{ patientId: string; name: string; detail: string; status: string }> = [];
    for (const cp of carePlans) {
      if (cp.status !== 'active' && cp.status !== 'draft') continue;
      const pid = (cp.subject?.reference || '').replace('Patient/', '');
      if (!pid) continue;
      items.push({
        patientId: pid,
        name: cp.subject?.display || `Patient/${pid}`,
        detail: `${cp.title || 'Education Plan'}${cp.period?.end ? ` · Target ${formatDateShort(cp.period.end)}` : ''}`,
        status: cp.status,
      });
    }
    for (const tk of tasks) {
      if (tk.status === 'completed' || tk.status === 'cancelled') continue;
      const pid = (tk.for?.reference || '').replace('Patient/', '');
      if (!pid) continue;
      items.push({
        patientId: pid,
        name: tk.for?.display || `Patient/${pid}`,
        detail: `Task: ${tk.description || 'Educational Activity'}`,
        status: tk.status,
      });
    }
    return items;
  }, [carePlans, tasks]);

  return (
    <div className="space-y-6">
      <SectionHeader
        title={t('aptHubTitle')}
        description={t('aptHubDesc')}
        actions={
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        }
      />

      <FhirConfigBanner
        status={proxyStatus}
        error={error}
        onRetry={() => void loadData()}
        retrying={loading}
      />

      {(!proxyStatus || proxyStatus.configured) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <SurfaceCard noPadding className="lg:col-span-2">
            <CardHeader
              title={`Scheduled Appointments (${filteredAppointments.length})`}
              action={
                <div className="flex flex-wrap items-center gap-1">
                  {(
                    [
                      { id: 'all', label: t('aptFilterAll') },
                      { id: 'booked', label: t('aptFilterBooked') },
                      { id: 'fulfilled', label: t('aptFilterFulfilled') },
                      { id: 'cancelled', label: t('aptFilterCancelled') },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStatusFilter(opt.id)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-lg cursor-pointer transition-colors ${
                        statusFilter === opt.id
                          ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                          : 'bg-[#F4F7F2] dark:bg-[#17272A] text-[#253A3A]/75 dark:text-[#C4D6D0] hover:bg-[#BDE5D5]/45 dark:hover:bg-[#1D4E52]/60'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              }
            />

            {loading ? (
              <div className="p-6 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">Loading FHIR Appointments...</div>
            ) : filteredAppointments.length === 0 ? (
              <div className="p-10 text-center">
                <Calendar className="w-6 h-6 text-[#48A999] mx-auto mb-2" />
                <div className="text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                  No appointments matched this filter
                </div>
                <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-1">
                  Open any patient&apos;s Follow-Up History tab to book a new FHIR Appointment.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
                {filteredAppointments.map((apt) => {
                  const patientPart = apt.participant?.find((p) =>
                    p.actor?.reference?.startsWith('Patient/')
                  );
                  const pid = patientPart?.actor?.reference?.replace('Patient/', '');
                  return (
                    <div
                      key={apt.id || apt.start}
                      className="px-5 py-3.5 flex items-center justify-between gap-4 hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                            {patientPart?.actor?.display || 'Patient Appointment'}
                          </span>
                          <StatusIndicator
                            tone={
                              apt.status === 'fulfilled'
                                ? 'success'
                                : apt.status === 'cancelled'
                                  ? 'danger'
                                  : 'teal'
                            }
                            label={apt.status}
                          />
                        </div>
                        <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] mt-0.5 tabular-nums">
                          {apt.start ? formatDateTime(apt.start) : 'Unscheduled'} ·{' '}
                          {apt.description || 'Diabetes Education Follow-Up'}
                        </div>
                      </div>
                      {pid && (
                        <button
                          type="button"
                          onClick={() => onSelectPatientById(pid)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/70 rounded-lg hover:bg-[#BDE5D5]/80 dark:hover:bg-[#1D4E52] cursor-pointer whitespace-nowrap shrink-0"
                        >
                          Open Follow-Up
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </SurfaceCard>

          <SurfaceCard noPadding>
            <CardHeader
              title={`Active Follow-Up Queue (${followUpPatients.length})`}
              subtitle="Patients with active CarePlans or pending educational Tasks"
            />
            {followUpPatients.length === 0 ? (
              <div className="p-6 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                No active CarePlans or pending Tasks on the FHIR server.
              </div>
            ) : (
              <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] max-h-[520px] overflow-y-auto">
                {followUpPatients.map((item, idx) => (
                  <div
                    key={`${item.patientId}-${idx}`}
                    className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC] truncate">
                        {item.name}
                      </div>
                      <div className="text-xs text-[#253A3A]/65 dark:text-[#9AB2AE] truncate mt-0.5">
                        {item.detail}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectPatientById(item.patientId)}
                      className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:underline cursor-pointer shrink-0"
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
};
