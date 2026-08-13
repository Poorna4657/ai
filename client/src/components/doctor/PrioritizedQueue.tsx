import React from 'react';
import { Appointment } from '../../types';
import { ShieldAlert, Clock, User, Activity, AlertTriangle } from 'lucide-react';

interface PrioritizedQueueProps {
  queue: Appointment[];
  selectedId: string | null;
  onSelectPatient: (appointment: Appointment) => void;
}

export const PrioritizedQueue: React.FC<PrioritizedQueueProps> = ({ queue, selectedId, onSelectPatient }) => {
  const getUrgencyBadge = (urgency: string) => {
    switch (urgency) {
      case 'RED':
        return 'bg-red-950/80 text-red-300 border-red-700 animate-pulse';
      case 'ORANGE':
        return 'bg-orange-950/80 text-orange-300 border-orange-700';
      case 'YELLOW':
        return 'bg-yellow-950/80 text-yellow-300 border-yellow-700';
      default:
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-700';
    }
  };

  return (
    <div className="glass-panel p-5 rounded-3xl border border-slate-800 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="w-5 h-5 text-teal-400" />
          <h2 className="text-base font-bold text-slate-100">Prioritized Triage Queue</h2>
        </div>
        <span className="px-2.5 py-0.5 bg-slate-800 text-slate-300 rounded-full text-xs font-semibold">
          {queue.length} Patients Waiting
        </span>
      </div>

      <div className="space-y-2.5 max-h-[500px] overflow-y-auto pr-1">
        {queue.length === 0 ? (
          <div className="text-center py-8 text-slate-500 text-xs">No active patients in OPD queue.</div>
        ) : (
          queue.map((item) => {
            const isSelected = selectedId === item.id;
            const patientName = item.patient?.user?.name || 'Patient';
            const urgency = item.urgencyLevel || 'GREEN';

            return (
              <div
                key={item.id}
                onClick={() => onSelectPatient(item)}
                className={`p-4 rounded-2xl border cursor-pointer transition ${
                  isSelected
                    ? 'bg-teal-950/60 border-teal-500 shadow-lg glow-teal'
                    : 'bg-slate-900/80 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-xl bg-slate-800 text-teal-300 flex items-center justify-center font-bold text-xs">
                      #{item.tokenNumber}
                    </div>
                    <div>
                      <div className="font-bold text-sm text-slate-100">{patientName}</div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        <span>Slot: {item.timeSlot}</span>
                      </div>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold uppercase ${getUrgencyBadge(urgency)}`}>
                    {urgency} Priority
                  </span>
                </div>

                {item.patient?.triageAssessments?.[0] && (
                  <p className="text-xs text-slate-300 mt-2 bg-slate-950 p-2 rounded-xl border border-slate-800 line-clamp-2">
                    Symptoms: "{item.patient.triageAssessments[0].symptoms}"
                  </p>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
