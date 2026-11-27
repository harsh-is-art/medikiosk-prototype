import React, { useState, useEffect } from 'react';
import { HeartPulse, Sparkles, CheckCircle2, RefreshCw, Stethoscope, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function AIScribeLoader({ isVisible, onComplete }) {
  const { lang, t } = useLanguage();
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [progressPercent, setProgressPercent] = useState(15);

  const steps = [
    {
      title: 'Analyzing Chief Complaint & Chronological Narrative...',
      detail: 'Structuring symptoms, timeline, and aggravating factors'
    },
    {
      title: 'Cross-referencing Past History, Allergies & Active Medications...',
      detail: 'Auditing chronic comorbidities & contraindications'
    },
    {
      title: 'Auditing Review of Systems & Emergency Red-Flag Triage...',
      detail: 'Evaluating cardiac, respiratory, and neurological vitals'
    },
    {
      title: 'Formulating Ayurvedic Prakriti, Agni & Koshtha Parameters...',
      detail: 'Structuring holistic Dosha imbalance & Dashavidha indicators'
    },
    {
      title: 'Reconciling Extracted Prescription OCR Text & Diagnostics...',
      detail: 'Reconciling previous prescriptions with current intake'
    },
    {
      title: 'Finalizing Structured Clinical Summary & Issuing OPD Token Slip...',
      detail: 'Generating Chief Complaint → HPI → Past History → ROS → AYUSH schema'
    }
  ];

  useEffect(() => {
    if (!isVisible) {
      setCurrentStepIndex(0);
      setProgressPercent(15);
      return;
    }

    const interval = setInterval(() => {
      setCurrentStepIndex(prev => {
        if (prev < steps.length - 1) {
          const next = prev + 1;
          setProgressPercent(Math.round(((next + 1) / steps.length) * 100));
          return next;
        }
        return prev;
      });
    }, 280);

    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden text-center">
        {/* Ambient Glow */}
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-48 h-48 bg-medical-500/20 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-teal-500/20 rounded-full blur-3xl pointer-events-none"></div>

        {/* Pulsing AI Medical Scribe Icon */}
        <div className="relative inline-flex items-center justify-center w-20 h-20 rounded-3xl bg-gradient-to-br from-medical-600 to-teal-600 text-white mb-6 shadow-xl shadow-medical-500/30">
          <HeartPulse className="w-10 h-10 animate-pulse" />
          <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-emerald-400 border-2 border-slate-900 flex items-center justify-center text-[10px] text-slate-950 font-black">
            AI
          </span>
        </div>

        <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
          MediKiosk AI Clinical Scribe
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 mt-1">
          {t ? t('submitting') : 'Analyzing Intake & Generating Clinical Summary...'}
        </p>

        {/* Progress Bar */}
        <div className="my-6 space-y-2">
          <div className="flex justify-between text-xs font-bold">
            <span className="text-teal-400 flex items-center gap-1.5">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>{steps[currentStepIndex].title}</span>
            </span>
            <span className="text-slate-400 font-mono">{progressPercent}%</span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-gradient-to-r from-medical-500 via-teal-400 to-emerald-400 h-2.5 rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>

        {/* Step-by-Step Progress Checklist */}
        <div className="text-left space-y-2.5 bg-slate-950/70 p-4 rounded-2xl border border-slate-800 text-xs">
          {steps.map((s, idx) => {
            const isDone = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <div
                key={idx}
                className={`flex items-center gap-3 transition-opacity duration-200 ${
                  isDone
                    ? 'text-emerald-400 font-medium'
                    : isCurrent
                    ? 'text-white font-bold'
                    : 'text-slate-600 opacity-60'
                }`}
              >
                <div className="shrink-0">
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : isCurrent ? (
                    <RefreshCw className="w-4 h-4 text-teal-400 animate-spin" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border border-slate-700"></div>
                  )}
                </div>
                <span className="truncate">{s.title}</span>
              </div>
            );
          })}
        </div>

        <p className="text-[11px] text-slate-500 mt-4">
          Structured Clinical Format: Chief Complaint → HPI → Past History → ROS → AYUSH → Flagged Concerns
        </p>
      </div>
    </div>
  );
}
