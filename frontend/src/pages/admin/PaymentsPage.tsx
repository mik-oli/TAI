import { useState, useRef } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useFlats } from '@/hooks/useFlats'
import {
  usePayments, useUnassignedPayments, useCreatePayment,
  useAssignPayment, useDeletePayment, useImportPaymentsCsv
} from '@/hooks/usePayments'
import { useSortableTable } from '@/hooks/useSortableTable'
import {
  Btn, LoadingPage, EmptyState, Alert, Modal, ConfirmDialog,
  Amount, PaymentStatusBadge, SortableTh, formatDate
} from '@/components/ui'
import type { CreatePaymentRequest, PaymentResponse } from '@/types/payment'

type Mode = 'import' | 'manual' | 'correct'
type SortKey = 'paymentDate' | 'flatLabel' | 'amount' | 'status'

export default function PaymentsPage() {
  const { data: flats } = useFlats()
  const { data: allPayments, isLoading } = usePayments()
  const { data: unassigned } = useUnassignedPayments()
  const deleteMutation = useDeletePayment()
  const importMutation = useImportPaymentsCsv()
  const createMutation = useCreatePayment()

  const [editingId, setEditingId] = useState<number | null>(null)
  const assignMutation = useAssignPayment(editingId ?? 0)

  const { sorted: sortedPayments, sortKey, direction, toggleSort } = useSortableTable<PaymentResponse, SortKey>(
    allPayments,
    (item, key) => item[key as keyof PaymentResponse] as string | number,
    'paymentDate',
    'desc'
  )

  const [showModal, setShowModal] = useState(false)
  const [mode, setMode] = useState<Mode>('manual')
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [assignFlatId, setAssignFlatId] = useState<number>(0)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState<CreatePaymentRequest>({ amount: 0, paymentDate: '' })

  const openManual = () => {
    setMode('manual'); setForm({ amount: 0, paymentDate: '' }); setEditingId(null)
    setFormError(null); setShowModal(true)
  }

  const handleCreate = async () => {
    setFormError(null)
    if (!form.paymentDate || form.amount <= 0) { setFormError('Uzupełnij wszystkie pola.'); return }
    try {
      await createMutation.mutateAsync(form)
      setShowModal(false)
    } catch (e: any) { setFormError(e?.response?.data?.message ?? 'Błąd.') }
  }

  const handleAssign = async () => {
    setFormError(null)
    if (!editingId || !assignFlatId) { setFormError('Wybierz lokal.'); return }
    try {
      await assignMutation.mutateAsync({ flatId: assignFlatId })
      setShowModal(false)
    } catch (e: any) { setFormError(e?.response?.data?.message ?? 'Błąd.') }
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      await importMutation.mutateAsync(file)
    } catch { }
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteMutation.mutateAsync(deleteTarget)
    setDeleteTarget(null)
  }

  return (
    <AppLayout
      title="Wpłaty"
      actions={
        <div className="flex gap-8">
          <input ref={fileInputRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={handleImport} />
          <Btn variant="secondary" onClick={() => fileInputRef.current?.click()} loading={importMutation.isPending}>
            Import CSV
          </Btn>
          <Btn variant="primary" onClick={openManual}>+ Dodaj</Btn>
        </div>
      }
    >
      {(unassigned ?? []).length > 0 && (
        <Alert variant="info">
          Masz {unassigned?.length} nieprzypisanych wpłat. Przypisz je do lokali.
        </Alert>
      )}

      <div className="card">
        {isLoading ? <LoadingPage /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <SortableTh label="Data wpłaty" sortKey="paymentDate" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Lokal" sortKey="flatLabel" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Kwota" sortKey="amount" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  <SortableTh label="Status" sortKey="status" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <th>Tytuł przelewu</th>
                  <th>Akcje</th>
                </tr>
              </thead>
              <tbody>
                {sortedPayments.length === 0 ? (
                  <tr><td colSpan={6}><EmptyState message="Brak wpłat." /></td></tr>
                ) : (
                  sortedPayments.map((p) => (
                    <tr key={p.id}>
                      <td>{formatDate(p.paymentDate)}</td>
                      <td className="text-small">{p.flatLabel ?? <span className="text-muted">—</span>}</td>
                      <td className="text-right"><Amount value={p.amount} /></td>
                      <td><PaymentStatusBadge status={p.status} /></td>
                      <td className="text-small text-muted">{p.transferTitle ?? '—'}</td>
                      <td>
                        <div className="flex gap-8">
                          {p.status === 'NIEPRZYPISANA' && (
                            <Btn variant="ghost" size="sm" onClick={() => {
                              setEditingId(p.id); setMode('correct')
                              setAssignFlatId(0); setFormError(null); setShowModal(true)
                            }}>
                              Przypisz
                            </Btn>
                          )}
                          {p.status === 'NIEPRZYPISANA' && (
                            <Btn variant="danger" size="sm" onClick={() => setDeleteTarget(p.id)}>Usuń</Btn>
                          )}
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
          title={mode === 'manual' ? 'Manualna rejestracja wpłaty' : 'Przypisz wpłatę do lokalu'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Anuluj</Btn>
              <Btn
                variant="primary"
                onClick={mode === 'correct' ? handleAssign : handleCreate}
                loading={createMutation.isPending || assignMutation.isPending}
              >
                {mode === 'correct' ? 'Zarejestruj wpłatę' : 'Zarejestruj wpłatę'}
              </Btn>
            </>
          }
        >
          {formError && <Alert variant="error">{formError}</Alert>}
          {mode === 'manual' ? (
            <>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Data wpłaty</label>
                  <input className="form-control" type="date" value={form.paymentDate}
                    onChange={(e) => setForm((f) => ({ ...f, paymentDate: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Kwota</label>
                  <input className="form-control" type="number" step="0.01" min="0.01"
                    value={form.amount || ''}
                    onChange={(e) => setForm((f) => ({ ...f, amount: parseFloat(e.target.value) || 0 }))} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">ID lokalu (opcjonalne)</label>
                <select className="form-control"
                  value={form.flatId ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, flatId: e.target.value ? Number(e.target.value) : undefined }))}>
                  <option value="">-- wpłata nieprzypisana --</option>
                  {(flats ?? []).map((f) => (
                    <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber} — {f.ownerFullName}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Tytuł przelewu</label>
                <input className="form-control" value={form.transferTitle ?? ''}
                  onChange={(e) => setForm((f) => ({ ...f, transferTitle: e.target.value }))} />
              </div>
            </>
          ) : (
            <div className="form-group">
              <label className="form-label">Przypisz do lokalu</label>
              <select className="form-control" value={assignFlatId}
                onChange={(e) => setAssignFlatId(Number(e.target.value))}>
                <option value={0}>-- wybierz lokal --</option>
                {(flats ?? []).map((f) => (
                  <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber} — {f.ownerFullName}</option>
                ))}
              </select>
            </div>
          )}
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message="Czy na pewno chcesz usunąć tę wpłatę?"
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMutation.isPending}
        />
      )}
    </AppLayout>
  )
}
