import React, { useState } from 'react';
import { BookOpen, CheckCircle2, Shield, Calendar, Sparkles, Heart, Activity, AlertCircle, Syringe } from 'lucide-react';

export const HealthEducationModule: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'VACCINATIONS' | 'PREVENTIVE' | 'GUIDELINES'>('VACCINATIONS');

  const [vaccines, setVaccines] = useState([
    { id: 'v1', name: 'BCG & Hepatitis B (Birth Dose)', target: 'Infant', dateDue: 'Completed at Birth', status: 'COMPLETED' },
    { id: 'v2', name: 'OPV 1 & Pentavalent 1', target: 'Infant (6 Weeks)', dateDue: 'Completed', status: 'COMPLETED' },
    { id: 'v3', name: 'Rotavirus & Pneumococcal Conjugate (PCV 1)', target: 'Infant (10 Weeks)', dateDue: 'Completed', status: 'COMPLETED' },
    { id: 'v4', name: 'MR 1st Dose & JE 1st Dose', target: 'Child (9 Months)', dateDue: 'Due in 2 Weeks', status: 'DUE' },
    { id: 'v5', name: 'DPT Booster 1 & OPV Booster', target: 'Child (16-24 Months)', dateDue: 'Upcoming', status: 'UPCOMING' },
    { id: 'v6', name: 'Tetanus & Adult Booster (TT/Td)', target: 'Adult / Pregnant Women', dateDue: 'Annual Checkup', status: 'UPCOMING' }
  ]);

  const toggleVaccine = (id: string) => {
    setVaccines((prev) =>
      prev.map((v) => (v.id === id ? { ...v, status: v.status === 'COMPLETED' ? 'DUE' : 'COMPLETED' } : v))
    );
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
            <BookOpen className="w-4 h-4" />
            <span>Health Literacy & Preventive Education</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-100 mt-0.5">
            Preventive Care & Immunization Tracker
          </h2>
          <p className="text-xs text-slate-400">
            WHO & National Health Mission (NHM) preventive health guidelines for rural families
          </p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-2xl border border-slate-800">
          {[
            { id: 'VACCINATIONS', label: 'Vaccination Tracker', icon: Syringe },
            { id: 'PREVENTIVE', label: 'Preventive Care', icon: Heart },
            { id: 'GUIDELINES', label: 'WHO Guidelines', icon: Shield }
          ].map((tItem) => {
            const Icon = tItem.icon;
            const isActive = activeTab === tItem.id;
            return (
              <button
                key={tItem.id}
                onClick={() => setActiveTab(tItem.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tItem.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Vaccination Schedule Tracker */}
      {activeTab === 'VACCINATIONS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-300">National Immunization Schedule (NIS Karnataka):</span>
            <span className="text-[11px] text-teal-300 font-semibold">Click checkmark to toggle compliance</span>
          </div>

          <div className="space-y-2.5">
            {vaccines.map((v) => (
              <div
                key={v.id}
                onClick={() => toggleVaccine(v.id)}
                className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition ${
                  v.status === 'COMPLETED'
                    ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                    : v.status === 'DUE'
                    ? 'bg-amber-950/40 border-amber-600/60 text-amber-200 glow-amber'
                    : 'bg-slate-900 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center border font-bold ${v.status === 'COMPLETED' ? 'bg-emerald-500 border-emerald-400 text-slate-950' : 'border-slate-600'}`}>
                    {v.status === 'COMPLETED' && <CheckCircle2 className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="font-extrabold text-sm text-slate-100">{v.name}</div>
                    <div className="text-xs text-slate-400">Target Group: {v.target} | Timeline: {v.dateDue}</div>
                  </div>
                </div>

                <span className={`px-3 py-1 rounded-xl text-xs font-bold uppercase ${v.status === 'COMPLETED' ? 'bg-emerald-500/20 text-emerald-300' : v.status === 'DUE' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Preventive Care Cards */}
      {activeTab === 'PREVENTIVE' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[
            {
              title: 'Maternal & Neonatal Care (Janani Suraksha)',
              category: 'Maternal Health',
              desc: 'Ensure 4 mandatory antenatal checkups (ANC) at local PHC, daily iron-folic acid tablets, and institutional delivery in equipped CHC/District hospitals.'
            },
            {
              title: 'Cardiovascular Risk Prevention',
              category: 'Hypertension & Cardiac',
              desc: 'Regular blood pressure monitoring for adults over 30, low sodium diet (<5g/day), daily 30-min walking, and immediate ER visit on chest pressure.'
            },
            {
              title: 'Vector-Borne Disease Control (Dengue & Malaria)',
              category: 'Rural Sanitation',
              desc: 'Eliminate stagnant water around homes every Sunday, use insecticide-treated bed nets, and report high fever with chills to ASHA worker immediately.'
            },
            {
              title: 'Diabetes & Chronic Disease Management',
              category: 'NCD Prevention',
              desc: 'Fasting blood sugar testing every 6 months, avoiding refined sugars, strict adherence to prescribed medication, and annual eye/foot checkups.'
            }
          ].map((c, i) => (
            <div key={i} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-2">
              <span className="px-2.5 py-0.5 bg-teal-500/10 text-teal-300 border border-teal-500/30 rounded-md text-[10px] font-extrabold uppercase">
                {c.category}
              </span>
              <h3 className="font-extrabold text-sm text-slate-100">{c.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: WHO / IMCI Guidelines */}
      {activeTab === 'GUIDELINES' && (
        <div className="p-5 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold text-teal-400">
            <Shield className="w-4 h-4 text-teal-400" />
            <span>WHO Integrated Management of Childhood & Adult Illnesses (IMCI) Protocols</span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            MediSetu AI decision trees follow WHO/IMCI guidelines to assist frontline ASHA & ANM healthcare workers in rural Primary Health Centers.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
            <div className="p-3 bg-red-950/60 border border-red-800 rounded-xl text-red-200">
              <strong className="block font-extrabold mb-1 text-red-300">RED Priority: Urgent Hospital Referral</strong>
              Stridor in calm child, SpO2 &lt; 92%, severe chest pain, unconsciousness, severe dehydration.
            </div>

            <div className="p-3 bg-amber-950/60 border border-amber-800 rounded-xl text-amber-200">
              <strong className="block font-extrabold mb-1 text-amber-300">YELLOW Priority: PHC OPD Care</strong>
              Fast breathing, persistent vomiting, high fever without stiff neck, moderate dehydration.
            </div>

            <div className="p-3 bg-emerald-950/60 border border-emerald-800 rounded-xl text-emerald-200">
              <strong className="block font-extrabold mb-1 text-emerald-300">GREEN Priority: Home Care</strong>
              Mild cold, cough, no fast breathing, adequate oral fluid intake, routine vaccination.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
