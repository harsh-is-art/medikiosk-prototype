import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import VoiceButton from '../common/VoiceButton';
import { 
  Flame, Wind, HeartHandshake, AlertCircle, Activity, 
  HelpCircle, Volume2, Sparkles, Thermometer, ShieldAlert 
} from 'lucide-react';
import { speakText } from '../../services/voice';

export default function IntakeStep1Complaint({ chiefComplaint, setChiefComplaint, onSelectSymptom }) {
  const { lang, t } = useLanguage();

  const commonSymptoms = [
    { id: 'fever', label: t('symFever'), icon: '🌡️', value: t('symFeverVal') },
    { id: 'cough', label: t('symCough'), icon: '🤧', value: t('symCoughVal') },
    { id: 'chest_pain', label: t('symChestPain'), icon: '❤️‍🩹', value: t('symChestPainVal'), isHighRisk: true },
    { id: 'breathlessness', label: t('symBreathlessness'), icon: '🫁', value: t('symBreathlessnessVal'), isHighRisk: true },
    { id: 'abdomen_pain', label: t('symAbdomenPain'), icon: '😣', value: t('symAbdomenPainVal') },
    { id: 'joint_pain', label: t('symJointPain'), icon: '🦵', value: t('symJointPainVal') },
    { id: 'acidity', label: t('symAcidity'), icon: '🔥', value: t('symAcidityVal') },
    { id: 'headache', label: t('symHeadache'), icon: '🤕', value: t('symHeadacheVal') },
    { id: 'numbness', label: t('symNumbness'), icon: '🦶', value: t('symNumbnessVal') },
    { id: 'skin_rash', label: t('symSkinRash'), icon: '🔴', value: t('symSkinRashVal') },
    { id: 'weakness', label: t('symWeakness'), icon: '💤', value: t('symWeaknessVal') },
    { id: 'dizziness', label: t('symDizziness'), icon: '😵', value: t('symDizzinessVal'), isHighRisk: true }
  ];

  const [selectedId, setSelectedId] = React.useState(() => {
    const found = commonSymptoms.find(s => s.value === chiefComplaint);
    return found ? found.id : null;
  });

  // When language switches, update symptom string if patient had picked a standard symptom chip
  React.useEffect(() => {
    if (selectedId) {
      const sym = commonSymptoms.find(s => s.id === selectedId);
      if (sym && sym.value !== chiefComplaint) {
        setChiefComplaint(sym.value);
        if (onSelectSymptom) onSelectSymptom(sym.value);
      }
    }
  }, [lang]);

  const handleChipClick = (symptom) => {
    setSelectedId(symptom.id);
    setChiefComplaint(symptom.value);
    if (onSelectSymptom) onSelectSymptom(symptom.value);
  };

  const handleVoiceInput = (recognizedText) => {
    setSelectedId(null);
    setChiefComplaint(recognizedText);
    if (onSelectSymptom) onSelectSymptom(recognizedText);
  };

  const handleReadAloud = () => {
    const speech = `${t('step1Title')}. ${t('step1Subtitle')}`;
    speakText(speech, lang);
  };

  return (
    <div className="space-y-6">
      {/* Header of Step 1 */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
            {t('step')} 1 {t('of')} 6
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t('step1Title')}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-slate-400">
            {t('step1Subtitle')}
          </p>
        </div>

        {/* Read aloud button for elderly / low literacy */}
        <button
          type="button"
          onClick={handleReadAloud}
          className="shrink-0 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-medical-300 border border-slate-700 transition"
          title={t('readAudio')}
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Common Symptoms Grid (Big Touchable Cards) */}
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          {t('commonSymptoms')}
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {commonSymptoms.map((sym) => {
            const isSelected = selectedId === sym.id || chiefComplaint === sym.value;
            return (
              <button
                key={sym.id}
                type="button"
                onClick={() => handleChipClick(sym)}
                className={`p-4 rounded-2xl text-left font-medium transition-all duration-150 border active:scale-95 flex flex-col justify-between h-28 relative ${
                  isSelected
                    ? 'bg-medical-600/30 border-medical-400 text-white shadow-lg shadow-medical-600/20 ring-2 ring-medical-400'
                    : 'bg-slate-900/80 hover:bg-slate-800/90 border-slate-800 text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-2xl">{sym.icon}</span>
                  {sym.isHighRisk && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-950/80 text-red-300 border border-red-800">
                      {t('priorityTag')}
                    </span>
                  )}
                </div>
                <span className="text-xs sm:text-sm font-bold leading-snug line-clamp-2">
                  {sym.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected / Custom Complaint Text with Voice Input */}
      <div className="pt-2">
        <div className="flex items-center justify-between mb-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400">
            {t('orDescribe')}
          </label>
          <VoiceButton onSpeechResult={handleVoiceInput} />
        </div>

        <div className="relative">
          <textarea
            rows={3}
            value={chiefComplaint}
            onChange={(e) => {
              setSelectedId(null);
              setChiefComplaint(e.target.value);
              if (onSelectSymptom) onSelectSymptom(e.target.value);
            }}
            placeholder={t('complaintPlaceholder')}
            className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white placeholder-slate-500 focus:border-medical-400 focus:ring-2 focus:ring-medical-400/20 text-base sm:text-lg font-medium resize-none"
          />
        </div>
      </div>
    </div>
  );
}
