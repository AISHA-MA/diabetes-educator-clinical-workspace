import React, { useCallback, useEffect, useState } from 'react';
import { UploadCloud, CheckCircle2, AlertCircle, RefreshCw, FlaskConical } from 'lucide-react';
import type { FhirProxyStatus, FhirQuestionnaire } from '../types/fhir';
import {
  ASSESSMENT_DOMAINS,
  buildStandardDiabetesQuestionnaire,
  STANDARD_DIABETES_QUESTIONNAIRE_URL,
} from '../constants/educationData';
import { METRIC_DEFINITIONS } from '../constants/fhirTerminology';
import { fhirClient, FhirApiError } from '../services/fhirClient';
import { formatDateShort } from '../constants/fhirTerminology';
import { FhirConfigBanner } from './FhirConfigBanner';
import { CardHeader, SectionHeader, StatusIndicator, SurfaceCard } from './ui/DesignSystem';

interface AssessmentTemplatesViewProps {
  proxyStatus: FhirProxyStatus | null;
}

export const AssessmentTemplatesView: React.FC<AssessmentTemplatesViewProps> = ({
  proxyStatus,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'questionnaires' | 'terminology'>('questionnaires');
  const [questionnaires, setQuestionnaires] = useState<FhirQuestionnaire[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const loadTemplates = useCallback(async () => {
    if (proxyStatus && !proxyStatus.configured) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const list = await fhirClient.listQuestionnaires();
      setQuestionnaires(list);
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Unable to fetch Questionnaire templates from FHIR server.'
      );
    } finally {
      setLoading(false);
    }
  }, [proxyStatus]);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  const hasStandard = questionnaires.some(
    (q) =>
      q.url === STANDARD_DIABETES_QUESTIONNAIRE_URL ||
      q.name === 'DiabetesSelfManagementAssessment'
  );

  const handlePublishStandard = async () => {
    if (publishing) return;
    setPublishing(true);
    setError(null);
    setSuccess(null);
    try {
      const created = await fhirClient.createQuestionnaire(buildStandardDiabetesQuestionnaire());
      setSuccess(
        `Reusable 10-Domain Diabetes Assessment Questionnaire saved on FHIR server (Questionnaire/${created.id || 'created'}).`
      );
      await loadTemplates();
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Failed to publish Questionnaire resource.'
      );
    } finally {
      setPublishing(false);
    }
  };

  return (
    <div className="space-y-6">
      <SectionHeader
        title="Educator Laboratory & FHIR Assessment Templates"
        description="Manage reusable FHIR R4 Questionnaire instruments and inspect standardized LOINC clinical laboratory & vital sign bindings."
        actions={
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadTemplates()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            {!hasStandard && (
              <button
                type="button"
                onClick={handlePublishStandard}
                disabled={publishing}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-60 cursor-pointer whitespace-nowrap"
              >
                <UploadCloud className="w-3.5 h-3.5" />
                {publishing ? 'Publishing...' : 'Publish 10-Domain Questionnaire'}
              </button>
            )}
          </div>
        }
      />

      <FhirConfigBanner
        status={proxyStatus}
        error={error}
        onRetry={() => void loadTemplates()}
        retrying={loading}
      />

      {(!proxyStatus || proxyStatus.configured) && (
        <>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveSubTab('questionnaires')}
              className={`px-3.5 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
                activeSubTab === 'questionnaires'
                  ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                  : 'bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336]'
              }`}
            >
              Assessment Questionnaires ({questionnaires.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveSubTab('terminology')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl transition-colors cursor-pointer ${
                activeSubTab === 'terminology'
                  ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                  : 'bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336]'
              }`}
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Clinical LOINC Reference Panel ({Object.keys(METRIC_DEFINITIONS).length})
            </button>
          </div>

          {success && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl border border-[#48A999]/40 bg-[#BDE5D5]/30 dark:bg-[#1D4E52]/50 text-xs text-[#164E52] dark:text-[#BDE5D5]">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#164E52] dark:text-[#7AD4C3]" />
              <span>{success}</span>
            </div>
          )}

          {error && (
            <div className="flex items-start gap-2.5 p-4 rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {activeSubTab === 'questionnaires' ? (
            <>
              <SurfaceCard noPadding>
                <CardHeader title={`FHIR Server Questionnaires (${questionnaires.length})`} />
                {loading ? (
                  <div className="p-6 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">Loading Questionnaires...</div>
                ) : questionnaires.length === 0 ? (
                  <div className="p-6 text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                    No Questionnaire resources found on the FHIR server yet. Click &ldquo;Publish 10-Domain Questionnaire&rdquo; above to create the reusable assessment template.
                  </div>
                ) : (
                  <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
                    {questionnaires.map((q) => (
                      <div key={q.id || q.url} className="px-5 py-3.5 flex items-center justify-between gap-4">
                        <div>
                          <div className="text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                            {q.title || q.name || 'Untitled Questionnaire'}
                          </div>
                          <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] font-mono mt-0.5">
                            Questionnaire/{q.id || '—'} · Status: {q.status}
                            {q.version ? ` · v${q.version}` : ''}
                          </div>
                        </div>
                        <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums">
                          {q.date ? formatDateShort(q.date) : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </SurfaceCard>

              <SurfaceCard noPadding>
                <CardHeader
                  title="Standard 10-Domain Diabetes Self-Management Assessment Specification"
                  subtitle={`Canonical URL: ${STANDARD_DIABETES_QUESTIONNAIRE_URL}`}
                />
                <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
                  {ASSESSMENT_DOMAINS.map((d) => (
                    <div key={d.linkId} className="px-5 py-3.5 grid grid-cols-1 md:grid-cols-12 gap-3 text-xs">
                      <div className="md:col-span-4 font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                        {d.domainNumber}. {d.title}
                      </div>
                      <div className="md:col-span-5 text-[#253A3A]/75 dark:text-[#C4D6D0]">{d.assessmentPrompt}</div>
                      <div className="md:col-span-3 text-[#253A3A]/60 dark:text-[#9AB2AE] md:text-end">
                        Library: {d.libraryCategory}
                      </div>
                    </div>
                  ))}
                </div>
              </SurfaceCard>
            </>
          ) : (
            <SurfaceCard noPadding>
              <CardHeader
                title="Clinical Laboratory & Vital Sign LOINC Code Bindings"
                subtitle="Standardized FHIR R4 Observation code mappings used to extract patient glycemic, lipid, renal, CGM, and vital sign trends."
              />
              <div className="overflow-x-auto">
                <table className="w-full text-start border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/80 dark:bg-[#142326] font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
                      <th className="py-2.5 px-4 text-start">Clinical Indicator</th>
                      <th className="py-2.5 px-4 text-start">Category</th>
                      <th className="py-2.5 px-4 text-start">LOINC Codes</th>
                      <th className="py-2.5 px-4 text-start">Default Unit</th>
                      <th className="py-2.5 px-4 text-start">Reference Target / Stale Threshold</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
                    {Object.values(METRIC_DEFINITIONS).map((def) => (
                      <tr key={def.key} className="hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70">
                        <td className="py-3 px-4 font-medium text-[#253A3A] dark:text-[#E6F0EC]">{def.label}</td>
                        <td className="py-3 px-4 capitalize">
                          <StatusIndicator tone="teal" label={def.category} />
                        </td>
                        <td className="py-3 px-4 font-mono text-[#164E52] dark:text-[#7AD4C3]">
                          {def.loincCodes.join(', ')}
                        </td>
                        <td className="py-3 px-4 font-mono text-[#253A3A]/75 dark:text-[#C4D6D0]">{def.defaultUnit}</td>
                        <td className="py-3 px-4 text-[#253A3A]/70 dark:text-[#9AB2AE]">
                          {def.referenceText || `${def.staleMonths ?? 6}-month freshness window`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </SurfaceCard>
          )}
        </>
      )}
    </div>
  );
};
