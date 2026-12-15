
const fs = require('node:fs');
const path = require('node:path');
const { performance } = require('node:perf_hooks');

// API address
const API_URL = 'http://127.0.0.1:5000/api/verify';

// Location of our generated test files
const TEST_FOLDER = path.join(__dirname, 'test-keys');

// Number of requests used to warm up the application
const WARMUP_REQUESTS = 3;

// Number of requests used for measurement
const TOTAL_REQUESTS = 20;

// Four files required by our verification API
const TEST_FILES = [
  {
    field: 'sourceFile',
    name: 'source-public.pem',
    type: 'application/x-pem-file'
  },
  {
    field: 'destinationFile',
    name: 'destination-public.pem',
    type: 'application/x-pem-file'
  },
  {
    field: 'sourceEvidence',
    name: 'source-evidence.json',
    type: 'application/json'
  },
  {
    field: 'destinationEvidence',
    name: 'destination-evidence.json',
    type: 'application/json'
  }
];

// Prepare a new multipart request
function createFormData() {

  const formData = new FormData();

  for (const file of TEST_FILES) {

    const filePath = path.join(TEST_FOLDER, file.name);

    if (!fs.existsSync(filePath)) {
      throw new Error(`Test file not found: ${file.name}`);
    }

    const contents = fs.readFileSync(filePath);

    const blob = new Blob(
      [contents],
      { type: file.type }
    );

    formData.append(file.field, blob, file.name);
  }

  return formData;
}

// Send one verification request and measure its duration
async function measureRequest() {

  const formData = createFormData();

  const startTime = performance.now();

  const response = await fetch(API_URL, {
    method: 'POST',
    body: formData
  });

  const result = await response.json();

  const duration = performance.now() - startTime;

  if (!response.ok || result.status !== 'ok') {
    throw new Error(
      result.message || `API returned HTTP ${response.status}`
    );
  }

  return duration;
}

// Calculate statistical measurements
function calculateStatistics(values) {

  const sorted = [...values].sort((a, b) => a - b);

  const total = values.reduce((sum, value) => sum + value, 0);

  const middle = Math.floor(sorted.length / 2);

  const median = sorted.length % 2 === 0
    ? (sorted[middle - 1] + sorted[middle]) / 2
    : sorted[middle];

  const p95Index = Math.ceil(sorted.length * 0.95) - 1;

  return {
    average: total / values.length,
    minimum: sorted[0],
    maximum: sorted[sorted.length - 1],
    median,
    p95: sorted[p95Index]
  };
}

// Main benchmark function
async function runBenchmark() {

  console.log('\nKEYCHECK PERFORMANCE BENCHMARK');
  console.log('--------------------------------');

  console.log(`Warm-up requests: ${WARMUP_REQUESTS}`);
  console.log(`Measured requests: ${TOTAL_REQUESTS}`);

  // Warm up the backend
  console.log('\nWarming up the backend...');

  for (let i = 0; i < WARMUP_REQUESTS; i++) {
    await measureRequest();
  }

  // Perform measured requests
  console.log('\nRunning benchmark...');

  const durations = [];

  for (let i = 0; i < TOTAL_REQUESTS; i++) {

    const duration = await measureRequest();

    durations.push(duration);

    console.log(
      `Request ${i + 1}: ${duration.toFixed(2)} ms`
    );
  }

  // Calculate the final statistics
  const stats = calculateStatistics(durations);

  console.log('\n--------------------------------');
  console.log('BENCHMARK RESULTS');
  console.log('--------------------------------');

  console.log(`Successful requests: ${durations.length}/${TOTAL_REQUESTS}`);
  console.log(`Average: ${stats.average.toFixed(2)} ms`);
  console.log(`Minimum: ${stats.minimum.toFixed(2)} ms`);
  console.log(`Maximum: ${stats.maximum.toFixed(2)} ms`);
  console.log(`Median: ${stats.median.toFixed(2)} ms`);
  console.log(`P95: ${stats.p95.toFixed(2)} ms`);

  console.log('\nBenchmark completed successfully.');
}

// Handle errors
runBenchmark().catch((error) => {
  console.error('\nBenchmark failed:', error.message);
  process.exitCode = 1;
});
