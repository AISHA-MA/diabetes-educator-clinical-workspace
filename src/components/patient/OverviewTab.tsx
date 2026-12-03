import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Calendar,
  ClipboardCheck,
  Cpu,
  Droplets,
  HeartPulse,
  Scale,
} from 'lucide-react';
import type {
  FhirAllergyIntolerance,
  FhirAppointment,
  FhirCarePlan,
  FhirCondition,
  FhirDevice,
  FhirGoal,
  FhirMedicationRequest,
  FhirMedicationStatement,
  FhirQuestionnaireResponse,
  FhirTask,
} from '../../types/fhir';
import type { ObservationMetricKey, ParsedObservationPoint } from '../../constants/fhirTerminology';
import {
  calculateBmiFromVitals,
  classifyDiabetesTypeFromConditions,
  formatDateShort,
  formatDateTime,
  getCodeableConceptText,
  getConditionClinicalStatus,
  getMedicationName,
  isDiabetesMedication,
  isMeasurementOutdated,
} from '../../constants/fhirTerminology';
import { CardHeader, KpiStatCard, StatusIndicator, SurfaceCard } from '../ui/DesignSystem';

export type WorkspaceTabId =
  | 'overview'
  | 'clinical-profile'
  | 'vitals'
  | 'conditions'
  | 'medications'
  | 'assessment'
  | 'education-plans'
  | 'follow-up';

interface OverviewTabProps {
  metrics: Record<ObservationMetricKey, ParsedObservationPoint[]>;
  conditions: FhirCondition[];
  medRequests: FhirMedicationRequest[];
  medStatements: FhirMedicationStatement[];
  medicationNames: Record<string, string>;
  allergies: FhirAllergyIntolerance[];
  devices: FhirDevice[];
  assessments: FhirQuestionnaireResponse[];
  carePlans: FhirCarePlan[];
  goals: FhirGoal[];
  tasks: FhirTask[];
  appointments: FhirAppointment[];
  onSwitchTab: (tab: WorkspaceTabId) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  metrics,
  conditions,
  medRequests,
  medStatements,
  medicationNames,
  allergies,
  devices,
  assessments,
  carePlans,
  goals,
  tasks,
  appointments,
  onSwitchTab,
}) => {
  const diabetesType = classifyDiabetesTypeFromConditions(conditions);
  const latestHba1c = metrics.hba1c[0];
  const latestFasting = metrics.fastingGlucose[0];
  const latestBp = metrics.bp[0];
  const latestWeight = metrics.weight[0];
  const latestHeight = metrics.height[0];
  const directBmi = metrics.bmi[0];
  const calcBmi = !directBmi ? calculateBmiFromVitals(latestHeight, latestWeight) : null;

  const activeConditions = conditions.filter((c) => getConditionClinicalStatus(c) === 'active');
  const diabetesMeds = [
    ...medRequests.map((m) => ({
      name: getMedicationName(m, medicationNames),
      source: 'Prescribed',
      status: m.status,
    })),
    ...medStatements.map((m) => ({
      name: getMedicationName(m, medicationNames),
      source: 'Patient-reported',
      status: m.status,
    })),
  ].filter((m) => isDiabetesMedication(m.name));

  const activePlans = carePlans.filter((cp) => cp.status === 'active' || cp.status === 'draft');
  const pendingTasks = tasks.filter((t) => t.status !== 'completed' && t.status !== 'cancelled');
  const upcomingAppointments = appointments
    .filter((a) => a.status !== 'cancelled' && a.status !== 'fulfilled' && a.status !== 'entered-in-error')
    .sort((a, b) => new Date(a.start || 0).getTime() - new Date(b.start || 0).getTime());

  const latestAssessment = assessments[0];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiStatCard
          label="Latest HbA1c"
          value={latestHba1c ? `${latestHba1c.displayValue} ${latestHba1c.unit}` : 'Not recorded'}
          sublabel={
            latestHba1c
              ? `${formatDateShort(latestHba1c.dateIso)}${isMeasurementOutdated(latestHba1c.dateIso, 6) ? ' · Outdated' : ''}`
              : 'No lab observation found'
          }
          icon={<Activity className="w-4 h-4" />}
          accentTone={latestHba1c && isMeasurementOutdated(latestHba1c.dateIso, 6) ? 'amber' : 'teal'}
        />

        <KpiStatCard
          label="Fasting Blood Glucose"
          value={latestFasting ? `${latestFasting.displayValue} ${latestFasting.unit}` : 'Not recorded'}
          sublabel={latestFasting ? formatDateShort(latestFasting.dateIso) : 'No fasting glucose found'}
          icon={<Droplets className="w-4 h-4" />}
          accentTone="mint"
        />

        <KpiStatCard
          label="Latest Blood Pressure"
          value={latestBp ? `${latestBp.displayValue} ${latestBp.unit}` : 'Not recorded'}
          sublabel={latestBp ? formatDateShort(latestBp.dateIso) : 'No BP measurement found'}
          icon={<HeartPulse className="w-4 h-4" />}
        />

        <KpiStatCard
          label={
            directBmi ? 'Body Mass Index (Measured)' : calcBmi ? 'Body Mass Index (Calculated)' : 'Body Mass Index'
          }
          value={
            directBmi
              ? `${directBmi.displayValue} ${directBmi.unit}`
              : calcBmi
                ? `${calcBmi.value} kg/m²`
                : 'Not recorded'
          }
          sublabel={
            directBmi
              ? formatDateShort(directBmi.dateIso)
              : calcBmi
                ? `From ${calcBmi.weightLabel} & ${calcBmi.heightLabel}`
                : 'Requires height & weight'
          }
          icon={<Scale className="w-4 h-4" />}
          accentTone="mint"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <SurfaceCard noPadding className="lg:col-span-2">
          <CardHeader
            title="Clinical Diabetes Summary"
            subtitle={`Primary classification: ${diabetesType || 'No diabetes diagnosis recorded in FHIR Conditions'}`}
            action={
              <button
                type="button"
                onClick={() => onSwitchTab('clinical-profile')}
                className="inline-flex items-center gap-1 text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:text-[#48A999] cursor-pointer whitespace-nowrap"
              >
                Open Clinical Profile
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            }
          />

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                  Active Conditions ({activeConditions.length})
                </h4>
                <button
                  type="button"
                  onClick={() => onSwitchTab('conditions')}
                  className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              {activeConditions.length === 0 ? (
                <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No active conditions recorded.</p>
              ) : (
                <ul className="space-y-2">
                  {activeConditions.slice(0, 5).map((c) => (
                    <li key={c.id || getCodeableConceptText(c.code)} className="text-xs text-[#253A3A] dark:text-[#E6F0EC]">
                      <span className="font-medium">{getCodeableConceptText(c.code)}</span>
                      {c.onsetDateTime && (
                        <span className="text-[#253A3A]/55 dark:text-[#9AB2AE]"> · Onset {formatDateShort(c.onsetDateTime)}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h4 className="text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                  Diabetes Medications ({diabetesMeds.length})
                </h4>
                <button
                  type="button"
                  onClick={() => onSwitchTab('medications')}
                  className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              {diabetesMeds.length === 0 ? (
                <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                  No diabetes medications found in MedicationRequest or MedicationStatement.
                </p>
              ) : (
                <ul className="space-y-2">
                  {diabetesMeds.slice(0, 5).map((m, idx) => (
                    <li key={`${m.name}-${idx}`} className="text-xs text-[#253A3A] dark:text-[#E6F0EC]">
                      <span className="font-medium">{m.name}</span>
                      <span className="text-[#253A3A]/60 dark:text-[#9AB2AE]">
                        {' '}· {m.source} · {m.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="px-5 py-4 grid grid-cols-1 sm:grid-cols-2 gap-6 bg-[#F4F7F2]/70 dark:bg-[#142326] border-t border-[#E2E9E4] dark:border-[#23383B]">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC] mb-2">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-700 dark:text-amber-400" />
                Allergies &amp; Intolerances ({allergies.length})
              </div>
              {allergies.length === 0 ? (
                <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No AllergyIntolerance records on file.</p>
              ) : (
                <ul className="space-y-1">
                  {allergies.slice(0, 4).map((a) => (
                    <li key={a.id || getCodeableConceptText(a.code)} className="text-xs text-[#253A3A] dark:text-[#E6F0EC]">
                      {getCodeableConceptText(a.code)}
                      {a.criticality ? (
                        <span className="text-[#253A3A]/60 dark:text-[#9AB2AE]"> · Criticality: {a.criticality}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC] mb-2">
                <Cpu className="w-3.5 h-3.5 text-[#164E52] dark:text-[#7AD4C3]" />
                Recorded Diabetes Devices ({devices.length})
              </div>
              {devices.length === 0 ? (
                <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No CGM, pump, or meter devices linked.</p>
              ) : (
                <ul className="space-y-1">
                  {devices.slice(0, 4).map((d) => (
                    <li key={d.id || d.modelNumber} className="text-xs text-[#253A3A] dark:text-[#E6F0EC]">
                      {d.deviceName?.[0]?.name || getCodeableConceptText(d.type, 'Medical Device')}
                      {d.manufacturer ? (
                        <span className="text-[#253A3A]/60 dark:text-[#9AB2AE]"> · {d.manufacturer}</span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </SurfaceCard>

        <SurfaceCard noPadding>
          <CardHeader
            title="Educator Care & Follow-Up"
            subtitle="Assessments, education plans, and visits"
          />

          <div className="p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <ClipboardCheck className="w-4 h-4 text-[#164E52] dark:text-[#7AD4C3] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                    Education Assessments ({assessments.length})
                  </div>
                  <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5 tabular-nums">
                    {latestAssessment
                      ? `Latest: ${formatDateShort(latestAssessment.authored)}`
                      : 'Not yet assessed'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab('assessment')}
                className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:underline cursor-pointer shrink-0"
              >
                {latestAssessment ? 'Review' : 'Start'}
              </button>
            </div>

            <div className="flex items-start justify-between gap-3 pt-3 border-t border-[#E2E9E4] dark:border-[#23383B]">
              <div className="flex items-start gap-2.5">
                <BookOpen className="w-4 h-4 text-[#48A999] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                    Education Plans ({activePlans.length} active)
                  </div>
                  <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5 tabular-nums">
                    {goals.length} goals · {pendingTasks.length} pending tasks
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab('education-plans')}
                className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:underline cursor-pointer shrink-0"
              >
                Manage
              </button>
            </div>

            <div className="flex items-start justify-between gap-3 pt-3 border-t border-[#E2E9E4] dark:border-[#23383B]">
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-[#164E52] dark:text-[#7AD4C3] mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                    Next Follow-Up Appointment
                  </div>
                  <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5 tabular-nums">
                    {upcomingAppointments[0]?.start
                      ? formatDateTime(upcomingAppointments[0].start)
                      : 'None scheduled'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSwitchTab('follow-up')}
                className="text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:underline cursor-pointer shrink-0"
              >
                Schedule
              </button>
            </div>

            <div className="pt-3 border-t border-[#E2E9E4] dark:border-[#23383B] flex items-center justify-between">
              <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">Plan Readiness</span>
              <StatusIndicator
                tone={activePlans.length > 0 ? 'success' : 'neutral'}
                label={activePlans.length > 0 ? 'Active Plan' : 'Needs Plan'}
              />
            </div>
          </div>
        </SurfaceCard>
      </div>
    </div>
  );
};
