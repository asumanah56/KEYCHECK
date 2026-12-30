const test = require('node:test');
const assert = require('node:assert/strict');

const errorHandler = require('../src/middleware/errorHandler');

// Helper to create minimal mock response and next objects
function createMockResponse(headersSent = false) {
  const result = {
    statusCode: null,
    jsonBody: null,
    nextCalled: false,
    nextError: null
  };

  const res = {
    headersSent,
    status(code) {
      result.statusCode = code;
      return this;
    },
    json(payload) {
      result.jsonBody = payload;
      return this;
    }
  };

  const next = (err) => {
    result.nextCalled = true;
    result.nextError = err;
  };

  return { res, next, result };
}

// EH01: Multer file size error
test('EH01 - LIMIT_FILE_SIZE returns 400 with size limit message', () => {
  const { res, next, result } = createMockResponse();
  const err = new Error('File too large');
  err.code = 'LIMIT_FILE_SIZE';

  errorHandler(err, {}, res, next);

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
  assert.deepEqual(result.jsonBody, {
    status: 'error',
    message: 'Each file must be 64 KB or smaller.'
  });
});

// EH02: Multer file count error
test('EH02 - LIMIT_FILE_COUNT returns 400 with file count message', () => {
  const { res, next, result } = createMockResponse();
  const err = new Error('Too many files');
  err.code = 'LIMIT_FILE_COUNT';

  errorHandler(err, {}, res, next);

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
  assert.deepEqual(result.jsonBody, {
    status: 'error',
    message: 'A maximum of four files is allowed.'
  });
});

// EH03: Custom error message passthrough
test('EH03 - Error with custom message returns 400 with that message', () => {
  const { res, next, result } = createMockResponse();
  const err = new Error('Public-key files must use .pem or .pub extensions.');

  errorHandler(err, {}, res, next);

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
  assert.deepEqual(result.jsonBody, {
    status: 'error',
    message: 'Public-key files must use .pem or .pub extensions.'
  });
});

// EH04: Error without message uses fallback
test('EH04 - Error without message returns 400 with default message', () => {
  const { res, next, result } = createMockResponse();
  const err = new Error('');

  errorHandler(err, {}, res, next);

  assert.equal(result.nextCalled, false);
  assert.equal(result.statusCode, 400);
  assert.deepEqual(result.jsonBody, {
    status: 'error',
    message: 'Request could not be processed.'
  });
});

// EH05: Delegates to next(err) when headers are already sent
test('EH05 - Calls next(err) if response headers were already sent', () => {
  const { res, next, result } = createMockResponse(true);
  const err = new Error('Late failure');

  errorHandler(err, {}, res, next);

  assert.equal(result.nextCalled, true);
  assert.equal(result.nextError, err);
  assert.equal(result.statusCode, null);
  assert.equal(result.jsonBody, null);
});
