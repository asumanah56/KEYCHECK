
const express = require('express');
const cors = require('cors');

const verificationRoutes = require('./src/routes/verificationRoutes');

// 1. Create Express application
const app = express();
const PORT = 5000;

// 2. Configure frontend communication
app.use(cors({
  origin: 'http://localhost:5173'
}));

app.use(express.json({ limit: '100kb' }));

// 3. Backend health-check route
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    message: 'KEYCHECK backend is running successfully!'
  });
});

// 4. Connect verification routes
app.use('/api', verificationRoutes);

// 5. Handle upload and application errors
app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  const message =
    error.code === 'LIMIT_FILE_SIZE'
      ? 'Each file must be 64 KB or smaller.'
      : error.code === 'LIMIT_FILE_COUNT'
        ? 'A maximum of four files is allowed.'
        : error.message || 'Request could not be processed.';

  res.status(400).json({
    status: 'error',
    message
  });
});

// 6. Start backend
app.listen(PORT, '127.0.0.1', () => {
  console.log(
    `KEYCHECK backend running at http://127.0.0.1:${PORT}`
  );
});
