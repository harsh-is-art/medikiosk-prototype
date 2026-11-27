import React, { useState, useEffect, Suspense, lazy } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Leaf, Flame, Sparkles, Wind, Droplets, Mountain, Volume2, Info, X, ShieldCheck, Activity } from 'lucide-react';
import { speakText } from '../../services/voice';
import { getAyurvedicInfo } from '../../data/ayurvedicReferenceData';

const AyurvedicBodyModal = lazy(() => import('./AyurvedicBodyModal'));

export default function IntakeStep5AYUSH({ ayushData, setAyushData, isAyushMode, setIsAyushMode }) {
  const { lang, t } = useLanguage();

  // Accordion state: only one open at a time per parameter group
  const [openPrakritiInfo, setOpenPrakritiInfo] = useState(null);
  const [openAgniInfo, setOpenAgniInfo] = useState(null);
  const [openKoshthaInfo, setOpenKoshthaInfo] = useState(null);
  const [openDashaInfo, setOpenDashaInfo] = useState(null);

  // 3D Interactive Body Model modal state
  const [active3DModelOption, setActive3DModelOption] = useState(null);

  const prakritiOptions = [
    {
      id: 'vata',
      name: t('prakritiVata'),
      desc: t('prakritiVataDesc'),
      icon: Wind,
      color: 'border-sky-500/50 bg-sky-950/30 text-sky-300'
    },
    {
      id: 'pitta',
      name: t('prakritiPitta'),
      desc: t('prakritiPittaDesc'),
      icon: Flame,
      color: 'border-amber-500/50 bg-amber-950/30 text-amber-300'
    },
    {
      id: 'kapha',
      name: t('prakritiKapha'),
      desc: t('prakritiKaphaDesc'),
      icon: Mountain,
      color: 'border-emerald-500/50 bg-emerald-950/30 text-emerald-300'
    },
    {
      id: 'vata_pitta',
      name: t('prakritiVataPitta'),
      desc: t('prakritiVataPittaDesc'),
      icon: Sparkles,
      color: 'border-purple-500/50 bg-purple-950/30 text-purple-300'
    },
    {
      id: 'pitta_kapha',
      name: t('prakritiPittaKapha'),
      desc: t('prakritiPittaKaphaDesc'),
      icon: Droplets,
      color: 'border-teal-500/50 bg-teal-950/30 text-teal-300'
    },
    {
      id: 'tridosha',
      name: t('prakritiTridosha'),
      desc: t('prakritiTridoshaDesc'),
      icon: Leaf,
      color: 'border-blue-500/50 bg-blue-950/30 text-blue-300'
    }
  ];

  const agniLevels = [
    { level: 1, id: 'mandagni', name: t('agniMandagni'), desc: t('agniMandagniDesc') },
    { level: 2, id: 'vishamagni', name: t('agniVishamagni'), desc: t('agniVishamagniDesc') },
    { level: 3, id: 'tikshnagni', name: t('agniTikshnagni'), desc: t('agniTikshnagniDesc') },
    { level: 4, id: 'samagni', name: t('agniSamagni'), desc: t('agniSamagniDesc') }
  ];

  const koshthaOptions = [
    { id: 'krura', name: t('koshthaKrura'), desc: t('koshthaKruraDesc') },
    { id: 'madhyama', name: t('koshthaMadhyama'), desc: t('koshthaMadhyamaDesc') },
    { id: 'mridu', name: t('koshthaMridu'), desc: t('koshthaMriduDesc') }
  ];

  // Keep display strings updated if language toggles mid-session
  useEffect(() => {
    let updated = false;
    const next = { ...ayushData };

    if (ayushData.prakritiId) {
      const p = prakritiOptions.find(o => o.id === ayushData.prakritiId);
      if (p && p.name !== ayushData.prakriti) {
        next.prakriti = p.name;
        updated = true;
      }
    }
    if (ayushData.agniLevel) {
      const a = agniLevels.find(o => o.level === ayushData.agniLevel);
      if (a && a.name !== ayushData.agni) {
        next.agni = a.name;
        updated = true;
      }
    }
    if (ayushData.koshthaId) {
      const k = koshthaOptions.find(o => o.id === ayushData.koshthaId);
      if (k && k.name !== ayushData.koshtha) {
        next.koshtha = k.name;
        updated = true;
      }
    }

    if (updated) {
      setAyushData(next);
    }
  }, [lang]);

  const handleToggleAyush = (enabled) => {
    setIsAyushMode(enabled);
    setAyushData({
      ...ayushData,
      enabled: enabled
    });
  };

  const handleReadAloud = () => {
    const speech = `${t('ayushModeLabel')}. ${t('prakritiTitle')}. ${t('agniTitle')}`;
    speakText(speech, lang);
  };

  // Reusable patient-friendly symptom dropdown renderer
  const renderInfoDropdown = (optionId, onClose) => {
    const info = getAyurvedicInfo(optionId, lang, t);
    if (!info) return null;

    return (
      <div
        onClick={(e) => e.stopPropagation()}
        className="mt-3 p-3.5 rounded-xl bg-slate-950/95 border border-teal-500/40 shadow-2xl space-y-2 text-left animate-in fade-in zoom-in-95 duration-150 relative z-20 cursor-default"
      >
        <div className="flex items-center justify-between pb-1.5 border-b border-slate-800 gap-2">
          <span className="text-[11px] font-bold text-teal-300 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-teal-400 shrink-0" />
            <span>{t('ayushAssociatedHeading')}</span>
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition shrink-0"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <ul className="space-y-1.5 py-1">
          {info.symptoms.map((symptom, idx) => (
            <li key={idx} className="flex items-start gap-2 text-slate-200 text-[11px] leading-relaxed">
              <span className="text-teal-400 font-bold shrink-0 mt-0.5">•</span>
              <span>{symptom}</span>
            </li>
          ))}
        </ul>

        <div className="pt-2 border-t border-slate-800/80 flex items-start gap-1.5 text-[10px] text-slate-400 italic">
          <ShieldCheck className="w-3 h-3 text-teal-400 shrink-0 mt-0.5" />
          <span>{t('ayushDisclaimer')}</span>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="inline-block text-xs font-bold uppercase tracking-wider text-teal-400 mb-1">
            {t('step')} 5 {t('of')} 6 • {t('ayushDept')}
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <Leaf className="w-7 h-7 text-teal-400" />
            <span>{t('ayushModeLabel')}</span>
          </h2>
          <p className="mt-1 text-sm sm:text-base text-slate-400">
            {t('ayushModeDesc')}
          </p>
        </div>

        <button
          type="button"
          onClick={handleReadAloud}
          className="shrink-0 p-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 border border-slate-700 transition"
          title={t('readAudio')}
        >
          <Volume2 className="w-5 h-5" />
        </button>
      </div>

      {/* Main Mode Toggle Switch */}
      <div className="p-5 rounded-3xl bg-teal-950/40 border border-teal-800/60 shadow-inner flex items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-white text-base sm:text-lg">
              {t('ayushModeLabel')}
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40">
              {isAyushMode ? 'Active' : 'Disabled'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-teal-200/80 mt-1">
            {t('ayushModeDesc')}
          </p>
        </div>

        <label className="relative inline-flex items-center cursor-pointer shrink-0">
          <input
            type="checkbox"
            checked={isAyushMode}
            onChange={(e) => handleToggleAyush(e.target.checked)}
            className="sr-only peer"
          />
          <div className="w-14 h-8 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[4px] after:left-[4px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-teal-500"></div>
        </label>
      </div>

      {/* If AYUSH Mode is OFF: show prompt */}
      {!isAyushMode ? (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center">
          <Leaf className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h3 className="font-bold text-lg text-slate-300">
            {t('ayushDept')}
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto mt-1 mb-4">
            {t('ayushModeDesc')}
          </p>
          <button
            type="button"
            onClick={() => handleToggleAyush(true)}
            className="px-5 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-sm transition"
          >
            {t('ayushModeLabel')}
          </button>
        </div>
      ) : (
        <div className="space-y-8 animate-fadeIn">
          {/* Parameter 1: Prakriti Selector */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm sm:text-base font-bold text-slate-200">
                1. {t('prakritiTitle')}
              </label>
              <span className="text-xs font-semibold text-teal-400">
                Selected: {ayushData.prakriti || 'Vata-Pitta'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {prakritiOptions.map((opt) => {
                const isSelected = ayushData.prakritiId === opt.id || ayushData.prakriti === opt.name;
                const isInfoOpen = openPrakritiInfo === opt.id;
                const Icon = opt.icon;
                return (
                  <div
                    key={opt.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setAyushData({ ...ayushData, prakritiId: opt.id, prakriti: opt.name })}
                    className={`p-4 rounded-2xl text-left border transition-all active:scale-[0.99] flex flex-col justify-between min-h-[8.5rem] h-auto cursor-pointer select-none ${
                      isSelected
                        ? 'bg-teal-950/70 border-teal-400 text-white shadow-lg ring-2 ring-teal-400'
                        : 'bg-slate-900/80 hover:bg-slate-800/90 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <div className="flex items-center gap-2">
                          <Icon className="w-5 h-5 text-teal-400 shrink-0" />
                          <span className="font-bold text-sm sm:text-base text-white">{opt.name}</span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isSelected && (
                            <span className="w-5 h-5 rounded-full bg-teal-500 text-slate-950 flex items-center justify-center text-xs font-black">
                              ✓
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActive3DModelOption(opt.id);
                            }}
                            title={t('viewOnBody') || 'View on 3D Body'}
                            className="p-1.5 rounded-lg border transition bg-slate-800/90 hover:bg-slate-700 text-teal-400 border-slate-700 hover:border-teal-500"
                          >
                            <Activity className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenPrakritiInfo(prev => prev === opt.id ? null : opt.id);
                            }}
                            title="View classical symptoms"
                            className={`p-1.5 rounded-lg border transition ${
                              isInfoOpen
                                ? 'bg-teal-500 text-slate-950 border-teal-300 ring-2 ring-teal-300'
                                : 'bg-slate-800/90 hover:bg-slate-700 text-teal-400 border-slate-700 hover:border-teal-500'
                            }`}
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 leading-snug">
                        {opt.desc}
                      </p>
                    </div>

                    {isInfoOpen && renderInfoDropdown(opt.id, () => setOpenPrakritiInfo(null))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Parameter 2: Agni (Digestive Fire) Slider / Selector */}
          <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <label className="flex items-center gap-2 text-sm sm:text-base font-bold text-slate-200">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>2. {t('agniTitle')}</span>
              </label>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-amber-950 text-amber-300 border border-amber-800">
                {ayushData.agni || agniLevels[1].name}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {agniLevels.map((item) => {
                const isSelected = ayushData.agniLevel === item.level || (ayushData.agni || agniLevels[1].name) === item.name;
                const isInfoOpen = openAgniInfo === item.id;
                return (
                  <div
                    key={item.level}
                    role="button"
                    tabIndex={0}
                    onClick={() => setAyushData({ ...ayushData, agniLevel: item.level, agni: item.name })}
                    className={`p-3.5 rounded-2xl text-left border transition active:scale-[0.99] min-h-[7rem] h-auto flex flex-col justify-between cursor-pointer select-none ${
                      isSelected
                        ? 'bg-amber-950/60 border-amber-400 text-white ring-2 ring-amber-400 shadow-md'
                        : 'bg-slate-950/60 hover:bg-slate-800/80 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <span className="block font-bold text-xs sm:text-sm text-white">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActive3DModelOption(item.id);
                            }}
                            title={t('viewOnBody') || 'View on 3D Body'}
                            className="p-1 rounded-lg border transition bg-slate-800/90 hover:bg-slate-700 text-amber-400 border-slate-700 hover:border-amber-400"
                          >
                            <Activity className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenAgniInfo(prev => prev === item.id ? null : item.id);
                            }}
                            title="View classical symptoms"
                            className={`p-1 rounded-lg border transition shrink-0 ${
                              isInfoOpen
                                ? 'bg-amber-400 text-slate-950 border-amber-300 ring-2 ring-amber-300'
                                : 'bg-slate-800/90 hover:bg-slate-700 text-amber-400 border-slate-700 hover:border-amber-400'
                            }`}
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-400 leading-tight block">
                        {item.desc}
                      </span>
                    </div>

                    {isInfoOpen && renderInfoDropdown(item.id, () => setOpenAgniInfo(null))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Parameter 3: Koshtha (Bowel Pattern) */}
          <div>
            <label className="block text-sm sm:text-base font-bold text-slate-200 mb-3">
              3. {t('koshthaTitle')}
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {koshthaOptions.map((opt) => {
                const isSelected = ayushData.koshthaId === opt.id || (ayushData.koshtha || koshthaOptions[1].name) === opt.name;
                const isInfoOpen = openKoshthaInfo === opt.id;
                return (
                  <div
                    key={opt.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setAyushData({ ...ayushData, koshthaId: opt.id, koshtha: opt.name })}
                    className={`p-4 rounded-2xl text-left border transition active:scale-[0.99] min-h-[7.5rem] h-auto flex flex-col justify-between cursor-pointer select-none ${
                      isSelected
                        ? 'bg-teal-950/70 border-teal-400 text-white ring-2 ring-teal-400 shadow-md'
                        : 'bg-slate-900/70 hover:bg-slate-800 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1 gap-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-sm sm:text-base text-white">{opt.name}</span>
                          {isSelected && <span className="text-teal-400 font-bold">✓</span>}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActive3DModelOption(opt.id);
                            }}
                            title={t('viewOnBody') || 'View on 3D Body'}
                            className="p-1.5 rounded-lg border transition bg-slate-800/90 hover:bg-slate-700 text-teal-400 border-slate-700 hover:border-teal-500"
                          >
                            <Activity className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenKoshthaInfo(prev => prev === opt.id ? null : opt.id);
                            }}
                            title="View classical symptoms"
                            className={`p-1.5 rounded-lg border transition shrink-0 ${
                              isInfoOpen
                                ? 'bg-teal-500 text-slate-950 border-teal-300 ring-2 ring-teal-300'
                                : 'bg-slate-800/90 hover:bg-slate-700 text-teal-400 border-slate-700 hover:border-teal-400'
                            }`}
                          >
                            <Info className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400">{opt.desc}</p>
                    </div>

                    {isInfoOpen && renderInfoDropdown(opt.id, () => setOpenKoshthaInfo(null))}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Parameter 4: Dashavidha Pariksha Indicators */}
          <div className="p-5 rounded-3xl bg-slate-900/60 border border-slate-800">
            <h4 className="text-sm font-bold text-slate-200 mb-4 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-teal-400" />
              <span>4. {t('dashaTitle')}</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Bala */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-400">
                    {t('balaLabel')}
                  </label>
                  <span className="text-[11px] text-teal-400 font-medium truncate max-w-[120px]">
                    {ayushData.dashavidha?.bala || 'Madhyama (Medium)'}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {[
                    { id: 'bala_pravara', key: 'Pravara (High)', label: 'Pravara' },
                    { id: 'bala_madhyama', key: 'Madhyama (Medium)', label: 'Madhyama' },
                    { id: 'bala_avara', key: 'Avara (Low)', label: 'Avara' }
                  ].map((b) => {
                    const isSelected = (ayushData.dashavidha?.bala || 'Madhyama (Medium)') === b.key;
                    const isInfoOpen = openDashaInfo === b.id;
                    return (
                      <div
                        key={b.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setAyushData({
                          ...ayushData,
                          dashavidha: { ...(ayushData.dashavidha || {}), bala: b.key }
                        })}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-between gap-1 select-none ${
                          isSelected
                            ? 'bg-teal-600 text-white border-teal-400 shadow-md'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <span className="truncate">{b.label}</span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActive3DModelOption(b.id);
                            }}
                            title={t('viewOnBody') || 'View on 3D Body'}
                            className="p-0.5 rounded transition shrink-0 text-teal-300 hover:text-white hover:bg-slate-700/80"
                          >
                            <Activity className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDashaInfo(prev => prev === b.id ? null : b.id);
                            }}
                            title="View symptoms"
                            className={`p-0.5 rounded transition shrink-0 ${
                              isInfoOpen
                                ? 'bg-white text-teal-900 ring-1 ring-white'
                                : 'text-teal-300 hover:text-white hover:bg-slate-700/80'
                            }`}
                          >
                            <Info className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {openDashaInfo?.startsWith('bala_') && renderInfoDropdown(openDashaInfo, () => setOpenDashaInfo(null))}
              </div>

              {/* Satmya */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-400">
                    {t('satmyaLabel')}
                  </label>
                  <span className="text-[11px] text-teal-400 font-medium truncate max-w-[120px]">
                    {ayushData.dashavidha?.satmya || 'Madhyama (Mixed)'}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {[
                    { id: 'satmya_pravara', key: 'Pravara (Good)', label: 'Pravara' },
                    { id: 'satmya_madhyama', key: 'Madhyama (Mixed)', label: 'Madhyama' },
                    { id: 'satmya_avara', key: 'Avara (Poor)', label: 'Avara' }
                  ].map((s) => {
                    const isSelected = (ayushData.dashavidha?.satmya || 'Madhyama (Mixed)') === s.key;
                    const isInfoOpen = openDashaInfo === s.id;
                    return (
                      <div
                        key={s.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setAyushData({
                          ...ayushData,
                          dashavidha: { ...(ayushData.dashavidha || {}), satmya: s.key }
                        })}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-between gap-1 select-none ${
                          isSelected
                            ? 'bg-teal-600 text-white border-teal-400 shadow-md'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <span className="truncate">{s.label}</span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActive3DModelOption(s.id);
                            }}
                            title={t('viewOnBody') || 'View on 3D Body'}
                            className="p-0.5 rounded transition shrink-0 text-teal-300 hover:text-white hover:bg-slate-700/80"
                          >
                            <Activity className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDashaInfo(prev => prev === s.id ? null : s.id);
                            }}
                            title="View symptoms"
                            className={`p-0.5 rounded transition shrink-0 ${
                              isInfoOpen
                                ? 'bg-white text-teal-900 ring-1 ring-white'
                                : 'text-teal-300 hover:text-white hover:bg-slate-700/80'
                            }`}
                          >
                            <Info className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {openDashaInfo?.startsWith('satmya_') && renderInfoDropdown(openDashaInfo, () => setOpenDashaInfo(null))}
              </div>

              {/* Nidra */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="block text-xs font-semibold text-slate-400">
                    {t('nidraLabel')}
                  </label>
                  <span className="text-[11px] text-teal-400 font-medium truncate max-w-[120px]">
                    {ayushData.dashavidha?.nidra || 'Sukha (Restful)'}
                  </span>
                </div>
                <div className="flex gap-1.5">
                  {[
                    { id: 'nidra_sukha', key: 'Sukha (Restful)', label: 'Sukha' },
                    { id: 'nidra_alpa', key: 'Alpa (Disturbed)', label: 'Alpa' },
                    { id: 'nidra_ati', key: 'Ati (Excessive)', label: 'Ati' }
                  ].map((n) => {
                    const isSelected = (ayushData.dashavidha?.nidra || 'Sukha (Restful)') === n.key;
                    const isInfoOpen = openDashaInfo === n.id;
                    return (
                      <div
                        key={n.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setAyushData({
                          ...ayushData,
                          dashavidha: { ...(ayushData.dashavidha || {}), nidra: n.key }
                        })}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold border transition cursor-pointer flex items-center justify-between gap-1 select-none ${
                          isSelected
                            ? 'bg-teal-600 text-white border-teal-400 shadow-md'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <span className="truncate">{n.label}</span>
                        <div className="flex items-center gap-0.5 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setActive3DModelOption(n.id);
                            }}
                            title={t('viewOnBody') || 'View on 3D Body'}
                            className="p-0.5 rounded transition shrink-0 text-teal-300 hover:text-white hover:bg-slate-700/80"
                          >
                            <Activity className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenDashaInfo(prev => prev === n.id ? null : n.id);
                            }}
                            title="View symptoms"
                            className={`p-0.5 rounded transition shrink-0 ${
                              isInfoOpen
                                ? 'bg-white text-teal-900 ring-1 ring-white'
                                : 'text-teal-300 hover:text-white hover:bg-slate-700/80'
                            }`}
                          >
                            <Info className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {openDashaInfo?.startsWith('nidra_') && renderInfoDropdown(openDashaInfo, () => setOpenDashaInfo(null))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3D Body Model Modal (Lazy Loaded on demand) */}
      {active3DModelOption && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-150">
              <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-slate-900 border border-teal-500/30 text-teal-300 shadow-2xl">
                <div className="w-8 h-8 border-2 border-teal-400 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs font-bold uppercase tracking-wider">Loading 3D Anatomy Model...</span>
              </div>
            </div>
          }
        >
          <AyurvedicBodyModal
            optionId={active3DModelOption}
            onClose={() => setActive3DModelOption(null)}
          />
        </Suspense>
      )}
    </div>
  );
}
