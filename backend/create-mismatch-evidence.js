
const fs = require('node:fs');
const path = require('node:path');

// Locate our test-keys folder
const folder = path.join(__dirname, 'test-keys');

// Read the existing destination evidence
const originalPath = path.join(
  folder,
  'destination-evidence.json'
);

const originalEvidence = JSON.parse(
  fs.readFileSync(originalPath, 'utf8')
);

// Create a separate test copy
const mismatchEvidence = {
  ...originalEvidence,
  transferId: 'KC-DEMO-999'
};

// Save the new evidence file
fs.writeFileSync(
  path.join(folder, 'destination-evidence-mismatch.json'),
  JSON.stringify(mismatchEvidence, null, 2)
);

console.log('Inconsistent evidence test file created!');
console.log('Original transfer ID: KC-DEMO-001');
console.log('Modified transfer ID: KC-DEMO-999');
console.log('Original evidence file remains unchanged.');
