"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const db_1 = require("../db");
const config_1 = require("../config");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// Register user
router.post('/register', async (req, res) => {
    try {
        const { name, email, phone, password, role, language, abhaId, age, gender, bloodGroup, emergencyContact, hospitalId, specialization } = req.body;
        if (!email || !password || !name) {
            return res.status(400).json({ error: 'Name, email, and password are required' });
        }
        const existingUser = await db_1.prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ error: 'User with this email already exists' });
        }
        const passwordHash = await bcryptjs_1.default.hash(password, 10);
        const userRole = role || 'PATIENT';
        const user = await db_1.prisma.user.create({
            data: {
                name,
                email,
                phone: phone || '9999999999',
                passwordHash,
                role: userRole,
                language: language || 'en',
                abhaId: abhaId || `ABHA-${Math.floor(1000000000 + Math.random() * 9000000000)}`
            }
        });
        // Create profile based on role
        if (userRole === 'PATIENT') {
            await db_1.prisma.patientProfile.create({
                data: {
                    userId: user.id,
                    age: age ? parseInt(age) : 32,
                    gender: gender || 'Male',
                    bloodGroup: bloodGroup || 'O+',
                    emergencyContact: emergencyContact || phone || '9876543210',
                    chronicConditions: 'None',
                    address: 'Village Rampur, District Primary Health Zone'
                }
            });
        }
        else if (userRole === 'DOCTOR' && hospitalId) {
            await db_1.prisma.doctor.create({
                data: {
                    userId: user.id,
                    hospitalId: hospitalId,
                    name: name,
                    specialization: specialization || 'General Physician',
                    isAvailable: true
                }
            });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, config_1.CONFIG.JWT_SECRET, { expiresIn: '7d' });
        res.status(201).json({
            message: 'Registration successful',
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                language: user.language,
                abhaId: user.abhaId
            }
        });
    }
    catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ error: error.message || 'Registration failed' });
    }
});
// Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password required' });
        }
        const user = await db_1.prisma.user.findUnique({
            where: { email },
            include: {
                patient: true,
                doctor: {
                    include: { hospital: true }
                }
            }
        });
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.passwordHash);
        if (!isMatch) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        const token = jsonwebtoken_1.default.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, config_1.CONFIG.JWT_SECRET, { expiresIn: '7d' });
        res.json({
            token,
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                language: user.language,
                abhaId: user.abhaId,
                patientId: user.patient?.id,
                doctorId: user.doctor?.id,
                hospitalId: user.doctor?.hospitalId,
                hospitalName: user.doctor?.hospital?.name
            }
        });
    }
    catch (error) {
        res.status(500).json({ error: error.message || 'Login failed' });
    }
});
// Simulated OTP verification
router.post('/send-otp', async (req, res) => {
    const { phone } = req.body;
    res.json({
        message: 'OTP sent successfully to ' + phone,
        otp: '123456' // Mock OTP for dev & demo
    });
});
router.post('/verify-otp', async (req, res) => {
    const { phone, otp } = req.body;
    if (otp === '123456' || otp === '999999') {
        return res.json({ success: true, message: 'OTP verified' });
    }
    res.status(400).json({ error: 'Invalid OTP code' });
});
// Me Profile
router.get('/me', auth_1.authenticateToken, async (req, res) => {
    try {
        const user = await db_1.prisma.user.findUnique({
            where: { id: req.user?.id },
            select: {
                id: true,
                name: true,
                email: true,
                phone: true,
                role: true,
                language: true,
                abhaId: true,
                patient: true,
                doctor: {
                    include: { hospital: true }
                }
            }
        });
        res.json({ user });
    }
    catch (error) {
        res.status(500).json({ error: error.message });
    }
});
exports.default = router;
