"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createHospitalRouter = createHospitalRouter;
const express_1 = require("express");
const db_1 = require("../db");
const auth_1 = require("../middleware/auth");
const socketHandler_1 = require("../sockets/socketHandler");
function createHospitalRouter(io) {
    const router = (0, express_1.Router)();
    // POST /api/hospitals/google-places - Real-time Google Places API Proxy Endpoint
    router.post('/google-places', async (req, res) => {
        try {
            const { lat, lng, radius = 15000, search = '' } = req.body;
            const userLat = parseFloat(lat) || 12.5234;
            const userLng = parseFloat(lng) || 76.8967;
            const googleApiKey = process.env.GOOGLE_MAPS_API_KEY;
            // If Google Maps API key is configured in environment, call official Google Places Nearby Search & Text Search
            if (googleApiKey) {
                const placeIdSet = new Set();
                const facilities = [];
                // 1. Google Places Nearby Search
                const nearbyUrl = `https://maps.googleapis.com/maps/api/place/nearbysearch/json?location=${userLat},${userLng}&radius=${radius}&type=hospital&key=${googleApiKey}`;
                const nearbyRes = await fetch(nearbyUrl);
                const nearbyData = await nearbyRes.json();
                if (nearbyData.results && Array.isArray(nearbyData.results)) {
                    for (const p of nearbyData.results) {
                        if (!placeIdSet.has(p.place_id)) {
                            placeIdSet.add(p.place_id);
                            facilities.push(p);
                        }
                    }
                }
                // 2. Google Places Text Search (for Clinics, PHCs, CHCs, Diagnostic Centers)
                const textSearchUrl = `https://maps.googleapis.com/maps/api/place/textsearch/json?query=${encodeURIComponent(search || 'hospital clinic healthcare center primary health center')}&location=${userLat},${userLng}&radius=${radius}&key=${googleApiKey}`;
                const textRes = await fetch(textSearchUrl);
                const textData = await textRes.json();
                if (textData.results && Array.isArray(textData.results)) {
                    for (const p of textData.results) {
                        if (!placeIdSet.has(p.place_id)) {
                            placeIdSet.add(p.place_id);
                            facilities.push(p);
                        }
                    }
                }
                return res.json({
                    source: 'GOOGLE_PLACES_API',
                    facilities,
                    total: facilities.length
                });
            }
            // If no Google Maps API key, return database hospitals combined with metadata
            const hospitals = await db_1.prisma.hospital.findMany({
                include: { equipments: true, doctors: true }
            });
            const facilities = hospitals.map((h) => ({
                place_id: `prisma-${h.id}`,
                name: h.name,
                vicinity: h.address,
                address: h.address,
                geometry: { location: { lat: h.lat, lng: h.lng } },
                lat: h.lat,
                lng: h.lng,
                formatted_phone_number: h.phone,
                rating: 4.6,
                user_ratings_total: 88,
                opening_hours: { open_now: true, weekday_text: ['24/7 Emergency Care'] },
                types: [h.tier.toLowerCase(), 'hospital', 'health']
            }));
            res.json({
                source: 'MEDISETU_GIS_ENGINE',
                facilities,
                total: facilities.length
            });
        }
        catch (error) {
            console.error('Google Places proxy error:', error);
            res.status(500).json({ error: error.message || 'Google Places fetch failed' });
        }
    });
    // List all hospitals
    router.get('/', async (req, res) => {
        try {
            const hospitals = await db_1.prisma.hospital.findMany({
                include: { equipments: true, doctors: true },
                orderBy: { name: 'asc' }
            });
            res.json({ hospitals });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Get hospital by ID
    router.get('/:id', async (req, res) => {
        try {
            const hospital = await db_1.prisma.hospital.findUnique({
                where: { id: req.params.id },
                include: {
                    equipments: true,
                    doctors: true,
                    appointments: {
                        take: 10,
                        orderBy: { createdAt: 'desc' },
                        include: { patient: { include: { user: true } } }
                    }
                }
            });
            if (!hospital) {
                return res.status(404).json({ error: 'Hospital not found' });
            }
            res.json({ hospital });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Update hospital live bed counts (General, ICU, Oxygen)
    router.patch('/:id/beds', auth_1.authenticateToken, async (req, res) => {
        try {
            const { availableBeds, availableIcuBeds, availableOxygenBeds } = req.body;
            const hospital = await db_1.prisma.hospital.update({
                where: { id: req.params.id },
                data: {
                    availableBeds: availableBeds !== undefined ? parseInt(availableBeds) : undefined,
                    availableIcuBeds: availableIcuBeds !== undefined ? parseInt(availableIcuBeds) : undefined,
                    availableOxygenBeds: availableOxygenBeds !== undefined ? parseInt(availableOxygenBeds) : undefined
                },
                include: { equipments: true, doctors: true }
            });
            (0, socketHandler_1.emitHospitalResourceUpdate)(io, hospital.id, {
                type: 'BED_CAPACITY_UPDATED',
                hospital
            });
            res.json({ message: 'Bed capacity updated successfully', hospital });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Update diagnostic equipment status
    router.patch('/equipment/:equipId', auth_1.authenticateToken, async (req, res) => {
        try {
            const { available, status } = req.body;
            const equipment = await db_1.prisma.equipment.update({
                where: { id: req.params.equipId },
                data: {
                    available: available !== undefined ? parseInt(available) : undefined,
                    status: status ? status : undefined
                }
            });
            (0, socketHandler_1.emitHospitalResourceUpdate)(io, equipment.hospitalId, {
                type: 'EQUIPMENT_UPDATED',
                equipment
            });
            res.json({ message: 'Equipment status updated', equipment });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    // Toggle doctor availability
    router.patch('/doctors/:doctorId/availability', auth_1.authenticateToken, async (req, res) => {
        try {
            const { isAvailable } = req.body;
            const doctor = await db_1.prisma.doctor.update({
                where: { id: req.params.doctorId },
                data: { isAvailable: Boolean(isAvailable) }
            });
            res.json({ message: 'Doctor availability updated', doctor });
        }
        catch (error) {
            res.status(500).json({ error: error.message });
        }
    });
    return router;
}
