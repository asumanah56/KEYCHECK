
# KEYCHECK – Testing Results

## 1. Project Information

Project: KEYCHECK  
Project Type: Public-Key Transfer Verification Prototype  
Testing Environment: Local Development Environment

### Technologies Used
- React + Vite
- Node.js
- Express.js
- Multer
- Node.js Crypto Module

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
- Performance benchmarking and large-scale testing are pending.

## 5. Conclusion

The prototype has demonstrated public-key fingerprint comparison, configurable security-rule checking and consistency validation of simulated source and destination evidence.

Further work is required for authenticated vendor evidence, real HSM integration, comprehensive security testing and performance benchmarking.
