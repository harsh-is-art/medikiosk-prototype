/**
 * Client-side immediate red-flag detection engine
 * Evaluates intake fields instantaneously as the patient taps or speaks answers.
 */
export function checkRedFlags(intakeState) {
  const complaint = (intakeState.chiefComplaint || '').toLowerCase();
  const severity = Number(intakeState.severity || 0);
  const assoc = (intakeState.associatedSymptoms || []).map(s => s.toLowerCase());
  const ros = intakeState.ros || {};
  const cardiacROS = (ros.cardiac || []).map(s => s.toLowerCase());
  const respROS = (ros.respiratory || []).map(s => s.toLowerCase());

  // Cardiac Emergency Triggers (Chest Pain / Tightness)
  const cardiacKeywords = [
    'chest pain', 'chest tightness', 'heart attack', 'angina', 'crushing chest', 'pressure in chest',
    'सीने में दर्द', 'सीने में जकड़न', 'दिल का दौरा', 'सीने में भारीपन',
    'বুকে তীব্র ব্যথা', 'বুকে ব্যথা', 'छातीत तीव्र वेदना', 'छातीत वेदना',
    'ఛాతీలో తీవ్రమైన నొప్పి', 'ఛాతీలో నొప్పి', 'நெஞ்சில் கடுமையான வலி', 'நெஞ்சில் வலி',
    'છાતીમાં તીવ્ર દુખાવો', 'છાતીમાં દુખાવો', 'سینے میں شدید درد', 'سینے میں درد',
    'ಎದೆಯಲ್ಲಿ ತೀವ್ರ ನೋವು', 'ಎದೆಯಲ್ಲಿ ನೋವು', 'ଛାତିରେ ଭୀଷଣ ଯନ୍ତ୍ରଣା', 'ଛାତିରେ ଯନ୍ତ୍ରଣା',
    'നെഞ്ചിൽ കഠിനമായ വേദന', 'നെഞ്ചിൽ വേദന', 'ਛਾਤੀ ਵਿੱਚ ਤੇਜ਼ ਦਰਦ', 'ਛਾਤੀ ਵਿੱਚ ਦਰਦ',
    'বুকুত তীব্ৰ বিষ', 'বুকুত বিষ'
  ];
  const hasCardiacKeyword = cardiacKeywords.some(kw => complaint.includes(kw)) ||
    cardiacROS.some(s => s.includes('chest') || s.includes('retrosternal') || s.includes('pressure')) ||
    assoc.some(s => s.includes('chest'));

  if (hasCardiacKeyword) {
    const isEscalated = severity >= 7 || assoc.includes('profuse sweating') || assoc.includes('sweating') || assoc.includes('dizziness') || assoc.includes('shortness of breath');
    return {
      isRedFlag: true,
      alertType: 'cardiac',
      title: '🚨 CRITICAL: CARDIAC EMERGENCY / CHEST PAIN DETECTED',
      reason: isEscalated
        ? 'CRITICAL: Acute retrosternal chest pain with diaphoresis, dyspnea or high severity. High suspicion of Acute Coronary Syndrome (ACS/STEMI). Immediate 12-lead ECG, oxygenation and triage nurse alert.'
        : 'URGENT: Acute chest pain / tightness reported. Immediate priority triage: ECG and nurse bedside evaluation required.'
    };
  }

  // Respiratory Failure / Severe Dyspnea Triggers
  const respKeywords = [
    'breathlessness', 'shortness of breath', 'unable to breathe', 'gasping', 'choking',
    'सांस फूलना', 'सांस लेने में तकलीफ', 'दम घुटना',
    'শ্বাসকষ্ট', 'श्वास घेण्यास त्रास', 'ఆయాసం', 'மூச்சுத்திணறல்',
    'શ્વાસ લેવામાં તકલીફ', 'سانس لینے میں شدید تکلیف', 'سانس پھولنا',
    'ಉಸಿರಾಟದ ತೊಂದರೆ', 'ଶ୍ୱାସକଷ୍ଟ', 'ശ്വാസതടസ്സം', 'ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼',
    'উশাহ লোৱাত কষ্ট'
  ];
  const hasRespKeyword = respKeywords.some(kw => complaint.includes(kw)) ||
    respROS.some(s => s.includes('resting') || s.includes('breathless'));

  if (hasRespKeyword) {
    return {
      isRedFlag: true,
      alertType: 'respiratory',
      title: '🚨 CRITICAL: ACUTE RESPIRATORY DISTRESS DETECTED',
      reason: 'Patient reports acute shortness of breath or resting respiratory compromise. Immediate SpO2 pulse oximetry, airway check and oxygenation support required.'
    };
  }

  // Acute Hemorrhage / Heavy Bleeding
  const bleedKeywords = ['heavy bleeding', 'bleeding', 'vomiting blood', 'blood in cough', 'खून बहना', 'खून की उल्टी'];
  if (bleedKeywords.some(kw => complaint.includes(kw))) {
    return {
      isRedFlag: true,
      alertType: 'hemorrhage',
      title: '🚨 CRITICAL: ACUTE HEMORRHAGE / BLEEDING ALERT',
      reason: 'Active or heavy blood loss reported. Immediate hemodynamic stabilization and urgent surgical/medical triage required.'
    };
  }

  // Neurological / Syncope / Stroke
  const neuroKeywords = [
    'unconscious', 'loss of consciousness', 'fainting', 'syncope', 'slurred speech', 'facial drooping', 'paralysis',
    'बेहोशी', 'चक्कर खाकर गिरना', 'पक्षाघात'
  ];
  if (neuroKeywords.some(kw => complaint.includes(kw))) {
    return {
      isRedFlag: true,
      alertType: 'neurological',
      title: '🚨 CRITICAL: LOSS OF CONSCIOUSNESS / ACUTE NEURO ALERT',
      reason: 'Reported syncope or acute neurological deficit. Immediate GCS assessment, airway protection, and stroke protocol activation.'
    };
  }

  // Extreme Pain Scale (9 or 10)
  if (severity >= 9) {
    return {
      isRedFlag: true,
      alertType: 'critical-pain',
      title: '🚨 PRIORITY: UNBEARABLE PAIN CRISIS (Score 9-10/10)',
      reason: 'Extreme pain severity indicated (Score 9-10/10). Patient requires immediate bedside triage nurse evaluation and analgesia assessment.'
    };
  }

  return {
    isRedFlag: false,
    alertType: null,
    title: '',
    reason: null
  };
}
