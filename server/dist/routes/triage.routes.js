"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const db_1 = require("../db");
const aiTriageEngine_1 = require("../services/aiTriageEngine");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Evaluate symptoms without saving (for real-time live symptom checker preview)
router.post('/evaluate', (req, res) => {
    try {
        const { symptoms, vitals, language } = req.body;
        if (!symptoms) {
            return res.status(400).json({ error: 'Symptoms string is required' });
        }
        const result = (0, aiTriageEngine_1.calculateAITriage)(symptoms, vitals, language);
        res.json(result);
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Triage evaluation failed' });
    }
});
// Save triage assessment
router.post('/save', auth_1.authenticateToken, async (req, res) => {
    try {
        const { symptoms, vitals, language } = req.body;
        const patientProfile = await db_1.prisma.patientProfile.findUnique({
            where: { userId: req.user?.id }
        });
        if (!patientProfile) {
            return res.status(404).json({ error: 'Patient profile not found' });
        }
        const result = (0, aiTriageEngine_1.calculateAITriage)(symptoms, vitals, language);
        const assessment = await db_1.prisma.triageAssessment.create({
            data: {
                patientId: patientProfile.id,
                symptoms,
                language: language || 'en',
                vitals: vitals ? JSON.stringify(vitals) : null,
                urgencyLevel: result.urgencyLevel,
                urgencyScore: result.urgencyScore,
                summaryText: result.summaryText,
                advisoryNotice: result.advisoryNotice
            }
        });
        res.status(201).json({
            assessment,
            triageDetails: result
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Saving triage failed' });
    }
});
// Get triage history for patient
router.get('/history/:patientId', auth_1.authenticateToken, async (req, res) => {
    try {
        const assessments = await db_1.prisma.triageAssessment.findMany({
            where: { patientId: req.params.patientId },
            orderBy: { createdAt: 'desc' }
        });
        res.json({ assessments });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
