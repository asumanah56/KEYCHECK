
# KEYCHECK
### Independent Cross-Vendor Public-Key Transfer Verification

KEYCHECK is a cybersecurity and Governance, Risk, and Compliance (GRC) prototype designed to compare public keys, evaluate configurable security requirements, and check the consistency of source and destination transfer evidence.

The project explores how an independent verification layer can help organisations review public-key transfer information across different cryptographic environments.

## 1. Problem Statement

During cryptographic key transfers between different vendor environments, organisations need to verify whether the received public key corresponds to the original key and whether supporting transfer records are consistent.

Relying on individual system logs may not provide one consolidated view of key identity, security-policy checks, and supporting evidence.

KEYCHECK explores an independent approach to combining these checks into one verification report.

## 2. Proposed Solution

KEYCHECK provides a prototype workflow that:

- Compares original and received public keys using SHA-256 fingerprints.
- Evaluates public-key properties against configurable demonstration security rules.
- Checks the consistency of simulated source and destination evidence records.
- Compares transfer identifiers between evidence records.
- Generates a combined verification assessment.
- Allows users to download a JSON verification report.

## 3. Key Features

### A. Public-Key Identity Verification

- Accepts two PEM-encoded public-key files.
- Converts public keys into a standard SPKI DER representation.
- Calculates SHA-256 fingerprints.
- Compares fingerprints to identify MATCH or MISMATCH.

### B. Security Validation

The current demonstration policy includes:

- Permitted algorithms: RSA and EC.
- Minimum RSA modulus length: 2048 bits.
- Approved EC curves: P-256 and P-384.

The policy is configurable and intended for prototype demonstrations.

### C. Evidence Consistency Validation

Accepts simulated JSON evidence records for:

- Original key-generation events.
- Destination key-import events.

Checks include:

- Evidence category.
- Expected event type.
- Recorded operation result.
- Public-key fingerprint consistency.
- Transfer identifier presence.
- Timestamp format.
- Source and destination transfer ID consistency.

### D. Unified Verification Report

Combines three assessments:

1. Identity Verification.
2. Security Assessment.
3. Evidence Assessment.

Possible overall results:

- CHECKS PASSED
- INVESTIGATION REQUIRED
- NOT VERIFIED

### E. Report Export

Allows users to download the verification results as a JSON file.

## 4. Technology Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js
- Multer

### Cryptographic Processing
- Node.js built-in Crypto module
- SHA-256
- Public-key fingerprint calculation

### Data Format
- PEM
- JSON

## 5. System Workflow

1. The user selects the original public key.
2. The user selects the received public key.
3. The user optionally uploads source evidence.
4. The user optionally uploads destination evidence.
5. React sends the selected files to the Express API.
6. Multer receives the uploaded files.
7. The backend parses and validates the public keys.
8. SHA-256 fingerprints are calculated and compared.
9. Configured security-policy checks are performed.
10. Evidence consistency checks are performed when evidence is supplied.
11. The backend generates a combined verification response.
12. React displays the report and provides a JSON download option.

## 6. Project Structure

KEYCHECK/
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── package-lock.json
│
├── backend/
│   ├── index.js
│   ├── package.json
│   ├── package-lock.json
│   ├── create-test-keys.js
│   └── test-keys/
│
├── documentation/
│   └── TESTING_RESULTS.md
│
└── README.md

## 7. Installation and Execution

### Prerequisites

- Node.js
- npm
- Visual Studio Code or another code editor

### Step 1: Clone the repository

git clone YOUR_GITHUB_REPOSITORY_URL

cd KEYCHECK

### Step 2: Install backend dependencies

Open a terminal:

cd backend

npm install

### Step 3: Start the backend

node index.js

The backend runs locally at:

http://127.0.0.1:5000

### Step 4: Install frontend dependencies

Open a second terminal from the KEYCHECK root folder:

cd frontend

npm install

### Step 5: Start the frontend

npm run dev

Open the local URL displayed by Vite, normally:

http://localhost:5173

Note: On Windows PowerShell systems where npm.ps1 execution is blocked, use npm.cmd instead of npm.

## 8. API Endpoints

### Health Check

GET /api/health

Checks whether the backend is running.

### Public-Key and Evidence Verification

POST /api/verify

Accepts multipart form-data fields:

- sourceFile
- destinationFile
- sourceEvidence (optional)
- destinationEvidence (optional)

The backend returns a JSON response containing identity, security, evidence, and overall assessment results.

## 9. Testing

The prototype has been manually tested using generated sample public keys and simulated evidence.

Test scenarios include:

- Comparison of different public keys.
- Comparison of identical public keys.
- Detection of a weak RSA test key.
- Missing evidence handling.
- Inconsistent transfer identifier detection.

Refer to documentation/TESTING_RESULTS.md for the recorded functional test cases.

## 10. Security and Testing Limitations

- The current implementation uses simulated JSON evidence records.
- Evidence consistency checks do not authenticate vendor signatures.
- Real Entrust and Thales HSM integrations have not been implemented.
- The demonstration security policy is not a universal security standard or certification.
- Matching fingerprints establish public-key identity for this comparison, not key provenance or secure transfer history.
- Uploaded files are processed using temporary in-memory storage.
- Performance benchmarking, comprehensive security testing, and production deployment hardening are pending.

Private keys must never be uploaded to KEYCHECK.

## 11. Future Enhancements

- Integration with supported vendor HSM interfaces.
- Verification of trusted, digitally signed vendor evidence.
- Stronger evidence provenance and authenticity validation.
- Expanded cryptographic security-policy configuration.
- More comprehensive automated testing.
- Performance benchmarking.
- Improved audit reporting and documentation.

## 12. Project Scope

KEYCHECK is an academic and hackathon prototype demonstrating public-key identity comparison, configurable security checks, and simulated evidence consistency validation.

It is not a production-ready HSM management or cryptographic key-transfer platform.

---
