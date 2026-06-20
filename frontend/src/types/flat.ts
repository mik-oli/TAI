import type { OwnerSummaryResponse } from './owner'
import type { MeterResponse } from './meter'

export interface FlatResponse {
  id: number
  buildingNumber: string
  flatNumber: string
  areaM2: number
  owner: OwnerSummaryResponse
  meters: MeterResponse[]
  createdAt: string
}

export interface FlatSummaryResponse {
  id: number
  buildingNumber: string
  flatNumber: string
  areaM2: number
  ownerFullName: string
}

export interface CreateFlatRequest {
  buildingNumber: string
  flatNumber: string
  areaM2: number
  ownerId: number
}

export interface UpdateFlatRequest {
  buildingNumber: string
  flatNumber: string
  areaM2: number
  ownerId: number
}
