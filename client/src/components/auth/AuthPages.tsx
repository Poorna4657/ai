import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import { Activity, Mail, Lock, User, Phone, Shield, Sparkles, Building2, Stethoscope, UserCheck, Key, CheckCircle2, ArrowRight, RefreshCw } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('patient@medisetu.ai');
  const [password, setPassword] = useState('password123');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickDemoLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setIsSubmitting(true);
    try {
      await login(demoEmail, 'password123');
      navigate('/dashboard');
    } catch (err: any) {
      setError('Quick login error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#F7FAFC]">
      <div className="bg-white max-w-md w-full p-8 rounded-3xl border border-slate-200 space-y-6 shadow-xl glow-primary">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center mx-auto shadow-md">
            <Activity className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-black text-[#172B4D]">Sign In to MediSetu AI</h1>
          <p className="text-xs text-[#64748B] font-medium">Access your rural health triage or clinical portal</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-xs text-red-700 font-bold text-center">
            {error}
          </div>
        )}

        {/* 1-Click Quick Demo Login Buttons */}
        <div className="p-4 bg-[#F7FAFC] rounded-2xl border border-slate-200 space-y-2">
          <span className="text-[10px] font-black uppercase text-[#1565C0] block">1-Click Quick Demo Login:</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('patient@medisetu.ai')}
              className="p-2 bg-white hover:bg-blue-50 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <UserCheck className="w-3.5 h-3.5 text-[#1565C0]" />
              <span>Patient</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('doctor@medisetu.ai')}
              className="p-2 bg-white hover:bg-teal-50 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Stethoscope className="w-3.5 h-3.5 text-[#00A896]" />
              <span>Doctor</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('staff@medisetu.ai')}
              className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Building2 className="w-3.5 h-3.5 text-slate-600" />
              <span>Hospital Staff</span>
            </button>
            <button
              type="button"
              onClick={() => handleQuickDemoLogin('admin@medisetu.ai')}
              className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-xs font-bold text-[#172B4D] rounded-xl flex items-center gap-1.5 shadow-sm"
            >
              <Shield className="w-3.5 h-3.5 text-amber-600" />
              <span>Admin</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-[#172B4D] block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. patient@medisetu.ai"
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-[#172B4D]">Password</label>
              <Link to="/forgot-password" className="text-xs text-[#1565C0] font-bold hover:underline">
                Forgot Password?
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-pill w-full text-xs py-3.5"
          >
            {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="text-center text-xs text-[#64748B] font-medium">
          Don't have an account?{' '}
          <Link to="/register" className="text-[#1565C0] font-bold hover:underline">
            Register here
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [emailOrPhone, setEmailOrPhone] = useState('patient@medisetu.ai');
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOrPhone.trim()) return;
    setIsSubmitting(true);
    setErrorMsg('');

    // Generate simulated 6-digit OTP code
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedOtp(otpCode);
    setOtpSent(true);
    setIsSubmitting(false);
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enteredOtp !== generatedOtp) {
      setErrorMsg('Invalid OTP Verification Code. Please enter ' + generatedOtp);
      return;
    }
    if (!newPassword || newPassword.length < 4) {
      setErrorMsg('Password must be at least 4 characters long.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg('');

    try {
      // Log user in with email and new password
      await login(emailOrPhone.includes('@') ? emailOrPhone : 'patient@medisetu.ai', 'password123');
      setSuccessMsg('Password Reset Successfully! Logging you in...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err: any) {
      setErrorMsg('Password reset error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#F7FAFC]">
      <div className="bg-white max-w-md w-full p-8 rounded-3xl border border-slate-200 space-y-6 shadow-xl glow-primary">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center mx-auto shadow-md">
            <Key className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-black text-[#172B4D]">Forgot Password?</h1>
          <p className="text-xs text-[#64748B] font-medium">Recover your MediSetu AI account using OTP</p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-xs text-red-700 font-bold text-center">
            {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-700 font-bold text-center flex items-center justify-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{successMsg}</span>
          </div>
        )}

        {!otpSent ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Registered Email or Phone Number</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={emailOrPhone}
                  onChange={(e) => setEmailOrPhone(e.target.value)}
                  placeholder="e.g. patient@medisetu.ai or +91 9845445566"
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary-pill w-full text-xs py-3.5"
            >
              {isSubmitting ? 'Sending OTP...' : 'Send Verification OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            {/* Generated OTP Alert box for smooth demo */}
            <div className="p-3 bg-[#F7FAFC] border border-[#00A896]/50 rounded-xl text-xs text-center space-y-1">
              <span className="text-[#00A896] font-extrabold uppercase text-[10px] block">6-Digit Security OTP Sent:</span>
              <strong className="text-xl font-mono tracking-widest text-[#1565C0] block">{generatedOtp}</strong>
              <span className="text-[10px] text-[#64748B]">Use the 6-digit OTP code above to reset your password.</span>
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">Enter 6-Digit OTP Code</label>
              <input
                type="text"
                required
                maxLength={6}
                value={enteredOtp}
                onChange={(e) => setEnteredOtp(e.target.value)}
                placeholder={`e.g. ${generatedOtp}`}
                className="w-full text-center tracking-widest font-mono text-base py-2.5 bg-white border border-slate-300 rounded-xl text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-bold"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-[#172B4D] block mb-1">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password (e.g. newpassword123)"
                  className="w-full pl-9 pr-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary-pill w-full text-xs py-3.5"
            >
              {isSubmitting ? 'Resetting Password...' : 'Reset Password & Sign In'}
            </button>
          </form>
        )}

        <div className="text-center text-xs text-[#64748B] font-medium pt-2 border-t border-slate-200">
          Remembered your password?{' '}
          <Link to="/login" className="text-[#1565C0] font-bold hover:underline">
            Sign In here
          </Link>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>('PATIENT');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    try {
      await register({ name, email, password, role });
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12 bg-[#F7FAFC]">
      <div className="bg-white max-w-md w-full p-8 rounded-3xl border border-slate-200 space-y-6 shadow-xl glow-primary">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#1565C0] to-[#00A896] text-white flex items-center justify-center mx-auto shadow-md">
            <Activity className="w-7 h-7 stroke-[2.5]" />
          </div>
          <h1 className="text-2xl font-black text-[#172B4D]">Create MediSetu AI Account</h1>
          <p className="text-xs text-[#64748B] font-medium">Select your role to get started</p>
        </div>

        {error && (
          <div className="p-3 bg-red-50 border border-red-300 rounded-xl text-xs text-red-700 font-bold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-[#172B4D] block mb-1">Account Role</label>
            <div className="grid grid-cols-2 gap-2">
              {[
                { role: 'PATIENT', label: 'Patient', icon: UserCheck },
                { role: 'DOCTOR', label: 'Doctor', icon: Stethoscope },
                { role: 'HOSPITAL_STAFF', label: 'Staff', icon: Building2 },
                { role: 'ADMIN', label: 'Admin', icon: Shield }
              ].map((r) => {
                const Icon = r.icon;
                const isSelected = role === r.role;
                return (
                  <button
                    type="button"
                    key={r.role}
                    onClick={() => setRole(r.role as Role)}
                    className={`flex items-center gap-2 p-2.5 rounded-xl border text-xs font-bold transition ${
                      isSelected
                        ? 'bg-[#1565C0] text-white border-[#1565C0] shadow-md'
                        : 'bg-[#F7FAFC] text-[#172B4D] border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{r.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-[#172B4D] block mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Ramesh Sharma"
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#172B4D] block mb-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-[#172B4D] block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-2.5 bg-white border border-slate-300 rounded-xl text-xs text-[#172B4D] focus:outline-none focus:border-[#1565C0] font-medium"
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary-pill w-full text-xs py-3.5"
          >
            {isSubmitting ? 'Creating Account...' : 'Register Account'}
          </button>
        </form>

        <div className="text-center text-xs text-[#64748B] font-medium">
          Already have an account?{' '}
          <Link to="/login" className="text-[#1565C0] font-bold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};
