
const { generateKeyPairSync } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

// Locate the existing test-keys folder
const folder = path.join(__dirname, 'test-keys');

// Generate a weak RSA key pair for testing only
const { publicKey } = generateKeyPairSync('rsa', {
  modulusLength: 1024
});

// Save only the public key
fs.writeFileSync(
  path.join(folder, 'weak-public.pem'),
  publicKey.export({
    type: 'spki',
    format: 'pem'
  })
);

console.log('Weak RSA test public key created successfully!');
console.log('Key length: 1024 bits');
console.log('Only the public key was saved.');
