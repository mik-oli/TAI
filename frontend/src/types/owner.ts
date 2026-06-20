export interface OwnerResponse {
  id: number
  firstName: string
  lastName: string
  phone: string | null
  payerCode: string
  createdAt: string
}

export interface OwnerSummaryResponse {
  id: number
  firstName: string
  lastName: string
  phone: string | null
  payerCode: string
}

export interface CreateOwnerRequest {
  firstName: string
  lastName: string
  phone?: string
}

export interface UpdateOwnerRequest {
  firstName: string
  lastName: string
  phone?: string
}
