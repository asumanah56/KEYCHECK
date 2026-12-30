export function formatStatus(status) {
  if (!status) {
    return 'UNKNOWN'
  }
  return String(status).replaceAll('_', ' ')
}

export function getStatusTone(status) {
  switch (status) {
    case 'CHECKS_PASSED':
    case 'PASSED':
    case 'MATCH':
    case 'IMPLEMENTED':
    case 'LIVE':
    case 'ONLINE':
      return 'success'
    case 'INVESTIGATION_REQUIRED':
    case 'FAILED':
    case 'MISMATCH':
    case 'OFFLINE':
      return 'danger'
    case 'NOT_VERIFIED':
    case 'LOCAL_ONLY':
    case 'SNAPSHOT':
      return 'warning'
    default:
      return 'info'
  }
}

export function formatBytes(bytes) {
  if (!Number.isFinite(bytes)) {
    return '0 B'
  }
  if (bytes < 1024) {
    return `${bytes} B`
  }
  return `${(bytes / 1024).toFixed(1)} KB`
}

export function formatTimestamp(isoString) {
  if (!isoString) {
    return '—'
  }
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) {
    return isoString
  }
  return date.toLocaleString(undefined, {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export function truncateFingerprint(fingerprint, start = 12, end = 8) {
  if (!fingerprint || fingerprint.length <= start + end + 3) {
    return fingerprint || '—'
  }
  return `${fingerprint.slice(0, start)}…${fingerprint.slice(-end)}`
}

export function buildReportPayload(result, recordMeta = null) {
  return {
    project: 'KEYCHECK',
    reportTitle: 'Public-Key Transfer Verification Report',
    verificationId: recordMeta?.id || null,
    generatedAt: recordMeta?.createdAt || new Date().toISOString(),
    overallAssessment: result.overallAssessment,
    identityVerification: result.identityVerification,
    securityAssessment: result.securityAssessment,
    evidenceAssessment: result.evidenceAssessment,
    publicKeyDetails: {
      source: result.source,
      destination: result.destination
    },
    publicKeyFingerprints: {
      original: result.source?.fingerprint || null,
      received: result.destination?.fingerprint || null
    },
    disclaimer:
      'This report is generated using a configurable demonstration policy and simulated evidence consistency checks. It does not authenticate real vendor attestations or prove actual HSM operations.'
  }
}

export function downloadJsonFile(payload, filename) {
  const reportText = JSON.stringify(payload, null, 2)
  const blob = new Blob([reportText], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')

  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)

  setTimeout(() => {
    URL.revokeObjectURL(url)
  }, 1000)
}
