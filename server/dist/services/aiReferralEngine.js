"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.recommendReferralHospitals = recommendReferralHospitals;
// Haversine distance formula
function calculateDistanceKm(lat1, lon1, lat2, lon2) {
    const R = 6371; // Radius of earth in km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10;
}
function recommendReferralHospitals(req, hospitals) {
    const recommendations = [];
    for (const h of hospitals) {
        const dist = calculateDistanceKm(req.patientLat, req.patientLng, h.lat, h.lng);
        let score = 50; // base score
        const reasoning = [];
        // 1. Distance factor (closer is better, but distance penalty depends on urgency)
        if (dist < 10) {
            score += 20;
            reasoning.push(`Proximity: Only ${dist} km away.`);
        }
        else if (dist < 25) {
            score += 10;
            reasoning.push(`Moderate distance (${dist} km).`);
        }
        else {
            score -= Math.min(25, (dist - 25) * 0.8);
            reasoning.push(`Further distance (${dist} km).`);
        }
        // 2. Bed Capacity Factor
        if (req.urgencyLevel === 'RED' || req.urgencyLevel === 'ORANGE') {
            if (h.availableIcuBeds > 0) {
                score += 25;
                reasoning.push(`Critical ICU Capacity: ${h.availableIcuBeds} ICU beds available.`);
            }
            else {
                score -= 30;
                reasoning.push(`ALERT: No ICU beds available.`);
            }
        }
        else {
            if (h.availableBeds > 0) {
                score += 15;
                reasoning.push(`${h.availableBeds} general beds available.`);
            }
            else {
                score -= 20;
                reasoning.push(`General bed capacity constrained.`);
            }
        }
        // 3. Specialist Match
        let matchedDocName;
        let hasSpec = false;
        if (req.requiredSpecialty) {
            const doc = h.doctors.find((d) => d.isAvailable &&
                d.specialization.toLowerCase().includes(req.requiredSpecialty.toLowerCase()));
            if (doc) {
                hasSpec = true;
                matchedDocName = `${doc.name} (${doc.specialization})`;
                score += 20;
                reasoning.push(`Specialist available: ${matchedDocName}.`);
            }
            else {
                score -= 10;
                reasoning.push(`Specific specialist '${req.requiredSpecialty}' not currently on duty.`);
            }
        }
        // 4. Equipment Match
        let hasEquip = false;
        let equipStatus;
        if (req.requiredEquipment) {
            const eq = h.equipments.find((e) => e.name.toLowerCase().includes(req.requiredEquipment.toLowerCase()) &&
                e.available > 0 &&
                e.status === 'OPERATIONAL');
            if (eq) {
                hasEquip = true;
                equipStatus = `${eq.name} (${eq.available} available, ${eq.status})`;
                score += 20;
                reasoning.push(`Diagnostic Equipment Operational: ${eq.name}.`);
            }
            else {
                score -= 15;
                reasoning.push(`Required equipment '${req.requiredEquipment}' unavailable.`);
            }
        }
        // 5. Tier Preference
        if (req.urgencyLevel === 'RED' && (h.tier === 'TERTIARY' || h.tier === 'DISTRICT')) {
            score += 15;
            reasoning.push(`High tier facility (${h.tier}) suitable for severe triage.`);
        }
        const finalScore = Math.min(99, Math.max(10, Math.round(score)));
        recommendations.push({
            hospitalId: h.id,
            hospitalName: h.name,
            tier: h.tier,
            address: h.address,
            phone: h.phone,
            distanceKm: dist,
            matchScore: finalScore,
            availableBeds: h.availableBeds,
            availableIcuBeds: h.availableIcuBeds,
            availableOxygenBeds: h.availableOxygenBeds,
            hasSpecialist: hasSpec,
            hasEquipment: hasEquip,
            matchedSpecialistName: matchedDocName,
            matchedEquipmentStatus: equipStatus,
            matchReasoning: reasoning
        });
    }
    // Sort descending by matchScore
    return recommendations.sort((a, b) => b.matchScore - a.matchScore);
}
