
const express = require('express');
const multer = require('multer');
const path = require('node:path');

const {
  verifyKeys
} = require('../controllers/verificationController');

// Create an Express router
const router = express.Router();

// Configure temporary file uploads
const upload = multer({
  storage: multer.memoryStorage(),

  limits: {
    fileSize: 64 * 1024,
    files: 4
  },

  fileFilter: (req, file, callback) => {
    const extension = path.extname(
      file.originalname
    ).toLowerCase();

    const evidenceFields = [
      'sourceEvidence',
      'destinationEvidence'
    ];

    const isEvidence = evidenceFields.includes(file.fieldname);

    const allowedExtensions = isEvidence
      ? ['.json']
      : ['.pem', '.pub'];

    if (!allowedExtensions.includes(extension)) {
      return callback(
        new Error(
          isEvidence
            ? 'Evidence files must use the .json extension.'
            : 'Public-key files must use .pem or .pub extensions.'
        )
      );
    }

    callback(null, true);
  }
});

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
