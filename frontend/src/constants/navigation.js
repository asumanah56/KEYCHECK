export const NAV_ITEMS = [
  {
    id: 'overview',
    label: 'Overview',
    subtitle: 'Verification telemetry & platform status',
    icon: 'grid',
    group: 'Operations'
  },
  {
    id: 'verify',
    label: 'Key Verification',
    subtitle: 'Compare public keys & transfer evidence',
    icon: 'shieldCheck',
    group: 'Operations'
  },
  {
    id: 'results',
    label: 'Results',
    subtitle: 'Identity, policy & evidence assessment',
    icon: 'fileCheck',
    group: 'Operations'
  },
  {
    id: 'policy',
    label: 'Security Policy',
    subtitle: 'Active rules & cryptography governance',
    icon: 'sliders',
    group: 'Governance'
  },
  {
    id: 'history',
    label: 'Audit History',
    subtitle: 'Recorded verification trail',
    icon: 'clock',
    group: 'Governance'
  },
  {
    id: 'assistant',
    label: 'AI Explanation Assistant',
    subtitle: 'Plain-English guidance on results',
    icon: 'sparkles',
    group: 'Intelligence'
  }
]

export const VALID_PAGE_IDS = NAV_ITEMS.map((item) => item.id)

export function getInitialPageId() {
  if (typeof window === 'undefined') {
    return 'overview'
  }

  const hash = window.location.hash.replace(/^#\/?/, '').trim()
  return VALID_PAGE_IDS.includes(hash) ? hash : 'overview'
}
