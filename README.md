# MediKiosk — AI-Powered Patient Intake Kiosk for Indian OPDs (with AYUSH)

> **Prototype Notice:** MediKiosk is an early-stage **prototype** built for demonstration and workflow validation, not a production medical system. It uses **hardcoded/seed data** (`server/patients.json`, `server/users.json`) for persistence and auth, and falls back to **rule-based deterministic logic** whenever an external AI API key is not configured or unavailable.

MediKiosk is a full-stack patient intake kiosk and clinical triage dashboard tailored for Indian Outpatient Departments (OPDs), including integrated **AYUSH** (Ayurveda, Yoga & Naturopathy, Unani, Siddha, and Homoeopathy) clinics.

---

## Key Features

- **13-Language Multilingual Intake:** Native-language support for English + 12 Indian languages (Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Urdu, Kannada, Odia, Malayalam, Punjabi, Assamese) via `react-i18next`, including Right-to-Left (RTL) layout for Urdu.
- **Voice Assistance:** Web Speech API integration (`SpeechRecognition` & `SpeechSynthesis`) with BCP-47 locale mapping (`hi-IN`, `bn-IN`, `ta-IN`, `ur-IN`, etc.).
- **Urgent Care Red-Flag Interrupt:** Rule-based screening immediately flags critical symptoms (e.g., severe chest pain, dyspnea at rest, heavy bleeding, loss of consciousness) and routes the patient to an Urgent Care notice with an `EMERG-XXX` priority token.
- **AYUSH Constitutional Intake:** Captures *Prakriti* (Vata, Pitta, Kapha), *Agni*, *Koshtha*, and related parameters alongside standard Review of Systems (ROS).
- **Client-Side Prescription OCR:** Uses `Tesseract.js` in the browser to extract text from uploaded prescriptions and lab slips.
- **AI Clinical Scribe with Rule-Based Fallback:** Generates a 6-part clinical summary using Google Gemini or Anthropic Claude when `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` is provided; otherwise, automatically uses the built-in **deterministic rule-based scribe**.
- **Real-Time Doctor Triage Dashboard:** Polls `/api/patients` every 3 seconds, pins red-flag patients to the top of the queue, and supports one-click consultation completion.

---

## Prototype Limitations & Fallbacks

- **Hardcoded / Seed Data:** Patient records and staff/doctor accounts are stored in local JSON files (`server/patients.json`, `server/users.json`) with in-memory session tokens. Data resets if the server filesystem is ephemeral (e.g., on Render's free tier).
- **Deterministic AI Fallback:** In `server/llm.js`, if `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` is missing or an API call fails, MediKiosk automatically uses rule-based templates to generate clinical summaries and OCR corrections.
- **Mocked ABDM / Bhashini Hooks:** National Health Stack integrations (ABHA, FHIR, Bhashini) are stubbed for prototype demonstration.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, `react-i18next`, `lucide-react`, `Tesseract.js` |
| **Backend** | Node.js (ESM), Express 4, `cors`, `dotenv`, `uuid` |
| **AI (Optional)** | Google Gemini / Anthropic Claude API (with deterministic rule-based fallback) |
| **Storage** | Local JSON files (`server/patients.json`, `server/users.json`) |

---

## Running Locally

### Option 1: Single Command (Production-like)

```bash
npm run build
npm start
```

Open **http://localhost:5000** in your browser.

### Option 2: Development Mode (Hot Reload)

Open two terminals in the `MediKiosk` root folder:

```bash
# Terminal 1 - Backend (http://localhost:5000)
npm run server
```

```bash
# Terminal 2 - Frontend (http://localhost:5173)
npm run client
```

---

## Deploying on Render

This repository includes [render.yaml](render.yaml) for single-service deployment on Render:

1. Push the repository to GitHub or GitLab.
2. Create a **New Web Service** (or **Blueprint**) on Render connected to the repo:
   - **Build Command:** `npm run render-build`
   - **Start Command:** `npm start`
3. *(Optional)* Add `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` in Render's **Environment** settings. If omitted, the app runs using its built-in rule-based clinical scribe.
