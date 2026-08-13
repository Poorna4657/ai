import React, { useState, useEffect } from 'react';
import { Appointment, Referral } from '../../types';
import { apiRequest } from '../../services/api';
import { KarnatakaHospitalMap } from '../common/KarnatakaHospitalMap';
import { Building2, Navigation, Activity, CheckCircle2, ShieldAlert, Sparkles, X, ArrowRight } from 'lucide-react';

interface ReferralModalProps {
  patientAppointment: Appointment;
  onClose: () => void;
  onReferralCreated: (referral: Referral) => void;
}

export const ReferralModal: React.FC<ReferralModalProps> = ({ patientAppointment, onClose, onReferralCreated }) => {
  const [recommendations, setRecommendations] = useState<any[]>([]);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string | null>('mims-mandya');
  const [isLoading, setIsLoading] = useState(true);
  const [reason, setReason] = useState('Urgent escalation for advanced cardiology and ICU management at MIMS Mandya');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        const res = await apiRequest<{ recommendations: any[] }>('/referral/recommend', {
          method: 'POST',
          body: JSON.stringify({
            patientId: patientAppointment.patientId,
            patientLat: 12.6288, // Basaralu PHC Lat
            patientLng: 76.8402, // Basaralu PHC Lng
            urgencyLevel: patientAppointment.urgencyLevel || 'RED',
            requiredSpecialty: 'Cardiology',
            requiredEquipment: 'CT Scanner'
          })
        });
        setRecommendations(res.recommendations);
        if (res.recommendations.length > 0) {
          setSelectedHospitalId(res.recommendations[0].hospitalId);
        }
      } catch (err) {
        console.error('Failed to get referral recommendations', err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchRecommendations();
  }, [patientAppointment]);

  const handleDispatchReferral = async () => {
    if (!selectedHospitalId) return;

    setIsSubmitting(true);
    const selectedHosp = recommendations.find((r) => r.hospitalId === selectedHospitalId);

    try {
      const res = await apiRequest<{ referral: Referral }>('/referral/create', {
        method: 'POST',
        body: JSON.stringify({
          patientId: patientAppointment.patientId,
          sourceHospitalId: patientAppointment.hospitalId,
          targetHospitalId: selectedHospitalId,
          urgencyLevel: patientAppointment.urgencyLevel || 'RED',
          reason,
          matchedSpecialist: selectedHosp?.matchedSpecialistName || 'Dr. Manjunath Swamy (MIMS Cardiology)',
          matchedEquipment: selectedHosp?.matchedEquipmentStatus || 'CT 128-Slice & ICU Bed #12'
        })
      });

      onReferralCreated(res.referral);
      onClose();
    } catch (err: any) {
      alert(`Referral dispatch failed: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-white max-w-4xl w-full p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xl space-y-6 max-h-[92vh] overflow-y-auto glow-primary">
        <div className="flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#1565C0]" />
            <h2 className="text-lg font-black text-[#172B4D]">Mandya District AI Referral Matcher & GIS Map</h2>
          </div>
          <button onClick={onClose} className="p-2 text-[#64748B] hover:text-[#172B4D] hover:bg-slate-100 rounded-xl transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 bg-[#F7FAFC] rounded-2xl border border-slate-200 text-xs text-[#172B4D] flex items-center justify-between font-bold">
          <span>
            Patient: <strong className="text-[#1565C0]">{patientAppointment.patient?.user?.name || 'Kumaraswamy B.'}</strong> | Urgency:{' '}
            <span className="text-red-600 font-black">{patientAppointment.urgencyLevel || 'RED'}</span>
          </span>
          <span className="text-[#00A896] font-black">Source: Basaralu PHC, Mandya Taluk</span>
        </div>

        {/* Real Interactive Leaflet Map Embed */}
        <KarnatakaHospitalMap
          selectedHospitalId={selectedHospitalId || undefined}
          onSelectHospital={(id) => setSelectedHospitalId(id)}
        />

        {/* AI Recommendations List */}
        <div className="space-y-3">
          <h3 className="text-xs font-black text-[#172B4D] uppercase tracking-wider">
            AI Ranked Destination Hospitals (by Capacity & Travel Time)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {recommendations.map((rec) => {
              const isSelected = selectedHospitalId === rec.hospitalId;
              return (
                <div
                  key={rec.hospitalId}
                  onClick={() => setSelectedHospitalId(rec.hospitalId)}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all space-y-2 ${
                    isSelected
                      ? 'bg-blue-50 border-[#1565C0] shadow-md'
                      : 'bg-[#F7FAFC] border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-black text-sm text-[#172B4D]">{rec.hospitalName}</span>
                    <span className="text-xs font-mono font-black text-[#1565C0]">
                      {rec.distanceKm} km ({rec.estimatedTravelTimeMins} mins)
                    </span>
                  </div>

                  <div className="text-xs text-[#64748B] space-y-1 font-medium">
                    <p>Doctor: <strong className="text-[#172B4D]">{rec.matchedSpecialistName}</strong></p>
                    <p>Equipment: <strong className="text-[#00A896]">{rec.matchedEquipmentStatus}</strong></p>
                    <p>Beds: <strong className="text-[#172B4D] font-mono">{rec.availableIcuBeds} ICU / {rec.availableGeneralBeds} General</strong></p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-xs font-black text-[#172B4D] block">Referral Medical Justification</label>
          <textarea
            rows={2}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="px-4 py-2.5 bg-[#F7FAFC] hover:bg-slate-100 border border-slate-300 text-[#172B4D] font-black text-xs rounded-xl"
          >
            Cancel
          </button>
          <button
            onClick={handleDispatchReferral}
            disabled={isSubmitting || !selectedHospitalId}
            className="btn-primary-pill py-2.5 px-5 text-xs font-black"
          >
            {isSubmitting ? 'Dispatching Transfer...' : 'Confirm & Dispatch AI Emergency Referral'}
          </button>
        </div>
      </div>
    </div>
  );
};
