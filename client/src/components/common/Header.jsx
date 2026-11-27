import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { 
  Activity, Globe, Stethoscope, User, ShieldAlert, 
  Sparkles, HeartPulse, Layers, LogOut, LogIn, Lock 
} from 'lucide-react';

export default function Header({ 
  currentView, 
  setCurrentView, 
  patient, 
  redFlagCount = 0, 
  waitingCount = 0,
  onOpenArchitecture,
  onRequireAuth
}) {
  const { lang, setLang, languages, t } = useLanguage();
  const { user, isAuthenticated, isDoctor, isPatient, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    setCurrentView('login');
  };

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-slate-800 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-4">
        {/* Hospital & Brand Title */}
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-medical-500 to-teal-600 flex items-center justify-center shadow-lg shadow-medical-500/20 text-white font-black text-xl">
            <HeartPulse className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-lg sm:text-xl tracking-tight text-white">
                Medi<span className="text-medical-400">Kiosk</span>
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-teal-950/80 text-teal-300 border border-teal-700/50">
                <Sparkles className="w-3 h-3 text-teal-400" />
                OPD + AYUSH
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden md:block">
              {t('hospitalName')} • {t('appSubtitle')}
            </p>
          </div>
        </div>

        {/* Portal Mode Indicator (Role-Locked: Doctor cannot view Kiosk, Patient cannot view Doctor Dashboard) */}
        <div className="flex items-center">
          {isDoctor ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-teal-950/80 border border-teal-600/60 text-teal-200 text-xs sm:text-sm font-bold shadow-md shadow-teal-950/40">
              <Stethoscope className="w-4 h-4 text-teal-400" />
              <span>Doctor Clinical Dashboard</span>
              {redFlagCount > 0 && (
                <span className="inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-black text-white bg-red-600 rounded-full animate-pulse ml-1">
                  {redFlagCount} Priority
                </span>
              )}
            </div>
          ) : isPatient ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-medical-950/80 border border-medical-600/60 text-medical-200 text-xs sm:text-sm font-bold shadow-md shadow-medical-950/40">
              <User className="w-4 h-4 text-medical-400" />
              <span>Patient Self-Service Kiosk</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-xs sm:text-sm font-semibold">
              <User className="w-4 h-4 text-medical-400" />
              <span>Patient Intake Kiosk</span>
            </div>
          )}
        </div>

        {/* Controls: Auth Status, Architecture Modal, Language Toggle */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* User Auth Pill / Logged In Indicator */}
          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs">
                <span className={`w-2 h-2 rounded-full animate-pulse ${isDoctor ? 'bg-teal-400' : 'bg-emerald-400'}`}></span>
                <span className="text-slate-300 font-medium">
                  {isDoctor ? `Dr. ${user.name}` : `Patient: ${user.name}`}
                </span>
                {user.role && (
                  <span className={`text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded ${
                    isDoctor ? 'bg-teal-950 text-teal-300 border border-teal-800' : 'bg-slate-700 text-slate-200'
                  }`}>
                    {user.role}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-950/40 hover:bg-red-900/60 text-red-300 border border-red-800/50 text-xs font-semibold transition active:scale-95"
                title="Logout and switch portal"
              >
                <LogOut className="w-3.5 h-3.5 text-red-400" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setCurrentView('login')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition active:scale-95"
              title="Hospital Staff Portal Login"
            >
              <Lock className="w-3.5 h-3.5 text-teal-400" />
              <span>Staff Login</span>
            </button>
          )}

          {/* Architecture / About Button */}
          <button
            type="button"
            onClick={onOpenArchitecture}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 hover:text-teal-200 border border-teal-800/50 text-xs font-semibold transition"
            title="View System Architecture & ABDM / FHIR / Bhashini Stubs"
          >
            <Layers className="w-3.5 h-3.5 text-teal-400" />
            <span className="hidden md:inline">Architecture</span>
          </button>

          {/* Multilingual Selector */}
          <div className="relative flex items-center">
            <Globe className="w-4 h-4 text-medical-400 absolute left-2.5 pointer-events-none z-10" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs sm:text-sm font-semibold cursor-pointer transition focus:ring-1 focus:ring-medical-400 appearance-none text-center"
              title={t('switchLanguage')}
            >
              {languages.map((l) => (
                <option key={l.code} value={l.code} className="bg-slate-900 text-white py-1">
                  {l.nativeName} ({l.name})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  );
}
