export type ChargeType =
  | 'UTRZYMANIE'
  | 'FUNDUSZ_REMONTOWY'
  | 'ZIMNA_WODA'
  | 'SCIEKI'
  | 'CIEPLA_WODA'
  | 'CIEPLO'

export const CHARGE_TYPES: ChargeType[] = [
  'UTRZYMANIE',
  'FUNDUSZ_REMONTOWY',
  'ZIMNA_WODA',
  'SCIEKI',
  'CIEPLA_WODA',
  'CIEPLO',
]

export interface RateResponse {
  id: number
  type: ChargeType
  value: number
  validFrom: string
  validTo: string | null
  createdAt: string
  createdById: number | null
}

export interface CreateRateRequest {
  type: ChargeType
  value: number
  validFrom: string
  validTo?: string
}

export interface UpdateRateRequest {
  type: ChargeType
  value: number
  validFrom: string
  validTo?: string
}
