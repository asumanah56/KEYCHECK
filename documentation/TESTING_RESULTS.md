# KEYCHECK – Testing Results

## 1. Project Information

**Project Name:** KEYCHECK  
**Project Type:** Cybersecurity – Governance, Risk and Compliance (GRC)  
**Purpose:** Independent public-key identity comparison, security-policy validation and simulated evidence consistency checking.

## 2. Testing Environment

| Component | Version / Technology |
|---|---|
| Operating System | Windows |
| Runtime | Node.js v24.20.0 |
| Package Manager | npm 11.19.0 |
| Frontend | React + Vite |
| Vite | 8.4.2 |
| Backend | Node.js + Express |
| Testing Framework | Node.js built-in test runner |
| Cryptography | Node.js Crypto module |

## 3. Functional Testing

The following manual tests were performed to verify the application's behaviour.

| Test | Scenario | Expected / Observed Result |
|---|---|---|
| MT01 | Upload two different RSA 2048-bit public keys | Identity MISMATCH |
| MT02 | Upload the same public key in both fields | Identity MATCH |
| MT03 | Upload an RSA 1024-bit weak key | Security validation FAILED |
| MT04 | Submit without evidence files | Evidence NOT_VERIFIED |
| MT05 | Upload evidence with different transfer IDs | Transfer linkage FAILED |
| MT06 | Upload valid source and destination evidence | Evidence checks PASSED |
| MT07 | Upload only one evidence file | Missing evidence NOT_VERIFIED |
| MT08 | Submit without both public-key files | Frontend displays validation message |
| MT09 | Upload unsupported .txt file | Backend rejects unsupported extension |
| MT10 | Upload malformed PEM content | Backend rejects invalid public-key input |
| MT11 | Upload evidence with modified fingerprint | Fingerprint verification NOT_VERIFIED |
| MT12 | Upload invalid JSON evidence | Backend reports invalid JSON |
| MT13 | Upload matching public keys with corresponding simulated evidence | Overall CHECKS_PASSED |

## 4. Positive Test – Matching Public Keys and Evidence

**Purpose:** Verify that the application returns a successful result when both uploaded public keys and their corresponding evidence records are consistent.

**Input Files:**

- Source Public Key: `source-public.pem`
- Destination Public Key: `source-public.pem`
- Source Evidence: `source-evidence.json`
- Destination Evidence: `destination-evidence-same-key.json`

**Observed Results:**

| Verification | Result |
|---|---|
| Key Identity | PASSED |
| Security Requirements | PASSED |
| Source Evidence | PASSED |
| Destination Evidence | PASSED |
| Transfer Linkage | PASSED |
| Evidence Consistency | PASSED |
| Overall Assessment | CHECKS_PASSED |

**Result Explanation:**

The original and received public-key fingerprints matched. Both public keys satisfied the configured RSA 2048-bit security requirement. The source and destination simulated evidence records passed the configured consistency checks and contained the same transfer identifier: `KC-DEMO-001`.

The generated JSON report confirmed:

`CHECKS_PASSED – All configured prototype checks passed.`

## 5. Automated Backend Testing

Automated tests were executed using the Node.js built-in test runner.

**Command:**

`node --test test/verify.test.js`

### Test Results

| Test ID | Test Scenario | Observed Result |
|---|---|---|
| AT01 | Different RSA 2048-bit public keys | MISMATCH |
| AT02 | Matching public keys | MATCH |
| AT03 | Weak RSA 1024-bit key | Security FAILED |
| AT04 | Missing evidence files | NOT_VERIFIED |
| AT05 | Different evidence transfer IDs | Transfer linkage FAILED |

**Automated Test Summary:**

- Total tests: 5
- Passed: 5
- Failed: 0
- Duration: Approximately 762 ms

All five automated backend tests passed successfully.

## 6. Performance Benchmark

A local sequential benchmark was performed using 3 warm-up requests followed by 20 measured requests.

| Metric | Observed Value |
|---|---:|
| Warm-up Requests | 3 |
| Measured Requests | 20 |
| Successful Requests | 20 |
| Average Response Time | 7.60 ms |
| Minimum Response Time | 5.30 ms |
| Maximum Response Time | 13.04 ms |
| Median Response Time | 7.75 ms |
| P95 Response Time | 9.49 ms |

**Observation:** All 20 measured requests completed successfully during the local development benchmark.

These measurements represent a small local sequential benchmark, not a production load or scalability test.

## 7. Security and Validation Checks

The prototype implements the following checks:

- Accepts supported public-key file extensions: `.pem` and `.pub`.
- Accepts JSON evidence files.
- Rejects recognized private-key PEM input.
- Extracts public-key information using Node.js cryptographic functions.
- Generates SHA-256 public-key fingerprints.
- Checks permitted algorithms.
- Checks RSA minimum key length of 2048 bits.
- Checks approved elliptic curves.
- Validates simulated evidence fields.
- Compares evidence fingerprints with uploaded public keys.
- Checks transfer identifiers and timestamps.
- Produces a combined verification report.

## 8. Known Limitations

1. Evidence files are simulated JSON records and are not cryptographically authenticated vendor attestations.
2. The prototype does not connect directly to Entrust, Thales or other HSM vendor systems.
3. The application does not perform an actual hardware security module key transfer.
4. The current security policy is a configurable demonstration policy.
5. Authentication, database integration and production deployment hardening are outside the current prototype scope.
6. The performance benchmark is not a production load test.

## 9. Final Testing Conclusion

KEYCHECK successfully demonstrates public-key fingerprint comparison, configured security-policy validation, simulated evidence consistency checking and combined verification report generation.

The application successfully handled the tested matching-key, mismatching-key, weak-key, missing-evidence and invalid-input scenarios.

All five automated backend tests passed, and the positive manual test returned `CHECKS_PASSED`.

**Final Status: Prototype testing completed successfully.**

The results demonstrate the functionality of the current prototype and do not establish production readiness or authentication of real vendor evidence.