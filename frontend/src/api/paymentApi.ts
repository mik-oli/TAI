import { apiClient } from './client'
import type {
  PaymentResponse,
  CreatePaymentRequest,
  UpdatePaymentRequest,
  AssignPaymentRequest,
} from '@/types/payment'

export const paymentApi = {
  getAll: async (flatId?: number, from?: string, to?: string): Promise<PaymentResponse[]> => {
    const { data } = await apiClient.get<PaymentResponse[]>('/api/payments', {
      params: {
        ...(flatId ? { flatId } : {}),
        ...(from && to ? { from, to } : {}),
      },
    })
    return data
  },

  getUnassigned: async (): Promise<PaymentResponse[]> => {
    const { data } = await apiClient.get<PaymentResponse[]>('/api/payments/unassigned')
    return data
  },

  getById: async (id: number): Promise<PaymentResponse> => {
    const { data } = await apiClient.get<PaymentResponse>(`/api/payments/${id}`)
    return data
  },

  create: async (request: CreatePaymentRequest): Promise<PaymentResponse> => {
    const { data } = await apiClient.post<PaymentResponse>('/api/payments', request)
    return data
  },

  update: async (id: number, request: UpdatePaymentRequest): Promise<PaymentResponse> => {
    const { data } = await apiClient.put<PaymentResponse>(`/api/payments/${id}`, request)
    return data
  },

  assign: async (id: number, request: AssignPaymentRequest): Promise<PaymentResponse> => {
    const { data } = await apiClient.patch<PaymentResponse>(`/api/payments/${id}/assign`, request)
    return data
  },

  importCsv: async (file: File): Promise<PaymentResponse[]> => {
    const formData = new FormData()
    formData.append('file', file)
    const { data } = await apiClient.post<PaymentResponse[]>('/api/payments/import', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/payments/${id}`)
  },
}
