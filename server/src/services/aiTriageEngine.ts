export interface VitalsInput {
  bpSystolic?: number;
  bpDiastolic?: number;
  pulseRate?: number;
  spo2?: number;
  temperatureF?: number;
}

export interface TriageResult {
  urgencyLevel: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED';
  urgencyScore: number; // 0 to 100
  suggestedSpecialty: string;
  summaryText: string;
  redFlagsDetected: string[];
  advisoryNotice: string;
  recommendedActions: string[];
}

const RED_FLAG_KEYWORDS = [
  'chest pain', 'heart attack', 'shortness of breath', 'breathing difficulty',
  'unconscious', 'severe bleeding', 'paralysis', 'stroke', 'seizure',
  'coughing blood', 'severe trauma', 'head injury', 'cyanosis',
  // Multilingual key terms (Hindi, Bengali, Marathi, etc.)
  'छाती में दर्द', 'सांस लेने में तकलीफ', 'बेहोश', 'खून', 'दौरा',
  'বুকে ব্যথা', 'শ্বাসকষ্ট', 'অজ্ঞান', 'ছাতীত বিষ', 'শ্বাসকষ্ট'
];

const ORANGE_KEYWORDS = [
  'high fever', 'persistent vomiting', 'severe abdominal pain', 'fracture',
  'sp02 drop', 'dehydration', 'intense headache', 'burns',
  'तेज़ बुखार', 'पेट में तेज़ दर्द', 'ઉલટી', 'জ্বর', 'হঠাৎ মাথা ঘোরা'
];

const YELLOW_KEYWORDS = [
  'moderate fever', 'cough', 'cold', 'joint pain', 'skin rash', 'diarrhea',
  'dizziness', 'earache', 'throat pain', 'बुखार', 'खांसी', 'दर्द'
];

export function calculateAITriage(symptoms: string, vitals?: VitalsInput, language: string = 'en'): TriageResult {
  const textLower = symptoms.toLowerCase();
  const redFlags: string[] = [];
  let score = 20; // baseline score

  // 1. Keyword analysis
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

  // 2. Vitals analysis
  if (vitals) {
    if (vitals.spo2 && vitals.spo2 < 90) {
      redFlags.push(`Critically low SpO2: ${vitals.spo2}%`);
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
      score += 25;
    }

    if (vitals.temperatureF && vitals.temperatureF > 103) {
      score += 20;
    }
  }

  // Cap score at 100
  score = Math.min(100, Math.max(5, score));

  // Determine urgency level
  let urgencyLevel: 'GREEN' | 'YELLOW' | 'ORANGE' | 'RED' = 'GREEN';
  let suggestedSpecialty = 'General Medicine / Primary Care';
  const recommendedActions: string[] = [];

  if (score >= 80 || redFlags.length >= 2) {
    urgencyLevel = 'RED';
    suggestedSpecialty = textLower.includes('chest') || textLower.includes('heart') ? 'Cardiology & Intensive Care' : 'Emergency & Trauma Specialist';
    recommendedActions.push('Immediate emergency evaluation required.');
    recommendedActions.push('Initiate automated hospital referral with ICU/Ventilator check.');
    recommendedActions.push('Dispatch/Alert nearest ambulance services.');
  } else if (score >= 60) {
    urgencyLevel = 'ORANGE';
    suggestedSpecialty = 'Internal Medicine / Critical Care';
    recommendedActions.push('Priority doctor consultation within 30 minutes.');
    recommendedActions.push('Prepare basic diagnostic lab tests (ECG, CBC).');
  } else if (score >= 35) {
    urgencyLevel = 'YELLOW';
    suggestedSpecialty = 'General Physician';
    recommendedActions.push('Standard OPD queue appointment.');
    recommendedActions.push('Monitor vitals and hydrations.');
  } else {
    urgencyLevel = 'GREEN';
    suggestedSpecialty = 'Primary Health Worker / Tele-consultant';
    recommendedActions.push('Routine consultation and symptom monitoring.');
    recommendedActions.push('Hydration, rest, and prescribed OTC medication.');
  }

  const advisoryNotice = 'DISCLAIMER: This AI assessment is for clinical triage prioritization and initial guidance only. Final diagnosis and care decisions must be made by a certified medical practitioner.';

  const summaryText = `Patient presents symptoms: "${symptoms}". AI calculated severity score is ${score}/100 (${urgencyLevel} status). ${
    redFlags.length > 0 ? `Red flag triggers: ${redFlags.join(', ')}.` : 'No critical red-flags detected.'
  }`;

  return {
    urgencyLevel,
    urgencyScore: score,
    suggestedSpecialty,
    summaryText,
    redFlagsDetected: redFlags,
    advisoryNotice,
    recommendedActions
  };
}
