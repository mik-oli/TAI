import type { ChargeType } from './rate'

export interface ChargeResponse {
  id: number
  flatId: number
  flatLabel: string
  type: ChargeType
  amount: number
  amountDue: number
  periodFrom: string
  periodTo: string
  manualCorrection: number | null
  createdAt: string
}

export interface CreateChargeRequest {
  flatId: number
  type: ChargeType
  periodFrom: string
  periodTo: string
}

export interface CorrectChargeRequest {
  manualCorrection: number
  description?: string
}

export interface GenerateChargesResult {
  chargesCreated: number
  skippedPeriods: string[]
}
