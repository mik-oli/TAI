export type LedgerEntryType = 'NALICZENIE' | 'PLATNOSC' | 'KOREKTA'

export interface LedgerEntryResponse {
  id: number
  flatId: number
  entryType: LedgerEntryType
  chargeId: number | null
  paymentId: number | null
  operationAmount: number
  balanceBefore: number
  balanceAfter: number
  operationAt: string
  description: string | null
}

export interface LedgerStatementResponse {
  flatId: number
  flatLabel: string
  periodFrom: string
  periodTo: string
  openingBalance: number
  totalCharges: number
  totalPayments: number
  closingBalance: number
  entries: LedgerEntryResponse[]
}

export interface AggregateStatementResponse {
  periodFrom: string
  periodTo: string
  totalCharges: number
  totalPayments: number
  totalClosingBalance: number
  flatCount: number
  statements: LedgerStatementResponse[]
}
