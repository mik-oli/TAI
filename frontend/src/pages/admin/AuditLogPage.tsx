import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuditLog } from '@/hooks/useAuditLog'
import { Btn, LoadingPage, EmptyState, SortableTh } from '@/components/ui'

const TABLE_OPTIONS = [
  'owners', 'flats', 'rates', 'meters', 'meter_readings',
  'charges', 'payments', 'ledger', 'users',
]

const PAGE_SIZE = 50

type SortKey = 'tableName' | 'recordId' | 'changedAt' | 'fieldName'

export default function AuditLogPage() {
  const [tableName, setTableName] = useState('')
  const [page, setPage] = useState(0)
  const [sortBy, setSortBy] = useState<SortKey>('changedAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const { data, isLoading } = useAuditLog({
    tableName: tableName || undefined,
    page,
    pageSize: PAGE_SIZE,
    sortBy,
    sortDir,
  })

  const handleTableChange = (value: string) => {
    setTableName(value)
    setPage(0)
  }

  const toggleSort = (key: string) => {
    if (key === sortBy) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(key as SortKey)
      setSortDir('asc')
    }
    setPage(0)
  }

  return (
    <AppLayout title="Logi">
      <div className="filters-bar card" style={{ marginBottom: 16, padding: '14px 20px' }}>
        <div className="filter-group">
          <label className="filter-label">Tabela</label>
          <select className="filter-select" value={tableName} onChange={(e) => handleTableChange(e.target.value)}>
            <option value="">-- wszystkie tabele --</option>
            {TABLE_OPTIONS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {isLoading ? <LoadingPage /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <SortableTh label="Data zmiany" sortKey="changedAt" activeKey={sortBy} direction={sortDir} onSort={toggleSort} />
                  <SortableTh label="Tabela" sortKey="tableName" activeKey={sortBy} direction={sortDir} onSort={toggleSort} />
                  <SortableTh label="ID rekordu" sortKey="recordId" activeKey={sortBy} direction={sortDir} onSort={toggleSort} />
                  <SortableTh label="Pole" sortKey="fieldName" activeKey={sortBy} direction={sortDir} onSort={toggleSort} />
                  <th>Stara wartość</th>
                  <th>Nowa wartość</th>
                  <th>Zmienił</th>
                </tr>
              </thead>
              <tbody>
                {(data?.entries ?? []).length === 0 ? (
                  <tr><td colSpan={7}><EmptyState message="Brak wpisów w logu." /></td></tr>
                ) : (
                  (data?.entries ?? []).map((entry) => (
                    <tr key={entry.id}>
                      <td className="text-small">{new Date(entry.changedAt).toLocaleString('pl-PL')}</td>
                      <td className="text-mono text-small">{entry.tableName}</td>
                      <td className="text-muted text-small">{entry.recordId}</td>
                      <td className="text-small">{entry.fieldName ?? <span className="text-muted">—</span>}</td>
                      <td className="text-small text-muted">{entry.oldValue ?? '—'}</td>
                      <td className="text-small font-medium">{entry.newValue ?? '—'}</td>
                      <td className="text-small">{entry.changedByEmail ?? <span className="text-muted">system</span>}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="flex gap-8" style={{ marginTop: 16, justifyContent: 'center', alignItems: 'center' }}>
          <Btn variant="secondary" size="sm" onClick={() => setPage((p) => Math.max(0, p - 1))} disabled={page === 0}>
            ← Poprzednia
          </Btn>
          <span className="text-small text-muted">
            Strona {page + 1} z {data.totalPages} ({data.totalElements} wpisów)
          </span>
          <Btn variant="secondary" size="sm" onClick={() => setPage((p) => Math.min(data.totalPages - 1, p + 1))} disabled={page >= data.totalPages - 1}>
            Następna →
          </Btn>
        </div>
      )}
    </AppLayout>
  )
}
