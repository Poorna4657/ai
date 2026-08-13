export interface ReferralIntelligenceResult {
  referralScore: number; // 0 - 100
  riskLevel: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW';
  recommendedAction: string;
  destinationHospital: string;
  destinationCategory: string;
  reason: string;
  transportInfo: string;
  ambulanceId: string;
  ambulanceEtaMins: number;
  expectedTravelTimeMins: number;
  receivingFacilityNotified: boolean;
  whoProtocolCode: string;
  matchedSpecialists: string[];
}

export function calculateReferralIntelligence(
  symptoms: string,
  vitals?: { spo2?: number; bpSystolic?: number; pulseRate?: number },
  userAge: number = 45,
  isPediatricOrMaternal: boolean = false
): ReferralIntelligenceResult {
  const sLower = symptoms.toLowerCase();

  let score = 30;
  let riskLevel: 'CRITICAL' | 'HIGH' | 'MODERATE' | 'LOW' = 'LOW';
  let recommendedAction = 'Routine OPD Consultation within 24-48 hours';
  let destinationHospital = 'Primary Health Centre (PHC) Basaralu';
  let destinationCategory = 'Primary Health Centre (PHC)';
  let reason = 'Stable vitals; primary wellness consultation and medication prescription';
  let transportInfo = 'Patient self-transport or local auto/bus';
  let ambulanceId = 'N/A (Self Transport)';
  let ambulanceEtaMins = 0;
  let expectedTravelTimeMins = 8;
  let whoProtocolCode = 'WHO IMCI Class IV - Low Priority';
  let matchedSpecialists = ['General Duty Medical Officer', 'Community Health Officer'];

  // Check critical red flags
  const isCriticalChest = sLower.includes('chest') || sLower.includes('heart') || sLower.includes('cardiac') || sLower.includes('arm pain');
  const isCriticalBreath = sLower.includes('breath') || sLower.includes('breathing') || sLower.includes('shortness') || sLower.includes('choking') || sLower.includes('pneumonia');
  const isCriticalNeuro = sLower.includes('unconscious') || sLower.includes('seizure') || sLower.includes('stroke') || sLower.includes('paralysis') || sLower.includes('fainted');
  const isLowSpo2 = vitals?.spo2 !== undefined && vitals.spo2 < 90;
  const isHighBp = vitals?.bpSystolic !== undefined && vitals.bpSystolic > 160;

  if (isCriticalChest || isCriticalNeuro || isLowSpo2) {
    score = Math.max(88, Math.min(99, 88 + (isLowSpo2 ? 8 : 4) + (isHighBp ? 3 : 0)));
    riskLevel = 'CRITICAL';
    recommendedAction = 'Refer IMMEDIATELY within 30-60 minutes to ICU / Emergency Care';
    destinationHospital = 'Mandya Institute of Medical Sciences (MIMS) Teaching Hospital';
    destinationCategory = 'Tertiary Medical College & ICU Hospital';
    reason = 'Oxygen support available (48 free beds) + ICU & Cardiology department active';
    transportInfo = '108 Arogya Kavacha Ambulance #12 assigned';
    ambulanceId = 'KA-11-G-1082 (Ambulance #12)';
    ambulanceEtaMins = 14;
    expectedTravelTimeMins = 22;
    whoProtocolCode = 'WHO IMCI Class I - Emergency Critical Escalation';
    matchedSpecialists = ['Dr. Venkatesh Rao (Chief Cardiologist)', 'Dr. Sunita M (ICU Intensivist)'];
  } else if (isCriticalBreath || isHighBp || isPediatricOrMaternal || sLower.includes('fever') && sLower.includes('severe')) {
    score = Math.max(68, Math.min(85, 68 + (sLower.includes('fever') ? 8 : 4)));
    riskLevel = 'HIGH';
    recommendedAction = 'Refer within 60 minutes for Specialist Doctor Evaluation';
    destinationHospital = 'District Government General Hospital Mandya';
    destinationCategory = 'District Teaching Hospital & Specialist Clinic';
    reason = 'Oxygen support available + Pediatric & Internal Medicine departments operational';
    transportInfo = '108 Arogya Kavacha Ambulance #08 estimated 18 min away';
    ambulanceId = 'KA-11-G-1088 (Ambulance #08)';
    ambulanceEtaMins = 18;
    expectedTravelTimeMins = 35;
    whoProtocolCode = 'WHO IMCI Class II - High Priority Specialist Referral';
    matchedSpecialists = ['Dr. Manjunath Swamy (Pediatrician)', 'Dr. Ramesh Kumar (Pulmonologist)'];
  } else if (sLower.includes('fever') || sLower.includes('cough') || sLower.includes('abdominal') || sLower.includes('pain')) {
    score = 48;
    riskLevel = 'MODERATE';
    recommendedAction = 'Refer within today for OPD Diagnostics & ECG/X-Ray Lab Test';
    destinationHospital = 'Community Health Centre (CHC) Nagamangala';
    destinationCategory = 'Community Health Centre (CHC)';
    reason = 'Outpatient consultation available + Diagnostic ECG & X-Ray Lab active';
    transportInfo = 'Local transport / CHC Shuttle';
    ambulanceId = 'N/A';
    ambulanceEtaMins = 0;
    expectedTravelTimeMins = 15;
    whoProtocolCode = 'WHO IMCI Class III - Moderate Outpatient Care';
    matchedSpecialists = ['Senior Medical Officer', 'Lab Diagnostic Technician'];
  }

  return {
    referralScore: score,
    riskLevel,
    recommendedAction,
    destinationHospital,
    destinationCategory,
    reason,
    transportInfo,
    ambulanceId,
    ambulanceEtaMins,
    expectedTravelTimeMins,
    receivingFacilityNotified: true,
    whoProtocolCode,
    matchedSpecialists
  };
}
