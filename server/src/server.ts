import express, { Request, Response } from 'express';
import http from 'http';
import cors from 'cors';
import { Server as SocketIOServer } from 'socket.io';
import { CONFIG } from './config';
import authRoutes from './routes/auth.routes';
import triageRoutes from './routes/triage.routes';
import adminRoutes from './routes/admin.routes';
import { createQueueRouter } from './routes/queue.routes';
import { createReferralRouter } from './routes/referral.routes';
import { createHospitalRouter } from './routes/hospital.routes';
import { createSosRouter } from './routes/sos.routes';
import { initializeSockets } from './sockets/socketHandler';

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PATCH', 'DELETE']
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Initialize WebSockets
initializeSockets(io);

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'OK',
    service: 'MediSetu AI Server',
    timestamp: new Date().toISOString()
  });
});

// Mount REST Routes
app.use('/api/auth', authRoutes);
app.use('/api/triage', triageRoutes);
app.use('/api/queue', createQueueRouter(io));
app.use('/api/referral', createReferralRouter(io));
app.use('/api/hospitals', createHospitalRouter(io));
app.use('/api/sos', createSosRouter(io));
app.use('/api/admin', adminRoutes);

// Start HTTP & WebSocket server
server.listen(CONFIG.PORT, () => {
  console.log(`====================================================`);
  console.log(` MediSetu AI Backend running on port ${CONFIG.PORT}`);
  console.log(` Environment: ${CONFIG.NODE_ENV}`);
  console.log(` WebSocket server active & listening for connections`);
  console.log(`====================================================`);
});
