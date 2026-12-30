import { useCallback, useEffect, useState } from 'react'
import './styles/dashboard.css'

import {
  checkBackendHealth,
  fetchSecurityPolicy,
  verifyKeyTransfer
} from './api/keycheckApi.js'
import {
  NAV_ITEMS,
  VALID_PAGE_IDS,
  getInitialPageId
} from './constants/navigation.js'
import { FALLBACK_POLICY_SNAPSHOT } from './constants/roadmap.js'
import {
  createAuditRecord,
  loadAuditHistory,
  saveAuditHistory
} from './utils/history.js'

import { Sidebar } from './components/Sidebar.jsx'
import { Topbar } from './components/Topbar.jsx'

import { OverviewPage } from './pages/OverviewPage.jsx'
import { KeyVerificationPage } from './pages/KeyVerificationPage.jsx'
import { ResultsPage } from './pages/ResultsPage.jsx'
import { SecurityPolicyPage } from './pages/SecurityPolicyPage.jsx'
import { AuditHistoryPage } from './pages/AuditHistoryPage.jsx'
import { AssistantPage } from './pages/AssistantPage.jsx'

const EMPTY_FILES = {
  sourceFile: null,
  destinationFile: null,
  sourceEvidence: null,
  destinationEvidence: null
}

function App() {
  const [activePage, setActivePage] = useState(getInitialPageId)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [backendState, setBackendState] = useState({
    status: 'CHECKING',
    message: 'Checking backend connection…'
  })

  const [policyState, setPolicyState] = useState({
    source: 'SNAPSHOT',
    policy: FALLBACK_POLICY_SNAPSHOT,
    note: 'Loading configured security policy from backend…'
  })

  const [files, setFiles] = useState(EMPTY_FILES)
  const [isVerifying, setIsVerifying] = useState(false)
  const [statusMessage, setStatusMessage] = useState(
    'Select both public-key files to run verification.'
  )
  const [errorMessage, setErrorMessage] = useState('')

  const [history, setHistory] = useState(() => loadAuditHistory())
  const [activeRecordId, setActiveRecordId] = useState(() => {
    const initial = loadAuditHistory()
    return initial[0]?.id || null
  })

  const activeRecord =
    history.find((item) => item.id === activeRecordId) || history[0] || null

  const navigate = useCallback((pageId) => {
    if (!VALID_PAGE_IDS.includes(pageId)) {
      return
    }
    setActivePage(pageId)
    if (typeof window !== 'undefined') {
      window.location.hash = pageId
    }
  }, [])

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(getInitialPageId())
    }
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  const runHealthCheck = useCallback(async () => {
    try {
      const data = await checkBackendHealth()
      setBackendState({
        status: 'ONLINE',
        message: data.message || 'KEYCHECK backend is running.'
      })
    } catch {
      setBackendState({
        status: 'OFFLINE',
        message: 'Check whether the Express server is running on port 5000.'
      })
    }
  }, [])

  const runPolicyFetch = useCallback(async () => {
    const nextPolicy = await fetchSecurityPolicy()
    setPolicyState(nextPolicy)
  }, [])

  useEffect(() => {
    let active = true

    async function loadInitialStatus() {
      try {
        const data = await checkBackendHealth()
        if (active) {
          setBackendState({
            status: 'ONLINE',
            message: data.message || 'KEYCHECK backend is running.'
          })
        }
      } catch {
        if (active) {
          setBackendState({
            status: 'OFFLINE',
            message: 'Check whether the Express server is running on port 5000.'
          })
        }
      }

      const nextPolicy = await fetchSecurityPolicy()
      if (active) {
        setPolicyState(nextPolicy)
      }
    }

    loadInitialStatus()
    return () => {
      active = false
    }
  }, [])

  const handleSetFile = (field, file) => {
    setFiles((prev) => ({
      ...prev,
      [field]: file
    }))
    setErrorMessage('')
    setStatusMessage('Files updated. Ready when both public keys are selected.')
  }

  const handleClearFiles = () => {
    setFiles(EMPTY_FILES)
    setErrorMessage('')
    setStatusMessage('Select both public-key files to run verification.')
  }

  const handleVerify = async () => {
    if (!files.sourceFile || !files.destinationFile) {
      setErrorMessage('Please select both public-key files.')
      return
    }

    setIsVerifying(true)
    setErrorMessage('')
    setStatusMessage('Processing public keys, policy rules, and evidence…')

    try {
      const result = await verifyKeyTransfer(files)
      const record = createAuditRecord(result, files)
      const nextHistory = [record, ...history].slice(0, 50)

      setHistory(nextHistory)
      saveAuditHistory(nextHistory)
      setActiveRecordId(record.id)
      setStatusMessage(result.message || 'Verification completed.')
      navigate('results')
    } catch (error) {
      setErrorMessage(error.message || 'Verification request failed.')
      setStatusMessage('Verification could not be completed.')
    } finally {
      setIsVerifying(false)
    }
  }

  const handleOpenRecord = (record) => {
    setActiveRecordId(record.id)
    navigate('results')
  }

  const handleDeleteRecord = (recordId) => {
    const nextHistory = history.filter((item) => item.id !== recordId)
    setHistory(nextHistory)
    saveAuditHistory(nextHistory)
    if (activeRecordId === recordId) {
      setActiveRecordId(nextHistory[0]?.id || null)
    }
  }

  const handleClearHistory = () => {
    setHistory([])
    saveAuditHistory([])
    setActiveRecordId(null)
  }

  const currentNav =
    NAV_ITEMS.find((item) => item.id === activePage) || NAV_ITEMS[0]

  return (
    <div className="kc-shell">
      <Sidebar
        activePage={activePage}
        onNavigate={navigate}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        backendState={backendState}
        historyCount={history.length}
      />

      <div className="kc-main">
        <Topbar
          currentNav={currentNav}
          backendState={backendState}
          onOpenSidebar={() => setSidebarOpen(true)}
          onQuickVerify={() => navigate('verify')}
          onRefreshStatus={() => {
            runHealthCheck()
            runPolicyFetch()
          }}
        />

        <main className="kc-content">
          {activePage === 'overview' && (
            <OverviewPage
              history={history}
              policyState={policyState}
              onNavigate={navigate}
              onOpenRecord={handleOpenRecord}
            />
          )}

          {activePage === 'verify' && (
            <KeyVerificationPage
              files={files}
              onSetFile={handleSetFile}
              onClearAll={handleClearFiles}
              onVerify={handleVerify}
              isVerifying={isVerifying}
              statusMessage={statusMessage}
              errorMessage={errorMessage}
              backendState={backendState}
            />
          )}

          {activePage === 'results' && (
            <ResultsPage
              activeRecord={activeRecord}
              onNavigate={navigate}
            />
          )}

          {activePage === 'policy' && (
            <SecurityPolicyPage
              policyState={policyState}
              activeRecord={activeRecord}
              onRefreshPolicy={runPolicyFetch}
            />
          )}

          {activePage === 'history' && (
            <AuditHistoryPage
              history={history}
              onOpenRecord={handleOpenRecord}
              onDeleteRecord={handleDeleteRecord}
              onClearHistory={handleClearHistory}
              onNavigate={navigate}
            />
          )}

          {activePage === 'assistant' && (
            <AssistantPage
              activeRecord={activeRecord}
              history={history}
              onSelectRecord={(record) => setActiveRecordId(record.id)}
            />
          )}
        </main>

        <footer className="kc-footer">
          <span>KEYCHECK · Enterprise Cybersecurity Dashboard (Milestone 2)</span>
          <span>Demonstration policy &amp; simulated evidence · Public keys only</span>
        </footer>
      </div>
    </div>
  )
}

export default App
