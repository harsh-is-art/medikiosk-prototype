import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowRight, UserCheck, ShieldCheck, Sparkles, HeartPulse, Stethoscope, Leaf, HelpCircle, CheckCircle2 } from 'lucide-react';

const DEMO_ABHA_PATIENT = {
  name: "Ramesh Kumar",
  abhaId: "14-5521-9874-3210",
  abhaAddress: "ramesh.kumar@abdm",
  age: 58,
  gender: "Male",
  phone: "+91 98765 43210",
  address: "House 24, Pocket C, Sarita Vihar, New Delhi"
};

export default function KioskLanding({ onStart, patient, setPatient, isAyushMode, setIsAyushMode, onOpenLogin }) {
  const { lang, setLang, t, languages, isRtl } = useLanguage();
  const [showAbhaModal, setShowAbhaModal] = useState(false);

  const handleLoginDemoABHA = () => {
    setPatient(DEMO_ABHA_PATIENT);
    setShowAbhaModal(false);
  };

  const handleGuestMode = () => {
    setPatient({
      name: "Walk-in Patient",
      abhaId: "GUEST-" + Math.floor(100000 + Math.random() * 900000),
      age: 45,
      gender: "Not specified",
      phone: "",
      address: "Local"
    });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-12">
      {/* Top Banner Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900/90 to-medical-950/80 border border-slate-800 p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
        {/* Glow ambient background */}
        <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-medical-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -mb-8 -ml-8 w-64 h-64 bg-teal-500/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col items-center text-center">
          {/* Hospital Header Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800/90 border border-slate-700 text-xs sm:text-sm font-semibold text-slate-300 mb-6 shadow-inner">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>{t('hospitalName')}</span>
            <span className="text-slate-500">•</span>
            <span className="text-medical-400">{t('generalDept')} &amp; {t('ayushDept')}</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white max-w-2xl leading-tight">
            {t('welcomeTitle')}
          </h1>

          <p className="mt-4 text-base sm:text-lg text-slate-300 max-w-xl font-normal leading-relaxed">
            {t('welcomeDesc')}
          </p>

          {/* 13-Language Native Script Selector Grid */}
          <div className="mt-8 w-full max-w-2xl p-4 rounded-2xl bg-slate-800/50 border border-slate-700/60 shadow-inner">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-300 mb-3 text-center">
              🌐 {t('chooseYourLanguage')}
            </p>
            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {languages.map((l) => {
                const isSelected = lang === l.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={`py-2 px-2 rounded-xl transition-all text-center flex flex-col items-center justify-center select-none ${
                      isSelected
                        ? 'bg-gradient-to-r from-medical-600 to-teal-600 text-white shadow-md shadow-medical-500/30 ring-2 ring-medical-400 scale-105 font-bold'
                        : 'bg-slate-900/80 hover:bg-slate-700/80 text-slate-300 border border-slate-700 hover:border-slate-500 font-medium'
                    }`}
                  >
                    <span className="text-sm leading-tight">{l.nativeName}</span>
                    <span className="text-[10px] text-slate-400 font-normal">{l.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Patient Profile Card (if logged in via ABHA or Guest) */}
          <div className="mt-8 w-full max-w-lg p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-left">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-medical-600 to-teal-600 text-white flex items-center justify-center font-bold">
                  {patient?.name?.charAt(0) || 'P'}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white text-sm sm:text-base">{patient?.name || 'Walk-in Patient'}</h3>
                    {patient?.abhaId?.startsWith('14-') && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-[11px] font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" /> ABHA Verified
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 font-mono">
                    ID: {patient?.abhaId || 'Not authenticated'} • {patient?.age ? `${patient.age} Yrs` : ''} {patient?.gender || ''}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (onOpenLogin) onOpenLogin();
                  else setShowAbhaModal(true);
                }}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-slate-700/80 hover:bg-slate-600 text-slate-200 border border-slate-600 transition"
              >
                {patient?.abhaId?.startsWith('14-') ? 'Switch Patient' : 'Login ABHA'}
              </button>
            </div>
          </div>

          {/* AYUSH Mode Selection Toggle */}
          <div className="mt-6 flex items-center justify-center">
            <label className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-teal-950/40 hover:bg-teal-950/60 border border-teal-800/60 cursor-pointer transition select-none">
              <input
                type="checkbox"
                checked={isAyushMode}
                onChange={(e) => setIsAyushMode(e.target.checked)}
                className="w-5 h-5 rounded text-teal-600 focus:ring-teal-500 bg-slate-900 border-teal-700"
              />
              <div className="text-left">
                <div className="flex items-center gap-1.5 text-sm font-bold text-teal-300">
                  <Leaf className="w-4 h-4 text-teal-400" />
                  <span>{t('ayushModeLabel')}</span>
                </div>
                <p className="text-[11px] text-teal-200/70">
                  {t('ayushModeDesc')}
                </p>
              </div>
            </label>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-md">
            <button
              type="button"
              onClick={onStart}
              className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-medical-500 to-teal-500 hover:from-medical-400 hover:to-teal-400 text-slate-950 font-black text-lg tracking-wide shadow-xl shadow-medical-500/25 transition-all duration-200 active:scale-95 flex items-center justify-center gap-3 group"
            >
              <span>{t('startIntake')}</span>
              <ArrowRight className="w-6 h-6 stroke-[3] group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

          {/* Sub-actions: Demo ABHA login trigger & language toggle */}
          <div className="mt-5 flex items-center justify-center gap-4 text-xs text-slate-400">
            <button
              onClick={() => setShowAbhaModal(true)}
              className="hover:text-medical-300 flex items-center gap-1 underline underline-offset-4"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-medical-400" />
              <span>{t('demoAbhaLogin')}</span>
            </button>
            <span>•</span>
            <button
              onClick={handleGuestMode}
              className="hover:text-slate-200 underline underline-offset-4"
            >
              {t('continueAsGuest')}
            </button>
          </div>
        </div>
      </div>

      {/* ABDM / ABHA Modal */}
      {showAbhaModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-2xl relative">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2 text-white font-bold text-base">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Ayushman Bharat Digital Mission (ABDM)</span>
              </div>
              <button
                onClick={() => setShowAbhaModal(false)}
                className="text-slate-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Ayushman Card Simulated Graphic */}
            <div className="my-5 p-5 rounded-2xl bg-gradient-to-br from-emerald-900/60 via-slate-800 to-medical-950/60 border border-emerald-500/40 shadow-inner">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-emerald-300 font-bold block">
                    National Health Authority (NHA)
                  </span>
                  <span className="text-xs font-extrabold text-white">ABHA Card (Ayushman Bharat Health Account)</span>
                </div>
                <div className="w-8 h-8 rounded-lg bg-emerald-500 text-slate-950 font-black flex items-center justify-center text-xs">
                  ABDM
                </div>
              </div>

              <div className="space-y-1.5 text-left text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Name:</span>
                  <span className="font-bold text-white">{DEMO_ABHA_PATIENT.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">ABHA Number:</span>
                  <span className="font-mono font-bold text-emerald-300">{DEMO_ABHA_PATIENT.abhaId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">ABHA Address:</span>
                  <span className="font-mono text-slate-300">{DEMO_ABHA_PATIENT.abhaAddress}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Age / Gender:</span>
                  <span className="text-slate-200">{DEMO_ABHA_PATIENT.age} Yrs / {DEMO_ABHA_PATIENT.gender}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Phone:</span>
                  <span className="text-slate-200">{DEMO_ABHA_PATIENT.phone}</span>
                </div>
              </div>

              {/* Note about real ABDM */}
              <div className="mt-4 pt-3 border-t border-emerald-800/50 text-[11px] text-emerald-200/80 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Simulated demo credentials for hackathon evaluation.</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleLoginDemoABHA}
                className="flex-1 py-3 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm transition active:scale-95"
              >
                Confirm &amp; Use Demo ABHA ID
              </button>
              <button
                type="button"
                onClick={() => setShowAbhaModal(false)}
                className="py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-sm transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
