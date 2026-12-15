
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const {
  createPublicKey,
  createHash
} = require('node:crypto');
const path = require('node:path');

// 1. Create Express application
const app = express();
const PORT = 5000;

// 2. Demonstration security policy
const SECURITY_POLICY = {
  name: 'KeyCheck Demonstration Policy',
  allowedAlgorithms: ['rsa', 'ec'],
  minimumRsaBits: 2048,
  approvedEcCurves: ['prime256v1', 'secp384r1']
};

// 3. Configure frontend communication
app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json({ limit: '100kb' }));

// 4. Configure temporary file uploads
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 64 * 1024,
    files: 4
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(
      file.originalname
    ).toLowerCase();

    const evidenceFields = [
      'sourceEvidence',
      'destinationEvidence'
    ];

    const isEvidence = evidenceFields.includes(file.fieldname);

    const allowedExtensions = isEvidence
      ? ['.json']
      : ['.pem', '.pub'];

    if (!allowedExtensions.includes(extension)) {
      return callback(
        new Error(
          isEvidence
            ? 'Evidence files must use the .json extension.'
            : 'Public-key files must use .pem or .pub extensions.'
        )
      );
    }

    callback(null, true);
  }
});

// 5. Read and process a public key
function readPublicKey(file, label) {
  const pemText = file.buffer.toString('utf8').trim();

  if (/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.test(pemText)) {
    throw new Error(
      `${label}: Private-key files are not accepted.`
    );
  }

  if (!pemText.startsWith('-----BEGIN PUBLIC KEY-----')) {
    throw new Error(
      `${label}: Please provide a PEM-encoded public key.`
    );
  }

  const keyObject = createPublicKey(pemText);

  const publicKeyDer = keyObject.export({
    type: 'spki',
    format: 'der'
  });

  const fingerprint = createHash('sha256')
    .update(publicKeyDer)
    .digest('hex')
    .toUpperCase();

  const details = keyObject.asymmetricKeyDetails || {};

  return {
    algorithm: keyObject.asymmetricKeyType,
    fingerprint,
    modulusLength: details.modulusLength || null,
    namedCurve: details.namedCurve || null
  };
}

// 6. Calculate overall check status
function getOverallStatus(checks) {
  if (checks.some(check => check.status === 'FAILED')) {
    return 'FAILED';
  }

  if (checks.some(check => check.status === 'NOT_VERIFIED')) {
    return 'NOT_VERIFIED';
  }

  return 'PASSED';
}
// Generate the combined verification assessment
function buildOverallAssessment(
  identityVerification,
  securityAssessment,
  evidenceAssessment
) {

  const checks = [
    {
      name: 'Key Identity',
      status: identityVerification.keysMatch
        ? 'PASSED'
        : 'FAILED',
      message: identityVerification.keysMatch
        ? 'Original and received public keys match.'
        : 'Original and received public keys are different.'
    },

    {
      name: 'Security Requirements',
      status: securityAssessment.overallStatus,
      message: 'Configured security-policy checks.'
    },

    {
      name: 'Evidence Consistency',
      status: evidenceAssessment.overallStatus,
      message: 'Source and destination evidence checks.'
    }
  ];

  // Check whether any assessment failed
  const hasFailure = checks.some(
    check => check.status === 'FAILED'
  );

  // Check whether any assessment is incomplete
  const hasUnverified = checks.some(
    check => check.status === 'NOT_VERIFIED'
  );

  let status;

  if (hasFailure) {
    status = 'INVESTIGATION_REQUIRED';
  } else if (hasUnverified) {
    status = 'NOT_VERIFIED';
  } else {
    status = 'CHECKS_PASSED';
  }

  return {
    status,

    message:
      status === 'INVESTIGATION_REQUIRED'
        ? 'One or more checks failed. Investigation is required.'
        : status === 'NOT_VERIFIED'
          ? 'Some checks could not be completed because information is missing.'
          : 'All configured prototype checks passed.',

    checks,

    scopeNote:
      'Results are based on the configured demonstration policy and simulated evidence. They do not authenticate real vendor records or prove actual HSM operations.'
  };
}

// 7. Validate public-key security requirements
function validateKeySecurity(key, label) {
  const checks = [];

  const algorithmAllowed =
    SECURITY_POLICY.allowedAlgorithms.includes(key.algorithm);

  checks.push({
    name: 'Algorithm',
    status: algorithmAllowed ? 'PASSED' : 'FAILED',
    message: algorithmAllowed
      ? `${key.algorithm.toUpperCase()} is permitted.`
      : `${key.algorithm} is not permitted.`
  });

  if (key.algorithm === 'rsa') {
    const passed =
      typeof key.modulusLength === 'number' &&
      key.modulusLength >= SECURITY_POLICY.minimumRsaBits;

    checks.push({
      name: 'RSA key strength',
      status: passed ? 'PASSED' : 'FAILED',
      message: `RSA key length: ${key.modulusLength || 'Unknown'} bits. Required: ${SECURITY_POLICY.minimumRsaBits} bits.`
    });
  }

  else if (key.algorithm === 'ec') {
    if (!key.namedCurve) {
      checks.push({
        name: 'Elliptic curve',
        status: 'NOT_VERIFIED',
        message: 'Curve information is unavailable.'
      });
    } else {
      const passed =
        SECURITY_POLICY.approvedEcCurves.includes(key.namedCurve);

      checks.push({
        name: 'Elliptic curve',
        status: passed ? 'PASSED' : 'FAILED',
        message: passed
          ? `${key.namedCurve} is permitted.`
          : `${key.namedCurve} is not approved by this policy.`
      });
    }
  }

  return {
    label,
    algorithm: key.algorithm,
    status: getOverallStatus(checks),
    checks
  };
}

// 8. Validate simulated evidence information
function validateEvidence(file, expected) {

  // Missing evidence cannot be verified
  if (!file) {
    return {
      status: 'NOT_VERIFIED',
      transferId: null,
      message: 'Evidence file was not provided.',
      checks: []
    };
  }

  let record;

  // Read the uploaded JSON file
  try {
    record = JSON.parse(file.buffer.toString('utf8'));
  } catch {
    return {
      status: 'NOT_VERIFIED',
      transferId: null,
      message: 'Evidence file contains invalid JSON.',
      checks: []
    };
  }

  if (
    !record ||
    typeof record !== 'object' ||
    Array.isArray(record)
  ) {
    return {
      status: 'NOT_VERIFIED',
      transferId: null,
      message: 'Evidence must contain a JSON object.',
      checks: []
    };
  }

  const checks = [];

  // Helper for checking individual evidence fields
  function addCheck(name, actual, required, description) {

    let status;

    if (
      actual === undefined ||
      actual === null ||
      actual === ''
    ) {
      status = 'NOT_VERIFIED';
    } else {
      status = actual === required ? 'PASSED' : 'FAILED';
    }

    checks.push({
      name,
      status,
      message: description
    });
  }

  // Check whether the record is labelled as simulated
  checks.push({
    name: 'Evidence type',
    status: record.evidenceMode === 'SIMULATED'
      ? 'PASSED'
      : 'NOT_VERIFIED',
    message: 'This application currently supports consistency checks on clearly labelled simulated evidence.'
  });

  // Check expected evidence details
  addCheck(
    'Evidence category',
    record.evidenceType,
    expected.evidenceType,
    'Checks the type of evidence record.'
  );

  addCheck(
    'Event',
    record.event,
    expected.event,
    'Checks the expected key event.'
  );

  addCheck(
    'Operation result',
    record.result,
    'SUCCESS',
    'Checks whether the recorded operation succeeded.'
  );

  // Check public-key fingerprint
  const fingerprintMatches =
    typeof record.publicKeyFingerprint === 'string' &&
    record.publicKeyFingerprint.toUpperCase() ===
      expected.fingerprint;

  checks.push({
    name: 'Public-key fingerprint',
    status:
      typeof record.publicKeyFingerprint !== 'string'
        ? 'NOT_VERIFIED'
        : fingerprintMatches
          ? 'PASSED'
          : 'FAILED',
    message: fingerprintMatches
      ? 'Evidence fingerprint matches the uploaded public key.'
      : 'Evidence fingerprint is missing or does not match the uploaded public key.'
  });

  // Check transfer ID
  const validTransferId =
    typeof record.transferId === 'string' &&
    record.transferId.trim().length > 0;

  checks.push({
    name: 'Transfer ID',
    status: validTransferId ? 'PASSED' : 'NOT_VERIFIED',
    message: validTransferId
      ? 'Transfer identifier is present.'
      : 'Transfer identifier is missing.'
  });

  // Check timestamp format
  const validTimestamp =
    typeof record.issuedAt === 'string' &&
    !Number.isNaN(Date.parse(record.issuedAt));

  checks.push({
    name: 'Timestamp',
    status: validTimestamp ? 'PASSED' : 'NOT_VERIFIED',
    message: validTimestamp
      ? 'Evidence timestamp is valid.'
      : 'Evidence timestamp is missing or invalid.'
  });

  return {
    status: getOverallStatus(checks),
    transferId: validTransferId ? record.transferId : null,
    message: 'Simulated evidence consistency checks completed.',
    checks
  };
}

// 9. Health-check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'KEYCHECK backend is running successfully!'
  });
});

// 10. Main verification API
app.post(
  '/api/verify',

  upload.fields([
    { name: 'sourceFile', maxCount: 1 },
    { name: 'destinationFile', maxCount: 1 },
    { name: 'sourceEvidence', maxCount: 1 },
    { name: 'destinationEvidence', maxCount: 1 }
  ]),

  (req, res) => {

    try {
      // Read public-key files
      const sourceFile = req.files?.sourceFile?.[0];
      const destinationFile = req.files?.destinationFile?.[0];

      if (!sourceFile || !destinationFile) {
        return res.status(400).json({
          status: 'error',
          message: 'Please upload both public-key files.'
        });
      }

      // Process both public keys
      const sourceKey = readPublicKey(
        sourceFile,
        'Original public key'
      );

      const destinationKey = readPublicKey(
        destinationFile,
        'Received public key'
      );

      // Compare fingerprints
      const keysMatch =
        sourceKey.fingerprint === destinationKey.fingerprint;

      // Perform security checks
      const sourceSecurity = validateKeySecurity(
        sourceKey,
        'Original public key'
      );

      const destinationSecurity = validateKeySecurity(
        destinationKey,
        'Received public key'
      );

      const securityAssessment = {
        policyName: SECURITY_POLICY.name,

        overallStatus: getOverallStatus([
          { status: sourceSecurity.status },
          { status: destinationSecurity.status }
        ]),

        source: sourceSecurity,
        destination: destinationSecurity
      };

      // Read uploaded evidence files
      const sourceEvidenceFile = req.files?.sourceEvidence?.[0];
      const destinationEvidenceFile =
        req.files?.destinationEvidence?.[0];

      // Validate source evidence
      const sourceEvidence = validateEvidence(
        sourceEvidenceFile,
        {
          evidenceType: 'SOURCE_KEY_GENERATION',
          event: 'KEY_GENERATED',
          fingerprint: sourceKey.fingerprint
        }
      );

      // Validate destination evidence
      const destinationEvidence = validateEvidence(
        destinationEvidenceFile,
        {
          evidenceType: 'DESTINATION_KEY_IMPORT',
          event: 'KEY_IMPORTED',
          fingerprint: destinationKey.fingerprint
        }
      );

      // Check whether both evidence records refer to the same transfer
      let transferLinkage;

      if (
        !sourceEvidence.transferId ||
        !destinationEvidence.transferId
      ) {
        transferLinkage = {
          status: 'NOT_VERIFIED',
          message: 'Both transfer identifiers are required.'
        };
      }

      else if (
        sourceEvidence.transferId ===
        destinationEvidence.transferId
      ) {
        transferLinkage = {
          status: 'PASSED',
          message: 'Both evidence records refer to the same transfer.'
        };
      }

      else {
        transferLinkage = {
          status: 'FAILED',
          message: 'The transfer identifiers do not match.'
        };
      }

      // Calculate overall evidence status
      const evidenceAssessment = {
        overallStatus: getOverallStatus([
          { status: sourceEvidence.status },
          { status: destinationEvidence.status },
          { status: transferLinkage.status }
        ]),

        source: sourceEvidence,
        destination: destinationEvidence,
        transferLinkage,

        note: 'These are simulated evidence consistency checks. They do not authenticate real vendor records.'
      };

      // Send combined report to React
      res.status(200).json({
        status: 'ok',
        message: 'Key and evidence verification completed.',

        identityVerification: {
          keysMatch,
          result: keysMatch ? 'MATCH' : 'MISMATCH'
        },

        securityAssessment,

        evidenceAssessment,

        source: sourceKey,
        destination: destinationKey
      });

    } catch (error) {

      res.status(400).json({
        status: 'error',
        message: error.message
      });

    }
  }
);

// 11. Handle upload errors
app.use((error, req, res, next) => {

  if (res.headersSent) {
    return next(error);
  }

  const message =
    error.code === 'LIMIT_FILE_SIZE'
      ? 'Each uploaded file must be 64 KB or smaller.'
      : error.code === 'LIMIT_FILE_COUNT'
        ? 'A maximum of four files is allowed.'
        : error.message || 'Request could not be processed.';

  res.status(400).json({
    status: 'error',
    message
  });
});

// 12. Start backend server
app.listen(PORT, '127.0.0.1', () => {
  console.log(
    `KEYCHECK backend running at http://127.0.0.1:${PORT}`
  );
});
