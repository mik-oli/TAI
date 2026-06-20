import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useFlats } from '@/hooks/useFlats'
import { useMeters, useMeterReadings, useCreateMeterReading, useDeleteMeterReading, useCreateMeter } from '@/hooks/useMeters'
import { useSortableTable } from '@/hooks/useSortableTable'
import { Btn, LoadingPage, EmptyState, Alert, Modal, ConfirmDialog, SortableTh, formatDate, meterTypeLabel } from '@/components/ui'
import type { CreateMeterReadingRequest, CreateMeterRequest, MeterType, MeterReadingResponse } from '@/types/meter'

const METER_TYPES: MeterType[] = ['ZIMNA_WODA', 'CIEPLA_WODA', 'CIEPLO']
type SortKey = 'id' | 'readingDate' | 'flatLabel' | 'meterType' | 'value'

export default function MeterReadingsPage() {
  const { data: flats } = useFlats()
  const [selectedFlat, setSelectedFlat] = useState<number>(0)
  const [selectedMeter, setSelectedMeter] = useState<number>(0)

  const { data: meters } = useMeters(selectedFlat)

  const { data: readings, isLoading } = useMeterReadings(
    selectedMeter || undefined,
    !selectedMeter && selectedFlat ? selectedFlat : undefined
  )
  const createMutation = useCreateMeterReading()
  const deleteMutation = useDeleteMeterReading()
  const createMeterMutation = useCreateMeter()

  const [showModal, setShowModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)
  const [formFlatId, setFormFlatId] = useState<number>(0)
  const [form, setForm] = useState<CreateMeterReadingRequest>({ meterId: 0, value: 0, readingDate: '' })
  const [formError, setFormError] = useState<string | null>(null)

  const { data: formMeters } = useMeters(formFlatId)

  const [showMeterModal, setShowMeterModal] = useState(false)
  const [meterForm, setMeterForm] = useState<CreateMeterRequest>({ flatId: 0, type: 'ZIMNA_WODA', serialNumber: '' })
  const [meterFormError, setMeterFormError] = useState<string | null>(null)

  const showFlatColumn = selectedFlat === 0
  const showMeterTypeColumn = selectedMeter === 0
  const { sorted: sortedReadings, sortKey, direction, toggleSort } = useSortableTable<MeterReadingResponse, SortKey>(
    readings,
    (item, key) => item[key as keyof MeterReadingResponse] as string | number,
    'id'
  )

  const openCreate = () => {
    setFormFlatId(selectedFlat)
    setForm({ meterId: selectedMeter, value: 0, readingDate: '' })
    setFormError(null)
    setShowModal(true)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!form.meterId) {
      setFormError('Wybierz lokal i licznik.')
      return
    }
    if (!form.readingDate || form.value < 0) {
      setFormError('Uzupełnij wszystkie pola.')
      return
    }
    try {
      await createMutation.mutateAsync(form)
      setShowModal(false)
    } catch (e: any) {
      setFormError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  const openCreateMeter = () => {
    setMeterForm({ flatId: selectedFlat, type: 'ZIMNA_WODA', serialNumber: '' })
    setMeterFormError(null)
    setShowMeterModal(true)
  }

  const handleSaveMeter = async () => {
    setMeterFormError(null)
    if (!meterForm.flatId) {
      setMeterFormError('Wybierz lokal.')
      return
    }
    try {
      await createMeterMutation.mutateAsync({
        ...meterForm,
        serialNumber: meterForm.serialNumber || undefined,
      })
      setShowMeterModal(false)
    } catch (e: any) {
      setMeterFormError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  return (
    <AppLayout
      title="Odczyty liczników"
      actions={
        <div className="flex gap-8">
          <Btn variant="secondary" onClick={openCreateMeter}>+ Nowy licznik</Btn>
          <Btn variant="primary" onClick={openCreate}>+ Dodaj odczyt</Btn>
        </div>
      }
    >
      <div className="filters-bar card" style={{ marginBottom: 16, borderRadius: 'var(--radius-md)', padding: '14px 20px' }}>
        <div className="filter-group">
          <label className="filter-label">Adres lokalu</label>
          <select className="filter-select"
            value={selectedFlat}
            onChange={(e) => { setSelectedFlat(Number(e.target.value)); setSelectedMeter(0) }}>
            <option value={0}>-- wszystkie lokale --</option>
            {(flats ?? []).map((f) => (
              <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber}</option>
            ))}
          </select>
        </div>
        {selectedFlat > 0 && (
          <div className="filter-group">
            <label className="filter-label">Typ licznika</label>
            <select className="filter-select"
              value={selectedMeter}
              onChange={(e) => setSelectedMeter(Number(e.target.value))}>
              <option value={0}>-- wszystkie liczniki tego lokalu --</option>
              {(meters ?? []).map((m) => (
                <option key={m.id} value={m.id}>{meterTypeLabel(m.type)}{m.serialNumber ? ` (${m.serialNumber})` : ''}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {selectedFlat > 0 && (meters ?? []).length === 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <EmptyState message="Ten lokal nie ma jeszcze żadnego licznika. Użyj przycisku „+ Nowy licznik”, aby go dodać." />
        </div>
      )}

      <div className="card">
        {isLoading ? (
          <LoadingPage />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <SortableTh label="ID" sortKey="id" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Data odczytu" sortKey="readingDate" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  {showFlatColumn && <SortableTh label="Adres lokalu" sortKey="flatLabel" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />}
                  {showMeterTypeColumn && <SortableTh label="Typ licznika" sortKey="meterType" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />}
                  <th>Jednostka miary</th>
                  <SortableTh label="Odczyt" sortKey="value" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  <th>Akcje</th>
                </tr>
              </thead>
              <tbody>
                {sortedReadings.length === 0 ? (
                  <tr><td colSpan={7}><EmptyState message="Brak odczytów do wyświetlenia." /></td></tr>
                ) : (
                  sortedReadings.map((r) => (
                    <tr key={r.id}>
                      <td className="text-muted text-small">{r.id}</td>
                      <td>{formatDate(r.readingDate)}</td>
                      {showFlatColumn && <td className="text-small">{r.flatLabel}</td>}
                      {showMeterTypeColumn && <td>{meterTypeLabel(r.meterType)}</td>}
                      <td className="text-muted">m³</td>
                      <td className="text-right font-medium">{Number(r.value).toFixed(3)}</td>
                      <td>
                        <Btn variant="danger" size="sm" onClick={() => setDeleteTarget(r.id)}>Usuń</Btn>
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
          title="Dodaj odczyt licznika"
          onClose={() => setShowModal(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleSave} loading={createMutation.isPending}>Zapisz</Btn>
            </>
          }
        >
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="form-group">
            <label className="form-label">Lokal</label>
            <select className="form-control" value={formFlatId}
              onChange={(e) => {
                const flatId = Number(e.target.value)
                setFormFlatId(flatId)
                setForm((f) => ({ ...f, meterId: 0 }))
              }}>
              <option value={0}>-- wybierz --</option>
              {(flats ?? []).map((f) => (
                <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Licznik</label>
            <select className="form-control" value={form.meterId} disabled={!formFlatId}
              onChange={(e) => setForm((f) => ({ ...f, meterId: Number(e.target.value) }))}>
              <option value={0}>{formFlatId ? '-- wybierz --' : '-- najpierw wybierz lokal --'}</option>
              {(formMeters ?? []).map((m) => (
                <option key={m.id} value={m.id}>{meterTypeLabel(m.type)}{m.serialNumber ? ` (${m.serialNumber})` : ''}</option>
              ))}
            </select>
            {formFlatId > 0 && (formMeters ?? []).length === 0 && (
              <div className="text-small text-muted" style={{ marginTop: 4 }}>
                Ten lokal nie ma jeszcze żadnego licznika. Użyj przycisku „+ Nowy licznik”.
              </div>
            )}
          </div>
          <div className="form-group">
            <label className="form-label">Data odczytu</label>
            <input className="form-control" type="date" value={form.readingDate}
              onChange={(e) => setForm((f) => ({ ...f, readingDate: e.target.value }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Wartość odczytu (m³)</label>
            <input className="form-control" type="number" step="0.001" min="0"
              value={form.value || ''}
              onChange={(e) => setForm((f) => ({ ...f, value: parseFloat(e.target.value) || 0 }))} />
            <div className="text-small text-muted" style={{ marginTop: 4 }}>
              Nowa wartość nie może być mniejsza niż poprzedni odczyt tego licznika.
            </div>
          </div>
        </Modal>
      )}

      {showMeterModal && (
        <Modal
          title="Dodaj nowy licznik"
          onClose={() => setShowMeterModal(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowMeterModal(false)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleSaveMeter} loading={createMeterMutation.isPending}>Zapisz</Btn>
            </>
          }
        >
          {meterFormError && <Alert variant="error">{meterFormError}</Alert>}
          <div className="form-group">
            <label className="form-label">Lokal</label>
            <select className="form-control" value={meterForm.flatId}
              onChange={(e) => setMeterForm((f) => ({ ...f, flatId: Number(e.target.value) }))}>
              <option value={0}>-- wybierz --</option>
              {(flats ?? []).map((f) => (
                <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Typ licznika</label>
            <select className="form-control" value={meterForm.type}
              onChange={(e) => setMeterForm((f) => ({ ...f, type: e.target.value as MeterType }))}>
              {METER_TYPES.map((t) => <option key={t} value={t}>{meterTypeLabel(t)}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Numer seryjny (opcjonalnie)</label>
            <input className="form-control" value={meterForm.serialNumber ?? ''}
              onChange={(e) => setMeterForm((f) => ({ ...f, serialNumber: e.target.value }))} />
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message="Czy na pewno chcesz usunąć ten odczyt?"
          onConfirm={async () => { await deleteMutation.mutateAsync(deleteTarget); setDeleteTarget(null) }}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMutation.isPending}
        />
      )}
    </AppLayout>
  )
}
