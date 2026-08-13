import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { SymptomChecker } from './SymptomChecker';
import { AugustAiIntakeAssistant } from './AugustAiIntakeAssistant';
import { DigitalHealthCard } from './DigitalHealthCard';
import { EmergencySOSButton } from './EmergencySOSButton';
import { PatientProfileEditor, PatientProfileData } from './PatientProfileEditor';
import { HealthEducationModule } from './HealthEducationModule';
import { KarnatakaHospitalMap } from '../common/KarnatakaHospitalMap';
import { GooglePlacesLiveView } from '../common/GooglePlacesLiveView';
import { ReferralHandshakeTracker } from './ReferralHandshakeTracker';
import { FrontlineWorkerReferralForm } from './FrontlineWorkerReferralForm';
import { PrimaryCoreReferralWorkflow } from './PrimaryCoreReferralWorkflow';
import { apiRequest } from '../../services/api';
import { Activity, Clock, Pill, ArrowRightLeft, FileText, CheckSquare, Sparkles, UserCheck, MapPin, Globe, BookOpen, Bot, Bell, ArrowUpRight, TestTube, User, Heart, ShieldAlert } from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'PRIMARY_WORKFLOW' | 'AUGUST_AI' | 'FRONTLINE' | 'TRIAGE' | 'EDUCATION' | 'GOOGLE_PLACES' | 'PROFILE' | 'CARD' | 'MAP' | 'REMINDERS'>('PRIMARY_WORKFLOW');
  const [queueToken, setQueueToken] = useState<number | null>(101);
  const [tokenStatus, setTokenStatus] = useState<string>('WAITING');
  const [metricSliderVal, setMetricSliderVal] = useState<number>(5);

  const [patientProfile, setPatientProfile] = useState<PatientProfileData>({
    name: user?.name || 'Kumaraswamy B.',
    age: 52,
    gender: 'Male',
    bloodGroup: 'O+',
    phone: user?.phone || '+91 9845445566',
    emergencyContact: '+91 9845445500',
    abhaId: user?.abhaId || 'ABHA-4455667788',
    address: 'Basaralu Village, Mandya District, Karnataka',
    chronicConditions: 'Hypertension, Type 2 Diabetes'
  });

  const [reminders, setReminders] = useState([
    { id: '1', name: 'Amlodipine 5mg', time: '08:00 AM (Morning)', isTaken: true },
    { id: '2', name: 'Aspirin 75mg', time: '09:00 PM (Night)', isTaken: false }
  ]);

  const toggleReminder = (id: string) => {
    setReminders((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isTaken: !r.isTaken } : r))
    );
  };

  const handleBookToken = async (urgency: string) => {
    try {
      if (user?.patientId) {
        const res = await apiRequest<any>('/queue/book', {
          method: 'POST',
          body: JSON.stringify({
            hospitalId: user.hospitalId || 'phc-basaralu-id',
            urgencyLevel: urgency,
            date: new Date().toISOString().split('T')[0]
          })
        });
        setQueueToken(res.queueToken);
      } else {
        setQueueToken(103);
      }
    } catch (e) {
      setQueueToken(104);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#F7FAFC] min-h-screen">
      {/* Top Header: Exact Recommended Palette */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6 glow-primary">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-[#1565C0] to-[#00A896] p-0.5 shadow-md">
            <div className="w-full h-full rounded-full bg-[#F7FAFC] flex items-center justify-center font-black text-xl text-[#1565C0]">
              {patientProfile.name.charAt(0)}
            </div>
          </div>
          <div>
            <div className="text-xs font-bold text-[#64748B]">Hi, {patientProfile.name}</div>
            <h1 className="text-2xl sm:text-3xl font-black text-[#172B4D] tracking-tight">
              Get Ready • Patient Management
            </h1>
            <p className="text-xs text-[#00A896] mt-0.5 font-bold">
              ABHA Identity: <span className="font-mono text-[#172B4D] font-black">{patientProfile.abhaId}</span> | Sector: {patientProfile.address}
            </p>
          </div>
        </div>

        {/* Right Bell & Live Token Widget */}
        <div className="flex items-center gap-3">
          <div className="p-3.5 rounded-full bg-[#F7FAFC] border border-slate-200 text-[#1565C0] shadow-sm">
            <Bell className="w-5 h-5" />
          </div>

          <div className="px-5 py-3 rounded-3xl bg-gradient-to-r from-[#1565C0] to-[#00A896] text-white flex items-center gap-3 shadow-md font-black">
            <div className="w-10 h-10 rounded-full bg-white text-[#1565C0] flex items-center justify-center font-black text-lg shadow-sm">
              #{queueToken}
            </div>
            <div>
              <span className="text-[10px] uppercase font-black tracking-wider block text-blue-100">OPD Token</span>
              <span className="text-xs font-black">Status: WAITING</span>
            </div>
          </div>
        </div>
      </div>

      {/* 5-DAY CALENDAR STRIP & STAT CARDS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2-Cols: Calendar Strip & Analytics Cards */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dynamic 5-Day Calendar Strip Starting from Today */}
          {(() => {
            const todayObj = new Date();
            const currentMonthYear = todayObj.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            const upcomingDates = Array.from({ length: 5 }, (_, i) => {
              const d = new Date();
              d.setDate(d.getDate() + i);
              return {
                day: d.toLocaleDateString('en-US', { weekday: 'short' }),
                date: d.getDate(),
                isToday: i === 0,
                isTomorrow: i === 1
              };
            });

            return (
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-3">
                <div className="flex items-center justify-between text-xs font-extrabold text-[#172B4D]">
                  <span className="uppercase tracking-wider text-[#1565C0]">Scheduled Appointments & Intake Timeline (From Today)</span>
                  <span className="text-[#00A896] font-black">{currentMonthYear}</span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {upcomingDates.map((item, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-2xl text-center cursor-pointer transition-all ${
                        item.isToday ? 'date-pill-active scale-105' : 'date-pill-inactive hover:border-[#00A896]/50'
                      }`}
                    >
                      <div className="text-[10px] uppercase font-bold">{item.isToday ? 'Today' : item.isTomorrow ? 'Tomorrow' : item.day}</div>
                      <div className="text-lg font-black">{item.date}</div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}

          {/* Stat Cards: Counseling & Lab Tests */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-2">
              <div className="flex items-center justify-between text-xs text-[#64748B] font-bold">
                <span>Counseling Session</span>
                <Clock className="w-4 h-4 text-[#1565C0]" />
              </div>
              <div className="text-2xl font-black text-[#172B4D] font-mono">1:45 <span className="text-xs text-[#64748B] font-bold">Hours</span></div>
              <div className="text-[11px] text-[#00A896] font-bold">AI Doctor Intake Active</div>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-2">
              <div className="flex items-center justify-between text-xs text-[#64748B] font-bold">
                <span>Lab Diagnostic Tests</span>
                <TestTube className="w-4 h-4 text-[#00A896]" />
              </div>
              <div className="text-2xl font-black text-[#172B4D] font-mono">14/25 <span className="text-xs text-[#64748B] font-bold">Results</span></div>
              <div className="text-[11px] text-[#1565C0] font-bold">Synced via Karnataka Health Stack</div>
            </div>
          </div>

          {/* Active Medical Card Box with 1-10 Slider Handle */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4 relative overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] text-[#64748B] font-mono block font-bold">ID: 5523478</span>
                <span className="text-sm font-black text-[#172B4D]">Active Patient Clinical Telemetry</span>
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black shadow-md">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#F7FAFC] border border-slate-200">
                <span className="text-[10px] text-[#64748B] block font-bold uppercase">Date & Time</span>
                <strong className="text-[#172B4D] font-bold block mt-0.5">5:30 pm, 25 Apr</strong>
              </div>

              <div className="p-3 rounded-2xl bg-[#F7FAFC] border border-slate-200">
                <span className="text-[10px] text-[#64748B] block font-bold uppercase">Assigned Doctor</span>
                <strong className="text-[#00A896] font-bold block mt-0.5">Dr. Smith, MD</strong>
              </div>

              <div className="p-3 rounded-2xl bg-[#F7FAFC] border border-slate-200">
                <span className="text-[10px] text-[#64748B] block font-bold uppercase">Medical Card</span>
                <strong className="text-[#172B4D] font-bold block mt-0.5">ABHA Active</strong>
              </div>
            </div>

            {/* Interactive 1-10 Slider Indicator with Deep Blue Handle */}
            <div className="p-4 rounded-2xl bg-[#F7FAFC] border border-slate-200 space-y-2">
              <div className="flex items-center justify-between text-[11px] font-black text-[#172B4D]">
                <span>Symptom Intensity Gauge (1 - 10):</span>
                <span className="text-[#1565C0] font-mono text-sm">{metricSliderVal} / 10</span>
              </div>

              <input
                type="range"
                min="1"
                max="10"
                value={metricSliderVal}
                onChange={(e) => setMetricSliderVal(Number(e.target.value))}
                className="w-full accent-[#1565C0] h-2 bg-slate-200 rounded-lg cursor-pointer"
              />

              <div className="flex justify-between text-[9px] font-mono text-[#64748B] px-1 font-bold">
                <span>1</span><span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span><span>8</span><span>9</span><span>10</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right 1-Col: Emergency SOS & Digital Health Card */}
        <div className="space-y-6">
          <EmergencySOSButton profile={patientProfile} />
          <DigitalHealthCard profile={patientProfile} />
        </div>
      </div>

      {/* INTERACTIVE ROUNDED PILL NAVIGATION BAR FOR ALL OPERATIONAL FEATURES */}
      <div className="space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-4 overflow-x-auto">
          {[
            { id: 'PRIMARY_WORKFLOW', label: 'Primary Referral Workflow', icon: Sparkles },
            { id: 'AUGUST_AI', label: 'AI Doctor Intake', icon: Bot },
            { id: 'FRONTLINE', label: 'Frontline & Emergency Referral', icon: ShieldAlert },
            { id: 'TRIAGE', label: 'AI Symptom Checker', icon: Activity },
            { id: 'EDUCATION', label: 'Vaccines & Prevention', icon: BookOpen },
            { id: 'GOOGLE_PLACES', label: 'Google Maps Live Places', icon: Globe },
            { id: 'PROFILE', label: 'Patient Profile Input', icon: UserCheck },
            { id: 'CARD', label: 'Digital ABHA Card', icon: FileText },
            { id: 'MAP', label: 'Karnataka GIS Map', icon: MapPin },
            { id: 'REMINDERS', label: 'Medicine Reminders', icon: Pill }
          ].map((tItem) => {
            const Icon = tItem.icon;
            const isActive = activeTab === tItem.id;
            return (
              <button
                key={tItem.id}
                onClick={() => setActiveTab(tItem.id as any)}
                className={`flex items-center gap-2 px-5 py-3 rounded-full text-xs font-black whitespace-nowrap transition-all duration-200 ${
                  isActive
                    ? 'btn-primary-pill scale-105 shadow-md'
                    : 'btn-frosted-pill'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tItem.label}</span>
              </button>
            );
          })}
        </div>

        {/* Tab Views */}
        {activeTab === 'PRIMARY_WORKFLOW' && <PrimaryCoreReferralWorkflow />}

        {activeTab === 'AUGUST_AI' && <AugustAiIntakeAssistant onBookToken={handleBookToken} />}

        {activeTab === 'FRONTLINE' && <FrontlineWorkerReferralForm />}

        {activeTab === 'TRIAGE' && <SymptomChecker onBookToken={handleBookToken} />}

        {activeTab === 'EDUCATION' && <HealthEducationModule />}

        {activeTab === 'GOOGLE_PLACES' && (
          <GooglePlacesLiveView userCoords={{ lat: 12.5234, lng: 76.8967 }} />
        )}

        {activeTab === 'PROFILE' && (
          <PatientProfileEditor
            initialProfile={patientProfile}
            onSaveProfile={(newProf) => setPatientProfile(newProf)}
          />
        )}

        {activeTab === 'CARD' && <DigitalHealthCard profile={patientProfile} />}

        {activeTab === 'MAP' && <KarnatakaHospitalMap />}

        {activeTab === 'REMINDERS' && (
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
            <h2 className="text-base font-bold text-[#172B4D] flex items-center gap-2">
              <Pill className="w-5 h-5 text-[#1565C0]" />
              <span>Daily Medicine Reminders & Compliance for {patientProfile.name}</span>
            </h2>
            <div className="space-y-2">
              {reminders.map((r) => (
                <div
                  key={r.id}
                  onClick={() => toggleReminder(r.id)}
                  className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition ${
                    r.isTaken
                      ? 'bg-blue-50 border-blue-300 text-[#1565C0]'
                      : 'bg-[#F7FAFC] border-slate-200 text-[#172B4D] hover:border-[#1565C0]/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${r.isTaken ? 'bg-[#1565C0] border-[#1565C0] text-white' : 'border-slate-400'}`}>
                      {r.isTaken && <CheckSquare className="w-4 h-4" />}
                    </div>
                    <div>
                      <div className="font-bold text-sm">{r.name}</div>
                      <div className="text-xs text-[#64748B]">{r.time}</div>
                    </div>
                  </div>
                  <span className={`text-xs px-3 py-1 rounded-full font-bold ${r.isTaken ? 'bg-[#1565C0] text-white' : 'bg-slate-100 text-[#64748B]'}`}>
                    {r.isTaken ? 'Taken' : 'Pending'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
