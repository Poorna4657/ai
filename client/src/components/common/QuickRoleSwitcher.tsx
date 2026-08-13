import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { UserCheck, Stethoscope, Building2, ShieldAlert, Sparkles } from 'lucide-react';

export const QuickRoleSwitcher: React.FC = () => {
  const { user, switchDemoRole, isLoading } = useAuth();
  const navigate = useNavigate();

  const roles: { role: Role; label: string; icon: any; color: string }[] = [
    { role: 'PATIENT', label: 'Patient', icon: UserCheck, color: 'hover:border-emerald-500 hover:text-emerald-600' },
    { role: 'DOCTOR', label: 'Doctor', icon: Stethoscope, color: 'hover:border-[#1565C0] hover:text-[#1565C0]' },
    { role: 'HOSPITAL_STAFF', label: 'Staff', icon: Building2, color: 'hover:border-amber-500 hover:text-amber-600' },
    { role: 'ADMIN', label: 'Admin', icon: ShieldAlert, color: 'hover:border-purple-500 hover:text-purple-600' }
  ];

  const handleSwitch = (role: Role) => {
    switchDemoRole(role);
    navigate('/dashboard');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 bg-white p-2.5 rounded-2xl shadow-2xl border border-slate-200 flex items-center gap-2 max-w-full overflow-x-auto">
      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 text-[#1565C0] rounded-xl text-xs font-black whitespace-nowrap border border-blue-100">
        <Sparkles className="w-3.5 h-3.5 text-[#1565C0] animate-pulse" />
        <span>Demo Portal Switcher:</span>
      </div>

      <div className="flex items-center gap-1">
        {roles.map((r) => {
          const Icon = r.icon;
          const isActive = user?.role === r.role;
          return (
            <button
              key={r.role}
              onClick={() => handleSwitch(r.role)}
              disabled={isLoading}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-[#1565C0] to-[#00A896] text-white shadow-md'
                  : `bg-[#F7FAFC] text-[#172B4D] border border-slate-200 ${r.color}`
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{r.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
