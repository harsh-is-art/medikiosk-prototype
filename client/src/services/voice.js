/**
 * BCP-47 language tag map for Indian languages supported by MediKiosk.
 * Note: Voice recognition accuracy for regional languages may vary based on browser support,
 * since this is a demo-level Web Speech API implementation, not Bhashini.
 */
export const BCP47_LANGUAGE_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  bn: 'bn-IN',
  mr: 'mr-IN',
  te: 'te-IN',
  ta: 'ta-IN',
  gu: 'gu-IN',
  ur: 'ur-IN',
  kn: 'kn-IN',
  or: 'or-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  as: 'as-IN'
};

export function getBCP47Code(lang = 'en') {
  return BCP47_LANGUAGE_MAP[lang] || lang || 'en-IN';
}

export function isSpeechRecognitionSupported() {
  return typeof window !== 'undefined' &&
    Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function startSpeechRecognition({ onResult, onError, onEnd, lang = 'en' }) {
  if (!isSpeechRecognitionSupported()) {
    if (onError) onError('Speech recognition is not supported in this browser.');
    return null;
  }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();

  recognition.lang = getBCP47Code(lang);
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    let interimTranscript = '';
    let finalTranscript = '';

    for (let i = event.resultIndex; i < event.results.length; ++i) {
      if (event.results[i].isFinal) {
        finalTranscript += event.results[i][0].transcript;
      } else {
        interimTranscript += event.results[i][0].transcript;
      }
    }

    const text = finalTranscript || interimTranscript;
    if (onResult && text) {
      onResult(text, Boolean(finalTranscript));
    }
  };

  recognition.onerror = (event) => {
    console.warn('[SpeechRecognition] error:', event.error);
    if (onError) onError(event.error);
  };

  recognition.onend = () => {
    if (onEnd) onEnd();
  };

  try {
    recognition.start();
    return recognition;
  } catch (err) {
    console.warn('[SpeechRecognition] failed to start:', err);
    if (onError) onError(err.message);
    return null;
  }
}

/**
 * Text-to-speech synthesizer for elderly / low-literacy users
 */
export function speakText(text, lang = 'en') {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;

  try {
    window.speechSynthesis.cancel(); // Stop prior speech
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getBCP47Code(lang);
    utterance.rate = 0.95; // slightly slower for elderly clarity
    utterance.pitch = 1.0;
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('[SpeechSynthesis] speak failed:', err);
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}
