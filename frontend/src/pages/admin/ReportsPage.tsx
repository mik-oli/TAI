import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useFlats } from '@/hooks/useFlats'
import { useLedgerStatement, useAggregateStatement } from '@/hooks/useLedger'
import { useSortableTable } from '@/hooks/useSortableTable'
import { LoadingPage, EmptyState, Amount, SortableTh } from '@/components/ui'
import type { LedgerStatementResponse } from '@/types/ledger'

type SortKey = 'flatLabel' | 'totalCharges' | 'totalPayments' | 'closingBalance'

export default function ReportsPage() {
  const { data: flats } = useFlats()
  const [selectedFlat, setSelectedFlat] = useState<number>(0)
  const [fromYear, setFromYear] = useState(new Date().getFullYear())
  const [fromMonth, setFromMonth] = useState(1)
  const [toYear, setToYear] = useState(new Date().getFullYear())
  const [toMonth, setToMonth] = useState(12)

  const pad = (n: number) => String(n).padStart(2, '0')
  const lastDayOf = (y: number, m: number) => new Date(y, m, 0).getDate()
  const fromDate = `${fromYear}-${pad(fromMonth)}-01`
  const toDate = `${toYear}-${pad(toMonth)}-${lastDayOf(toYear, toMonth)}`

  const isAggregate = selectedFlat === 0
  const singleStatementQuery = useLedgerStatement(selectedFlat, fromDate, toDate)
  const aggregateQuery = useAggregateStatement(fromDate, toDate)

  const isLoading = isAggregate ? aggregateQuery.isLoading : singleStatementQuery.isLoading
  const statement = isAggregate ? null : singleStatementQuery.data
  const aggregate = isAggregate ? aggregateQuery.data : null

  const { sorted: sortedStatements, sortKey, direction, toggleSort } = useSortableTable<LedgerStatementResponse, SortKey>(
    aggregate?.statements,
    (item, key) => item[key as keyof LedgerStatementResponse] as string | number,
    'flatLabel'
  )

  const years = [2023, 2024, 2025, 2026]
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  return (
    <AppLayout title="Raporty">
      <div className="filters-bar card" style={{ marginBottom: 16, padding: '14px 20px' }}>
        <div className="filter-group">
          <label className="filter-label">Lokal</label>
          <select className="filter-select" value={selectedFlat}
            onChange={(e) => setSelectedFlat(Number(e.target.value))}>
            <option value={0}>-- wszystkie lokale --</option>
            {(flats ?? []).map((f) => (
              <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Od miesiąc</label>
          <select className="filter-select" value={fromMonth}
            onChange={(e) => setFromMonth(Number(e.target.value))}>
            {months.map((m) => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Od rok</label>
          <select className="filter-select" value={fromYear}
            onChange={(e) => setFromYear(Number(e.target.value))}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Do miesiąc</label>
          <select className="filter-select" value={toMonth}
            onChange={(e) => setToMonth(Number(e.target.value))}>
            {months.map((m) => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Do rok</label>
          <select className="filter-select" value={toYear}
            onChange={(e) => setToYear(Number(e.target.value))}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingPage />
      ) : isAggregate ? (
        !aggregate || aggregate.flatCount === 0 ? (
          <div className="card"><EmptyState message="Brak lokali do wyświetlenia." /></div>
        ) : (
          <div className="card card-body">
            <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20, color: 'var(--color-gray-800)' }}>
              Raport zbiorczy: {aggregate.flatCount} {aggregate.flatCount === 1 ? 'lokal' : 'lokali'}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
              <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Naliczenia w okresie (suma):</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-red)' }}>
                  {Number(aggregate.totalCharges).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
                </div>
              </div>
              <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Wpłaty w okresie (suma):</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-green)' }}>
                  {Number(aggregate.totalPayments).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
                </div>
              </div>
              <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Saldo łączne na koniec okresu:</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  <Amount value={aggregate.totalClosingBalance} />
                </div>
              </div>
              <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Liczba lokali objętych raportem:</div>
                <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                  {aggregate.flatCount}
                </div>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <SortableTh label="Lokal" sortKey="flatLabel" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                    <SortableTh label="Naliczenia" sortKey="totalCharges" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                    <SortableTh label="Wpłaty" sortKey="totalPayments" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                    <SortableTh label="Saldo" sortKey="closingBalance" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  </tr>
                </thead>
                <tbody>
                  {sortedStatements.map((s) => (
                    <tr key={s.flatId}>
                      <td className="font-medium">{s.flatLabel}</td>
                      <td className="text-right"><Amount value={-s.totalCharges} /></td>
                      <td className="text-right"><Amount value={s.totalPayments} /></td>
                      <td className="text-right"><Amount value={s.closingBalance} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : !statement ? (
        <div className="card"><EmptyState message="Brak danych dla wybranego okresu." /></div>
      ) : (
        <div className="card card-body">
          <h3 style={{ fontFamily: 'var(--font-display)', marginBottom: 20, color: 'var(--color-gray-800)' }}>
            Raport: {statement.flatLabel}
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
            <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Naliczenia w okresie:</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-red)' }}>
                {Number(statement.totalCharges).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
              </div>
            </div>
            <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Wpłaty w okresie:</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--color-green)' }}>
                {Number(statement.totalPayments).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
              </div>
            </div>
            <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Saldo na koniec okresu:</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                <Amount value={statement.closingBalance} />
              </div>
            </div>
            <div style={{ padding: 16, background: 'var(--color-gray-50)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--color-gray-500)', marginBottom: 4 }}>Kwota należności na koniec okresu:</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700 }}>
                {Number(0).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
              </div>
            </div>
          </div>
        </div>
      )}
    </AppLayout>
  )
}
