# KEYCHECK: Public-Key Transfer Verification System

KEYCHECK is a full-stack cybersecurity and Governance, Risk, and Compliance (GRC) web application for comparing source and destination public keys, evaluating cryptographic security rules, and checking the consistency of accompanying transfer evidence records.

It brings together public-key identity comparison, configurable policy checks, simulated evidence validation, and plain-English result explanations inside a responsive **Emerald Green + Charcoal** dashboard built with React 19, Vite 8, Node.js, and Express 5.

> **Scope note:** KEYCHECK is an academic/portfolio demonstration project. It uses a read-only demonstration security policy, simulated JSON evidence records, browser `localStorage` for audit history, and a deterministic rule-based explainer. It does **not** authenticate real vendor HSM attestations, connect to an external LLM API, or use a persistent database yet.

---

## Table of Contents

1. [Problem Statement and Motivation](#1-problem-statement-and-motivation)
2. [Project Objectives](#2-project-objectives)
3. [How KEYCHECK Works](#3-how-keycheck-works)
4. [Implemented Features](#4-implemented-features)
5. [Technology Stack](#5-technology-stack)
6. [System Architecture and Project Structure](#6-system-architecture-and-project-structure)
7. [API Endpoints](#7-api-endpoints)
8. [Installation Prerequisites and Windows Setup](#8-installation-prerequisites-and-windows-setup)
9. [Running the Backend and Frontend](#9-running-the-backend-and-frontend)
10. [Running Tests and Production Build](#10-running-tests-and-production-build)
11. [Sample Verification Workflow and Possible Outcomes](#11-sample-verification-workflow-and-possible-outcomes)
12. [Security Considerations and Limitations](#12-security-considerations-and-limitations)
13. [Future Enhancements (Planned)](#13-future-enhancements-planned)
14. [Disclaimer](#14-disclaimer)

---

## 1. Problem Statement and Motivation

When cryptographic public keys move between systems or vendor environments, teams need to confirm more than just whether a transfer succeeded in one system's log. Specifically, they need to verify:

- Whether the **received public key** is bit-for-bit identical to the **original public key**.
- Whether both keys meet minimum **cryptographic security requirements** (for example, rejecting legacy 1024-bit RSA keys).
- Whether **source and destination evidence records** refer to the same key fingerprint and the same transfer operation.

Reviewing separate logs across disconnected tools is error-prone and makes it hard to spot subtle issues—such as identical keys that are cryptographically weak, or valid keys paired with mismatched transfer IDs. KEYCHECK explores a unified verification layer that evaluates all three checks separately and reports them in one clear assessment.

---

## 2. Project Objectives

- **Independent identity verification:** Compare public keys using normalized SPKI DER SHA-256 fingerprints instead of trusting raw text formatting or filenames.
- **Separation of concerns in verification:** Report **Key Identity**, **Security Policy Compliance**, and **Evidence Consistency** independently so one passing check never hides a failure in another.
- **Safe handling of uploads:** Enforce strict file-type, file-count, and file-size rules in memory, and reject recognized PEM private-key files.
- **Clear, explainable reporting:** Present structured results in a professional dashboard, export them as JSON, and explain outcomes in beginner-friendly language.
- **Maintainable modular architecture:** Organize the backend into config, routes, controllers, services, and middleware, and organize the frontend into API clients, constants, utilities, reusable components, and page views.

---

## 3. How KEYCHECK Works

The verification workflow runs end to end without writing uploaded files to disk:

1. **Select files in the dashboard:** On the **Key Verification** page, the user uploads two required PEM-encoded public keys (`sourceFile` and `destinationFile`) and optionally uploads two simulated JSON evidence records (`sourceEvidence` and `destinationEvidence`).
2. **Send multipart request:** The React frontend submits the files as `multipart/form-data` to `POST http://127.0.0.1:5000/api/verify`.
3. **Validate uploads (Multer middleware):** `uploadMiddleware.js` stores files temporarily in RAM (`memoryStorage`) and validates:
   - Maximum file size: **64 KB** per file.
   - Maximum file count: **4 files** per request.
   - Allowed extensions: `.pem` / `.pub` for public keys, `.json` for evidence.
   - Allowed field names only (`sourceFile`, `destinationFile`, `sourceEvidence`, `destinationEvidence`).
   - Upload errors pass automatically to the centralized Express error handler (`errorHandler.js`).
4. **Parse public keys and block private keys:** `keyService.js` trims each key file, rejects recognized `-----BEGIN ... PRIVATE KEY-----` blocks, requires `-----BEGIN PUBLIC KEY-----`, parses the key with Node.js `createPublicKey()`, exports it to standard **SPKI DER** binary format, calculates an uppercase **SHA-256** hex fingerprint, and reads algorithm details (`modulusLength` for RSA, `namedCurve` for EC).
5. **Compare key identity:** The controller compares `sourceKey.fingerprint === destinationKey.fingerprint` to produce `MATCH` or `MISMATCH`.
6. **Evaluate security policy:** `securityService.js` checks each key against `securityPolicy.js` (permitted algorithms, minimum RSA modulus length, approved elliptic curves).
7. **Validate simulated evidence and transfer linkage:** When provided, each JSON evidence file is parsed and checked for:
   - `evidenceMode === "SIMULATED"` (otherwise `NOT_VERIFIED`).
   - Expected `evidenceType` (`SOURCE_KEY_GENERATION` for source, `DESTINATION_KEY_IMPORT` for destination).
   - Expected `event` (`KEY_GENERATED` for source, `KEY_IMPORTED` for destination).
   - `result === "SUCCESS"`.
   - `publicKeyFingerprint` matches the uploaded key's SHA-256 fingerprint (case-insensitive).
   - Non-empty string `transferId`.
   - Valid `issuedAt` timestamp (parseable by `Date.parse`).
   - Matching `transferId` values between source and destination evidence (`transferLinkage`).
8. **Build combined assessment:** The backend combines Key Identity, Security Requirements, and Evidence Consistency into an overall status: `CHECKS_PASSED`, `INVESTIGATION_REQUIRED`, or `NOT_VERIFIED`.
9. **Display, record, explain, and export:** The frontend displays the report in **Results**, saves a sanitized copy (metadata, filenames, fingerprints, and assessment JSON—never raw uploaded key contents) to browser `localStorage` for **Overview** and **Audit History**, grounds the **AI Explanation Assistant** in the active record, and supports **JSON report download**.

---

## 4. Implemented Features

### Backend & Cryptographic Verification
- **Public-key upload and comparison:** Accepts two required PEM-encoded public keys via `POST /api/verify` and reports `MATCH` or `MISMATCH`.
- **Private-key rejection:** Blocks uploads matching `-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----` before hashing or assessment.
- **SHA-256 fingerprint generation:** Normalizes each key to SPKI DER format and computes a 64-character uppercase hexadecimal SHA-256 fingerprint using `node:crypto`.
- **RSA and EC key-strength assessment:** Extracts asymmetric key type and evaluates RSA `modulusLength` or EC `namedCurve`.
- **Demonstration security policy evaluation:** Enforces `KeyCheck Demonstration Policy`:
  - Allowed algorithms: `rsa`, `ec`.
  - Minimum RSA modulus length: `2048` bits.
  - Approved EC curves: `prime256v1` (P-256) and `secp384r1` (P-384).
- **Read-only policy endpoint:** Exposes the active demonstration policy via `GET /api/policy`.
- **Simulated evidence consistency checks:** Validates required JSON fields, event/category expectations, fingerprint match, operation result, and timestamp format.
- **Transfer ID linkage checks:** Confirms both source and destination evidence records reference the same `transferId`.
- **Unified verification assessments:** Returns per-check statuses (`PASSED`, `FAILED`, `NOT_VERIFIED`) and overall statuses (`CHECKS_PASSED`, `INVESTIGATION_REQUIRED`, `NOT_VERIFIED`).
- **Centralized upload and error handling:** Express 5 four-argument error-handling middleware (`errorHandler.js`) preserves safe JSON error responses (`{ status: 'error', message }`) without exposing stack traces, handles Multer `LIMIT_FILE_SIZE` and `LIMIT_FILE_COUNT` codes, and checks `res.headersSent` before responding.

### Frontend Enterprise Dashboard (Emerald Green + Charcoal Theme)
- **Responsive dashboard shell:** Official Emerald Green + Charcoal palette (`#111C1A`, `#1D3430`, `#29443C`, `#2DBA83`, `#E7F0EB`), collapsible mobile sidebar drawer, live backend status indicator, and URL-hash navigation across **six sections**:
  1. **Overview** — Real KPI counts computed from locally recorded verification runs, pure-SVG outcome donut chart, security pillar pass-rate bars, recent activity table, and a transparent roadmap status list (`IMPLEMENTED`, `LOCAL_ONLY`, `PLANNED`).
  2. **Key Verification** — Four drag-and-drop/browse upload slots (2 required public keys + 2 optional simulated evidence files), 64 KB size warnings, `.pem`/`.pub`/`.json` file guidance, clear/reset controls, loading state, and inline backend error reporting.
  3. **Results** — Three-pillar breakdown separating **Key Identity** (with copyable SHA-256 fingerprints, algorithm, key size, and curve), **Security Policy Compliance**, and **Evidence Consistency & Transfer ID Linkage**, plus **Download JSON Report** and **Explain in Assistant**.
  4. **Security Policy** — Displays the read-only policy loaded live from `GET /api/policy` (falling back to a clearly labelled local snapshot if the live endpoint cannot be reached), the latest key evaluation snapshot, and clearly marked planned governance items.
  5. **Audit History** — Searchable, status-filterable local verification trail stored in browser `localStorage` (up to 50 records), with inspect, JSON download, single-record delete, and clear-all confirmation.
  6. **AI Explanation Assistant** — Interactive plain-English Q&A workspace grounded strictly in the selected real verification record, with suggested prompts and record switching. Implemented as a **deterministic rule-based explainer** (no external LLM connected).
- **JSON report download:** Exports structured reports containing verification ID, timestamp, overall assessment, identity/security/evidence assessments, key details, fingerprints, and scope disclaimer.

---

## 5. Technology Stack

Only technologies confirmed in the project's `package.json` files and source code are listed below:

| Layer | Technology | Version / Notes |
|---|---|---|
| Frontend UI | React / React DOM | `^19.3.1` |
| Frontend Build Tool | Vite / `@vitejs/plugin-react` | `^8.4.0` / `^6.3.0` |
| Frontend Language & Styling | JavaScript (ES Modules), CSS Custom Properties | Pure CSS design tokens & responsive Grid/Flexbox; inline SVG icons & charts |
| Frontend Linting | ESLint | `^10.15.0` (with React Hooks & React Refresh plugins) |
| Frontend Routing & Storage | URL hash navigation, Browser `localStorage` | No third-party router or database client installed |
| Backend Runtime | Node.js | CommonJS (`"type": "commonjs"`); `TESTING_RESULTS.md` records `v24.20.0` |
| Backend Framework | Express | `^5.3.0` |
| Cross-Origin Support | CORS | `^2.8.6` (configured for `http://localhost:5173`) |
| File Upload Handling | Multer | `^2.5.0` (memory storage, 64 KB/file, max 4 files) |
| Cryptography | Node.js built-in `node:crypto` | `createPublicKey`, SPKI DER export, `createHash('sha256')` |
| Automated Testing | Node.js built-in test runner | `node:test` and `node:assert/strict` |
| Data Formats | PEM, SPKI DER, JSON | Multipart form-data uploads; JSON API responses |

---

## 6. System Architecture and Project Structure

### Request & Verification Architecture

```mermaid
flowchart LR
  UI["React 19 Dashboard (Vite :5173)"] -->|"GET /api/health"| Health["Express 5 App (index.js :5000)"]
  UI -->|"GET /api/policy"| Routes["verificationRoutes.js"]
  UI -->|"POST /api/verify (multipart)"| Routes
  Routes -->|"GET /policy"| PolicyCtrl["getSecurityPolicy()"]
  Routes -->|"POST /verify"| Upload["uploadMiddleware.js (Multer)"]
  Upload -->|"valid files"| VerifyCtrl["verifyKeys()"]
  Upload -->|"upload error"| Err["errorHandler.js"]
  VerifyCtrl --> KeySvc["keyService.js (node:crypto)"]
  VerifyCtrl --> SecSvc["securityService.js"]
  SecSvc --> PolicyCfg["securityPolicy.js"]
  PolicyCtrl --> PolicyCfg
  VerifyCtrl -->|"JSON report"| UI
  UI -->|"sanitized metadata"| LS["Browser localStorage (Audit History)"]
```

### Project Folder Structure

```text
KEYCHECK/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── securityPolicy.js         # Active demonstration policy configuration
│   │   ├── controllers/
│   │   │   └── verificationController.js # verifyKeys & getSecurityPolicy handlers
│   │   ├── middleware/
│   │   │   ├── errorHandler.js           # Centralized Express error-handling middleware
│   │   │   └── uploadMiddleware.js       # Multer memory storage, limits & extension filter
│   │   ├── routes/
│   │   │   └── verificationRoutes.js     # GET /policy and POST /verify router
│   │   └── services/
│   │       ├── keyService.js             # PEM parsing, private-key block, SPKI DER & SHA-256
│   │       └── securityService.js        # Algorithm, RSA key-size & EC curve checks
│   ├── test/
│   │   ├── errorHandler.test.js          # Unit tests EH01–EH05 (no running server needed)
│   │   └── verify.test.js                # Integration tests AT01–AT10 (requires live backend)
│   ├── index.js                          # Express app setup, CORS, /api/health, routes, listener
│   ├── package.json
│   └── package-lock.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   └── keycheckApi.js            # Fetch helpers for /health, /policy & /verify
│   │   ├── components/
│   │   │   ├── Charts.jsx                # Pure-SVG donut chart & pillar pass-rate bars
│   │   │   ├── Icons.jsx                 # Inline SVG icon set
│   │   │   ├── Sidebar.jsx               # Responsive navigation sidebar & API indicator
│   │   │   ├── StatusBadge.jsx           # Status chips and banners
│   │   │   └── Topbar.jsx                # Active view header, menu toggle & quick verify CTA
│   │   ├── constants/
│   │   │   ├── navigation.js             # Six dashboard route definitions & hash helpers
│   │   │   └── roadmap.js                # Roadmap status tags, curve labels & policy snapshot
│   │   ├── pages/
│   │   │   ├── OverviewPage.jsx          # KPIs, charts, recent runs & roadmap status
│   │   │   ├── KeyVerificationPage.jsx   # 4-slot drag-and-drop upload workspace
│   │   │   ├── ResultsPage.jsx           # 3-pillar report view & JSON download
│   │   │   ├── SecurityPolicyPage.jsx    # Policy rules, evaluation snapshot & planned items
│   │   │   ├── AuditHistoryPage.jsx      # Searchable localStorage audit log
│   │   │   └── AssistantPage.jsx         # Grounded rule-based explanation workspace
│   │   ├── styles/
│   │   │   ├── dashboard.css             # Complete responsive dashboard layout & components
│   │   │   └── tokens.css                # Emerald Green + Charcoal CSS custom properties
│   │   ├── utils/
│   │   │   ├── explanations.js           # Rule-based explanation generator
│   │   │   ├── history.js                # localStorage load/save, record creation & stats
│   │   │   └── status.js                 # Formatting, tones, report builder & file download
│   │   ├── App.jsx                       # Root dashboard shell and state orchestration
│   │   ├── App.css                       # Legacy stylesheet preserved (not imported by App.jsx)
│   │   ├── index.css                     # Global base reset importing tokens.css
│   │   └── main.jsx                      # React root entry point
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   └── vite.config.js
├── documentation/
│   └── TESTING_RESULTS.md                # Recorded prototype test & benchmark report
├── .gitignore
└── README.md
```

---

## 7. API Endpoints

Base URL (local development): `http://127.0.0.1:5000`

CORS allows requests from `http://localhost:5173`. JSON request body limit is `100kb`.

| Method | Endpoint | Purpose | Success Status |
|---|---|---|---|
| `GET` | `/api/health` | Confirms the backend Express server is running. | `200 OK` |
| `GET` | `/api/policy` | Returns the active read-only demonstration security policy. | `200 OK` |
| `POST` | `/api/verify` | Accepts uploaded public keys (and optional simulated evidence) and returns the combined verification report. | `200 OK` |

### `GET /api/health`

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "message": "KEYCHECK backend is running successfully!"
}
```

### `GET /api/policy`

**Response (`200 OK`):**
```json
{
  "status": "ok",
  "policy": {
    "name": "KeyCheck Demonstration Policy",
    "allowedAlgorithms": ["rsa", "ec"],
    "minimumRsaBits": 2048,
    "approvedEcCurves": ["prime256v1", "secp384r1"]
  },
  "mode": "READ_ONLY_DEMONSTRATION",
  "note": "This policy is enforced server-side for demonstration checks and is not a security certification."
}
```

### `POST /api/verify`

**Request (`multipart/form-data`):**

| Field Name | Required | Allowed Extensions | Max Size | Purpose |
|---|---|---|---|---|
| `sourceFile` | Yes | `.pem`, `.pub` | 64 KB | Original (source) PEM-encoded public key. |
| `destinationFile` | Yes | `.pem`, `.pub` | 64 KB | Received (destination) PEM-encoded public key. |
| `sourceEvidence` | No | `.json` | 64 KB | Simulated source key-generation evidence record. |
| `destinationEvidence` | No | `.json` | 64 KB | Simulated destination key-import evidence record. |

**Success Response (`200 OK`) — top-level fields:**

| Field | Purpose |
|---|---|
| `status` | `"ok"` on success. |
| `message` | `"Key and evidence verification completed."` |
| `identityVerification` | `{ keysMatch: boolean, result: "MATCH" \| "MISMATCH" }`. |
| `securityAssessment` | `{ policyName, overallStatus, source, destination }` with per-check results. |
| `evidenceAssessment` | `{ overallStatus, source, destination, transferLinkage, note }`. |
| `overallAssessment` | `{ status, message, checks, scopeNote }` combining all three pillars. |
| `source` | `{ algorithm, fingerprint, modulusLength, namedCurve }` for the source public key. |
| `destination` | `{ algorithm, fingerprint, modulusLength, namedCurve }` for the destination public key. |

**Error Response (`400 Bad Request`):**
```json
{
  "status": "error",
  "message": "Each file must be 64 KB or smaller."
}
```
Returned when a file is missing, exceeds 64 KB (`LIMIT_FILE_SIZE`), exceeds 4 files (`LIMIT_FILE_COUNT`), uses an unexpected field, has an unsupported extension, contains a recognized private-key header, or fails PEM parsing.

---

## 8. Installation Prerequisites and Windows Setup

### Prerequisites
- **Node.js** (modern LTS / v24.x — `node:test` and global `fetch` required; `documentation/TESTING_RESULTS.md` records Node.js `v24.20.0`).
- **npm** (bundled with Node.js).
- **Git** (optional, for cloning the repository).
- **PowerShell** or Windows Terminal.

> **Windows PowerShell tip:** If running `npm` fails due to execution policy blocking `npm.ps1`, use `npm.cmd` instead (for example, `npm.cmd install` and `npm.cmd run dev`).

### Step-by-Step Setup

1. **Clone the repository and enter the project folder:**
   ```powershell
   git clone https://github.com/asumanah56/KEYCHECK.git
   cd KEYCHECK
   ```

2. **Install backend dependencies:**
   ```powershell
   cd backend
   npm install
   ```

3. **Install frontend dependencies (from the repository root):**
   ```powershell
   cd ..\frontend
   npm install
   ```

---

## 9. Running the Backend and Frontend

Run the backend and frontend in **two separate PowerShell terminals**.

### Terminal 1 — Start the Backend

```powershell
cd "c:\webdev\first project\KEYCHECK\backend"
node index.js
```

Expected startup message:
```text
KEYCHECK backend running at http://127.0.0.1:5000
```

Verify the running endpoints (optional, from another terminal):
```powershell
Invoke-RestMethod http://127.0.0.1:5000/api/health
Invoke-RestMethod http://127.0.0.1:5000/api/policy
```

> **Note:** Restart `node index.js` whenever backend files change, because Node does not auto-reload by default.

### Terminal 2 — Start the Frontend

```powershell
cd "c:\webdev\first project\KEYCHECK\frontend"
npm run dev
```

Open the URL printed by Vite in your browser: **`http://localhost:5173`**

> Use `http://localhost:5173` (not `http://127.0.0.1:5173`) so requests match the backend's configured CORS origin (`origin: 'http://localhost:5173'`).

---

## 10. Running Tests and Production Build

### Backend Automated Tests

`backend/package.json` currently still has the default placeholder `"test"` script, so run the Node.js built-in test runner directly from `backend/`:

1. **Error-handler unit tests (`EH01`–`EH05`, no server required):**
   ```powershell
   cd "c:\webdev\first project\KEYCHECK\backend"
   node --test test/errorHandler.test.js
   ```
   Covers `LIMIT_FILE_SIZE`, `LIMIT_FILE_COUNT`, custom error message passthrough, empty message fallback, and `res.headersSent` delegation to `next(err)`.

2. **Verification & upload integration tests (`AT01`–`AT10`, backend must be running on port `5000`):**
   ```powershell
   cd "c:\webdev\first project\KEYCHECK\backend"
   node --test test/verify.test.js
   ```
   Covers `AT01` (different keys → `MISMATCH`), `AT02` (identical keys → `MATCH`), `AT03` (RSA 1024-bit policy failure), `AT04` (missing evidence → `NOT_VERIFIED`), `AT05` (mismatched transfer IDs), `AT06` (invalid key extension), `AT07` (invalid evidence extension), `AT08` (file > 64 KB), `AT09` (unexpected upload field), and `AT10` (missing destination key).

3. **Backend syntax checks:**
   ```powershell
   cd "c:\webdev\first project\KEYCHECK\backend"
   node --check index.js
   node --check src/middleware/errorHandler.js
   node --check src/routes/verificationRoutes.js
   node --check src/controllers/verificationController.js
   node --check test/errorHandler.test.js
   node --check test/verify.test.js
   ```

### Frontend Lint and Production Build

```powershell
cd "c:\webdev\first project\KEYCHECK\frontend"
npm run lint
npm run build
npm run preview
```

### Recorded Verification & Test Evidence

#### Confirmed Manually by Project Owner (in VS Code)
The following checks were executed and confirmed manually by the project owner on the current version:

| Check | Command | Confirmed Result |
|---|---|---|
| Error-handler unit tests (`EH01`–`EH05`) | `node --test test/errorHandler.test.js` | **5/5 passed** |
| Verification & upload integration tests (`AT01`–`AT10`) | `node --test test/verify.test.js` *(backend running)* | **10/10 passed** |
| Live read-only policy endpoint | `Invoke-RestMethod http://127.0.0.1:5000/api/policy` | **Succeeded** (returned policy response) |
| Frontend production build | `npm.cmd run build` *(in `frontend/`)* | **Succeeded** |

#### Earlier Prototype Results in `documentation/TESTING_RESULTS.md`
The existing project report [documentation/TESTING_RESULTS.md](documentation/TESTING_RESULTS.md) also records the following earlier prototype results:
- **Automated backend tests (`AT01`–`AT05`):** 5 passed, 0 failed (~762 ms).
- **Manual functional tests (`MT01`–`MT13`):** Documented scenarios including match, mismatch, weak RSA-1024 key, missing/invalid evidence, unsupported `.txt` extension, and malformed PEM.
- **Local sequential benchmark (3 warm-up + 20 measured requests):** 20/20 succeeded; average `7.60 ms`, min `5.30 ms`, max `13.04 ms`, median `7.75 ms`, P95 `9.49 ms` (small local development benchmark only, not a production load test).

#### Checks Not Yet Confirmed / Recorded
- Frontend lint check (`npm run lint` / `npm.cmd run lint`) — result not yet recorded.
- Production preview verification (`npm run preview` / `npm.cmd run preview`) — result not yet recorded.
- Formal production load testing, security review/penetration testing, and deployment hardening — not yet performed.

---

## 11. Sample Verification Workflow and Possible Outcomes

### Sample Simulated Evidence JSON Format

Source evidence (`source-evidence.json`):
```json
{
  "evidenceMode": "SIMULATED",
  "evidenceType": "SOURCE_KEY_GENERATION",
  "transferId": "KC-DEMO-001",
  "event": "KEY_GENERATED",
  "result": "SUCCESS",
  "publicKeyFingerprint": "<UPPERCASE_OR_LOWERCASE_SHA256_HEX_OF_SOURCE_KEY>",
  "issuedAt": "2026-12-30T10:00:00.000Z"
}
```

Destination evidence (`destination-evidence.json`):
```json
{
  "evidenceMode": "SIMULATED",
  "evidenceType": "DESTINATION_KEY_IMPORT",
  "transferId": "KC-DEMO-001",
  "event": "KEY_IMPORTED",
  "result": "SUCCESS",
  "publicKeyFingerprint": "<UPPERCASE_OR_LOWERCASE_SHA256_HEX_OF_DESTINATION_KEY>",
  "issuedAt": "2026-12-30T10:02:00.000Z"
}
```

### Possible Overall Outcomes

How `buildOverallAssessment()` determines the final result:

| Condition Across the 3 Pillars | Overall Status | Meaning |
|---|---|---|
| One or more pillar checks is `FAILED` (key mismatch, policy violation, fingerprint mismatch, wrong event/category/result, or mismatched transfer IDs) | `INVESTIGATION_REQUIRED` | At least one check failed; do not trust the transfer without investigation. |
| No `FAILED` checks, and one or more checks is `NOT_VERIFIED` (missing evidence files, invalid JSON, missing `transferId`/`issuedAt`, or missing `evidenceMode: "SIMULATED"`) | `NOT_VERIFIED` | Verification could not be fully completed because information is missing or unverified. |
| All three pillars (`Key Identity`, `Security Requirements`, `Evidence Consistency`) are `PASSED` | `CHECKS_PASSED` | All configured demonstration checks passed. |

---

## 12. Security Considerations and Limitations

- **Public keys only:** Never upload private keys, keystores, passwords, or credentials. `keyService.js` blocks recognized PEM private-key headers, but users should still keep private material out of the browser and server entirely.
- **Demonstration policy only:** `KeyCheck Demonstration Policy` (RSA/EC, RSA ≥ 2048 bits, EC `prime256v1`/`secp384r1`) is a configurable example policy for learning and demos—it is **not** a formal compliance standard or security certification.
- **Simulated evidence only:** JSON evidence validation checks structural and field consistency only. It does **not** verify cryptographic vendor signatures, connect to Entrust/Thales or other HSM systems, or prove real hardware-backed key generation/import operations.
- **Matching fingerprints ≠ provenance:** Identical SHA-256 fingerprints prove two public keys are equal for the comparison; they do not prove who created the key or that the transfer channel was authorized.
- **Browser `localStorage` audit history:** Audit History stores up to 50 sanitized records locally in the user's browser. Clearing browser data removes the history, records are not shared across devices/users, and there is no server-side database, authentication, or access control yet.
- **Rule-based Explanation Assistant:** The AI Explanation Assistant runs deterministically in the browser using rules grounded in the active verification output. It is **not** connected to an external LLM API and never replaces cryptographic checks.
- **Upload & error-handler scope:** Files are buffered in memory (64 KB/file, 4 files max). Currently, `errorHandler.js` responds with HTTP `400` for errors routed to it (including unexpected errors), and `verificationController.js` handles its own `try/catch` directly rather than forwarding errors with `next(error)`.
- **Local development networking:** Backend binds to `127.0.0.1:5000` with CORS restricted to `http://localhost:5173`. Production hardening (HTTPS, authentication, rate limiting, environment-based config, load testing) is not implemented.

---

## 13. Future Enhancements (Planned)

The following items are **planned** and are **not implemented** in the current version of KEYCHECK:

- **Database & authentication:** Supabase / PostgreSQL persistence, user authentication, authorization, and Row Level Security (RLS) to replace browser `localStorage` audit history.
- **Frontend stack migration (incremental):** Optional migration to TypeScript, Tailwind CSS, and React Router once dependencies are approved.
- **Declarative policy engine:** Open Policy Agent (OPA) with Rego policies to replace static demonstration rules, with controlled policy editing after authentication is in place.
- **Cryptographic visibility & PQC:** CycloneDX Cryptography Bill of Materials (CBOM) export and post-quantum cryptography readiness flagging.
- **Connected AI assistant:** Secure server-side LLM integration grounded strictly in verification output without exposing secrets or raw sensitive data.
- **Vendor / HSM evidence verification:** Verification of digitally signed, authentic vendor attestations rather than simulated JSON records.
- **Backend hygiene & error-status refinement:** Separating Express `app` export from `app.listen()`, forwarding controller errors through `next(error)`, distinguishing `400` vs `500` responses, and updating `backend/package.json`'s `test` script.
- **CI/CD & deployment:** GitHub Actions automated testing/linting, Vercel frontend deployment, and secure backend hosting with documented environment configuration.

---

## 14. Disclaimer

KEYCHECK is an educational and portfolio prototype designed to demonstrate full-stack development, public-key fingerprint comparison, configurable policy checking, and simulated evidence consistency workflows.

Results produced by KEYCHECK are based on a configurable demonstration policy and simulated evidence records. They do **not** authenticate real vendor attestations, prove actual Hardware Security Module (HSM) operations, certify cryptographic compliance, or establish production readiness.

**Never upload private keys, secrets, or sensitive credentials to this application.**
