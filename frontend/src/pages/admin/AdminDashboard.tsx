import { useFlats } from '@/hooks/useFlats'
import { useOwners } from '@/hooks/useOwners'
import { usePayments } from '@/hooks/usePayments'
import { AppLayout } from '@/components/layout/AppLayout'
import { LoadingPage } from '@/components/ui'

export default function AdminDashboard() {
  const { data: flats, isLoading: loadingFlats } = useFlats()
  const { data: owners, isLoading: loadingOwners } = useOwners()
  const { data: unassigned } = usePayments(undefined)

  if (loadingFlats || loadingOwners) return <AppLayout title="Panel administratora"><LoadingPage /></AppLayout>

  const buildings = new Set(flats?.map((f) => f.buildingNumber)).size
  const unassignedCount = unassigned?.filter((p) => p.status === 'NIEPRZYPISANA').length ?? 0

  return (
    <AppLayout title="Panel administratora">
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Liczba budynków</div>
          <div className="stat-value">{buildings}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Liczba lokali</div>
          <div className="stat-value">{flats?.length ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Liczba lokatorów</div>
          <div className="stat-value">{owners?.length ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Nieprzypisane wpłaty</div>
          <div className={`stat-value ${unassignedCount > 0 ? 'negative' : ''}`}>
            {unassignedCount}
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-body">
          <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', fontWeight: 600, color: 'var(--color-gray-700)', marginBottom: 12 }}>
            Ostatnio dodane lokale
          </h3>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Adres</th>
                  <th>Nr lokalu</th>
                  <th>Właściciel</th>
                  <th className="text-right">Powierzchnia (m²)</th>
                </tr>
              </thead>
              <tbody>
                {(flats ?? []).slice(0, 5).map((flat) => (
                  <tr key={flat.id}>
                    <td>{flat.buildingNumber}</td>
                    <td>{flat.flatNumber}</td>
                    <td>{flat.ownerFullName}</td>
                    <td className="text-right">{flat.areaM2.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
