import { Icon } from '../components/Icons.jsx'
import { StatusChip } from '../components/StatusBadge.jsx'
import { CURVE_LABELS } from '../constants/roadmap.js'

export function SecurityPolicyPage({
  policyState,
  activeRecord,
  onRefreshPolicy
}) {
  const { policy, source, note } = policyState
  const latestSecurity = activeRecord?.result?.securityAssessment

  return (
    <>
      <div className={`kc-callout ${source === 'LIVE' ? '' : 'kc-callout--warning'}`}>
        <Icon name="info" size={18} />
        <span>{note}</span>
      </div>

      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <span className="kc-eyebrow">Active Policy · Read-Only</span>
            <h2>{policy.name}</h2>
            <p>Server-enforced demonstration policy rules (not a formal security certification)</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <StatusChip
              status={source}
              label={source === 'LIVE' ? 'Live /api/policy' : 'Local Snapshot'}
            />
            <button
              type="button"
              className="kc-btn kc-btn--ghost kc-btn--sm"
              onClick={onRefreshPolicy}
            >
              Refresh Policy
            </button>
          </div>
        </div>

        <div className="kc-grid-3">
          <article className="kc-subcard">
            <span className="kc-eyebrow">Allowed Algorithms</span>
            <h4>Permitted Key Families</h4>
            <p style={{ fontSize: '12.5px', color: 'var(--kc-text-muted)' }}>
              Public keys outside this allow-list automatically fail policy compliance.
            </p>
            <div className="kc-policy-tags">
              {(policy.allowedAlgorithms || []).map((alg) => (
                <span className="kc-policy-tag" key={alg}>
                  {alg.toUpperCase()}
                </span>
              ))}
            </div>
          </article>

          <article className="kc-subcard">
            <span className="kc-eyebrow">Minimum Strength</span>
            <h4>RSA Modulus Length</h4>
            <p style={{ fontSize: '12.5px', color: 'var(--kc-text-muted)' }}>
              RSA keys shorter than this threshold (such as 1024-bit legacy keys) are rejected.
            </p>
            <div className="kc-policy-tags">
              <span className="kc-policy-tag">&ge; {policy.minimumRsaBits} bits</span>
            </div>
          </article>

          <article className="kc-subcard">
            <span className="kc-eyebrow">Approved Curves</span>
            <h4>Elliptic Curve Allow-List</h4>
            <p style={{ fontSize: '12.5px', color: 'var(--kc-text-muted)' }}>
              EC public keys must declare one of the approved NIST named curves.
            </p>
            <div className="kc-policy-tags">
              {(policy.approvedEcCurves || []).map((curve) => (
                <span className="kc-policy-tag" key={curve}>
                  {CURVE_LABELS[curve] || curve}
                </span>
              ))}
            </div>
          </article>
        </div>
      </section>

      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <h2>Latest Policy Evaluation Snapshot</h2>
            <p>
              {activeRecord
                ? `Showing compliance checks from record ${activeRecord.id}`
                : 'Run a verification to see live key evaluation results against this policy'}
            </p>
          </div>
          {latestSecurity && <StatusChip status={latestSecurity.overallStatus} />}
        </div>

        {latestSecurity ? (
          <div className="kc-grid-2">
            {[latestSecurity.source, latestSecurity.destination].filter(Boolean).map((item) => (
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
        ) : (
          <p style={{ fontSize: '13px', color: 'var(--kc-text-muted)' }}>
            No verification record is currently selected. Policy editing is intentionally disabled
            until authentication, authorization, and audit logging are implemented.
          </p>
        )}
      </section>

      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <h2>Planned Governance &amp; Cryptographic Inventory</h2>
            <p>Upcoming capabilities aligned with the KEYCHECK master roadmap (not yet implemented)</p>
          </div>
        </div>
        <div className="kc-grid-3">
          <article className="kc-roadmap-item">
            <div className="kc-roadmap-item__top">
              <span className="kc-area">Policy Engine</span>
              <StatusChip status="PLANNED" />
            </div>
            <strong>OPA / Rego Integration</strong>
            <p>Move hardcoded demonstration rules into version-controlled Rego policies with decision logs.</p>
          </article>
          <article className="kc-roadmap-item">
            <div className="kc-roadmap-item__top">
              <span className="kc-area">Visibility</span>
              <StatusChip status="PLANNED" />
            </div>
            <strong>CycloneDX CBOM Export</strong>
            <p>Generate structured Cryptography Bill of Materials inventories from verified public keys.</p>
          </article>
          <article className="kc-roadmap-item">
            <div className="kc-roadmap-item__top">
              <span className="kc-area">Future Security</span>
              <StatusChip status="PLANNED" />
            </div>
            <strong>Post-Quantum Readiness</strong>
            <p>Flag quantum-vulnerable algorithms (RSA / EC) and prepare migration visibility for PQC standards.</p>
          </article>
        </div>
      </section>
    </>
  )
}
