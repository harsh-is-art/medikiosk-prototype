import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { 
  AlertOctagon, Volume2, ShieldAlert, CheckCircle2, 
  Lock, Stethoscope, ArrowRight, UserCheck, AlertTriangle, 
  Radio, X, Sparkles, RefreshCw
} from 'lucide-react';
import { speakText } from '../../services/voice';

export default function UrgentCareNotice({ 
  redFlagInfo, 
  sessionResult, 
  patient, 
  onStaffOverride 
}) {
  const { lang, t } = useLanguage();
  const [hasNotifiedStaff, setHasNotifiedStaff] = useState(false);
  const [showOverrideModal, setShowOverrideModal] = useState(false);
  const [overrideUsername, setOverrideUsername] = useState('');
  const [overridePassword, setOverridePassword] = useState('');
  const [overrideError, setOverrideError] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  // Audio speech for low literacy / elder patients
  const handleReadAloud = () => {
    const textToSpeak = `${t('urgentCareNoticeTitle')}. ${t('urgentCareMainPrompt')}. ${t('urgentCareSubMessage')}.`;
    speakText(textToSpeak, lang);
  };

  // Submit staff override login to verify credentials
  const handleVerifyOverride = async (e) => {
    if (e) e.preventDefault();
    setOverrideError('');
    setIsVerifying(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: overrideUsername.trim(),
          password: overridePassword.trim()
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || t('overrideInvalidCredentials'));
      }

      const staff = data.user;
      if (staff.role !== 'doctor' && staff.role !== 'nurse') {
        throw new Error(t('overrideInvalidCredentials'));
      }

      // Successful staff override
      setIsVerifying(false);
      setShowOverrideModal(false);
      if (onStaffOverride) {
        onStaffOverride(staff);
      }
    } catch (err) {
      setIsVerifying(false);
      setOverrideError(err.message || t('overrideInvalidCredentials'));
    }
  };

  const handleQuickStaffFill = (user, pass) => {
    setOverrideUsername(user);
    setOverridePassword(pass);
    setOverrideError('');
  };

  const emergencyToken = sessionResult?.token || 'EMERG-PRIORITY';

  return (
    <div className="relative w-full max-w-4xl mx-auto my-4 animate-in fade-in zoom-in duration-300">
      {/* Outer High-Contrast Red Warning Container */}
      <div className="rounded-3xl border-4 border-red-600 bg-gradient-to-b from-red-950/95 via-slate-900/95 to-slate-950 p-6 sm:p-10 shadow-2xl shadow-red-900/50 text-white relative overflow-hidden ring-4 ring-red-500/30">
        
        {/* Urgent Ambient Glow & Alert Stripes */}
        <div className="absolute -top-24 -right-24 w-72 h-72 bg-red-600/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-red-800/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Top Priority Badge & Audio Readout */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 relative z-10">
          <div className="flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-red-600 text-white font-black text-xs sm:text-sm tracking-widest uppercase shadow-lg shadow-red-600/50 animate-pulse">
            <Radio className="w-4 h-4 animate-spin" />
            <span>{t('urgentCareNoticeTitle')}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReadAloud}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-red-200 border border-red-700/50 text-xs sm:text-sm font-bold transition shadow"
              title="Speak Alert Aloud"
            >
              <Volume2 className="w-4 h-4 text-red-400" />
              <span>{t('readAudio')}</span>
            </button>
          </div>
        </div>

        {/* Central Attention Icon: Large Pulsing Emergency Shield */}
        <div className="text-center my-6 relative z-10">
          <div className="relative inline-flex items-center justify-center">
            <div className="absolute w-28 h-28 sm:w-36 sm:h-36 bg-red-600/30 rounded-full animate-ping"></div>
            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center shadow-2xl shadow-red-600/80 ring-8 ring-red-950/80">
              <AlertOctagon className="w-14 h-14 sm:w-20 sm:h-20 text-white animate-bounce" />
            </div>
          </div>
        </div>

        {/* Main Urgent Call to Action */}
        <div className="text-center space-y-3 relative z-10 max-w-3xl mx-auto">
          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white leading-tight tracking-tight uppercase drop-shadow-md">
            {t('urgentCareMainPrompt')}
          </h1>

          <p className="text-base sm:text-xl font-medium text-red-200/95 leading-relaxed">
            {t('urgentCareSubMessage')}
          </p>
        </div>

        {/* Reason Details Card */}
        {redFlagInfo?.reason && (
          <div className="my-6 p-4 sm:p-5 rounded-2xl bg-black/40 border border-red-500/40 text-left relative z-10">
            <div className="flex items-center gap-2 text-red-400 font-bold text-xs uppercase tracking-wider mb-1">
              <ShieldAlert className="w-4 h-4" />
              <span>{t('urgentCareCriticalReason')}</span>
            </div>
            <p className="text-sm sm:text-base font-semibold text-slate-100">
              {redFlagInfo.reason}
            </p>
          </div>
        )}

        {/* Live Notification Status to Doctor / Nurse */}
        <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-700/80 flex flex-col sm:flex-row items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3 text-left">
            <span className="relative flex h-3.5 w-3.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-emerald-500"></span>
            </span>
            <div>
              <p className="text-xs sm:text-sm font-bold text-emerald-300">
                {t('urgentCareAlertSent')}
              </p>
              <p className="text-[11px] text-slate-400">
                Patient: <span className="font-semibold text-white">{patient?.name || 'Walk-in'}</span> • ABHA: <span className="font-mono text-slate-300">{patient?.abhaId || 'Direct Kiosk'}</span>
              </p>
            </div>
          </div>

          <div className="px-4 py-2 rounded-xl bg-red-950 border border-red-700 text-center shrink-0">
            <span className="block text-[10px] uppercase font-bold text-red-400">{t('urgentCareTokenLabel')}</span>
            <span className="font-mono font-black text-lg text-white tracking-wider">{emergencyToken}</span>
          </div>
        </div>

        {/* Notification State Feedback */}
        {hasNotifiedStaff ? (
          <div className="mt-6 p-6 rounded-2xl bg-emerald-950/70 border-2 border-emerald-500/60 text-center space-y-2 animate-in fade-in duration-200 relative z-10">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-600 text-white mb-1 shadow-lg shadow-emerald-600/40">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-emerald-200">
              {t('urgentStaffNotifiedHeadline')}
            </h3>
            <p className="text-sm text-slate-300 max-w-xl mx-auto">
              {t('urgentStaffNotifiedDetails')}
            </p>
          </div>
        ) : (
          /* Primary Patient Action Button */
          <div className="mt-8 flex flex-col sm:flex-row items-stretch justify-center gap-4 relative z-10">
            <button
              type="button"
              onClick={() => setHasNotifiedStaff(true)}
              className="px-8 py-5 rounded-2xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 active:scale-95 text-white font-extrabold text-base sm:text-lg shadow-xl shadow-red-600/40 transition flex items-center justify-center gap-3 border border-red-400"
            >
              <CheckCircle2 className="w-6 h-6" />
              <span>{t('urgentNotifiedButton')}</span>
            </button>
          </div>
        )}

        {/* Staff Override Option (Gated behind doctor/nurse credentials) */}
        <div className="mt-8 pt-6 border-t border-slate-800 text-center relative z-10">
          <p className="text-xs text-slate-400 mb-2">
            Clinical staff evaluating this patient?
          </p>
          <button
            type="button"
            onClick={() => setShowOverrideModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 font-semibold text-xs sm:text-sm transition"
          >
            <Lock className="w-4 h-4 text-amber-400" />
            <Stethoscope className="w-4 h-4 text-teal-400" />
            <span>{t('urgentStaffOverrideButton')}</span>
          </button>
        </div>

      </div>

      {/* Staff Override Login Modal */}
      {showOverrideModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl relative text-left">
            <button
              type="button"
              onClick={() => setShowOverrideModal(false)}
              className="absolute top-5 right-5 p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {t('urgentOverrideModalTitle')}
                </h3>
                <p className="text-xs text-slate-400">
                  Doctor or Triage Nurse Authorization
                </p>
              </div>
            </div>

            <p className="text-xs text-slate-300 mb-5 leading-relaxed">
              {t('urgentOverrideDesc')}
            </p>

            {overrideError && (
              <div className="mb-4 p-3 rounded-xl bg-red-950/80 border border-red-700 text-xs text-red-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{overrideError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyOverride} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  {t('overrideUsername')}
                </label>
                <input
                  type="text"
                  required
                  value={overrideUsername}
                  onChange={(e) => setOverrideUsername(e.target.value)}
                  placeholder="e.g. doctor1 or nurse1"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-medical-400 focus:ring-1 focus:ring-medical-400 text-sm font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
                  {t('overridePassword')}
                </label>
                <input
                  type="password"
                  required
                  value={overridePassword}
                  onChange={(e) => setOverridePassword(e.target.value)}
                  placeholder="password123"
                  className="w-full px-4 py-3 rounded-xl bg-slate-800 border border-slate-700 text-white placeholder-slate-500 focus:border-medical-400 focus:ring-1 focus:ring-medical-400 text-sm font-medium"
                />
              </div>

              {/* Demo Quick-Fill Buttons */}
              <div className="pt-1">
                <p className="text-[11px] text-slate-500 mb-1.5 font-semibold">1-Click Demo Staff Login:</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickStaffFill('doctor1', 'password123')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-teal-300 font-mono transition"
                  >
                    Dr. Sen (doctor1)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickStaffFill('nurse1', 'password123')}
                    className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-[11px] text-teal-300 font-mono transition"
                  >
                    Sr. Mary (nurse1)
                  </button>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowOverrideModal(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs sm:text-sm border border-slate-700 transition"
                >
                  {t('overrideCancelButton')}
                </button>

                <button
                  type="submit"
                  disabled={isVerifying}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-95 text-white font-bold text-xs sm:text-sm transition flex items-center gap-2 shadow-lg shadow-emerald-600/30 disabled:opacity-60"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Verifying...</span>
                    </>
                  ) : (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>{t('overrideResumeButton')}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
