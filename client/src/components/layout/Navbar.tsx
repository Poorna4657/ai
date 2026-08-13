import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { LanguageSelector } from '../common/LanguageSelector';
import { HeartPulse, LogOut, Sparkles, User, Home, LayoutDashboard, LogIn } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="sticky top-0 z-50 px-4 sm:px-8 py-3 bg-white/95 border-b border-slate-200 shadow-sm backdrop-blur-xl">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Title - Direct Link to Home */}
        <Link to="/" className="flex items-center gap-3 hover:opacity-95 transition">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center font-black text-xl shadow-md glow-primary">
            <HeartPulse className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-black text-[#00A896] uppercase tracking-widest">
              <Sparkles className="w-3 h-3 text-[#00A896] animate-pulse" />
              <span>MediSetu AI Healthcare</span>
            </div>
            <span className="text-xl font-black tracking-tight text-[#172B4D]">
              Medi<span className="text-[#1565C0]">Setu</span>
            </span>
          </div>
        </Link>

        {/* Center: Navigation Links (Home, Dashboard) & Active Role Pill */}
        <div className="hidden sm:flex items-center gap-3">
          <Link
            to="/"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black transition ${
              location.pathname === '/' ? 'bg-[#1565C0] text-white shadow-sm' : 'text-[#172B4D] hover:bg-slate-100'
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>

          <Link
            to="/dashboard"
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black transition ${
              location.pathname === '/dashboard' ? 'bg-[#1565C0] text-white shadow-sm' : 'text-[#172B4D] hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            <span>Portal Dashboard</span>
          </Link>

          {user && (
            <div className="hidden md:flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F7FAFC] border border-slate-200 shadow-inner">
              <span className="w-2.5 h-2.5 rounded-full bg-[#00A896] animate-ping" />
              <span className="text-[11px] font-black text-[#172B4D] uppercase tracking-wider">
                {user.role === 'PATIENT' && 'Patient Portal'}
                {user.role === 'DOCTOR' && 'Doctor Copilot'}
                {user.role === 'HOSPITAL_STAFF' && 'Hospital Telemetry'}
                {user.role === 'ADMIN' && 'Admin Portal'}
              </span>
            </div>
          )}
        </div>

        {/* Right Actions: Language Selector & Sign In / User Profile */}
        <div className="flex items-center gap-3">
          <LanguageSelector />

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to="/dashboard"
                className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#1565C0] to-[#00A896] text-white font-black text-xs shadow-md flex items-center gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span className="truncate max-w-[110px]">{user.name}</span>
              </Link>
              <button
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                className="p-2 rounded-full bg-[#F7FAFC] hover:bg-red-50 text-[#64748B] hover:text-red-600 border border-slate-200 transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="btn-primary-pill text-xs py-2 px-4 font-black shadow-md flex items-center gap-1.5"
            >
              <LogIn className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};
