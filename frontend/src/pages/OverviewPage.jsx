import { Icon } from '../components/Icons.jsx'
import { StatusChip } from '../components/StatusBadge.jsx'
import { AssessmentBars, OutcomeDonutChart } from '../components/Charts.jsx'
import { ROADMAP_ITEMS } from '../constants/roadmap.js'
import { computeDashboardStats } from '../utils/history.js'
import { formatTimestamp, truncateFingerprint } from '../utils/status.js'

export function OverviewPage({
  history,
  policyState,
  onNavigate,
  onOpenRecord
}) {
  const stats = computeDashboardStats(history)
  const recent = history.slice(0, 5)

  return (
    <>
      <div className="kc-callout">
        <Icon name="info" size={18} />
        <span>
          Metrics on this overview are computed exclusively from real verification
          runs recorded in this browser ({stats.total} stored). Persistent database
          storage with Supabase &amp; PostgreSQL is planned — no synthetic or
          invented live statistics are displayed.
        </span>
      </div>

      {/* KPI Summary */}
      <section className="kc-kpi-grid" aria-label="Verification metrics">
        <article className="kc-kpi-card">
          <div className="kc-kpi-card__top">
            <span>Total Verifications</span>
            <div className="kc-kpi-card__icon">
              <Icon name="shieldCheck" size={17} />
            </div>
          </div>
          <div className="kc-kpi-card__value">{stats.total}</div>
          <p className="kc-kpi-card__hint">Recorded in local audit trail</p>
        </article>

        <article className="kc-kpi-card">
          <div className="kc-kpi-card__top">
            <span>Checks Passed</span>
            <div className="kc-kpi-card__icon">
              <Icon name="check" size={17} />
            </div>
          </div>
          <div className="kc-kpi-card__value">{stats.checksPassed}</div>
          <p className="kc-kpi-card__hint">All 3 pillars satisfied</p>
        </article>

        <article className="kc-kpi-card">
          <div className="kc-kpi-card__top">
            <span>Investigation Required</span>
            <div className="kc-kpi-card__icon kc-kpi-card__icon--danger">
              <Icon name="alert" size={17} />
            </div>
          </div>
          <div className="kc-kpi-card__value">{stats.investigationRequired}</div>
          <p className="kc-kpi-card__hint">Identity, policy, or ID failure</p>
        </article>

        <article className="kc-kpi-card">
          <div className="kc-kpi-card__top">
            <span>Not Verified</span>
            <div className="kc-kpi-card__icon kc-kpi-card__icon--warning">
              <Icon name="clock" size={17} />
            </div>
          </div>
          <div className="kc-kpi-card__value">{stats.notVerified}</div>
          <p className="kc-kpi-card__hint">Missing evidence or metadata</p>
        </article>
      </section>

      {/* Charts */}
      <section className="kc-grid-2">
        <article className="kc-panel">
          <div className="kc-panel__header">
            <div>
              <h2>Verification Outcome Breakdown</h2>
              <p>Distribution across completed local runs</p>
            </div>
            <StatusChip
              status={policyState.source}
              label={policyState.source === 'LIVE' ? 'Live Policy' : 'Policy Snapshot'}
            />
          </div>
          <OutcomeDonutChart stats={stats} />
        </article>

        <article className="kc-panel">
          <div className="kc-panel__header">
            <div>
              <h2>Security Pillar Pass Rates</h2>
              <p>Identity, policy compliance, and evidence checks</p>
            </div>
            <button
              type="button"
              className="kc-btn kc-btn--ghost kc-btn--sm"
              onClick={() => onNavigate('policy')}
            >
              View Policy
            </button>
          </div>
          <AssessmentBars stats={stats} />
        </article>
      </section>

      {/* Recent Activity */}
      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <h2>Recent Verification Activity</h2>
            <p>Latest public-key transfer reviews stored in this browser</p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              className="kc-btn kc-btn--ghost kc-btn--sm"
              onClick={() => onNavigate('history')}
            >
              Full Audit History
              <Icon name="arrowRight" size={14} />
            </button>
          )}
        </div>

        {recent.length === 0 ? (
          <div className="kc-empty">
            <div className="kc-empty__icon">
              <Icon name="key" size={22} />
            </div>
            <h3>No verification runs recorded yet</h3>
            <p>
              Upload a source and destination public key in Key Verification to
              generate real SHA-256 fingerprint comparisons, policy evaluations,
              and audit entries.
            </p>
            <button
              type="button"
              className="kc-btn kc-btn--primary"
              onClick={() => onNavigate('verify')}
            >
              <Icon name="shieldCheck" size={16} />
              Start Key Verification
            </button>
          </div>
        ) : (
          <div className="kc-table-wrap">
            <table className="kc-table">
              <thead>
                <tr>
                  <th>Verification ID</th>
                  <th>Timestamp</th>
                  <th>Source Fingerprint</th>
                  <th>Identity</th>
                  <th>Overall Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((record) => (
                  <tr key={record.id}>
                    <td className="kc-mono">{record.id}</td>
                    <td>{formatTimestamp(record.createdAt)}</td>
                    <td className="kc-mono">
                      {truncateFingerprint(record.result?.source?.fingerprint)}
                    </td>
                    <td>
                      <StatusChip status={record.identityResult} />
                    </td>
                    <td>
                      <StatusChip status={record.overallStatus} />
                    </td>
                    <td>
                      <button
                        type="button"
                        className="kc-btn kc-btn--ghost kc-btn--sm"
                        onClick={() => onOpenRecord(record)}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Honest Platform Roadmap */}
      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <h2>Architecture &amp; Master Roadmap Status</h2>
            <p>
              Transparent breakdown of what is implemented today versus planned
              future milestones
            </p>
          </div>
        </div>
        <div className="kc-roadmap-list">
          {ROADMAP_ITEMS.map((item) => (
            <article className="kc-roadmap-item" key={item.title}>
              <div className="kc-roadmap-item__top">
                <span className="kc-area">{item.area}</span>
                <StatusChip status={item.status} />
              </div>
              <strong>{item.title}</strong>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
