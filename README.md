# MediSetu AI - Rural Healthcare Triage & Real-Time Referral Platform

[![License: MIT](https://img.shields.io/badge/License-MIT-teal.svg)](LICENSE)
[![Build Status](https://img.shields.io/badge/Build-Passing-emerald.svg)]()
[![Stack](https://img.shields.io/badge/Stack-Next.js%20%7C%20Node.js%20%7C%20TypeScript%20%7C%20Prisma%20%7C%20Socket.IO-cyan)]()

**MediSetu AI** is a production-ready, full-stack application engineered to solve the rural healthcare triage and referral gap. It connects rural Primary Health Centers (PHCs) and Community Health Centers (CHCs) with tertiary hospitals using AI-driven multilingual symptom triage, real-time bed & resource telemetry, automated referral matching, offline-first PWA caching, and digital ABHA health cards.

---

## Key Features

1. **Multilingual AI Symptom Triage**: Speech-to-Text & Text input in 6 regional languages (Hindi, Bengali, Tamil, Telugu, Marathi, English) with vital signs telemetry (SpO2, BP, Pulse) and Green/Yellow/Orange/Red risk rating.
2. **AI Hospital Referral Engine**: Multi-variable suitability matrix calculating match scores based on live ICU/Oxygen bed telemetry, diagnostic equipment status (CT Scanner, MRI, Dialysis), specialist availability, and travel distance.
3. **Role-Based Portals**:
   - **Patient**: AI Symptom checker, digital ABHA card with QR code, live OPD token position, medicine reminders, 1-tap Emergency SOS broadcast.
   - **Doctor**: Prioritized queue (RED urgent cases first), Clinical Copilot (AI advisory differential diagnosis & workup suggestions), digital prescription builder, 1-click AI referral dispatcher.
   - **Hospital Staff**: Real-time bed counter (General, ICU, Oxygen), diagnostic equipment status manager, incoming transfer acceptance desk.
   - **Admin**: District healthcare analytics, bed occupancy rates, urgency breakdown, user management.
4. **Offline-First PWA Sync**: Local IndexedDB / LocalStorage queue manager allowing symptom triage and appointment logging in zero-network rural zones with automatic background sync upon reconnection.
5. **Real-Time WebSockets**: Instant updates for token queues, bed availability, and emergency SOS alerts across the entire network.

---

## Quickstart (Zero-Config Development Setup)

### Prerequisites
- Node.js (v18+)
- npm (v9+)

### Step 1: Install Dependencies
```bash
npm run setup
```
*This installs dependencies for the root, server, and client environments.*

### Step 2: Push Schema & Seed Database
```bash
cd server
npx prisma db push
npm run seed
```
*This initializes SQLite zero-config database (`dev.db`) and populates realistic rural healthcare demo accounts, hospitals, equipment, doctors, and triaged patients.*

### Step 3: Launch Full-Stack Application
```bash
# From root directory
npm run dev
```
- **Frontend App**: `http://localhost:5173`
- **Backend API**: `http://localhost:5000`

---

## Demo Credentials & Role Quick Switcher

You can test any portal immediately using the floating **"Demo Portal Switcher"** widget at the bottom right of the UI, or sign in using:

| Role | Email | Password | Access Highlights |
| :--- | :--- | :--- | :--- |
| **Patient** | `patient@medisetu.ai` | `password123` | AI Voice/Text Triage, QR Health Card, 1-Tap SOS |
| **Doctor** | `doctor@medisetu.ai` | `password123` | Prioritized Queue, AI Clinical Copilot, AI Referral Matcher |
| **Hospital Staff** | `staff@medisetu.ai` | `password123` | Live Bed & ICU Counters, Transfer Reception |
| **System Admin** | `admin@medisetu.ai` | `password123` | Platform Analytics, District Bed Occupancy % |

---

## Running Unit Tests

Run Vitest unit tests for the AI Triage Engine & AI Referral Recommendation Engine:

```bash
npm run test
```

---

## Production Docker Deployment

Deploy full stack (PostgreSQL + Express API + React Client) via Docker Compose:

```bash
docker-compose up --build -d
```

---

## Clinical Advisory Disclaimer
> **IMPORTANT**: All AI-generated symptom assessments, triage risk scores, and hospital referral suggestions produced by MediSetu AI are strictly advisory recommendations designed for clinical decision support. Final medical diagnoses and care decisions must always be confirmed by certified healthcare professionals.
