
const express = require('express');

const {
  verifyKeys
} = require('../controllers/verificationController');

const upload = require('../middleware/uploadMiddleware');

// Create an Express router
const router = express.Router();

// Define the key verification endpoint
router.post(
  '/verify',

  upload.fields([
    { name: 'sourceFile', maxCount: 1 },
    { name: 'destinationFile', maxCount: 1 },
    { name: 'sourceEvidence', maxCount: 1 },
    { name: 'destinationEvidence', maxCount: 1 }
  ]),

  verifyKeys
);

// Export router
module.exports = router;
