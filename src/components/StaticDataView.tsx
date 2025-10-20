import React from 'react'
import { STATIC_PAYMENTS_SEED } from '../static/seed'

export function StaticDataView() {
	return (
		<div className="card">
			<h2>Static Data (demo)</h2>
			<p>These payments are seeded for demonstration. Amounts are in minor units (e.g., cents).</p>
			<table className="table">
				<thead>
					<tr>
						<th>ID</th>
						<th>Beneficiary</th>
						<th>Amount</th>
						<th>Country</th>
						<th>Method</th>
						<th>Key Field</th>
						<th>Status</th>
					</tr>
				</thead>
				<tbody>
					{STATIC_PAYMENTS_SEED.map(p => (
						<tr key={p.id}>
							<td>{p.id}</td>
							<td>{p.beneficiaryName}</td>
							<td>{(p.amountMinor / 100).toFixed(2)} {p.currency}</td>
							<td>{p.country}</td>
							<td>{p.method}</td>
							<td>
								{/* Display the most relevant field for the method */}
								{p.iban || p.routingNumber || p.sortCode || p.beneficiaryAccount || '-'}
							</td>
							<td><span className={`badge ${p.status}`}>{p.status}</span></td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	)
}
