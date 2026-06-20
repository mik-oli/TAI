import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { chargeApi } from '@/api/chargeApi'
import type { CreateChargeRequest, CorrectChargeRequest } from '@/types/charge'

export const chargeKeys = {
  all: ['charges'] as const,
  byFlat: (flatId: number, from?: string, to?: string) =>
    ['charges', 'flat', flatId, from, to] as const,
  outstanding: (flatId: number) => ['charges', 'outstanding', flatId] as const,
  detail: (id: number) => ['charges', 'detail', id] as const,
}

export function useCharges(flatId?: number, from?: string, to?: string) {
  return useQuery({
    queryKey: chargeKeys.byFlat(flatId ?? 0, from, to),
    queryFn: () => chargeApi.getByFlat(flatId, from, to),
  })
}

export function useOutstandingCharges(flatId: number) {
  return useQuery({
    queryKey: chargeKeys.outstanding(flatId),
    queryFn: () => chargeApi.getOutstanding(flatId),
    enabled: flatId > 0,
  })
}

export function useCharge(id: number) {
  return useQuery({
    queryKey: chargeKeys.detail(id),
    queryFn: () => chargeApi.getById(id),
    enabled: id > 0,
  })
}

export function useCreateCharge() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreateChargeRequest) => chargeApi.create(request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: chargeKeys.all })
      queryClient.invalidateQueries({ queryKey: chargeKeys.outstanding(variables.flatId) })
    },
  })
}

export function useApplyCorrection(chargeId: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CorrectChargeRequest) => chargeApi.applyCorrection(chargeId, request),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: chargeKeys.all })
      queryClient.invalidateQueries({ queryKey: chargeKeys.outstanding(data.flatId) })
      queryClient.invalidateQueries({ queryKey: chargeKeys.detail(chargeId) })
      queryClient.invalidateQueries({ queryKey: ['ledger'] })
    },
  })
}

export function useGenerateAnnualCharges() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ year, month }: { year: number; month?: number }) => chargeApi.generateAnnual(year, month),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: chargeKeys.all })
    },
  })
}
