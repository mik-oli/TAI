import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useFlats } from '@/hooks/useFlats'
import { useCharges, useCreateCharge, useApplyCorrection, useGenerateAnnualCharges } from '@/hooks/useCharges'
import { useSortableTable } from '@/hooks/useSortableTable'
import { Btn, LoadingPage, EmptyState, Alert, Modal, Amount, SortableTh, chargeTypeLabel, formatPeriod } from '@/components/ui'
import type { CreateChargeRequest, CorrectChargeRequest } from '@/types/charge'
import type { ChargeResponse } from '@/types/charge'
import { CHARGE_TYPES } from '@/types/rate'
import type { ChargeType } from '@/types/rate'

type SortKey = 'id' | 'flatLabel' | 'periodFrom' | 'month' | 'year' | 'dueDate' | 'type' | 'amount' | 'manualCorrection' | 'amountDue'

function chargeAccessor(item: ChargeResponse, key: string): string | number | null {
  switch (key) {
    case 'month':
      return new Date(item.periodFrom).getMonth()
    case 'year':
      return new Date(item.periodFrom).getFullYear()
    case 'dueDate':
      // Payment due date is the 10th of the charge's period-from month, matching what's displayed
      return new Date(item.periodFrom).getTime()
    case 'amount':
      return -item.amount
    case 'manualCorrection':
      return item.manualCorrection ? -item.manualCorrection : null
    case 'amountDue':
      return -item.amountDue
    default:
      return item[key as keyof ChargeResponse] as string | number
  }
}

export default function ChargesPage() {
  const { data: flats } = useFlats()
  const [selectedFlat, setSelectedFlat] = useState<number>(0)
  const [selectedType, setSelectedType] = useState<ChargeType | ''>('')
  const { data: chargesRaw, isLoading } = useCharges(selectedFlat)
  const filteredCharges = selectedType ? (chargesRaw ?? []).filter((c) => c.type === selectedType) : chargesRaw
  const { sorted: charges, sortKey, direction, toggleSort } = useSortableTable<ChargeResponse, SortKey>(
    filteredCharges,
    (item, key) => chargeAccessor(item, key),
    'month',
    'asc',
    (item) => item.flatLabel
  )
  const createMutation = useCreateCharge()
  const generateMutation = useGenerateAnnualCharges()
  const [editingId, setEditingId] = useState<number | null>(null)
  const correctionMutation = useApplyCorrection(editingId ?? 0)

  const [showCreate, setShowCreate] = useState(false)
  const [showCorrect, setShowCorrect] = useState(false)
  const [showGenerate, setShowGenerate] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const [generateResult, setGenerateResult] = useState<{ chargesCreated: number; skippedPeriods: string[] } | null>(null)

  const [createForm, setCreateForm] = useState<CreateChargeRequest>({
    flatId: 0, type: 'UTRZYMANIE', periodFrom: '', periodTo: ''
  })
  const [correctForm, setCorrectForm] = useState<CorrectChargeRequest>({ manualCorrection: 0 })
  const [year, setYear] = useState(new Date().getFullYear())
  const [month, setMonth] = useState(0) // 0 = cały rok

  const handleCreate = async () => {
    setFormError(null)
    if (!createForm.periodFrom || !createForm.periodTo || !createForm.flatId) {
      setFormError('Uzupełnij wszystkie pola.')
      return
    }
    try {
      await createMutation.mutateAsync({ ...createForm, flatId: selectedFlat || createForm.flatId })
      setShowCreate(false)
    } catch (e: any) {
      setFormError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  const handleCorrect = async () => {
    setFormError(null)
    if (!editingId) return
    try {
      await correctionMutation.mutateAsync(correctForm)
      setShowCorrect(false)
    } catch (e: any) {
      setFormError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  const handleGenerate = async () => {
    setFormError(null)
    setGenerateResult(null)
    try {
      const result = await generateMutation.mutateAsync({ year, month: month || undefined })
      setGenerateResult(result)
    } catch (e: any) {
      setFormError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  return (
    <AppLayout
      title="Naliczenie opłat"
      actions={
        <div className="flex gap-8">
          <Btn variant="secondary" onClick={() => { setShowGenerate(true); setFormError(null); setGenerateResult(null); setMonth(0) }}>
            Naliczenie zbiorcze
          </Btn>
          <Btn variant="primary" onClick={() => { setShowCreate(true); setFormError(null); setCreateForm({ flatId: selectedFlat, type: 'UTRZYMANIE', periodFrom: '', periodTo: '' }) }}>
            + Dodaj
          </Btn>
        </div>
      }
    >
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
          <label className="filter-label">Kategoria</label>
          <select className="filter-select" value={selectedType}
            onChange={(e) => setSelectedType(e.target.value as ChargeType | '')}>
            <option value="">-- wszystkie kategorie --</option>
            {CHARGE_TYPES.map((t) => <option key={t} value={t}>{chargeTypeLabel(t)}</option>)}
          </select>
        </div>
      </div>

      <div className="card">
        {isLoading ? <LoadingPage /> : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {selectedFlat === 0 && <SortableTh label="Lokal" sortKey="flatLabel" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />}
                  <SortableTh label="Data naliczenia" sortKey="periodFrom" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Typ naliczenia" sortKey="type" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Rok" sortKey="year" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Miesiąc" sortKey="month" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Termin płatności" sortKey="dueDate" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Naliczenie bazowe" sortKey="amount" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  <SortableTh label="Korekta" sortKey="manualCorrection" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  <SortableTh label="Do zapłaty" sortKey="amountDue" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} align="right" />
                  <th>Akcje</th>
                </tr>
              </thead>
              <tbody>
                {(charges ?? []).length === 0 ? (
                  <tr><td colSpan={selectedFlat === 0 ? 10 : 9}><EmptyState message="Brak naliczeń do wyświetlenia." /></td></tr>
                ) : (
                  (charges ?? []).map((c) => (
                    <tr key={c.id}>
                      {selectedFlat === 0 && <td className="text-small">{c.flatLabel}</td>}
                      <td>{formatPeriod(c.periodFrom, c.periodTo)}</td>
                      <td className="font-medium">{chargeTypeLabel(c.type)}</td>
                      <td>{new Date(c.periodFrom).getFullYear()}</td>
                      <td>{new Date(c.periodFrom).toLocaleString('pl-PL', { month: 'long' })}</td>
                      <td className="text-small text-muted">10 {new Date(c.periodTo).toLocaleString('pl-PL', { month: 'long', year: 'numeric' })}</td>
                      <td className="text-right"><Amount value={-c.amount} /></td>
                      <td className="text-right">
                        {c.manualCorrection ? <Amount value={-c.manualCorrection} /> : <span className="text-muted">—</span>}
                      </td>
                      <td className="text-right"><Amount value={-c.amountDue} /></td>
                      <td>
                        <Btn variant="ghost" size="sm" onClick={() => {
                          setEditingId(c.id)
                          setCorrectForm({ manualCorrection: 0 })
                          setFormError(null)
                          setShowCorrect(true)
                        }}>
                          ✎ Korekta
                        </Btn>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create modal */}
      {showCreate && (
        <Modal title="Naliczenie indywidualne" onClose={() => setShowCreate(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowCreate(false)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleCreate} loading={createMutation.isPending}>Wykonaj naliczenie</Btn>
            </>
          }>
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="form-group">
            <label className="form-label">Lokal</label>
            <select className="form-control" value={createForm.flatId}
              onChange={(e) => setCreateForm((f) => ({ ...f, flatId: Number(e.target.value) }))}>
              <option value={0}>-- wybierz --</option>
              {(flats ?? []).map((f) => (
                <option key={f.id} value={f.id}>{f.buildingNumber} m. {f.flatNumber}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Typ naliczenia</label>
            <select className="form-control" value={createForm.type}
              onChange={(e) => setCreateForm((f) => ({ ...f, type: e.target.value as any }))}>
              {CHARGE_TYPES.map((t) => <option key={t} value={t}>{chargeTypeLabel(t)}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Rok</label>
              <select className="form-control" value={createForm.periodFrom?.split('-')[0] ?? ''}
                onChange={(e) => {
                  const y = e.target.value
                  setCreateForm((f) => ({
                    ...f,
                    periodFrom: `${y}-01-01`,
                    periodTo: `${y}-12-31`
                  }))
                }}>
                <option value="">-- wybierz --</option>
                {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Miesiąc</label>
              <select className="form-control"
                value={createForm.periodFrom?.split('-')[1] ?? ''}
                onChange={(e) => {
                  const m = e.target.value.padStart(2, '0')
                  const y = createForm.periodFrom?.split('-')[0] ?? new Date().getFullYear()
                  const lastDay = new Date(Number(y), Number(m), 0).getDate()
                  setCreateForm((f) => ({
                    ...f,
                    periodFrom: `${y}-${m}-01`,
                    periodTo: `${y}-${m}-${lastDay}`
                  }))
                }}>
                <option value="">-- wybierz --</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                  <option key={m} value={String(m).padStart(2, '0')}>
                    {new Date(2024, m - 1).toLocaleString('pl-PL', { month: 'long' })}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Modal>
      )}

      {/* Correction modal */}
      {showCorrect && (
        <Modal title="Korekta naliczenia" onClose={() => setShowCorrect(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowCorrect(false)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleCorrect} loading={correctionMutation.isPending}>Zastosuj korektę</Btn>
            </>
          }>
          {formError && <Alert variant="error">{formError}</Alert>}
          <Alert variant="info">Korekta zostanie dodana do już istniejących korekt tego naliczenia (kolejne korekty się sumują).</Alert>
          <div className="form-group mt-16">
            <label className="form-label">Korekta (wartość dodatnia = dopłata, ujemna = rabat)</label>
            <input className="form-control" type="number" step="0.01"
              value={correctForm.manualCorrection || ''}
              onChange={(e) => setCorrectForm((f) => ({ ...f, manualCorrection: parseFloat(e.target.value) || 0 }))} />
          </div>
          <div className="form-group">
            <label className="form-label">Opis</label>
            <input className="form-control" value={correctForm.description ?? ''}
              onChange={(e) => setCorrectForm((f) => ({ ...f, description: e.target.value }))} />
          </div>
        </Modal>
      )}

      {/* Generate annual modal */}
      {showGenerate && (
        <Modal title="Naliczenie zbiorcze" onClose={() => setShowGenerate(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowGenerate(false)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleGenerate} loading={generateMutation.isPending}>Wykonaj naliczenie</Btn>
            </>
          }>
          {formError && <Alert variant="error">{formError}</Alert>}
          {generateResult && (
            <Alert variant={generateResult.skippedPeriods.length > 0 ? 'info' : 'success'}>
              Utworzono {generateResult.chargesCreated} {generateResult.chargesCreated === 1 ? 'naliczenie' : 'naliczeń'}.
              {generateResult.skippedPeriods.length > 0 && (
                <>
                  {' '}Pominięto z powodu braku obowiązującej stawki: {generateResult.skippedPeriods.join(', ')}.
                </>
              )}
            </Alert>
          )}
          <Alert variant="info">Naliczenie zostanie wykonane dla wszystkich lokali za wybrany okres.</Alert>
          <div className="form-group mt-16">
            <label className="form-label">Rok</label>
            <select className="form-control" value={year} onChange={(e) => setYear(Number(e.target.value))}>
              {[2023, 2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Miesiąc</label>
            <select className="form-control" value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              <option value={0}>-- cały rok --</option>
              {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                <option key={m} value={m}>
                  {new Date(2000, m - 1, 1).toLocaleString('pl-PL', { month: 'long' })}
                </option>
              ))}
            </select>
          </div>
        </Modal>
      )}
    </AppLayout>
  )
}
