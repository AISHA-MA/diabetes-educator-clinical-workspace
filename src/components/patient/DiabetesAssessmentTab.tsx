import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Plus,
  BookOpen,
  UploadCloud,
  ArrowRight,
} from 'lucide-react';
import type {
  FhirPatient,
  FhirQuestionnaire,
  FhirQuestionnaireResponse,
  FhirQuestionnaireResponseItem,
} from '../../types/fhir';
import {
  ASSESSMENT_DOMAINS,
  buildStandardDiabetesQuestionnaire,
  PROFICIENCY_OPTIONS,
  STANDARD_DIABETES_QUESTIONNAIRE_URL,
} from '../../constants/educationData';
import { fhirClient, FhirApiError } from '../../services/fhirClient';
import { formatDateTime, getPatientDisplayName } from '../../constants/fhirTerminology';
import { CardHeader, StatusIndicator, SurfaceCard } from '../ui/DesignSystem';

interface DiabetesAssessmentTabProps {
  patient: FhirPatient;
  assessments: FhirQuestionnaireResponse[];
  onAssessmentSaved: () => void;
  onCreatePlanFromGaps: (gapTopics: string[], gapSummary: string) => void;
}

interface DomainDraft {
  code: string;
  notes: string;
}

export function extractDomainScoreFromResponse(
  response: FhirQuestionnaireResponse,
  domainLinkId: string
): { code: string; display: string; score: number | null; needsEducation: boolean; notes: string } {
  const topItem = (response.item || []).find((i) => i.linkId === domainLinkId);
  const subItems = topItem?.item || [];

  const profItem =
    subItems.find((i) => i.linkId === `${domainLinkId}-proficiency`) ||
    (response.item || []).find((i) => i.linkId === `${domainLinkId}-proficiency`);
  const notesItem =
    subItems.find((i) => i.linkId === `${domainLinkId}-notes`) ||
    (response.item || []).find((i) => i.linkId === `${domainLinkId}-notes`);

  const ans = profItem?.answer?.[0];
  const code = ans?.valueCoding?.code || (ans?.valueInteger !== undefined ? String(ans.valueInteger) : '0');
  const matched = PROFICIENCY_OPTIONS.find((p) => p.code === code) || PROFICIENCY_OPTIONS[0];
  const notes = notesItem?.answer?.[0]?.valueString || '';

  return {
    code: matched.code,
    display: ans?.valueCoding?.display || matched.display,
    score: matched.score,
    needsEducation: matched.needsEducation,
    notes,
  };
}

export function summarizeAssessment(response: FhirQuestionnaireResponse) {
  let assessedCount = 0;
  let totalScore = 0;
  const gaps: Array<{ title: string; recommendedTopic: string; score: number }> = [];

  for (const domain of ASSESSMENT_DOMAINS) {
    const parsed = extractDomainScoreFromResponse(response, domain.linkId);
    if (parsed.score !== null) {
      assessedCount += 1;
      totalScore += parsed.score;
      if (parsed.needsEducation) {
        gaps.push({
          title: domain.title,
          recommendedTopic: domain.recommendedTopic,
          score: parsed.score,
        });
      }
    }
  }

  const maxScore = assessedCount * 3;
  return { assessedCount, totalScore, maxScore, gaps };
}

export const DiabetesAssessmentTab: React.FC<DiabetesAssessmentTabProps> = ({
  patient,
  assessments,
  onAssessmentSaved,
  onCreatePlanFromGaps,
}) => {
  const [questionnaire, setQuestionnaire] = useState<FhirQuestionnaire | null>(null);
  const [loadingQ, setLoadingQ] = useState(true);
  const [publishingQ, setPublishingQ] = useState(false);

  const [showNewForm, setShowNewForm] = useState(false);
  const [drafts, setDrafts] = useState<Record<string, DomainDraft>>(() => {
    const init: Record<string, DomainDraft> = {};
    for (const d of ASSESSMENT_DOMAINS) {
      init[d.linkId] = { code: '0', notes: '' };
    }
    return init;
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      setLoadingQ(true);
      try {
        const found = await fhirClient.findStandardDiabetesQuestionnaire();
        if (mounted) setQuestionnaire(found);
      } catch {
        // Handled cleanly
      } finally {
        if (mounted) setLoadingQ(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handlePublishQuestionnaire = async () => {
    if (publishingQ) return;
    setPublishingQ(true);
    setError(null);
    try {
      const created = await fhirClient.createQuestionnaire(buildStandardDiabetesQuestionnaire());
      setQuestionnaire(created);
      setSuccessMsg(
        `Standard 10-Domain Assessment Questionnaire published to FHIR server (Questionnaire/${created.id || 'created'}).`
      );
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Failed to publish Questionnaire resource to FHIR server.'
      );
    } finally {
      setPublishingQ(false);
    }
  };

  const handleSubmitAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !patient.id) return;

    const assessedDomains = ASSESSMENT_DOMAINS.filter(
      (d) => drafts[d.linkId]?.code && drafts[d.linkId].code !== '0'
    );
    if (assessedDomains.length === 0) {
      setError('Please evaluate at least one diabetes education domain before saving.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      let activeQ = questionnaire;
      if (!activeQ) {
        try {
          activeQ = await fhirClient.createQuestionnaire(buildStandardDiabetesQuestionnaire());
          setQuestionnaire(activeQ);
        } catch {
          // Proceed using canonical URL if Questionnaire creation is restricted on server
        }
      }

      const items: FhirQuestionnaireResponseItem[] = ASSESSMENT_DOMAINS.map((domain) => {
        const draft = drafts[domain.linkId] || { code: '0', notes: '' };
        const opt =
          PROFICIENCY_OPTIONS.find((p) => p.code === draft.code) || PROFICIENCY_OPTIONS[0];
        const children: FhirQuestionnaireResponseItem[] = [
          {
            linkId: `${domain.linkId}-proficiency`,
            text: domain.assessmentPrompt,
            answer: [
              {
                valueCoding: {
                  system: 'urn:diabetes-educator-workspace:proficiency-scale',
                  code: opt.code,
                  display: opt.display,
                },
              },
            ],
          },
        ];

        if (draft.notes.trim()) {
          children.push({
            linkId: `${domain.linkId}-notes`,
            text: 'Educator observations & specific learning gaps',
            answer: [{ valueString: draft.notes.trim() }],
          });
        }

        return {
          linkId: domain.linkId,
          text: `${domain.domainNumber}. ${domain.title}`,
          item: children,
        };
      });

      const qrPayload: FhirQuestionnaireResponse = {
        resourceType: 'QuestionnaireResponse',
        questionnaire: activeQ?.id
          ? `Questionnaire/${activeQ.id}`
          : STANDARD_DIABETES_QUESTIONNAIRE_URL,
        status: 'completed',
        subject: {
          reference: `Patient/${patient.id}`,
          display: getPatientDisplayName(patient),
        },
        authored: new Date().toISOString(),
        item: items,
      };

      await fhirClient.createQuestionnaireResponse(qrPayload);
      setSuccessMsg('Diabetes Education Assessment saved to the FHIR server.');
      setShowNewForm(false);
      onAssessmentSaved();
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Failed to save QuestionnaireResponse to FHIR server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const sortedResponses = [...assessments].sort(
    (a, b) => new Date(b.authored || 0).getTime() - new Date(a.authored || 0).getTime()
  );
  const latestResponse = sortedResponses[0];
  const previousResponse = sortedResponses[1];
  const latestSummary = latestResponse ? summarizeAssessment(latestResponse) : null;

  return (
    <div className="space-y-6">
      <SurfaceCard className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
            Diabetes Self-Management Knowledge &amp; Skills Assessment
          </h3>
          <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5">
            {loadingQ
              ? 'Checking FHIR server for reusable Questionnaire template...'
              : questionnaire
                ? `Linked to FHIR Questionnaire/${questionnaire.id} (${questionnaire.title || 'Standard 10-Domain Assessment'})`
                : 'Standard 10-domain reusable Questionnaire is ready to publish to your FHIR server.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {!loadingQ && !questionnaire && (
            <button
              type="button"
              onClick={handlePublishQuestionnaire}
              disabled={publishingQ}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer whitespace-nowrap"
            >
              <UploadCloud className="w-3.5 h-3.5 text-[#164E52] dark:text-[#7AD4C3]" />
              {publishingQ ? 'Publishing...' : 'Publish Questionnaire Template'}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              setShowNewForm((v) => !v);
              setError(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {showNewForm ? 'Close Assessment Form' : 'New Assessment'}
          </button>
        </div>
      </SurfaceCard>

      {error && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="flex items-start gap-2.5 p-4 rounded-xl border border-[#48A999]/40 bg-[#BDE5D5]/30 dark:bg-[#1D4E52]/50 text-xs text-[#164E52] dark:text-[#BDE5D5]">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#164E52] dark:text-[#7AD4C3]" />
          <span>{successMsg}</span>
        </div>
      )}

      {showNewForm && (
        <form onSubmit={handleSubmitAssessment} className="dh-card overflow-hidden">
          <CardHeader
            title="10-Domain Patient Education Evaluation"
            subtitle="Score each applicable domain from 1 (Needs Comprehensive Education) to 3 (Proficient / Independent). Saved as FHIR QuestionnaireResponse."
            className="bg-[#F4F7F2]/60 dark:bg-[#142326]"
          />

          <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B]">
            {ASSESSMENT_DOMAINS.map((domain) => {
              const draft = drafts[domain.linkId] || { code: '0', notes: '' };
              return (
                <div key={domain.linkId} className="p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-5">
                    <div className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                      {domain.domainNumber}. {domain.title}
                    </div>
                    <p className="text-xs text-[#253A3A]/70 dark:text-[#9AB2AE] mt-1 leading-relaxed">
                      {domain.assessmentPrompt}
                    </p>
                  </div>

                  <div className="lg:col-span-4">
                    <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                      Proficiency Level
                    </label>
                    <select
                      value={draft.code}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [domain.linkId]: { ...draft, code: e.target.value },
                        }))
                      }
                      className="w-full px-3 py-2 text-xs border border-[#D4DFD8] dark:border-[#2A4246] rounded-xl bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] focus:outline-none focus:ring-2 focus:ring-[#48A999]/30 focus:border-[#164E52] dark:focus:border-[#48A999]"
                    >
                      {PROFICIENCY_OPTIONS.map((opt) => (
                        <option key={opt.code} value={opt.code}>
                          {opt.display}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="lg:col-span-3">
                    <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                      Educator Notes
                    </label>
                    <input
                      type="text"
                      value={draft.notes}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [domain.linkId]: { ...draft, notes: e.target.value },
                        }))
                      }
                      placeholder="Specific gaps or strengths..."
                      className="w-full px-3 py-2 text-xs border border-[#D4DFD8] dark:border-[#2A4246] rounded-xl bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] placeholder:text-[#253A3A]/45 dark:placeholder:text-[#9AB2AE]/70 focus:outline-none focus:ring-2 focus:ring-[#48A999]/30 focus:border-[#164E52] dark:focus:border-[#48A999]"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 py-4 border-t border-[#E2E9E4] dark:border-[#23383B] bg-[#F4F7F2]/60 dark:bg-[#142326] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Saving to FHIR Server...' : 'Complete & Save Assessment'}
            </button>
          </div>
        </form>
      )}

      {!latestResponse ? (
        <SurfaceCard className="p-10 text-center">
          <div className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
            No Diabetes Education Assessments Recorded
          </div>
          <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-1 max-w-md mx-auto">
            Conduct a structured 10-domain assessment to evaluate self-management proficiency and identify personalized education priorities.
          </p>
          <button
            type="button"
            onClick={() => setShowNewForm(true)}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Start First Assessment
          </button>
        </SurfaceCard>
      ) : (
        <>
          {latestSummary && (
            <SurfaceCard>
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#E2E9E4] dark:border-[#23383B]">
                <div>
                  <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums">
                    Latest Assessment · {formatDateTime(latestResponse.authored)} · ID {latestResponse.id || '—'}
                  </div>
                  <div className="mt-1 flex flex-wrap items-baseline gap-4">
                    <span className="text-xl font-semibold font-mono text-[#164E52] dark:text-[#7AD4C3] tabular-nums">
                      {latestSummary.totalScore} / {latestSummary.maxScore} pts
                    </span>
                    <span className="text-xs text-[#253A3A]/75 dark:text-[#C4D6D0] tabular-nums">
                      {latestSummary.assessedCount} of 10 domains assessed ·{' '}
                      <span className={latestSummary.gaps.length > 0 ? 'text-amber-700 dark:text-amber-300 font-medium' : 'text-[#164E52] dark:text-[#7AD4C3] font-medium'}>
                        {latestSummary.gaps.length} domain{latestSummary.gaps.length === 1 ? '' : 's'} needing education
                      </span>
                    </span>
                  </div>
                </div>

                {latestSummary.gaps.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      onCreatePlanFromGaps(
                        latestSummary.gaps.map((g) => g.recommendedTopic),
                        `Identified learning gaps from ${formatDateTime(latestResponse.authored)} assessment: ${latestSummary.gaps
                          .map((g) => `${g.title} (Score ${g.score}/3)`)
                          .join('; ')}`
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/50 dark:bg-[#1D4E52]/70 border border-[#48A999]/40 rounded-xl hover:bg-[#BDE5D5]/80 dark:hover:bg-[#1D4E52] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    Create Education Plan from Gaps
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-start border-collapse">
                  <thead>
                    <tr className="border-b border-[#E2E9E4] dark:border-[#23383B] text-xs font-semibold text-[#253A3A]/70 dark:text-[#9AB2AE]">
                      <th className="py-2.5 pe-4 text-start">Educational Domain</th>
                      <th className="py-2.5 px-4 text-start">Latest Rating</th>
                      {previousResponse && (
                        <th className="py-2.5 px-4 text-start">
                          Previous ({formatDateTime(previousResponse.authored)})
                        </th>
                      )}
                      <th className="py-2.5 ps-4 text-start">Support Need &amp; Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-xs">
                    {ASSESSMENT_DOMAINS.map((domain) => {
                      const curr = extractDomainScoreFromResponse(latestResponse, domain.linkId);
                      const prev = previousResponse
                        ? extractDomainScoreFromResponse(previousResponse, domain.linkId)
                        : null;
                      const delta =
                        curr.score !== null && prev?.score !== null && prev?.score !== undefined
                          ? curr.score - prev.score
                          : null;

                      return (
                        <tr key={domain.linkId} className="hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70">
                          <td className="py-3 pe-4 font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                            {domain.domainNumber}. {domain.title}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`font-medium ${
                                curr.score === 3
                                  ? 'text-[#164E52] dark:text-[#7AD4C3]'
                                  : curr.needsEducation
                                    ? 'text-amber-700 dark:text-amber-300'
                                    : 'text-[#253A3A]/45 dark:text-[#9AB2AE]/70'
                              }`}
                            >
                              {curr.display}
                            </span>
                          </td>
                          {previousResponse && (
                            <td className="py-3 px-4 text-[#253A3A]/70 dark:text-[#C4D6D0] tabular-nums">
                              {prev?.score !== null && prev?.score !== undefined
                                ? `${prev.score}/3`
                                : 'Not assessed'}
                              {delta !== null && delta !== 0 && (
                                <span
                                  className={`ms-2 font-mono font-semibold ${
                                    delta > 0 ? 'text-[#164E52] dark:text-[#7AD4C3]' : 'text-red-700 dark:text-red-400'
                                  }`}
                                >
                                  {delta > 0 ? `+${delta}` : delta}
                                </span>
                              )}
                            </td>
                          )}
                          <td className="py-3 ps-4 text-[#253A3A]/70 dark:text-[#C4D6D0]">
                            {curr.needsEducation ? (
                              <StatusIndicator tone="warning" label="Education recommended" />
                            ) : curr.score === 3 ? (
                              <StatusIndicator tone="success" label="Proficient" />
                            ) : (
                              <span className="text-[#253A3A]/45 dark:text-[#9AB2AE]/70">Not assessed</span>
                            )}
                            {curr.notes ? <span className="ms-2">{curr.notes}</span> : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </SurfaceCard>
          )}

          {sortedResponses.length > 1 && (
            <SurfaceCard noPadding>
              <CardHeader title={`All Recorded Assessments (${sortedResponses.length})`} />
              <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-xs">
                {sortedResponses.map((qr) => {
                  const sum = summarizeAssessment(qr);
                  return (
                    <div key={qr.id || qr.authored} className="px-5 py-3 flex items-center justify-between gap-4">
                      <div>
                        <span className="font-medium text-[#253A3A] dark:text-[#E6F0EC] tabular-nums">
                          {formatDateTime(qr.authored)}
                        </span>
                        <span className="text-[#253A3A]/55 dark:text-[#9AB2AE] ms-2 font-mono">
                          QuestionnaireResponse/{qr.id || '—'}
                        </span>
                      </div>
                      <div className="tabular-nums text-[#253A3A]/80 dark:text-[#C4D6D0]">
                        <span className="font-mono font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                          {sum.totalScore}/{sum.maxScore}
                        </span>{' '}
                        pts · {sum.gaps.length} gap{sum.gaps.length === 1 ? '' : 's'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </SurfaceCard>
          )}
        </>
      )}
    </div>
  );
};
