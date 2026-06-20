import { apiClient } from './client'
import type { OwnerResponse, OwnerSummaryResponse, CreateOwnerRequest, UpdateOwnerRequest } from '@/types/owner'

export const ownerApi = {
  getAll: async (search?: string): Promise<OwnerSummaryResponse[]> => {
    const { data } = await apiClient.get<OwnerSummaryResponse[]>('/api/owners', {
      params: search ? { search } : undefined,
    })
    return data
  },

  getById: async (id: number): Promise<OwnerResponse> => {
    const { data } = await apiClient.get<OwnerResponse>(`/api/owners/${id}`)
    return data
  },

  create: async (request: CreateOwnerRequest): Promise<OwnerResponse> => {
    const { data } = await apiClient.post<OwnerResponse>('/api/owners', request)
    return data
  },

  update: async (id: number, request: UpdateOwnerRequest): Promise<OwnerResponse> => {
    const { data } = await apiClient.put<OwnerResponse>(`/api/owners/${id}`, request)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/owners/${id}`)
  },
}
