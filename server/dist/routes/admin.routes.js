"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Platform Analytics Dashboard Data
router.get('/analytics', auth_1.authenticateToken, (0, auth_1.requireRole)(['ADMIN']), async (req, res) => {
    try {
        const totalUsers = await db_1.prisma.user.count();
        const totalPatients = await db_1.prisma.patientProfile.count();
        const totalDoctors = await db_1.prisma.doctor.count();
        const totalHospitals = await db_1.prisma.hospital.count();
        const totalTriageAssessments = await db_1.prisma.triageAssessment.count();
        const totalReferrals = await db_1.prisma.referral.count();
        const totalAppointments = await db_1.prisma.appointment.count();
        const activeSosAlerts = await db_1.prisma.emergencySOS.count({ where: { status: 'ACTIVE' } });
        // Urgency level breakdown
        const redTriageCount = await db_1.prisma.triageAssessment.count({ where: { urgencyLevel: 'RED' } });
        const orangeTriageCount = await db_1.prisma.triageAssessment.count({ where: { urgencyLevel: 'ORANGE' } });
        const yellowTriageCount = await db_1.prisma.triageAssessment.count({ where: { urgencyLevel: 'YELLOW' } });
        const greenTriageCount = await db_1.prisma.triageAssessment.count({ where: { urgencyLevel: 'GREEN' } });
        // Bed capacity metrics across all hospitals
        const hospitals = await db_1.prisma.hospital.findMany();
        const totalGeneralBeds = hospitals.reduce((sum, h) => sum + h.totalBeds, 0);
        const availableGeneralBeds = hospitals.reduce((sum, h) => sum + h.availableBeds, 0);
        const totalIcuBeds = hospitals.reduce((sum, h) => sum + h.icuBeds, 0);
        const availableIcuBeds = hospitals.reduce((sum, h) => sum + h.availableIcuBeds, 0);
        const totalOxygenBeds = hospitals.reduce((sum, h) => sum + h.oxygenBeds, 0);
        const availableOxygenBeds = hospitals.reduce((sum, h) => sum + h.availableOxygenBeds, 0);
        res.json({
            summary: {
                totalUsers,
                totalPatients,
                totalDoctors,
                totalHospitals,
                totalTriageAssessments,
                totalReferrals,
                totalAppointments,
                activeSosAlerts
            },
            urgencyDistribution: {
                RED: redTriageCount,
                ORANGE: orangeTriageCount,
                YELLOW: yellowTriageCount,
                GREEN: greenTriageCount
            },
            bedCapacity: {
                totalGeneralBeds,
                availableGeneralBeds,
                occupancyGeneral: Math.round(((totalGeneralBeds - availableGeneralBeds) / (totalGeneralBeds || 1)) * 100),
                totalIcuBeds,
                availableIcuBeds,
                occupancyIcu: Math.round(((totalIcuBeds - availableIcuBeds) / (totalIcuBeds || 1)) * 100),
                totalOxygenBeds,
                availableOxygenBeds,
                occupancyOxygen: Math.round(((totalOxygenBeds - availableOxygenBeds) / (totalOxygenBeds || 1)) * 100)
            }
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// List all users
router.get('/users', auth_1.authenticateToken, (0, auth_1.requireRole)(['ADMIN']), async (req, res) => {
    try {
        const users = await db_1.prisma.user.findMany({
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                language: true,
                abhaId: true,
                createdAt: true
            },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ users });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
// Create hospital
router.post('/hospitals', auth_1.authenticateToken, (0, auth_1.requireRole)(['ADMIN']), async (req, res) => {
    try {
        const { name, tier, address, lat, lng, phone, totalBeds, icuBeds, oxygenBeds } = req.body;
        const hospital = await db_1.prisma.hospital.create({
            data: {
                name,
                tier: tier || 'CHC',
                address,
                lat: parseFloat(lat) || 25.43,
                lng: parseFloat(lng) || 81.84,
                phone: phone || '0532-224455',
                totalBeds: parseInt(totalBeds) || 40,
                availableBeds: parseInt(totalBeds) || 40,
                icuBeds: parseInt(icuBeds) || 8,
                availableIcuBeds: parseInt(icuBeds) || 8,
                oxygenBeds: parseInt(oxygenBeds) || 15,
                availableOxygenBeds: parseInt(oxygenBeds) || 15
            }
        });
        res.status(201).json({ message: 'Hospital created', hospital });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
