
const fs = require('node:fs');
const path = require('node:path');

const {
  createPublicKey,
  createHash
} = require('node:crypto');

// Locate our sample public-key folder
const folder = path.join(__dirname, 'test-keys');

// Read a public key and calculate its fingerprint
function getFingerprint(filename) {
  const filePath = path.join(folder, filename);

  const pemText = fs.readFileSync(filePath, 'utf8');

  const keyObject = createPublicKey(pemText);

  const publicKeyDer = keyObject.export({
    type: 'spki',
    format: 'der'
  });

  return createHash('sha256')
    .update(publicKeyDer)
    .digest('hex')
    .toUpperCase();
}

try {
  // Calculate fingerprints from sample public keys
  const sourceFingerprint =
    getFingerprint('source-public.pem');

  const destinationFingerprint =
    getFingerprint('destination-public.pem');

  // Common transfer identifier
  const transferId = 'KC-DEMO-001';

  // Simulated source evidence
  const sourceEvidence = {
    evidenceMode: 'SIMULATED',
    evidenceType: 'SOURCE_KEY_GENERATION',
    transferId: transferId,
    event: 'KEY_GENERATED',
    result: 'SUCCESS',
    publicKeyFingerprint: sourceFingerprint,
    issuedAt: new Date().toISOString()
  };

  // Simulated destination evidence for normal transfer test
  const destinationEvidence = {
    evidenceMode: 'SIMULATED',
    evidenceType: 'DESTINATION_KEY_IMPORT',
    transferId: transferId,
    event: 'KEY_IMPORTED',
    result: 'SUCCESS',
    publicKeyFingerprint: destinationFingerprint,
    issuedAt: new Date().toISOString()
  };

  // Additional destination evidence for positive same-key test
  const positiveDestinationEvidence = {
    evidenceMode: 'SIMULATED',
    evidenceType: 'DESTINATION_KEY_IMPORT',
    transferId: transferId,
    event: 'KEY_IMPORTED',
    result: 'SUCCESS',
    publicKeyFingerprint: sourceFingerprint,
    issuedAt: new Date().toISOString()
  };

  // Save source evidence
  fs.writeFileSync(
    path.join(folder, 'source-evidence.json'),
    JSON.stringify(sourceEvidence, null, 2)
  );

  // Save normal destination evidence
  fs.writeFileSync(
    path.join(folder, 'destination-evidence.json'),
    JSON.stringify(destinationEvidence, null, 2)
  );

  // Save positive-test destination evidence
  fs.writeFileSync(
    path.join(folder, 'destination-evidence-same-key.json'),
    JSON.stringify(positiveDestinationEvidence, null, 2)
  );

  console.log('Sample evidence files created successfully!');
  console.log('Transfer ID:', transferId);
  console.log('Both original records are marked SIMULATED.');
  console.log('Positive-test evidence created successfully.');

  console.log('\nSource fingerprint:', sourceFingerprint);
  console.log('Destination fingerprint:', destinationFingerprint);

} catch (error) {
  console.error('Evidence generation failed:', error.message);
}
