import React, { useEffect, useState } from 'react';
import { Plus, CheckCircle2, Circle, AlertCircle, BookOpen } from 'lucide-react';
import type { FhirCarePlan, FhirGoal, FhirPatient, FhirTask } from '../../types/fhir';
import { PATIENT_EDUCATION_LIBRARY } from '../../constants/educationData';
import { fhirClient, FhirApiError } from '../../services/fhirClient';
import { formatDateShort, getCodeableConceptText, getPatientDisplayName } from '../../constants/fhirTerminology';
import { StatusIndicator, SurfaceCard } from '../ui/DesignSystem';

interface EducationPlansTabProps {
  patient: FhirPatient;
  carePlans: FhirCarePlan[];
  goals: FhirGoal[];
  tasks: FhirTask[];
  prefillSeed?: { topics: string[]; learningNeeds: string; materialIds?: string[] } | null;
  onClearPrefillSeed: () => void;
  onUpdated: () => void;
}

const STANDARD_TOPICS = [
  'Correct Blood Glucose Monitoring Techniques',
  'Insulin Injection Techniques',
  'Insulin Storage and Handling',
  'Hypoglycemia Management',
  'Nutrition and Carbohydrate Counting',
  'Physical Activity',
  'Foot Care',
  'Medication Adherence',
];

export const EducationPlansTab: React.FC<EducationPlansTabProps> = ({
  patient,
  carePlans,
  goals,
  tasks,
  prefillSeed,
  onClearPrefillSeed,
  onUpdated,
}) => {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [title, setTitle] = useState('Personalized Diabetes Self-Management Education Plan');
  const [learningNeeds, setLearningNeeds] = useState('');
  const [goalDescription, setGoalDescription] = useState('');
  const [learningObjectives, setLearningObjectives] = useState('');
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [selectedMaterialIds, setSelectedMaterialIds] = useState<string[]>([]);
  const [targetDate, setTargetDate] = useState('');
  const [followUpDate, setFollowUpDate] = useState('');
  const [status, setStatus] = useState<'active' | 'draft'>('active');

  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    if (prefillSeed) {
      setShowCreateForm(true);
      setLearningNeeds(prefillSeed.learningNeeds);
      setSelectedTopics(prefillSeed.topics);
      if (prefillSeed.materialIds) {
        setSelectedMaterialIds(prefillSeed.materialIds);
      }
      if (!goalDescription) {
        setGoalDescription(
          `Achieve independent proficiency across prioritized diabetes self-management domains: ${prefillSeed.topics.slice(0, 3).join(', ')}`
        );
      }
      onClearPrefillSeed();
    }
  }, [prefillSeed, goalDescription, onClearPrefillSeed]);

  const toggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const toggleMaterial = (id: string) => {
    setSelectedMaterialIds((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleCreatePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !patient.id) return;

    if (!title.trim() || !learningNeeds.trim() || !goalDescription.trim()) {
      setError('Plan title, identified learning needs, and primary educational goal are required.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const patientRef = {
        reference: `Patient/${patient.id}`,
        display: getPatientDisplayName(patient),
      };

      const createdGoal = await fhirClient.createGoal({
        resourceType: 'Goal',
        lifecycleStatus: 'active',
        achievementStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/goal-achievement',
              code: 'in-progress',
              display: 'In Progress',
            },
          ],
          text: 'In Progress',
        },
        description: {
          text: goalDescription.trim(),
        },
        subject: patientRef,
        startDate: new Date().toISOString().split('T')[0],
        ...(targetDate
          ? {
              target: [
                {
                  dueDate: targetDate,
                  detailString: learningObjectives.trim() || goalDescription.trim(),
                },
              ],
            }
          : {}),
      });

      const chosenMaterials = PATIENT_EDUCATION_LIBRARY.filter((m) =>
        selectedMaterialIds.includes(m.id)
      );

      const activities = [
        ...selectedTopics.map((topic) => ({
          detail: {
            kind: 'Task',
            status: 'not-started' as const,
            description: `Educational Intervention: ${topic}${learningObjectives.trim() ? ` — ${learningObjectives.trim()}` : ''}`,
            ...(targetDate ? { scheduledPeriod: { end: targetDate } } : {}),
          },
        })),
        ...chosenMaterials.map((mat) => ({
          detail: {
            kind: 'ServiceRequest',
            status: 'scheduled' as const,
            description: `Assigned Educational Material [${mat.category}]: ${mat.title} (${mat.format})`,
          },
        })),
      ];

      const createdPlan = await fhirClient.createCarePlan({
        resourceType: 'CarePlan',
        status,
        intent: 'plan',
        category: [
          {
            coding: [
              {
                system: 'http://snomed.info/sct',
                code: '409073007',
                display: 'Education',
              },
            ],
            text: 'Diabetes Self-Management Education Plan',
          },
        ],
        title: title.trim(),
        description: learningNeeds.trim(),
        subject: patientRef,
        created: new Date().toISOString(),
        period: {
          start: new Date().toISOString().split('T')[0],
          ...(followUpDate || targetDate ? { end: followUpDate || targetDate } : {}),
        },
        ...(createdGoal.id
          ? {
              goal: [
                {
                  reference: `Goal/${createdGoal.id}`,
                  display: goalDescription.trim(),
                },
              ],
            }
          : {}),
        ...(activities.length > 0 ? { activity: activities } : {}),
        ...(learningObjectives.trim()
          ? { note: [{ text: `Learning Objectives: ${learningObjectives.trim()}` }] }
          : {}),
      });

      const taskTopics = selectedTopics.length > 0 ? selectedTopics : [title.trim()];
      await Promise.all(
        taskTopics.map((topic) =>
          fhirClient.createTask({
            resourceType: 'Task',
            status: 'requested',
            intent: 'plan',
            priority: 'routine',
            code: { text: 'Diabetes Education Activity' },
            description: topic,
            for: patientRef,
            ...(createdPlan.id
              ? { focus: { reference: `CarePlan/${createdPlan.id}`, display: title.trim() } }
              : {}),
            authoredOn: new Date().toISOString(),
            ...(targetDate ? { restriction: { period: { end: targetDate } } } : {}),
          })
        )
      );

      setSuccessMsg('Personalized Education Plan, Goal, and Tasks saved to the FHIR server.');
      setShowCreateForm(false);
      setLearningNeeds('');
      setGoalDescription('');
      setLearningObjectives('');
      setSelectedTopics([]);
      setSelectedMaterialIds([]);
      setTargetDate('');
      setFollowUpDate('');
      onUpdated();
    } catch (err) {
      setError(
        err instanceof FhirApiError
          ? err.message
          : 'Failed to save CarePlan / Goal / Task resources to FHIR server.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleTaskStatus = async (task: FhirTask) => {
    if (!task.id || updatingId) return;
    setUpdatingId(task.id);
    setError(null);
    const nextStatus =
      task.status === 'completed'
        ? 'in-progress'
        : task.status === 'in-progress'
          ? 'completed'
          : 'in-progress';
    try {
      await fhirClient.updateTask(task.id, {
        ...task,
        status: nextStatus,
        lastModified: new Date().toISOString(),
      });
      onUpdated();
    } catch (err) {
      setError(err instanceof FhirApiError ? err.message : 'Unable to update Task status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateCarePlanStatus = async (
    cp: FhirCarePlan,
    newStatus: FhirCarePlan['status']
  ) => {
    if (!cp.id || updatingId) return;
    setUpdatingId(cp.id);
    setError(null);
    try {
      await fhirClient.updateCarePlan(cp.id, { ...cp, status: newStatus });
      onUpdated();
    } catch (err) {
      setError(err instanceof FhirApiError ? err.message : 'Unable to update CarePlan status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleUpdateGoalAchievement = async (goal: FhirGoal, achieved: boolean) => {
    if (!goal.id || updatingId) return;
    setUpdatingId(goal.id);
    setError(null);
    try {
      await fhirClient.updateGoal(goal.id, {
        ...goal,
        lifecycleStatus: achieved ? 'completed' : 'active',
        achievementStatus: {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/goal-achievement',
              code: achieved ? 'achieved' : 'in-progress',
              display: achieved ? 'Achieved' : 'In Progress',
            },
          ],
          text: achieved ? 'Achieved' : 'In Progress',
        },
        statusDate: new Date().toISOString().split('T')[0],
      });
      onUpdated();
    } catch (err) {
      setError(err instanceof FhirApiError ? err.message : 'Unable to update Goal.');
    } finally {
      setUpdatingId(null);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm border border-[#D4DFD8] dark:border-[#2A4246] rounded-xl bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] placeholder:text-[#253A3A]/45 dark:placeholder:text-[#9AB2AE]/70 focus:outline-none focus:ring-2 focus:ring-[#48A999]/30 focus:border-[#164E52] dark:focus:border-[#48A999]';

  return (
    <div className="space-y-6">
      <SurfaceCard className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
            Personalized Diabetes Education Plans
          </h3>
          <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5">
            Backed by FHIR R4 CarePlan, Goal, and Task resources
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setShowCreateForm((v) => !v);
            setError(null);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          {showCreateForm ? 'Close Builder' : 'New Education Plan'}
        </button>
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

      {showCreateForm && (
        <form onSubmit={handleCreatePlan} className="dh-card p-6 space-y-5">
          <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
            Create Individualized Education Plan
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                Plan Title <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                Initial Plan Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'active' | 'draft')}
                className={inputClass}
              >
                <option value="active">Active</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                Identified Learning Needs <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <textarea
                rows={2}
                value={learningNeeds}
                onChange={(e) => setLearningNeeds(e.target.value)}
                placeholder="Summarize knowledge gaps, clinical priorities, or self-management barriers..."
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                Educational Goal (FHIR Goal) <span className="text-red-600 dark:text-red-400">*</span>
              </label>
              <input
                type="text"
                value={goalDescription}
                onChange={(e) => setGoalDescription(e.target.value)}
                placeholder="e.g. Patient will demonstrate accurate insulin pen priming and 15-15 hypoglycemia treatment"
                className={inputClass}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                Learning Objectives &amp; Notes
              </label>
              <input
                type="text"
                value={learningObjectives}
                onChange={(e) => setLearningObjectives(e.target.value)}
                placeholder="Measurable teach-back objectives and session plan..."
                className={inputClass}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                Target Completion Date
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                Scheduled Follow-Up Review Date
              </label>
              <input
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
                className={`${inputClass} font-mono tabular-nums`}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-2">
              Recommended Educational Interventions (creates FHIR Tasks)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {STANDARD_TOPICS.map((topic) => {
                const active = selectedTopics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => toggleTopic(topic)}
                    className={`text-start px-3 py-2 rounded-xl border text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-[#164E52] dark:border-[#48A999] bg-[#BDE5D5]/45 dark:bg-[#1D4E52]/70 text-[#164E52] dark:text-[#BDE5D5] font-semibold'
                        : 'border-[#E2E9E4] dark:border-[#23383B] bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#C4D6D0] hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336]'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-2">
              Assign Educational Materials from Library
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto border border-[#E2E9E4] dark:border-[#23383B] rounded-xl p-3 bg-[#F4F7F2]/60 dark:bg-[#142326]">
              {PATIENT_EDUCATION_LIBRARY.map((mat) => {
                const checked = selectedMaterialIds.includes(mat.id);
                return (
                  <label
                    key={mat.id}
                    className="flex items-start gap-2 text-xs text-[#253A3A] dark:text-[#E6F0EC] cursor-pointer p-2 rounded-lg hover:bg-white dark:hover:bg-[#1B2E32]"
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleMaterial(mat.id)}
                      className="mt-0.5 accent-[#164E52] dark:accent-[#48A999]"
                    />
                    <span>
                      <span className="font-medium">{mat.title}</span>
                      <span className="block text-[#253A3A]/60 dark:text-[#9AB2AE]">{mat.category}</span>
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E2E9E4] dark:border-[#23383B]">
            <button
              type="button"
              onClick={() => setShowCreateForm(false)}
              className="px-4 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Saving Plan to FHIR...' : 'Save Education Plan'}
            </button>
          </div>
        </form>
      )}

      <div className="space-y-4">
        {carePlans.length === 0 ? (
          <SurfaceCard className="p-8 text-center">
            <BookOpen className="w-6 h-6 text-[#48A999] mx-auto mb-2" />
            <div className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              No Education Plans Recorded
            </div>
            <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-1">
              Create a personalized CarePlan with measurable Goals and Tasks for this patient.
            </p>
          </SurfaceCard>
        ) : (
          carePlans.map((cp) => {
            const linkedTasks = tasks.filter(
              (t) => t.focus?.reference === `CarePlan/${cp.id}`
            );
            const linkedGoals = goals.filter((g) =>
              cp.goal?.some((ref) => ref.reference === `Goal/${g.id}`)
            );

            return (
              <SurfaceCard key={cp.id || cp.title} noPadding>
                <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2E9E4] dark:border-[#23383B]">
                  <div>
                    <div className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                      {cp.title || 'Diabetes Education Plan'}
                    </div>
                    <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5 tabular-nums">
                      CarePlan/{cp.id || '—'} · Created {formatDateShort(cp.created)}
                      {cp.period?.end ? ` · Target / Follow-up ${formatDateShort(cp.period.end)}` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <label className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">Status:</label>
                    <select
                      value={cp.status}
                      disabled={updatingId === cp.id}
                      onChange={(e) =>
                        handleUpdateCarePlanStatus(cp, e.target.value as FhirCarePlan['status'])
                      }
                      className="px-2.5 py-1.5 text-xs font-medium border border-[#D4DFD8] dark:border-[#2A4246] rounded-lg bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] focus:outline-none focus:border-[#164E52] dark:focus:border-[#48A999]"
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="on-hold">On Hold</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="p-5 space-y-4">
                  {cp.description && (
                    <div>
                      <div className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                        Identified Learning Needs
                      </div>
                      <p className="text-sm text-[#253A3A] dark:text-[#E6F0EC] mt-1">{cp.description}</p>
                    </div>
                  )}

                  {cp.note?.[0]?.text && (
                    <div className="text-xs text-[#253A3A]/75 dark:text-[#C4D6D0]">{cp.note[0].text}</div>
                  )}

                  {cp.activity && cp.activity.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3] mb-1.5">
                        Planned Interventions &amp; Assigned Materials
                      </div>
                      <ul className="space-y-1 text-xs text-[#253A3A]/85 dark:text-[#C4D6D0] list-disc ps-4">
                        {cp.activity.map((act, idx) => (
                          <li key={idx}>
                            {act.detail?.description ||
                              (act.detail?.code ? getCodeableConceptText(act.detail.code) : 'Planned activity')}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {linkedGoals.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3] mb-2">
                        Linked Educational Goals ({linkedGoals.length})
                      </div>
                      <div className="space-y-2">
                        {linkedGoals.map((g) => {
                          const achieved =
                            g.lifecycleStatus === 'completed' ||
                            g.achievementStatus?.coding?.[0]?.code === 'achieved';
                          return (
                            <div
                              key={g.id}
                              className="flex items-center justify-between gap-3 border border-[#E2E9E4] dark:border-[#23383B] rounded-xl px-3.5 py-2.5 text-xs bg-[#F4F7F2]/40 dark:bg-[#17272A]/70"
                            >
                              <div>
                                <div className="font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                                  {getCodeableConceptText(g.description)}
                                </div>
                                <div className="text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums mt-0.5">
                                  Status: {g.lifecycleStatus}
                                  {g.target?.[0]?.dueDate ? ` · Due ${formatDateShort(g.target[0].dueDate)}` : ''}
                                </div>
                              </div>
                              <button
                                type="button"
                                disabled={updatingId === g.id}
                                onClick={() => handleUpdateGoalAchievement(g, !achieved)}
                                className={`px-3 py-1.5 rounded-lg border text-xs font-medium cursor-pointer whitespace-nowrap ${
                                  achieved
                                    ? 'border-[#48A999]/40 bg-[#BDE5D5]/50 dark:bg-[#1D4E52]/70 text-[#164E52] dark:text-[#BDE5D5]'
                                    : 'border-[#E2E9E4] dark:border-[#23383B] bg-white dark:bg-[#142326] text-[#253A3A] dark:text-[#E6F0EC] hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336]'
                                }`}
                              >
                                {achieved ? 'Achieved' : 'Mark Achieved'}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {linkedTasks.length > 0 && (
                    <div>
                      <div className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3] mb-2">
                        Educational Tasks ({linkedTasks.filter((t) => t.status === 'completed').length}/
                        {linkedTasks.length} completed)
                      </div>
                      <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl overflow-hidden">
                        {linkedTasks.map((t) => {
                          const done = t.status === 'completed';
                          return (
                            <div
                              key={t.id}
                              className="px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs bg-white dark:bg-[#142326]"
                            >
                              <button
                                type="button"
                                disabled={updatingId === t.id}
                                onClick={() => handleToggleTaskStatus(t)}
                                className="flex items-center gap-2.5 text-start cursor-pointer"
                              >
                                {done ? (
                                  <CheckCircle2 className="w-4 h-4 text-[#48A999] shrink-0" />
                                ) : (
                                  <Circle className="w-4 h-4 text-[#253A3A]/35 dark:text-[#9AB2AE]/50 shrink-0" />
                                )}
                                <span className={done ? 'line-through text-[#253A3A]/50 dark:text-[#9AB2AE]/60' : 'text-[#253A3A] dark:text-[#E6F0EC] font-medium'}>
                                  {t.description || getCodeableConceptText(t.code, 'Education task')}
                                </span>
                              </button>
                              <StatusIndicator
                                tone={done ? 'success' : 'neutral'}
                                label={t.status}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </SurfaceCard>
            );
          })
        )}
      </div>

      {(goals.length > 0 || tasks.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <SurfaceCard>
            <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC] mb-3">
              All Patient Goals ({goals.length})
            </h4>
            {goals.length === 0 ? (
              <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No Goal resources recorded.</p>
            ) : (
              <ul className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-xs">
                {goals.map((g) => (
                  <li key={g.id} className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#253A3A] dark:text-[#E6F0EC] font-medium">
                      {getCodeableConceptText(g.description)}
                    </span>
                    <StatusIndicator
                      tone={g.lifecycleStatus === 'completed' ? 'success' : 'teal'}
                      label={g.lifecycleStatus}
                    />
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>

          <SurfaceCard>
            <h4 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC] mb-3">
              All Educational Tasks ({tasks.length})
            </h4>
            {tasks.length === 0 ? (
              <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">No Task resources recorded.</p>
            ) : (
              <ul className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] text-xs">
                {tasks.map((t) => (
                  <li key={t.id} className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#253A3A] dark:text-[#E6F0EC]">
                      {t.description || getCodeableConceptText(t.code, 'Task')}
                    </span>
                    <button
                      type="button"
                      disabled={updatingId === t.id}
                      onClick={() => handleToggleTaskStatus(t)}
                      className="text-[#164E52] dark:text-[#7AD4C3] font-medium hover:underline capitalize cursor-pointer shrink-0"
                    >
                      {t.status}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </SurfaceCard>
        </div>
      )}
    </div>
  );
};
