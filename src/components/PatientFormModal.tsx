import React, { useEffect, useState } from 'react';
import { X, AlertCircle } from 'lucide-react';
import type { FhirPatient } from '../types/fhir';
import { fhirClient, FhirApiError } from '../services/fhirClient';

interface PatientFormModalProps {
  open: boolean;
  editingPatient: FhirPatient | null;
  onClose: () => void;
  onSaved: (patient: FhirPatient, mode: 'create' | 'edit') => void;
}

interface FormState {
  givenName: string;
  familyName: string;
  gender: 'male' | 'female' | 'other' | 'unknown' | '';
  birthDate: string;
  phone: string;
  email: string;
  street: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
}

const INITIAL_STATE: FormState = {
  givenName: '',
  familyName: '',
  gender: '',
  birthDate: '',
  phone: '',
  email: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
};

export const PatientFormModal: React.FC<PatientFormModalProps> = ({
  open,
  editingPatient,
  onClose,
  onSaved,
}) => {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<keyof FormState, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    setFieldErrors({});
    setSubmitError(null);

    if (editingPatient) {
      const primaryName = editingPatient.name?.[0];
      const phone = editingPatient.telecom?.find((t) => t.system === 'phone')?.value || '';
      const email = editingPatient.telecom?.find((t) => t.system === 'email')?.value || '';
      const addr = editingPatient.address?.[0];
      setForm({
        givenName: (primaryName?.given || []).join(' '),
        familyName: primaryName?.family || '',
        gender: editingPatient.gender || '',
        birthDate: editingPatient.birthDate || '',
        phone,
        email,
        street: (addr?.line || []).join(', '),
        city: addr?.city || '',
        state: addr?.state || '',
        postalCode: addr?.postalCode || '',
        country: addr?.country || '',
      });
    } else {
      setForm(INITIAL_STATE);
    }
  }, [open, editingPatient]);

  if (!open) return null;

  const validate = (): boolean => {
    const errors: Partial<Record<keyof FormState, string>> = {};
    const given = form.givenName.trim();
    const family = form.familyName.trim();

    if (!given) errors.givenName = 'Given name is required.';
    if (!family) errors.familyName = 'Family name is required.';

    if (!form.gender || !['male', 'female', 'other', 'unknown'].includes(form.gender)) {
      errors.gender = 'Please select a valid FHIR gender.';
    }

    if (!form.birthDate) {
      errors.birthDate = 'Date of birth is required.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(form.birthDate)) {
      errors.birthDate = 'Date of birth must use YYYY-MM-DD format.';
    } else {
      const dob = new Date(`${form.birthDate}T00:00:00`);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (Number.isNaN(dob.getTime())) {
        errors.birthDate = 'Date of birth is invalid.';
      } else if (dob > today) {
        errors.birthDate = 'Date of birth cannot be in the future.';
      } else if (dob.getFullYear() < 1900) {
        errors.birthDate = 'Date of birth must be in or after 1900.';
      }
    }

    if (form.phone.trim()) {
      const digits = form.phone.replace(/[^\d]/g, '');
      if (digits.length < 7 || digits.length > 15 || !/^[+\d\s().-]+$/.test(form.phone.trim())) {
        errors.phone = 'Enter a valid phone number (7–15 digits).';
      }
    }

    if (form.email.trim()) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        errors.email = 'Enter a valid email address.';
      }
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setSubmitError(null);
    if (!validate()) return;

    const givenParts = form.givenName
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    const family = form.familyName.trim();

    const telecom = [
      ...(editingPatient?.telecom?.filter(
        (t) => t.system !== 'phone' && t.system !== 'email'
      ) || []),
    ];
    if (form.phone.trim()) {
      telecom.push({ system: 'phone', value: form.phone.trim(), use: 'mobile' });
    }
    if (form.email.trim()) {
      telecom.push({ system: 'email', value: form.email.trim(), use: 'home' });
    }

    const hasAddressInput =
      form.street.trim() ||
      form.city.trim() ||
      form.state.trim() ||
      form.postalCode.trim() ||
      form.country.trim();

    const address = hasAddressInput
      ? [
          {
            use: 'home' as const,
            line: form.street.trim() ? [form.street.trim()] : undefined,
            city: form.city.trim() || undefined,
            state: form.state.trim() || undefined,
            postalCode: form.postalCode.trim() || undefined,
            country: form.country.trim() || undefined,
          },
        ]
      : editingPatient?.address;

    const payload: FhirPatient = {
      ...(editingPatient || {}),
      resourceType: 'Patient',
      active: editingPatient?.active ?? true,
      name: [
        {
          use: 'official',
          family,
          given: givenParts,
        },
        ...(editingPatient?.name?.slice(1) || []),
      ],
      gender: form.gender as 'male' | 'female' | 'other' | 'unknown',
      birthDate: form.birthDate,
      ...(telecom.length > 0 ? { telecom } : { telecom: undefined }),
      ...(address ? { address } : {}),
    };

    setIsSubmitting(true);
    try {
      if (editingPatient?.id) {
        const updated = await fhirClient.updatePatient(editingPatient.id, payload);
        onSaved(updated, 'edit');
      } else {
        const created = await fhirClient.createPatient(payload);
        onSaved(created, 'create');
      }
      onClose();
    } catch (err) {
      if (err instanceof FhirApiError) {
        setSubmitError(err.message);
      } else {
        setSubmitError('Failed to save patient record to FHIR server.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-sm border border-[#D4DFD8] dark:border-[#2A4246] rounded-xl bg-white dark:bg-[#17272A] text-[#253A3A] dark:text-[#E6F0EC] placeholder:text-[#253A3A]/45 dark:placeholder:text-[#9AB2AE]/70 focus:outline-none focus:ring-2 focus:ring-[#48A999]/30 focus:border-[#164E52] dark:focus:border-[#48A999]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#164E52]/30 dark:bg-black/60 backdrop-blur-[2px] p-4">
      <div className="bg-white dark:bg-[#111E20] border border-[#E2E9E4] dark:border-[#23383B] rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E2E9E4] dark:border-[#23383B]">
          <div>
            <h3 className="text-base font-semibold text-[#253A3A] dark:text-[#E6F0EC]">
              {editingPatient ? 'Edit Patient Demographics' : 'Register New Patient'}
            </h3>
            <p className="text-xs text-[#253A3A]/60 dark:text-[#9AB2AE] mt-0.5">
              {editingPatient
                ? `Updates FHIR Patient/${editingPatient.id} via PUT`
                : 'Creates a new HL7 FHIR R4 Patient resource via POST'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#253A3A]/60 dark:text-[#9AB2AE] hover:text-[#253A3A] dark:hover:text-[#E6F0EC] rounded-lg hover:bg-[#F4F7F2] dark:hover:bg-[#17272A] cursor-pointer"
            aria-label="Close patient form"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5" noValidate>
          {submitError && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-red-300 dark:border-red-800/70 bg-red-50 dark:bg-red-950/40 text-xs text-red-800 dark:text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{submitError}</span>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3] mb-3">
              Required Demographics
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  Given Name <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.givenName}
                  onChange={(e) => setForm((f) => ({ ...f, givenName: e.target.value }))}
                  placeholder="e.g. Elena Marie"
                  className={inputClass}
                />
                {fieldErrors.givenName && (
                  <p className="text-xs text-red-700 dark:text-red-400 mt-1">{fieldErrors.givenName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  Family Name <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={form.familyName}
                  onChange={(e) => setForm((f) => ({ ...f, familyName: e.target.value }))}
                  placeholder="e.g. Rostova"
                  className={inputClass}
                />
                {fieldErrors.familyName && (
                  <p className="text-xs text-red-700 dark:text-red-400 mt-1">{fieldErrors.familyName}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  Gender (FHIR R4) <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <select
                  value={form.gender}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      gender: e.target.value as FormState['gender'],
                    }))
                  }
                  className={inputClass}
                >
                  <option value="">Select gender...</option>
                  <option value="female">Female (female)</option>
                  <option value="male">Male (male)</option>
                  <option value="other">Other (other)</option>
                  <option value="unknown">Unknown (unknown)</option>
                </select>
                {fieldErrors.gender && (
                  <p className="text-xs text-red-700 dark:text-red-400 mt-1">{fieldErrors.gender}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  Date of Birth <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  type="date"
                  value={form.birthDate}
                  max={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setForm((f) => ({ ...f, birthDate: e.target.value }))}
                  className={`${inputClass} font-mono tabular-nums`}
                />
                {fieldErrors.birthDate && (
                  <p className="text-xs text-red-700 dark:text-red-400 mt-1">{fieldErrors.birthDate}</p>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E9E4] dark:border-[#23383B]">
            <h4 className="text-xs font-semibold text-[#164E52] dark:text-[#7AD4C3] mb-3">
              Optional Contact &amp; Address
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  Contact Number
                </label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                  placeholder="+1 (555) 234-5678"
                  className={inputClass}
                />
                {fieldErrors.phone && (
                  <p className="text-xs text-red-700 dark:text-red-400 mt-1">{fieldErrors.phone}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                  placeholder="patient@example.org"
                  className={inputClass}
                />
                {fieldErrors.email && (
                  <p className="text-xs text-red-700 dark:text-red-400 mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  Street Address
                </label>
                <input
                  type="text"
                  value={form.street}
                  onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
                  placeholder="742 Evergreen Terrace"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                    State / Region
                  </label>
                  <input
                    type="text"
                    value={form.state}
                    onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#253A3A] dark:text-[#C4D6D0] mb-1">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm((f) => ({ ...f, postalCode: e.target.value }))}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-[#E2E9E4] dark:border-[#23383B] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-[#253A3A] dark:text-[#E6F0EC] bg-white dark:bg-[#17272A] border border-[#E2E9E4] dark:border-[#23383B] rounded-xl hover:bg-[#F4F7F2] dark:hover:bg-[#1E3336] cursor-pointer whitespace-nowrap"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-white bg-[#164E52] dark:bg-[#1E6A6F] rounded-xl hover:bg-[#123E42] dark:hover:bg-[#257E84] disabled:opacity-60 cursor-pointer whitespace-nowrap"
            >
              {isSubmitting
                ? editingPatient
                  ? 'Updating Patient...'
                  : 'Registering Patient...'
                : editingPatient
                  ? 'Save Changes'
                  : 'Create Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
