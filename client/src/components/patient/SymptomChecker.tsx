import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { calculateAITriage, TriageResult } from '../../services/aiTriageEngine';
import { findNearestCriticalCareHospitals, NearestFacilityRecommendation } from '../../services/aiReferralEngine';
import { saveOfflineQueueItem } from '../../services/offlineStorage';
import { apiRequest } from '../../services/api';
import confetti from 'canvas-confetti';
import { Mic, MicOff, Activity, ShieldAlert, Sparkles, Calendar, CheckCircle2, Volume2, Navigation, PhoneCall, Building2, MapPin } from 'lucide-react';
import { ConditionBasedFacilityRecommender } from './ConditionBasedFacilityRecommender';
import { ReferralIntelligenceScoreCard } from './ReferralIntelligenceScoreCard';

export const SymptomChecker: React.FC<{ onBookToken?: (urgency: string) => void }> = ({ onBookToken }) => {
  const { user } = useAuth();
  const { t, language } = useLanguage();
  const [symptoms, setSymptoms] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [bpSystolic, setBpSystolic] = useState<number | undefined>(undefined);
  const [spo2, setSpo2] = useState<number | undefined>(undefined);
  const [pulseRate, setPulseRate] = useState<number | undefined>(undefined);
  const [triageResult, setTriageResult] = useState<TriageResult | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBooked, setIsBooked] = useState(false);

  // Geolocation Critical Nearest Hospital State
  const [patientCoords, setPatientCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [nearestFacilities, setNearestFacilities] = useState<NearestFacilityRecommendation[]>([]);
  const [isLocating, setIsLocating] = useState(false);

  // Web Speech API Voice Recognition
  const toggleSpeechRecognition = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Speech recognition is not supported in this browser. Please type symptoms.');
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;

    const langMap: Record<string, string> = {
      en: 'en-IN',
      hi: 'hi-IN',
      bn: 'bn-IN',
      ta: 'ta-IN',
      te: 'te-IN',
      mr: 'mr-IN',
      kn: 'kn-IN'
    };
    recognition.lang = langMap[language] || 'kn-IN';

    if (isListening) {
      recognition.stop();
      setIsListening(false);
    } else {
      setIsListening(true);
      recognition.start();

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSymptoms((prev) => (prev ? `${prev} ${transcript}` : transcript));
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };
    }
  };

  const speakSummary = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleEvaluate = async () => {
    if (!symptoms.trim()) return;

    setIsSubmitting(true);
    const vitals = { bpSystolic, spo2, pulseRate };
    const result = calculateAITriage(symptoms, vitals, language);
    setTriageResult(result);

    // If RED or ORANGE urgency, acquire patient GPS location and compute nearest hospital
    if (result.urgencyLevel === 'RED' || result.urgencyLevel === 'ORANGE') {
      setIsLocating(true);
      let lat = 12.6288; // Basaralu Mandya default
      let lng = 76.8402;

      if ('geolocation' in navigator) {
        try {
          const pos: any = await new Promise((resolve) => {
            navigator.geolocation.getCurrentPosition(resolve, () => resolve({ coords: { latitude: lat, longitude: lng } }), { timeout: 4000 });
          });
          lat = pos.coords.latitude;
          lng = pos.coords.longitude;
        } catch (e) {
          console.warn('Geolocation fallback to Karnataka PHC coordinates');
        }
      }

      setPatientCoords({ lat, lng });
      const recs = findNearestCriticalCareHospitals(lat, lng);
      setNearestFacilities(recs);
      setIsLocating(false);
    }

    try {
      if (navigator.onLine) {
        await apiRequest('/triage/save', {
          method: 'POST',
          body: JSON.stringify({ symptoms, vitals, language })
        });
      } else {
        saveOfflineQueueItem({
          type: 'TRIAGE',
          payload: { symptoms, vitals, language, result }
        });
      }
    } catch (err) {
      saveOfflineQueueItem({
        type: 'TRIAGE',
        payload: { symptoms, vitals, language, result }
      });
    } finally {
      setIsSubmitting(false);
      if (result.urgencyLevel === 'GREEN') {
        confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
      }
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md glow-primary">
            <Activity className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black text-[#00A896] uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#00A896] animate-pulse" />
              <span>Voice & Text AI Intake</span>
            </div>
            <h2 className="text-xl font-black text-[#172B4D]">{t('symptomChecker')}</h2>
          </div>
        </div>
        <span className="px-3 py-1 bg-blue-50 border border-blue-200 text-[#1565C0] text-[10px] font-black rounded-full uppercase shadow-sm">
          {language.toUpperCase()} Voice & Text AI
        </span>
      </div>

      {/* TYPE or SPEAK Symptoms Input Box */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-xs font-black text-[#172B4D] uppercase tracking-wider block">
            Describe Symptoms (TYPE below or SPEAK into Microphone):
          </label>
          <span className="text-[10px] font-bold text-[#00A896]">Supports Kannada, Hindi & English</span>
        </div>

        <div className="relative">
          <textarea
            rows={3}
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="Type symptoms here (e.g. Chest pain, difficulty breathing...) OR tap the Voice Microphone button on the right to speak..."
            className="w-full p-4 bg-[#F7FAFC] border-2 border-slate-200 rounded-2xl text-xs text-[#172B4D] font-bold focus:outline-none focus:border-[#1565C0] placeholder-slate-400 shadow-inner"
          />

          <button
            onClick={toggleSpeechRecognition}
            type="button"
            className={`absolute right-3 bottom-3 px-4 py-2.5 rounded-xl text-xs font-black flex items-center gap-2 transition shadow-md ${
              isListening
                ? 'bg-red-600 text-white animate-pulse glow-red'
                : 'bg-[#1565C0] hover:bg-blue-700 text-white'
            }`}
          >
            {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4 text-emerald-300" />}
            <span>{isListening ? 'Listening...' : '🎤 Speak Symptoms'}</span>
          </button>
        </div>

        {/* Quick Symptom Chips */}
        <div className="space-y-1.5">
          <span className="text-[10px] font-bold text-[#64748B] block">Quick Tap Common Symptoms:</span>
          <div className="flex flex-wrap gap-2">
            {[
              'Severe Chest Pain', 'Difficulty Breathing', 'High Fever & Chills',
              'Severe Headache', 'Abdominal Pain', 'Vomiting & Diarrhea', 'Dizziness', 'Pregnancy Complication'
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setSymptoms((prev) => (prev ? `${prev}, ${chip}` : chip))}
                className="px-3 py-1.5 bg-[#F7FAFC] hover:bg-blue-50 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl transition"
              >
                + {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Vital Signs Telemetry Input */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-2">
          <span className="text-xs font-black text-[#172B4D] uppercase tracking-wider block">
            Optional Vital Signs Telemetry:
          </span>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-[10px] text-[#64748B] font-bold block">SpO2 Oxygen (%)</label>
              <input
                type="number"
                placeholder="e.g. 89"
                value={spo2 || ''}
                onChange={(e) => setSpo2(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-black text-[#172B4D]"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#64748B] font-bold block">Pulse Rate (bpm)</label>
              <input
                type="number"
                placeholder="e.g. 112"
                value={pulseRate || ''}
                onChange={(e) => setPulseRate(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-black text-[#172B4D]"
              />
            </div>
            <div>
              <label className="text-[10px] text-[#64748B] font-bold block">BP Systolic (mmHg)</label>
              <input
                type="number"
                placeholder="e.g. 165"
                value={bpSystolic || ''}
                onChange={(e) => setBpSystolic(e.target.value ? Number(e.target.value) : undefined)}
                className="w-full p-2 bg-white border border-slate-300 rounded-xl text-xs font-mono font-black text-[#172B4D]"
              />
            </div>
          </div>
        </div>

        <button
          onClick={handleEvaluate}
          disabled={isSubmitting || !symptoms.trim()}
          className="btn-primary-pill w-full py-4 text-xs font-black shadow-lg"
        >
          <Sparkles className="w-4 h-4" />
          <span>{isSubmitting ? 'Analyzing Symptoms & Matching Facilities...' : 'Analyze Symptoms & Match Best Healthcare Facility'}</span>
        </button>
      </div>

      {/* Triage Output Card */}
      {triageResult && (
        <div
          className={`p-6 rounded-3xl bg-white border-2 space-y-4 shadow-xl transition-all duration-300 ${
            triageResult.urgencyLevel === 'RED'
              ? 'border-red-600 glow-red'
              : triageResult.urgencyLevel === 'ORANGE'
              ? 'border-orange-500'
              : triageResult.urgencyLevel === 'YELLOW'
              ? 'border-amber-400'
              : 'border-emerald-500'
          }`}
        >
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div className="flex items-center gap-2">
              <span
                className={`w-4 h-4 rounded-full ${
                  triageResult.urgencyLevel === 'RED'
                    ? 'bg-red-600 animate-ping'
                    : triageResult.urgencyLevel === 'ORANGE'
                    ? 'bg-orange-500 animate-pulse'
                    : triageResult.urgencyLevel === 'YELLOW'
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
              />
              <span
                className={`text-base font-black uppercase tracking-wide ${
                  triageResult.urgencyLevel === 'RED'
                    ? 'text-red-700'
                    : triageResult.urgencyLevel === 'ORANGE'
                    ? 'text-orange-700'
                    : triageResult.urgencyLevel === 'YELLOW'
                    ? 'text-amber-800'
                    : 'text-emerald-700'
                }`}
              >
                {triageResult.urgencyLevel} Urgency (Score: {triageResult.urgencyScore}/100)
              </span>
            </div>
            <button
              onClick={() => speakSummary(triageResult.summaryText)}
              className="px-3 py-1.5 bg-[#F7FAFC] hover:bg-slate-100 border border-slate-300 text-[#1565C0] rounded-xl text-xs font-black flex items-center gap-1.5 shadow-sm"
            >
              <Volume2 className="w-4 h-4 text-[#1565C0]" />
              <span>Audio Advisory</span>
            </button>
          </div>

          <p className="text-xs text-[#172B4D] font-bold leading-relaxed">{triageResult.summaryText}</p>

          {triageResult.redFlagsDetected.length > 0 && (
            <div className="p-3.5 bg-red-50 border border-red-300 rounded-2xl text-xs text-red-800 font-bold flex items-start gap-2">
              <ShieldAlert className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div>
                <strong className="block font-black text-red-700 uppercase">Red Flag Warnings Detected:</strong>
                <span>{triageResult.redFlagsDetected.join(', ')}</span>
              </div>
            </div>
          )}

          {/* CRITICAL GEOLOCATION HEALTHCARE CENTER RECOMMENDATION */}
          {(triageResult.urgencyLevel === 'RED' || triageResult.urgencyLevel === 'ORANGE') && nearestFacilities.length > 0 && (
            <div className="p-4 bg-gradient-to-br from-red-950/90 via-slate-950 to-slate-900 border-2 border-red-600 rounded-2xl space-y-3 glow-red">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-red-300 font-extrabold text-xs uppercase tracking-wider">
                  <Navigation className="w-4 h-4 text-red-400 animate-bounce" />
                  <span>CRITICAL EMERGENCY: RECOMMENDED NEARBY HEALTHCARE CENTER</span>
                </div>
                <span className="px-2 py-0.5 bg-red-900/80 text-red-200 text-[10px] font-bold rounded-md">
                  GPS Computed
                </span>
              </div>

              {/* #1 Top Nearest Facility Card */}
              {nearestFacilities[0] && (
                <div className="p-4 bg-slate-900 rounded-xl border border-red-500/40 space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-teal-400 uppercase tracking-wide block">
                        #1 Nearest Critical Care Hospital ({nearestFacilities[0].hospital.tier})
                      </span>
                      <h3 className="font-extrabold text-sm text-slate-100">{nearestFacilities[0].hospital.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{nearestFacilities[0].hospital.address}</p>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-lg font-extrabold text-red-400 font-mono">
                        {nearestFacilities[0].distanceKm} km
                      </div>
                      <span className="text-[10px] text-slate-400 block font-semibold">from your current GPS</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 text-[11px] pt-1">
                    <span className="px-2.5 py-1 bg-red-950 text-red-200 border border-red-800 rounded-lg font-bold">
                      ICU Beds: {nearestFacilities[0].hospital.availableIcuBeds} Free
                    </span>
                    <span className="px-2.5 py-1 bg-cyan-950 text-cyan-200 border border-cyan-800 rounded-lg font-bold">
                      Oxygen Beds: {nearestFacilities[0].hospital.availableOxygenBeds} Free
                    </span>
                    <span className="px-2.5 py-1 bg-slate-800 text-slate-300 rounded-lg font-semibold">
                      Equipment: {nearestFacilities[0].hospital.equipment}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-800">
                    <a
                      href={`tel:${nearestFacilities[0].hospital.phone}`}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Call Hospital Emergency ({nearestFacilities[0].hospital.phone})</span>
                    </a>

                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${nearestFacilities[0].hospital.lat},${nearestFacilities[0].hospital.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 font-bold text-xs rounded-xl flex items-center gap-1.5 border border-slate-700"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>GPS Directions</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              onClick={() => {
                if (onBookToken) onBookToken(triageResult.urgencyLevel);
                setIsBooked(true);
              }}
              className="flex-1 btn-primary-pill py-3 px-4 text-xs font-black shadow-md flex items-center justify-center gap-1.5"
            >
              <Calendar className="w-4 h-4" />
              <span>{isBooked ? 'OPD Token Queued!' : 'Pre-Book Hospital OPD Token'}</span>
            </button>
          </div>

          {/* Flagship Killer Feature: Referral Intelligence Score Card */}
          <ReferralIntelligenceScoreCard
            symptoms={symptoms}
            vitals={{ spo2: spo2 || 91, bpSystolic: bpSystolic || 145, pulseRate: pulseRate || 104 }}
          />

          {/* Condition-Based Healthcare Facility Matcher */}
          <ConditionBasedFacilityRecommender
            urgencyLevel={triageResult.urgencyLevel}
            chiefComplaint={symptoms}
            suggestedSpecialty={triageResult.suggestedSpecialty}
          />

          <div className="text-[11px] text-[#64748B] pt-2 italic border-t border-slate-200 font-bold">
            {t('advisoryNotice')}
          </div>
        </div>
      )}
    </div>
  );
};
