"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initializeSockets = initializeSockets;
exports.emitQueueUpdate = emitQueueUpdate;
exports.emitHospitalResourceUpdate = emitHospitalResourceUpdate;
exports.emitReferralUpdate = emitReferralUpdate;
exports.emitEmergencySOSBroadcast = emitEmergencySOSBroadcast;
function initializeSockets(io) {
    io.on('connection', (socket) => {
        console.log(`[WebSocket] Client connected: ${socket.id}`);
        // Join specific hospital room or channel
        socket.on('join_hospital', (hospitalId) => {
            socket.join(`hospital_${hospitalId}`);
            console.log(`[WebSocket] Client ${socket.id} joined room hospital_${hospitalId}`);
        });
        socket.on('join_patient', (patientId) => {
            socket.join(`patient_${patientId}`);
            console.log(`[WebSocket] Client ${socket.id} joined room patient_${patientId}`);
        });
        socket.on('disconnect', () => {
            console.log(`[WebSocket] Client disconnected: ${socket.id}`);
        });
    });
}
function emitQueueUpdate(io, hospitalId, payload) {
    io.to(`hospital_${hospitalId}`).emit('queue_updated', payload);
    io.emit('global_queue_updated', payload);
}
function emitHospitalResourceUpdate(io, hospitalId, payload) {
    io.to(`hospital_${hospitalId}`).emit('hospital_resources_updated', payload);
    io.emit('global_hospital_updated', payload);
}
function emitReferralUpdate(io, referralId, patientId, payload) {
    io.to(`patient_${patientId}`).emit('referral_updated', payload);
    io.emit('global_referral_updated', payload);
}
function emitEmergencySOSBroadcast(io, payload) {
    io.emit('emergency_sos_broadcast', payload);
}
