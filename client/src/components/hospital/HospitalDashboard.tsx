import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Building2, Activity, ArrowRightLeft, ShieldAlert, CheckCircle2, RefreshCw, Cpu, Phone, Clock } from 'lucide-react';
import { ReferralHandshakeTracker } from '../patient/ReferralHandshakeTracker';

export const HospitalDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [availableBeds, setAvailableBeds] = useState(142);
  const [availableIcuBeds, setAvailableIcuBeds] = useState(12);
  const [availableOxygenBeds, setAvailableOxygenBeds] = useState(48);

  const [equipments, setEquipments] = useState([
    { id: 'eq-1', name: '128-Slice CT Scanner', status: 'OPERATIONAL', count: 2 },
    { id: 'eq-2', name: '3T MRI Machine', status: 'OPERATIONAL', count: 1 },
    { id: 'eq-3', name: 'Hemodialysis Unit', status: 'OPERATIONAL', count: 6 },
    { id: 'eq-4', name: 'Advanced Ventilators', status: 'OPERATIONAL', count: 18 }
  ]);

  const [referrals, setReferrals] = useState<{
    id: string;
    patientName: string;
    age: number;
    gender: string;
    from: string;
    reason: string;
    urgency: string;
    status: string;
    timestamp: string;
    assignedBed?: string;
  }[]>([
    {
      id: 'ref-901',
      patientName: 'Kumaraswamy B.',
      age: 58,
      gender: 'Male',
      from: 'Basaralu Rural PHC',
      reason: 'Acute Coronary Distress, SpO2 89%, BP 165/100',
      urgency: 'RED',
      status: 'PENDING',
      timestamp: '10 mins ago'
    },
    {
      id: 'ref-902',
      patientName: 'Sunitha M.',
      age: 44,
      gender: 'Female',
      from: 'General Hospital Maddur',
      reason: 'High fever 102.5°F, suspected severe infection',
      urgency: 'ORANGE',
      status: 'ACCEPTED',
      timestamp: '25 mins ago',
      assignedBed: 'ICU Bed #12'
    }
  ]);

  const handleAcceptReferral = (id: string) => {
    if (availableIcuBeds <= 0) {
      alert('Cannot accept transfer: No ICU beds available!');
      return;
    }
    const assignedBedNo = Math.floor(10 + Math.random() * 8);
    setAvailableIcuBeds((prev) => Math.max(0, prev - 1));
    setAvailableBeds((prev) => Math.max(0, prev - 1));
    setReferrals((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'ACCEPTED', assignedBed: `ICU Bed #${assignedBedNo}` } : r))
    );
  };

  const handleRejectReferral = (id: string) => {
    setReferrals((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'REJECTED' } : r))
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#F7FAFC] min-h-screen">
      {/* Hospital Header Banner */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 glow-primary">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-[#00A896] uppercase tracking-widest">
            <Building2 className="w-4 h-4 text-[#1565C0]" />
            <span>Tertiary Medical Center Capacity Desk</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#172B4D] mt-1 tracking-tight">
            Mandya Institute of Medical Sciences (MIMS) Hospital
          </h1>
          <p className="text-xs text-[#64748B] font-bold mt-1">
            State Highway 17, Mandya Town, Karnataka 571401 | Emergency ER Phone: <span className="font-mono text-[#1565C0] font-black">+91-8232-224082</span>
          </p>
        </div>

        <div className="px-4 py-2 bg-blue-50 border border-blue-200 text-[#1565C0] rounded-2xl text-xs font-black flex items-center gap-2 shadow-sm">
          <span className="w-2.5 h-2.5 rounded-full bg-[#00A896] animate-ping" />
          <span>Real-Time Bed Telemetry Sync Active</span>
        </div>
      </div>

      {/* Live Capacity Counter Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ICU Beds Card */}
        <div className="bg-white p-6 rounded-3xl border border-red-300 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-red-600 uppercase tracking-wider">ICU Bed Availability</span>
            <ShieldAlert className="w-5 h-5 text-red-600 animate-pulse" />
          </div>
          <div className="text-3xl font-black text-[#172B4D] font-mono">{availableIcuBeds} <span className="text-xs font-bold text-[#64748B]">Free Beds</span></div>
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
            <button
              onClick={() => setAvailableIcuBeds(Math.max(0, availableIcuBeds - 1))}
              className="px-3 py-1 bg-red-100 text-red-700 rounded-xl text-xs font-black hover:bg-red-200 border border-red-300"
            >
              - Bed Occupied
            </button>
            <button
              onClick={() => setAvailableIcuBeds(availableIcuBeds + 1)}
              className="px-3 py-1 bg-[#F7FAFC] text-[#172B4D] rounded-xl text-xs font-black hover:bg-slate-100 border border-slate-200"
            >
              + Bed Released
            </button>
          </div>
        </div>

        {/* Oxygen Beds Card */}
        <div className="bg-white p-6 rounded-3xl border border-teal-300 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#00A896] uppercase tracking-wider">Oxygen Supported Beds</span>
            <Activity className="w-5 h-5 text-[#00A896]" />
          </div>
          <div className="text-3xl font-black text-[#172B4D] font-mono">{availableOxygenBeds} <span className="text-xs font-bold text-[#64748B]">Free Beds</span></div>
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
            <button
              onClick={() => setAvailableOxygenBeds(Math.max(0, availableOxygenBeds - 1))}
              className="px-3 py-1 bg-teal-50 text-teal-700 rounded-xl text-xs font-black hover:bg-teal-100 border border-teal-300"
            >
              - Bed Occupied
            </button>
            <button
              onClick={() => setAvailableOxygenBeds(availableOxygenBeds + 1)}
              className="px-3 py-1 bg-[#F7FAFC] text-[#172B4D] rounded-xl text-xs font-black hover:bg-slate-100 border border-slate-200"
            >
              + Bed Released
            </button>
          </div>
        </div>

        {/* General Ward Beds Card */}
        <div className="bg-white p-6 rounded-3xl border border-blue-300 shadow-md space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[#1565C0] uppercase tracking-wider">General Ward Capacity</span>
            <Building2 className="w-5 h-5 text-[#1565C0]" />
          </div>
          <div className="text-3xl font-black text-[#172B4D] font-mono">{availableBeds} <span className="text-xs font-bold text-[#64748B]">Free Beds</span></div>
          <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
            <button
              onClick={() => setAvailableBeds(Math.max(0, availableBeds - 1))}
              className="px-3 py-1 bg-blue-50 text-[#1565C0] rounded-xl text-xs font-black hover:bg-blue-100 border border-blue-200"
            >
              - Bed Occupied
            </button>
            <button
              onClick={() => setAvailableBeds(availableBeds + 1)}
              className="px-3 py-1 bg-[#F7FAFC] text-[#172B4D] rounded-xl text-xs font-black hover:bg-slate-100 border border-slate-200"
            >
              + Bed Released
            </button>
          </div>
        </div>
      </div>

      {/* Referral Requests Desk & Equipment Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2-Cols: Incoming Patient Transfer Desk */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-base font-black text-[#172B4D] flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-[#1565C0]" />
              <span>Incoming Emergency Referral Dispatch Desk</span>
            </h2>
            <span className="px-3 py-1 bg-red-100 text-red-700 font-black rounded-full text-xs">
              2 Active Transfers
            </span>
          </div>

          <div className="space-y-3">
            {referrals.map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-2xl bg-[#F7FAFC] border border-slate-200 space-y-3 hover:border-slate-300 transition"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${r.urgency === 'RED' ? 'bg-red-600 animate-ping' : 'bg-orange-500'}`} />
                    <span className="font-black text-sm text-[#172B4D]">{r.patientName} ({r.age} yrs, {r.gender})</span>
                  </div>

                  <span className={`px-3 py-1 rounded-full text-xs font-black ${r.status === 'ACCEPTED' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                    {r.status}
                  </span>
                </div>

                <div className="text-xs text-[#172B4D] font-medium leading-relaxed">
                  From: <strong>{r.from}</strong> | Reason: <span className="font-bold">{r.reason}</span>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                  <span className="text-[#64748B] flex items-center gap-1 font-bold">
                    <Clock className="w-3.5 h-3.5 text-[#1565C0]" />
                    <span>{r.timestamp}</span>
                  </span>

                  {r.status === 'PENDING' ? (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleRejectReferral(r.id)}
                        className="py-1.5 px-3 bg-red-50 hover:bg-red-100 border border-red-300 text-red-700 text-xs font-black rounded-xl transition"
                      >
                        Decline Transfer
                      </button>
                      <button
                        onClick={() => handleAcceptReferral(r.id)}
                        className="btn-primary-pill py-1.5 px-4 text-xs font-black shadow-sm"
                      >
                        Accept Transfer & Reserve ICU Bed
                      </button>
                    </div>
                  ) : r.status === 'ACCEPTED' ? (
                    <span className="text-[#00A896] font-black flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>{r.assignedBed || 'ICU Bed #12'} Reserved & Ambulance 108 En-Route</span>
                    </span>
                  ) : (
                    <span className="text-red-600 font-black flex items-center gap-1">
                      <span>Declined / Capacity Full</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Flagship Killer Feature: Referral Handshake Closed-Loop Tracking */}
        <div className="lg:col-span-3">
          <ReferralHandshakeTracker />
        </div>

        {/* Right 1-Col: Operational Equipment Status */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-base font-black text-[#172B4D] flex items-center gap-2">
              <Cpu className="w-4 h-4 text-[#00A896]" />
              <span>Medical Equipment Status</span>
            </h2>
          </div>

          <div className="space-y-3">
            {equipments.map((eq) => (
              <div key={eq.id} className="p-3.5 rounded-2xl bg-[#F7FAFC] border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-black text-xs text-[#172B4D]">{eq.name}</div>
                  <div className="text-[11px] text-[#64748B] font-bold">{eq.count} Units Available</div>
                </div>
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-700 font-black rounded-lg text-[10px]">
                  {eq.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
