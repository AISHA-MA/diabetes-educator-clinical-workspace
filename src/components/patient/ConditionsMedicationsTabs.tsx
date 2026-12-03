import React from 'react';
import type {
  FhirAllergyIntolerance,
  FhirCondition,
  FhirMedicationRequest,
  FhirMedicationStatement,
} from '../../types/fhir';
import {
  formatDateShort,
  formatDosageInstruction,
  getCodeableConceptText,
  getConditionClinicalStatus,
  getMedicationName,
  isDiabetesMedication,
  isDiabetesRelevantCondition,
} from '../../constants/fhirTerminology';
import { CardHeader, StatusIndicator, SurfaceCard } from '../ui/DesignSystem';

interface ConditionsTabProps {
  conditions: FhirCondition[];
  allergies: FhirAllergyIntolerance[];
}

export const ConditionsTab: React.FC<ConditionsTabProps> = ({ conditions, allergies }) => {
  const sorted = [...conditions].sort((a, b) => {
    const aActive = getConditionClinicalStatus(a) === 'active' ? 0 : 1;
    const bActive = getConditionClinicalStatus(b) === 'active' ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;
    const aDiab = isDiabetesRelevantCondition(a) ? 0 : 1;
    const bDiab = isDiabetesRelevantCondition(b) ? 0 : 1;
    return aDiab - bDiab;
  });

  const diabetesRelevant = sorted.filter(isDiabetesRelevantCondition);
  const otherConditions = sorted.filter((c) => !isDiabetesRelevantCondition(c));

  const renderConditionTable = (items: FhirCondition[], emptyText: string) => {
    if (items.length === 0) {
      return <div className="p-6 text-sm text-[#253A3A]/60 dark:text-[#9AB2AE]">{emptyText}</div>;
    }
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-start border-collapse">
          <thead>
            <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/80 dark:bg-[#142326] text-xs font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
              <th className="py-2.5 px-4 text-start">Condition / Diagnosis</th>
              <th className="py-2.5 px-4 text-start">Clinical Status</th>
              <th className="py-2.5 px-4 text-start">Verification</th>
              <th className="py-2.5 px-4 text-start">Onset Date</th>
              <th className="py-2.5 px-4 text-start">Code &amp; Notes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-sm">
            {items.map((cond) => {
              const status = getConditionClinicalStatus(cond);
              const verification = cond.verificationStatus
                ? getCodeableConceptText(cond.verificationStatus)
                : 'Not specified';
              const primaryCoding = cond.code?.coding?.[0];
              const onset = cond.onsetDateTime
                ? formatDateShort(cond.onsetDateTime)
                : cond.onsetString ||
                  (cond.recordedDate ? `Recorded ${formatDateShort(cond.recordedDate)}` : 'Not recorded');
              const isActive = status === 'active';

              return (
                <tr key={cond.id || getCodeableConceptText(cond.code)} className="hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70">
                  <td className="py-3 px-4 font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                    {getCodeableConceptText(cond.code)}
                  </td>
                  <td className="py-3 px-4 text-xs capitalize">
                    <StatusIndicator tone={isActive ? 'success' : 'neutral'} label={status} />
                  </td>
                  <td className="py-3 px-4 text-xs text-[#253A3A]/70 dark:text-[#C4D6D0] capitalize">
                    {verification}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#253A3A]/80 dark:text-[#C4D6D0] tabular-nums">
                    {onset}
                  </td>
                  <td className="py-3 px-4 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                    {primaryCoding?.code ? (
                      <span className="font-mono text-[#164E52] dark:text-[#7AD4C3]">{primaryCoding.code}</span>
                    ) : null}
                    {cond.note?.[0]?.text ? ` · ${cond.note[0].text}` : ''}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <SurfaceCard noPadding>
        <CardHeader
          title={`Diabetes & Cardiometabolic Conditions (${diabetesRelevant.length})`}
          subtitle="Type 1/2/Gestational Diabetes, Hypertension, Dyslipidemia, Neuropathy, Nephropathy, and related comorbidities"
        />
        {renderConditionTable(
          diabetesRelevant,
          'No diabetes or cardiometabolic conditions recorded on the FHIR server.'
        )}
      </SurfaceCard>

      <SurfaceCard noPadding>
        <CardHeader title={`Other Medical Conditions (${otherConditions.length})`} />
        {renderConditionTable(otherConditions, 'No additional medical conditions recorded.')}
      </SurfaceCard>

      <SurfaceCard noPadding>
        <CardHeader title={`Allergies & Intolerances (${allergies.length})`} />
        {allergies.length === 0 ? (
          <div className="p-6 text-sm text-[#253A3A]/60 dark:text-[#9AB2AE]">
            No AllergyIntolerance records found for this patient.
          </div>
        ) : (
          <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
            {allergies.map((a) => (
              <div
                key={a.id || getCodeableConceptText(a.code)}
                className="px-5 py-3 flex items-center justify-between gap-4 text-sm"
              >
                <div>
                  <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">{getCodeableConceptText(a.code)}</span>
                  <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] ms-2">
                    {a.type || 'allergy'} · Criticality: {a.criticality || 'unspecified'}
                  </span>
                </div>
                <span className="text-xs text-[#253A3A]/55 dark:text-[#9AB2AE] tabular-nums">
                  {a.recordedDate ? formatDateShort(a.recordedDate) : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </SurfaceCard>
    </div>
  );
};

interface MedicationsTabProps {
  medRequests: FhirMedicationRequest[];
  medStatements: FhirMedicationStatement[];
  medicationNames: Record<string, string>;
}

export const MedicationsTab: React.FC<MedicationsTabProps> = ({
  medRequests,
  medStatements,
  medicationNames,
}) => {
  return (
    <div className="space-y-6">
      <SurfaceCard noPadding>
        <CardHeader
          title={`Prescribed Medications — MedicationRequest (${medRequests.length})`}
          subtitle="Clinician-ordered prescriptions retrieved from FHIR MedicationRequest resources (read-only educator view)"
        />
        {medRequests.length === 0 ? (
          <div className="p-6 text-sm text-[#253A3A]/60 dark:text-[#9AB2AE]">
            No prescribed MedicationRequest records found on the FHIR server.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/80 dark:bg-[#142326] text-xs font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
                  <th className="py-2.5 px-4 text-start">Medication</th>
                  <th className="py-2.5 px-4 text-start">Dosage</th>
                  <th className="py-2.5 px-4 text-start">Route</th>
                  <th className="py-2.5 px-4 text-start">Frequency</th>
                  <th className="py-2.5 px-4 text-start">Authored / Start</th>
                  <th className="py-2.5 px-4 text-start">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-sm">
                {medRequests.map((req) => {
                  const name = getMedicationName(req, medicationNames);
                  const { dosageText, route, frequency } = formatDosageInstruction(req.dosageInstruction);
                  const diabetesMed = isDiabetesMedication(name);
                  return (
                    <tr key={req.id || name} className="hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70">
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">{name}</div>
                        {diabetesMed && (
                          <div className="text-xs text-[#164E52] dark:text-[#7AD4C3] font-medium mt-0.5">
                            Diabetes therapy
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-[#253A3A] dark:text-[#E6F0EC]">{dosageText}</td>
                      <td className="py-3 px-4 text-xs text-[#253A3A]/70 dark:text-[#C4D6D0]">{route}</td>
                      <td className="py-3 px-4 text-xs text-[#253A3A]/70 dark:text-[#C4D6D0]">{frequency}</td>
                      <td className="py-3 px-4 text-xs text-[#253A3A]/70 dark:text-[#C4D6D0] tabular-nums">
                        {req.authoredOn ? formatDateShort(req.authoredOn) : 'Not recorded'}
                      </td>
                      <td className="py-3 px-4 text-xs capitalize">
                        <StatusIndicator
                          tone={req.status === 'active' ? 'success' : 'neutral'}
                          label={req.status}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>

      <SurfaceCard noPadding>
        <CardHeader
          title={`Patient-Reported Medications — MedicationStatement (${medStatements.length})`}
          subtitle="Medications reported as currently or previously taken by the patient"
        />
        {medStatements.length === 0 ? (
          <div className="p-6 text-sm text-[#253A3A]/60 dark:text-[#9AB2AE]">
            No patient-reported MedicationStatement records found on the FHIR server.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-start border-collapse">
              <thead>
                <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/80 dark:bg-[#142326] text-xs font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
                  <th className="py-2.5 px-4 text-start">Medication</th>
                  <th className="py-2.5 px-4 text-start">Dosage</th>
                  <th className="py-2.5 px-4 text-start">Route</th>
                  <th className="py-2.5 px-4 text-start">Frequency</th>
                  <th className="py-2.5 px-4 text-start">Effective / Asserted</th>
                  <th className="py-2.5 px-4 text-start">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-sm">
                {medStatements.map((stmt) => {
                  const name = getMedicationName(stmt, medicationNames);
                  const { dosageText, route, frequency } = formatDosageInstruction(stmt.dosage);
                  const diabetesMed = isDiabetesMedication(name);
                  const date = stmt.effectiveDateTime || stmt.effectivePeriod?.start || stmt.dateAsserted;
                  return (
                    <tr key={stmt.id || name} className="hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70">
                      <td className="py-3 px-4">
                        <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">{name}</div>
                        {diabetesMed && (
                          <div className="text-xs text-[#164E52] dark:text-[#7AD4C3] font-medium mt-0.5">
                            Diabetes therapy
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs font-mono text-[#253A3A] dark:text-[#E6F0EC]">{dosageText}</td>
                      <td className="py-3 px-4 text-xs text-[#253A3A]/70 dark:text-[#C4D6D0]">{route}</td>
                      <td className="py-3 px-4 text-xs text-[#253A3A]/70 dark:text-[#C4D6D0]">{frequency}</td>
                      <td className="py-3 px-4 text-xs text-[#253A3A]/70 dark:text-[#C4D6D0] tabular-nums">
                        {date ? formatDateShort(date) : 'Not recorded'}
                      </td>
                      <td className="py-3 px-4 text-xs capitalize">
                        <StatusIndicator
                          tone={stmt.status === 'active' ? 'success' : 'neutral'}
                          label={stmt.status}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </SurfaceCard>
    </div>
  );
};
