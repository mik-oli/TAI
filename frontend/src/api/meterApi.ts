import { apiClient } from './client'
import type {
  MeterResponse,
  MeterReadingResponse,
  CreateMeterRequest,
  CreateMeterReadingRequest,
} from '@/types/meter'

export const meterApi = {
  getByFlat: async (flatId: number): Promise<MeterResponse[]> => {
    const { data } = await apiClient.get<MeterResponse[]>('/api/meters', {
      params: { flatId },
    })
    return data
  },

  getById: async (id: number): Promise<MeterResponse> => {
    const { data } = await apiClient.get<MeterResponse>(`/api/meters/${id}`)
    return data
  },

  create: async (request: CreateMeterRequest): Promise<MeterResponse> => {
    const { data } = await apiClient.post<MeterResponse>('/api/meters', request)
    return data
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/meters/${id}`)
  },

  getReadings: async (meterId?: number, flatId?: number): Promise<MeterReadingResponse[]> => {
    const { data } = await apiClient.get<MeterReadingResponse[]>('/api/meter-readings', {
      params: { ...(meterId ? { meterId } : {}), ...(flatId ? { flatId } : {}) },
    })
    return data
  },

  getReadingById: async (id: number): Promise<MeterReadingResponse> => {
    const { data } = await apiClient.get<MeterReadingResponse>(`/api/meter-readings/${id}`)
    return data
  },

  createReading: async (request: CreateMeterReadingRequest): Promise<MeterReadingResponse> => {
    const { data } = await apiClient.post<MeterReadingResponse>('/api/meter-readings', request)
    return data
  },

  deleteReading: async (id: number): Promise<void> => {
    await apiClient.delete(`/api/meter-readings/${id}`)
  },
}
