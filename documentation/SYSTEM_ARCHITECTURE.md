
# KEYCHECK – System Architecture Documentation

## 1. Project Overview

KEYCHECK is a cybersecurity and GRC prototype designed to compare public keys, evaluate configurable security requirements, and validate the consistency of simulated source and destination evidence records.

The application follows a frontend-backend architecture.

## 2. Technology Architecture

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
- Node.js Crypto Module
- SHA-256
- Public-key fingerprint calculation
- SPKI DER representation

### Evidence Processing
- JSON parsing
- Evidence-field validation
- Fingerprint consistency checking
- Transfer ID comparison

## 3. System Architecture Diagram

```mermaid
flowchart TD
    U["User"] --> FE["React Frontend<br/>Vite - Port 5173"]

    FE -->|"POST /api/verify<br/>Multipart FormData"| API["Express Backend<br/>Node.js - Port 5000"]

    FE -.->|"GET /api/health"| API

    API --> MUL["Multer Middleware<br/>Temporary Memory Storage"]

    MUL --> PK["Public-Key Parser"]
    MUL --> SEC["Security Policy Validator"]
    MUL --> EV["Evidence JSON Validator"]

    PK --> FP["SPKI DER + SHA-256 Fingerprint"]
    FP --> ID["Identity Comparison<br/>MATCH / MISMATCH"]

    SEC --> POLICY["Algorithm and Key-Strength Checks"]

    EV --> LINK["Transfer ID and Evidence Consistency"]

    ID --> AGG["Overall Assessment Engine"]
    POLICY --> AGG
    LINK --> AGG

    AGG --> RESP["JSON Verification Response"]

    RESP --> FE

    FE --> REPORT["Verification Report Dashboard"]

    REPORT --> DOWNLOAD["JSON Report Download"]
```

## 4. Component Description

### A. React Frontend

The frontend is the user-facing part of KEYCHECK.

Responsibilities:
- Displays the KeyCheck dashboard.
- Accepts original and received public-key files.
- Accepts source and destination evidence JSON files.
- Sends files to the backend using FormData and fetch().
- Displays identity, security and evidence assessments.
- Provides JSON report downloading.

### B. Express Backend

The backend processes requests received from React.

Responsibilities:
- Provides the health-check endpoint.
- Receives file-upload requests.
- Handles uploaded files using Multer.
- Coordinates cryptographic and evidence validation.
- Returns verification results as JSON.

### C. File Upload Middleware

Multer handles multipart file uploads.

Current configuration:
- Temporary in-memory file storage.
- Maximum file size: 64 KB per file.
- Maximum file count: 4.
- Public-key fields accept .pem and .pub extensions.
- Evidence fields accept .json extensions.

Additional content validation is performed by the backend.

### D. Public-Key Identity Verification Engine

The identity verification engine:

1. Reads the uploaded PEM public key.
2. Parses the key using Node.js Crypto.
3. Exports the public key in SPKI DER format.
4. Calculates a SHA-256 fingerprint.
5. Compares original and received fingerprints.
6. Returns MATCH or MISMATCH.

### E. Security Validation Engine

The security validation engine evaluates public-key properties against the configured demonstration policy.

Current policy:
- Permitted algorithms: RSA and EC.
- Minimum RSA modulus length: 2048 bits.
- Approved EC curves: P-256 and P-384.

The result can be PASSED, FAILED or NOT VERIFIED.

### F. Evidence Validation Engine

The evidence validator processes simulated JSON records.

It checks:
- Expected evidence category.
- Event type.
- Operation result.
- Public-key fingerprint consistency.
- Transfer identifier.
- Timestamp format.

It also compares the transfer IDs in the source and destination evidence records.

These checks establish record consistency, not authenticity of real vendor evidence.

### G. Overall Assessment Engine

This component combines the three assessment results:

1. Identity Verification.
2. Security Assessment.
3. Evidence Assessment.

Possible overall results:

- CHECKS PASSED
- INVESTIGATION REQUIRED
- NOT VERIFIED

### H. Verification Report

The frontend displays the combined results.

The user can also download a JSON report containing:
- Overall assessment.
- Identity verification result.
- Security assessment.
- Evidence assessment.
- Public-key fingerprints.
- Report generation timestamp.
- Scope disclaimer.

## 5. API Architecture

### Health Check

Method: GET

Endpoint:
`/api/health`

Purpose:
Checks whether the backend is running.

### Verification API

Method: POST

Endpoint:
`/api/verify`

Content Type:
`multipart/form-data`

Accepted fields:
- sourceFile
- destinationFile
- sourceEvidence (optional)
- destinationEvidence (optional)

Response:
JSON containing identity, security, evidence and overall assessment results.

## 6. Data Flow

1. User selects public-key files and optional evidence files.
2. React stores the selected files.
3. React prepares a FormData request.
4. Express receives the request.
5. Multer processes the uploaded files in memory.
6. The identity engine calculates public-key fingerprints.
7. The security engine evaluates configured rules.
8. The evidence engine checks simulated JSON records.
9. The overall assessment engine combines the results.
10. Express sends the JSON response to React.
11. React displays the verification report.
12. The report can be downloaded in JSON format.

## 7. Security Considerations

- Uploaded files are processed using temporary in-memory storage.
- File-size and file-count limits are configured.
- Public-key material is parsed before comparison.
- Recognised PEM private-key material is rejected.
- Uploaded file contents are not intentionally saved to permanent storage.
- Evidence records are explicitly labelled as simulated.

## 8. Current Architecture Limitations

- No production database is currently implemented.
- Real Entrust and Thales HSM integrations are not implemented.
- Simulated evidence records are not authenticated using vendor signatures.
- Transfer ID checks do not establish cryptographic provenance.
- The demonstration security policy is configurable but is not a universal security standard.
- Authentication, authorization and production deployment controls remain future work.

## 9. Future Enhancements

- Vendor-supported HSM integrations.
- Cryptographic verification of signed vendor evidence.
- Stronger evidence provenance validation.
- Expandable security-policy configuration.
- Automated testing and performance benchmarking.
- Production-grade authentication and authorization.

## 10. Conclusion

KEYCHECK demonstrates a modular architecture for public-key identity comparison, configurable security validation and simulated evidence consistency assessment.

The architecture separates the frontend, backend, identity engine, security engine, evidence validator and overall assessment engine to support future enhancements and integrations.
