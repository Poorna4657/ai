import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../../context/LanguageContext';
import { UserCheck, Save, Globe, Phone, MapPin, AlertCircle, Sparkles, HeartPulse, CheckCircle2 } from 'lucide-react';

export interface PatientProfileData {
  name: string;
  age: number;
  gender: string;
  bloodGroup: string;
  phone: string;
  emergencyContact: string;
  abhaId: string;
  address: string;
  chronicConditions: string;
  preferredLanguage?: LanguageCode;
}

interface PatientProfileEditorProps {
  initialProfile: PatientProfileData;
  onSaveProfile: (profile: PatientProfileData) => void;
}

export const PatientProfileEditor: React.FC<PatientProfileEditorProps> = ({
  initialProfile,
  onSaveProfile
}) => {
  const { user } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const [formData, setFormData] = useState<PatientProfileData>({
    ...initialProfile,
    preferredLanguage: language
  });
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Update global app language if user changed preference
    if (formData.preferredLanguage && formData.preferredLanguage !== language) {
      setLanguage(formData.preferredLanguage);
    }

    onSaveProfile(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-teal-500/20 text-teal-400 flex items-center justify-center font-bold">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-100">Dynamic Patient Profile & Preferences</h2>
            <p className="text-xs text-slate-400">All data entered below propagates dynamically to Digital ABHA Card, Triage, and SOS</p>
          </div>
        </div>

        {isSaved && (
          <span className="px-3 py-1 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-full text-xs font-bold flex items-center gap-1 animate-bounce">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Profile & Language Saved!</span>
          </span>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Preferred Application Language */}
          <div className="sm:col-span-2 p-4 bg-slate-900/90 rounded-2xl border border-teal-500/40 space-y-2">
            <label className="text-xs font-extrabold text-teal-300 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-teal-400" />
              <span>Preferred Application Interface Language (11 Regional Languages):</span>
            </label>
            <select
              value={formData.preferredLanguage || language}
              onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value as LanguageCode })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
            >
              {SUPPORTED_LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.nativeName} ({l.name}) {l.dir === 'rtl' ? '- [RTL Text Direction]' : ''}
                </option>
              ))}
            </select>
          </div>

          {/* Full Name */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Full Patient Name</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
              required
            />
          </div>

          {/* Age & Gender */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Age (Years)</label>
              <input
                type="number"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
                required
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Gender</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>

          {/* Blood Group */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Blood Group</label>
            <select
              value={formData.bloodGroup}
              onChange={(e) => setFormData({ ...formData, bloodGroup: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
            >
              {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                <option key={bg} value={bg}>{bg}</option>
              ))}
            </select>
          </div>

          {/* ABHA Health ID */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">ABHA Health ID Token</label>
            <input
              type="text"
              value={formData.abhaId}
              onChange={(e) => setFormData({ ...formData, abhaId: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-mono font-bold focus:border-teal-500"
              required
            />
          </div>

          {/* Primary Phone */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Primary Mobile Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
              required
            />
          </div>

          {/* Emergency Contact */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Emergency SOS Contact Phone</label>
            <input
              type="tel"
              value={formData.emergencyContact}
              onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
              required
            />
          </div>

          {/* Address */}
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-slate-300 block mb-1">Residential Address & District</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
              required
            />
          </div>

          {/* Chronic Conditions */}
          <div className="sm:col-span-2">
            <label className="text-xs font-bold text-slate-300 block mb-1">Chronic Medical Conditions / Allergies</label>
            <input
              type="text"
              value={formData.chronicConditions}
              onChange={(e) => setFormData({ ...formData, chronicConditions: e.target.value })}
              placeholder="e.g. Hypertension, Diabetes, Asthma, Penicillin Allergy"
              className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-slate-100 font-bold focus:border-teal-500"
            />
          </div>
        </div>

        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-teal-500 to-emerald-500 text-slate-950 font-extrabold text-sm rounded-xl shadow-lg glow-teal flex items-center justify-center gap-2 hover:scale-[1.01] transition"
        >
          <Save className="w-4 h-4" />
          <span>Save Profile & Apply Language Option</span>
        </button>
      </form>
    </div>
  );
};
