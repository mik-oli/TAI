import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute } from './ProtectedRoute'
import { useAuthStore } from '@/store/authStore'

import LoginPage           from '@/pages/shared/LoginPage'
import AdminDashboard      from '@/pages/admin/AdminDashboard'
import OwnersPage          from '@/pages/admin/OwnersPage'
import FlatsPage           from '@/pages/admin/FlatsPage'
import RatesPage           from '@/pages/admin/RatesPage'
import MeterReadingsPage   from '@/pages/admin/MeterReadingsPage'
import ChargesPage         from '@/pages/admin/ChargesPage'
import PaymentsPage        from '@/pages/admin/PaymentsPage'
import SettlementsPage     from '@/pages/admin/SettlementsPage'
import ReportsPage         from '@/pages/admin/ReportsPage'
import AuditLogPage        from '@/pages/admin/AuditLogPage'
import OwnerDashboard      from '@/pages/owner/OwnerDashboard'
import OwnerSettlementsPage from '@/pages/owner/OwnerSettlementsPage'
import OwnerProfilePage    from '@/pages/owner/OwnerProfilePage'

const UnauthorizedPage = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 12, color: '#64748b' }}>
    <div style={{ fontSize: '3rem' }}>🔒</div>
    <h2>Brak uprawnień</h2>
    <p>Nie masz dostępu do tej strony.</p>
  </div>
)

function RoleDashboard() {
  const { user } = useAuthStore()
  if (user?.role === 'ADMIN') return <AdminDashboard />
  if (user?.role === 'WLASCICIEL') return <OwnerDashboard />
  return <Navigate to="/login" replace />
}

export const router = createBrowserRouter([
  { path: '/login',        element: <LoginPage /> },
  { path: '/unauthorized', element: <UnauthorizedPage /> },

  {
    element: <ProtectedRoute allowedRoles={['ADMIN', 'WLASCICIEL']} />,
    children: [
      { path: '/', element: <RoleDashboard /> },
    ],
  },

  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      { path: '/lokatorzy',    element: <OwnersPage /> },
      { path: '/lokale',       element: <FlatsPage /> },
      { path: '/stawki',       element: <RatesPage /> },
      { path: '/odczyty',      element: <MeterReadingsPage /> },
      { path: '/naliczenia',   element: <ChargesPage /> },
      { path: '/wplaty',       element: <PaymentsPage /> },
      { path: '/rozliczenia',  element: <SettlementsPage /> },
      { path: '/raporty',      element: <ReportsPage /> },
      { path: '/logi-audytu',  element: <AuditLogPage /> },
    ],
  },

  {
    element: <ProtectedRoute allowedRoles={['WLASCICIEL']} />,
    children: [
      { path: '/moje-rozliczenia',   element: <OwnerSettlementsPage /> },
      { path: '/dane-lokatora',      element: <OwnerProfilePage /> },
    ],
  },

  { path: '*', element: <Navigate to="/" replace /> },
])
