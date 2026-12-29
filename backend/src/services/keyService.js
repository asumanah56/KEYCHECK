const {
  createPublicKey,
  createHash
} = require('node:crypto');

// Read and process an uploaded public key
function readPublicKey(file, label) {
  const pemText = file.buffer.toString('utf8').trim();

  // Reject private-key files
  if (/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.test(pemText)) {
    throw new Error(
      `${label}: Private-key files are not accepted.`
    );
  }

  // Accept only PEM-encoded public keys
  if (!pemText.startsWith('-----BEGIN PUBLIC KEY-----')) {
    throw new Error(
      `${label}: Please provide a PEM-encoded public key.`
    );
  }

  // Convert PEM text into a public-key object
  const keyObject = createPublicKey(pemText);

  // Export the key in standard SPKI DER format
  const publicKeyDer = keyObject.export({
    type: 'spki',
    format: 'der'
  });

  // Generate SHA-256 fingerprint
  const fingerprint = createHash('sha256')
    .update(publicKeyDer)
    .digest('hex')
    .toUpperCase();

  // Extract cryptographic details
  const details = keyObject.asymmetricKeyDetails || {};

  return {
    algorithm: keyObject.asymmetricKeyType,
    fingerprint,
    modulusLength: details.modulusLength || null,
    namedCurve: details.namedCurve || null
  };
}

module.exports = { readPublicKey };