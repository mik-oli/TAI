import axios from 'axios'
import type { LoginRequest, TokenResponse } from '@/types/auth'
import { BASE_URL } from './config'

const authAxios = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
})

export const authApi = {
  login: async (request: LoginRequest): Promise<TokenResponse> => {
    const { data } = await authAxios.post<TokenResponse>('/auth/login', request)
    return data
  },

  refresh: async (refreshToken: string): Promise<TokenResponse> => {
    const { data } = await authAxios.post<TokenResponse>('/auth/refresh', { refreshToken })
    return data
  },

  logout: async (accessToken: string): Promise<void> => {
    await authAxios.post('/auth/logout', null, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
  },
}
