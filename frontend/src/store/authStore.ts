import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { AuthUser, Role } from '@/types/auth'

interface AuthState {
  accessToken: string | null
  refreshToken: string | null
  expiresAt: number | null
  user: AuthUser | null

  setTokens: (accessToken: string, refreshToken: string, expiresIn: number) => void
  setUser: (user: AuthUser) => void
  logout: () => void
  isAuthenticated: () => boolean
  hasRole: (role: Role) => boolean
}

function parseJwtPayload(token: string): Record<string, unknown> {
  try {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    return JSON.parse(atob(base64))
  } catch {
    return {}
  }
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      user: null,

      setTokens: (accessToken, refreshToken, expiresIn) => {
        const payload = parseJwtPayload(accessToken)
        const user: AuthUser = {
          id: Number(payload['sub']),
          email: payload['email'] as string,
          role: (payload['roles'] as string)?.replace('ROLE_', '') as Role,
        }
        set({
          accessToken,
          refreshToken,
          expiresAt: Date.now() + expiresIn,
          user,
        })
      },

      setUser: (user) => set({ user }),

      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          user: null,
        }),

      isAuthenticated: () => {
        const { accessToken, expiresAt } = get()
        if (!accessToken || !expiresAt) return false
        return Date.now() < expiresAt
      },

      hasRole: (role: Role) => {
        return get().user?.role === role
      },
    }),
    {
      name: 'hoa-auth',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        expiresAt: state.expiresAt,
        user: state.user,
      }),
    }
  )
)
