import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { meterApi } from '@/api/meterApi'
import type { CreateMeterRequest, CreateMeterReadingRequest } from '@/types/meter'

export const meterKeys = {
  all: ['meters'] as const,
  byFlat: (flatId: number) => ['meters', 'flat', flatId] as const,
  detail: (id: number) => ['meters', 'detail', id] as const,
  readings: (meterId: number) => ['meter-readings', meterId] as const,
}

export function useMeters(flatId: number) {
  return useQuery({
    queryKey: meterKeys.byFlat(flatId),
    queryFn: () => meterApi.getByFlat(flatId),
    enabled: flatId > 0,
  })
}

export function useMeter(id: number) {
  return useQuery({
    queryKey: meterKeys.detail(id),
    queryFn: () => meterApi.getById(id),
    enabled: id > 0,
  })
}

export function useCreateMeter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateMeterRequest) => meterApi.create(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: meterKeys.byFlat(variables.flatId) })
    },
  })
}

export function useDeleteMeter() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => meterApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: meterKeys.all })
    },
  })
}

export function useMeterReadings(meterId?: number, flatId?: number) {
  return useQuery({
    queryKey: [...meterKeys.readings(meterId ?? 0), flatId ?? 0],
    queryFn: () => meterApi.getReadings(meterId, flatId),
  })
}

export function useCreateMeterReading() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateMeterReadingRequest) => meterApi.createReading(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meter-readings'] })
    },
  })
}

export function useDeleteMeterReading() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => meterApi.deleteReading(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['meter-readings'] })
    },
  })
}
