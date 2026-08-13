export interface VitalsInput {
  bpSystolic?: number;
  bpDiastolic?: number;
  pulseRate?: number;
  spo2?: number;
  temperatureF?: number;
}

export interface TriageResult {
  urgencyLevel: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED';
  urgencyScore: number;
  suggestedSpecialty: string;
  summaryText: string;
  redFlagsDetected: string[];
  whoImciProtocolsTriggered: string[];
  advisoryNotice: string;
  recommendedActions: string[];
}

const RED_FLAG_KEYWORDS = [
  'chest pain', 'heart attack', 'shortness of breath', 'breathing difficulty',
  'unconscious', 'severe bleeding', 'paralysis', 'stroke', 'seizure',
  'coughing blood', 'severe trauma', 'head injury', 'cyanosis',
  'छाती में दर्द', 'सांस लेने में तकलीफ', 'बेहोश', 'खून', 'दौरा',
  'ಎದೆ ನೋವು', 'ಉಸಿರಾಟದ ತೊಂದರೆ', 'ಅರಿವು ತಪ್ಪುವುದು', 'ರಕ್ತಸ್ರಾವ'
];

const ORANGE_KEYWORDS = [
  'high fever', 'persistent vomiting', 'severe abdominal pain', 'fracture',
  'dehydration', 'intense headache', 'burns',
  'तेज़ बुखार', 'पेट में तेज़ दर्द', 'ಅತಿಯಾದ ಜ್ವರ', 'ಹೊಟ್ಟೆ ನೋವು'
];

const YELLOW_KEYWORDS = [
  'moderate fever', 'cough', 'cold', 'joint pain', 'skin rash', 'diarrhea',
  'dizziness', 'earache', 'throat pain', 'बुखार', 'ખાંસી', 'ಕೆಮ್ಮು', 'ಸೀತ'
];

export function calculateAITriage(symptoms: string, vitals?: VitalsInput, language: string = 'en'): TriageResult {
  const textLower = symptoms.toLowerCase();
  const redFlags: string[] = [];
  const whoProtocols: string[] = [];
  let score = 20;

  // 1. WHO / IMCI Protocol Evaluation
  if (textLower.includes('breath') || textLower.includes('chest') || (vitals?.spo2 && vitals.spo2 < 92)) {
    whoProtocols.push('WHO IMCI Respiratory Distress Protocol (Class I)');
  }
  if (textLower.includes('vomit') || textLower.includes('diarrhea') || textLower.includes('dehydrat')) {
    whoProtocols.push('WHO IMCI Severe Dehydration & Fluid Protocol');
  }
  if (textLower.includes('fever') && (textLower.includes('neck') || textLower.includes('chills'))) {
    whoProtocols.push('WHO IMCI High Risk Fever & Endemic Infection Protocol');
  }

  for (const kw of RED_FLAG_KEYWORDS) {
    if (textLower.includes(kw.toLowerCase())) {
      redFlags.push(kw);
      score += 40;
    }
  }

  for (const kw of ORANGE_KEYWORDS) {
    if (textLower.includes(kw.toLowerCase())) {
      score += 25;
    }
  }

  for (const kw of YELLOW_KEYWORDS) {
    if (textLower.includes(kw.toLowerCase())) {
      score += 10;
    }
  }

  if (vitals) {
    if (vitals.spo2 && vitals.spo2 < 90) {
      redFlags.push(`Critically low SpO2: ${vitals.spo2}%`);
      whoProtocols.push('WHO Oxygenation Emergency Protocol (SpO2 < 90%)');
      score += 35;
    } else if (vitals.spo2 && vitals.spo2 < 94) {
      score += 15;
    }

    if (vitals.pulseRate && (vitals.pulseRate > 120 || vitals.pulseRate < 45)) {
      redFlags.push(`Abnormal pulse rate: ${vitals.pulseRate} bpm`);
      score += 20;
    }

    if (vitals.bpSystolic && (vitals.bpSystolic > 180 || vitals.bpSystolic < 85)) {
      redFlags.push(`Critical Blood Pressure: ${vitals.bpSystolic} mmHg`);
      whoProtocols.push('WHO Hypertensive Emergency Protocol');
      score += 25;
    }
  }

  score = Math.min(100, Math.max(5, score));

  let urgencyLevel: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' = 'GREEN';
  let suggestedSpecialty = 'General Medicine / Primary Care';
  const recommendedActions: string[] = [];

  if (score >= 80 || redFlags.length >= 2) {
    urgencyLevel = 'RED';
    suggestedSpecialty = textLower.includes('chest') || textLower.includes('heart') ? 'Cardiology & Intensive Care' : 'Emergency & Trauma Specialist';
    recommendedActions.push('Immediate emergency evaluation required per WHO IMCI Emergency triage guidelines.');
    recommendedActions.push('Initiate automated hospital referral with ICU/Ventilator check.');
    recommendedActions.push('Dispatch 108 Arogya Kavacha Emergency Ambulance.');
  } else if (score >= 60) {
    urgencyLevel = 'ORANGE';
    suggestedSpecialty = 'Internal Medicine / Critical Care';
    recommendedActions.push('Priority doctor consultation within 30 minutes.');
    recommendedActions.push('Prepare basic diagnostic lab tests (ECG, CBC).');
  } else if (score >= 35) {
    urgencyLevel = 'YELLOW';
    suggestedSpecialty = 'General Physician';
    recommendedActions.push('Standard OPD queue appointment.');
    recommendedActions.push('Monitor vitals and hydration.');
  } else {
    urgencyLevel = 'GREEN';
    suggestedSpecialty = 'Primary Health Worker (ASHA/ANM)';
    recommendedActions.push('Routine consultation and symptom monitoring.');
    recommendedActions.push('Hydration, rest, and prescribed OTC medication.');
  }

  const advisoryNotice = 'DISCLAIMER: This AI assessment follows WHO/IMCI decision protocols for clinical triage prioritization and guidance only. Final diagnosis and care decisions belong to certified medical doctors.';

  const summaryText = `Patient presents symptoms: "${symptoms}". AI calculated severity score is ${score}/100 (${urgencyLevel} status). ${
    redFlags.length > 0 ? `Red flag triggers: ${redFlags.join(', ')}.` : 'No critical red-flags detected.'
  }`;

  return {
    urgencyLevel,
    urgencyScore: score,
    suggestedSpecialty,
    summaryText,
    redFlagsDetected: redFlags,
    whoImciProtocolsTriggered: whoProtocols,
    advisoryNotice,
    recommendedActions
  };
}
