import { describe, it, expect } from 'vitest';
import { calculateAITriage } from '../services/aiTriageEngine';
import { recommendReferralHospitals } from '../services/aiReferralEngine';

describe('MediSetu AI Triage Engine Tests', () => {
  it('should categorize severe chest pain and low SpO2 as RED urgency', () => {
    const result = calculateAITriage(
      'Patient has severe chest pain radiating to arm and breathing difficulty',
      { spo2: 88, pulseRate: 115, bpSystolic: 160 }
    );

    expect(result.urgencyLevel).toBe('RED');
    expect(result.urgencyScore).toBeGreaterThanOrEqual(80);
    expect(result.redFlagsDetected.length).toBeGreaterThan(0);
    expect(result.advisoryNotice).toContain('DISCLAIMER');
  });

  it('should categorize mild fever and cough as GREEN or YELLOW urgency', () => {
    const result = calculateAITriage('Mild cold, slight cough for 1 day', { spo2: 98, temperatureF: 99.1 });

    expect(['GREEN', 'YELLOW']).toContain(result.urgencyLevel);
    expect(result.urgencyScore).toBeLessThan(60);
  });
});

describe('MediSetu AI Referral Engine Tests', () => {
  it('should prioritize hospitals with available ICU beds for RED urgency cases', () => {
    const mockHospitals = [
      {
        id: 'hosp-1',
        name: 'PHC Far',
        tier: 'PHC',
        address: 'Addr 1',
        lat: 25.40,
        lng: 81.80,
        phone: '111',
        totalBeds: 20,
        availableBeds: 5,
        icuBeds: 0,
        availableIcuBeds: 0,
        oxygenBeds: 2,
        availableOxygenBeds: 1,
        equipments: [],
        doctors: []
      },
      {
        id: 'hosp-2',
        name: 'Tertiary Care Center',
        tier: 'TERTIARY',
        address: 'Addr 2',
        lat: 25.44,
        lng: 81.85,
        phone: '222',
        totalBeds: 200,
        availableBeds: 40,
        icuBeds: 25,
        availableIcuBeds: 6,
        oxygenBeds: 50,
        availableOxygenBeds: 15,
        equipments: [{ name: 'CT Scanner', available: 1, status: 'OPERATIONAL' }],
        doctors: [{ name: 'Dr. Expert', specialization: 'Cardiology', isAvailable: true }]
      }
    ];

    const recommendations = recommendReferralHospitals(
      {
        patientId: 'p-123',
        patientLat: 25.43,
        patientLng: 81.84,
        urgencyLevel: 'RED',
        requiredSpecialty: 'Cardiology',
        requiredEquipment: 'CT Scanner'
      },
      mockHospitals
    );

    expect(recommendations.length).toBe(2);
    expect(recommendations[0].hospitalId).toBe('hosp-2'); // Tertiary should be top match
    expect(recommendations[0].matchScore).toBeGreaterThan(recommendations[1].matchScore);
    expect(recommendations[0].hasSpecialist).toBe(true);
  });
});
