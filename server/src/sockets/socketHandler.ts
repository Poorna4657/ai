import { Server as SocketIOServer, Socket } from 'socket.io';

export function initializeSockets(io: SocketIOServer) {
  io.on('connection', (socket: Socket) => {
    console.log(`[WebSocket] Client connected: ${socket.id}`);

    // Join specific hospital room or channel
    socket.on('join_hospital', (hospitalId: string) => {
      socket.join(`hospital_${hospitalId}`);
      console.log(`[WebSocket] Client ${socket.id} joined room hospital_${hospitalId}`);
    });

    socket.on('join_patient', (patientId: string) => {
      socket.join(`patient_${patientId}`);
      console.log(`[WebSocket] Client ${socket.id} joined room patient_${patientId}`);
    });

    socket.on('disconnect', () => {
      console.log(`[WebSocket] Client disconnected: ${socket.id}`);
    });
  });
}

export function emitQueueUpdate(io: SocketIOServer, hospitalId: string, payload: any) {
  io.to(`hospital_${hospitalId}`).emit('queue_updated', payload);
  io.emit('global_queue_updated', payload);
}

export function emitHospitalResourceUpdate(io: SocketIOServer, hospitalId: string, payload: any) {
  io.to(`hospital_${hospitalId}`).emit('hospital_resources_updated', payload);
  io.emit('global_hospital_updated', payload);
}

export function emitReferralUpdate(io: SocketIOServer, referralId: string, patientId: string, payload: any) {
  io.to(`patient_${patientId}`).emit('referral_updated', payload);
  io.emit('global_referral_updated', payload);
}

export function emitEmergencySOSBroadcast(io: SocketIOServer, payload: any) {
  io.emit('emergency_sos_broadcast', payload);
}
