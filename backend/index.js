
const express = require('express');
const cors = require('cors');

const verificationRoutes = require('./src/routes/verificationRoutes');
const errorHandler = require('./src/middleware/errorHandler');

// 1. Create Express application
const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';

// 2. Configure frontend communication (comma-separated CORS_ORIGIN supported)
const parsedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

const allowedOrigins =
  parsedOrigins.length > 0
    ? parsedOrigins
    : ['http://localhost:5173'];

app.use(cors({
  origin(origin, callback) {
    // Allow non-browser clients (health checks, curl, automated tests) with no Origin header
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = origin.replace(/\/+$/, '');

    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin is not allowed by CORS policy.'));
  }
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
app.use(errorHandler);

// 6. Start backend
app.listen(PORT, HOST, () => {
  console.log(
    `KEYCHECK backend running at http://${HOST}:${PORT}`
  );
});
