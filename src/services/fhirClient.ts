import type {
  FhirAllergyIntolerance,
  FhirAppointment,
  FhirBundle,
  FhirCapabilityStatement,
  FhirCarePlan,
  FhirCommunication,
  FhirCondition,
  FhirDevice,
  FhirEncounter,
  FhirGoal,
  FhirMedicationRequest,
  FhirMedicationStatement,
  FhirObservation,
  FhirOperationOutcome,
  FhirPatient,
  FhirProxyStatus,
  FhirQuestionnaire,
  FhirQuestionnaireResponse,
  FhirResource,
  FhirTask,
} from '../types/fhir';
import { STANDARD_DIABETES_QUESTIONNAIRE_URL } from '../constants/educationData';

export class FhirApiError extends Error {
  status: number;
  outcome?: FhirOperationOutcome;
  isConfigError: boolean;
  isUnsupported: boolean;

  constructor(
    message: string,
    status: number,
    outcome?: FhirOperationOutcome,
    isConfigError = false,
    isUnsupported = false
  ) {
    super(message);
    this.name = 'FhirApiError';
    this.status = status;
    this.outcome = outcome;
    this.isConfigError = isConfigError;
    this.isUnsupported = isUnsupported;
  }
}

export function extractOperationOutcomeMessage(
  status: number,
  body: unknown
): { message: string; outcome?: FhirOperationOutcome } {
  if (
    body &&
    typeof body === 'object' &&
    (body as FhirResource).resourceType === 'OperationOutcome'
  ) {
    const outcome = body as FhirOperationOutcome;
    const issues = (outcome.issue || [])
      .map((i) => i.diagnostics || i.details?.text || `${i.severity}: ${i.code}`)
      .filter(Boolean);
    if (issues.length > 0) {
      return { message: issues.join(' · '), outcome };
    }
  }
  return { message: `FHIR server returned HTTP ${status}.` };
}

async function fhirRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = path.startsWith('/api/') ? path : `/api/fhir/r4${path.startsWith('/') ? path : `/${path}`}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/fhir+json, application/json',
      ...(options.body ? { 'Content-Type': 'application/fhir+json' } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }

  if (!response.ok) {
    const { message, outcome } = extractOperationOutcomeMessage(response.status, parsed);
    const isConfigError = response.status === 503 && message.toLowerCase().includes('fhir_server_url');
    const isUnsupported = response.status === 404 || response.status === 405 || response.status === 501;
    throw new FhirApiError(message, response.status, outcome, isConfigError, isUnsupported);
  }

  return (parsed as T) ?? ({} as T);
}

export function extractBundleResources<T extends FhirResource>(bundle?: FhirBundle<T> | null): T[] {
  if (!bundle || !Array.isArray(bundle.entry)) return [];
  return bundle.entry
    .map((e) => e.resource)
    .filter((r): r is T => Boolean(r));
}

export function getBundlePaginationLinks(bundle?: FhirBundle | null): {
  nextUrl: string | null;
  prevUrl: string | null;
} {
  if (!bundle?.link) return { nextUrl: null, prevUrl: null };
  const next = bundle.link.find((l) => l.relation === 'next')?.url || null;
  const prev = bundle.link.find((l) => l.relation === 'previous' || l.relation === 'prev')?.url || null;
  return { nextUrl: next, prevUrl: prev };
}

let cachedCapability: FhirCapabilityStatement | null = null;
let cachedSupportedTypes: Set<string> | null = null;

export const fhirClient = {
  async getProxyStatus(): Promise<FhirProxyStatus> {
    const res = await fetch('/api/fhir/status');
    if (!res.ok) {
      return { configured: false, hasServerUrl: false, hasToken: false, serverHost: null };
    }
    return res.json();
  },

  async getCapabilityStatement(forceRefresh = false): Promise<{
    capability: FhirCapabilityStatement | null;
    supportedTypes: Set<string>;
  }> {
    if (cachedCapability && cachedSupportedTypes && !forceRefresh) {
      return { capability: cachedCapability, supportedTypes: cachedSupportedTypes };
    }
    try {
      const capability = await fhirRequest<FhirCapabilityStatement>('/metadata');
      const types = new Set<string>();
      for (const rest of capability.rest || []) {
        for (const r of rest.resource || []) {
          if (r.type) types.add(r.type);
        }
      }
      cachedCapability = capability;
      cachedSupportedTypes = types;
      return { capability, supportedTypes: types };
    } catch {
      return { capability: null, supportedTypes: new Set<string>() };
    }
  },

  isResourceSupported(resourceType: string): boolean {
    if (!cachedSupportedTypes || cachedSupportedTypes.size === 0) return true;
    return cachedSupportedTypes.has(resourceType);
  },

  async fetchPageBundle<T extends FhirResource>(pageUrl: string): Promise<FhirBundle<T>> {
    return fhirRequest<FhirBundle<T>>(`/api/fhir/page?url=${encodeURIComponent(pageUrl)}`);
  },

  // Safe search wrapper: tries sorted query first, falls back without _sort if unsupported, returns empty bundle on 404/501 for optional resources
  async search<T extends FhirResource>(
    resourceType: string,
    params: Record<string, string | number | undefined>,
    options: { fallbackParams?: Record<string, string | number | undefined>; optional?: boolean } = {}
  ): Promise<FhirBundle<T>> {
    const buildQuery = (p: Record<string, string | number | undefined>) => {
      const qs = new URLSearchParams();
      for (const [k, v] of Object.entries(p)) {
        if (v !== undefined && v !== '') qs.set(k, String(v));
      }
      const s = qs.toString();
      return `/${resourceType}${s ? `?${s}` : ''}`;
    };

    try {
      return await fhirRequest<FhirBundle<T>>(buildQuery(params));
    } catch (err) {
      if (err instanceof FhirApiError && !err.isConfigError && options.fallbackParams) {
        try {
          return await fhirRequest<FhirBundle<T>>(buildQuery(options.fallbackParams));
        } catch (fallbackErr) {
          if (options.optional && fallbackErr instanceof FhirApiError && fallbackErr.isUnsupported) {
            return { resourceType: 'Bundle', type: 'searchset', entry: [] };
          }
          throw fallbackErr;
        }
      }
      if (options.optional && err instanceof FhirApiError && err.isUnsupported) {
        return { resourceType: 'Bundle', type: 'searchset', entry: [] };
      }
      throw err;
    }
  },

  // Week 1: Patient CRUD & Search
  async listPatients(nameQuery?: string, count = 20): Promise<FhirBundle<FhirPatient>> {
    const trimmed = nameQuery?.trim();
    const baseParams: Record<string, string | number | undefined> = {
      _count: count,
      ...(trimmed ? { name: trimmed } : {}),
    };
    return this.search<FhirPatient>(
      'Patient',
      { ...baseParams, _sort: '-_lastUpdated' },
      { fallbackParams: baseParams }
    );
  },

  async getPatient(id: string): Promise<FhirPatient> {
    return fhirRequest<FhirPatient>(`/Patient/${encodeURIComponent(id)}`);
  },

  async createPatient(patient: FhirPatient): Promise<FhirPatient> {
    return fhirRequest<FhirPatient>('/Patient', {
      method: 'POST',
      body: JSON.stringify(patient),
    });
  },

  async updatePatient(id: string, patient: FhirPatient): Promise<FhirPatient> {
    return fhirRequest<FhirPatient>(`/Patient/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ ...patient, resourceType: 'Patient', id }),
    });
  },

  // Conditions
  async getPatientConditions(patientId: string): Promise<FhirCondition[]> {
    const bundle = await this.search<FhirCondition>(
      'Condition',
      { patient: patientId, _count: 100 },
      { optional: true }
    );
    return extractBundleResources(bundle);
  },

  async getConditionsForPatients(patientIds: string[]): Promise<FhirCondition[]> {
    if (patientIds.length === 0) return [];
    // Attempt batch patient search first; fall back cleanly if server rejects comma-separated references
    try {
      const bundle = await this.search<FhirCondition>(
        'Condition',
        { patient: patientIds.join(','), _count: 200 },
        { optional: true }
      );
      return extractBundleResources(bundle);
    } catch {
      const results = await Promise.all(
        patientIds.slice(0, 20).map((id) => this.getPatientConditions(id).catch(() => []))
      );
      return results.flat();
    }
  },

  // Observations (Vitals & Labs)
  async getPatientObservations(patientId: string): Promise<FhirObservation[]> {
    const bundle = await this.search<FhirObservation>(
      'Observation',
      { patient: patientId, _count: 200, _sort: '-date' },
      { fallbackParams: { patient: patientId, _count: 200 }, optional: true }
    );
    return extractBundleResources(bundle);
  },

  // Medications (MedicationRequest + MedicationStatement)
  async getPatientMedications(patientId: string): Promise<{
    requests: FhirMedicationRequest[];
    statements: FhirMedicationStatement[];
    medicationNames: Record<string, string>;
  }> {
    const [reqBundle, stmtBundle] = await Promise.all([
      this.search<FhirMedicationRequest>(
        'MedicationRequest',
        { patient: patientId, _count: 100 },
        { optional: true }
      ),
      this.search<FhirMedicationStatement>(
        'MedicationStatement',
        { patient: patientId, _count: 100 },
        { optional: true }
      ),
    ]);

    const requests = extractBundleResources(reqBundle);
    const statements = extractBundleResources(stmtBundle);
    const medicationNames: Record<string, string> = {};

    // Resolve external Medication/{id} references when display is missing
    const refsToResolve = new Set<string>();
    for (const m of [...requests, ...statements]) {
      const ref = m.medicationReference?.reference;
      if (ref && !m.medicationReference?.display && ref.startsWith('Medication/')) {
        refsToResolve.add(ref);
      }
    }

    if (refsToResolve.size > 0) {
      await Promise.all(
        Array.from(refsToResolve)
          .slice(0, 15)
          .map(async (ref) => {
            try {
              const medRes = await fhirRequest<{ code?: { text?: string; coding?: Array<{ display?: string }> } }>(`/${ref}`);
              const label = medRes.code?.text || medRes.code?.coding?.[0]?.display;
              if (label) medicationNames[ref] = label;
            } catch {
              // Ignore unresolvable external medication references
            }
          })
      );
    }

    return { requests, statements, medicationNames };
  },

  // Allergies & Devices
  async getPatientAllergies(patientId: string): Promise<FhirAllergyIntolerance[]> {
    const bundle = await this.search<FhirAllergyIntolerance>(
      'AllergyIntolerance',
      { patient: patientId, _count: 50 },
      { optional: true }
    );
    return extractBundleResources(bundle);
  },

  async getPatientDevices(patientId: string): Promise<FhirDevice[]> {
    const bundle = await this.search<FhirDevice>(
      'Device',
      { patient: patientId, _count: 50 },
      { optional: true }
    );
    return extractBundleResources(bundle);
  },

  // Questionnaires & QuestionnaireResponses
  async listQuestionnaires(): Promise<FhirQuestionnaire[]> {
    const bundle = await this.search<FhirQuestionnaire>(
      'Questionnaire',
      { _count: 50 },
      { optional: true }
    );
    return extractBundleResources(bundle);
  },

  async findStandardDiabetesQuestionnaire(): Promise<FhirQuestionnaire | null> {
    const all = await this.listQuestionnaires();
    return (
      all.find(
        (q) =>
          q.url === STANDARD_DIABETES_QUESTIONNAIRE_URL ||
          q.name === 'DiabetesSelfManagementAssessment'
      ) || null
    );
  },

  async createQuestionnaire(q: FhirQuestionnaire): Promise<FhirQuestionnaire> {
    return fhirRequest<FhirQuestionnaire>('/Questionnaire', {
      method: 'POST',
      body: JSON.stringify(q),
    });
  },

  async getPatientQuestionnaireResponses(patientId: string): Promise<FhirQuestionnaireResponse[]> {
    const bundle = await this.search<FhirQuestionnaireResponse>(
      'QuestionnaireResponse',
      { subject: `Patient/${patientId}`, _count: 50, _sort: '-authored' },
      {
        fallbackParams: { patient: patientId, _count: 50 },
        optional: true,
      }
    );
    const items = extractBundleResources(bundle);
    if (items.length > 0) return items;
    // Some servers index QuestionnaireResponse by `patient` instead of `subject`
    const altBundle = await this.search<FhirQuestionnaireResponse>(
      'QuestionnaireResponse',
      { patient: patientId, _count: 50 },
      { optional: true }
    );
    return extractBundleResources(altBundle);
  },

  async createQuestionnaireResponse(
    qr: FhirQuestionnaireResponse
  ): Promise<FhirQuestionnaireResponse> {
    return fhirRequest<FhirQuestionnaireResponse>('/QuestionnaireResponse', {
      method: 'POST',
      body: JSON.stringify(qr),
    });
  },

  // CarePlan, Goal, Task
  async getPatientEducationPlans(patientId: string): Promise<{
    carePlans: FhirCarePlan[];
    goals: FhirGoal[];
    tasks: FhirTask[];
  }> {
    const [cpBundle, goalBundle, taskBundle] = await Promise.all([
      this.search<FhirCarePlan>(
        'CarePlan',
        { patient: patientId, _count: 50 },
        { fallbackParams: { subject: `Patient/${patientId}`, _count: 50 }, optional: true }
      ),
      this.search<FhirGoal>(
        'Goal',
        { patient: patientId, _count: 100 },
        { fallbackParams: { subject: `Patient/${patientId}`, _count: 100 }, optional: true }
      ),
      this.search<FhirTask>(
        'Task',
        { patient: patientId, _count: 100 },
        { fallbackParams: { subject: `Patient/${patientId}`, _count: 100 }, optional: true }
      ),
    ]);

    return {
      carePlans: extractBundleResources(cpBundle),
      goals: extractBundleResources(goalBundle),
      tasks: extractBundleResources(taskBundle),
    };
  },

  async createCarePlan(cp: FhirCarePlan): Promise<FhirCarePlan> {
    return fhirRequest<FhirCarePlan>('/CarePlan', {
      method: 'POST',
      body: JSON.stringify(cp),
    });
  },

  async updateCarePlan(id: string, cp: FhirCarePlan): Promise<FhirCarePlan> {
    return fhirRequest<FhirCarePlan>(`/CarePlan/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ ...cp, resourceType: 'CarePlan', id }),
    });
  },

  async createGoal(goal: FhirGoal): Promise<FhirGoal> {
    return fhirRequest<FhirGoal>('/Goal', {
      method: 'POST',
      body: JSON.stringify(goal),
    });
  },

  async updateGoal(id: string, goal: FhirGoal): Promise<FhirGoal> {
    return fhirRequest<FhirGoal>(`/Goal/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ ...goal, resourceType: 'Goal', id }),
    });
  },

  async createTask(task: FhirTask): Promise<FhirTask> {
    return fhirRequest<FhirTask>('/Task', {
      method: 'POST',
      body: JSON.stringify(task),
    });
  },

  async updateTask(id: string, task: FhirTask): Promise<FhirTask> {
    return fhirRequest<FhirTask>(`/Task/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ ...task, resourceType: 'Task', id }),
    });
  },

  // Follow-up: Encounter, Appointment, Communication
  async getPatientFollowUpData(patientId: string): Promise<{
    encounters: FhirEncounter[];
    appointments: FhirAppointment[];
    communications: FhirCommunication[];
  }> {
    const [encBundle, aptBundle, commBundle] = await Promise.all([
      this.search<FhirEncounter>(
        'Encounter',
        { patient: patientId, _count: 50 },
        { optional: true }
      ),
      this.search<FhirAppointment>(
        'Appointment',
        { patient: patientId, _count: 50 },
        { fallbackParams: { actor: `Patient/${patientId}`, _count: 50 }, optional: true }
      ),
      this.search<FhirCommunication>(
        'Communication',
        { patient: patientId, _count: 50 },
        { fallbackParams: { subject: `Patient/${patientId}`, _count: 50 }, optional: true }
      ),
    ]);

    return {
      encounters: extractBundleResources(encBundle),
      appointments: extractBundleResources(aptBundle),
      communications: extractBundleResources(commBundle),
    };
  },

  async createEncounter(enc: FhirEncounter): Promise<FhirEncounter> {
    return fhirRequest<FhirEncounter>('/Encounter', {
      method: 'POST',
      body: JSON.stringify(enc),
    });
  },

  async createAppointment(apt: FhirAppointment): Promise<FhirAppointment> {
    return fhirRequest<FhirAppointment>('/Appointment', {
      method: 'POST',
      body: JSON.stringify(apt),
    });
  },

  async updateAppointment(id: string, apt: FhirAppointment): Promise<FhirAppointment> {
    return fhirRequest<FhirAppointment>(`/Appointment/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify({ ...apt, resourceType: 'Appointment', id }),
    });
  },

  async createCommunication(comm: FhirCommunication): Promise<FhirCommunication> {
    return fhirRequest<FhirCommunication>('/Communication', {
      method: 'POST',
      body: JSON.stringify(comm),
    });
  },

  // Population Dashboard Queries (real FHIR server data only)
  async getDashboardSummaryData(): Promise<{
    patientBundle: FhirBundle<FhirPatient>;
    appointments: FhirAppointment[];
    carePlans: FhirCarePlan[];
    tasks: FhirTask[];
    conditions: FhirCondition[];
  }> {
    const [patientBundle, aptBundle, cpBundle, taskBundle] = await Promise.all([
      this.listPatients(undefined, 50),
      this.search<FhirAppointment>('Appointment', { _count: 50 }, { optional: true }),
      this.search<FhirCarePlan>('CarePlan', { _count: 50 }, { optional: true }),
      this.search<FhirTask>('Task', { _count: 50 }, { optional: true }),
    ]);

    const patients = extractBundleResources(patientBundle);
    const patientIds = patients.map((p) => p.id).filter((id): id is string => Boolean(id));
    const conditions = await this.getConditionsForPatients(patientIds.slice(0, 30));

    return {
      patientBundle,
      appointments: extractBundleResources(aptBundle),
      carePlans: extractBundleResources(cpBundle),
      tasks: extractBundleResources(taskBundle),
      conditions,
    };
  },
};
