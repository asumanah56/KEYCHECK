// Deterministic, rule-based explainer strictly grounded in actual KEYCHECK output.
// No external LLM API is connected in Milestone 2.

export const SUGGESTED_PROMPTS = [
  'Why did this verification pass or fail?',
  'Explain the difference between Key Identity, Policy, and Evidence',
  'What is a SHA-256 fingerprint in simple terms?',
  'Why does KEYCHECK reject RSA 1024-bit keys?',
  'What are the limitations of simulated evidence?'
]

function summarizeActiveResult(record) {
  if (!record?.result) {
    return null
  }

  const r = record.result
  const overall = r.overallAssessment?.status || 'NOT_VERIFIED'
  const identity = r.identityVerification?.result || 'UNKNOWN'
  const security = r.securityAssessment?.overallStatus || 'NOT_VERIFIED'
  const evidence = r.evidenceAssessment?.overallStatus || 'NOT_VERIFIED'
  const linkage = r.evidenceAssessment?.transferLinkage?.status || 'NOT_VERIFIED'

  const failedChecks = []

  if (identity === 'MISMATCH') {
    failedChecks.push('Key Identity: The original and received SHA-256 fingerprints are different.')
  }

  for (const side of [r.securityAssessment?.source, r.securityAssessment?.destination]) {
    if (!side) {
      continue
    }
    for (const check of side.checks || []) {
      if (check.status === 'FAILED') {
        failedChecks.push(`${side.label} (${check.name}): ${check.message}`)
      } else if (check.status === 'NOT_VERIFIED') {
        failedChecks.push(`${side.label} (${check.name}) is NOT VERIFIED: ${check.message}`)
      }
    }
  }

  for (const item of [
    { label: 'Source Evidence', data: r.evidenceAssessment?.source },
    { label: 'Destination Evidence', data: r.evidenceAssessment?.destination }
  ]) {
    if (!item.data) {
      continue
    }
    if ((item.data.checks || []).length === 0 && item.data.status !== 'PASSED') {
      failedChecks.push(`${item.label}: ${item.data.message}`)
    }
    for (const check of item.data.checks || []) {
      if (check.status === 'FAILED' || check.status === 'NOT_VERIFIED') {
        failedChecks.push(`${item.label} (${check.name} — ${check.status}): ${check.message}`)
      }
    }
  }

  if (linkage === 'FAILED' || linkage === 'NOT_VERIFIED') {
    failedChecks.push(
      `Transfer ID Consistency (${linkage}): ${r.evidenceAssessment?.transferLinkage?.message || 'Transfer IDs could not be verified.'}`
    )
  }

  return {
    id: record.id,
    overall,
    identity,
    security,
    evidence,
    linkage,
    sourceAlgo: r.source?.algorithm?.toUpperCase() || 'Unknown',
    sourceSize: r.source?.modulusLength ? `${r.source.modulusLength}-bit` : r.source?.namedCurve || '—',
    destAlgo: r.destination?.algorithm?.toUpperCase() || 'Unknown',
    destSize: r.destination?.modulusLength ? `${r.destination.modulusLength}-bit` : r.destination?.namedCurve || '—',
    failedChecks
  }
}

export function buildGroundedAnswer(question, activeRecord) {
  const q = question.toLowerCase()
  const summary = summarizeActiveResult(activeRecord)

  if (q.includes('difference') || (q.includes('identity') && q.includes('evidence'))) {
    return {
      title: 'Three Independent Verification Pillars',
      paragraphs: [
        'KEYCHECK separates verification into three distinct checks so one passing check never hides a failure in another:',
        '1. Key Identity compares the SHA-256 fingerprints of both public keys. MATCH means the exact same public key arrived at the destination — like confirming two parcels contain identical serial numbers.',
        '2. Security Policy Compliance checks whether each key meets minimum cryptographic rules (e.g., RSA ≥ 2048 bits or approved EC curves P-256/P-384). Even matching keys fail if they use weak cryptography.',
        '3. Evidence Consistency checks the accompanying JSON transfer logs — verifying event types, fingerprints, timestamps, and whether both logs share the same Transfer ID.'
      ],
      bullets: summary
        ? [
            `Active Record ${summary.id}: Identity = ${summary.identity}`,
            `Security Policy = ${summary.security}`,
            `Evidence Consistency = ${summary.evidence}`,
            `Overall Result = ${summary.overall.replaceAll('_', ' ')}`
          ]
        : ['Run a verification in Key Verification to inspect live values for all three pillars.'],
      basis: summary ? `Grounded in record ${summary.id}` : 'General KEYCHECK architecture guide'
    }
  }

  if (q.includes('fingerprint') || q.includes('sha-256') || q.includes('sha256')) {
    return {
      title: 'SHA-256 Public-Key Fingerprints Explained',
      paragraphs: [
        'A public key file can be hundreds of characters long and formatted with different line endings or whitespace. KEYCHECK converts each PEM key into a canonical binary format (SPKI DER) and hashes it with SHA-256.',
        'The result is a fixed 64-character hexadecimal fingerprint. Changing even a single bit of the key completely changes the fingerprint — like a tamper-evident wax seal or digital thumbprint.',
        'Remember: matching fingerprints prove two public keys are identical, not who originally created the key or whether the transfer channel was authorized.'
      ],
      bullets: summary
        ? [
            `Source key: ${summary.sourceAlgo} (${summary.sourceSize})`,
            `Destination key: ${summary.destAlgo} (${summary.destSize})`,
            `Fingerprint comparison: ${summary.identity}`
          ]
        : [],
      basis: summary ? `Grounded in record ${summary.id}` : 'Cryptographic concept explanation'
    }
  }

  if (q.includes('1024') || q.includes('rsa') || q.includes('weak') || q.includes('policy')) {
    return {
      title: 'Why RSA 1024-bit Keys Fail the Policy',
      paragraphs: [
        'RSA security depends on how hard it is to factor very large numbers. Modern security guidance considers 1024-bit RSA keys too weak against well-resourced attackers.',
        'KEYCHECK’s demonstration policy requires RSA modulus lengths of at least 2048 bits, and limits elliptic-curve keys to P-256 (prime256v1) or P-384 (secp384r1).',
        'A weak key can still produce an identity MATCH if the same weak key is uploaded to both sides — which is why separating Key Identity from Security Policy Compliance is essential.'
      ],
      bullets: summary
        ? [
            `Source key inspected: ${summary.sourceAlgo} (${summary.sourceSize})`,
            `Destination key inspected: ${summary.destAlgo} (${summary.destSize})`,
            `Policy evaluation status: ${summary.security}`
          ]
        : [],
      basis: summary ? `Grounded in record ${summary.id}` : 'Demonstration policy explanation'
    }
  }

  if (q.includes('simulated') || q.includes('limit') || q.includes('hsm') || q.includes('vendor')) {
    return {
      title: 'Limitations of Simulated Evidence',
      paragraphs: [
        'In this version, KEYCHECK validates the structure and consistency of clearly labelled simulated JSON evidence records — checking fields like evidenceType, event, result, publicKeyFingerprint, transferId, and issuedAt.',
        'It does NOT cryptographically verify vendor digital signatures, connect directly to Entrust or Thales HSMs, or prove hardware-backed key provenance.',
        'Always treat results as demonstration consistency checks rather than a security certification or production HSM attestation.'
      ],
      bullets: [
        'Never upload private keys — KEYCHECK only accepts public keys.',
        'Evidence JSON must include evidenceMode: "SIMULATED" to pass the evidence-type check.',
        'Future roadmap items include signed attestations, OPA/Rego policies, and database-backed audit trails.'
      ],
      basis: 'KEYCHECK scope & security limitations'
    }
  }

  // Default: explain the active verification result (or guide user to run one)
  if (!summary) {
    return {
      title: 'No Verification Selected Yet',
      paragraphs: [
        'I explain real KEYCHECK verification results without inventing security findings. Right now, no verification record is selected.',
        'Open Key Verification, upload a source and destination public key (optionally with simulated evidence JSON), and click Verify Key Transfer. Then return here — or click “Explain in Assistant” from the Results page.'
      ],
      bullets: [
        'Try asking: "What is a SHA-256 fingerprint in simple terms?"',
        'Try asking: "Why does KEYCHECK reject RSA 1024-bit keys?"',
        'Try asking: "Explain the difference between Key Identity, Policy, and Evidence"'
      ],
      basis: 'Waiting for real verification data'
    }
  }

  const headline =
    summary.overall === 'CHECKS_PASSED'
      ? `Record ${summary.id} passed all configured checks.`
      : summary.overall === 'INVESTIGATION_REQUIRED'
        ? `Record ${summary.id} requires investigation because at least one check failed.`
        : `Record ${summary.id} is NOT VERIFIED because required evidence or metadata is missing.`

  return {
    title: `Plain-English Breakdown: ${summary.id}`,
    paragraphs: [
      headline,
      `Key Identity returned ${summary.identity} (Source: ${summary.sourceAlgo} ${summary.sourceSize}, Destination: ${summary.destAlgo} ${summary.destSize}). Security Policy returned ${summary.security}, and Evidence Consistency returned ${summary.evidence} (Transfer ID linkage: ${summary.linkage}).`,
      summary.failedChecks.length === 0
        ? 'No failures or missing items were found under the current demonstration policy and simulated evidence rules. Keep in mind this does not authenticate real vendor HSM logs.'
        : 'Review each flagged item below before trusting the key transfer:'
    ],
    bullets:
      summary.failedChecks.length > 0
        ? summary.failedChecks
        : [
            'All configured identity, security-policy, and evidence-consistency checks passed.',
            'Scope reminder: simulated evidence and demonstration policy only.'
          ],
    basis: `Grounded strictly in verification record ${summary.id}`
  }
}
