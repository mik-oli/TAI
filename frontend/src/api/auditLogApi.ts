import { apiClient } from './client'
import type { PagedAuditLogResponse, AuditLogSearchParams } from '@/types/auditLog'

export const auditLogApi = {
  search: async (params: AuditLogSearchParams): Promise<PagedAuditLogResponse> => {
    const { data } = await apiClient.get<PagedAuditLogResponse>('/api/audit-log', { params })
    return data
  },
}
