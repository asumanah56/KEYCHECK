// Centralized Express error-handling middleware
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const message =
    err?.code === 'LIMIT_FILE_SIZE'
      ? 'Each file must be 64 KB or smaller.'
      : err?.code === 'LIMIT_FILE_COUNT'
        ? 'A maximum of four files is allowed.'
        : err?.message || 'Request could not be processed.';

  return res.status(400).json({
    status: 'error',
    message
  });
}

module.exports = errorHandler;
