export interface FhirMeta {
  versionId?: string;
  lastUpdated?: string;
  profile?: string[];
}

export interface FhirCoding {
  system?: string;
  version?: string;
  code?: string;
  display?: string;
}

export interface FhirCodeableConcept {
  coding?: FhirCoding[];
  text?: string;
}

export interface FhirReference {
  reference?: string;
  type?: string;
  display?: string;
}

export interface FhirIdentifier {
  use?: string;
  system?: string;
  value?: string;
}

export interface FhirHumanName {
  use?: string;
  text?: string;
  family?: string;
  given?: string[];
  prefix?: string[];
  suffix?: string[];
}

export interface FhirContactPoint {
  system?: 'phone' | 'fax' | 'email' | 'pager' | 'url' | 'sms' | 'other';
  value?: string;
  use?: 'home' | 'work' | 'temp' | 'old' | 'mobile';
}

export interface FhirAddress {
  use?: 'home' | 'work' | 'temp' | 'old' | 'billing';
  type?: 'postal' | 'physical' | 'both';
  text?: string;
  line?: string[];
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

export interface FhirPeriod {
  start?: string;
  end?: string;
}

export interface FhirQuantity {
  value?: number;
  comparator?: string;
  unit?: string;
  system?: string;
  code?: string;
}

export interface FhirAnnotation {
  authorReference?: FhirReference;
  authorString?: string;
  time?: string;
  text: string;
}

export interface FhirResource {
  resourceType: string;
  id?: string;
  meta?: FhirMeta;
}

export interface FhirPatient extends FhirResource {
  resourceType: 'Patient';
  identifier?: FhirIdentifier[];
  active?: boolean;
  name?: FhirHumanName[];
  telecom?: FhirContactPoint[];
  gender?: 'male' | 'female' | 'other' | 'unknown';
  birthDate?: string;
  deceasedBoolean?: boolean;
  deceasedDateTime?: string;
  address?: FhirAddress[];
  generalPractitioner?: FhirReference[];
  managingOrganization?: FhirReference;
}

export interface FhirObservationComponent {
  code: FhirCodeableConcept;
  valueQuantity?: FhirQuantity;
  valueCodeableConcept?: FhirCodeableConcept;
  valueString?: string;
  interpretation?: FhirCodeableConcept[];
}

export interface FhirObservationReferenceRange {
  low?: FhirQuantity;
  high?: FhirQuantity;
  text?: string;
}

export interface FhirObservation extends FhirResource {
  resourceType: 'Observation';
  status: string;
  category?: FhirCodeableConcept[];
  code: FhirCodeableConcept;
  subject?: FhirReference;
  encounter?: FhirReference;
  effectiveDateTime?: string;
  effectivePeriod?: FhirPeriod;
  issued?: string;
  performer?: FhirReference[];
  valueQuantity?: FhirQuantity;
  valueCodeableConcept?: FhirCodeableConcept;
  valueString?: string;
  valueBoolean?: boolean;
  valueInteger?: number;
  interpretation?: FhirCodeableConcept[];
  note?: FhirAnnotation[];
  referenceRange?: FhirObservationReferenceRange[];
  component?: FhirObservationComponent[];
}

export interface FhirCondition extends FhirResource {
  resourceType: 'Condition';
  clinicalStatus?: FhirCodeableConcept;
  verificationStatus?: FhirCodeableConcept;
  category?: FhirCodeableConcept[];
  severity?: FhirCodeableConcept;
  code?: FhirCodeableConcept;
  subject: FhirReference;
  onsetDateTime?: string;
  onsetAge?: FhirQuantity;
  onsetPeriod?: FhirPeriod;
  onsetString?: string;
  abatementDateTime?: string;
  recordedDate?: string;
  asserter?: FhirReference;
  note?: FhirAnnotation[];
}

export interface FhirDosage {
  sequence?: number;
  text?: string;
  timing?: {
    repeat?: {
      frequency?: number;
      period?: number;
      periodUnit?: string;
      boundsPeriod?: FhirPeriod;
    };
    code?: FhirCodeableConcept;
  };
  route?: FhirCodeableConcept;
  doseAndRate?: Array<{
    type?: FhirCodeableConcept;
    doseQuantity?: FhirQuantity;
    doseRange?: { low?: FhirQuantity; high?: FhirQuantity };
  }>;
}

export interface FhirMedicationRequest extends FhirResource {
  resourceType: 'MedicationRequest';
  status: string;
  intent: string;
  medicationCodeableConcept?: FhirCodeableConcept;
  medicationReference?: FhirReference;
  subject: FhirReference;
  authoredOn?: string;
  requester?: FhirReference;
  dosageInstruction?: FhirDosage[];
  note?: FhirAnnotation[];
}

export interface FhirMedicationStatement extends FhirResource {
  resourceType: 'MedicationStatement';
  status: string;
  medicationCodeableConcept?: FhirCodeableConcept;
  medicationReference?: FhirReference;
  subject: FhirReference;
  effectiveDateTime?: string;
  effectivePeriod?: FhirPeriod;
  dateAsserted?: string;
  informationSource?: FhirReference;
  dosage?: FhirDosage[];
  note?: FhirAnnotation[];
}

export interface FhirAllergyIntolerance extends FhirResource {
  resourceType: 'AllergyIntolerance';
  clinicalStatus?: FhirCodeableConcept;
  verificationStatus?: FhirCodeableConcept;
  type?: 'allergy' | 'intolerance';
  category?: string[];
  criticality?: 'low' | 'high' | 'unable-to-assess';
  code?: FhirCodeableConcept;
  patient: FhirReference;
  recordedDate?: string;
  reaction?: Array<{
    substance?: FhirCodeableConcept;
    manifestation?: FhirCodeableConcept[];
    severity?: 'mild' | 'moderate' | 'severe';
  }>;
}

export interface FhirQuestionnaireItemOption {
  valueCoding?: FhirCoding;
  valueString?: string;
  valueInteger?: number;
}

export interface FhirQuestionnaireItem {
  linkId: string;
  text?: string;
  type: 'group' | 'display' | 'boolean' | 'decimal' | 'integer' | 'date' | 'dateTime' | 'string' | 'text' | 'choice' | 'open-choice';
  required?: boolean;
  repeats?: boolean;
  answerOption?: FhirQuestionnaireItemOption[];
  item?: FhirQuestionnaireItem[];
}

export interface FhirQuestionnaire extends FhirResource {
  resourceType: 'Questionnaire';
  url?: string;
  version?: string;
  name?: string;
  title?: string;
  status: 'draft' | 'active' | 'retired' | 'unknown';
  date?: string;
  publisher?: string;
  description?: string;
  item?: FhirQuestionnaireItem[];
}

export interface FhirQuestionnaireResponseAnswer {
  valueBoolean?: boolean;
  valueDecimal?: number;
  valueInteger?: number;
  valueDate?: string;
  valueDateTime?: string;
  valueString?: string;
  valueCoding?: FhirCoding;
  item?: FhirQuestionnaireResponseItem[];
}

export interface FhirQuestionnaireResponseItem {
  linkId: string;
  text?: string;
  answer?: FhirQuestionnaireResponseAnswer[];
  item?: FhirQuestionnaireResponseItem[];
}

export interface FhirQuestionnaireResponse extends FhirResource {
  resourceType: 'QuestionnaireResponse';
  questionnaire?: string;
  status: 'in-progress' | 'completed' | 'amended' | 'entered-in-error' | 'stopped';
  subject?: FhirReference;
  authored?: string;
  author?: FhirReference;
  item?: FhirQuestionnaireResponseItem[];
}

export interface FhirCarePlanActivityDetail {
  kind?: string;
  code?: FhirCodeableConcept;
  status: 'not-started' | 'scheduled' | 'in-progress' | 'on-hold' | 'completed' | 'cancelled' | 'stopped' | 'unknown' | 'entered-in-error';
  scheduledPeriod?: FhirPeriod;
  scheduledString?: string;
  description?: string;
  goal?: FhirReference[];
}

export interface FhirCarePlan extends FhirResource {
  resourceType: 'CarePlan';
  status: 'draft' | 'active' | 'on-hold' | 'revoked' | 'completed' | 'entered-in-error' | 'unknown';
  intent: 'proposal' | 'plan' | 'order' | 'option';
  category?: FhirCodeableConcept[];
  title?: string;
  description?: string;
  subject: FhirReference;
  period?: FhirPeriod;
  created?: string;
  author?: FhirReference;
  goal?: FhirReference[];
  activity?: Array<{
    outcomeCodeableConcept?: FhirCodeableConcept[];
    reference?: FhirReference;
    detail?: FhirCarePlanActivityDetail;
  }>;
  note?: FhirAnnotation[];
}

export interface FhirGoal extends FhirResource {
  resourceType: 'Goal';
  lifecycleStatus: 'proposed' | 'planned' | 'accepted' | 'active' | 'on-hold' | 'completed' | 'cancelled' | 'entered-in-error' | 'rejected';
  achievementStatus?: FhirCodeableConcept;
  category?: FhirCodeableConcept[];
  priority?: FhirCodeableConcept;
  description: FhirCodeableConcept;
  subject: FhirReference;
  startDate?: string;
  target?: Array<{
    measure?: FhirCodeableConcept;
    detailQuantity?: FhirQuantity;
    detailString?: string;
    dueDate?: string;
  }>;
  statusDate?: string;
  note?: FhirAnnotation[];
}

export interface FhirTask extends FhirResource {
  resourceType: 'Task';
  status: 'draft' | 'requested' | 'received' | 'accepted' | 'rejected' | 'ready' | 'cancelled' | 'in-progress' | 'on-hold' | 'failed' | 'completed' | 'entered-in-error';
  intent: 'unknown' | 'proposal' | 'plan' | 'order' | 'original-order' | 'reflex-order' | 'filler-order' | 'instance-order' | 'option';
  priority?: 'routine' | 'urgent' | 'asap' | 'stat';
  code?: FhirCodeableConcept;
  description?: string;
  focus?: FhirReference;
  for?: FhirReference;
  authoredOn?: string;
  lastModified?: string;
  requester?: FhirReference;
  owner?: FhirReference;
  restriction?: {
    period?: FhirPeriod;
  };
  note?: FhirAnnotation[];
}

export interface FhirEncounter extends FhirResource {
  resourceType: 'Encounter';
  status: string;
  class: FhirCoding;
  type?: FhirCodeableConcept[];
  subject?: FhirReference;
  period?: FhirPeriod;
  reasonCode?: FhirCodeableConcept[];
  participant?: Array<{
    individual?: FhirReference;
  }>;
}

export interface FhirAppointment extends FhirResource {
  resourceType: 'Appointment';
  status: 'proposed' | 'pending' | 'booked' | 'arrived' | 'fulfilled' | 'cancelled' | 'noshow' | 'entered-in-error' | 'checked-in' | 'waitlist';
  serviceType?: FhirCodeableConcept[];
  appointmentType?: FhirCodeableConcept;
  description?: string;
  start?: string;
  end?: string;
  minutesDuration?: number;
  comment?: string;
  participant: Array<{
    actor?: FhirReference;
    required?: 'required' | 'optional' | 'information-only';
    status: 'accepted' | 'declined' | 'tentative' | 'needs-action';
  }>;
}

export interface FhirCommunication extends FhirResource {
  resourceType: 'Communication';
  status: string;
  category?: FhirCodeableConcept[];
  subject?: FhirReference;
  sent?: string;
  topic?: FhirCodeableConcept;
  sender?: FhirReference;
  recipient?: FhirReference[];
  payload?: Array<{
    contentString?: string;
  }>;
  note?: FhirAnnotation[];
}

export interface FhirDevice extends FhirResource {
  resourceType: 'Device';
  status?: string;
  manufacturer?: string;
  deviceName?: Array<{
    name: string;
    type: string;
  }>;
  modelNumber?: string;
  type?: FhirCodeableConcept;
  patient?: FhirReference;
}

export interface FhirPractitioner extends FhirResource {
  resourceType: 'Practitioner';
  name?: FhirHumanName[];
  telecom?: FhirContactPoint[];
  qualification?: Array<{
    code: FhirCodeableConcept;
  }>;
}

export interface FhirBundleLink {
  relation: string;
  url: string;
}

export interface FhirBundleEntry<T = FhirResource> {
  fullUrl?: string;
  resource?: T;
  search?: { mode?: string };
}

export interface FhirBundle<T = FhirResource> extends FhirResource {
  resourceType: 'Bundle';
  type: string;
  total?: number;
  link?: FhirBundleLink[];
  entry?: FhirBundleEntry<T>[];
}

export interface FhirOperationOutcomeIssue {
  severity: 'fatal' | 'error' | 'warning' | 'information';
  code: string;
  diagnostics?: string;
  details?: FhirCodeableConcept;
  location?: string[];
}

export interface FhirOperationOutcome extends FhirResource {
  resourceType: 'OperationOutcome';
  issue: FhirOperationOutcomeIssue[];
}

export interface FhirCapabilityStatement extends FhirResource {
  resourceType: 'CapabilityStatement';
  status: string;
  fhirVersion?: string;
  software?: {
    name?: string;
    version?: string;
  };
  implementation?: {
    description?: string;
    url?: string;
  };
  rest?: Array<{
    mode: string;
    resource?: Array<{
      type: string;
      interaction?: Array<{ code: string }>;
      searchParam?: Array<{ name: string; type: string }>;
    }>;
  }>;
}

export interface FhirProxyStatus {
  configured: boolean;
  hasServerUrl: boolean;
  hasToken: boolean;
  serverHost: string | null;
}
