import { useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { authApi } from '@/api/authApi'

interface NavItem {
  path: string
  label: string
  icon: string
}

const adminNav: NavItem[] = [
  { path: '/',            label: 'Panel',           icon: '▦' },
  { path: '/lokatorzy',   label: 'Lokatorzy',       icon: '👤' },
  { path: '/lokale',      label: 'Lokale',           icon: '🏠' },
  { path: '/stawki',      label: 'Stawki',           icon: '💲' },
  { path: '/odczyty',     label: 'Odczyty liczników', icon: '📊' },
  { path: '/naliczenia',  label: 'Naliczenia',       icon: '📋' },
  { path: '/wplaty',      label: 'Wpłaty',           icon: '💳' },
  { path: '/rozliczenia', label: 'Rozliczenia',      icon: '📒' },
  { path: '/raporty',     label: 'Raporty',          icon: '📈' },
  { path: '/logi-audytu', label: 'Logi',      icon: '🗒' },
]

const ownerNav: NavItem[] = [
  { path: '/',                label: 'Panel',            icon: '▦' },
  { path: '/moje-rozliczenia', label: 'Moje rozliczenia', icon: '📒' },
  { path: '/dane-lokatora',    label: 'Dane lokatora',    icon: '👤' },
]

export function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, accessToken, logout } = useAuthStore()

  const nav = user?.role === 'ADMIN' ? adminNav : ownerNav

  const handleLogout = async () => {
    try {
      if (accessToken) await authApi.logout(accessToken)
    } catch {
      // ignore
    } finally {
      logout()
      navigate('/login')
    }
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-brand-name">TAI</div>
        <div className="sidebar-brand-tagline">Rozliczenia wspólnoty mieszkaniowej</div>
      </div>

      <div className="sidebar-role">
        {user?.role === 'ADMIN' ? 'Administrator' : 'Lokator'}
      </div>

      <nav className="sidebar-nav">
        {nav.map((item) => (
          <button
            key={item.path}
            className={`nav-item ${location.pathname === item.path ? 'active' : ''}`}
            onClick={() => navigate(item.path)}
          >
            <span className="nav-item-icon">{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 8, padding: '0 4px' }}>
          {user?.email}
        </div>
        <button className="logout-btn" onClick={handleLogout}>
          ⇥ Wyloguj się
        </button>
      </div>
    </aside>
  )
}

export function AppLayout({ title, children, actions }: {
  title: string
  children: React.ReactNode
  actions?: React.ReactNode
}) {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1 className="page-title">{title}</h1>
          {actions && <div className="flex gap-8">{actions}</div>}
        </div>
        <div className="page-body">{children}</div>
      </main>
    </div>
  )
}
