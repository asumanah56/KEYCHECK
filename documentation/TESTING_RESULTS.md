
# KEYCHECK – Testing Results

## 1. Project Information

Project: KEYCHECK  
Project Type: Public-Key Transfer Verification Prototype  
Testing Environment: Local Development Environment

### Development Environment

- Operating System: Windows
- Node.js Version: v24.20.0
- npm Version: 11.19.0
- Frontend: React + Vite (Vite v8.4.2)
- Backend: Node.js + Express.js

### Technologies Used

- React + Vite
- Node.js
- Express.js
- Multer
- Node.js Crypto Module
- JavaScript
- CSS

## 2. Functional Test Cases

| Test ID | Test Scenario | Expected Result | Observed Result | Status |
|---|---|---|---|---|
| TC01 | Upload two different RSA 2048-bit public keys | MISMATCH | MISMATCH | PASS |
| TC02 | Upload the same public key twice | MATCH | MATCH | PASS |
| TC03 | Upload an RSA 2048-bit key and an RSA 1024-bit key | Weak key fails security policy | Weak key failed security policy | PASS |
| TC04 | Upload public keys without evidence files | Evidence NOT VERIFIED | NOT VERIFIED | PASS |
| TC05 | Upload evidence records with different transfer IDs | Transfer consistency FAILED | FAILED | PASS |

## 3. Test Observations

### TC01 – Different Public Keys

Two independently generated RSA public keys were uploaded. Their SHA-256 fingerprints differed, and the application displayed MISMATCH.

### TC02 – Identical Public Keys

The same public-key file was uploaded in both fields. The application displayed MATCH.

### TC03 – Weak RSA Key

A 1024-bit RSA test public key was compared against the configured minimum of 2048 bits. The security assessment correctly marked the key-strength requirement as FAILED.

### TC04 – Missing Evidence

Both public keys were uploaded without supporting evidence. The application displayed NOT VERIFIED for evidence checks.

### TC05 – Inconsistent Transfer IDs

The source and destination evidence records contained different transfer identifiers. The application detected the inconsistency and marked transfer ID consistency as FAILED.

## 4. Testing Limitations

- Evidence files used in these tests are simulated JSON records.
- Evidence consistency checks do not authenticate vendor signatures.
- Real Entrust and Thales HSM integrations have not been implemented.
- Security requirements currently use an illustrative configurable policy.
- Matching fingerprints establish public-key identity for the comparison, not key provenance or secure transfer history.
- Large-scale and concurrent-load testing are pending.
- Comprehensive automated security testing is pending.
- Production deployment and security hardening are pending.

## 5. Performance Benchmarking

### Benchmark Environment

- Operating System: Windows
- Node.js Version: v24.20.0
- Backend: Node.js + Express.js
- API Endpoint: POST /api/verify
- Test Data: Four simulated public-key and evidence files
- Warm-up Requests: 3
- Measured Requests: 20
- Execution Method: Sequential requests

### Benchmark Results

| Metric | Measured Result |
|---|---:|
| Successful Requests | 20/20 |
| Average Response Time | 7.60 ms |
| Minimum Response Time | 5.30 ms |
| Maximum Response Time | 13.04 ms |
| Median Response Time | 7.75 ms |
| P95 Response Time | 9.49 ms |

### Benchmark Observation

The initial sequential API benchmark completed all 20 measured verification requests successfully after three warm-up requests.

The average measured response time was 7.60 milliseconds.

The minimum recorded response time was 5.30 milliseconds, while the maximum was 13.04 milliseconds.

The P95 response time was 9.49 milliseconds, calculated using the benchmark script's nearest-rank method.

These measurements represent client-observed API response times in a local Windows development environment. They are not production performance guarantees.

Concurrent-load testing, larger-file testing and performance evaluation under different workloads remain future work.

## 6. Conclusion

The KEYCHECK prototype has demonstrated:

- Public-key identity comparison using SHA-256 fingerprints.
- Configurable public-key security-policy checks.
- Consistency validation of simulated source and destination evidence.
- Transfer identifier consistency checking.
- Unified verification assessment.
- Downloadable JSON verification reports.

Functional testing demonstrated that the application responds correctly to the five recorded test scenarios.

An initial local performance benchmark also completed 20 out of 20 measured API requests successfully.

Further development is required for authenticated vendor evidence, real HSM integration, comprehensive security testing, automated testing and production deployment.

KEYCHECK currently demonstrates a prototype approach to independent public-key identity verification, configurable security assessment and simulated evidence consistency checking.
## 6. Automated Backend Testing

Automated API testing was performed using Node.js's built-in test runner (`node:test`).

**Test execution command:**
`node --test test/verify.test.js`

### Test Results

| Test ID | Test Scenario | Expected Result | Status |
|---|---|---|---|
| AT01 | Different public keys | Identity MISMATCH | PASS |
| AT02 | Identical public keys | Identity MATCH | PASS |
| AT03 | RSA 1024-bit key | Security FAILED | PASS |
| AT04 | Missing evidence files | NOT VERIFIED | PASS |
| AT05 | Different transfer IDs | Evidence consistency FAILED | PASS |

### Execution Summary

- Total tests: 5
- Passed: 5
- Failed: 0
- Execution time: 762.1168 ms

### Conclusion

All five automated test cases passed successfully. The results confirm that the implemented backend API behaves as expected for the tested scenarios using generated test keys and simulated evidence records.

**Limitation:** These tests validate the local prototype only. They do not establish the authenticity of evidence from real vendors or production-level security.