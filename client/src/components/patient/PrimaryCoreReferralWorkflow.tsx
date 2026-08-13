import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { calculateAITriage, TriageResult } from '../../services/aiTriageEngine';
import { extractRequiredServices, matchAndRankFacilities, MatchedFacilityResult } from '../../services/facilityCapabilityMatcher';
import { ReferralHandshakeTracker } from './ReferralHandshakeTracker';
import { ReferralIntelligenceScoreCard } from './ReferralIntelligenceScoreCard';
import { createInitialHandshakeRecord } from '../../services/referralHandshakeEngine';
import {
  UserCheck, Activity, ShieldAlert, Sparkles, Building2, PhoneCall, CheckCircle2,
  Clock, Truck, Navigation, FileText, ArrowRight, Send, AlertTriangle, QrCode, Search, Heart, Check, ChevronRight, RefreshCw, Info, AlertOctagon
} from 'lucide-react';

export const PrimaryCoreReferralWorkflow: React.FC = () => {
  const { user } = useAuth();
  const { t, language } = useLanguage();

  // Workflow Wizard Step (1: Patient Info -> 2: Symptoms -> 3: Vitals -> 4: Triage & Recommendation -> 5: Confirmed Referral)
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Step 1: Patient Information & Medical History
  const [patientName, setPatientName] = useState(user?.name || 'Kumaraswamy B.');
  const [age, setAge] = useState<number>(58);
  const [gender, setGender] = useState('Male');
  const [phone, setPhone] = useState(user?.phone || '+91 9845445566');
  const [location, setLocation] = useState('Basaralu Village, Mandya Taluk');
  const [chronicConditions, setChronicConditions] = useState('Hypertension, Type 2 Diabetes');
  const [currentMedications, setCurrentMedications] = useState('Amlodipine 5mg, Aspirin 75mg');
  const [allergies, setAllergies] = useState('Penicillin');

  // Step 2: Symptoms & Problem
  const [selectedPredefinedSymptoms, setSelectedPredefinedSymptoms] = useState<string[]>(['Chest pain', 'Difficulty breathing']);
  const [freeTextProblem, setFreeTextProblem] = useState('Sudden onset heavy pressure on chest radiating to left arm with dyspnea and cold sweating for the past 45 mins.');
  const [symptomDuration, setSymptomDuration] = useState('45 Minutes');
  const [severityRating, setSeverityRating] = useState<number>(8); // 1-10 scale
  const [isWorsening, setIsWorsening] = useState<boolean>(true);

  // Step 3: Basic Vital Signs with Validation
  const [bpSystolic, setBpSystolic] = useState<number>(165);
  const [bpDiastolic, setBpDiastolic] = useState<number>(100);
  const [spo2, setSpo2] = useState<number>(89);
  const [pulseRate, setPulseRate] = useState<number>(112);
  const [bodyTemp, setBodyTemp] = useState<number>(99.2);
  const [respRate, setRespRate] = useState<number>(24);
  const [glucose, setGlucose] = useState<number | undefined>(145);
  const [weight, setWeight] = useState<number | undefined>(68);

  // Vitals Validation Error
  const [vitalsError, setVitalsError] = useState<string>('');

  // Step 4 & 5: AI Triage, Capability Matching & Ranking Results
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [isAiFallback, setIsAiFallback] = useState<boolean>(false);
  const [extractedServices, setExtractedServices] = useState<string[]>([]);
  const [rankedFacilities, setRankedFacilities] = useState<MatchedFacilityResult[]>([]);
  const [selectedFacility, setSelectedFacility] = useState<MatchedFacilityResult | null>(null);

  // Step 6: Confirmed Referral Record
  const [confirmedReferralId, setConfirmedReferralId] = useState<string | null>(null);
  const [handshakeRecord, setHandshakeRecord] = useState<any | null>(null);

  const predefinedSymptomOptions = [
    'Chest pain', 'Difficulty breathing', 'Fever', 'Severe headache',
    'Abdominal pain', 'Vomiting', 'Diarrhea', 'Dizziness', 'Weakness',
    'Injury', 'Bleeding', 'Loss of consciousness', 'Pregnancy-related symptoms', 'Other'
  ];

  const toggleSymptom = (sym: string) => {
    setSelectedPredefinedSymptoms((prev) =>
      prev.includes(sym) ? prev.filter((s) => s !== sym) : [...prev, sym]
    );
  };

  // Validate Vitals against physically impossible values
  const validateVitals = (): boolean => {
    if (bpSystolic < 50 || bpSystolic > 260) {
      setVitalsError('Systolic BP must be between 50 and 260 mmHg');
      return false;
    }
    if (bpDiastolic < 30 || bpDiastolic > 160) {
      setVitalsError('Diastolic BP must be between 30 and 160 mmHg');
      return false;
    }
    if (spo2 < 50 || spo2 > 100) {
      setVitalsError('SpO2 Oxygen Saturation must be between 50% and 100%');
      return false;
    }
    if (pulseRate < 30 || pulseRate > 240) {
      setVitalsError('Pulse Rate must be between 30 and 240 BPM');
      return false;
    }
    if (bodyTemp < 90 || bodyTemp > 108) {
      setVitalsError('Body Temperature must be between 90°F and 108°F');
      return false;
    }
    if (respRate < 8 || respRate > 60) {
      setVitalsError('Respiratory Rate must be between 8 and 60 breaths/min');
      return false;
    }
    setVitalsError('');
    return true;
  };

  const handleProcessTriageAndMatching = () => {
    if (!validateVitals()) return;

    const fullSymptomText = [...selectedPredefinedSymptoms, freeTextProblem].join(' ');

    // AI Triage & Fallback Calculation
    let aiRes: TriageResult;
    try {
      aiRes = calculateAITriage(fullSymptomText, { spo2, bpSystolic, pulseRate }, language);
      setIsAiFallback(false);
    } catch (e) {
      // Deterministic rule-based fallback
      const isCritical = spo2 < 90 || bpSystolic > 160 || selectedPredefinedSymptoms.includes('Chest pain');
      aiRes = {
        urgencyLevel: isCritical ? 'RED' : 'YELLOW',
        urgencyScore: isCritical ? 88 : 45,
        summaryText: isCritical
          ? 'Rule-based fallback assessment: High risk respiratory/cardiac distress detected.'
          : 'Rule-based fallback assessment: Moderate symptoms detected.',
        suggestedSpecialty: isCritical ? 'Cardiology / ICU' : 'General Medicine',
        redFlagsDetected: isCritical ? ['Chest Pain', 'Low SpO2'] : [],
        whoImciProtocolsTriggered: isCritical ? ['Emergency Triage Protocol Class I'] : ['Routine Care'],
        advisoryNotice: 'Rule-based fallback assessment active.',
        recommendedActions: ['Seek prompt clinical evaluation at nearest tertiary hospital.']
      };
      setIsAiFallback(true);
    }

    setTriageResult(aiRes);

    // Extract Required Healthcare Capabilities
    const reqExt = extractRequiredServices(selectedPredefinedSymptoms, freeTextProblem, { spo2, bpSystolic, pulseRate, bodyTemp });
    setExtractedServices(reqExt.requiredServices);

    // Match & Rank Suitable Facilities
    const ranked = matchAndRankFacilities(reqExt.requiredServices, { lat: 12.5234, lng: 76.8967 });
    setRankedFacilities(ranked);
    if (ranked.length > 0) {
      setSelectedFacility(ranked[0]);
    }

    setCurrentStep(4);
  };

  const handleCreateReferral = () => {
    if (!selectedFacility) return;

    const refId = `REF-2026-${Math.floor(100000 + Math.random() * 900000)}`;
    setConfirmedReferralId(refId);

    const initialHs = createInitialHandshakeRecord(
      refId,
      patientName,
      phone,
      user?.abhaId || 'ABHA-4455667788',
      location,
      selectedFacility.facilityName,
      triageResult?.urgencyLevel === 'RED' ? 'RED' : triageResult?.urgencyLevel === 'ORANGE' ? 'ORANGE' : 'YELLOW'
    );
    setHandshakeRecord(initialHs);
    setCurrentStep(5);
  };

  return (
    <div className="space-y-8">
      {/* Primary Header Wizard Navigation Bar */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-4 glow-primary">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md">
              <Activity className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 text-[10px] font-black text-[#00A896] uppercase tracking-widest">
                <Sparkles className="w-3.5 h-3.5 text-[#00A896] animate-pulse" />
                <span>Primary Clinical Referral Workflow</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-[#172B4D]">Patient Triage & Smart Facility Matcher</h1>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-black text-[#1565C0]">
            <span>Step {currentStep} of 5</span>
          </div>
        </div>

        {/* Wizard Progress Pills */}
        <div className="grid grid-cols-5 gap-2 text-center text-xs font-black">
          {[
            { step: 1, label: '1. Patient Info' },
            { step: 2, label: '2. Symptoms' },
            { step: 3, label: '3. Vitals' },
            { step: 4, label: '4. AI Triage & Match' },
            { step: 5, label: '5. Referral Pass' }
          ].map((s) => (
            <div
              key={s.step}
              onClick={() => { if (s.step < currentStep) setCurrentStep(s.step); }}
              className={`p-2.5 rounded-2xl border transition ${
                currentStep === s.step
                  ? 'date-pill-active scale-105 shadow-md'
                  : currentStep > s.step
                  ? 'bg-blue-50 border-blue-200 text-[#1565C0] cursor-pointer'
                  : 'bg-[#F7FAFC] border-slate-200 text-[#64748B]'
              }`}
            >
              <div className="truncate">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* STEP 1: PATIENT INFORMATION & MEDICAL HISTORY */}
      {currentStep === 1 && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
          <h2 className="text-lg font-black text-[#172B4D] flex items-center gap-2 border-b border-slate-200 pb-3">
            <UserCheck className="w-5 h-5 text-[#1565C0]" />
            <span>Step 1: Patient Profile & Medical History</span>
          </h2>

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
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
                />
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Phone Number</label>
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Current Village / Sector Location</label>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Existing Medical Conditions</label>
              <input
                type="text"
                value={chronicConditions}
                onChange={(e) => setChronicConditions(e.target.value)}
                placeholder="e.g. Hypertension, Diabetes"
                className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Current Medications & Allergies</label>
              <input
                type="text"
                value={currentMedications}
                onChange={(e) => setCurrentMedications(e.target.value)}
                placeholder="e.g. Amlodipine 5mg, Penicillin allergy"
                className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
              />
            </div>
          </div>

          <button
            onClick={() => setCurrentStep(2)}
            className="btn-primary-pill w-full text-xs py-3.5 font-black shadow-md flex items-center justify-center gap-2"
          >
            <span>Proceed to Symptoms & Health Problem Input</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: SYMPTOMS & HEALTH PROBLEM */}
      {currentStep === 2 && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
          <h2 className="text-lg font-black text-[#172B4D] flex items-center gap-2 border-b border-slate-200 pb-3">
            <Activity className="w-5 h-5 text-[#00A896]" />
            <span>Step 2: Symptoms & Health Problem Selection</span>
          </h2>

          <div className="space-y-3">
            <label className="text-xs font-bold text-[#172B4D] block">Predefined Symptom Cards (Tap all that apply):</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {predefinedSymptomOptions.map((sym) => {
                const isSel = selectedPredefinedSymptoms.includes(sym);
                return (
                  <button
                    key={sym}
                    type="button"
                    onClick={() => toggleSymptom(sym)}
                    className={`p-3 rounded-2xl border text-xs text-left font-black transition flex items-center justify-between ${
                      isSel
                        ? 'bg-blue-50 border-[#1565C0] text-[#1565C0] shadow-sm'
                        : 'bg-[#F7FAFC] border-slate-200 text-[#172B4D] hover:border-slate-300'
                    }`}
                  >
                    <span>{sym}</span>
                    {isSel && <Check className="w-4 h-4 text-[#1565C0]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <label className="text-xs font-bold text-[#172B4D] block">Describe Patient's Problem (Free-text):</label>
            <textarea
              rows={3}
              required
              value={freeTextProblem}
              onChange={(e) => setFreeTextProblem(e.target.value)}
              placeholder="Describe the problem in detail (e.g. Chest pain, difficulty breathing, onset, radiating pain...)"
              className="w-full p-3 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Symptom Duration</label>
              <input
                type="text"
                value={symptomDuration}
                onChange={(e) => setSymptomDuration(e.target.value)}
                placeholder="e.g. 45 Minutes, 2 Days"
                className="w-full p-2.5 bg-[#F7FAFC] border border-slate-300 rounded-xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0]"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Symptom Severity (1 - 10): {severityRating}/10</label>
              <input
                type="range"
                min="1"
                max="10"
                value={severityRating}
                onChange={(e) => setSeverityRating(Number(e.target.value))}
                className="w-full accent-[#1565C0] h-2 bg-slate-200 rounded-lg cursor-pointer mt-2"
              />
            </div>

            <div className="flex items-center gap-3 pt-4">
              <label className="text-xs font-bold text-[#172B4D]">Are symptoms getting worse?</label>
              <button
                type="button"
                onClick={() => setIsWorsening(!isWorsening)}
                className={`px-4 py-2 rounded-xl text-xs font-black transition ${
                  isWorsening ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-slate-100 text-slate-700 border border-slate-200'
                }`}
              >
                {isWorsening ? 'YES (Worsening)' : 'NO (Stable)'}
              </button>
            </div>
          </div>

          <div className="flex justify-between gap-3 pt-2">
            <button
              onClick={() => setCurrentStep(1)}
              className="px-5 py-3 bg-[#F7FAFC] hover:bg-slate-100 border border-slate-300 text-[#172B4D] font-black text-xs rounded-full"
            >
              Back
            </button>
            <button
              onClick={() => setCurrentStep(3)}
              className="btn-primary-pill text-xs py-3.5 px-6 font-black shadow-md flex items-center gap-2"
            >
              <span>Proceed to Basic Vital Signs Input</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: BASIC VITAL SIGNS WITH INPUT VALIDATION */}
      {currentStep === 3 && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
          <h2 className="text-lg font-black text-[#172B4D] flex items-center gap-2 border-b border-slate-200 pb-3">
            <Activity className="w-5 h-5 text-[#1565C0]" />
            <span>Step 3: Basic Vital Signs Telemetry</span>
          </h2>

          {vitalsError && (
            <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-xs text-red-700 font-black text-center flex items-center justify-center gap-2">
              <AlertOctagon className="w-4 h-4 text-red-600" />
              <span>{vitalsError}</span>
            </div>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
            <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
              <label className="text-xs font-black text-[#172B4D] block">Blood Pressure (Systolic)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  required
                  value={bpSystolic}
                  onChange={(e) => setBpSystolic(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono font-black text-[#172B4D]"
                />
                <span className="text-xs text-[#64748B] font-bold">mmHg</span>
              </div>
              <span className="text-[10px] text-[#64748B]">Normal range: 90 - 120 mmHg</span>
            </div>

            <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
              <label className="text-xs font-black text-[#172B4D] block">Blood Pressure (Diastolic)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  required
                  value={bpDiastolic}
                  onChange={(e) => setBpDiastolic(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono font-black text-[#172B4D]"
                />
                <span className="text-xs text-[#64748B] font-bold">mmHg</span>
              </div>
              <span className="text-[10px] text-[#64748B]">Normal range: 60 - 80 mmHg</span>
            </div>

            <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
              <label className="text-xs font-black text-[#172B4D] block">SpO2 Oxygen Saturation</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  required
                  value={spo2}
                  onChange={(e) => setSpo2(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono font-black text-red-600"
                />
                <span className="text-xs text-[#64748B] font-bold">%</span>
              </div>
              <span className="text-[10px] text-red-600 font-bold">Low if &lt; 92%</span>
            </div>

            <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
              <label className="text-xs font-black text-[#172B4D] block">Pulse Rate</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  required
                  value={pulseRate}
                  onChange={(e) => setPulseRate(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono font-black text-[#172B4D]"
                />
                <span className="text-xs text-[#64748B] font-bold">BPM</span>
              </div>
              <span className="text-[10px] text-[#64748B]">Normal range: 60 - 100 BPM</span>
            </div>

            <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
              <label className="text-xs font-black text-[#172B4D] block">Body Temperature</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  step="0.1"
                  required
                  value={bodyTemp}
                  onChange={(e) => setBodyTemp(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono font-black text-[#172B4D]"
                />
                <span className="text-xs text-[#64748B] font-bold">°F</span>
              </div>
              <span className="text-[10px] text-[#64748B]">Fever if &gt; 99.5°F</span>
            </div>

            <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
              <label className="text-xs font-black text-[#172B4D] block">Respiratory Rate</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  required
                  value={respRate}
                  onChange={(e) => setRespRate(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-sm font-mono font-black text-[#172B4D]"
                />
                <span className="text-xs text-[#64748B] font-bold">breaths/min</span>
              </div>
              <span className="text-[10px] text-[#64748B]">Normal range: 12 - 20 bpm</span>
            </div>
          </div>

          <div className="flex justify-between gap-3 pt-2">
            <button
              onClick={() => setCurrentStep(2)}
              className="px-5 py-3 bg-[#F7FAFC] hover:bg-slate-100 border border-slate-300 text-[#172B4D] font-black text-xs rounded-full"
            >
              Back
            </button>
            <button
              onClick={handleProcessTriageAndMatching}
              className="btn-primary-pill text-xs py-3.5 px-6 font-black shadow-md flex items-center gap-2"
            >
              <span>Trigger AI Triage & Capability Matcher</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: AI TRIAGE, CAPABILITY MATCHING & SMART RANKING */}
      {currentStep === 4 && triageResult && (
        <div className="space-y-6">
          {/* Emergency Safety Guardrail Alert if Life-Threatening Indicators Detected */}
          {(triageResult.urgencyLevel === 'RED' || spo2 < 90) && (
            <div className="p-6 bg-red-50 border-2 border-red-500 rounded-3xl space-y-3 shadow-xl glow-red animate-pulse">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-8 h-8 text-red-600 shrink-0" />
                <div>
                  <h3 className="text-lg font-black text-red-700 uppercase">⚠️ Possible Medical Emergency</h3>
                  <p className="text-xs font-black text-red-800">
                    Seek immediate professional medical attention! Life-threatening indicators detected (SpO2: {spo2}%, Acute Chest Pain).
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* AI Triage Classification Card with Explanation */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full ${triageResult.urgencyLevel === 'RED' ? 'bg-red-600 animate-ping' : 'bg-orange-500'}`} />
                <h3 className="text-base font-black text-[#172B4D] uppercase">
                  Preliminary Urgency Classification: {triageResult.urgencyLevel} (Score: {triageResult.urgencyScore}/100)
                </h3>
              </div>

              {isAiFallback && (
                <span className="px-3 py-1 bg-amber-100 text-amber-800 font-black rounded-full text-xs">
                  Rule-based fallback assessment
                </span>
              )}
            </div>

            <p className="text-xs text-[#172B4D] font-bold leading-relaxed">
              <strong>Triage Assessment Reason:</strong> {triageResult.summaryText}
            </p>

            <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200 text-[11px] text-[#64748B] italic font-bold">
              Medical Disclaimer: This tool provides preliminary referral support and does not replace professional medical diagnosis or treatment.
            </div>
          </div>

          {/* Capability Matching & Smart Ranking Results */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-black text-[#00A896] uppercase tracking-widest">Smart Capability Matcher</span>
                <h3 className="text-lg font-black text-[#172B4D]">Facility Capability Ranking System</h3>
              </div>
              <span className="px-3 py-1 bg-blue-100 text-[#1565C0] font-black rounded-full text-xs">
                {extractedServices.length} Required Services Extracted
              </span>
            </div>

            {/* 🥇 BEST RECOMMENDED FACILITY CARD */}
            {rankedFacilities.length > 0 && (
              <div className="space-y-4">
                <span className="text-xs font-black text-[#1565C0] uppercase tracking-wider block">
                  🥇 Recommended Healthcare Facility (Rank #1)
                </span>

                <div className="p-6 bg-white border-2 border-[#1565C0] rounded-3xl shadow-xl space-y-4 glow-primary">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
                    <div>
                      <span className="px-2.5 py-0.5 bg-blue-100 text-[#1565C0] text-[10px] font-black rounded-md uppercase">
                        {rankedFacilities[0].facilityType}
                      </span>
                      <h4 className="text-xl font-black text-[#172B4D] mt-1">{rankedFacilities[0].facilityName}</h4>
                      <p className="text-xs text-[#64748B] font-bold">{rankedFacilities[0].address}</p>
                    </div>

                    <div className="text-right bg-[#F7FAFC] p-3 rounded-2xl border border-slate-200">
                      <span className="text-[10px] text-[#64748B] uppercase block font-bold">Match Score</span>
                      <strong className="text-2xl font-black font-mono text-[#1565C0]">{rankedFacilities[0].matchScore}% Match</strong>
                    </div>
                  </div>

                  {/* Why Selected Transparent Explanation */}
                  <div className="p-3.5 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
                    <span className="text-[10px] font-black text-[#1565C0] uppercase block">Why Recommended:</span>
                    <p className="text-xs font-bold text-[#172B4D] leading-relaxed">{rankedFacilities[0].recommendationReason}</p>
                  </div>

                  {/* Capabilities List (Matching vs Missing) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-bold">
                    <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-1">
                      <span className="text-[10px] text-emerald-800 uppercase font-black block">✓ Matching Available Capabilities</span>
                      <p className="text-[#172B4D]">{rankedFacilities[0].matchingCapabilities.join(', ')}</p>
                    </div>

                    <div className="p-3 bg-amber-50 rounded-2xl border border-amber-200 space-y-1">
                      <span className="text-[10px] text-amber-800 uppercase font-black block">⚠ Unverified / Missing Capabilities</span>
                      <p className="text-[#64748B]">{rankedFacilities[0].missingCapabilities.length > 0 ? rankedFacilities[0].missingCapabilities.join(', ') : 'None (100% Match)'}</p>
                    </div>
                  </div>

                  {/* Distance & Action Buttons */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200">
                    <span className="text-xs font-mono font-black text-[#172B4D]">
                      Distance: {rankedFacilities[0].distanceKm} km | Drive ETA: {rankedFacilities[0].travelTimeMins} mins
                    </span>

                    <div className="flex items-center gap-2">
                      <a href={`tel:${rankedFacilities[0].phone}`} className="px-4 py-2 bg-white border border-slate-300 text-[#172B4D] font-black text-xs rounded-xl hover:bg-slate-100 transition">
                        Call ({rankedFacilities[0].phone})
                      </a>
                      <button
                        onClick={handleCreateReferral}
                        className="btn-primary-pill text-xs py-2.5 px-5 font-black shadow-md"
                      >
                        Create Referral & Pass
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* OTHER SUITABLE FACILITIES (Ranks #2 - #4) */}
            {rankedFacilities.length > 1 && (
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h4 className="text-xs font-black text-[#172B4D] uppercase tracking-wider">
                  Other Suitable Facilities (Ranked Alternatives)
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {rankedFacilities.slice(1, 4).map((fac) => (
                    <div key={fac.facilityId} className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-black text-xs text-[#172B4D]">#{fac.rank} {fac.facilityName}</span>
                        <span className="text-xs font-mono font-black text-[#1565C0]">{fac.matchScore}%</span>
                      </div>
                      <p className="text-[11px] text-[#64748B] font-bold">{fac.distanceKm} km ({fac.travelTimeMins} mins)</p>
                      <p className="text-[11px] text-[#172B4D] italic">{fac.recommendationReason}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 5: CONFIRMED REFERRAL PASS & 5-STAGE HANDSHAKE TRACKING */}
      {currentStep === 5 && confirmedReferralId && handshakeRecord && (
        <div className="space-y-6">
          <div className="p-6 bg-white border-2 border-emerald-500 rounded-3xl shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2 text-emerald-700 font-black">
                <CheckCircle2 className="w-6 h-6" />
                <h3 className="text-lg">Referral Created Successfully!</h3>
              </div>
              <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-mono font-black text-xs rounded-full">
                ID: #{confirmedReferralId}
              </span>
            </div>

            <p className="text-xs text-[#172B4D] font-bold">
              Emergency referral pass issued for <strong>{patientName}</strong> transferred to <strong>{selectedFacility?.facilityName}</strong>. Receiving ER Telemetry desk notified!
            </p>
          </div>

          {/* Flagship Killer Feature 1: Referral Intelligence Score Card */}
          <ReferralIntelligenceScoreCard
            symptoms={freeTextProblem}
            vitals={{ spo2, bpSystolic, pulseRate }}
            userAge={age}
          />

          {/* Flagship Killer Feature 2: 5-Stage Closed-Loop Referral Handshake Progress Stepper */}
          <ReferralHandshakeTracker initialRecord={handshakeRecord} />
        </div>
      )}
    </div>
  );
};
