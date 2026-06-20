import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useRates, useCreateRate, useUpdateRate } from '@/hooks/useRates'
import { useSortableTable } from '@/hooks/useSortableTable'
import { Btn, LoadingPage, EmptyState, Alert, Modal, SortableTh, chargeTypeLabel } from '@/components/ui'
import type { CreateRateRequest, RateResponse } from '@/types/rate'
import { CHARGE_TYPES } from '@/types/rate'

const EMPTY: CreateRateRequest = { type: 'UTRZYMANIE', value: 0, validFrom: '' }

type SortKey = 'id' | 'type' | 'value' | 'validFrom'

export default function RatesPage() {
  const { data: rates, isLoading } = useRates()
  const createMutation = useCreateRate()
  const [editingId, setEditingId] = useState<number | null>(null)
  const updateMutation = useUpdateRate(editingId ?? 0)
  const [showModal, setShowModal] = useState(false)
  const [form, setForm] = useState<CreateRateRequest>(EMPTY)
  const [formError, setFormError] = useState<string | null>(null)

  const { sorted: sortedRates, sortKey, direction, toggleSort } = useSortableTable<RateResponse, SortKey>(
    rates,
    (item, key) => item[key as keyof RateResponse] as string | number,
    'id'
  )

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY)
    setFormError(null)
    setShowModal(true)
  }

  const openEdit = (r: RateResponse) => {
    setEditingId(r.id)
    setForm({ type: r.type, value: r.value, validFrom: r.validFrom, validTo: r.validTo ?? undefined })
    setFormError(null)
    setShowModal(true)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!form.validFrom || form.value <= 0) {
      setFormError('Uzupełnij wszystkie pola.')
      return
    }
    try {
      if (editingId) {
        await updateMutation.mutateAsync(form)
      } else {
        await createMutation.mutateAsync(form)
      }
      setShowModal(false)
      setForm(EMPTY)
    } catch (e: any) {
      setFormError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  const unitLabel = (type: string) => {
    if (['UTRZYMANIE', 'FUNDUSZ_REMONTOWY'].includes(type)) return 'zł/m²'
    return 'zł/m³'
  }

  return (
    <AppLayout
      title="Stawki"
      actions={<Btn variant="primary" onClick={openCreate}>+ Dodaj</Btn>}
    >
      <div className="card">
        {isLoading ? <LoadingPage /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <SortableTh label="ID" sortKey="id" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Rodzaj stawki" sortKey="type" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <th>Jednostka miary</th>
                  <SortableTh label="Stawka" sortKey="value" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  <th>Rok</th>
                  <SortableTh label="Miesiąc od" sortKey="validFrom" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <th>Miesiąc do</th>
                  <th>Akcje</th>
                </tr>
              </thead>
              <tbody>
                {sortedRates.length === 0 ? (
                  <tr><td colSpan={8}><EmptyState message="Brak stawek." /></td></tr>
                ) : (
                  sortedRates.map((r) => (
                    <tr key={r.id}>
                      <td className="text-muted text-small">{r.id}</td>
                      <td className="font-medium">{chargeTypeLabel(r.type)}</td>
                      <td className="text-muted">{unitLabel(r.type)}</td>
                      <td className="text-right font-medium">{Number(r.value).toFixed(4)}</td>
                      <td>{r.validFrom?.split('-')[0]}</td>
                      <td>{r.validFrom ? new Date(r.validFrom).toLocaleString('pl-PL', { month: 'long' }) : '—'}</td>
                      <td>{r.validTo ? new Date(r.validTo).toLocaleString('pl-PL', { month: 'long', year: 'numeric' }) : <span className="text-muted">—</span>}</td>
                      <td>
                        <Btn variant="ghost" size="sm" onClick={() => openEdit(r)}>✎ Edytuj</Btn>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          title={editingId ? 'Edytuj stawkę' : 'Dodaj stawkę'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleSave} loading={createMutation.isPending || updateMutation.isPending}>Zapisz</Btn>
            </>
          }
        >
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="form-group">
            <label className="form-label">Rodzaj stawki</label>
            <select className="form-control" value={form.type}
              onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as any }))}>
              {CHARGE_TYPES.map((t) => (
                <option key={t} value={t}>{chargeTypeLabel(t)}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Stawka ({unitLabel(form.type)})</label>
            <input className="form-control" type="number" step="0.0001" min="0.0001"
              value={form.value || ''}
              onChange={(e) => setForm((f) => ({ ...f, value: parseFloat(e.target.value) || 0 }))} />
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Obowiązuje od</label>
              <input className="form-control" type="date" value={form.validFrom}
                onChange={(e) => setForm((f) => ({ ...f, validFrom: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Obowiązuje do (opcjonalne)</label>
              <input className="form-control" type="date" value={form.validTo ?? ''}
                onChange={(e) => setForm((f) => ({ ...f, validTo: e.target.value || undefined }))} />
            </div>
          </div>
          <Alert variant="info">
            Stawki tego samego rodzaju nie mogą się nakładać ani mieć przerw. Jeśli istnieje aktualnie
            obowiązująca stawka tego rodzaju, zostanie automatycznie zamknięta dzień przed nową datą początkową.
          </Alert>
        </Modal>
      )}
    </AppLayout>
  )
}
