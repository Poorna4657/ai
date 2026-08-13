"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const aiTriageEngine_1 = require("../services/aiTriageEngine");
const aiReferralEngine_1 = require("../services/aiReferralEngine");
(0, vitest_1.describe)('MediSetu AI Triage Engine Tests', () => {
    (0, vitest_1.it)('should categorize severe chest pain and low SpO2 as RED urgency', () => {
        const result = (0, aiTriageEngine_1.calculateAITriage)('Patient has severe chest pain radiating to arm and breathing difficulty', { spo2: 88, pulseRate: 115, bpSystolic: 160 });
        (0, vitest_1.expect)(result.urgencyLevel).toBe('RED');
        (0, vitest_1.expect)(result.urgencyScore).toBeGreaterThanOrEqual(80);
        (0, vitest_1.expect)(result.redFlagsDetected.length).toBeGreaterThan(0);
        (0, vitest_1.expect)(result.advisoryNotice).toContain('DISCLAIMER');
    });
    (0, vitest_1.it)('should categorize mild fever and cough as GREEN or YELLOW urgency', () => {
        const result = (0, aiTriageEngine_1.calculateAITriage)('Mild cold, slight cough for 1 day', { spo2: 98, temperatureF: 99.1 });
        (0, vitest_1.expect)(['GREEN', 'YELLOW']).toContain(result.urgencyLevel);
        (0, vitest_1.expect)(result.urgencyScore).toBeLessThan(60);
    });
});
(0, vitest_1.describe)('MediSetu AI Referral Engine Tests', () => {
    (0, vitest_1.it)('should prioritize hospitals with available ICU beds for RED urgency cases', () => {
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
        const recommendations = (0, aiReferralEngine_1.recommendReferralHospitals)({
            patientId: 'p-123',
            patientLat: 25.43,
            patientLng: 81.84,
            urgencyLevel: 'RED',
            requiredSpecialty: 'Cardiology',
            requiredEquipment: 'CT Scanner'
        }, mockHospitals);
        (0, vitest_1.expect)(recommendations.length).toBe(2);
        (0, vitest_1.expect)(recommendations[0].hospitalId).toBe('hosp-2'); // Tertiary should be top match
        (0, vitest_1.expect)(recommendations[0].matchScore).toBeGreaterThan(recommendations[1].matchScore);
        (0, vitest_1.expect)(recommendations[0].hasSpecialist).toBe(true);
    });
});
