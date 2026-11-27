import React, { useState, useEffect, useDeferredValue } from 'react';
import { 
  Stethoscope, AlertOctagon, User, Clock, Search, Filter, 
  RefreshCw, CheckCircle2, ChevronRight, ChevronDown, FileText, Sparkles, 
  AlertTriangle, ShieldCheck, Leaf, HeartPulse, Eye, Users, CheckCircle 
} from 'lucide-react';
import { fetchPatients, fetchStats } from '../../services/api';
import PatientDetailModal from './PatientDetailModal';

export default function DoctorDashboard({ initialSelectedPatientId, onStartNewIntake }) {
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const deferredSearch = useDeferredValue(searchQuery);
  const [selectedFilter, setSelectedFilter] = useState('all'); // 'all' | 'red_flags' | 'ayush' | 'general'
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [lastRefreshed, setLastRefreshed] = useState(new Date());
  const [showCompletedSection, setShowCompletedSection] = useState(false);

  const loadData = async () => {
    try {
      const [patientList, statsData] = await Promise.all([
        fetchPatients(),
        fetchStats()
      ]);
      setPatients(patientList);
      setStats(statsData);
      setLastRefreshed(new Date());

      if (initialSelectedPatientId && !selectedPatient) {
        const found = patientList.find(p => p.id === initialSelectedPatientId);
        if (found) {
          setSelectedPatient(found);
        }
      }
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Real-time polling every 3 seconds, paused when tab is in background
  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      if (typeof document === 'undefined' || !document.hidden) {
        loadData();
      }
    }, 3000);
    return () => clearInterval(interval);
  }, [initialSelectedPatientId]);

  const handlePatientUpdated = (updated) => {
    setPatients(prev => prev.map(p => (p.id === updated.id ? updated : p)));
    if (selectedPatient && selectedPatient.id === updated.id) {
      setSelectedPatient(updated);
    }
    // Refresh stats immediately
    fetchStats().then(setStats).catch(() => {});
  };

  // Filter and search logic with deferred search string
  const filteredPatients = patients.filter((p) => {
    const q = (deferredSearch || '').trim().toLowerCase();
    const nameMatch = (p.patient?.name || '').toLowerCase().includes(q);
    const abhaMatch = (p.patient?.abhaId || '').toLowerCase().includes(q);
    const complaintMatch = (p.intakeData?.chiefComplaint || '').toLowerCase().includes(q);
    const tokenMatch = (p.token || '').toLowerCase().includes(q);

    if (q && !(nameMatch || abhaMatch || complaintMatch || tokenMatch)) {
      return false;
    }

    if (selectedFilter === 'red_flags') return p.isRedFlag;
    if (selectedFilter === 'ayush') return p.department === 'AYUSH OPD' || p.intakeData?.ayush?.enabled;
    if (selectedFilter === 'general') return p.department !== 'AYUSH OPD' && !p.intakeData?.ayush?.enabled;

    return true;
  });

  // Separate Active/Waiting patients from Completed patients
  const isPatientCompleted = (p) => p.status === 'completed' || p.status === 'Seen';
  const activeWaitingPatients = filteredPatients.filter(p => !isPatientCompleted(p));
  const completedPatients = filteredPatients.filter(p => isPatientCompleted(p));

  // Red-flag alerts counter strictly on active/waiting patients!
  const activeRedFlagCount = patients.filter(p => p.isRedFlag && !isPatientCompleted(p)).length;
  const waitingCount = patients.filter(p => !isPatientCompleted(p)).length;
  const completedCount = patients.length - waitingCount;

  const ayushWaiting = activeWaitingPatients.filter(p => p.department === 'AYUSH OPD' || p.intakeData?.ayush?.enabled).length;
  const generalWaiting = activeWaitingPatients.length - ayushWaiting;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6 animate-fadeIn">
      {/* Top Banner / Triage Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2">
              <Stethoscope className="w-8 h-8 text-teal-400" />
              <span>OPD Doctor Triage &amp; Clinical Queue</span>
            </h1>
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-950 text-emerald-300 border border-emerald-700 text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              <span>Live Sync (3s)</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time patient intake summaries, emergency red-flag triage, and AYUSH constitution records.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-500 font-mono hidden sm:inline">
            Updated: {lastRefreshed.toLocaleTimeString()}
          </span>

          <button
            onClick={loadData}
            disabled={isLoading}
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition flex items-center gap-2 disabled:opacity-50"
            title="Force refresh queue"
          >
            <RefreshCw className={`w-4 h-4 text-teal-400 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Refresh Queue</span>
          </button>
        </div>
      </div>

      {/* OPD Metrics Row with Live Waiting & Alert Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {/* Metric 1: Patients Waiting */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-medical-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              <span>Patients Waiting</span>
            </span>
            <div className="text-3xl font-black text-white mt-1">{waitingCount}</div>
            <span className="text-[11px] text-slate-400 mt-0.5 block font-mono">
              Queue Active ({completedCount} Completed)
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-medical-500/10 border border-medical-500/30 text-medical-400 flex items-center justify-center">
            <User className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2: Priority Red Flags (Strictly on Waiting Patients) */}
        <div className={`p-5 rounded-3xl border flex items-center justify-between transition ${
          activeRedFlagCount > 0
            ? 'bg-red-950/40 border-red-500/60 shadow-lg shadow-red-950/50'
            : 'bg-slate-900/80 border-slate-800'
        }`}>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
              {activeRedFlagCount > 0 && <span className="w-2 h-2 rounded-full bg-red-500 animate-ping"></span>}
              <AlertOctagon className="w-3.5 h-3.5" />
              <span>Priority Alerts</span>
            </span>
            <div className="text-3xl font-black text-red-400 mt-1">{activeRedFlagCount}</div>
            <span className="text-[11px] text-red-300/80 mt-0.5 block font-medium">
              {activeRedFlagCount > 0 ? 'Immediate Resuscitation' : 'No Active Emergencies'}
            </span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-400 flex items-center justify-center">
            <AlertOctagon className={`w-6 h-6 ${activeRedFlagCount > 0 ? 'animate-pulse' : ''}`} />
          </div>
        </div>

        {/* Metric 3: AYUSH OPD Waiting */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
              <Leaf className="w-3.5 h-3.5" />
              <span>AYUSH OPD Waiting</span>
            </span>
            <div className="text-3xl font-black text-teal-300 mt-1">{ayushWaiting}</div>
            <span className="text-[11px] text-teal-300/80 mt-0.5 block">Ayurveda Consults</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-teal-500/10 border border-teal-500/30 text-teal-400 flex items-center justify-center">
            <Leaf className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4: General OPD Waiting */}
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-medical-400 flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5" />
              <span>General OPD Waiting</span>
            </span>
            <div className="text-3xl font-black text-medical-300 mt-1">{generalWaiting}</div>
            <span className="text-[11px] text-slate-400 mt-0.5 block">Internal Medicine</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-medical-500/10 border border-medical-500/30 text-medical-400 flex items-center justify-center">
            <HeartPulse className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search Bar & Filter Tabs */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 p-4 rounded-3xl bg-slate-900/80 border border-slate-800">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search active patients by Name, ABHA ID, or Token..."
            className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-teal-400 focus:ring-1 focus:ring-teal-400"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filter Tabs with Accessible Touch Targets */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <button
            onClick={() => setSelectedFilter('all')}
            className={`px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold transition shrink-0 flex items-center justify-center ${
              selectedFilter === 'all'
                ? 'bg-teal-600 text-white shadow-md'
                : 'bg-slate-800/90 text-slate-300 hover:text-white border border-slate-700/60'
            }`}
          >
            All Waiting ({activeWaitingPatients.length})
          </button>

          <button
            onClick={() => setSelectedFilter('red_flags')}
            className={`px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold transition shrink-0 flex items-center justify-center gap-1.5 ${
              selectedFilter === 'red_flags'
                ? 'bg-red-600 text-white shadow-md'
                : 'bg-slate-800/90 text-red-400 hover:bg-red-950 border border-slate-700/60'
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>Priority Red Flags ({activeRedFlagCount})</span>
          </button>

          <button
            onClick={() => setSelectedFilter('ayush')}
            className={`px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold transition shrink-0 flex items-center justify-center gap-1.5 ${
              selectedFilter === 'ayush'
                ? 'bg-teal-700 text-white shadow-md'
                : 'bg-slate-800/90 text-teal-400 hover:bg-teal-950 border border-slate-700/60'
            }`}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>AYUSH ({ayushWaiting})</span>
          </button>

          <button
            onClick={() => setSelectedFilter('general')}
            className={`px-4 py-2.5 min-h-[44px] rounded-xl text-xs font-bold transition shrink-0 flex items-center justify-center ${
              selectedFilter === 'general'
                ? 'bg-medical-600 text-white shadow-md'
                : 'bg-slate-800/90 text-slate-300 hover:text-white border border-slate-700/60'
            }`}
          >
            General ({generalWaiting})
          </button>
        </div>
      </div>

      {/* Main Table: Active Waiting Patient Queue (Visibly shrinks on complete) */}
      <div className="rounded-3xl bg-slate-900/90 border border-slate-800 overflow-hidden shadow-2xl">
        <div className="p-4 bg-slate-950/70 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Active Waiting Queue
            </span>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-teal-500/20 text-teal-300 border border-teal-500/40">
              {activeWaitingPatients.length} Waiting
            </span>
          </div>
          <span className="text-xs text-slate-400">
            Red-flag priority patients pinned at top
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                <th className="py-4 px-4 sm:px-6">Token &amp; Time</th>
                <th className="py-4 px-4">Patient Details</th>
                <th className="py-4 px-4">Department</th>
                <th className="py-4 px-4">Chief Complaint Preview</th>
                <th className="py-4 px-4">Triage Status</th>
                <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 text-xs sm:text-sm">
              {isLoading && patients.length === 0 ? (
                // Smooth Skeleton Loading Rows
                [1, 2, 3, 4].map(idx => (
                  <tr key={idx} className="animate-pulse">
                    <td className="py-4 px-4 sm:px-6">
                      <div className="w-20 h-7 rounded-xl skeleton-box"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="space-y-1.5">
                        <div className="w-28 h-4 rounded skeleton-box"></div>
                        <div className="w-36 h-3 rounded skeleton-box"></div>
                      </div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-24 h-6 rounded-full skeleton-box"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-44 h-4 rounded skeleton-box"></div>
                    </td>
                    <td className="py-4 px-4">
                      <div className="w-20 h-6 rounded-full skeleton-box"></div>
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right">
                      <div className="w-16 h-8 rounded-xl skeleton-box ml-auto"></div>
                    </td>
                  </tr>
                ))
              ) : activeWaitingPatients.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-12 text-center text-slate-400">
                    <CheckCircle className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
                    <p className="font-bold text-slate-200">No patients waiting in queue!</p>
                    <p className="text-xs text-slate-500 mt-1">All registered OPD consultations have been completed.</p>
                  </td>
                </tr>
              ) : (
                activeWaitingPatients.map((p) => {
                  const isRed = p.isRedFlag;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedPatient(p)}
                      className={`cursor-pointer transition-all duration-150 kiosk-card-hover ${
                        isRed
                          ? 'bg-red-950/30 hover:bg-red-950/50 border-l-4 border-l-red-500'
                          : 'hover:bg-slate-800/60'
                      }`}
                    >
                      {/* Token & Time */}
                      <td className="py-4 px-4 sm:px-6 whitespace-nowrap">
                        <div className="flex items-center gap-2.5">
                          <span className={`px-2.5 py-1 rounded-xl font-black text-xs sm:text-sm font-mono ${
                            isRed ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-800 text-medical-400 border border-slate-700'
                          }`}>
                            {p.token}
                          </span>
                          <span className="text-xs text-slate-400">
                            {new Date(p.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </td>

                      {/* Patient Details */}
                      <td className="py-4 px-4">
                        <div>
                          <span className="font-bold text-white text-sm block">
                            {p.patient?.name}
                          </span>
                          <span className="text-xs text-slate-400 font-mono">
                            {p.patient?.age} Y / {p.patient?.gender} • {p.patient?.abhaId}
                          </span>
                        </div>
                      </td>

                      {/* Department */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                          p.department === 'AYUSH OPD'
                            ? 'bg-teal-950/80 text-teal-300 border-teal-800'
                            : 'bg-medical-950/80 text-medical-300 border-medical-800'
                        }`}>
                          {p.department}
                        </span>
                      </td>

                      {/* Chief Complaint Preview */}
                      <td className="py-4 px-4 max-w-xs sm:max-w-md">
                        <p className="line-clamp-2 text-slate-300 font-medium text-xs leading-relaxed">
                          {p.summary?.chiefComplaint || p.intakeData?.chiefComplaint}
                        </p>
                        {p.ocrData?.hasDocument && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-teal-400 mt-1 font-semibold">
                            <FileText className="w-3 h-3" /> OCR Rx Attached
                          </span>
                        )}
                      </td>

                      {/* Triage Status */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        {isRed ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black bg-red-600 text-white emergency-glow animate-pulse-fast">
                            <AlertOctagon className="w-3.5 h-3.5" />
                            <span>PRIORITY RED FLAG</span>
                          </span>
                        ) : (
                          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                            Waiting
                          </span>
                        )}
                      </td>

                      {/* Action Button */}
                      <td className="py-4 px-4 sm:px-6 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPatient(p);
                          }}
                          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-teal-600 text-slate-200 hover:text-white text-xs font-bold transition flex items-center gap-1.5 ml-auto border border-slate-700 hover:border-teal-500"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Review File</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Collapsible Section: Completed Consultations Today */}
      {completedPatients.length > 0 && (
        <div className="rounded-3xl bg-slate-900/60 border border-slate-800 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowCompletedSection(prev => !prev)}
            className="w-full p-4.5 px-6 flex items-center justify-between text-left hover:bg-slate-800/40 transition"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Completed Consultations Today
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-800">
                {completedPatients.length} Seen
              </span>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <span>{showCompletedSection ? 'Hide' : 'Show History'}</span>
              {showCompletedSection ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </div>
          </button>

          {showCompletedSection && (
            <div className="border-t border-slate-800 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-950/40 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-6">Token</th>
                    <th className="py-3 px-4">Patient</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Doctor Notes / Outcome</th>
                    <th className="py-3 px-6 text-right">Consulted At</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 text-xs text-slate-400">
                  {completedPatients.map((p) => (
                    <tr
                      key={p.id}
                      onClick={() => setSelectedPatient(p)}
                      className="hover:bg-slate-800/40 cursor-pointer"
                    >
                      <td className="py-3 px-6 font-mono font-bold text-slate-300">{p.token}</td>
                      <td className="py-3 px-4 font-semibold text-white">{p.patient?.name}</td>
                      <td className="py-3 px-4">{p.department}</td>
                      <td className="py-3 px-4 truncate max-w-xs">{p.doctorNotes || 'Routine consultation completed'}</td>
                      <td className="py-3 px-6 text-right font-mono">
                        {p.consultedAt ? new Date(p.consultedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Earlier'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Patient Detail Modal */}
      {selectedPatient && (
        <PatientDetailModal
          patient={selectedPatient}
          onClose={() => setSelectedPatient(null)}
          onPatientUpdated={handlePatientUpdated}
        />
      )}
    </div>
  );
}
