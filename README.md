# BharatVani — Every Citizen's Voice, A Better Tomorrow

A redesigned, voice-first civic issue reporting prototype. Citizens can report neighbourhood problems in their preferred language, add a location and optional photo, receive a reference ID, and check the status stored by this demo.

> **Prototype disclosure:** This project stores reports in its own database. It does not submit complaints to a municipality, government department, or public grievance portal. Admin status changes are demo records only.

## What is included

- Redesigned, responsive citizen-first interface.
- Five implemented interface languages: English, Kannada, Hindi, Tamil and Telugu. The selected language is shared across routes and remembered in local storage.
- Voice input using the browser Web Speech API where supported, with typed input as a fallback.
- Browser text-to-speech where supported.
- Complaint registration, category selection, problem location (manual/GPS/map), optional image evidence, generated reference ID and complaint tracking.
- Admin complaint review and status update protected by `BHARATVANI_ADMIN_TOKEN`.
- FastAPI backend, SQLite storage and Docker Compose setup.

## Voice recognition: read before demo

Voice recognition is **not guaranteed to work perfectly on every browser, device or language**. This build uses the browser's Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) for speech-to-text. Support and language quality are controlled by the browser, operating system, microphone permissions and network connection. Google Chrome generally offers the best compatibility, but language availability still varies.

Text-to-speech uses the browser's speech synthesis voices. A voice for every selected language may not be installed on the device.

The UI checks whether browser speech APIs are available and provides a text-entry fallback. It does not falsely claim that cloud ASR or translation is active. **BHASHINI cloud speech-to-text, translation and voice output are not configured in this prototype.** To add dependable cloud speech, obtain approved BHASHINI credentials and the correct service IDs for each language, then implement and test the server-side integration. Do not put API keys in frontend code or commit them to GitHub.

## Implemented interface languages

- English — `en-IN`
- Kannada — `kn-IN`
- Hindi — `hi-IN`
- Tamil — `ta-IN`
- Telugu — `te-IN`

The selector lists other scheduled Indian languages as coming soon; they are not presented as completed translations.

## Run with Docker Compose (recommended)

Requirements: Docker Desktop with the Linux engine running.

1. Copy `.env.example` to `.env`.
2. Set a long random `BHARATVANI_ADMIN_TOKEN` in `.env` if you want to use the admin dashboard. Leave it empty to keep admin access disabled.
3. From the folder containing `docker-compose.yml`, run:

```powershell
docker compose up --build -d
docker compose ps
```

4. Open:
   - Website: http://localhost:3000
   - API health: http://localhost:3000/api/health
   - API documentation: http://localhost:3000/api/docs

Stop:

```powershell
docker compose down
```

The SQLite data is stored in `data/`; uploaded evidence is stored in `backend/uploads/`.

## Run locally without Docker

Requirements: Python 3.11+ and Node.js 20+.

### Backend — terminal 1

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
$env:BHARATVANI_DATA_DIR = "..\data"
$env:BHARATVANI_UPLOAD_DIR = ".\uploads"
$env:BHARATVANI_ADMIN_TOKEN = "replace-with-a-long-random-token"
uvicorn app.main:app --reload
```

### Frontend — terminal 2

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` to `http://127.0.0.1:8000`.

## Demo journey

1. Select English, Kannada, Hindi, Tamil or Telugu from the header.
2. Move between Home, Report, Track and Admin. The selected language should remain active.
3. Open Report. Try the microphone in a supported browser, or type the complaint.
4. Select the issue category and provide the problem address or choose GPS/map.
5. Optionally attach a JPEG, PNG or WebP image up to 5 MB.
6. Submit and save the generated `BV-...` reference ID.
7. Open Track and enter the reference ID.
8. Open Admin, enter the configured token, and update the demo status.
9. Return to Track to verify the changed status.

## Important limitations and responsible use

- This is a hackathon demonstration, not a live government grievance channel.
- The sign-in screen is a demonstration placeholder; there is no citizen account system.
- Public tracking is based on an unguessable reference ID but has no rate limiter in this prototype. Do not use real sensitive citizen information in a public demo.
- Admin shared-token protection is a basic demo control, not production identity management.
- Browser microphone and geolocation generally require HTTPS or localhost.
- Before production, add proper authentication and authorization, rate limiting, audit logs, data retention/deletion controls, secure backups, HTTPS, monitoring, malware scanning and a privacy/legal review.
- Integrate official civic authorities only with documented permission and verified APIs.

## Project structure

```text
bharatvani/
├── frontend/       # React UI, translations and browser voice features
├── backend/        # FastAPI API, SQLite models and services
├── data/           # Persistent SQLite database
├── docker-compose.yml
├── .env.example
└── README.md
```
