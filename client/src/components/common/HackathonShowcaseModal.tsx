import React from 'react';
import { Trophy, ShieldAlert, Sparkles, X, CheckCircle2, Cpu, WifiOff, Users, ArrowRight, Activity, BookOpen, Layers } from 'lucide-react';

interface HackathonShowcaseModalProps {
  onClose: () => void;
}

export const HackathonShowcaseModal: React.FC<HackathonShowcaseModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="glass-panel max-w-4xl w-full p-6 sm:p-8 rounded-3xl border border-teal-500/40 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-emerald-400 text-slate-950 flex items-center justify-center font-bold shadow-lg glow-teal">
              <Trophy className="w-6 h-6 stroke-[2.5]" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 bg-teal-500/20 text-teal-300 border border-teal-500/40 rounded-full text-[10px] font-extrabold uppercase tracking-wider">
                Hackathon Project Pitch Showcase
              </span>
              <h2 className="text-xl font-extrabold text-slate-100 mt-0.5">
                MediSetu AI - Problem Identification, Architecture & Differentiators
              </h2>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-900 transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section 1: Problem Identification */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-2">
            <ShieldAlert className="w-4 h-4" />
            <span>1. Problem Identification (Rural Healthcare Triage & Referral Gap)</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            {[
              { title: 'Healthcare Staff Shortage', desc: 'Limited doctors & overburdened frontline workers in rural PHCs.' },
              { title: 'Delayed Diagnosis', desc: 'Late symptom recognition leads to critical treatment delays.' },
              { title: 'Overcrowded PHCs', desc: 'Minor routine cases increase waiting times for critical emergency patients.' },
              { title: 'Inefficient Referrals', desc: 'No real-time information on hospital bed, ICU, equipment, and specialist availability.' },
              { title: 'Language Barriers', desc: 'Communication gaps due to diverse Indian regional languages.' },
              { title: 'Poor Connectivity', desc: 'Unreliable internet in remote rural villages limits access to digital healthcare.' },
              { title: 'Resource Constraints', desc: 'Shortage of medicines, diagnostic equipment, and 108 emergency transport.' },
              { title: 'Limited Health Awareness', desc: 'Low health literacy and poor access to reliable immunization guidelines.' }
            ].map((p, i) => (
              <div key={i} className="p-3 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-1">
                <strong className="text-slate-100 font-bold block">{p.title}</strong>
                <p className="text-slate-400 text-[11px] leading-snug">{p.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2: Proposed Solution */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-teal-400 uppercase tracking-wider flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            <span>2. Proposed Solution Features</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {[
              { title: 'AI-Based Symptom Assessment', desc: 'WHO / IMCI clinical protocol decision trees + Bhashini voice speech-to-text.' },
              { title: 'Smart Patient Triage', desc: 'Red/Orange/Yellow/Green urgency risk meters prioritizing emergency cases.' },
              { title: 'Intelligent Referral Engine', desc: 'Real-time hospital matching based on ICU beds, specialists, equipment, and GPS distance.' },
              { title: 'Multilingual Support', desc: 'Healthcare assistance in Kannada, Hindi, Bengali, Tamil, Telugu, Marathi, and English.' },
              { title: 'Offline-First Architecture', desc: 'Runs triage locally on IndexedDB with background auto-sync & SMS fallback.' },
              { title: 'Clinical Decision Support', desc: 'AI-assisted WHO guidelines for frontline ASHA / ANM healthcare workers.' },
              { title: 'Health Education Module', desc: 'Preventive care guidelines, vaccination schedule trackers, and disease awareness.' },
              { title: 'Healthcare Telemetry Dashboard', desc: 'Monitors district patient load, ICU bed occupancy, and diagnostic equipment telemetry.' },
              { title: 'Digital ABHA Health Records', desc: 'Secure storage & QR code management of patient medical history.' }
            ].map((s, i) => (
              <div key={i} className="p-3 bg-slate-900/90 rounded-2xl border border-slate-800 space-y-1">
                <span className="text-teal-400 font-bold block">{s.title}</span>
                <p className="text-slate-400 text-[11px] leading-snug">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Existing vs Proposed Differentiators Matrix */}
        <div className="space-y-3">
          <h3 className="text-sm font-extrabold text-cyan-400 uppercase tracking-wider flex items-center gap-2">
            <Layers className="w-4 h-4" />
            <span>3. Differentiator Matrix (Existing Approach vs MediSetu AI)</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300">
                  <th className="p-3 font-bold">Differentiator</th>
                  <th className="p-3 font-bold text-red-400">Existing Approach</th>
                  <th className="p-3 font-bold text-teal-400">MediSetu AI Proposed Solution</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 text-slate-300">
                <tr>
                  <td className="p-3 font-semibold">Innovation</td>
                  <td className="p-3 text-slate-400">Manual, phone-based referrals</td>
                  <td className="p-3 text-teal-300 font-semibold">AI-assisted triage + live bed/equipment telemetry data</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Functionality</td>
                  <td className="p-3 text-slate-400">No urgency guidance for patients</td>
                  <td className="p-3 text-teal-300 font-semibold">Red/Yellow/Green WHO/IMCI triage in local languages</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Scalability</td>
                  <td className="p-3 text-slate-400">Depends on individual staff memory</td>
                  <td className="p-3 text-teal-300 font-semibold">Scales across any PHC with an entry-level smartphone</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Cost-effectiveness</td>
                  <td className="p-3 text-slate-400">High cost of misdirected emergency referrals</td>
                  <td className="p-3 text-teal-300 font-semibold">Low-cost PWA on existing low-spec devices</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Performance</td>
                  <td className="p-3 text-slate-400">Slow, uncertain response under load</td>
                  <td className="p-3 text-teal-300 font-semibold">Instant, offline-capable classification & 108 dispatch</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Data Security</td>
                  <td className="p-3 text-slate-400">Informal, undocumented data sharing</td>
                  <td className="p-3 text-teal-300 font-semibold">Structured, auditable digital referral records & ABHA ID</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-800 pt-4">
          <button onClick={onClose} className="px-6 py-2.5 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-bold text-xs rounded-xl shadow-lg glow-teal">
            Close Showcase Window
          </button>
        </div>
      </div>
    </div>
  );
};
