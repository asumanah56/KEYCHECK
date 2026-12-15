
const { generateKeyPairSync } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

// Create a folder for our sample public keys
const folder = path.join(__dirname, 'test-keys');

fs.mkdirSync(folder, { recursive: true });

// Generate two separate test key pairs
const source = generateKeyPairSync('rsa', {
  modulusLength: 2048
});

const destination = generateKeyPairSync('rsa', {
  modulusLength: 2048
});

// Export and save only the public keys
fs.writeFileSync(
  path.join(folder, 'source-public.pem'),
  source.publicKey.export({
    type: 'spki',
    format: 'pem'
  })
);

fs.writeFileSync(
  path.join(folder, 'destination-public.pem'),
  destination.publicKey.export({
    type: 'spki',
    format: 'pem'
  })
);

console.log('Two sample public keys created successfully!');
console.log('Private keys were not saved.');
