import { formatStatus, getStatusTone } from '../utils/status.js'

export function StatusChip({ status, label }) {
  const tone = getStatusTone(status)
  return (
    <span className={`kc-chip kc-chip--${tone}`}>
      <span className="kc-chip__dot" aria-hidden="true" />
      {label || formatStatus(status)}
    </span>
  )
}

export function StatusBanner({ status, title, description }) {
  const tone = getStatusTone(status)
  return (
    <div className={`kc-banner kc-banner--${tone}`}>
      <div className="kc-banner__heading">
        <span className="kc-banner__status">{formatStatus(status)}</span>
        {title && <strong>{title}</strong>}
      </div>
      {description && <p>{description}</p>}
    </div>
  )
}
