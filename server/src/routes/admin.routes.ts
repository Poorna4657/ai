import { Router, Request, Response } from 'express';
import { prisma } from '../db';
import { authenticateToken, requireRole, AuthRequest } from '../middleware/auth';

const router = Router();

// Platform Analytics Dashboard Data
router.get('/analytics', authenticateToken, requireRole(['ADMIN']), async (req: AuthRequest, res: Response) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalPatients = await prisma.patientProfile.count();
    const totalDoctors = await prisma.doctor.count();
    const totalHospitals = await prisma.hospital.count();
    const totalTriageAssessments = await prisma.triageAssessment.count();
    const totalReferrals = await prisma.referral.count();
    const totalAppointments = await prisma.appointment.count();
    const activeSosAlerts = await prisma.emergencySOS.count({ where: { status: 'ACTIVE' } });

    // Urgency level breakdown
    const redTriageCount = await prisma.triageAssessment.count({ where: { urgencyLevel: 'RED' } });
    const orangeTriageCount = await prisma.triageAssessment.count({ where: { urgencyLevel: 'ORANGE' } });
    const yellowTriageCount = await prisma.triageAssessment.count({ where: { urgencyLevel: 'YELLOW' } });
    const greenTriageCount = await prisma.triageAssessment.count({ where: { urgencyLevel: 'GREEN' } });

    // Bed capacity metrics across all hospitals
    const hospitals = await prisma.hospital.findMany();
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// List all users
router.get('/users', authenticateToken, requireRole(['ADMIN']), async (req: AuthRequest, res: Response) => {
  try {
    const users = await prisma.user.findMany({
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Create hospital
router.post('/hospitals', authenticateToken, requireRole(['ADMIN']), async (req: AuthRequest, res: Response) => {
  try {
    const { name, tier, address, lat, lng, phone, totalBeds, icuBeds, oxygenBeds } = req.body;

    const hospital = await prisma.hospital.create({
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
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
