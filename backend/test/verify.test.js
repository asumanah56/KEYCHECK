
const test = require('node:test');
const assert = require('node:assert/strict');

const {
  generateKeyPairSync,
  createHash
} = require('node:crypto');

const API_URL = 'http://127.0.0.1:5000/api/verify';

// Check that the backend is running
test.before(async () => {
  try {
    const response = await fetch(
      'http://127.0.0.1:5000/api/health'
    );

    assert.equal(
      response.status,
      200,
      'Backend health check failed.'
    );

  } catch (error) {
    throw new Error(
      'Backend is not running. Start it using node index.js before running tests.'
    );
  }
});

// Generate an RSA public key in memory
function generateTestKey(bits = 2048) {

  const { publicKey } = generateKeyPairSync('rsa', {
    modulusLength: bits
  });

  const pem = publicKey.export({
    type: 'spki',
    format: 'pem'
  }).toString();

  const der = publicKey.export({
    type: 'spki',
    format: 'der'
  });

  const fingerprint = createHash('sha256')
    .update(der)
    .digest('hex')
    .toUpperCase();

  return {
    pem,
    fingerprint
  };
}

// Generate simulated evidence
function createEvidence(key, type, event, transferId) {

  return {
    evidenceMode: 'SIMULATED',
    evidenceType: type,
    transferId,
    event,
    result: 'SUCCESS',
    publicKeyFingerprint: key.fingerprint,
    issuedAt: new Date().toISOString()
  };
}

// Send four possible files to the verification API
async function verifyFiles(options) {

  const formData = new FormData();

  // Attach source public key
  formData.append(
    'sourceFile',
    new Blob([options.source.pem]),
    'source-public.pem'
  );

  // Attach destination public key
  formData.append(
    'destinationFile',
    new Blob([options.destination.pem]),
    'destination-public.pem'
  );

  // Attach optional source evidence
  if (options.sourceEvidence) {
    formData.append(
      'sourceEvidence',
      new Blob([
        JSON.stringify(options.sourceEvidence)
      ]),
      'source-evidence.json'
    );
  }

  // Attach optional destination evidence
  if (options.destinationEvidence) {
    formData.append(
      'destinationEvidence',
      new Blob([
        JSON.stringify(options.destinationEvidence)
      ]),
      'destination-evidence.json'
    );
  }

  // Send request to Express
  const response = await fetch(API_URL, {
    method: 'POST',
    body: formData
  });

  const result = await response.json();

  assert.equal(
    response.status,
    200,
    `API request failed: ${result.message}`
  );

  return result;
}

// Generate valid evidence for each key
function createValidEvidence(source, destination, transferId) {

  return {
    sourceEvidence: createEvidence(
      source,
      'SOURCE_KEY_GENERATION',
      'KEY_GENERATED',
      transferId
    ),

    destinationEvidence: createEvidence(
      destination,
      'DESTINATION_KEY_IMPORT',
      'KEY_IMPORTED',
      transferId
    )
  };
}

// AT01: Different public keys
test('AT01 - Different public keys should produce MISMATCH', async () => {

  const source = generateTestKey(2048);
  const destination = generateTestKey(2048);

  const evidence = createValidEvidence(
    source,
    destination,
    'TEST-001'
  );

  const result = await verifyFiles({
    source,
    destination,
    ...evidence
  });

  assert.equal(
    result.identityVerification.result,
    'MISMATCH'
  );

  assert.equal(
    result.securityAssessment.overallStatus,
    'PASSED'
  );

  assert.equal(
    result.evidenceAssessment.overallStatus,
    'PASSED'
  );

  assert.equal(
    result.overallAssessment.status,
    'INVESTIGATION_REQUIRED'
  );

});

// AT02: Identical public keys
test('AT02 - Identical public keys should produce MATCH', async () => {

  const source = generateTestKey(2048);

  const evidence = createValidEvidence(
    source,
    source,
    'TEST-002'
  );

  const result = await verifyFiles({
    source,
    destination: source,
    ...evidence
  });

  assert.equal(
    result.identityVerification.result,
    'MATCH'
  );

  assert.equal(
    result.securityAssessment.overallStatus,
    'PASSED'
  );

  assert.equal(
    result.evidenceAssessment.overallStatus,
    'PASSED'
  );

  assert.equal(
    result.overallAssessment.status,
    'CHECKS_PASSED'
  );

});

// AT03: Weak RSA key
test('AT03 - RSA 1024-bit key should fail the configured security policy', async () => {

  const source = generateTestKey(1024);
  const destination = generateTestKey(2048);

  const evidence = createValidEvidence(
    source,
    destination,
    'TEST-003'
  );

  const result = await verifyFiles({
    source,
    destination,
    ...evidence
  });

  assert.equal(
    result.securityAssessment.source.status,
    'FAILED'
  );

  assert.equal(
    result.securityAssessment.overallStatus,
    'FAILED'
  );

  assert.equal(
    result.overallAssessment.status,
    'INVESTIGATION_REQUIRED'
  );

});

// AT04: Missing evidence
test('AT04 - Missing evidence should produce NOT VERIFIED', async () => {

  const source = generateTestKey(2048);

  const result = await verifyFiles({
    source,
    destination: source
  });

  assert.equal(
    result.identityVerification.result,
    'MATCH'
  );

  assert.equal(
    result.evidenceAssessment.overallStatus,
    'NOT_VERIFIED'
  );

  assert.equal(
    result.overallAssessment.status,
    'NOT_VERIFIED'
  );

});

// AT05: Inconsistent transfer identifiers
test('AT05 - Different transfer IDs should fail evidence consistency', async () => {

  const source = generateTestKey(2048);
  const destination = generateTestKey(2048);

  const sourceEvidence = createEvidence(
    source,
    'SOURCE_KEY_GENERATION',
    'KEY_GENERATED',
    'TEST-005-A'
  );

  const destinationEvidence = createEvidence(
    destination,
    'DESTINATION_KEY_IMPORT',
    'KEY_IMPORTED',
    'TEST-005-B'
  );

  const result = await verifyFiles({
    source,
    destination,
    sourceEvidence,
    destinationEvidence
  });

  assert.equal(
    result.evidenceAssessment.transferLinkage.status,
    'FAILED'
  );

  assert.equal(
    result.evidenceAssessment.overallStatus,
    'FAILED'
  );

  assert.equal(
    result.overallAssessment.status,
    'INVESTIGATION_REQUIRED'
  );

});
