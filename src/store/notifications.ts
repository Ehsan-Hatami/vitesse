import { NotificationItem } from '../types'

type Listener = (items: NotificationItem[]) => void

let items: NotificationItem[] = []
const listeners = new Set<Listener>()

function emit() {
	listeners.forEach(l => l(items))
}

function id() { return Math.random().toString(36).slice(2, 10) }

export const NotificationsStore = {
	subscribe(listener: Listener) {
		listeners.add(listener)
		listener(items)
		return () => { listeners.delete(listener) }
	},
	push(type: NotificationItem['type'], title: string, message?: string) {
		const item: NotificationItem = { id: id(), type, title, message }
		items = [item, ...items].slice(0, 6)
		emit()
		return item.id
	},
	remove(idToRemove: string) {
		items = items.filter(i => i.id !== idToRemove)
		emit()
	},
	clear() {
		items = []
		emit()
	}
}
