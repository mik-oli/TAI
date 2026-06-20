import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { authApi } from '@/api/authApi'
import { useAuthStore } from '@/store/authStore'
import { Btn, Alert } from '@/components/ui'

export default function LoginPage() {
  const navigate = useNavigate()
  const { setTokens } = useAuthStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const tokens = await authApi.login({ email, password })
      setTokens(tokens.accessToken, tokens.refreshToken, tokens.expiresIn)
      navigate('/')
    } catch (e: any) {
      if (e?.response?.status === 403) {
        setError('To konto zostało zablokowane. Skontaktuj się z administratorem wspólnoty.')
      } else {
        setError('Nieprawidłowy adres e-mail lub hasło.')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-brand">TAI</div>
      <div className="login-tagline">Rozliczenia wspólnoty mieszkaniowej</div>

      <div className="login-card">
        <h2>Logowanie</h2>
        {error && <Alert variant="error">{error}</Alert>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">E-mail</label>
            <input
              className="form-control"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="adres@example.pl"
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Hasło</label>
            <input
              className="form-control"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <Btn
            variant="primary"
            type="submit"
            loading={loading}
            className="w-full"
            style={{ marginTop: 8, justifyContent: 'center' }}
          >
            Zaloguj się
          </Btn>
        </form>
      </div>
    </div>
  )
}
