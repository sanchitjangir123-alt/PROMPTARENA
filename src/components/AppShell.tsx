import { NavLink, Outlet } from 'react-router-dom'
import {
  Swords,
  Compass,
  WandSparkles,
  UserRound,
  Sparkles,
  ChevronRight,
} from 'lucide-react'
import './AppShell.css'

const navigation = [
  { label: 'AI Arena', path: '/arena', icon: Swords },
  { label: 'Model Universe', path: '/models', icon: Compass },
  { label: 'Creator Studio', path: '/studio', icon: WandSparkles },
  { label: 'Player Profile', path: '/profile', icon: UserRound },
]

function AppShell() {
  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <NavLink to="/" className="app-brand">
          <span className="app-brand-mark">
            <Sparkles size={19} />
          </span>
          <span>PROMPT<span>ARENA</span></span>
        </NavLink>

        <div className="sidebar-section-label">WORKSPACE</div>

        <nav className="app-navigation" aria-label="Main navigation">
          {navigation.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              className={({ isActive }) =>
                `app-nav-link${isActive ? ' active' : ''}`
              }
            >
              <Icon size={18} strokeWidth={1.8} />
              <span>{label}</span>
              {path === '/arena' && <span className="nav-live-dot" />}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-plan">
            <div className="sidebar-plan-icon">
              <Sparkles size={16} />
            </div>
            <div>
              <strong>Free Player</strong>
              <span>Your arena starts here</span>
            </div>
            <ChevronRight size={15} />
          </div>

          <div className="sidebar-version">PROMPTARENA · EARLY ACCESS</div>
        </div>
      </aside>

      <div className="app-main">
        <header className="app-topbar">
          <div className="topbar-context">
            <span className="topbar-indicator" />
            <span>THE AI PLAYGROUND</span>
          </div>

          <div className="topbar-right">
            <span className="topbar-status">SYSTEM ONLINE</span>
            <div className="topbar-avatar">P</div>
          </div>
        </header>

        <main className="app-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export default AppShell
