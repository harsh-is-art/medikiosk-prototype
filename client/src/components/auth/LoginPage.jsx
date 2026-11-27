import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { 
  ShieldCheck, User, Stethoscope, Lock, ArrowRight, 
  CheckCircle2, AlertCircle, HeartPulse, Sparkles, KeyRound 
} from 'lucide-react';

export default function LoginPage({ onPatientSuccess, onDoctorSuccess, redirectReason }) {
  const { lang, t } = useLanguage();
  const { loginStaff, loginPatient, authError, setAuthError } = useAuth();

  const [activeTab, setActiveTab] = useState('patient'); // 'patient' | 'staff'
  const [customAbha, setCustomAbha] = useState('');
  const [staffUsername, setStaffUsername] = useState('doctor1');
  const [staffPassword, setStaffPassword] = useState('password123');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Demo ABHA pre-set
  const DEMO_ABHA = "14-5521-9874-3210";

  const handlePatientLogin = async (abhaToUse = DEMO_ABHA, name = 'Ramesh Kumar') => {
    setIsSubmitting(true);
    setAuthError(null);
    try {
      await loginPatient({ abhaId: abhaToUse, name });
      if (onPatientSuccess) onPatientSuccess();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStaffLogin = async (e) => {
    if (e) e.preventDefault();
    setIsSubmitting(true);
    setAuthError(null);

    try {
      const user = await loginStaff({
        username: staffUsername,
        password: staffPassword
      });

      if (user.role === 'doctor') {
        if (onDoctorSuccess) onDoctorSuccess();
      } else {
        alert(`Logged in as ${user.name} (${user.role.toUpperCase()}). Nurse triage access granted.`);
        if (onDoctorSuccess) onDoctorSuccess();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleQuickStaffFill = (u, p) => {
    setStaffUsername(u);
    setStaffPassword(p);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8 sm:py-12 animate-fadeIn">
      {/* Top Warning Banner if redirected from protected route */}
      {redirectReason && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-950/80 border border-amber-600/80 text-amber-200 flex items-center gap-3 shadow-lg">
          <AlertCircle className="w-5 h-5 text-amber-400 shrink-0" />
          <p className="text-xs sm:text-sm font-semibold">
            {redirectReason}
          </p>
        </div>
      )}

      {/* Main Login Card */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-700 shadow-2xl overflow-hidden backdrop-blur-xl">
        {/* Header */}
        <div className="p-6 sm:p-8 bg-gradient-to-b from-slate-900 to-slate-950 border-b border-slate-800 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-medical-500 to-teal-500 text-white mb-3 shadow-lg shadow-medical-500/20">
            <HeartPulse className="w-8 h-8 animate-pulse" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Medi<span className="text-medical-400">Kiosk</span> Portal Login
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Indian OPD &amp; AYUSH AI Triage Management System • Role-Based Authentication
          </p>

          {/* Dual Path Selector Tabs */}
          <div className="mt-6 inline-flex p-1 rounded-2xl bg-slate-950 border border-slate-800">
            <button
              type="button"
              onClick={() => {
                setActiveTab('patient');
                setAuthError(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeTab === 'patient'
                  ? 'bg-medical-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-4 h-4" />
              <span>1. Patient Intake Kiosk</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('staff');
                setAuthError(null);
              }}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition ${
                activeTab === 'staff'
                  ? 'bg-teal-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Stethoscope className="w-4 h-4" />
              <span>2. Hospital Staff Portal</span>
            </button>
          </div>
        </div>

        {/* Tab 1: Patient Login (No password needed) */}
        {activeTab === 'patient' && (
          <div className="p-6 sm:p-8 space-y-6">
            <div className="text-center max-w-md mx-auto">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-medical-950 text-medical-300 border border-medical-800 mb-2">
                Patient Self-Registration (मरीज पंजीकरण)
              </span>
              <h3 className="text-lg font-bold text-white">
                Enter your ABHA Health ID or check in as a walk-in patient
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                No password required for patients. Instant demographic sync via Ayushman Bharat Digital Mission.
              </p>
            </div>

            {/* Simulated Ayushman Card Login */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/40 via-slate-900 to-medical-950/40 border border-emerald-500/40 text-left space-y-3 shadow-inner">
              <div className="flex items-center justify-between pb-2 border-b border-emerald-900/60">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="text-xs font-black text-white uppercase tracking-wider">
                    Demo ABHA Card (Verified Profile)
                  </span>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500 text-slate-950">
                  READY
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <span className="text-slate-400 block text-[11px]">Patient Name:</span>
                  <span className="font-bold text-white">Ramesh Kumar</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">ABHA Number:</span>
                  <span className="font-mono font-bold text-emerald-300">14-5521-9874-3210</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Age / Gender:</span>
                  <span className="text-slate-200">58 Yrs / Male</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Address:</span>
                  <span className="text-slate-200">Sarita Vihar, New Delhi</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => handlePatientLogin(DEMO_ABHA, 'Ramesh Kumar')}
                disabled={isSubmitting}
                className="w-full mt-2 py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-black text-sm tracking-wide transition shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
              >
                <span>Login with Demo ABHA ID</span>
                <ArrowRight className="w-4 h-4 stroke-[3]" />
              </button>
            </div>

            {/* Custom ABHA or Guest Walk-in */}
            <div className="pt-2 border-t border-slate-800 space-y-3">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 text-left">
                Or enter custom ABHA Number / Walk-in:
              </label>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={customAbha}
                  onChange={(e) => setCustomAbha(e.target.value)}
                  placeholder="e.g. 14-9988-7766-5544"
                  className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 min-h-[44px] text-xs sm:text-sm text-white placeholder-slate-500 focus:border-medical-400 focus:ring-1 focus:ring-medical-400"
                />
                <button
                  type="button"
                  onClick={() => handlePatientLogin(customAbha || `GUEST-${Math.floor(100000 + Math.random() * 900000)}`, customAbha ? 'Registered Patient' : 'Walk-in Patient')}
                  disabled={isSubmitting}
                  className="px-5 py-3 min-h-[44px] rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold text-xs transition border border-slate-700 flex items-center justify-center shrink-0"
                >
                  Continue
                </button>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => handlePatientLogin(`GUEST-${Math.floor(100000 + Math.random() * 900000)}`, 'Walk-in Patient')}
                  className="inline-flex items-center justify-center min-h-[44px] px-3 text-xs text-slate-400 hover:text-white underline underline-offset-4"
                >
                  Continue without ABHA (Guest Walk-in)
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Hospital Staff Login (Doctor / Nurse) */}
        {activeTab === 'staff' && (
          <form onSubmit={handleStaffLogin} className="p-6 sm:p-8 space-y-5 text-left">
            <div className="text-center max-w-md mx-auto mb-4">
              <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-teal-950 text-teal-300 border border-teal-800 mb-2">
                Clinical Personnel Access (स्टाफ लॉगिन)
              </span>
              <h3 className="text-lg font-bold text-white">
                Enter your Hospital Staff Credentials
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Access to Doctor Triage Queue &amp; Patient Records requires authorized credentials.
              </p>
            </div>

            {/* Error Message */}
            {authError && (
              <div className="p-3.5 rounded-xl bg-red-950/80 border border-red-700 text-red-200 text-xs font-medium flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            {/* Username Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Staff Username
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={staffUsername}
                  onChange={(e) => setStaffUsername(e.target.value)}
                  placeholder="e.g. doctor1 or nurse1"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                />
              </div>
            </div>

            {/* Password Input */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={staffPassword}
                  onChange={(e) => setStaffPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
                />
              </div>
            </div>

            {/* 1-Click Demo Accounts for Judges */}
            <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-teal-400 block flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" />
                <span>Demo Staff Credentials (Click to fill):</span>
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickStaffFill('doctor1', 'password123')}
                  className={`p-2.5 rounded-xl border text-left text-xs transition ${
                    staffUsername === 'doctor1'
                      ? 'bg-teal-950 border-teal-500 text-teal-200 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="block font-bold text-white">doctor1</span>
                  <span className="text-[10px] text-slate-400 block">Dr. A.K. Sen (Cardiology)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickStaffFill('doctor2', 'password123')}
                  className={`p-2.5 rounded-xl border text-left text-xs transition ${
                    staffUsername === 'doctor2'
                      ? 'bg-teal-950 border-teal-500 text-teal-200 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="block font-bold text-white">doctor2</span>
                  <span className="text-[10px] text-slate-400 block">Dr. Priya Sharma (AYUSH)</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleQuickStaffFill('nurse1', 'password123')}
                  className={`p-2.5 rounded-xl border text-left text-xs transition ${
                    staffUsername === 'nurse1'
                      ? 'bg-teal-950 border-teal-500 text-teal-200 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <span className="block font-bold text-white">nurse1</span>
                  <span className="text-[10px] text-slate-400 block">Sister Mary (Triage Lead)</span>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm tracking-wide transition shadow-lg shadow-teal-600/25 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              <span>{isSubmitting ? 'Verifying Credentials...' : 'Sign In as Staff'}</span>
              <ArrowRight className="w-4 h-4 stroke-[3]" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
