import { AppLayout } from '@/components/layout/AppLayout'
import { useFlats } from '@/hooks/useFlats'
import { useLedgerStatement } from '@/hooks/useLedger'
import { LoadingPage } from '@/components/ui'

export default function OwnerDashboard() {
  const { data: flats, isLoading: loadingFlats } = useFlats()

  const currentYear = new Date().getFullYear()
  const firstFlat = flats?.[0]

  const { data: statement } = useLedgerStatement(
    firstFlat?.id ?? 0,
    `${currentYear}-01-01`,
    `${currentYear}-12-31`
  )

  if (loadingFlats) return <AppLayout title="Panel lokatora"><LoadingPage /></AppLayout>

  return (
    <AppLayout title="Panel lokatora">
      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-label">Liczba należących lokali</div>
          <div className="stat-value">{flats?.length ?? 0}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Naliczenia — bieżący rok</div>
          <div className="stat-value negative">
            {Number(statement?.totalCharges ?? 0).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Wpłaty — bieżący rok</div>
          <div className="stat-value positive">
            {Number(statement?.totalPayments ?? 0).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Saldo</div>
          <div className={`stat-value ${(statement?.closingBalance ?? 0) < 0 ? 'negative' : 'positive'}`}>
            {Number(statement?.closingBalance ?? 0).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Kwota zaległości</div>
          <div className="stat-value negative">
            {Number(300).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
          </div>
        </div>
      </div>
    </AppLayout>
  )
}
