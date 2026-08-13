export interface AmbulanceUnit {
  id: string;
  code: string;
  type: 'ALS (Advanced Life Support - Ventilator)' | 'BLS (Basic Life Support)' | 'Neonatal ICU Ambulance' | 'Cardiac Emergency Ambulance';
  stationName: string;
  district: string;
  driverName: string;
  driverPhone: string;
  lat: number;
  lng: number;
  isAvailable: boolean;
  distanceKm?: number;
  etaMins?: number;
}

export interface AmbulanceDispatchStatus {
  dispatchId: string;
  ambulance: AmbulanceUnit;
  patientName: string;
  patientPhone: string;
  destinationHospital: string;
  status: 'DISPATCHED' | 'EN_ROUTE' | 'ARRIVED_AT_PATIENT' | 'IN_TRANSIT_TO_HOSPITAL' | 'COMPLETED';
  dispatchedAt: string;
  etaMinutes: number;
}

export function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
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

export const KARNATAKA_108_AMBULANCE_FLEET: AmbulanceUnit[] = [
  {
    id: 'amb-108-mims',
    code: '108-KA-MANDYA-01',
    type: 'ALS (Advanced Life Support - Ventilator)',
    stationName: '108 Station - MIMS Hospital Mandya',
    district: 'Mandya',
    driverName: 'Ramesh Gowda',
    driverPhone: '+91-98450-10801',
    lat: 12.5234,
    lng: 76.8967,
    isAvailable: true
  },
  {
    id: 'amb-108-maddur',
    code: '108-KA-MADDUR-02',
    type: 'BLS (Basic Life Support)',
    stationName: '108 Station - Maddur General Hospital',
    district: 'Mandya',
    driverName: 'Siddaraju M.',
    driverPhone: '+91-98450-10802',
    lat: 12.5843,
    lng: 77.0465,
    isAvailable: true
  },
  {
    id: 'amb-108-victoria',
    code: '108-KA-BLR-09',
    type: 'ALS (Advanced Life Support - Ventilator)',
    stationName: '108 Station - Victoria Hospital Bengaluru',
    district: 'Bengaluru Urban',
    driverName: 'Kumar V.',
    driverPhone: '+91-98450-10809',
    lat: 12.9634,
    lng: 77.5755,
    isAvailable: true
  },
  {
    id: 'amb-108-jayadeva',
    code: '108-KA-BLR-12',
    type: 'Cardiac Emergency Ambulance',
    stationName: '108 Cardiac Unit - Jayadeva Institute Bengaluru',
    district: 'Bengaluru Urban',
    driverName: 'Prashanth B.',
    driverPhone: '+91-98450-10812',
    lat: 12.9172,
    lng: 77.5968,
    isAvailable: true
  },
  {
    id: 'amb-108-mysore',
    code: '108-KA-MYS-04',
    type: 'ALS (Advanced Life Support - Ventilator)',
    stationName: '108 Station - K.R. Hospital Mysuru',
    district: 'Mysuru',
    driverName: 'Mahadevaswamy K.',
    driverPhone: '+91-98450-10804',
    lat: 12.3125,
    lng: 76.6508,
    isAvailable: true
  },
  {
    id: 'amb-108-mangalore',
    code: '108-KA-DK-07',
    type: 'ALS (Advanced Life Support - Ventilator)',
    stationName: '108 Station - Wenlock Hospital Mangaluru',
    district: 'Dakshina Kannada',
    driverName: 'Shekhar Shetty',
    driverPhone: '+91-98450-10807',
    lat: 12.8702,
    lng: 74.8436,
    isAvailable: true
  },
  {
    id: 'amb-108-hubballi',
    code: '108-KA-DHD-05',
    type: 'ALS (Advanced Life Support - Ventilator)',
    stationName: '108 Station - KIMS Hospital Hubballi',
    district: 'Dharwad',
    driverName: 'Basavaraj Patil',
    driverPhone: '+91-98450-10805',
    lat: 15.3582,
    lng: 75.1415,
    isAvailable: true
  },
  {
    id: 'amb-108-kalaburagi',
    code: '108-KA-KLB-03',
    type: 'BLS (Basic Life Support)',
    stationName: '108 Station - RIMS Hospital Kalaburagi',
    district: 'Kalaburagi',
    driverName: 'Sharanappa H.',
    driverPhone: '+91-98450-10803',
    lat: 17.3297,
    lng: 76.8343,
    isAvailable: true
  },
  {
    id: 'amb-108-belagavi',
    code: '108-KA-BGM-06',
    type: 'ALS (Advanced Life Support - Ventilator)',
    stationName: '108 Station - BIMS Hospital Belagavi',
    district: 'Belagavi',
    driverName: 'Santosh Naik',
    driverPhone: '+91-98450-10806',
    lat: 15.8497,
    lng: 74.5086,
    isAvailable: true
  },
  {
    id: 'amb-108-shimoga',
    code: '108-KA-SMG-08',
    type: 'BLS (Basic Life Support)',
    stationName: '108 Station - McGann Hospital Shimoga',
    district: 'Shivamogga',
    driverName: 'Ganeshappa N.',
    driverPhone: '+91-98450-10808',
    lat: 13.9299,
    lng: 75.5681,
    isAvailable: true
  },
  {
    id: 'amb-108-basaralu',
    code: '108-KA-MANDYA-08',
    type: 'BLS (Basic Life Support)',
    stationName: '108 Station - PHC Basaralu',
    district: 'Mandya',
    driverName: 'Venkatachala G.',
    driverPhone: '+91-98450-10888',
    lat: 12.6288,
    lng: 76.8402,
    isAvailable: true
  }
];

export function findNearbyAmbulances(patientLat: number, patientLng: number): AmbulanceUnit[] {
  const units: AmbulanceUnit[] = KARNATAKA_108_AMBULANCE_FLEET.map((amb) => {
    const dist = calculateDistanceKm(patientLat, patientLng, amb.lat, amb.lng);
    const eta = Math.max(3, Math.round((dist / 40) * 60)); // 40 km/h ambulance speed
    return {
      ...amb,
      distanceKm: dist,
      etaMins: eta
    };
  });

  return units.sort((a, b) => (a.distanceKm || 0) - (b.distanceKm || 0));
}
