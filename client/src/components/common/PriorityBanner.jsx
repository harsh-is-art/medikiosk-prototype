import React, { useEffect } from 'react';
import { AlertOctagon, BellRing, PhoneCall, ShieldAlert } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export default function PriorityBanner({ redFlagInfo, onDismiss }) {
  const { lang, t } = useLanguage();

  if (!redFlagInfo || !redFlagInfo.isRedFlag) return null;

  return (
    <div className="w-full bg-gradient-to-r from-red-600 via-rose-600 to-red-700 text-white shadow-2xl border-b-4 border-red-900 animate-pulse-fast emergency-glow z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-center md:text-left">
          <div className="w-10 h-10 rounded-full bg-white text-red-600 flex items-center justify-center shrink-0 shadow-lg animate-bounce">
            <AlertOctagon className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="font-black text-sm sm:text-base tracking-wide uppercase bg-red-950/80 px-2.5 py-0.5 rounded border border-red-400">
                {t('redFlagAlertTitle')}
              </span>
              <span className="inline-flex items-center gap-1 text-xs font-bold bg-white/20 px-2 py-0.5 rounded-full">
                <BellRing className="w-3 h-3 animate-spin" />
                <span>Priority Triage Active</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-red-100 mt-1 max-w-3xl">
              {redFlagInfo.reason || t('redFlagAlertDesc')}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-950/70 border border-red-300/40 text-xs font-bold tracking-wide">
            <PhoneCall className="w-3.5 h-3.5 text-yellow-300 animate-pulse" />
            <span>Room 1 Triage Bay</span>
          </div>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="text-xs font-semibold px-2.5 py-1 rounded bg-white/20 hover:bg-white/30 text-white transition"
            >
              Dismiss
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
