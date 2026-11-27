import React, { useState } from 'react';
import { 
  X, AlertOctagon, Sparkles, FileText, ChevronDown, ChevronUp, 
  CheckCircle2, Printer, Stethoscope, Clock, ShieldCheck, Leaf, Pill, User, CheckCircle
} from 'lucide-react';
import { updatePatient } from '../../services/api';

export default function PatientDetailModal({ patient, onClose, onPatientUpdated }) {
  const [activeTab, setActiveTab] = useState('summary'); // 'summary' | 'ocr' | 'raw'
  const [doctorNotes, setDoctorNotes] = useState(patient?.doctorNotes || '');
  const [status, setStatus] = useState(patient?.status || 'waiting');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  if (!patient) return null;

  const { id, token, createdAt, department, isRedFlag, redFlagReason, summary, intakeData, ocrData, consultedAt } = patient;
  const safeText = (val, fallback = '') => {
    if (val === null || val === undefined) return fallback;
    if (typeof val === 'string') return val;
    if (Array.isArray(val)) return val.filter(Boolean).join(', ');
    if (typeof val === 'object') {
      try {
        return Object.entries(val)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : typeof v === 'object' ? JSON.stringify(v) : v}`)
          .join('; ');
      } catch (e) {
        return fallback;
      }
    }
    return String(val);
  };

  const formatSafeTime = (dateVal) => {
    try {
      if (!dateVal) return 'N/A';
      const d = new Date(dateVal);
      return isNaN(d.getTime()) ? 'N/A' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return 'N/A';
    }
  };

  const isAlreadyCompleted = status === 'completed' || status === 'Seen';

  const handleSaveNotes = async () => {
    setIsSaving(true);
    try {
      const updated = await updatePatient(id, {
        doctorNotes,
        status: status
      });
      setStatus(updated.status);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
      if (onPatientUpdated) onPatientUpdated(updated);
    } catch (err) {
      console.error('Failed to update patient:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleMarkComplete = async () => {
    setIsSaving(true);
    try {
      const completionTime = new Date().toISOString();
      const updated = await updatePatient(id, {
        doctorNotes: doctorNotes || 'Consultation completed. Patient advised on treatment plan and prescription.',
        status: 'completed',
        consultedAt: completionTime
      });

      setStatus('completed');
      if (onPatientUpdated) onPatientUpdated(updated);

      // Brief visual feedback then close modal so doctor immediately sees the queue shrink
      setSaveSuccess(true);
      setTimeout(() => {
        if (onClose) onClose();
      }, 500);
    } catch (err) {
      console.error('Failed to mark consultation complete:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-fadeIn">
      <div className="w-full max-w-4xl bg-slate-900 border border-slate-700 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] my-auto">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 border-b border-slate-800 bg-slate-950/60 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-black text-xl shadow-lg shrink-0 ${
              isAlreadyCompleted 
                ? 'bg-emerald-600 text-white'
                : isRedFlag 
                ? 'bg-red-600 text-white animate-pulse' 
                : 'bg-medical-600 text-white'
            }`}>
              {token}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                  {patient.patient?.name}
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">
                  {patient.patient?.age} Y / {patient.patient?.gender}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${
                  department === 'AYUSH OPD' 
                    ? 'bg-teal-950 text-teal-300 border-teal-800'
                    : 'bg-medical-950 text-medical-300 border-medical-800'
                }`}>
                  {department}
                </span>
                {isAlreadyCompleted && (
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-950 text-emerald-300 border border-emerald-500/60 flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> Completed
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-slate-400 font-mono">
                <span>ABHA: {patient.patient?.abhaId}</span>
                <span>•</span>
                <span>Checked In: {formatSafeTime(createdAt)}</span>
                {consultedAt && (
                  <>
                    <span>•</span>
                    <span className="text-emerald-400 font-semibold">
                      Completed At: {formatSafeTime(consultedAt)}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Priority Emergency Banner if Red Flag & Not Completed */}
        {isRedFlag && !isAlreadyCompleted && (
          <div className="bg-red-600 px-6 py-3 text-white flex items-center gap-3 emergency-glow">
            <AlertOctagon className="w-6 h-6 shrink-0 animate-bounce" />
            <div>
              <span className="font-black text-xs uppercase tracking-wider bg-red-950 px-2 py-0.5 rounded">
                CRITICAL TRIAGE ALERT
              </span>
              <p className="text-xs sm:text-sm font-medium mt-0.5">
                {redFlagReason || 'Immediate emergency physician evaluation required.'}
              </p>
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/30">
          <button
            onClick={() => setActiveTab('summary')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'summary'
                ? 'border-medical-400 text-medical-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Sparkles className="w-4 h-4 text-medical-400" />
            <span>AI Clinical Summary</span>
          </button>

          <button
            onClick={() => setActiveTab('ocr')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'ocr'
                ? 'border-medical-400 text-medical-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <FileText className="w-4 h-4 text-teal-400" />
            <span>Document OCR Text {ocrData?.hasDocument && '(Attached)'}</span>
          </button>

          <button
            onClick={() => setActiveTab('raw')}
            className={`py-3 px-4 text-xs sm:text-sm font-bold border-b-2 transition flex items-center gap-2 ${
              activeTab === 'raw'
                ? 'border-medical-400 text-medical-300'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <User className="w-4 h-4 text-purple-400" />
            <span>Raw Intake Audit</span>
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* TAB 1: Structured Clinical Summary */}
          {activeTab === 'summary' && (
            <div className="space-y-4">
              {summary ? (
                <div className="space-y-4 bg-slate-950/80 rounded-2xl p-5 border border-slate-800 text-sm">
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
                      1. Chief Complaint
                    </h4>
                    <p className="text-white font-semibold">{safeText(summary.chiefComplaint)}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
                      2. History of Present Illness (HPI)
                    </h4>
                    <p className="text-slate-200 leading-relaxed">{safeText(summary.hpi)}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
                      3. Past Medical History &amp; Medications
                    </h4>
                    <p className="text-slate-200 leading-relaxed">{safeText(summary.pastHistory)}</p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider text-medical-400 mb-1">
                      4. Review of Systems (ROS)
                    </h4>
                    <p className="text-slate-200 leading-relaxed">{safeText(summary.ros)}</p>
                  </div>

                  {department === 'AYUSH OPD' && (
                    <div className="p-4 rounded-xl bg-teal-950/40 border border-teal-800/60">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-teal-400 mb-1 flex items-center gap-1.5">
                        <Leaf className="w-4 h-4 text-teal-400" />
                        <span>5. AYUSH (Ayurvedic) Diagnostic Parameters</span>
                      </h4>
                      <p className="text-teal-200 text-xs sm:text-sm leading-relaxed">{safeText(summary.ayushParameters)}</p>
                    </div>
                  )}

                  <div className="pt-3 border-t border-slate-800">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-1">
                      6. Flagged Concerns &amp; Triage Recommendation
                    </h4>
                    <p className="text-amber-200 font-medium leading-relaxed">{safeText(summary.flaggedConcerns)}</p>
                  </div>
                </div>
              ) : (
                <p className="text-slate-400">No summary data available.</p>
              )}
            </div>
          )}

          {/* TAB 2: OCR Document View */}
          {activeTab === 'ocr' && (
            <div className="space-y-4">
              {ocrData?.extractedText ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-400">
                    <span>Document File: {ocrData.fileName || 'Scanned Document'}</span>
                    <span className="text-teal-400">Extracted via Client-Side Tesseract.js OCR</span>
                  </div>
                  <pre className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs sm:text-sm font-mono text-slate-200 whitespace-pre-wrap leading-relaxed">
                    {ocrData.extractedText}
                  </pre>
                </div>
              ) : (
                <div className="p-8 text-center rounded-2xl bg-slate-950 border border-slate-800 text-slate-400">
                  <FileText className="w-10 h-10 text-slate-600 mx-auto mb-2" />
                  <p className="font-bold">No prescription or lab document was uploaded during kiosk intake.</p>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Raw Intake Audit */}
          {activeTab === 'raw' && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-mono space-y-3">
                <div>
                  <span className="text-slate-500 block">Chief Complaint:</span>
                  <span className="text-white font-bold">{intakeData?.chiefComplaint}</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <span className="text-slate-500 block">HPI Duration:</span>
                    <span className="text-slate-300">{intakeData?.hpi?.duration}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">HPI Pain Score:</span>
                    <span className="text-slate-300">{intakeData?.hpi?.severity}/10</span>
                  </div>
                </div>

                <div>
                  <span className="text-slate-500 block">Associated Symptoms:</span>
                  <span className="text-slate-300">{(intakeData?.hpi?.associatedSymptoms || []).join(', ') || 'None'}</span>
                </div>

                <div>
                  <span className="text-slate-500 block">Past Conditions:</span>
                  <span className="text-slate-300">{(intakeData?.pastHistory?.conditions || []).join(', ') || 'None'}</span>
                </div>

                <div>
                  <span className="text-slate-500 block">Allergies:</span>
                  <span className="text-slate-300">{intakeData?.pastHistory?.allergies || 'NKDA'}</span>
                </div>

                <div>
                  <span className="text-slate-500 block">Current Medications:</span>
                  <span className="text-slate-300">{intakeData?.pastHistory?.currentMeds || 'None'}</span>
                </div>

                {intakeData?.ayush?.enabled && (
                  <div className="pt-2 border-t border-slate-800 space-y-1">
                    <span className="text-teal-400 font-bold block">AYUSH Raw Parameters:</span>
                    <div>Prakriti: {intakeData.ayush.prakriti}</div>
                    <div>Agni: {intakeData.ayush.agni}</div>
                    <div>Koshtha: {intakeData.ayush.koshtha}</div>
                    <div>Bala: {intakeData.ayush.dashavidha?.bala}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Doctor Notes & Consultation Actions */}
          <div className="p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Stethoscope className="w-4 h-4 text-teal-400" />
                <span>Doctor Consultation Notes &amp; Prescription:</span>
              </label>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Triage Status:</span>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs rounded-lg px-2 py-1 text-white"
                >
                  <option value="waiting">Waiting in Queue</option>
                  <option value="Priority Triage">Priority Triage Bay</option>
                  <option value="In Consultation">In Consultation</option>
                  <option value="completed">Completed / Seen</option>
                  <option value="Referred">Referred to Specialist</option>
                </select>
              </div>
            </div>

            <textarea
              rows={3}
              value={doctorNotes}
              onChange={(e) => setDoctorNotes(e.target.value)}
              placeholder="Enter doctor clinical impressions, Rx prescribed, or referral advice..."
              className="w-full rounded-xl bg-slate-900 border border-slate-700 p-3 text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:ring-1 focus:ring-teal-400 resize-none font-sans"
            />

            {/* Bottom Actions Row with prominent 'Mark Consultation Complete' */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
              <span className="text-xs text-emerald-400 font-bold">
                {saveSuccess && '✓ Consultation updated successfully!'}
              </span>

              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Slip</span>
                </button>

                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={isSaving}
                  className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-teal-300 border border-teal-800 text-xs font-bold transition disabled:opacity-50"
                >
                  Save Notes
                </button>

                {/* Primary Action Button: Mark Consultation Complete */}
                <button
                  type="button"
                  onClick={handleMarkComplete}
                  disabled={isSaving || isAlreadyCompleted}
                  className={`px-5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition active:scale-95 shadow-lg ${
                    isAlreadyCompleted
                      ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/25'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isAlreadyCompleted ? 'Consultation Completed' : 'Mark Consultation Complete'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
