import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Clock, Activity, AlertTriangle, CheckSquare, Square, Volume2 } from 'lucide-react';
import { speakText } from '../../services/voice';

export default function IntakeStep2HPI({ hpi, setHpi, onHpiChange }) {
  const { lang, t } = useLanguage();

  const durations = [
    { id: 'less_2_days', label: t('durLess2Days'), value: '<2 days' },
    { id: '3_to_7_days', label: t('dur3to7Days'), value: '3-7 days' },
    { id: '1_to_4_weeks', label: t('dur1to4Weeks'), value: '1-4 weeks' },
    { id: 'more_than_month', label: t('durMoreMonth'), value: '>1 month' }
  ];

  const associatedList = [
    { id: 'nausea', label: t('assocNausea'), value: 'Nausea / Vomiting' },
    { id: 'sweating', label: t('assocSweating'), value: 'Profuse Sweating', isHighRisk: true },
    { id: 'dizziness', label: t('assocDizziness'), value: 'Dizziness', isHighRisk: true },
    { id: 'shortness_breath', label: t('symBreathlessness'), value: 'Shortness of breath', isHighRisk: true },
    { id: 'appetite', label: t('assocLossAppetite'), value: 'Loss of appetite' },
    { id: 'swelling', label: t('assocSwelling'), value: 'Swelling in joints/face' },
    { id: 'sleep', label: t('assocSleepIssue'), value: 'Sleep disturbance' },
    { id: 'fever_chills', label: t('symFever'), value: 'Chills with fever' }
  ];

  const handleDurationSelect = (val) => {
    const updated = { ...hpi, duration: val };
    setHpi(updated);
    if (onHpiChange) onHpiChange(updated);
  };

  const handleSeverityChange = (val) => {
    const num = Number(val);
    const updated = { ...hpi, severity: num };
    setHpi(updated);
    if (onHpiChange) onHpiChange(updated);
  };

  const toggleAssociated = (val) => {
    const current = hpi.associatedSymptoms || [];
    const exists = current.includes(val);
    const updatedList = exists
      ? current.filter(item => item !== val)
      : [...current, val];

    const updated = { ...hpi, associatedSymptoms: updatedList };
    setHpi(updated);
    if (onHpiChange) onHpiChange(updated);
  };

  const getSeverityBadge = (score) => {
    if (score <= 3) return { text: t('severityMild'), color: 'text-emerald-400 bg-emerald-950/80 border-emerald-800', emoji: '😊' };
    if (score <= 6) return { text: t('severityModerate'), color: 'text-amber-400 bg-amber-950/80 border-amber-800', emoji: '😐' };
    if (score <= 8) return { text: t('severitySevere'), color: 'text-orange-400 bg-orange-950/80 border-orange-800', emoji: '😣' };
    return { text: t('severityCritical'), color: 'text-red-400 bg-red-950/80 border-red-800 animate-pulse', emoji: '🚨' };
  };

  const badge = getSeverityBadge(hpi.severity || 5);

  const handleReadAloud = () => {
    const speech = `${t('step2Title')}. ${t('durationLabel')}. ${t('severityLabel')}`;
    speakText(speech, lang);
  };

  return (
    <div className="space-y-8">
      {/* Step Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
            {t('step')} 2 {t('of')} 6
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t('step2Title')}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-slate-400">
            {t('step2Subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReadAloud}
          className="shrink-0 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-medical-300 border border-slate-700 transition"
          title={t('readAudio')}
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Question 1: Duration Chips */}
      <div>
        <label className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-200 mb-3">
          <Clock className="w-4 h-4 text-medical-400" />
          <span>{t('durationLabel')}</span>
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {durations.map((d) => {
            const isSelected = hpi.duration === d.value;
            return (
              <button
                key={d.id}
                type="button"
                onClick={() => handleDurationSelect(d.value)}
                className={`p-4 rounded-2xl text-center font-bold text-sm sm:text-base border transition-all active:scale-95 ${
                  isSelected
                    ? 'bg-medical-600 text-white border-medical-400 shadow-lg shadow-medical-600/30 ring-2 ring-medical-400'
                    : 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-800 hover:border-slate-700'
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Question 2: Severity Slider (1 to 10) */}
      <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-4">
          <label className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-200">
            <Activity className="w-4 h-4 text-medical-400" />
            <span>{t('severityLabel')}</span>
          </label>
          <span className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 ${badge.color}`}>
            <span className="text-base">{badge.emoji}</span>
            <span>Score: {hpi.severity || 5}/10</span>
            <span className="hidden sm:inline">({badge.text})</span>
          </span>
        </div>

        {/* Visual Range Input */}
        <input
          type="range"
          min="1"
          max="10"
          step="1"
          value={hpi.severity || 5}
          onChange={(e) => handleSeverityChange(e.target.value)}
          className="w-full h-3 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-medical-400 transition"
        />

        {/* 1 to 10 Numbers Scale */}
        <div className="flex justify-between text-xs font-bold text-slate-400 mt-3 px-1">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => handleSeverityChange(num)}
              className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl flex items-center justify-center font-bold text-xs sm:text-sm transition ${
                (hpi.severity || 5) === num
                  ? 'bg-medical-500 text-slate-950 scale-110 shadow-md font-black ring-2 ring-medical-300'
                  : num >= 9
                  ? 'hover:bg-red-950 text-red-400'
                  : 'hover:bg-slate-800 text-slate-400'
              }`}
            >
              {num}
            </button>
          ))}
        </div>
      </div>

      {/* Question 3: Associated Symptoms Checkboxes */}
      <div>
        <label className="block text-sm sm:text-base font-bold text-slate-200 mb-3">
          {t('associatedLabel')}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {associatedList.map((item) => {
            const checked = (hpi.associatedSymptoms || []).includes(item.value);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleAssociated(item.value)}
                className={`p-3.5 rounded-2xl text-left text-sm font-medium border flex items-center justify-between gap-3 transition-all active:scale-[0.98] ${
                  checked
                    ? 'bg-medical-950/60 border-medical-500/80 text-white shadow-md'
                    : 'bg-slate-900/60 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                    checked ? 'bg-medical-500 border-medical-400 text-slate-950 font-bold' : 'border-slate-600 bg-slate-800'
                  }`}>
                    {checked && '✓'}
                  </div>
                  <span className="font-semibold">{item.label}</span>
                </div>
                {item.isHighRisk && checked && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800">
                    {t('priorityTag')}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
