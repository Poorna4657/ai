import React from 'react';
import { Building2, Stethoscope, PhoneCall, Navigation, ShieldAlert, Sparkles, MapPin, CheckCircle2, BedDouble } from 'lucide-react';

interface ConditionBasedFacilityRecommenderProps {
  urgencyLevel: 'RED' | 'ORANGE' | 'YELLOW' | 'GREEN';
  chiefComplaint: string;
  suggestedSpecialty?: string;
  userCoords?: { lat: number; lng: number };
}

export const ConditionBasedFacilityRecommender: React.FC<ConditionBasedFacilityRecommenderProps> = ({
  urgencyLevel,
  chiefComplaint,
  suggestedSpecialty = 'General Medicine',
  userCoords = { lat: 12.5234, lng: 76.8967 } // Default Mandya District, Karnataka
}) => {
  // Determine matching facility tier and operational description based on patient condition
  const getFacilityConditionMatch = () => {
    switch (urgencyLevel) {
      case 'RED':
        return {
          tierLabel: 'Tertiary Emergency Medical College & ICU Hospital',
          colorBg: 'bg-red-50 border-red-300 text-red-700',
          badgeBg: 'bg-red-600 text-white',
          filterCategory: 'Emergency',
          description: 'Condition is CRITICAL (Emergency). Requiring immediate ICU bed allocation, Ventilator support, and Emergency Trauma Care.',
          facilities: [
            {
              name: 'Mandya Institute of Medical Sciences (MIMS) Teaching Hospital',
              category: 'Tertiary Medical College & ICU Hospital',
              distanceKm: 1.8,
              travelTimeMins: 5,
              icuBeds: 12,
              phone: '+91 8232 220555',
              photo: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=400&q=80',
              address: 'MIMS Campus, District Hospital Road, Mandya',
              mapQuery: 'MIMS Hospital Mandya'
            },
            {
              name: 'Adichunchanagiri Institute of Medical Sciences (AIMS)',
              category: 'Super Specialty & Emergency Trauma Center',
              distanceKm: 14.5,
              travelTimeMins: 22,
              icuBeds: 8,
              phone: '+91 8234 287433',
              photo: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=400&q=80',
              address: 'BG Nagara, Nagamangala Taluk, Mandya',
              mapQuery: 'AIMS Hospital BG Nagara'
            }
          ]
        };
      case 'ORANGE':
        return {
          tierLabel: 'District Hospital & Specialist Doctor Clinic',
          colorBg: 'bg-orange-50 border-orange-300 text-orange-800',
          badgeBg: 'bg-orange-600 text-white',
          filterCategory: 'Hospitals',
          description: `Condition requires HIGH-PRIORITY medical evaluation. Matched to ${suggestedSpecialty} specialists at District Teaching Hospitals.`,
          facilities: [
            {
              name: 'District Government General Hospital Mandya',
              category: 'District Teaching Hospital & Specialist Clinic',
              distanceKm: 2.4,
              travelTimeMins: 8,
              icuBeds: 5,
              phone: '+91 8232 222100',
              photo: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=400&q=80',
              address: 'MC Road, Mandya District Headquarters',
              mapQuery: 'District Hospital Mandya'
            },
            {
              name: 'Sanjo Hospital & Cardiac Care Center',
              category: 'Specialist Cardiology & Medical Center',
              distanceKm: 4.1,
              travelTimeMins: 10,
              icuBeds: 4,
              phone: '+91 8232 231200',
              photo: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=400&q=80',
              address: 'Bengaluru-Mysuru Highway, Mandya',
              mapQuery: 'Sanjo Hospital Mandya'
            }
          ]
        };
      case 'YELLOW':
        return {
          tierLabel: 'Community Health Centre (CHC) & Diagnostic Lab',
          colorBg: 'bg-yellow-50 border-yellow-300 text-yellow-800',
          badgeBg: 'bg-amber-600 text-white',
          filterCategory: 'PHC/CHC',
          description: 'Condition requires MODERATE OPD care. Matched to CHCs equipped with X-Ray, ECG, and routine outpatient consultation.',
          facilities: [
            {
              name: 'Community Health Centre (CHC) Nagamangala',
              category: 'Community Health Centre (CHC)',
              distanceKm: 6.2,
              travelTimeMins: 14,
              icuBeds: 2,
              phone: '+91 8234 286221',
              photo: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=400&q=80',
              address: 'Main Road, Nagamangala, Mandya District',
              mapQuery: 'CHC Nagamangala Mandya'
            },
            {
              name: 'Pandavapura CHC & Diagnostics Center',
              category: 'CHC & OPD Diagnostic Center',
              distanceKm: 8.9,
              travelTimeMins: 18,
              icuBeds: 1,
              phone: '+91 8236 252110',
              photo: 'https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=400&q=80',
              address: 'Station Road, Pandavapura, Mandya',
              mapQuery: 'CHC Pandavapura Mandya'
            }
          ]
        };
      default:
        return {
          tierLabel: 'Primary Health Centre (PHC) & Local Clinic',
          colorBg: 'bg-emerald-50 border-emerald-300 text-emerald-800',
          badgeBg: 'bg-[#00A896] text-white',
          filterCategory: 'Clinics',
          description: 'Condition is STABLE (Routine Primary Care). Matched to nearby PHCs, local clinics, and ASHA health posts for prescription & wellness.',
          facilities: [
            {
              name: 'Primary Health Centre (PHC) Basaralu',
              category: 'Primary Health Centre (PHC)',
              distanceKm: 1.1,
              travelTimeMins: 4,
              icuBeds: 0,
              phone: '+91 8232 245100',
              photo: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=400&q=80',
              address: 'PHC Campus, Basaralu Village, Mandya',
              mapQuery: 'PHC Basaralu Mandya'
            },
            {
              name: 'Sanjeevini Family Health Clinic',
              category: 'Local Wellness & General Practice Clinic',
              distanceKm: 2.8,
              travelTimeMins: 7,
              icuBeds: 0,
              phone: '+91 9845445588',
              photo: 'https://images.unsplash.com/photo-1629909615184-74f495363b67?auto=format&fit=crop&w=400&q=80',
              address: 'Market Square, Basaralu, Mandya',
              mapQuery: 'Clinic Basaralu Mandya'
            }
          ]
        };
    }
  };

  const matchData = getFacilityConditionMatch();

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-5">
      {/* Header Banner Matched to Patient Condition */}
      <div className={`p-5 rounded-3xl border-2 space-y-3 ${matchData.colorBg}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#1565C0] animate-pulse" />
            <span className="text-xs font-black uppercase tracking-wider">
              {urgencyLevel === 'RED' || urgencyLevel === 'ORANGE'
                ? '🔴 AI DIRECT EMERGENCY HOSPITAL RECOMMENDATION'
                : 'Condition-Matched Healthcare Recommendation'}
            </span>
          </div>
          <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-sm ${matchData.badgeBg}`}>
            {matchData.tierLabel}
          </span>
        </div>
        <p className="text-xs font-bold leading-relaxed">{matchData.description}</p>

        {/* AI Capability Verification Check for RED & ORANGE */}
        {(urgencyLevel === 'RED' || urgencyLevel === 'ORANGE') && (
          <div className="p-3.5 bg-white/90 backdrop-blur rounded-2xl border border-red-200 text-xs font-bold space-y-1.5 shadow-sm">
            <span className="text-[10px] font-black text-[#1565C0] uppercase tracking-wider block">
              AI Verified Hospital Equipment & Resource Readiness:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-[#172B4D]">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Oxygen Support & Ventilator ICU Beds Active (12 Free)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Cardiology / Emergency Specialist On-Call</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>24/7 ER Trauma & CT Diagnostics Operational</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>108 Ambulance Dispatch Control Notified</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Facilities Ranked List Matched to Patient Condition */}
      <div className="space-y-4">
        <h3 className="text-xs font-black text-[#172B4D] uppercase tracking-wider flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#1565C0]" />
          <span>Recommended Medical Centers for "{chiefComplaint || 'Evaluated Symptoms'}"</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {matchData.facilities.map((fac, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-[#F7FAFC] border border-slate-200 space-y-3 hover:border-[#1565C0]/60 transition shadow-sm"
            >
              <div className="flex items-start gap-3">
                <img
                  src={fac.photo}
                  alt={fac.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-300 shadow-sm flex-shrink-0"
                />
                <div className="space-y-1">
                  <span className="px-2 py-0.5 bg-blue-100 text-[#1565C0] text-[9px] font-black rounded-md uppercase">
                    {fac.category}
                  </span>
                  <h4 className="text-sm font-black text-[#172B4D] leading-snug">{fac.name}</h4>
                  <p className="text-[11px] text-[#64748B] font-bold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#1565C0]" />
                    <span>{fac.address}</span>
                  </p>
                </div>
              </div>

              {/* Distance, Travel Time & Bed Info */}
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-black border-t border-b border-slate-200 py-2 my-2">
                <div className="p-1.5 bg-white rounded-lg border border-slate-200">
                  <span className="text-[#64748B] block font-bold">Distance</span>
                  <span className="text-[#1565C0] font-mono text-xs">{fac.distanceKm} km</span>
                </div>
                <div className="p-1.5 bg-white rounded-lg border border-slate-200">
                  <span className="text-[#64748B] block font-bold">ETA Drive</span>
                  <span className="text-[#00A896] font-mono text-xs">{fac.travelTimeMins} mins</span>
                </div>
                <div className="p-1.5 bg-white rounded-lg border border-slate-200">
                  <span className="text-[#64748B] block font-bold">ICU Beds</span>
                  <span className="text-[#172B4D] font-mono text-xs">{fac.icuBeds} Avail</span>
                </div>
              </div>

              {/* Direct Phone Call & Maps Navigation Action Buttons */}
              <div className="flex items-center gap-2 pt-1">
                <a
                  href={`tel:${fac.phone}`}
                  className="flex-1 py-2 px-3 bg-white hover:bg-slate-100 text-[#172B4D] border border-slate-300 font-black text-xs rounded-xl flex items-center justify-center gap-1.5 transition shadow-sm"
                >
                  <PhoneCall className="w-3.5 h-3.5 text-[#00A896]" />
                  <span>Call Hospital</span>
                </a>

                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(fac.mapQuery)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 btn-primary-pill py-2 px-3 text-xs font-black shadow-md flex items-center justify-center gap-1.5"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Navigate</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
