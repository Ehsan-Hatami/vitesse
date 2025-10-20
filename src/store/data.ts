import { Payment, PaymentStatus } from '../types'
import { STATIC_PAYMENTS_SEED } from '../static/seed'
import { NotificationsStore } from './notifications'

type Listener = () => void

let paymentsCache: Payment[] = []
const listeners = new Set<Listener>()

function emit() { listeners.forEach(l => l()) }

function generateId(prefix: string): string {
    return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

function randomStatus(): PaymentStatus {
    const r = Math.random()
    if (r < 0.34) return 'pending'
    if (r < 0.77) return 'succeeded'
    return 'failed'
}

export const DataStore = {
    async init() {
        // Reset to static seed on each load (refresh restores originals)
        paymentsCache = [...STATIC_PAYMENTS_SEED]
        emit()
    },
	subscribe(listener: Listener) {
		listeners.add(listener)
		// Immediately notify with current state so new views render existing data
		listener()
		return () => { listeners.delete(listener) }
	},
	getPayments() { return paymentsCache },
    async refresh() {
        emit()
    },
    async createPayment(input: Omit<Payment, 'id' | 'status' | 'createdAt'>) {
        const created: Payment = {
            ...input,
            id: generateId('pay'),
            status: randomStatus(),
            createdAt: new Date().toISOString(),
        }
        paymentsCache = [created, ...paymentsCache]
        emit()
        NotificationsStore.push(
            'info',
            'Payment created',
            `${created.method} · ${(created.amountMinor / 100).toFixed(2)} ${created.currency} · ${created.id}`
        )
        return created
    },
    async createBatch(fileName: string, parsed: Omit<Payment, 'id' | 'status' | 'createdAt'>[]) {
        const created = parsed.map(row => ({
            ...row,
            id: generateId('pay'),
            status: randomStatus(),
            createdAt: new Date().toISOString(),
        })) as Payment[]
        paymentsCache = [...created, ...paymentsCache]
        emit()
        NotificationsStore.push('success', 'Batch uploaded', `${fileName} (${created.length})`)
        return { batch: { batchId: generateId('batch'), fileName, total: created.length, valid: created.length, invalid: 0, createdAt: new Date().toISOString() }, created }
    }
}
