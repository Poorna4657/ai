"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createSosRouter = createSosRouter;
const express_1 = require("express");
const db_1 = require("../db");
const auth_1 = require("../middleware/auth");
const socketHandler_1 = require("../sockets/socketHandler");
function createSosRouter(io) {
    const router = (0, express_1.Router)();
    // Trigger Emergency SOS
    router.post('/trigger', auth_1.authenticateToken, async (req, res) => {
        try {
            const { lat, lng, address } = req.body;
            const user = await db_1.prisma.user.findUnique({
                where: { id: req.user?.id },
                include: { patient: true }
            });
            if (!user || !user.patient) {
                return res.status(400).json({ error: 'Patient profile required for emergency SOS' });
            }
            const sosAlert = await db_1.prisma.emergencySOS.create({
                data: {
                    patientId: user.patient.id,
                    lat: lat || 25.4358,
                    lng: lng || 81.8463,
                    address: address || 'Rural Primary Sector GPS Marker 402',
                    status: 'ACTIVE'
                },
                include: {
                    patient: { include: { user: true } }
                }
            });
            // Broadcast emergency distress signal over WebSocket to all active hospitals & doctors
            (0, socketHandler_1.emitEmergencySOSBroadcast)(io, {
                type: 'EMERGENCY_SOS_ALERT',
                sosAlert,
                patientName: user.name,
                phone: user.phone,
                bloodGroup: user.patient.bloodGroup,
                emergencyContact: user.patient.emergencyContact
            });
            res.status(201).json({
                message: 'Emergency SOS Broadcasted! Emergency Response Team Alerted.',
                sosAlert
            });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Get active SOS alerts
    router.get('/active', async (req, res) => {
        try {
            const activeAlerts = await db_1.prisma.emergencySOS.findMany({
                where: { status: 'ACTIVE' },
                include: {
                    patient: { include: { user: true } }
                },
                orderBy: { timestamp: 'desc' }
            });
            res.json({ activeAlerts });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Resolve SOS alert
    router.patch('/:id/resolve', auth_1.authenticateToken, async (req, res) => {
        try {
            const sosAlert = await db_1.prisma.emergencySOS.update({
                where: { id: req.params.id },
                data: { status: 'RESOLVED' }
            });
            res.json({ message: 'Emergency SOS marked as resolved', sosAlert });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    return router;
}
