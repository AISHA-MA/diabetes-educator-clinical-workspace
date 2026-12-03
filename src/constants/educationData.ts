import type { FhirQuestionnaire } from '../types/fhir';

export interface EducationDomainMeta {
  linkId: string;
  domainNumber: number;
  title: string;
  description: string;
  assessmentPrompt: string;
  recommendedTopic: string;
  libraryCategory: EducationCategory;
}

export type EducationCategory =
  | 'Diabetes Fundamentals'
  | 'Blood Glucose Monitoring'
  | 'Insulin Administration'
  | 'Medication Management'
  | 'Nutrition and Healthy Eating'
  | 'Physical Activity'
  | 'Hypoglycemia and Hyperglycemia'
  | 'Foot Care'
  | 'Diabetes Complications';

export const EDUCATION_CATEGORIES: EducationCategory[] = [
  'Diabetes Fundamentals',
  'Blood Glucose Monitoring',
  'Insulin Administration',
  'Medication Management',
  'Nutrition and Healthy Eating',
  'Physical Activity',
  'Hypoglycemia and Hyperglycemia',
  'Foot Care',
  'Diabetes Complications',
];

export const ASSESSMENT_DOMAINS: EducationDomainMeta[] = [
  {
    linkId: 'domain-1-understanding-diabetes',
    domainNumber: 1,
    title: 'Understanding Diabetes',
    description: 'Pathophysiology, personal glycemic targets, HbA1c meaning, and role of self-management.',
    assessmentPrompt: 'Can the patient explain what diabetes is, their target blood glucose / HbA1c ranges, and how daily habits affect glucose?',
    recommendedTopic: 'Diabetes Fundamentals & Glycemic Targets',
    libraryCategory: 'Diabetes Fundamentals',
  },
  {
    linkId: 'domain-2-blood-glucose-monitoring',
    domainNumber: 2,
    title: 'Blood Glucose Monitoring',
    description: 'Meter or CGM operation, testing schedule, handwashing, lancing technique, and log interpretation.',
    assessmentPrompt: 'Does the patient demonstrate accurate blood glucose testing or CGM sensor use, proper timing, and pattern interpretation?',
    recommendedTopic: 'Correct Blood Glucose Monitoring Techniques',
    libraryCategory: 'Blood Glucose Monitoring',
  },
  {
    linkId: 'domain-3-medication-management',
    domainNumber: 3,
    title: 'Medication Management',
    description: 'Oral/non-insulin medication timing, missed dose protocol, side-effect awareness, and adherence.',
    assessmentPrompt: 'Can the patient name their diabetes medications, explain when to take them, and describe what to do if a dose is missed?',
    recommendedTopic: 'Medication Adherence & Timing Protocol',
    libraryCategory: 'Medication Management',
  },
  {
    linkId: 'domain-4-insulin-administration',
    domainNumber: 4,
    title: 'Insulin Administration',
    description: 'Pen/syringe priming, dosing accuracy, injection site rotation, needle disposal, and cold-chain storage.',
    assessmentPrompt: 'Does the patient accurately prepare, inject, rotate sites, and safely store insulin (or understand N/A if not on insulin)?',
    recommendedTopic: 'Insulin Injection Techniques & Storage',
    libraryCategory: 'Insulin Administration',
  },
  {
    linkId: 'domain-5-nutrition-carb-counting',
    domainNumber: 5,
    title: 'Nutrition and Carbohydrate Counting',
    description: 'Identifying carbohydrate sources, portion estimation, reading nutrition labels, and balanced meal timing.',
    assessmentPrompt: 'Can the patient identify carbohydrate-containing foods, read food labels, and plan balanced meals?',
    recommendedTopic: 'Nutrition and Carbohydrate Counting',
    libraryCategory: 'Nutrition and Healthy Eating',
  },
  {
    linkId: 'domain-6-physical-activity',
    domainNumber: 6,
    title: 'Physical Activity',
    description: 'Safe aerobic/resistance targets, pre/post-exercise glucose checks, and preventing delayed hypoglycemia.',
    assessmentPrompt: 'Does the patient understand safe physical activity guidelines and how to adjust monitoring or snacks around exercise?',
    recommendedTopic: 'Safe Physical Activity Planning',
    libraryCategory: 'Physical Activity',
  },
  {
    linkId: 'domain-7-hypoglycemia-management',
    domainNumber: 7,
    title: 'Hypoglycemia Recognition and Management',
    description: 'Recognizing <70 mg/dL symptoms, 15-15 Rule (15g fast-acting carbs, recheck in 15 min), and glucagon readiness.',
    assessmentPrompt: 'Can the patient recognize low blood glucose warning signs and accurately apply the 15-15 treatment rule?',
    recommendedTopic: 'Hypoglycemia Management & 15-15 Rule',
    libraryCategory: 'Hypoglycemia and Hyperglycemia',
  },
  {
    linkId: 'domain-8-hyperglycemia-recognition',
    domainNumber: 8,
    title: 'Hyperglycemia Recognition',
    description: 'Recognizing sustained high glucose, sick-day management, hydration, ketone testing when indicated, and escalation.',
    assessmentPrompt: 'Can the patient identify hyperglycemia symptoms, follow sick-day rules, and know when to contact their care team?',
    recommendedTopic: 'Hyperglycemia & Sick-Day Management',
    libraryCategory: 'Hypoglycemia and Hyperglycemia',
  },
  {
    linkId: 'domain-9-foot-care',
    domainNumber: 9,
    title: 'Foot Care',
    description: 'Daily foot inspection, proper footwear, nail care, moisturizing, and red-flag ulcer/infection symptoms.',
    assessmentPrompt: 'Does the patient perform daily foot checks, wear protective footwear, and know urgent signs requiring clinical review?',
    recommendedTopic: 'Daily Foot Care & Ulcer Prevention',
    libraryCategory: 'Foot Care',
  },
  {
    linkId: 'domain-10-complications-prevention',
    domainNumber: 10,
    title: 'Diabetes Complications and Prevention',
    description: 'Routine screening schedule (annual eye exam, renal/UACR labs, lipid/BP control, dental and neuropathy checks).',
    assessmentPrompt: 'Does the patient understand recommended annual screenings for eye, kidney, nerve, and cardiovascular health?',
    recommendedTopic: 'Complications Screening & Preventive Care',
    libraryCategory: 'Diabetes Complications',
  },
];

export const PROFICIENCY_OPTIONS = [
  { code: '0', display: 'Not Assessed / N/A', score: null, needsEducation: false },
  { code: '1', display: '1 - Needs Comprehensive Education', score: 1, needsEducation: true },
  { code: '2', display: '2 - Developing / Needs Reinforcement', score: 2, needsEducation: true },
  { code: '3', display: '3 - Proficient / Independent', score: 3, needsEducation: false },
] as const;

export const STANDARD_DIABETES_QUESTIONNAIRE_URL =
  'urn:diabetes-educator-workspace:Questionnaire:diabetes-self-management-assessment-v1';

export function buildStandardDiabetesQuestionnaire(): FhirQuestionnaire {
  return {
    resourceType: 'Questionnaire',
    url: STANDARD_DIABETES_QUESTIONNAIRE_URL,
    version: '1.0.0',
    name: 'DiabetesSelfManagementAssessment',
    title: 'Diabetes Self-Management Knowledge & Skills Assessment (10 Domains)',
    status: 'active',
    publisher: 'Diabetes Educator Clinical Workspace',
    description:
      'Structured 10-domain practitioner-administered assessment evaluating patient diabetes knowledge, self-management proficiency, and educational support needs.',
    item: ASSESSMENT_DOMAINS.map((domain) => ({
      linkId: domain.linkId,
      text: `${domain.domainNumber}. ${domain.title}`,
      type: 'group',
      item: [
        {
          linkId: `${domain.linkId}-proficiency`,
          text: domain.assessmentPrompt,
          type: 'choice',
          required: true,
          answerOption: PROFICIENCY_OPTIONS.map((opt) => ({
            valueCoding: {
              system: 'urn:diabetes-educator-workspace:proficiency-scale',
              code: opt.code,
              display: opt.display,
            },
          })),
        },
        {
          linkId: `${domain.linkId}-notes`,
          text: 'Educator observations & specific learning gaps',
          type: 'text',
          required: false,
        },
      ],
    })),
  };
}

export interface EducationalMaterial {
  id: string;
  title: string;
  category: EducationCategory;
  format: 'Interactive Guide' | 'Action Checklist' | 'Hands-On Demonstration' | 'Visual Handout';
  durationMinutes: number;
  audience: string;
  summary: string;
  learningObjectives: string[];
  teachingPoints: string[];
  patientTakeaway: string;
}

export const PATIENT_EDUCATION_LIBRARY: EducationalMaterial[] = [
  {
    id: 'mat-fundamentals-1',
    title: 'Understanding Blood Glucose, Insulin & HbA1c',
    category: 'Diabetes Fundamentals',
    format: 'Visual Handout',
    durationMinutes: 15,
    audience: 'Newly diagnosed or baseline refresher',
    summary:
      'Explains how food, insulin, liver glucose release, and physical activity shape daily glucose levels and 3-month HbA1c averages.',
    learningObjectives: [
      'Differentiate daily fingerstick/CGM readings from 3-month HbA1c average.',
      'Identify individualized fasting and post-meal glucose targets.',
    ],
    teachingPoints: [
      'Relate HbA1c percentage to estimated average glucose (e.g., 7.0% ≈ 154 mg/dL).',
      'Clarify that diabetes management is dynamic and adjustments reflect physiology, not personal failure.',
    ],
    patientTakeaway: 'Aim for steady patterns over perfection; track both fasting and post-meal trends.',
  },
  {
    id: 'mat-bgm-1',
    title: 'Correct Blood Glucose Monitoring & Pattern Review',
    category: 'Blood Glucose Monitoring',
    format: 'Hands-On Demonstration',
    durationMinutes: 15,
    audience: 'Patients using BGM or CGM',
    summary:
      'Step-by-step technique for accurate capillary testing, side-of-finger lancing, strip storage, and structured pre/post-meal paired checks.',
    learningObjectives: [
      'Demonstrate proper handwashing and lateral fingertip lancing.',
      'Use paired pre-meal and 2-hour post-meal checks to observe food impact.',
    ],
    teachingPoints: [
      'Wash and dry hands thoroughly—food residue causes falsely elevated readings.',
      'Check test strip expiration dates and store vials tightly closed away from humidity.',
    ],
    patientTakeaway: 'Record the time and context (fasting, before meal, 2h after meal) beside each reading.',
  },
  {
    id: 'mat-bgm-2',
    title: 'Interpreting CGM Time in Range (TIR) Reports',
    category: 'Blood Glucose Monitoring',
    format: 'Interactive Guide',
    durationMinutes: 20,
    audience: 'Continuous Glucose Monitor users',
    summary:
      'Translates Ambulatory Glucose Profile (AGP) curves, Time in Range (70–180 mg/dL), Time Below Range, and trend arrows into daily decisions.',
    learningObjectives: [
      'Target >70% Time in Range (70–180 mg/dL) and <4% below 70 mg/dL.',
      'Distinguish sensor lag from capillary readings during rapid glucose shifts.',
    ],
    teachingPoints: [
      'Verify unexpected CGM alerts with a fingerstick check if symptoms do not match the reading.',
      'Focus first on eliminating low glucose (<70 mg/dL) before tightening high targets.',
    ],
    patientTakeaway: 'Trend arrows show direction and speed—prioritize preventing lows first.',
  },
  {
    id: 'mat-insulin-1',
    title: 'Insulin Injection Techniques & Site Rotation',
    category: 'Insulin Administration',
    format: 'Hands-On Demonstration',
    durationMinutes: 20,
    audience: 'Patients starting or adjusting injected insulin',
    summary:
      'Covers pen priming (2 units air shot), 4mm needle 90-degree angle, 10-second hold, and systematic rotation to prevent lipohypertrophy.',
    learningObjectives: [
      'Demonstrate priming, dial verification, and full 10-second hold after plunger depression.',
      'Rotate injection sites at least 1 cm apart across abdomen, thigh, or upper arm.',
    ],
    teachingPoints: [
      'Inspect abdomen for firm lumps (lipohypertrophy) which cause erratic insulin absorption.',
      'Use a new needle for every injection and dispose in an approved sharps container.',
    ],
    patientTakeaway: 'Prime every time, rotate every site, count to 10 before removing the needle.',
  },
  {
    id: 'mat-insulin-2',
    title: 'Insulin Storage, Travel & Expiration Safety',
    category: 'Insulin Administration',
    format: 'Action Checklist',
    durationMinutes: 10,
    audience: 'All insulin users',
    summary:
      'Practical rules for refrigerating unopened pens/vials, room-temperature stability once opened (typically 28 days), and avoiding freezing or heat.',
    learningObjectives: [
      'Keep unopened insulin refrigerated (36°F–46°F / 2°C–8°C) and never freeze.',
      'Label opened pens with the 28-day discard date.',
    ],
    teachingPoints: [
      'Inspect clear insulins for cloudiness, crystals, or clumping before use.',
      'During travel, carry insulin in hand luggage with an insulated cooling pouch.',
    ],
    patientTakeaway: 'Write the open date on each pen and never leave insulin in a hot car or freezer.',
  },
  {
    id: 'mat-meds-1',
    title: 'Oral & Injectable Non-Insulin Medication Adherence',
    category: 'Medication Management',
    format: 'Action Checklist',
    durationMinutes: 15,
    audience: 'Patients on Metformin, SGLT2i, GLP-1 RA, or Sulfonylureas',
    summary:
      'Clarifies timing with meals, GI tolerance strategies, hydration needs, and class-specific precautions (e.g., sulfonylurea hypoglycemia risk).',
    learningObjectives: [
      'Align medication doses with meals or weekly schedules accurately.',
      'Identify expected side effects vs. urgent symptoms requiring clinical outreach.',
    ],
    teachingPoints: [
      'Metformin taken with meals reduces gastrointestinal upset.',
      'Never double up a missed dose; review the missed-dose window for each agent.',
    ],
    patientTakeaway: 'Use a weekly pill organizer or phone reminder and bring an updated medication list to every visit.',
  },
  {
    id: 'mat-nutrition-1',
    title: 'Nutrition, Plate Method & Carbohydrate Counting',
    category: 'Nutrition and Healthy Eating',
    format: 'Visual Handout',
    durationMinutes: 25,
    audience: 'All diabetes patients',
    summary:
      'Practical framework combining the Diabetes Plate Method (1/2 non-starchy vegetables, 1/4 lean protein, 1/4 quality carbs) with label reading.',
    learningObjectives: [
      'Locate Serving Size and Total Carbohydrate grams on Nutrition Facts labels.',
      'Build balanced meals pairing fiber, protein, and healthy fats to blunt glucose spikes.',
    ],
    teachingPoints: [
      'Focus on Total Carbohydrate rather than sugar alone when evaluating glycemic impact.',
      '1 carbohydrate choice equals approximately 15 grams of carbohydrate.',
    ],
    patientTakeaway: 'Check serving size first, pair carbs with protein or fiber, and stay consistent with meal timing.',
  },
  {
    id: 'mat-activity-1',
    title: 'Safe Physical Activity & Exercise Glucose Planning',
    category: 'Physical Activity',
    format: 'Action Checklist',
    durationMinutes: 15,
    audience: 'Patients increasing aerobic or strength activity',
    summary:
      'Targets 150 min/week moderate aerobic + 2–3 resistance sessions, breaking up sitting time every 30 minutes, and managing exercise glucose shifts.',
    learningObjectives: [
      'Check glucose before and after unfamiliar or prolonged exercise.',
      'Carry fast-acting carbohydrates when on insulin or sulfonylureas.',
    ],
    teachingPoints: [
      'Even a 10–15 minute walk after meals meaningfully lowers postprandial glucose.',
      'Delayed hypoglycemia can occur hours after vigorous exercise—monitor overnight if needed.',
    ],
    patientTakeaway: 'Start gradually, wear supportive footwear, and keep 15g fast-acting carbs within reach.',
  },
  {
    id: 'mat-hypo-1',
    title: 'Hypoglycemia Recognition & The 15-15 Rule',
    category: 'Hypoglycemia and Hyperglycemia',
    format: 'Action Checklist',
    durationMinutes: 15,
    audience: 'Patients on insulin, sulfonylureas, or glinides',
    summary:
      'Emergency protocol for blood glucose <70 mg/dL: treat with 15g fast-acting carbohydrate, recheck in 15 minutes, repeat if still <70 mg/dL.',
    learningObjectives: [
      'Recognize autonomic and neuroglycopenic symptoms (shakiness, sweating, confusion).',
      'Select true fast-acting carbs (glucose tablets, 4 oz juice) rather than high-fat chocolate.',
    ],
    teachingPoints: [
      'Teach family members or close contacts how and when to administer emergency glucagon.',
      'Always test glucose before driving if taking glucose-lowering medications with hypo risk.',
    ],
    patientTakeaway: '15 grams fast carbs → wait 15 minutes → recheck. Avoid high-fat foods during a low.',
  },
  {
    id: 'mat-hyper-1',
    title: 'Hyperglycemia & Sick-Day Action Plan',
    category: 'Hypoglycemia and Hyperglycemia',
    format: 'Action Checklist',
    durationMinutes: 15,
    audience: 'All diabetes patients',
    summary:
      'Guides fluid hydration, increased glucose monitoring every 2–4 hours during illness, ketone testing for Type 1 / SGLT2i users, and urgent red flags.',
    learningObjectives: [
      'Continue basal insulin during illness even when oral intake is reduced (unless advised otherwise).',
      'Recognize DKA/HHS warning signs: nausea, vomiting, abdominal pain, fruity breath, rapid breathing.',
    ],
    teachingPoints: [
      'Illness hormones raise blood glucose even when eating less.',
      'Seek urgent medical care for persistent vomiting, moderate/large ketones, or inability to keep fluids down.',
    ],
    patientTakeaway: 'Never skip scheduled basal insulin when sick without calling your clinician; stay hydrated and monitor more often.',
  },
  {
    id: 'mat-foot-1',
    title: 'Daily Foot Care & Neuropathy Protection',
    category: 'Foot Care',
    format: 'Hands-On Demonstration',
    durationMinutes: 15,
    audience: 'All diabetes patients, especially those with neuropathy',
    summary:
      'Daily visual inspection routine (using a mirror for soles), seamless socks, closed-toe footwear, lukewarm water testing, and avoiding barefoot walking.',
    learningObjectives: [
      'Inspect tops, soles, heels, and between toes daily for blisters, redness, or cracks.',
      'Avoid home corn removers, heating pads, and walking barefoot indoors or outdoors.',
    ],
    teachingPoints: [
      'Apply moisturizer to dry skin on tops/soles, but never between the toes.',
      'Report any new sore, warmth, swelling, or color change to a clinician promptly.',
    ],
    patientTakeaway: 'Check your feet every evening, protect them in well-fitting shoes, and seek early care for any blister or cut.',
  },
  {
    id: 'mat-complications-1',
    title: 'Preventive Screening Roadmap (Eyes, Kidneys, Heart & Nerves)',
    category: 'Diabetes Complications',
    format: 'Visual Handout',
    durationMinutes: 15,
    audience: 'All diabetes patients',
    summary:
      'Outlines annual dilated retinal exams, UACR & eGFR kidney panels, blood pressure and lipid management, dental checkups, and comprehensive foot exams.',
    learningObjectives: [
      'Track annual screening milestones: dilated eye exam, UACR/eGFR, lipid panel, and foot exam.',
      'Understand how blood pressure and cholesterol control protect kidneys and blood vessels.',
    ],
    teachingPoints: [
      'Early retinopathy and kidney changes rarely cause symptoms—routine screening detects them when most treatable.',
      'Combine glycemic management with BP, lipid, and tobacco cessation support for full risk reduction.',
    ],
    patientTakeaway: 'Keep a yearly prevention checklist—protecting eyes, kidneys, heart, and nerves starts before symptoms appear.',
  },
];
