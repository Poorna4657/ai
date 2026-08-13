import React, { useState } from 'react';
import { apiRequest } from '../../services/api';
import { Shield, Users, Building2, Activity, BarChart3, AlertTriangle, CheckCircle2 } from 'lucide-react';

export const AdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any>({
    summary: {
      totalUsers: 148,
      totalPatients: 92,
      totalDoctors: 24,
      totalHospitals: 12,
      totalTriageAssessments: 340,
      totalReferrals: 45,
      activeSosAlerts: 1
    },
    urgencyDistribution: { RED: 42, ORANGE: 88, YELLOW: 110, GREEN: 100 },
    bedCapacity: {
      totalGeneralBeds: 500,
      availableGeneralBeds: 180,
      occupancyGeneral: 64,
      totalIcuBeds: 120,
      availableIcuBeds: 28,
      occupancyIcu: 77,
      totalOxygenBeds: 250,
      availableOxygenBeds: 82,
      occupancyOxygen: 67
    }
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 bg-[#F7FAFC] min-h-screen">
      {/* Admin Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md flex items-center justify-between glow-primary">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-[#1565C0] uppercase tracking-widest">
            <Shield className="w-4 h-4 text-[#1565C0]" />
            <span>Platform Administration & Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-[#172B4D] mt-1">
            Chief Medical Officer Admin Command Desk
          </h1>
          <p className="text-xs text-[#64748B] font-bold">
            System Telemetry | Rural District Healthcare Network
          </p>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Total Patients', value: stats.summary.totalPatients, icon: Users, color: 'text-[#1565C0]' },
          { label: 'Registered Doctors', value: stats.summary.totalDoctors, icon: Activity, color: 'text-[#00A896]' },
          { label: 'Health Centers', value: stats.summary.totalHospitals, icon: Building2, color: 'text-[#1565C0]' },
          { label: 'Total AI Triages', value: stats.summary.totalTriageAssessments, icon: BarChart3, color: 'text-[#00A896]' }
        ].map((k, i) => {
          const Icon = k.icon;
          return (
            <div key={i} className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-2">
              <div className="flex items-center justify-between text-[#64748B] font-bold">
                <span className="text-xs">{k.label}</span>
                <Icon className={`w-4 h-4 ${k.color}`} />
              </div>
              <div className={`text-3xl font-black font-mono ${k.color}`}>{k.value}</div>
            </div>
          );
        })}
      </div>

      {/* Urgency Distribution & Bed Occupancy Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Urgency Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
          <h2 className="text-base font-black text-[#172B4D]">AI Triage Urgency Distribution</h2>
          <div className="space-y-3">
            {[
              { label: 'RED (High Risk / Immediate SOS)', count: stats.urgencyDistribution.RED, color: 'bg-red-600', pct: '20%' },
              { label: 'ORANGE (Urgent / 30 Min Priority)', count: stats.urgencyDistribution.ORANGE, color: 'bg-orange-500', pct: '30%' },
              { label: 'YELLOW (Moderate OPD Queue)', count: stats.urgencyDistribution.YELLOW, color: 'bg-amber-500', pct: '35%' },
              { label: 'GREEN (Low Risk / Routine)', count: stats.urgencyDistribution.GREEN, color: 'bg-[#00A896]', pct: '15%' }
            ].map((u, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs font-black text-[#172B4D]">
                  <span>{u.label}</span>
                  <span>{u.count} cases ({u.pct})</span>
                </div>
                <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                  <div className={`h-full ${u.color}`} style={{ width: u.pct }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* District Bed Occupancy */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
          <h2 className="text-base font-black text-[#172B4D]">District Bed Occupancy Telemetry</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-black text-[#172B4D] mb-1">
                <span>ICU Bed Occupancy</span>
                <span className="text-red-600 font-mono">{stats.bedCapacity.occupancyIcu}% Occupied ({stats.bedCapacity.availableIcuBeds} Free)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div className="h-full bg-red-600" style={{ width: `${stats.bedCapacity.occupancyIcu}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-black text-[#172B4D] mb-1">
                <span>Oxygen Supported Bed Occupancy</span>
                <span className="text-[#00A896] font-mono">{stats.bedCapacity.occupancyOxygen}% Occupied ({stats.bedCapacity.availableOxygenBeds} Free)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div className="h-full bg-[#00A896]" style={{ width: `${stats.bedCapacity.occupancyOxygen}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-black text-[#172B4D] mb-1">
                <span>General Ward Capacity</span>
                <span className="text-[#1565C0] font-mono">{stats.bedCapacity.occupancyGeneral}% Occupied ({stats.bedCapacity.availableGeneralBeds} Free)</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                <div className="h-full bg-[#1565C0]" style={{ width: `${stats.bedCapacity.occupancyGeneral}%` }} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
