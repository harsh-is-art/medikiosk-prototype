import React from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Heart, Wind, Utensils, Brain, Activity, Volume2 } from 'lucide-react';
import { speakText } from '../../services/voice';

export default function IntakeStep4ROS({ ros, setRos, onRosChange }) {
  const { lang, t } = useLanguage();

  const systems = [
    {
      key: 'cardiac',
      title: t('rosCardiac'),
      icon: Heart,
      color: 'text-rose-400',
      options: [
        { id: 'chest_pressure', label: t('symChestPainVal'), isHighRisk: true },
        { id: 'palpitations', label: 'Palpitations / Rapid heartbeat (घबराहट)' },
        { id: 'ankle_swelling', label: 'Swelling in ankles or legs (पैरों में सूजन)' }
      ]
    },
    {
      key: 'respiratory',
      title: t('rosResp'),
      icon: Wind,
      color: 'text-sky-400',
      options: [
        { id: 'resting_breathless', label: t('symBreathlessnessVal'), isHighRisk: true },
        { id: 'wheezing', label: 'Wheezing or whistling sounds (घरघराहट)' },
        { id: 'persistent_cough', label: t('symCoughVal') }
      ]
    },
    {
      key: 'gi',
      title: t('rosGI'),
      icon: Utensils,
      color: 'text-amber-400',
      options: [
        { id: 'heartburn', label: t('symAcidityVal') },
        { id: 'cramps', label: t('symAbdomenPainVal') },
        { id: 'constipation', label: 'Chronic constipation / Hard stool (कब्ज)' },
        { id: 'loose_motions', label: 'Loose motions / Diarrhea (दस्त)' }
      ]
    },
    {
      key: 'neuro',
      title: t('rosNeuro'),
      icon: Brain,
      color: 'text-purple-400',
      options: [
        { id: 'numbness', label: t('symNumbnessVal') },
        { id: 'dizziness', label: t('symDizzinessVal'), isHighRisk: true },
        { id: 'blurred_vision', label: 'Blurred or altered vision (धुंधलापन)' }
      ]
    },
    {
      key: 'musculoskeletal',
      title: t('rosMusculo'),
      icon: Activity,
      color: 'text-emerald-400',
      options: [
        { id: 'joint_stiffness', label: 'Morning joint stiffness >30 mins (अकड़न)' },
        { id: 'knee_pain', label: t('symJointPainVal') },
        { id: 'back_pain', label: 'Lower back or cervical pain (कमर/गर्दन दर्द)' }
      ]
    }
  ];

  const toggleItem = (systemKey, opt) => {
    const current = ros[systemKey] || [];
    const exists = current.includes(opt.id) || current.includes(opt.label);
    const updated = exists
      ? current.filter(i => i !== opt.id && i !== opt.label)
      : [...current, opt.id];

    const newRos = { ...ros, [systemKey]: updated };
    setRos(newRos);
    if (onRosChange) onRosChange(newRos);
  };

  const handleReadAloud = () => {
    const speech = `${t('step4Title')}. ${t('step4Subtitle')}`;
    speakText(speech, lang);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
            {t('step')} 4 {t('of')} 6
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t('step4Title')}
          </h2>
          <p className="mt-1 text-sm sm:text-base text-slate-400">
            {t('step4Subtitle')}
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

      {/* Systems Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {systems.map((sys) => {
          const Icon = sys.icon;
          const selectedItems = ros[sys.key] || [];

          return (
            <div
              key={sys.key}
              className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition"
            >
              <div className="flex items-center gap-2.5 mb-3.5 pb-2 border-b border-slate-800">
                <Icon className={`w-5 h-5 ${sys.color}`} />
                <h3 className="font-bold text-sm sm:text-base text-white">{sys.title}</h3>
                {selectedItems.length > 0 && (
                  <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-medical-950 text-medical-300 border border-medical-700 font-bold">
                    {selectedItems.length} selected
                  </span>
                )}
              </div>

              <div className="space-y-2">
                {sys.options.map((opt) => {
                  const isChecked = selectedItems.includes(opt.id) || selectedItems.includes(opt.label);
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => toggleItem(sys.key, opt)}
                      className={`w-full p-3 rounded-xl text-left text-xs sm:text-sm font-medium border flex items-center justify-between gap-2 transition active:scale-[0.99] ${
                        isChecked
                          ? 'bg-medical-950/60 border-medical-500/80 text-white font-semibold'
                          : 'bg-slate-950/50 hover:bg-slate-800/60 border-slate-800/80 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 text-[10px] ${
                          isChecked ? 'bg-medical-500 border-medical-400 text-slate-950 font-black' : 'border-slate-600 bg-slate-800'
                        }`}>
                          {isChecked && '✓'}
                        </div>
                        <span>{opt.label}</span>
                      </div>
                      {opt.isHighRisk && isChecked && (
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 shrink-0">
                          {t('priorityTag')}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
