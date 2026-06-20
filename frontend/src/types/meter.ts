export type MeterType = 'ZIMNA_WODA' | 'CIEPLA_WODA' | 'CIEPLO'

export interface MeterResponse {
  id: number
  flatId: number
  type: MeterType
  serialNumber: string | null
}

export interface MeterReadingResponse {
  id: number
  meterId: number
  flatId: number
  flatLabel: string
  meterType: MeterType
  value: number
  readingDate: string
  enteredAt: string
  enteredById: number | null
  enteredByEmail: string | null
}

export interface CreateMeterRequest {
  flatId: number
  type: MeterType
  serialNumber?: string
}

export interface CreateMeterReadingRequest {
  meterId: number
  value: number
  readingDate: string
}
