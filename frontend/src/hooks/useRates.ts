import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { rateApi } from '@/api/rateApi'
import type { CreateRateRequest, UpdateRateRequest } from '@/types/rate'
import type { ChargeType } from '@/types/rate'

export const rateKeys = {
  all: ['rates'] as const,
  list: (type?: ChargeType) => ['rates', 'list', type] as const,
  current: ['rates', 'current'] as const,
  detail: (id: number) => ['rates', 'detail', id] as const,
}

export function useRates(type?: ChargeType) {
  return useQuery({
    queryKey: rateKeys.list(type),
    queryFn: () => rateApi.getAll(type),
  })
}

export function useCurrentRates() {
  return useQuery({
    queryKey: rateKeys.current,
    queryFn: () => rateApi.getCurrent(),
  })
}

export function useRate(id: number) {
  return useQuery({
    queryKey: rateKeys.detail(id),
    queryFn: () => rateApi.getById(id),
    enabled: id > 0,
  })
}

export function useCreateRate() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateRateRequest) => rateApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rateKeys.all })
    },
  })
}

export function useUpdateRate(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdateRateRequest) => rateApi.update(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: rateKeys.all })
      queryClient.invalidateQueries({ queryKey: rateKeys.detail(id) })
    },
  })
}
