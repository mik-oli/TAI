import { useQuery } from '@tanstack/react-query'
import { auditLogApi } from '@/api/auditLogApi'
import type { AuditLogSearchParams } from '@/types/auditLog'

export function useAuditLog(params: AuditLogSearchParams) {
  return useQuery({
    queryKey: ['audit-log', params],
    queryFn: () => auditLogApi.search(params),
  })
}
