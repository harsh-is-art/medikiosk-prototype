import React, { useState } from 'react';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { startSpeechRecognition, isSpeechRecognitionSupported } from '../../services/voice';
import { useLanguage } from '../../context/LanguageContext';

export default function VoiceButton({ onSpeechResult, label }) {
  const { lang, t } = useLanguage();
  const [isListening, setIsListening] = useState(false);
  const [recognitionInstance, setRecognitionInstance] = useState(null);

  const isSupported = isSpeechRecognitionSupported();

  const handleToggle = () => {
    if (!isSupported) {
      alert('Web Speech API is not supported in this browser. Please use keyboard or touch input.');
      return;
    }

    if (isListening) {
      if (recognitionInstance) {
        recognitionInstance.stop();
      }
      setIsListening(false);
      setRecognitionInstance(null);
    } else {
      setIsListening(true);
      const instance = startSpeechRecognition({
        lang: lang,
        onResult: (text, isFinal) => {
          if (onSpeechResult) onSpeechResult(text);
        },
        onError: (err) => {
          console.warn('Speech error:', err);
          setIsListening(false);
          setRecognitionInstance(null);
        },
        onEnd: () => {
          setIsListening(false);
          setRecognitionInstance(null);
        }
      });
      setRecognitionInstance(instance);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 border select-none ${
        isListening
          ? 'bg-rose-600 hover:bg-rose-700 text-white border-rose-400 shadow-lg shadow-rose-600/30 animate-pulse'
          : 'bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700 hover:text-white'
      }`}
      title={isListening ? 'Click to stop listening' : 'Click to speak via Web Speech API'}
    >
      {isListening ? (
        <>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            <Mic className="w-4 h-4 text-white" />
          </span>
          <span className="font-bold">{t('listening')}</span>
        </>
      ) : (
        <>
          <Mic className="w-4 h-4 text-medical-400" />
          <span>{label || t('voiceHint')}</span>
        </>
      )}
    </button>
  );
}
