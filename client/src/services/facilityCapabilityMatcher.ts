export interface RequiredServicesExtraction {
  requiredServices: string[];
  serviceLabels: { [key: string]: string };
  isEmergencyRequired: boolean;
}

export interface MatchedFacilityResult {
  facilityId: string;
  facilityName: string;
  facilityType: string;
  address: string;
  distanceKm: number;
  travelTimeMins: number;
  phone: string;
  photoUrl: string;
  icuBeds: number;
  availableIcuBeds: number;
  totalBeds: number;
  availableBeds: number;
  matchScore: number; // 0 - 100%
  matchingCapabilities: string[];
  missingCapabilities: string[];
  unverifiedCapabilities: string[];
  recommendationReason: string;
  rank: number;
  isBestRecommended: boolean;
}

// Service key mapping
const SERVICE_LABELS: { [key: string]: string } = {
  emergencyCare: 'Emergency Care',
  oxygenSupport: 'Oxygen Support',
  ecg: 'ECG Diagnostic',
  icu: 'ICU Unit',
  pediatrics: 'Pediatric Care',
  obstetrics: 'Obstetrics / Maternity',
  ctScanner: 'CT Scanner',
  xray: 'X-Ray Diagnostic',
  physician: 'Physician / GDMO',
  bloodBank: 'Blood Bank'
};

export function extractRequiredServices(
  symptoms: string[],
  freeText: string,
  vitals: { spo2?: number; bpSystolic?: number; pulseRate?: number; bodyTemp?: number }
): RequiredServicesExtraction {
  const text = (symptoms.join(' ') + ' ' + freeText).toLowerCase();
  const required: string[] = [];

  let isEmergencyRequired = false;

  // Emergency Care check
  if (
    text.includes('chest') ||
    text.includes('breath') ||
    text.includes('unconscious') ||
    text.includes('stroke') ||
    text.includes('bleeding') ||
    text.includes('injury') ||
    (vitals.spo2 && vitals.spo2 < 92) ||
    (vitals.bpSystolic && vitals.bpSystolic > 160)
  ) {
    required.push('emergencyCare');
    isEmergencyRequired = true;
  }

  // Oxygen Support check
  if (text.includes('breath') || text.includes('shortness') || text.includes('choking') || (vitals.spo2 && vitals.spo2 < 94)) {
    required.push('oxygenSupport');
  }

  // ECG check
  if (text.includes('chest') || text.includes('heart') || text.includes('cardiac') || text.includes('arm pain') || (vitals.pulseRate && vitals.pulseRate > 110)) {
    required.push('ecg');
  }

  // ICU check
  if (text.includes('unconscious') || text.includes('stroke') || (vitals.spo2 && vitals.spo2 < 90) || (vitals.bpSystolic && vitals.bpSystolic > 170)) {
    required.push('icu');
  }

  // Obstetrics check
  if (text.includes('pregnancy') || text.includes('maternity') || text.includes('labor') || text.includes('pregnant')) {
    required.push('obstetrics');
  }

  // X-Ray check
  if (text.includes('injury') || text.includes('fracture') || text.includes('bone') || text.includes('fall')) {
    required.push('xray');
  }

  // Always require Physician
  required.push('physician');

  return {
    requiredServices: Array.from(new Set(required)),
    serviceLabels: SERVICE_LABELS,
    isEmergencyRequired
  };
}

export function matchAndRankFacilities(
  requiredServices: string[],
  userCoords = { lat: 12.5234, lng: 76.8967 }
): MatchedFacilityResult[] {
  // Application's existing healthcare facility dataset
  const facilitiesDataset = [
    {
      id: 'mims-mandya',
      name: 'Mandya Institute of Medical Sciences (MIMS) Hospital',
      type: 'Tertiary Medical College & Hospital',
      address: 'MIMS Campus, District Hospital Road, Mandya',
      distanceKm: 1.8,
      travelTimeMins: 5,
      phone: '+91 8232 220555',
      photoUrl: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=400&q=80',
      icuBeds: 20,
      availableIcuBeds: 12,
      totalBeds: 350,
      availableBeds: 142,
      capabilities: ['emergencyCare', 'oxygenSupport', 'ecg', 'icu', 'pediatrics', 'obstetrics', 'ctScanner', 'xray', 'physician', 'bloodBank']
    },
    {
      id: 'aims-nagamangala',
      name: 'Adichunchanagiri Institute of Medical Sciences (AIMS)',
      type: 'Super Specialty Teaching Hospital',
      address: 'BG Nagara, Nagamangala Taluk, Mandya',
      distanceKm: 14.5,
      travelTimeMins: 22,
      phone: '+91 8234 287433',
      photoUrl: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=400&q=80',
      icuBeds: 15,
      availableIcuBeds: 8,
      totalBeds: 250,
      availableBeds: 98,
      capabilities: ['emergencyCare', 'oxygenSupport', 'ecg', 'icu', 'pediatrics', 'ctScanner', 'xray', 'physician']
    },
    {
      id: 'district-hosp-mandya',
      name: 'District Government General Hospital Mandya',
      type: 'District Hospital',
      address: 'MC Road, Mandya District Headquarters',
      distanceKm: 2.4,
      travelTimeMins: 8,
      phone: '+91 8232 222100',
      photoUrl: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=400&q=80',
      icuBeds: 10,
      availableIcuBeds: 5,
      totalBeds: 150,
      availableBeds: 45,
      capabilities: ['emergencyCare', 'oxygenSupport', 'ecg', 'pediatrics', 'obstetrics', 'xray', 'physician']
    },
    {
      id: 'chc-nagamangala',
      name: 'Community Health Centre (CHC) Nagamangala',
      type: 'Community Health Centre (CHC)',
      address: 'Main Road, Nagamangala, Mandya District',
      distanceKm: 6.2,
      travelTimeMins: 14,
      phone: '+91 8234 286221',
      photoUrl: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=400&q=80',
      icuBeds: 2,
      availableIcuBeds: 1,
      totalBeds: 30,
      availableBeds: 12,
      capabilities: ['oxygenSupport', 'ecg', 'xray', 'physician']
    },
    {
      id: 'phc-basaralu',
      name: 'Primary Health Centre (PHC) Basaralu',
      type: 'Primary Health Centre (PHC)',
      address: 'PHC Campus, Basaralu Village, Mandya',
      distanceKm: 1.1,
      travelTimeMins: 4,
      phone: '+91 8232 245100',
      photoUrl: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=400&q=80',
      icuBeds: 0,
      availableIcuBeds: 0,
      totalBeds: 6,
      availableBeds: 4,
      capabilities: ['physician']
    }
  ];

  const matched = facilitiesDataset.map((fac) => {
    const matchingCaps = requiredServices.filter((req) => fac.capabilities.includes(req));
    const missingCaps = requiredServices.filter((req) => !fac.capabilities.includes(req));
    const unverifiedCaps: string[] = [];

    // Calculate capability match ratio
    const reqCount = requiredServices.length || 1;
    const capabilityScore = (matchingCaps.length / reqCount) * 70; // 70% weight on capabilities

    // Distance score: closer is better (30% weight)
    const distanceScore = Math.max(0, 30 - fac.distanceKm * 1.2);

    const matchScore = Math.min(100, Math.round(capabilityScore + distanceScore));

    // Construct explanation of why selected
    const matchingLabels = matchingCaps.map((c) => SERVICE_LABELS[c] || c).join(', ');
    const reasonText = matchingCaps.length === reqCount
      ? `Recommended because this facility provides all ${matchingCaps.length} required capabilities (${matchingLabels}) for the current assessment and is within ${fac.distanceKm} km.`
      : `Provides ${matchingCaps.length} of ${reqCount} required capabilities (${matchingLabels}). Located ${fac.distanceKm} km away (${fac.travelTimeMins} min drive).`;

    return {
      facilityId: fac.id,
      facilityName: fac.name,
      facilityType: fac.type,
      address: fac.address,
      distanceKm: fac.distanceKm,
      travelTimeMins: fac.travelTimeMins,
      phone: fac.phone,
      photoUrl: fac.photoUrl,
      icuBeds: fac.icuBeds,
      availableIcuBeds: fac.availableIcuBeds,
      totalBeds: fac.totalBeds,
      availableBeds: fac.availableBeds,
      matchScore,
      matchingCapabilities: matchingCaps.map((c) => SERVICE_LABELS[c] || c),
      missingCapabilities: missingCaps.map((c) => SERVICE_LABELS[c] || c),
      unverifiedCapabilities: unverifiedCaps,
      recommendationReason: reasonText,
      rank: 1,
      isBestRecommended: false
    };
  });

  // Sort by match score descending, then distance ascending
  matched.sort((a, b) => b.matchScore - a.matchScore || a.distanceKm - b.distanceKm);

  // Assign ranks
  matched.forEach((item, index) => {
    item.rank = index + 1;
    item.isBestRecommended = index === 0;
  });

  return matched;
}
