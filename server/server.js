import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { v4 as uuidv4 } from 'uuid';
import { 
  initDatabase, 
  getAllPatients, 
  getPatientById, 
  addPatientSession, 
  updatePatient, 
  getStats,
  findUserByUsername,
  getUserById
} from './db.js';
import { generateClinicalSummary, correctPrescriptionOCR } from './llm.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Initialize local database with seed data & users
initDatabase();

// Simple in-memory session token store
const sessions = new Map();

/* =========================================================================
   ABDM / NDHM / FHIR INTEGRATION ARCHITECTURE NOTE (PRODUCTION PLUG-IN POINTS):
   -------------------------------------------------------------------------
   1. ABDM Milestone 1 (M1 - ABHA Creation & Verification):
      - In production, replace mock ABHA login with ABDM Gateway OTP verification:
        POST https://dev.abdm.gov.in/gateway/v0.5/users/auth/init
        POST https://dev.abdm.gov.in/gateway/v0.5/users/auth/confirmWithAadhaarOtp
      - Captures authentic ABHA Number, ABHA Address (e.g. user@abdm), and demographic tokens.

   2. ABDM Milestone 2 (M2 - HIP Facility Registry & Care Context Linking):
      - When patient completes kiosk intake, an OPD visit Care Context is registered in the
        Hospital Information System (HIS) and linked via /v0.5/links/link/init.

   3. ABDM Milestone 3 (M3 - HIU & Consent-based FHIR Health Record Transfer):
      - Clinical summary output is converted into an HL7 FHIR DiagnosticReport / Composition bundle
      - Encrypted using ECDH and sent to the ABDM Health Information Exchange Gateway.
   ========================================================================= */

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'MediKiosk OPD API',
    timestamp: new Date().toISOString()
  });
});

// AUTHENTICATION & RBAC ENDPOINTS

// POST /api/auth/login
app.post('/api/auth/login', (req, res) => {
  try {
    const { type, username, password, abhaId, name } = req.body;

    // Path 1: Patient Login (ABHA ID or Guest Walk-in, no password needed)
    if (type === 'patient' || abhaId) {
      const patientId = abhaId || `GUEST-${Math.floor(100000 + Math.random() * 900000)}`;
      const patientUser = {
        id: patientId,
        role: 'patient',
        name: name || (abhaId?.startsWith('14-') ? 'Ramesh Kumar' : 'Walk-in Patient'),
        abhaId: patientId,
        age: 58,
        gender: 'Male',
        phone: '+91 98765 43210'
      };

      const token = `token-pat-${uuidv4()}`;
      sessions.set(token, patientUser);

      console.log(`[Auth] Patient login: ${patientUser.name} (${patientUser.abhaId})`);
      return res.json({
        success: true,
        token,
        user: patientUser
      });
    }

    // Path 2: Hospital Staff Login (Username + Password)
    if (!username || !password) {
      return res.status(400).json({ success: false, error: 'Username and password are required' });
    }

    const staff = findUserByUsername(username);
    if (!staff || staff.password !== password) {
      return res.status(401).json({ success: false, error: 'Invalid staff username or password' });
    }

    const token = `token-${staff.role}-${uuidv4()}`;
    const safeUser = {
      id: staff.id,
      username: staff.username,
      name: staff.name,
      role: staff.role, // 'doctor' | 'nurse'
      designation: staff.designation,
      department: staff.department,
      regNumber: staff.regNumber
    };

    sessions.set(token, safeUser);
    console.log(`[Auth] Staff login: ${safeUser.name} (${safeUser.role})`);

    return res.json({
      success: true,
      token,
      user: safeUser
    });
  } catch (err) {
    console.error('Error in /api/auth/login:', err);
    res.status(500).json({ success: false, error: 'Authentication failed' });
  }
});

// GET /api/auth/me
app.get('/api/auth/me', (req, res) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, error: 'Missing or invalid token' });
  }

  const token = authHeader.split(' ')[1];
  const user = sessions.get(token);

  if (!user) {
    return res.status(401).json({ success: false, error: 'Session expired or invalid' });
  }

  res.json({ success: true, user });
});

// POST /api/auth/logout
app.post('/api/auth/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    sessions.delete(token);
  }
  res.json({ success: true, message: 'Logged out successfully' });
});

// Middleware to enforce doctor or nurse staff role for patient clinical records
function requireDoctorOrStaff(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ 
      success: false, 
      error: 'Access Restricted: Doctor or clinical staff authentication required.' 
    });
  }

  const token = authHeader.split(' ')[1];
  const user = sessions.get(token);

  if (!user) {
    return res.status(401).json({ 
      success: false, 
      error: 'Session expired or invalid. Please log in with staff credentials.' 
    });
  }

  if (user.role !== 'doctor' && user.role !== 'nurse') {
    return res.status(403).json({ 
      success: false, 
      error: 'Access Denied: Patient accounts cannot access or view Doctor Clinical Dashboard records.' 
    });
  }

  req.user = user;
  next();
}

// Get all patient sessions (Protected: Doctor or Nurse role required)
app.get('/api/patients', requireDoctorOrStaff, (req, res) => {
  try {
    const patients = getAllPatients();
    res.json({ success: true, count: patients.length, data: patients });
  } catch (err) {
    console.error('Error fetching patients:', err);
    res.status(500).json({ success: false, error: 'Internal server error fetching patients' });
  }
});

// Get patient by ID (Protected: Doctor or Nurse role required)
app.get('/api/patients/:id', requireDoctorOrStaff, (req, res) => {
  try {
    const patient = getPatientById(req.params.id);
    if (!patient) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }
    res.json({ success: true, data: patient });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Error fetching patient' });
  }
});

// Helper for red-flag detection
function evaluateRedFlag(intakeData) {
  const complaint = (intakeData.chiefComplaint || '').toLowerCase();
  const hpi = intakeData.hpi || {};
  const severity = Number(hpi.severity || 0);
  const assoc = (hpi.associatedSymptoms || []).map(s => s.toLowerCase());
  const ros = intakeData.ros || {};
  const cardiacROS = (ros.cardiac || []).map(s => s.toLowerCase());
  const respROS = (ros.respiratory || []).map(s => s.toLowerCase());

  const cardiacKeywords = [
    'chest pain', 'chest tightness', 'heart attack', 'angina', 'crushing chest', 'pressure in chest',
    'सीने में दर्द', 'सीने में जकड़न', 'दिल का दौरा', 'सीने में भारीपन',
    'বুকে তীব্র ব্যথা', 'বুকে ব্যথা', 'छातीत तीव्र वेदना', 'छातीत वेदना',
    'ఛాతీలో తీవ్రమైన నొప్పి', 'ఛాతీలో నొప్పి', 'நெஞ்சில் கடுமையான வலி', 'நெஞ்சில் வலி',
    'છાતીમાં તીવ્ર દુખાવો', 'છાતીમાં દુખાવો', 'سینے میں شدید درد', 'سینے में درد',
    'ಎದೆಯಲ್ಲಿ ತೀವ್ರ ನೋವು', 'ಎದೆಯಲ್ಲಿ ನೋವು', 'ଛାତିରେ ଭୀଷଣ ଯନ୍ତ୍ରଣା', 'ଛାତିରେ ଯନ୍ତ୍ରଣା',
    'നെഞ്ചിൽ കഠിനമായ വേദന', 'നെഞ്ചിൽ വേദന', 'ਛਾਤੀ ਵਿੱਚ ਤੇਜ਼ ਦਰਦ', 'ਛਾਤੀ ਵਿੱਚ ਦਰਦ',
    'বুকুত তীব্ৰ বিষ', 'বুকুত বিষ'
  ];
  const isChestPain = cardiacKeywords.some(kw => complaint.includes(kw)) ||
    cardiacROS.some(s => s.includes('chest') || s.includes('retrosternal') || s.includes('pressure')) ||
    assoc.some(s => s.includes('chest'));

  const respKeywords = [
    'breathlessness', 'shortness of breath', 'unable to breathe', 'gasping', 'choking',
    'सांस फूलना', 'सांस लेने में तकलीफ', 'दम घुटना',
    'শ্বাসকষ্ট', 'श्वास घेण्यास त्रास', 'ఆయాసం', 'மூச்சுத்திணறல்',
    'શ્વાસ લેવામાં તકલીફ', 'سانس لینے میں شدید تکلیف', 'سانس پھولنا',
    'ಉಸಿರಾಟದ ತೊಂದರೆ', 'ଶ୍ୱାସକଷ୍ଟ', 'ശ്വാസതടസ്സം', 'ਸਾਹ ਲੈਣ ਵਿੱਚ ਤਕਲੀਫ਼',
    'উশাহ লোৱাত কষ্ট'
  ];
  const isBreathlessAtRest = respKeywords.some(kw => complaint.includes(kw)) ||
    respROS.some(s => s.includes('rest') || s.includes('breathless'));

  const bleedKeywords = ['heavy bleeding', 'bleeding', 'hemorrhage', 'vomiting blood', 'blood in cough', 'खून बहना', 'खून की उल्टी'];
  const isHeavyBleeding = bleedKeywords.some(kw => complaint.includes(kw));

  const neuroKeywords = [
    'unconscious', 'loss of consciousness', 'fainting', 'syncope', 'slurred speech', 'facial drooping', 'paralysis',
    'बेहोशी', 'चक्कर खाकर गिरना', 'पक्षाघात'
  ];
  const isNeuroEmergency = neuroKeywords.some(kw => complaint.includes(kw));
  const isSevereCriticalPain = severity >= 9;

  if (isChestPain) {
    const isEscalated = severity >= 7 || assoc.includes('profuse sweating') || assoc.includes('sweating') || assoc.includes('dizziness') || assoc.includes('shortness of breath');
    return {
      isRedFlag: true,
      reason: isEscalated
        ? 'CRITICAL CARDIAC: Acute retrosternal chest pain with diaphoresis, dyspnea or high severity. High suspicion of Acute Coronary Syndrome (ACS/STEMI). Immediate 12-lead ECG, oxygenation and triage nurse alert.'
        : 'URGENT CARDIAC: Acute chest pain / tightness reported. Immediate priority triage: ECG and nurse bedside evaluation required.'
    };
  }

  if (isBreathlessAtRest) {
    return {
      isRedFlag: true,
      reason: 'CRITICAL RESPIRATORY: Acute shortness of breath / resting dyspnea detected. Immediate SpO2 pulse oximetry, airway check and oxygenation support required.'
    };
  }

  if (isHeavyBleeding) {
    return {
      isRedFlag: true,
      reason: 'CRITICAL HEMORRHAGE: Active or heavy blood loss reported. Immediate hemodynamic stabilization and urgent surgical/medical triage required.'
    };
  }

  if (isNeuroEmergency) {
    return {
      isRedFlag: true,
      reason: 'CRITICAL NEUROLOGICAL: Loss of consciousness, syncope, or acute neurological deficit suspected. Immediate GCS assessment and airway protection.'
    };
  }

  if (isSevereCriticalPain) {
    return {
      isRedFlag: true,
      reason: `HIGH PRIORITY: Unbearable acute pain crisis (Score ${severity}/10). Immediate bedside triage nurse evaluation and analgesia assessment required.`
    };
  }

  return {
    isRedFlag: false,
    reason: null
  };
}

// Generate sequential token number
let tokenCounter = 107;
function generateTokenNumber(department, isRedFlag) {
  if (isRedFlag) {
    return `EMERG-${String(tokenCounter++).padStart(3, '0')}`;
  }
  if (department === 'AYUSH OPD') {
    return `AYUSH-${String(tokenCounter++).padStart(3, '0')}`;
  }
  return `OPD-GEN-${String(tokenCounter++).padStart(3, '0')}`;
}

// POST /api/ocr-correct - Intelligent Contextual LLM Prescription OCR Error Correction
app.post('/api/ocr-correct', async (req, res) => {
  try {
    const { rawText, patientContext } = req.body;
    if (!rawText || typeof rawText !== 'string') {
      return res.status(400).json({ success: false, error: 'rawText string is required' });
    }

    const result = await correctPrescriptionOCR(rawText, patientContext);
    return res.json({
      success: true,
      data: {
        rawText,
        correctedText: result.correctedText,
        lowConfidenceWords: result.lowConfidenceWords || [],
        wasCorrected: result.correctedText !== rawText
      }
    });
  } catch (err) {
    console.error('Error in /api/ocr-correct:', err);
    res.status(500).json({ success: false, error: 'Failed to correct OCR text' });
  }
});

// Submit patient intake session
app.post('/api/intake', async (req, res) => {
  try {
    const { patient, intakeData, ocrData, isRedFlag: explicitRedFlag, redFlagReason: explicitReason, sessionId } = req.body;

    if (!intakeData) {
      return res.status(400).json({ success: false, error: 'intakeData is required' });
    }

    const isAyush = Boolean(intakeData?.ayush?.enabled);
    const department = isAyush ? 'AYUSH OPD' : 'General OPD';

    // Red flag evaluation (honoring explicit client evaluation if present)
    const redFlagResult = explicitRedFlag !== undefined
      ? { isRedFlag: Boolean(explicitRedFlag), reason: explicitReason || 'Immediate clinical attention required' }
      : evaluateRedFlag(intakeData);

    // Call LLM clinical summary wrapper
    const ocrText = ocrData?.extractedText || '';
    const clinicalSummary = await generateClinicalSummary(intakeData, ocrText);

    // If an existing session ID is provided (e.g., patient resumed after staff override), update record
    const existingId = sessionId || req.body.id;
    const existingPatient = existingId ? getPatientById(existingId) : null;

    if (existingPatient) {
      const updated = updatePatient(existingPatient.id, {
        department,
        intakeData,
        ocrData: {
          hasDocument: Boolean(ocrText && ocrText.trim().length > 0),
          fileName: ocrData?.fileName || existingPatient.ocrData?.fileName || null,
          extractedText: ocrText || existingPatient.ocrData?.extractedText || ''
        },
        summary: clinicalSummary,
        isRedFlag: existingPatient.isRedFlag || redFlagResult.isRedFlag,
        redFlagReason: existingPatient.redFlagReason || redFlagResult.reason,
        overriddenBy: req.body.overriddenBy || existingPatient.overriddenBy || null
      });

      console.log(`[Intake] Updated existing patient record ${updated.patient.name} (${updated.token})`);
      return res.status(200).json({
        success: true,
        message: 'Intake session updated successfully',
        data: updated
      });
    }

    // Generate unique ID & Token for new session
    const id = `pat-${Date.now()}-${uuidv4().slice(0, 6)}`;
    const token = generateTokenNumber(department, redFlagResult.isRedFlag);

    const newSession = {
      id,
      token,
      createdAt: new Date().toISOString(),
      department,
      patient: {
        name: patient?.name || 'Walk-in Patient',
        abhaId: patient?.abhaId || 'GUEST-' + Math.floor(100000 + Math.random() * 900000),
        age: patient?.age || 40,
        gender: patient?.gender || 'Not specified',
        phone: patient?.phone || 'Not provided',
        address: patient?.address || 'Local'
      },
      isRedFlag: redFlagResult.isRedFlag,
      redFlagReason: redFlagResult.reason,
      status: 'waiting', // Standard waiting queue status
      consultedAt: null,
      doctorNotes: '',
      intakeData,
      ocrData: {
        hasDocument: Boolean(ocrText && ocrText.trim().length > 0),
        fileName: ocrData?.fileName || null,
        extractedText: ocrText
      },
      summary: clinicalSummary
    };

    const saved = addPatientSession(newSession);
    console.log(`[Intake] Saved patient ${saved.patient.name} (${saved.token}) - RedFlag: ${saved.isRedFlag}`);

    res.status(201).json({
      success: true,
      message: 'Intake session recorded successfully',
      data: saved
    });
  } catch (err) {
    console.error('Error in /api/intake:', err);
    res.status(500).json({ success: false, error: 'Failed to process patient intake session' });
  }
});

// Update patient status, doctor notes, or mark consultation complete (Protected: Doctor or Nurse role required)
app.patch('/api/patients/:id', requireDoctorOrStaff, (req, res) => {
  try {
    const { status, doctorNotes, isRedFlag, consultedAt } = req.body;
    const updates = {};
    if (status !== undefined) {
      updates.status = status;
      if (status === 'completed' && !consultedAt) {
        updates.consultedAt = new Date().toISOString();
      }
    }
    if (consultedAt !== undefined) updates.consultedAt = consultedAt;
    if (doctorNotes !== undefined) updates.doctorNotes = doctorNotes;
    if (isRedFlag !== undefined) updates.isRedFlag = isRedFlag;

    const updated = updatePatient(req.params.id, updates);
    if (!updated) {
      return res.status(404).json({ success: false, error: 'Patient not found' });
    }

    console.log(`[Patient] Updated ${updated.patient.name} (${updated.token}) status: ${updated.status}`);
    res.json({ success: true, data: updated });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to update patient' });
  }
});

// OPD Stats
app.get('/api/stats', (req, res) => {
  try {
    const stats = getStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    res.status(500).json({ success: false, error: 'Failed to get stats' });
  }
});

// Serve built frontend (client/dist) in production (e.g. Render)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const clientDistPath = path.resolve(__dirname, '../client/dist');

if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

app.listen(PORT, '0.0.0.0', () => {
  console.log(`=======================================================`);
  console.log(`  MediKiosk Backend Server running on http://127.0.0.1:${PORT}`);
  console.log(`  OPD Intake, RBAC & Live Triage Engine active`);
  console.log(`=======================================================`);
});
