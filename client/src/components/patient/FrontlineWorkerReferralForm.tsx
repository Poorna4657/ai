import React, { useState } from 'react';
import { calculateReferralIntelligence, ReferralIntelligenceResult } from '../../services/referralIntelligenceEngine';
import { ReferralHandshakeTracker } from './ReferralHandshakeTracker';
import { ReferralIntelligenceScoreCard } from './ReferralIntelligenceScoreCard';
import { createInitialHandshakeRecord } from '../../services/referralHandshakeEngine';
import {
  UserCheck, Stethoscope, Activity, ShieldAlert, Sparkles, Building2, PhoneCall, CheckCircle2,
  Clock, Truck, Navigation, FileText, ArrowRight, Send, AlertTriangle, QrCode
} from 'lucide-react';

export const FrontlineWorkerReferralForm: React.FC = () => {
  // Form State
  const [patientName, setPatientName] = useState('Kumaraswamy B.');
  const [patientAge, setPatientAge] = useState<number>(58);
  const [patientGender, setPatientGender] = useState('Male');
  const [patientPhone, setPatientPhone] = useState('+91 9845445566');
  const [abhaId, setAbhaId] = useState('ABHA-4455667788');
  const [villageLocation, setVillageLocation] = useState('Basaralu Village, Mandya Taluk');

  // Frontline Worker Metadata
  const [workerName, setWorkerName] = useState('Suma L. (ASHA Worker #402)');
  const [workerId, setWorkerId] = useState('ASHA-KAR-402');

  // Clinical Symptoms & Vitals Telemetry
  const [symptoms, setSymptoms] = useState('Sudden onset chest pressure, dyspnea, cold sweating radiating to left arm.');
  const [spo2, setSpo2] = useState<number>(89);
  const [bpSystolic, setBpSystolic] = useState<number>(165);
  const [pulseRate, setPulseRate] = useState<number>(112);
  const [bodyTemp, setBodyTemp] = useState<number>(99.2);

  // Result & Pass State
  const [generatedPass, setGeneratedPass] = useState<any | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleGenerateReferral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!symptoms.trim()) return;

    setIsSubmitting(true);

    const refIntel: ReferralIntelligenceResult = calculateReferralIntelligence(
      symptoms,
      { spo2, bpSystolic, pulseRate },
      patientAge,
      patientAge < 12 || patientAge > 65
    );

    const refPassId = `REF-KAR-${Math.floor(1000 + Math.random() * 9000)}`;

    const passData = {
      passId: refPassId,
      timestamp: new Date().toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }),
      patientName,
      patientAge,
      patientGender,
      patientPhone,
      abhaId,
      villageLocation,
      workerName,
      workerId,
      symptoms,
      vitals: { spo2, bpSystolic, pulseRate, bodyTemp },
      refIntel,
      handshakeRecord: createInitialHandshakeRecord(
        refPassId,
        patientName,
        patientPhone,
        abhaId,
        `${villageLocation} PHC`,
        refIntel.destinationHospital,
        refIntel.riskLevel === 'CRITICAL' ? 'RED' : refIntel.riskLevel === 'HIGH' ? 'ORANGE' : 'YELLOW'
      )
    };

    setTimeout(() => {
      setGeneratedPass(passData);
      setIsSubmitting(false);
    }, 600);
  };

  return (
    <div className="space-y-8">
      {/* Frontline & Patient Emergency Referral Intake Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md glow-primary">
            <UserCheck className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black text-[#00A896] uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#00A896] animate-pulse" />
              <span>Frontline Worker & Patient Portal</span>
            </div>
            <h2 className="text-xl font-black text-[#172B4D]">Instant Emergency Referral Dispatch Form</h2>
          </div>
        </div>

        <form onSubmit={handleGenerateReferral} className="space-y-6">
          {/* Section 1: Patient Profile & Frontline Worker Details */}
          <div className="space-y-3">
            <h3 className="text-xs font-black text-[#1565C0] uppercase tracking-wider flex items-center gap-2">
              <UserCheck className="w-4 h-4" />
              <span>1. Patient Identity & Frontline Health Worker Details</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-bold text-[#172B4D] block mb-1">Patient Full Name</label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#172B4D] block mb-1">Age & Gender</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    value={patientAge}
                    onChange={(e) => setPatientAge(Number(e.target.value))}
                    className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
                  />
                  <select
                    value={patientGender}
                    onChange={(e) => setPatientGender(e.target.value)}
                    className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-[#172B4D] block mb-1">ABHA Health Card ID</label>
                <input
                  type="text"
                  required
                  value={abhaId}
                  onChange={(e) => setAbhaId(e.target.value)}
                  className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-mono font-bold focus:outline-none focus:border-[#1565C0]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
              <div>
                <label className="text-xs font-bold text-[#172B4D] block mb-1">Patient Contact Phone</label>
                <input
                  type="text"
                  required
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#172B4D] block mb-1">Village / Sector Location</label>
                <input
                  type="text"
                  required
                  value={villageLocation}
                  onChange={(e) => setVillageLocation(e.target.value)}
                  className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-[#172B4D] block mb-1">ASHA / ANM Worker Name & ID</label>
                <input
                  type="text"
                  required
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#00A896] font-bold focus:outline-none focus:border-[#1565C0]"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Clinical Symptoms & Vital Telemetry */}
          <div className="space-y-3 pt-4 border-t border-slate-200">
            <h3 className="text-xs font-black text-[#1565C0] uppercase tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#00A896]" />
              <span>2. Patient Chief Complaint & Vitals Telemetry</span>
            </h3>

            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Describe Patient Symptoms & Problem</label>
              <textarea
                rows={2}
                required
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder="Enter detailed symptoms (e.g. Severe chest pain, breathing difficulty, high fever...)"
                className="w-full p-3 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            {/* Dedicated Frontline Vitals Input Console */}
            <div className="space-y-4 pt-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-black text-[#172B4D] uppercase tracking-wider block">
                  Frontline Vitals Measurement Console
                </label>
                <span className="text-[10px] text-[#00A896] font-bold">Tap quick presets or enter exact values</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* 1. Blood Pressure (BP Systolic / Diastolic) */}
                <div className="p-4 bg-white rounded-2xl border-2 border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#172B4D]">1. Blood Pressure (BP)</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${bpSystolic >= 160 ? 'bg-red-100 text-red-700' : bpSystolic >= 140 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {bpSystolic >= 160 ? 'HYPERTENSIVE CRISIS' : bpSystolic >= 140 ? 'ELEVATED BP' : 'NORMAL BP'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-[10px] text-[#64748B] block font-bold">Systolic (mmHg)</span>
                      <input
                        type="number"
                        required
                        value={bpSystolic}
                        onChange={(e) => setBpSystolic(Number(e.target.value))}
                        className="w-full p-2 bg-[#F7FAFC] border border-slate-300 rounded-xl text-sm font-mono font-black text-[#172B4D] text-center"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-[#64748B] block font-bold">Diastolic (mmHg)</span>
                      <input
                        type="number"
                        required
                        value={100}
                        onChange={() => {}}
                        className="w-full p-2 bg-[#F7FAFC] border border-slate-300 rounded-xl text-sm font-mono font-black text-[#172B4D] text-center"
                      />
                    </div>
                  </div>

                  {/* BP Quick Presets */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button type="button" onClick={() => setBpSystolic(120)} className="px-2 py-1 bg-slate-100 hover:bg-blue-50 text-[10px] font-bold text-[#172B4D] rounded-lg border border-slate-200">
                      120/80
                    </button>
                    <button type="button" onClick={() => setBpSystolic(145)} className="px-2 py-1 bg-slate-100 hover:bg-amber-50 text-[10px] font-bold text-[#172B4D] rounded-lg border border-slate-200">
                      145/90
                    </button>
                    <button type="button" onClick={() => setBpSystolic(165)} className="px-2 py-1 bg-red-50 hover:bg-red-100 text-[10px] font-black text-red-700 rounded-lg border border-red-300">
                      165/100 ⚠️
                    </button>
                  </div>
                </div>

                {/* 2. SpO2 Oxygen Saturation (%) */}
                <div className="p-4 bg-white rounded-2xl border-2 border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#172B4D]">2. Oxygen Saturation (SpO2)</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${spo2 < 92 ? 'bg-red-100 text-red-700' : spo2 < 95 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {spo2 < 92 ? 'CRITICAL LOW O2' : spo2 < 95 ? 'MILD HYPOXIA' : 'NORMAL O2'}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        required
                        value={spo2}
                        onChange={(e) => setSpo2(Number(e.target.value))}
                        className={`w-full p-2 bg-[#F7FAFC] border rounded-xl text-base font-mono font-black text-center ${spo2 < 92 ? 'border-red-500 text-red-600' : 'border-slate-300 text-[#172B4D]'}`}
                      />
                      <span className="text-xs font-black text-[#64748B]">%</span>
                    </div>
                  </div>

                  {/* SpO2 Quick Presets */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button type="button" onClick={() => setSpo2(98)} className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 text-[10px] font-bold text-[#172B4D] rounded-lg border border-slate-200">
                      98% Normal
                    </button>
                    <button type="button" onClick={() => setSpo2(93)} className="px-2 py-1 bg-slate-100 hover:bg-amber-50 text-[10px] font-bold text-[#172B4D] rounded-lg border border-slate-200">
                      93% Low
                    </button>
                    <button type="button" onClick={() => setSpo2(89)} className="px-2 py-1 bg-red-50 hover:bg-red-100 text-[10px] font-black text-red-700 rounded-lg border border-red-300">
                      89% Emergency 🔴
                    </button>
                  </div>
                </div>

                {/* 3. Pulse Rate (BPM) */}
                <div className="p-4 bg-white rounded-2xl border-2 border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-[#172B4D]">3. Pulse Rate (BPM)</span>
                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${pulseRate > 100 ? 'bg-amber-100 text-amber-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {pulseRate > 100 ? 'TACHYCARDIA' : 'NORMAL PULSE'}
                    </span>
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        required
                        value={pulseRate}
                        onChange={(e) => setPulseRate(Number(e.target.value))}
                        className="w-full p-2 bg-[#F7FAFC] border border-slate-300 rounded-xl text-base font-mono font-black text-[#172B4D] text-center"
                      />
                      <span className="text-xs font-black text-[#64748B]">BPM</span>
                    </div>
                  </div>

                  {/* Pulse Quick Presets */}
                  <div className="flex items-center gap-1.5 pt-1">
                    <button type="button" onClick={() => setPulseRate(72)} className="px-2 py-1 bg-slate-100 hover:bg-emerald-50 text-[10px] font-bold text-[#172B4D] rounded-lg border border-slate-200">
                      72 Normal
                    </button>
                    <button type="button" onClick={() => setPulseRate(112)} className="px-2 py-1 bg-amber-50 hover:bg-amber-100 text-[10px] font-black text-amber-800 rounded-lg border border-amber-300">
                      112 High ⚠️
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-pill w-full text-xs py-4 font-black shadow-lg"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Evaluating & Generating Referral Pass...' : 'Generate AI Referral & Dispatch 108 Emergency Handshake'}</span>
          </button>
        </form>
      </div>

      {/* Generated Digital ABHA Emergency Referral Pass */}
      {generatedPass && (
        <div className="space-y-6">
          {/* Digital Pass Banner Card */}
          <div className="bg-white p-6 rounded-3xl border-2 border-[#1565C0] shadow-2xl glow-primary space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md">
                  <FileText className="w-6 h-6 stroke-[2.5]" />
                </div>
                <div>
                  <span className="text-[10px] font-black text-[#00A896] uppercase tracking-widest block">Official Karnataka Health Stack Pass</span>
                  <h3 className="text-xl font-black text-[#172B4D]">Digital ABHA Emergency Referral Pass</h3>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-[#F7FAFC] p-3 rounded-2xl border border-slate-200">
                <QrCode className="w-10 h-10 text-[#1565C0]" />
                <div>
                  <span className="text-[10px] text-[#64748B] block font-bold uppercase">Pass Reference #</span>
                  <strong className="text-base font-mono font-black text-[#1565C0]">{generatedPass.passId}</strong>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs font-bold">
              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200">
                <span className="text-[10px] text-[#64748B] uppercase block">Patient Name</span>
                <strong className="text-[#172B4D] text-sm block">{generatedPass.patientName} ({generatedPass.patientAge}y, {generatedPass.patientGender})</strong>
              </div>

              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200">
                <span className="text-[10px] text-[#64748B] uppercase block">Frontline Worker</span>
                <strong className="text-[#00A896] text-xs block">{generatedPass.workerName}</strong>
              </div>

              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200">
                <span className="text-[10px] text-[#64748B] uppercase block">Matched Hospital</span>
                <strong className="text-[#1565C0] text-xs block">{generatedPass.refIntel.destinationHospital}</strong>
              </div>

              <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200">
                <span className="text-[10px] text-[#64748B] uppercase block">Referral Score</span>
                <strong className="text-red-600 text-sm font-mono block">{generatedPass.refIntel.referralScore} / 100 ({generatedPass.refIntel.riskLevel})</strong>
              </div>
            </div>
          </div>

          {/* Flagship Killer Feature 1: Referral Intelligence Score Card */}
          <ReferralIntelligenceScoreCard
            symptoms={generatedPass.symptoms}
            vitals={{ spo2: generatedPass.vitals.spo2, bpSystolic: generatedPass.vitals.bpSystolic, pulseRate: generatedPass.vitals.pulseRate }}
            userAge={generatedPass.patientAge}
          />

          {/* Flagship Killer Feature 2: Closed-Loop Referral Handshake Progress Stepper */}
          <ReferralHandshakeTracker initialRecord={generatedPass.handshakeRecord} />
        </div>
      )}
    </div>
  );
};
