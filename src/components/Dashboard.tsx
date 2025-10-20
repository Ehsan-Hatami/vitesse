import React, { useEffect, useMemo, useState } from 'react'
import { DataStore } from '../store/data'
import { Payment, PaymentMethod, PaymentStatus } from '../types'

export function Dashboard() {
	const [payments, setPayments] = useState<Payment[]>([])
	const [status, setStatus] = useState<PaymentStatus | ''>('')
	const [method, setMethod] = useState<PaymentMethod | ''>('')
	const [from, setFrom] = useState<string>('')
	const [to, setTo] = useState<string>('')
	const [batchId, setBatchId] = useState<string>('')

	useEffect(() => {
		const unsub = DataStore.subscribe(() => setPayments(DataStore.getPayments()))
		// Initialize local state from current store immediately
		setPayments(DataStore.getPayments())
		return () => { unsub() }
	}, [])

	const filtered = useMemo(() => {
		return payments.filter(p => {
			if (status && p.status !== status) return false
			if (method && p.method !== method) return false
			if (batchId && p.batchId !== batchId) return false
			if (from && p.createdAt < from) return false
			if (to && p.createdAt > to) return false
			return true
		})
	}, [payments, status, method, from, to, batchId])

	return (
		<div className="card">
			<h2>Tracking Dashboard</h2>
			<div className="filters">
				<select value={status} onChange={e => setStatus((e.target.value || '') as any)}>
					<option value="">Status: Any</option>
					<option value="pending">Pending</option>
					<option value="succeeded">Succeeded</option>
					<option value="failed">Failed</option>
				</select>
				<select value={method} onChange={e => setMethod((e.target.value || '') as any)}>
					<option value="">Method: Any</option>
					<option value="bank_transfer">bank_transfer</option>
					<option value="ach">ach</option>
					<option value="sepa">sepa</option>
					<option value="wire">wire</option>
				</select>
				<input type="datetime-local" value={from} onChange={e => setFrom(e.target.value)} />
				<input type="datetime-local" value={to} onChange={e => setTo(e.target.value)} />
				<input placeholder="Batch ID" value={batchId} onChange={e => setBatchId(e.target.value)} />
			</div>

			<table className="table">
				<thead>
					<tr>
						<th>ID</th>
						<th>Created</th>
						<th>Beneficiary</th>
						<th>Reference</th>
						<th>Amount</th>
						<th>Country</th>
						<th>Method</th>
						<th>Status</th>
						<th>Batch</th>
					</tr>
				</thead>
				<tbody>
					{filtered.map(p => (
						<tr key={p.id}>
							<td>{p.id}</td>
							<td>{new Date(p.createdAt).toLocaleString()}</td>
							<td>{p.beneficiaryName}</td>
						<td>{p.reference || '-'}</td>
							<td>{(p.amountMinor / 100).toFixed(2)} {p.currency}</td>
							<td>{p.country}</td>
							<td>{p.method}</td>
							<td>
								<span className={`badge ${p.status}`}>{p.status}</span>
							</td>
							<td>{p.batchId || '-'}</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
