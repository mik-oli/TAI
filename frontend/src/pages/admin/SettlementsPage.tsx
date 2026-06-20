import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useFlats } from '@/hooks/useFlats'
import { useLedgerStatement, useAggregateStatement } from '@/hooks/useLedger'
import { useSortableTable } from '@/hooks/useSortableTable'
import {
  LoadingPage, EmptyState, Amount, EntryTypeBadge, SortableTh, formatDate
} from '@/components/ui'
import type { LedgerEntryResponse, LedgerEntryType } from '@/types/ledger'

type AggregateSortKey = 'flatLabel' | 'month' | 'year' | 'entryType' | 'operationAt' | 'chargeAmount' | 'paymentAmount' | 'correctionAmount' | 'balanceAfter'
type StatementSortKey = 'month' | 'year' | 'dueDate' | 'entryType' | 'operationAt' | 'chargeAmount' | 'paymentAmount' | 'correctionAmount' | 'balanceAfter'

function entryAccessor<T extends LedgerEntryResponse>(item: T, key: string): string | number | null {
  switch (key) {
    case 'month':
      return new Date(item.operationAt).getMonth()
    case 'year':
      return new Date(item.operationAt).getFullYear()
    case 'dueDate':
      // Payment due date is the 10th of the charge month, same basis as displayed in the table
      return item.entryType === 'NALICZENIE' ? new Date(item.operationAt).getTime() : null
    case 'chargeAmount':
      return item.entryType === 'NALICZENIE' ? -item.operationAmount : null
    case 'paymentAmount':
      return item.entryType === 'PLATNOSC' ? item.operationAmount : null
    case 'correctionAmount':
      return item.entryType === 'KOREKTA' ? -item.operationAmount : null
    default:
      return item[key as keyof T] as string | number
  }
}

export default function SettlementsPage() {
  const { data: flats } = useFlats()
  const [selectedFlat, setSelectedFlat] = useState<number>(0)
  const [fromYear, setFromYear] = useState(new Date().getFullYear())
  const [fromMonth, setFromMonth] = useState(1)
  const [toYear, setToYear] = useState(new Date().getFullYear())
  const [toMonth, setToMonth] = useState(12)
  const [entryType, setEntryType] = useState<LedgerEntryType | ''>('')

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

  const years = [2023, 2024, 2025, 2026]
  const months = Array.from({ length: 12 }, (_, i) => i + 1)

  const aggregateEntriesRaw = (aggregate?.statements ?? [])
    .flatMap((s) => s.entries.map((e) => ({ ...e, flatLabel: s.flatLabel })))
    .filter((e) => !entryType || e.entryType === entryType)

  const {
    sorted: aggregateEntries, sortKey: aggSortKey, direction: aggDirection, toggleSort: toggleAggSort,
  } = useSortableTable<LedgerEntryResponse & { flatLabel: string }, AggregateSortKey>(
    aggregateEntriesRaw,
    (item, key) => entryAccessor(item, key),
    'operationAt',
    'desc'
  )

  const statementEntriesRaw = (statement?.entries ?? [])
    .filter((e) => !entryType || e.entryType === entryType)

  const {
    sorted: statementEntries, sortKey: stmtSortKey, direction: stmtDirection, toggleSort: toggleStmtSort,
  } = useSortableTable<LedgerEntryResponse, StatementSortKey>(
    statementEntriesRaw,
    (item, key) => entryAccessor(item, key),
    'operationAt',
    'desc'
  )

  return (
    <AppLayout title="Rozliczenia">
      <div className="filters-bar card" style={{ marginBottom: 16, padding: '14px 20px' }}>
        <div className="filter-group">
          <label className="filter-label">Lokal</label>
          <select className="filter-select" value={selectedFlat}
            onChange={(e) => setSelectedFlat(Number(e.target.value))}>
            <option value={0}>-- wszystkie lokale --</option>
            {(flats ?? []).map((f) => (
              <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber} — {f.ownerFullName}</option>
            ))}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Miesiąc od</label>
          <select className="filter-select" value={fromMonth}
            onChange={(e) => setFromMonth(Number(e.target.value))}>
            {months.map((m) => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Rok od</label>
          <select className="filter-select" value={fromYear}
            onChange={(e) => setFromYear(Number(e.target.value))}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Miesiąc do</label>
          <select className="filter-select" value={toMonth}
            onChange={(e) => setToMonth(Number(e.target.value))}>
            {months.map((m) => <option key={m} value={m}>{String(m).padStart(2, '0')}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Rok do</label>
          <select className="filter-select" value={toYear}
            onChange={(e) => setToYear(Number(e.target.value))}>
            {years.map((y) => <option key={y} value={y}>{y}</option>)}
          </select>
        </div>
        <div className="filter-group">
          <label className="filter-label">Rodzaj</label>
          <select className="filter-select" value={entryType}
            onChange={(e) => setEntryType(e.target.value as LedgerEntryType | '')}>
            <option value="">-- wszystkie rodzaje --</option>
            <option value="NALICZENIE">Naliczenie</option>
            <option value="PLATNOSC">Wpłata</option>
            <option value="KOREKTA">Korekta</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <LoadingPage />
      ) : isAggregate ? (
        !aggregate || aggregate.flatCount === 0 ? (
          <div className="card"><EmptyState message="Brak lokali do wyświetlenia." /></div>
        ) : (
          <>
            <div className="stat-grid" style={{ marginBottom: 16 }}>
              <div className="stat-card">
                <div className="stat-label">Liczba lokali</div>
                <div className="stat-value">{aggregate.flatCount}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Naliczenia w okresie (suma)</div>
                <div className="stat-value negative">
                  {Number(-aggregate.totalCharges).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Wpłaty w okresie (suma)</div>
                <div className="stat-value positive">
                  {Number(aggregate.totalPayments).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Saldo łączne</div>
                <div className={`stat-value ${aggregate.totalClosingBalance < 0 ? 'negative' : 'positive'}`}>
                  {Number(aggregate.totalClosingBalance).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
                </div>
              </div>
            </div>

            <div className="card">
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <SortableTh label="Lokal" sortKey="flatLabel" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} />
                      <SortableTh label="Miesiąc" sortKey="month" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} />
                      <SortableTh label="Rok" sortKey="year" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} />
                      <SortableTh label="Rodzaj" sortKey="entryType" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} />
                      <SortableTh label="Data dokumentu" sortKey="operationAt" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} />
                      <SortableTh label="Naliczenie" sortKey="chargeAmount" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} align="right" />
                      <SortableTh label="Wpłata" sortKey="paymentAmount" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} align="right" />
                      <SortableTh label="Korekta" sortKey="correctionAmount" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} align="right" />
                      <SortableTh label="Saldo po operacji" sortKey="balanceAfter" activeKey={aggSortKey} direction={aggDirection} onSort={(k) => toggleAggSort(k as AggregateSortKey)} align="right" />
                    </tr>
                  </thead>
                  <tbody>
                    {aggregateEntries.length === 0 ? (
                      <tr><td colSpan={9}><EmptyState message="Brak wpisów w tym okresie." /></td></tr>
                    ) : (
                      aggregateEntries.map((e) => (
                        <tr key={`${e.flatLabel}-${e.id}`}>
                          <td className="text-small">{e.flatLabel}</td>
                          <td>{new Date(e.operationAt).toLocaleString('pl-PL', { month: 'long' })}</td>
                          <td>{new Date(e.operationAt).getFullYear()}</td>
                          <td><EntryTypeBadge type={e.entryType} /></td>
                          <td>{formatDate(e.operationAt)}</td>
                          <td className="text-right">{e.entryType === 'NALICZENIE' ? <Amount value={-e.operationAmount} /> : '—'}</td>
                          <td className="text-right">{e.entryType === 'PLATNOSC' ? <Amount value={e.operationAmount} /> : '—'}</td>
                          <td className="text-right">{e.entryType === 'KOREKTA' ? <Amount value={-e.operationAmount} /> : '—'}</td>
                          <td className="text-right"><Amount value={e.balanceAfter} /></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )
      ) : !statement ? (
        <div className="card"><EmptyState message="Brak danych dla wybranego okresu." /></div>
      ) : (
        <>
          <div className="stat-grid" style={{ marginBottom: 16 }}>
            <div className="stat-card">
              <div className="stat-label">Naliczenia w okresie</div>
              <div className="stat-value negative">
                {Number(-statement.totalCharges).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Wpłaty w okresie</div>
              <div className="stat-value positive">
                {Number(statement.totalPayments).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Saldo na koniec okresu</div>
              <div className={`stat-value ${statement.closingBalance < 0 ? 'negative' : statement.closingBalance > 0 ? 'positive' : ''}`}>
                {Number(statement.closingBalance).toLocaleString('pl-PL', { style: 'currency', currency: 'PLN' })}
              </div>
            </div>
          </div>

          <div className="card">
            <div style={{ padding: '12px 20px 0', fontWeight: 600, color: 'var(--color-gray-600)', fontSize: '0.75rem', letterSpacing: '0.06em', textTransform: 'uppercase' }}>
              Saldo: <Amount value={statement.closingBalance} />
            </div>
            <div className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <SortableTh label="Miesiąc" sortKey="month" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} />
                    <SortableTh label="Rok" sortKey="year" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} />
                    <SortableTh label="Termin płatności" sortKey="dueDate" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} />
                    <SortableTh label="Rodzaj" sortKey="entryType" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} />
                    <SortableTh label="Data dokumentu" sortKey="operationAt" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} />
                    <SortableTh label="Naliczenie" sortKey="chargeAmount" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} align="right" />
                    <SortableTh label="Wpłata" sortKey="paymentAmount" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} align="right" />
                    <SortableTh label="Korekta" sortKey="correctionAmount" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} align="right" />
                    <SortableTh label="Saldo po operacji" sortKey="balanceAfter" activeKey={stmtSortKey} direction={stmtDirection} onSort={(k) => toggleStmtSort(k as StatementSortKey)} align="right" />
                  </tr>
                </thead>
                <tbody>
                  {statementEntries.length === 0 ? (
                    <tr><td colSpan={9}><EmptyState message="Brak wpisów w tym okresie." /></td></tr>
                  ) : (
                    statementEntries.map((e) => (
                      <tr key={e.id}>
                        <td>{new Date(e.operationAt).toLocaleString('pl-PL', { month: 'long' })}</td>
                        <td>{new Date(e.operationAt).getFullYear()}</td>
                        <td className="text-small text-muted">
                          {e.entryType === 'NALICZENIE' ? `10 ${new Date(e.operationAt).toLocaleString('pl-PL', { month: 'long', year: 'numeric' })}` : '—'}
                        </td>
                        <td><EntryTypeBadge type={e.entryType} /></td>
                        <td>{formatDate(e.operationAt)}</td>
                        <td className="text-right">{e.entryType === 'NALICZENIE' ? <Amount value={-e.operationAmount} /> : '—'}</td>
                        <td className="text-right">{e.entryType === 'PLATNOSC' ? <Amount value={e.operationAmount} /> : '—'}</td>
                        <td className="text-right">{e.entryType === 'KOREKTA' ? <Amount value={-e.operationAmount} /> : '—'}</td>
                        <td className="text-right"><Amount value={e.balanceAfter} /></td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </AppLayout>
  )
}
