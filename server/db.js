import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DB_FILE = path.join(__dirname, 'data', 'patients.json');
const USERS_FILE = path.join(__dirname, 'data', 'users.json');

// In-memory cache synced to disk
let patientsCache = [];
let usersCache = [];

export function initDatabase() {
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      patientsCache = JSON.parse(raw);
      console.log(`[Database] Loaded ${patientsCache.length} patient records from ${DB_FILE}`);
    } else {
      console.warn(`[Database] ${DB_FILE} not found. Starting with empty database.`);
      patientsCache = [];
      saveDatabase();
    }
  } catch (err) {
    console.error('[Database] Failed to read patients db file:', err);
    patientsCache = [];
  }

  try {
    if (fs.existsSync(USERS_FILE)) {
      const rawUsers = fs.readFileSync(USERS_FILE, 'utf-8');
      usersCache = JSON.parse(rawUsers);
      console.log(`[Database] Loaded ${usersCache.length} staff accounts from ${USERS_FILE}`);
    } else {
      console.warn(`[Database] ${USERS_FILE} not found.`);
      usersCache = [];
    }
  } catch (err) {
    console.error('[Database] Failed to read users file:', err);
    usersCache = [];
  }
}

export function saveDatabase() {
  try {
    const dir = path.dirname(DB_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_FILE, JSON.stringify(patientsCache, null, 2), 'utf-8');
  } catch (err) {
    console.error('[Database] Failed to save db file:', err);
  }
}

// User / Staff Authentication Lookups
export function findUserByUsername(username) {
  return usersCache.find(u => u.username.toLowerCase() === (username || '').toLowerCase()) || null;
}

export function getUserById(id) {
  return usersCache.find(u => u.id === id) || null;
}

/**
 * Returns all patients, prioritized:
 * 1. Waiting Red Flag patients first
 * 2. Waiting non-red-flag patients next
 * 3. Completed patients last
 * 4. Newest registrations first within categories
 */
export function getAllPatients() {
  return [...patientsCache].sort((a, b) => {
    const aCompleted = a.status === 'completed' || a.status === 'Seen';
    const bCompleted = b.status === 'completed' || b.status === 'Seen';

    // Completed patients at the bottom
    if (!aCompleted && bCompleted) return -1;
    if (aCompleted && !bCompleted) return 1;

    // Red flag priority among active
    if (a.isRedFlag && !b.isRedFlag) return -1;
    if (!a.isRedFlag && b.isRedFlag) return 1;

    // Newest first
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
}

export function getPatientById(id) {
  return patientsCache.find(p => p.id === id) || null;
}

export function addPatientSession(newSession) {
  patientsCache.unshift(newSession);
  saveDatabase();
  return newSession;
}

export function updatePatient(id, updates) {
  const index = patientsCache.findIndex(p => p.id === id);
  if (index === -1) return null;

  patientsCache[index] = {
    ...patientsCache[index],
    ...updates,
    updatedAt: new Date().toISOString()
  };

  saveDatabase();
  return patientsCache[index];
}

/**
 * OPD Stats:
 * - redFlags: strictly counts active/waiting patients with isRedFlag === true
 * - waiting: count of patients with status !== 'completed' && status !== 'Seen'
 * - completed: count of patients with status === 'completed' || status === 'Seen'
 */
export function getStats() {
  const total = patientsCache.length;
  
  // Waiting/active patients: not completed
  const activePatients = patientsCache.filter(p => p.status !== 'completed' && p.status !== 'Seen');
  const waiting = activePatients.length;
  
  // Active priority red flags only!
  const redFlags = activePatients.filter(p => p.isRedFlag).length;

  const completed = total - waiting;
  const ayush = patientsCache.filter(p => p.department === 'AYUSH OPD' || p.intakeData?.ayush?.enabled).length;
  const general = total - ayush;

  return {
    total,
    waiting,
    completed,
    redFlags,
    ayush,
    general,
    lastUpdated: new Date().toISOString()
  };
}
