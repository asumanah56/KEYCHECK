
import { useState, useEffect } from 'react'
import './App.css'

function App() {

  // 1. Store the four uploaded files
  const [sourceFile, setSourceFile] = useState(null)
  const [destinationFile, setDestinationFile] = useState(null)
  const [sourceEvidence, setSourceEvidence] = useState(null)
  const [destinationEvidence, setDestinationEvidence] = useState(null)

  // 2. Store backend connection status
  const [backendStatus, setBackendStatus] = useState(
    'Checking backend connection...'
  )

  // 3. Store application messages and verification results
  const [statusMessage, setStatusMessage] = useState(
    'Select both public-key files to continue.'
  )

  const [verificationResult, setVerificationResult] = useState(null)
  const [isVerifying, setIsVerifying] = useState(false)

  // 4. Check backend connection when the page loads
  useEffect(() => {

    async function checkBackend() {
      try {
        const response = await fetch(
          'http://127.0.0.1:5000/api/health'
        )

        if (!response.ok) {
          throw new Error('Backend request failed')
        }

        const data = await response.json()

        setBackendStatus(data.message)

      } catch (error) {
        setBackendStatus(
          'Backend connection failed. Check whether the server is running.'
        )
      }
    }

    checkBackend()

  }, [])

  // 5. Upload files and request verification
  const handleContinue = async () => {

    if (!sourceFile || !destinationFile) {
      setStatusMessage('Please select both public-key files.')
      return
    }

    setIsVerifying(true)
    setVerificationResult(null)

    setStatusMessage(
      'Processing files and checking verification requirements...'
    )

    try {

      // Prepare the uploaded files
      const formData = new FormData()

      formData.append('sourceFile', sourceFile)
      formData.append('destinationFile', destinationFile)

      if (sourceEvidence) {
        formData.append('sourceEvidence', sourceEvidence)
      }

      if (destinationEvidence) {
        formData.append('destinationEvidence', destinationEvidence)
      }

      // Send files to the Express backend
      const response = await fetch(
        'http://127.0.0.1:5000/api/verify',
        {
          method: 'POST',
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Verification failed.')
      }

      setVerificationResult(data)
      setStatusMessage(data.message)

    } catch (error) {

      setStatusMessage(error.message)

    } finally {

      setIsVerifying(false)

    }
  }

  // 6. Download the verification report
  const handleDownloadReport = () => {

    if (!verificationResult) {
      return
    }

    // Prepare report information
    const reportData = {
      project: 'KEYCHECK',

      reportTitle: 'Public-Key Transfer Verification Report',

      generatedAt: new Date().toISOString(),

      overallAssessment:
        verificationResult.overallAssessment,

      identityVerification:
        verificationResult.identityVerification,

      securityAssessment:
        verificationResult.securityAssessment,

      evidenceAssessment:
        verificationResult.evidenceAssessment,

      publicKeyFingerprints: {
        original: verificationResult.source.fingerprint,
        received: verificationResult.destination.fingerprint
      },

      disclaimer:
        'This is a demonstration report using simulated evidence and a configurable security policy. It does not authenticate real vendor attestations or prove actual HSM operations.'
    }

    // Convert report information into JSON text
    const reportText = JSON.stringify(
      reportData,
      null,
      2
    )

    // Create a downloadable file
    const reportBlob = new Blob(
      [reportText],
      { type: 'application/json' }
    )

    // Create a temporary download URL
    const downloadUrl = URL.createObjectURL(reportBlob)

    // Create a temporary download link
    const downloadLink = document.createElement('a')

    downloadLink.href = downloadUrl

    downloadLink.download =
      'KEYCHECK-Verification-Report.json'

    // Trigger the download
    document.body.appendChild(downloadLink)

    downloadLink.click()

    document.body.removeChild(downloadLink)

    // Release the temporary download URL
    setTimeout(() => {
      URL.revokeObjectURL(downloadUrl)
    }, 1000)

  }

  // 7. Convert status names into CSS class names
  const getStatusClass = (status) => {
    return status.toLowerCase().replaceAll('_', '-')
  }

  // 8. Format status names for display
  const formatStatus = (status) => {
    return status.replaceAll('_', ' ')
  }

  // 9. Display individual evidence checks
  const renderEvidence = (title, evidence) => (

    <article className="evidence-card">

      <h4>{title}</h4>

      <div className={`result-banner ${getStatusClass(evidence.status)}`}>
        {formatStatus(evidence.status)}
      </div>

      <p>{evidence.message}</p>

      {evidence.checks.map((check) => (

        <div className="evidence-check" key={check.name}>

          <div className="security-check-heading">

            <strong>{check.name}</strong>

            <span className={`status-chip ${getStatusClass(check.status)}`}>
              {formatStatus(check.status)}
            </span>

          </div>

          <p>{check.message}</p>

        </div>

      ))}

    </article>

  )

  return (
    <div className="app-shell">

      {/* Application header */}
      <header className="topbar">

        <div className="brand">

          <div className="brand-icon">K</div>

          <div>
            <span className="eyebrow">
              CROSS-VENDOR VERIFICATION
            </span>

            <h1>KEYCHECK</h1>
          </div>

        </div>

        <span className="development-tag">
          Development Build
        </span>

      </header>

      <main className="main-content">

        {/* Main introduction */}
        <section className="hero">

          <p className="eyebrow">
            VERIFICATION WORKSPACE
          </p>

          <h2>Verify key transfers with clarity.</h2>

          <p>
            Compare public keys, review transfer evidence
            and evaluate configured security requirements.
          </p>

        </section>

        {/* Backend connection */}
        <section className="connection-panel">

          <span className="step-label">
            BACKEND CONNECTION
          </span>

          <h3>Server Status</h3>

          <p role="status">
            {backendStatus}
          </p>

        </section>

        {/* Public-key uploads */}
        <section className="upload-grid">

          {/* Original public key */}
          <article className="upload-card">

            <span className="step-label">
              01 / SOURCE SYSTEM
            </span>

            <h3>Original Public Key</h3>

            <p>Select the original public-key file.</p>

            <label className="file-picker">

              <span className="file-button">
                Choose File
              </span>

              <span className="file-name">
                {sourceFile
                  ? sourceFile.name
                  : 'No file selected'}
              </span>

              <input
                type="file"
                accept=".pem,.pub,.txt"
                onChange={(event) => {
                  setSourceFile(event.target.files[0] || null)
                  setVerificationResult(null)
                  setStatusMessage('')
                }}
              />

            </label>

          </article>

          {/* Received public key */}
          <article className="upload-card">

            <span className="step-label">
              02 / DESTINATION SYSTEM
            </span>

            <h3>Received Public Key</h3>

            <p>Select the received public-key file.</p>

            <label className="file-picker">

              <span className="file-button">
                Choose File
              </span>

              <span className="file-name">
                {destinationFile
                  ? destinationFile.name
                  : 'No file selected'}
              </span>

              <input
                type="file"
                accept=".pem,.pub,.txt"
                onChange={(event) => {
                  setDestinationFile(event.target.files[0] || null)
                  setVerificationResult(null)
                  setStatusMessage('')
                }}
              />

            </label>

          </article>

        </section>

        {/* Evidence uploads */}
        <section className="evidence-upload-section">

          <h3>Transfer Evidence</h3>

          <p>
            Upload simulated source and destination evidence records.
            Evidence files are optional for testing.
          </p>

          <div className="upload-grid">

            {/* Source evidence */}
            <article className="upload-card">

              <span className="step-label">
                03 / SOURCE EVIDENCE
              </span>

              <h3>Key Generation Evidence</h3>

              <p>Select the source-generation JSON record.</p>

              <label className="file-picker">

                <span className="file-button">
                  Choose File
                </span>

                <span className="file-name">
                  {sourceEvidence
                    ? sourceEvidence.name
                    : 'No evidence selected'}
                </span>

                <input
                  type="file"
                  accept=".json"
                  onChange={(event) => {
                    setSourceEvidence(event.target.files[0] || null)
                    setVerificationResult(null)
                    setStatusMessage('')
                  }}
                />

              </label>

            </article>

            {/* Destination evidence */}
            <article className="upload-card">

              <span className="step-label">
                04 / DESTINATION EVIDENCE
              </span>

              <h3>Key Import Evidence</h3>

              <p>Select the destination-import JSON record.</p>

              <label className="file-picker">

                <span className="file-button">
                  Choose File
                </span>

                <span className="file-name">
                  {destinationEvidence
                    ? destinationEvidence.name
                    : 'No evidence selected'}
                </span>

                <input
                  type="file"
                  accept=".json"
                  onChange={(event) => {
                    setDestinationEvidence(event.target.files[0] || null)
                    setVerificationResult(null)
                    setStatusMessage('')
                  }}
                />

              </label>

            </article>

          </div>

        </section>

        {/* Verification features */}
        <section className="checks-panel">

          <h3>What KeyCheck verifies</h3>

          <div className="check-list">
            <span>Key identity comparison</span>
            <span>Security requirement checks</span>
            <span>Evidence consistency</span>
          </div>

        </section>

        {/* Verification button */}
        <section className="action-area">

          <button
            type="button"
            onClick={handleContinue}
            disabled={isVerifying}
          >
            {isVerifying
              ? 'Verifying...'
              : 'Verify Key Transfer'}
          </button>

          <p className="status-message" role="status">
            {statusMessage}
          </p>

        </section>

        {/* Complete verification report */}
        {verificationResult && (

          <section className="verification-report">

            <h3>KEYCHECK Verification Report</h3>

            {/* Download report button */}
            <div className="report-actions">

              <button
                type="button"
                className="download-report-button"
                onClick={handleDownloadReport}
              >
                <span aria-hidden="true">↓</span>
                Download Verification Report
              </button>

            </div>

            {/* Overall verification summary */}
            {verificationResult.overallAssessment && (

              <section className="overall-summary">

                <span className="step-label">
                  FINAL VERIFICATION RESULT
                </span>

                <h3>Overall Assessment</h3>

                <div className={`result-banner ${
                  getStatusClass(
                    verificationResult.overallAssessment.status
                  )
                }`}>

                  {formatStatus(
                    verificationResult.overallAssessment.status
                  )}

                </div>

                <p className="overall-message">
                  {verificationResult.overallAssessment.message}
                </p>

                <div className="overall-check-list">

                  {verificationResult.overallAssessment.checks.map(
                    (check) => (

                      <div
                        className="overall-check-row"
                        key={check.name}
                      >

                        <div>
                          <strong>{check.name}</strong>

                          <p>{check.message}</p>
                        </div>

                        <span className={`status-chip ${
                          getStatusClass(check.status)
                        }`}>

                          {formatStatus(check.status)}

                        </span>

                      </div>

                    )
                  )}

                </div>

                <p className="report-note">
                  {verificationResult.overallAssessment.scopeNote}
                </p>

              </section>

            )}

            {!verificationResult.overallAssessment && (

              <p className="report-note">
                Overall assessment was not returned by the backend.
                Check that the latest backend code is running.
              </p>

            )}

            {/* Identity verification */}
            <h4>1. Identity Verification</h4>

            <div className={`result-banner ${
              verificationResult.identityVerification.keysMatch
                ? 'match'
                : 'mismatch'
            }`}>

              {verificationResult.identityVerification.keysMatch
                ? 'PUBLIC KEYS MATCH'
                : 'PUBLIC KEYS DO NOT MATCH'}

            </div>

            <p>
              <strong>Comparison:</strong>{' '}
              {verificationResult.identityVerification.result}
            </p>

            {/* Security assessment */}
            <h4>2. Security Assessment</h4>

            <div className={`result-banner ${
              getStatusClass(
                verificationResult.securityAssessment.overallStatus
              )
            }`}>

              {formatStatus(
                verificationResult.securityAssessment.overallStatus
              )}

            </div>

            <p>
              <strong>Policy:</strong>{' '}
              {verificationResult.securityAssessment.policyName}
            </p>

            <div className="security-grid">

              {[
                verificationResult.securityAssessment.source,
                verificationResult.securityAssessment.destination
              ].map((item) => (

                <article
                  className="security-key-card"
                  key={item.label}
                >

                  <h4>{item.label}</h4>

                  <p>
                    Algorithm: {item.algorithm.toUpperCase()}
                  </p>

                  {item.checks.map((check) => (

                    <div
                      className="security-check"
                      key={check.name}
                    >

                      <div className="security-check-heading">

                        <strong>{check.name}</strong>

                        <span className={`status-chip ${
                          getStatusClass(check.status)
                        }`}>

                          {formatStatus(check.status)}

                        </span>

                      </div>

                      <p>{check.message}</p>

                    </div>

                  ))}

                </article>

              ))}

            </div>

            {/* Evidence assessment */}
            <h4>3. Evidence Assessment</h4>

            <div className={`result-banner ${
              getStatusClass(
                verificationResult.evidenceAssessment.overallStatus
              )
            }`}>

              {formatStatus(
                verificationResult.evidenceAssessment.overallStatus
              )}

            </div>

            <div className="evidence-grid">

              {renderEvidence(
                'Source Evidence',
                verificationResult.evidenceAssessment.source
              )}

              {renderEvidence(
                'Destination Evidence',
                verificationResult.evidenceAssessment.destination
              )}

            </div>

            {/* Transfer ID consistency */}
            <div className="evidence-linkage">

              <strong>Transfer ID Consistency</strong>

              <span className={`status-chip ${
                getStatusClass(
                  verificationResult.evidenceAssessment.transferLinkage.status
                )
              }`}>

                {formatStatus(
                  verificationResult.evidenceAssessment.transferLinkage.status
                )}

              </span>

              <p>
                {verificationResult.evidenceAssessment.transferLinkage.message}
              </p>

            </div>

            {/* Public-key fingerprints */}
            <h4>Public-Key Fingerprints</h4>

            <p>
              Original Key: {verificationResult.source.algorithm}
            </p>

            <code className="fingerprint">
              {verificationResult.source.fingerprint}
            </code>

            <p>
              Received Key: {verificationResult.destination.algorithm}
            </p>

            <code className="fingerprint">
              {verificationResult.destination.fingerprint}
            </code>

            {/* Scope disclaimer */}
            <p className="report-note">
              Results are based on the configured demonstration security
              policy and simulated evidence records. They do not authenticate
              real vendor attestations or prove actual HSM operations.
            </p>

          </section>

        )}

      </main>

      {/* Footer */}
      <footer className="footer">
        KEYCHECK · Development version · Simulated evidence workflow
      </footer>

    </div>
  )
}

export default App
