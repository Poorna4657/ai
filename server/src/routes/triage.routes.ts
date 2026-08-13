import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { calculateAITriage } from '../services/aiTriageEngine';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();

// Evaluate symptoms without saving (for real-time live symptom checker preview)
router.post('/evaluate', (req: Request, res: Response) => {
  try {
    const { symptoms, vitals, language } = req.body;

    if (!symptoms) {
      return res.status(400).json({ error: 'Symptoms string is required' });
    }

    const result = calculateAITriage(symptoms, vitals, language);
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Triage evaluation failed' });
  }
});

// Save triage assessment
router.post('/save', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const { symptoms, vitals, language } = req.body;

    const patientProfile = await prisma.patientProfile.findUnique({
      where: { userId: req.user?.id }
    });

    if (!patientProfile) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const result = calculateAITriage(symptoms, vitals, language);

    const assessment = await prisma.triageAssessment.create({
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
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Saving triage failed' });
  }
});

// Get triage history for patient
router.get('/history/:patientId', authenticateToken, async (req: AuthRequest, res: Response) => {
  try {
    const assessments = await prisma.triageAssessment.findMany({
      where: { patientId: req.params.patientId },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ assessments });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
