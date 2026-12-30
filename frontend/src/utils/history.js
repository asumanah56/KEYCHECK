const STORAGE_KEY = 'keycheck_audit_history_v1'
const MAX_RECORDS = 50

export function loadAuditHistory() {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return []
    }
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveAuditHistory(records) {
  if (typeof window === 'undefined') {
    return
  }

  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(records.slice(0, MAX_RECORDS))
    )
  } catch {
    // Ignore storage quota or private-browsing failures
  }
}

export function createAuditRecord(result, files) {
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
  const now = new Date()
  const id = `KC-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${suffix}`

  // Only store sanitized verification output & filenames — never raw uploaded file contents
  return {
    id,
    createdAt: now.toISOString(),
    overallStatus: result.overallAssessment?.status || 'NOT_VERIFIED',
    identityResult: result.identityVerification?.result || 'UNKNOWN',
    securityStatus: result.securityAssessment?.overallStatus || 'NOT_VERIFIED',
    evidenceStatus: result.evidenceAssessment?.overallStatus || 'NOT_VERIFIED',
    files: {
      sourceKey: files.sourceFile?.name || 'source-public.pem',
      destinationKey: files.destinationFile?.name || 'destination-public.pem',
      sourceEvidence: files.sourceEvidence?.name || null,
      destinationEvidence: files.destinationEvidence?.name || null
    },
    result
  }
}

export function computeDashboardStats(records) {
  const summary = {
    total: records.length,
    checksPassed: 0,
    investigationRequired: 0,
    notVerified: 0,
    identityPassed: 0,
    securityPassed: 0,
    evidencePassed: 0
  }

  for (const record of records) {
    if (record.overallStatus === 'CHECKS_PASSED') {
      summary.checksPassed += 1
    } else if (record.overallStatus === 'INVESTIGATION_REQUIRED') {
      summary.investigationRequired += 1
    } else {
      summary.notVerified += 1
    }

    if (record.identityResult === 'MATCH') {
      summary.identityPassed += 1
    }
    if (record.securityStatus === 'PASSED') {
      summary.securityPassed += 1
    }
    if (record.evidenceStatus === 'PASSED') {
      summary.evidencePassed += 1
    }
  }

  return summary
}
