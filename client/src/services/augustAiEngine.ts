import { calculateAITriage, TriageResult, VitalsInput } from './aiTriageEngine';

export interface AugustFollowUpQuestion {
  id: string;
  question: string;
  options: { label: string; value: string; riskScore: number }[];
}

export interface CompletePatientConditionProfile {
  chiefComplaint: string;
  duration: string;
  severityLevel: string;
  associatedSymptoms: string[];
  vitals?: VitalsInput;
  chronicConditions?: string;
  triageResult: TriageResult;
  whoImciCategory: string;
  personalizedAdvice: string[];
  urgencyLevel: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED';
}

export function generateAugustFollowUpQuestions(initialSymptom: string): AugustFollowUpQuestion[] {
  const textLower = initialSymptom.toLowerCase();
  const questions: AugustFollowUpQuestion[] = [];

  // Question 1: Onset & Duration
  questions.push({
    id: 'q_duration',
    question: 'How long have you been experiencing these symptoms?',
    options: [
      { label: 'Started today (< 24 hours)', value: 'Started today (< 24 hours)', riskScore: 15 },
      { label: '2 to 3 days', value: '2 to 3 days', riskScore: 10 },
      { label: 'More than a week', value: 'More than a week', riskScore: 20 },
      { label: 'Chronic (Sudden worsening)', value: 'Sudden worsening of chronic symptom', riskScore: 25 }
    ]
  });

  // Question 2: Pain & Symptom Severity
  questions.push({
    id: 'q_severity',
    question: 'How would you rate the severity of your symptom/pain on a scale of 1-10?',
    options: [
      { label: 'Mild (1 - 3)', value: 'Mild (1-3)', riskScore: 5 },
      { label: 'Moderate (4 - 6)', value: 'Moderate (4-6)', riskScore: 15 },
      { label: 'Severe (7 - 8)', value: 'Severe (7-8)', riskScore: 30 },
      { label: 'Unbearable / Severe Pain (9 - 10)', value: 'Unbearable (9-10)', riskScore: 40 }
    ]
  });

  // Question 3: Associated Red-Flag Probing
  if (textLower.includes('chest') || textLower.includes('breath') || textLower.includes('heart')) {
    questions.push({
      id: 'q_associated',
      question: 'Do you have any of the following accompanying symptoms?',
      options: [
        { label: 'Radiating pain to jaw/left arm', value: 'Pain radiating to arm/jaw', riskScore: 35 },
        { label: 'Sweating & Dizziness', value: 'Profuse sweating & dizziness', riskScore: 30 },
        { label: 'Difficulty breathing while resting', value: 'Dyspnea at rest', riskScore: 35 },
        { label: 'None of the above', value: 'None of the above', riskScore: 0 }
      ]
    });
  } else if (textLower.includes('fever') || textLower.includes('cough') || textLower.includes('cold')) {
    questions.push({
      id: 'q_associated',
      question: 'Are you experiencing any of these additional symptoms?',
      options: [
        { label: 'High fever with stiff neck / chills', value: 'High fever with stiff neck', riskScore: 30 },
        { label: 'Shortness of breath or rapid breathing', value: 'Rapid breathing', riskScore: 25 },
        { label: 'Persistent vomiting & unable to take fluids', value: 'Persistent vomiting', riskScore: 20 },
        { label: 'Mild body ache & nasal congestion', value: 'Mild body ache', riskScore: 5 }
      ]
    });
  } else {
    questions.push({
      id: 'q_associated',
      question: 'Are there any associated physical signs?',
      options: [
        { label: 'Dizziness, confusion, or weakness', value: 'Dizziness & weakness', riskScore: 20 },
        { label: 'Nausea or loss of appetite', value: 'Nausea', riskScore: 10 },
        { label: 'Swelling or inflammation', value: 'Swelling', riskScore: 15 },
        { label: 'No other symptoms', value: 'No associated signs', riskScore: 0 }
      ]
    });
  }

  return questions;
}

export function synthesizeAugustCompleteCondition(
  initialSymptom: string,
  answers: Record<string, string>,
  vitals?: VitalsInput,
  chronicConditions?: string,
  language: string = 'en'
): CompletePatientConditionProfile {
  const duration = answers['q_duration'] || 'Recent onset';
  const severityLevel = answers['q_severity'] || 'Moderate';
  const associated = answers['q_associated'] ? [answers['q_associated']] : [];

  const combinedText = `${initialSymptom}. Duration: ${duration}. Severity: ${severityLevel}. Associated symptoms: ${associated.join(', ')}. Medical History: ${chronicConditions || 'None'}`;

  const triageResult = calculateAITriage(combinedText, vitals, language);

  let whoImciCategory = 'WHO Standard Primary Triage Protocol';
  if (triageResult.urgencyLevel === 'RED') {
    whoImciCategory = 'WHO IMCI Class I Emergency Critical Protocol';
  } else if (triageResult.urgencyLevel === 'ORANGE') {
    whoImciCategory = 'WHO IMCI Priority High Risk Care Protocol';
  } else if (triageResult.urgencyLevel === 'YELLOW') {
    whoImciCategory = 'WHO IMCI Outpatient PHC OPD Protocol';
  }

  const personalizedAdvice: string[] = [];
  if (triageResult.urgencyLevel === 'RED') {
    personalizedAdvice.push('CRITICAL: Patient condition requires immediate emergency room evaluation.');
    personalizedAdvice.push('Dispatch 108 Arogya Kavacha emergency ambulance or proceed to nearest tertiary medical hospital immediately.');
    personalizedAdvice.push('Keep patient in a comfortable position, monitor SpO2 and pulse continuously.');
  } else if (triageResult.urgencyLevel === 'ORANGE') {
    personalizedAdvice.push('HIGH RISK: Priority doctor consultation required within 30 minutes.');
    personalizedAdvice.push('Prepare basic diagnostic tests (ECG, Blood pressure monitoring, CBC).');
    personalizedAdvice.push('Avoid strenuous activity and stay hydrated.');
  } else if (triageResult.urgencyLevel === 'YELLOW') {
    personalizedAdvice.push('MODERATE: Book OPD token at nearest PHC / CHC for consultation today.');
    personalizedAdvice.push('Maintain hydration, rest, and monitor temperature/vitals every 4 hours.');
  } else {
    personalizedAdvice.push('PRIMARY CARE: Follow-up with frontline ASHA / ANM health worker for routine care.');
    personalizedAdvice.push('Adequate rest, oral fluids, and prescribed OTC medication compliance.');
  }

  return {
    chiefComplaint: initialSymptom,
    duration,
    severityLevel,
    associatedSymptoms: associated,
    vitals,
    chronicConditions,
    triageResult,
    whoImciCategory,
    personalizedAdvice,
    urgencyLevel: triageResult.urgencyLevel
  };
}
