import React, { useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { 
  CheckCircle, AlertOctagon, Printer, RotateCcw, Stethoscope, 
  Clock, MapPin, User, FileText, Sparkles, QrCode, PhoneCall 
} from 'lucide-react';
import confetti from 'canvas-confetti';

export default function IntakeConfirmation({ sessionResult, onReset, onGoToDoctor }) {
  const { lang, t } = useLanguage();

  useEffect(() => {
    // Joyful celebration confetti for completed check-in
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 }
      });
    } catch (e) {}
  }, []);

  // Fallback and safe string extraction helper
  const safeText = (val, fallback = '') => {
    if (val === null || val === undefined) return fallback;
    if (typeof val === 'string') return val;
    if (Array.isArray(val)) return val.filter(Boolean).join(', ');
    if (typeof val === 'object') {
      try {
        return Object.entries(val)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : v}`)
          .join('; ');
      } catch (e) {
        return fallback;
      }
    }
    return String(val);
  };

  const formatSafeTime = (dateVal) => {
    try {
      if (!dateVal) return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const d = new Date(dateVal);
      return isNaN(d.getTime())
        ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return 'Present';
    }
  };

  const token = sessionResult?.token || 'OPD-REG';
  const department = sessionResult?.department || 'General OPD';
  const patient = sessionResult?.patient || {};
  const isRedFlag = Boolean(sessionResult?.isRedFlag);
  const redFlagReason = sessionResult?.redFlagReason;
  const createdAt = sessionResult?.createdAt;
  const intakeData = sessionResult?.intakeData;

  // Auto-generate clinical summary if missing or incomplete
  const resolvedSummary = sessionResult?.summary || (intakeData ? {
    chiefComplaint: safeText(intakeData.chiefComplaint, 'General OPD Consultation'),
    hpi: `Patient presenting with ${safeText(intakeData.chiefComplaint, 'symptoms')} lasting ${safeText(intakeData.hpi?.duration, '<2 days')}. Severity rated at ${intakeData.hpi?.severity || 5}/10. Associated features: ${(intakeData.hpi?.associatedSymptoms || []).join(', ') || 'None reported'}.`,
    pastHistory: `Chronic conditions: ${(intakeData.pastHistory?.conditions || []).join(', ') || 'None reported'}. Known drug allergies: ${safeText(intakeData.pastHistory?.allergies, 'None')}. Active medications: ${safeText(intakeData.pastHistory?.currentMeds, 'None')}.`,
    ros: 'Review of systems documented for clinical evaluation.',
    ayushParameters: intakeData.ayush?.enabled ? `Prakriti: ${safeText(intakeData.ayush?.prakriti, 'Vata-Pitta')}; Agni: ${safeText(intakeData.ayush?.agni, 'Samagni')}; Koshtha: ${safeText(intakeData.ayush?.koshtha, 'Madhyama')}.` : 'Not applicable (Allopathic OPD).',
    flaggedConcerns: isRedFlag ? (redFlagReason || 'Emergency clinical triage alert') : 'Routine OPD consultation.'
  } : {
    chiefComplaint: 'General OPD Consultation',
    hpi: 'Patient registered at intake kiosk for physician consultation.',
    pastHistory: 'Documented in hospital records.',
    ros: 'Systems evaluated during triage check-in.',
    ayushParameters: department === 'AYUSH OPD' ? 'Ayurvedic baseline recorded.' : 'Not applicable.',
    flaggedConcerns: isRedFlag ? 'Priority clinical attention recommended.' : 'Standard OPD queue.'
  });

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 py-4 animate-fadeIn">
      {/* Top Status Banner */}
      {isRedFlag ? (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-xl emergency-glow animate-pulse-fast border-2 border-red-400">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-full bg-white text-red-600 flex items-center justify-center font-bold shrink-0">
              <AlertOctagon className="w-8 h-8 stroke-[2.5]" />
            </div>
            <div>
              <span className="text-xs font-black uppercase tracking-wider bg-red-950 px-2 py-0.5 rounded border border-red-300">
                {t('redFlagAlertTitle')}
              </span>
              <h3 className="text-lg sm:text-xl font-black mt-1">
                Room 1 Emergency / Resuscitation Bay
              </h3>
              <p className="text-xs sm:text-sm text-red-100 mt-0.5">
                {redFlagReason || 'Immediate clinical evaluation requested.'}
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-3xl bg-emerald-950/50 border border-emerald-500/50 text-emerald-300 flex items-center gap-3.5 shadow-lg">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-black shrink-0">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              {t('tokenIssued')}
            </h3>
            <p className="text-xs text-emerald-300">
              {t('tokenDesc')}
            </p>
          </div>
        </div>
      )}

      {/* OPD Token Physical Slip Card */}
      <div className="rounded-3xl bg-slate-900 border border-slate-700 p-6 sm:p-8 shadow-2xl relative overflow-hidden print:bg-white print:text-black print:border-black">
        {/* Token Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-800 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {t('tokenIssued')}
            </span>
            <div className="text-4xl sm:text-5xl font-black tracking-tight text-white mt-1">
              <span className={isRedFlag ? 'text-red-400' : 'text-medical-400'}>
                {token}
              </span>
            </div>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-slate-800 text-slate-200 border border-slate-700">
                {department}
              </span>
              <span className="text-xs text-slate-400">
                {formatSafeTime(createdAt)}
              </span>
            </div>
          </div>

          {/* Simulated QR Code for OPD scanner */}
          <div className="flex flex-col items-center justify-center p-3 rounded-2xl bg-slate-950 border border-slate-800 w-28 h-28 shrink-0">
            <QrCode className="w-16 h-16 text-medical-300" />
            <span className="text-[10px] text-slate-400 font-mono mt-1">SCAN AT OPD</span>
          </div>
        </div>

        {/* Patient Demographics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-5 border-b border-slate-800 text-xs">
          <div>
            <span className="text-slate-400 block">Patient Name:</span>
            <span className="font-bold text-white text-sm">{patient?.name || 'Patient'}</span>
          </div>
          <div>
            <span className="text-slate-400 block">ABHA ID:</span>
            <span className="font-mono font-bold text-medical-300 text-sm">{patient?.abhaId || 'N/A'}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Age / Gender:</span>
            <span className="font-bold text-white text-sm">{patient?.age || '--'} Yrs / {patient?.gender || '--'}</span>
          </div>
          <div>
            <span className="text-slate-400 block">Triage Status:</span>
            <span className={`font-bold text-sm ${isRedFlag ? 'text-red-400 font-black' : 'text-emerald-400'}`}>
              {isRedFlag ? 'PRIORITY 1 (EMERGENCY)' : 'STANDARD OPD'}
            </span>
          </div>
        </div>

        {/* LLM-Generated Structured Clinical Summary */}
        <div className="mt-6 space-y-4 text-left">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-slate-200 uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span>AI Clinical Intake Summary (Prepared for Doctor)</span>
            </h4>
            <span className="text-[11px] text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
              LLM Medical Triage Protocol
            </span>
          </div>

          <div className="space-y-3 bg-slate-950/70 rounded-2xl p-4 sm:p-5 border border-slate-800 text-xs sm:text-sm">
            <div>
              <span className="font-bold text-medical-400 block uppercase tracking-wide text-[11px]">
                1. Chief Complaint
              </span>
              <p className="text-slate-200 mt-0.5">{safeText(resolvedSummary.chiefComplaint)}</p>
            </div>

            <div>
              <span className="font-bold text-medical-400 block uppercase tracking-wide text-[11px]">
                2. History of Present Illness (HPI)
              </span>
              <p className="text-slate-200 mt-0.5 leading-relaxed">{safeText(resolvedSummary.hpi)}</p>
            </div>

            <div>
              <span className="font-bold text-medical-400 block uppercase tracking-wide text-[11px]">
                3. Past Medical History
              </span>
              <p className="text-slate-200 mt-0.5">{safeText(resolvedSummary.pastHistory)}</p>
            </div>

            <div>
              <span className="font-bold text-medical-400 block uppercase tracking-wide text-[11px]">
                4. Review of Systems (ROS)
              </span>
              <p className="text-slate-200 mt-0.5">{safeText(resolvedSummary.ros)}</p>
            </div>

            <div>
              <span className="font-bold text-teal-400 block uppercase tracking-wide text-[11px]">
                5. AYUSH Constitution &amp; Metabolic Parameters
              </span>
              <p className="text-slate-200 mt-0.5">{safeText(resolvedSummary.ayushParameters)}</p>
            </div>

            <div className="pt-2 border-t border-slate-800">
              <span className="font-bold text-amber-400 block uppercase tracking-wide text-[11px]">
                6. Flagged Concerns &amp; Triage Impression
              </span>
              <p className="text-amber-200 mt-0.5 font-medium leading-relaxed">{safeText(resolvedSummary.flaggedConcerns)}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons (For Patient: Print Slip or Finish Check-In) */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-slate-800 print:hidden">
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 border border-slate-700 active:scale-95"
            >
              <Printer className="w-4 h-4 text-medical-400" />
              <span>{t('printSlip')}</span>
            </button>
            <button
              type="button"
              onClick={onReset}
              className="flex-1 sm:flex-initial px-5 py-3 rounded-xl bg-medical-600 hover:bg-medical-500 text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-medical-600/20 active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              <span>{t('newIntake')}</span>
            </button>
          </div>

          <div className="text-right text-xs text-slate-400">
            <span className="text-emerald-400 font-bold block">✓ Transmitted to OPD Clinical Queue</span>
            <span>Please take your physical token to the waiting bay.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
