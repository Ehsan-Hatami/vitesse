import React, { useMemo, useState } from 'react'
import { z } from 'zod'
import { CountryCode, Payment, PaymentMethod } from '../types'
import { DataStore } from '../store/data'

const rowSchema = z.object({
	amountMinor: z.coerce.number().int().positive(),
	currency: z.string().length(3),
	country: z.custom<CountryCode>(),
	method: z.custom<PaymentMethod>(),
	beneficiaryName: z.string().min(2),
	beneficiaryAccount: z.string().optional(),
	sortCode: z.string().optional(),
	routingNumber: z.string().optional(),
	iban: z.string().optional(),
	reference: z.string().optional(),
})

type ParsedRow = { raw: string[]; data?: Omit<Payment, 'id' | 'status' | 'createdAt'>; error?: string }

function parseCSV(text: string): string[][] {
	const lines = text.split(/\r?\n/).filter(l => l.trim().length > 0)
	return lines.map(line => {
		const parts: string[] = []
		let current = ''
		let inQuotes = false
		for (let i = 0; i < line.length; i++) {
			const c = line[i]
			if (c === '"') { inQuotes = !inQuotes; continue }
			if (c === ',' && !inQuotes) { parts.push(current); current = ''; continue }
			current += c
		}
		parts.push(current)
		return parts.map(p => p.trim())
	})
}

export function BatchUpload() {
	const [fileName, setFileName] = useState<string>('')
	const [rows, setRows] = useState<ParsedRow[]>([])
	const [uploading, setUploading] = useState(false)

	function onFile(file: File) {
		setFileName(file.name)
		file.text().then(text => {
			const matrix = parseCSV(text)
			const header = matrix[0]?.map(h => h.toLowerCase()) || []
			const idx = (name: string) => header.indexOf(name)
			const parsed: ParsedRow[] = []
			for (let i = 1; i < matrix.length; i++) {
				const r = matrix[i]
				try {
					const candidate = rowSchema.parse({
						amountMinor: r[idx('amountminor')],
						currency: r[idx('currency')],
						country: r[idx('country')],
						method: r[idx('method')],
						beneficiaryName: r[idx('beneficiaryname')],
						beneficiaryAccount: r[idx('beneficiaryaccount')] || undefined,
						sortCode: r[idx('sortcode')] || undefined,
						routingNumber: r[idx('routingnumber')] || undefined,
						iban: r[idx('iban')] || undefined,
						reference: r[idx('reference')] || undefined,
					})
					parsed.push({ raw: r, data: candidate as any })
				} catch (e: any) {
					parsed.push({ raw: r, error: e.errors?.[0]?.message || 'Invalid row' })
				}
			}
			setRows(parsed)
		})
	}

	const validRows = useMemo(() => rows.filter(r => r.data), [rows])
	const invalidRows = useMemo(() => rows.filter(r => r.error), [rows])

	async function upload() {
		if (validRows.length === 0) return
		setUploading(true)
		try {
			const data = validRows.map(r => r.data!)
			await DataStore.createBatch(fileName || 'batch.csv', data)
			setRows([])
			setFileName('')
		} finally {
			setUploading(false)
		}
	}

	return (
		<div className="card">
			<h2>Batch Upload</h2>
			<div className="grid cols-2">
				<div>
					<input type="file" accept=".csv" onChange={e => e.target.files && onFile(e.target.files[0])} />
					<p>CSV headers: amountMinor,currency,country,method,beneficiaryName,beneficiaryAccount,sortCode,routingNumber,iban,reference</p>
				</div>
				<div>
					<button className="primary" disabled={uploading || validRows.length === 0} onClick={upload}>
						{uploading ? 'Uploading...' : `Upload ${validRows.length} payments`}
					</button>
				</div>
			</div>

			{rows.length > 0 && (
				<div className="grid">
					<h3>Preview</h3>
					<div>Valid: {validRows.length} | Invalid: {invalidRows.length}</div>
					<table className="table">
						<thead>
							<tr>
								<th>#</th>
								<th>Beneficiary</th>
								<th>Amount</th>
								<th>Country</th>
								<th>Method</th>
								<th>Status</th>
							</tr>
						</thead>
						<tbody>
							{rows.map((r, i) => (
								<tr key={i}>
									<td>{i + 1}</td>
									<td>{r.data?.beneficiaryName || '-'}</td>
									<td>{r.data?.amountMinor} {r.data?.currency}</td>
									<td>{r.data?.country}</td>
									<td>{r.data?.method}</td>
									<td>{r.error ? <span className="badge failed">Invalid: {r.error}</span> : <span className="badge success">Valid</span>}</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	)
}
