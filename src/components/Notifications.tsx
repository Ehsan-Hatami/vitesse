import React, { useEffect, useState } from 'react'
import { NotificationsStore } from '../store/notifications'
import { NotificationItem } from '../types'

export function Notifications() {
	const [items, setItems] = useState<NotificationItem[]>([])
useEffect(() => {
	const unsub = NotificationsStore.subscribe(setItems)
	return () => { unsub() }
}, [])

	return (
		<div className="notice">
			{items.map(n => (
				<div key={n.id} className="notice-item">
					<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
						<div style={{ fontWeight: 600 }}>{n.title}</div>
						<button onClick={() => NotificationsStore.remove(n.id)} style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}>✕</button>
					</div>
					{n.message && <div>{n.message}</div>}
				</div>
			))}
		</div>
	)
}
