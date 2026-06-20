import { apiClient } from './client'
import type { RateResponse, CreateRateRequest, UpdateRateRequest } from '@/types/rate'
import type { ChargeType } from '@/types/rate'

export const rateApi = {
  getAll: async (type?: ChargeType): Promise<RateResponse[]> => {
    const { data } = await apiClient.get<RateResponse[]>('/api/rates', {
      params: type ? { type } : undefined,
    })
    return data
  },

  getCurrent: async (): Promise<RateResponse[]> => {
    const { data } = await apiClient.get<RateResponse[]>('/api/rates/current')
    return data
  },

  getById: async (id: number): Promise<RateResponse> => {
    const { data } = await apiClient.get<RateResponse>(`/api/rates/${id}`)
    return data
  },

  create: async (request: CreateRateRequest): Promise<RateResponse> => {
    const { data } = await apiClient.post<RateResponse>('/api/rates', request)
    return data
  },

  update: async (id: number, request: UpdateRateRequest): Promise<RateResponse> => {
    const { data } = await apiClient.put<RateResponse>(`/api/rates/${id}`, request)
    return data
  },
}
