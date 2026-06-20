export type PaymentStatus = 'PRZYPISANA' | 'NIEPRZYPISANA'

export interface PaymentResponse {
  id: number
  amount: number
  paymentDate: string
  flatId: number | null
  flatLabel: string | null
  status: PaymentStatus
  transferTitle: string | null
  payerCode: string | null
  source: string
  registeredAt: string
}

export interface CreatePaymentRequest {
  amount: number
  paymentDate: string
  flatId?: number
  transferTitle?: string
  payerCode?: string
}

export interface UpdatePaymentRequest {
  amount: number
  paymentDate: string
  transferTitle?: string
  payerCode?: string
}

export interface AssignPaymentRequest {
  flatId: number
}
