export function OutcomeDonutChart({ stats }) {
  const total = stats.total
  const radius = 56
  const strokeWidth = 14
  const circumference = 2 * Math.PI * radius

  const segments = [
    {
      label: 'Checks Passed',
      value: stats.checksPassed,
      color: 'var(--kc-emerald)'
    },
    {
      label: 'Investigation Required',
      value: stats.investigationRequired,
      color: '#DC6B6B'
    },
    {
      label: 'Not Verified',
      value: stats.notVerified,
      color: '#DFB65B'
    }
  ]

  let accumulatedOffset = 0
  const renderedSegments =
    total === 0
      ? []
      : segments
          .filter((segment) => segment.value > 0)
          .map((segment) => {
            const length = (segment.value / total) * circumference
            const dashOffset = -accumulatedOffset
            accumulatedOffset += length
            return {
              ...segment,
              dashArray: `${length} ${circumference - length}`,
              dashOffset
            }
          })

  return (
    <div className="kc-donut-wrap">
      <svg
        width="148"
        height="148"
        viewBox="0 0 148 148"
        role="img"
        aria-label="Verification outcome distribution"
        className="kc-donut-svg"
      >
        <circle
          cx="74"
          cy="74"
          r={radius}
          fill="none"
          stroke="rgba(231, 240, 235, 0.08)"
          strokeWidth={strokeWidth}
        />
        {renderedSegments.map((segment) => (
          <circle
            key={segment.label}
            cx="74"
            cy="74"
            r={radius}
            fill="none"
            stroke={segment.color}
            strokeWidth={strokeWidth}
            strokeDasharray={segment.dashArray}
            strokeDashoffset={segment.dashOffset}
            strokeLinecap="butt"
            transform="rotate(-90 74 74)"
          />
        ))}
        <text
          x="74"
          y="70"
          textAnchor="middle"
          className="kc-donut-count"
        >
          {total}
        </text>
        <text
          x="74"
          y="90"
          textAnchor="middle"
          className="kc-donut-sublabel"
        >
          {total === 1 ? 'record' : 'records'}
        </text>
      </svg>

      <div className="kc-donut-legend">
        {segments.map((segment) => {
          const pct = total > 0 ? Math.round((segment.value / total) * 100) : 0
          return (
            <div className="kc-legend-row" key={segment.label}>
              <span
                className="kc-legend-swatch"
                style={{ background: segment.color }}
                aria-hidden="true"
              />
              <span className="kc-legend-label">{segment.label}</span>
              <span className="kc-legend-value">
                {segment.value}
                <span className="kc-legend-pct"> ({pct}%)</span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function AssessmentBars({ stats }) {
  const total = stats.total
  const rows = [
    { label: 'Key Identity Matched', value: stats.identityPassed },
    { label: 'Security Policy Passed', value: stats.securityPassed },
    { label: 'Evidence Consistency Passed', value: stats.evidencePassed }
  ]

  return (
    <div className="kc-bar-list">
      {rows.map((row) => {
        const pct = total > 0 ? Math.round((row.value / total) * 100) : 0
        return (
          <div className="kc-bar-item" key={row.label}>
            <div className="kc-bar-meta">
              <span>{row.label}</span>
              <strong>
                {row.value}/{total} ({pct}%)
              </strong>
            </div>
            <div className="kc-bar-track" aria-hidden="true">
              <div
                className="kc-bar-fill"
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        )
      })}
    </div>
  )
}
