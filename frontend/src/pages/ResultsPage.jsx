import { useState } from 'react'
import { Icon } from '../components/Icons.jsx'
import { StatusBanner, StatusChip } from '../components/StatusBadge.jsx'
import {
  buildReportPayload,
  downloadJsonFile,
  formatTimestamp
} from '../utils/status.js'

function FingerprintRow({ label, keyData }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!keyData?.fingerprint) {
      return
    }
    try {
      await navigator.clipboard.writeText(keyData.fingerprint)
      setCopied(true)
      setTimeout(() => setCopied(false), 1600)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="kc-subcard">
      <div className="kc-check-row__top">
        <h4>{label}</h4>
        <StatusChip status="INFO" label={(keyData?.algorithm || 'UNKNOWN').toUpperCase()} />
      </div>
      <div className="kc-kv-grid">
        <div className="kc-kv-item">
          <span>Algorithm</span>
          <strong>{(keyData?.algorithm || '—').toUpperCase()}</strong>
        </div>
        <div className="kc-kv-item">
          <span>Key Size</span>
          <strong>{keyData?.modulusLength ? `${keyData.modulusLength} bits` : 'N/A'}</strong>
        </div>
        <div className="kc-kv-item">
          <span>Curve</span>
          <strong>{keyData?.namedCurve || 'N/A'}</strong>
        </div>
      </div>
      <div className="kc-fingerprint-box">
        <code>{keyData?.fingerprint || '—'}</code>
        <button
          type="button"
          className="kc-btn kc-btn--ghost kc-btn--sm"
          onClick={handleCopy}
          aria-label={`Copy ${label} fingerprint`}
        >
          <Icon name={copied ? 'check' : 'copy'} size={14} />
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
    </div>
  )
}

function EvidenceDetailCard({ title, evidence }) {
  return (
    <article className="kc-subcard">
      <div className="kc-check-row__top">
        <h4>{title}</h4>
        <StatusChip status={evidence?.status} />
      </div>
      <p style={{ fontSize: '12.5px', color: 'var(--kc-text-muted)' }}>
        {evidence?.message}
      </p>
      {evidence?.transferId && (
        <div className="kc-kv-item">
          <span>Transfer ID</span>
          <strong className="kc-mono">{evidence.transferId}</strong>
        </div>
      )}
      {(evidence?.checks || []).map((check) => (
        <div className="kc-check-row" key={check.name}>
          <div className="kc-check-row__top">
            <strong>{check.name}</strong>
            <StatusChip status={check.status} />
          </div>
          <p>{check.message}</p>
        </div>
      ))}
    </article>
  )
}

export function ResultsPage({ activeRecord, onNavigate }) {
  if (!activeRecord?.result) {
    return (
      <section className="kc-panel">
        <div className="kc-empty">
          <div className="kc-empty__icon">
            <Icon name="fileCheck" size={22} />
          </div>
          <h3>No verification report loaded</h3>
          <p>
            Run a public-key comparison in Key Verification or select a previous
            record from Audit History to inspect its full breakdown.
          </p>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', justifyContent: 'center' }}>
            <button
              type="button"
              className="kc-btn kc-btn--primary"
              onClick={() => onNavigate('verify')}
            >
              Go to Key Verification
            </button>
            <button
              type="button"
              className="kc-btn kc-btn--secondary"
              onClick={() => onNavigate('history')}
            >
              Open Audit History
            </button>
          </div>
        </div>
      </section>
    )
  }

  const result = activeRecord.result
  const overall = result.overallAssessment
  const identity = result.identityVerification
  const security = result.securityAssessment
  const evidence = result.evidenceAssessment

  const handleDownload = () => {
    const payload = buildReportPayload(result, activeRecord)
    downloadJsonFile(payload, `${activeRecord.id}-Report.json`)
  }

  return (
    <>
      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <span className="kc-eyebrow">
              Record {activeRecord.id} · {formatTimestamp(activeRecord.createdAt)}
            </span>
            <h2>Overall Verification Assessment</h2>
            <p>
              Combines three independent pillars: Key Identity, Security Policy Compliance,
              and Evidence Consistency.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="kc-btn kc-btn--secondary kc-btn--sm"
              onClick={() => onNavigate('assistant')}
            >
              <Icon name="sparkles" size={14} />
              Explain in Assistant
            </button>
            <button
              type="button"
              className="kc-btn kc-btn--primary kc-btn--sm"
              onClick={handleDownload}
            >
              <Icon name="download" size={14} />
              Download JSON Report
            </button>
          </div>
        </div>

        <StatusBanner
          status={overall?.status}
          description={overall?.message}
        />

        <div className="kc-grid-3" style={{ marginTop: '16px' }}>
          {(overall?.checks || []).map((check) => (
            <div className="kc-subcard" key={check.name}>
              <div className="kc-check-row__top">
                <h4>{check.name}</h4>
                <StatusChip status={check.status} />
              </div>
              <p style={{ fontSize: '12.5px', color: 'var(--kc-text-muted)' }}>
                {check.message}
              </p>
            </div>
          ))}
        </div>

        {overall?.scopeNote && (
          <div className="kc-callout" style={{ marginTop: '16px' }}>
            <Icon name="info" size={17} />
            <span>{overall.scopeNote}</span>
          </div>
        )}
      </section>

      {/* Pillar 1: Key Identity */}
      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <span className="kc-eyebrow">Pillar 01</span>
            <h2>Key Identity Comparison</h2>
            <p>SHA-256 fingerprint match computed from normalized SPKI DER public keys</p>
          </div>
          <StatusChip status={identity?.result} />
        </div>

        <div className="kc-grid-2">
          <FingerprintRow label="Original Public Key (Source)" keyData={result.source} />
          <FingerprintRow label="Received Public Key (Destination)" keyData={result.destination} />
        </div>
      </section>

      {/* Pillar 2: Security Policy */}
      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <span className="kc-eyebrow">Pillar 02</span>
            <h2>Security Policy Compliance</h2>
            <p>Evaluated against: {security?.policyName || 'Configured Policy'}</p>
          </div>
          <StatusChip status={security?.overallStatus} />
        </div>

        <div className="kc-grid-2">
          {[security?.source, security?.destination].filter(Boolean).map((item) => (
            <article className="kc-subcard" key={item.label}>
              <div className="kc-check-row__top">
                <h4>{item.label}</h4>
                <StatusChip status={item.status} />
              </div>
              {(item.checks || []).map((check) => (
                <div className="kc-check-row" key={check.name}>
                  <div className="kc-check-row__top">
                    <strong>{check.name}</strong>
                    <StatusChip status={check.status} />
                  </div>
                  <p>{check.message}</p>
                </div>
              ))}
            </article>
          ))}
        </div>
      </section>

      {/* Pillar 3: Evidence Consistency */}
      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <span className="kc-eyebrow">Pillar 03</span>
            <h2>Evidence Consistency &amp; Transfer ID Linkage</h2>
            <p>Consistency checks on simulated source and destination transfer records</p>
          </div>
          <StatusChip status={evidence?.overallStatus} />
        </div>

        <div className="kc-grid-2">
          <EvidenceDetailCard title="Source Evidence" evidence={evidence?.source} />
          <EvidenceDetailCard title="Destination Evidence" evidence={evidence?.destination} />
        </div>

        <div className="kc-subcard" style={{ marginTop: '16px' }}>
          <div className="kc-check-row__top">
            <h4>Transfer ID Consistency</h4>
            <StatusChip status={evidence?.transferLinkage?.status} />
          </div>
          <p style={{ fontSize: '13px', color: 'var(--kc-text-secondary)' }}>
            {evidence?.transferLinkage?.message}
          </p>
        </div>
      </section>
    </>
  )
}
