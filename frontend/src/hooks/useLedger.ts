import { useQuery } from '@tanstack/react-query'
import { ledgerApi } from '@/api/ledgerApi'

export const ledgerKeys = {
  all: ['ledger'] as const,
  byFlat: (flatId: number) => ['ledger', 'flat', flatId] as const,
  statement: (flatId: number, from: string, to: string) =>
    ['ledger', 'statement', flatId, from, to] as const,
}

export function useLedger(flatId: number) {
  return useQuery({
    queryKey: ledgerKeys.byFlat(flatId),
    queryFn: () => ledgerApi.getByFlat(flatId),
    enabled: flatId > 0,
  })
}

export function useLedgerStatement(flatId: number, from: string, to: string) {
  return useQuery({
    queryKey: ledgerKeys.statement(flatId, from, to),
    queryFn: () => ledgerApi.getStatement(flatId, from, to),
    enabled: flatId > 0 && !!from && !!to,
  })
}

export function useAggregateStatement(from: string, to: string) {
  return useQuery({
    queryKey: ['ledger', 'aggregate', from, to],
    queryFn: () => ledgerApi.getAggregateStatement(from, to),
    enabled: !!from && !!to,
  })
}
