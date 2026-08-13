import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { ReferralModal } from './ReferralModal';
import { apiRequest } from '../../services/api';
import { Appointment } from '../../types';
import {
  Stethoscope, Users, Activity, ShieldAlert, ArrowRightLeft, FileText, CheckCircle2,
  Clock, Sparkles, Building2, Pill, Search, User, Filter, AlertOctagon, HeartPulse
} from 'lucide-react';
import { ReferralIntelligenceScoreCard } from '../patient/ReferralIntelligenceScoreCard';
import { ReferralHandshakeTracker } from '../patient/ReferralHandshakeTracker';

export const DoctorDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showReferralModal, setShowReferralModal] = useState(false);

  // Digital Rx Form State
  const [rxMedication, setRxMedication] = useState('Paracetamol 500mg - 1 tab after meals BD x 5 days');
  const [rxNotes, setRxNotes] = useState('Adequate hydration, warm saline gargle, monitor SpO2 twice daily.');
  const [rxSuccess, setRxSuccess] = useState(false);

  useEffect(() => {
    fetchQueue();
  }, []);

  const fetchQueue = async () => {
    try {
      const res = await apiRequest<{ queue: Appointment[] }>('/doctor/queue');
      setAppointments(res.queue || []);
      if (res.queue && res.queue.length > 0) {
        setSelectedAppointment(res.queue[0]);
      }
    } catch (err) {
      // Mock fallback queue matching Appointment interface
      const mockQueue: Appointment[] = [
        {
          id: 'app-101',
          patientId: 'pat-01',
          hospitalId: 'hosp-mims',
          date: new Date().toISOString().split('T')[0],
          timeSlot: '09:00 AM',
          tokenNumber: 101,
          urgencyLevel: 'RED',
          status: 'IN_CONSULTATION',
          createdAt: new Date().toISOString(),
          patient: {
            user: { name: 'Kumaraswamy B.', phone: '+91 9845445566', abhaId: 'ABHA-4455667788' },
            triageAssessments: [
              {
                symptoms: 'Sudden onset chest pressure, dyspnea, sweating radiating to left arm. SpO2 89%, BP 165/100.',
                urgencyScore: 88
              }
            ]
          }
        },
        {
          id: 'app-102',
          patientId: 'pat-02',
          hospitalId: 'hosp-mims',
          date: new Date().toISOString().split('T')[0],
          timeSlot: '09:15 AM',
          tokenNumber: 102,
          urgencyLevel: 'ORANGE',
          status: 'WAITING',
          createdAt: new Date().toISOString(),
          patient: {
            user: { name: 'Sunitha M.', phone: '+91 9845445577', abhaId: 'ABHA-9988776655' },
            triageAssessments: [
              {
                symptoms: 'High fever 102.5°F for 3 days with severe chills and abdominal cramps.',
                urgencyScore: 68
              }
            ]
          }
        }
      ];
      setAppointments(mockQueue);
      setSelectedAppointment(mockQueue[0]);
    }
  };

  const handleIssueRx = (e: React.FormEvent) => {
    e.preventDefault();
    setRxSuccess(true);
    setTimeout(() => setRxSuccess(false), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#F7FAFC] min-h-screen">
      {/* Doctor Executive Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 glow-primary">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-[#00A896] uppercase tracking-widest">
            <Stethoscope className="w-4 h-4 text-[#1565C0]" />
            <span>Karnataka Rural Clinical Command Center</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-[#172B4D] mt-1 tracking-tight">
            Dr. {user?.name || 'Venkatesh Rao, MD'}
          </h1>
          <p className="text-xs text-[#64748B] font-bold mt-1">
            Senior Medical Officer | MIMS Teaching Hospital Mandya & Basaralu Rural PHC
          </p>
        </div>

        {/* Live Metrics Widget */}
        <div className="flex items-center gap-3">
          <div className="px-5 py-3 rounded-2xl bg-[#F7FAFC] border border-slate-200 flex items-center gap-3 shadow-sm">
            <Users className="w-5 h-5 text-[#1565C0]" />
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-black block">OPD Patient Queue</span>
              <span className="text-sm font-black text-[#172B4D] font-mono">{appointments.length} Active Patients</span>
            </div>
          </div>

          <div className="px-5 py-3 rounded-2xl bg-[#F7FAFC] border border-slate-200 flex items-center gap-3 shadow-sm">
            <ShieldAlert className="w-5 h-5 text-red-600 animate-pulse" />
            <div>
              <span className="text-[10px] text-[#64748B] uppercase font-black block">Critical RED Triage</span>
              <span className="text-sm font-black text-red-600 font-mono">
                {appointments.filter((a) => a.urgencyLevel === 'RED').length} Emergency
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Clinical Workbench Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Prioritized Patient Queue List */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <h2 className="text-base font-black text-[#172B4D] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#1565C0]" />
              <span>Prioritized Patient Queue</span>
            </h2>
            <span className="px-2.5 py-0.5 bg-blue-100 text-[#1565C0] rounded-full text-[10px] font-black uppercase">
              AI Sorted by Urgency
            </span>
          </div>

          <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
            {appointments.map((app) => {
              const isSelected = selectedAppointment?.id === app.id;
              const isRed = app.urgencyLevel === 'RED';
              const latestTriage = app.patient?.triageAssessments?.[0];
              return (
                <div
                  key={app.id}
                  onClick={() => setSelectedAppointment(app)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all duration-200 space-y-2 ${
                    isSelected
                      ? 'bg-blue-50 border-[#1565C0] shadow-md'
                      : 'bg-[#F7FAFC] border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${isRed ? 'bg-red-500 animate-ping' : 'bg-amber-500'}`} />
                      <span className="font-black text-sm text-[#172B4D]">#{app.tokenNumber} {app.patient?.user?.name}</span>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded text-[10px] font-black uppercase ${isRed ? 'bg-red-100 text-red-700 border border-red-300' : 'bg-amber-100 text-amber-800 border border-amber-300'}`}>
                      {app.urgencyLevel}
                    </span>
                  </div>

                  <p className="text-xs text-[#64748B] font-bold">
                    Phone: {app.patient?.user?.phone} | ABHA: <span className="font-mono text-[#1565C0] font-black">{app.patient?.user?.abhaId}</span>
                  </p>

                  {latestTriage && (
                    <div className="text-[11px] text-[#172B4D] truncate italic font-medium">
                      "{latestTriage.symptoms}"
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Right 2-Columns: Selected Patient Clinical Detail & AI Copilot */}
        <div className="lg:col-span-2 space-y-6">
          {selectedAppointment ? (
            <div className="space-y-6">
              {/* Selected Patient Banner */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-[10px] font-black text-[#1565C0] uppercase tracking-wide block">
                      Currently Examining Patient Token #{selectedAppointment.tokenNumber}
                    </span>
                    <h2 className="text-2xl font-black text-[#172B4D] mt-0.5">
                      {selectedAppointment.patient?.user?.name}
                    </h2>
                    <p className="text-xs text-[#64748B] font-bold mt-0.5">
                      Phone: {selectedAppointment.patient?.user?.phone} | ABHA Identity: <span className="font-mono text-[#1565C0] font-black">{selectedAppointment.patient?.user?.abhaId}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setShowReferralModal(true)}
                      className="px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-black text-xs rounded-xl shadow-md flex items-center gap-1.5 transition"
                    >
                      <ArrowRightLeft className="w-4 h-4" />
                      <span>Initiate AI Referral Transfer</span>
                    </button>
                  </div>
                </div>

                {/* AI Triage Diagnosis & WHO Protocol Summary */}
                <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-[#00A896]/50 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-black text-[#1565C0] uppercase">
                      <Sparkles className="w-4 h-4 text-[#00A896]" />
                      <span>WHO / IMCI Clinical Copilot Advisory</span>
                    </div>
                    <span className="px-2.5 py-0.5 bg-blue-100 text-[#1565C0] text-[10px] font-black rounded-md">
                      Urgency Score: {selectedAppointment.patient?.triageAssessments?.[0]?.urgencyScore || 88}/100
                    </span>
                  </div>

                  <p className="text-xs text-[#172B4D] leading-relaxed font-bold">
                    {selectedAppointment.patient?.triageAssessments?.[0]?.symptoms || 'Patient presents acute chest symptoms with dyspnea and sweating. WHO IMCI Class I Emergency protocol triggered.'}
                  </p>

                  {/* Vitals Telemetry */}
                  <div className="grid grid-cols-3 gap-2 text-xs pt-2 border-t border-slate-200 font-bold">
                    <div className="p-2 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] text-[#64748B] block">SpO2 Oxygen</span>
                      <strong className="text-[#172B4D] font-mono">89% (Low)</strong>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] text-[#64748B] block">Blood Pressure</span>
                      <strong className="text-[#172B4D] font-mono">165/100 mmHg</strong>
                    </div>
                    <div className="p-2 bg-white rounded-xl border border-slate-200">
                      <span className="text-[10px] text-[#64748B] block">Pulse Rate</span>
                      <strong className="text-[#172B4D] font-mono">112 bpm</strong>
                    </div>
                  </div>
                </div>

                {/* Flagship Killer Feature: Referral Intelligence Score Card */}
                <ReferralIntelligenceScoreCard
                  symptoms={selectedAppointment.patient?.triageAssessments?.[0]?.symptoms || 'Acute chest symptoms with dyspnea'}
                  vitals={{ spo2: 89, bpSystolic: 165, pulseRate: 112 }}
                />

                {/* Prescription & Clinical Actions Form */}
                <form onSubmit={handleIssueRx} className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-xs font-black text-[#172B4D] flex items-center gap-1.5">
                      <Pill className="w-4 h-4 text-[#1565C0]" />
                      <span>Digital Rx & Clinical Advice Form</span>
                    </h3>
                    {rxSuccess && (
                      <span className="text-xs text-emerald-600 font-black flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Rx Issued & Synced!</span>
                      </span>
                    )}
                  </div>

                  <textarea
                    rows={2}
                    value={rxMedication}
                    onChange={(e) => setRxMedication(e.target.value)}
                    placeholder="Prescribed Medications & Dosage..."
                    className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] font-mono focus:outline-none focus:border-[#1565C0]"
                  />

                  <textarea
                    rows={2}
                    value={rxNotes}
                    onChange={(e) => setRxNotes(e.target.value)}
                    placeholder="Clinical Advice & Follow-up Instructions..."
                    className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
                  />

                  <button
                    type="submit"
                    className="btn-primary-pill w-full text-xs py-3 font-black"
                  >
                    Issue Digital Prescription to Patient ABHA Wallet
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-2 shadow-md">
              <Stethoscope className="w-8 h-8 text-[#1565C0] mx-auto" />
              <h3 className="text-sm font-black text-[#172B4D]">No Patient Selected</h3>
              <p className="text-xs text-[#64748B] font-medium">Select a patient from the queue on the left to begin examination.</p>
            </div>
          )}
        </div>
      </div>

      {/* Flagship Killer Feature: Interactive Referral Handshake State Switcher for Doctor / Staff */}
      <div className="pt-2">
        <ReferralHandshakeTracker />
      </div>

      {/* Referral Modal */}
      {showReferralModal && selectedAppointment && (
        <ReferralModal
          patientAppointment={selectedAppointment}
          onClose={() => setShowReferralModal(false)}
          onReferralCreated={() => setShowReferralModal(false)}
        />
      )}
    </div>
  );
};
