export type CountryCode = 'GB' | 'US' | 'DE' | 'FR' | 'ES'
export type PaymentMethod = 'bank_transfer' | 'ach' | 'sepa' | 'wire'
export type PaymentStatus = 'pending' | 'succeeded' | 'failed'

export interface Payment {
  id: string
  amountMinor: number
  currency: string
  country: CountryCode
  method: PaymentMethod
  beneficiaryName: string
  beneficiaryAccount?: string
  sortCode?: string
  routingNumber?: string
  iban?: string
  reference?: string
  createdAt: string
  status: PaymentStatus
  batchId?: string
}

export interface BatchSummary {
  batchId: string
  fileName: string
  total: number
  valid: number
  invalid: number
  createdAt: string
}

export interface NotificationItem {
  id: string
  type: 'success' | 'error' | 'info'
  title: string
  message?: string
}
