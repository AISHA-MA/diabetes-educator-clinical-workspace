import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Edit3, Mail, MapPin, Phone, RefreshCw } from 'lucide-react';
import type {
  FhirAllergyIntolerance,
  FhirAppointment,
  FhirCarePlan,
  FhirCommunication,
  FhirCondition,
  FhirDevice,
  FhirEncounter,
  FhirGoal,
  FhirMedicationRequest,
  FhirMedicationStatement,
  FhirObservation,
  FhirPatient,
  FhirQuestionnaireResponse,
  FhirTask,
} from '../types/fhir';
import { fhirClient, FhirApiError } from '../services/fhirClient';
import {
  calculateAge,
  classifyDiabetesTypeFromConditions,
  formatDateShort,
  getPatientDisplayName,
  parseObservationsByMetric,
} from '../constants/fhirTerminology';
import { useI18n } from '../i18n/I18nContext';
import { OverviewTab, type WorkspaceTabId } from './patient/OverviewTab';
import { ClinicalProfileTab } from './patient/ClinicalProfileTab';
import { VitalSignsTab } from './patient/VitalSignsTab';
import { ConditionsTab, MedicationsTab } from './patient/ConditionsMedicationsTabs';
import { DiabetesAssessmentTab } from './patient/DiabetesAssessmentTab';
import { EducationPlansTab } from './patient/EducationPlansTab';
import { FollowUpTab } from './patient/FollowUpTab';
import { StatusIndicator, SurfaceCard } from './ui/DesignSystem';

interface PatientWorkspaceViewProps {
  patient: FhirPatient;
  initialTab?: WorkspaceTabId;
  initialPlanSeed?: { topics: string[]; learningNeeds: string; materialIds?: string[] } | null;
  onConsumeInitialPlanSeed: () => void;
  onBack: () => void;
  onEditPatient: (patient: FhirPatient) => void;
}

export const PatientWorkspaceView: React.FC<PatientWorkspaceViewProps> = ({
  patient: initialPatient,
  initialTab = 'overview',
  initialPlanSeed,
  onConsumeInitialPlanSeed,
  onBack,
  onEditPatient,
}) => {
  const { t } = useI18n();
  const [patient, setPatient] = useState<FhirPatient>(initialPatient);
  const [activeTab, setActiveTab] = useState<WorkspaceTabId>(initialTab);
  const [planSeed, setPlanSeed] = useState<{
    topics: string[];
    learningNeeds: string;
    materialIds?: string[];
  } | null>(initialPlanSeed || null);

  const [observations, setObservations] = useState<FhirObservation[]>([]);
  const [conditions, setConditions] = useState<FhirCondition[]>([]);
  const [medRequests, setMedRequests] = useState<FhirMedicationRequest[]>([]);
  const [medStatements, setMedStatements] = useState<FhirMedicationStatement[]>([]);
  const [medicationNames, setMedicationNames] = useState<Record<string, string>>({});
  const [allergies, setAllergies] = useState<FhirAllergyIntolerance[]>([]);
  const [devices, setDevices] = useState<FhirDevice[]>([]);
  const [assessments, setAssessments] = useState<FhirQuestionnaireResponse[]>([]);
  const [carePlans, setCarePlans] = useState<FhirCarePlan[]>([]);
  const [goals, setGoals] = useState<FhirGoal[]>([]);
  const [tasks, setTasks] = useState<FhirTask[]>([]);
  const [encounters, setEncounters] = useState<FhirEncounter[]>([]);
  const [appointments, setAppointments] = useState<FhirAppointment[]>([]);
  const [communications, setCommunications] = useState<FhirCommunication[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setPatient(initialPatient);
  }, [initialPatient]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialPlanSeed) {
      setPlanSeed(initialPlanSeed);
      setActiveTab('education-plans');
      onConsumeInitialPlanSeed();
    }
  }, [initialPlanSeed, onConsumeInitialPlanSeed]);

  const loadClinicalRecord = useCallback(async () => {
    if (!patient.id) return;
    setLoading(true);
    setError(null);
    try {
      const pid = patient.id;
      const [
        freshPatient,
        obsList,
        condList,
        medData,
        allergyList,
        deviceList,
        qrList,
        planData,
        followUpData,
      ] = await Promise.all([
        fhirClient.getPatient(pid).catch(() => patient),
        fhirClient.getPatientObservations(pid),
        fhirClient.getPatientConditions(pid),
        fhirClient.getPatientMedications(pid),
        fhirClient.getPatientAllergies(pid),
        fhirClient.getPatientDevices(pid),
        fhirClient.getPatientQuestionnaireResponses(pid),
        fhirClient.getPatientEducationPlans(pid),
        fhirClient.getPatientFollowUpData(pid),
      ]);

      setPatient(freshPatient);
      setObservations(obsList);
      setConditions(condList);
      setMedRequests(medData.requests);
      setMedStatements(medData.statements);
      setMedicationNames(medData.medicationNames);
      setAllergies(allergyList);
      setDevices(deviceList);
      setAssessments(qrList);
      setCarePlans(planData.carePlans);
      setGoals(planData.goals);
      setTasks(planData.tasks);
      setEncounters(followUpData.encounters);
      setAppointments(followUpData.appointments);
      setCommunications(followUpData.communications);
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Failed to retrieve patient clinical records from FHIR server.'
      );
    } finally {
      setLoading(false);
    }
  }, [patient.id]);

  useEffect(() => {
    void loadClinicalRecord();
  }, [loadClinicalRecord]);

  const metrics = useMemo(() => parseObservationsByMetric(observations), [observations]);
  const fullName = getPatientDisplayName(patient);
  const age = calculateAge(patient.birthDate);
  const phone = patient.telecom?.find((t) => t.system === 'phone')?.value;
  const email = patient.telecom?.find((t) => t.system === 'email')?.value;
  const addr = patient.address?.[0];
  const addressText = addr
    ? [
        ...(addr.line || []),
        addr.city,
        addr.state,
        addr.postalCode,
        addr.country,
      ]
        .filter(Boolean)
        .join(', ')
    : null;
  const diabetesType = classifyDiabetesTypeFromConditions(conditions);

  const tabs: Array<{ id: WorkspaceTabId; label: string }> = [
    { id: 'overview', label: t('tabOverview') },
    { id: 'clinical-profile', label: t('tabClinicalProfile') },
    { id: 'vitals', label: t('tabVitals') },
    { id: 'conditions', label: t('tabConditions') },
    { id: 'medications', label: t('tabMedications') },
    { id: 'assessment', label: t('tabAssessment') },
    { id: 'education-plans', label: t('tabEducationPlans') },
    { id: 'follow-up', label: t('tabFollowUp') },
  ];

  return (
    <div className="space-y-5">
      {/* Persistent Patient Demographics Header */}
      <SurfaceCard>
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#BDE5D5]/60 dark:bg-[#1D4E52] text-[#164E52] dark:text-[#BDE5D5] font-bold text-base flex items-center justify-center shrink-0">
              {fullName.slice(0, 2).toUpperCase()}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#164E52] dark:text-[#7AD4C3] hover:text-[#48A999] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  {t('backToDirectory')}
                </button>
                <span className="text-[#253A3A]/30 dark:text-[#9AB2AE]/40" aria-hidden="true">/</span>
                <span className="text-xs font-mono text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums">
                  Patient/{patient.id || '—'}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold text-[#253A3A] dark:text-[#E6F0EC] tracking-tight">
                  {fullName}
                </h2>
                {diabetesType && <StatusIndicator tone="teal" label={diabetesType} />}
              </div>

              <div className="text-xs text-[#253A3A]/70 dark:text-[#C4D6D0] capitalize tabular-nums">
                {patient.gender || 'unknown'} · DOB {formatDateShort(patient.birthDate)}
                {age !== null ? ` (${age} yrs)` : ''}
              </div>

              {(phone || email || addressText) && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-[#253A3A]/70 dark:text-[#9AB2AE] pt-1">
                  {phone && (
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#48A999]" />
                      {phone}
                    </span>
                  )}
                  {email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-[#48A999]" />
                      {email}
                    </span>
                  )}
                  {addressText && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#48A999]" />
                      {addressText}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => void loadClinicalRecord()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              {t('refreshRecord')}
            </button>
            <button
              type="button"
              onClick={() => onEditPatient(patient)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/70 hover:bg-[#BDE5D5]/75 dark:hover:bg-[#1D4E52] rounded-xl cursor-pointer whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              {t('editDemographics')}
            </button>
          </div>
        </div>

        {/* 8 Workspace Navigation Tabs */}
        <div className="mt-5 pt-3 border-t border-[#E2E9E4] dark:border-[#23383B] flex items-center gap-1 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                    : 'text-[#253A3A]/75 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#17272A]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </SurfaceCard>

      {error && (
        <div className="dh-card border-red-300 dark:border-red-800/70 p-4 text-xs text-red-700 dark:text-red-300">{error}</div>
      )}

      {loading && observations.length === 0 && conditions.length === 0 ? (
        <SurfaceCard className="p-8 space-y-4 animate-pulse">
          <div className="h-5 w-48 bg-[#E2E9E4] dark:bg-[#23383B] rounded" />
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="h-24 bg-[#F4F7F2] dark:bg-[#17272A] rounded-xl" />
            <div className="h-24 bg-[#F4F7F2] dark:bg-[#17272A] rounded-xl" />
            <div className="h-24 bg-[#F4F7F2] dark:bg-[#17272A] rounded-xl" />
            <div className="h-24 bg-[#F4F7F2] dark:bg-[#17272A] rounded-xl" />
          </div>
        </SurfaceCard>
      ) : (
        <>
          {activeTab === 'overview' && (
            <OverviewTab
              metrics={metrics}
              conditions={conditions}
              medRequests={medRequests}
              medStatements={medStatements}
              medicationNames={medicationNames}
              allergies={allergies}
              devices={devices}
              assessments={assessments}
              carePlans={carePlans}
              goals={goals}
              tasks={tasks}
              appointments={appointments}
              onSwitchTab={setActiveTab}
            />
          )}

          {activeTab === 'clinical-profile' && <ClinicalProfileTab metrics={metrics} />}

          {activeTab === 'vitals' && <VitalSignsTab metrics={metrics} />}

          {activeTab === 'conditions' && (
            <ConditionsTab conditions={conditions} allergies={allergies} />
          )}

          {activeTab === 'medications' && (
            <MedicationsTab
              medRequests={medRequests}
              medStatements={medStatements}
              medicationNames={medicationNames}
            />
          )}

          {activeTab === 'assessment' && (
            <DiabetesAssessmentTab
              patient={patient}
              assessments={assessments}
              onAssessmentSaved={() => void loadClinicalRecord()}
              onCreatePlanFromGaps={(topics, learningNeeds) => {
                setPlanSeed({ topics, learningNeeds });
                setActiveTab('education-plans');
              }}
            />
          )}

          {activeTab === 'education-plans' && (
            <EducationPlansTab
              patient={patient}
              carePlans={carePlans}
              goals={goals}
              tasks={tasks}
              prefillSeed={planSeed}
              onClearPrefillSeed={() => setPlanSeed(null)}
              onUpdated={() => void loadClinicalRecord()}
            />
          )}

          {activeTab === 'follow-up' && (
            <FollowUpTab
              patient={patient}
              metrics={metrics}
              assessments={assessments}
              carePlans={carePlans}
              goals={goals}
              tasks={tasks}
              encounters={encounters}
              appointments={appointments}
              communications={communications}
              onUpdated={() => void loadClinicalRecord()}
            />
          )}
        </>
      )}
    </div>
  );
};
