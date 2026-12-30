const SECURITY_POLICY = {
  name: 'KeyCheck Demonstration Policy',
  allowedAlgorithms: ['rsa', 'ec'],
  minimumRsaBits: 2048,
  approvedEcCurves: ['prime256v1', 'secp384r1']
};

module.exports = SECURITY_POLICY;