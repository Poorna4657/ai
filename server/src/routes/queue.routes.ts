import { Router, Response } from 'express';
import { prisma } from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';
import { emitQueueUpdate } from '../sockets/socketHandler';
import { Server as SocketIOServer } from 'socket.io';

export function createQueueRouter(io: SocketIOServer) {
  const router = Router();

  // Book appointment & get token number
  router.post('/book', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const { hospitalId, doctorId, urgencyLevel, date, timeSlot } = req.body;

      const user = await prisma.user.findUnique({
        where: { id: req.user?.id },
        include: { patient: true }
      });

      if (!user || !user.patient) {
        return res.status(400).json({ error: 'Patient profile required to book appointment' });
      }

      // Calculate next token number for hospital on that date
      const todayAppointmentsCount = await prisma.appointment.count({
        where: { hospitalId, date: date || new Date().toISOString().split('T')[0] }
      });

      const tokenNumber = todayAppointmentsCount + 101; // e.g. Token #101, 102...

      const appointment = await prisma.appointment.create({
        data: {
          patientId: user.patient.id,
          doctorId: doctorId || null,
          hospitalId,
          date: date || new Date().toISOString().split('T')[0],
          timeSlot: timeSlot || 'Immediate OPD / Pre-Triage',
          urgencyLevel: urgencyLevel || 'GREEN',
          tokenNumber,
          status: 'WAITING'
        },
        include: {
          patient: { include: { user: true } },
          hospital: true,
          doctor: true
        }
      });

      // Emit real-time queue update
      emitQueueUpdate(io, hospitalId, {
        type: 'APPOINTMENT_BOOKED',
        appointment
      });

      res.status(201).json({
        message: 'Appointment token generated successfully',
        appointment,
        queueToken: tokenNumber,
        estimatedWaitMinutes: Math.max(5, (tokenNumber - 100) * 10)
      });
    } catch (error: any) {
      console.error('Book appointment error:', error);
      res.status(500).json({ error: error.message || 'Failed to book appointment' });
    }
  });

  // Get hospital active queue (sorted by urgency priority: RED -> ORANGE -> YELLOW -> GREEN)
  router.get('/hospital/:hospitalId', async (req: AuthRequest, res: Response) => {
    try {
      const { hospitalId } = req.params;

      const appointments = await prisma.appointment.findMany({
        where: { hospitalId, status: { in: ['WAITING', 'IN_CONSULTATION'] } },
        include: {
          patient: {
            include: {
              user: true,
              triageAssessments: { orderBy: { createdAt: 'desc' }, take: 1 }
            }
          },
          doctor: true
        },
        orderBy: { createdAt: 'asc' }
      });

      // Priority sort function: RED = 1, ORANGE = 2, YELLOW = 3, GREEN = 4
      const priorityMap: Record<string, number> = { RED: 1, ORANGE: 2, YELLOW: 3, GREEN: 4 };

      const sortedQueue = appointments.sort((a, b) => {
        const priorityDiff = (priorityMap[a.urgencyLevel] || 4) - (priorityMap[b.urgencyLevel] || 4);
        if (priorityDiff !== 0) return priorityDiff;
        return a.tokenNumber - b.tokenNumber;
      });

      res.json({ queue: sortedQueue, totalWaiting: sortedQueue.length });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Get patient token status
  router.get('/patient/:patientId', async (req: AuthRequest, res: Response) => {
    try {
      const appointments = await prisma.appointment.findMany({
        where: { patientId: req.params.patientId },
        include: { hospital: true, doctor: true },
        orderBy: { createdAt: 'desc' }
      });
      res.json({ appointments });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  // Update appointment status (WAITING -> IN_CONSULTATION -> COMPLETED)
  router.patch('/:id/status', authenticateToken, async (req: AuthRequest, res: Response) => {
    try {
      const { status } = req.body; // WAITING, IN_CONSULTATION, COMPLETED, CANCELLED

      const appointment = await prisma.appointment.update({
        where: { id: req.params.id },
        data: { status },
        include: { hospital: true }
      });

      emitQueueUpdate(io, appointment.hospitalId, {
        type: 'APPOINTMENT_STATUS_CHANGED',
        appointment
      });

      res.json({ message: `Appointment updated to ${status}`, appointment });
    } catch (error: any) {
      res.status(500).json({ error: error.message });
    }
  });

  return router;
}
