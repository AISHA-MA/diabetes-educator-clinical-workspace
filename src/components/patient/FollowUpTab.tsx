import React, { useState } from 'react';
import { Calendar, MessageSquare, Stethoscope, AlertCircle, CheckCircle2 } from 'lucide-react';
import type {
  FhirAppointment,
  FhirCarePlan,
  FhirCommunication,
  FhirEncounter,
  FhirGoal,
  FhirPatient,
  FhirQuestionnaireResponse,
  FhirTask,
} from '../../types/fhir';
import type { ObservationMetricKey, ParsedObservationPoint } from '../../constants/fhirTerminology';
import {
  formatDateShort,
  formatDateTime,
  getCodeableConceptText,
  getPatientDisplayName,
} from '../../constants/fhirTerminology';
import { summarizeAssessment } from './DiabetesAssessmentTab';
import { fhirClient, FhirApiError } from '../../services/fhirClient';
import { CardHeader, StatusIndicator, SurfaceCard } from '../ui/DesignSystem';

interface FollowUpTabProps {
  patient: FhirPatient;
  metrics: Record<ObservationMetricKey, ParsedObservationPoint[]>;
  assessments: FhirQuestionnaireResponse[];
  carePlans: FhirCarePlan[];
  goals: FhirGoal[];
  tasks: FhirTask[];
  encounters: FhirEncounter[];
  appointments: FhirAppointment[];
  communications: FhirCommunication[];
  onUpdated: () => void;
}

export const FollowUpTab: React.FC<FollowUpTabProps> = ({
  patient,
  metrics,
  assessments,
  carePlans,
  goals,
  tasks,
  encounters,
  appointments,
  communications,
  onUpdated,
}) => {
  const [aptDate, setAptDate] = useState('');
  const [aptTime, setAptTime] = useState('09:30');
  const [aptReason, setAptReason] = useState('Diabetes Self-Management Education Follow-Up');
  const [noteText, setNoteText] = useState('');
  const [visitSummary, setVisitSummary] = useState('');
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const compareMetric = (key: ObservationMetricKey, label: string) => {
    const list = metrics[key];
    if (list.length === 0) {
      return { label, baseline: 'Not recorded', latest: 'Not recorded', delta: '—' };
    }
    const latest = list[0];
    const baseline = list[list.length - 1];
    let delta = 'Single reading';
    if (list.length > 1 && latest.value !== undefined && baseline.value !== undefined) {
      const diff = Number((latest.value - baseline.value).toFixed(2));
      delta = diff === 0 ? 'No change' : `${diff > 0 ? '+' : ''}${diff} ${latest.unit}`;
    } else if (list.length > 1 && latest.systolic !== undefined && baseline.systolic !== undefined) {
      const sDiff = latest.systolic - baseline.systolic;
      const dDiff = (latest.diastolic ?? 0) - (baseline.diastolic ?? 0);
      delta = `${sDiff > 0 ? '+' : ''}${sDiff}/${dDiff > 0 ? '+' : ''}${dDiff} mmHg`;
    }
    return {
      label,
      baseline: `${baseline.displayValue} ${baseline.unit} (${formatDateShort(baseline.dateIso)})`,
      latest: `${latest.displayValue} ${latest.unit} (${formatDateShort(latest.dateIso)})`,
      delta,
    };
  };

  const comparisons = [
    compareMetric('hba1c', 'HbA1c'),
    compareMetric('fastingGlucose', 'Fasting Glucose'),
    compareMetric('weight', 'Body Weight'),
    compareMetric('bp', 'Blood Pressure'),
  ];

  const handleScheduleAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient.id || submitting) return;
    if (!aptDate || !aptTime) {
      setError('Select both date and time for the follow-up appointment.');
      return;
    }
    setSubmitting('appointment');
    setError(null);
    setSuccess(null);
    try {
      const startIso = new Date(`${aptDate}T${aptTime}:00`).toISOString();
      const endIso = new Date(new Date(`${aptDate}T${aptTime}:00`).getTime() + 45 * 60000).toISOString();
      await fhirClient.createAppointment({
        resourceType: 'Appointment',
        status: 'booked',
        description: aptReason.trim() || 'Diabetes Education Follow-Up',
        start: startIso,
        end: endIso,
        minutesDuration: 45,
        participant: [
          {
            actor: {
              reference: `Patient/${patient.id}`,
              display: getPatientDisplayName(patient),
            },
            required: 'required',
            status: 'accepted',
          },
        ],
      });
      setSuccess('Follow-up appointment booked on the FHIR server.');
      setAptDate('');
      onUpdated();
    } catch (err) {
      setError(err instanceof FhirApiError ? err.message : 'Unable to book Appointment.');
    } finally {
      setSubmitting(null);
    }
  };

  const handleSaveFollowUpNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient.id || submitting || !noteText.trim()) return;
    setSubmitting('communication');
    setError(null);
    setSuccess(null);
    try {
      await fhirClient.createCommunication({
        resourceType: 'Communication',
        status: 'completed',
        subject: {
          reference: `Patient/${patient.id}`,
          display: getPatientDisplayName(patient),
        },
        sent: new Date().toISOString(),
        topic: { text: 'Diabetes Educator Follow-Up Note' },
        payload: [{ contentString: noteText.trim() }],
      });
      setSuccess('Follow-up note recorded as FHIR Communication.');
      setNoteText('');
      onUpdated();
    } catch (err) {
      setError(err instanceof FhirApiError ? err.message : 'Unable to save Communication note.');
    } finally {
      setSubmitting(null);
    }
  };

  const handleLogEncounter = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!patient.id || submitting || !visitSummary.trim()) return;
    setSubmitting('encounter');
    setError(null);
    setSuccess(null);
    try {
      await fhirClient.createEncounter({
        resourceType: 'Encounter',
        status: 'finished',
        class: {
          system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
          code: 'AMB',
          display: 'ambulatory',
        },
        type: [{ text: 'Diabetes Self-Management Education Visit' }],
        subject: {
          reference: `Patient/${patient.id}`,
          display: getPatientDisplayName(patient),
        },
        period: {
          start: new Date().toISOString(),
          end: new Date().toISOString(),
        },
        reasonCode: [{ text: visitSummary.trim() }],
      });
      setSuccess('Clinical education encounter recorded on FHIR server.');
      setVisitSummary('');
      onUpdated();
    } catch (err) {
      setError(err instanceof FhirApiError ? err.message : 'Unable to create Encounter.');
    } finally {
      setSubmitting(null);
    }
  };

  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const achievedGoals = goals.filter(
    (g) => g.lifecycleStatus === 'completed' || g.achievementStatus?.coding?.[0]?.code === 'achieved'
  ).length;
  const sortedAssessments = [...assessments].sort(
    (a, b) => new Date(b.authored || 0).getTime() - new Date(a.authored || 0).getTime()
  );

  const inputClass =
    'w-full px-3 py-2 text-xs border border-[#D4DFD8] dark:border-[#2A4246] rounded-xl bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] placeholder:text-[#253A3A]/45 dark:placeholder:text-[#9AB2AE]/70 focus:outline-none focus:ring-2 focus:ring-[#48A999]/30 focus:border-[#164E52] dark:focus:border-[#48A999]';

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl border border-[#48A999]/40 bg-[#BDE5D5]/30 dark:bg-[#1D4E52]/50 text-xs text-[#164E52] dark:text-[#BDE5D5]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#164E52] dark:text-[#7AD4C3]" />
          <span>{success}</span>
        </div>
      )}

      <SurfaceCard noPadding>
        <CardHeader
          title="Clinical & Educational Progress Comparison"
          subtitle="Earliest recorded vs. most recent clinical observations alongside Goal & Task completion"
          action={
            <div className="text-xs text-[#253A3A]/75 dark:text-[#C4D6D0] tabular-nums">
              Goals achieved: <span className="font-semibold text-[#164E52] dark:text-[#7AD4C3]">{achievedGoals}/{goals.length}</span>
              {' · '}
              Tasks completed: <span className="font-semibold text-[#164E52] dark:text-[#7AD4C3]">{completedTasks}/{tasks.length}</span>
              {' · '}
              Active plans: <span className="font-semibold text-[#164E52] dark:text-[#7AD4C3]">{carePlans.filter((c) => c.status === 'active').length}</span>
            </div>
          }
        />

        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/80 dark:bg-[#142326] font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
                <th className="py-2.5 px-4 text-start">Indicator</th>
                <th className="py-2.5 px-4 text-start">Earliest Recorded</th>
                <th className="py-2.5 px-4 text-start">Most Recent</th>
                <th className="py-2.5 px-4 text-start">Change</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
              {comparisons.map((row) => (
                <tr key={row.label}>
                  <td className="py-2.5 px-4 font-medium text-[#253A3A] dark:text-[#E6F0EC]">{row.label}</td>
                  <td className="py-2.5 px-4 font-mono text-[#253A3A]/70 dark:text-[#9AB2AE] tabular-nums">{row.baseline}</td>
                  <td className="py-2.5 px-4 font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3] tabular-nums">{row.latest}</td>
                  <td className="py-2.5 px-4 font-mono text-[#253A3A]/80 dark:text-[#C4D6D0] tabular-nums">{row.delta}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {sortedAssessments.length > 0 && (
          <div className="px-5 py-3 bg-[#F4F7F2]/60 dark:bg-[#142326] border-t border-[#E2E9E4] dark:border-[#23383B] text-xs text-[#253A3A]/80 dark:text-[#C4D6D0] flex flex-wrap gap-4">
            {sortedAssessments.slice(0, 2).map((qr, idx) => {
              const sum = summarizeAssessment(qr);
              return (
                <span key={qr.id || idx} className="tabular-nums">
                  {idx === 0 ? 'Latest Assessment' : 'Prior Assessment'} ({formatDateShort(qr.authored)}):{' '}
                  <span className="font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                    {sum.totalScore}/{sum.maxScore}
                  </span>{' '}
                  ({sum.gaps.length} educational gap{sum.gaps.length === 1 ? '' : 's'})
                </span>
              );
            })}
          </div>
        )}
      </SurfaceCard>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SurfaceCard className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Calendar className="w-4 h-4 text-[#164E52] dark:text-[#7AD4C3]" />
            <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              Follow-Up Appointments ({appointments.length})
            </h4>
          </div>
          <form onSubmit={handleScheduleAppointment} className="space-y-3 pb-4 border-b border-[#E2E9E4] dark:border-[#23383B]">
            <div className="grid grid-cols-2 gap-2">
              <input
                type="date"
                value={aptDate}
                onChange={(e) => setAptDate(e.target.value)}
                className={`${inputClass} font-mono`}
                aria-label="Appointment date"
              />
              <input
                type="time"
                value={aptTime}
                onChange={(e) => setAptTime(e.target.value)}
                className={`${inputClass} font-mono`}
                aria-label="Appointment time"
              />
            </div>
            <input
              type="text"
              value={aptReason}
              onChange={(e) => setAptReason(e.target.value)}
              placeholder="Appointment purpose"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={submitting === 'appointment'}
              className="w-full px-3 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-60 cursor-pointer"
            >
              {submitting === 'appointment' ? 'Booking...' : 'Schedule Follow-Up'}
            </button>
          </form>

          <div className="mt-3 space-y-2.5 overflow-y-auto max-h-64">
            {appointments.length === 0 ? (
              <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No Appointment resources found.</p>
            ) : (
              appointments.map((apt) => (
                <div key={apt.id || apt.start} className="text-xs border-b border-[#E2E9E4] dark:border-[#23383B] pb-2.5 last:border-b-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                      {apt.description || 'Follow-Up Appointment'}
                    </span>
                    <StatusIndicator
                      tone={apt.status === 'booked' ? 'teal' : apt.status === 'fulfilled' ? 'success' : 'neutral'}
                      label={apt.status}
                    />
                  </div>
                  <div className="text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums mt-1">
                    {apt.start ? formatDateTime(apt.start) : 'Unscheduled'}
                  </div>
                </div>
              ))
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <MessageSquare className="w-4 h-4 text-[#48A999]" />
            <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              Follow-Up Notes ({communications.length})
            </h4>
          </div>
          <form onSubmit={handleSaveFollowUpNote} className="space-y-3 pb-4 border-b border-[#E2E9E4] dark:border-[#23383B]">
            <textarea
              rows={3}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Document teach-back progress, adherence barriers, or follow-up outreach..."
              className={inputClass}
            />
            <button
              type="submit"
              disabled={submitting === 'communication' || !noteText.trim()}
              className="w-full px-3 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-60 cursor-pointer"
            >
              {submitting === 'communication' ? 'Saving Note...' : 'Record Follow-Up Note'}
            </button>
          </form>

          <div className="mt-3 space-y-2.5 overflow-y-auto max-h-64">
            {communications.length === 0 ? (
              <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No Communication notes recorded.</p>
            ) : (
              communications.map((c) => (
                <div key={c.id || c.sent} className="text-xs border-b border-[#E2E9E4] dark:border-[#23383B] pb-2.5 last:border-b-0">
                  <div className="text-[#253A3A] dark:text-[#E6F0EC]">
                    {c.payload?.[0]?.contentString || c.note?.[0]?.text || getCodeableConceptText(c.topic)}
                  </div>
                  <div className="text-[#253A3A]/55 dark:text-[#9AB2AE] tabular-nums mt-1">
                    {formatDateTime(c.sent)}
                  </div>
                </div>
              ))
            )}
          </div>
        </SurfaceCard>

        <SurfaceCard className="flex flex-col">
          <div className="flex items-center gap-2 mb-3">
            <Stethoscope className="w-4 h-4 text-[#164E52] dark:text-[#7AD4C3]" />
            <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              Clinical Encounters ({encounters.length})
            </h4>
          </div>
          <form onSubmit={handleLogEncounter} className="space-y-3 pb-4 border-b border-[#E2E9E4] dark:border-[#23383B]">
            <textarea
              rows={3}
              value={visitSummary}
              onChange={(e) => setVisitSummary(e.target.value)}
              placeholder="Education session focus / encounter reason..."
              className={inputClass}
            />
            <button
              type="submit"
              disabled={submitting === 'encounter' || !visitSummary.trim()}
              className="w-full px-3 py-2 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/50 dark:bg-[#1D4E52]/70 hover:bg-[#BDE5D5]/80 dark:hover:bg-[#1D4E52] rounded-xl disabled:opacity-60 cursor-pointer"
            >
              {submitting === 'encounter' ? 'Logging Visit...' : 'Log Education Encounter'}
            </button>
          </form>

          <div className="mt-3 space-y-2.5 overflow-y-auto max-h-64">
            {encounters.length === 0 ? (
              <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No Encounter history found.</p>
            ) : (
              encounters.map((enc) => (
                <div key={enc.id || enc.period?.start} className="text-xs border-b border-[#E2E9E4] dark:border-[#23383B] pb-2.5 last:border-b-0">
                  <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                    {enc.type?.[0] ? getCodeableConceptText(enc.type[0]) : 'Clinical Encounter'}
                  </div>
                  {enc.reasonCode?.[0] && (
                    <div className="text-[#253A3A]/75 dark:text-[#C4D6D0] mt-0.5">{getCodeableConceptText(enc.reasonCode[0])}</div>
                  )}
                  <div className="text-[#253A3A]/55 dark:text-[#9AB2AE] tabular-nums mt-0.5">
                    {formatDateTime(enc.period?.start)} · <span className="capitalize">{enc.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
};
