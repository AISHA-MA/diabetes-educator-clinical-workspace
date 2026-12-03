import React from 'react';
import { X, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { FhirCapabilityStatement, FhirProxyStatus } from '../types/fhir';

interface CapabilityModalProps {
  open: boolean;
  onClose: () => void;
  status: FhirProxyStatus | null;
  capability: FhirCapabilityStatement | null;
}

const RELEVANT_RESOURCES = [
  'Patient',
  'Condition',
  'Observation',
  'MedicationRequest',
  'MedicationStatement',
  'AllergyIntolerance',
  'Questionnaire',
  'QuestionnaireResponse',
  'CarePlan',
  'Goal',
  'Task',
  'Encounter',
  'Appointment',
  'Communication',
  'Device',
  'Practitioner',
];

export const CapabilityModal: React.FC<CapabilityModalProps> = ({
  open,
  onClose,
  status,
  capability,
}) => {
  if (!open) return null;

  const restResources = capability?.rest?.[0]?.resource || [];
  const supportedMap = new Map(restResources.map((r) => [r.type, r]));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#164E52]/30 dark:bg-black/60 backdrop-blur-[2px] p-4">
      <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-2xl shadow-xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E9E4] dark:border-[#23383B]">
          <div>
            <h3 className="text-base font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              FHIR R4 Server Connection & Capabilities
            </h3>
            <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5">
              Retrieved from <span className="font-mono">/metadata</span> via backend proxy
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#253A3A]/60 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-[#E6F0EC] rounded-lg hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-4 bg-[#F4F7F2] dark:bg-[#17272A]">
            <div>
              <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">FHIR Server Endpoint</div>
              <div className="text-xs font-mono font-medium text-[#253A3A] dark:text-[#E6F0EC] mt-1 break-all">
                {status?.serverHost || 'Not configured'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">Bearer Token Secret</div>
              <div className="text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] mt-1">
                {status?.hasToken ? 'Configured (server-side only)' : 'Not set'}
              </div>
            </div>
            <div>
              <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">FHIR Version / Software</div>
              <div className="text-xs font-mono text-[#253A3A] dark:text-[#E6F0EC] mt-1">
                {capability?.fhirVersion || 'Unknown'}
                {capability?.software?.name ? ` · ${capability.software.name}` : ''}
              </div>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC] mb-3">
              Workspace Resource Support
            </h4>
            {restResources.length === 0 ? (
              <p className="text-sm text-[#253A3A]/60 dark:text-[#9AB2AE]">
                CapabilityStatement could not be retrieved or did not advertise resource types.
              </p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {RELEVANT_RESOURCES.map((type) => {
                  const resInfo = supportedMap.get(type);
                  const supported = Boolean(resInfo);
                  return (
                    <div
                      key={type}
                      className="flex items-center justify-between border border-[#E2E9E4] dark:border-[#23383B] rounded-xl px-3 py-2 text-xs bg-white dark:bg-[#142326]"
                    >
                      <span className="font-mono text-[#253A3A] dark:text-[#E6F0EC]">{type}</span>
                      {supported ? (
                        <span className="inline-flex items-center gap-1 text-[#164E52] dark:text-[#7AD4C3] font-medium">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#48A999]" />
                          Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-300">
                          <AlertTriangle className="w-3.5 h-3.5" />
                          Unlisted
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
