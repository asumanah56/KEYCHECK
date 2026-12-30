# KEYCHECK — System Architecture Documentation

## 1. Project Overview

KEYCHECK is a full-stack cybersecurity and Governance, Risk, and Compliance (GRC) application designed to compare source and destination public keys, evaluate configurable cryptographic security requirements, and validate the consistency of simulated transfer evidence records.

The application follows a decoupled **frontend–backend architecture** featuring:

- A responsive **React 19 + Vite 8** enterprise dashboard using the **Emerald Green + Charcoal** theme (`#111C1A`, `#1D3430`, `#29443C`, `#2DBA83`, `#E7F0EB`).
- A modular **Node.js + Express 5** REST API for health checks, read-only security-policy retrieval, and multipart public-key/evidence verification.
- Client-side **browser `localStorage`** persistence for sanitized audit history (no database is implemented yet).
- A deterministic **rule-based Explanation Assistant** grounded strictly in real verification JSON output (no external LLM is connected).

> **Scope note:** KEYCHECK uses a read-only demonstration security policy and simulated JSON evidence records. It does not authenticate real vendor attestations or prove actual Hardware Security Module (HSM) operations.

---

## 2. Technology Architecture

Only technologies confirmed in the project's `package.json` files and source code are listed:

### Frontend (`frontend/`, ES Modules)
- **React** (`^19.3.1`) & **React DOM** (`^19.3.1`)
- **Vite** (`^8.4.0`) & **@vitejs/plugin-react** (`^6.3.0`)
- **JavaScript** (ES Modules)
- **CSS Custom Properties** (`tokens.css` & `dashboard.css` — responsive Grid/Flexbox, no CSS framework installed)
- **Inline SVG** icons (`Icons.jsx`) and data-driven charts (`Charts.jsx`)
- **URL hash navigation** (`window.location.hash` via `constants/navigation.js`)
- **Browser `localStorage`** for client-side audit history
- **ESLint** (`^10.15.0`) with React Hooks and React Refresh plugins

### Backend (`backend/`, CommonJS)
- **Node.js** (`"type": "commonjs"`)
- **Express** (`^5.3.0`)
- **CORS** (`^2.8.6`) — allows `http://localhost:5173`
- **Multer** (`^2.5.0`) — temporary in-memory multipart upload handling

### Cryptographic Processing
- Node.js built-in **`node:crypto`** module (`createPublicKey`, `createHash`)
- **PEM** parsing and **SPKI DER** canonical export
- **SHA-256** uppercase hexadecimal public-key fingerprint calculation

### Evidence & Data Processing
- UTF-8 **JSON** parsing and object validation
- Structural/field consistency validation for simulated records
- Case-insensitive public-key fingerprint comparison
- Source/destination **Transfer ID** linkage comparison

### Automated Testing
- Node.js built-in test runner (**`node:test`** and **`node:assert/strict`**)

---

## 3. System Architecture Diagram

The diagram below reflects the actual sequential dependency order implemented in `verificationController.js`: public keys are parsed **before** security checks and evidence fingerprint matching run.

```mermaid
flowchart TD
    U["User"] --> FE["React 19 Dashboard (Vite :5173)"]

    subgraph Frontend["Frontend Modules (frontend/src/)"]
        FE --> NAV["6 Dashboard Sections (Hash Navigation)"]
        FE --> API_CLIENT["API Client (api/keycheckApi.js)"]
        FE --> LS["Browser localStorage (utils/history.js)"]
        FE --> EXPLAIN["Rule-Based Explainer (utils/explanations.js)"]
        FE --> EXPORT["JSON Report Builder (utils/status.js)"]
    end

    API_CLIENT -->|"GET /api/health"| HEALTH["Health Route (backend/index.js :5000)"]
    API_CLIENT -->|"GET /api/policy"| ROUTES["Express Router (verificationRoutes.js)"]
    API_CLIENT -->|"POST /api/verify (multipart/form-data)"| ROUTES

    ROUTES -->|"GET /policy"| POL_CTRL["getSecurityPolicy()"]
    POL_CTRL --> POL_CFG["securityPolicy.js"]

    ROUTES -->|"POST /verify"| MUL["uploadMiddleware.js (Multer Memory Storage)"]
    MUL -->|"Limit / Filter Error"| ERR["errorHandler.js (HTTP 400 JSON)"]
    MUL -->|"Validated Buffers"| VERIFY["verifyKeys() (verificationController.js)"]

    VERIFY -->|"Step 1: Parse Source & Dest"| KEY_SVC["keyService.js (PEM -> SPKI DER -> SHA-256)"]
    KEY_SVC -->|"Step 2a: Compare Fingerprints"| ID["Identity Comparison (MATCH / MISMATCH)"]
    KEY_SVC -->|"Step 2b: Parsed Key Metadata"| SEC_SVC["securityService.js"]
    SEC_SVC --> POL_CFG
    KEY_SVC -->|"Step 2c: Expected Fingerprints"| EV["validateEvidence() & transferLinkage"]

    ID --> AGG["buildOverallAssessment()"]
    SEC_SVC --> AGG
    EV --> AGG

    AGG -->|"HTTP 200 JSON Report"| API_CLIENT
    ERR -->|"HTTP 400 Error JSON"| API_CLIENT

    API_CLIENT --> LS
    LS --> NAV
    LS --> EXPLAIN
    LS --> EXPORT
```

---

## 4. Component Description

### A. Frontend Architecture & Six Dashboard Sections (`frontend/src/`)

The React 19 frontend uses a modular folder structure with a centralized API client (`api/keycheckApi.js`), reusable UI components (`components/`), page views (`pages/`), constants (`constants/`), utilities (`utils/`), and CSS design tokens (`styles/tokens.css`, `styles/dashboard.css`).

> A legacy stylesheet (`frontend/src/App.css`) remains in the repository for reference and is not imported by the active `App.jsx`.

**Shared layout & components:**
- `Sidebar.jsx` — Responsive Deep Emerald navigation sidebar (collapsible mobile drawer), live backend connection indicator, and audit history count badge.
- `Topbar.jsx` — Active section header, mobile menu toggle, clickable backend status chip (re-runs `/api/health` and `/api/policy`), and quick-verify action button.
- `StatusBadge.jsx` — Consistent semantic chips and banners (`PASSED`, `FAILED`, `NOT_VERIFIED`, `MATCH`, `MISMATCH`, `CHECKS_PASSED`, `INVESTIGATION_REQUIRED`, `IMPLEMENTED`, `LOCAL_ONLY`, `PLANNED`, `LIVE`, `SNAPSHOT`, `ONLINE`, `OFFLINE`).
- `Charts.jsx` — Pure-SVG donut outcome chart and security pillar pass-rate bars driven solely by recorded local verification runs.
- `Icons.jsx` — Minimal inline SVG icon library.

**Six implemented dashboard sections (URL-hash routed via `constants/navigation.js`):**

| Section (Hash) | Component | Responsibilities |
|---|---|---|
| **Overview** (`#overview`) | `OverviewPage.jsx` | Displays real KPI counts (`Total`, `Checks Passed`, `Investigation Required`, `Not Verified`), outcome donut chart, pillar pass-rate bars, recent activity table (up to 5 runs, honest empty state at 0 runs), and roadmap status panel (`IMPLEMENTED`, `LOCAL_ONLY`, `PLANNED`). |
| **Key Verification** (`#verify`) | `KeyVerificationPage.jsx` | Four drag-and-drop/browse upload slots (2 required public keys: `.pem`/`.pub`, 2 optional simulated evidence files: `.json`), 64 KB size warning indicator, private-key warning banner, backend-offline alert, clear/reset button, loading state, and inline error display. |
| **Results** (`#results`) | `ResultsPage.jsx` | Displays the combined overall assessment and clearly separates **Key Identity** (with copyable SHA-256 fingerprints, algorithm, key size, curve), **Security Policy Compliance**, and **Evidence Consistency & Transfer ID Linkage**, plus **Explain in Assistant** and **Download JSON Report** actions. |
| **Security Policy** (`#policy`) | `SecurityPolicyPage.jsx` | Fetches and displays the active read-only policy from `GET /api/policy` (transparently falling back to a labelled local snapshot if `/api/policy` cannot be reached), shows the latest key evaluation snapshot, and presents clearly labelled **Planned** governance items (OPA/Rego, CycloneDX CBOM, PQC readiness). |
| **Audit History** (`#history`) | `AuditHistoryPage.jsx` | Displays the searchable, status-filterable list of locally recorded verification runs with open/inspect, JSON report download, single-record delete, and clear-all confirmation. Clearly notes that storage is browser-local. |
| **AI Explanation Assistant** (`#assistant`) | `AssistantPage.jsx` | Interactive Q&A workspace grounded in the selected real verification record with suggested prompts and record switching. Implemented as a **deterministic client-side rule-based explainer** — not a connected external LLM. |

### B. Backend Express Application (`backend/`)

The backend follows a layered modular structure:

```text
backend/
├── index.js                              # Express app setup, CORS, JSON limit, /api/health, routes, error handler, listener
├── src/
│   ├── config/securityPolicy.js          # Demonstration policy definition
│   ├── routes/verificationRoutes.js      # GET /policy and POST /verify mounted under /api
│   ├── controllers/verificationController.js  # verifyKeys(), validateEvidence(), buildOverallAssessment(), getSecurityPolicy()
│   ├── middleware/
│   │   ├── uploadMiddleware.js           # Multer memoryStorage, limits & extension filter
│   │   └── errorHandler.js               # Centralized 4-argument Express error middleware
│   └── services/
│       ├── keyService.js                 # PEM parsing, private-key rejection, SPKI DER, SHA-256
│       └── securityService.js            # Policy evaluation for RSA / EC keys
└── test/
    ├── errorHandler.test.js              # Unit tests EH01–EH05 (isolated)
    └── verify.test.js                    # Integration tests AT01–AT10 (live backend)
```

Server configuration in `backend/index.js`:
- Binds to `http://127.0.0.1:5000`.
- Configures CORS for `origin: 'http://localhost:5173'`.
- Configures `express.json({ limit: '100kb' })`.
- Mounts `GET /api/health` directly, mounts `verificationRoutes` under `/api`, and registers `errorHandler` **after** all routes.

### C. File Upload & Centralized Error-Handling Middleware

**`uploadMiddleware.js` (Multer):**
- Uses `multer.memoryStorage()` (no uploaded files written to disk).
- Maximum file size: **64 KB** (`64 * 1024` bytes) per file.
- Maximum file count: **4** files per request.
- Expected route field names (`maxCount: 1` each): `sourceFile`, `destinationFile`, `sourceEvidence`, `destinationEvidence`.
- Extension filter: `.pem` and `.pub` for public-key fields; `.json` for evidence fields.

**`errorHandler.js` (Express error-handling middleware):**
- Uses the exact four-argument Express signature: `(err, req, res, next)`.
- Checks `if (res.headersSent) return next(err);` to prevent double-response crashes.
- Translates Multer error codes:
  - `LIMIT_FILE_SIZE` → `'Each file must be 64 KB or smaller.'`
  - `LIMIT_FILE_COUNT` → `'A maximum of four files is allowed.'`
  - Otherwise uses `err?.message || 'Request could not be processed.'`
- Responds with HTTP `400` and `{ status: 'error', message }` without exposing stack traces.
- Note: `verifyKeys` currently wraps its body in a local `try/catch` that also returns HTTP `400 { status: 'error', message: error.message }` directly rather than forwarding via `next(error)`.

### D. Public-Key Identity Verification Service (`keyService.js`)

For each uploaded public-key file:
1. Reads UTF-8 text from `file.buffer` and trims whitespace.
2. Rejects recognized private-key PEM headers matching `/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/`.
3. Requires the text to start with `-----BEGIN PUBLIC KEY-----`.
4. Parses the key using `crypto.createPublicKey(pemText)`.
5. Exports the key in standard **SPKI DER** binary format (`{ type: 'spki', format: 'der' }`).
6. Computes an uppercase hexadecimal **SHA-256** fingerprint using `crypto.createHash('sha256')`.
7. Returns `{ algorithm, fingerprint, modulusLength, namedCurve }`.

`verifyKeys` compares `sourceKey.fingerprint === destinationKey.fingerprint` to produce `MATCH` or `MISMATCH`.

### E. Security Policy Configuration & Service (`securityPolicy.js`, `securityService.js`)

Current `KeyCheck Demonstration Policy` (read-only):
- `allowedAlgorithms`: `['rsa', 'ec']`
- `minimumRsaBits`: `2048`
- `approvedEcCurves`: `['prime256v1', 'secp384r1']` (P-256 and P-384)

Evaluation checks:
- **Algorithm:** `PASSED` if listed in `allowedAlgorithms`, otherwise `FAILED`.
- **RSA key strength:** For `rsa`, `PASSED` if `modulusLength` is a number `>= 2048`, otherwise `FAILED`.
- **Elliptic curve:** For `ec`, `NOT_VERIFIED` if `namedCurve` is missing; `PASSED` if listed in `approvedEcCurves`, otherwise `FAILED`.

Each key's status and the combined security status resolve via `FAILED` > `NOT_VERIFIED` > `PASSED`.

### F. Evidence Consistency Validator (`validateEvidence` in `verificationController.js`)

If an evidence file is missing, contains invalid JSON, or does not parse to a non-null plain JSON object (e.g., an array or primitive), the validator returns `NOT_VERIFIED` with `transferId: null` and `checks: []`.

Otherwise, it runs seven checks per record:
1. **Evidence type:** `PASSED` only if `record.evidenceMode === 'SIMULATED'`, otherwise `NOT_VERIFIED`.
2. **Evidence category:** `record.evidenceType` equals `'SOURCE_KEY_GENERATION'` (source) or `'DESTINATION_KEY_IMPORT'` (destination).
3. **Event:** `record.event` equals `'KEY_GENERATED'` (source) or `'KEY_IMPORTED'` (destination).
4. **Operation result:** `record.result` equals `'SUCCESS'`.
5. **Public-key fingerprint:** Case-insensitive match between `record.publicKeyFingerprint` and the uploaded key's uppercase SHA-256 fingerprint (`NOT_VERIFIED` if non-string, `FAILED` if mismatched).
6. **Transfer ID:** Non-empty trimmed string (`PASSED` or `NOT_VERIFIED`).
7. **Timestamp:** Valid date string parseable by `Date.parse(record.issuedAt)` (`PASSED` or `NOT_VERIFIED`).

Finally, `transferLinkage` compares source and destination `transferId` values (`NOT_VERIFIED` if either is missing, `PASSED` if equal, `FAILED` if different). These checks establish internal record consistency only—not authenticity of real vendor attestations.

### G. Overall Assessment Engine (`buildOverallAssessment`)

Combines the three verification pillars:
1. **Key Identity** (`PASSED` if `keysMatch`, else `FAILED`)
2. **Security Requirements** (`securityAssessment.overallStatus`)
3. **Evidence Consistency** (`evidenceAssessment.overallStatus`)

Overall result precedence:
- Any pillar `FAILED` → **`INVESTIGATION_REQUIRED`**
- Else any pillar `NOT_VERIFIED` → **`NOT_VERIFIED`**
- Else → **`CHECKS_PASSED`**

### H. Local Browser Audit History (`frontend/src/utils/history.js`)

- Persists completed runs in browser `localStorage` under key `keycheck_audit_history_v1` (capped at `50` most recent records).
- Each stored record contains: generated `id` (`KC-YYYYMMDD-XXXX`), `createdAt`, pillar summary statuses, uploaded **filenames only**, and the backend's JSON `result`.
- **Raw uploaded file contents (`.pem`, `.pub`, `.json` buffers) are never persisted in `localStorage`.**
- Powers KPI counts/charts on **Overview**, the searchable/filterable table on **Audit History**, and record selection in **Results** and **Assistant**.

### I. Rule-Based Explanation Assistant (`frontend/src/utils/explanations.js`, `AssistantPage.jsx`)

- Operates **deterministically in the browser** using structured inspection of the active verification record and keyword-matched explanation templates.
- Explains overall pass/fail/not-verified outcomes, flagged checks, the three-pillar distinction, SHA-256 fingerprints, RSA-1024 rejection, and simulated-evidence limitations.
- **Not a real LLM:** No external AI API or cloud model is connected. It never performs cryptographic verification or invents security findings.

### J. JSON Report Generation & Download (`frontend/src/utils/status.js`)

`buildReportPayload()` constructs a downloadable JSON file named `<verificationId>-Report.json` containing:
- `project` (`"KEYCHECK"`)
- `reportTitle` (`"Public-Key Transfer Verification Report"`)
- `verificationId`
- `generatedAt`
- `overallAssessment`
- `identityVerification`
- `securityAssessment`
- `evidenceAssessment`
- `publicKeyDetails` (`source` and `destination` metadata objects)
- `publicKeyFingerprints` (`original` and `received`)
- `disclaimer`

---

## 5. API Architecture

Base URL (local development): `http://127.0.0.1:5000` (CORS allowed for `http://localhost:5173`).

### `GET /api/health`
- **Purpose:** Verifies that the backend Express server is running.
- **Response (`200 OK`):**
  ```json
  {
    "status": "ok",
    "message": "KEYCHECK backend is running successfully!"
  }
  ```

### `GET /api/policy`
- **Purpose:** Returns the active read-only demonstration security policy enforced by the backend.
- **Response (`200 OK`):**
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
- **Content Type:** `multipart/form-data`
- **Accepted Fields:** `sourceFile` (required, `.pem`/`.pub`), `destinationFile` (required, `.pem`/`.pub`), `sourceEvidence` (optional, `.json`), `destinationEvidence` (optional, `.json`). Max 64 KB per file, max 4 files total.
- **Success Response (`200 OK`):** JSON object containing `status`, `message`, `identityVerification`, `securityAssessment`, `evidenceAssessment`, `overallAssessment`, `source`, and `destination`.
- **Error Response (`400 Bad Request`):** JSON object `{ "status": "error", "message": "..." }` returned by `errorHandler.js` (upload/limit errors) or `verifyKeys` (missing keys, private-key rejection, invalid PEM).

---

## 6. Data Flow

1. On initial load, `App.jsx` calls `GET /api/health` and `GET /api/policy` (falling back to a clearly labelled local policy snapshot if `/api/policy` cannot be reached) and loads any existing sanitized records from `localStorage`.
2. User navigates to **Key Verification** and selects two public keys (plus optional simulated evidence JSON files).
3. `keycheckApi.js` sends a `multipart/form-data` `POST` request to `/api/verify`.
4. `uploadMiddleware.js` validates field names, file count (≤ 4), file size (≤ 64 KB), and extensions in memory. Any violation jumps directly to `errorHandler.js`, which returns HTTP `400` JSON.
5. `verifyKeys()` calls `keyService.js` to reject recognized private keys, parse both PEM public keys, export SPKI DER, compute SHA-256 fingerprints, and extract algorithm details.
6. Using the parsed keys and fingerprints, `verifyKeys()` computes identity comparison (`MATCH`/`MISMATCH`), evaluates both keys with `securityService.js` against `securityPolicy.js`, validates optional evidence JSON records with `validateEvidence()`, and compares `transferId` values (`transferLinkage`).
7. `buildOverallAssessment()` aggregates all three pillars into `CHECKS_PASSED`, `INVESTIGATION_REQUIRED`, or `NOT_VERIFIED`.
8. Express returns HTTP `200` JSON to the frontend.
9. `App.jsx` stores a sanitized record (no raw key file contents) in `localStorage`, updates Overview KPIs/charts and Audit History, sets it as the active context for Results and the rule-based Assistant, and navigates to **Results**.
10. The user can inspect each pillar, ask the rule-based Assistant for a plain-English explanation, or download `<verificationId>-Report.json`.

---

## 7. Security Considerations

- Uploaded files are processed in temporary RAM (`multer.memoryStorage()`) and are not written to disk by the backend.
- Strict file-size (64 KB), file-count (4), field-name, and extension (`.pem`/`.pub`/`.json`) limits are enforced before cryptographic processing.
- JSON body parsing is limited to `100kb`.
- Recognized PEM private-key blocks are rejected in `keyService.js`, and the UI warns users to upload public keys only.
- `errorHandler.js` guards against double responses (`res.headersSent`) and returns safe JSON messages without exposing stack traces.
- Browser `localStorage` stores only sanitized verification metadata, filenames, fingerprints, and assessment JSON — never raw uploaded key files.
- Simulated evidence is explicitly labelled (`evidenceMode: "SIMULATED"` and UI banners).
- Backend binds to loopback (`127.0.0.1:5000`) with CORS restricted to `http://localhost:5173` for local development.

---

## 8. Testing Architecture

Automated backend tests use the Node.js built-in test runner (`node:test`, `node:assert/strict`):

- **`backend/test/errorHandler.test.js` (`EH01`–`EH05`):** Isolated unit tests covering `LIMIT_FILE_SIZE`, `LIMIT_FILE_COUNT`, custom error message passthrough, empty message fallback, and `res.headersSent` delegation to `next(err)`. No running server required.
- **`backend/test/verify.test.js` (`AT01`–`AT10`):** End-to-end HTTP integration tests (requiring the backend on port `5000`) covering mismatching keys (`AT01`), matching keys (`AT02`), weak RSA 1024-bit policy failure (`AT03`), missing evidence (`AT04`), mismatched transfer IDs (`AT05`), invalid key extension (`AT06`), invalid evidence extension (`AT07`), oversized file (`AT08`), unexpected upload field (`AT09`), and missing destination key (`AT10`).

Historical prototype results (`AT01`–`AT05`, manual tests `MT01`–`MT13`, and a small local sequential benchmark) are recorded in [TESTING_RESULTS.md](TESTING_RESULTS.md).

As documented in `README.md`, the project owner has manually executed and confirmed:
- `node --test test/errorHandler.test.js` — 5/5 passed.
- `node --test test/verify.test.js` (backend running) — 10/10 passed.
- `Invoke-RestMethod http://127.0.0.1:5000/api/policy` — succeeded.
- `npm.cmd run build` (in `frontend/`) — succeeded.

Checks not yet formally recorded include frontend linting (`npm run lint`) and production/security load testing.

---

## 9. Current Architecture Limitations

- **No persistent database:** Audit history lives only in browser `localStorage` (max 50 records, single browser/device, lost when browser data is cleared).
- **No authentication or authorization:** Anyone able to reach the local app can run verifications or view local browser history; policy editing is intentionally disabled.
- **Simulated evidence only:** Evidence validation checks structural/field consistency and does **not** verify vendor cryptographic signatures or connect to Entrust, Thales, or other HSM systems.
- **Transfer ID ≠ provenance:** Matching fingerprints and transfer IDs do not cryptographically prove key origin or transfer channel authorization.
- **Demonstration policy only:** `KeyCheck Demonstration Policy` is not a universal security standard or formal certification.
- **Rule-based Assistant:** Explanations are generated deterministically by client-side rules, not by a connected LLM API.
- **Backend error/status hygiene:** `errorHandler.js` currently returns HTTP `400` for all routed errors (no `400` vs `500` distinction), and `verifyKeys()` catches errors locally instead of calling `next(error)`.
- **Test script placeholder:** `backend/package.json` still has the default placeholder `"test"` script; tests are run via `node --test`.
- **Local-only networking & CORS:** Hardcoded to `127.0.0.1:5000` with CORS restricted to `http://localhost:5173`. Production deployment hardening (HTTPS, env config, rate limiting, load testing) is not implemented.

---

## 10. Future Enhancements (Planned)

The following capabilities are **planned** and are **not yet implemented**:

- **Database & authentication:** Supabase / PostgreSQL persistence, user authentication, authorization, and Row Level Security (RLS) replacing browser-local audit history.
- **Incremental frontend migration:** Optional adoption of TypeScript, Tailwind CSS, and React Router once dependencies are approved.
- **Declarative policy engine:** Open Policy Agent (OPA) with Rego policies replacing static demonstration rules, plus controlled policy editing after auth is in place.
- **Cryptographic visibility & PQC readiness:** CycloneDX Cryptography Bill of Materials (CBOM) export and post-quantum algorithm readiness flagging.
- **Connected AI assistant:** Secure server-side LLM integration grounded strictly in verification JSON without exposing secrets.
- **Vendor / HSM evidence verification:** Cryptographic verification of digitally signed vendor attestations instead of simulated JSON records.
- **Backend refinement:** Separating Express `app` export from `app.listen()`, forwarding controller errors via `next(error)`, distinguishing `400` vs `500` responses, and updating `backend/package.json`'s `"test"` script.
- **CI/CD & deployment:** GitHub Actions automated lint/test workflows, Vercel frontend deployment, and secure backend hosting.

---

## 11. Conclusion

KEYCHECK implements a clean, modular full-stack architecture that separates its React 19 Emerald + Charcoal dashboard, Express 5 API routes, Multer upload guard, centralized error handler, SPKI SHA-256 key parser, demonstration security-policy evaluator, simulated evidence validator, browser-local audit trail, deterministic rule-based explainer, and JSON report exporter. Each layer has a focused responsibility, creating a clear foundation for upcoming database, authentication, policy-engine, CBOM/PQC, AI, and CI/CD milestones.
