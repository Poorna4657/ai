import React, { useState, useEffect } from 'react';
import { findNearbyAmbulances, AmbulanceUnit, AmbulanceDispatchStatus } from '../../services/ambulanceService';
import { PhoneCall, Navigation, ShieldAlert, CheckCircle2, Siren, Clock, Activity } from 'lucide-react';

interface AmbulanceLocatorWidgetProps {
  patientCoords?: { lat: number; lng: number };
  patientName?: string;
  patientPhone?: string;
}

export const AmbulanceLocatorWidget: React.FC<AmbulanceLocatorWidgetProps> = ({
  patientCoords = { lat: 12.6288, lng: 76.8402 },
  patientName = 'Kumaraswamy B.',
  patientPhone = '+91 9845445566'
}) => {
  const [ambulances, setAmbulances] = useState<AmbulanceUnit[]>([]);
  const [activeDispatch, setActiveDispatch] = useState<AmbulanceDispatchStatus | null>(null);
  const [isDispatching, setIsDispatching] = useState<boolean>(false);

  useEffect(() => {
    const nearby = findNearbyAmbulances(patientCoords.lat, patientCoords.lng);
    setAmbulances(nearby);
  }, [patientCoords.lat, patientCoords.lng]);

  const handleDispatchAmbulance = (amb: AmbulanceUnit) => {
    setIsDispatching(true);
    setTimeout(() => {
      setActiveDispatch({
        dispatchId: `DISPATCH-108-${Date.now().toString().slice(-5)}`,
        ambulance: amb,
        patientName,
        patientPhone,
        destinationHospital: amb.stationName,
        status: 'DISPATCHED',
        dispatchedAt: new Date().toLocaleTimeString(),
        etaMinutes: amb.etaMins || 8
      });
      setIsDispatching(false);

      if ('speechSynthesis' in window) {
        const u = new SpeechSynthesisUtterance(`Ambulance unit ${amb.code} dispatched! ETA is ${amb.etaMins || 8} minutes.`);
        window.speechSynthesis.speak(u);
      }
    }, 1000);
  };

  return (
    <div className="glass-panel p-6 rounded-3xl border border-red-500/40 glow-red space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
            <Siren className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-red-400">108 Arogya Kavacha & Nearby Emergency Ambulances</h2>
            <p className="text-xs text-slate-400">Real-time GPS ambulance fleet stationed across Karnataka</p>
          </div>
        </div>
        <span className="px-2.5 py-0.5 bg-red-500/20 text-red-300 rounded-full text-[10px] font-extrabold uppercase">
          108 Network Active
        </span>
      </div>

      {/* Active Ambulance Dispatch Tracker Banner */}
      {activeDispatch && (
        <div className="p-4 bg-gradient-to-r from-red-950 to-slate-900 border-2 border-red-600 rounded-2xl space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-red-200 font-extrabold text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 animate-ping" />
              <span>AMBULANCE DISPATCHED: {activeDispatch.ambulance.code}</span>
            </div>
            <span className="text-xs font-mono font-bold text-amber-300">ETA ~{activeDispatch.etaMinutes} Mins</span>
          </div>

          <div className="text-xs text-slate-300 space-y-1 border-t border-red-900/60 pt-2">
            <p><strong>Driver/Paramedic:</strong> {activeDispatch.ambulance.driverName} ({activeDispatch.ambulance.driverPhone})</p>
            <p><strong>Type:</strong> {activeDispatch.ambulance.type}</p>
            <p><strong>Base Station:</strong> {activeDispatch.ambulance.stationName}</p>
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-red-900/60">
            <a
              href={`tel:${activeDispatch.ambulance.driverPhone}`}
              className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Call Ambulance Driver</span>
            </a>

            <button
              onClick={() => setActiveDispatch(null)}
              className="text-xs text-slate-400 underline hover:text-slate-200"
            >
              Dismiss Tracker
            </button>
          </div>
        </div>
      )}

      {/* List of Nearby Emergency Ambulance Fleet */}
      <div className="space-y-3">
        <span className="text-xs font-bold text-slate-300 block">
          Nearest Available Emergency Ambulances around your location:
        </span>

        <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
          {ambulances.map((amb, index) => (
            <div
              key={amb.id}
              className="p-3.5 bg-slate-900/90 rounded-2xl border border-slate-800 hover:border-red-500/40 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 bg-red-950 text-red-300 text-[10px] font-extrabold rounded uppercase">
                    {index === 0 ? 'NEAREST 108 UNIT' : 'EMERGENCY FLEET'}
                  </span>
                  <h3 className="font-extrabold text-xs text-slate-100">{amb.code}</h3>
                </div>
                <p className="text-xs text-slate-300 mt-1">
                  <strong>{amb.type}</strong> | Station: {amb.stationName}
                </p>
                <p className="text-[11px] text-slate-400">
                  Driver: {amb.driverName} ({amb.driverPhone})
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <div className="text-right mr-1">
                  <div className="text-sm font-extrabold text-red-400 font-mono">{amb.distanceKm} km</div>
                  <div className="text-[10px] text-slate-400">~{amb.etaMins} mins ETA</div>
                </div>

                <a
                  href={`tel:${amb.driverPhone}`}
                  className="p-2 bg-emerald-950 text-emerald-300 border border-emerald-700 hover:bg-emerald-900 rounded-xl"
                  title="Call Driver"
                >
                  <PhoneCall className="w-4 h-4" />
                </a>

                <button
                  onClick={() => handleDispatchAmbulance(amb)}
                  disabled={isDispatching}
                  className="px-3.5 py-2 bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-extrabold text-xs rounded-xl shadow-md glow-red"
                >
                  {isDispatching ? 'Dispatching...' : 'Dispatch 108'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
