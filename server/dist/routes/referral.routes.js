"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReferralRouter = createReferralRouter;
const express_1 = require("express");
const db_1 = require("../db");
const auth_1 = require("../middleware/auth");
const aiReferralEngine_1 = require("../services/aiReferralEngine");
const socketHandler_1 = require("../sockets/socketHandler");
function createReferralRouter(io) {
    const router = (0, express_1.Router)();
    // Get AI recommendations for referral target hospitals
    router.post('/recommend', auth_1.authenticateToken, async (req, res) => {
        try {
            const { patientId, patientLat, patientLng, urgencyLevel, requiredSpecialty, requiredEquipment } = req.body;
            const hospitals = await db_1.prisma.hospital.findMany({
                include: {
                    equipments: true,
                    doctors: true
                }
            });
            const recommendations = (0, aiReferralEngine_1.recommendReferralHospitals)({
                patientId: patientId || 'demo-patient',
                patientLat: patientLat || 12.5234, // Default Mandya District coordinates
                patientLng: patientLng || 76.8967,
                urgencyLevel: urgencyLevel || 'RED',
                requiredSpecialty,
                requiredEquipment
            }, hospitals);
            res.json({
                recommendations,
                topMatch: recommendations[0] || null,
                advisoryNote: 'All referral recommendations are generated dynamically based on live bed capacity, specialist availability, and diagnostic equipment telemetry.'
            });
        }
        catch (error) {
            res.status(500).json({ error: error.message || 'Failed to generate recommendations' });
        }
    });
    // Doctor creates official referral request
    router.post('/create', auth_1.authenticateToken, async (req, res) => {
        try {
            const { patientId, sourceHospitalId, targetHospitalId, urgencyLevel, reason, matchedSpecialist, matchedEquipment, notes } = req.body;
            if (!patientId || !sourceHospitalId || !targetHospitalId) {
                return res.status(400).json({ error: 'patientId, sourceHospitalId, targetHospitalId are required' });
            }
            // Calculate distance between hospitals
            const source = await db_1.prisma.hospital.findUnique({ where: { id: sourceHospitalId } });
            const target = await db_1.prisma.hospital.findUnique({ where: { id: targetHospitalId } });
            let dist = 14.2;
            if (source && target) {
                const dLat = (target.lat - source.lat) * (Math.PI / 180);
                const dLon = (target.lng - source.lng) * (Math.PI / 180);
                const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                    Math.cos(source.lat * (Math.PI / 180)) *
                        Math.cos(target.lat * (Math.PI / 180)) *
                        Math.sin(dLon / 2) *
                        Math.sin(dLon / 2);
                dist = Math.round(6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
            }
            const referral = await db_1.prisma.referral.create({
                data: {
                    patientId,
                    sourceHospitalId,
                    targetHospitalId,
                    urgencyLevel: urgencyLevel || 'RED',
                    reason: reason || 'Urgent escalation for advanced specialty care',
                    status: 'PENDING',
                    matchScore: 92.5,
                    distanceKm: dist,
                    matchedSpecialist,
                    matchedEquipment,
                    notes
                },
                include: {
                    patient: { include: { user: true } },
                    sourceHospital: true,
                    targetHospital: true
                }
            });
            // Emit real-time notification to patient and hospital
            (0, socketHandler_1.emitReferralUpdate)(io, referral.id, patientId, {
                type: 'REFERRAL_CREATED',
                referral
            });
            res.status(201).json({
                message: 'Referral dispatched to target facility',
                referral
            });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Get hospital referrals (incoming or outgoing)
    router.get('/hospital/:hospitalId', async (req, res) => {
        try {
            const { hospitalId } = req.params;
            const incoming = await db_1.prisma.referral.findMany({
                where: { targetHospitalId: hospitalId },
                include: {
                    patient: { include: { user: true } },
                    sourceHospital: true
                },
                orderBy: { createdAt: 'desc' }
            });
            const outgoing = await db_1.prisma.referral.findMany({
                where: { sourceHospitalId: hospitalId },
                include: {
                    patient: { include: { user: true } },
                    targetHospital: true
                },
                orderBy: { createdAt: 'desc' }
            });
            res.json({ incoming, outgoing });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Get patient referral history
    router.get('/patient/:patientId', async (req, res) => {
        try {
            const referrals = await db_1.prisma.referral.findMany({
                where: { patientId: req.params.patientId },
                include: {
                    sourceHospital: true,
                    targetHospital: true
                },
                orderBy: { createdAt: 'desc' }
            });
            res.json({ referrals });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Update referral status (ACCEPTED, IN_TRANSIT, COMPLETED, REJECTED)
    router.patch('/:id/status', auth_1.authenticateToken, async (req, res) => {
        try {
            const { status, notes } = req.body;
            const referral = await db_1.prisma.referral.update({
                where: { id: req.params.id },
                data: {
                    status,
                    notes: notes ? notes : undefined
                },
                include: {
                    patient: { include: { user: true } },
                    sourceHospital: true,
                    targetHospital: true
                }
            });
            (0, socketHandler_1.emitReferralUpdate)(io, referral.id, referral.patientId, {
                type: 'REFERRAL_STATUS_UPDATED',
                referral
            });
            res.json({ message: `Referral status updated to ${status}`, referral });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    return router;
}
