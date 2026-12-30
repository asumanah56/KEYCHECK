import { Icon } from './Icons.jsx'
import { StatusChip } from './StatusBadge.jsx'

export function Topbar({
  currentNav,
  backendState,
  onOpenSidebar,
  onQuickVerify,
  onRefreshStatus
}) {
  return (
    <header className="kc-topbar">
      <div className="kc-topbar__left">
        <button
          type="button"
          className="kc-icon-btn kc-topbar__menu"
          onClick={onOpenSidebar}
          aria-label="Open navigation"
        >
          <Icon name="menu" size={20} />
        </button>
        <div>
          <h1 className="kc-topbar__title">{currentNav.label}</h1>
          <p className="kc-topbar__subtitle">{currentNav.subtitle}</p>
        </div>
      </div>

      <div className="kc-topbar__right">
        <button
          type="button"
          className="kc-status-trigger"
          onClick={onRefreshStatus}
          title={backendState.message}
        >
          <StatusChip
            status={backendState.status === 'CHECKING' ? 'NOT_VERIFIED' : backendState.status}
            label={
              backendState.status === 'ONLINE'
                ? 'Backend Online'
                : backendState.status === 'CHECKING'
                  ? 'Checking…'
                  : 'Backend Offline'
            }
          />
        </button>

        {currentNav.id !== 'verify' && (
          <button
            type="button"
            className="kc-btn kc-btn--primary"
            onClick={onQuickVerify}
          >
            <Icon name="shieldCheck" size={16} />
            <span>Verify Keys</span>
          </button>
        )}
      </div>
    </header>
  )
}
