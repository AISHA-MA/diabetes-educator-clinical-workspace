import React, { useState } from 'react';
import { BookOpen, Search, X, ArrowRight } from 'lucide-react';
import {
  EDUCATION_CATEGORIES,
  PATIENT_EDUCATION_LIBRARY,
  type EducationCategory,
  type EducationalMaterial,
} from '../constants/educationData';
import type { FhirPatient } from '../types/fhir';
import { extractBundleResources, fhirClient } from '../services/fhirClient';
import { getPatientDisplayName } from '../constants/fhirTerminology';
import { SectionHeader, StatusIndicator, SurfaceCard } from './ui/DesignSystem';

interface EducationLibraryViewProps {
  onAssignMaterialToPatient: (patient: FhirPatient, material: EducationalMaterial) => void;
}

export const EducationLibraryView: React.FC<EducationLibraryViewProps> = ({
  onAssignMaterialToPatient,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | EducationCategory>('All');
  const [searchText, setSearchText] = useState('');
  const [assigningMaterial, setAssigningMaterial] = useState<EducationalMaterial | null>(null);
  const [patientOptions, setPatientOptions] = useState<FhirPatient[]>([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [patientError, setPatientError] = useState<string | null>(null);

  const filteredMaterials = PATIENT_EDUCATION_LIBRARY.filter((mat) => {
    const matchesCat = selectedCategory === 'All' || mat.category === selectedCategory;
    const q = searchText.trim().toLowerCase();
    const matchesSearch =
      !q ||
      mat.title.toLowerCase().includes(q) ||
      mat.summary.toLowerCase().includes(q) ||
      mat.category.toLowerCase().includes(q);
    return matchesCat && matchesSearch;
  });

  const openAssignModal = async (material: EducationalMaterial) => {
    setAssigningMaterial(material);
    setLoadingPatients(true);
    setPatientError(null);
    try {
      const bundle = await fhirClient.listPatients(undefined, 30);
      setPatientOptions(extractBundleResources(bundle));
    } catch {
      setPatientError('Unable to load patients from FHIR server. Connect your FHIR server first.');
      setPatientOptions([]);
    } finally {
      setLoadingPatients(false);
    }
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Patient Education Library"
        description="Structured diabetes self-management teaching guides across 9 clinical categories. Assign any resource directly to a patient's FHIR CarePlan."
        actions={
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#253A3A]/45 dark:text-[#9AB2AE] absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Filter educational topics..."
              className="w-full ps-9 pe-3 py-2 text-xs border border-[#D4DFD8] dark:border-[#2A4246] rounded-xl bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] placeholder:text-[#253A3A]/45 dark:placeholder:text-[#9AB2AE]/70 focus:outline-none focus:ring-2 focus:ring-[#48A999]/30 focus:border-[#164E52] dark:focus:border-[#48A999]"
            />
          </div>
        }
      />

      <SurfaceCard className="p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              selectedCategory === 'All'
                ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                : 'bg-[#F4F7F2] dark:bg-[#17272A] text-[#253A3A]/80 dark:text-[#C4D6D0] hover:bg-[#BDE5D5]/45 dark:hover:bg-[#1D4E52]/60'
            }`}
          >
            All Categories ({PATIENT_EDUCATION_LIBRARY.length})
          </button>
          {EDUCATION_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-[#164E52] dark:bg-[#1E6A6F] text-white'
                  : 'bg-[#F4F7F2] dark:bg-[#17272A] text-[#253A3A]/80 dark:text-[#C4D6D0] hover:bg-[#BDE5D5]/45 dark:hover:bg-[#1D4E52]/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </SurfaceCard>

      {filteredMaterials.length === 0 ? (
        <SurfaceCard className="p-10 text-center text-sm text-[#253A3A]/60 dark:text-[#9AB2AE]">
          No educational materials matched your filter.
        </SurfaceCard>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredMaterials.map((mat) => (
            <SurfaceCard key={mat.id} className="flex flex-col justify-between gap-4">
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <StatusIndicator tone="teal" label={mat.category} />
                  <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] tabular-nums">
                    {mat.format} · {mat.durationMinutes} min
                  </span>
                </div>

                <h3 className="text-base font-semibold text-[#253A3A] dark:text-[#E6F0EC]">{mat.title}</h3>
                <p className="text-xs text-[#253A3A]/75 dark:text-[#C4D6D0] leading-relaxed">{mat.summary}</p>

                <div className="pt-2 border-t border-[#E2E9E4] dark:border-[#23383B] space-y-2">
                  <div className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                    Learning Objectives
                  </div>
                  <ul className="list-disc ps-4 space-y-1 text-xs text-[#253A3A]/75 dark:text-[#C4D6D0]">
                    {mat.learningObjectives.map((obj, idx) => (
                      <li key={idx}>{obj}</li>
                    ))}
                  </ul>
                </div>

                <div className="pt-2 border-t border-[#E2E9E4] dark:border-[#23383B] space-y-2">
                  <div className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3]">
                    Educator Key Teaching Points
                  </div>
                  <ul className="list-disc ps-4 space-y-1 text-xs text-[#253A3A]/75 dark:text-[#C4D6D0]">
                    {mat.teachingPoints.map((pt, idx) => (
                      <li key={idx}>{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-[#E2E9E4] dark:border-[#23383B] flex items-center justify-between gap-3">
                <span className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                  Audience: {mat.audience}
                </span>
                <button
                  type="button"
                  onClick={() => void openAssignModal(mat)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#164E52] dark:text-[#BDE5D5] bg-[#BDE5D5]/50 dark:bg-[#1D4E52]/70 border border-[#48A999]/35 dark:border-[#48A999]/40 rounded-xl hover:bg-[#BDE5D5]/80 dark:hover:bg-[#1D4E52] cursor-pointer whitespace-nowrap shrink-0"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Assign to Patient Plan
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </SurfaceCard>
          ))}
        </div>
      )}

      {assigningMaterial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#164E52]/30 dark:bg-black/60 backdrop-blur-[2px] p-4">
          <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-2xl shadow-xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E2E9E4] dark:border-[#23383B]">
              <div>
                <h3 className="text-sm font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
                  Assign Educational Material to Patient
                </h3>
                <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5">
                  {assigningMaterial.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAssigningMaterial(null)}
                className="p-1.5 text-[#253A3A]/60 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-[#E6F0EC] rounded-lg hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-3">
              {loadingPatients ? (
                <div className="py-6 text-center text-xs text-[#253A3A]/60 dark:text-[#9AB2AE]">
                  Loading patients from FHIR server...
                </div>
              ) : patientError ? (
                <div className="text-xs text-red-700 dark:text-red-300 p-3 border border-red-200 dark:border-red-800/70 rounded-xl bg-red-50 dark:bg-red-950/40">
                  {patientError}
                </div>
              ) : patientOptions.length === 0 ? (
                <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] py-4 text-center">
                  No patients found on the FHIR server. Create a patient in the Directory first.
                </div>
              ) : (
                <div className="divide-y divide-[#E2E9E4] dark:divide-[#23383B] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl overflow-hidden">
                  {patientOptions.map((pt) => (
                    <div
                      key={pt.id || getPatientDisplayName(pt)}
                      className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F4F7F2]/60 dark:hover:bg-[#17272A]/70"
                    >
                      <div>
                        <div className="text-sm font-medium text-[#253A3A] dark:text-[#E6F0EC]">
                          {getPatientDisplayName(pt)}
                        </div>
                        <div className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] font-mono tabular-nums">
                          ID {pt.id || '—'} · DOB {pt.birthDate || '—'}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const mat = assigningMaterial;
                          setAssigningMaterial(null);
                          onAssignMaterialToPatient(pt, mat);
                        }}
                        className="px-3 py-1.5 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] cursor-pointer whitespace-nowrap"
                      >
                        Attach to Plan
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
