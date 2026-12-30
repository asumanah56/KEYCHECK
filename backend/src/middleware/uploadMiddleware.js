
const multer = require('multer');
const path = require('node:path');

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

// Export upload middleware
module.exports = upload;
