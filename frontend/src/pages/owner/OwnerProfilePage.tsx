import { useState, useEffect } from 'react'
import { AppLayout } from '@/components/layout/AppLayout'
import { useOwnProfile, useUpdateOwnProfile } from '@/hooks/useUsers'
import { Btn, Alert, LoadingPage } from '@/components/ui'

const PHONE_REGEX = /^\d{9}$/

export default function OwnerProfilePage() {
  const { data: profile, isLoading } = useOwnProfile()
  const updateMutation = useUpdateOwnProfile()

  const [editMode, setEditMode] = useState(false)
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (profile) {
      setEmail(profile.email)
      setPhone(profile.phone ?? '')
    }
  }, [profile])

  const handleSave = async () => {
    setError(null)
    setSuccess(false)
    const normalizedPhone = phone.replace(/\s+/g, '')
    if (normalizedPhone && !PHONE_REGEX.test(normalizedPhone)) {
      setError('Numer telefonu musi składać się z 9 cyfr.')
      return
    }
    if (password && password !== confirmPassword) {
      setError('Hasła nie są identyczne.')
      return
    }
    if (password && password.length < 8) {
      setError('Hasło musi mieć co najmniej 8 znaków.')
      return
    }
    try {
      await updateMutation.mutateAsync({
        email,
        phone: normalizedPhone,
        ...(password ? { password } : {}),
      })
      setSuccess(true)
      setEditMode(false)
      setPassword('')
      setConfirmPassword('')
    } catch (e: any) {
      setError(e?.response?.data?.message ?? 'Wystąpił błąd.')
    }
  }

  const handleCancel = () => {
    setEditMode(false)
    setError(null)
    if (profile) {
      setEmail(profile.email)
      setPhone(profile.phone ?? '')
    }
    setPassword('')
    setConfirmPassword('')
  }

  if (isLoading) {
    return (
      <AppLayout title="Dane lokatora">
        <LoadingPage />
      </AppLayout>
    )
  }

  return (
    <AppLayout title="Dane lokatora">
      <div className="card" style={{ maxWidth: 540 }}>
        <div className="card-body">
          <div className="flex-center" style={{ justifyContent: 'space-between', marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1rem', fontWeight: 600 }}>
              {profile?.firstName} {profile?.lastName}
            </h3>
            {!editMode && (
              <Btn variant="ghost" size="sm" onClick={() => setEditMode(true)}>
                ✎ Edytuj
              </Btn>
            )}
          </div>

          {error && <Alert variant="error">{error}</Alert>}
          {success && <Alert variant="success">Dane zostały zaktualizowane.</Alert>}

          <div className="form-group">
            <label className="form-label">E-mail</label>
            {editMode ? (
              <input className="form-control" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)} />
            ) : (
              <div style={{ padding: '8px 0', color: 'var(--color-gray-700)' }}>{profile?.email}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Numer telefonu</label>
            {editMode ? (
              <input className="form-control" type="tel" value={phone}
                onChange={(e) => setPhone(e.target.value)} placeholder="np. 600 123 456" />
            ) : (
              <div style={{ padding: '8px 0', color: 'var(--color-gray-700)' }}>{profile?.phone || '—'}</div>
            )}
          </div>

          <div className="form-group">
            <label className="form-label">Kod płatnika</label>
            <div style={{ padding: '8px 0', color: 'var(--color-gray-700)' }}>{profile?.payerCode || '—'}</div>
          </div>

          {editMode && (
            <>
              <div className="form-group">
                <label className="form-label">Nowe hasło</label>
                <input className="form-control" type="password" value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Zostaw puste, aby nie zmieniać" />
              </div>
              <div className="form-group">
                <label className="form-label">Nowe hasło (powtórz)</label>
                <input className="form-control" type="password" value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Powtórz nowe hasło" />
              </div>
              <div className="flex gap-8" style={{ marginTop: 8 }}>
                <Btn variant="secondary" onClick={handleCancel}>Anuluj</Btn>
                <Btn variant="primary" onClick={handleSave} loading={updateMutation.isPending}>Zapisz zmiany</Btn>
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  )
}
