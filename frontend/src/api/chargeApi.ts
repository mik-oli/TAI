import { apiClient } from './client'
import type { ChargeResponse, CreateChargeRequest, CorrectChargeRequest, GenerateChargesResult } from '@/types/charge'

export const chargeApi = {
  getByFlat: async (flatId?: number, from?: string, to?: string): Promise<ChargeResponse[]> => {
    const { data } = await apiClient.get<ChargeResponse[]>('/api/charges', {
      params: { ...(flatId ? { flatId } : {}), ...(from && to ? { from, to } : {}) },
    })
    return data
  },

  getOutstanding: async (flatId: number): Promise<ChargeResponse[]> => {
    const { data } = await apiClient.get<ChargeResponse[]>('/api/charges/outstanding', {
      params: { flatId },
    })
    return data
  },

  getById: async (id: number): Promise<ChargeResponse> => {
    const { data } = await apiClient.get<ChargeResponse>(`/api/charges/${id}`)
    return data
  },

  create: async (request: CreateChargeRequest): Promise<ChargeResponse> => {
    const { data } = await apiClient.post<ChargeResponse>('/api/charges', request)
    return data
  },

  applyCorrection: async (id: number, request: CorrectChargeRequest): Promise<ChargeResponse> => {
    const { data } = await apiClient.patch<ChargeResponse>(`/api/charges/${id}/correction`, request)
    return data
  },

  generateAnnual: async (year: number, month?: number): Promise<GenerateChargesResult> => {
    const { data } = await apiClient.post<GenerateChargesResult>('/api/charges/generate-annual', null, { params: { year, month } })
    return data
  },
}
