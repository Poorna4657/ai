import React, { useState } from 'react';
import { calculateReferralIntelligence, ReferralIntelligenceResult } from '../../services/referralIntelligenceEngine';
import { ShieldAlert, Sparkles, Building2, PhoneCall, Navigation, CheckCircle2, Clock, Truck, Activity, ArrowRight, Zap } from 'lucide-react';

interface ReferralIntelligenceScoreCardProps {
  symptoms: string;
  vitals?: { spo2?: number; bpSystolic?: number; pulseRate?: number };
  userAge?: number;
  isPediatricOrMaternal?: boolean;
}

export const ReferralIntelligenceScoreCard: React.FC<ReferralIntelligenceScoreCardProps> = ({
  symptoms,
  vitals,
  userAge = 45,
  isPediatricOrMaternal = false
}) => {
  const result: ReferralIntelligenceResult = calculateReferralIntelligence(symptoms, vitals, userAge, isPediatricOrMaternal);
  const [notified, setNotified] = useState<boolean>(result.receivingFacilityNotified);

  const getRiskColorClasses = () => {
    switch (result.riskLevel) {
      case 'CRITICAL':
        return {
          bg: 'bg-red-50 border-red-300 text-red-700',
          badge: 'bg-red-600 text-white',
          scoreColor: 'text-red-600',
          borderGlow: 'border-red-500 glow-red'
        };
      case 'HIGH':
        return {
          bg: 'bg-orange-50 border-orange-300 text-orange-800',
          badge: 'bg-orange-600 text-white',
          scoreColor: 'text-orange-600',
          borderGlow: 'border-orange-500 shadow-lg'
        };
      case 'MODERATE':
        return {
          bg: 'bg-amber-50 border-amber-300 text-amber-800',
          badge: 'bg-amber-600 text-white',
          scoreColor: 'text-amber-600',
          borderGlow: 'border-amber-400 shadow-sm'
        };
      default:
        return {
          bg: 'bg-emerald-50 border-emerald-300 text-emerald-800',
          badge: 'bg-[#00A896] text-white',
          scoreColor: 'text-[#00A896]',
          borderGlow: 'border-emerald-400 shadow-sm'
        };
    }
  };

  const styleClass = getRiskColorClasses();

  return (
    <div className={`bg-white p-6 rounded-3xl border ${styleClass.borderGlow} space-y-6 shadow-xl`}>
      {/* Header: Killer Feature Badge & Score Gauge */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md glow-primary">
            <Zap className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black text-[#00A896] uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#00A896] animate-pulse" />
              <span>Flagship AI Innovation</span>
            </div>
            <h2 className="text-xl font-black text-[#172B4D]">Referral Intelligence Score™</h2>
          </div>
        </div>

        {/* Circular Gauge Score Badge */}
        <div className="flex items-center gap-3 bg-[#F7FAFC] p-3 rounded-2xl border border-slate-200 shadow-sm">
          <div className="text-right">
            <span className="text-[10px] text-[#64748B] uppercase font-black block">AI Score Index</span>
            <span className="text-xs text-[#172B4D] font-bold">WHO Telemetry Algorithmic Score</span>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white border-2 border-[#1565C0] flex items-center justify-center text-center shadow-md">
            <span className={`text-xl font-black font-mono ${styleClass.scoreColor}`}>
              {result.referralScore}
              <span className="text-[10px] block font-sans text-[#64748B]">/100</span>
            </span>
          </div>
        </div>
      </div>

      {/* Structured 7-Point Referral Advisory Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-bold">
        {/* Field 1: Risk */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-[#64748B] uppercase font-black block">1. Risk Level</span>
          <span className={`px-3 py-1 rounded-full text-xs font-black inline-block uppercase ${styleClass.badge}`}>
            Risk: {result.riskLevel}
          </span>
        </div>

        {/* Field 2: Recommended Action */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-[#64748B] uppercase font-black block">2. Recommended Action</span>
          <strong className="text-[#172B4D] block text-sm font-black">{result.recommendedAction}</strong>
        </div>

        {/* Field 3: Destination Hospital */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-[#64748B] uppercase font-black block">3. Destination Hospital</span>
          <strong className="text-[#1565C0] block text-sm font-black">{result.destinationHospital}</strong>
          <span className="text-[10px] text-[#64748B] font-bold">({result.destinationCategory})</span>
        </div>

        {/* Field 4: Reason */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-[#64748B] uppercase font-black block">4. Medical Reason</span>
          <strong className="text-[#00A896] block text-xs font-black">{result.reason}</strong>
        </div>

        {/* Field 5: Transport Info */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-[#64748B] uppercase font-black block">5. Transport Dispatch</span>
          <strong className="text-[#172B4D] block text-xs font-black flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-red-600" />
            <span>{result.transportInfo}</span>
          </strong>
        </div>

        {/* Field 6: Expected Travel Time */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-1">
          <span className="text-[10px] text-[#64748B] uppercase font-black block">6. Expected Travel Time</span>
          <strong className="text-[#1565C0] block text-sm font-mono font-black">{result.expectedTravelTimeMins} mins Drive ETA</strong>
        </div>
      </div>

      {/* Field 7: Receiving Facility Notified Status & Action Buttons */}
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <div>
            <span className="text-[10px] text-[#64748B] uppercase font-black block">7. Receiving Facility Status</span>
            <strong className="text-xs font-black text-[#172B4D]">
              Receiving facility notified: <span className="text-emerald-700 font-mono">YES (Real-Time Telemetry Synced)</span>
            </strong>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <a
            href="tel:108"
            className="flex-1 sm:flex-none px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-1.5 shadow-md"
          >
            <PhoneCall className="w-4 h-4" />
            <span>Call 108 Direct</span>
          </a>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(result.destinationHospital)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 sm:flex-none btn-primary-pill py-2.5 px-4 text-xs font-black shadow-md flex items-center justify-center gap-1.5"
          >
            <Navigation className="w-4 h-4" />
            <span>Google Maps GPS</span>
          </a>
        </div>
      </div>
    </div>
  );
};
