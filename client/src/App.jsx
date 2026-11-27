import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { useLanguage } from './context/LanguageContext';
import { useAuth } from './context/AuthContext';
import Header from './components/common/Header';
import PriorityBanner from './components/common/PriorityBanner';
import AIScribeLoader from './components/common/AIScribeLoader';
import ParticleBackground3D from './components/common/ParticleBackground3D';
import LoginPage from './components/auth/LoginPage';
import KioskLanding from './components/kiosk/KioskLanding';
import IntakeStep1Complaint from './components/kiosk/IntakeStep1Complaint';
import IntakeStep2HPI from './components/kiosk/IntakeStep2HPI';
import IntakeStep3PastHistory from './components/kiosk/IntakeStep3PastHistory';
import IntakeStep4ROS from './components/kiosk/IntakeStep4ROS';
import IntakeStep5AYUSH from './components/kiosk/IntakeStep5AYUSH';
import IntakeStep6DocScan from './components/kiosk/IntakeStep6DocScan';
import IntakeConfirmation from './components/kiosk/IntakeConfirmation';
import UrgentCareNotice from './components/kiosk/UrgentCareNotice';
import DoctorDashboard from './components/doctor/DoctorDashboard';
import { checkRedFlags } from './services/redFlags';
import { submitIntake, fetchPatients, fetchStats } from './services/api';
import { ArrowLeft, ArrowRight, CheckCircle, RefreshCw, AlertOctagon, Layers } from 'lucide-react';

const ArchitectureModal = lazy(() => import('./components/common/ArchitectureModal'));

export default function App() {
  const { lang, t } = useLanguage();
  const { user, isAuthenticated, isDoctor, isNurse, isPatient } = useAuth();

  const [currentView, setCurrentView] = useState(() => {
    try {
      const saved = localStorage.getItem('medikiosk_user');
      if (saved) {
        const u = JSON.parse(saved);
        if (u.role === 'doctor' || u.role === 'nurse') return 'doctor';
        if (u.role === 'patient') return 'kiosk';
      }
    } catch (e) {}
    return 'kiosk';
  });
  const [kioskStep, setKioskStep] = useState(0); // 0: Landing, 1-6: Intake Steps, 7: Confirmation
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sessionResult, setSessionResult] = useState(null);
  const [redFlagCount, setRedFlagCount] = useState(1);
  const [waitingCount, setWaitingCount] = useState(4);
  const [isArchitectureOpen, setIsArchitectureOpen] = useState(false);
  const [doctorAutoSelectPatientId, setDoctorAutoSelectPatientId] = useState(null);
  const [redirectReason, setRedirectReason] = useState(null);
  const [isUrgentInterrupt, setIsUrgentInterrupt] = useState(false);
  const [interruptedAtStep, setInterruptedAtStep] = useState(1);
  const [urgentSession, setUrgentSession] = useState(null);
  const [staffOverrideActive, setStaffOverrideActive] = useState(false);

  // Patient Demographic State
  const [patient, setPatient] = useState({
    name: "Ramesh Kumar",
    abhaId: "14-5521-9874-3210",
    age: 58,
    gender: "Male",
    phone: "+91 98765 43210",
    address: "New Delhi"
  });

  // Sync patient info from authenticated patient user
  useEffect(() => {
    if (user && user.role === 'patient') {
      setPatient(prev => ({
        ...prev,
        name: user.name || prev.name,
        abhaId: user.abhaId || prev.abhaId,
        age: user.age || prev.age,
        gender: user.gender || prev.gender
      }));
    }
  }, [user]);

  // Intake Questionnaire State
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [hpi, setHpi] = useState({
    duration: '<2 days',
    severity: 5,
    associatedSymptoms: []
  });
  const [pastHistory, setPastHistory] = useState({
    conditions: [],
    allergies: 'No Known Drug Allergies (NKDA)',
    currentMeds: ''
  });
  const [ros, setRos] = useState({
    cardiac: [],
    respiratory: [],
    gi: [],
    neuro: [],
    musculoskeletal: []
  });
  const [isAyushMode, setIsAyushMode] = useState(true);
  const [ayushData, setAyushData] = useState({
    enabled: true,
    prakriti: 'Vata-Pitta (Dual Dosha)',
    agni: 'Mandagni (Sluggish)',
    koshtha: 'Krura (Constipation Tendency)',
    dashavidha: {
      bala: 'Madhyama (Medium)',
      satmya: 'Madhyama (Mixed)',
      nidra: 'Alpa (Disturbed)'
    }
  });
  const [ocrData, setOcrData] = useState({
    hasDocument: false,
    fileName: null,
    extractedText: ''
  });

  // Real-time Red-Flag Evaluation
  const [activeRedFlag, setActiveRedFlag] = useState({
    isRedFlag: false,
    reason: null
  });

  // Periodic stats refresh for live header counters
  // Periodic stats refresh for live header counters, paused when tab is in background
  useEffect(() => {
    const updateHeaderStats = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      fetchStats()
        .then(stats => {
          if (stats) {
            setRedFlagCount(stats.redFlags || 0);
            setWaitingCount(stats.waiting || 0);
          }
        })
        .catch(() => {});
    };

    updateHeaderStats();
    const interval = setInterval(updateHeaderStats, 3000);
    return () => clearInterval(interval);
  }, []);

  // Bidirectional Route Guard:
  // 1. Doctors & Nurses cannot access Patient Kiosk (redirects back to 'doctor')
  // 2. Patients & unauthenticated users cannot access Doctor Dashboard (redirects to 'kiosk' or 'login')
  useEffect(() => {
    if (isDoctor || isNurse) {
      if (currentView === 'kiosk') {
        setRedirectReason(`🔒 Staff Portal: You are logged in as ${user?.name || 'Staff'}. Patient Kiosk is restricted. Please log out to access the patient intake kiosk.`);
        setCurrentView('doctor');
      }
    } else if (isPatient) {
      if (currentView === 'doctor') {
        setRedirectReason('🔒 Access Restricted: Patient accounts are strictly prohibited from accessing the Doctor Clinical Dashboard.');
        setCurrentView('kiosk');
      }
    } else {
      // Unauthenticated guest user
      if (currentView === 'doctor') {
        setRedirectReason('🔒 Staff authentication required: Doctor credentials needed to view Doctor Dashboard.');
        setCurrentView('login');
      }
    }
  }, [currentView, isAuthenticated, isDoctor, isNurse, isPatient, user]);

  // Re-evaluate red flags whenever complaint, HPI, or ROS changes (memoized for performance)
  const evaluateActiveRedFlag = useCallback((currentComplaint = chiefComplaint, currentHpi = hpi, currentRos = ros) => {
    const result = checkRedFlags({
      chiefComplaint: currentComplaint,
      severity: currentHpi.severity,
      associatedSymptoms: currentHpi.associatedSymptoms,
      ros: currentRos
    });
    setActiveRedFlag(result);
    return result;
  }, [chiefComplaint, hpi, ros]);

  const triggerUrgentInterrupt = async (flagResult, fromStep) => {
    setIsUrgentInterrupt(true);
    setInterruptedAtStep(fromStep);
    setActiveRedFlag(flagResult);

    const urgentPayload = {
      patient,
      sessionId: urgentSession?.id || undefined,
      intakeData: {
        chiefComplaint,
        hpi,
        pastHistory,
        ros,
        ayush: {
          ...ayushData,
          enabled: isAyushMode
        }
      },
      ocrData,
      isRedFlag: true,
      redFlagReason: flagResult.reason
    };

    try {
      const result = await submitIntake(urgentPayload);
      setUrgentSession(result);
      // Immediately refresh stats to sync live counters
      fetchStats().then(s => {
        if (s) {
          setRedFlagCount(s.redFlags || 0);
          setWaitingCount(s.waiting || 0);
        }
      }).catch(() => {});
    } catch (err) {
      console.warn('[App] Real-time red flag alert backend dispatch failed, using fallback emergency token:', err);
      const fallbackUrgentSession = {
        id: `pat-${Date.now()}`,
        token: `EMERG-${Math.floor(100 + Math.random() * 900)}`,
        createdAt: new Date().toISOString(),
        department: isAyushMode ? 'AYUSH OPD' : 'General OPD',
        patient,
        isRedFlag: true,
        redFlagReason: flagResult.reason,
        status: 'waiting',
        intakeData: urgentPayload.intakeData,
        ocrData
      };
      setUrgentSession(fallbackUrgentSession);
      setRedFlagCount(prev => prev + 1);
      setWaitingCount(prev => prev + 1);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNextStep = () => {
    if (kioskStep === 1 && (!chiefComplaint || !chiefComplaint.trim())) {
      alert(t('pleaseDescribeComplaint'));
      return;
    }

    // Evaluate red flags on submitting this step
    const flagResult = checkRedFlags({
      chiefComplaint,
      severity: hpi.severity,
      associatedSymptoms: hpi.associatedSymptoms,
      ros
    });

    if (flagResult.isRedFlag && !staffOverrideActive) {
      // Actively interrupt flow: block advancement and redirect to UrgentCareNotice
      triggerUrgentInterrupt(flagResult, kioskStep);
      return;
    }

    if (kioskStep < 6) {
      setKioskStep(prev => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      handleSubmitIntake();
    }
  };

  const handlePrevStep = () => {
    if (kioskStep > 0) {
      setKioskStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSubmitIntake = async () => {
    setIsSubmitting(true);

    const intakePayload = {
      patient,
      sessionId: urgentSession?.id || undefined,
      intakeData: {
        chiefComplaint,
        hpi,
        pastHistory,
        ros,
        ayush: {
          ...ayushData,
          enabled: isAyushMode
        }
      },
      ocrData,
      isRedFlag: activeRedFlag.isRedFlag,
      redFlagReason: activeRedFlag.reason
    };

    try {
      const delayPromise = new Promise(resolve => setTimeout(resolve, 1800));
      const submitPromise = submitIntake(intakePayload);
      
      const [_, result] = await Promise.all([delayPromise, submitPromise]);

      if (result) {
        setSessionResult(result);
        setKioskStep(7); // Show Confirmation
        if (result.isRedFlag && !urgentSession) {
          setRedFlagCount(prev => prev + 1);
        }
        if (!urgentSession) {
          setWaitingCount(prev => prev + 1);
        }
      } else {
        throw new Error('Server returned empty result');
      }
    } catch (err) {
      console.warn('[App] Backend submission error, creating fallback confirmation for demo safety:', err);
      const fallbackResult = {
        id: urgentSession?.id || `pat-${Date.now()}`,
        token: urgentSession?.token || (activeRedFlag.isRedFlag
          ? `EMERG-${Math.floor(100 + Math.random() * 900)}`
          : isAyushMode
          ? `AYUSH-${Math.floor(100 + Math.random() * 900)}`
          : `OPD-GEN-${Math.floor(100 + Math.random() * 900)}`),
        createdAt: new Date().toISOString(),
        department: isAyushMode ? 'AYUSH OPD' : 'General OPD',
        patient,
        isRedFlag: activeRedFlag.isRedFlag,
        redFlagReason: activeRedFlag.reason,
        status: 'waiting',
        intakeData: intakePayload.intakeData,
        ocrData,
        summary: {
          chiefComplaint: `${chiefComplaint || 'General OPD Consultation'} (Severity: ${hpi.severity || 5}/10, Duration: ${hpi.duration || '<2 days'})`,
          hpi: `Patient presents with ${chiefComplaint || 'symptoms'} lasting ${hpi.duration || '<2 days'}. Severity rated at ${hpi.severity || 5}/10. Associated symptoms: ${(hpi.associatedSymptoms || []).join(', ') || 'None reported'}.`,
          pastHistory: `Chronic conditions: ${(pastHistory.conditions || []).join(', ') || 'None'}. Allergies: ${pastHistory.allergies || 'None'}. Medications: ${pastHistory.currentMeds || 'None'}.`,
          ros: 'Organ systems reviewed and documented during intake screening.',
          ayushParameters: isAyushMode ? `Prakriti: ${ayushData.prakriti}; Agni: ${ayushData.agni}; Koshtha: ${ayushData.koshtha}.` : 'Not applicable (Allopathic OPD).',
          flaggedConcerns: activeRedFlag.isRedFlag ? (activeRedFlag.reason || 'Emergency triage alert') : 'Routine OPD consultation.'
        }
      };
      setSessionResult(fallbackResult);
      setKioskStep(7);
    } finally {
      setIsSubmitting(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenInDoctorDashboard = (patientId) => {
    setDoctorAutoSelectPatientId(patientId);
    if (!isAuthenticated || !isDoctor) {
      setRedirectReason('🔒 Doctor authentication required: Please log in as a doctor to review clinical charts and complete consultations.');
      setCurrentView('login');
    } else {
      setCurrentView('doctor');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetKiosk = () => {
    setKioskStep(0);
    setIsUrgentInterrupt(false);
    setInterruptedAtStep(1);
    setUrgentSession(null);
    setStaffOverrideActive(false);
    if (!isDoctor) {
      setCurrentView('kiosk');
    }
    setSessionResult(null);
    setDoctorAutoSelectPatientId(null);
    setChiefComplaint('');
    setHpi({ duration: '<2 days', severity: 5, associatedSymptoms: [] });
    setPastHistory({ conditions: [], allergies: 'No Known Drug Allergies (NKDA)', currentMeds: '' });
    setRos({ cardiac: [], respiratory: [], gi: [], neuro: [], musculoskeletal: [] });
    setOcrData({ hasDocument: false, fileName: null, extractedText: '' });
    setActiveRedFlag({ isRedFlag: false, reason: null });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-medical-500 selection:text-white relative overflow-x-hidden">
      {/* 3D Floating Triangular Particle Background */}
      <ParticleBackground3D />

      {/* Top Header */}
      <Header
        currentView={currentView}
        setCurrentView={(view) => {
          if (isDoctor && view === 'kiosk') {
            setRedirectReason('🔒 Staff Account: You are logged in as a clinician. Patient Kiosk is restricted. Please log out first.');
            return;
          }
          if (view === 'doctor' && (!isAuthenticated || !isDoctor)) {
            setRedirectReason('🔒 Access Restricted: Doctor credentials required to view Doctor Dashboard. Please log in as a doctor.');
            setCurrentView('login');
            return;
          }
          setRedirectReason(null);
          setCurrentView(view);
        }}
        patient={patient}
        redFlagCount={redFlagCount}
        waitingCount={waitingCount}
        onOpenArchitecture={() => setIsArchitectureOpen(true)}
        onRequireAuth={(msg) => {
          setRedirectReason(msg);
          setCurrentView('login');
        }}
      />

      {/* Global Priority Red Flag Banner (Active when red flag detected in Kiosk, but suppressed in full-screen UrgentCareNotice) */}
      {currentView === 'kiosk' && !isUrgentInterrupt && kioskStep > 0 && kioskStep < 7 && activeRedFlag.isRedFlag && (
        <PriorityBanner redFlagInfo={activeRedFlag} />
      )}

      {/* AI Scribe Synthesis Overlay Loader */}
      <AIScribeLoader isVisible={isSubmitting} />

      {/* Architecture & Tech Stack Modal (Lazy Loaded) */}
      {isArchitectureOpen && (
        <Suspense fallback={null}>
          <ArchitectureModal
            isOpen={isArchitectureOpen}
            onClose={() => setIsArchitectureOpen(false)}
          />
        </Suspense>
      )}

      {/* Main Content Area */}
      <main className="flex-1 pb-16 relative z-10">
        {/* VIEW 1: LOGIN PAGE */}
        {currentView === 'login' && (
          <LoginPage
            redirectReason={redirectReason}
            onPatientSuccess={() => {
              setRedirectReason(null);
              setCurrentView('kiosk');
              setKioskStep(0);
            }}
            onDoctorSuccess={() => {
              setRedirectReason(null);
              setCurrentView('doctor');
            }}
          />
        )}

        {/* VIEW 2: DOCTOR DASHBOARD (PROTECTED: FOR CLINICAL STAFF 'DOCTOR' OR 'NURSE') */}
        {currentView === 'doctor' && isAuthenticated && (isDoctor || isNurse) && (
          <DoctorDashboard
            initialSelectedPatientId={doctorAutoSelectPatientId}
          />
        )}

        {/* VIEW 3: PATIENT KIOSK */}
        {currentView === 'kiosk' && (
          <div className="max-w-5xl mx-auto px-4 py-6">
            {/* DEDICATED URGENT CARE INTERRUPT SCREEN */}
            {isUrgentInterrupt ? (
              <UrgentCareNotice
                redFlagInfo={activeRedFlag}
                sessionResult={urgentSession}
                patient={patient}
                onStaffOverride={(staffUser) => {
                  setStaffOverrideActive(true);
                  setIsUrgentInterrupt(false);
                  setKioskStep(interruptedAtStep);
                }}
              />
            ) : (
              <>
                {/* Step 0: Landing */}
                {kioskStep === 0 && (
                  <KioskLanding
                    onStart={() => setKioskStep(1)}
                    patient={patient}
                    setPatient={setPatient}
                    isAyushMode={isAyushMode}
                    setIsAyushMode={setIsAyushMode}
                    onOpenLogin={() => {
                      setRedirectReason(null);
                      setCurrentView('login');
                    }}
                  />
                )}

                {/* Steps 1 to 6: Intake Flow Container */}
                {kioskStep >= 1 && kioskStep <= 6 && (
                  <div className="space-y-6">
                    {/* Visual Step Progress Bar */}
                    <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
                      <div className="flex items-center justify-between text-xs font-bold mb-2">
                        <span className="text-medical-400">
                          {t('step')} {kioskStep} {t('of')} 6
                        </span>
                        <span className="text-slate-400">
                          {kioskStep === 1 && t('step1Title')}
                          {kioskStep === 2 && t('step2Title')}
                          {kioskStep === 3 && t('step3Title')}
                          {kioskStep === 4 && t('step4Title')}
                          {kioskStep === 5 && t('ayushDept')}
                          {kioskStep === 6 && t('step6Title')}
                        </span>
                      </div>

                      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-medical-500 via-teal-400 to-emerald-400 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${(kioskStep / 6) * 100}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Step Content Card with Smooth Step Transition */}
                    <div
                      key={kioskStep}
                      className="step-content-enter p-6 sm:p-8 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-2xl backdrop-blur-xl"
                    >
                      {kioskStep === 1 && (
                        <IntakeStep1Complaint
                          chiefComplaint={chiefComplaint}
                          setChiefComplaint={setChiefComplaint}
                          onSelectSymptom={(val) => evaluateActiveRedFlag(val, hpi, ros)}
                        />
                      )}

                      {kioskStep === 2 && (
                        <IntakeStep2HPI
                          hpi={hpi}
                          setHpi={setHpi}
                          onHpiChange={(val) => evaluateActiveRedFlag(chiefComplaint, val, ros)}
                        />
                      )}

                      {kioskStep === 3 && (
                        <IntakeStep3PastHistory
                          pastHistory={pastHistory}
                          setPastHistory={setPastHistory}
                        />
                      )}

                      {kioskStep === 4 && (
                        <IntakeStep4ROS
                          ros={ros}
                          setRos={setRos}
                          onRosChange={(val) => evaluateActiveRedFlag(chiefComplaint, hpi, val)}
                        />
                      )}

                      {kioskStep === 5 && (
                        <IntakeStep5AYUSH
                          ayushData={ayushData}
                          setAyushData={setAyushData}
                          isAyushMode={isAyushMode}
                          setIsAyushMode={setIsAyushMode}
                        />
                      )}

                      {kioskStep === 6 && (
                        <IntakeStep6DocScan
                          ocrData={ocrData}
                          setOcrData={setOcrData}
                          patient={patient}
                        />
                      )}

                      {/* Navigation Buttons (Back & Next) with Minimum 44px Touch Targets */}
                      <div className="mt-8 pt-6 border-t border-slate-800 flex items-center justify-between gap-4">
                        <button
                          type="button"
                          onClick={handlePrevStep}
                          className="px-6 py-3 min-h-[44px] rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm sm:text-base border border-slate-700 transition-all active:scale-95 flex items-center gap-2"
                        >
                          <ArrowLeft className="w-5 h-5 rtl:rotate-180" />
                          <span>{t('previous')}</span>
                        </button>

                        <button
                          type="button"
                          onClick={handleNextStep}
                          disabled={isSubmitting}
                          className={`px-8 py-3.5 min-h-[44px] rounded-2xl font-black text-sm sm:text-base transition-all duration-150 flex items-center gap-2.5 shadow-xl active:scale-95 disabled:opacity-60 ${
                            kioskStep === 6
                              ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 shadow-emerald-500/25'
                              : 'bg-medical-600 hover:bg-medical-500 text-white shadow-medical-600/30'
                          }`}
                        >
                          {isSubmitting ? (
                            <>
                              <RefreshCw className="w-5 h-5 animate-spin" />
                              <span>{t('submitting')}</span>
                            </>
                          ) : kioskStep === 6 ? (
                            <>
                              <span>{t('finish')}</span>
                              <CheckCircle className="w-5 h-5" />
                            </>
                          ) : (
                            <>
                              <span>{t('next')}</span>
                              <ArrowRight className="w-5 h-5 rtl:rotate-180" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 7: Confirmation & OPD Slip */}
                {kioskStep === 7 && (
                  <IntakeConfirmation
                    sessionResult={sessionResult || {
                      token: 'OPD-GEN-100',
                      department: isAyushMode ? 'AYUSH OPD' : 'General OPD',
                      patient: patient || { name: 'Walk-in Patient', age: 40, gender: 'Not specified' },
                      createdAt: new Date().toISOString(),
                      intakeData: {
                        chiefComplaint,
                        hpi,
                        pastHistory,
                        ros,
                        ayush: { ...ayushData, enabled: isAyushMode }
                      }
                    }}
                    onReset={handleResetKiosk}
                  />
                )}
              </>
            )}
          </div>
        )}
      </main>

      {/* Footer with Architecture Callout */}
      <footer className="w-full border-t border-slate-900 bg-slate-950/80 py-4 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <span>MediKiosk © 2026 • AI-Assisted Patient Intake &amp; Priority Triage for Indian OPDs (with AYUSH)</span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsArchitectureOpen(true)}
              className="text-teal-400 hover:text-teal-300 font-semibold underline underline-offset-4 flex items-center gap-1 transition"
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Architecture &amp; Stubs (ABDM FHIR / Bhashini ASR)</span>
            </button>
            <span className="text-slate-600">•</span>
            <span className="font-mono text-[11px] text-slate-400">HL7 FHIR Schema Ready</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
