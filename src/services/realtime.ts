import { PaymentStatus } from '../types'

type PaymentUpdateEvent = {
	id: string
	status: PaymentStatus
}

const target = new EventTarget()
let intervalId: number | null = null

export function startRealtimeSimulator(getPendingIds: () => string[]) {
	if (intervalId !== null) return
	intervalId = window.setInterval(() => {
		const candidates = getPendingIds()
		if (candidates.length === 0) return
		const id = candidates[Math.floor(Math.random() * candidates.length)]
		const status: PaymentStatus = Math.random() < 0.75 ? 'succeeded' : 'failed'
		target.dispatchEvent(new CustomEvent<PaymentUpdateEvent>('payment:update', { detail: { id, status } }))
	}, 1500)
}

export function stopRealtimeSimulator() {
	if (intervalId !== null) {
		window.clearInterval(intervalId)
		intervalId = null
	}
}

export function onPaymentUpdate(handler: (payload: PaymentUpdateEvent) => void) {
	const listener = (evt: Event) => {
		const e = evt as CustomEvent<PaymentUpdateEvent>
		handler(e.detail)
	}
	target.addEventListener('payment:update', listener as EventListener)
	return () => target.removeEventListener('payment:update', listener as EventListener)
}
