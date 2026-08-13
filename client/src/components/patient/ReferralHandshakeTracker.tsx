import React, { useState } from 'react';
import {
  ReferralHandshakeRecord,
  createInitialHandshakeRecord,
  updateHandshakeState,
  ReferralHandshakeState
} from '../../services/referralHandshakeEngine';
import {
  CheckCircle2, Clock, ShieldAlert, ArrowRight, Truck, Building2, PhoneCall, AlertOctagon, Sparkles, Navigation, RefreshCw, AlertTriangle
} from 'lucide-react';

interface ReferralHandshakeTrackerProps {
  initialRecord?: ReferralHandshakeRecord;
}

export const ReferralHandshakeTracker: React.FC<ReferralHandshakeTrackerProps> = ({ initialRecord }) => {
  const [record, setRecord] = useState<ReferralHandshakeRecord>(() =>
    initialRecord || createInitialHandshakeRecord('REF-KAR-9082', 'Kumaraswamy B.', '+91 9845445566', 'ABHA-4455667788')
  );

  const handleStateTransition = (nextState: ReferralHandshakeState) => {
    setRecord((prev) => updateHandshakeState(prev, nextState));
  };

  const steps: { state: ReferralHandshakeState; title: string; subtitle: string; iconBg: string; activeColor: string }[] = [
    {
      state: 'SENT',
      title: '🟡 SENT',
      subtitle: 'PHC has referred patient',
      iconBg: 'bg-amber-500 text-white',
      activeColor: 'text-amber-700 bg-amber-50 border-amber-300'
    },
    {
      state: 'ACCEPTED',
      title: '🔵 ACCEPTED',
      subtitle: 'Hospital confirms capacity',
      iconBg: 'bg-[#1565C0] text-white',
      activeColor: 'text-[#1565C0] bg-blue-50 border-blue-300'
    },
    {
      state: 'DEPARTED',
      title: '🟣 DEPARTED',
      subtitle: 'Transport en-route (ETA 38m)',
      iconBg: 'bg-purple-600 text-white',
      activeColor: 'text-purple-700 bg-purple-50 border-purple-300'
    },
    {
      state: 'ARRIVED',
      title: '🟢 ARRIVED',
      subtitle: 'Hospital confirmed arrival',
      iconBg: 'bg-emerald-600 text-white',
      activeColor: 'text-emerald-700 bg-emerald-50 border-emerald-300'
    }
  ];

  const getStepStatus = (stepState: ReferralHandshakeState) => {
    if (record.state === 'LOST') return 'LOST';
    const order: ReferralHandshakeState[] = ['SENT', 'ACCEPTED', 'DEPARTED', 'ARRIVED'];
    const currentIdx = order.indexOf(record.state);
    const stepIdx = order.indexOf(stepState);

    if (stepIdx < currentIdx) return 'COMPLETED';
    if (stepIdx === currentIdx) return 'ACTIVE';
    return 'UPCOMING';
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md glow-primary">
            <RefreshCw className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black text-[#00A896] uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5 text-[#00A896] animate-pulse" />
              <span>Flagship Handshake Protocol</span>
            </div>
            <h2 className="text-xl font-black text-[#172B4D]">Referral Handshake™ Closed-Loop Tracking</h2>
          </div>
        </div>

        {/* Live Status Badge */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#64748B] font-bold uppercase">Referral Ref #:</span>
          <span className="px-3 py-1.5 bg-[#F7FAFC] border border-slate-300 text-[#1565C0] font-mono font-black rounded-xl text-xs shadow-sm">
            #{record.referralId}
          </span>
        </div>
      </div>

      {/* Patient & Route Information */}
      <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-bold">
        <div>
          <span className="text-[10px] text-[#64748B] uppercase block font-black">Patient Identity</span>
          <strong className="text-[#172B4D] text-sm font-black block">{record.patientName}</strong>
          <span className="text-[11px] text-[#64748B]">{record.patientPhone} | {record.abhaId}</span>
        </div>

        <div>
          <span className="text-[10px] text-[#64748B] uppercase block font-black">Referral Route</span>
          <strong className="text-[#1565C0] font-black block">{record.sourceFacility}</strong>
          <span className="text-[11px] text-[#00A896] font-black">→ {record.receivingFacility}</span>
        </div>

        <div>
          <span className="text-[10px] text-[#64748B] uppercase block font-black">Ambulance Dispatch</span>
          <strong className="text-[#172B4D] font-mono font-black block">{record.ambulanceId}</strong>
          <span className="text-[11px] text-purple-700 font-black">Predicted ETA: {record.predictedEtaMins} mins</span>
        </div>
      </div>

      {/* 4-Step Referral Handshake Progress Stepper */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 relative">
        {steps.map((s, idx) => {
          const status = getStepStatus(s.state);
          const isCurrentActive = status === 'ACTIVE';
          const isCompleted = status === 'COMPLETED';
          const isLost = record.state === 'LOST';

          return (
            <div
              key={s.state}
              className={`p-4 rounded-2xl border transition-all duration-200 space-y-2 relative ${
                isLost
                  ? 'bg-slate-50 border-slate-200 opacity-60'
                  : isCurrentActive
                  ? `${s.activeColor} shadow-md scale-105 font-black`
                  : isCompleted
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : 'bg-[#F7FAFC] border-slate-200 text-[#64748B]'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-xs ${isCompleted ? 'bg-emerald-600 text-white' : s.iconBg}`}>
                  {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                {isCurrentActive && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#1565C0] animate-ping" />
                )}
              </div>

              <div>
                <h4 className="text-xs font-black">{s.title}</h4>
                <p className="text-[10px] opacity-90">{s.subtitle}</p>
              </div>

              {s.state === 'SENT' && record.sentTimestamp && (
                <span className="text-[9px] font-mono block text-[#64748B]">Sent: {record.sentTimestamp}</span>
              )}
              {s.state === 'ACCEPTED' && record.acceptedTimestamp && (
                <span className="text-[9px] font-mono block text-blue-700 font-bold">Accepted: {record.acceptedTimestamp}</span>
              )}
              {s.state === 'DEPARTED' && record.departedTimestamp && (
                <span className="text-[9px] font-mono block text-purple-700 font-bold">Departed: {record.departedTimestamp}</span>
              )}
              {s.state === 'ARRIVED' && record.arrivedTimestamp && (
                <span className="text-[9px] font-mono block text-emerald-700 font-bold">Arrived: {record.arrivedTimestamp}</span>
              )}
            </div>
          );
        })}
      </div>

      {/* 🔴 AUTOMATED FOLLOW-UP ALERT IF REFERRAL IS LOST (TIMEOUT EXCEEDED) */}
      {record.state === 'LOST' && (
        <div className="p-5 bg-red-50 border-2 border-red-500 rounded-3xl space-y-3 shadow-xl glow-red animate-pulse">
          <div className="flex items-center justify-between border-b border-red-200 pb-3">
            <div className="flex items-center gap-2 text-xs font-black text-red-700 uppercase tracking-wider">
              <ShieldAlert className="w-5 h-5 text-red-600 animate-ping" />
              <span>🔴 AUTOMATED EMERGENCY ALERT: REFERRAL LOST</span>
            </div>
            <span className="px-3 py-1 bg-red-600 text-white font-mono font-black text-xs rounded-full">
              Elapsed: {record.elapsedMins} mins (Predicted ETA: {record.predictedEtaMins} mins)
            </span>
          </div>

          <div className="text-xs text-red-800 font-bold leading-relaxed">
            {record.followUpAlertMessage}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <a
              href={`tel:${record.patientPhone}`}
              className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <PhoneCall className="w-4 h-4" />
              <span>Call Frontline Worker & Patient</span>
            </a>

            <a
              href="tel:108"
              className="px-4 py-2.5 bg-slate-900 hover:bg-black text-white font-black text-xs rounded-xl flex items-center gap-1.5 shadow-md"
            >
              <Truck className="w-4 h-4 text-red-400" />
              <span>Call 108 Ambulance Dispatch Control</span>
            </a>
          </div>
        </div>
      )}

      {/* Interactive Simulation Controls for Demonstration */}
      <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-2">
        <span className="text-[10px] font-black uppercase text-[#1565C0] block">Interactive Handshake State Switcher:</span>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            onClick={() => handleStateTransition('ACCEPTED')}
            className="p-2.5 bg-white hover:bg-blue-50 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl flex items-center justify-center gap-1 shadow-sm"
          >
            <span>🔵 Confirm Acceptance</span>
          </button>

          <button
            onClick={() => handleStateTransition('DEPARTED')}
            className="p-2.5 bg-white hover:bg-purple-50 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl flex items-center justify-center gap-1 shadow-sm"
          >
            <span>🟣 Mark Departed</span>
          </button>

          <button
            onClick={() => handleStateTransition('ARRIVED')}
            className="p-2.5 bg-white hover:bg-emerald-50 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl flex items-center justify-center gap-1 shadow-sm"
          >
            <span>🟢 Confirm Arrival</span>
          </button>

          <button
            onClick={() => handleStateTransition('LOST')}
            className="p-2.5 bg-red-50 hover:bg-red-100 border border-red-300 text-xs font-black text-red-700 rounded-xl flex items-center justify-center gap-1 shadow-sm"
          >
            <span>🔴 Simulate Timeout (Lost Alert)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
