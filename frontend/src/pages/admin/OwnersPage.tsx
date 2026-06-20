import { useState } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useOwners, useCreateOwner, useUpdateOwner, useDeleteOwner } from '@/hooks/useOwners'
import { useUsers, useCreateUser, useActivateUser, useDeactivateUser } from '@/hooks/useUsers'
import { useSortableTable } from '@/hooks/useSortableTable'
import {
  Btn, LoadingPage, EmptyState, Alert, Modal, ConfirmDialog, SortableTh,
} from '@/components/ui'
import type { OwnerSummaryResponse } from '@/types/owner'

interface OwnerForm { firstName: string; lastName: string; phone: string }
const EMPTY: OwnerForm = { firstName: '', lastName: '', phone: '' }
const PHONE_REGEX = /^\d{9}$/

interface AccountForm { email: string; password: string }
const EMPTY_ACCOUNT: AccountForm = { email: '', password: '' }

type SortKey = 'id' | 'lastName' | 'payerCode'

export default function OwnersPage() {
  const [search, setSearch] = useState('')
  const { data: owners, isLoading } = useOwners(search || undefined)
  const { data: users } = useUsers()
  const createMutation = useCreateOwner()
  const [editingId, setEditingId] = useState<number | null>(null)
  const updateMutation = useUpdateOwner(editingId ?? 0)
  const deleteMutation = useDeleteOwner()
  const createUserMutation = useCreateUser()
  const activateMutation = useActivateUser()
  const deactivateMutation = useDeactivateUser()

  const { sorted: sortedOwners, sortKey, direction, toggleSort } = useSortableTable<OwnerSummaryResponse, SortKey>(
    owners,
    (item, key) => item[key as keyof OwnerSummaryResponse] as string | number,
    'id'
  )

  const [showModal, setShowModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<number | null>(null)
  const [form, setForm] = useState<OwnerForm>(EMPTY)
  const [formError, setFormError] = useState<string | null>(null)

  const [accountOwnerId, setAccountOwnerId] = useState<number | null>(null)
  const [accountForm, setAccountForm] = useState<AccountForm>(EMPTY_ACCOUNT)
  const [accountError, setAccountError] = useState<string | null>(null)

  const userForOwner = (ownerId: number) => (users ?? []).find((u) => u.ownerId === ownerId)

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY)
    setFormError(null)
    setShowModal(true)
  }

  const openEdit = (id: number, firstName: string, lastName: string, phone: string | null) => {
    setEditingId(id)
    setForm({ firstName, lastName, phone: phone ?? '' })
    setFormError(null)
    setShowModal(true)
  }

  const handleSave = async () => {
    setFormError(null)
    if (!form.firstName.trim() || !form.lastName.trim()) {
      setFormError('Imię i nazwisko są wymagane.')
      return
    }
    const normalizedPhone = form.phone.replace(/\s+/g, '')
    if (normalizedPhone && !PHONE_REGEX.test(normalizedPhone)) {
      setFormError('Numer telefonu musi składać się z 9 cyfr.')
      return
    }
    const payload = { ...form, phone: normalizedPhone }
    try {
      if (editingId) {
        await updateMutation.mutateAsync(payload)
      } else {
        await createMutation.mutateAsync(payload)
      }
      setShowModal(false)
    } catch {
      setFormError('Wystąpił błąd. Spróbuj ponownie.')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteMutation.mutateAsync(deleteTarget)
    setDeleteTarget(null)
  }

  const openCreateAccount = (ownerId: number) => {
    setAccountOwnerId(ownerId)
    setAccountForm(EMPTY_ACCOUNT)
    setAccountError(null)
  }

  const handleCreateAccount = async () => {
    setAccountError(null)
    if (!accountForm.email.trim() || !accountForm.password.trim()) {
      setAccountError('E-mail i hasło są wymagane.')
      return
    }
    if (accountForm.password.length < 8) {
      setAccountError('Hasło musi mieć co najmniej 8 znaków.')
      return
    }
    try {
      await createUserMutation.mutateAsync({
        email: accountForm.email,
        password: accountForm.password,
        role: 'WLASCICIEL',
        ownerId: accountOwnerId ?? undefined,
      })
      setAccountOwnerId(null)
    } catch (e: any) {
      setAccountError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  return (
    <AppLayout
      title="Lokatorzy"
      actions={<Btn variant="primary" onClick={openCreate}>+ Dodaj</Btn>}
    >
      <div className="card">
        <div className="toolbar">
          <div className="search-input">
            <span>🔍</span>
            <input
              placeholder="Szukaj lokatorów…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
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
                  <SortableTh label="Imię i nazwisko" sortKey="lastName" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <SortableTh label="Kod płatnika" sortKey="payerCode" activeKey={sortKey} direction={direction} onSort={(k) => toggleSort(k as SortKey)} />
                  <th>Konto logowania</th>
                  <th>Akcje</th>
                </tr>
              </thead>
              <tbody>
                {sortedOwners.length === 0 ? (
                  <tr>
                    <td colSpan={5}><EmptyState message="Brak lokatorów." /></td>
                  </tr>
                ) : (
                  sortedOwners.map((o) => {
                    const account = userForOwner(o.id)
                    return (
                      <tr key={o.id}>
                        <td className="text-muted text-small">{o.id}</td>
                        <td className="font-medium">{o.firstName} {o.lastName}</td>
                        <td className="text-mono text-small">{o.payerCode}</td>
                        <td>
                          {account ? (
                            <span className={`badge ${account.active ? 'badge-green' : 'badge-gray'}`}>
                              {account.active ? 'Aktywne' : 'Zablokowane'}
                            </span>
                          ) : (
                            <span className="badge badge-gray">Brak konta</span>
                          )}
                        </td>
                        <td>
                          <div className="flex gap-8">
                            <Btn variant="ghost" size="sm" onClick={() => openEdit(o.id, o.firstName, o.lastName, o.phone)}>
                              ✎ Edytuj
                            </Btn>
                            {!account ? (
                              <Btn variant="secondary" size="sm" onClick={() => openCreateAccount(o.id)}>
                                Utwórz konto
                              </Btn>
                            ) : account.active ? (
                              <Btn variant="secondary" size="sm" onClick={() => deactivateMutation.mutate(account.id)}>
                                Zablokuj konto
                              </Btn>
                            ) : (
                              <Btn variant="secondary" size="sm" onClick={() => activateMutation.mutate(account.id)}>
                                Aktywuj konto
                              </Btn>
                            )}
                            <Btn variant="danger" size="sm" onClick={() => setDeleteTarget(o.id)}>
                              Usuń
                            </Btn>
                          </div>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showModal && (
        <Modal
          title={editingId ? 'Edytuj lokatora' : 'Dodaj lokatora'}
          onClose={() => setShowModal(false)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setShowModal(false)}>Anuluj</Btn>
              <Btn
                variant="primary"
                onClick={handleSave}
                loading={createMutation.isPending || updateMutation.isPending}
              >
                Zapisz
              </Btn>
            </>
          }
        >
          {formError && <Alert variant="error">{formError}</Alert>}
          <div className="form-group">
            <label className="form-label">Imię</label>
            <input
              className="form-control"
              value={form.firstName}
              onChange={(e) => setForm((f) => ({ ...f, firstName: e.target.value }))}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Nazwisko</label>
            <input
              className="form-control"
              value={form.lastName}
              onChange={(e) => setForm((f) => ({ ...f, lastName: e.target.value }))}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Numer telefonu</label>
            <input
              className="form-control"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              placeholder="np. 600 123 456"
            />
          </div>
        </Modal>
      )}

      {accountOwnerId !== null && (
        <Modal
          title="Utwórz konto logowania"
          onClose={() => setAccountOwnerId(null)}
          footer={
            <>
              <Btn variant="secondary" onClick={() => setAccountOwnerId(null)}>Anuluj</Btn>
              <Btn variant="primary" onClick={handleCreateAccount} loading={createUserMutation.isPending}>
                Utwórz konto
              </Btn>
            </>
          }
        >
          {accountError && <Alert variant="error">{accountError}</Alert>}
          <Alert variant="info">Konto zostanie przypisane do tego lokatora z rolą Właściciel.</Alert>
          <div className="form-group mt-16">
            <label className="form-label">E-mail</label>
            <input
              className="form-control"
              type="email"
              value={accountForm.email}
              onChange={(e) => setAccountForm((f) => ({ ...f, email: e.target.value }))}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Hasło tymczasowe</label>
            <input
              className="form-control"
              type="password"
              value={accountForm.password}
              onChange={(e) => setAccountForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Co najmniej 8 znaków"
            />
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message="Czy na pewno chcesz usunąć tego lokatora? Operacja jest nieodwracalna."
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleteMutation.isPending}
        />
      )}
    </AppLayout>
  )
}
