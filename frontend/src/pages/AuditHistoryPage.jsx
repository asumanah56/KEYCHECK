import { useMemo, useState } from 'react'
import { Icon } from '../components/Icons.jsx'
import { StatusChip } from '../components/StatusBadge.jsx'
import {
  buildReportPayload,
  downloadJsonFile,
  formatTimestamp,
  truncateFingerprint
} from '../utils/status.js'

const FILTERS = [
  { id: 'ALL', label: 'All' },
  { id: 'CHECKS_PASSED', label: 'Checks Passed' },
  { id: 'INVESTIGATION_REQUIRED', label: 'Investigation Required' },
  { id: 'NOT_VERIFIED', label: 'Not Verified' }
]

export function AuditHistoryPage({
  history,
  onOpenRecord,
  onDeleteRecord,
  onClearHistory,
  onNavigate
}) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const filteredRecords = useMemo(() => {
    const q = query.trim().toLowerCase()
    return history.filter((record) => {
      if (statusFilter !== 'ALL' && record.overallStatus !== statusFilter) {
        return false
      }
      if (!q) {
        return true
      }
      return (
        record.id.toLowerCase().includes(q) ||
        record.files?.sourceKey?.toLowerCase().includes(q) ||
        record.files?.destinationKey?.toLowerCase().includes(q) ||
        record.result?.source?.fingerprint?.toLowerCase().includes(q) ||
        record.result?.destination?.fingerprint?.toLowerCase().includes(q)
      )
    })
  }, [history, query, statusFilter])

  const handleClear = () => {
    if (history.length === 0) {
      return
    }
    if (window.confirm('Clear all locally stored verification records from this browser?')) {
      onClearHistory()
    }
  }

  return (
    <>
      <div className="kc-callout">
        <Icon name="info" size={18} />
        <span>
          <strong>Browser-local audit trail.</strong> Records contain verification
          metadata, SHA-256 fingerprints, and assessment JSON — never raw uploaded
          key files. Persistent multi-user storage with Supabase, PostgreSQL, and
          Row Level Security is planned in an upcoming milestone.
        </span>
      </div>

      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <h2>Recorded Verification History</h2>
            <p>
              Showing {filteredRecords.length} of {history.length} stored{' '}
              {history.length === 1 ? 'record' : 'records'}
            </p>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              className="kc-btn kc-btn--danger kc-btn--sm"
              onClick={handleClear}
            >
              <Icon name="trash" size={14} />
              Clear Local History
            </button>
          )}
        </div>

        <div className="kc-toolbar" style={{ marginBottom: '18px' }}>
          <div className="kc-search">
            <Icon name="search" size={15} />
            <input
              type="search"
              className="kc-input"
              placeholder="Search ID, file name, or fingerprint…"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Search verification history"
            />
          </div>

          <div className="kc-filter-pills" role="group" aria-label="Filter by status">
            {FILTERS.map((filter) => (
              <button
                type="button"
                key={filter.id}
                className={`kc-pill ${statusFilter === filter.id ? 'kc-pill--active' : ''}`}
                onClick={() => setStatusFilter(filter.id)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {history.length === 0 ? (
          <div className="kc-empty">
            <div className="kc-empty__icon">
              <Icon name="clock" size={22} />
            </div>
            <h3>No audit records yet</h3>
            <p>
              Completed key verifications will automatically appear here so you
              can inspect, compare, or export reports.
            </p>
            <button
              type="button"
              className="kc-btn kc-btn--primary"
              onClick={() => onNavigate('verify')}
            >
              Run Key Verification
            </button>
          </div>
        ) : filteredRecords.length === 0 ? (
          <div className="kc-empty">
            <h3>No matching records</h3>
            <p>Try clearing your search term or switching the status filter.</p>
          </div>
        ) : (
          <div className="kc-table-wrap">
            <table className="kc-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Timestamp</th>
                  <th>Files Compared</th>
                  <th>Identity</th>
                  <th>Policy</th>
                  <th>Evidence</th>
                  <th>Overall</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => (
                  <tr key={record.id}>
                    <td>
                      <strong className="kc-mono">{record.id}</strong>
                    </td>
                    <td>{formatTimestamp(record.createdAt)}</td>
                    <td>
                      <div style={{ fontSize: '12px', color: 'var(--kc-ivory)' }}>
                        {record.files?.sourceKey} → {record.files?.destinationKey}
                      </div>
                      <div className="kc-mono" style={{ fontSize: '11px', color: 'var(--kc-text-muted)' }}>
                        {truncateFingerprint(record.result?.source?.fingerprint, 10, 6)}
                      </div>
                    </td>
                    <td><StatusChip status={record.identityResult} /></td>
                    <td><StatusChip status={record.securityStatus} /></td>
                    <td><StatusChip status={record.evidenceStatus} /></td>
                    <td><StatusChip status={record.overallStatus} /></td>
                    <td>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <button
                          type="button"
                          className="kc-btn kc-btn--ghost kc-btn--sm"
                          onClick={() => onOpenRecord(record)}
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          className="kc-icon-btn"
                          onClick={() =>
                            downloadJsonFile(
                              buildReportPayload(record.result, record),
                              `${record.id}-Report.json`
                            )
                          }
                          aria-label={`Download ${record.id} report`}
                        >
                          <Icon name="download" size={14} />
                        </button>
                        <button
                          type="button"
                          className="kc-icon-btn"
                          onClick={() => onDeleteRecord(record.id)}
                          aria-label={`Delete ${record.id}`}
                        >
                          <Icon name="trash" size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  )
}
