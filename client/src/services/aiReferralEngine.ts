export interface HospitalLocationData {
  id: string;
  name: string;
  tier: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  availableBeds: number;
  availableIcuBeds: number;
  availableOxygenBeds: number;
  equipment?: string;
}

export interface NearestFacilityRecommendation {
  hospital: HospitalLocationData;
  distanceKm: number;
  matchScore: number;
  hasIcuBeds: boolean;
  reasoning: string[];
}

// Haversine formula to compute distance in km between two GPS coordinates
export function calculateHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export const KARNATAKA_HOSPITALS_GIS: HospitalLocationData[] = [
  {
    id: 'victoria-bengaluru',
    name: 'Victoria Hospital (BMCRI Tertiary Center)',
    tier: 'TERTIARY',
    address: 'Fort Road, Near KR Market, Bengaluru 560002',
    lat: 12.9634,
    lng: 77.5755,
    phone: '+91-80-26701150',
    availableBeds: 240,
    availableIcuBeds: 28,
    availableOxygenBeds: 95,
    equipment: 'CT 128-Slice, MRI 3T, Dialysis, Ventilators'
  },
  {
    id: 'jayadeva-bengaluru',
    name: 'Sri Jayadeva Institute of Cardiology',
    tier: 'TERTIARY',
    address: 'Bannerghatta Road, Jayanagar 9th Block, Bengaluru 560069',
    lat: 12.9172,
    lng: 77.5968,
    phone: '+91-80-22977400',
    availableBeds: 110,
    availableIcuBeds: 18,
    availableOxygenBeds: 62,
    equipment: 'Cath Lab, Cardiac ICU, CT Scanner'
  },
  {
    id: 'kr-hospital-mysuru',
    name: 'K.R. Hospital (MMCRI Mysore Medical College)',
    tier: 'TERTIARY',
    address: 'Irwin Road, Sayyaji Rao Road, Mysuru 570001',
    lat: 12.3125,
    lng: 76.6508,
    phone: '+91-821-2520512',
    availableBeds: 180,
    availableIcuBeds: 15,
    availableOxygenBeds: 74,
    equipment: 'CT 64-Slice, Dialysis Unit, ICU'
  },
  {
    id: 'mims-mandya',
    name: 'Mandya Institute of Medical Sciences (MIMS) Hospital',
    tier: 'TERTIARY',
    address: 'M.C. Road, Mandya Town, Karnataka 571401',
    lat: 12.5234,
    lng: 76.8967,
    phone: '+91-8232-224082',
    availableBeds: 142,
    availableIcuBeds: 12,
    availableOxygenBeds: 48,
    equipment: 'CT 128-Slice, MRI 3T, Cath Lab, Dialysis'
  },
  {
    id: 'gh-maddur',
    name: 'General Hospital Maddur',
    tier: 'CHC',
    address: 'Maddur Main Road, Mandya District 571428',
    lat: 12.5843,
    lng: 77.0465,
    phone: '+91-8232-274025',
    availableBeds: 28,
    availableIcuBeds: 3,
    availableOxygenBeds: 14,
    equipment: 'Digital X-Ray, Oxygen Wards, ECG'
  },
  {
    id: 'wenlock-mangaluru',
    name: 'District Wenlock Hospital Mangaluru',
    tier: 'DISTRICT',
    address: 'Hampankatta, Mangaluru, Dakshina Kannada 575001',
    lat: 12.8702,
    lng: 74.8436,
    phone: '+91-824-2423851',
    availableBeds: 165,
    availableIcuBeds: 14,
    availableOxygenBeds: 58,
    equipment: 'Advanced Ventilators, ICU, CT Scan'
  },
  {
    id: 'kims-hubballi',
    name: 'KIMS Medical College & Hospital Hubballi',
    tier: 'TERTIARY',
    address: 'PB Road, Vidya Nagar, Hubballi, Dharwad 580022',
    lat: 15.3582,
    lng: 75.1415,
    phone: '+91-836-2372222',
    availableBeds: 195,
    availableIcuBeds: 16,
    availableOxygenBeds: 82,
    equipment: 'CT Scanner 64-Slice, ICU, Dialysis'
  },
  {
    id: 'rims-kalaburagi',
    name: 'RIMS Super Specialty Hospital Kalaburagi',
    tier: 'TERTIARY',
    address: 'Sedam Road, Kalaburagi, Karnataka 585105',
    lat: 17.3297,
    lng: 76.8343,
    phone: '+91-8472-278600',
    availableBeds: 130,
    availableIcuBeds: 9,
    availableOxygenBeds: 46,
    equipment: 'CT Scan, Trauma ICU, Dialysis'
  },
  {
    id: 'bims-belagavi',
    name: 'Belagavi Institute of Medical Sciences (BIMS)',
    tier: 'DISTRICT',
    address: 'Dr. B.R. Ambedkar Road, Belagavi 590001',
    lat: 15.8497,
    lng: 74.5086,
    phone: '+91-831-2403123',
    availableBeds: 155,
    availableIcuBeds: 11,
    availableOxygenBeds: 60,
    equipment: 'Trauma Care, X-Ray, Ventilators'
  },
  {
    id: 'sims-shimoga',
    name: 'McGann District Teaching Hospital (SIMS Shimoga)',
    tier: 'DISTRICT',
    address: 'Sagar Road, Shivamogga, Karnataka 577201',
    lat: 13.9299,
    lng: 75.5681,
    phone: '+91-8182-222341',
    availableBeds: 115,
    availableIcuBeds: 8,
    availableOxygenBeds: 42,
    equipment: 'Digital X-Ray, Dialysis, ICU'
  },
  {
    id: 'udupi-district',
    name: 'District Government Hospital Udupi',
    tier: 'DISTRICT',
    address: 'Ajjarkad, Udupi, Karnataka 576101',
    lat: 13.3409,
    lng: 74.7421,
    phone: '+91-820-2520200',
    availableBeds: 62,
    availableIcuBeds: 5,
    availableOxygenBeds: 24,
    equipment: 'ICU, Emergency Ward, X-Ray'
  },
  {
    id: 'phc-basaralu',
    name: 'Primary Health Centre (PHC) Basaralu',
    tier: 'PHC',
    address: 'Basaralu Village, Mandya 571416',
    lat: 12.6288,
    lng: 76.8402,
    phone: '+91-8232-282005',
    availableBeds: 5,
    availableIcuBeds: 0,
    availableOxygenBeds: 2,
    equipment: 'Basic Triage, ECG'
  }
];

export function findNearestCriticalCareHospitals(
  patientLat: number,
  patientLng: number,
  hospitalsList: HospitalLocationData[] = KARNATAKA_HOSPITALS_GIS
): NearestFacilityRecommendation[] {
  const recommendations: NearestFacilityRecommendation[] = hospitalsList.map((h) => {
    const dist = calculateHaversineDistanceKm(patientLat, patientLng, h.lat, h.lng);
    let score = 50;
    const reasoning: string[] = [];

    // Distance scoring
    if (dist < 15) {
      score += 30;
      reasoning.push(`Immediate proximity: ${dist} km away.`);
    } else if (dist < 45) {
      score += 15;
      reasoning.push(`Proximity distance: ${dist} km away.`);
    } else {
      score -= Math.min(30, (dist - 45) * 0.5);
      reasoning.push(`Distance: ${dist} km away.`);
    }

    // ICU Bed Telemetry
    if (h.availableIcuBeds > 0) {
      score += 25;
      reasoning.push(`${h.availableIcuBeds} ICU beds currently free.`);
    } else {
      score -= 20;
      reasoning.push(`No ICU beds available.`);
    }

    // Hospital Tier
    if (h.tier === 'TERTIARY' || h.tier === 'DISTRICT') {
      score += 20;
      reasoning.push(`High tier emergency center (${h.tier}).`);
    }

    return {
      hospital: h,
      distanceKm: dist,
      matchScore: Math.min(99, Math.max(10, Math.round(score))),
      hasIcuBeds: h.availableIcuBeds > 0,
      reasoning
    };
  });

  // Sort by match score descending
  return recommendations.sort((a, b) => b.matchScore - a.matchScore);
}
