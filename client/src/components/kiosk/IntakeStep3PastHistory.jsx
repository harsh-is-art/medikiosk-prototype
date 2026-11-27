import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import VoiceButton from '../common/VoiceButton';
import { ShieldCheck, Pill, AlertTriangle, Scissors, Volume2 } from 'lucide-react';
import { speakText } from '../../services/voice';

export default function IntakeStep3PastHistory({ pastHistory, setPastHistory }) {
  const { lang, t } = useLanguage();

  const chronicConditions = [
    { id: 'diabetes', label: t('condDiabetes'), value: 'Type 2 Diabetes Mellitus' },
    { id: 'hypertension', label: t('condHypertension'), value: 'Hypertension (High BP)' },
    { id: 'heart', label: t('condHeartDisease'), value: 'Heart Disease / Prior Stent' },
    { id: 'asthma', label: t('condAsthma'), value: 'Asthma / Breathing Problem' },
    { id: 'thyroid', label: t('condThyroid'), value: 'Thyroid Disorder' },
    { id: 'kidney', label: t('condKidney'), value: 'Chronic Kidney Disease' },
    { id: 'none', label: t('condNone'), value: 'No chronic illness' }
  ];

  const commonAllergies = [
    'No Known Drug Allergies (NKDA)',
    'Penicillin / Amoxicillin',
    'Sulfa Drugs',
    'Aspirin / NSAIDs (Brufen)',
    'Contrast Dye'
  ];

  const commonMedsChips = [
    'Metformin (Sugar)',
    'Telmisartan / Amlodipine (BP)',
    'Aspirin / Clopidogrel',
    'Atorvastatin (Cholesterol)',
    'Thyroxine',
    'None / No regular meds'
  ];

  const toggleCondition = (val) => {
    let current = pastHistory.conditions || [];
    if (val === 'No chronic illness') {
      current = ['No chronic illness'];
    } else {
      current = current.filter(c => c !== 'No chronic illness');
      if (current.includes(val)) {
        current = current.filter(c => c !== val);
      } else {
        current = [...current, val];
      }
    }
    setPastHistory({ ...pastHistory, conditions: current });
  };

  const setAllergy = (val) => {
    setPastHistory({ ...pastHistory, allergies: val });
  };

  const addMedChip = (chip) => {
    const current = pastHistory.currentMeds || '';
    if (chip.startsWith('None')) {
      setPastHistory({ ...pastHistory, currentMeds: 'None' });
      return;
    }
    const cleanCurrent = current === 'None' ? '' : current;
    const newMeds = cleanCurrent ? `${cleanCurrent}, ${chip}` : chip;
    setPastHistory({ ...pastHistory, currentMeds: newMeds });
  };

  const handleReadAloud = () => {
    const speech = `${t('step3Title')}. ${t('step3Subtitle')}`;
    speakText(speech, lang);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
            {t('step')} 3 {t('of')} 6
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t('step3Title')}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-slate-400">
            {t('step3Subtitle')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReadAloud}
          className="shrink-0 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-medical-300 border border-slate-700 transition"
          title="Read Question Aloud"
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Conditions Checkboxes */}
      <div>
        <label className="block text-sm sm:text-base font-bold text-slate-200 mb-3">
          {t('conditionsLabel')}
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {chronicConditions.map((cond) => {
            const checked = (pastHistory.conditions || []).includes(cond.value);
            return (
              <button
                key={cond.id}
                type="button"
                onClick={() => toggleCondition(cond.value)}
                className={`p-4 rounded-2xl text-left font-medium border flex items-center gap-3 transition-all active:scale-[0.98] ${
                  checked
                    ? 'bg-medical-950/60 border-medical-500/80 text-white ring-1 ring-medical-400'
                    : 'bg-slate-900/70 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                }`}
              >
                <div className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 ${
                  checked ? 'bg-medical-500 border-medical-400 text-slate-950 font-black' : 'border-slate-600 bg-slate-800'
                }`}>
                  {checked && '✓'}
                </div>
                <span className="text-sm font-semibold">{cond.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Known Drug Allergies */}
      <div>
        <label className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-200 mb-2">
          <AlertTriangle className="w-4 h-4 text-amber-400" />
          <span>{t('allergiesLabel')}</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {commonAllergies.map((allergy) => {
            const isSelected = pastHistory.allergies === allergy;
            return (
              <button
                key={allergy}
                type="button"
                onClick={() => setAllergy(allergy)}
                className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition ${
                  isSelected
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                    : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-700'
                }`}
              >
                {allergy}
              </button>
            );
          })}
        </div>
      </div>

      {/* Current Daily Medications */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-200">
            <Pill className="w-4 h-4 text-medical-400" />
            <span>{t('medsLabel')}</span>
          </label>
          <VoiceButton
            label="Speak Meds"
            onSpeechResult={(val) => {
              const current = pastHistory.currentMeds || '';
              setPastHistory({ ...pastHistory, currentMeds: current ? `${current}, ${val}` : val });
            }}
          />
        </div>

        {/* Quick tap chips for elderly patients */}
        <div className="flex flex-wrap gap-2 mb-3">
          {commonMedsChips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => addMedChip(chip)}
              className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 border border-slate-700 hover:border-slate-600 transition"
            >
              + {chip}
            </button>
          ))}
        </div>

        <input
          type="text"
          value={pastHistory.currentMeds || ''}
          onChange={(e) => setPastHistory({ ...pastHistory, currentMeds: e.target.value })}
          placeholder={t('medsPlaceholder')}
          className="w-full rounded-2xl bg-slate-900 border border-slate-700 p-4 text-white placeholder-slate-500 focus:border-medical-400 focus:ring-2 focus:ring-medical-400/20 text-sm sm:text-base font-medium"
        />
      </div>
    </div>
  );
}
