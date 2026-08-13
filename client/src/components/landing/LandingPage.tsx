import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { calculateAITriage, TriageResult } from '../../services/aiTriageEngine';
import { KarnatakaHospitalMap } from '../common/KarnatakaHospitalMap';
import {
  HeartPulse, Sparkles, Shield, MapPin, Activity, ArrowRight, Bot, Users, Globe, PhoneCall, Check, ArrowUpRight
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const { t, language } = useLanguage();
  const [demoSymptoms, setDemoSymptoms] = useState('');
  const [demoResult, setDemoResult] = useState<TriageResult | null>(null);

  const handleDemoEvaluate = () => {
    if (!demoSymptoms.trim()) return;
    const res = calculateAITriage(demoSymptoms, { spo2: 92, pulseRate: 110 }, language);
    setDemoResult(res);
  };

  return (
    <div className="space-y-16 py-8 pb-20 bg-[#F7FAFC]">
      {/* HERO SECTION: Recommended User Color Palette (#1565C0, #00A896, #F7FAFC, #FFFFFF, #172B4D, #64748B) */}
      <section className="relative overflow-hidden max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Hero Text */}
          <div className="space-y-8">
            {/* Pill Category Badges */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-4 py-2 rounded-full bg-blue-100 border border-blue-200 text-xs font-black text-[#1565C0]">
                Global Health
              </span>
              <span className="px-4 py-2 rounded-full bg-teal-100 border border-teal-200 text-xs font-black text-[#00A896]">
                Heart & Vitals
              </span>
              <span className="px-4 py-2 rounded-full bg-slate-200 border border-slate-300 text-xs font-black text-[#172B4D]">
                Nutrition & Care
              </span>
            </div>

            <div className="space-y-3">
              <span className="text-xs font-black text-[#00A896] uppercase tracking-widest flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#00A896] animate-pulse" />
                <span>AI-Powered Rural Healthcare Solution</span>
              </span>
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-[#172B4D] leading-tight">
                Health Journey <br />
                <span className="text-[#1565C0]">Starts Here</span>
              </h1>
              <p className="text-sm sm:text-base text-[#64748B] max-w-xl leading-relaxed font-medium">
                Ready to take control of your health? Just a few simple steps to begin. Real-time WHO clinical triage, 108 ambulance locator, and Google Maps healthcare discovery.
              </p>
            </div>

            {/* Action Pills: Get Started & Checkmark Circle */}
            <div className="flex items-center gap-4 pt-2">
              <a href="#demo" className="btn-primary-pill text-sm py-4 px-8 font-black">
                <span>Get Started</span>
                <span className="tracking-tighter">&gt;&gt;&gt;</span>
              </a>

              <div className="w-14 h-14 rounded-full bg-[#1565C0] text-white flex items-center justify-center font-black shadow-lg glow-primary">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
            </div>

            {/* Impact Counter Badges */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-200">
              <div>
                <span className="text-2xl font-black text-[#172B4D] font-mono">31</span>
                <span className="text-xs text-[#64748B] block font-bold">Karnataka Districts</span>
              </div>
              <div>
                <span className="text-2xl font-black text-[#1565C0] font-mono">108</span>
                <span className="text-xs text-[#64748B] block font-bold">Ambulance Fleet</span>
              </div>
              <div>
                <span className="text-2xl font-black text-[#00A896] font-mono">11</span>
                <span className="text-xs text-[#64748B] block font-bold">Regional Languages</span>
              </div>
            </div>
          </div>

          {/* Right Hero Card Embed (Live Demo Widget) */}
          <div id="demo" className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md glow-primary space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-black text-[#00A896] uppercase tracking-widest">Interactive Live AI</span>
                  <h3 className="text-base font-black text-[#172B4D]">AI Symptom Triage</h3>
                </div>
              </div>

              <span className="px-3 py-1 bg-[#1565C0] text-white text-[10px] font-black rounded-full uppercase">
                {language.toUpperCase()} Active
              </span>
            </div>

            <div className="space-y-4">
              <textarea
                rows={3}
                value={demoSymptoms}
                onChange={(e) => setDemoSymptoms(e.target.value)}
                placeholder="Type symptoms in any language (e.g. Severe chest pain, fever, cough...)"
                className="w-full p-4 bg-[#F7FAFC] border border-slate-300 rounded-2xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] placeholder-slate-400 font-medium"
              />

              <button
                onClick={handleDemoEvaluate}
                className="btn-primary-pill w-full text-xs py-3.5"
              >
                <Sparkles className="w-4 h-4" />
                <span>Analyze Symptoms & Get Urgency Alert</span>
              </button>
            </div>

            {demoResult && (
              <div className="p-5 rounded-2xl bg-white border border-[#1565C0]/80 shadow-lg space-y-3">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-xs font-black text-[#1565C0] uppercase">
                    {demoResult.urgencyLevel} Urgency (Score: {demoResult.urgencyScore}/100)
                  </span>
                  <span className="px-2.5 py-0.5 bg-[#1565C0] text-white text-[10px] font-black rounded-full uppercase">
                    {demoResult.suggestedSpecialty}
                  </span>
                </div>
                <p className="text-xs text-[#172B4D] leading-relaxed font-medium">{demoResult.summaryText}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Karnataka GIS Map Section */}
      <section id="gis-map" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center space-y-2 max-w-2xl mx-auto">
          <span className="text-xs font-black text-[#00A896] uppercase tracking-widest">Interactive GIS Telemetry</span>
          <h2 className="text-3xl font-black text-[#172B4D]">Karnataka Healthcare Network Map</h2>
        </div>

        <KarnatakaHospitalMap />
      </section>
    </div>
  );
};
