import { NAV_ITEMS } from '../constants/navigation.js'
import { Icon } from './Icons.jsx'

const GROUPS = ['Operations', 'Governance', 'Intelligence']

export function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
  backendState,
  historyCount
}) {
  return (
    <>
      {isOpen && (
        <div
          className="kc-sidebar-backdrop"
          onClick={onClose}
          aria-hidden="true"
        />
      )}
      <aside className={`kc-sidebar ${isOpen ? 'kc-sidebar--open' : ''}`}>
        <div className="kc-sidebar__brand">
          <div className="kc-brand-mark" aria-hidden="true">
            <Icon name="shieldCheck" size={20} />
          </div>
          <div className="kc-brand-copy">
            <strong>KEYCHECK</strong>
            <span>Key Transfer Assurance</span>
          </div>
          <button
            type="button"
            className="kc-icon-btn kc-sidebar__close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <Icon name="x" size={18} />
          </button>
        </div>

        <nav className="kc-nav" aria-label="Primary">
          {GROUPS.map((group) => {
            const items = NAV_ITEMS.filter((item) => item.group === group)
            return (
              <div className="kc-nav-group" key={group}>
                <div className="kc-nav-group__label">{group}</div>
                {items.map((item) => {
                  const isActive = item.id === activePage
                  return (
                    <button
                      type="button"
                      key={item.id}
                      className={`kc-nav-item ${isActive ? 'kc-nav-item--active' : ''}`}
                      onClick={() => {
                        onNavigate(item.id)
                        onClose()
                      }}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <Icon name={item.icon} size={18} />
                      <span>{item.label}</span>
                      {item.id === 'history' && historyCount > 0 && (
                        <span className="kc-nav-badge">{historyCount}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            )
          })}
        </nav>

        <div className="kc-sidebar__footer">
          <div className="kc-sidebar-status">
            <div className="kc-sidebar-status__row">
              <span
                className={`kc-dot ${
                  backendState.status === 'ONLINE'
                    ? 'kc-dot--online'
                    : backendState.status === 'CHECKING'
                      ? 'kc-dot--checking'
                      : 'kc-dot--offline'
                }`}
              />
              <span>
                {backendState.status === 'ONLINE'
                  ? 'API Connected'
                  : backendState.status === 'CHECKING'
                    ? 'Checking API…'
                    : 'API Disconnected'}
              </span>
            </div>
            <p className="kc-sidebar-status__meta">
              127.0.0.1:5000 · Local Dev Build
            </p>
          </div>
          <p className="kc-sidebar-note">
            Demo policy &amp; simulated evidence workflow. Public keys only.
          </p>
        </div>
      </aside>
    </>
  )
}
