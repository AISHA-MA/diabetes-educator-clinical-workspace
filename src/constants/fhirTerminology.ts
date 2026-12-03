import type {
  FhirCodeableConcept,
  FhirCondition,
  FhirDosage,
  FhirMedicationRequest,
  FhirMedicationStatement,
  FhirObservation,
  FhirPatient,
} from '../types/fhir';

export type ObservationMetricKey =
  | 'bp'
  | 'systolicBp'
  | 'diastolicBp'
  | 'heartRate'
  | 'temperature'
  | 'respiratoryRate'
  | 'spo2'
  | 'height'
  | 'weight'
  | 'bmi'
  | 'hba1c'
  | 'fastingGlucose'
  | 'postprandialGlucose'
  | 'randomGlucose'
  | 'cgmTir'
  | 'cgmTbr'
  | 'cgmTar'
  | 'ldl'
  | 'hdl'
  | 'totalCholesterol'
  | 'triglycerides'
  | 'creatinine'
  | 'egfr'
  | 'uacr'
  | 'hypoglycemia';

export interface MetricDefinition {
  key: ObservationMetricKey;
  label: string;
  loincCodes: string[];
  keywords: string[];
  defaultUnit: string;
  category: 'vital' | 'glycemic' | 'cgm' | 'lipid' | 'renal' | 'event';
  staleMonths?: number;
  referenceText?: string;
}

export const METRIC_DEFINITIONS: Record<ObservationMetricKey, MetricDefinition> = {
  bp: {
    key: 'bp',
    label: 'Blood Pressure',
    loincCodes: ['85354-9', '55284-4'],
    keywords: ['blood pressure panel', 'blood pressure'],
    defaultUnit: 'mmHg',
    category: 'vital',
    staleMonths: 6,
    referenceText: '< 130/80 mmHg (ADA general target)',
  },
  systolicBp: {
    key: 'systolicBp',
    label: 'Systolic Blood Pressure',
    loincCodes: ['8480-6'],
    keywords: ['systolic'],
    defaultUnit: 'mmHg',
    category: 'vital',
    staleMonths: 6,
  },
  diastolicBp: {
    key: 'diastolicBp',
    label: 'Diastolic Blood Pressure',
    loincCodes: ['8462-4'],
    keywords: ['diastolic'],
    defaultUnit: 'mmHg',
    category: 'vital',
    staleMonths: 6,
  },
  heartRate: {
    key: 'heartRate',
    label: 'Heart Rate',
    loincCodes: ['8867-4'],
    keywords: ['heart rate', 'pulse'],
    defaultUnit: 'beats/min',
    category: 'vital',
    staleMonths: 6,
  },
  temperature: {
    key: 'temperature',
    label: 'Body Temperature',
    loincCodes: ['8310-5'],
    keywords: ['body temperature', 'temperature'],
    defaultUnit: '°C',
    category: 'vital',
    staleMonths: 6,
  },
  respiratoryRate: {
    key: 'respiratoryRate',
    label: 'Respiratory Rate',
    loincCodes: ['9279-1'],
    keywords: ['respiratory rate'],
    defaultUnit: 'breaths/min',
    category: 'vital',
    staleMonths: 6,
  },
  spo2: {
    key: 'spo2',
    label: 'Oxygen Saturation (SpO2)',
    loincCodes: ['59408-5', '2708-6'],
    keywords: ['oxygen saturation', 'spo2', 'o2 sat'],
    defaultUnit: '%',
    category: 'vital',
    staleMonths: 6,
  },
  height: {
    key: 'height',
    label: 'Height',
    loincCodes: ['8302-2', '8306-3'],
    keywords: ['body height', 'height'],
    defaultUnit: 'cm',
    category: 'vital',
    staleMonths: 24,
  },
  weight: {
    key: 'weight',
    label: 'Weight',
    loincCodes: ['29463-7', '3141-9'],
    keywords: ['body weight', 'weight'],
    defaultUnit: 'kg',
    category: 'vital',
    staleMonths: 6,
  },
  bmi: {
    key: 'bmi',
    label: 'BMI',
    loincCodes: ['39156-5'],
    keywords: ['body mass index', 'bmi'],
    defaultUnit: 'kg/m²',
    category: 'vital',
    staleMonths: 6,
  },
  hba1c: {
    key: 'hba1c',
    label: 'HbA1c',
    loincCodes: ['4548-4', '17856-6', '4549-2', '41995-2'],
    keywords: ['hemoglobin a1c', 'hba1c', 'a1c', 'glycated hemoglobin'],
    defaultUnit: '%',
    category: 'glycemic',
    staleMonths: 6,
    referenceText: 'General non-pregnant adult target < 7.0% (individualized)',
  },
  fastingGlucose: {
    key: 'fastingGlucose',
    label: 'Fasting Blood Glucose',
    loincCodes: ['1558-6', '14771-0'],
    keywords: ['fasting glucose', 'glucose fasting', 'fasting blood glucose'],
    defaultUnit: 'mg/dL',
    category: 'glycemic',
    staleMonths: 6,
    referenceText: '80–130 mg/dL preprandial target',
  },
  postprandialGlucose: {
    key: 'postprandialGlucose',
    label: 'Postprandial Blood Glucose',
    loincCodes: ['1521-4', '87422-2', '1518-0'],
    keywords: ['postprandial', 'post meal', '2 hour', '2h glucose'],
    defaultUnit: 'mg/dL',
    category: 'glycemic',
    staleMonths: 6,
    referenceText: '< 180 mg/dL peak postprandial target',
  },
  randomGlucose: {
    key: 'randomGlucose',
    label: 'Random Blood Glucose',
    loincCodes: ['2339-0', '2345-7', '14749-6', '41653-7'],
    keywords: ['glucose [mass/volume] in blood', 'glucose [mass/volume] in serum', 'random glucose', 'blood glucose'],
    defaultUnit: 'mg/dL',
    category: 'glycemic',
    staleMonths: 6,
  },
  cgmTir: {
    key: 'cgmTir',
    label: 'Time in Range (70–180 mg/dL)',
    loincCodes: ['97507-8'],
    keywords: ['time in range', 'tir', '70-180'],
    defaultUnit: '%',
    category: 'cgm',
    staleMonths: 3,
    referenceText: 'Target > 70%',
  },
  cgmTbr: {
    key: 'cgmTbr',
    label: 'Time Below Range (< 70 mg/dL)',
    loincCodes: ['97508-6'],
    keywords: ['time below range', 'tbr', 'below 70'],
    defaultUnit: '%',
    category: 'cgm',
    staleMonths: 3,
    referenceText: 'Target < 4%',
  },
  cgmTar: {
    key: 'cgmTar',
    label: 'Time Above Range (> 180 mg/dL)',
    loincCodes: ['97509-4'],
    keywords: ['time above range', 'tar', 'above 180'],
    defaultUnit: '%',
    category: 'cgm',
    staleMonths: 3,
    referenceText: 'Target < 25%',
  },
  ldl: {
    key: 'ldl',
    label: 'LDL Cholesterol',
    loincCodes: ['13457-7', '2089-1', '18262-6'],
    keywords: ['ldl', 'low density lipoprotein'],
    defaultUnit: 'mg/dL',
    category: 'lipid',
    staleMonths: 12,
  },
  hdl: {
    key: 'hdl',
    label: 'HDL Cholesterol',
    loincCodes: ['2085-9'],
    keywords: ['hdl', 'high density lipoprotein'],
    defaultUnit: 'mg/dL',
    category: 'lipid',
    staleMonths: 12,
  },
  totalCholesterol: {
    key: 'totalCholesterol',
    label: 'Total Cholesterol',
    loincCodes: ['2093-3'],
    keywords: ['cholesterol [mass/volume]', 'total cholesterol'],
    defaultUnit: 'mg/dL',
    category: 'lipid',
    staleMonths: 12,
  },
  triglycerides: {
    key: 'triglycerides',
    label: 'Triglycerides',
    loincCodes: ['2571-8'],
    keywords: ['triglyceride'],
    defaultUnit: 'mg/dL',
    category: 'lipid',
    staleMonths: 12,
  },
  creatinine: {
    key: 'creatinine',
    label: 'Serum Creatinine',
    loincCodes: ['2160-0'],
    keywords: ['creatinine [mass/volume] in serum', 'serum creatinine', 'creatinine'],
    defaultUnit: 'mg/dL',
    category: 'renal',
    staleMonths: 12,
  },
  egfr: {
    key: 'egfr',
    label: 'eGFR',
    loincCodes: ['33914-3', '48642-3', '48643-1', '62238-1', '98979-8'],
    keywords: ['glomerular filtration rate', 'egfr'],
    defaultUnit: 'mL/min/1.73m²',
    category: 'renal',
    staleMonths: 12,
  },
  uacr: {
    key: 'uacr',
    label: 'Urine Albumin-to-Creatinine Ratio (UACR)',
    loincCodes: ['14959-1', '9318-7', '13705-9', '32294-1'],
    keywords: ['albumin/creatinine', 'uacr', 'microalbumin'],
    defaultUnit: 'mg/g',
    category: 'renal',
    staleMonths: 12,
  },
  hypoglycemia: {
    key: 'hypoglycemia',
    label: 'Documented Hypoglycemia Episode',
    loincCodes: ['41653-7'],
    keywords: ['hypoglycemia', 'hypoglycaemia', 'low blood glucose episode'],
    defaultUnit: 'events',
    category: 'event',
    staleMonths: 3,
  },
};

export interface ParsedObservationPoint {
  id: string;
  metricKey: ObservationMetricKey;
  dateIso: string;
  timestamp: number;
  value?: number;
  systolic?: number;
  diastolic?: number;
  unit: string;
  displayValue: string;
  codeText: string;
  loincCode?: string;
  interpretation?: string;
  note?: string;
  raw: FhirObservation;
}

export function getPatientDisplayName(patient: FhirPatient): string {
  const primary = patient.name?.[0];
  if (!primary) return `Unnamed Patient (${patient.id || 'No ID'})`;
  if (primary.text && primary.text.trim()) return primary.text.trim();
  const given = (primary.given || []).join(' ').trim();
  const family = (primary.family || '').trim();
  const full = `${given} ${family}`.trim();
  return full || `Unnamed Patient (${patient.id || 'No ID'})`;
}

export function calculateAge(birthDate?: string): number | null {
  if (!birthDate) return null;
  const parsed = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return null;
  const today = new Date();
  let age = today.getFullYear() - parsed.getFullYear();
  const monthDiff = today.getMonth() - parsed.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < parsed.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function formatDateShort(iso?: string): string {
  if (!iso) return 'Not recorded';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(iso?: string): string {
  if (!iso) return 'Date not recorded';
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  if (Number.isNaN(d.getTime())) return iso;
  if (iso.length === 10) {
    return formatDateShort(iso);
  }
  return d.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function isMeasurementOutdated(dateIso?: string, staleMonths = 6): boolean {
  if (!dateIso) return true;
  const d = new Date(dateIso);
  if (Number.isNaN(d.getTime())) return false;
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - staleMonths);
  return d < cutoff;
}

export function getCodeableConceptText(cc?: FhirCodeableConcept, fallback = 'Unknown'): string {
  if (!cc) return fallback;
  if (cc.text && cc.text.trim()) return cc.text.trim();
  const codingDisplay = cc.coding?.find((c) => c.display)?.display;
  if (codingDisplay) return codingDisplay;
  const codingCode = cc.coding?.find((c) => c.code)?.code;
  return codingCode || fallback;
}

export function getConditionClinicalStatus(cond: FhirCondition): string {
  return (
    cond.clinicalStatus?.coding?.[0]?.code ||
    cond.clinicalStatus?.text ||
    'unknown'
  ).toLowerCase();
}

export function classifyDiabetesTypeFromConditions(conditions: FhirCondition[]): string | null {
  const activeOrAny = conditions.filter((c) => {
    const status = getConditionClinicalStatus(c);
    return status !== 'entered-in-error' && status !== 'inactive' && status !== 'resolved';
  });
  const pool = activeOrAny.length > 0 ? activeOrAny : conditions;

  for (const cond of pool) {
    const text = getCodeableConceptText(cond.code, '').toLowerCase();
    const codes = (cond.code?.coding || []).map((c) => (c.code || '').toLowerCase());

    if (
      codes.some((c) => c === '46635009' || c.startsWith('e10')) ||
      text.includes('type 1') ||
      text.includes('t1dm') ||
      text.includes('iddm')
    ) {
      return 'Type 1 Diabetes';
    }
    if (
      codes.some((c) => c === '44054006' || c.startsWith('e11')) ||
      text.includes('type 2') ||
      text.includes('t2dm') ||
      text.includes('niddm')
    ) {
      return 'Type 2 Diabetes';
    }
    if (
      codes.some((c) => c === '11687002' || c.startsWith('o24')) ||
      text.includes('gestational')
    ) {
      return 'Gestational Diabetes';
    }
  }

  for (const cond of pool) {
    const text = getCodeableConceptText(cond.code, '').toLowerCase();
    if (text.includes('diabetes')) {
      return 'Diabetes Mellitus';
    }
  }

  return null;
}

export function isDiabetesRelevantCondition(cond: FhirCondition): boolean {
  const text = getCodeableConceptText(cond.code, '').toLowerCase();
  const codes = (cond.code?.coding || []).map((c) => (c.code || '').toLowerCase());
  const keywords = [
    'diabetes',
    'hypertension',
    'dyslipidemia',
    'hyperlipidemia',
    'hypercholesterolemia',
    'neuropathy',
    'nephropathy',
    'retinopathy',
    'hypoglycemia',
    'obesity',
    'prediabetes',
  ];
  const codePrefixes = ['e10', 'e11', 'e13', 'o24', 'i10', 'e78', '44054006', '46635009', '11687002', '38341003', '370992007', '230572002', '127013003'];
  return (
    keywords.some((k) => text.includes(k)) ||
    codes.some((c) => codePrefixes.some((p) => c.startsWith(p)))
  );
}

export function isDiabetesMedication(name: string): boolean {
  const lower = name.toLowerCase();
  const keywords = [
    'insulin',
    'glargine',
    'lispro',
    'aspart',
    'detemir',
    'degludec',
    'humalog',
    'novolog',
    'lantus',
    'levemir',
    'tresiba',
    'metformin',
    'glucophage',
    'semaglutide',
    'ozempic',
    'rybelsus',
    'liraglutide',
    'victoza',
    'dulaglutide',
    'trulicity',
    'tirzepatide',
    'mounjaro',
    'empagliflozin',
    'jardiance',
    'dapagliflozin',
    'farxiga',
    'canagliflozin',
    'invokana',
    'sitagliptin',
    'januvia',
    'linagliptin',
    'glipizide',
    'glimepiride',
    'glyburide',
    'pioglitazone',
    'glucagon',
    'acarbose',
  ];
  return keywords.some((k) => lower.includes(k));
}

export function formatDosageInstruction(dosages?: FhirDosage[]): {
  dosageText: string;
  route: string;
  frequency: string;
} {
  if (!dosages || dosages.length === 0) {
    return {
      dosageText: 'Not specified',
      route: 'Not specified',
      frequency: 'Not specified',
    };
  }
  const d = dosages[0];
  const doseQty = d.doseAndRate?.[0]?.doseQuantity;
  const doseStr =
    doseQty && doseQty.value !== undefined
      ? `${doseQty.value} ${doseQty.unit || ''}`.trim()
      : d.text || 'Not specified';
  const route = d.route ? getCodeableConceptText(d.route, 'Not specified') : 'Not specified';

  let frequency = 'Not specified';
  const repeat = d.timing?.repeat;
  if (d.timing?.code) {
    frequency = getCodeableConceptText(d.timing.code, 'Not specified');
  } else if (repeat?.frequency && repeat?.period && repeat?.periodUnit) {
    frequency = `${repeat.frequency}x per ${repeat.period} ${repeat.periodUnit}`;
  } else if (d.text) {
    frequency = d.text;
  }

  return { dosageText: doseStr, route, frequency };
}

export function getMedicationName(
  med: FhirMedicationRequest | FhirMedicationStatement,
  medicationMap?: Record<string, string>
): string {
  if (med.medicationCodeableConcept) {
    return getCodeableConceptText(med.medicationCodeableConcept, 'Unnamed Medication');
  }
  if (med.medicationReference) {
    if (med.medicationReference.display) return med.medicationReference.display;
    if (med.medicationReference.reference && medicationMap?.[med.medicationReference.reference]) {
      return medicationMap[med.medicationReference.reference];
    }
    return med.medicationReference.reference || 'Referenced Medication';
  }
  return 'Unnamed Medication';
}

export function matchObservationMetric(obs: FhirObservation): ObservationMetricKey | null {
  const codings = obs.code?.coding || [];
  const text = getCodeableConceptText(obs.code, '').toLowerCase();

  // Check Blood Pressure panel with components first
  if (
    codings.some((c) => c.code === '85354-9' || c.code === '55284-4') ||
    (obs.component && obs.component.some((comp) => comp.code?.coding?.some((c) => c.code === '8480-6')))
  ) {
    return 'bp';
  }

  for (const def of Object.values(METRIC_DEFINITIONS)) {
    if (def.key === 'bp') continue;
    if (codings.some((c) => c.code && def.loincCodes.includes(c.code))) {
      return def.key;
    }
  }

  // Fallback keyword matching when LOINC code is absent or custom
  for (const def of Object.values(METRIC_DEFINITIONS)) {
    if (def.key === 'bp') continue;
    if (def.keywords.some((kw) => text.includes(kw))) {
      return def.key;
    }
  }

  return null;
}

export function parseObservationsByMetric(
  observations: FhirObservation[]
): Record<ObservationMetricKey, ParsedObservationPoint[]> {
  const result = {} as Record<ObservationMetricKey, ParsedObservationPoint[]>;
  for (const key of Object.keys(METRIC_DEFINITIONS) as ObservationMetricKey[]) {
    result[key] = [];
  }

  const sorted = [...observations].sort((a, b) => {
    const da = new Date(a.effectiveDateTime || a.effectivePeriod?.start || a.issued || 0).getTime();
    const db = new Date(b.effectiveDateTime || b.effectivePeriod?.start || b.issued || 0).getTime();
    return db - da;
  });

  for (const obs of sorted) {
    if (obs.status === 'entered-in-error' || obs.status === 'cancelled') continue;
    const metricKey = matchObservationMetric(obs);
    if (!metricKey) continue;

    const dateIso = obs.effectiveDateTime || obs.effectivePeriod?.start || obs.issued || '';
    const timestamp = dateIso ? new Date(dateIso).getTime() : 0;
    const loincCode = obs.code?.coding?.find((c) => c.system?.includes('loinc') || c.code)?.code;
    const codeText = getCodeableConceptText(obs.code, METRIC_DEFINITIONS[metricKey].label);
    const interpretation = obs.interpretation?.[0]
      ? getCodeableConceptText(obs.interpretation[0], '')
      : undefined;
    const note = obs.note?.[0]?.text;

    if (metricKey === 'bp') {
      const sysComp = obs.component?.find(
        (c) =>
          c.code?.coding?.some((cd) => cd.code === '8480-6') ||
          getCodeableConceptText(c.code, '').toLowerCase().includes('systolic')
      );
      const diaComp = obs.component?.find(
        (c) =>
          c.code?.coding?.some((cd) => cd.code === '8462-4') ||
          getCodeableConceptText(c.code, '').toLowerCase().includes('diastolic')
      );
      const systolic = sysComp?.valueQuantity?.value;
      const diastolic = diaComp?.valueQuantity?.value;
      if (systolic !== undefined || diastolic !== undefined) {
        result.bp.push({
          id: obs.id || `${metricKey}-${timestamp}`,
          metricKey: 'bp',
          dateIso,
          timestamp,
          systolic,
          diastolic,
          unit: sysComp?.valueQuantity?.unit || 'mmHg',
          displayValue: `${systolic ?? '—'}/${diastolic ?? '—'}`,
          codeText,
          loincCode,
          interpretation,
          note,
          raw: obs,
        });
      }
      continue;
    }

    const val = obs.valueQuantity?.value ?? obs.valueInteger;
    const unit = obs.valueQuantity?.unit || obs.valueQuantity?.code || METRIC_DEFINITIONS[metricKey].defaultUnit;
    const displayValue =
      val !== undefined
        ? `${Number.isInteger(val) ? val : Number(val.toFixed(2))}`
        : obs.valueString ||
          (obs.valueCodeableConcept ? getCodeableConceptText(obs.valueCodeableConcept) : '');

    if (displayValue === '' && val === undefined) continue;

    const point: ParsedObservationPoint = {
      id: obs.id || `${metricKey}-${timestamp}-${Math.random()}`,
      metricKey,
      dateIso,
      timestamp,
      value: val,
      unit,
      displayValue,
      codeText,
      loincCode,
      interpretation,
      note,
      raw: obs,
    };

    result[metricKey].push(point);

    // Flag low glucose readings (< 70 mg/dL or < 3.9 mmol/L) as hypoglycemia evidence if coded as glucose
    if (
      (metricKey === 'randomGlucose' || metricKey === 'fastingGlucose' || metricKey === 'postprandialGlucose') &&
      val !== undefined
    ) {
      const isMmol = unit.toLowerCase().includes('mmol');
      if ((isMmol && val < 3.9) || (!isMmol && val < 70)) {
        result.hypoglycemia.push({
          ...point,
          metricKey: 'hypoglycemia',
          displayValue: `${displayValue} ${unit} (${codeText})`,
        });
      }
    }
  }

  // Combine standalone systolic/diastolic observations into bp if bp panel entries are absent
  if (result.bp.length === 0 && result.systolicBp.length > 0 && result.diastolicBp.length > 0) {
    const latestSys = result.systolicBp[0];
    const latestDia = result.diastolicBp[0];
    if (latestSys.value !== undefined && latestDia.value !== undefined) {
      result.bp.push({
        id: `${latestSys.id}-${latestDia.id}`,
        metricKey: 'bp',
        dateIso: latestSys.dateIso || latestDia.dateIso,
        timestamp: latestSys.timestamp || latestDia.timestamp,
        systolic: latestSys.value,
        diastolic: latestDia.value,
        unit: 'mmHg',
        displayValue: `${latestSys.value}/${latestDia.value}`,
        codeText: 'Blood Pressure (paired systolic/diastolic)',
        raw: latestSys.raw,
      });
    }
  }

  return result;
}

export function calculateBmiFromVitals(
  heightPoint?: ParsedObservationPoint,
  weightPoint?: ParsedObservationPoint
): { value: number; heightLabel: string; weightLabel: string } | null {
  if (!heightPoint?.value || !weightPoint?.value) return null;

  let heightMeters = heightPoint.value;
  const hUnit = (heightPoint.unit || '').toLowerCase();
  if (hUnit.includes('cm') || heightMeters > 3) {
    heightMeters = heightMeters / 100;
  } else if (hUnit.includes('in')) {
    heightMeters = heightMeters * 0.0254;
  }

  let weightKg = weightPoint.value;
  const wUnit = (weightPoint.unit || '').toLowerCase();
  if (wUnit.includes('lb') || wUnit.includes('pound')) {
    weightKg = weightKg * 0.453592;
  }

  if (heightMeters <= 0 || weightKg <= 0) return null;
  const bmi = weightKg / (heightMeters * heightMeters);
  return {
    value: Number(bmi.toFixed(1)),
    heightLabel: `${heightPoint.displayValue} ${heightPoint.unit}`,
    weightLabel: `${weightPoint.displayValue} ${weightPoint.unit}`,
  };
}
