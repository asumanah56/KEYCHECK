import { FALLBACK_POLICY_SNAPSHOT } from '../constants/roadmap.js'

const rawApiBaseUrl =
  (import.meta.env.VITE_API_BASE_URL || '').trim() ||
  'http://127.0.0.1:5000/api'

export const API_BASE_URL = rawApiBaseUrl.replace(/\/+$/, '')

export async function checkBackendHealth() {
  const response = await fetch(`${API_BASE_URL}/health`)
  if (!response.ok) {
    throw new Error('Backend health check returned an error.')
  }
  return response.json()
}

export async function fetchSecurityPolicy() {
  try {
    const response = await fetch(`${API_BASE_URL}/policy`)
    if (!response.ok) {
      return {
        source: 'SNAPSHOT',
        policy: FALLBACK_POLICY_SNAPSHOT,
        note: 'Backend /api/policy was unavailable (restart the backend to load the live endpoint). Showing local policy snapshot.'
      }
    }

    const data = await response.json()
    return {
      source: 'LIVE',
      policy: data.policy || FALLBACK_POLICY_SNAPSHOT,
      note: data.note || 'Loaded live from the running KEYCHECK backend.'
    }
  } catch {
    return {
      source: 'SNAPSHOT',
      policy: FALLBACK_POLICY_SNAPSHOT,
      note: 'Could not reach /api/policy. Showing the documented local policy snapshot.'
    }
  }
}

export async function verifyKeyTransfer({
  sourceFile,
  destinationFile,
  sourceEvidence,
  destinationEvidence
}) {
  const formData = new FormData()
  formData.append('sourceFile', sourceFile)
  formData.append('destinationFile', destinationFile)

  if (sourceEvidence) {
    formData.append('sourceEvidence', sourceEvidence)
  }

  if (destinationEvidence) {
    formData.append('destinationEvidence', destinationEvidence)
  }

  const response = await fetch(`${API_BASE_URL}/verify`, {
    method: 'POST',
    body: formData
  })

  let data = null
  try {
    data = await response.json()
  } catch {
    throw new Error('Server returned an unexpected non-JSON response.')
  }

  if (!response.ok) {
    throw new Error(data?.message || 'Verification failed.')
  }

  return data
}
