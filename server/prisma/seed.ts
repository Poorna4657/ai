import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding MediSetu AI database with Karnataka Statewide Healthcare Network...');

  // Clean existing records
  await prisma.emergencySOS.deleteMany();
  await prisma.medicineReminder.deleteMany();
  await prisma.referral.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.triageAssessment.deleteMany();
  await prisma.equipment.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.hospital.deleteMany();
  await prisma.patientProfile.deleteMany();
  await prisma.user.deleteMany();

  const commonPassword = await bcrypt.hash('password123', 10);

  // 1. Karnataka Statewide Hospitals (All Major Districts)
  const victoriaBengaluru = await prisma.hospital.create({
    data: {
      name: 'Victoria Hospital (BMCRI Tertiary Center)',
      tier: 'TERTIARY',
      address: 'Fort Road, Near KR Market, Bengaluru, Karnataka 560002',
      lat: 12.9634,
      lng: 77.5755,
      phone: '+91-80-26701150',
      totalBeds: 1000,
      availableBeds: 240,
      icuBeds: 120,
      availableIcuBeds: 28,
      oxygenBeds: 400,
      availableOxygenBeds: 95
    }
  });

  const jayadevaBengaluru = await prisma.hospital.create({
    data: {
      name: 'Sri Jayadeva Institute of Cardiovascular Sciences',
      tier: 'TERTIARY',
      address: 'Bannerghatta Road, Jayanagar 9th Block, Bengaluru 560069',
      lat: 12.9172,
      lng: 77.5968,
      phone: '+91-80-22977400',
      totalBeds: 700,
      availableBeds: 110,
      icuBeds: 90,
      availableIcuBeds: 18,
      oxygenBeds: 300,
      availableOxygenBeds: 62
    }
  });

  const krHospitalMysuru = await prisma.hospital.create({
    data: {
      name: 'K.R. Hospital (MMCRI Mysore Medical College)',
      tier: 'TERTIARY',
      address: 'Irwin Road, Sayyaji Rao Road, Mysuru, Karnataka 570001',
      lat: 12.3125,
      lng: 76.6508,
      phone: '+91-821-2520512',
      totalBeds: 850,
      availableBeds: 180,
      icuBeds: 70,
      availableIcuBeds: 15,
      oxygenBeds: 300,
      availableOxygenBeds: 74
    }
  });

  const mimsMandya = await prisma.hospital.create({
    data: {
      name: 'Mandya Institute of Medical Sciences (MIMS) Hospital',
      tier: 'TERTIARY',
      address: 'M.C. Road, Mandya Town, Karnataka 571401',
      lat: 12.5234,
      lng: 76.8967,
      phone: '+91-8232-224082',
      totalBeds: 550,
      availableBeds: 142,
      icuBeds: 50,
      availableIcuBeds: 12,
      oxygenBeds: 200,
      availableOxygenBeds: 48
    }
  });

  const ghMaddur = await prisma.hospital.create({
    data: {
      name: 'General Hospital Maddur (Mandya District)',
      tier: 'CHC',
      address: 'Maddur Main Road, Maddur Taluk, Mandya District 571428',
      lat: 12.5843,
      lng: 77.0465,
      phone: '+91-8232-274025',
      totalBeds: 100,
      availableBeds: 28,
      icuBeds: 10,
      availableIcuBeds: 3,
      oxygenBeds: 40,
      availableOxygenBeds: 14
    }
  });

  const wenlockMangaluru = await prisma.hospital.create({
    data: {
      name: 'District Wenlock Hospital Mangaluru',
      tier: 'DISTRICT',
      address: 'Hampankatta, Mangaluru, Dakshina Kannada 575001',
      lat: 12.8702,
      lng: 74.8436,
      phone: '+91-824-2423851',
      totalBeds: 750,
      availableBeds: 165,
      icuBeds: 60,
      availableIcuBeds: 14,
      oxygenBeds: 250,
      availableOxygenBeds: 58
    }
  });

  const kimsHubballi = await prisma.hospital.create({
    data: {
      name: 'KIMS Medical College & Hospital Hubballi',
      tier: 'TERTIARY',
      address: 'PB Road, Vidya Nagar, Hubballi, Dharwad 580022',
      lat: 15.3582,
      lng: 75.1415,
      phone: '+91-836-2372222',
      totalBeds: 800,
      availableBeds: 195,
      icuBeds: 65,
      availableIcuBeds: 16,
      oxygenBeds: 320,
      availableOxygenBeds: 82
    }
  });

  const rimsKalaburagi = await prisma.hospital.create({
    data: {
      name: 'RIMS Super Specialty Hospital Kalaburagi',
      tier: 'TERTIARY',
      address: 'Sedam Road, Kalaburagi, Karnataka 585105',
      lat: 17.3297,
      lng: 76.8343,
      phone: '+91-8472-278600',
      totalBeds: 600,
      availableBeds: 130,
      icuBeds: 45,
      availableIcuBeds: 9,
      oxygenBeds: 220,
      availableOxygenBeds: 46
    }
  });

  const bimsBelagavi = await prisma.hospital.create({
    data: {
      name: 'Belagavi Institute of Medical Sciences (BIMS)',
      tier: 'DISTRICT',
      address: 'Dr. B.R. Ambedkar Road, Belagavi 590001',
      lat: 15.8497,
      lng: 74.5086,
      phone: '+91-831-2403123',
      totalBeds: 650,
      availableBeds: 155,
      icuBeds: 50,
      availableIcuBeds: 11,
      oxygenBeds: 240,
      availableOxygenBeds: 60
    }
  });

  const simsShimoga = await prisma.hospital.create({
    data: {
      name: 'McGann District Teaching Hospital (SIMS Shimoga)',
      tier: 'DISTRICT',
      address: 'Sagar Road, Shivamogga, Karnataka 577201',
      lat: 13.9299,
      lng: 75.5681,
      phone: '+91-8182-222341',
      totalBeds: 500,
      availableBeds: 115,
      icuBeds: 35,
      availableIcuBeds: 8,
      oxygenBeds: 180,
      availableOxygenBeds: 42
    }
  });

  const udupiDistrict = await prisma.hospital.create({
    data: {
      name: 'District Government Hospital Udupi',
      tier: 'DISTRICT',
      address: 'Ajjarkad, Udupi, Karnataka 576101',
      lat: 13.3409,
      lng: 74.7421,
      phone: '+91-820-2520200',
      totalBeds: 250,
      availableBeds: 62,
      icuBeds: 20,
      availableIcuBeds: 5,
      oxygenBeds: 90,
      availableOxygenBeds: 24
    }
  });

  const phcBasaralu = await prisma.hospital.create({
    data: {
      name: 'Primary Health Centre (PHC) Basaralu',
      tier: 'PHC',
      address: 'Basaralu Village, Mandya Taluk, Karnataka 571416',
      lat: 12.6288,
      lng: 76.8402,
      phone: '+91-8232-282005',
      totalBeds: 15,
      availableBeds: 5,
      icuBeds: 0,
      availableIcuBeds: 0,
      oxygenBeds: 4,
      availableOxygenBeds: 2
    }
  });

  // 2. Equipment per Hospital
  await prisma.equipment.createMany({
    data: [
      { hospitalId: victoriaBengaluru.id, name: 'CT Scanner 128-Slice', total: 4, available: 3, status: 'OPERATIONAL' },
      { hospitalId: victoriaBengaluru.id, name: 'MRI 3.0T', total: 2, available: 2, status: 'OPERATIONAL' },
      { hospitalId: victoriaBengaluru.id, name: 'Dialysis Unit (30-Bed)', total: 30, available: 12, status: 'OPERATIONAL' },
      { hospitalId: jayadevaBengaluru.id, name: 'Cath Lab', total: 5, available: 3, status: 'OPERATIONAL' },
      { hospitalId: jayadevaBengaluru.id, name: 'Cardiac ICU Beds', total: 60, available: 14, status: 'OPERATIONAL' },
      { hospitalId: krHospitalMysuru.id, name: 'CT Scanner 64-Slice', total: 2, available: 2, status: 'OPERATIONAL' },
      { hospitalId: krHospitalMysuru.id, name: 'Dialysis Unit (15-Bed)', total: 15, available: 6, status: 'OPERATIONAL' },
      { hospitalId: mimsMandya.id, name: 'CT Scanner 128-Slice', total: 2, available: 2, status: 'OPERATIONAL' },
      { hospitalId: mimsMandya.id, name: 'MRI 3.0T', total: 1, available: 1, status: 'OPERATIONAL' },
      { hospitalId: wenlockMangaluru.id, name: 'Advanced Ventilators', total: 20, available: 7, status: 'OPERATIONAL' },
      { hospitalId: kimsHubballi.id, name: 'CT Scanner 64-Slice', total: 2, available: 1, status: 'OPERATIONAL' }
    ]
  });

  // 3. User & Profiles
  const adminUser = await prisma.user.create({
    data: {
      name: 'Dr. K. Gowda (Karnataka Health Commissioner)',
      email: 'admin@medisetu.ai',
      phone: '9845012345',
      passwordHash: commonPassword,
      role: 'ADMIN',
      language: 'kn',
      abhaId: 'ABHA-9900112233'
    }
  });

  const doc1User = await prisma.user.create({
    data: {
      name: 'Dr. Ningappa Gowda',
      email: 'doctor@medisetu.ai',
      phone: '9845112233',
      passwordHash: commonPassword,
      role: 'DOCTOR',
      language: 'kn',
      abhaId: 'ABHA-1122334455'
    }
  });

  const doc1 = await prisma.doctor.create({
    data: {
      userId: doc1User.id,
      hospitalId: phcBasaralu.id,
      name: 'Dr. Ningappa Gowda',
      specialization: 'General Physician & Rural Health Officer',
      schedule: '09:00 - 17:00',
      isAvailable: true
    }
  });

  const doc2User = await prisma.user.create({
    data: {
      name: 'Dr. Manjunath Swamy',
      email: 'manjunath.mims@medisetu.ai',
      phone: '9845223344',
      passwordHash: commonPassword,
      role: 'DOCTOR',
      language: 'en',
      abhaId: 'ABHA-2233445566'
    }
  });

  await prisma.doctor.create({
    data: {
      userId: doc2User.id,
      hospitalId: mimsMandya.id,
      name: 'Dr. Manjunath Swamy',
      specialization: 'Cardiology & Critical Care (MIMS Mandya)',
      schedule: '08:00 - 18:00',
      isAvailable: true
    }
  });

  const staffUser = await prisma.user.create({
    data: {
      name: 'Staff Coordinator MIMS Mandya',
      email: 'staff@medisetu.ai',
      phone: '9845334455',
      passwordHash: commonPassword,
      role: 'HOSPITAL_STAFF',
      language: 'en',
      abhaId: 'ABHA-3344556677'
    }
  });

  const patient1User = await prisma.user.create({
    data: {
      name: 'Kumaraswamy B.',
      email: 'patient@medisetu.ai',
      phone: '9845445566',
      passwordHash: commonPassword,
      role: 'PATIENT',
      language: 'kn',
      abhaId: 'ABHA-4455667788'
    }
  });

  const patient1Profile = await prisma.patientProfile.create({
    data: {
      userId: patient1User.id,
      age: 52,
      gender: 'Male',
      bloodGroup: 'O+',
      emergencyContact: '9845445500',
      chronicConditions: 'Hypertension, Type 2 Diabetes',
      address: 'Basaralu Village, Mandya Taluk, Karnataka'
    }
  });

  // 4. Triage Assessment
  await prisma.triageAssessment.create({
    data: {
      patientId: patient1Profile.id,
      symptoms: 'Acute chest pain radiating to left jaw, shortness of breath, and profuse sweating for 1 hour',
      language: 'kn',
      vitals: JSON.stringify({ bpSystolic: 165, bpDiastolic: 100, pulseRate: 112, spo2: 90, temperatureF: 98.4 }),
      urgencyLevel: 'RED',
      urgencyScore: 92,
      summaryText: 'Critical Acute Cardiac Event suspected. Low SpO2 (90%) with hypertensive crisis.',
      advisoryNotice: 'DISCLAIMER: AI Triage recommendation. Immediate clinical confirmation by MIMS Mandya Cardiology required.'
    }
  });

  // 5. OPD Token Appointments
  await prisma.appointment.create({
    data: {
      patientId: patient1Profile.id,
      doctorId: doc1.id,
      hospitalId: phcBasaralu.id,
      date: new Date().toISOString().split('T')[0],
      timeSlot: 'Emergency OPD Token',
      urgencyLevel: 'RED',
      tokenNumber: 101,
      status: 'WAITING'
    }
  });

  // 6. Referral to MIMS Mandya
  await prisma.referral.create({
    data: {
      patientId: patient1Profile.id,
      sourceHospitalId: phcBasaralu.id,
      targetHospitalId: mimsMandya.id,
      urgencyLevel: 'RED',
      reason: 'Acute Suspected Myocardial Infarction requiring Cath Lab & ICU Bed #12 at MIMS Mandya',
      status: 'ACCEPTED',
      matchScore: 96.5,
      distanceKm: 18.5,
      matchedSpecialist: 'Dr. Manjunath Swamy (MIMS Cardiology)',
      matchedEquipment: 'CT Scanner 128-Slice & ICU Bed #12',
      notes: 'Patient dispatched via 108 Emergency Ambulance along Bengaluru-Mysuru Corridor.'
    }
  });

  console.log('Database successfully seeded with Karnataka Statewide Healthcare Network dataset!');
  console.log('Districts Seeded: Bengaluru, Mysuru, Mandya, Mangaluru, Hubballi, Kalaburagi, Belagavi, Shimoga, Udupi');
}

main()
  .catch((e) => {
    console.error('Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
