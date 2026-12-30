import { useState } from 'react'
import { Icon } from '../components/Icons.jsx'
import { StatusChip } from '../components/StatusBadge.jsx'
import { formatBytes } from '../utils/status.js'

const MAX_FILE_BYTES = 64 * 1024

function UploadSlot({
  id,
  stepLabel,
  title,
  description,
  accept,
  extensionsLabel,
  required,
  iconName,
  file,
  onSelectFile,
  onClearFile
}) {
  const [isDragging, setIsDragging] = useState(false)
  const isOversized = file && file.size > MAX_FILE_BYTES

  const handleDrop = (event) => {
    event.preventDefault()
    setIsDragging(false)
    const dropped = event.dataTransfer.files?.[0]
    if (dropped) {
      onSelectFile(dropped)
    }
  }

  return (
    <article
      className={`kc-upload-card ${isDragging ? 'kc-upload-card--drag' : ''} ${file ? 'kc-upload-card--filled' : ''}`}
      onDragOver={(event) => {
        event.preventDefault()
        setIsDragging(true)
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <div className="kc-upload-card__head">
        <div>
          <span className="kc-eyebrow">{stepLabel}</span>
          <h3>{title}</h3>
        </div>
        <div className="kc-upload-card__icon">
          <Icon name={iconName} size={18} />
        </div>
      </div>

      <p>{description}</p>

      <div className="kc-upload-drop">
        <div className="kc-upload-file-meta">
          <strong>{file ? file.name : 'Drag & drop or browse a file'}</strong>
          <span>
            {file
              ? `${formatBytes(file.size)}${isOversized ? ' — exceeds 64 KB limit' : ' — ready'}`
              : `${extensionsLabel} · Max 64 KB · ${required ? 'Required' : 'Optional'}`}
          </span>
        </div>

        <div className="kc-upload-actions">
          <label htmlFor={id} className="kc-btn kc-btn--secondary kc-btn--sm">
            <Icon name="upload" size={14} />
            {file ? 'Replace' : 'Choose'}
          </label>
          <input
            id={id}
            type="file"
            accept={accept}
            className="kc-hidden-input"
            onChange={(event) => {
              const selected = event.target.files?.[0] || null
              onSelectFile(selected)
              event.target.value = ''
            }}
          />
          {file && (
            <button
              type="button"
              className="kc-icon-btn"
              onClick={onClearFile}
              aria-label={`Remove ${title}`}
            >
              <Icon name="x" size={15} />
            </button>
          )}
        </div>
      </div>

      {isOversized && (
        <StatusChip status="FAILED" label="Exceeds 64 KB Backend Limit" />
      )}
    </article>
  )
}

export function KeyVerificationPage({
  files,
  onSetFile,
  onClearAll,
  onVerify,
  isVerifying,
  statusMessage,
  errorMessage,
  backendState
}) {
  const readyForSubmit = Boolean(files.sourceFile && files.destinationFile)

  return (
    <>
      <div className="kc-callout kc-callout--warning">
        <Icon name="alert" size={18} />
        <span>
          <strong>Public keys only.</strong> Never upload private keys, keystores,
          or credentials. The backend enforces a 64 KB limit per file, up to 4 files
          per request, and accepts <code className="kc-mono">.pem</code> /{' '}
          <code className="kc-mono">.pub</code> keys and{' '}
          <code className="kc-mono">.json</code> evidence records.
        </span>
      </div>

      {backendState.status === 'OFFLINE' && (
        <div className="kc-callout kc-callout--danger">
          <Icon name="alert" size={18} />
          <span>
            Backend connection failed ({backendState.message}). Start the Express
            server at <code className="kc-mono">http://127.0.0.1:5000</code> before
            submitting verification requests.
          </span>
        </div>
      )}

      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <h2>1. Public-Key Files</h2>
            <p>Upload the original source key and the destination received key for SHA-256 comparison</p>
          </div>
          <StatusChip
            status={readyForSubmit ? 'PASSED' : 'NOT_VERIFIED'}
            label={readyForSubmit ? 'Keys Ready' : '2 Keys Required'}
          />
        </div>

        <div className="kc-upload-grid">
          <UploadSlot
            id="source-key-input"
            stepLabel="01 / Source System"
            title="Original Public Key"
            description="PEM-encoded public key generated or exported from the source environment."
            accept=".pem,.pub"
            extensionsLabel=".pem, .pub"
            required
            iconName="key"
            file={files.sourceFile}
            onSelectFile={(file) => onSetFile('sourceFile', file)}
            onClearFile={() => onSetFile('sourceFile', null)}
          />
          <UploadSlot
            id="destination-key-input"
            stepLabel="02 / Destination System"
            title="Received Public Key"
            description="PEM-encoded public key imported or received at the destination environment."
            accept=".pem,.pub"
            extensionsLabel=".pem, .pub"
            required
            iconName="key"
            file={files.destinationFile}
            onSelectFile={(file) => onSetFile('destinationFile', file)}
            onClearFile={() => onSetFile('destinationFile', null)}
          />
        </div>
      </section>

      <section className="kc-panel">
        <div className="kc-panel__header">
          <div>
            <h2>2. Transfer Evidence Records</h2>
            <p>
              Optional simulated JSON records for consistency and transfer-ID linkage checks.
              Leaving these empty marks Evidence Consistency as NOT VERIFIED.
            </p>
          </div>
          <StatusChip status="LOCAL_ONLY" label="Simulated Evidence Mode" />
        </div>

        <div className="kc-upload-grid">
          <UploadSlot
            id="source-evidence-input"
            stepLabel="03 / Source Evidence"
            title="Key Generation Evidence"
            description="Expected event: KEY_GENERATED · Category: SOURCE_KEY_GENERATION."
            accept=".json"
            extensionsLabel=".json"
            required={false}
            iconName="fileJson"
            file={files.sourceEvidence}
            onSelectFile={(file) => onSetFile('sourceEvidence', file)}
            onClearFile={() => onSetFile('sourceEvidence', null)}
          />
          <UploadSlot
            id="destination-evidence-input"
            stepLabel="04 / Destination Evidence"
            title="Key Import Evidence"
            description="Expected event: KEY_IMPORTED · Category: DESTINATION_KEY_IMPORT."
            accept=".json"
            extensionsLabel=".json"
            required={false}
            iconName="fileJson"
            file={files.destinationEvidence}
            onSelectFile={(file) => onSetFile('destinationEvidence', file)}
            onClearFile={() => onSetFile('destinationEvidence', null)}
          />
        </div>
      </section>

      <section className="kc-panel kc-panel--forest">
        <div className="kc-action-bar">
          <div>
            <strong style={{ fontSize: '14px', color: 'var(--kc-ivory)' }}>
              {isVerifying
                ? 'Running cryptographic & policy checks…'
                : statusMessage || 'Select both public-key files to run verification.'}
            </strong>
            <p style={{ fontSize: '12.5px', color: 'var(--kc-text-muted)', marginTop: '4px' }}>
              Files are processed in memory by the Express backend (<code className="kc-mono">POST /api/verify</code>) and not written to disk.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="kc-btn kc-btn--ghost"
              onClick={onClearAll}
              disabled={isVerifying}
            >
              Clear Files
            </button>
            <button
              type="button"
              className="kc-btn kc-btn--primary"
              onClick={onVerify}
              disabled={isVerifying || !readyForSubmit}
            >
              <Icon name="shieldCheck" size={16} />
              {isVerifying ? 'Verifying…' : 'Verify Key Transfer'}
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="kc-callout kc-callout--danger" style={{ marginTop: '14px' }}>
            <Icon name="alert" size={17} />
            <span>{errorMessage}</span>
          </div>
        )}
      </section>
    </>
  )
}
