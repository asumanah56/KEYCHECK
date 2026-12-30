const SECURITY_POLICY = require('../config/securityPolicy');

function getOverallStatus(checks) {
  if (checks.some(check => check.status === 'FAILED')) {
    return 'FAILED';
  }

  if (checks.some(check => check.status === 'NOT_VERIFIED')) {
    return 'NOT_VERIFIED';
  }

  return 'PASSED';
}

function validateKeySecurity(key, label) {
  const checks = [];

  const algorithmAllowed =
    SECURITY_POLICY.allowedAlgorithms.includes(key.algorithm);

  checks.push({
    name: 'Algorithm',
    status: algorithmAllowed ? 'PASSED' : 'FAILED',
    message: algorithmAllowed
      ? `${key.algorithm.toUpperCase()} is permitted.`
      : `${key.algorithm} is not permitted.`
  });

  if (key.algorithm === 'rsa') {
    const passed =
      typeof key.modulusLength === 'number' &&
      key.modulusLength >= SECURITY_POLICY.minimumRsaBits;

    checks.push({
      name: 'RSA key strength',
      status: passed ? 'PASSED' : 'FAILED',
      message: `RSA key length: ${key.modulusLength || 'Unknown'} bits. Required: ${SECURITY_POLICY.minimumRsaBits} bits.`
    });
  }

  else if (key.algorithm === 'ec') {
    if (!key.namedCurve) {
      checks.push({
        name: 'Elliptic curve',
        status: 'NOT_VERIFIED',
        message: 'Curve information is unavailable.'
      });
    } else {
      const passed =
        SECURITY_POLICY.approvedEcCurves.includes(key.namedCurve);

      checks.push({
        name: 'Elliptic curve',
        status: passed ? 'PASSED' : 'FAILED',
        message: passed
          ? `${key.namedCurve} is permitted.`
          : `${key.namedCurve} is not approved by this policy.`
      });
    }
  }

  return {
    label,
    algorithm: key.algorithm,
    status: getOverallStatus(checks),
    checks
  };
}

module.exports = { validateKeySecurity };