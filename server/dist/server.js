"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const socket_io_1 = require("socket.io");
const config_1 = require("./config");
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const triage_routes_1 = __importDefault(require("./routes/triage.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const queue_routes_1 = require("./routes/queue.routes");
const referral_routes_1 = require("./routes/referral.routes");
const hospital_routes_1 = require("./routes/hospital.routes");
const sos_routes_1 = require("./routes/sos.routes");
const socketHandler_1 = require("./sockets/socketHandler");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
// Initialize Socket.IO with CORS
const io = new socket_io_1.Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST', 'PATCH', 'DELETE']
    }
});
// Middleware
app.use((0, cors_1.default)());
app.use(express_1.default.json());
// Initialize WebSockets
(0, socketHandler_1.initializeSockets)(io);
// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        service: 'MediSetu AI Server',
        timestamp: new Date().toISOString()
    });
});
// Mount REST Routes
app.use('/api/auth', auth_routes_1.default);
app.use('/api/triage', triage_routes_1.default);
app.use('/api/queue', (0, queue_routes_1.createQueueRouter)(io));
app.use('/api/referral', (0, referral_routes_1.createReferralRouter)(io));
app.use('/api/hospitals', (0, hospital_routes_1.createHospitalRouter)(io));
app.use('/api/sos', (0, sos_routes_1.createSosRouter)(io));
app.use('/api/admin', admin_routes_1.default);
// Start HTTP & WebSocket server
server.listen(config_1.CONFIG.PORT, () => {
    console.log(`====================================================`);
    console.log(` MediSetu AI Backend running on port ${config_1.CONFIG.PORT}`);
    console.log(` Environment: ${config_1.CONFIG.NODE_ENV}`);
    console.log(` WebSocket server active & listening for connections`);
    console.log(`====================================================`);
});
