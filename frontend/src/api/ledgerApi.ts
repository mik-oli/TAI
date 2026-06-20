import { apiClient } from './client'
import type { LedgerEntryResponse, LedgerStatementResponse, AggregateStatementResponse } from '@/types/ledger'

export const ledgerApi = {
  getByFlat: async (flatId: number): Promise<LedgerEntryResponse[]> => {
    const { data } = await apiClient.get<LedgerEntryResponse[]>('/api/ledger', {
      params: { flatId },
    })
    return data
  },

  getStatement: async (
    flatId: number,
    from: string,
    to: string
  ): Promise<LedgerStatementResponse> => {
    const { data } = await apiClient.get<LedgerStatementResponse>('/api/ledger/statement', {
      params: { flatId, from, to },
    })
    return data
  },

  getAggregateStatement: async (
    from: string,
    to: string
  ): Promise<AggregateStatementResponse> => {
    const { data } = await apiClient.get<AggregateStatementResponse>('/api/ledger/statement/aggregate', {
      params: { from, to },
    })
    return data
  },
}
