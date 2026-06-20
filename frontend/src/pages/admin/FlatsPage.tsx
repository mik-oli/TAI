import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useFlats, useCreateFlat, useUpdateFlat, useDeleteFlat } from '@/hooks/useFlats'
import { useOwners } from '@/hooks/useOwners'
import { useSortableTable } from '@/hooks/useSortableTable'
import { flatApi } from '@/api/flatApi'
import { Btn, LoadingPage, EmptyState, Alert, Modal, ConfirmDialog, SortableTh } from '@/components/ui'
import type { CreateFlatRequest, FlatSummaryResponse } from '@/types/flat'

const EMPTY: CreateFlatRequest = { buildingNumber: '', flatNumber: '', areaM2: 0, ownerId: 0 }
type SortKey = 'id' | 'buildingNumber' | 'flatNumber' | 'ownerFullName' | 'areaM2'

export default function FlatsPage() {
  const { data: flats, isLoading } = useFlats()
  const { data: owners } = useOwners()
  const createMutation = useCreateFlat()
  const [editingId, setEditingId] = useState<number | null>(null)
  const updateMutation = useUpdateFlat(editingId ?? 0)
  const deleteMutation = useDeleteFlat()

  const [showModal, setShowModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)
  const [form, setForm] = useState<CreateFlatRequest>(EMPTY)
  const [formError, setFormError] = useState<string | null>(null)
  const [filterBuilding, setFilterBuilding] = useState('')

  const buildings = [...new Set(flats?.map((f) => f.buildingNumber) ?? [])].sort()
  const filtered = (flats ?? [])
    .filter((f) => !filterBuilding || f.buildingNumber === filterBuilding)

  const { sorted: sortedFlats, sortKey, direction, toggleSort } = useSortableTable<FlatSummaryResponse, SortKey>(
    filtered,
    (item, key) => item[key as keyof FlatSummaryResponse] as string | number,
    'id'
  )

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY)
    setFormError(null)
    setShowModal(true)
  }

  const openEdit = async (id: number) => {
    const summary = flats?.find((f) => f.id === id)
    if (!summary) return
    const full = await flatApi.getById(id)
    setEditingId(id)
    setForm({
      buildingNumber: full.buildingNumber,
      flatNumber: full.flatNumber,
      areaM2: full.areaM2,
      ownerId: full.owner.id,
    })
    setFormError(null)
    setShowModal(true)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!form.buildingNumber || !form.flatNumber || form.areaM2 <= 0 || !form.ownerId) {
      setFormError('Wypełnij wszystkie pola.')
      return
    }
    try {
      if (editingId) {
        await updateMutation.mutateAsync(form)
      } else {
        await createMutation.mutateAsync(form)
      }
      setShowModal(false)
    } catch (e: any) {
      const msg = e?.response?.data?.message ?? 'Wystąpił błąd.'
      setFormError(msg)
    }
  }

  return (
    <AppLayout
      title="Lokale"
      actions={<Btn variant="primary" onClick={openCreate}>+ Dodaj</Btn>}
    >
      <div className="card">
        <div className="toolbar">
          <div className="filters-bar" style={{ padding: 0, background: 'transparent', border: 'none' }}>
            <div className="filter-group">
              <label className="filter-label">Budynek</label>
              <select
                className="filter-select"
                value={filterBuilding}
                onChange={(e) => setFilterBuilding(e.target.value)}
              >
                <option value="">Wszystkie budynki</option>
                {buildings.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {isLoading ? (
          <LoadingPage />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <SortableTh label="ID" sortKey="id" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Nr budynku" sortKey="buildingNumber" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Nr lokalu" sortKey="flatNumber" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Imię i nazwisko lokatora" sortKey="ownerFullName" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Powierzchnia (m²)" sortKey="areaM2" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  <th>Status</th>
                  <th>Akcje</th>
                </tr>
              </thead>
              <tbody>
                {sortedFlats.length === 0 ? (
                  <tr><td colSpan={7}><EmptyState message="Brak lokali." /></td></tr>
                ) : (
                  sortedFlats.map((f) => (
                    <tr key={f.id}>
                      <td className="text-muted text-small">{f.id}</td>
                      <td>{f.buildingNumber}</td>
                      <td className="font-medium">{f.flatNumber}</td>
                      <td>{f.ownerFullName}</td>
                      <td className="text-right">{Number(f.areaM2).toFixed(2)}</td>
                      <td><span className="badge badge-green">Aktywny</span></td>
                      <td>
                        <div className="flex gap-8">
                          <Btn variant="ghost" size="sm" onClick={() => openEdit(f.id)}>✎ Edytuj</Btn>
                          <Btn variant="danger" size="sm" onClick={() => setDeleteTarget(f.id)}>Usuń</Btn>
                        </div>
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
          title={editingId ? 'Edytuj lokal' : 'Dodaj lokal'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleSave} loading={createMutation.isPending || updateMutation.isPending}>
                Zapisz
              </Btn>
            </>
          }
        >
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Nr budynku</label>
              <input className="form-control" value={form.buildingNumber}
                onChange={(e) => setForm((f) => ({ ...f, buildingNumber: e.target.value }))} />
            </div>
            <div className="form-group">
              <label className="form-label">Nr lokalu</label>
              <input className="form-control" value={form.flatNumber}
                onChange={(e) => setForm((f) => ({ ...f, flatNumber: e.target.value }))} />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Powierzchnia (m²)</label>
            <input className="form-control" type="number" step="0.01" min="0.01"
              value={form.areaM2 || ''}
              onChange={(e) => setForm((f) => ({ ...f, areaM2: parseFloat(e.target.value) || 0 }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Lokator</label>
            <select className="form-control"
              value={form.ownerId || ''}
              onChange={(e) => setForm((f) => ({ ...f, ownerId: Number(e.target.value) }))}>
              <option value="">-- wybierz --</option>
              {(owners ?? []).map((o) => (
                <option key={o.id} value={o.id}>{o.firstName} {o.lastName}</option>
              ))}
            </select>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message="Czy na pewno chcesz usunąć ten lokal?"
          onConfirm={async () => { await deleteMutation.mutateAsync(deleteTarget); setDeleteTarget(null) }}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMutation.isPending}
        />
      )}
    </AppLayout>
  )
}
