import { apiClient } from './client'
import type { FlatResponse, FlatSummaryResponse, CreateFlatRequest, UpdateFlatRequest } from '@/types/flat'

export const flatApi = {
  getAll: async (ownerId?: number): Promise<FlatSummaryResponse[]> => {
    const { data } = await apiClient.get<FlatSummaryResponse[]>('/api/flats', {
      params: ownerId ? { ownerId } : undefined,
    })
    return data
  },

  getById: async (id: number): Promise<FlatResponse> => {
    const { data } = await apiClient.get<FlatResponse>(`/api/flats/${id}`)
    return data
  },

  create: async (request: CreateFlatRequest): Promise<FlatResponse> => {
    const { data } = await apiClient.post<FlatResponse>('/api/flats', request)
    return data
  },

  update: async (id: number, request: UpdateFlatRequest): Promise<FlatResponse> => {
    const { data } = await apiClient.put<FlatResponse>(`/api/flats/${id}`, request)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/flats/${id}`)
  },
}
