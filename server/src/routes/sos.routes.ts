import { Router, Response } from 'express';
import { prisma } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { emitEmergencySOSBroadcast } from '../sockets/socketHandler';
import { Server as SocketIOServer } from 'socket.io';

export function createSosRouter(io: SocketIOServer) {
  const router = Router();

  // Trigger Emergency SOS
  router.post('/trigger', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const { lat, lng, address } = req.body;

      const user = await prisma.user.findUnique({
        where: { id: req.user?.id },
        include: { patient: true }
      });

      if (!user || !user.patient) {
        return res.status(400).json({ error: 'Patient profile required for emergency SOS' });
      }

      const sosAlert = await prisma.emergencySOS.create({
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
      emitEmergencySOSBroadcast(io, {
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
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get active SOS alerts
  router.get('/active', async (req: AuthRequest, res: Response) => {
    try {
      const activeAlerts = await prisma.emergencySOS.findMany({
        where: { status: 'ACTIVE' },
        include: {
          patient: { include: { user: true } }
        },
        orderBy: { timestamp: 'desc' }
      });
      res.json({ activeAlerts });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Resolve SOS alert
  router.patch('/:id/resolve', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const sosAlert = await prisma.emergencySOS.update({
        where: { id: req.params.id },
        data: { status: 'RESOLVED' }
      });
      res.json({ message: 'Emergency SOS marked as resolved', sosAlert });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
