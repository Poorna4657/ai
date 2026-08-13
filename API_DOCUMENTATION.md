# MediSetu AI - API & WebSocket Documentation

MediSetu AI provides a comprehensive set of RESTful APIs and real-time WebSockets to manage rural healthcare triage, emergency SOS alerts, OPD queues, hospital bed telemetry, and AI-driven facility referrals.

---

## Base URLs
- **REST API Base URL**: `http://localhost:5000/api`
- **WebSocket Gateway**: `ws://localhost:5000`

---

## Authentication & Role-Based Access (RBAC)

All endpoints requiring authentication must include the `Authorization` header:
`Authorization: Bearer <JWT_TOKEN>`

### Roles
1. `PATIENT` - Patient dashboard access, AI symptom triage, digital health card, SOS broadcast.
2. `DOCTOR` - Prioritized triage queue, AI clinical copilot, referral matcher, prescription generator.
3. `HOSPITAL_STAFF` - Live bed & equipment telemetry desk, incoming referral triage.
4. `ADMIN` - Platform analytics, user management, hospital configuration.

---

## Endpoints Summary

### 1. Auth Service (`/api/auth`)
- `POST /api/auth/register` - Register a new user (`name`, `email`, `phone`, `password`, `role`, `language`).
- `POST /api/auth/login` - Authenticate user & return JWT token.
- `POST /api/auth/send-otp` - Send SMS OTP code to phone.
- `POST /api/auth/verify-otp` - Verify SMS OTP.
- `GET /api/auth/me` - Get current authenticated user profile.

### 2. AI Symptom Triage Service (`/api/triage`)
- `POST /api/triage/evaluate` - Execute AI symptom triage evaluation without persistence.
  - **Body**: `{ "symptoms": string, "vitals": { "spo2": number, "pulseRate": number, "bpSystolic": number }, "language": string }`
  - **Response**: `{ "urgencyLevel": "GREEN"|"YELLOW"|"ORANGE"|"RED", "urgencyScore": number, "suggestedSpecialty": string, "summaryText": string, "redFlagsDetected": string[], "advisoryNotice": string }`
- `POST /api/triage/save` - Execute and save AI triage assessment to patient history.
- `GET /api/triage/history/:patientId` - Fetch past triage assessments for patient.

### 3. Queue & OPD Token Service (`/api/queue`)
- `POST /api/queue/book` - Pre-book OPD token based on triage urgency.
- `GET /api/queue/hospital/:hospitalId` - Fetch active OPD queue sorted strictly by urgency priority (RED top priority).
- `GET /api/queue/patient/:patientId` - Fetch patient appointment status.
- `PATCH /api/queue/:id/status` - Update appointment status (`WAITING`, `IN_CONSULTATION`, `COMPLETED`).

### 4. AI Referral Engine Service (`/api/referral`)
- `POST /api/referral/recommend` - Execute multi-variable hospital recommendation matching algorithm.
  - **Body**: `{ "patientId": string, "patientLat": number, "patientLng": number, "urgencyLevel": string, "requiredSpecialty": string, "requiredEquipment": string }`
- `POST /api/referral/create` - Doctor dispatches official referral request to target hospital.
- `GET /api/referral/hospital/:hospitalId` - Fetch incoming and outgoing referrals for hospital.
- `PATCH /api/referral/:id/status` - Accept or update referral status (`ACCEPTED`, `IN_TRANSIT`, `COMPLETED`).

### 5. Hospital Telemetry Service (`/api/hospitals`)
- `GET /api/hospitals` - List all health centers with live bed & equipment counts.
- `GET /api/hospitals/:id` - Hospital details, equipment list, and doctors.
- `PATCH /api/hospitals/:id/beds` - Update live bed counts (`availableBeds`, `availableIcuBeds`, `availableOxygenBeds`).
- `PATCH /api/hospitals/equipment/:equipId` - Update diagnostic equipment status.

### 6. Emergency SOS Service (`/api/sos`)
- `POST /api/sos/trigger` - Broadcast emergency distress call with GPS coordinates.
- `GET /api/sos/active` - List active SOS distress calls for emergency room dashboard.
- `PATCH /api/sos/:id/resolve` - Resolve emergency SOS.

### 7. Admin & Analytics Service (`/api/admin`)
- `GET /api/admin/analytics` - System metrics, urgency distribution breakdown, district bed occupancy %.
- `GET /api/admin/users` - List all registered users.

---

## WebSocket Events

| Event Name | Direction | Payload Description |
| :--- | :--- | :--- |
| `join_hospital` | Client -> Server | Join room `hospital_<hospitalId>` |
| `join_patient` | Client -> Server | Join room `patient_<patientId>` |
| `queue_updated` | Server -> Client | Emitted when a new token is booked or status changes |
| `hospital_resources_updated` | Server -> Client | Emitted when live bed or equipment count updates |
| `referral_updated` | Server -> Client | Emitted when referral status changes |
| `emergency_sos_broadcast` | Server -> Client | Global broadcast of emergency distress calls |

---

## Clinical Advisory Disclaimer
> All AI-generated triage scores, differential diagnosis suggestions, and facility recommendations are strictly advisory decision-support tools. Final medical diagnosis, clinical decisions, and referral confirmations must be made by qualified healthcare professionals.
