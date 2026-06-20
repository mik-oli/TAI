import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { paymentApi } from '@/api/paymentApi'
import type {
  CreatePaymentRequest,
  UpdatePaymentRequest,
  AssignPaymentRequest,
} from '@/types/payment'

export const paymentKeys = {
  all: ['payments'] as const,
  list: (flatId?: number, from?: string, to?: string) =>
    ['payments', 'list', flatId, from, to] as const,
  unassigned: ['payments', 'unassigned'] as const,
  detail: (id: number) => ['payments', 'detail', id] as const,
}

export function usePayments(flatId?: number, from?: string, to?: string) {
  return useQuery({
    queryKey: paymentKeys.list(flatId, from, to),
    queryFn: () => paymentApi.getAll(flatId, from, to),
  })
}

export function useUnassignedPayments() {
  return useQuery({
    queryKey: paymentKeys.unassigned,
    queryFn: () => paymentApi.getUnassigned(),
  })
}

export function usePayment(id: number) {
  return useQuery({
    queryKey: paymentKeys.detail(id),
    queryFn: () => paymentApi.getById(id),
    enabled: id > 0,
  })
}

export function useCreatePayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: CreatePaymentRequest) => paymentApi.create(request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all })
    },
  })
}

export function useUpdatePayment(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: UpdatePaymentRequest) => paymentApi.update(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all })
      queryClient.invalidateQueries({ queryKey: paymentKeys.detail(id) })
    },
  })
}

export function useAssignPayment(id: number) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (request: AssignPaymentRequest) => paymentApi.assign(id, request),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all })
      queryClient.invalidateQueries({ queryKey: paymentKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: ['ledger'] })
    },
  })
}

export function useImportPaymentsCsv() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (file: File) => paymentApi.importCsv(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all })
    },
  })
}

export function useDeletePayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => paymentApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: paymentKeys.all })
    },
  })
}
