export const FALLBACK_POLICY_SNAPSHOT = {
  name: 'KeyCheck Demonstration Policy',
  allowedAlgorithms: ['rsa', 'ec'],
  minimumRsaBits: 2048,
  approvedEcCurves: ['prime256v1', 'secp384r1']
}

export const ROADMAP_ITEMS = [
  {
    title: 'SPKI SHA-256 Key Verification',
    area: 'Cryptography',
    status: 'IMPLEMENTED',
    detail: 'Parses PEM public keys, exports SPKI DER, compares SHA-256 fingerprints, and blocks recognized private keys.'
  },
  {
    title: 'Centralized Error & Upload Guard',
    area: 'Backend',
    status: 'IMPLEMENTED',
    detail: 'Express 5 error-handling middleware with Multer memory storage, 64 KB limit, and strict extension filtering.'
  },
  {
    title: 'Enterprise Dashboard Shell',
    area: 'Frontend',
    status: 'IMPLEMENTED',
    detail: 'Emerald + Charcoal React 19 interface with 6 sections, responsive navigation, and real-time verification wiring.'
  },
  {
    title: 'Local Verification History',
    area: 'Audit Trail',
    status: 'LOCAL_ONLY',
    detail: 'Stored in browser localStorage for this milestone without raw key contents. Server-side persistence is next.'
  },
  {
    title: 'AI Explanation Assistant',
    area: 'Intelligence',
    status: 'LOCAL_ONLY',
    detail: 'Deterministic rule-based explainer grounded in real verification output. External LLM API is planned.'
  },
  {
    title: 'Supabase / PostgreSQL & Auth (RLS)',
    area: 'Data & Security',
    status: 'PLANNED',
    detail: 'Persistent audit database, user authentication, authorization, and Row Level Security policies.'
  },
  {
    title: 'TypeScript, Tailwind & React Router',
    area: 'Frontend Migration',
    status: 'PLANNED',
    detail: 'Incremental migration of modules once dependencies and build checks are approved.'
  },
  {
    title: 'OPA / Rego Policy Engine',
    area: 'Governance',
    status: 'PLANNED',
    detail: 'Declarative policy evaluation replacing static demonstration rules.'
  },
  {
    title: 'CycloneDX CBOM & PQC Readiness',
    area: 'Cryptography',
    status: 'PLANNED',
    detail: 'Cryptographic Bill of Materials export and post-quantum algorithm readiness inventory.'
  },
  {
    title: 'GitHub Actions CI/CD & Hosting',
    area: 'DevOps',
    status: 'PLANNED',
    detail: 'Automated tests, lint checks, Vercel frontend deployment, and secure backend hosting.'
  }
]

export const CURVE_LABELS = {
  prime256v1: 'P-256 (prime256v1)',
  secp384r1: 'P-384 (secp384r1)',
  secp521r1: 'P-521 (secp521r1)'
}
