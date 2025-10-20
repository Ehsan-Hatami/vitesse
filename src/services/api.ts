import { Payment, BatchSummary, PaymentStatus, CountryCode, PaymentMethod } from '../types'

let payments: Payment[] = []
let batches: BatchSummary[] = []

function delay<T>(value: T, ms = 400): Promise<T> {
	return new Promise(resolve => setTimeout(() => resolve(value), ms))
}

function generateId(prefix: string): string {
	return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export const Api = {
	async createPayment(input: Omit<Payment, 'id' | 'status' | 'createdAt'>): Promise<Payment> {
		const payment: Payment = {
			...input,
			id: generateId('pay'),
			status: 'pending',
			createdAt: new Date().toISOString(),
		}
		payments.unshift(payment)
		return delay(payment)
	},

	async listPayments(params?: { status?: PaymentStatus; method?: PaymentMethod; from?: string; to?: string; batchId?: string }): Promise<Payment[]> {
		let result = payments
		if (params?.status) result = result.filter(p => p.status === params.status)
		if (params?.method) result = result.filter(p => p.method === params.method)
		if (params?.batchId) result = result.filter(p => p.batchId === params.batchId)
		if (params?.from) result = result.filter(p => p.createdAt >= params.from!)
		if (params?.to) result = result.filter(p => p.createdAt <= params.to!)
		return delay(result)
	},

	async createBatch(fileName: string, parsed: Omit<Payment, 'id' | 'status' | 'createdAt'>[]): Promise<{ batch: BatchSummary; created: Payment[] }> {
		const batchId = generateId('batch')
		const created: Payment[] = parsed.map(row => ({
			...row,
			id: generateId('pay'),
			status: 'pending',
			createdAt: new Date().toISOString(),
			batchId,
		}))
		payments = [...created, ...payments]
		const summary: BatchSummary = {
			batchId,
			fileName,
			total: created.length,
			valid: created.length,
			invalid: 0,
			createdAt: new Date().toISOString(),
		}
		batches.unshift(summary)
		return delay({ batch: summary, created })
	},

	async listBatches(): Promise<BatchSummary[]> {
		return delay(batches)
	},

	// For tests/demo
	__seed(seedPayments: Payment[]) {
		payments = seedPayments
	},
}
