export interface AuditLogResponse {
  id: number
  tableName: string
  recordId: number
  changedById: number | null
  changedByEmail: string | null
  changedAt: string
  fieldName: string | null
  oldValue: string | null
  newValue: string | null
}

export interface PagedAuditLogResponse {
  entries: AuditLogResponse[]
  totalElements: number
  totalPages: number
  page: number
  pageSize: number
}

export interface AuditLogSearchParams {
  tableName?: string
  changedById?: number
  from?: string
  to?: string
  page?: number
  pageSize?: number
  sortBy?: string
  sortDir?: 'asc' | 'desc'
}
